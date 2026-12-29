import { Group, Mesh, MeshBasicNodeMaterial, PlaneGeometry, DoubleSide, PointLight } from 'three/webgpu'
import { jointKit } from '../kit.js'
import { buildings, circulation, interior } from './halls.js'

// Retain the facade courses while carving out the common circulation core.
export function shell(k,color,z,w,d,base,height) {
  const side=(w-25.6)/2, end=(d-17.8)/2
  for(const s of [-1,1]) {
    if(side>0) k.box(color,s*(12.8+side/2),base+height/2,z,side,height,d)
    if(end<=0) continue
    const center=z+s*(8.9+end/2)
    if(s>0) {
      k.box(color,0,base+height/2,center,25.6,height,end)
      continue
    }
    const b=buildings.find(v=>v.z===z)
    const cap=base+height
    let low=base
    // Cut even the thick exterior cornices where a window crosses a course.
    for(const y of b.levels.slice(1,-1)) {
      const a=Math.max(low,y+1), high=Math.min(cap,y+5.1)
      if(high<=a) continue
      if(a>low) k.box(color,0,(low+a)/2,center,25.6,a-low,end)
      let edge=-12.8
      for(const x of [-10,-6,-2,2,14]) {
        const last=x===14?12.8:x-1.24
        k.box(color,(edge+last)/2,(a+high)/2,center,last-edge,high-a,end)
        edge=x+1.24
      }
      low=high
    }
    if(low<cap) k.box(color,0,(low+cap)/2,center,25.6,cap-low,end)
  }
}

export function halls(town,k,index) {
  const rooms=[]
  const pane = new PlaneGeometry(2.48,4.1)
  const glass = new MeshBasicNodeMaterial({color:0x8ec6d9,transparent:true,opacity:0.22,depthWrite:false,side:DoubleSide})
  const lamp = new PointLight(0xffcc8c,0,14)
  town.add(lamp)
  for(const b of buildings) {
    const court=b.id==='tribunal'
    const y=b.levels[1]
    // Recess the central entrance. Existing thresholds remain in the same plane.
    for(const side of [-1,1]) {
      const plane=court?7:5.51
      const height=y-2.54
      const width=court?31:17
      const near=width/2
      const start=5.38, end=8.46
      for(const [lo,hi] of [[-near,start],[end,near]]) {
        k.box(0xf7f3e4,plane*side,2.54+height/2,b.z+(lo+hi)/2,0.24,height,hi-lo)
      }
      if(side<0) {
        if(court) k.box(0xf7f3e4,-plane,2.54+height/2,b.z+6.92,0.22,height,3.08)
        else {
          k.box(0x22695f,-plane,2.54+height/2+1.82,b.z+6.92,0.3,height-3.64,3.08)
          k.sign('TRANSFER   B1',-plane+0.21,6.61,b.z+6.92,2.94,0.59,Math.PI/2)
        }
      }
      if(side>0) {
        k.box(0x257762,plane,2.54+height/2+1.82,b.z+6.92,0.3,height-3.64,3.08)
        k.sign('UPPER HALLS',plane-0.21,6.61,b.z+6.92,2.94,0.59,-Math.PI/2)
        for(const v of [5.4,8.44]) k.post(0xb39a59,plane,4.32,b.z+v,0.21,3.58,0.21)
      }
    }
    if(court) {
      for(const side of [-1,1]) k.box(0xf5f3e7,0,11,b.z+side*12.2,14,2,6.6)
      for(const side of [-1,1]) k.box(0xf5f3e7,9.9,6,b.z+side*12.2,5.8,12,6.6)
    }
    circulation(index,k,b)
    for(let i=1;i<b.levels.length-1;i++) {
      const group = new Group(), kit=jointKit(group)
      interior(kit,index,b,i)
      kit.finish()
      for(const x of [-10,-6,-2,2]) {
        const window=new Mesh(pane,glass)
        window.position.set(x,b.levels[i]+3.05,b.z-8.32)
        group.add(window)
      }
      group.visible=false
      town.add(group)
      rooms.push({group,z:b.z,low:b.levels[i],high:b.levels[i+1]})
    }
  }
  return (eye,mirror)=>{
    lamp.intensity=0
    for(const r of rooms) {
      const inside=Math.abs(eye.x)<19 && Math.abs(eye.z-r.z)<17
      r.group.visible=!mirror && ((inside && eye.y>r.low-4 && eye.y<r.high+4) ||
        (eye.z<r.z-8 && eye.z>r.z-65 && Math.abs(eye.x)<40 && Math.abs(eye.y-r.low)<18))
      if(inside && eye.y>=r.low && eye.y<r.high && !mirror) {
        lamp.position.set(-2,r.low+4.9,r.z)
        lamp.intensity=94
      }
    }
  }
}
