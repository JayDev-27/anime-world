import { Data3DTexture, DataUtils, HalfFloatType, LinearFilter, MathUtils } from 'three/webgpu'

// A 33³, half-precision, linear-light grade. Previewing a new look updates the
// same texture. The cube is sampled only after the HDR highlights roll off.
export const cubeSize = 33

export function gradeCube() {
  const pixels = new Uint16Array(cubeSize ** 3 * 4)
  const texture = new Data3DTexture(pixels, cubeSize, cubeSize, cubeSize)
  texture.type = HalfFloatType
  texture.minFilter = texture.magFilter = LinearFilter
  texture.generateMipmaps = false
  let active = -1
  function update(mode: number) {
    if (mode === active) return
    active = mode
    const saturation = [0.93, 1.1, 1.23, 1.07][mode]
    const contrast = [0, 0.18, 0.22, 0.08][mode]
    const tint = mode === 3 ? [1.07, 0.97, 0.84] : mode === 0 ? [0.97, 0.985, 1] : [1, 1, 1]
    const shadow = [-0.008, 0.003, 0.017]
    const light = [0.021, 0.009, -0.012]
    const lift = [0.002, 0.004, 0.009]
    let offset = 0
    for (let z = 0; z < cubeSize; z++)
      for (let y = 0; y < cubeSize; y++)
        for (let x = 0; x < cubeSize; x++) {
          const rgb = [x / (cubeSize - 1), y / (cubeSize - 1), z / (cubeSize - 1)]
          const luma = rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722
          const cool = 1 - MathUtils.smoothstep(luma, 0, 0.46)
          const gold = MathUtils.smoothstep(luma, 0.4, 1)
          for (let k = 0; k < 3; k++) {
            let c = MathUtils.lerp(luma, rgb[k] * tint[k], saturation)
            if (mode === 1) c += shadow[k] * cool + light[k] * gold
            c = MathUtils.lerp(c, MathUtils.smoothstep(c, 0, 1), contrast)
            pixels[offset++] = DataUtils.toHalfFloat(MathUtils.clamp(c + lift[k] * cool, 0, 1))
          }
          pixels[offset++] = DataUtils.toHalfFloat(1)
        }
    texture.needsUpdate = true
  }
  return { texture, update }
}
