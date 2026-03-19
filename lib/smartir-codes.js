'use strict';

const fs = require('fs');

const HOMEY_TO_SMARTIR_MODE = {
  heat: 'heat',
  cool: 'cool',
  auto: 'heat_cool',
  dry: 'dry',
  fan_only: 'fan_only',
};

const SMARTIR_TO_HOMEY_MODE = Object.fromEntries(
  Object.entries(HOMEY_TO_SMARTIR_MODE).map(([k, v]) => [v, k])
);

const SWING_DEFAULT = 'off';

class SmartIRCodes {
  constructor(filePath) {
    const raw = fs.readFileSync(filePath, 'utf8');
    this._data = JSON.parse(raw);
  }

  get manufacturer() {
    return this._data.manufacturer;
  }

  get minTemperature() {
    return this._data.minTemperature;
  }

  get maxTemperature() {
    return this._data.maxTemperature;
  }

  get precision() {
    return this._data.precision || 1;
  }

  getOperationModes() {
    return this._data.operationModes.map(
      (m) => SMARTIR_TO_HOMEY_MODE[m] || m
    );
  }

  getFanModes() {
    return this._data.fanModes;
  }

  getCommand(mode, fan, temperature) {
    if (mode === 'off') {
      return this._data.commands.off;
    }

    const smartirMode = HOMEY_TO_SMARTIR_MODE[mode];
    if (!smartirMode || !this._data.commands[smartirMode]) {
      throw new Error(`Unknown mode: ${mode}`);
    }

    const modeCommands = this._data.commands[smartirMode];
    if (!modeCommands[fan]) {
      throw new Error(`Unknown fan mode: ${fan}`);
    }

    const fanCommands = modeCommands[fan];

    const swingCommands = this._hasSwingLevel(fanCommands)
      ? fanCommands[SWING_DEFAULT] || fanCommands
      : fanCommands;

    const temp = this._clampTemperature(temperature);
    const command = swingCommands[String(temp)];
    if (!command) {
      throw new Error(`No command found for ${mode}/${fan}/${temp}`);
    }
    return command;
  }

  _hasSwingLevel(fanCommands) {
    const firstKey = Object.keys(fanCommands)[0];
    return typeof fanCommands[firstKey] === 'object';
  }

  _clampTemperature(temperature) {
    const rounded = Math.round(temperature);
    return Math.max(this.minTemperature, Math.min(this.maxTemperature, rounded));
  }
}

module.exports = SmartIRCodes;
