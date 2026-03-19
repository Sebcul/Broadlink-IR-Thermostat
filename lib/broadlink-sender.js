'use strict';

const broadlink = require('node-broadlink');

class BroadlinkSender {
  constructor(log) {
    this._device = null;
    this._log = log || console.log;
  }

  async connect(ipAddress) {
    this._log(`Discovering Broadlink device at ${ipAddress}...`);

    let devices = await broadlink.discover(5000);
    let device = devices.find((d) => d.host.address === ipAddress);

    if (!device) {
      this._log('Broadcast discovery failed, trying direct unicast...');
      devices = await broadlink.discover(5000, [{ address: '0.0.0.0', broadcastAddress: ipAddress }]);
      device = devices[0];
    }

    if (!device) {
      throw new Error(`No Broadlink device found at ${ipAddress}`);
    }

    this._device = device;
    await this._device.auth();
    this._log(`Connected to Broadlink device: ${this._device.model}`);
  }

  async sendIR(base64Code) {
    if (!this._device) {
      throw new Error('Not connected to Broadlink device');
    }

    const buffer = Buffer.from(base64Code, 'base64');
    await this._device.sendData(buffer);
  }

  get isConnected() {
    return this._device !== null;
  }

  disconnect() {
    this._device = null;
  }
}

module.exports = BroadlinkSender;
