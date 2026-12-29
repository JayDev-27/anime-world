import { craft } from '../../../shared/combat/workshop.js'
import { reachingHand } from '../../../shared/combat/hand.js'

const red = 0xac1128, light = 0xef3041, dark = 0x570619, iron = 0x2b2930
const blood = (kind) => craft(({ rod, ball, hoop }) => {
  rod(red, 0.041, [0, 0, -0.38], [0, 0, 0.93], 10)
  for (let i = 0; i < 7; i++) hoop(dark, 0.041, 0.008, [0, 0, -0.17 + i * 0.053])
  ball(light, [0.068, 0.069, 0.12], [0, 0, -0.38])
  if (kind === 'spear') {
    rod(dark, 0.063, [0, 0, 0.73], [0, 0, 1.04], 8, 0.178)
    rod(light, 0.178, [0, 0, 1.04], [0, 0, 1.63], 5, 0.004)
    for (const s of [-1, 1]) rod(red, 0.072, [s * 0.07, 0, 1.11], [s * 0.17, 0, 0.68], 6, 0.006)
  } else if (kind === 'scythe') {
    const path = (a) => [0.31 * Math.sin(0.57 * a), 0.89 * Math.sin(a) - 0.24, 0.16 + Math.cos(a) * 0.88]
    for (let i = 0; i < 19; i++)
      rod(i % 3 ? red : light, (19 - i) * 0.008, path(i * 0.1), path((i + 1) * 0.1), 6, (18.16 - i) * 0.008)
  } else {
    rod(red, 0.221, [0, -0.41, 0.96], [0, 0.41, 0.96], 9)
    for (const s of [-1, 1]) {
      rod(dark, 0.247, [0, s * 0.24, 0.96], [0, s * 0.37, 0.96], 9)
      rod(light, 0.267, [0, s * 0.37, 0.96], [0, s * 0.44, 0.96], 9)
      ball(light, [0.048, 0.096, 0.125], [s * 0.196, 0, 0.96])
    }
  }
})

const mask = craft(({ rod, ball, seam }) => {
  const ivory = 0xffebd2
  ball(ivory, [0.93, 0.86, 0.99], [0, 0.57, 0], 20)
  ball(ivory, [0.59, 0.36, 0.93], [0, 0.23, 0.87], 18)
  ball(0x73162c, [0.47, 0.51, 0.42], [0, 0.041, 0.28])
  for (const s of [-1, 1]) ball(ivory, [0.26, 0.55, 0.31], [s * 0.47, 0.12, 0.24])
  ball(iron, [0.27, 0.16, 0.19], [0, 0.39, 1.69])
  for (const s of [-1, 1]) {
    rod(ivory, 0.41, [s * 0.51, 0.91, -0.28], [s * 1.16, 2.04, -0.31], 8, 0.02)
    rod(red, 0.239, [s * 0.55, 1.088, -0.069], [s * 1.07, 1.87, -0.151], 7, 0.014)
    for (let i = 0; i < 5; i++) {
      const y = 0.88 - 0.18 * i
      rod(ivory, 0.247, [s * 0.68, y, 0.13], [s * (1.41 - 0.046 * i), y - 0.23, -0.28], 7, 0.003)
    }
    rod(iron, 0.056, [s * 0.22, 0.758, 0.934], [s * 0.81, 0.927, 0.624], 9, 0.018)
    ball(red, [0.226, 0.164, 0.17], [s * 0.484, 0.701, 0.756])
    ball(0xffb13b, [0.157, 0.101, 0.11], [s * 0.484, 0.701, 0.842])
    ball(iron, [0.034, 0.087, 0.046], [s * 0.484, 0.701, 0.935])
    seam(red, [[s * 0.17, 1.34, 0.39], [s * 0.17, 0.93, 0.893],
      [s * 0.42, 0.54, 0.829], [s * 0.83, 0.41, 0.49]], 0.041)
  }
})
const mouth = (lower) => craft(({ rod, ball }) => {
  const sign = lower ? 1 : -1
  ball(lower ? 0xf7decb : dark, [0.51, 0.142, 0.821], [0, -0.112, 0.89])
  ball(red, [0.431, 0.082, 0.745], [0, -0.112 + sign * 0.076, 0.875])
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const x = s * 0.45 * Math.cos(i * 0.159), z = 0.63 + i * 0.124
    rod(0xfff5e6, 0.067, [x, -0.107, z], [x * 1.04, -0.109 + sign * (i === 5 ? 0.39 : 0.171), z - 0.06],
      8, 0.004)
  }
})

const revolver = craft(({ rod, block }) => {
  block(iron, [0.045, 0.137, 0.065], [0, 0.002, 0], [0.37])
  block(0x495062, [0.054, 0.064, 0.193], [0, 0.077, 0.068])
  rod(iron, 0.022, [0, 0.083, 0.129], [0, 0.083, 0.196])
})
const knife = craft(({ rod, block }) => {
  rod(iron, 0.024, [0, 0, -0.12], [0, 0, 0.067])
  block(0x808597, [0.105, 0.029, 0.021], [0, 0, 0.079])
  rod(0xc5d9e6, 0.036, [0, 0, 0.084], [0.014, 0.011, 0.37], 4, 0.001)
})

export const gear = {
  items: {
    'red-mallet': blood('hammer'), 'red-scythe': blood('scythe'), 'red-spear': blood('spear'),
    'fox-mask': mask, 'fox-bite': mouth(true), 'fox-teeth': mouth(false),
    'ghost-hand': () => reachingHand(0x94ded9, true), 'hunter-sidearm': revolver, 'field-knife': knife,
  },
  bags: {
    power: ['red-mallet', 'red-scythe', ...Array(12).fill('red-spear')],
    'aki-hayakawa': ['fox-mask', 'fox-bite', 'fox-teeth'],
    himeno: Array(6).fill('ghost-hand'),
    'kobeni-higashiyama': ['hunter-sidearm'],
    kishibe: ['field-knife'],
  },
}
