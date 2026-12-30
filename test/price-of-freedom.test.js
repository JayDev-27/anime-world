import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three/webgpu'
import { world } from '../src/world/attack-on-titan/maps/journeys.js'
import { operation, operations } from '../src/world/attack-on-titan/maps/canon/freedom-combat.js'
import { deck, futureSites, setWall, stageTerrain } from '../src/world/attack-on-titan/maps/canon/freedom-sites.js'
import { theatre } from '../src/world/attack-on-titan/maps/canon/freedom-sets.js'
import { stagingBounds } from '../src/world/attack-on-titan/maps/canon/props.js'
import { crew, goals, locate, speaker, tasks } from '../src/world/attack-on-titan/maps/canon/sites.js'
import { freedomLines } from '../src/world/attack-on-titan/maps/canon/freedom-lines.js'
import { canRecall, returned, rescueTeams, route } from '../src/story/canon/route.js'

function open(id) {
  const floor=stageTerrain(world,{id},()=>undefined).floor
  const origin=locate(futureSites[id],floor)
  const fight=operation(id,origin,floor)
  const p={...origin,z:origin.z+1.85}
  const s=fight.state
  const run=duration=>{
    for(let i=0;i<Math.round(duration*60);i++) fight.step(1/60,p)
  }
  run(.05)
  return {fight,p,s,run}
}

test('The first connection excludes the traveler and the evidence precedes the artificial breach',()=>{
  const ids=route.map(r=>r.id)
  for(const [a,b] of [['relief','audience'],['mutiny','wrath'],['dispatch','reports'],
    ['lastWarning','waking'],['waking','thresholdPaths'],['thresholdPaths','beyond'],
    ['pride','futureChoice'],['father','sendBack'],['sendBack','claim'],['firstRing','decision'],['shore','departure']])
    assert.ok(ids.indexOf(a)>=0 && ids.indexOf(a)<ids.indexOf(b),a)
  assert.deepEqual(crew.lastWarning,['eren','armin','mikasa'])
  assert.ok(crew.beyond.includes('mc'))
  assert.ok(!Object.values(operations).flat(2).includes('eren'))
  for(const [id,lines] of Object.entries(freedomLines)) for(const [who,line] of lines) {
    assert.ok(line && crew[id].includes(speaker(who)),id+' '+who)
  }
  assert.equal(Object.values(freedomLines).flat().length,152)
  assert.deepEqual(freedomLines.firstRing,[['MC','Finally.']])
  assert.equal(freedomLines.shore.at(-1)[1],'One down. Nine to go.')
})

test('Field evidence uses the correct storey and the sealed passage has physical bounds',()=>{
  const data={id:'casework',tasks:[]}
  let barrier=stagingBounds(data.id,data.tasks,world.floor)
  const terrain=stageTerrain(world,data,()=>({support:barrier}))
  for(const p of goals(data,terrain.floor)) {
    const approach=locate(p,terrain.floor,2.13)
    assert.ok(terrain.obstacle(approach.x,approach.z,.32,p.y)<=approach.y+.44)
    if(p.id==='markings') assert.ok(p.y<5 && terrain.floor(p.x,p.z,40)>38)
    else assert.ok(terrain.obstacle(p.x,p.z,.32,p.y)>p.y+.58)
  }
  data.id='pursuit'
  barrier=stagingBounds(data.id,data.tasks,world.floor)
  for(const id of ['lantern','stairwell','sealDoor']) {
    const list=goals(data,terrain.floor)
    assert.equal(list.length,1)
    assert.equal(list[0].id,id)
    assert.equal(list[0].walk,true)
    data.tasks.push(id)
  }
  const p=tasks.sealDoor
  assert.ok(terrain.obstacle(p.x,p.z-1.45,.32,p.level)>p.level+2)
  for(let z=p.z;z<-120;z+=.12) assert.ok(terrain.obstacle(p.x,z,.32,p.level)<5)
  data.id='impostor'
  assert.equal(terrain.floor(p.x,p.z),deck)
  assert.equal(terrain.water(p.x,p.z),-Infinity)
  data.id='shore'
  assert.equal(terrain.floor(p.x,p.z,4),world.floor(p.x,p.z,4))
  assert.ok(terrain.floor(-222,288,41)<deck)
})

test('Each set shares its consecutive cuts, fits its walkable area, then releases geometry',()=>{
  const scene=new Scene(),venue=theatre(scene)
  for(const [id,room] of Object.entries(futureSites)) {
    venue.enter(id)
    assert.equal(scene.children.length,room.set?1:0,id)
    if(!room.set) continue
    const root=scene.children[0]
    venue.enter(id)
    assert.equal(root,scene.children[0])
    assert.ok(root.children.length<=11)
    assert.ok(!setWall(room,room.x,room.z+2.3,.32),id)
    assert.ok(setWall(room,room.x+room.limit+1,room.z,.32),id)
    assert.equal(root.position.y,deck)
    for(const obj of root.children) {
      if(obj.isInstancedMesh) assert.ok(obj.instanceMatrix.array.every(Number.isFinite),id)
    }
  }
  venue.enter('onslaught')
  const root=scene.children[0]
  let released=0
  for(const m of root.children) m.geometry.addEventListener('dispose',()=>released++)
  venue.enter('thresholdPaths')
  assert.equal(root,scene.children[0])
  venue.dispose()
  assert.equal(released,root.children.length)
  assert.equal(scene.children.length,0)
})

test('The three rescue controls differ and only a severed harness frees an occupant',()=>{
  for(const [id,team] of Object.entries(rescueTeams)){
    const {fight,p,s,run}=open(id)
    const first=s.targets[0]
    const start=first.hp
    if(id!=='laboratory') assert.equal(fight.grapple(p),false)
    fight.strike(first,2,2)
    assert.equal(first.hp,start)
    if(id==='bloodline'){
      assert.equal(fight.grapple(p),false)
      run(2.84)
      assert.match(s.action,/Deflect/)
    }
    if(id==='laboratory'){
      assert.match(s.action,/Reverse/)
      assert.ok(fight.grapple(p))
      run(12.1)
      assert.equal(s.control,true)
    }
    assert.ok(fight.grapple(p),id)
    assert.ok(!s.control)
    for(const captive of s.targets){
      for(let n=0;n<7;n++) fight.strike(captive,.01,2)
      assert.equal(captive.hp,1)
      assert.ok(captive.open)
      assert.ok(!s.saved.includes(captive.captive))
      assert.ok(fight.grapple(p))
      assert.ok(!fight.grapple(p))
      run(.8)
      assert.ok(s.saved.includes(captive.captive))
      assert.equal(captive.hp,0)
      run(.78)
    }
    run(1.12)
    assert.deepEqual(s.saved,team)
    assert.ok(s.won&&!s.failed)
    assert.equal(fight.strike(first,8,4),0)
  }
})

test('Wrath reads hits until an opening and cannot be cheesed from a distance',()=>{
  const {fight,p,s,run}=open('wrath')
  const t=s.targets[0]
  fight.strike(t,1,2)
  assert.equal(t.hp,t.max)
  run(.94)
  assert.ok(s.warnings.length)
  assert.ok(fight.grapple(p))
  assert.ok(s.insight)
  p.z=t.z+6
  fight.strike(t,1,4)
  assert.equal(t.hp,t.max)
  p.z=t.z+1.3
  fight.strike(t,1,0)
  assert.ok(t.hp<t.max)
  run(2.53)
  assert.ok(!s.insight)
})

test('A failed defence can restart. Pride never targets the traveler’s allies through the attack selector',()=>{
  const loss=open('pride')
  loss.p.x+=6
  loss.run(52)
  assert.ok(loss.s.failed && !loss.s.guard && loss.s.hp>0)
  const {fight,p,s,run}=open('pride')
  assert.equal(s.guard,100)
  assert.ok(!s.failed)
  run(2.9)
  assert.ok(fight.grapple(p))
  assert.ok(s.ward>0)
  run(1.99)
  assert.equal(s.guard,100)
  for (let i=0;i<2;i++) {
    const target=fight.target(p,17,Math.PI)
    assert.equal(target.id,'specter')
    fight.strike(p,15,4)
    fight.strike(p,15,4)
    run(1.2)
  }
  assert.ok(s.outside<3 && !s.won)
  run(7)
  assert.equal(s.outside,3)
  assert.ok(s.won)
})

test('Bookmark resolves disguises and all three seals require a separate traversal',()=>{
  const {fight,p,s,run}=open('envy')
  const t=s.targets[0]
  fight.strike(t,1,4)
  assert.equal(t.hp,t.max)
  run(2)
  assert.equal(s.shift,1)
  assert.ok(fight.grapple(p))
  fight.strike(t,1,4)
  assert.ok(t.hp<t.max)
  fight.strike(t,1,4)
  run(1.31)
  assert.equal(s.targets[0].id,'chimera')
  fight.strike(p,15,4)
  for(let i=0;i<3;i++)fight.strike(p,15,4)
  run(1.26)
  assert.ok(s.won)
  const line=open('sever')
  for (let i=0;i<3;i++) {
    assert.equal(line.s.phase,i)
    assert.equal(line.s.station.z,42-18*i)
    line.p.z=line.s.station.z+1.85
    line.run(.08)
    assert.ok(!line.s.away)
    line.fight.strike(line.p,15,4)
    line.fight.strike(line.p,15,4)
    line.run(.21)
    assert.equal(line.s.phase,i)
    assert.ok(line.fight.grapple(line.p))
    assert.ok(!line.fight.grapple(line.p))
    line.run(.8)
    assert.ok(line.s.pull.struck)
    assert.equal(line.s.pull.between,i<2)
    line.run(.65)
    assert.equal(line.s.nextStation,i<2)
    if(i<2) line.s.nextStation=false
  }
  line.run(1.2)
  assert.ok(line.s.won && !line.s.failed)
})

test('The four final phases preserve reserves, instability, separation and the Recall gate',()=>{
  const {fight,p,s,run}=open('father')
  const wave=()=>s.targets.map(t=>t.id)
  assert.deepEqual(wave(),['shell','shell','barrier'])
  for(let i=0;i<2;i++)fight.strike(p,10,4)
  run(1.3)
  assert.deepEqual(wave(),['sentinel','reserve','reserve'])
  const construct=s.targets[0],stone=s.targets[1]
  assert.equal(fight.strike(construct,.02,4),0)
  fight.strike(stone,.02,4)
  fight.strike(stone,.02,4)
  run(2)
  assert.equal(s.phase,1)
  assert.equal(stone.hp,0)
  for(let i=0;i<2;i++)fight.strike(p,10,4)
  run(1.31)
  assert.deepEqual(wave(),['father'])
  const f=s.targets[0],resistance=f.hp
  fight.strike(f,1,4)
  assert.equal(f.hp,resistance)
  run(3.3)
  assert.ok(s.insight&&f.hp<resistance)
  for(let i=0;i<3;i++)fight.strike(f,1,4)
  run(1.3)
  assert.deepEqual(wave(),['shield'])
  assert.equal(fight.strike(p,12,4),0)
  run(2.74)
  fight.strike(p,12,4)
  fight.strike(p,12,4)
  run(.2)
  assert.ok(!s.won && !s.cut)
  assert.ok(fight.grapple(p))
  run(1.13)
  assert.ok(s.won && s.cut)
  for (const who of ['father','envy','pride','wrath']) {
    assert.equal(canRecall({id:'lastStand'},who,0),false)
    assert.equal(canRecall({id:'sendBack'},who,1),false)
    assert.equal(canRecall({id:'sendBack'},who,0),true)
    assert.equal(canRecall({id:'claim'},who,0),false)
    assert.ok(!returned({id:'sendBack'}).includes(who))
    assert.ok(returned({id:'claim'}).includes(who))
  }
})
