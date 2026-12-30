import * as N from 'three/tsl'

// Keep the drawn lines attached to a lock as the head turns. Fade fine
// lines first with projected width, then the broad highlight. The cel band
// follows a moving view-space highlight, with a softer inner bounce on ink.
export function hairLight(cloth, base, key, flow = N.uv()) {
  const u = flow.x.negate().sub(1.5)
  const along = flow.y
  const cross = u.add(N.sin(along.mul(3.1).add(u.mul(4.6))).mul(0.037))
  const weave = cross.mul(33).add(N.sin(cross.mul(12)).mul(0.62))
  const footprint = N.fwidth(cross)
  const clear = N.oneMinus(N.smoothstep(0.027, 0.13, footprint))
  const strand = N.cos(weave).mul(0.66).add(N.sin(weave.mul(1.78)).mul(0.34))
  const lines = N.smoothstep(0.43, 0.94, strand).mul(clear)
  const edge = N.smoothstep(0.32, 0.5, N.abs(u))
  const half = N.dot(N.normalView, N.normalize(N.vec3(-0.25, 0.46, 1)))
  const arc = N.abs(along.sub(0.39).add(N.abs(u).mul(0.19)).add(half.sub(0.58).mul(0.28)))
  const band = N.oneMinus(N.smoothstep(0.023, 0.116, arc))
  const shine = band.mul(N.smoothstep(0.23, 0.94, half)).mul(strand.mul(clear).mul(0.26).add(0.72))
  const satin = N.smoothstep(0.68, 0.97, half).mul(0.46).add(shine)
  const tint = N.sqrt(base).mul(0.37).add(N.vec3(0.05, 0.061, 0.086))
  const shadow = N.oneMinus(lines.mul(0.33).add(edge.mul(0.19)))
  const value = cloth.mul(shadow).add(tint.mul(satin).mul(N.smoothstep(-0.3, 0.41, key)))
  return N.mix(cloth, value, N.step(1, flow.x.negate()))
}
