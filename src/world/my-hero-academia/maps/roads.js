import {PI,sides,pavement,ivory} from '../../province-craft.js'

// Each street is [fixed coordinate, start, end, asphalt half-width].
// Smaller campus streets feed the two commercial boulevards and coast loop.
const rows=[
 [-63,-60,85,4],[-38,-219,-60,3.5],[37,-256,163,4],
 [96,-86,86,6],[128,-256,256,9],[240,-256,256,9],[320,-256,256,7]
]
const columns=[
 [-219,-38,128,4],[-176,-121,-38,2.7],[-60,-63,37,4],
 [18,-136,-63,4],[85,-244,37,4],[163,37,119,4],
 [-256,37,320,7],[256,111,320,7],
 ...[-168,-86,0,86,168].map(x=>[x,x===0?76:Math.abs(x)===86?96:128,320,9])
]
export const drives=[
 ...rows.map(([z,a,b,w])=>[a,z,b,z,w]),
 ...columns.map(([x,a,b,w])=>[x,a,x,b,w]),
]
export const streets=[...drives,
 [0,320,0,343,5],[-176,26,-176,37,4],[-85,16,-85,37,3]
]
const asphalt=0x525969,concrete=0xbdbbb2
function crossing(at,width){
 at.draw(k=>{
   const count=Math.floor(width/1.14)
   for(let i=-count;i<=count;i++)k.box('plain',ivory,0,.049,i*1.14,3.12,.012,.57)
 })
}
function curb(at,length,walk){
 at.draw(k=>{
   k.box('paving',concrete,0,.01,walk/2,length,.088,walk)
   k.box('plain',0xd9d8cf,0,.018,.1,length,.096,.2)
   if(walk>2)k.box('plain',0xeeba4d,0,.099,.89,length,.009,.226)
 })
}
function stretch(at,length,width,urban){
 const walk=urban?2.72:1.55
 const margin=urban?5:2
 for(const s of sides)curb(at.at(0,s*width,0,s<0?PI:0),length,walk)
 at.draw(k=>{
   for(const s of sides){
     if(length>margin*2)k.box('plain',ivory,0,.047,s*(width-.46),length-2*margin,.012,.13)
   }
   const n=Math.floor((length-2*margin)/(urban?8:6))
   for(let i=0;i<n;i++)k.box('plain',ivory,(i-(n-1)/2)*(urban?8:6),.047,0,urban?4.5:3,.012,.15)
 })
}
// A junction owns its entire asphalt rectangle. Trim both approaches at
// the same edge so no curb, centre stripe or coplanar road crosses it.
export function roads(p){
 const land=p.site(0,0)
 for(const vertical of [false,true]){
   const along=vertical?columns:rows,across=vertical?rows:columns
   for(const [axis,start,end,w] of along){
     const frame=vertical?land.at(axis,0,0,-PI/2):land.at(0,axis)
     const joints=across.filter(([q,a,b])=>q>=start&&q<=end&&axis>=a&&axis<=b)
       .sort(([a],[b])=>a-b)
     let previous=start
     for(const [q,a,b,radius] of [...joints,[end,0,0,0]]){
       const length=q-radius-previous
       if(length>0){
         const at=frame.at(previous+length/2,0)
         pavement(at,0,0,length,2*w,asphalt,.04)
         // Leave the central ceremonial walk free of street furniture.
         if(!vertical&&axis===37&&q===85){
           for(const side of sides)crossing(frame.at(side*9.8,0),w-.25)
         }else stretch(at,length,w,w>=6)
         if(w>=6&&length>13){
           for(const side of sides){
             const joint=side<0?previous:q-radius
             if(side<0&&joint===start||side>0&&!radius)continue
             if(vertical?(joint===231||joint===249):axis===240&&Math.abs(joint)<200)continue
             crossing(at.at(side*(length/2-2.84),0),w-.28)
           }
         }
       }
       if(!vertical&&radius){
         const node=frame.at(q,0)
         pavement(node,0,0,radius*2,w*2,asphalt,.04)
         const dx=radius>=6?2.72:1.55,dz=w>=6?2.72:1.55
         for(const s of sides){
           if(s<0?q===start:q===end)curb(node.at(s*radius,0,0,s*PI/2),w*2,dx)
           if((s<0?axis===a:axis===b)&&!(axis===128&&q===168)&&!(axis===320&&q===0)){
             curb(node.at(0,s*w,0,s<0?PI:0),radius*2,dz)
           }
           for(const t of sides)pavement(node,s*(radius+dx/2),t*(w+dz/2),dx,dz,concrete,.098)
         }
       }
       previous=q+radius
     }
   }
 }
 curb(land.at(172,119,0,PI),10,2.72)
 // Pedestrian spurs meet the forecourts at their thresholds.
 for(const [x,z,w,d] of [[0,75,18,2.2],[-176,31,9,6],[-85,25,6,16],[-88,-44,7,5],[0,330.5,13,8],
   [85,-251,31,17]]){
   pavement(land,x,z,w,d,concrete,.066)
 }
}
