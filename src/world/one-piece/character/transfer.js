import { streetProfile } from './routine.js'
import { courtX, paving } from '../maps/enies/layout.js'

// Metres along the escort's route. Keep enough distance between the three
// travelers for the entire party to clear each hinge before the span moves.
const line=[[1.14,-257],[1.14,-374.8],[14,-374.8],[14,-395]]
export const end=117.8+12.86+20.2+4
export function station(distance) {
  let remaining=distance
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1], dx=line[i][0]-x,dz=line[i][1]-z
    const length=Math.hypot(dx,dz)
    if(remaining<=length || i===line.length-1) {
      const t=remaining/length
      return {x:x+dx*t,z:z+dz*t,yaw:Math.atan2(dx,dz)}
    }
    remaining-=length
  }
}
export function escort() {
  return ['watch','passenger','watch'].map((role,i)=>{
    const profile=streetProfile(1110+i,role==='watch'?'sailor':'passenger')
    Object.assign(profile,{judicial:true,job:i===1?'prisoner in transit':'transfer escort',
      story:i===1?'They moved my hearing to the mainland. I hope my sister got the letter.':'The order came down from the holding cells. We leave together.',
      tip:'The pier is on the east side of the keep. The winches on either bank lower the crossing.'})
    return {index:3110+i,profile,role,escort:i,y:paving,...station(-2*i),offDuty:true}
  })
}
export function march(party,order,dt,p,chat,can) {
  if(order.state.transfer<0) {
    for(const g of party) g.offDuty=true
    return
  }
  const locked=order.state.locked
  const moving=order.state.transfer>=0
  const next=Math.min(end,order.state.transfer+dt*5.35)
  const positions=party.map(g=>station(next-2*g.escort))
  const clear=moving && !locked && party.every((g,i)=>{
    const q=positions[i]
    return chat?.profile!==g.profile && (!p || Math.hypot(p.x-courtX-q.x,p.z-q.z)>1.2) &&
      can(courtX+q.x,q.z)
  })
  if(clear) order.state.transfer=next
  for(const g of party) {
    g.offDuty=!moving
    if(!moving) continue
    const s=order.state.transfer-2*g.escort
    const pose=station(s)
    Object.assign(g,pose)
    g.stride=s*Math.PI/0.91
    g.gait=clear && s<end-4?1:0
    g.talking=chat?.profile===g.profile
    g.task=g.talking?'talk':g.gait?'walk':'idle'
    g.mood=g.talking?chat.mood:null
  }
}
