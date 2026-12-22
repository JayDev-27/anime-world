// Three's directional intensity is illuminance at normal incidence. Pre-expose
// it while it is still a scalar so the half-float target, unlit paint and
// emissive materials share a useful range. Tone mapping stays at the very end.
// See Filament's saturation-based camera model in docs/realm-light.md.
export function preExpose(lux: number, ev100: number): number {
  return Math.max(0, lux) / (1.2 * 2 ** ev100)
}

function sky(keyLux: number, fillLux: number, ev100: number) {
  return Object.freeze({ key: preExpose(keyLux, ev100), fill: preExpose(fillLux, ev100) })
}

// Fill is an effective hemisphere including ground bounce. Endpoints have
// separate exposure values to model adaptation. Blend exposed values, never
// raw daylight with raw moonlight, for a continuous dawn or storm transition.
export const lightLevels = {
  grove: sky(96_000, 49_000, 14.5),
  sunset: sky(8_200, 3_000, 11),
  sea: sky(86_600, 58_200, 14.75),
  harborNight: sky(0.22, 0.185, -2.5),
  valley: sky(88_000, 44_800, 14.5),
  moon: sky(0.18, 0.185, -2.5),
  desert: sky(100_000, 59_500, 15.13),
  dunesNight: sky(0.116, 0.136, -2.5),
}
