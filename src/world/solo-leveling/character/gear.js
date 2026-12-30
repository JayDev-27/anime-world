import { craft } from '../../../shared/combat/workshop.js'

// Removable shells follow either arm, including during the landing pose.
const fist = craft(({ ball, block, rod, hoop }) => {
  const gold = 0xf6be51, iron = 0x493535, amber = 0xb26a29
  ball(iron, [0.154, 0.136, 0.17], [0, 0, 0.04], 16)
  rod(amber, 0.162, [0, 0, -0.31], [0, 0, 0], 10, 0.136)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.086
    ball(gold, [0.051, 0.071, 0.085], [x, 0.053, 0.141 - x * x])
    block(amber, [0.074, 0.092, 0.107], [x, -0.036, 0.131 - x * x])
    block(gold, [0.063, 0.027, 0.166], [x, 0.122 - x * x, 0.019], [0.14])
    hoop(gold, 0.158 - i * 0.005, 0.023, [0, 0, -0.29 + 0.071 * i])
  }
  for (const s of [-1, 1]) {
    block(iron, [0.031, 0.079, 0.282], [s * 0.144, 0, -0.143])
    block(gold, [0.022, 0.033, 0.204], [s * 0.163, 0, -0.122])
  }
})
export const gear = { items: { 'raid-fist': fist }, bags: { 'thomas-andre': ['raid-fist', 'raid-fist'] } }
