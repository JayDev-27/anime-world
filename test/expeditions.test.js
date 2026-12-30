import assert from 'node:assert/strict'
import test from 'node:test'
import { URLSearchParams } from 'node:url'
import { expeditionPath, expeditions, expeditionURL, inProvince, provinceFor } from '../src/shared/expeditions.js'
import { realmFromQuery, realms, passageURL } from '../src/shared/realm-path.js'

test('Hidden Rain title and gate both land on the base bridge without resuming the campaign',async()=>{
 const {world}=await import('../src/world/naruto/maps/journeys.js')
 for(const url of [realms.rain[4],passageURL('rain','female')]){
   const q=new URLSearchParams(url)
   assert.equal(realmFromQuery(q),'rain')
   const route=provinceFor('rain',q)
   assert.equal(route.parent,world.id)
   assert.equal(route.title,'Hidden Rain')
   assert.equal(world.stops.find(([key])=>key===route.stop)[1],'Rain • Akatsuki Base')
   assert.notEqual(q.get('gate'),world.id)
   assert.equal(q.has('canon'),false)
   assert.equal(expeditionURL(route.parent,q,'female'),'?play=1&traveler=female')
 }
})

test('Each province stays on the parent realm and carries its return pin independently',()=>{
 for(const id of Object.keys(expeditions)){
   const out=new URLSearchParams(expeditionURL(id,new URLSearchParams(realms[id][4]+'&stop=square&gate='+id+'&backend=webgl2&measure=1'),'female'))
   assert.equal(realmFromQuery(out),id)
   assert.ok(inProvince(id,out))
   assert.equal(out.get('stop'),null)
   assert.equal(out.get('return'),'square')
   assert.equal(out.get('gate'),null)
   assert.equal(out.get('traveler'),'female')
   out.set('stop','pier')
   const back=new URLSearchParams(expeditionURL(id,out,'female'))
   assert.equal(realmFromQuery(back),id)
   assert.equal(back.get('stop'),'square')
   assert.equal(back.get('backend'),'webgl2')
   assert.equal(back.get('measure'),'1')
   assert.equal(back.get('traveler'),'female')
   for(const key of ['gate','return','journey'])assert.equal(back.get(key),null)
 }
})
test('Unknown provinces, malformed prior stops and unrelated quest state are never forwarded',()=>{
 const q=new URLSearchParams('journey=outer&return=../../&resume=slot1&slot=6')
 for(const id of ['constructor','__proto__','water-seven','not-a-realm',undefined]){
   assert.equal(expeditionPath(id),undefined)
   assert.equal(inProvince(id,q),false)
   assert.throws(()=>expeditionURL(id,q,'male'),RangeError)
 }
 assert.equal(expeditionURL('bleach',q,'other'),'?realm=bleach&traveler=male')
})


test('All atlas links arrive on a clear surface with headroom, including stacked interiors',async t=>{
 for (const [id,[slug]] of Object.entries(expeditions)) await t.test(slug,async ()=>{
   const {world} = await import('../src/world/'+slug+'/maps/journeys.js')
   assert.equal(world.id,id)
   const keys = new Set(world.stops.map(([key])=>key))
   assert.equal(keys.size,world.stops.length)
   assert.ok(world.stops.length && world.links.length && world.people.length)
   const check = (label,x,z,level)=>{
     const y=Math.max(world.floor(x,z,level),world.water(x,z,level)-1.13)
     assert.ok(Number.isFinite(y),label+' has a surface')
     assert.ok(world.obstacle(x,z,.32,y)<=y+.44,label+' has clear footing')
     assert.ok(world.ceiling(x,z,y)>=y+1.78,label+' has headroom')
   }
   check('gate',world.portal.x,world.portal.z,world.portal.y)
   for(const [key,,x,z,,,level] of world.stops) check(key,x,z,level)
   for(const [x,z,action,key,level] of world.links){
     assert.ok(keys.has(key),action+' has a destination')
     check(action,x,z,level)
   }
   for(const [name,x,z,,level] of world.people)check(name,x,z,level)
 })
})
