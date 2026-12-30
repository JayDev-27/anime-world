import { sites, tasks, trainingPosts } from './sites.js'

// Static scenery changes only at story checkpoints. Use the same centres
// and slope samples for the stage, the controller and the shoulder camera.
export const tents = [-1, 1].flatMap(side => [47, 39].map(z => ({ x: -220 + side * 8.62, z, side })))
export const collapsed = [[-209, 95], [-231, 85]]
// The two halves of the clay roof fold down on either side of the ridge.
// The final cross section is also the surface used by the motor.
export const millRoof = { half: 3.4, depth: 3.46, pitch: .36, ridge: 1.03, skin: .185 }
export const rubbleHeight = d =>
  millRoof.ridge + Math.min(millRoof.half, Math.abs(d)) * Math.tan(millRoof.pitch)
    + millRoof.skin / Math.cos(millRoof.pitch)
export const mapTable = { x: -220, z: 43 }
export const flagpoles = [-1, 1].map(side => ({ side, x: -220 + side * 4.43, z: 44 }))
export const tentDeck = (floor, x, z) => floor(x, z - 2.5, 41) + 0.036
export const stair = (floor, x, z, i) =>
  tentDeck(floor, x, z) - (i + 1) * (tentDeck(floor,x,z) - floor(x,z+4.3,41)) / 4
const { abs, max, min } = Math

// Return a fresh set when the player clears a lane or collects supplies.
// Do not attach any of these bounds to ordinary exploration or cinematics.
export function stagingBounds(id, done, floor) {
  const boxes = [], roofs = [], rubble = []
  const ground = (x,z) => floor(x,z,41)
  function box(x,z,w,d,h,y=ground(x,z)) {
    boxes.push({ x, z, u:w/2, v:d/2, base:y, top:y+h })
  }
  if (id === 'casework') for(const key of ['cadets','orders','research']) {
    if(done.includes(key)) continue
    const {x,z}=tasks[key]
    box(x,z,1.06,.87,.83)
  }
  if (id === 'pursuit') {
    const {x,z,level}=tasks.sealDoor
    const base=floor(x,z,level)
    box(x,z-1.49,18.1,.54,5.8,base)
    box(x,z-1.49,17.9,2.1,3.91,base+5.8)
  }
  if (id === 'camp' || id === 'escort') {
    for (const {x,z,side} of tents) {
      const y = tentDeck(floor,x,z)
      roofs.push({x,z,y})
      box(x,z,5.13,5.77,1,y-1)
      box(x,z-2.78,5.31,.085,2.77,y)
      for(const s of [-1,1]) {
        box(x+.98*s,z+2.8,.135,.135,1.88,y)
        box(x+2.59*s,z,.17,5.86,.42,y)
      }
      for(let i=0;i<3;i++) box(x,z+3.12+i*.47,1.76,.47,.9,stair(floor,x,z,i)-.9)
      box(x-side*2.91,z+3.48,1.06,.86,.78)
    }
    for(const {x,z} of flagpoles) box(x,z,.096,.096,4)
    for(const [x,z] of trainingPosts) {
      box(x,z,.33,.33,10.5)
      box(x,z,2.4,.265,.265,ground(x,z)+9.87)
    }
    box(mapTable.x,mapTable.z,3.21,1.56,.948)
    if(id==='camp' && !done.includes('supplies')) {
      const {x,z} = tasks.supplies
      box(x,z,1.06,.86,.78)
      box(x+.22,z,.74,.61,1.32,ground(x,z))
      box(x+1.13,z,.89,.73,.65,ground(x,z))
    }
    if(id==='camp' && !done.includes('shepherd')) {
      const {x,z} = tasks.shepherd
      box(x+.87,z,1.06,.86,.78,ground(x,z))
    }
  }
  if (['evacuate','defence','patrol','camp','escort'].includes(id)) {
    for (const [x,z] of collapsed) rubble.push({ x, z, base: ground(x,z) })
    if (id==='evacuate') for(const key of ['cart','beams']) {
      if(done.includes(key)) continue
      const {x,z} = tasks[key]
      box(x,z,1.84,1.83,.71)
      if(key==='cart') box(x+1.02,z,1.09,.2,1.07,ground(x,z))
    }
  }
  if(id==='siege'||id==='inspect'||id==='vigil') {
    const {x,z} = sites.siege
    for(const s of [-1,1]) for(let i=0;i<4;i++)
      box(x+s*(4.8+1.52*i),z+2.04,1.65,1.18,i<2?.68:1.57)
  }
  function sample(x,z,feet,pad,ceiling=false) {
    let level = ceiling ? Infinity : -Infinity
    for(const b of boxes) {
      if(abs(b.x-x)>b.u+pad || abs(b.z-z)>b.v+pad) continue
      if(feet < b.base-1.78) {
        if(ceiling) level=min(level,b.base)
      } else if(!ceiling) level=max(level,b.top)
    }
    if (!ceiling) for (const r of rubble) {
      const d = abs(x-r.x)
      if (feet >= r.base-1.78 && d <= millRoof.half+pad && abs(z-r.z) <= millRoof.depth+pad)
        level = max(level, r.base + rubbleHeight(d))
    }
    for(const roof of roofs) {
      const d = abs(x-roof.x)
      if(abs(z-roof.z) > 2.96+pad || d > 2.79+pad) continue
      const top = roof.y+2.96-min(2.79,d)*1.028
      const low = top-.141-pad*1.028
      if(feet >= top-.44 || low < feet+1.78) {
        if(!ceiling) level=max(level,top)
      } else if(ceiling) level=min(level,low)
    }
    return level
  }
  return sample
}
