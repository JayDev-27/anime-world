import { craft } from '../../../shared/combat/workshop.js'

const enamel = 0xe9ecf2, iron = 0x2a334d, rubber = 0x181c31, turquoise = 0x42ffd9

const capsule = craft(({ rod, ball }) => {
  rod(enamel, 0.069, [0, 0, -0.12], [0, 0, 0.12], 18)
  for (const s of [-1, 1]) {
    ball(s > 0 ? 0xffab31 : 0x428ac5, [0.069, 0.069, 0.065], [0, 0, s * 0.12])
    rod(iron, 0.071, [0, 0, s * 0.074], [0, 0, s * 0.102], 18)
  }
  rod(turquoise, 0.071, [0, 0, -0.015], [0, 0, 0.015], 18)
})

const reader = craft(({ ball, rod, hoop, block }) => {
  rod(iron, 0.109, [0, 0, -0.045], [0, 0, 0.045], 28)
  hoop(enamel, 0.104, 0.018, [0, 0, 0.036])
  ball(0x237855, [0.091, 0.091, 0.018], [0, 0, 0.046], 24)
  for (let i = -1; i <= 1; i++) {
    block(turquoise, [0.002, 0.132, 0.002], [i * 0.043, 0, 0.065])
    block(turquoise, [0.132, 0.002, 0.002], [0, i * 0.043, 0.065])
  }
  rod(enamel, 0.017, [0, 0.105, 0], [0, 0.135, 0])
  rod(iron, 0.026, [0, 0.131, 0], [0, 0.158, 0])
  ball(0xffde3a, [0.012, 0.012, 0.006], [0.021, -0.022, 0.066])
})

const pistol = craft(({ block, rod, ball }) => {
  block(rubber, [0.066, 0.171, 0.07], [0, 0, 0], [0.19])
  block(iron, [0.095, 0.087, 0.21], [0, 0.082, 0.074])
  for (let i = 0; i < 4; i++) block(enamel, [0.098, 0.064, 0.012], [0, 0.1, 0.026 * i])
  rod(enamel, 0.044, [0, 0.08, 0.14], [0, 0.08, 0.238])
  rod(iron, 0.047, [0, 0.08, 0.237], [0, 0.08, 0.267])
  ball(turquoise, [0.031, 0.031, 0.023], [0, 0.08, 0.268])
})

const drone = craft(({ ball, rod, hoop, block }) => {
  ball(iron, [0.46, 0.33, 0.38], [0, 0, 0], 24)
  ball(enamel, [0.49, 0.29, 0.41], [0, 0.09, 0], 24)
  for (const s of [-1, 1]) {
    block(0xf6b62b, [0.32, 0.08, 0.37], [s * 0.46, 0.034, -0.07])
    rod(iron, 0.155, [s * 0.64, 0, -0.32], [s * 0.64, 0, 0.24])
    hoop(enamel, 0.15, 0.026, [s * 0.64, 0, 0.24])
    rod(turquoise, 0.107, [s * 0.64, 0, 0.24], [s * 0.64, 0, 0.27])
    rod(rubber, 0.016, [s * 0.3, 0.17, 0], [s * 0.43, 0.49, -0.16])
    ball(0xff7d3a, [0.036, 0.036, 0.036], [s * 0.43, 0.49, -0.16])
  }
  hoop(iron, 0.156, 0.036, [0, 0.033, 0.379])
  ball(0x21caca, [0.154, 0.15, 0.061], [0, 0.033, 0.39], 18)
})

export const gear = {
  items: { capsule, reader, 'stun-gun': pistol, 'capsule-drone': drone },
  bags: { bulma: ['capsule', 'reader', 'stun-gun', 'capsule-drone'] },
}
