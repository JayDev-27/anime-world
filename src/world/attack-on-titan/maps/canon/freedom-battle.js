import { MathUtils, Vector3 } from 'three/webgpu'
import { firstPerson } from '../../../../shared/view.js'
import { futureSites,stations } from './freedom-sites.js'

const { cos,sin,PI,min,max }=Math
const ease=MathUtils.smoothstep
const red=0xff512e, sky=0x62dff9, gold=0xf3bc62, deep=0x2a1c30
const sides=[-1,1], masks=['annie','hange','levi']
const support=[
  ['armored',15],['female',14],['colossal',15.8],['hammer',9.4],['carrier',4.2],['claw',5.8],['royal',11.2],
]
export function battlefield(kit) {
  const {k,camera,foes,actor,armament,artifact,scouts,ride,hook,frame,obstructed,
    night,shadows,colossi,cloud,telegraph}=kit
  const view=new Vector3()
  let t=0,dt=0
  function array(foe,s) {
    const {x,y,z,height:h,hp}=foe
    const u=(1-ease(foe.retreat,0,1))*min(1,.4+s.phaseTime*1.41)
    if(u<.01) return
    if(foe.id==='reserve'){
      const v=y+1.17+.14*sin(t*2.42+x)
      k.box(0x46293b,x,y+.27,z,.93,.54,.93,0,.72)
      k.box(gold,x,y+.54,z,.96,.054,.96,0,.72)
      k.fleck(0x9b0f2c,x,v,z,.62*u,.91*u,.62*u,0,t)
      k.spark(red,x,v,z,.37*u,.99*u,.37*u,0,t)
      k.band(gold,x,v,z,.71*u,.43,t)
      if(hp) k.ray(red,.031,x,v,z,s.station.x,y+5.23,s.station.z-6)
    } else {
      const final=foe.id==='shield'
      const pieces=final?14:9
      for(let i=0;i<pieces;i++) {
        const a=(i-(pieces-1)*.5)*(final?.29:.21)
        const h1=h*u*(.94+.15*cos(i*2.71))
        const u1=x+sin(a)*3.1,v=z+3*(cos(a)-1)
        if(hp && i/pieces>hp/foe.max+.19) continue
        k.box(i%2?0x624039:0x482d31,u1,y+h1/2,v,final?.86:.61,h1,.56,0,a)
        k.lit(final?red:gold,u1+.29*sin(a),y+h1*.48,v+.29*cos(a),.057,h1*.87,.06,0,a)
        k.fleck(0x8b624c,u1,y+h1,v,.41,.83,.43,0,a)
      }
      k.sigil(x,y+.077,z,2.6*u,red,t)
    }
  }
  function harness(s,target) {
    const {x,y,z,height:h,open}=target
    const c=open?sky:s.control?red:gold
    const center=s.station
    k.hoop(0x684236,x,y+h*.782,z,h*.164,1.43)
    k.band(c,x,y+h*.786,z,h*.181,1.43)
    if(s.control){
      k.ray(c,.051,x,y+h*.79,z,center.x,center.y+.16,center.z-1.32)
      k.ray(c,.029,x,y+h*.79,z,x,center.y+21,z)
    }
    if(open){
      k.spark(sky,x,y+h*.872,z,.18,.44,.18,0,t)
      k.band(sky,x,y+.07,z,h*.212)
    }
  }
  function monster(s,f) {
    const {x,y,z,yaw:a,height:h,id}=f
    if(f.retreat>1.33) return
    if(id==='barrier'||id==='reserve'||id==='shield') array(f,s)
    else if(id==='disguise'){
      const chosen=s.insight?'envy':masks[s.shift]
      const pose={wind:f.wind,hit:f.swing,hurt:f.hurt,speed:f.moving?f.speed:0,scale:1-ease(f.retreat,0,.86)}
      actor(chosen,x,z,a,pose,y)
      if(!s.insight) for(let j=1;j<=2;j++){
        const u=x+(j===1?-1:1)*2.33
        actor(masks[(s.shift+j)%3],u,z-1.1,a,pose,y)
        k.pool(deep,u,y+.05,z-1.1,.64)
      }
      if(s.insight) k.sigil(x,y+.07,z,.78,sky,t)
    } else if(id==='voss'||id==='father'){
      const m=actor(id,x,z,a,{wind:f.wind,hit:f.swing,hurt:f.hurt,speed:f.moving?f.speed:0,
        injured:!f.hp,brace:s.insight?.23:.46},y)
      if(id==='voss') {
        armament(m,1,f.swing*2)
        if(f.wind) for(const side of sides) {
          const q=a+side*.17
          k.ray(red,.018,x,y+.8,z,x+sin(q)*3.15,y+.34,z+cos(q)*3.15)
        }
      } else {
        artifact(x,y+2.37,z,.36)
        k.sigil(x,y+.072,z,1.43,s.insight?sky:red,t)
      }
    } else foes.place(f,t,dt)
    if(!f.hp) return
    if(f.captive) harness(s,f)
    k.pool(0x271618,x,y+.058,z,h*.183)
    if(f.hurt) k.flash(x,y+min(1.53,h*.52),z,1-f.hurt/.25,19,gold)
    if(id==='specter') {
      k.shaft(deep,.046,x,y+1,z,s.station.x,y+.062,s.station.z-5)
      shadows(x,y,z,.92)
    }
    if(id==='chimera') for(let i=0;i<6;i++){
      const side=i%2?1:-1,b=a+side*(1.3+i*.06)
      const u=x+sin(b)*2.3,v=z+cos(b)*2.3
      const rise=2.36+sin(t*3.3+i)
      k.shaft(0x332643,.17,x,y+3.61,z,u,y+rise,v)
      k.shaft(0x534760,.12,u,y+rise,v,u+sin(a)*1.26,y+.73,v+cos(a)*1.26)
      k.spark(0xb5e562,u,y+rise,v,.068,.13,.086)
    }
  }
  function controller(s) {
    const p=s.station,c=s.control?red:sky
    const v=p.y+.099,z=p.z-1.32
    k.sigil(p.x,v,z,1.7,c,t)
    if(s.control) {
      const h=v+1.28+.12*sin(t*3)
      k.hoop(0x7d543f,p.x,h,z,.49,.77,t)
      k.band(c,p.x,h,z,.52,-.61,t)
      k.spark(s.charge>=1?sky:gold,p.x,h,z,.12,.31,.12,.32,t)
    }
    const fallen=s.targets.filter(target=>!target.hp)
    for (const [i,f] of fallen.entries()) {
      const u=p.x+(i-1)*1.46
      actor(f.captive,u,p.z+4.7,PI,{injured:true},p.y)
      if(f.retreat<1.18) for(let j=0;j<12;j++)
        cloud.add(0xd3c2a3,f.x+cos(j)*2,p.y+(j+t)%6,f.z+sin(j)*2,2.2+f.retreat)
    }
    const left=s.id!=='laboratory'
    const u=p.x+(left?-1:1)*4.82
    actor(left?'levi':'mikasa',u,p.z+1.12,left?2.43:-2.43,{brace:.51},p.y)
  }
  function reinforcement(s) {
    const p=s.station, index=Math.floor(s.allyClock/2.72)%7
    const [id,h]=support[index],side=index%2?-1:1
    const u=(s.allyClock%2.72)/2.72
    const x=p.x+side*(s.id==='father'?10.6:12.43)
    const y=p.y-(s.id==='father'?0:h*.35)
    const z=p.z-6+cos(u*PI)*3
    const skill=sin(PI*u)
    foes.place({id,index:0,x,y,z,yaw:-side*1.31,height:h,speed:3,wind:0,swing:skill*.39,
      open:0,hurt:0,retreat:0,moving:true},t,dt)
    if(index===0) for(let i=0;i<4;i++) k.hoop(0xe2b965,x,y+h*.67,z,1.62+i*.26,0,PI/2)
    if(index===2) for(let j=0;j<12;j++) cloud.add(0xbca786,x+sin(j)*3,y+(j+t*1.67)%10,z+3*cos(j),4.4)
    if(index===3) for(let j=0;j<5;j++) k.fleck(0xfff8dc,x-side*4,p.y,z+j,.65,1.74*skill,.45,.13)
    if(index===4) k.sigil(x-side*3,p.y+.063,z+1.2,1.53,sky,t)
    if(index===6) k.ball(0x584541,x+(p.x-x)*u,p.y+1+sin(PI*u)*8.3,z,.57,.49,.6)
    if(index===1||index===5) k.ray(gold,.05,x,y+h*.7,z,x-side*5*skill,p.y+2.4,z)
    if(u<.21||u>.79) cloud.add(0xd6be99,x,y+h*.46,z,11.6)
  }
  function bones(s) {
    const {x,z}=futureSites.onslaught
    const h=s.station.y
    colossi(s.station,1,0,true)
    for(const [i,d] of stations.entries()) {
      const cut=s.id==='sever' && (i<s.phase || i===s.phase && (s.pull?.struck||s.delay))
      const v=z-d-3.3
      const c=cut?sky:red
      k.sigil(x,h+.048,v,2.18,c,t)
      if(cut) continue
      k.fleck(0x3b232e,x,h+1.22,v,.54,1.12,.46,0,t*.41)
      k.spark(c,x,h+1.28,v,.56,1.11,.45,0,-t*.41)
      for(const side of sides) k.ray(c,.036,x,h+1.27,v,x+side*10.92,h+11.5,v)
    }
  }
  function leap(s) {
    const {age,from,between}=s.pull
    const {x,y,z}=s.station
    const u=min(1,age/1.44),v=sin(u*PI)
    const w=between?ease(u,0,1):v
    const dest=z-(between?16.15:3.3)
    const a=from.x+(x-from.x)*w+sin(u*PI*2)*1.35
    const b=from.y+(y-from.y)*w+v*(between?5.45:1.37)
    const c=from.z+(dest-from.z)*w
    ride('mc',a,b,c,PI-.26,{x:x+4.6,y:y+16.3,z:z-13},v*.56)
    if(age>.51&&age<1.11) {
      k.ray(sky,.047,a,b+1,c,x,y+1.27,z-3.3)
      k.flash(x,y+1.27,z-3.3,(age-.51)/.6,46,sky)
    }
    frame('anchor',a+4.2,b+1.64,c+4.17,a,b+1.25,c-1.19)
  }
  function arrayFight(s) {
    const {x,y,z}=s.station
    if(s.phase!==2) {
      actor('father',x,z-10,0,{hand:.71,injured:s.cut},y)
      if(!s.cut) artifact(x,y+2.46,z-10,.28)
    }
    if(s.phase===2) {
      for(let j=0;j<7;j++){
        const a=j*.8976, u=x+sin(a)*11.41,v=z+cos(a)*11.41
        const h=y+5+2*sin(t*.83+j)
        k.band(j%2?sky:gold,u,h,v,1.65,0,a)
        for(let i=0;i<5;i++) {
          const b=a+i*1.257+t*.39
          k.fleck(j%2?0x5a7395:0x8b544a,u+cos(b)*1.5,h+sin(b)*1.5,v,.35,.73,.38,b,a)
        }
        if(s.insight && j%3===0) k.lightning(u,h,v,x,y+.23,z-5,t,.4)
      }
    }
    if(s.phase===3) {
      const drive=ease(s.phaseTime,.41,2.7)
      actor('eren',x-6+drive*3,z-8,1.06,{brace:.63,hit:.45*sin(PI*drive)},y)
      if(drive<1) k.lightning(x-6,y+9,z-8,x,y+1,z-4,t,.98)
    }
  }
  function battle(s,player,time,delta) {
    t=time; dt=delta
    const p=s.station,{x,y,z}=p
    if (s.id==='pride') {
      night(p)
      shadows(x,y,z-5,max(.43,4-s.outside))
      actor('eren',x,z-5,0,{injured:true},y)
      actor('pride',x+2.12,z-7,-.21,{hand:.74},y)
      if(s.ward) k.dome(x,y+.88,z-5,1.78,sky,.46)
      for(let j=0;j<3;j++) k.band(j<s.outside?sky:red,x,y+2.2+j*.41,z-5,1.26-j*.26)
    }
    if(s.id==='wrath') {
      const f=s.targets[0],q=s.insight?s.insight/2.42:(t*.39)%1
      const a=PI*(q*1.57+.37)
      ride('levi',f.x+3.44*sin(a),y+1.25+3.56*q,f.z+cos(a)*3.44,a+PI,{x:x-7,y:y+13,z:z-8},sin(q*PI)*.37)
    }
    if(s.id==='onslaught'||s.id==='sever') bones(s)
    if(s.id==='father') arrayFight(s)
    if(s.ally){
      scouts(p,false)
      reinforcement(s)
    }
    if(s.targets[0]?.captive) controller(s)
    for(const target of s.targets) monster(s,target)
    telegraph(s)
    if(s.pull) return s.pull.t?hook(s.pull):leap(s)
    if(firstPerson()||s.away || s.id==='wrath') return
    const tallest=s.targets.reduce((h,f)=>f.hp?max(h,f.height):h,0)
    if(tallest<4) return
    const initial=['warriors','bloodline','laboratory'].includes(s.id)?.16:-.08
    const incline=Math.asin(camera.getWorldDirection(view).y)-initial
    const a=player.yaw
    const r=min(11.64,5.46+tallest*.43)
    const lift=1.64+tallest*.141
    for(let j=.36;j<r+.34;j+=.34) {
      const d=min(r,j)
      if(obstructed(player.x+sin(a)*d,player.z+cos(a)*d,player.y+lift*d/r-.23)) return
    }
    frame('formation',player.x+sin(a)*r,player.y+lift,player.z+cos(a)*r,
      player.x,player.y+1.52+tallest*.194+r*MathUtils.clamp(incline,-.45,.36),player.z,true)
  }
  return battle
}
