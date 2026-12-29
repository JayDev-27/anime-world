import * as T from 'three/webgpu'
import { jointKit, gold, iron, pi } from '../kit.js'
import { gateMotion } from './gate-motion.js'

export function portals(town,k,index) {
  const motion = gateMotion()
  const panels=[]
  for(const d of motion.doors) {
    const w=d.width, h=d.id==='main' ? 18 : 13, mid=2.51+h/2
    for(const side of [-1,1]) {
      const panel=new T.Group()
      const b=jointKit(panel)
      const x=side*w/2
      b.box(0x13684d,x,mid,0,w,h,0.72)
      for(let i=0;i<8;i++)
        b.box(i%2 ? 0x185956 : 0x247467,side*(i+0.5)*w/8,mid,0,w/8-0.055,h-0.2,0.791)
      for(const dir of [-1,1]) {
        for(const y of [mid-h*0.4,mid,mid+h*0.4]) {
          b.box(gold,x,y,dir*0.42,w,0.185,0.138)
          for(let i=1;i<7;i++) b.ball(iron,side*i*w/7,y,dir*0.50,0.105,0.105,0.09)
        }
        for(const u of [0.19,w-0.18]) b.box(gold,side*u,mid,dir*0.42,0.2,h-0.07,0.142)
        b.part('arch',gold,side*0.98,mid-1.46,dir*0.61,0.79,1.36,2.13,0,0,-pi/2)
        const u=side*(d.gap-0.55), z=d.plane+dir*3
        k.box(iron,u,3.25,z,0.45,1.42,0.45)
        k.box(gold,u,3.98,z,0.55,0.12,0.55)
        k.post(0x17725a,u,4.16,z,0.38,0.27,0.38)
        k.ball(gold,u,4.37,z,0.25,0.25,0.25)
        index.add(d.id+'-control',u,z,0.55,0.55,4.5,2,0,true)
      }
      b.finish()
      panel.position.z=d.plane
      panel.traverse(o=>o.castShadow=false)
      town.add(panel)
      panels.push({panel,d,side})
    }
  }
  function update(dt,p) {
    motion.tick(dt,p)
    for(const {panel,d,side} of panels) panel.position.x=side*d.opening*d.width
  }
  return {...motion,update}
}
