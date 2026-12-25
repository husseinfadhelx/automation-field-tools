/**
 * Reads ATEX / IECEx equipment markings such as "II 2G Ex db eb IIC T4 Gb".
 *
 * It explains a marking, it does not approve equipment. When a marking is incomplete or its parts
 * disagree, the reader takes the weaker level or gives no zone at all, and says why in `warnings`.
 */

/** Protection level 0, 1 or 2 (a, b, c) for gas (G) and dust (D). No entry: that code gives none. */
const level = (g, d) => ({ ...(g === undefined ? {} : { G: g }), ...(d === undefined ? {} : { D: d }) })

export const PROTECTION = {
  d: level(1), da: level(0), db: level(1), dc: level(2),
  e: level(1), eb: level(1), ec: level(2),
  ia: level(0, 0), ib: level(1, 1), ic: level(2, 2),
  m: level(1), ma: level(0, 0), mb: level(1, 1), mc: level(2, 2),
  o: level(1), ob: level(1), oc: level(2),
  q: level(1), qb: level(1),
  px: level(1), py: level(1), pz: level(2),
  pxb: level(1, 1), pyb: level(1, 1), pzc: level(2, 2),
  n: level(2), nA: level(2), nC: level(2), nR: level(2), nL: level(2),
  nAc: level(2), nCc: level(2), nRc: level(2),
  ta: level(undefined, 0), tb: level(undefined, 1), tc: level(undefined, 2),
  // The code alone does not fix the level for these: the EPL has to be on the plate.
  p: {}, s: {}, sa: {}, sb: {}, sc: {}, h: {}, 'op is': {}, 'op pr': {}, 'op sh': {},
}

export const GROUPS = {
  I: 'M', II: 'G', IIA: 'G', IIB: 'G', 'IIB+H2': 'G', IIC: 'G', IIIA: 'D', IIIB: 'D', IIIC: 'D',
}

/** Highest surface temperature of each class, in °C. */
export const TEMPERATURE = { T1: 450, T2: 300, T3: 200, T4: 135, T5: 100, T6: 85 }

const EPL = {
  Ga: ['G', 0], Gb: ['G', 1], Gc: ['G', 2],
  Da: ['D', 0], Db: ['D', 1], Dc: ['D', 2],
  Ma: ['M', 0], Mb: ['M', 1],
}

export const ZONES = { G: ['Zone 0', 'Zone 1', 'Zone 2'], D: ['Zone 20', 'Zone 21', 'Zone 22'] }

/** Own codes only: "constructor" is in every object, but it is not an Ex code. */
const has = (table, code) => Object.hasOwn(table, code)

const CATEGORY = /^(?:[123](?:\/[123])?)(?:G\/D|GD|G|D)?$/

/** Stands in the text for an ambient range, followed by its number in the list. */
const AMBIENT = '\uE000'

function tokenize(text) {
  return text
    .normalize('NFKC')
    .replace(/[<>⟨⟩]/g, ' ')
    .replace(/\u2212/g, '-')
    // a temperature written with spaces, a class range, and IIB + H2 are one item each
    .replace(/\bT\s*(\d{2,3})\s*°?\s*C\b/g, 'T$1°C')
    .replace(/\b(T[1-6])\s*(?:\.{2,3}|-|–|\/|to)\s*(T[1-6])\b/g, '$1...$2')
    .replace(/\bIIB\s*\+\s*H\s*2\b/g, 'IIB+H2')
    .replace(/([[\]()])/g, ' $1 ')
    .split(/[\s,;]+/)
    .filter(Boolean)
}

const newMarking = () => ({ parts: [], protections: [], groups: [], epls: [], categories: [], temps: [], unknown: [], ex: false, associated: false, flags: new Set() })

/** Old plates join codes: "Ex de IIC" means d and e. */
function splitProtection(token) {
  if (has(PROTECTION, token)) return [token]
  if (/^[demoq]{2,4}$/.test(token) && new Set(token).size === token.length) return [...token]
  const parts = token.split(/[/+]/)
  return parts.length > 1 && parts.every((p) => has(PROTECTION, p)) ? parts : null
}

function read(tokens, ambients) {
  const markings = []
  let m = newMarking()
  let square = false
  const next = () => { markings.push(m); m = newMarking() }

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    if (t === '[') { square = true; continue }
    if (t === ']') { square = false; continue }
    if (t === '(' || t === ')') continue
    if (t[0] === AMBIENT && has(ambients, t.slice(1))) {
      m.parts.push({ code: ambients[+t.slice(1)], kind: 'ambient' })
      continue
    }

    if (/^[EA]?Ex$/i.test(t)) {
      if (!square && m.ex) next()
      m.ex = true
      if (/^EEx$/i.test(t)) m.flags.add('oldMarking')
      continue
    }

    // ATEX part: "II 2G", "II 2 G", "II 1/2G", "II (1) 2G", "I M2"
    if (!square && (t === 'I' || t === 'II')) {
      const found = []
      let j = i + 1
      let round = false
      for (; j < tokens.length; j++) {
        const c = tokens[j]
        if (c === '(') { round = true; continue }
        if (c === ')') { round = false; continue }
        if (t === 'I' ? /^M[12]$/.test(c) : CATEGORY.test(c)) found.push({ code: c, associated: round })
        else if (found.length && /^(G|D|GD)$/.test(c)) for (const f of found) f.code += /[GD]$/.test(f.code) ? '' : c
        else break
      }
      if (found.length) {
        if (m.ex) next()
        // "II (1) 2G": the letter after the second category belongs to both
        const letter = (found.at(-1).code.match(/[GD/]+$/) || [''])[0]
        for (const f of found) {
          const code = /[GDM]/.test(f.code) ? f.code : f.code + letter
          m.parts.push({ code: f.associated ? `${t} (${code})` : `${t} ${code}`, kind: 'atex', category: code, associated: f.associated })
          if (!f.associated) m.categories.push(code)
        }
        i = j - 1
        continue
      }
    }

    if (has(GROUPS, t) || (t.includes('/') && t.split('/').every((g) => has(GROUPS, g)))) {
      for (const g of t.split('/')) {
        if (!square) m.groups.push(g)
        m.parts.push({ code: g, kind: 'group', associated: square })
      }
      continue
    }

    const range = t.match(/^(T[1-6])\.\.\.(T[1-6])$/)
    if (range || has(TEMPERATURE, t)) {
      const max = Math.max(...(range ? range.slice(1) : [t]).map((c) => TEMPERATURE[c]))
      if (!square) m.temps.push(max)
      m.parts.push({ code: t, kind: range ? 'tempRange' : 'temp', celsius: max, associated: square })
      continue
    }
    const surface = t.match(/^T(\d{2,3})°C$/)
    if (surface) {
      if (!square) m.temps.push(+surface[1])
      m.parts.push({ code: t, kind: 'surface', celsius: +surface[1], associated: square })
      continue
    }

    const epls = t.split('/')
    if (epls.every((e) => has(EPL, e))) {
      if (!square) {
        m.epls.push(...epls)
        if (epls.length > 1 && EPL[epls[0]][0] === EPL[epls[1]][0]) m.flags.add('boundary')
      }
      m.parts.push({ code: t, kind: 'epl', epls, associated: square })
      continue
    }

    const optical = t === 'op' && ['is', 'pr', 'sh'].includes(tokens[i + 1]) ? `op ${tokens[++i]}` : null
    const codes = optical ? [optical] : splitProtection(t)
    if (codes) {
      for (const code of codes) {
        if (square) m.associated = true
        else m.protections.push(code)
        m.parts.push({ code, kind: 'protection', associated: square })
      }
      continue
    }

    if (/^IP[0-9X]{2}[A-Z]*$/.test(t)) { m.parts.push({ code: t, kind: 'ip' }); continue }
    if (t === 'X' || /\d{3,}X$/.test(t)) { m.flags.add('specialConditions'); continue }
    if (t === 'U' || /\d{3,}U$/.test(t)) { m.flags.add('component'); continue }
    m.unknown.push(t)
  }
  if (m.ex || m.parts.length || m.unknown.length || !markings.length) markings.push(m)
  return markings
}

/**
 * A plate has one certificate, so "U" or "X" at its end covers every marking on it, and one ATEX
 * category such as "II 2GD" can stand before separate gas and dust markings.
 */
function share(markings) {
  for (const flag of ['component', 'specialConditions'])
    if (markings.some((m) => m.flags.has(flag))) for (const m of markings) m.flags.add(flag)

  const atmosphereOf = (m) =>
    new Set([...m.groups.map((g) => GROUPS[g]), ...m.epls.map((e) => EPL[e][0])])
  for (let i = 0; i < markings.length; i++) {
    const stated = markings[i].categories
    let end = i + 1
    while (end < markings.length && !markings[end].categories.length) end++
    if (!stated.length || end === i + 1) continue
    for (const m of markings.slice(i, end)) {
      const [a, other] = atmosphereOf(m)
      const mine = stated
        .filter((c) => (a && c.includes(a)) || !/[GDM]/.test(c))
        .map((c) => c.replace(/[GD/]+$/, a))
      // Gas and dust in one marking, or no category that fits: keep them all, so a conflict shows.
      m.categories = a && !other && mine.length ? mine : stated
    }
    i = end - 1
  }
  return markings
}

function judge(m) {
  const warnings = new Set(m.flags)
  const levels = {}
  const withhold = (why) => { warnings.add(why); return finish([]) }
  const finish = (zones) => ({ parts: m.parts, unknown: m.unknown, levels, zones, warnings: [...warnings] })

  if (m.unknown.length) warnings.add('unknown')
  if (!m.ex) return withhold('noEx')
  if (warnings.has('component')) return finish([])
  if (!m.protections.length) return withhold(m.associated ? 'associatedOnly' : 'noProtection')
  if (m.associated) warnings.add('associatedPart')

  const byGroup = new Set(m.groups.map((g) => GROUPS[g]))
  const byEpl = new Set(m.epls.map((e) => EPL[e][0]))
  const byCategory = new Set(m.categories.flatMap((c) => (c[0] === 'M' ? ['M'] : c.match(/[GD]/g) || [])))
  if (!byGroup.size) warnings.add('noGroup')
  if (!m.temps.length) warnings.add('noTemperature')

  const atmospheres = byGroup.size ? byGroup : byEpl.size ? byEpl : byCategory
  if (atmospheres.has('M')) warnings.add('mining')

  // The group, the EPL and the category must talk about the same atmosphere.
  for (const stated of [byEpl, byCategory])
    if (stated.size && [...stated, ...atmospheres].some((a) => !(stated.has(a) && atmospheres.has(a)))) return withhold('atmosphereConflict')

  const zones = []
  for (const a of ['G', 'D']) {
    if (!atmospheres.has(a)) continue
    const epl = m.epls.filter((e) => EPL[e][0] === a).map((e) => EPL[e][1])
    const category = m.categories.filter((c) => c.includes(a) || !/[GDM]/.test(c)).flatMap((c) => c.match(/[123]/g).map((n) => +n - 1))
    if (category.length && m.categories.some((c) => c.includes('/') && /\d\/\d/.test(c))) warnings.add('boundary')

    const known = m.protections.map((p) => PROTECTION[p][a])
    const noLevel = m.protections.some((p) => !Object.keys(PROTECTION[p]).length)
    const wrongAtmosphere = m.protections.some((p) => Object.keys(PROTECTION[p]).length && PROTECTION[p][a] === undefined)
    // Codes for the other atmosphere are normal on a plate that covers gas and dust together.
    const own = known.filter((l) => l !== undefined)
    if (wrongAtmosphere && (atmospheres.size === 1 || !own.length)) { warnings.add('protectionConflict'); continue }

    const stated = [...epl, ...category]
    const fromCodes = own.length ? Math.max(...own) : undefined
    if (!stated.length) {
      if (fromCodes === undefined || noLevel || m.unknown.length) { warnings.add('levelNotStated'); continue }
      warnings.add('inferred')
      levels[a] = fromCodes
    } else {
      const all = fromCodes === undefined ? stated : [...stated, fromCodes]
      levels[a] = Math.max(...all)
      const best = (list) => (list.length ? Math.max(...list) : levels[a])
      if (best(epl) !== levels[a] || best(category) !== levels[a] || (fromCodes ?? 0) > Math.max(...stated)) warnings.add('levelConflict')
    }
    zones.push(...ZONES[a].slice(levels[a]))
  }
  return finish(zones)
}

/**
 * Reads the text of a nameplate. One plate can hold several markings, for example one for gas and
 * one for dust, so the result is a list. Codes are case-sensitive: "db" is a protection type and
 * "Db" is a dust protection level.
 */
export function decodeEx(text) {
  const ambients = []
  const rest = text.replace(/\(?\s*(?:[-−+]?\d+\s*°?\s*C?\s*(?:≤|<=|<)\s*T\s*a(?:mb)?\s*(?:≤|<=|<)\s*[-−+]?\d+\s*°?\s*C|T\s*a(?:mb)?\s*[:=]?\s*[-−+]?\d+\s*°?\s*C?\s*(?:to|\.{2,3}|…)\s*[-−+]?\d+\s*°?\s*C)\s*\)?/g, (hit) => ` ${AMBIENT}${ambients.push(hit.replace(/^[\s(]+|[\s)]+$/g, '')) - 1} `)
  if (!rest.replace(/\uE000\d+/g, '').trim()) return []
  return share(read(tokenize(rest), ambients)).map(judge)
}
