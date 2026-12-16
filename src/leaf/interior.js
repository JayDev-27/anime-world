import * as T from 'three'
import {workshop} from './build.js'
import {random} from './route.js'

// One room is resident at a time. Primitives and surface maps are the same
// objects as outdoors. Only the room's instance buffers are disposable.
export function room(shared,a){
  const scene=new T.Scene(), b=workshop(scene,shared)
  const {part,box,drum}=b
  const seed=[...a.id].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,91)
  const rng=random(seed)
  const wood=0x995e37, dark=0x522f24, red=0xb13125, straw=0xe7cd94, paper=0xffefcf
  const {kind}=a
  const large=['academy','tower','hospital','estate','police'].includes(kind)
  const w=large?8:4.7,d=large?6.7:4.8,h=large?5.4:3.95
  const obstacles=[]
  function stop(x,z,width,depth){obstacles.push({x,z,rx:width/2+.28,rz:depth/2+.28})}
  function surface(x,y,z,width,height,depth,tint=wood,material='wood'){
    box(tint,x,y,z,width,height,depth,material)
  }
  function table(x,z,width=2.4,depth=1.1,height=.82){
    surface(x,height,z,width,.13,depth)
    for(const s of [-1,1])for(const k of [-1,1])
      surface(x+s*(width/2-.14),height*.5,z+k*(depth/2-.12),.11,height,.11,dark)
    stop(x,z,width,depth)
  }
  function seat(x,z,t=red){
    drum(dark,x,.23,z,.102,.45,'wood')
    drum(t,x,.47,z,.316,.14,'plaster')
    stop(x,z,.5,.5)
  }
  function shelf(x,z,width,books=true){
    for(const s of [-1,1])surface(x+s*width/2,1.49,z,.096,3,.58,dark)
    for(let i=0;i<5;i++){
      surface(x,.31+i*.63,z,width,.082,.58,dark)
      if(i===4)break
      const count=books?Math.floor(width*6):Math.floor(width*3)
      for(let j=0;j<count;j++){
        const X=x-width/2+width*(j+.5)/count
        const tint=[0x8c5a36,0x2b544c,0xc8a06a,0xb43221,0x47536b,paper][Math.floor(rng()*6)]
        const size=.28+rng()*.25,y=.354+i*.63
        if(books){
          box(tint,X,y+size/2,z,.134,size,.39)
          box(straw,X,y+.11,z+.203,.129,.025,.016)
        }else{
          drum(tint,X,y+size*.4,z,.114,size*.8)
          drum(cream(),X,y+size*.82,z,.08,.04)
          drum(dark,X,y+size*.91,z,.064,.061)
        }
      }
    }
    stop(x,z,width,.68)
  }
  function cream(){return rng()>.5?paper:straw}
  function plant(x,z,size=1){
    drum(0xb45a39,x,.31,z,.39,.6,'plaster')
    drum(dark,x,.61,z,.419,.073)
    part('bush','leaf',0x629744,x,.64,z,.68*size,1.15*size,.68*size)
    stop(x,z,.79,.79)
  }
  function bowl(x,y,z){
    drum(paper,x,y+.119,z,.228,.204)
    drum(0xb7702c,x,y+.225,z,.19,.015)
    for(let j=0;j<4;j++)drum(j===0?paper:0x71a038,x+rng()*.18-.09,y+.236,z+rng()*.13-.065,.043,.02)
    for(const s of [-1,1])b.beam(wood,[x+.06,y+.21,z],[x+.24,y+.51,z+s*.066],.017)
  }
  const lamp=new T.PointLight(0xffd69d,large?73:43,15,1.7)
  lamp.position.set(0,h-.98,0)
  scene.add(lamp,new T.HemisphereLight(0xfff5de,0xcf945f,1.57))
  const windowLight=new T.DirectionalLight(0xffe0ba,1.27)
  windowLight.position.set(3,4,2)
  scene.add(windowLight)
  scene.background=new T.Color(0x331e17)
  surface(0,-.095,0,2*w,.18,2*d,0xc1935d)
  surface(0,h,0,2*w,.21,2*d,dark)
  for(let x=-w+1;x<w;x+=1.4)surface(x,h-.16,0,.135,.24,2*d,wood)
  for(const side of [-1,1]){
    surface(0,h/2,side*d,w*2,h,.21,kind==='hospital'?0xe0eee9:straw,'plaster')
    surface(w*side,h/2,0,.21,h,d*2,paper,'plaster')
    for(const y of [.32,h-.47]){
      surface(0,y,side*(d-.14),w*2,.36,.16,dark)
      surface(side*(w-.14),y,0,.16,.36,d*2,dark)
    }
    for(let z=-d+.21;z<=d;z+=2.1)surface(side*(w-.17),h*.5,z,.22,h,.15,dark)
    for(let j=-2;j<=2;j++){
      surface(j*1.68,h/2,d-.14,.11,h,.19,dark)
      surface(j*1.69,1.85,-d+.14,.13,3.73,.2,dark)
    }
    for(let j=-1;j<=1;j++){
      const X=side*(w-.19),z=2.07*j
      surface(X,2.07,z,.18,2.05,1.93,0xeebf78,'window')
      for(let k=-2;k<=2;k++){
        surface(X-side*.119,2.07,z+k*.382,.06,2.11,.058,dark)
        surface(X-side*.113,2.07+k*.43,z,.09,.047,2.09,dark)
      }
    }
    surface(side*.61,1.51,d-.19,1.195,3,.21,wood)
    surface(side*.094,1.36,d-.32,.09,.38,.066,0xe6ba69,'metal')
    surface(side*.61,2.12,d-.31,1,1.11,.05,0xd6b97c,'window')
    for(let j=-1;j<=1;j++)surface(side*.61+j*.32,2.12,d-.36,.05,1.11,.04,dark)
    plant(side*(w-.91),d-.92,.93)
    for(let j=-1;j<=1;j++){
      const X=side*(w*.49),Z=j*d*.53
      surface(X,h-.47,Z,.033,.99,.033,dark)
      part('ball','paper',0xffb940,X,h-1.14,Z,.54,.77,.54)
      for(const k of [-1,1])drum(dark,X,h-1.14+k*.342,Z,.136,.08)
    }
  }
  surface(0,.018,.22,w*1.37,.044,d*1.12,0xbb985e,'plaster')
  for(let k=-2;k<=2;k++)surface(k*w*.32,.042,.22,.038,.012,d*1.12,0x596240)
  if(kind==='dojo'){
    for(let i=-2;i<=2;i++){
      surface(i*1.41,1.95,-4.5,1.02,3.15,.12,red,'plaster')
      for(let j=0;j<3;j++)surface(i*1.41,1.49+j*.6,-4.4,.38,.33,.08,cream())
    }
    for(let k=0;k<16;k++)box(dark,Math.cos(k*Math.PI/8)*2.45,.072,Math.sin(k*Math.PI/8)*2.45,.965,.034,.076,'wood',Math.PI/2-k*Math.PI/8)
  }else if(kind==='aviary'){
    for(let j=-2;j<=2;j++){
      const x=j*1.48
      for(let i=0;i<3;i++){
        surface(x,.84+i*.91,-3.84,1.42,.9,1.1,dark)
        surface(x,.84+i*.91,-3.19,1.33,.83,.22,wood)
        part('drum','plain',0x241e1c,x,.96+i*.91,-3.064,.43,.068,.43,0,Math.PI/2)
        surface(x,.56+i*.91,-2.94,.12,.09,.57)
      }
      stop(x,-3.56,1.5,1.67)
    }
    table(0,-.5,3)
    for(let j=-3;j<=3;j++)part('pipe','plain',paper,j*.27,.96,-.51,.137,.39,.137,0,1.57)
  }else if(kind==='academy'){
    surface(0,2.3,-d+.29,10,3.21,.19,dark)
    surface(0,2.3,-d+.41,9.73,2.97,.15,0x234c43,'plaster')
    for(let i=0;i<27;i++){
      const l=rng()*.49+.16
      box(0xfaf4dd,-3.87+(i%9)*.81,3.14-Math.floor(i/9)*.69,-d+.49,l,.035,.02)
    }
    table(0,-4.65,2.91,1.25,1.1)
    for(const x of [-4.8,-1.68,1.68,4.8])for(const z of [-1.76,.39,2.51]){
      table(x,z,2.52,.84)
      for(const s of [-1,1]){
        seat(x+s*.6,z+.68,wood)
        box(straw,x+s*.6,.909,z,.49,.063,.32)
      }
    }
  }else if(kind==='hospital'){
    for(const side of [-1,1])for(const z of [-4,.1,3.92]){
      const x=side*5.16
      table(x,z,4.29,2.01,.62)
      box(paper,x,.97,z,4.13,.57,1.97)
      box(0x91c9ca,x-side*.81,1.28,z,2.63,.18,1.99)
      box(0xfffcf0,x+side*1.4,1.34,z,.97,.23,1.59)
      box(0x539792,x+side*2.15,1.05,z,.16,1.59,2.18)
    }
    shelf(0,-5.93,4.3,false)
  }else if(['office','police','tower','library'].includes(kind)){
    for(const s of [-1,1])shelf(s*(w-.57)*.61,-d+.59,w*.62)
    table(0,-d*.4,w*.83,1.71,1.08)
    seat(0,-d*.4-1.21)
    for(let i=0;i<15;i++){
      const x=(rng()-.5)*w*.61
      part('pipe','plain',cream(),x,1.26,-d*.4+rng()*.82-.41,.168,.59,.168,0,1.57)
    }
    if(kind==='tower'){
      for(let i=-3;i<=3;i++)box(0xf4d199,i*.57,2.9,-d+.24,.47,2.84,.13)
      for(const s of [-1,1])plant(s*6,-3,1.8)
    }
  }else if(['home','estate','inn','apartment'].includes(kind)){
    for(const s of [-1,1]){
      box(s===1?0xc7472a:0x43616c,s*2.42,.24,-d+.1,1.64,4,.18)
      box(straw,s*2.42,1.53,-d+.23,1.41,2.17,.06)
    }
    box(paper,-2.56,.23,-1.66,2.03,.36,3.69)
    box(0x375871,-2.56,.51,-1.14,2.09,.29,2.77,'plaster')
    box(cream(),-2.56,.55,-3.04,1.38,.3,.74)
    stop(-2.56,-1.66,2.1,3.8)
    shelf(2.31,-d+.72,2.65)
    table(1,.76,2.21,1.41,.42)
    bowl(1,.49,.77)
    for(const s of [-1,1])box(0xa8462d,1,.133,.76+s*1.16,.91,.15,.73,'plaster')
    if(kind==='apartment'){
      for(let i=0;i<6;i++)drum(0xcf6626,3.6,.32,1.5+i*.25,.129,.46)
    }
  }else if(kind==='baths'){
    for(const side of [-1,1]){
      box(0x80766a,side*2.59,.42,-.57,3.16,.89,5.29,'rock')
      box(0x398d98,side*2.59,.87,-.57,2.81,.07,4.98,'metal')
      stop(side*2.59,-.57,3.16,5.29)
      for(let j=0;j<5;j++)drum(wood,side*2.61,.24,2.59+j*.24,.27,.41,'wood')
    }
  }else if(kind==='shrine'){
    table(0,-2.11,4.83,1.42,1.18)
    for(let i=-2;i<=2;i++){
      drum(0xe8ba56, i,1.57,-2,.13,.67,'metal')
      part('ball','paper',0xffc25e,i,1.98,-2,.145,.23,.145)
    }
    box(red,0,2.17,-4.56,3.21,3.5,.21,'wood')
    drum(0xca9347,0,.53,.95,.72,.88,'metal')
    stop(0,.95,1.5,1.5)
  }else{
    const food=['ramen','cafe','grill'].includes(kind)
    shelf(-2.2,-d+.64,3.76,!food)
    shelf(2.2,-d+.64,3.76,false)
    table(0,-.98,6.18,1.23,1)
    for(let j=-2;j<=2;j++){
      const x=j*1.2
      if(food){
        seat(x,.25)
        if(kind==='grill'){
          drum(dark,x,1.086,-.98,.51,.044,'metal')
          for(let k=-3;k<=3;k++)box(0xd69052,x+k*.112,1.12,-.98,.04,.04,.67)
        }else bowl(x,1.06,-.98)
      }else if(kind==='flowers'){
        plant(x,-1,.86)
        for(let k=0;k<11;k++)part('ball','plain',[red,0xff9ca7,straw][k%3],x+rng()*.6-.3,1.46+rng()*.39,-1+rng()*.61-.31,.22,.226,.19)
      }else drum(0xd99a42,x,1.26,-.95,.295,.41,'wood')
    }
    if(kind==='ramen'){
      for(let i=-3;i<=3;i++){
        box(red,i*.98,h-.69,-1.61,.952,1.21,.08,'plaster')
        drum(dark,i*.98,1.32,-2.81,.38,.61,'metal')
      }
    }
  }
  b.finish()
  return {scene,spawn:[0,d-1.25],free:(x,z)=>Math.abs(x)<w-.61&&Math.abs(z)<d-.69&&!obstacles.some(o=>Math.abs(x-o.x)<o.rx&&Math.abs(z-o.z)<o.rz),
    dispose(){scene.traverse(obj=>{if(obj.isInstancedMesh)obj.dispose()});scene.clear()}}
}
