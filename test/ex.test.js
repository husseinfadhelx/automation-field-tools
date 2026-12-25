import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decodeEx } from '../src/index.js'

const GAS = ['Zone 0', 'Zone 1', 'Zone 2']
const DUST = ['Zone 20', 'Zone 21', 'Zone 22']

/** Marking, zones, and warnings that must be present. */
const one = (text, zones, warnings = []) => {
  const list = decodeEx(text)
  assert.equal(list.length, 1, `${text}: one marking`)
  assert.deepEqual(list[0].zones, zones, `${text}: zones`)
  for (const w of warnings) assert.ok(list[0].warnings.includes(w), `${text}: ${w} missing from ${list[0].warnings}`)
  if (!warnings.length) assert.deepEqual(list[0].warnings, [], `${text}: no warnings expected`)
  return list[0]
}

test('complete markings', () => {
  one('II 2G Ex db eb IIC T4 Gb', GAS.slice(1))
  one('II 2 G Ex db eb IIC T4 Gb', GAS.slice(1))
  one('Ex ia IIC T6 Ga', GAS)
  one('II 3G Ex nA IIA T3 Gc', GAS.slice(2))
  one('Ex tb IIIC T135°C Db', DUST.slice(1))
  one('Ex tb IIIC T 135 °C Db', DUST.slice(1))
  one('Ex op is IIC T6 Ga', GAS)
  one('Ex db IIB + H2 T4 Gb', GAS.slice(1))
})

test('dust markings never give gas zones, even without an EPL', () => {
  one('Ex ia IIIC T135°C', DUST, ['inferred'])
  one('Ex mb IIIC T135°C', DUST.slice(1), ['inferred'])
  one('Ex db IIIC T135°C', [], ['protectionConflict'])
})

test('a missing EPL is taken from the weakest protection type', () => {
  one('Ex d IIB T3', GAS.slice(1), ['inferred'])
  one('Ex ia ec IIC T4', GAS.slice(2), ['inferred'])
  one('EEx de IIC T5', GAS.slice(1), ['oldMarking', 'inferred'])
})

test('no level is guessed when the code does not fix it', () => {
  one('Ex h IIC T4', [], ['levelNotStated'])
  one('Ex h IIC T4 Gb', GAS.slice(1))
  one('Ex zz ia IIC T4', [], ['unknown', 'levelNotStated'])
})

test('associated apparatus gets no zone by itself', () => {
  one('II (1) G [Ex ia Ga] IIC', [], ['associatedOnly'])
  one('[Ex ia] IIC', [], ['associatedOnly'])
  one('II 2(1)G Ex db [ia Ga] IIC T4 Gb', GAS.slice(1), ['associatedPart'])
})

test('parts that disagree give the weaker level or nothing', () => {
  one('II 3G Ex ia IIC T4 Ga', GAS.slice(2), ['levelConflict'])
  one('Ex ib IIC T4 Ga', GAS.slice(1), ['levelConflict'])
  one('Ex tb IIIC T135°C Gb', [], ['atmosphereConflict'])
  one('II 2D Ex db IIC T4 Gb', [], ['atmosphereConflict'])
})

test('boundary equipment counts as the weaker side', () => {
  one('II 1/2G Ex ia/db IIC T6 Ga/Gb', GAS.slice(1), ['boundary'])
})

test('gas and dust on one plate', () => {
  const [gas, dust] = decodeEx('II 2G Ex db IIC T6...T4 Gb II 2D Ex tb IIIC T85°C Db')
  assert.deepEqual(gas.zones, GAS.slice(1))
  assert.equal(gas.parts.find((p) => p.kind === 'tempRange').celsius, 135)
  assert.deepEqual(dust.zones, DUST.slice(1))
  assert.deepEqual(decodeEx('Ex ia IIC/IIIC T4 T135°C Ga/Da')[0].zones, [...GAS, ...DUST])
})

test('mining, components, special conditions, ambient', () => {
  one('I M2 Ex db I Mb', [], ['mining'])
  one('Ex db IIC Gb U', [], ['component'])
  one('Ex db IIC T4 Gb X', GAS.slice(1), ['specialConditions'])
  assert.ok(one('Ex db IIC T4 Gb (-40°C ≤ Ta ≤ +60°C)', GAS.slice(1)).parts.some((p) => p.kind === 'ambient'))
  assert.ok(one('Ex db IIC T4 Gb Ta -20...+40°C', GAS.slice(1)).parts.some((p) => p.kind === 'ambient'))
})

test('text that is not a marking', () => {
  one('hello', [], ['unknown', 'noEx'])
  one('II 2G IIC T4 Gb', [], ['noEx'])
  assert.deepEqual(decodeEx('  '), [])
})

test('a bracketed group belongs to the other device', () => {
  one('Ex ib [ia IIIC Da] IIC T4 Gb', GAS.slice(1), ['associatedPart'])
})

test('a category without G or D still limits the level', () => {
  one('II 3 Ex ia IIC T4 Ga', GAS.slice(2), ['levelConflict'])
})

test('a type for gas and a type for dust each give their own level', () => {
  one('Ex db tb IIC/IIIC T4 T135°C', [...GAS.slice(1), ...DUST.slice(1)], ['inferred'])
  one('Ex h tb IIC/IIIC T4 T135°C', [], ['levelNotStated'])
})

test('an EPL below the protection type is normal, not a conflict', () => {
  one('II 2G Ex ia IIC T4 Gb', GAS.slice(1))
})

test('one ATEX category for separate gas and dust markings', () => {
  for (const atex of ['II 2GD', 'II 2G/D', 'II 2G II 2D']) {
    const [gas, dust] = decodeEx(`${atex} Ex db IIC T4 Gb Ex tb IIIC T135°C Db`)
    assert.deepEqual([gas.zones, gas.warnings], [GAS.slice(1), []], atex)
    assert.deepEqual([dust.zones, dust.warnings], [DUST.slice(1), []], atex)
  }
  const [gas, dust] = decodeEx('II 3GD Ex db IIC T4 Gb Ex tb IIIC T135°C Db')
  assert.deepEqual([gas.zones, dust.zones], [GAS.slice(2), DUST.slice(2)])
  const wrong = decodeEx('II 2D Ex db IIC T4 Gb Ex tb IIIC T135°C Db')
  assert.ok(wrong[0].warnings.includes('atmosphereConflict'))
  one('II 2GD Ex db IIC T4 Gb', [], ['atmosphereConflict'])
})

test('U and X at the end cover the whole plate', () => {
  const u = decodeEx('Ex db IIC T4 Gb Ex tb IIIC T135°C Db U')
  assert.deepEqual(
    u.map((m) => m.zones),
    [[], []],
  )
  const x = decodeEx('Ex db IIC T4 Gb Ex tb IIIC T135°C Db X')
  assert.ok(x.every((m) => m.warnings.includes('specialConditions')))
})

test('an ambient range stays with the marking it is written in', () => {
  const ranges = (text) =>
    decodeEx(text).map((m) => m.parts.filter((p) => p.kind === 'ambient').map((p) => p.code))
  assert.deepEqual(ranges('Ex db IIC T4 Gb -20°C ≤ Ta ≤ +40°C Ex tb IIIC T135°C Db'), [
    ['-20°C ≤ Ta ≤ +40°C'],
    [],
  ])
  assert.deepEqual(
    ranges('Ex db IIC T4 Gb -20°C ≤ Ta ≤ +40°C Ex tb IIIC T135°C Db -20°C ≤ Ta ≤ +60°C'),
    [['-20°C ≤ Ta ≤ +40°C'], ['-20°C ≤ Ta ≤ +60°C']],
  )
  assert.deepEqual(decodeEx('-20°C ≤ Ta ≤ +40°C'), [])
})

test('names every object has are just unknown text', () => {
  for (const word of ['__proto__', 'constructor', 'toString']) one(word, [], ['unknown', 'noEx'])
})

test('a shared ATEX category that does not fit is reported on every marking', () => {
  const dust = decodeEx('II 2G Ex db IIC T4 Gb Ex tb IIIC T135°C Db')[1]
  assert.deepEqual([dust.zones, dust.warnings], [[], ['atmosphereConflict']])
  const both = decodeEx('II 3G Ex db IIC T4 Gb Ex ia IIC/IIIC T4 Ga/Da')[1]
  assert.deepEqual([both.zones, both.warnings], [[], ['atmosphereConflict']])
})

test('a temperature in brackets is not the temperature of the host', () => {
  one('Ex ib [ia IIC T4 Ga] IIIC Db', DUST.slice(1), ['associatedPart', 'noTemperature'])
})

test('Ex in capitals or small letters is accepted', () => {
  one('EX db IIC T4 Gb', GAS.slice(1))
  one('ex db IIC T4 Gb', GAS.slice(1))
})
