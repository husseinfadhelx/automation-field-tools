/** Every word the page shows, in Arabic and English. */
const FLAME = ['الانفجار يبقى داخل الغلاف ولا ينتقل إلى الخارج', 'An internal explosion stays inside the enclosure']
const INCREASED = ['تصميم يمنع الشرر والحرارة الزائدة في التشغيل العادي', 'Built so that no sparks or excess heat occur in normal operation']
const RESIN = ['المكونات مغمورة في مادة عازلة', 'Parts are embedded in compound']
const PRESSURE = ['غاز حماية بضغط أعلى يمنع دخول الغاز القابل للاشتعال', 'Protective gas at overpressure keeps the explosive atmosphere out']
const p = (ar, en, note) => ({ ar: [ar, note?.[0]], en: [en, note?.[1]] })

export const PROTECTION_TEXT = {
  d: p('مقاوم للهب', 'Flameproof', FLAME), da: p('مقاوم للهب، مستوى a', 'Flameproof, level a', FLAME), db: p('مقاوم للهب، مستوى b', 'Flameproof, level b', FLAME), dc: p('مقاوم للهب، مستوى c', 'Flameproof, level c', FLAME),
  e: p('أمان معزز', 'Increased safety', INCREASED), eb: p('أمان معزز، مستوى b', 'Increased safety, level b', INCREASED), ec: p('أمان معزز، مستوى c', 'Increased safety, level c', INCREASED),
  ia: p('أمان ذاتي، مستوى a', 'Intrinsic safety, level a', ['طاقة الدائرة محدودة حتى مع عطلين', 'Circuit energy stays limited with two faults']),
  ib: p('أمان ذاتي، مستوى b', 'Intrinsic safety, level b', ['طاقة الدائرة محدودة حتى مع عطل واحد', 'Circuit energy stays limited with one fault']),
  ic: p('أمان ذاتي، مستوى c', 'Intrinsic safety, level c', ['طاقة الدائرة محدودة في التشغيل العادي', 'Circuit energy is limited in normal operation']),
  m: p('تغليف بالراتنج', 'Encapsulation', RESIN), ma: p('تغليف بالراتنج، مستوى a', 'Encapsulation, level a', RESIN), mb: p('تغليف بالراتنج، مستوى b', 'Encapsulation, level b', RESIN), mc: p('تغليف بالراتنج، مستوى c', 'Encapsulation, level c', RESIN),
  o: p('غمر بالسائل', 'Liquid immersion'), ob: p('غمر بالسائل، مستوى b', 'Liquid immersion, level b'), oc: p('غمر بالسائل، مستوى c', 'Liquid immersion, level c'),
  q: p('تعبئة بالمسحوق', 'Powder filling'), qb: p('تعبئة بالمسحوق', 'Powder filling'),
  p: p('ضغط داخلي', 'Pressurized enclosure', PRESSURE), px: p('ضغط داخلي px', 'Pressurized enclosure px', PRESSURE), py: p('ضغط داخلي py', 'Pressurized enclosure py', PRESSURE), pz: p('ضغط داخلي pz', 'Pressurized enclosure pz', PRESSURE),
  pxb: p('ضغط داخلي pxb', 'Pressurized enclosure pxb', PRESSURE), pyb: p('ضغط داخلي pyb', 'Pressurized enclosure pyb', PRESSURE), pzc: p('ضغط داخلي pzc', 'Pressurized enclosure pzc', PRESSURE),
  n: p('حماية نوع n', 'Type n'), nA: p('لا يولد شرراً (nA)', 'Non-sparking (nA)'), nC: p('تماسات محمية (nC)', 'Protected sparking contacts (nC)'), nR: p('تنفس محدود (nR)', 'Restricted breathing (nR)'), nL: p('طاقة محدودة (nL)', 'Energy limited (nL)'),
  nAc: p('لا يولد شرراً (nA)', 'Non-sparking (nA)'), nCc: p('تماسات محمية (nC)', 'Protected sparking contacts (nC)'), nRc: p('تنفس محدود (nR)', 'Restricted breathing (nR)'),
  ta: p('غلاف محكم ضد الغبار، مستوى a', 'Dust protection by enclosure, level a'), tb: p('غلاف محكم ضد الغبار، مستوى b', 'Dust protection by enclosure, level b'), tc: p('غلاف محكم ضد الغبار، مستوى c', 'Dust protection by enclosure, level c'),
  s: p('حماية خاصة', 'Special protection'), sa: p('حماية خاصة، مستوى a', 'Special protection, level a'), sb: p('حماية خاصة، مستوى b', 'Special protection, level b'), sc: p('حماية خاصة، مستوى c', 'Special protection, level c'),
  h: p('معدات غير كهربائية (ISO 80079-36)', 'Non-electrical equipment (ISO 80079-36)'),
  'op is': p('إشعاع بصري آمن ذاتياً', 'Optical radiation, inherently safe'), 'op pr': p('إشعاع بصري محمي', 'Optical radiation, protected'), 'op sh': p('إشعاع بصري مع قطع تلقائي', 'Optical radiation, with interlock'),
}

export const TEXT = {
  ar: {
    title: 'أدوات أجهزة القياس', lead: 'حلقة 4-20 mA و Modbus RTU وترميز Ex في صفحة واحدة تعمل بدون إنترنت.', other: 'English', nav: 'الأدوات',
    ex: {
      title: 'ترميز Ex', input: 'الترميز كما هو مكتوب على لوحة الجهاز', examples: 'أمثلة', zones: 'الزونات', none: 'لا تُعطى زونة لهذا الترميز',
      associated: 'جهاز مرتبط', categories: ['حماية عالية جداً', 'حماية عالية', 'حماية عادية'], levels: ['عالٍ جداً', 'عالٍ', 'عادي'],
      G: 'غاز', D: 'غبار', M: 'مناجم',
      kinds: { atex: 'مجموعة وفئة ATEX', group: 'المجموعة', temp: 'صنف الحرارة', tempRange: 'مدى صنف الحرارة', surface: 'أعلى حرارة سطح', epl: 'مستوى حماية المعدات EPL', protection: 'نوع الحماية', ip: 'درجة حماية الغلاف', ambient: 'حرارة المحيط' },
      groups: { I: 'مناجم: الميثان', II: 'غازات، بدون تقسيم', IIA: 'غازات مثل البروبان', IIB: 'غازات مثل الإيثيلين', 'IIB+H2': 'غازات IIB مع الهيدروجين', IIC: 'الهيدروجين والأسيتيلين، وهي الأشد', IIIA: 'ألياف قابلة للاشتعال', IIIB: 'غبار غير موصل', IIIC: 'غبار موصل، وهو الأشد' },
      surface: (c) => `سطح الجهاز لا يتجاوز ${c}°C`, range: (c) => `يعتمد على حرارة المحيط. أسوأ حالة ${c}°C`,
      ip: 'مقاومة الغلاف للأجسام الصلبة والماء', ambient: 'المدى الذي تصح فيه الشهادة',
      warnings: {
        unknown: 'لم أتعرف على: {x}. الحروف الكبيرة والصغيرة مهمة: db نوع حماية و Db مستوى حماية للغبار.',
        noEx: 'لا يوجد رمز Ex في النص، فلا يمكن قراءته كترميز كامل.',
        noProtection: 'لا يوجد نوع حماية بعد Ex.',
        associatedOnly: 'الأقواس المربعة تعني جهازاً مرتبطاً، مثل الحاجز. يُركّب خارج المنطقة الخطرة إلا إذا كان له نوع حماية آخر.',
        associatedPart: 'الجزء بين الأقواس المربعة يصف دائرة تخرج من الجهاز، وليس مكان تركيب الجهاز نفسه.',
        noGroup: 'مجموعة الغاز أو الغبار غير مكتوبة.', noTemperature: 'صنف الحرارة أو حرارة السطح غير مكتوبة.',
        inferred: 'مستوى EPL غير مكتوب. أُخذ من أضعف نوع حماية في الترميز.',
        levelNotStated: 'لا يمكن معرفة مستوى الحماية من الرموز المكتوبة. راجع الشهادة.',
        levelConflict: 'أجزاء الترميز لا تعطي نفس المستوى. اعتُمد الأضعف. راجع الشهادة.',
        atmosphereConflict: 'أجزاء الترميز تتكلم عن أجواء مختلفة، غاز وغبار. راجع الكتابة على اللوحة.',
        protectionConflict: 'نوع الحماية لا يناسب مجموعة الغاز أو الغبار المكتوبة.',
        boundary: 'الجهاز يُركّب على الحد بين زونتين. الزونات هنا للجانب الأقل حماية، والشهادة تحدد أي جزء يكون في أي جانب.',
        mining: 'معدات المجموعة I للمناجم، ولا تُصنف بالزونات.',
        component: 'الحرف U يعني مكوّناً غير كامل. لا يُركّب وحده.',
        specialConditions: 'الحرف X يعني شروطاً خاصة مكتوبة في الشهادة. اقرأها قبل التركيب.',
        oldMarking: 'EEx ترميز أوروبي قديم.',
      },
      note: 'للتعلم والفحص الأولي فقط. القرار يعتمد على شهادة الجهاز ودليل المصنّع ودراسة تصنيف المنطقة ومعايير IEC 60079. الزونات تخص مستوى الحماية وحده: تأكد أيضاً من المجموعة والحرارة.',
    },
    loop: {
      title: 'حلقة 4-20 mA', scale: 'تحويل القيمة', budget: 'ميزانية الجهد عند 22 mA', mA: 'التيار (mA)', lrv: 'بداية المدى', urv: 'نهاية المدى', unit: 'الوحدة', pv: 'القيمة', span: 'من المدى',
      vs: 'جهد المزود (V)', rl: 'مقاومة الحمل (Ω)', rc: 'مقاومة الكابل ذهاباً وإياباً (Ω)', vb: 'هبوط الحاجز (V)', lift: 'أقل جهد للمرسل (V)', vTx: 'الجهد عند المرسل', maxR: 'أعلى مقاومة للحمل والكابل',
      ok: 'الجهد كافٍ', bad: 'الجهد غير كافٍ. قلل المقاومة أو ارفع جهد المزود.', state: { ok: 'ضمن مدى القياس (NE43)', under: 'تحت مدى القياس (NE43)', over: 'فوق مدى القياس (NE43)', fail: 'إشارة عطل (NE43)' }, bad_number: 'اكتب رقماً صحيحاً في كل خانة.',
    },
    modbus: {
      title: 'Modbus RTU', frame: 'فحص إطار', frameIn: 'بايتات الإطار (HEX)', good: 'الإطار ينتهي بـ CRC صحيح.', add: 'لا يوجد CRC صحيح في النهاية. إذا كان الإطار بدون CRC فأضف:', full: 'الإطار مع CRC', fn: 'الدالة', exception: 'رد خطأ من الجهاز على الدالة',
      regs: 'سجلان إلى قيمة', regsIn: 'السجلان (HEX)', order: 'الترتيب', encode: 'قيمة إلى سجلين', value: 'قيمة Float32', badHex: 'هذا ليس HEX صحيحاً.', four: 'اكتب سجلين، أي 4 بايتات.', empty: 'اكتب بايتات الإطار.',
    },
    foot: 'من عمل حسين فاضل العلي', site: 'النسخة على الموقع', code: 'الكود على GitHub',
  },
  en: {
    title: 'Instrument field tools', lead: '4-20 mA loops, Modbus RTU and Ex markings in one page that works offline.', other: 'العربية', nav: 'Tools',
    ex: {
      title: 'Ex marking', input: 'The marking as printed on the nameplate', examples: 'Examples', zones: 'Zones', none: 'No zone is given for this marking',
      associated: 'associated apparatus', categories: ['very high protection', 'high protection', 'normal protection'], levels: ['very high', 'high', 'enhanced'],
      G: 'gas', D: 'dust', M: 'mining',
      kinds: { atex: 'ATEX group and category', group: 'Group', temp: 'Temperature class', tempRange: 'Temperature class range', surface: 'Highest surface temperature', epl: 'Equipment protection level (EPL)', protection: 'Type of protection', ip: 'Enclosure rating', ambient: 'Ambient temperature' },
      groups: { I: 'Mining: methane', II: 'Gases, no subdivision', IIA: 'Gases such as propane', IIB: 'Gases such as ethylene', 'IIB+H2': 'IIB gases plus hydrogen', IIC: 'Hydrogen and acetylene, the most severe', IIIA: 'Combustible flyings', IIIB: 'Non-conductive dust', IIIC: 'Conductive dust, the most severe' },
      surface: (c) => `The surface stays at or below ${c}°C`, range: (c) => `Depends on ambient temperature. Worst case ${c}°C`,
      ip: 'Resistance of the enclosure to solids and water', ambient: 'The range the certificate covers',
      warnings: {
        unknown: 'Not recognized: {x}. Capital letters matter: db is a type of protection, Db is a dust protection level.',
        noEx: 'There is no Ex symbol, so this cannot be read as a full marking.',
        noProtection: 'There is no type of protection after Ex.',
        associatedOnly: 'Square brackets mean associated apparatus, such as a barrier. It is installed outside the hazardous area unless it has another type of protection.',
        associatedPart: 'The part in square brackets describes a circuit leaving the device, not where the device itself may go.',
        noGroup: 'The gas or dust group is missing.', noTemperature: 'The temperature class or surface temperature is missing.',
        inferred: 'The EPL is missing. It was taken from the weakest type of protection in the marking.',
        levelNotStated: 'The protection level cannot be known from these codes. Check the certificate.',
        levelConflict: 'Parts of the marking give different levels. The weaker one is used. Check the certificate.',
        atmosphereConflict: 'Parts of the marking are about different atmospheres, gas and dust. Check the plate again.',
        protectionConflict: 'This type of protection does not fit the gas or dust group.',
        boundary: 'The device sits on the boundary between two zones. The zones here are for the less protected side; the certificate says which part goes where.',
        mining: 'Group I equipment is for mines and is not rated by zone.',
        component: 'U means an incomplete component. It is not installed on its own.',
        specialConditions: 'X means special conditions are written in the certificate. Read them before installing.',
        oldMarking: 'EEx is an old European marking.',
      },
      note: 'For learning and first checks only. The decision rests on the device certificate, the manufacturer\'s instructions, the area classification study and IEC 60079. Zones cover the protection level alone: check the group and temperature as well.',
    },
    loop: {
      title: '4-20 mA loop', scale: 'Scaling', budget: 'Voltage budget at 22 mA', mA: 'Current (mA)', lrv: 'Lower range value', urv: 'Upper range value', unit: 'Unit', pv: 'Value', span: 'of span',
      vs: 'Supply (V)', rl: 'Load resistance (Ω)', rc: 'Cable resistance, both ways (Ω)', vb: 'Barrier drop (V)', lift: 'Transmitter minimum voltage (V)', vTx: 'Voltage at the transmitter', maxR: 'Largest load plus cable',
      ok: 'Enough voltage', bad: 'Not enough voltage. Lower the resistance or raise the supply.', state: { ok: 'In the measuring range (NE43)', under: 'Below the measuring range (NE43)', over: 'Above the measuring range (NE43)', fail: 'Failure signal (NE43)' }, bad_number: 'Enter a valid number in every field.',
    },
    modbus: {
      title: 'Modbus RTU', frame: 'Check a frame', frameIn: 'Frame bytes (HEX)', good: 'The frame ends with a correct CRC.', add: 'There is no correct CRC at the end. If the frame has none yet, add:', full: 'Frame with CRC', fn: 'Function', exception: 'Error reply from the device to function',
      regs: 'Two registers to a value', regsIn: 'Registers (HEX)', order: 'Order', encode: 'A value to two registers', value: 'Float32 value', badHex: 'This is not valid hex.', four: 'Enter two registers, 4 bytes in all.', empty: 'Enter the frame bytes.',
    },
    foot: 'Made by Hussein Fadhel Al-Ali', site: 'Version on the website', code: 'Code on GitHub',
  },
}
