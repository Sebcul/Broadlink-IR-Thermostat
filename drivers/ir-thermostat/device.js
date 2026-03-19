'use strict';

const Homey = require('homey');
const { HomeyAPI } = require('homey-api');
const path = require('path');
const SmartIRCodes = require('../../lib/smartir-codes');
const BroadlinkSender = require('../../lib/broadlink-sender');

class IRThermostatDevice extends Homey.Device {
  async onInit() {
    this._sender = new BroadlinkSender(this.log.bind(this));
    this._codes = null;
    this._sensorListener = null;

    if (this.getCapabilityValue('target_temperature') == null) {
      await this.setCapabilityValue('target_temperature', 22);
    }

    await this._loadCodes();
    await this._connectBroadlink();
    await this._subscribeSensor();

    this.registerCapabilityListener('target_temperature', async (value) => {
      await this._sendCurrentState({ targetTemperature: value });
    });

    this.registerCapabilityListener('thermostat_mode', async (value) => {
      await this._sendCurrentState({ thermostatMode: value });
    });

    this.registerCapabilityListener('fan_speed', async (value) => {
      await this._sendCurrentState({ fanSpeed: value });
    });

    this.log('IR Thermostat device initialized');
  }

  async _loadCodes(codesFileOverride) {
    const codesFile = codesFileOverride || this.getSetting('codes_file') || '1291';
    const codesPath = path.join(__dirname, '..', '..', 'codes', `${codesFile}.json`);
    try {
      this._codes = new SmartIRCodes(codesPath);
      this.log(`Loaded SmartIR codes: ${this._codes.manufacturer} (${codesFile})`);
    } catch (err) {
      this.error(`Failed to load codes file ${codesFile}: ${err.message}`);
      this.setUnavailable(`IR codes file not found: ${codesFile}`);
    }
  }

  async _connectBroadlink(ipAddressOverride) {
    const ipAddress = ipAddressOverride || this.getSetting('ip_address');
    if (!ipAddress) {
      this.log('No Broadlink IP configured, skipping connection');
      return;
    }

    try {
      await this._sender.connect(ipAddress);
      this.setAvailable();
    } catch (err) {
      this.error(`Failed to connect to Broadlink at ${ipAddress}: ${err.message}`);
      this.setUnavailable(`Cannot reach Broadlink at ${ipAddress}`);
    }
  }

  async _subscribeSensor(sensorIdOverride) {
    const sensorId = sensorIdOverride || this.getSetting('temperature_sensor_id');
    if (!sensorId) {
      this.log('No temperature sensor configured');
      return;
    }

    try {
      const api = await HomeyAPI.createAppAPI({ homey: this.homey });
      const device = await api.devices.getDevice({ id: sensorId });

      const currentTemp = device.capabilitiesObj?.measure_temperature?.value;
      if (currentTemp != null) {
        await this.setCapabilityValue('measure_temperature', currentTemp);
        this.log(`Initial sensor temperature: ${currentTemp}`);
      }

      this._sensorListener = device.makeCapabilityInstance(
        'measure_temperature',
        (value) => {
          this.log(`Sensor temperature: ${value}`);
          this.setCapabilityValue('measure_temperature', value).catch(this.error);
        }
      );

      this.log(`Subscribed to temperature sensor: ${sensorId}`);
    } catch (err) {
      this.error(`Failed to subscribe to sensor ${sensorId}: ${err.message}`);
    }
  }

  async _sendCurrentState(overrides = {}) {
    if (!this._codes) {
      throw new Error('IR codes not loaded');
    }

    const mode = overrides.thermostatMode
      ?? this.getCapabilityValue('thermostat_mode')
      ?? 'off';

    if (mode === 'off') {
      const code = this._codes.getCommand('off');
      await this._sendIR(code);
      return;
    }

    const fan = overrides.fanSpeed
      ?? this.getCapabilityValue('fan_speed')
      ?? 'auto';
    const temp = overrides.targetTemperature
      ?? this.getCapabilityValue('target_temperature')
      ?? 22;

    const code = this._codes.getCommand(mode, fan, temp);
    await this._sendIR(code);
  }

  async _sendIR(base64Code) {
    if (!this._sender.isConnected) {
      this.error('Broadlink not connected, attempting reconnect...');
      await this._connectBroadlink();
      if (!this._sender.isConnected) {
        throw new Error('Broadlink not connected');
      }
    }

    try {
      await this._sender.sendIR(base64Code);
      this.log('IR command sent');
    } catch (err) {
      this.error(`Failed to send IR: ${err.message}`);
      this._sender.disconnect();
      throw new Error('Failed to send IR command');
    }
  }

  async onSettings({ oldSettings, newSettings, changedKeys }) {
    if (changedKeys.includes('ip_address')) {
      this._sender.disconnect();
      await this._connectBroadlink(newSettings.ip_address);
    }

    if (changedKeys.includes('codes_file')) {
      await this._loadCodes(newSettings.codes_file);
    }

    if (changedKeys.includes('temperature_sensor_id')) {
      if (this._sensorListener) {
        this._sensorListener.destroy();
        this._sensorListener = null;
      }
      await this._subscribeSensor(newSettings.temperature_sensor_id);
    }
  }

  async onDeleted() {
    if (this._sensorListener) {
      this._sensorListener.destroy();
    }
    this._sender.disconnect();
  }
}

module.exports = IRThermostatDevice;
