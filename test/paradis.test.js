import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Raycaster, Scene, Vector3 } from 'three/webgpu'
import { world } from '../src/world/attack-on-titan/maps/journeys.js'
import { ink } from '../src/world/naruto/maps/canon/script-ink.js'
import { advanceColumns, debris, ruins } from '../src/world/attack-on-titan/maps/canon/scenery.js'
import { collapsed, stagingBounds, tents, tentDeck } from '../src/world/attack-on-titan/maps/canon/props.js'
import { roamMotion } from '../src/shared/roam-motion.js'
import { defence, encounters } from '../src/world/attack-on-titan/maps/canon/combat.js'
import { cablePractice, crew, distance, goals, locate, sites, swingPath, tasks } from '../src/world/attack-on-titan/maps/canon/sites.js'
import { paradisLines, subtitle } from '../src/world/attack-on-titan/maps/canon/script.js'
import { castMember, enemyCast } from '../src/world/attack-on-titan/character/false-faces.js'
import { objectiveReady, route } from '../src/story/canon/route.js'

const at = id => locate(sites[id] ?? tasks[id], world.floor)
const play = id => defence(id, at(id), world.floor)
function run(fight, player, duration, hz = 60) {
  for(let i=0; i<duration*hz; i++) fight.step(1/hz, player)
}
function clear(p) {
  const label = JSON.stringify(p)
  assert.ok(Number.isFinite(p.y), label)
  assert.ok(world.obstacle(p.x,p.z,.32,p.y) <= p.y+.44, label)
  assert.ok(world.ceiling(p.x,p.z,p.y) >= p.y+1.79, label)
}

test('the 57 Paradis checkpoints and all objectives have a dry, reachable approach', () => {
  const chapter = route.filter(beat => beat.region === 'titan')
  assert.equal(chapter.length,57)
  assert.equal(Object.values(paradisLines).flat().length,257)
  for(const { id } of chapter) {
    assert.equal(crew[id].length,new Set(crew[id]).size)
    for(const d of [0,1,1.85,2.3,3]) clear(locate(sites[id],world.floor,d))
  }
  for(const p of Object.values(tasks)) for(let i=0;i<26;i++) clear(locate(p,world.floor,i*.1))
  const vault = at('visitor')
  assert.ok(vault.y < 5 && world.floor(vault.x,vault.z) > 30)
  for(let i=0; i<30; i++) {
    const z = vault.z + .24*i
    const y = vault.y + Math.max(0, (z-vault.z-2.7)/.42)*.22
    clear({x:vault.x,y,z})
    assert.ok(world.ceiling(vault.x,z,y)>vault.y+5.8)
  }
  assert.equal(at('siege').y,40)
  const start = locate(tasks.cable,world.floor,2.13)
  let prev = start
  for (let i=0;i<=288;i++) {
    const p = swingPath(start,world.floor,i/60)
    clear(p)
    assert.ok(distance(prev,p)<.23)
    prev = p
  }
  assert.ok(prev.done && prev.lift<1e-8)
})
test('camp tasks advance without either optional talk, which remains accessible', () => {
  const s = {id:'camp',tasks:['supplies','shepherd']}
  assert.ok(!objectiveReady(s))
  s.tasks.push('patrol')
  assert.ok(objectiveReady(s))
  assert.deepEqual(goals(s,world.floor).map(p=>p.id),['camp','cable','armin','mikasa'])
  assert.ok(!objectiveReady({ id:'inspect',tasks:['testimony'] }))
  assert.ok(!objectiveReady({ id:'evacuate',tasks:['cart'] }))
  assert.ok(objectiveReady({ id:'evacuate',tasks:['cart','beams'] }))
})
test('the visitor stays anonymous, Armin stays human and both travelers get their own lines', () => {
  for (const slot of ['male','female']) {
    const beforeVoss = route.slice(0,route.findIndex(beat=>beat.id==='relief')).map(beat=>beat.id)
    const lines = Object.entries(paradisLines).filter(([id])=>beforeVoss.includes(id)).flatMap(([id, part]) =>
      part.map((_,i) => subtitle(id,i,slot)))
    assert.equal(lines.length,105)
    assert.equal(lines[0].name,slot==='female'?'Anya':'Alex')
    for (const l of lines) assert.doesNotMatch(l.name+' '+l.words,/\b(Father|Wrath|fake Annie)\b/i)
    assert.ok(lines.some(l=>l.name==='Mysterious Man'))
    assert.ok(lines.some(l=>l.words.includes(slot==='female'?'the girl brought':'the boy brought')))
    assert.ok(lines.some(l=>l.name==='Sage'&&l.words.includes('three years')))
  }
  assert.ok(crew.siege.includes('annie'))
  assert.ok(!Object.values(encounters).flat(2).includes('armin'))
})
test('the stage uses articulated human cast and keeps the two opposing shifters grounded at their own scale', () => {
  for (const id of new Set([...Object.values(crew).flat(),'shell','demon','pure'])) {
    if (id === 'mc') continue
    const m = castMember(id)
    m.animate(.017,1.3,false)
    assert.ok(m.rig.head && m.rig.limbs.length===2 && m.triangles>6000,id)
    assert.ok(m.eye>1.22 && m.eye<1.9,id)
    m.dispose()
  }
  const scene = new Scene(), enemies = enemyCast(scene)
  for (const t of play('siege').state.targets) {
    enemies.place(t,0,.017)
    scene.updateMatrixWorld(true)
    const box = new Box3().setFromObject(scene.children[0].children.at(-1),true)
    assert.ok(Math.abs(box.min.y-t.y)<.56,t.id)
    assert.ok(Math.abs(box.max.y-t.y-t.height)<.56,t.id)
    assert.ok(box.min.x<t.x&&box.max.x>t.x)
  }
  enemies.dispose()
  assert.equal(scene.children.length,0)
})
test('a Titan recovers from stray body hits and cannot be killed without the nape', () => {
  const f = play('defence'), p = at('defence'), t=f.state.targets[0]
  assert.equal(f.target(p,1,Math.PI),undefined)
  assert.equal(f.grapple(p),false)
  f.strike(t,1,0)
  const injured=t.hp
  run(f,p,1.7)
  assert.ok(t.hp>injured)
  for(let j=0;j<6;j++) f.strike(t,1,2)
  assert.equal(t.hp,1)
  assert.ok(!f.grapple({...p,x:p.x-100}))
  assert.ok(f.grapple(p))
  assert.equal(f.strike(t,1,4),0)
  run(f,p,1.51)
  assert.equal(t.hp,0)
  assert.equal(f.state.won,false)
})
test('sunlight halts regeneration, and shell damage requires a real hit', () => {
  const f = play('trail'), p=at('trail')
  f.strike(f.state.targets[0],1,1)
  assert.ok(f.grapple(p))
  run(f,p,3.1)
  assert.equal(f.state.rule,'demon')
  const d=f.state.targets[0]
  f.strike(d,1,0)
  run(f,p,2.1)
  assert.equal(d.hp,d.max)
  for(let j=0;j<12;j++) f.strike(d,1,1)
  assert.equal(d.hp,1)
  assert.ok(f.grapple(p))
  f.strike(d,1,0)
  run(f,p,1.78)
  assert.equal(f.state.rule,'shell')
  const shell = f.state.targets[0]
  assert.equal(f.strike({...shell,x:shell.x+33},1,1),0)
  f.strike(shell,1,0)
  assert.equal(shell.max-shell.hp,3)
  f.strike(shell,1,2)
  f.strike(shell,1,0)
  assert.ok(shell.max-shell.hp>=40)
})
test('both shifters are live at once, leaving pauses the fight, inaction loses the line, and retry is clean', () => {
  const p=at('siege')
  const f=play('siege')
  assert.deepEqual(f.state.targets.map(t=>t.id),['armored','female'])
  run(f,{...p,z:p.z-50},8)
  assert.equal(f.state.age,0)
  assert.equal(f.strike(p,17,4),0)
  run(f,p,75)
  assert.ok(f.state.failed)
  const off = play('siege')
  run(off,{...p,z:p.z-11},75)
  assert.equal(off.state.guard,0)
  const retry = play('siege')
  for(const t of retry.state.targets) {
    while(t.hp) {
      assert.equal(retry.strike(t,1,1),1)
      assert.ok(retry.grapple(p))
      run(retry,p,1.5)
    }
    if(t.id==='armored') assert.ok(!retry.state.won)
  }
  run(retry,p,1.5)
  assert.ok(retry.state.won&&!retry.state.failed)
  assert.equal(retry.state.guard,100)
})

test('Camp props allow tent entry and rooftop landings and disappear with the checkpoint', () => {
  let bounds = stagingBounds('camp',[],world.floor)
  const motion = roamMotion({
    ...world,
    obstacle: (x,z,r,y) => Math.max(world.obstacle(x,z,r,y),bounds(x,z,y,r)),
    ceiling: (x,z,y) => Math.min(world.ceiling(x,z,y),bounds(x,z,y,.32,true)),
  })
  const floor = (x,z) => world.floor(x,z,41)
  const walk = (dx,dz,n) => {
    for(let i=0;i<n;i++) motion.move(1/60, {dx,dz,run:false,rise:0,swing:{x:0,z:0}})
  }
  assert.equal(motion.canEnter(-220,43,floor(-220,43)), false)
  assert.equal(motion.canEnter(-225,30,floor(-225,30)), false)
  for(const {x,z} of tents) {
    const y = tentDeck(world.floor,x,z)
    motion.place(x,z+4.8,0,41)
    walk(0,-1,60)
    assert.ok(Math.abs(motion.body.z-z)<.11,JSON.stringify(motion.body))
    assert.ok(Math.abs(motion.body.y-y)<.03)
    walk(1,0,32)
    assert.ok(motion.body.x < x+1.15)
    motion.place(x,z,0,41)
    motion.body.y=y+6
    walk(0,0,90)
    assert.ok(Math.abs(motion.body.y-y-2.96)<.03)
    assert.equal(motion.body.air,0)
  }
  const {x,z} = tasks.supplies
  assert.ok(!motion.canEnter(x,z,floor(x,z)))
  bounds = stagingBounds('camp',['supplies'],world.floor)
  assert.ok(motion.canEnter(x,z,floor(x,z)))
  bounds = stagingBounds('evacuate',[],world.floor)
  assert.ok(!motion.canEnter(tasks.cart.x,tasks.cart.z,at('cart').y))
  bounds = stagingBounds('evacuate',['cart'],world.floor)
  assert.ok(motion.canEnter(tasks.cart.x,tasks.cart.z,at('cart').y))
  assert.ok(motion.canEnter(-220,43,floor(-220,43)))
})

test('the mill road fits its effect batches and each fallen roof supports the traveler at the visible tiles', () => {
  const k = ink(new Scene())
  const floor = (x,z) => world.floor(x,z,41)
  const cloud = { count: 0, add() { this.count++ } }
  const bounds = stagingBounds('evacuate',[],world.floor)
  const motion = roamMotion({
    ...world,
    obstacle: (x,z,r,y) => Math.max(world.obstacle(x,z,r,y),bounds(x,z,y,r)),
    ceiling: (x,z,y) => Math.min(world.ceiling(x,z,y),bounds(x,z,y,.32,true)),
  })
  try {
    for (const damage of [0,.5,.94,1]) {
      cloud.count = 0
      k.start(0)
      advanceColumns(k,cloud,0,floor)
      for (const [i,[x,z]] of collapsed.entries()) ruins(k,cloud,0,floor,x,z,i===0 ? damage : 1)
      if (damage===1) for (const p of goals({ id:'evacuate', tasks:[] },world.floor)) debris(k,p)
      k.end()
      for (const mesh of k.root.children) {
        if (!mesh.isInstancedMesh) continue
        assert.ok(mesh.count < mesh.instanceMatrix.count, mesh.geometry.type + ' capacity')
        assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      }
      assert.ok(cloud.count < 150)
    }
    const blocks = k.root.children.filter(m => m.isInstancedMesh && m.geometry.type==='BoxGeometry')
    k.root.updateMatrixWorld(true)
    for (const [x,z] of collapsed) {
      assert.ok(!motion.canEnter(x+3.3,z,floor(x,z)))
      for (const d of [-3.1,-1.76,-.67,0,.67,1.76,3.1]) {
        const start = new Vector3(x+d,floor(x,z)+9,z+.4)
        const ray = new Raycaster(start,new Vector3(0,-1,0))
        const tile = ray.intersectObjects(blocks)[0]?.point.y
        assert.ok(Number.isFinite(tile))
        motion.place(start.x,start.z,0,41)
        motion.body.y = start.y
        for (let n=0; n<100; n++) motion.move(1/60, { dx:0, dz:0, run:false, rise:0, swing:{x:0,z:0} })
        assert.equal(motion.body.air,0)
        assert.ok(Math.abs(motion.body.y-tile)<.051, [x,d,motion.body.y,tile].join(' '))
        for (const id of ['defence','camp','patrol','escort']) {
          const same = stagingBounds(id, [], world.floor)
          assert.equal(same(start.x,start.z,tile,.32),motion.body.y)
        }
      }
    }
  } finally { k.dispose() }
})

test('ODM practice accepts one timed pull per anchor and lands on the same path on a missed input', () => {
  const start = locate(tasks.cable,world.floor,2.13)
  for (const hz of [30,60,120]) for (const hits of [0,1,2,3]) {
    const { state, step, reel } = cablePractice()
    let prev = start
    assert.ok(!reel())
    for (let i=0; i<5*hz && !state.done; i++) {
      step(1/hz)
      if (state.ready && state.count < hits) {
        assert.ok(reel())
        assert.ok(!reel())
      }
      const pose = swingPath(start,world.floor,state.time)
      assert.ok(distance(prev,pose) < 23/hz)
      assert.ok(pose.y >= world.floor(pose.x,pose.z,41)-1e-8)
      prev=pose
    }
    assert.equal(state.count,hits)
    assert.ok(state.done && !reel())
    assert.ok(Math.abs(state.elapsed-(4.8-.22*hits)) <= 1/hz + 1e-8)
    assert.ok(Math.abs(prev.x+220)<1e-7 && prev.z===7 && prev.lift<1e-8)
  }
})
