// Executed in an instrumented browser tab. Use the same frozen simulation and
// one distinct Three frame per sample. If the first two frames differ, capture
// two more of each and compare the per-channel medians. An isolated lane that
// also flickers in repeated renders must never mask a persistent missing pixel.
export function compareFrames(full, limited, changedView) {
  const a = full(),
    b = limited()
  const difference = (p, q, k) =>
    Math.max(Math.abs(p[k] - q[k]), Math.abs(p[k + 1] - q[k + 1]), Math.abs(p[k + 2] - q[k + 2]))
  let first = 0,
    peak = 0
  for (let k = 0; k < a.length; k += 4) {
    const d = difference(a, b, k)
    if (d > 1) first++
    peak = Math.max(peak, d)
  }
  let mismatch = first,
    repeat = 0
  if (first) {
    const a1 = full(),
      b1 = limited(),
      a2 = full(),
      b2 = limited()
    const median = (x, y, z) => Math.max(Math.min(x, y), Math.min(Math.max(x, y), z))
    mismatch = 0
    for (let k = 0; k < a.length; k += 4) {
      if (
        difference(a, a1, k) > 1 ||
        difference(b, b1, k) > 1 ||
        difference(a, a2, k) > 1 ||
        difference(b, b2, k) > 1
      )
        repeat++
      for (let j = k; j < k + 3; j++) {
        if (Math.abs(median(a[j], a1[j], a2[j]) - median(b[j], b1[j], b2[j])) > 1) {
          mismatch++
          break
        }
      }
    }
  }
  // A stale presentation texture, empty readback or reused pass must fail.
  const moved = changedView()
  let changed = 0
  for (let k = 0; k < a.length; k += 4) if (Math.abs(moved[k + 1] - a[k + 1]) > 3) changed++
  return { first, peak, repeat, mismatch, changed: changed / (a.length / 4) }
}
