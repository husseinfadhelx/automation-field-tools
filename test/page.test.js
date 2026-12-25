import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { buildPage } from '../build.mjs'
import { PROTECTION } from '../src/ex.js'
import { PROTECTION_TEXT, TEXT } from '../src/text.js'

test('index.html is built from the current src/', () => {
  assert.equal(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), buildPage(), 'run npm run build')
})

test('Arabic and English have the same texts', () => {
  const keys = (o, at = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${at}${k}.`) : `${at}${k}`))
  assert.deepEqual(keys(TEXT.ar).sort(), keys(TEXT.en).sort())
})

test('every protection type has a text, and every warning too', () => {
  assert.deepEqual(Object.keys(PROTECTION_TEXT).sort(), Object.keys(PROTECTION).sort())
  const source = readFileSync(new URL('../src/ex.js', import.meta.url), 'utf8')
  const used = [...source.matchAll(/(?:warnings\.add|flags\.add|withhold)\(([^)]*)\)/g)].flatMap((m) => [...m[1].matchAll(/'(\w+)'/g)].map((w) => w[1]))
  assert.deepEqual([...new Set(used)].sort(), Object.keys(TEXT.en.ex.warnings).sort())
})
