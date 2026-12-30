import { courtX, gates } from './layout.js'

export function gateMotion() {
  const doors = gates.map((g,i)=>({
    ...g, plane:g.z+(i ? 0 : 2), width:i ? 6.6 : 6,
    opening:0, locked:false, damaged:false, phase:'closed',
  }))
  function tick(dt,p) {
    for (const d of doors) {
      const u=Math.abs(p.x-courtX), distance=Math.abs(p.z-d.plane)
      const occupied=distance<1.55 && u<d.width+0.42
      const nearby=distance<12 && u<d.width+3
      const opening=occupied || (!d.locked && !d.restricted && nearby)
      if (!d.damaged) {
        const delta=dt/1.35
        d.opening=Math.max(0,Math.min(1,d.opening+(opening ? delta : -delta)))
        if (occupied) d.opening=Math.max(d.opening,Math.min(1,(u+0.55)/d.width))
      }
      d.phase=d.damaged ? 'damaged' : !d.opening ? (d.locked || d.restricted ? 'locked':'closed')
        : d.opening===1 ? 'open' : opening ? 'opening':'closing'
    }
  }
  function blocks(x,z,y=2.54,r=0.41) {
    const u=Math.abs(x-courtX)
    return doors.some(d=>Math.abs(z-d.plane)<r+0.51 && y<(d.id==='main'?20.51:15.52)
      && u<d.width+r && u+r>d.opening*d.width)
  }
  function control(p) {
    return doors.find(d=>Math.abs(Math.abs(p.x-courtX)-(d.gap-0.55))<1.25 &&
      Math.abs(Math.abs(p.z-d.plane)-3)<1.15)
  }
  return {doors, tick, blocks, control}
}
