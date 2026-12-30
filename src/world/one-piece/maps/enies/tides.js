import { cellar } from './basement.js'
import { courtX } from './layout.js'

export const depths=[0,0.4,2.3,3.18]
export const labels=['dry','shallow','partial','flooded']
export const seaZ=-460
export const basins=[[-21,-435],[21,-435]]
export function tides(index) {
  const state={transfer:-1,level:0,depth:0,open:false,gap:0,split:false,span:0}
  const water=()=>cellar+state.depth
  function control(p) {
    const u=p.x-courtX
    if(Math.abs(u-4.1)<1.7 && Math.abs(p.z+258)<1.6 && state.transfer<0) return 'transfer'
    if(Math.abs(u+9)<1.65 && Math.abs(p.z+240)<1) return 'sluice'
    if(Math.abs(u)<2.4 && Math.abs(p.z+379.6)<2.1) return 'gates'
    if(Math.abs(u-4.2)<1.7 && Math.abs(Math.abs(p.z+294.5)-8)<1.8) return 'span'
  }
  function toggle(key) {
    if(state.locked || state.disabled) return
    if(key==='transfer' && state.transfer<0) state.transfer=0
    if(key==='sluice') state.level=(state.level+1)%4
    if(key==='gates') state.open=!state.open
    if(key==='span' && !occupied()) state.split=!state.split
  }
  const occupied=()=>state.transfer>31.1 && state.transfer<49
  function tick(dt,p,ship) {
    const approach=(a,b,d)=>a+Math.max(-d,Math.min(d,b-a))
    state.depth=approach(state.depth,depths[state.level],dt*0.88)
    const inGate=(q,r)=>q && Math.abs(q.x-courtX)<85+r && Math.abs(q.z-seaZ)<6+r
    if(state.disabled) return
    if(state.open || (!inGate(p,3) && !inGate(ship,13)))
      state.gap=approach(state.gap,state.open?25:0,dt*3.7)
    if(!occupied() && (Math.abs(p.z+294.5)>6.8 || Math.abs(p.x-courtX)>7.5))
      state.span=approach(state.span,Number(state.split),dt/4)
  }
  function wet(x,z) {
    const probe={}
    if(!index.excavate(x-courtX,z) ||
      !index.sample(probe,x-courtX,z,water()-0.61,cellar,1.45)) return null
    return probe.ground
  }
  function sea(x,z,r=0.52) {
    const u=Math.abs(x-courtX)
    if(Math.abs(z-seaZ)<5+r && u<91+r && u+r>=state.gap) return false
    return true
  }
  function flow(p,dt) {
    let x=0,z=0
    const u=p.x-courtX
    if(Math.abs(u)<60 && Math.abs(p.z-seaZ)<70) {
      const strength=state.gap/25
      z-=strength*1.3*Math.max(0,1-Math.abs(u)/29)*Math.max(0,1-Math.abs(p.z-seaZ)/55)
      for(const [a,b] of basins) {
        const dx=u-a,dz=p.z-b,r=Math.hypot(dx,dz)
        const w=strength*1.62*Math.max(0,1-r/18)/Math.max(3,r)
        x-=w*(Math.sign(a)*dz+0.24*dx)
        z+=w*(Math.sign(a)*dx-0.24*dz)
      }
    }
    return {x:x*dt,z:z*dt}
  }
  const pass=(x,z)=>!(state.split||state.span) || Math.abs(z+294.5)>6.4 || Math.abs(x-courtX)>7
  return {state,control,toggle,tick,water,wet,sea,flow,pass}
}
