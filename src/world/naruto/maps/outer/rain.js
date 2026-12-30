import { rainfall } from '../rain/storm.js'
import {PI,sin,iron,ivory,brass,beam,disc,ring,sides,lantern} from '../../../province-craft.js'
import {smooth,lerp} from '../../../../shared/terrain-math.js'
import {span,quay} from './wharf.js'
import {panel} from '../../../streetscape.js'

const blue=0x37465b,steel=0x627283,zinc=0x98aab3,red=0x8c433f,rust=0x87483c
const {abs,max,min}=Math

export function portBed(x,z,bed){
 const u=abs(x-220),v=abs(z-220)
 const d=1-smooth(max(u,v),133,185)
 if(!d)return bed
 const gulf=max(u,v)
 // A tide channel rings the town. The embankment at the south tapers
 // down to swimming depth. Leave two ferry channels through the piers.
 let y=lerp(4,-7,smooth(gulf,86,104))
 if(z>260&&u<12)y=lerp(4,-7,smooth(gulf,86,115))
 return lerp(bed,y,d)
}
function stack(at,w,d,h,i){
 const skin=[0x616177,0x465560,0x665855,0x545971][Math.abs(i)%4]
 const r=w*.23,head=h+1.36
 at.block('plaster',skin,0,-.36,0,w,h+.36,d)
 at.block('metal',blue,0,h,0,w+.71,1.19,d+.69).deck=true
 at.disk(0,-.7,r,h+1+h*.41,h+.68).deck=true
 at.disk(0,-.7,r*.59,head+h*.4+4.51,h+1+h*.41).deck=true
 at.disk(0,-.7,.21,head+h*.4+16.39,head+h*.4+4.51).deck=true
 for(const j of sides)at.disk(j*(w/2-.63),-.66,.81,head+h*.26,h+1.16).deck=true
 at.draw(k=>{
   k.box('metal',steel,0,.19,0,w+.46,2.21,d+.42)
   k.box('metal',zinc,0,h-4.6,0,w+.34,.29,d+.39)
   k.box('metal',steel,0,h-8.91,0,w+.87,.4,d+.86)
   k.lathe('metal',i%3?steel:rust,0,h+1,-.7,[[r+.38,0],[r+.32,1.21],[r,h*.34],[r+.31,h*.39],[r,h*.41],[0,h*.41]],10)
   k.lathe('metal',blue,0,head+h*.4,-.7,[[r*.65,0],[r*.51,4.51],[.26,5],[.11,16.37],[0,16.39]],9)
   k.box('daylight',0xff4841,0,head+h*.4+15.65,-.7,.33,.73,.32)
   for(const j of sides){
      const sx=j*(w/2-.63)
      k.box('metal',iron,sx,.19,0,1.19,h-.18,d+.37)
      k.lathe('metal',zinc,sx,head,-.66,[[.72,-.22],[.67,h*.24],[.81,h*.24],[.82,h*.26],[0,h*.26]],7)
   }
   for(let s=0;s<4;s++){
      const wide=s%2?d:w,deep=s%2?w:d
      k.at(0,0,0,s*PI/2,()=>{
        const z=deep/2
        const n=Math.max(2,Math.floor(wide/2.91))
        for(let j=0;j<3;j++){
           const y=h-7.77-j*5.29
           panel(k,'plain',iron,0,y,z+.014,wide-1.7,2.51)
           for(let t=0;t<n;t++)panel(k,'glass',(t+i)%4?0x465d74:0xd3b363,(t-(n-1)/2)*(wide-1.94)/n,y+.23,z+.043,(wide-2)/n-.18,1.99)
        }
     })
   }
 })
 // Stagger the vertical conduits and their curved returns between each
 // roofline. Group collars by building so the broad skyline stays cheap.
 const width=min(.65,w*.066)
 const offset=d*.5+width+.16
 for(const s of [-1,0,1])at.disk(.23*s*w,offset,width*1.06,h+.45+s*1.42)
 at.draw(k=>{
   for(let j=-1;j<=1;j++){
      const x=j*w*.23,y=h-.56+j*1.42,z=offset
      const col=j===1?rust:zinc
      k.lathe('metal',col,x,0,z,[[width,0],[width,y+1.01],[0,y+1.01]],8)
      for(let a=0;a<4;a++)k.lathe('metal',blue,x,y*.22*(a+1),z,[[width,0],[width+.12,.02],[width+.12,.41],[width,.51]],8)
      k.at(x,y+.76,z,0,()=>k.lathe('metal',col,0,0,0,[[width,0],[width,2],[0,2]],8),-PI/2)
   }
   const a=1.81*w/5
   for(const s of sides)k.box('metal',iron,a+.32*s,0,-d*.5-.36,.079,h+2.14,.081)
   for(let j=0;j<h;j+=.73)k.box('metal',zinc,a,j,-d*.5-.36,.71,.082,.077)
 },147)
}

function conduit(at){
 // Lateral high-pressure feed passes above the doors. The three return
 // vents frame a deep pump rotunda at the end of the street.
 at.block('metal',blue,0,-.14,-10.61,28,11.51,.79)
 for(const d of sides){
   at.block('metal',blue,13.53*d,-.2,0,.92,11.29,21.31)
   at.block('ashlar',steel,8.59*d,-.16,10.24,10.76,11.47,.93)
   at.block('metal',iron,4.98*d,.01,-4.78,3.36,2.68,4.91)
   at.block('metal',iron,11.58*d,0,0,2.91,4.01,17.19)
   at.lamp(d*6,.04,3.29,0x48e8ed,5.31)
 }
 at.block('metal',steel,0,8.91,10.41,6.71,2.66,1.39)
 at.block('metal',zinc,0,11.15,0,29.52,.83,23.02).deck=true
 at.draw(k=>{
   k.box('paving',blue,0,-.13,0,26,.18,20.93)
   k.box('metal',iron,0,10.86,0,27.96,.38,22.13,{base:true})
   for(const d of sides){
     const x=4.98*d
     for(const j of [-1,0,1]){
       k.lathe('metal',steel,d*11.53,3.51,j*6.33,[[1.02,0],[1.23,.32],[1.23,.85],[1,1.04],[1,6.48],[1.24,6.48],[1.24,7.42]],14)
       k.lathe('daylight',0x5cf4dd,d*11.53,4.98,j*6.33,[[1.058,0],[1.058,2.29]],14)
     }
     for(let j=0;j<6;j++){
       k.box('metal',blue,d*2.28,.058,-8+3*j,.22,.023,1.74)
       k.box('daylight',0x87e2eb,d*2.28,10.71,-8+3*j,.53,.24,1.46,{base:true})
     }
     disc(k,'metal',zinc,x,2.78,-1.97,1.69,.44)
     disc(k,'metal',iron,x,2.78,-1.51,1.46,.12)
     disc(k,'metal',red,x,2.78,-1.36,1.23,.19)
     k.box('metal',steel,x,0,-1.27,.42,3,.43)
     disc(k,'plain',iron,d*3,5.58,-10.16,2.26)
     disc(k,'plain',ivory,d*3,5.58,-10.03,1.96)
     beam(k,'metal',red,[d*3,5.58,-9.84],[d*3-1.03,6.41,-9.84],.099)
     for(let j=0;j<23;j++)k.at(d*3,5.58,-9.86,0,()=>k.box('plain',blue,0,1.56,0,.084,.34,.073),0,(j-11)*.191)
     k.box('metal',iron,3.16*d,0,10.79,.58,9.44,.92)
     k.box('daylight',0x55e6e1,3.13*d,1.33,11.28,.14,6.7,.11)
     for(let j=0;j<3;j++)k.box('metal',d===1?rust:blue,8.34*d,1.12+j*1.94,10.86,7.62,1.54,.37)
   }
   k.sign(0,9.89,11.23,6.13,1.13,'PUMP STATION','Pressure Hall',0x8ee6f0)
   k.at(0,11.99,-2,0,()=>ring(k,'metal',brass,0,0,0,4.34,.46))
 })
 stack(at.at(0,0,11.96),18.81,14.73,71,1)
}

export function rain(p,weight){
 const port=p.site(220,220,4)
 rainfall(port,weight)
 conduit(port.at(0,-58))
 port.block('paving',0x576574,0,-.18,19,18,.21,135).deck=true
 for(const d of sides){
   for(let row=0;row<6;row++){
      const z=-65+row*25.81
      const block=port.at(23.46*d,z,0,-d*PI/2)
      for(let i=0;i<3;i++){
         if(!i&&!row)continue
         const h=24+11*i+16*(1+sin(row*3.41+i*3.89+d))
         stack(block.at(0,-i*25.46),17.9,15.28,h,1+row+i)
      }
      lantern(port,d*(d===1 && (row===3||row===4) ? 13.4 : 7),z+7,4.23)
      const low=port.at(10.81*d,z)
      for(let j=0;j<3;j++)low.block('metal',j%2?steel:red,0,-.06,j*1.97,2.18,1.81,1.71)
      if(row===0)continue
      low.draw(k=>{
        for(let i=0;i<3;i++){
          k.box('metal',blue,0,1.87+i*.35,1.63,1.77,.26,5.68)
          k.box('daylight',0x6feacc,0,1.94+i*.35,1.63,.42,.15,5.71)
        }
      })
   }
   for(let j=0;j<4;j++){
     const at=port.at(5.18*d,65-j*26)
     const y=35+j*5
     at.draw(k=>{
        k.lathe('metal',zinc,0,0,0,[[.23,0],[.14,y*.4],[.19,y*.43],[0,y*.43]],8)
        for(let t=0;t<3;t++)k.box('metal',iron,0,y*.41-t*.46,0,1.62,.16,.13)
        k.box('daylight',0xe1be74,0,4,0,.68,.25,.29)
     })
     at.disk(0,0,.22,y*.43)
   }
   for(let j=0;j<8;j++){
      const base=port.at(4.94*d,0)
      base.draw(k=>{
       for(let row=0;row<3;row++){
         const z=65-row*26
         const sag=q=>(35+row*5+q*5)*.41-.46-1.44*sin(q*PI)
         const q=j/8
         for(const wire of [-.45,0,.45])beam(k,'metal',iron,[wire,sag(q),z-q*26],[wire,sag(q+.125),z-(q+.125)*26],.035)
       }
      },143)
   }
   for(let j=0;j<7;j++){
      const x=d*(13.26+j*11.87)
      const edge=port.at(x,90)
      edge.block('metal',blue,0,-12,0,8.42,16.19,9.72)
      for(let i=0;i<3;i++)edge.block('metal',steel,-2.8+i*2.8,.16,4.29,.31,1.54,.27)
      if(j%2)edge.draw(k=>k.lathe('metal',rust,0,.17,0,[[2.66,0],[2.66,6.32],[2.84,6.82],[2.81,7.02],[2.16,7.07],[2.12,6.25],[0,6.23]],14))
      if(j%2)edge.disk(0,0,2.78,7.21)
   }
 }
 for(const z of [-37.93,14.41,64]){
   const h=z<0?20.5:z<20?14.08:24
   span(port.at(0,z,h),32.39,z===14.41)
 }
 quay(port)
}

