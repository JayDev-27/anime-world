import {PI,sides,brass,iron,ivory,pavement,lantern,counter,moving,disc,column,beam} from '../../province-craft.js'
import {glass,windows,white} from './skyline.js'
const blue=0x165481,dark=0x254158,amber=0xffc540
function slider(room,u,z){
 const at=room.at(u,z)
 const hit=at.hit(0,0,3.14,.14,3.3)
 at.move((group,mats)=>{
    const panels=sides.map(s=>moving(group,mats,k=>{
      k.box('metal',0x4c4753,0,0,0,1.53,3.28,.11,{base:true})
      k.box('plain',0x706654,0,.04,0,1.42,3.16,.125,{base:true})
      k.box('daylight',0xc1d9f3,s*.37,1.28,0,.22,1.08,.144)
      if(s===1){
        const red=0xd03956
        // Tall, vertically set room number, separate from the moving handle.
        for(const side of sides)k.at(0,0,side*.072,side===1?0:PI,()=>{
           k.box('plain',red,0,1.95,0,.119,1.07,.028)
           k.box('plain',red,0,1.85,0,.64,.14,.029)
           beam(k,'plain',red,[-.28,2.72,0],[0,2.99,0],.14,.028)
           k.box('plain',red,0,1.45,0,.13,.24,.03)
           for(const d of sides)k.box('plain',red,.251*d,.25,0,.132,1,.028)
           for(const y of [.74,1.15])k.box('plain',red,0,y,0,.54,.107,.03)
        })
      }
      k.box('metal',ivory,-s*.56,.98,.081,.082,.44,.126)
    }))
    let a=0
    return (t,dt,b)=>{
      const near=Math.abs(b.y-at.y)<2.2&&Math.abs(b.x-at.x)<3.1&&Math.abs(b.z-at.z)<4.1
      a=Math.min(1,Math.max(0,a+(near?1:-1)*dt*2.54))
      const dx=a*a*(3-2*a)*1.6
      hit.open=dx>1.35
      panels.forEach((m,i)=>m.position.x=(.78+dx)*sides[i])
    }
 })
}
function classroom(site){
 const room=site.at(0,2,22)
 const w=18,d=16
 const base=room.block('plain',0x7b93b6,0,-.43,0,w,.43,d)
 base.deck=true
 room.block('plain',0xece8d9,0,5,0,w,.38,d)
 room.block('plain',0xe7ecf6,0,0,-7.87,w,5,.23)
 room.block('plain',0xe7edf6,0,0,5.1,3,5,.26)
 for(const s of sides){
   room.block('plain',0xe7edf6,s*6.79,0,5.1,4.39,5,.26)
   room.block('plain',0x909fcb,s*3.064,3.3,5.1,3.2,1.7,.28)
   room.block('plaster',white,s*8.86,0,0,.29,5,d)
   slider(room,s*3.05,5.11)
   room.draw(k=>{
     k.box('metal',dark,s*7.08,.12,4.88,2.62,2.65,.26)
     for(let j=0;j<4;j++){
       k.box('metal',ivory,s*7.09,.13+j*.66,4.717,2.54,.62,.14)
       k.box('metal',dark,s*7.09,.44+j*.66,4.61,.59,.057,.09)
     }
     k.sign(s*3.05,4.04,5.27,2.31,.53,'CLASS  1-A','',amber)
     k.box('plain',0x829bc5,s*6.82,3.15,5.3,4.38,.19,.11)
     k.box('metal',0x263349,s*6.86,.97,5.33,3.59,1.97,.089)
     for(let i=0;i<4;i++)k.box('daylight',0x97abcb,s*(5.58+.854*i),1.04,5.39,.758,1.8,.048)
     for(const x of [1.51,4.6])k.box('metal',0x425881,s*x,0,5.26,.15,3.42,.134)
     k.at(s*8.69,0,-1,-s*PI/2,()=>{
       windows(k,12,3.54,1,6,0,1.13,'daylight')
       k.box('metal',0x795944,0,1.03,0,12,.14,.37)
     })
     // Real corridor opening looks out under the exterior sun shade.
     k.box('metal',iron,s*4.53,1.06,7.91,8.9,.105,.17)
     k.box('metal',iron,s*4.53,3.34,7.91,8.9,.105,.17)
     for(let i=0;i<6;i++)k.box('metal',0xa5a8aa,s*(.23+i*1.52),0,7.91,.105,5,.154)
   })
 }
 room.block('metal',0x8faba9,0,0,7.93,18,.56,.135)
 room.hit(0,7.93,18,.16,5)
 room.draw(k=>{
   for(const s of sides){
     k.box('metal',iron,s*8.97,0,7.93,.18,5,.24)
     k.box('metal',iron,s*9.015,0,-.05,.11,5,16)
   }
 })
 room.draw(k=>{
    k.box('plain',0x9692b8,0,.012,6.53,17.59,.017,2.75)
    for(let j=-6;j<=6;j++){
      k.box('plain',0xe5edf7,j*1.34,.033,6.56,.75,.012,.135)
      k.box('metal',0x788da9,j*1.34,4.91,.14,.032,.09,15.46,{base:true})
      for(const z of [-5,-1,3])k.box('metal',0x79849e,j*1.34,4.91,z+.87,1.33,.08,.034,{base:true})
    }
    for(let j=-2;j<=2;j++)for(let f=-1;f<=1;f++){
      k.box('metal',dark,j*3.55,4.79,6.59+f*.73,2.32,.16,.33,{base:true})
      k.box('daylight',0xd6ebff,j*3.55,4.74,6.59+f*.73,2.18,.103,.24,{base:true})
    }
    k.box('metal',iron,0,.88,-7.64,10.73,2.92,.13)
    k.box('plain',0x20373a,0,.99,-7.55,10.52,2.71,.086)
    k.box('metal',ivory,0,.81,-7.48,10.83,.11,.26)
    for(let j=0;j<3;j++)k.box('plain',ivory,j*.39,.92,-7.39,.19,.041,.063)
    for(const x of [-5.67,0,5.67])for(const z of [-5,-1,3]){
      k.box('metal',iron,x,4.72,z,2.47,.15,.58,{base:true})
      k.box('daylight',0xf9fff5,x,4.65,z,2.36,.09,.48,{base:true})
    }
    k.box('timber',0x8b583b,6.87,1.24,-7.64,2.51,1.83,.12)
    for(let j=0;j<6;j++)k.box('plain',j%2?ivory:0x9fc8d2,6.11+j%3*.69,1.49+Math.floor(j/3)*.73,-7.54,.55,.62,.032)
    disc(k,'metal',iron,0,4.38,-7.7,.5)
    disc(k,'daylight',ivory,0,4.38,-7.57,.442)
    k.box('metal',iron,0,4.37,-7.42,.031,.346,.022)
    k.box('metal',iron,0,4.37,-7.42,.23,.031,.022)
    // Chalk rescue diagram and linework, drawn only on the chalkboard.
    for(let i=0;i<4;i++){
       k.box('plain',0xdad8bc,-3.43,1.75+.38*i,-7.49,2.62,.028,.019)
       k.box('plain',ivory,2.16+i*.47,1.61,-7.49,.026,1.58,.019)
    }
    k.box('plain',amber,2.5,2.1,-7.48,2.46,.046,.02,{rz:.24})
 })
 for(let i=0;i<4;i++)for(const x of [-5.19,-2.62,2.62,5.19]){
   const desk=room.at(x,-3.2+i*1.84)
   desk.hit(0,.24,1.35,1.13,.91)
   desk.draw(k=>{
     k.box('plain',0xf6edda,0,.77,0,1.34,.077,.67,{base:true})
     k.box('metal',0x566878,0,.63,0,1.19,.14,.52,{base:true})
     k.box('cloth',0x4c83b6,0,.43,.66,.68,.112,.54,{base:true})
     k.box('cloth',0x5083b6,0,.56,.916,.66,.67,.109,{base:true,rx:.11})
     k.box('metal',iron,0,.32,.866,.113,.36,.1)
     k.lathe('metal',ink,0,.078,.66,[[.11,0],[.081,.12],[.059,.34]],8)
     for(const d of sides) {
       k.box('timber',0x795a4c,d*.55,.014,0,.081,.71,.53)
       k.box('metal',0xb4bbc3,d*.55,.012,0,.141,.037,.61)
       for(const s of sides){
         beam(k,'metal',iron,[0,.14,.66],[d*.27,.07,.66+s*.224],.049)
         k.box('plain',ink,d*.27,.001,.66+s*.224,.073,.078,.068)
       }
     }
     k.box('plain',ivory,-.23,.849,0,.41,.015,.45,{yaw:.035*i})
     k.box('metal',blue,-.09,.866,.064,.029,.027,.31,{yaw:.21})
     if(i%2===0)k.box('plain',x>0?0x315977:0xa45145,.25,.848,0,.36,.044,.45,{yaw:x*.053})
   })
 }
 counter(room,0,-5.72,2.34,0xc38a51)
}
function wing(section,direction,front){
 const w=30,d=21.8,height=58.65
 section.block('metal',0x193551,0,0,0,w,height-1,d)
 section.block('metal',0xc8d5df,0,height-1,0,w+.72,1,d+.68).deck=true
 section.draw(k=>{
   for(const sign of sides){
     for(const across of [false,true]){
        const span=across?d:w,depth=across?w:d
        const yaw=across?sign*PI/2:sign<0?PI:0
        k.at(across?sign*depth/2:0,0,across?0:sign*depth/2,yaw,()=>{
           const count=across?6:8
           windows(k,span-.1,4.74,12,count,.04,.46,'facade',front?0x246999:0x38769b)
           for(let i=0;i<=count;i++){
             const x=span*(i/count-.5)
             k.box('metal',0x1c3d60,x,.28,.173,.28,57.41,.23)
             k.box('metal',0xb6d2dc,x,.28,.29,.109,57.38,.052)
           }
           for(let i=0;i<12;i++){
             k.box('metal',ink,0,4.74*i+.37,.164,span,.26,.23)
             k.box('metal',0x2d5970,0,4.74*i+.59,.176,span,.07,.24)
           }
           k.box('metal',0x162e49,0,57.13,.31,span+.86,.51,.55,{base:true})
           k.box('plain',white,0,57.68,.42,span+.87,.79,.51,{base:true})
        })
     }
     for(const end of sides)k.box('metal',0x314661,sign*15,0,10.91*end,.55,height,.56)
   }
   if(front){
     k.box('metal',dark,0,.07,11.26,9,4,.48)
     for(const s of sides){
       k.box('facade',0x38718e,1.57*s,.18,11.54,3.03,3.17,.12)
       k.box('metal',white,.23*s,1.07,11.66,.08,.67,.106)
     }
     k.box('metal',ink,0,4.1,12.8,10.3,.34,4.41,{base:true})
     k.box('daylight',0xcde2e7,0,4.04,14.69,9.31,.075,.074)
   }
 })
 if(front){
   section.hit(0,11.23,9,.66,4.14)
   section.hit(0,12.8,10.3,4.41,4.44,4.1)
 }
 // Roof walk follows the front and side corners, including the service bays.
 for(const s of sides){
   section.block('metal',0xc5d1d6,s*14.98,height,0,.22,.67,d+.33)
   section.block('metal',0xc5d1d6,0,height,s*10.91,w,.67,.2)
 }
 for(const z of [-6.52,-2,2.51,7]){
   const hvac=section.at(9.71*direction,z,height)
   hvac.block('metal',0x7e9bac,0,0,0,4.4,1.78,3.4)
   hvac.draw(k=>{
      for(const s of sides){
        k.lathe('metal',dark,1.02*s,1.78,0,[[.88,0],[.88,.11],[0,.11]],16)
        for(let i=0;i<8;i++) k.box('metal',ivory,1.02*s-.7+.201*i,1.9,0,.036,.043,1.34)
      }
      for(let j=0;j<6;j++)k.box('metal',ink,0,.37+.19*j,1.72,3.9,.068,.11)
   },159)
 }
}
// Local X runs along each wall. Keep a single collision span up to the
// coping, with panel joints and pilasters independent of the hit boxes.
function wall(at,length){
 const panels=Math.ceil(length/6.45)
 at.hit(0,0,length,1.14,6.7,-.16)
 at.draw(k=>{
   k.box('plaster',0xe4cca2,0,-.16,0,length,5.37,1.03,{base:true})
   k.box('metal',0x476367,0,5.2,0,length,1.26,.28,{base:true})
   k.box('metal',0x603639,0,6.41,0,length,.29,.77,{base:true})
   k.box('metal',0x623d3d,0,5.14,0,length,.24,1.25,{base:true})
   k.box('plaster',0xb3987b,0,-.03,0,length,.49,1.13)
   for(let i=0;i<=panels;i++){
     const x=length*(i/panels-.5)
     k.box('metal',0x71474a,x,0,0,.19,6.55,1.18)
     k.box('metal',0x986459,x,5.35,0,.23,1.07,.45)
   }
 })
}
function serviceGate(at,label){
 for(const s of sides){
   at.block('plaster',0xcd8c73,7.5*s,0,0,1.1,6.72,2)
   at.draw(k=>{
     k.box('metal',dark,7.5*s,0,0,1.23,.68,2.13)
     for(const face of sides){
       k.box('daylight',amber,7.5*s,3.24,face*1.01,.22,1.67,.08)
       if(s>0)k.sign(0,6.3,face*.94,6.68,.96,label,'',amber,face>0?0:PI)
     }
   })
 }
 at.block('metal',blue,0,5.61,0,15.98,1.35,1.8)
}
function perimeter(land){
 for(const end of [-244,150]){
   const edge=Math.sign(end)*7.65
   const corner=end<0?-211:end
   wall(land.at((edge+corner)/2,71),Math.abs(corner-edge))
   const side=land.at(end,37,0,PI/2)
   serviceGate(side,end<0?'WEST  •  RESIDENCE':'EAST  •  USJ')
   wall(side.at(-21,0),26)
   wall(side.at(143.5,0),271)
 }
 wall(land.at(-235.5,71),17)
 serviceGate(land.at(-219,71),'SPORTS  •  ARENA')
 serviceGate(land.at(85,-242),'NORTH  •  TRAINING')
 wall(land.at(-83.5,-242),321)
 wall(land.at(121.5,-242),57)
}
function bound(land){
 const gate=land.at(0,71)
 const indigo=0x303b8a
 for(const d of sides){
   gate.block('metal',indigo,6.63*d,0,0,2.16,6.15,7.94)
   gate.draw(k=>{
     for(const z of [-2,2]){
       beam(k,'metal',indigo,[6.68*d,5.64,z],[4.31*d,8.27,z],2.01,3.96)
       k.box('metal',0x8896e5,6.63*d,0,z*2,.125,5.88,.09)
       beam(k,'metal',0x8896e5,[6.63*d,5.86,z*2],[4.6*d,8.23,z*2],.13,.083)
       k.box('metal',0x919ded,0,8.21,z*2,9.2,.124,.09)
     }
     for(const s of sides){
       k.box('metal',ink,5.43*d,0,3.64*s,.74,5.77,.64)
       k.box('daylight',0xfeb75d,5.37*d,2.13,4.01*s,.19,2.1,.14)
     }
   })
 }
 gate.block('metal',indigo,0,7.31,0,10.1,1.97,7.94)
 gate.draw(k=>{
    for(const s of sides)k.at(0,0,4.06*s,s>0?0:PI,()=>{
       k.box('metal',ink,0,7.87,0,4.01,1.59,.18)
       k.sign(0,8.61,.112,3.69,1.37,'U. A.','',amber)
    })
    for(let i=-3;i<=3;i++){
       k.box('daylight',0xff5448,i*1.1,7.23,2.37,.36,.085,.38,{base:true})
       k.box('metal',iron,i*1.36,.056,0,.147,.032,5.1)
    }
 })
}
const ink=0x183047
export function campus(p){
 const land=p.site(0,0)
 pavement(land,0,10,115,131,0xa7a5a3)
 for(const d of sides){
   wing(land.at(d*24.06,0),d,true)
   wing(land.at(d*24.06,-27),d,false)
   land.block('metal',0x214565,d*24,0,-13.5,20,55.63,5.25)
   for(let i=0;i<5;i++){
      const z=i===2?43.6:17+i*11.8
      land.tree(d*(13.72+i*.97),z,i%2?'willow':'blush',1.23)
      lantern(land,d*8.8,z,3.7)
      land.draw(k=>{
        k.box('ashlar',white,d*(13.72+i*.97),0,z,4.22,.32,4.22)
        k.box('rubble',0x866249,d*(13.72+i*.97),.32,z,3.68,.053,3.68)
      })
      land.hit(d*(13.72+i*.97),z,4.22,4.22,.36)
   }
 }
 // The upper corridor and roof have separate supports. Flying between
 // the buildings remains possible above and below each span.
 for(const z of [-16,2]){
    if(z<0){
      land.block('metal',glass,0,21,z,19,10,16.32)
      land.draw(k=>k.at(0,0,z-8.21,PI,()=>{
        windows(k,18.41,4.74,2,7,0,21.58)
        for(const y of [21,30.97])k.box('plaster',white,0,y,.14,20,.65,.57,{base:true})
      }))
    }
    land.block('metal',blue,0,20.94,z,20, .64,16.36)
    land.block('metal',blue,0,27.38,z,20,4.07,16.33).deck=true
    land.draw(k=>{
       k.at(0,0,z+8.21,0,()=>windows(k,18.41,3.51,1,7,0,27.57))
       k.box('plaster',white,0,20.71,z+8.24,20,.92,.63,{base:true})
       k.box('plaster',white,0,31.05,z+8.24,20,.65,.57,{base:true})
       if(z>0)k.sign(0,29.39,z+8.51,6,1.56,'U. A.','HERO COURSE',amber)
    })
 }
 classroom(land)
 perimeter(land)
 bound(land)
 land.draw(k=>{
   for(const s of sides)for(const x of [6.4,7.13,20.25])k.box('paving',ivory,x*s,.02,36,.37,.018,78)
   for(let j=0;j<10;j++)k.box('metal',amber,0,.048,18+j*4,.122,.017,1.84)
   k.box('metal',iron,0,0,0,6.5,.22,6.5)
   k.box('metal',blue,0,.22,-2.94,6.35,4.43,.45)
   k.sign(0,2.97,-2.65,5.2,1.14,'CAMPUS LIFT','CLASSROOM  •  SKY BRIDGE',amber)
 })
 land.hit(0,-2.94,6.35,.45,4.65)
 land.hit(0,0,6.5,6.5,.22).deck=true
 const roof=land.at(18,3,58.65)
 // The East Tower deck is the top plate of the main building.
 roof.block('plaster',white,0,0,-5,6.33,3.7,3.61)
 roof.draw(k=>{
   k.box('metal',dark,0,0,-3.16,2.32,2.73,.125)
   k.sign(0,3.12,-3.11,2.88,.64,'STAIR  A','',amber)
   for(const s of sides) k.box('metal',amber,s*4,.016,1,.118,.038,8)
 })
}

export function housing(p){
 const court=p.site(-176,0)
 pavement(court,0,0,63,60,0xbc8677)
 for(const s of sides){
   const wing=court.at(s*10.62,-8)
   wing.block('brick',0xbc674f,0,-.22,0,10.14,20.86,16.72)
   const roof=wing.hit(0,0,10.95,17.71,25.88,20.64)
   roof.roof=(u,v)=>wing.y+20.64+5.24*Math.max(0,1-Math.max(Math.abs(u)/5.48,Math.abs(v)/8.86))
   wing.draw(k=>{
     k.hip('slate',0x593c3c,0,20.64,0,10.93,17.7,5.24)
     for(const y of [4.7,8.68,12.72,16.67,20.41]){
       k.box('brick',0x8d4b3f,0,y-.29,0,10.46,.34,16.81)
       k.box('plaster',y>20||y<5?white:0xa95d4e,0,y,0,10.53,.28,16.91,{base:true})
     }
     // A recessed blue stairwell between warm brick panels.
     for(const d of sides){
       k.box('metal',ink,0,4.83,8.53*d,2.14,15.61,.18)
       for(let j=0;j<4;j++){
         k.at(0,5.14+j*3.81,8.69*d,d<0?PI:0,()=>windows(k,1.92,3.31,1,2,0,.11))
       }
       k.box('plaster',white,d*4.94,.08,8.57,.44,20.33,.51)
       k.box('plaster',white,d*1.17,4.72,8.54,.18,15.78,.29)
       k.at(d*5.13,0,0,d*PI/2,()=>{
         for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)k.at(i*4.89,0,0,0,()=>windows(k,3.54,2.49,1,3,.033,5.61+j*3.93,'facade',0x507493))
       })
     }
     k.box('metal',0x5c6683,0,4.43,9.65,10.75,.47,3.91,{base:true})
     k.box('plain',white,0,4.9,9.65,10.88,.165,4.16)
     k.at(0,0,8.71,0,()=>windows(k,9.97,3.43,1,6,0,.53))
   })
   wing.hit(0,9.65,10.88,4.16,5.065,4.43)
   for(let j=-1;j<=1;j++){
      wing.disk(4.23*j,10.92,.39,4.45)
      wing.draw(k=>{
        column(k,4.23*j,0,10.92,.39,4.47,0x6b758e)
        k.box('plaster',white,j*4.23,4.18,10.94,1.1,.38,1.11)
      })
   }
   for(let i=0;i<4;i++){
     lantern(court,7*s,9+6*i,2.9)
     court.tree(s*17,7+i*8,'pine',1.23)
   }
   for(let i=0;i<7;i++)court.tree((23.4+i%2)*s,-20+i*4.9,'pine',1.36)
   court.block('brick',0x945443,s*4.48,0,-8,2.04,6.8,16.72)
   court.draw(k=>column(k,s*4.26,0,2.97,.43,6.88,ivory))
   court.disk(s*4.26,2.97,.46,6.85)
 }
 const lounge=court.at(0,-8)
 lounge.block('brick',0x945746,0,6.77,0,11.43,6.22,16.67)
 lounge.block('plaster',ivory,0,0,-8.43,10.96,6.77,.32)
 lounge.block('metal',0x4b526f,0,6.6,9.81,12,.36,4.57)
 lounge.draw(k=>{
   k.box('metal',0x4c4a5a,0,12.85,0,12,.34,17.56)
   k.box('plaster',white,0,13.19,0,12.16,.32,17.61)
   k.sign(0,10.53,8.46,5.12,2.65,'1 - A','',brass)
   k.sign(0,7.01,12.12,8.69,1.87,'ALLIANCE','HEIGHTS • RESIDENCE',brass)
   k.box('timber',0x9e6343,0,-.14,0,7.72,.25,16.67)
   k.box('cloth',0x385f60,0,.136,2,4.35,.01,8.23)
   k.at(0,0,-8.14,0,()=>windows(k,6.7,3.62,1,6,0,1.45,'daylight'))
   for(const z of [-5,0,5]){
     k.box('metal',brass,0,5.47,z,.052,1.35,.051)
     k.lathe('daylight',0xffdeb2,0,5.27,z,[[.47,0],[.66,.31],[.21,.74],[0,.75]],10)
   }
 })
 counter(court,0,-13,4.37)
}
