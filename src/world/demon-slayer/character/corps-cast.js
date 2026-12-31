// The valley's thirteen fighters, as plain data that anything may import.
// Name, stature, hair roots, hair ends, iris, haori.
export const corps = {
  tanjiro: ['Tanjiro Kamado', 1.65, 0x311528, 0x9b3344, 0x953755, 0x189479],
  nezuko: ['Nezuko Kamado', 1.55, 0x24182a, 0xcb582b, 0xf78bbf, 0x422c39],
  zenitsu: ['Zenitsu Agatsuma', 1.645, 0xffdd62, 0xf67b28, 0xcc7026, 0xffbc27],
  inosuke: ['Inosuke Hashibira', 1.64, 0x78655d, 0xb9a494, 0x43caff, 0x765444],
  flame: ['Kyojuro Rengoku', 1.77, 0xffd54b, 0xe93818, 0xe86821, 0xfff5df],
  mist: ['Muichiro Tokito', 1.6, 0x111728, 0x4ebfb3, 0x3fc4c5, 0x1a2732],
  sound: ['Tengen Uzui', 1.98, 0xf5f2f7, 0xa6a5c6, 0xb62960, 0x313144],
  butterfly: ['Shinobu Kocho', 1.51, 0x231e39, 0x8352bb, 0x8353bd, 0xe2f6e4],
  love: ['Mitsuri Kanroji', 1.67, 0xf48bac, 0xb1db50, 0x94c96a, 0xfff5ee],
  serpent: ['Obanai Iguro', 1.62, 0x181722, 0x403648, 0x35aa9b, 0xfff8e6],
  stone: ['Gyomei Himejima', 2.35, 0x181726, 0x322b34, 0xf9f6fa, 0x696c3c],
  water: ['Giyu Tomioka', 1.76, 0x101526, 0x293353, 0x3455a5, 0x7e2437],
  wind: ['Sanemi Shinazugawa', 1.79, 0xfaf2e9, 0xb1a7b3, 0x7b5584, 0xf4efe5],
}
export const guests = [
  ['tanjiro', -22.45, -80],
  ['nezuko', -17.55, -80],
  ['zenitsu', -22.45, -88],
  ['inosuke', -17.55, -88],
  ['flame', -22.45, -152],
]

// In metres on the unscaled Morphora rig. The fitted soles reach below the
// underlying ankles. Shorter torsos need slightly different standing poses.
export function corpsFit(id) {
  const narrow = id === 'butterfly' || id === 'nezuko' || id === 'love'
  return {
    ankle: narrow ? 0.102 : 0.1035,
    standing: narrow ? 0.957 : 0.967,
    breadth: {
      tanjiro: 1.025, nezuko: 0.97, zenitsu: 0.965, inosuke: 1.06,
      flame: 1.065, mist: 0.94, sound: 1.105, butterfly: 0.94,
      love: 1.015, serpent: 0.955, stone: 0.96, water: 1.035, wind: 1.07,
    }[id],
  }
}
