import { courtX, crossing, paving } from './layout.js'
export const length=(crossing.start-crossing.end)/2
export const pivots=[crossing.start,crossing.end]
export function bridgeMotion() {
  const state={phase:'lowered',fraction:0,raised:false,locked:false,damaged:false,disabled:false}
  const moving=()=>state.fraction!==Number(state.raised)
  function occupied(p) {
    return Math.abs(p.x-courtX)<crossing.width/2+0.38 &&
      p.z<crossing.start+0.68 && p.z>crossing.end-0.68
  }
  function control(p) {
    return Math.abs(p.x-courtX-3.8)<2.15 &&
      (Math.abs(p.z-crossing.start-2.15)<1.8 || Math.abs(p.z-crossing.end+2.15)<1.8)
  }
  function toggle(p) {
    if (state.disabled||state.damaged||state.locked||moving()||occupied(p)) return false
    state.raised=!state.raised
    return true
  }
  function angle() {
    const t=state.fraction
    return t*t*(3-2*t)*1.29
  }
  function tick(dt,p) {
    if(state.damaged || state.disabled || state.locked) {
      state.phase=state.damaged?'damaged':state.disabled?'disabled':'locked'
      return
    }
    if(moving() && !occupied(p)) {
      state.fraction=Math.max(0,Math.min(1,state.fraction+(state.raised?1:-1)*dt/5.5))
    }
    state.phase=moving() ? (state.raised?'raising':'lowering') : state.raised?'raised':'lowered'
  }
  function hit(x,z,y=paving,r=0.38) {
    if(!state.fraction || Math.abs(x-courtX)>crossing.width/2+r) return false
    const u=Math.min(crossing.start-z,z-crossing.end)
    if(u < -r) return false
    const a=angle(), t=Math.cos(a),s=Math.sin(a)
    const h=y-paving
    return u*t+h*s<=length+r && u*t+h*s>=-r && h*t-u*s<=r && h*t-u*s>=-1.45-r
  }
  function pass(x,z) {
    return Math.abs(x-courtX)>crossing.width/2+0.35 || z>=crossing.start+0.42 ||
      z<=crossing.end-0.42 || (!moving() && state.fraction===0)
  }
  return {state,angle,control,tick,toggle,pass,hit,occupied}
}
