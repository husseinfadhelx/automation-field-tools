/** 4-20 mA maths. */

/**
 * NAMUR NE43 state of a current.
 * 3.8 to 20.5 mA is the measuring range; 3.6 mA or less and 21 mA or more signal a failure.
 * @returns {'ok' | 'under' | 'over' | 'fail'}
 */
export function ne43(mA) {
  return mA <= 3.6 || mA >= 21 ? 'fail' : mA < 3.8 ? 'under' : mA > 20.5 ? 'over' : 'ok'
}

/** Engineering value and percent of span for a current. */
export function scale(mA, lrv, urv) {
  return { pv: lrv + ((urv - lrv) * (mA - 4)) / 16, pct: ((mA - 4) / 16) * 100 }
}

/** Current for an engineering value. NaN when the range has no span. */
export function toMilliamps(pv, lrv, urv) {
  return urv === lrv ? NaN : 4 + (16 * (pv - lrv)) / (urv - lrv)
}

/**
 * Loop voltage budget at 22 mA, the worst case.
 * vs supply V, vb barrier drop V, rl load ohm, rc total cable ohm, lift transmitter lift-off V.
 * maxR is the largest load + cable resistance the supply can drive.
 */
export function loopBudget({ vs, vb = 0, rl = 0, rc = 0, lift }) {
  const vTx = vs - vb - 0.022 * (rl + rc)
  const maxR = Math.max(0, (vs - vb - lift) / 0.022)
  return { vTx, maxR, ok: vTx >= lift }
}
