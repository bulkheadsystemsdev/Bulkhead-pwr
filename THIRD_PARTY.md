# Other people's work in Bulkhead-Pwr

The full licence texts are in [LICENCES.txt](LICENCES.txt), and the C library's in
[LICENCES-C-library.txt](LICENCES-C-library.txt).

## Victron

No Victron library is built into the firmware. The part that reads Victron equipment (`main/victron.cpp`) is Bulkhead's own
C++. The message layouts it reads are the same as in these:

| Project | Licence | What was used |
|---|---|---|
| [victron-ble](https://github.com/keshavdv/victron-ble) by keshavdv | Unlicense (public domain, no conditions) | The Instant Readout message layouts. Its recorded samples are used in `tests` to check Bulkhead's code. Bulkhead-Hub, the Raspberry Pi version, uses the library itself |
| Victron Energy's own published description of its Bluetooth "extra manufacturer data" | Published by Victron | The maker's own reference for the layouts |

Victron, SmartSolar, SmartShunt, Orion and the other names are trademarks of their owners. Bulkhead isn't made or approved by
Victron Energy or any other maker named here.

## Other Bluetooth equipment and the screen

The code is Bulkhead's own C++, written from or checked against these projects:

| Part | Project | Licence | What was used |
|---|---|---|---|
| Diesel heater | [diesel-heater-ble](https://github.com/Spettacolo83/diesel-heater-ble) 0.3.16 | MIT | Heater protocol written from it (`main/heaterproto.cpp`) |
| Bluetooth batteries (BMS) | [aiobmsble](https://github.com/patman15/aiobmsble) 1.0.0 by Patrick Loschmidt | Apache 2.0 | Message layouts and the rules for spotting each make, ported and rewritten in C++ for the makes the README lists (`main/bmsproto.cpp`, `main/bmsmatch.inc`). `tests/bms` replays its recorded conversations |
| Fridge | [BrassMonkeyFridgeMonitor](https://github.com/klightspeed/BrassMonkeyFridgeMonitor) and [Bodega-Bluetooth-LE-HASS](https://github.com/deeteeppg/Bodega-Bluetooth-LE-HASS) | MIT | Message layout (`main/fridgeproto.cpp`) |
| Renogy chargers and shunt | [renogy-ble](https://pypi.org/project/renogy-ble/) by Mitchell Carlson | Apache 2.0 | Register list, states and the shunt's message layout (`main/powerproto.cpp`) |
| EPEver controllers | [epevermodbus](https://github.com/rosswarren/epevermodbus) | MIT | Checked against it; the registers are EPEver's published ones (`main/powerproto.cpp`) |
| BTHome sensors | [bthome-ble](https://github.com/Bluetooth-Devices/bthome-ble) and the published [BTHome](https://bthome.io) format | MIT | Table of value types and sizes (`main/sensors.cpp`) |
| Govee thermometers | [govee-ble](https://github.com/Bluetooth-Devices/govee-ble) by J. Nick Koston | Apache 2.0 | How its readings are packed, rewritten in C++; test samples |
| Inkbird thermometers | [inkbird-ble](https://github.com/Bluetooth-Devices/inkbird-ble) | MIT | Message layout |
| Mopeka tank sensors | [mopeka-iot-ble](https://github.com/Bluetooth-Devices/mopeka-iot-ble) | MIT | Message layout, sensor types, and the figures that turn an echo time into a level |
| RuuviTag | [ruuvitag-ble](https://github.com/Bluetooth-Devices/ruuvitag-ble) | MIT | Message layout; test samples |
| SensorPush | [sensorpush-ble](https://github.com/Bluetooth-Devices/sensorpush-ble) | MIT | Message layout and value ranges; test samples |
| Tyre pressure caps | [tpms_ble](https://github.com/bkbilly/tpms_ble) | MIT | Message layouts |
| Screen boards | [Guition](https://github.com/Guition-JC/Guition) board files | MIT | Pin numbers and display timings (`main/board.cpp`) |

## Used to find out how something works, with no code taken

- **Junctek shunts, BM6 and BM2 battery monitors** (experimental): message layouts worked out and published by owners.
- **JBD batteries, SRNE and Votronic:** message layouts published by the makers or by owners.
- **Drum, tempo and song-part detection** (`main/dsp.cpp`): inspired by [WLED-DJ](https://github.com/haslanli/WLED-DJ) (MIT).

## Libraries built in

| Library | Licence |
|---|---|
| [ESP-IDF](https://github.com/espressif/esp-idf) with NimBLE, mdns, esp_lvgl_port, esp_lcd_touch, esp_codec_dev (only the ES8389 is built) | Apache 2.0 |
| Espressif Wi-Fi, Bluetooth and radio libraries | Apache 2.0 |
| [LVGL](https://lvgl.io) | MIT |
| FreeRTOS, cJSON, http_parser, dl_fft (from [esp-dl](https://github.com/espressif/esp-dl)) | MIT |
| lwIP, wpa_supplicant | BSD |
| Mbed TLS | Apache 2.0 (its other choice, GPL, isn't used) |
| picolibc and newlib (the C library) | BSD and similar |
| GCC's runtime libraries | GPL-3.0 with the GCC Runtime Library Exception, which allows use in closed products |
| [micro-ecc](https://github.com/kmackay/micro-ecc) by Kenneth MacKay (licence and update checks) | BSD 2-clause |
| [noble-ciphers](https://github.com/paulmillr/noble-ciphers) and [noble-hashes](https://github.com/paulmillr/noble-hashes) by Paul Miller (backup passwords, in the setup page) | MIT |
| [esp-sr](https://github.com/espressif/esp-sr) and its WakeNet9 "Jarvis" and MultiNet7 models (voice). Changed: the Flite text-to-sounds step is taken out, `dl_needed.cpp` is added | Espressif MIT: allowed **on Espressif chips only** |
| CMU Pronouncing Dictionary (in the speech file), rewritten in the letters MultiNet7 uses | BSD-style |

## Lettering

Inter and Montserrat (SIL Open Font Licence 1.1), and Font Awesome 5 Free symbols (font: SIL OFL 1.1).

## The installer page

[esptool-js](https://github.com/espressif/esptool-js) by Espressif (Apache 2.0) and pako (MIT and zlib).

## Bulkhead Fitout

[three.js](https://threejs.org) r128 (MIT) and Inter (SIL Open Font Licence 1.1). Their licences are in [fitout/LICENCES.txt](fitout/LICENCES.txt).
