import { MeshBasicNodeMaterial } from 'three/webgpu'
import { materialOpacity, smoothstep, uv } from 'three/tsl'

/** Soft contact under moving feet. The caller owns ground height and lift.
 * Use one instanced material for a crowd and a separate opacity for a jump.
 * The wide lobe fades before the edge of the polygon at every angle. */
export function contactShade(color: number, opacity: number) {
  const material = new MeshBasicNodeMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const offset = uv().mul(2).sub(1)
  const r2 = offset.dot(offset)
  const core = smoothstep(0.015, 0.28, r2).oneMinus()
  const penumbra = smoothstep(0.04, 0.94, r2).oneMinus()
  material.opacityNode = materialOpacity.mul(core.mul(0.46).add(penumbra.mul(0.54)))
  return material
}
