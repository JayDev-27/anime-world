import * as T from 'three/webgpu'
import { jointKit, gold, iron, cream, pi } from '../kit.js'
import { bridgeMotion, pivots, length } from './crossing.js'
import { paving } from './layout.js'

export function drawbridge(town,k,index) {
  const motion=bridgeMotion(), leaves=[], stays=[]
  for(const [i,pivot] of pivots.entries()) {
    const dir=i?1:-1, group=new T.Group(), b=jointKit(group)
    group.position.set(0,paving,pivot)
    town.add(group)
    const middle=dir*length/2
    b.box(iron,0,-0.37,middle,11.64,0.41,length-0.08)
    for(let n=0;n<40;n++) {
      const v=dir*(n+0.5)*0.5
      b.box([0x93613c,0xa7734e,0xa06e45,0xb57c50][n%4],0,-0.089,v,11.78,0.178,0.49)
      if(n%4===0) b.box(iron,0,-0.85,v,11.7,0.41,0.26)
    }
    for(const s of [-1,1]) {
      const x=s*5.62
      b.box(iron,x,-0.76,middle,0.51,1.19,length)
      b.box(gold,x,-1.25,middle,0.56,0.1,length)
      b.box(iron,x,1.22,middle,0.13,0.13,length)
      b.box(cream,x,0.64,middle,0.09,0.09,length)
      for(let j=0;j<10;j++) {
        const v=dir*(j*2+0.91)
        b.post(iron,x,0.67,v,0.18,1.38,0.18)
        b.post(gold,x,1.23,v,0.26,0.16,0.26)
        b.ball(cream,x,1.4,v,0.22,0.22,0.22)
        b.beam(iron,[x,-0.18,v-0.85],[x,-1.28,v+0.85],0.16)
      }
      k.post(iron,x,8,pivot,0.421,11,0.421)
      k.post(gold,x,13.27,pivot,0.648,0.421,0.648)
      k.ball(cream,x,13.81,pivot,0.666,0.86,0.666)
      b.post(iron,x,0,0,1.08,1.26,1.08,0,0,pi/2)
      b.post(gold,x+s*0.64,0,0,1.23,0.118,1.23,0,0,pi/2)
      for(const reach of [9,18.8]) {
        const cable=new T.Mesh(new T.CylinderGeometry(0.066,0.066,1,7),new T.MeshLambertNodeMaterial({color:iron}))
        town.add(cable)
        stays.push({cable,x,pivot,reach,dir})
      }
    }
    b.finish()
    leaves.push({group,dir})
    const z=pivot-dir*2.15
    k.box(iron,4.35,3.16,z,0.88,1.24,0.81)
    k.box(gold,4.35,3.81,z,0.93,0.12,0.91)
    k.post(iron,4.35,4.05,z,0.14,0.48,0.14)
    k.post(gold,4.35,4.26,z,0.87,0.13,0.87)
    k.sign('DRAWBRIDGE',4.36,3.48,z-dir*0.419,0.85,0.27,i?pi:0)
    index.add('winch-'+i,4.35,z,0.9,0.9,4.33,1.8,0,true)
  }
  const up=new T.Vector3(0,1,0),delta=new T.Vector3()
  let previous=-1
  function update(dt,p) {
    motion.tick(dt,p)
    const angle=motion.angle()
    if(previous===angle) return false
    previous=angle
    for(const {group,dir} of leaves) group.rotation.x=-dir*angle
    for(const {cable,x,pivot,dir,reach} of stays) {
      delta.set(0,paving+reach*Math.sin(angle)+1.22*Math.cos(angle)-13.2,
        dir*(reach*Math.cos(angle)-1.22*Math.sin(angle)))
      cable.position.set(x,13.2,pivot).addScaledVector(delta,0.5)
      cable.scale.y=delta.length()
      cable.quaternion.setFromUnitVectors(up,delta.normalize())
    }
    return true
  }
  return {...motion,update}
}
