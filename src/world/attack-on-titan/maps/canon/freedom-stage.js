import { Vector3, MathUtils } from 'three/webgpu'
import { theatre } from './freedom-sets.js'
import { futureSites } from './freedom-sites.js'
import { freedomLines } from './freedom-lines.js'
import { speaker, crew, tasks, locate, distance } from './sites.js'
import { crate } from './scenery.js'
import { battlefield } from './freedom-battle.js'

const { sin, cos, PI, max, min, atan2, abs }=Math
const ease=MathUtils.smoothstep
const gold=0xffcb72, blue=0x75daf5, crimson=0xde412d, ink=0x25152d
const sides=[-1,1]
export const freedomCues={
  relief:{0:'slash',1:'whoosh',4:'chime'}, audience:{8:'chime'}, doubts:{1:'gather',5:'poof'},
  impostor:{7:'rumble',9:'poof'}, disclosure:{7:'chime'}, recognition:{0:'gather'},
  mutiny:{0:'rumble',5:'slash'}, reports:{4:'chime'}, lastWarning:{0:'gather',5:'rumble',8:'crystal'},
  waking:{0:'poof'}, symbols:{0:'rumble'}, thresholdPaths:{0:'gather',3:'whoosh'},
  beyond:{0:'crystal',1:'rumble'}, futureChoice:{8:'chime',11:'gather',16:'boom'},
  ascension:{0:'rumble',2:'thunder',6:'boom'}, lastStand:{0:'boom'}, firstRing:{0:'chime'},
  decision:{0:'gather',6:'crystal'}, shore:{0:'chime',13:'gather'},
}
export function freedomStage(kit) {
  const { k,scene,height,actor,cloud,foes,frame,single,barricade,marker,steady }=kit
  const set=theatre(scene), grip=new Vector3(),eye=new Vector3()
  const battle=battlefield({...kit,armament,artifact,night,shadows,colossi})
  let t=0,dt=0,lastID,searchZ
  function prepare(id) {
    set.enter(id)
    if(id!==lastID) searchZ=null
    lastID=id
  }
  function begin(time,delta) { t=time; dt=delta }
  function hand(m) {
    const arm=m.rig.limbs.find(l=>l.s<0)
    return (arm.hand??arm.elbow).getWorldPosition(grip)
  }
  function armament(m,uncovered,strike=0,sword=true) {
    if(!m?.actor.visible) return
    const a=m.actor.rotation.y, s=sin(a),c=cos(a)
    if(m.eyeOffset){
      m.rig.head.localToWorld(eye.copy(m.eyeOffset))
      const x=eye.x+.043*c+.016*s,y=eye.y,z=eye.z-.043*s+.016*c
      if(uncovered<.99){
        const slip=.39*uncovered
        k.ball(0x221927,x+c*slip,y-slip,z-s*slip,.055,.036,.016,0,a,-slip)
        if(uncovered<.11) for(const side of sides)
          k.shaft(0x261e26,.007,x,y+.016,z,x+.085*side*c-.065*s,y+.067,z-.085*side*s-.065*c)
      }
      if(uncovered>.14){
        k.band(crimson,x,y,z,.019,0,a)
        k.spark(0xff7336,x+.001*s,y,z+.001*c,.009,.018,.008,0,a)
      }
    }
    if(!sword) return
    const {x,y,z}=hand(m)
    const b=a-1+strike*2.29,f=sin(b),g=cos(b)
    k.shaft(0x362225,.024,x-f*.19,y+.03,z-g*.19,x+f*.15,y,z+g*.15)
    k.shaft(gold,.017,x+f*.14-g*.09,y,z+g*.14+f*.09,x+f*.14+g*.09,y,z+g*.14-f*.09)
    k.shaft(0xb8c9d7,.027,x+f*.14,y,z+g*.14,x+f*1.23,y-.4+strike,z+g*1.23)
    if(strike>.15) k.ray(0xb6efff,.016,x+f*.24,y,z+g*.24,x+f*1.31,y-.4+strike,z+g*1.31)
  }
  function report(x,y,z,a=0,tilt=0) {
    k.box(0xf4deb6,x,y,z,.29,.007,.4,tilt,a)
    for(let i=0;i<6;i++) {
      const h=-.154+i*.043
      k.box(0x483732,x+sin(a)*h*cos(tilt),y+.006-h*sin(tilt),z+cos(a)*h*cos(tilt),
        .212-.026*(i%3),.002,.008,tilt,a)
    }
    k.ball(0x973233,x+sin(a)*.132*cos(tilt),y+.008-.132*sin(tilt),z+cos(a)*.132*cos(tilt),.026,.01,.026,tilt,a)
  }
  function artifact(x,y,z,r,a=t) {
    k.hoop(gold,x,y,z,r,.13,a)
    k.band(0xfffcba,x,y,z,r*.82,.14,a)
    k.spark(0x67f1ee,x,y+r,z,r*.26,r*.34,r*.28,.16,a)
    for(let i=0;i<10;i++){
      const b=i*PI/5
      k.ball(0x732b2c,x+cos(a)*sin(b)*r,y+r*cos(b),z-sin(a)*sin(b)*r,r*.094,r*.094,r*.094)
    }
  }
  function night(p){
    const {x,y,z}=p
    cloud.add(0x522fb4,x,y+8,z-33,21,1.34)
    for(let i=0;i<28;i++) {
      const a=i*2.4,r=26+i%5*2.1
      cloud.add(i%3===0?0x699ae8:0x96c9fb,x+sin(a)*r,y+1.41+sin(t*.21+i),z+cos(a)*r,8.6,2.55)
    }
    for(let i=0;i<84;i++) {
      const a=i*2.46, r=3+i%23
      k.spark(i%7===0?gold:blue,x+sin(a)*r,y+.4+((t*.36+i*.62)%9),z+cos(a)*r,.011,.024,.011,0,a)
    }
  }
  function shadows(x,y,z,size) {
    if(size<=.001) return
    k.pool(0x110914,x,y+.045,z,size*.9)
    for(let i=0;i<12;i++){
      const a=t*.11+i*PI/6
      let u=x,v=y+.054,w=z
      for(let j=1;j<=8;j++){
        const b=a+sin(j*1.2+t*1.3+i)*.17, r=size*j/8
        const h=y+.071+size*max(0,j-4)**2*.053*(1+sin(t+i*.8))*.62
        const f=x+sin(b)*r,g=z+cos(b)*r
        k.shaft(ink,size*(.082-.009*j),u,v,w,f,h,g)
        if(j===6) k.spark(crimson,f,h+.04,g,.016*size,.038*size,.016*size,0,b)
        u=f;v=h;w=g
      }
    }
  }
  // A wall of steam hides the lower bodies at the horizon. Freeze the gait
  // of individual columns, then silence the last line when Eren chooses.
  function colossi(p,motion,stopped=0,spine=false) {
    for(let i=0;i<17;i++){
      const a=(i-8)*.193, d=spine?50+i%3*4:37+i%3*4
      const x=p.x+d*sin(a),z=p.z-d*cos(a)
      const s=spine?1.36:.84, stride=i%3===0?motion:motion*(1-stopped)
      const step=sin(i*18.73+t*1.32)*stride
      const y=p.y+s*(.05+.21*abs(step))-(spine?9:2.9)
      const shade=spine?0x653831:0x252240
      k.ball(shade,x,y+7*s,z,1.65*s,2.6*s,.77*s,.22,a)
      k.ball(shade,x,y+9.67*s,z+.27*s,.67*s,.89*s,.65*s,.21,a)
      for(const sign of sides) {
        const u=x+cos(a)*s*sign*1.73, v=z-sin(a)*s*sign*1.73
        k.shaft(shade,.44*s,u,y+8.42*s,v,u+sign*.38*s,y+4.4*s,v-step*s*sign*1.47)
        k.shaft(shade,.59*s,x+.74*s*sign,y+5.2*s,z,x+1.1*s*sign,y-1,z+step*s*sign*1.52)
      }
      cloud.add(spine?0xe7bb8b:0x6381ce,x,y+3.6*s,z+1,7.81*s)
    }
  }
  function reinforcement(p,age) {
    const time=min(1,age/2.81),strike=Math.sin((time*3%1)*PI)
    const x=p.x+8-14*time,z=p.z+5.38+sin(time*PI*2)*.74
    const y=height(x,z), lift=sin(time*PI)*3.72
    const m=actor('voss',x,z,-1.46,{speed:time<1?6:0,hit:strike*.45,lift},y)
    armament(m,0,strike)
    for(let j=0;j<3;j++){
      const d=age-(j+.47)*.94
      if(d>1.3) continue
      const u=p.x+5.94-j*4.64,v=p.z+6.3
      foes.place({id:'pure',index:j,x:u,y:height(u,v),z:v,yaw:PI,height:5.72,
        wind:0,swing:0,hurt:d>0?.29:0,speed:0,open:0,retreat:max(0,d),moving:false},t,dt)
      if (d>0 && d<.6) k.flash(u,p.y+4.5,v,d/.6,22,blue)
    }
  }
  function play(id,p,line,elapsed,age) {
    const [name]=freedomLines[id][line], who=speaker(name)
    const {x,y,z}=p, key=id+'/'+line
    const cut=(u,v,w,a,b,c)=>frame(key,x+u,y+v,z+w,x+a,y+b,z+c,true)
    const drift=steady.matches?0:ease(elapsed,0,4)
    const cast=(role,u,w,turn,options={})=>{
      const speaking=role===who&&!name.includes('thinking')&&name!=='Sage'
      const m=actor(role,x+u,z+w,turn,{speaking,focus:role===who,age:elapsed,...options},height(x+u,z+w,p.level))
      return m
    }
    if(id==='relief'){
      barricade(p,true)
      cast('armin',1.4,-1.2,-.16)
      cast('mc',.33,-.4,.2)
      cast('soldier',-2,-.5,.6,{hand:line>3?.74:0})
      cast('messenger',3,-1.6,-.3,{brace:.34})
      cast('annie',-1.12,-1.51,.3)
      if(line===0) reinforcement(p,age)
      else armament(cast('voss',-1.14,1.32,2.42),0,0,true)
      for (const [i,type] of ['armored','female'].entries()){
        const u=x+(i?6.94:-5.1), v=z+13.2+min(age,6)
        foes.place({id:type,index:i,x:u,y:height(u,v),z:v,yaw:PI,height:i?14:15,wind:0,swing:0,
          hurt:0,open:0,speed:1,retreat:line>2?1.08:0,moving:true},t,dt)
        for(let j=0;j<12;j++) cloud.add(0xe2d2c3,u+sin(j)*3,y+(j+t)%9,v+2*cos(j),5.9)
      }
      if(!line) return cut(2.1,2.69,-5.2,8-14*min(1,age/2.81),3.4,6)
      if(line===2) return cut(4.1,2.61,-6.1,0,5.7,9)
      if(line===3) return single('annie',line,elapsed)
    } else if(p.set==='office'||p.set==='council') {
      // The witnesses stand on opposing long edges of the same map table.
      const members=crew[id]
      const half=Math.ceil(members.length/2)
      for(const [i,role] of members.entries()){
        const side=i>=half?-1:1
        const offset=(i%half-((side<0?members.length-half:half)-1)/2)*1.21
        const row=-2.01+side*(1.36+abs(offset)*.14)
        const yaw=atan2(-offset*.59,-side*1.36)
        const holds=role===who&&['hange','armin','voss'].includes(role)
        const m=cast(role,offset,row,yaw,{ hand:holds?.43:0,brace:role==='jean'&&line>=3?.39:0 })
        if(holds){
          const {x:u,y:v,z:w}=hand(m)
          report(u,v+.097,w,yaw,-.84)
        }
        if(role==='voss') armament(m,0,0,false)
        if(role==='reiner' && (line===1||line===4)) m.rig.head.rotation.x+=.25
      }
      if(id==='reports'&&line===4) return cut(.19,2.02,-1.7,.07,1.05,-2.14)
      if(!line) return cut(4.32-drift*.53,2.23+members.length*.107,1.56,0,1.18,-2.03)
    } else if(id==='doubts'){
      cast('mc',.14,.82,PI)
      if(line<5){
        k.portal(x,y+1.52,z-1.11,.81,0,blue)
        k.band(gold,x,y+1.52,z-.99,.62,0,t*.58)
        if(name==='Sage'||!line) return cut(1.81,1.55,2.85,0,1.48,-.26)
      } else cast('hange',-.26,-.95,.12)
    } else if(id==='impostor'||id==='recognition'){
      const lost=id==='impostor'
      cast('mc',.54,1.21,-2.76)
      const m=cast(lost&&line===9?'envy':'annie',-.25,-.86,.31,{hand:lost&&line>=7?.78:0,injured:!lost})
      if(lost&&line>=7){
        const {x:u,y:v,z:w}=hand(m)
        const size=line>7?1:ease(elapsed,0,.96)
        for(let i=0;i<5;i++){
          const a=sin(i*2.41)*.21,b=cos(i*2.41)*.21
          k.shaft(0x33314a,size*.115,u,v,w,u+a,v+b,w+.6*size)
          k.fleck(0xdad8ac,u+a,v+b,w+.76*size,.044,.046,.26*size,.31,0)
        }
        if (line===7) return cut(-1.46,1.28,1.27,-.36,1.36,-.32)
        if (line===9 && elapsed<.65) k.flash(x,y+1,z-1,elapsed/.65,30,blue)
      }
      if(!lost) {
        cast('reiner',1.61,-1.88,-.34,{injured:true})
        cast('bertholdt',-1.9,-1.88,.42,{injured:true})
      }
      if(!line) return cut(-3.32,1.73,2.87-drift,0,1.22,-.34)
    } else if(id==='mutiny') {
      barricade(p,true)
      for(const [i,role] of ['hange','levi','mc','mikasa'].entries()) cast(role,(i-1.5)*1.1,-1.5,.19*(1.5-i),{brace:.34})
      cast('soldier',-2.12,1.2,2.62)
      cast('messenger',2.12,1.2,-2.62)
      const reveal=line===5?ease(elapsed,.54,1.43):0
      const voss=cast('voss',-.49,1.04,PI,{hand:sin(PI*reveal)*.86})
      armament(voss,reveal)
      if(!line) return cut(-4.3,2.45,-3.8,0,1.21,-.48)
    } else if(id==='symbols'||id==='thresholdPaths'){
      const door=id==='thresholdPaths'
      const enter=door&&line===3?ease(elapsed,1.5,3):0
      cast('mc',.29,1.23-enter*4.82,PI,{speed:enter?3.4:0,scale:1-ease(enter,.9,1)})
      if(door) {
        cast('zeke',-1.24,-1,.54,{hand:.61})
        cast('mikasa',1.84,-1,-.6)
        k.portal(x,y+1.6,z-3.32,1.64,0,blue)
        if(!line||line===3) return cut(3.92,2.18,4.4,0,1.52,-1.36)
      } else {
        cast('hange',-1.11,-1,.54,{hand:.41})
        k.sigil(x,y+.044,z-2,1.14,crimson,t)
        if(!line) return cut(2,4.94,2,0,.08,-1.73)
      }
      colossi(p,1,0,true)
    } else if (p.set==='paths') {
      night(p)
      const warning=id==='lastWarning',arrive=id==='beyond',evidence=id==='futureChoice'
      const decision=id==='decision'
      const stopping=decision&&line===6?ease(elapsed,.51,2.4):0
      const pause=decision || evidence&&line===16
      if (pause) colossi(p,1-stopping,1)
      const eren=cast('eren',0,arrive?-5.2:-1.86,0,{injured:arrive||warning&&line>4||evidence&&line<3})
      if ((line===9||line===10)&&evidence||decision&&stopping) eren.rig.head.rotation.x+=.23
      if(warning || decision || evidence && line>=11) {
        cast('armin',-1.69,.43,2.53)
        cast('mikasa',1.66,.31,-2.53)
        if(evidence && line===11 && elapsed<.7) for(const side of sides)
          k.flash(x+side*1.66,y+1,z+.35,elapsed/.7,31,blue)
      }
      if(arrive||evidence){
        const show=evidence&&line>=7&&line<11
        const mc=cast('mc',-.2,1.09,PI,{hand:show?.84:0})
        if(show) {
          const {x:u,y:v,z:w}=hand(mc)
          report(u,v+.127,w,PI,-1.06)
        }
        if(arrive&&line) cast('pride',.64,-1.27,-.32,{scale:line===1?ease(elapsed,0,.57):1})
      }
      if (arrive) shadows(x,y,z-5.2,4.56)
      if (warning&&line>=5) shadows(x,y,z-1.86,line===5?3.27*ease(elapsed,0,1.6):3.27)
      if(!line || evidence&&line===16 || decision&&line===6) return cut(3.1-drift*.86,1.38,6.46,0,2.74,-5)
      if(warning&&line===5) return cut(-3.88,4.12,2.92,0,.44,-1.65)
      if(arrive&&line===1) return cut(-1.91,1.72,2.2,.62,1.3,-1.71)
      if(evidence&&line===8) return cut(1.61,1.72,-.81,.11,1.36,.36)
    } else if(id==='ascension'||id==='lastStand'||id==='firstRing') {
      if(id==='firstRing') {
        const mc=cast('mc',0,0,.24,{hand:.76})
        const {x:u,y:v,z:w}=hand(mc)
        artifact(u,v+.229,w,.081,t*.69)
        return cut(.56,1.45,1.67,.17,1.31,.15)
      }
      const last=id==='lastStand'
      cast('mc',.32,1.06,PI,{brace:.4})
      const lift=last?0:line<2?0:line===2?1.7*ease(elapsed,0,1.66):1.7
      const f=cast('father',0,-2.36,0,{hand:.67,lift,injured:last})
      k.sigil(x,y+.046,z-2.36,3.2,crimson,t)
      if(last) k.lightning(x,y+1.36,z-2.36,x,y+.42,z+1.63,t,.27)
      else {
        cast('armin',2.23,.02,-2.29)
        cast('hange',1.41,.41,-2.66)
        cast('eren',-1.61,.39,2.53,{brace:line===6?.98:0})
        const {x:u,y:v,z:w}=hand(f)
        artifact(u,v+.151,w,.106)
        for(let j=0;j<7;j++){
          const a=t*.26+j*2*PI/7
          k.ray(crimson,.035,x+sin(a)*11,y+.04,z+cos(a)*11,x,y+lift+1.3,z-2.36)
        }
        if(line===6&&elapsed>.6) {
          const n=elapsed-.6
          k.lightning(x-1.6,y+.17,z+.39,x-1.6,y+18,z+.39,t,1.27)
          if(n<.88) k.flash(x-1.61,y+1.71,z+.39,n/.88,52,gold)
        }
      }
      if(!line||line===2) return cut(-3.41,2.33,5.24,0,1.73+lift*.4,-1)
    } else if(id==='shore') {
      cast('mc',0,.77,PI)
      cast('annie',-.24,-1.04,.03)
      cast('armin',-1.51,-.51,.93)
      cast('levi',1.65,-.68,-.88)
      cast('mikasa',2.03,.8,-1.72)
      cast('hange',-2.67,2.3,1.61)
      cast('reiner',-1.18,2.16,-1.63)
      cast('eren',3.4,4.66,.36)
      cast('soldier',4.5,3.63,-.84)
      if(line===13) k.portal(x,y+1.29,z-4.62,1.5*ease(elapsed,0,.75),0,blue)
      if(!line||line===2||line===11) return cut(line?5.82:-4.26,2.44,-4.84,1.34,1.23,3.61)
      if(line===13) return cut(-3.34,1.78,2.74,0,1.46,-2.32)
    }
    single(who,line,elapsed)
  }
  function shore(p) {
    for(const [i,role] of ['annie','levi','mikasa','armin','eren','soldier'].entries()) {
      const side=i%2?1:-1
      actor(role,p.x+side*(2.18+i*.36),p.z+1.16+Math.floor(i*.5)*2.83,PI+side*.46)
    }
  }
  function recall(p,age) {
    const amount=ease(age,.43,1.88)
    k.portal(p.x,p.y+2.25,p.z-2.41,2.37*ease(age,0,.65)*(1-ease(age,1.87,2.42)),0,blue)
    for(const [i,role] of ['father','envy','pride','voss'].entries()) {
      const u=ease(amount,i*.08,.72+i*.08)
      const x=p.x+(i===0?0:i===1?-2:i===2?1.74:3.3)*(1-u)
      const z=p.z-.64-u*2.37
      const m=actor(role,x,z,0,{injured:true,lift:1.58*u,scale:1-u},p.y)
      if(role==='voss') armament(m,1,0,false)
    }
    if(age>1) artifact(p.x,p.y+.17+1.33*(1-ease(age,1.04,1.85)),p.z,.129)
  }
  function field(data,list,active,player){
    const {id}=data,p=locate(futureSites[id],height)
    if(id==='pursuit' && active) {
      searchZ ??= min(player.z-3,p.z-3)
      const goal=active.z-(active.id==='sealDoor'?.46:3.62)
      searchZ=max(goal,searchZ-dt*3.7)
      const gone=active.id==='sealDoor'&&searchZ<=goal+.01
      if(!gone) actor('annie',p.x+.24,searchZ,PI,{speed:searchZ>goal?3.7:0},height(p.x,searchZ,p.level))
      for(let i=0;i<31;i++) {
        const z=p.z-i*.91
        if(z<searchZ) continue
        k.plane(0x3e2e22,p.x+.17*(i%2),height(p.x,z,p.level)+.05,z,.127,.316,.06)
      }
      const door=tasks.sealDoor
      // Seal the opening in the existing brick arch. The raised grille
      // follows the underside of the curve with the lead pipes below it.
      const w=door.z-1.49
      k.box(0x302837,door.x,p.y+1.86,w,3.33,3.82,.38)
      k.box(0x392c30,door.x,p.y+4.41,w,3.33,1.26,.38)
      for(const side of sides) {
        for(let row=0;row<10;row++) for(let j=0;j<6;j++) {
          const a=j===0&&row%2?.31:.61
          const offset=row%2?(j===0?.31:.62+1.23*(j-.5)):1.23*(j+.5)
          const x=door.x+side*(1.64+offset)
          k.box((row+j)%3?0x714537:0x805340,x,p.y+.25+row*.5,w,a*2,.485,.41)
        }
        k.box(0xa6784b,door.x+side*1.66,p.y+2.47,w,.29,4.94,.61)
        for(let i=0;i<4;i++) {
          const h=p.y+.46+i*.91
          k.box(0x81543b,door.x+side*.89,h,w+.21,1.42,.12,.08)
          k.ball(gold,door.x+side*1.41,h,w+.26,.039,.042,.025)
        }
        for(let i=0;i<9;i++) {
          const u=door.x+side*(.47+.98*i)
          k.shaft(0x382e34,.073,u,p.y+4.91,w,u,p.y+5.9+Math.sqrt(81-(u-door.x)**2)*.72,w)
        }
        k.shaft(0xb77a48,.108,door.x+side*1.9,p.y+.07,w+.33,door.x+side*1.9,p.y+4.81,w+.33)
      }
      k.box(0x563c37,door.x,p.y+5.04,w,17.92,.38,.52)
      k.box(0x957052,door.x,p.y+4.81,w+.343,17.92,.19,.19)
      k.sigil(door.x,p.y+.033,door.z,1.28,gold,t)
      for (const side of sides) k.band(gold,door.x,p.y+1.62,door.z-1.178,.83+side*.057,0)
    } else if(id==='casework') {
      for(const lead of list) {
        if(distance(player,lead)>78 || abs(player.y-lead.y)>8) continue
        if(lead.id==='markings'){
          k.sigil(lead.x,lead.y+.09,lead.z,1.98,gold,t)
          for(const s of sides) k.beam(gold,.025,lead.x+s*1.96,lead.y+.08,lead.z,lead.x+s*1.96,lead.y+.08,lead.z-10)
        } else {
          crate(k,lead.x,lead.y,lead.z)
          k.pool(0x1d121e,lead.x,lead.y+.033,lead.z,.64)
          if(lead.id==='orders') {
            k.box(0x78422b,lead.x,lead.y+.91,lead.z,.57,.24,.38,0,.16)
            k.box(gold,lead.x,lead.y+.92,lead.z+.2,.064,.105,.044)
          } else if(lead.id==='research') {
            for(let j=0;j<3;j++) {
              const x=lead.x+(j-1)*.23
              k.shaft(0x2c4152,.094,x,lead.y+.82,lead.z,x,lead.y+1.19,lead.z)
              k.shaft(gold,.071,x,lead.y+1.19,lead.z,x,lead.y+1.25,lead.z)
              k.band(blue,x,lead.y+1.04,lead.z,.108)
            }
          } else report(lead.x,lead.y+.832,lead.z)
          if(lead.id==='cadets') actor('hange',lead.x-1.22,lead.z-.21,.94)
        }
      }
    } else if(id==='dispatch') {
      actor('levi',p.x-2.44,p.z-.21,1.53)
      k.box(0x62252e,p.x,p.y+1.19,p.z-1.8,.66,.19,.39)
      k.box(gold,p.x,p.y+1.19,p.z-1.591,.13,.11,.04)
    } else if(id==='sendBack') recall(active,0)
    else if(id==='claim') {
      artifact(active.x,active.y+.21,active.z,.138)
      k.pool(0x241620,active.x,active.y+.025,active.z,.31)
      actor('levi',p.x-2.42,p.z-3.13,1.29)
      actor('mikasa',p.x+2.42,p.z-3.13,-1.29)
    } else if(id==='departure') {
      shore(active)
      k.portal(active.x,active.y+1.33,active.z,1.52,0,blue)
    } else if(id==='onward') actor('hange',p.x-1.12,p.z-.51,1.05)
    for(const target of list) if(distance(player,target)<110 && abs(player.y-target.y)<18)
      marker(k,target,target===active,t)
  }
  function cross(start,age) {
    const {point:p}=start,{x,y,z}=p
    const end=p.id==='departure', release=p.id==='sendBack'
    const along=atan2(x-start.x,z-start.z)
    const u=ease(age,0,end?1.52:.91)
    const d=end?-.66:release?2.67:.46
    const v=start.x+(x-d*sin(along)-start.x)*u
    const w=start.z+(z-d*cos(along)-start.z)*u
    const m=actor('mc',v,w,along,{speed:u<1?2:0,hand:end?0:.86,scale:end?1-ease(u,.81,.951):1},height(v,w,p.level))
    if(release) {
      recall(p,age)
      k.sigil(x,y+.037,z,2.1,blue,t)
      frame('recall',x-4.43,y+2.47,z+5.23,x,y+1.41,z-1)
      return age>=2.62
    }
    if(end){
      shore(p)
      k.portal(x,y+1.33,z,1.52*(1-ease(age,1.61,2.31)),0,blue)
      frame('pass',x+3.7,y+2.07,z+5.1,x,y+1.22,z)
      return age>=2.54
    }
    const pick=ease(age,.75,1.55)
    m.rig.body.rotation.x+=.76*sin(pick*PI)
    const grip=hand(m)
    artifact(x+(grip.x-x)*pick,y+.22+(grip.y-y-.13)*pick,z+(grip.z-z)*pick,.138-.065*pick)
    if(age>.86&&age<1.6) k.flash(x,y+1,z,(age-.86)/.74,27,gold)
    frame('pick',x+1.93,y+.46+.65*pick,z-1.44,v,y+.64+.47*pick,w)
    return age>=1.91
  }
  return {prepare,begin,play,field,cross,battle,reinforcement,dispose:set.dispose}
}
