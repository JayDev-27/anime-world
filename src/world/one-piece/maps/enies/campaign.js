const key='aw:enies:world'
export const phases=['normal','warning','siege','damage','evacuation','aftermath']
const durations=[Infinity,7,12,14,16,Infinity]
const responses=['normal','alert','siege','siege','evacuation','abandoned']

export function campaign(court,storage) {
  const {security,entry,bridge,escape,damage}=court
  const state={phase:0,elapsed:0}
  let last='',timer=0
  function snapshot(){
    return JSON.stringify({version:1,...state,locks:entry.doors.map(d=>d.locked),
      raised:bridge.state.raised,open:escape.state.open,split:escape.state.split,
      level:escape.state.level,transfer:escape.state.transfer,damage:Object.fromEntries(damage.pieces.filter(p=>p.stage).map(p=>[p.id,p.stage]))})
  }
  function save(){
    const data=snapshot()
    if(data===last) return
    try {
      if(last) storage?.setItem(key+'.previous',last)
      storage?.setItem(key,data)
      last=data
    } catch { /* Quota or private browsing. Keep the live session. */ }
  }
  function enter(i) {
    state.phase=i
    state.elapsed=0
    security.state.cooldown=0
    security.set(responses[i])
    if(i===2) escape.state.level=2
    if(i===3) escape.state.level=3
    if(i===4) escape.state.level=1
    if(i===5) escape.state.level=0
  }
  function load(data) {
    if(data?.version!==1 || !Number.isInteger(data.phase) || !phases[data.phase] ||
       !Number.isFinite(data.elapsed) || data.elapsed<0 || data.elapsed>=durations[data.phase] ||
       !Number.isInteger(data.level) || data.level<0 || data.level>3 ||
       !Array.isArray(data.locks) || data.locks.length!==2 ||
       ![...data.locks,data.raised,data.open,data.split].every(b=>typeof b==='boolean') ||
       !data.damage || typeof data.damage!=='object' ||
       !Object.values(data.damage).every(i=>Number.isInteger(i)&&i>=0&&i<=4)) return false
    if(data.transfer!==undefined && (!Number.isFinite(data.transfer)||data.transfer< -1||data.transfer>155)) return false
    enter(data.phase)
    state.elapsed=data.elapsed
    entry.doors.forEach((d,i)=>{d.locked=data.locks[i]})
    bridge.state.raised=data.raised
    Object.assign(escape.state,{transfer:data.transfer??-1,level:data.level,open:data.open,split:data.split})
    for(const p of damage.pieces) damage.set(p,data.damage[p.id]??0)
    return true
  }
  const initial=snapshot()
  for(const id of [key,key+'.previous']) {
    try {
      if(load(JSON.parse(storage?.getItem(id)??'null'))) {
        last=snapshot()
        break
      }
    } catch { /* Fall back to the previous complete record. */ }
  }
  function trigger() {
    if(state.phase) return false
    enter(1)
    save()
    return true
  }
  function reset(){
    load(JSON.parse(initial))
    last=''
    save()
    try {storage?.removeItem(key+'.previous')} catch { /* No storage. */ }
  }
  function tick(dt,active,p) {
    if(active && state.phase>0 && state.phase<5){
      state.elapsed+=dt
      if(state.phase===3) {
        const targets=damage.pieces.filter(piece=>piece.exposed)
        targets.forEach((piece,i)=>{
          const stage=Math.min(4,Math.floor(state.elapsed-i*0.7))
          if(stage>piece.stage) damage.set(piece,stage)
        })
        if(Math.abs(p.z+294.5)>7 && (escape.state.transfer<30 || escape.state.transfer>49)) escape.state.split=true
      }
      if(state.elapsed>=durations[state.phase]) enter(state.phase+1)
    }
    timer+=dt
    if(timer>=1){timer=0;save()}
  }
  return {state,trigger,reset,tick,save}
}
