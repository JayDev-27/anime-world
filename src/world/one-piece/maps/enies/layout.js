export const courtX = 760
export const paving = 2.54
export const falls = Object.freeze({ z: -128, radius: 151, depth: 114 })
export const crossing = Object.freeze({
  id: 'judicial-crossing', start: -186, end: -226, width: 11.8, margin: 0.67, thickness: 1.85,
})
export const gates = [
  { id: 'main', z: 13, half: 26.5, gap: 5.53 },
  { id: 'island', z: -36, half: 18, gap: 6.08 },
]

// A capsule around the island spine includes the station and the rear shore.
// Blend at sea. Never move the simulation clock to noon.
export function daylightWeight(x, z) {
  const distance = Math.hypot(x - courtX, z - Math.max(-382, Math.min(96, z)))
  const t = Math.max(0, Math.min(1, (330 - distance) / 155))
  return t * t * (3 - 2 * t)
}

export const hesitation = Object.freeze({
  id: 'hesitation', start: -262, end: -318.5, width: 14, margin: 1.22,
  center: -287.51, length: 62.03, beamY: 1.701, thickness: 1.55,
})
export const soffit = hesitation.beamY - hesitation.thickness / 2
export function belowDeck(x, z) {
  return Math.abs(x - courtX) < hesitation.width / 2 + 0.35 &&
    Math.abs(z - hesitation.center) < hesitation.length / 2 + 0.35
}
