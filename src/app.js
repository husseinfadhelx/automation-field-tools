import { loopBudget, ne43, scale } from './loop.js'
import { appendCrc, checkCrc, decodeRegisters, encodeFloat32, FUNCTIONS, hex2, parseHex } from './modbus.js'
import { decodeEx, GROUPS, ZONES } from './ex.js'
import { PROTECTION_TEXT, TEXT } from './text.js'

const $ = (id) => document.getElementById(id)
const el = (tag, cls, ...kids) => {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  node.append(...kids.filter((k) => k !== undefined && k !== ''))
  return node
}
const code = (text) => { const b = el('bdi', 'code', text); b.dir = 'ltr'; return b }
/** A number with a dot or a comma, in Latin or Arabic digits. NaN when it is anything else. */
const number = (id) => {
  const s = $(id).value.trim().replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,٫]/, '.')
  return s === '' ? NaN : Number(s)
}

let lang = 'ar'
let t = TEXT.ar

/** Keeps "4-20 mA" and "135°C" in reading order inside Arabic text, with Unicode isolates. */
const bidi = (text) => (lang === 'ar' ? text.replace(/[A-Za-z0-9](?:[A-Za-z0-9 .+°-]*[A-Za-z0-9])?/g, '\u2066$&\u2069') : text)

/* ---------------- Ex ---------------- */
function describe(part) {
  const x = t.ex
  switch (part.kind) {
    case 'atex': {
      if (part.category[0] === 'M') return x.M
      const levels = part.category.match(/[123]/g).map((n) => x.categories[n - 1]).join(' / ')
      const about = [...(part.category.match(/[GD]/g) || [])].map((a) => x[a]).join(' / ')
      return [levels, about].filter(Boolean).join(' · ')
    }
    case 'group': return x.groups[part.code]
    case 'temp': case 'surface': return x.surface(part.celsius)
    case 'tempRange': return x.range(part.celsius)
    case 'epl': return part.epls.map((e) => `${x[e[0]]} · ${x.levels['abc'.indexOf(e[1])]}`).join(' / ')
    case 'protection': return PROTECTION_TEXT[part.code][lang][0]
    default: return x[part.kind]
  }
}

function drawEx() {
  const out = $('ex-out')
  out.replaceChildren()
  for (const m of decodeEx($('ex-in').value)) {
    const box = el('div', 'marking')
    const list = el('dl', 'parts')
    for (const part of m.parts) {
      const note = part.kind === 'protection' ? PROTECTION_TEXT[part.code][lang][1] : ''
      list.append(el('div', 'part', el('dt', '', code(part.code)), el('dd', '', el('span', 'kind', bidi(t.ex.kinds[part.kind]) + (part.associated ? ` · ${t.ex.associated}` : '')), el('span', 'what', bidi(describe(part))), note ? el('span', 'note', note) : '')))
    }
    if (m.parts.length) box.append(list)
    const row = el('p', 'zones', el('span', 'zones-label', m.zones.length ? t.ex.zones : t.ex.none))
    const asked = new Set(m.parts.filter((p) => p.kind === 'group' && !p.associated).map((p) => GROUPS[p.code]))
    for (const a of ['G', 'D']) if (m.zones.length && (asked.has(a) || m.zones.some((z) => ZONES[a].includes(z)))) for (const z of ZONES[a]) {
      const yes = m.zones.includes(z)
      const chip = el('span', yes ? 'zone yes' : 'zone no', yes ? '✓ ' : '✕ ', z)
      chip.dir = 'ltr'
      row.append(chip)
    }
    box.append(row)
    if (m.warnings.length) box.append(el('ul', 'warnings', ...m.warnings.map((w) => {
      const [before, after] = t.ex.warnings[w].split('{x}').map(bidi)
      return after === undefined ? el('li', '', before) : el('li', '', before, code(m.unknown.join(' ')), after)
    })))
    out.append(box)
  }
}

/* ---------------- 4-20 mA ---------------- */
function drawLoop() {
  const mA = number('l-ma')
  const lrv = number('l-lrv')
  const urv = number('l-urv')
  const good = [mA, lrv, urv].every(Number.isFinite)
  const { pv, pct } = scale(mA, lrv, urv)
  $('l-pv').textContent = good ? `${+pv.toFixed(3)} ${$('l-unit').value}` : '…'
  $('l-pct').textContent = good ? `${pct.toFixed(1)}%` : ''
  $('l-bar').style.inlineSize = good ? `${Math.max(0, Math.min(100, pct))}%` : '0'
  const state = good ? ne43(mA) : 'fail'
  $('l-state').textContent = good ? bidi(t.loop.state[state]) : t.loop.bad_number
  $('l-state').className = `state ${state === 'ok' ? 'good' : 'bad'}`

  const v = Object.fromEntries(['vs', 'rl', 'rc', 'vb', 'lift'].map((k) => [k, number(`l-${k}`)]))
  const valid = Object.values(v).every(Number.isFinite)
  const b = loopBudget(v)
  $('l-vtx').textContent = valid ? `${b.vTx.toFixed(2)} V` : '…'
  $('l-maxr').textContent = valid ? `${Math.floor(b.maxR)} Ω` : '…'
  $('l-ok').textContent = valid ? (b.ok ? t.loop.ok : t.loop.bad) : t.loop.bad_number
  $('l-ok').className = `state ${valid && b.ok ? 'good' : 'bad'}`
}

/* ---------------- Modbus ---------------- */
function drawModbus() {
  const x = t.modbus
  const bytes = parseHex($('m-frame').value)
  const ends = !!bytes && checkCrc(bytes)
  const full = !bytes || !bytes.length ? null : ends ? bytes : appendCrc(bytes)
  const say = $('m-say')
  say.className = `state ${ends ? 'good' : bytes?.length ? '' : 'bad'}`
  say.replaceChildren(!bytes ? bidi(x.badHex) : !bytes.length ? x.empty : bidi(ends ? x.good : x.add), ...(full && !ends ? [' ', code(full.slice(-2).map(hex2).join(' '))] : []))
  $('m-full').textContent = full ? full.map(hex2).join(' ') : '…'
  const fn = full && full.length > 3 ? full[1] : undefined
  $('m-fn').textContent = fn === undefined ? '…' : fn & 0x80 ? `${x.exception} ${fn & 0x7f}` : `${fn} ${FUNCTIONS[fn] || ''}`

  const regs = parseHex($('m-regs').value)
  const rows = decodeRegisters(regs)
  $('m-regs-say').textContent = !regs ? bidi(x.badHex) : rows ? '' : x.four
  $('m-rows').replaceChildren(...(rows || []).map((r) => el('tr', '', el('th', '', r.order), el('td', '', String(+r.float32.toPrecision(7))), el('td', '', String(r.int32)), el('td', '', String(r.uint32)))))

  const value = number('m-value')
  $('m-enc').replaceChildren(...(Number.isFinite(value) ? encodeFloat32(value) : []).map((r) => el('tr', '', el('th', '', r.order), el('td', '', r.registers))))
}

/* ---------------- page ---------------- */
function setLanguage(next) {
  lang = next
  t = TEXT[lang]
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  document.title = t.title
  for (const node of document.querySelectorAll('[data-t]')) node.textContent = bidi(node.dataset.t.split('.').reduce((o, k) => o[k], t))
  $('nav').setAttribute('aria-label', t.nav)
  $('lang').lang = lang === 'ar' ? 'en' : 'ar'
  $('site').href = `https://husseinfadhel.com/${lang}/workshop`
  drawEx(); drawLoop(); drawModbus()
}

for (const b of document.querySelectorAll('[data-ex]')) b.onclick = () => { $('ex-in').value = b.dataset.ex; drawEx() }
$('ex-in').oninput = drawEx
$('loop').oninput = drawLoop
$('modbus').oninput = drawModbus
$('lang').onclick = () => {
  setLanguage(lang === 'ar' ? 'en' : 'ar')
  try { history.replaceState(null, '', `?lang=${lang}${location.hash}`) } catch { /* some browsers refuse this for a page opened from a folder */ }
}
setLanguage(new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ar')
