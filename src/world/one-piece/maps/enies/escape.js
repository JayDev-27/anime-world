import * as T from 'three/webgpu'
import { cream, gold, iron, jointKit } from '../kit.js'
import { tides, seaZ, basins } from './tides.js'

export function escapeRoute(town,k,index) {
  const motion=tides(index), {state}=motion
  const leaves=[], spans=[], swirls=[]
  const blue=0x203d60, slate=0x8597a9
  function joint(x,y,z,list,s) {
    const group=new T.Group()
    group.position.set(x,y,z)
    town.add(group)
    list.push({group,s})
    return jointKit(group)
  }
  for(const s of [-1,1]) {
    const b=joint(s*30,0,seaZ,leaves,s)
    b.box(cream,0,33,0,60,76,5)
    for(const side of [-1,1]) {
      b.box(slate,0,34,side*2.56,54,61,0.26)
      b.box(0xf5f3ea,0,34,side*2.76,51,58,0.2)
      for(const a of [-1,1]) {
        b.box(gold,24.6*a,34,side*2.9,0.52,56,0.18)
        b.box(gold,0,34+a*28,side*2.9,49.5,0.52,0.18)
        b.box(cream,28*a,35,side*2.95,2.48,72,1.22)
      }
      for(const y of [4,65,68,71]) b.box(slate,0,y,side*2.72,60,0.86,1.22)
      for(let i=-9;i<=9;i++) b.box(cream,i*3,72,side*2.49,1.65,2.9,1.78)
      for(const [x,y] of [[0,34],[0,46],[0,22],[12,34],[-12,34]]) {
        b.post(blue,x,y,side*3,7.4,0.45,7.4,0,Math.PI/2)
        b.beam(blue,[0,34,side*3],[x||0.001,y,side*3],1.55)
      }
    }
    b.finish()
    const x=s*76
    k.box(slate,x,34,seaZ,30,80,12)
    for(const y of [3,8,66,71,74]) k.box(cream,x,y,seaZ,31,1.51,13)
    for(const d of [-10,0,10]) k.box(cream,x+d,36,seaZ+6,2.4,58,2)
    const a=joint(0,2.54,-294.5+s*6,spans,s)
    a.box(slate,0,-0.84,-s*3,14,1.55,6)
    for(let i=0;i<12;i++) a.box(i%2?cream:0xd6dcdb,0,-0.04,-s*(i+0.5)*0.5,14,0.08,0.49)
    for(const side of [-1,1]) {
      const u=side*6.66
      a.box(iron,u,0.86,-s*3,0.14,0.13,6)
      for(let i=0;i<4;i++) a.post(cream,u,0.44,-s*(i*1.92+0.1),0.23,0.89,0.23)
    }
    a.finish()
  }
  for(const [x,z,label] of [[5,-258,'ESCORT'],[-10.55,-240,'B1  SLUICE'],[1.83,-379.8,'SEA GATES'],[5.1,-286.5,'SPAN'],[5.1,-302.5,'SPAN']]){
    k.box(iron,x,3.16,z,0.86,1.24,0.69)
    k.post(gold,x,3.86,z,0.75,0.12,0.75)
    k.ball(0xb04738,x,4.06,z,0.32,0.39,0.32)
    k.sign(label,x,3.43,z+0.36,0.82,0.25)
    index.add(label,x,z,0.86,0.7,4.26,1.72,0,true)
  }
  // Timber finger pier for the starboard gangway.
  for(let i=0;i<48;i++) k.box(i%2?0xab7545:0x96603f,14,2.37,-377.25-i*0.5,6,0.34,0.493)
  for(const x of [11.3,16.7]) for(let j=0;j<6;j++) {
    k.post(iron,x,-0.29,-379-j*4.2,0.43,6.06,0.43)
    k.post(gold,x,2.81,-379-j*4.2,0.49,0.16,0.49)
  }
  k.sign('TRANSFER',14,2.18,-401.1,4,0.64,Math.PI)
  const water=new T.MeshPhongNodeMaterial({color:0x258ca2,transparent:true,opacity:0.74,side:T.DoubleSide})
  const pools=[[0,-250,23.7,23.7],[-3.66,-268.2,3.45,12.5]].map(([x,z,w,d])=>{
    const pool=new T.Mesh(new T.PlaneGeometry(w,d,22,22),water)
    pool.rotation.x=-Math.PI/2
    pool.position.set(x,0,z)
    town.add(pool)
    return pool
  })
  const foam=new T.MeshBasicNodeMaterial({color:0xd0fcff,transparent:true,opacity:0.63})
  for(const [x,z] of basins){
    const g=new T.Group()
    g.position.set(x,0.24,z)
    for(let i=0;i<9;i++){
      const arc=new T.Mesh(new T.TorusGeometry(1+i*1.24,0.09+0.015*i,4,32,3.8),foam)
      arc.rotation.set(-Math.PI/2,0,i*1.6)
      g.add(arc)
    }
    town.add(g)
    swirls.push(g)
  }
  function update(dt,p,ship,time) {
    motion.tick(dt,p,ship)
    for(const {group,s} of leaves) group.position.x=s*(30+state.gap)
    for(const {group,s} of spans) group.rotation.x=s*state.span*1.34
    for(const pool of pools) {
      pool.visible=state.depth>0.04
      if(!pool.visible) continue
      pool.position.y=motion.water()
      const v=pool.geometry.attributes.position
      for(let i=0;i<v.count;i++) v.setZ(i,0.036*Math.sin(v.getX(i)*1.6+time*2)*Math.cos(v.getY(i)*1.7-time))
      v.needsUpdate=true
      pool.geometry.computeVertexNormals()
    }
    for(const g of swirls) {
      g.visible=state.gap>0
      g.rotation.y-=Math.sign(g.position.x)*dt*state.gap/28
      g.scale.setScalar(state.gap/25)
    }
  }
  return {...motion,update}
}
