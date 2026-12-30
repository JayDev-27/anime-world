import { paving,courtX } from './layout.js'
import { barracks } from '../precinct.js'

const brass=0xc39a55, slate=0x384957, oak=0x995436, cream=0xfff4d7
const route = barracks.filter(b=>b.x===39 && b.z>=-102)
const lane=41.2
const links=route.slice(1).map((b,i)=>({
  a:route[i], b, start:route[i].z-route[i].d/2, end:b.z+b.d/2,
}))
const flat = b=>paving+b.h+0.395
export const ladders = [route[0],route.at(-1)].map(b=>({
  x:b.x+b.w/2+0.77,z:b.z+2,top:flat(b),
}))

// Break only the parapet courses that meet an actual bridge or ladder.
function rails(b) {
  const list=[]
  for(const side of [-1,1]) {
    const x=b.x+side*b.w/2,z=b.z+side*b.d/2
    if (side===1 && ladders.some(a=>a.z===b.z+2)) {
      for (const [a,c] of [[b.z-b.d/2,b.z+0.8],[b.z+3.2,b.z+b.d/2]])
        list.push([x,(a+c)/2,0.46,c-a])
    } else list.push([x,b.z,0.46,b.d])
    if(links.some(l=>l.a===b && side<0 || l.b===b && side>0)) {
      for(const [a,c] of [[b.x-b.w/2,lane-1.22],[lane+1.22,b.x+b.w/2]])
        list.push([(a+c)/2,z,c-a,0.46])
    } else list.push([b.x,z,b.w,0.46])
  }
  return list
}

export function townRoofs(index,k) {
  for(const b of barracks) {
    const {x,z,w,d,h,i}=b
    const id='roof-'+i, y=paving+h
    if(i%3===1) {
      index.add(id,x,z,w,d,flat(b),0.4)
      for(const [u,v,a,c] of rails(b)) {
        k?.box(cream,u,y+0.61,v,a,0.89,c)
        index.add(id+'-rail',u,v,a,c,y+1.055,0.89,0,true)
      }
      if(k) {
        const cx=x-w*0.18, cz=z+1.36
        for(const side of [-1,1]) {
          const face=cx+side*w*0.255
          k.box(cream,face,y+0.55,cz,0.21,0.31,d*0.53)
          k.box(slate,face,y+2.56,cz,0.17,0.11,d*0.53)
          for(const sign of [-1,1]) {
            const vent=cz+sign*d*0.13
            k.box(cream,face,y+1.62,vent,0.2,1.31,1.84)
            k.box(slate,face+side*0.108,y+1.62,vent,0.08,1.1,1.6)
            for(let n=0;n<7;n++)
              k.box(0x267064,face+side*0.176,y+1.16+n*0.15,vent,0.105,0.08,1.51,0,0,side*0.45)
            k.box(brass,face+side*0.1,y+0.92,vent,0.32,0.07,1.89)
            k.box(cream,face,y+1.51,cz+sign*(d*0.26-0.11),0.21,2.25,0.26)
          }
        }
        for(let n=1;n<d;n++) k.box(0xc18e68,x,flat(b)+0.003,z-d/2+n,w-0.3,0.008,0.025)
        for(let n=1;n<w;n++) k.box(0xc18e68,x-w/2+n,flat(b)+0.003,z,0.025,0.008,d-0.3)
      }
      index.add(id+'-loft',x-w*0.18,z+1.36,w*0.54,d*0.56,y+2.89,2.77,0,true)
    } else {
      const slope=5.52/w
      const slab=index.add(id,x,z,w,d+1,y+2.76+0.1405*Math.hypot(1,slope),0.31)
      slab.pitch=slope
      // Narrow tile courses sit parallel to the ridge on each sloping face.
      for(const side of [-1,1]) for(let j=1;j<9;j++) {
        const u=w*j/18
        k?.box(0x8d4737,x+side*u,slab.y-u*slope,z,0.061,0.052,d+1,0,0,-side*Math.atan(slope))
      }
    }
    index.add(id+'-chimney',x+w*0.27,z-3,1.19,1.44,y+4.26,4.1,0,true)
  }
  for(const {a,b,start,end} of links) {
    const n=18, length=start-end, rise=flat(b)-flat(a)
    index.add('tile-walk',lane,(start+end)/2,2.44,length,flat(b),0.29,-rise)
    for(let j=0;j<n;j++) {
      const v=start-length*(j+0.5)/n,y=flat(a)+rise*(j+1)/n
      k?.box(j%2 ? oak : 0xb67046,lane,y-0.103,v,2.44,0.206,length/n+0.005)
      k?.box(brass,lane,y-0.03,v+length/n/2,2.44,0.03,0.028)
    }
    for(const s of [-1,1]) {
      const x=lane+s*1.18
      index.add('tile-rail',x,(start+end)/2,0.12,length,flat(b)+1.04,1.19,-rise,true)
      for(const h of [-0.17,0.51,1.03])
        k?.beam(h===1.03 ? brass : slate,[x,flat(a)+h,start],[x,flat(b)+h,end],h<0?0.25:0.09)
      for(let i=0;i<=6;i++) k?.post(slate,x,flat(a)+rise*i/6+0.46,start-length*i/6,0.097,1.2,0.097)
    }
  }
  for(const a of ladders) {
    const {x,z,top}=a
    for(const s of [-1,1]) {
      k?.box(slate,x,(top+paving+1)/2,z+s*0.58,0.12,top-paving+1,0.12)
      for(let y=paving+1;y<top;y+=2.6) k?.box(slate,x-0.4,y,z+s*0.58,0.8,0.14,0.12)
    }
    for(let y=paving+0.26;y<top;y+=0.32) k?.box(brass,x,y,z,0.14,0.082,1.15)
    k?.box(oak,x-0.35,top-0.09,z,0.89,0.18,1.3)
  }
}

export function climbRoute(p,y) {
  for(const a of ladders) {
    const down=Math.abs(y-a.top)<0.3
    if (!down && Math.abs(y-paving)>0.3) continue
    const x=courtX+a.x
    if(Math.abs(p.z-a.z)>1.32 || Math.abs(p.x-x+(down?1.5:-0.6))>1.32) continue
    const start={x:p.x,y,z:p.z},end={x:x+(down?1:-1.8),y:down?paving:a.top,z:a.z}
    const duration=(a.top-paving)/3.6+1.2
    return {down,duration,elapsed:0,at(time) {
      const blend=(v,w,t)=>v+(w-v)*t
      const t=Math.max(0,Math.min(1,(time-0.6)/(duration-1.2)))
      const point={x:x+0.46,y:blend(start.y,end.y,t),z:a.z}
      const f=Math.min(1,time/0.6,(duration-time)/0.6)
      const edge=time<0.6 ? start : end
      for(const key of ['x','y','z']) point[key]=blend(edge[key],point[key],Math.max(0,f))
      return point
    }}
  }
}
