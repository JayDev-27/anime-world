import { courtX, paving } from './layout.js'

// All coordinates in this index are local. Restrict queries to the current
// eight-metre cell, including the swept body's horizontal clearance.
const key = (x, z) => Math.floor(x / 8) + 4096 * Math.floor(z / 8)
const radius = 0.36
const height = 1.86
const step = 0.23
const empty = []
export function levels() {
  const cells = new Map()
  const shapes = []
  function add(id, x, z, w, d, y, thickness, rise = 0, wall = false) {
    const slab = { id, x, z, w, d, y, thickness, rise, wall }
    shapes.push(slab)
    for (let i = Math.floor((x-w/2-1)/8); i <= Math.floor((x+w/2+1)/8); i++)
      for (let j = Math.floor((z-d/2-1)/8); j <= Math.floor((z+d/2+1)/8); j++) {
        const hash = i + 4096*j
        if (!cells.has(hash)) cells.set(hash, [])
        cells.get(hash).push(slab)
      }
    return slab
  }
  function sample(out, x, z, feet, base, head = height) {
    let ground = api.excavate?.(x,z) ? -Infinity : base, id = 'street', ceiling = Infinity
    for (const s of cells.get(key(x,z)) ?? empty) {
      if (s.disabled) continue
      const dx = Math.abs(x-s.x)-s.w/2, dz = Math.abs(z-s.z)-s.d/2
      if (dx > radius || dz > radius) continue
      const slope = s.rise/s.d
      const top = s.y - (s.pitch ?? 0)*Math.abs(x-s.x) + slope * Math.max(0, Math.min(s.d, z-s.z+s.d/2))
      const bottom = top-s.thickness-Math.abs(slope)*radius
      if (s.wall || Math.abs(slope) > 0.65) {
        if (feet < top-0.001 && feet+head > bottom+0.001) return false
        if (feet <= bottom) ceiling = Math.min(ceiling,bottom)
      } else if (top > feet+step) {
        ceiling = Math.min(ceiling,bottom)
      } else if (dx <= 0 && dz <= 0 && top > ground) {
        ground = top
        id = s.id
      }
    }
    if (!Number.isFinite(ground) || Math.max(ground, feet)+head > ceiling) return false
    out.id = id
    out.ground = ground
    out.ceiling = ceiling
    return true
  }
  function obstructs(x, y, z, pad = 0.16) {
    for (const s of cells.get(key(x,z)) ?? empty) {
      if (s.disabled || Math.abs(x-s.x)>s.w/2+pad || Math.abs(z-s.z)>s.d/2+pad) continue
      const top = s.y - (s.pitch ?? 0)*Math.abs(x-s.x) + s.rise*Math.max(0, Math.min(1, (z-s.z)/s.d+0.5))
      if (y >= top-s.thickness-pad && y <= top+pad) return true
    }
    return false
  }
  function landing(x,z,y,base) {
    let result=base
    for(const s of cells.get(key(x,z)) ?? empty) {
      if(s.wall || s.disabled || Math.abs(x-s.x)>s.w/2 || Math.abs(z-s.z)>s.d/2) continue
      const top=s.y-(s.pitch ?? 0)*Math.abs(x-s.x)+s.rise*((z-s.z)/s.d+0.5)
      if (top<=y+step && top>result) result=top
    }
    return result
  }
  const api={ add, shapes, sample, landing, obstructs, nearby: (x,z) => cells.has(key(x,z)) }
  return api
}

// Resolve in world Y, so gaining or losing a landing never adds its height
// to an airborne traveler's jump. A floor only carries a grounded rider.
export function walker(index, street, open) {
  const floor = {}, next = {}
  const state = { ground: paving, y: paving, speed: 0, id: 'street' }
  function stepFrame(p, dx, dz, dt, altitude, velocity, free) {
    const old = street(p.x,p.z)
    const retained = state.x === p.x && state.z === p.z
    let feet = (retained ? state.ground : old) + altitude
    if (!index.sample(floor,p.x-courtX,p.z,feet,old)) {
      floor.ground = old
      floor.ceiling = Infinity
      floor.id = 'street'
    }
    feet = Math.max(feet, floor.ground)
    let grounded = feet === floor.ground && velocity <= 0
    const count = Math.max(1, Math.ceil(Math.hypot(dx,dz)/0.065))
    function attempt(x,z) {
      const local = x-courtX
      if (!index.sample(next,local,z,feet,street(x,z))) return
      if (!open(x,z) && (next.id === 'street' || (next.id==='tower-deck' &&
        !(local< -5 && local> -11 && z>=-241 && z<=-238.55)))) return
      if (next.ground > feet+step || (free && !free(x,z,p,feet))) return
      if (grounded && feet-next.ground <= step) feet = next.ground
      else grounded = false
      p.x = x
      p.z = z
      Object.assign(floor,next)
    }
    for (let i=0;i<count;i++) {
      if (dx) attempt(p.x+dx/count,p.z)
      if (dz) attempt(p.x,p.z+dz/count)
    }
    let y = feet+velocity*dt-8*dt*dt
    let speed = velocity-16*dt
    if (y+height > floor.ceiling) {
      y = floor.ceiling-height
      speed = Math.min(0,speed)
    }
    if (y <= floor.ground) {
      y = floor.ground
      speed = 0
    }
    Object.assign(state, floor)
    state.x = p.x
    state.z = p.z
    state.y = y
    state.speed = speed
    return state
  }
  return { state, stepFrame, place(p,y) {
    state.x=p.x
    state.z=p.z
    state.ground=y
    state.y=y
  }, reset() { state.x = undefined } }
}

export function trimBoom(index, camera, body, blocks) {
  const pos = camera.position
  const x = body.x-courtX, z = body.z, y = body.y+1.47
  const dx = pos.x-body.x, dz = pos.z-z, dy = pos.y-y
  const n = Math.ceil(Math.hypot(dx,dz,dy)/0.09)
  for (let i=1;i<=n;i++) {
    const t = i/n
    if (!index.obstructs(x+dx*t,y+dy*t,z+dz*t) && !blocks?.(body.x+dx*t,z+dz*t,y+dy*t,0.18)) continue
    const f = (i-1)/n
    pos.set(body.x+dx*f,y+dy*f,z+dz*f)
    camera.rotation.x = Math.atan2(-dy*f, Math.max(0.5,Math.hypot(dx,dz)*f))
    break
  }
}
