'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const SmartIRCodes = require('../lib/smartir-codes');

const FIXTURE_PATH = path.join(__dirname, 'fixtures', 'test-codes.json');

describe('SmartIRCodes', () => {
  describe('load', () => {
    it('loads a SmartIR JSON file', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.equal(codes.manufacturer, 'TestBrand');
      assert.equal(codes.minTemperature, 18);
      assert.equal(codes.maxTemperature, 22);
    });

    it('throws on missing file', () => {
      assert.throws(() => new SmartIRCodes('/nonexistent.json'), {
        code: 'ENOENT',
      });
    });
  });

  describe('getOperationModes', () => {
    it('returns Homey-mapped mode IDs', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      const modes = codes.getOperationModes();
      assert.deepEqual(modes, ['heat', 'cool', 'auto', 'dry', 'fan_only']);
    });
  });

  describe('getFanModes', () => {
    it('returns fan modes from JSON', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.deepEqual(codes.getFanModes(), ['auto', 'high', 'low']);
    });
  });

  describe('getCommand', () => {
    it('returns off command', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.equal(codes.getCommand('off'), 'OFF_CODE_BASE64');
    });

    it('returns command for heat/auto/18', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.equal(codes.getCommand('heat', 'auto', 18), 'HEAT_AUTO_OFF_18');
    });

    it('returns command for cool/auto/20', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.equal(codes.getCommand('cool', 'auto', 20), 'COOL_AUTO_OFF_20');
    });

    it('maps Homey auto mode to SmartIR heat_cool', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.equal(codes.getCommand('auto', 'auto', 18), 'AUTO_AUTO_OFF_18');
    });

    it('returns command for dry mode', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.equal(codes.getCommand('dry', 'auto', 20), 'DRY_AUTO_OFF_20');
    });

    it('returns command for fan_only mode', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.equal(codes.getCommand('fan_only', 'auto', 18), 'FAN_AUTO_OFF_18');
    });

    it('returns command for heat/high/19', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.equal(codes.getCommand('heat', 'high', 19), 'HEAT_HIGH_OFF_19');
    });

    it('clamps temperature to min', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.equal(codes.getCommand('heat', 'auto', 15), 'HEAT_AUTO_OFF_18');
    });

    it('clamps temperature to max', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.equal(codes.getCommand('heat', 'auto', 35), 'HEAT_AUTO_OFF_22');
    });

    it('rounds temperature to nearest integer', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.equal(codes.getCommand('heat', 'auto', 18.7), 'HEAT_AUTO_OFF_19');
    });

    it('throws on invalid mode', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.throws(() => codes.getCommand('turbo', 'auto', 20), {
        message: /Unknown mode/,
      });
    });

    it('throws on invalid fan mode', () => {
      const codes = new SmartIRCodes(FIXTURE_PATH);
      assert.throws(() => codes.getCommand('heat', 'turbo', 20), {
        message: /Unknown fan mode/,
      });
    });
  });
});
