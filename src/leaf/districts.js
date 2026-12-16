import * as T from 'three'
import {buildings,bridges,gardenLots,groundLevel} from './city.js'
import {tau} from './build.js'

const dark=0x4a2d23,wood=0x965431, jade=0x315f5a, cream=0xffe1ac, red=0xb13626
const names={aviary:'通信所',intelligence:'情報部',dojo:'道場',academy:'忍者学校',hospital:'木ノ葉病院',apartment:'うずまき',hyuga:'日向',police:'警務部',shrine:'南賀神社',uchiha:'うちは',grill:'焼肉Ｑ',dumplings:'団子',library:'図書館',missions:'任務',post:'郵便',inn:'旅館',bakery:'パン',bbq:'秋道'}
function doors(b,kit,a){
  const {box,part}=b
  const {x,z,d}=a
  const Z=z+d/2+.05
  box(dark,x,1.5,Z+.08,2.48,3,.28,'wood')
  for(const sign of [-1,1]){
    const X=x+sign*.53
    box(wood,X,1.44,Z+.245,1.01,2.57,.13,'wood')
    box(0xd8b371,X,1.82,Z+.33,.85,1.44,.04,'window')
    for(let j=-2;j<=2;j++)box(dark,X+.17*j,1.82,Z+.38,.031,1.48,.042)
    for(let j=-1;j<=1;j++)box(dark,X,1.82+j*.4,Z+.39,.89,.036,.04)
    box(0xd3a151,x+sign*.125,1.22,Z+.44,.08,.29,.1,'metal')
    if(a.landmark)kit.lantern(x+sign*1.72,2.42,Z+.66,1.1)
  }
  box(dark,x,2.96,Z+.31,3.85,.26,1.08,'wood')
  part('hip','tile',a.kind==='hospital'?jade:0x405259,x,3.09,Z+.29,4.16,.67,1.51)
  box(0xb0a18b,x,.055,Z+.61,3,.21,1.21,'rock')
  if(names[a.id]){
    box(dark,x,4.35,Z+1.05,4.11,1.18,.33,'wood')
    kit.paint(names[a.id],x,4.35,Z+1.223,3.89,.95)
  }
}
function emblem(b,x,y,z,s=1){
  // Lacquered round crest with a tapered handle
  b.part('drum','plain',cream,x,y,z,1.42*s,.18,1.42*s,0,Math.PI/2)
  b.part('drum','plain',red,x,y+.18*s,z+.057,1.33*s,.18,1.33*s,0,Math.PI/2)
  b.box(cream,x,y-.69*s,z,.22*s,1.15*s,.16)
}
function civicLot(b,kit,a){
  const {x,z,w,d,kind,id}=a
  const {box,drum,beam,part}=b
  const hospital=kind==='hospital',school=kind==='academy',shrine=kind==='shrine'
  const floors=hospital?4:school||kind==='police'?3:kind==='estate'||shrine?1:2
  const roof=hospital?0x629e96:school?red:id==='uchiha'||id==='police'?0x334457:shrine?0x4f695a:0x684236
  const H=4.4
  for(let f=0;f<floors;f++){
    const y=f*H
    box(hospital?0xe4ebde:shrine?0xa63920:cream,x,y+H/2,z,w,H,d,'plaster')
    for(const side of [-1,1]){
      const Z=z+side*(d/2+.07),X=x+side*(w/2+.08)
      box(hospital?jade:dark,x,y+.44,Z,w,.8,.19,'wood')
      box(hospital?jade:dark,X,y+.44,z,.18,.8,d,'wood')
      for(let j=-Math.floor(w/4);j<=Math.floor(w/4);j++){
        if(side===1&&Math.abs(j)<2&&f===0)continue
        box(dark,x+j*1.87,y+2.36,Z,1.64,2.32,.19)
        box(hospital?0x568396:0x455358,x+j*1.87,y+2.36,Z+side*.11,1.52,2.18,.06,'window')
        for(const k of [-.45,0,.45])box(hospital?cream:wood,x+j*1.87+k,y+2.36,Z+side*.17,.064,2.17,.07)
        box(wood,x+j*1.87,y+1.25,Z+side*.15,1.77,.14,.35)
      }
      for(let j=-Math.floor(d/4);j<=Math.floor(d/4);j++){
        box(0x384956,X,y+2.21,z+j*1.8,.2,1.78,1.3,'window')
        box(wood,X+side*.12,y+2.21,z+j*1.8,.16,1.91,.084)
      }
      for(const k of [-1,1])box(hospital?jade:red,X,y+H/2,z+k*d/2,.37,H,.41,'wood')
    }
    box(hospital?jade:dark,x,y+H-.15,z,w+1.15,.34,d+1.15,'wood')
    if(!hospital)part('hip','tile',roof,x,y+H,z,w+2.2,3.24,d+2.2)
  }
  const h=H*floors
  if(hospital){
    box(0xb9bdb0,x,h,z,w+.5,.23,d+.5,'rock')
    for(const s of [-1,1]){
      kit.tank(x+s*7,h,z-3,2.31)
      for(let i=-12;i<=12;i++)box(jade,x+i,h+1,z+s*7.96,.052,2,.052)
      for(let k=0;k<6;k++)box(jade,x,h+.36*k,z+s*7.96,w,.03,.043)
    }
    box(cream,x,h+1.8,z+7.6,4.3,4,.57)
    for(const [w,d] of [[3.1,.91],[.91,3.1]])box(red,x,h+1.95,z+7.98,w,d,.22)
  }else{
    box(roof,x,h+3.18,z,(w+2.2)*.6,.25,(d+2.2)*.6,'tile')
    box(dark,x,h+3.38,z,w*.58,.23,.33)
    if(school){
      drum(red,x,h+3,z,5.82,5.73,'plaster')
      kit.drumRoof(x,h+5.85,z,7,2.9,0xb84620,true)
      drum(cream,x,h+8.64,z,4.23,.29)
      drum(red,x,h+9.12,z,.77,1.21)
      kit.paint('忍',x,h+3.74,z+5.95,3.74,3.74,0,'#281f1e','#f9d497',true)
    }
  }
  if(kind==='police'||id==='uchiha')emblem(b,x+4,H-.8,z+d/2+.31,1.64)
  if(kind==='estate'||shrine){
    for(const side of [-1,1]){
      for(let k=-1;k<=1;k++)drum(red,x+side*(w/2-.29),2.3,z+k*d*.47,.24,4.6,'wood')
      beam(roof,[x+side*w*.3,h+3.29,z],[x+side*(w/2+1.43),h+.67,z+d/2+1.18],.33)
    }
  }
}

function river(b){
  const {box,beam,part}=b
  const water=new T.PlaneGeometry(12,154,1,1)
  const surface=b.mesh(water,new T.ShaderMaterial({
    uniforms:{clock:b.mat.breeze},vertexShader:`varying vec2 p;
    void main(){p=uv*vec2(12.,154.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p; uniform float clock;
    void main(){
      float t=clock*.75;float h=sin(p.y*10.+t*3.+sin(p.x*4.+t))+sin(p.y*6.5+t*2.+cos(p.x*2.-t));
      float edge=smoothstep(0.,3.,min(p.x,12.-p.x));
      vec3 base=mix(vec3(.17,.36,.29), vec3(.017,.175,.209),edge);
      gl_FragColor=vec4(base+h*.022+.52*smoothstep(1.81,2.,h),1.);
      #include <colorspace_fragment>
    }`
  }),false)
  surface.rotation.x=-Math.PI/2
  surface.position.set(100,-.76,-24)
  for(const side of [-1,1]){
    const x=100+6*side
    for(let i=0;i<77;i++){
      const z=-99+i*2
      box(0x8c8c7e,x,-.41,z,.53,1.43,1.98,'rock')
      if(bridges.some(v=>Math.abs(z-v)<3.8))continue
      box(dark,x, .73,z,.155,1.5,.156,'wood')
      for(const y of [.69,1.26])box(red,x,y,z,.11,.1,2.01,'wood')
      if(i%3===0)part('bush','leaf',0x719331,x,.08,z,.68,.77,.77)
    }
  }
  for(const z of bridges){
    for(let i=0;i<42;i++){
      const x=93+(i+.5)/3,y=groundLevel(x,z)
      box(i%2?0xa6714c:0x976644,x,y-.111,z,.33,.24,6,'wood',0,0,.17*Math.cos((x-93)*Math.PI/14))
    }
    for(const sign of [-1,1])for(let j=0;j<=14;j++){
      const x=93+j,y=groundLevel(x,z),Z=z+sign*2.91
      box(red,x,y+.59,Z,.16,1.44,.16,'wood')
      part('ball','metal',0xe4ab53,x,y+1.33,Z,.22,.24,.22)
      if(j)for(const h of [.38,.79,1.19])beam(red,[x-1,groundLevel(x-1,z)+h,Z],[x,y+h,Z],.116,'wood')
    }
  }
}
function arena(b,kit){
  const {box,drum,part}=b
  drum(0xd2b487,150,-.087,13,19,.16,'earth')
  for(let i=0;i<80;i++){
    const a=i/80*tau,s=Math.sin(a),c=Math.cos(a)
    const step=(r,y,w,h,d,t,m='plain')=>box(t,150+s*r,y,13+c*r,w,h,d,m,a)
    step(23.8,8.81,1.96,2.73,.96,0xb1ae91,'plaster')
    step(23.8,10.29,1.99,.28,1.13,0x5f634c)
    if(i%20<2||i%20>18){
      step(21.5,6,1.94,.41,5.38,dark,'wood')
      if(i%20===0)kit.paint('忍',150+s*18.78,5.9,13+c*18.78,2.49,2.49,a+Math.PI,'#fff0c4','#963421',true)
      continue
    }
    step(23.8,3.75,1.94,7.5,.9,0xa5ab8c,'plaster')
    for(let j=0;j<7;j++){
      const h=1.51+j*.78
      step(19.24+j*.61,h*.5,1.6+j*.05,h,.76,0x907e68,'rock')
      step(19.24+j*.61,h+.06,1.6+j*.05,.15,.48,j%2?0xb16a43:0xad8c62,'wood')
    }
    if(i%4===2){
      step(19.03,5.3,.22,10.63,.23,dark,'wood')
      step(18.86,7.5,1.32,4.11,.12,i%8===2?red:jade,'plaster')
    }
    step(21.8,10.84,1.93,.41,6.87,0x396567,'tile')
  }
  for(const s of [-1,1])part('bush','leaf',0x6f8b34,150+s*11,0,3,3,2.7,3)
}
export function districts(b,kit,tree){
  const {box,part,drum,beam,rng}=b
  for(const a of buildings){
    if(a.market||a.kind==='tower')continue
    if(a.height||a.round)kit.district({...a,height:a.height||13})
    else civicLot(b,kit,a)
    doors(b,kit,a)
    if(a.id==='aviary'){
      for(let i=0;i<22;i++){
        const t=i*tau/22
        box(dark,a.x+3.5*Math.sin(t),17.25,a.z+3.5*Math.cos(t),.081,4.4,.081,'wood',t)
        box(cream,a.x+3.54*Math.sin(t),16.14,a.z+3.54*Math.cos(t),1.02,.13,.4,'wood',t)
      }
      kit.drumRoof(a.x,19.4,a.z,4.55,2.5,jade,true)
      drum(red,a.x,21.8,a.z,2.75,.36)
    }
    if(a.id==='apartment'){
      for(let i=0;i<18;i++){
        const t=i*.16+.36
        box(wood,a.x+7.18*Math.sin(t),.16+i*.23,a.z+7.18*Math.cos(t),1.48,.16,1.36,'wood',t)
      }
      kit.tank(a.x,15.29,a.z,1.22)
    }
    
    if(a.kind==='dojo'){
      for(let i=-2;i<=2;i++)kit.lantern(a.x+i*2.3,4.2,a.z+6.53,.75)
    }
    const Z=a.z+a.d/2+1
    for(let j=0;j<3;j++){
      const x=a.x+a.w*.35+rng()*.4
      part('bush','leaf',0x7d9b43,x,.02,Z+j*.3,.62,.73,.63)
    }
  }
  for(const {x,z} of gardenLots){
    box(0x8c9571,x,-.077,z,13,.12,13,'earth')
    box(0x756957,x,.18,z,2.42,.48,2.42,'rock')
  }
  for(const s of [-1,1]){
    for(let i=-5;i<=2;i++){
      const z=-1+i*18
      if(s===-1)box(0xe1bf90,-96,-.055,z,172,.064,5.4,'earth')
      else {
        box(0xe1bf90,52,-.055,z,83,.064,5.4,'earth')
        box(0xe1bf90,144,-.055,z,75,.064,5.4,'earth')
      }
    }
    for(let i=0;i<10;i++){
      const x=s*(19+i*18)
      if(x!==109&&x!==91)box(0xdcb68a,x,-.064,-22,4.85,.06,144,'earth')
    }
    for(let i=0;i<12;i++){
      const z=-93+i*13
      box(0xbc8e69,188*s,4,z,2,8.16,13,'plaster')
      box(0x3e4d4a,188*s,8.26,z,2.41,.47,13)
      box(wood,186.98*s,4,z,.33,8.14,.48)
    }
    for(let i=0;i<17;i++){
      const x=s*(14+i*10)
      tree(x,64,9+rng()*5)
      tree(x,79,10+rng()*5)
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<2;j++){
      const x=side*3.5-109.5,z=-22+j*4
      box(0x777670,x,.18,z,1.32,.43,.83,'rock')
      box(0x474848,x,.99,z,.91,1.33,.48,'rock')
      box(0x92908b,x,1.71,z,1.07,.18,.63,'rock')
      for(let k=0;k<5;k++)box(0xb2a585,x,.68+k*.17,z+.245,.164,.057,.029)
      part('bush','leaf',0x608840,x+.57,.04,z,.46,.64,.42)
    }
    drum(red,133+side*5.8,4,79,.66,8,'wood')
    for(let j=0;j<30;j++){
      const x=133+side*j*1.35
      box(0x323c3b,x,3.24,79,.14,6.51,.14,'metal')
      for(let i=0;i<8;i++)box(0x626d66,x, i*.81+.54,79,1.36,.052,.046,'metal')
    }
  }
  box(dark,133,7.67,79,14,.79,1.33,'wood')
  box(cream,133,6.43,78.55,4.77,1.94,.34)
  kit.paint('第四十四演習場',133,6.43,78.362,4.65,1.55,Math.PI)
  for(let i=0;i<25;i++)tree(-178+i*2.13,46,12+rng()*9)
  for(let i=0;i<10;i++)tree(-181,-23+i*6,13+rng()*7,true)
  for(let i=0;i<17;i++)tree(-180+i*3.4,-2,10+rng()*5)
  box(0x81924a,-150,-.049,12,59,.08,69,'earth')
  drum(0xd4b17d,-150,-.04,17,9,.094,'earth')
  for(const x of [-154,-150,-146]){
    drum(0x947344,x,1.43,17,.43,2.9,'wood')
    drum(0xe7be7c,x,2.88,17,.43,.033)
    for(let i=0;i<4;i++)drum(0x655139,x,.94+i*.12,17,.447,.055)
  }
  box(0x444443,-144,.25,-18,3,.64,2.1,'rock')
  box(0x343a3b,-144,1.51,-18,1.87,2.18,1.05,'rock',0,.1)
  kit.paint('慰霊碑',-144,1.53,-17.3,.58,1.76,0,'#e9dfbf','#384140')
  tree(-148,-21,13,true)
  for(const [x,z] of [[136,-29],[164,-67]]){
    for(const s of [-1,1]){
      drum(red,x+s*4,3.05,z,.32,6.17,'wood')
      drum(dark,x+s*4,.57,z,.39,1.14)
      kit.lantern(x+s*3.27,4.08,z,1.77)
    }
    box(red,x,5.01,z,10,.37,.53)
    box(dark,x,6.01,z,12,.46,.84)
    box(red,x,5.65,z,11,.41,.63)
    if(x===136)emblem(b,x,5.27,z+.46,1.31)
  }
  // The low swing next to the academy.
  for(const x of [-64,-60])beam(wood,[x,0,-48],[x,3.55,-48],.23,'wood')
  beam(wood,[-64.5,3.5,-48],[-59.5,3.5,-48],.25)
  for(const x of [-62.68,-61.32])beam(cream,[x,.66,-48],[x,3.61,-48],.044)
  box(wood,-62,.62,-48,1.64,.142,.54,'wood')
  tree(-65,-49,15,true)
  for(let i=0;i<12;i++){
    const x=-5.16,z=-3.5+i*.62
    box(wood,x,.37,z,.67,.69,.58,'wood')
    part('bush','leaf',0x768530,x,.73,z,.423,.61,.44)
    for(let j=0;j<8;j++)part('ball','plain',b.pick([0xfaacc9,0xfc4e43,cream]),x+rng()*.37,1+rng()*.47,z+rng()*.41,.143,.13,.14)
  }
  for(let i=0;i<13;i++){
    const x=-61-i*.67
    box(wood,x,.29,38,.69,.63,.7,'wood')
    part('bush','leaf',0x517639,x,.72,38,.53,.63,.44)
    for(let j=0;j<11;j++)part('ball','plain',b.pick([0xffc7d2,0xff8e76,0xecbe72,cream]),x+rng()*.55-.29,.93+rng()*.44,37.82+rng()*.58,.146,.15,.176)
  }
  river(b)
  arena(b,kit)
}
