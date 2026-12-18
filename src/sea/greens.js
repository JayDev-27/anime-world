// Ground plan in metres relative to the Judicial Pier centre line.
export const lawns = []
export const orchard = []
export const keep = { z: -347, rx: 47.5, rz: 35.5 }
export function onKeep(x, z, margin = 0) {
  return (x / (keep.rx - margin)) ** 2 + ((z - keep.z) / (keep.rz - margin)) ** 2 <= 1
}
for (const s of [-1, 1]) {
  // Widths meet the stone kerbs. Axial breaks are kept open as footpaths.
  const bed = (x, z, w, d) => lawns.push({ x: s * x, z, w, d })
  bed(11.23, 49.5, 9.54, 45)
  bed(11.23, 23.5, 9.54, 7)
  bed(26.5, 23.5, 21, 7)
  bed(21.99, -28, 30, 28)
  for (const z of [-56, -78, -100, -122]) bed(9.44, z, 2.55, 13.6)
  for (const z of [-46, -140]) bed(41, z, 54, 4.66)
  bed(59, -164, 20, 31)
  bed(17, -231, 12.8, 7.9)
  bed(26, -244, 6, 36)
  bed(11.5, -259, 23, 6)
  const tree = (x, z, h) => orchard.push({ x: s * x, z, h })
  for (let i = 0; i < 5; i++)
    tree(
      12.7 + 1.26 * Math.sin(5 * i + s),
      29 + 9.1 * i + s * 1.63,
      4.7 + 2.3 * Math.cos(i * 3 + s) ** 2,
    )
  for (const [x, z, h] of [
    [26, 23, 6.6],
    [32, -17, 7],
    [13, -23, 6],
    [26, -27, 8.5],
    [32, -39, 6],
    [16, -32, 5.6],
    [12, -231, 5.9],
    [27, -241, 6.7],
    [27, -253, 5.7],
    [53, -157, 6.9],
    [60, -174, 8.2],
    [36, -337, 7],
    [40, -351, 6.4],
    [31, -364, 8.5],
    [17, -371, 7.9],
    [7, -376, 5.3],
  ])
    tree(x, z, h)
}
// Salt-tolerant trees in the planting pockets beside the boardwalks.
export const planters = [31, 46, 64]
for (const side of [-1, 1])
  for (const [i, z] of planters.entries())
    orchard.push({ x: side * 31.13, z, h: [5.4, 4.6, 6.1][i] + 0.31 * side })
export function pierPlanter(x, z) {
  return Math.abs(Math.abs(x) - 31.13) < 1.02 && planters.some((v) => Math.abs(z - v) < 1.47)
}
export function hitsTree(x, z) {
  if (pierPlanter(x, z)) return true
  return orchard.some((t) => Math.abs(t.z - z) < 0.67 && (t.x - x) ** 2 + (t.z - z) ** 2 < 0.44)
}
export function keepWalk(x, z) {
  const u = Math.abs(x)
  if (!onKeep(x, z, 1.28)) return false
  if ((u - 26) ** 2 + (z + 330) ** 2 < 6.31 ** 2) return false
  if (z < -326.3 && z > -359.52 && u < 28.08) return u < 5.86
  return true
}
