# Field tools for instrument engineers

Three tools in one page that works offline, in Arabic and English:

- **Ex marking reader:** paste an ATEX or IECEx marking such as `II 2G Ex db eb IIC T4 Gb` and see what each part means and which zones the protection level suits.
- **4-20 mA loop:** current to engineering value, NAMUR NE43 state, and the voltage budget at 22 mA.
- **Modbus RTU:** check or add a CRC, and read two registers as Float32, Int32 and UInt32 in every byte order.

**Use it now:** download this repository, unpack it and open `index.html`. The tools also run on [husseinfadhel.com/en/workshop](https://husseinfadhel.com/en/workshop) ([بالعربي](https://husseinfadhel.com/ar/workshop)).

![The Ex marking reader, the 4-20 mA calculator and the Modbus tool](docs/screenshot.png)

<div dir="rtl">

ثلاث أدوات لمهندسي وفنيي أجهزة القياس في صفحة واحدة تعمل بدون إنترنت: قراءة ترميز Ex على لوحة الجهاز، وحسابات حلقة 4-20 mA، وفحص إطارات Modbus RTU. حمّل المشروع وافتح ملف `index.html`.

</div>

## Read this before using the Ex reader

It is for learning and first checks. It does not replace the device certificate, the manufacturer's instructions, the area classification study or IEC 60079. The zones it shows cover the protection level alone: the gas or dust group and the temperature must fit as well.

When a marking is incomplete or contradicts itself, the reader picks the weaker level or gives no zone, and says why:

| Marking | Answer |
|---|---|
| `Ex d IIB T3` | Zones 1 and 2. The EPL is missing, so it comes from the type of protection. |
| `Ex ia IIIC T135°C` | Zones 20, 21 and 22, never gas zones, because IIIC is a dust group. |
| `II (1) G [Ex ia Ga] IIC` | No zone. Square brackets mean associated apparatus, such as a barrier. |
| `II 3G Ex ia IIC T4 Ga` | Zone 2 only. The category and the EPL disagree. |
| `Ex h IIC T4` | No zone. The code `h` does not fix the level without an EPL. |

Not covered: North American Class and Division markings, matching a named gas to a device, and intrinsic safety loop calculations. If you find a marking it reads wrongly, please open an issue with the text of the plate.

## Use the calculations in your code

`src/` has no dependencies and works in Node 20 or later and in browsers.

```js
import { appendCrc, decodeEx, decodeRegisters, loopBudget, parseHex, scale } from './src/index.js'

scale(12, 0, 10)                                    // { pv: 5, pct: 50 }
loopBudget({ vs: 24, rl: 250, rc: 40, lift: 10.5 }) // { vTx: 17.62, maxR: 613.6, ok: true }
appendCrc(parseHex('01 03 00 00 00 0A'))            // [1, 3, 0, 0, 0, 10, 0xC5, 0xCD]
decodeRegisters(parseHex('4148 F5C3'))[0].float32   // about 12.56

const [marking] = decodeEx('Ex ia IIC T6 Ga')
marking.zones                                       // ['Zone 0', 'Zone 1', 'Zone 2']
marking.warnings                                    // []
```

`decodeEx` returns a list, because one plate can carry a gas marking and a dust marking.

## Change it

Edit the files in `src/`, then:

```
npm run build   # writes index.html
npm test
```

## Related

- [st-lab](https://github.com/husseinfadhelx/st-lab): Structured Text simulator for the browser
- [industrial-automation-glossary-ar-en](https://github.com/husseinfadhelx/industrial-automation-glossary-ar-en): automation terms in Arabic and English

## Author and licence

Hussein Fadhel Al-Ali, control, automation and IIoT engineer, Basra, Iraq. [husseinfadhel.com](https://husseinfadhel.com)

Code: MIT, see [LICENSE](LICENSE). The fonts in `fonts/` keep their own licence, see `fonts/LICENSE.txt`.
