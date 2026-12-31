import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import {PI,cos,sin,beam,sides,circle,ivory,iron,brass,pavement,lantern,counter} from '../../province-craft.js'
import {windows,white} from './skyline.js'
import {grain} from '../../black-clover/maps/surface-nodes.js'
const burgundy=0xa84949,glass=0x4094b8,midnight=0x273952,teal=0x1d8279
export const pool={x:-88,z:-76,width:24,length:50,y:2.78}
export function schoolBasin(x,z,y) {
 const edge=Math.min(pool.width/2-Math.abs(x-pool.x),pool.length/2-Math.abs(z-pool.z))
 return edge<0?y:3-Math.min(3.4,.91*edge)
}
export function inPool(x,z){
 return Math.abs(x-pool.x)<12.15&&Math.abs(z-pool.z)<25.2
}
function lanes(p){
 const deck=p.site(pool.x,pool.z,3)
 // The lane floor is recessed as part of the height field. Water and
 // painted tiles stay visible through the moving reflection.
 deck.block('plain',0x68b1d2,0,-3.8,0,24,.41,50).deck=true
 for(const s of sides){
   // Both end walls fall between terrain samples. Add visible submerged
   // treads up to the apron so leaving any lane works without a jump.
   for(let row=0;row<3;row++){
      const z=s*(22.71+row*.91)
      const top=-1.018+row*.376
      deck.block('plain',0x77b4c7,0,-3.4,z,24,3.4+top,.924).deck=true
      deck.draw(k=>k.box('plain',white,0,top,z-s*.36,23.93,.017,.1))
   }
   deck.block('paving',ivory,s*14.52,-.56,0,5.03,.62,50).deck=true
   deck.block('paving',ivory,0,-.56,27.52*s,34.08,.62,5.03).deck=true
   deck.block('plaster',white,s*17,-.18,0,.32,.98,60)
   deck.draw(k=>{
     for(let i=-14;i<=14;i++)k.box('metal',iron,s*17,.81,i*2,.045,1,.049)
     k.box('metal',midnight,17*s,1.73,0,.102,.11,59.65)
     k.box('metal',midnight,12.21*s,.07,0,.2,.024,50.45)
   })
   deck.hit(17*s,0,.28,59.6,1.8)
 }
 for(let i=0;i<8;i++){
   const x=(i-3.5)*3
   deck.block('metal',midnight,x,.06,-25.57,.55,.58,.55)
   deck.block('metal',0x5aa5dc,x,.64,-25.57,.85,.19,.88)
   deck.draw(k=>{
     k.box('plain',0x26507b,x,-3.38,0,.29,.021,42.17)
     k.sign(x,.32,-25.27,.46,.3,String(i+1),'',brass)
     if(i===0)return
     k.box('plain',0xf7efcb,x-1.5,-.23,0,.096,.067,49.78)
     for(let j=0;j<33;j++){
       k.box('plain',j<3||j>29?0xdf4346:0x0a5dbd,x-1.5,-.202,(j-16)*1.49,.121,.077,.72)
     }
   })
 }
 deck.move((group,mats,{night})=>{
    const time=N.uniform(0),p=N.positionWorld.xz
    const a=N.texture(grain(),p.mul(N.vec2(.023,.007)).add(time.mul(.002))).r
    const b=N.texture(grain(),p.mul(.013).sub(time.mul(.0014))).r
    const glint=N.smoothstep(0,.084,a.sub(b).abs()).oneMinus()
    const m=new T.MeshStandardNodeMaterial({transparent:true,roughness:.16,opacity:.74,depthWrite:false})
    m.normalNode=N.cameraViewMatrix.mul(N.vec4(N.vec3(a.sub(.5).mul(.14),1,b.sub(.5).mul(.16)),0)).xyz
    m.colorNode=N.mix(N.color(0x1a93ce),N.color(0x79ebfe),a)
    m.emissiveNode=N.vec3(.39,.6,.73).mul(glint).mul(N.reference('value','float',night).oneMinus())
    const mesh=new T.Mesh(new T.PlaneGeometry(24,50).rotateX(-PI/2),m)
    mesh.position.y=pool.y-deck.y
    mesh.receiveShadow=true
    group.add(mesh)
    return t=>{time.value=t}
 })
 const store=deck.at(0,-36)
 store.block('plain',white,0,0,0,34,5.3,10)
 store.draw(k=>{
   k.gable('slate',0x33415a,0,5.32,0,34,10,3.35,{wall:white,wallSkin:'plaster',trim:midnight})
   windows(k,24,1.45,1,16,5.04,2.97)
   for(const s of sides)k.box('metal',teal,s*3.4,0,5.09,3.72,2.64,.22)
   k.sign(0,2.73,5.24,5.41,.96,'AQUATICS','',teal)
 })
 for(const s of sides)for(let i=0;i<10;i++)deck.tree(s*22,-31+7.3*i,'pine',1.46)
}
function canteen(site){
 // Clear glass on the long sides keeps the dining room bright, with
 // outside paving and real trees visible from the seats.
 const w=38,d=32
 site.block('plain',0xd2bcc0,0,-.22,0,w,.34,d).deck=true
 site.block('plain',white,0,11.2,0,w+1,.81,d+1).deck=true
 site.block('plaster',white,0,0,-15.75,w,11.2,.52)
 for(const sign of sides){
   site.block('plaster',white,11*sign,0,15.72,16,11.3,.61)
   site.block('metal',burgundy,9.6*sign,0,-14.75,2.56,11.3,1.82)
   site.block('metal',burgundy,17.83*sign,0,-14.76,2.13,11.3,1.8)
   site.block('plain',white,18.83*sign,0,0,.33,1.05,31.38)
   site.hit(18.85*sign,0,.21,31.38,11.2)
   site.draw(k=>{
     k.at(11*sign,0,16.08,0,()=>windows(k,14.46,5.71,1,8,.09,2.16))
     k.box('metal',burgundy,11*sign,8.31,16.17,15.94,1.43,.56)
     for(let i=-5;i<=5;i++)k.box('metal',burgundy,sign*18.77,.94,i*2.95,.29,10.24,.16)
     for(const h of [1,5.98,10.74])k.box('metal',burgundy,sign*18.77,h,0,.34,.22,31.72)
     k.box('metal',burgundy,sign*3.2,0,16.07,.46,9.2,.71)
   })
   for(let i=0;i<3;i++){
     const x=sign*(4.29+i*5.02)
     for(const z of [-5,5.28]){
       const row=site.at(x,z)
       row.block('plain',0x7fa24c,0,.86,0,1.21,.11,8)
       row.hit(0,0,1.3,8,.96,.11)
       for(const side of sides)row.hit(side*.98,0,.48,7.91,.58,.13)
       row.draw(k=>{
         for(const s of sides){
            k.box('metal',iron,0,.13,s*3.41,.81,.74,.13)
            k.box('timber',0xa36b46,s*.98,.51,0,.41,.093,7.98,{base:true})
            for(let j=0;j<6;j++){
               k.box('metal',iron,s*.98,.111,j*1.39-3.44,.22,.4,.126)
               if((i*7+j+sign)%3!==0)continue
               const u=.31*s,v=j*1.26-3.16
               k.box('metal',0x8d5c46,u,.975,v,.48,.027,.71)
               k.lathe('plain',ivory,u,1.01,v,[[.08,0],[.14,.118],[0,.118]],10)
               k.lathe('plain',0xd58c44,u,1.133,v,[[.123,0],[0,.022]],9)
            }
         }
       },85)
     }
   }
   counter(site,9.6*sign,-11.81,13.1,0x69382c)
 }
 site.move(group=>{
    const glass=new T.MeshBasicMaterial({color:0x97cae5,opacity:.11,transparent:true,depthWrite:false,side:T.DoubleSide})
    const g=new T.PlaneGeometry(31.35,10)
    for(const s of sides){
      const wall=new T.Mesh(g,glass)
      wall.position.set(18.8*s,6,0)
      wall.rotation.y=PI*.5
      group.add(wall)
    }
    return (t,dt,b,camera)=>{group.visible=camera.position.distanceToSquared(group.position)<173**2}
 })
 site.block('metal',burgundy,0,5.32,15.79,6,5.89,.76)
 site.block('metal',0x873e4f,0,4.97,17.09,11,.48,4.25)
 site.draw(k=>{
   k.sign(0,6.94,16.27,5.73,1.61,'CAFETERIA','LUNCH HALL',brass)
   k.sign(0,5.85,-15.35,10.75,2.57,'LUNCH RUSH','TODAY  •  CURRY  /  UDON  /  RICE',brass)
   windows(k,12,2.06,1,8,-15.34,1.12,'daylight')
   for(let i=-10;i<=10;i++)k.box('metal',0x516274,i*.53,10.85,0,.196,.36,31.5,{base:true})
   for(let j=-2;j<=2;j++){
      for(const s of sides)k.box('daylight',0xf5f9f5,10.13*s,10.7,j*6,10,.29,.63,{base:true})
   }
 })
 for(let j=-2;j<=2;j++)site.lamp(j*6,.14,0,0xf4d28c,6)
}


function arena(site){
 // Leave the east and south gates clear. A spectator can get from the
 // track to the front tier on foot and land on the roof from above.
 circle(60,(a,i)=>{
   const end=i===0||i===15||i===30||i===45
   const at=site.at(57*sin(a),57*cos(a),0,a)
   if(!end){
     at.block('plaster',0xd8dcdf,0,-.1,0,6.06,13.1,1.54)
     at.draw(k=>{
       k.box('metal',0x3a5782,0,4.6,1,6.26,1,.42)
       k.box('metal',0x3a5782,0,9.1,1,6.26,1.09,.41)
       k.box('facade',glass,0,1,1.04,4.49,2.8,.18)
       k.box('facade',glass,0,6.3,1.03,4.68,2.2,.19)
       k.box('plain',white,0,0,1.28,.69,13.25,1.53)
     })
   }
   at.block('metal',0x405b85,0,end?8:11.8,0,6.35,end?5:1.2,3.64)
   at.draw(k=>{
      if(end)k.sign(0,10.47,1.84,5.76,1.43,'SPORTS FESTIVAL','ARENA   •   '+(i/15+1),brass)
      k.box('daylight',0xc4edff,0,12.54,-1.87,4.02,.23,.17)
      beam(k,'metal',iron,[0,12.71,1.66],[0,18,-5.5],.36)
   })
   const roof=at.hit(0,-.93,6.45,10.09,18.36,12.95)
   roof.roof=(u,v)=>site.y+15.26-.58*v
   roof.deck=true
   if(!end&&Math.abs(cos(a))<.95){
     for(let j=0;j<14;j++){
       const depth=-13+j*.85
       const step=at.hit(0,depth,(57+depth)*.105,.852,.4+j*.4)
       step.deck=true
       at.draw(k=>k.box('plain',j%3?0x738cab:0xa54744,0,0,depth,(57+depth)*.105,.4+j*.4,.852))
     }
   }
 })
 site.draw(k=>{
    k.lathe('metal',0x97b9d6,0,0,0,[[61.09,12.41],[61.09,13.46],[50.93,18.41],[50.93,17.52],[61.09,12.41]],60)
    for(let i=0;i<60;i++){
      const a=i*PI/30
      beam(k,'metal',white,[61.1*sin(a),13.52,61.1*cos(a)],[51*sin(a),18.48,51*cos(a)],.22)
    }
    for(const s of sides){
       k.box('metal',iron,30*s,5.3,0,.88,6,17.64)
       k.sign(29.49*s,8.49,0,16,4.21,'SPORTS FESTIVAL','TRACK  •  HEAT  01',brass,-s*PI/2)
    }
 })
}

function yard(site){
 pavement(site,0,0,84,67,0x737b84)
 for(const d of sides)for(let j=0;j<5;j++){
   const at=site.at(d*(8+(j%2)*17),-24+12*j)
   const h=12+4*(j%3)
   const r=4.17
   at.disk(0,0,r,h)
   at.draw(k=>{
     k.lathe('metal',j%2?0x778896:0x57707a,0,0,0,[[r,0],[r,h-.81],[r-.72,h],[0,h]],16)
     for(let i=1;i<h;i+=4)k.lathe('metal',iron,0,i,0,[[r+.13,0],[r+.13,.18]],16)
     k.box('metal',brass,0,0,r,.85,h,.13)
     for(let i=0;i<h;i+=.58)k.box('metal',iron,0,i,r+.183,.77,.092,.17)
   })
   const pipe=site.at(0,-24+12*j)
   if(d===-1){
     const y=6+j%2*4
     pipe.draw(k=>{
       k.at(-32,y,0,0,()=>{
         k.lathe('metal',0xb9c6d5,0,0,0,[[1.04,0],[1.04,64]],12)
         for(let i=1;i<64;i+=7)k.lathe('metal',inkRing,0,i,0,[[1.19,0],[1.19,.51]],12)
       },0,-PI/2)
       for(const a of sides){
         k.lathe('metal',0xadbac6,a*32,0,0,[[1.06,0],[1.06,y+.29],[.71,y+.9],[0,y+1.04]],14)
       }
     })
     const cross=pipe.hit(0,0,64,2.08,y+1.04,y-1.04)
     cross.roof=(u,v)=>pipe.y+y+Math.sqrt(Math.max(0,1.0816-v*v))
     for(const a of sides)pipe.disk(a*32,0,1.06,y+1)
   }
 }
 for(const s of sides){
   for(let j=0;j<10;j++){
     const post=site.at(s*(5.1+j*3.7),31)
     post.block('metal',midnight,0,0,0,.25,3.2,.25)
     post.draw(k=>{
        k.box('metal',iron,s*1.85,2.63,0,3.71,.19,.11)
        k.box('metal',iron,s*1.85,.61,0,3.71,.19,.11)
     })
   }
   site.block('metal',white,3.86*s,0,31,1.3,7.21,2.7)
 }
 site.block('metal',midnight,0,5.72,31,10.3,1.65,2.7)
 site.draw(k=>k.sign(0,6.53,32.46,7.3,1.44,'GROUND  γ','INDUSTRIAL TRAINING',brass))
}
const inkRing=0x556b7c

function grounds(p){
 const land=p.site(0,0)
 for(const s of sides){
   for(let j=0;j<15;j++){
     const x=(6+j*6.8)*s
     if((s>0||j<9)&&p.path(x,-48)>2)land.tree(x,-48+(j%2)*2.7,j%2?'oak':'willow',1.27)
   }
   for(let i=0;i<8;i++){
     const x=s*(12+i*7.82)
     if(i!==4)land.tree(x,81,i%3?'blush':'oak',1.12)
   }
   for(let i=0;i<12;i++)if(p.path(s*50,-34+i*7)>1)land.tree(s*50,-34+i*7,i%3===2?'blush':'willow',1.1)
   for(let j=0;j<4;j++){
     const z=-22+j*22
     lantern(land,45*s,z,3.27)
     const bench=land.at(44*s,z+4.31,0,-s*PI/2)
     bench.hit(0,0,3.1,.88,.89)
     bench.draw(k=>{
       for(let i=0;i<3;i++)k.box('timber',0x8a5941,0,.52,-.31+i*.28,3.03,.086,.25)
       for(const a of sides)k.box('metal',midnight,1.12*a,0,0,.11,.54,.86)
       k.box('timber',0x96634d,0,.7,-.43,3.1,.41,.12)
     })
   }
 }
 for(let j=-16;j<=16;j++){
    const x=j*12.82
    if(p.path(x,114)<2)continue
    const y=p.ground(x,114)
    if(y>-.1){
      p.site(x,114).tree(0,0,'oak',.94)
      if(j%2===0)lantern(p.site(x,116),0,0,4.7)
    }
 }
}
export function facilities(p){
 canteen(p.site(-85,1))
 lanes(p)
 arena(p.site(-176,-176))
 yard(p.site(18,-169))
 grounds(p)
}

