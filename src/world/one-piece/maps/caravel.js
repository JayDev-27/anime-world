import * as T from 'three'
import { batches, rig } from '../../../shared/traveler.js'
import { kit, cream, iron, gold, pi } from './kit.js'
import { clinkerHull } from './hull.js'

const wood = 0x743d27,
  teal = 0x10666b,
  rope = 0x47332a

function canvas(ship, clock, top, w, h) {
  const g = new T.PlaneGeometry(w, h, 40, 24)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) * 2) / w,
      v = 0.5 - p.getY(i) / h
    const belly = Math.sin(pi * v)
    p.setXYZ(
      i,
      u * w * 0.5 * (1 - 0.15 * v),
      top - h * v + 0.48 * u * u * v,
      -1 - belly * (1.46 - 0.68 * u * u + 0.036 * Math.cos(u * 32)),
    )
  }
  g.computeVertexNormals()
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.uniforms.breeze = clock
    s.vertexShader =
      'uniform float breeze; varying vec2 cloth;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
 #include <begin_vertex>
 cloth=uv;
 transformed.z+=sin(uv.y*3.14159)*.084*sin(breeze*2.1+position.y*1.7+position.x);
 `,
      )
    s.fragmentShader =
      'varying vec2 cloth;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
 #include <color_fragment>
 vec2 q=cloth-.5;
 vec2 hem=abs(q);
 float seam=smoothstep(.47,.5,abs(fract(cloth.x*16.)-.5));
 vec3 linen=vec3(1.,.89,.69)*(.98-.18*seam+.016*sin(q.x*940.));
 float rim=max(hem.x,hem.y);
 if(rim>.449) linen=vec3(.015,.19,.21);
 if(abs(rim-.437)<.005) linen=vec3(.74,.32,.03);
 q.x*=1.55;
 float r=length(q);
 float ray=pow(abs(cos(4.*atan(q.y,q.x))),10.);
 if(abs(r-.215)<.014||r<.105+.23*ray) linen=vec3(.84,.37,.046);
 if(r<.069) linen=vec3(.015,.19,.21);
 diffuseColor.rgb*=linen;
 `,
      )
  }
  ship.add(new T.Mesh(g, m))
}

export function caravel(clock) {
  const ship = new T.Group()
  const hull = clinkerHull(8, 19, teal, false)
  hull.scale.y = 3
  hull.position.y = -1.72
  ship.add(hull)
  const { box, post, beam, ball, finish } = kit(ship)
  for (let i = -44; i <= 44; i++) {
    const u = i / 44,
      z = u * 8.93,
      r = 3.16 * (1 - 0.931 * u * u),
      y = 2.78 + 1.44 * u * u
    box(
      [0xb6703d, 0xd49a59, 0xc38850][(i + 45) % 3],
      0,
      y - 0.094,
      z,
      r * 2,
      0.18,
      0.202,
      0,
      -Math.atan(0.322 * u),
    )
    for (const s of [-1, 1]) {
      if (i % 4 === 0) {
        post(wood, s * r, y + 0.42, z, 0.102, 0.86, 0.102)
        ball(gold, s * r, y + 0.85, z, 0.15, 0.15, 0.15)
      }
      if (i < 44 && !(s > 0 && i >= -4 && i < 8)) {
        const v = (i + 1) / 44
        for (const h of [0.37, 0.84])
          beam(
            h > 0.5 ? teal : gold,
            [s * r, y + h, z],
            [s * 3.16 * (1 - 0.931 * v * v), 2.78 + 1.44 * v * v + h, z + 0.203],
            h > 0.5 ? 0.136 : 0.061,
          )
      }
      if (i % 7 === 0 && Math.abs(i) < 33) {
        for (const [d, c] of [
          [0.46, gold],
          [0.33, iron],
        ])
          post(c, s * (r - 0.16 + (d < 0.4 ? 0.04 : 0)), y - 0.99, z, d, 0.24, d, 0, 0, pi / 2)
      }
    }
  }
  post(wood, 0, 10, -1, 0.36, 15, 0.36)
  for (const y of [3, 3.3, 9, 14.6, 17.3]) post(gold, 0, y, -1, 0.45, 0.16, 0.45)
  for (const [top, w, h] of [
    [10, 10, 5.4],
    [14.8, 7.6, 4.5],
  ]) {
    canvas(ship, clock, top, w, h)
    beam(wood, [-w * 0.54, top, -1], [w * 0.54, top, -1], 0.185)
    for (const s of [-1, 1]) {
      beam(rope, [0, top + 2, -1], [s * w * 0.5, top, -1], 0.042)
      beam(rope, [s * w * 0.5, top, -1], [s * 2.42, 3.79, 4], 0.036)
    }
  }
  for (const s of [-1, 1]) {
    beam(rope, [0, 16, -1], [0, 4.8, s * 8.9], 0.055)
    for (let j = 0; j < 3; j++) beam(rope, [0, 13, -1], [s * 2.82, 3.71, s * 3 + j * 0.34], 0.036)
    for (let i = 0; i < 4; i++)
      post(i % 2 ? cream : teal, s * 1.49, 3.8 + i * 0.22, 5.7, 0.81, 0.24, 0.81)
    // Spiral horns taper into the carved cheeks.
    let prev
    for (let i = 0; i <= 36; i++) {
      const a = i * 0.154,
        r = 0.73 - 0.014 * i
      const next = [s * (0.74 + i * 0.009), 5.06 + Math.cos(a) * r, -9.24 + Math.sin(a) * r]
      if (prev) beam(i % 3 ? gold : 0x9f5321, prev, next, 0.39 - i * 0.008)
      prev = next
    }
    ball(cream, s * 0.62, 5.18, -9.76, 0.56, 0.35, 0.64)
    ball(iron, s * 0.48, 5.02, -10.02, 0.159, 0.238, 0.16)
    ball(cream, s * 0.49, 5.09, -10.08, 0.052, 0.065, 0.052)
    ball(wood, s * 0.16, 4.79, -10.53, 0.09, 0.064, 0.09)
  }
  beam(wood, [0, 2, -7], [0, 4.8, -9.65], 0.69)
  ball(cream, 0, 5, -9.5, 1.57, 1.47, 1.52)
  ball(0xffdaa6, 0, 4.7, -10.12, 1.05, 0.79, 0.88)
  for (let i = -3; i <= 3; i++) ball(cream, i * 0.183, 5.64 - i * i * 0.026, -9.69, 0.4, 0.42, 0.66)
  for (let i = 0; i < 15; i++)
    box(
      i < 4 ? gold : teal,
      0.12 * Math.sin(i * 0.45),
      16.93 - i * 0.018,
      -0.94 + i * 0.18,
      0.049,
      0.93 - i * 0.044,
      0.214,
      0.29 * Math.cos(i * 0.45),
    )
  finish()
  const crew = batches(ship, true)
  const hands = [
    [-1.62, 1.8, 1.4, 'sailor'],
    [1.72, -2, 0.42, 'porter'],
    [-0.72, 4.88, pi, 'merchant'],
  ].map(([x, z, yaw, role], i) => ({
    actor: rig(83 + i, role, true),
    pose: { x, y: 2.78 + 0.018 * z * z, z, yaw, gait: 0, mood: 'welcome', task: 'rest' },
  }))
  function animate(t) {
    crew.clear()
    for (const { actor, pose } of hands) crew.draw(actor, t, pose)
    crew.flush()
  }
  return { ship, animate }
}
