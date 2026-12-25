import assert from 'node:assert/strict'
import { test } from 'node:test'
import { appendCrc, checkCrc, crc16, decodeRegisters, encodeFloat32, parseHex } from '../src/index.js'

test('CRC matches the published check value and a known frame', () => {
  // CRC-16/MODBUS check value for the text "123456789"
  assert.equal(crc16([...'123456789'].map((c) => c.charCodeAt(0))), 0x4b37)
  // Read 10 holding registers from slave 1
  assert.deepEqual(appendCrc(parseHex('01 03 00 00 00 0A')).slice(-2), [0xc5, 0xcd])
})

test('a received frame is checked, and one wrong byte is caught', () => {
  assert.equal(checkCrc(parseHex('01 03 00 00 00 0A C5 CD')), true)
  assert.equal(checkCrc(parseHex('01 03 00 00 00 0B C5 CD')), false)
  assert.equal(checkCrc([]), false)
})

test('hex input', () => {
  const frame = [1, 3, 0, 10]
  for (const s of ['01 03 00 0A', '0x01,0x03,0x00,0x0a', '0103000A', '1 3 0 A', '01-03-00-0a']) assert.deepEqual(parseHex(s), frame, s)
  for (const s of ['01 0G', '010', 'hello']) assert.equal(parseHex(s), null, s)
  assert.deepEqual(parseHex('  '), [])
})

test('Float32 round-trips through every byte order', () => {
  for (const { order, registers } of encodeFloat32(12.56)) {
    const row = decodeRegisters(parseHex(registers)).find((r) => r.order === order)
    assert.ok(Math.abs(row.float32 - 12.56) < 1e-5, order)
  }
  assert.equal(encodeFloat32(12.56)[0].registers, '4148 F5C3')
  assert.equal(decodeRegisters([1, 2, 3]), null)
})
