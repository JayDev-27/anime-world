import { Bone } from 'three/webgpu'
import { jointKit, gold, cream, iron } from '../maps/kit.js'
import { streetProfile } from './routine.js'
import { courtX, paving } from '../maps/enies/layout.js'

function joint(parent,x,y,z,build) {
  const bone=new Bone()
  parent.add(bone)
  bone.position.set(x,y,z)
  const k=jointKit(bone)
  build(k)
  k.finish()
  return bone
}

// Rigid armour pieces share a skeleton. Each guard has a different shoulder
// width, leg length, face, uniform and headgear.
function guard(town,side) {
  const west=side<0, leg=west?3.65:4.46, width=west?3.84:3.12
  const skin=west?0xa96548:0xd79764, cloth=west?0x284668:0x246756
  const hair=west?0x402c2a:0x822e23
  const root=new Bone()
  town.add(root)
  const chest=joint(root,0,leg,0,k=>{
    k.ball(cloth,0,1.53,0,width,3.98,2.42)
    k.post(iron,0,0.27,0,width*0.83,0.48,2.29)
    k.box(gold,0,0.32,1.18,0.79,0.45,0.19)
    for(const s of [-1,1]) {
      k.beam(cream,[s*1.04,3.17,0.37],[0,1.72,1.18],0.29)
      for(let j=0;j<3;j++) k.ball(gold,s*0.39,0.82+j*0.38,1.16,0.16,0.16,0.16)
    }
  })
  const head=joint(chest,0,3.14,0,k=>{
    k.ball(skin,0,0.79,0,west?1.94:1.57,2.03,1.61)
    k.ball(hair,0,1.18,-0.32,1.88,1.71,1.52)
    k.ball(skin,0,0.66,0.82,0.39,0.42,0.39)
    for(const s of [-1,1]) {
      k.ball(cream,s*0.32,0.95,0.72,0.34,0.18,0.12)
      k.ball(iron,s*0.31,0.95,0.79,0.097,0.14,0.083)
      k.box(hair,s*0.32,1.12,0.7,0.48,0.115,0.13,0,0,s*0.19)
      k.ball(skin,s*0.85,0.68,0,0.33,0.54,0.29)
      if(west) k.ball(hair,s*0.31,0.44,0.74,0.92,0.36,0.38)
      else k.ball(gold,s*0.84,0.31,0,0.23,0.28,0.22)
    }
    k.box(hair,0,0.29,0.69,0.51,0.063,0.08)
    if(west){
      k.post(cream,0,1.76,0,2.08,0.83,1.95)
      k.post(iron,0,1.42,0.19,2.19,0.13,2.37)
    } else {
      k.ball(hair,0,2,-0.48,1.37,1.42,1.41)
      k.post(cloth,0,1.43,0,1.93,0.39,1.8)
    }
    k.box(gold,0,1.56,0.97,0.38,0.38,0.11,0,0,Math.PI/4)
  })
  const limbs=[-1,1].map(s=>{
    const arm=joint(chest,s*width*0.5,2.67,0,k=>{
      k.ball(cream,0,0,0,1.41,1.37,1.48)
      k.post(gold,0,-0.31,0,1.31,0.2,1.36)
      k.post(cloth,0,-1.14,0,1.02,1.68,1.04)
    })
    const wrist=joint(arm,0,-1.89,0,k=>{
      k.post(skin,0,-0.67,0,0.91,1.53,0.92)
      k.post(iron,0,-1.14,0,1.03,0.65,1)
      k.ball(skin,0,-1.77,0,1.03,1.12,1.23)
      for(let n=-1;n<3;n++) k.ball(skin,0,-1.74,0.27*n-0.12,1.08,0.68,0.31)
    })
    const thigh=joint(root,s*0.77,leg,0,k=>{
      k.post(cloth,0,-leg/4,0,1.34,leg/2+0.38,1.31)
    })
    const shin=joint(thigh,0,-leg/2,0,k=>{
      k.post(iron,0,-leg/4,0,1.17,leg/2,1.21)
      k.post(gold,0,-0.27,0,1.27,0.19,1.3)
      k.ball(iron,0,0.39-leg/2,0.38,1.43,0.78,2.24)
    })
    return {arm,wrist,thigh,shin,s}
  })
  const profile={...streetProfile(west?830:831,'sailor'),judicial:true,job:'island gatekeeper',
    name:west?'Brass':'Sorrel',story:west?'The station clock tells me when to change watch. The sun has never helped.':'I can spot a signal flag from here, even through the spray.',
    tip:west?'The east ladder leads to the rooftops.':'Take the west stairs in the tower to reach the transfer vault.'}
  return {root,chest,head,limbs,profile,side,height:(leg+4.06)/1.696,y:paving,x:courtX+side*7,z:-25.5,phase:0}
}

export function wardens(town) {
  const pair=[guard(town,-1),guard(town,1)]
  function update(time,p,chat,dt,security,active) {
    let nearest
    for(const g of pair) {
      const dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz)
      g.root.visible=security!=='abandoned' && d<156
      if(!g.root.visible) continue
      const talk=chat.active?.profile===g.profile
      const onDuty=security==='normal'||security==='suspicious'
      const walking=onDuty && !talk && d>5
      if(walking) g.phase+=dt*0.61
      g.z=-25.5+1.65*Math.sin(g.phase)
      g.root.position.set(g.x-courtX,paving,g.z)
      const yaw=d<14?Math.atan2(dx,dz):-g.side*0.35
      const delta=yaw-g.root.rotation.y
      g.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*2)
      g.head.rotation.x=talk?0.05:d<14?Math.min(0.82,Math.atan2(6,d)):0.1
      g.head.rotation.y=talk?0:0.17*Math.sin(time*0.86+g.side)
      g.chest.scale.y=1+0.012*Math.sin(time*1.8+g.side)
      const pace=walking?Math.cos(g.phase):0
      for(const {arm,wrist,thigh,shin,s} of g.limbs){
        const step=s*Math.sin(4*g.phase)*pace
        thigh.rotation.x=-step*0.21
        shin.rotation.x=0.27*Math.max(0,step)
        arm.rotation.x=onDuty?step*0.19:-0.65
        wrist.rotation.x=onDuty?-0.26:-0.87
      }
      if(active && (talk || d<5.6)) nearest=g
    }
    return nearest
  }
  update.free=(x,z,p)=>pair.every(g=>!g.root.visible || Math.hypot(x-g.x,z-g.z)>=2.74 ||
    Math.hypot(x-g.x,z-g.z)>=Math.hypot(p.x-g.x,p.z-g.z))
  return update
}
