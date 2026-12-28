# Other people's work in Bulkhead-Pwr

**Diesel heater protocol** (`main/heaterproto.cpp`): written from
[diesel-heater-ble](https://github.com/Spettacolo83/diesel-heater-ble) 0.3.16, under this licence:

```
MIT License

Copyright (c) 2024 Spettacolo83

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

**Fridge protocol** (`main/fridgeproto.cpp`): the message layout was worked out by
[BrassMonkeyFridgeMonitor](https://github.com/klightspeed/BrassMonkeyFridgeMonitor). The code here is Bulkhead's own.

Libraries in `components/` keep their own licence files.

**Bluetooth BMS protocols** (`main/bmsproto.cpp`, `main/bmsmatch.inc`): the message layouts and advert matchers are
ported from [aiobmsble](https://github.com/patman15/aiobmsble) 1.0.0 by Patrick Loschmidt, under the Apache License 2.0
(https://www.apache.org/licenses/LICENSE-2.0). Changes: rewritten in C++ for the ESP32, only the 16 makes listed in the
README, results put into Bulkhead's own battery reading. `tests/bms` replays that library's own recorded test
conversations (also Apache-2.0) to check the port.

## Only in the experimental voice build
- **Speech recognition** (`components/esp-sr`, and its models WakeNet9 "Jarvis" and MultiNet7 in the speech file):
  [esp-sr](https://github.com/espressif/esp-sr) by Espressif, under the Espressif MIT licence, which allows use **on Espressif
  chips only**. Changed here: the Flite text-to-sounds step is taken out, and `dl_needed.cpp` is added.
- **Sound chip driver** (`components/esp_codec_dev`): Espressif, Apache License 2.0. Changed: only the ES8389 is built.
- **FFT** (`components/dl_fft`): from Espressif's [esp-dl](https://github.com/espressif/esp-dl), MIT licence.
- **Dictionary** (in the speech file): the CMU Pronouncing Dictionary, copyright (C) 1993-2015 Carnegie Mellon University,
  under its BSD-style licence, rewritten in the letters MultiNet7 uses.
- **Drum, tempo and song-part detection** (`main/dsp.cpp`): Bulkhead-Hub's own, inspired by
  [WLED-DJ](https://github.com/haslanli/WLED-DJ) (MIT); no code from it.

**Licence check** (`components/micro_ecc`): [micro-ecc](https://github.com/kmackay/micro-ecc) by Kenneth MacKay, BSD 2-clause
(`components/micro_ecc/LICENSE.txt`). The customer's flasher (`tools/licence`) contains
[esptool-js](https://github.com/espressif/esptool-js) by Espressif, Apache 2.0, with pako (MIT).
