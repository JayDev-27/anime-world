import test from 'node:test'
import assert from 'node:assert/strict'
import {world} from '../src/world/my-hero-academia/maps/index.js'
import {drives,roads,streets} from '../src/world/my-hero-academia/maps/roads.js'
import {province} from '../src/world/province-plan.js'

test('U.A. is enclosed up to the jambs, with five open gates and overhead lintels',()=>{
 const solid=(x,z)=>world.obstacle(x,z,.05,4)>8
 for(let x=-244;x<=150;x+=.25){
   if(Math.abs(x)>5.55&&Math.abs(x+219)>6.95)assert.ok(solid(x,71),`south ${x}`)
   if(Math.abs(x-85)>6.95)assert.ok(solid(x,-242),`north ${x}`)
 }
 for(const x of [-244,150])for(let z=-242;z<=71;z+=.25){
   if(Math.abs(z-37)>6.95)assert.ok(solid(x,z),`side ${x} ${z}`)
 }
 for(const [x,z] of [[0,71],[-219,71],[-244,37],[150,37],[85,-242]]){
   assert.ok(!solid(x,z))
   const lintel=world.ceiling(x,z,4)
   assert.ok(lintel>8&&lintel<11)
 }
})

test('Every academy street has a clear return lane, including the pool, rail and wall crossings',()=>{
 for(const [x,z,a,b] of streets){
   const n=Math.hypot(a-x,b-z)
   for(const offset of [-1,0,1])for(let i=0;i<=n;i+=.5){
     const u=x+((a-x)*i+(b-z)*offset)/n,v=z+((b-z)*i+(a-x)*offset)/n
     // The cafeteria threshold steps up 12 cm.
     const floor=world.floor(u,v,4)
     assert.ok(floor===3||floor===3.12,`floor at ${u}, ${v}`)
     assert.ok(world.obstacle(u,v,.4,4)<3.35,`obstruction at ${u}, ${v}`)
   }
 }
})

test('Road surfaces meet at every junction and span the gaps to the city and USJ',()=>{
 const plan=province({seed:1,pads:[[0,0,3,500]]})
 roads(plan)
 // Collect horizontal top faces after the actual builder transforms.
 const tops=[]
 for(const {k} of plan.batches()){
   for(let i=0;i<k.indices.length;i+=3){
     const a=k.indices[i]*3,b=k.indices[i+1]*3,c=k.indices[i+2]*3
     if(k.normal[a+1]<.99||k.xyz[a+1]<3.03)continue
     const x=[a,b,c].map(j=>k.xyz[j]),z=[a,b,c].map(j=>k.xyz[j+2])
     if(Math.max(...x)-Math.min(...x)<2||Math.max(...z)-Math.min(...z)<2)continue
     tops.push([Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)])
   }
 }
 const check=(x,z)=>assert.ok(tops.some(([l,r,t,b])=>x>=l-.001&&x<=r+.001&&z>=t-.001&&z<=b+.001),`pavement gap ${x}, ${z}`)
 for(const [x,z,a,b] of drives){
   const n=Math.hypot(a-x,b-z)
   for(let i=0;i<=n;i+=.5)check(x+i*(a-x)/n,z+i*(b-z)/n)
 }
 for(let z=74;z<=334;z+=.5)check(0,z)
 for(let z=111;z<=240;z+=.5)check(256,z)
})
