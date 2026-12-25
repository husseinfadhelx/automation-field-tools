/** Modbus RTU frame check and register decoding. */

export const FUNCTIONS = {
  1: 'Read Coils',
  2: 'Read Discrete Inputs',
  3: 'Read Holding Registers',
  4: 'Read Input Registers',
  5: 'Write Single Coil',
  6: 'Write Single Register',
  15: 'Write Multiple Coils',
  16: 'Write Multiple Registers',
}

/** Two hex digits, upper case. */
export const hex2 = (n) => n.toString(16).toUpperCase().padStart(2, '0')

/**
 * Bytes from hex text: "01 03 00 0A", "0x01,0x03", "0103000A" and "1 3 0 A" all work.
 * Returns null when any part is not hex, so a typo is never dropped in silence.
 */
export function parseHex(text) {
  const bytes = []
  for (const part of text.trim().split(/[\s,;:-]+/).filter(Boolean)) {
    const digits = part.replace(/^0x/i, '')
    if (!/^[0-9a-f]+$/i.test(digits) || (digits.length > 1 && digits.length % 2)) return null
    if (digits.length === 1) bytes.push(parseInt(digits, 16))
    else for (const pair of digits.match(/../g)) bytes.push(parseInt(pair, 16))
  }
  return bytes
}

/** CRC-16 for Modbus RTU: polynomial 0xA001, start value 0xFFFF. The low byte is sent first. */
export function crc16(bytes) {
  let crc = 0xffff
  for (const byte of bytes) {
    crc ^= byte
    for (let i = 0; i < 8; i++) crc = crc & 1 ? (crc >>> 1) ^ 0xa001 : crc >>> 1
  }
  return crc
}

/** The frame with its two CRC bytes added. */
export function appendCrc(bytes) {
  const crc = crc16(bytes)
  return [...bytes, crc & 0xff, crc >> 8]
}

/** True when the last two bytes are the right CRC for the bytes before them. */
export function checkCrc(frame) {
  return frame.length >= 4 && crc16(frame) === 0
}

/** Position in the received bytes of each byte A, B, C, D. A is the most significant. */
export const ORDERS = {
  ABCD: [0, 1, 2, 3],
  CDAB: [2, 3, 0, 1],
  BADC: [1, 0, 3, 2],
  DCBA: [3, 2, 1, 0],
}

/** Two registers (4 bytes as received) read as Float32, Int32 and UInt32 in every order. */
export function decodeRegisters(bytes) {
  if (!bytes || bytes.length !== 4) return null
  return Object.entries(ORDERS).map(([order, at]) => {
    const view = new DataView(Uint8Array.from(at, (i) => bytes[i]).buffer)
    return { order, float32: view.getFloat32(0), int32: view.getInt32(0), uint32: view.getUint32(0) }
  })
}

/** A Float32 value as the two registers a device would send, in every order. */
export function encodeFloat32(value) {
  const view = new DataView(new ArrayBuffer(4))
  view.setFloat32(0, value)
  return Object.entries(ORDERS).map(([order, at]) => {
    const [a, b, c, d] = at.map((i) => hex2(view.getUint8(i)))
    return { order, registers: `${a}${b} ${c}${d}` }
  })
}
