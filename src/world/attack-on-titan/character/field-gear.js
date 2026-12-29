import { craft } from '../../../shared/combat/workshop.js'
import { shift } from './shift.js'

const spear = craft(({ rod, hoop, block }) => {
  const dark = 0x2b323d, alloy = 0x9098a6
  rod(alloy, 0.059, [0, 0, -0.61], [0, 0, 0.46], 16)
  rod(dark, 0.086, [0, 0, 0.46], [0, 0, 0.78], 12, 0.004)
  rod(dark, 0.085, [0, 0, -0.68], [0, 0, -0.56], 12, 0.064)
  for (const z of [-0.51, -0.28, 0.16, 0.39, 0.46])
    hoop(dark, 0.064, 0.012, [0, 0, z])
  for (const k of [-1, 1])
    block(0x484f5c, [0.054, 0.051, 0.29], [k * 0.068, 0, -0.43])
  block(0xdcb461, [0.016, 0.013, 0.27], [0, 0.059, -0.06])
})
export const gear = {
  items: {
    'thunder-spear': spear,
    'titan-attack': shift('attack'), 'titan-armored': shift('armored'), 'titan-colossal': shift('colossal'),
  },
  bags: {
    'eren-yeager': ['titan-attack'], 'armin-arlert': ['titan-colossal'],
    'reiner-braun': ['titan-armored'], 'annie-leonhart': ['giant'],
    'mikasa-ackerman': ['thunder-spear', 'thunder-spear'], 'jean-kirstein': ['thunder-spear'],
    'hange-zoe': Array(5).fill('thunder-spear'),
  },
}
