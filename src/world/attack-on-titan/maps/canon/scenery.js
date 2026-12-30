import { DoubleSide, InstancedMesh, MeshBasicNodeMaterial, Object3D, PlaneGeometry, Color } from 'three/webgpu'
import { float, length, mx_noise_float, smoothstep, uniform, uv, vec3 } from 'three/tsl'
import { mapTable, millRoof, stair, tentDeck, tents, flagpoles } from './props.js'
import { trainingPosts } from './sites.js'

const { cos, sin, PI, min, max } = Math
const wood = 0x76462c, dark = 0x412b26, iron = 0x443d3c, flax = 0xe5c694, gold = 0xe9b958
const sides = [-1, 1]

// Layered warm steam and soot. All billows share one draw and a slow evolving
// noise field. The outer boundary goes to zero before the corners of the quad.
export function atmosphere(scene, camera) {
  const turn = uniform(0)
  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: DoubleSide, forceSinglePass: true })
  // Instance translations are part of positionLocal. A UV-centred mask
  // survives the move away from the origin, even on a long world route.
  const p = uv().sub(.5)
  const base = vec3(p.mul(2.7), turn.mul(0.12))
  const grain = mx_noise_float(base).mul(0.19).add(mx_noise_float(base.mul(3.8)).mul(0.055))
  material.opacityNode = smoothstep(0.03, 0.54, length(p).add(grain)).oneMinus().mul(float(0.45))
  const smoke = new InstancedMesh(new PlaneGeometry(), material, 150)
  smoke.frustumCulled = false
  smoke.name = 'Rumbling · steam and ash'
  const part = new Object3D(), color = new Color()
  const billows = new Float32Array(smoke.instanceMatrix.count * 5)
  scene.add(smoke)
  function reset(t) { turn.value = t; smoke.count = 0 }
  function add(c, x, y, z, size, w = 1.1) {
    if (smoke.count >= smoke.instanceMatrix.count) return
    const i = smoke.count * 5
    billows[i] = x
    billows[i+1] = y
    billows[i+2] = z
    billows[i+3] = size
    billows[i+4] = w * size
    smoke.setColorAt(smoke.count++, color.set(c))
  }
  function end() {
    smoke.visible = smoke.count > 0
    if (!smoke.visible) return
    // Facing is resolved after the cinematic camera for this frame.
    for (let n=0; n<smoke.count; n++) {
      const i = 5*n
      part.position.fromArray(billows,i)
      part.scale.set(billows[i+3],billows[i+4],1)
      part.quaternion.copy(camera.quaternion)
      part.rotateZ(n * 1.65 + turn.value * 0.1)
      part.updateMatrix()
      smoke.setMatrixAt(n, part.matrix)
    }
    for (const a of [smoke.instanceMatrix, smoke.instanceColor]) {
      a.clearUpdateRanges()
      a.addUpdateRange(0, smoke.count * a.itemSize)
      a.needsUpdate = true
    }
  }
  function dispose() {
    smoke.removeFromParent()
    smoke.dispose()
    smoke.geometry.dispose()
    material.dispose()
  }
  return { reset, add, end, dispose }
}

export function advanceColumns(k, cloud, t, floor) {
  // Three groups pursue different bearings. Alternate planted feet and swinging
  // arms; keep the columns well beyond the village evacuation perimeter.
  for (let i = 0; i < 25; i++) {
    const side = i < 6 ? -1 : i > 17 ? 1 : 0
    const phase = i * 4.61 + t * 1.07
    const x = -220 + (i - 12) * 21 + side * sin(t * 0.047) * 36
    const z = 286 + 18 * sin(7.74 * i) - 16 * sin(t * 0.027) + (i % 3) * 13
    const y = max(0, floor(x, z)), h = 63 + 2.28 * sin(phase) + 3.4 * cos(i * 1.88)
    const pivot = y + h * 0.51
    const sinew = i % 3 ? 0x86342c : 0x702a26
    k.ball(sinew, x, pivot + h * 0.14, z, 8.4, 13.7, 5.5, 0.12, side * 0.47)
    k.ball(0xa85742, x, pivot + h * 0.31, z - 1, 5, 6.5, 4.5)
    k.ball(0xe3b998, x, pivot + h * 0.34, z - 1.8, 4.72, 5.1, 4.18)
    // A separate brow, jaw and rib fibres keep the march legible in steam.
    const eye = pivot + h*.319
    k.box(0x532824, x, eye-.29, z-5.85, 6.5, 1.36, 1.07)
    k.box(0x44201d, x, eye-3, z - 5, 5.7, 1.5, 1.2)
    for (let j=-3;j<=3;j++)
      k.box(0xd4b490, x+j*.68, eye-3.1, z-5.8+.07*j*j, .58,.76,.38)
    k.ball(0x7c3029,x,pivot+2,z-2.1,5.2,6.42,3.5)
    for (const s of sides) {
      const stride = s * cos(phase)
      k.box(0xc89678, x+s*1.72,eye-.53,z-6.46,.86,.28,.19)
      k.ball(i%2?0xbd5944:0xb54334,x+s*3.55, pivot+10,z-4.13,4.13,3.31,2.42,.07,.21*s,.16*s)
      for(let j=0;j<3;j++)
        k.shaft(0xd17c60,.46,x+s*.36,pivot+5.96-2.1*j,z-5.26,
          x+s*(7-j*.57),pivot+7.2-j*1.9,z-3.13)
      k.ball(0xa64437, x + s * 7.32, pivot + 11, z, 4.61, 4.74, 4.8)
      k.shaft(sinew, 3.8, x + s * 8, pivot + 11, z, x + s * 12, pivot + 1, z + stride * 2)
      k.shaft(0xae5e4c, 2.56, x + s * 12, pivot + 1, z + stride * 2, x + s * 10, pivot - 10, z + stride * 5)
      k.shaft(sinew, 4.71, x + s * 4, pivot, z, x + s * 5, pivot - 13, z - 4 - stride * 6)
      const footX = x + s*4, footZ = z - stride*10
      const ground = max(0, floor(footX, footZ))
      k.shaft(0x8e4036, 3.41, x + s * 5, pivot - 13, z - 4 - stride * 6, footX, ground, footZ)
      k.ball(0x784034, footX, ground + 1.36, footZ - 2.2, 3.94, 2.11, 6.28)
      k.shaft(0xe0ae87, 0.86, x + s * 0.2, pivot + 9, z - 5.4, x + s * 7.51, pivot + 12, z - 3.7)
    }
    cloud.add(0xffdfbf, x, y + 10, z - 18, 68, 0.73)
    cloud.add(0xcab39c, x + 8, y + 26 + 9 * cos(i + t * 0.26), z - 22, 40)
    cloud.add(0xf8e8d8, x - 3, y + 42 + 19 * sin(i + t * 0.14), z + 13, 32, 2.29)
  }
  // Skeletal ridge read at a distance through gaps in the steam.
  const bone = 0xccb18f, shade = 0x614036
  const x = -220 + 18 * sin(t * 0.018), z = 365
  for (let i = 0; i < 34; i++) {
    const u = i / 33, a = x - 76 + 171 * u, b = 107 + 49 * sin(PI * u) - 13 * u
    const twist = z + 14 * sin(3 * u)
    k.ball(shade, a, b, twist, 4.37, 5.57, 6.2)
    const spine = 10 + 16*(1-u) + sin(i*1.7)*3.5
    k.shaft(bone, 2.18, a, b, twist, a + spine*.26, b + spine, twist)
    for (const s of sides) {
      // Sweep the paired ribs out from the crest, with a return curve at
      // the ankle. Stagger the joints so the silhouette reads in profile.
      const stride = sin(.75*i + t*.76 + s)
      const reach = 29 + 12*sin(u*PI) + 1.7*stride
      const lean = (u-.34)*32 + 2*stride
      const end = twist + s*reach
      const low = max(0,floor(a + lean,end))
      let px=a, py=b, pz=twist
      for (let j=1; j<=5; j++) {
        const f = j/5
        const X=a+f*lean+(u-.41)*17*sin(f*PI)
        const Y=b-(b-low)*f**1.54
        const Z=twist+s*reach*(sin(1.87*f)+.044*f)
        k.shaft(j<2 ? shade : bone,2.96-1.67*f,px,py,pz,X,Y,Z)
        px=X;py=Y;pz=Z
      }
    }
  }
  k.shaft(shade, 5, x - 76, 110, z, x - 95, 89, z - 32)
  k.ball(bone, x - 96, 82, z - 34, 9.1, 12, 9.7)
  k.ball(0x432e26,x-96,77,z-41,7,4.2,3.7)
  for(let j=-5;j<=5;j++) {
    const d=j*j
    k.box(0xd2bb91,x-96+j*1.16,78+.07*d,z-44+.08*d,1.03,3.02,1.4)
  }
  for(const side of sides) {
    k.ball(0x392c24,x-96+3.8*side,84,z-42,3.2,1.71,1.38)
    k.shaft(bone,1.1,x-96+2*side,84.8,z-43,x-96+6.21*side,86.81,z-41.8)
    k.shaft(shade,1.67,x-96,92,z-33,x-73+side*9,111,z)
  }
  for (let i = 0; i < 24; i++) {
    const a = i * 2.399, u = x - 96 + sin(a) * 10.2
    k.shaft(0x2a2121, 1.95, u, 90 + cos(a) * 4, z - 36 + cos(a) * 8,
      u + 8 * sin(0.31 * t + i), 48 + sin(i) * 13, z - 22 + cos(a) * 14)
  }
}

export function crate(k, x, y, z, w = 1) {
  k.box(wood, x, y + 0.37*w, z, 1.06*w, 0.74*w, 0.81*w)
  for (let i = -2; i <= 2; i++) k.box(i % 2 ? 0xab7144 : 0x966039, x + i*w*0.207, y + 0.38*w, z,
    0.196*w, 0.74*w, 0.83*w)
  for (const s of sides) {
    k.box(dark, x + 0.38*s*w, y + 0.38*w, z, 0.068*w, 0.79*w, 0.86*w)
    k.box(iron, x + 0.36*s*w, y + 0.38*w, z, 0.037*w, 0.81*w, 0.87*w)
  }
  k.box(flax, x, y + 0.44*w, z + 0.423*w, 0.31*w, 0.22*w, 0.02*w)
  k.box(0x932d21, x, y + 0.44*w, z + 0.44*w, 0.16*w, 0.044*w, 0.02*w)
  k.box(0x932d21, x, y + 0.44*w, z + 0.44*w, 0.044*w, 0.16*w, 0.02*w)
}
export function camp(k, t, floor) {
  for (const { x, z, side:s } of tents) {
      const y = tentDeck(floor,x,z)
      const tent = z > 42 ? 0x748165 : 0xb6a582
      for (const side of sides) {
        const at = x + 1.36 * side
        k.box(tent, at, y + 1.44, z, 4.08, 0.097, 5.92, 0, 0, -side * 0.8)
        k.box(0x665f47, at, y + 1.44, z - 2.95, 4.08, 0.108, 0.112, 0, 0, -side * 0.8)
        for (let n = 0; n < 5; n++) {
          const d = z + n * 1.38 - 2.74
          const stake = x + 3.48 * side
          const sy = floor(stake, d)
          k.shaft(dark, 0.044, stake, sy, d, stake, sy + 0.42, d)
          k.shaft(flax, 0.019, stake, sy + 0.33, d, at, y + 1.58, d)
        }
        for (let a = 0; a < 11; a++) {
          const h = (11 - a) * 0.25
          k.box(tent, x + side * (a * 0.242 + 0.12), y + h / 2, z - 2.78, 0.252, h + 0.05, 0.048)
        }
      }
      for (const a of sides)
        k.shaft(dark, .067, x+.98*a, y, z+2.8, x+.98*a, y+1.88, z+2.8)
      k.box(dark,x,y+1.9,z+2.8,2.16,.09,.088)
      for(let i=0;i<3;i++)
        k.box(wood,x,stair(floor,x,z,i)-.45,z+3.12+i*.47,1.76,.9,.469)
      k.box(0x513b29, x, y + 2.904, z, 0.1, 0.12, 6.2)
      // Floorboards sit on sleepers on the hillside.
      k.box(dark, x, y - 0.519, z, 5.13, 1, 5.77)
      for(let i=0;i<15;i++)
        k.box(i%3===1?0x765133:0x704931,x,y-.02,z+(i-7)*.384,5.12,.04,.377)
      k.plane(0x312021,x,y+.013,z,3.18,5.46,0)
      crate(k, x - s * 2.91, floor(x - s * 2.91, z + 3.48), z + 3.48)
  }
  for (const { x, side:s } of flagpoles) {
    const y = floor(x,44)
    k.shaft(wood, 0.046, x, y, 44, x, y + 4, 44)
    for (let i = 0; i < 10; i++)
      k.box(i % 5 ? 0x305349 : 0xe8dcb7, x + s * (0.079 + i * 0.145), y + 3.35 + 0.064 * sin(3*t+i*.6),
        44 + sin(t * 2.4 + i * 0.43) * i * 0.021, 0.149, 0.98, 0.026, 0, 0.16 * sin(i + t))
  }
  for (const [x,z] of trainingPosts) {
    const y = floor(x,z)
    k.shaft(wood, 0.165, x, y - 0.18, z, x, y + 10.5, z)
    k.shaft(dark, 0.132, x - 1.2, y + 10, z, x + 1.2, y + 10, z)
    k.hoop(gold, x, y + 9.4, z, 0.36, 0)
    k.band(0xf6cc75, x, y + 9.4, z, 0.48, 0)
  }
  const y = floor(mapTable.x,mapTable.z)
  k.box(wood, -220, y + 0.87, 43, 3.21, 0.118, 1.56)
  k.box(flax, -220, y + 0.94, 43, 1.96, 0.014, 1.19)
  for (const s of sides) for (const side of sides) {
    k.box(wood, -220 + 1.37*s, y + 0.42, 43 + 0.59 * side, 0.113, 1.31, 0.13)
    k.ball(s === side ? 0x9f2932 : 0x2b6957, -220+s*0.43, y+1.01, 43+0.27*side, 0.048, 0.11, 0.048)
  }
  for (let i = 0; i < 3; i++) {
    k.ball(0x516c65, -221.31, y + 1.07, 42.65 + i*.29, .108,.156,.101)
    k.box(0x976032, -221.31, y + 1.24, 42.65 + i*.29, .064,.11,.064)
  }
}
export function debris(k, p, amount = 0) {
  const { x,y,z } = p
  for (let i = 0; i < 22; i++) {
    const a = i*2.39996, r = .24 + (i%7)*.197 + amount*1.8, size = (1 - amount)*(.12 + .043*(i%7))
    k.fleck(i % 3 ? 0x797275 : 0xa2957d, x + cos(a)*r, y + size*.43, z + sin(a)*r,
      size, size*.75, size*1.16, i, a)
  }
  for (let j = 0; j < 5; j++) {
    const a = j * 2.09
    k.box(j%2?wood:dark, x + sin(a)*(.45+amount*2.3), y+.12+j*.093+sin(amount*PI)*1.5,
      z + cos(a)*(.4+amount*2), .16, .18, (1-amount)*2.53, .18+j*.1, a, 0.3)
  }
  if (p.id === 'cart' && amount < 1) {
    k.hoop(wood, x+1.02,y+.51,z,.578*(1-amount),0,.19)
    for (let j=0;j<5;j++) k.box(dark,x+1.02,y+.51,z,.045,1.12*(1-amount),.044,0,.19,j*PI/5)
  }
}
const plaster = 0xe0bc8f, slate = 0x4b535c, tiles = [0x93402c, 0xa44a31, 0xa14932, 0x853524]
// Panels turn around their sills. The sash, shutters and beams stay attached
// to the same rotating wall until they disappear under the two roof slopes.
function halfTimber(k, x, y, z, s, fall) {
  const lean = fall * 1.43, c = cos(lean), r = sin(lean)
  const side = (color, offset, up, along, depth, height, span) =>
    k.box(color, x+s*(2.52+c*offset-r*up), y+r*offset+c*up, z+along,
      depth, height, span, 0, 0, s*lean)
  side(plaster, 0, 1.93, 0, .21, 3.85, 5.96)
  for (const h of [.36, 2.89, 3.73]) side(dark, .15, h, 0, .17, .168, 6.08)
  side(0x827573, .043, .124, 0, .4, .356, 6.15)
  side(dark, .124, 1.42, 0, .134, 2.56, 1.57)
  for (let i=0; i<6; i++) side(i%2 ? 0x70422d : 0x7b4a32, .21, 1.41, (i-2.5)*.22, .07, 2.31, .208)
  for (const h of [.64, 2.18]) side(iron, .253, h, -.33, .045, .089, .66)
  side(0xc99a55, .275, 1.31, .49, .092, .092, .131)
  for (const d of [-1.89, 1.89]) {
    side(dark, .13, 1.84, d, .12, 1.67, 1.31)
    side(slate, .201, 1.84, d, .046, 1.43, 1.12)
    side(0xc19668, .224, 1.84, d, .054, 1.42, .058)
    side(0xc19668, .225, 1.99, d, .056, .066, 1.13)
    side(wood, .205, .99, d, .39, .137, 1.48)
    for (const j of sides) {
      side(0x415449, .145, 1.84, d+j*.795, .15, 1.59, .264)
      for (const h of [1.25,2.36]) side(iron, .234, h, d+j*.795, .046, .092, .245)
    }
  }
  const angle = fall*1.48, a = cos(angle), b = sin(angle)
  const end = (color, u, h, v, w, height, depth) =>
    k.box(color,x+u,y+a*h+b*v,z+s*(2.98+a*v-b*h),w,height,depth,-s*angle)
  end(plaster, 0,1.93,0,5.12,3.85,.178)
  for (let i=0; i<8; i++) end(plaster,0,3.947+i*.21,0,5.02-i*.624,.213,.168)
  for (const d of [-1.46,0,1.46]) end(dark,d,1.9,.113,.147,3.8,.156)
  for (const h of [.35,2.9,3.81]) end(dark,0,h,.119,5.23,.148,.161)
  end(wood,0,4.59,.12,.142,1.51,.17)
  end(0x827573,0,.14,.091,5.43,.35,.3)
  if (s===1) {
    // The flue comes down with the gable, pivoting behind the roof.
    end(0x965340,1.46,3.14,-.42,.64,6.28,.64)
    end(0x522a25,1.46,6.27,-.42,.78,.235,.78)
    end(0x2e2422,1.46,6.39,-.42,.54,.022,.54)
  }
}
export function ruins(k, cloud, t, floor, x, z, broken) {
  const y = floor(x,z), dip = min(1, max(0, broken))
  const {half,depth,pitch,ridge,skin} = millRoof
  const slope = -.56 + (pitch+.56)*dip
  const height = 5.52 + (ridge-5.52)*dip
  for (const s of sides) {
    if (dip<1) halfTimber(k,x,y,z,s,min(1,dip*1.34))
    // The posts give way at the sill, but the tops are pinned to the
    // rafters. Shorten with the fall so an eave cannot hang in midair.
    const post = 2.65, top = height + Math.tan(slope)*post
    for (const d of [-2.91, -.87, .87, 2.91]) {
      const drift = dip*(.63*sin(d*4+s)-.2*d)
      k.box(dark,x+s*post,y+top*.5,z+d+drift*.5,.188,Math.hypot(top,drift),.182,
        Math.atan2(drift,top))
    }
    // Broken bays and a wedge of stone catch each half of the roof.
    if (dip>.47) {
      const rise = min(1,(dip-.47)*3.6)
      k.box(0x827573,x+s*2.52,y+.194*rise,z,.47,.45*rise,6.12)
      k.box(0x514039,x+s*1.35,y+.51*rise,z,2.73,1.04*rise,5.97)
      k.box(0xb48e70,x+s*2.55,y+.91*rise,z,.38,1.87*rise,5.86)
      for (let i=0; i<7; i++) {
        const u = Math.sin(8.89*i+s)
        k.box(i%2?wood:dark,x+s*(2.81+.12*u),y+.71*rise,z+(i-3)*.81,
          .18,1.94*rise,.2,.32+.74*u,0,-s*.16)
        k.fleck(i%2?0x85776b:0x9f856b,x+s*(2.98-.24*u),y+.21*rise,z+(i-3)*.91,
          .51,.48*rise,.76,i*.21,u)
      }
      for (let j=0;j<4;j++)
        k.box(j%2?0x684331:0x90785f,x+s*(.39+j*.71),y+(.49+.127*j)*rise,z,.712,(1.01+.254*j)*rise,6.11)
    }
    const layer = (color, d, h, v, w, thick, length) =>
      k.box(color,x+s*(d-sin(slope)*h),y+height+Math.tan(slope)*d+cos(slope)*h,z+v,
        w/cos(slope),thick,length,0,0,s*slope)
    layer(dark,half/2,0,0,half,.224,depth*2)
    for (let i=0; i<10; i++)
      layer(tiles[(i+1)%4],(i+.5)*half/10,skin-.046,0,half/10-.004,.092,2*depth-.056)
    for (const g of sides) layer(wood, half/2, .017, g*depth, half+.08, .29, .139)
    layer(dark, half,-.07,0,.132,.24,depth*2+.23)
    if (dip>0) for (let j=0;j<25;j++) {
      const u = sin(j*2.36), v = cos(j*1.782)
      const size = (.12+.041*(j%4))*dip
      const h = sin(dip*PI)*(1.32+1.27*u)
      k.fleck(j%4 ? tiles[j%4] : 0xb99476, x+s*(2.72+dip*(.72+u*.52)),
        y+.046+h, z+v*3.24, size,.108,size*1.42, h+j,v)
    }
  }
  for (let j=-5; j<=5; j++)
    k.box(tiles[(j+7)%4],x,y+height+.142,z+j*.642,.328,.16,.634,0,0,.04*sin(j))
  if (dip < .01) return
  for (let n = 0; n < 18; n++) {
    const u = (n*.421 + t*.12)%1
    cloud.add(n%3 ? 0x796a5e : 0xb49e8a, x + 3.57*sin(n*2) + u*3, y + 1 + u*11*dip,
      z + cos(n*2)*3, (3.4 + u*5) * dip)
  }
}

// Below Trost. The same vault and stair positions are used for the
// establishing shot, shot/reverse shot and the reveal of the relic.
export function vault(k, p, t) {
  const { x,y,z } = p
  const stone = [0x7a6760,0x6c605b,0x655852,0x706566]
  const rib = 0x9d8972, shade = 0x302a30
  k.box(shade,x,y+5.86,z,12,.38,14)
  k.box(shade,x,y+2.72,z-5.61,12,5.84,.5)
  for(let i=0;i<8;i++) for(let j=0;j<10;j++) {
    k.box(stone[(j+3*i)%4],x+(j-4.7)*1.24+(i%2)*.62,y+.35+i*.7,z-5.31,
      1.215,.676,.19+((i+j*2)%3)*.018)
  }
  for(const s of sides) {
    k.box(shade,x+s*5.57,y+2.82,z, .76,5.82,13.75)
    k.box(0x62504a,x+s*3.5,y+2.79,z+4.12,4.64,5.94,.34)
    for(const b of [-4.52,-1.28,1.96,4.98]) {
      const u = x+s*4.76
      k.box(rib,u,y+.24,z+b,.93,.47,1.08)
      k.box(rib,u,y+1.49,z+b,.68,2.21,.72)
      k.box(rib,u,y+2.58,z+b,.94,.24,.97)
      for(let j=0;j<9;j++) {
        const a=(j+.5)*PI/18
        k.box(j===8?0xb39475:stone[(j+2)%4],x+s*4.76*cos(a),y+2.65+2.77*sin(a),
          z+b,.57,.39+.44*sin(a),.63,0,0,s*Math.atan2(4.76*sin(a),2.77*cos(a)))
      }
      k.shaft(iron,.042,u,y+1.54,z+b,u-s*.5,y+1.73,z+b)
      k.box(iron,u-s*.51,y+1.71,z+b,.29,.084,.31)
      const flicker = .25 + .047 * sin(t*10+b)
      k.spark(0xffad57,u-s*.5,y+1.91,z+b,.118,flicker,.118,0,t)
      k.glowAt(0xff7126,u-s*.5,y+1.88,z+b,.213,.32,.19)
    }
    for(let j=0;j<5;j++) {
      const a=(j+.5)*PI/10
      k.box(stone[j%4],x+s*1.42*cos(a),y+3.17+sin(a)*1.42,z+4.07,.464,.47,.56,0,0,s*a)
    }
    k.box(rib,x+s*1.42,y+1.59,z+4.07,.46,3.18,.55)
    k.box(0x4e4641,x+s*1.3,y+2.67,z+6,.26,5.45,3.52)
    for(let j=0;j<6;j++) {
      k.box(0x6a584b,x+s*4.14,y+.11,z-4.45+j*1.31,.44,.23,1.292)
      k.lit(0xcf975c,x+s*4.14,y+.237,z-4.45+j*1.31,.029,.014,1.184)
    }
  }
  k.box(0x211f25,x,y+2.86,z+7.74,3,5.8,.16)
  for(let i=0;i<11;i++)
    k.box(stone[i%4],x,y+.11*i,z+2.7+i*.42,2.34,.22*i+.031,.418)
  for (let i=0; i<8; i++) for(let j=0;j<8;j++)
    k.box(stone[(i+3*j)%4],x+(i-3.5)*1.164,y-.029,z-4.57+j*1.073,1.152,.078,1.061)
  for (const r of [1.76, 1.89, 2.84]) k.band(0x9d6b44,x+.37,y+.023,z-.87,r)
  for(let i=0;i<30;i++) {
    const a=i*PI/15
    k.box(0xc09c68,x+.37+1.96*cos(a),y+.024,z-.87+1.96*sin(a),i%5?.12:.44,.019,.04,0,-a)
    const u = (i*.614+t*.08)%1
    k.spark(0xf29b52,x+.67+3.4*sin(i*1.31),y+u*4.36,z-1.25+2.3*cos(i*2.1),.009,.019,.009,0,t)
  }
}
