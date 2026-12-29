export const levels=['normal','suspicious','alert','lockdown','evacuation','siege','abandoned']
export function security(entry,bridge,escape) {
  const state={level:'normal',cooldown:0}
  function set(level) {
    if(!levels.includes(level)) return
    state.level=level
    const lock=level==='lockdown'||level==='siege'
    for(const d of entry.doors) d.restricted=lock
    bridge.state.locked=lock
    escape.state.locked=lock
    if(level==='evacuation'||level==='abandoned') {
      for(const d of entry.doors) d.locked=false
      escape.state.open=true
      escape.state.split=false
      bridge.state.raised=false
    }
  }
  function strike() {
    const i=levels.indexOf(state.level)
    if(i>=4) return
    set(levels[Math.min(i+1,3)])
    state.cooldown=18
  }
  function tick(dt) {
    if(state.cooldown<=0) return
    state.cooldown-=dt
    const i=levels.indexOf(state.level)
    if(state.cooldown<=0 && i>0 && i<=3) {
      set(levels[i-1])
      state.cooldown=i===1?0:7
    }
  }
  return {state,set,strike,tick}
}
