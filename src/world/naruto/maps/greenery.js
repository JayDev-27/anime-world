import { Plant, cut } from '../../black-clover/maps/trees.js'
import { Color, Float32BufferAttribute, Vector3 } from 'three'
import { geometry, tau } from '../../../shared/geometry.js'
import { random } from './route.js'

// Green cousins of the blossom sprays in sakura.js. Every twig runs from
// the fork to a shared leaf bud. The LODs change the number of leaves on
// a spray, never the location of the bud. Dimensions are normalized by
// each tree's species-specific branch reach and height.
const golden = 2.39996323
const { sin, cos, sqrt } = Math
const v = (x,y,z) => new Vector3(x,y,z)
const flat = (a,r,h) => v(r*cos(a),h,r*sin(a))

function mesh() {
  const points = [], colors = [], normals = [], blades = [], index = []
  function vertex(p, normal, tint, u = 0, h = 0, mask = 0) {
    points.push(p.x,p.y,p.z)
    normals.push(normal.x,normal.y,normal.z)
    blades.push(u,h,mask)
    colors.push(...tint)
    return points.length/3-1
  }
  function stem(a,b,w,tip,shade = [.39,.24,.16]) {
    const dir = b.clone().sub(a).normalize()
    const along = dir.clone().cross(v(0,0,1)).normalize()
    const side = dir.clone().cross(along)
    const start = points.length/3
    for (let j=0; j<3; j++) {
      const n = along.clone().multiplyScalar(cos(j*tau/3)).addScaledVector(side,sin(j*tau/3))
      vertex(a.clone().addScaledVector(n,w),n,shade)
      vertex(b.clone().addScaledVector(n,tip),n,shade)
      const i = start+2*j, k = start+2*((j+1)%3)
      index.push(i,k,i+1,i+1,k,k+1)
    }
  }
  function finish() {
    const g = geometry(points,index,null,colors)
    g.setAttribute('normal',new Float32BufferAttribute(normals,3))
    g.setAttribute('blade',new Float32BufferAttribute(blades,3))
    return g
  }
  return { vertex, stem, index, finish }
}

// Close leaves keep the serrated silhouette, midrib and fine secondary
// veins. The farther levels use solid faceted leaves for early depth rejection.
export function greenCrown(level = 0, shrub = false, folded = false) {
  const plant = folded ? new Plant() : null
  const bark = new Color(.41, .27, .16)
  const {vertex,stem,index,finish} = mesh()
  const count = shrub ? 12 : 19
  const sprays = shrub ? 4 : 5
  const leaves = shrub ? [9, 3][level] : [14, 7, 3, 1][level]
  const close = level === 0
  const base = v(0,-.043,0)
  const seed = shrub ? 9104 : 8073
  const centers = random(seed)
  for (let j=0;j<count;j++) {
    const a = j*golden + (centers()-.5)*.44
    const r = .69*sqrt((j+.5)/count)
    const height = .976 - r*r*1.49 + .134*(centers()-.5)
    const fork = flat(a-.34, r*.49, height*.5)
    const end = flat(a, r, height-.084)
    if (close || level===1 && !shrub) {
      const w = shrub ? .014 : .019
      if (plant) plant.limb([base, fork, end], w, w * .39, 3, 2, bark)
      else {
        stem(base,fork,w,w*.7)
        stem(fork,end,w*.7,w*.39)
      }
    }
    const hue = .76 + .37*centers()
    for (let sprig=0;sprig<sprays;sprig++) {
      const yaw = a+sprig*golden+.26*centers()
      const tip = end.clone().add(flat(yaw, .074+.115*centers(), .025+.155*centers()))
      const rng = random(seed+j*103+sprig*89187)
      if (plant) {
        // Keep the same buds as the far mesh. Multiple folded sprays grow
        // from each twig, with the Clover shader cutting each blade.
        if (close) plant.limb([end, tip], .008, .0032, 3, 1, bark)
        const count = close ? (shrub ? 5 : 6) : 2
        for (let i = 0; i < count; i++) {
          const spin = yaw + golden*i + rng()*.32
          const tilt = rng()*1.61 - .61
          const dir = flat(spin,cos(tilt),sin(tilt))
          const up = flat(spin + Math.PI / 2, rng() - .5, 1)
          const normal = flat(a, r, .46).addScaledVector(dir,.34).normalize()
          const length = (.214 + .12*rng()) * (close ? 1 : 1.31)
          const light = (.56 + .49*tip.y + .41*rng()) * hue
          const color = new Color(.81 + .21*rng(), 1, .88 + .33*rng()).multiplyScalar(light)
          plant.spray(tip, dir, up, length, length*.92, normal, color, cut.broad, { fine: close })
        }
        continue
      }
      if (close) stem(end,tip,.008,.0032)
      for (let i=0;i<leaves;i++) {
        const angle = yaw+golden*i+.41*rng()
        const steep = .85-1.59*rng()
        const length = (.156+.105*rng()) * (shrub ? [1.01,1.48][level] : [1.08,1.29,1.46,1.83][level])
        const dir = flat(angle,cos(steep),sin(steep))
        const side = flat(angle+PI2,1,.53*sin(2.4*i+yaw)).normalize()
        const normal = side.clone().cross(dir).normalize()
        if (normal.y < 0) normal.negate()
        normal.add(flat(a,r,.64)).normalize()
        const width = length*(.268+.132*rng())*(close?1.09:1.31)
        const light = (.62+.63*tip.y+.38*rng())*hue
        const warm = rng()
        const tone = b => [.87*b*light*(.82+.37*warm), b*light, b*light*(1.38-.55*warm)]
        const tipOfLeaf = tip.clone().addScaledVector(dir,length)
        tipOfLeaf.y -= .073*length
        const start = vertex(tip,normal,tone(.64),0,0,+close)
        const nose = vertex(tipOfLeaf,normal,tone(1.27),0,1,+close)
        const center = tip.clone().lerp(tipOfLeaf,.48)
        const spine = close ? vertex(center.clone().addScaledVector(normal,width*.15),normal,tone(1.1),0,.48,1) : 0
        for (const s of [-1,1]) {
          const n = normal.clone().addScaledVector(side,s*.29).normalize()
          const edge = (u,w,t) => {
            const pt = tip.clone().lerp(tipOfLeaf,u).addScaledVector(side,s*width*w)
              .addScaledVector(normal,-.21*width)
            return vertex(pt,n,tone(t),s*w,u,+close)
          }
          // Extend the margin beyond the outline shader on both shoulders.
          // A diamond silhouette would cut off both the base and the teeth.
          if (close) {
            const left = edge(.235,.98,s>0?.89:.73)
            const right = edge(.66,.93,s>0?1.08:.91)
            if (s>0) index.push(start,left,spine,spine,left,right,spine,right,nose)
            else index.push(start,spine,left,spine,right,left,spine,nose,right)
          } else {
            const side = edge(.48,1,s>0?.93:.79)
            if (s>0) index.push(start,side,nose)
            else index.push(start,nose,side)
          }
        }
      }
    }
  }
  return plant ? plant.build() : finish()
}
const PI2 = Math.PI/2

// A real stem from the soil to the calyx, two opposite leaves and five
// cupped, split petals. Color comes from the instance, including on the rim.
export function floret() {
  const {vertex,stem,index,finish} = mesh()
  const up=v(0,1,0), root=v(0,-.04,0), top=v(.1,.91,0)
  stem(root,top,.035,.023,[.043,.81,.058])
  for(const s of [-1,1]) {
    const y=.34+s*.13
    const n=v(-s*.31,.91,.1)
    const a=vertex(v(.1*y,y,0),n,[.07,.62,.041])
    vertex(v(.51*s,y+.14,.22),n,[.26,1.14,.15])
    vertex(v(.91*s,y+.22,0),n,[.36,1.32,.18])
    vertex(v(.51*s,y+.14,-.23),n,[.09,.86,.081])
    index.push(a,a+1,a+2,a,a+2,a+3)
  }
  const petal = [
    [-.59,.34],[-.56,.61],[-.46,.85],[-.32,1.01],[-.18,1.064],[-.08,1.057],
    [0,.985],[.08,1.057],[.18,1.064],[.32,1.01],[.46,.85],[.56,.61],[.59,.34],
  ]
  for(let j=0;j<5;j++) {
    const a=j*tau/5 + .19
    const c=vertex(top,up,[.88,.38,.16])
    for(const [i,[turn,r]] of petal.entries()) {
      // Instance height includes the entire stalk. Keep the petal cup
      // shallow in that axis, with a subtle lean across the whole flower.
      const h = r*(.012+.037*r+.028*cos(a+turn)+.008*sin(3*a))
      const q=top.clone().add(flat(a+turn,r,h))
      const key=vertex(q,flat(a+turn,-.32*r,1).normalize(),[.91+r*.17,1.17+.23*r,1.68])
      if(i) index.push(c,key,key-1)
    }
    stem(top,top.clone().add(flat(a,.145,.04+.008*cos(a))),.055,.071,[1.42,1.22,.093])
  }
  return finish()
}
