# Broadlink IR Thermostat for Homey

A Homey app that controls air conditioning units via infrared signals using a Broadlink RM device and SmartIR code libraries.

## How It Works

The app acts as a bridge between Homey's thermostat interface and your IR-controlled AC unit. When you adjust temperature, mode, or fan speed in Homey, the app looks up the corresponding IR command from a SmartIR code file and transmits it through your Broadlink RM device.

## Features

- **Thermostat control** — set target temperature (18–30°C), operation mode, and fan speed
- **Operation modes** — off, heat, cool, auto, dry, fan only
- **Fan speeds** — auto, high, medium, low, quiet
- **Temperature sensor integration** — optionally link an external Homey temperature sensor for real-time readings
- **SmartIR compatibility** — uses standard SmartIR JSON code files (Base64-encoded)

## Supported AC Models

Currently ships with codes for Fujitsu models:

| Code File | Model(s)                                      |
|-----------|-----------------------------------------------|
| 1280      | AR-RBE1E                                      |
| 1281      | Standard Fujitsu                               |
| 1282      | AR-JW11                                        |
| 1283      | AR-AB5                                         |
| 1284      | AR-REG1U                                       |
| 1285      | AR-RCE1E / AR-PZ2                              |
| 1286      | AR-JE5                                         |
| 1287      | ASYG-LMCE / AR-REB1E / AR-REM7E / AR-REW2E    |
| 1288      | AR-AB8                                         |
| 1289      | AR-REW1E                                       |
| 1290      | AR-RFL7J                                       |
| 1291      | AR-REF1E (default)                             |
| 1292      | ASYG18LF / AR-RY12                             |
| 1293      | ASYG07LM / AR-REB1E                            |
| 1294      | AR-RY4                                         |
| 999999    | AR-REF3E                                       |

Additional models can be added by placing SmartIR-compatible JSON files in the `codes/` directory.

## Requirements

- [Homey](https://homey.app/) (v5.0.0 or later)
- A Broadlink RM device on the same network
- An IR-controlled air conditioner

## Setup

1. Install the app on your Homey
2. Add an "IR Thermostat" device through the Homey pairing flow
3. Configure the device settings:
   - **Broadlink IP address** — the local IP of your Broadlink RM device
   - **AC model** — select your air conditioner's remote model from the dropdown
   - **Temperature sensor** *(optional)* — a Homey device ID for current room temperature readings

## Development

### Install dependencies

```bash
npm install
```

### Run tests

```bash
npm test
```

### Project structure

```
├── app.js                    # Homey app entry point
├── .homeycompose/            # Homey Compose source files
│   └── capabilities/         # Custom capability definitions
├── drivers/ir-thermostat/
│   ├── device.js             # Device logic (state management, IR sending)
│   └── driver.js             # Pairing flow
├── lib/
│   ├── broadlink-sender.js   # Broadlink device communication
│   └── smartir-codes.js      # SmartIR code file parser
├── codes/                    # SmartIR IR code files (JSON)
└── test/                     # Unit tests
```

## Adding Custom AC Codes

1. Find or create a SmartIR-compatible JSON file for your AC model (see [SmartIR](https://github.com/smartHomeHub/SmartIR) for a large collection)
2. Place the JSON file in the `codes/` directory
3. Select the new code file in the device settings

## License

See [LICENSE](LICENSE) for details.
