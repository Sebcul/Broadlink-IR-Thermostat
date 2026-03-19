'use strict';

const Homey = require('homey');
const crypto = require('crypto');

class IRThermostatDriver extends Homey.Driver {
  async onInit() {
    this.log('IR Thermostat driver initialized');
  }

  async onPairListDevices() {
    return [
      {
        name: 'IR Thermostat',
        data: {
          id: crypto.randomUUID(),
        },
        settings: {
          ip_address: '',
          codes_file: '1291',
          temperature_sensor_id: '',
        },
      },
    ];
  }
}

module.exports = IRThermostatDriver;
