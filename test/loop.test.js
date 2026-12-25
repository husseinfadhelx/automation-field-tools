import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loopBudget, ne43, scale, toMilliamps } from '../src/index.js'

test('NAMUR NE43 bands', () => {
  const bands = [[3.6, 'fail'], [3.7, 'under'], [3.8, 'ok'], [4, 'ok'], [20.5, 'ok'], [20.8, 'over'], [21, 'fail']]
  for (const [mA, state] of bands) assert.equal(ne43(mA), state, `${mA} mA`)
})

test('scaling both ways', () => {
  assert.deepEqual(scale(12, 0, 10), { pv: 5, pct: 50 })
  assert.deepEqual(scale(4, -50, 150), { pv: -50, pct: 0 })
  assert.equal(toMilliamps(5, 0, 10), 12)
  assert.equal(toMilliamps(150, 150, -50), 4)
  assert.ok(Number.isNaN(toMilliamps(1, 5, 5)))
})

test('loop budget at 22 mA', () => {
  const b = loopBudget({ vs: 24, rl: 250, rc: 40, lift: 10.5 })
  assert.ok(Math.abs(b.vTx - 17.62) < 1e-9)
  assert.ok(Math.abs(b.maxR - 613.636) < 1e-3)
  assert.equal(b.ok, true)
  assert.equal(loopBudget({ vs: 12, rl: 250, rc: 100, lift: 10.5 }).ok, false)
  assert.equal(loopBudget({ vs: 5, lift: 10.5 }).maxR, 0)
})
