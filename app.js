'use strict';

const Homey = require('homey');

class IRThermostatApp extends Homey.App {
  async onInit() {
    this.log('IR Thermostat app started');
  }
}

module.exports = IRThermostatApp;
