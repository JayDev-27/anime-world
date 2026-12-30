import {Builder} from './jujutsu-kaisen/maps/fitout.js'
import {random,noise,smooth,lerp} from '../shared/terrain-math.js'

const {abs,min,max,floor,cos,sin,hypot}=Math
const bin=(x,z)=>floor(x/16)*2048+floor(z/16)
export const seaLevel=-2
export const half=480
const span=512
const pitch=4
const across=2*span/pitch+1
export function segment(x,z,a,b,c,d){
 const tx=c-a,tz=d-b
 const f=max(0,min(1,((x-a)*tx+(z-b)*tz)/(tx*tx+tz*tz||1)))
 return hypot(x-a-f*tx,z-b-f*tz)
}

// Position and collision share exactly the two rendered triangles per cell.
// Sampling the analytic noise directly would leave feet hovering on a slope.
function field(elevation){
 const heights=new Float32Array(across*across)
 for(let j=0;j<across;j++)for(let i=0;i<across;i++)
  heights[j*across+i]=elevation(i*pitch-span,j*pitch-span)
 function ground(x,z){
   if(abs(x)>=span||abs(z)>=span)return -10
   const a=(x+span)/pitch,b=(z+span)/pitch
   const u=floor(a),v=floor(b),p=a-u,q=b-v,l=v*across+u
   const nw=heights[l],ne=heights[l+1],sw=heights[l+across],se=heights[l+across+1]
   return p+q<1?nw+p*(ne-nw)+q*(sw-nw):se+(1-p)*(sw-se)+(1-q)*(ne-se)
 }
 return {ground,heights,span,pitch,across}
}

// Each pad is [x, z, height, level radius, tint]. Set trails and pools on
// the same coordinate grid before raising cliffs and placing buildings.
export function province({seed,pads,trails=[],pools=[],fieldColor=0x8ea957,rough=12,relief,excavate,coastline,tint,climate=()=> 'oak'}){
 const rand=random(seed)
 const beds=[],solids=[],trees=[],blocks=new Map(),grid=new Map(),motions=[],lights=[]
 const path=(x,z)=>{
   let dist=Infinity
   for(const [a,b,c,d,width=4] of trails)dist=min(dist,segment(x,z,a,b,c,d)-width)
   return dist
 }
 function basin(x,z){
   let gap=Infinity
   for(const [cx,cz,rx,rz=rx] of pools)gap=min(gap,(hypot((x-cx)/rx,(z-cz)/rz)-1)*min(rx,rz))
   return gap
 }
 function shore(x,z){
   const boundary=435+25*(noise(x/95,z/95)-.5)+9*Math.cos((x-z)/33)
   return boundary-max(abs(x),abs(z),hypot(x,z)*.81)
 }
 function elevation(x,z){
   let h=1.75+rough*(noise(x*.012+seed,z*.011)*.42+.48+noise(z*.035,x*.032)*.13)
   if(relief)h=relief(x,z,h)
   for(const [a,b,y,r] of pads){
     const d=hypot(x-a,z-b)
     if(d<r+82)h=lerp(h,y,1-smooth(d,r,r+82))
   }
   if(excavate)h=excavate(x,z,h)
   const coast=shore(x,z),lake=basin(x,z)
   h=lerp(h,-10,1-smooth(coast,-27,50))
   const bed=lerp(h,-6,1-smooth(lake,-10,8))
   return coastline?coastline(x,z,bed):bed
 }
 const terrain=field(elevation)
 const {ground}=terrain
 function register(r){
   solids.push(r)
   const dx=abs(r.c*r.a)+abs(r.s*r.b)+1.2,dz=abs(r.s*r.a)+abs(r.c*r.b)+1.2
   for(let i=floor((r.x-dx)/16);i<=floor((r.x+dx)/16);i++)for(let j=floor((r.z-dz)/16);j<=floor((r.z+dz)/16);j++){
    const n=i*2048+j
    if(!grid.has(n))grid.set(n,[])
    grid.get(n).push(r)
   }
   return r
 }
 // A building registers all its detail once in its own rotated frame. The
 // same frame places the walkable deck, wall, camera stop and painted sign.
 function site(x,z,y=ground(x,z),yaw=0){
   const c=cos(yaw),s=sin(yaw)
   const X=(u,v)=>x+c*u+s*v, Z=(u,v)=>z-s*u+c*v
   function at(u,v,h=0,angle=0){return site(X(u,v),Z(u,v),y+h,yaw+angle)}
   function draw(fn,range=0){
     const key=Math.round(x/64)*100+Math.round(z/64)+range*100000
     if(!blocks.has(key))blocks.set(key,{x,z,range,parts:[]})
     blocks.get(key).parts.push(k=>k.at(x,y,z,yaw,fn))
   }
   function hit(u,v,w,d,top,low=0,angle=0,form){
     const t=yaw+angle
     return register({x:X(u,v),z:Z(u,v),a:w/2,b:d/2,top:top+y,low:low+y,c:cos(t),s:sin(t),form,angle:t})
   }
   function block(skin,color,u,h,v,w,height,d,turn=0){
     draw(k=>k.box(skin,color,u,h,v,w,height,d,{base:true,yaw:turn}))
     return hit(u,v,w,d,h+height,h,turn)
   }
   function disk(u,v,r,top,low=0){return hit(u,v,r*2,r*2,top,low,0,'round')}
   function tree(u,v,type='oak',size=1){
     const tx=X(u,v),tz=Z(u,v)
     plant(tx,tz,type,size)
   }
   function lamp(u,h,v,tint=0xffbb55,r=3.8){
     lights.push([X(u,v),y+h,Z(u,v),tint,r])
   }
   function move(make){motions.push({x,y,z,yaw,make})}
   return {x,y,z,yaw,X,Z,at,draw,hit,disk,block,tree,lamp,move}
 }
 function plant(x,z,type,size){
   trees.push({x,y:ground(x,z),z,type,size,angle:rand()*Math.PI*2})
   const radius=(type==='pine'||type==='fir'?.22:.3)*size
   site(x,z).disk(0,0,radius,3.8*size,-.5)
 }
 function forest(count){
   for(let i=0;i<count;i++){
     const x=(rand()*2-1)*431,z=(rand()*2-1)*431
     if(ground(x,z)<-.25||path(x,z)<3||shore(x,z)<18||basin(x,z)<6)continue
     if(hypot(ground(x-1,z)-ground(x+1,z),ground(x,z-1)-ground(x,z+1))>2.09)continue
     if(pads.some(([a,b,,radius])=>hypot(x-a,z-b)<radius+2))continue
     const kind=climate(x,z)
     if(kind)plant(x,z,kind,.84+rand()*.92)
   }
 }
 function query(x,z,pad,y,mode){
   const list=pad>1?solids:grid.get(bin(x,z))
   let result=mode==='roof'?Infinity:mode==='deck'?ground(x,z):-Infinity
   if(!list)return result
   for(const r of list){
     if(r.open || (mode==='deck'&&!r.deck))continue
     const dx=x-r.x,dz=z-r.z,u=dx*r.c-dz*r.s,v=dx*r.s+dz*r.c
     if(abs(u)>=r.a+pad||abs(v)>=r.b+pad) continue
     if(r.form==='round'&&u*u+v*v>=(r.a+pad)**2)continue
     const bottom=r.soffit?r.soffit(u,v):r.low
     if(mode==='roof'){
       if(bottom>y+.01)result=min(result,bottom)
     }else if(y>=bottom-.01)result=max(result,r.roof?r.roof(u,v):r.top)
   }
   return result
 }
 function drawMap(ctx){
   ctx.fillStyle='#447f99'
   ctx.fillRect(-1600,-1600,3200,3200)
   const low=new Set([0xf0f3fb,0xe7edf3])
   for(let x=-half;x<half;x+=8)for(let z=-half;z<half;z+=8){
    const y=ground(x,z)
    if(y<=seaLevel)continue
    const type=climate(x,z)
    ctx.fillStyle=y<-.2?'#dcc696':!type?'#c99665':type==='pine'||type==='fir'?'#849e9b':'#749761'
    ctx.fillRect(x-4,z-4,8,8)
   }
   for(const [x,z,,r,tint] of pads){
     ctx.fillStyle=low.has(tint)?'#b7cfdb':'#cbb388'
     ctx.beginPath()
     ctx.arc(x,z,r*.7,0,Math.PI*2)
     ctx.fill()
   }
   ctx.strokeStyle='#eddba4'
   for(const [x,z,a,b,w=4] of trails){
     ctx.lineWidth=w*2
     ctx.beginPath()
     ctx.moveTo(x,z);ctx.lineTo(a,b);ctx.stroke()
   }
   ctx.fillStyle='#6f5447'
   for(const r of solids)if(r.a*r.b>1.2&&!r.deck&&!r.open&&!r.overhead){
     ctx.save()
     ctx.translate(r.x,r.z);ctx.rotate(-r.angle)
     ctx.fillRect(-r.a,-r.b,r.a*2,r.b*2)
     ctx.restore()
   }
 }
 function meadow(x,z,w,d,n,bloom=null,size=1){beds.push([x,z,w,d,n,bloom,size])}
 return {beds,meadow,site,rand,forest,plant,ground,solids,trees,lights,motions,drawMap,terrain,pads,path,fieldColor,climate,tint,
   obstacle:(x,z,pad=.32,y=Infinity)=>query(x,z,pad,y,'wall'),
   // Include the shared edge of two treads. A quarter-turn can move the
   // exact seam a few ulps outside both faces and expose the lake below.
   floor:(x,z,y=Infinity)=>query(x,z,1e-7,y,'deck'),
   ceiling:(x,z,y)=>query(x,z,.29,y,'roof'),
   water:()=>seaLevel,
   *batches(){for(const {range,parts,x,z} of blocks.values()){
     const k=new Builder()
     for(const draw of parts)draw(k)
     if(k.xyz.length)yield {k,range,x,z}
   }}
 }
}
