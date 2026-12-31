import {sides,PI,iron,ivory,moving,beam,pavement,disc} from '../../province-craft.js'
export const glass=0x467faa,white=0xf0f1e7
const nickel=0xa7b7c1
export function windows(k,w,h,levels,bays,z=0,y=0,skin='facade',tint=glass){
 for(let j=0;j<levels;j++){
   const floor=y+h*j
   const v=floor+h-.057
   // The building behind each pane closes its other five sides.
   k.face(skin,tint,[[-w/2,floor,z+.058],[w/2,floor,z+.058],[w/2,v,z+.058],[-w/2,v,z+.058]])
   k.box('metal',nickel,0,floor,z+.053,w,.085,.13)
   if(levels>2) k.box('metal',0x284560,0,floor+.27,z+.055,w,.34,.13)
 }
 for(let j=0;j<=bays;j++)k.box('metal',nickel,(j/bays-.5)*w,y,z+.089,.099,h*levels,.149)
}
// Office façades, stepped department stores and residential balconies use
// different massing. Every lot ends before the rail clear zone at Z 168–193.
const cobalt=0x215180,chalk=0xece7dc
const signs=[
 ['MUSUTAFU',0x086da9],['HOSHI',0xc2443d],['書店  BOOKS',0xa14334],
 ['SAKURA',0xe0777e],['STAR MART',0x5eb833],['太陽薬局',0xff8b27],
 ['CITY BANK',0x44b3b7],['KITA',0x7076d3],['YAMATO',0x208b7e],
 ['映画館',0xb92836],['CAKE & TEA',0xc87949],['スポーツ',0x126bd1]
]
function roofSuite(roof,number,w,d){
 const dark=0x54687f
 roof.block('metal',0x809199,-w*.19,0,d*.06,5.4,2.66,4.2)
 roof.draw(k=>{
   for(let j=0;j<5;j++)k.box('metal',dark,-w*.19,.32+j*.38,d*.06+2.17,4.87,.079,.12)
   for(let j=-1;j<=1;j++){
     k.box('metal',nickel,w*.29,0,j*2.34,2,1.26,2.09)
     k.lathe('metal',iron,w*.29,1.26,j*2.34,[[.77,0],[.71,.11],[0,.11]],8)
   }
   if(number%3===0){
     k.lathe('metal',iron,-w*.19,2.61,0,[[.4,0],[.22,5.79],[.07,10.24]],8)
     k.lathe('daylight',0xf94c38,-w*.19,12.77,0,[[.25,0],[.25,.37],[0,.37]],8)
   }else if(number%2===1){
     k.lathe('metal',nickel,-w*.19,2.68,0,[[1.42,0],[1.72,.37],[1.72,2.01],[1.53,2.41],[0,2.41]],10)
   }
 })
 roof.hit(w*.29,0,2,6.8,1.27)
 if(number%3!==0&&number%2===1)roof.disk(-w*.19,0,1.72,5.09,2.66)
}
function ribbon(site,w,d,h,floors,style,tint,wall){
 for(const side of sides)for(const across of [false,true]){
   const span=across?d:w,depth=across?w:d
   const yaw=across?PI*.5*side:side<0?PI:0
   const face=site.at(across?side*depth*.5:0,across?0:side*depth*.5,0,yaw)
   const dy=(h-.43)/floors
   face.draw(k=>{
      for(let j=0;j<floors;j++){
        const low=j*dy+(style===0?.25:.84)
        const top=(j+1)*dy-.13
        const x=span*.5-(style===0?.05:style===1?.77:1.37)
        k.face('facade',tint,[[-x,low,.043],[x,low,.043],[x,top,.043],[-x,top,.043]])
        const lip=style===0?.159:style===2?.32:.21
        k.box('plain',style===0?0x315776:chalk,0,top+.028,.097,span+.12,lip,.39,{base:true})
      }
      if(style!==1){
        const bands=style===0?6:4
        for(let i=1;i<bands;i++){
          k.box('metal',style===0?0x213a52:wall,(i/bands-.5)*span,0,.161,style===0?.124:.68,h,.11)
        }
      }
   })
   if(style===2&&!across){
     for(let i=1;i<floors;i++){
       face.hit(0,.79,span-.76,1.6,i*dy+.99,i*dy-.18)
     }
     face.draw(k=>{
       for(let j=1;j<floors;j++){
         k.box('plain',chalk,0,j*dy-.18,.76,span-.76,.23,1.76,{base:true})
         k.box('metal',0xa7b8bf,0,j*dy+.023,1.57,span-.79,.92,.13)
         k.box('metal',iron,0,j*dy+.94,1.57,span-.73,.069,.139)
         for(const s of sides)k.box('metal',nickel,s*(span/2-.44),j*dy,.76,.1,.92,1.68)
       }
     })
   }
 }
}
function storeFront(at,w,d,h,i){
 const [label,colour]=signs[i%signs.length]
 const shop=at.at(0,d/2)
 const steel=0x426072
 shop.hit(0,.36,w,.72,4.45)
 shop.hit(0,.99,w+.26,2.15,3.56,3.28)
 shop.draw(k=>{
     k.box('metal',steel,0,.16,.16,w-.04,3.93,.31)
     const tint=[0x3d6988,0x547180,0x667684,0x718e91][i%4]
     windows(k,w-.47,2.62,1,7,.35,.36,'facade',tint)
     for(const d of sides){
       k.box('metal',ivory,d*1.37,.13,.531,.083,2.89,.127)
       k.box('metal',0x1e4661,.695*d,.13,.526,1.28,2.78,.15)
       k.box('facade',0x416280,.695*d,.47,.606,1.19,2.37,.043)
       k.box('metal',ivory,.19*d,1.11,.673,.051,.62,.109)
     }
     k.box('metal',colour,0,3.28,.97,w+.22,.28,2.12,{base:true})
     k.box('daylight',0xf5e9cf,0,3.2,1.65,w*.89,.125,.19,{base:true})
     k.box('metal',colour,0,3.52,.56,w-.04,1.74,.6)
     k.sign(0,4.38,.91,Math.min(11,w*.87),1.55,label,'',colour)
     if(i%3===0){
       k.box('metal',iron,0,h+.4,0,w*.72,4.2,.31,{base:true})
       k.sign(0,h+2.53,.188,w*.68,3.93,label,'MUSUTAFU  •  CENTRAL',colour)
       for(const side of sides) hardPost(k,side*w*.27,h,0)
     }else{
       const x=w*.42*(i%2?1:-1)
       k.box('metal',iron,x,4.69,.69,2.47,7.15,.39,{base:true})
       for(let j=0;j<3;j++){
         const [line,hue]=signs[(i+5+j)%signs.length]
         k.box('daylight',hue,x,4.85+j*2.26,.93,2.32,2.2,.14)
         k.sign(x,5.92+j*2.26,1.014,2.23,1.17,line,'',hue)
       }
     }
 })
}
function hardPost(k,x,h,z){k.box('metal',iron,x,h,z-.33,.23,3.78,.56)}
function cityTower(at,i,p,high){
 const n=high?7+Math.floor(p.rand()*8):3+Math.floor(p.rand()*6)
 const w=15+p.rand()*3.65,h=n*3.63,d=16
 const style=i%3
 const blue=[0x3a7386,0x366683,0x8ab7c1,0x637783,0x485e92]
 const walls=[0xb7c4ca,0xeadace,0x939bad,0xb39587,0x77818a,0xe1dbbf]
 const wall=walls[i%walls.length]
 at.block('plain',wall,0,-.21,0,w,h+.21,d)
 ribbon(at,w,d,h,n,style,blue[i%5],wall)
 at.draw(k=>{
   k.box('metal',nickel,0,h-.32,0,w+.45,.36,d+.42,{base:true})
   if(style===1){
     for(const s of sides)k.box('plain',chalk,s*(w*.5-.5),.08,8.21,1.08,h,1.39)
   }
 })
 roofSuite(at.at(0,0,h),i,w,d)
 storeFront(at,w,d,h,i)
}
function train(place){
 for(const side of sides)for(let i=0;i<10;i++){
   const x=([11.5,34.5,57.5,74,100,126.5,149.5,180,195.5,218.5][i])*side
   place.block('ashlar',0x798189,x,0,0,1.63,9.45,4.56)
   place.draw(k=>k.box('plaster',0xbcb9b2,x,7.81,0,4,1.5,8))
 }
 const deck=place.block('plaster',0x9a9995,0,9.17,0,460,1.26,8.31)
 deck.deck=true
 place.draw(k=>{
  for(const s of sides){
    k.box('metal',iron,0,10.43,s*1.12,460,.17,.144)
    k.box('metal',nickel,0,10.38,s*4.13,460,1.39,.16)
  }
 })
 for(const s of sides)place.hit(0,4.13*s,460,.16,11.77,10.38)
 for(let i=-9;i<=9;i++) {
    const x=i*24
    place.draw(k=>{
       k.box('metal',0x445462,x,10.4,-3.32,.18,6.16,.21)
       k.box('metal',0x445462,x,16.27,-1.24,.15,.19,4.38)
       beam(k,'metal',0x445462,[x,14.74,-3.32],[x,16.29,-.87],.11)
       for(const side of sides)k.box('metal',0x335550,x,8.38,side*3.91,23.96,.89,.54,{base:true})
    })
 }
 place.draw(k=>{
    k.box('metal',iron,0,16,0,444,.046,.05)
    for(let j=-45;j<=45;j++){
      k.box('metal',0x424655,j*5,10.426,0,.32,.085,3.13)
      for(const s of sides)k.box('metal',0x355a68,j*5,8.42,s*4.06,.155,1.91,.18)
    }
 })
 let position=0
 const cars=place.hit(0,0,460,3.82,14.78,10.4)
 cars.roof=u=>Math.abs(u-position)<38.4?place.y+14.78:-Infinity
 place.move((group,mats)=>{
   const rake=moving(group,mats,k=>{
     for(let i=-2;i<=2;i++)k.at(i*15.3,0,0,0,()=>{
      k.box('metal',0xf9bf3a,0,.27,0,15,3.54,3.7,{base:true})
      for(const s of sides){
        k.box('metal',0xfcbe28,s*7.51,.42,0,.08,3.26,3.62)
        k.box('metal',0xfce3a2,0,3.31,1.87*s,15,.27,.048)
        for(const a of sides)k.box('daylight',0xfff6c5,7.59*s,1.24,a*1.27,.08,.21,.46)
      }
      k.box('metal',iron,0,0,0,15.33,.62,3.24,{base:true})
      k.box('metal',0xb76924,0,.93,0,15.1,.38,3.8)
      k.box('metal',0x72848a,0,3.81,0,14.73,.36,3.53)
      for(const s of sides){
       k.box('glass',0x123855,s*7.578,1.96,0,.09,1.42,3.51)
       for(let j=-4;j<=4;j++){
        k.box('glass',0x244757,j*1.59,1.77,s*1.869,1.3,1.46,.14)
        if(j%3===0)k.box('metal',0xb87726,j*1.59,.63,s*1.85,1.5,2.87,.087)
       }
      }
     })
   })
   rake.position.y=10.61
   let phase=0
   return (t,dt,player)=>{
      const next=188*Math.sin((phase+dt)*.126)
      if(Math.abs(player.z-180)<2.21&&player.y>=13.34&&player.y<17.73&&Math.abs(player.x-next)<38.94)return
      phase+=dt
      rake.position.x=position=next
   }
 })
}
function station(site){
 const platform=site.block('paving',0xc8c5c0,0,9.01,7,62,1.52,5.71)
 platform.deck=true
 for(const d of sides)for(let j=0;j<3;j++){
    site.block('metal',iron,d*(5+10*j),10.53,8.77,.22,4.38,.24)
 }
 site.block('metal',0x357393,0,14.91,7,62,.33,6.28)
 site.draw(k=>{
   k.box('plain',0xf8c14d,0,10.53,4.82,62,.04,.43)
   for(const s of sides){
      k.box('metal',iron,0,13.71,7,6.6,1.12,.17)
      k.sign(0,14.23,s*.11+7,6.1,.93,'MUSUTAFU','CAMPUS LINE  •  M 04',0x6bdbba,s===1?0:PI)
   }
 })
}
function lights(site){
 const frame=0x414858
 site.disk(0,0,.154,5.86)
 site.draw(k=>{
   k.lathe('metal',frame,0,.05,0,[[.26,0],[.25,.35],[.12,.49],[.12,5.8],[0,5.85]],8)
   k.box('metal',frame,-1.33,5.45,0,2.68,.135,.155)
   k.box('metal',frame,-2.14,4.95,.17,1.45,.59,.39,{base:true})
   for(let i=0;i<3;i++)disc(k,i===0?'daylight':'plain',[0x4ef1bf,0x645634,0x6e4141][i],-2.59+i*.46,5.25,.39,.181,.05,10)
   k.box('metal',frame,.11,2.51,0,.47,.88,.43)
   k.box('daylight',0xff5945,.11,2.97,.23,.29,.34,.042)
   k.box('plain',0x384745,.11,2.61,.23,.29,.31,.042)
   k.box('metal',cobalt,-.1,3.9,.18,2,.52,.17)
   k.sign(-.1,4.16,.28,1.94,.46,'武須田府','',0x68dae9)
 })
}
function boulevard(site){
 for(const d of sides){
    const light=site.at(d*9.82,d*10.5,0,d>0?0:PI)
    lights(light)
    lights(site.at(-d*9.82,d*10.5,0,-d*PI/2))
    site.draw(k=>{
      for(let j=-6;j<=6;j++){
        k.box('plain',chalk,j*1.17,.067,d*11.84,.62,.018,3.66)
        k.box('plain',chalk,d*11.84,.066,j*1.17,3.66,.017,.63)
      }
    })
 }
}
function vending(site){
 site.block('metal',0xbc342b,0,.11,0,1.61,2,.93)
 site.draw(k=>{
    k.box('daylight',0x90c9eb,0,.98,.49,1.41,.93,.064)
    for(let i=0;i<3;i++)for(let j=0;j<7;j++){
      k.box('plain',[white,0x88af5e,0xe68546,0x689ec1][(j+i*3)%4],j*.19-.58,1.01+i*.29,.541,.12,.21,.043)
    }
    k.box('metal',inkColor,0,.36,.49,1.2,.29,.11)
    k.box('plain',chalk,-.43,.74,.49,.63,.13,.113)
 })
}
const inkColor=0x19374a
function roadside(at,i){
 const arm=i%2===0?1:-1
 at.disk(0,0,.124,6.14)
 at.draw(k=>{
    k.lathe('metal',iron,0,0,0,[[.23,0],[.22,.36],[.094,.42],[.086,5.93],[0,6.08]],8)
    beam(k,'metal',iron,[0,5.31,0],[0,6.19,-1.53],.124)
    k.box('metal',iron,0,6.11,-1.86,.54,.18,1.25,{base:true})
    k.box('daylight',0xd7eaff,0,6.01,-1.86,.44,.1,1.13,{base:true})
    k.box('cloth',i%3?0x2f729b:0xab3449,arm*.45,2.83,0,.73,1.98,.035)
    k.box('metal',nickel,arm*.41,4.77,0,.88,.08,.07)
    for(let j=0;j<3;j++)disc(k,'plain',0xffcb70,arm*.45,3.33+j*.48,.021,.128,.029,6)
 })
 at.lamp(0,.08,-1.6,0xffce88,4.57)
}
function serviceVan(at,color){
 at.block('plain',color,0,0,0,2.23,2.23,5.01)
 at.draw(k=>{
    k.box('metal',iron,0,.21,0,2.24,.31,5.24)
    k.box('facade',0x38638c,0,1.18,2.533,2.12,.85,.11)
    for(const s of sides){
      k.box('facade',0x38638c,s*1.13,1.15,1.71,.081,.86,1.25)
      k.box('metal',ivory,s*1.19,.85,1.29,.125,.073,.21)
      k.box('daylight',0xffffcc,s*.74,.72,2.54,.48,.26,.116)
      k.box('glass',0xc03227,s*.74,.69,-2.56,.43,.21,.129)
      for(const d of sides)k.at(s*1.02,.37,d*1.72,s*PI/2,()=>{
        disc(k,'plain',0x151825,0,0,0,.4,.29,12)
        disc(k,'metal',nickel,0,0,.3,.209,.036,12)
      })
    }
 })
}
export function musutafu(p){
 const district=p.site(0,240)
 pavement(district,0,-5,520,189,0x828185)
 // Recess the rail bed between raised tiled shop aprons. Split each
 // block at the same kerb limits as the boulevard network.
 for(const s of sides)for(const [left,right] of [[12,74],[98,156],[180,246]]){
   const block=district.at(s*(left+right)/2,0)
   const width=right-left
   for(const [a,b] of [[140,169],[193,228],[252,310]]){
     pavement(block,0,(a+b)/2-240,width,b-a,0xa8a39a,.072)
     block.draw(k=>{
       for(const edge of [a+1,b-1])k.box('paving',0x777a84,0,.073,edge-240,width,.009,.5)
       for(let j=-2;j<=2;j++)k.box('paving',0x928c83,j*11,.073,(a+b)/2-240,.17,.01,b-a)
     })
   }
   pavement(block,0,-59,width,24,0x626475,.04)
   for(const z of [-68,-50])block.draw(k=>{
     k.box('plain',white,0,.05,z,width,.009,.18)
     for(let i=-4;i<=4;i++)k.box('plain',white,i*6,.05,z+1.9,.13,.011,3.8)
   })
 }
 for(const s of sides){
   const lots=[23,46,68,104,127,150,186,209,232]
   for(let i=0;i<lots.length;i++)for(const [j,v] of [-84,-32,28,53].entries()){
     const x=lots[i]*s
     const at=district.at(x,v,0,v===28||v===-84?PI:0)
     const id=i*4+j+(s<0?4:0)
     cityTower(at,id,p,Math.abs(x)<79&&j>0&&j<3)
     if(j===1||j===2){
       const lane=district.at(x,v===28?14.27:-14.27,0,v===28?0:PI)
       roadside(lane,i+j)
       if(i%3===0)vending(lane.at(4,2.16,0,PI))
       lane.tree(-6.81,.16,'willow',.91)
     }
   }
   for(const z of [-42,-26,24,46,68])district.tree(s*10.28,z,'willow',.91)
   for(const x of [41,124,208])serviceVan(district.at(s*x,s*7.35,0,s*PI/2),x===41?0xf8edcf:0x6f99b5)
 }
 for(const x of [-168,-86,0,86,168])boulevard(district.at(x,0))
 train(p.site(0,180,3))
 station(p.site(0,180,3))
 const sea=p.site(0,344)
 pavement(sea,0,0,307,20,0xb99e80)
 for(let i=-13;i<=13;i++){
   const s=sea.at(i*11,5)
   roadside(s,i)
   if(i!==0)sea.tree(i*11,-5.29,'willow',.81)
   if(i%4===0)continue
   sea.block('metal',iron,i*11,0,8.62,10.74,.13,.19)
   sea.draw(k=>{
      for(let j=-2;j<=2;j++)k.box('metal',iron,i*11+j*2.58,.1,8.62,.13,1,.131)
      k.box('metal',iron,i*11,1.1,8.62,10.71,.109,.13)
   })
   sea.hit(i*11,8.62,10.71,.135,1.2)
 }
}
