import { MathUtils, Vector3 } from 'three/webgpu'
import { foley } from '../../../../shared/sound.ts'
import { firstPerson } from '../../../../shared/view.js'
import { company } from '../../../../story/canon/actors.js'
import { ink } from '../../../naruto/maps/canon/script-ink.js'
import { castMember, enemyCast } from '../../character/false-faces.js'
import { crew, distance, locate, sites, speaker, trainingPosts } from './sites.js'
import { paradisLines } from './script.js'
import { freedomCues, freedomStage } from './freedom-stage.js'
import { futureSites } from './freedom-sites.js'
import { collapsed } from './props.js'
import { advanceColumns, atmosphere, camp, crate, debris, ruins, vault } from './scenery.js'

const { sin, cos, PI, max, min, atan2, abs } = Math
const ease = MathUtils.smoothstep
const gold = 0xfbd08a, blue = 0x75e9fc, red = 0xf14e27
const cues = {
  ...freedomCues,
  arrival: { 0: 'gather', 1: 'rumble', 2: 'thunder', 3: 'boom' },
  signal: { 0: 'whoosh', 2: 'slash' }, regroup: { 0: 'rumble' },
  sage: { 0: 'gather', 1: 'chime', 9: 'poof' },
  visitor: { 0: 'whoosh', 3: 'crystal', 8: 'gather' },
  invitation: { 0: 'chime' }, outsiders: { 0: 'rumble', 2: 'slash', 5: 'whoosh' },
  bells: { 0: 'chime', 2: 'boom', 11: 'boom', 14: 'rumble', 22: 'thunder' },
}
const shifter = (id, x, y, z, yaw = PI) => ({
  id, index: id === 'female' ? 1 : 0, x, y, z, yaw, height: id === 'armored' ? 15 : 14,
  wind: 0, swing: 0, hurt: 0, open: 0, speed: 0, retreat: 0,
})
function marker(k, p, current, t) {
  const { x, y, z } = p, color = current ? gold : 0x93cfd9
  const h = y + 2.23 + 0.091 * sin(t * 3.27)
  const radius = current ? 0.21 : 0.13
  k.spark(color, x, h, z, radius*.63, radius*1.65, radius*.63, 0, t)
  if (current) {
    k.band(color, x, y + 0.067, z, 0.76)
    k.band(color, x, y + 0.063, z, 0.63)
    for (const s of [-1,1])
      k.ray(color, 0.013, x, h - 0.44, z, x + s * 0.15, h - 0.28, z)
  }
}

export function staging({ scene, camera, floor, obstructed }, slot) {
  const actors = company(scene, slot, castMember)
  const k = ink(scene), cloud = atmosphere(scene, camera), foes = enemyCast(scene)
  const from = new Vector3(), to = new Vector3(), lens = new Vector3(), aim = new Vector3()
  const steady = matchMedia('(prefers-reduced-motion: reduce)')
  let t = 0, dt = 0, stageId, cached, began = false, previous, shoulder, impulse = 0
  const height = (x, z, level = 41) => floor(x, z, level)
  const extra = freedomStage({k,scene,camera,actors,actor,cloud,foes,frame,single,scouts,ride,hook,
    barricade,marker,steady,height,obstructed,telegraph})
  async function prepare(id) {
    extra.prepare(id)
    foes.trim()
    cached = undefined
    const extras = ['arrival','signal','bells'].includes(id) ? ['miller','shepherd'] :
      id === 'briefing' ? ['soldier','messenger'] : []
    await actors.prepare([...new Set([...crew[id],...extras,'mc'])])
  }
  function begin(id, time, delta) {
    stageId = id
    t = time
    dt = delta
    k.start(time)
    cloud.reset(time)
    extra.begin(time,delta)
    actors.reset()
    foes.reset()
    began = false
    impulse = max(0, impulse - dt)
  }
  function cue(id, n) {
    const sound = cues[id]?.[n]
    if (sound) foley(sound, { gain: 0.63, indoors: id === 'visitor' })
    if (sound === 'boom' || sound === 'rumble' || sound === 'thunder') impulse = 0.6
  }
  function frame(key, x, y, z, u, v, w, blend = false) {
    const drift = steady.matches ? 0 : 0.074 * impulse * sin(t * 37.9)
    lens.set(x, y + drift, z)
    aim.set(u, v, w)
    if (blend && previous === key && !steady.matches) {
      const a = 1 - Math.exp(-dt * 11)
      from.lerp(lens, a)
      to.lerp(aim, a)
    } else {
      from.copy(lens)
      to.copy(aim)
    }
    camera.position.copy(from)
    camera.lookAt(to)
    previous = key
    began = true
  }
  function actor(id, x, z, turn, options = {}, y = height(x, z)) {
    return actors.pose(id, dt, x, y, z, turn, { age: t, ...options })
  }
  function single(who, line, age) {
    const face = actors.face(who)
    if (!face) return
    const a = actors.get(who).actor.rotation.y
    const key = stageId + '/' + line
    const size = (line % 3 === 0 ? 1.56 : line % 3 === 1 ? 1.04 : 1.29) * max(1, 0.86/camera.aspect)
    if (key !== cached) {
      cached = key
      let value = Infinity
      for (const offset of [.28,-.28,.12,-.62,.62,0]) {
        const angle = a + (line % 2 ? offset : -offset)
        lens.set(face.x + size*sin(angle), face.y+.03, face.z+size*cos(angle))
        const cost = actors.obstruction(lens, face, who)*9 + abs(offset-.28) +
          (obstructed(lens.x,lens.z,face.y-1.4) ? 14 : 0)
        if (cost < value) { shoulder = angle; value = cost }
      }
    }
    const theta = shoulder + (steady.matches ? 0 : 0.04 * sin(age * 0.62))
    const d = size + (steady.matches ? 0 : 0.12 * ease(age, 0, 4))
    const side = (line % 2 ? 1 : -1) * d * 0.125 * min(1,camera.aspect)
    frame(key, face.x + sin(theta)*d, face.y + d*.064, face.z + cos(theta)*d,
      face.x + side*cos(theta), face.y - .122*d, face.z - side*sin(theta), true)
  }
  function castScene(id, p, line, elapsed, who) {
    const members = crew[id]
    const angle = id === 'bells' ? PI : 0
    for (const [index, name] of members.entries()) {
      const theta = angle + (index === 0 ? 0 : PI + (index - members.length / 2) * 0.66)
      const r = members.length === 2 ? 1.03 : 2.08
      let x = p.x + sin(theta) * r, z = p.z + cos(theta) * r
      let yaw = theta + PI, speed = 0, hand = 0, brace = 0
      if (id === 'arrival') {
        z = p.z - (line === 0 ? ease(elapsed,0,1.1) : 1)
        speed = line === 0 && elapsed < 1.1 ? 1.4 : 0
        yaw = PI * (line === 0 ? 1 : 0)
      }
      if (id === 'stranger' && name === 'annie') {
        if (line >= 9) { const step = line === 9 ? ease(elapsed,0,2.6) : 1
          x -= step * 2.22; z -= step * 2.95; yaw = .62 + PI
          speed = step === 1 ? 0 : 1.8 }
        if (line === 0) yaw = PI * (1 - ease(elapsed,0,1.2))
        brace = 0.8
        const u = x + sin(yaw)*.34, v = z + cos(yaw)*.34
        crate(k,u,height(x,z)+.79,v,.57)
      }
      if (id === 'visitor' && name === 'visitor') {
        const facing = 2.47
        yaw = line < 3 ? facing : line === 3 ? facing*(1-ease(elapsed,0,.86)) :
          line < 5 ? 0 : line === 5 ? facing*ease(elapsed,0,.86) :
            line < 8 ? facing : line === 8 ? facing*(1-ease(elapsed,0,.86)) : 0
        hand = line === 8 ? .76 : 0
      }
      if (id === 'invitation' && name === 'levi' && line < 5) {
        const y = height(x,z)
        k.box(0xd7c39e, x + sin(yaw)*.37, y + 1.22, z+cos(yaw)*.37, .24,.32,.014,-.3,yaw,-.1)
        hand = .84
      }
      if (id === 'bells') {
        if (name === 'annie') { x = p.x - 1.07; z = p.z-.87; yaw = line === 12 ? PI/2 : 0 }
        if (name === 'mc') yaw = line === 12 || line === 13 || line === 21 ? -1.13 : 0
      }
      if (id === 'sage') {
        z = p.z + 1.48
        hand = line < 2 ? 1 : 0
      }
      const speaking = name === who && !paradisLines[id][line][0].includes('thinking') &&
        paradisLines[id][line][0] !== 'Sage'
      actor(name,x,z,yaw,{ age: elapsed, speed, hand, brace, speaking, focus: name === who },height(x,z,p.level))
    }
  }

  function ride(id, x,y,z, yaw, hook, striking = 0) {
    const m = actor(id,x,z,yaw,{ lift: 2, brace: 0.41, hit: striking }, y-2)
    const { body, limbs } = m.rig
    body.rotation.x += .41
    for (const side of limbs) {
      side.thigh.rotation.x = -.61 + side.s*.41
      side.shin.rotation.x = .94 + side.s*.29
      side.arm.rotation.x -= .87
      const u = x + cos(yaw)*.26*side.s, v = z - sin(yaw)*.26*side.s
      k.shaft(0xd7d3bf, .015, u,y+1,v, hook.x+side.s*.11,hook.y,hook.z)
      k.box(0x676462,u,y+.88,v,.146,.19,.48,0,yaw)
      for (let j=0;j<4;j++) {
        const q = (j + (t*11)%1)*.21
        k.spark(0xa4dce9, u-q*sin(yaw),y+.82-q*.26,v-q*cos(yaw), .039,.035,.214,0,yaw)
      }
    }
  }
  function scouts(p, isGate) {
    for (const [i,id] of ['levi','mikasa'].entries()) {
      const s = i ? 1 : -1, u = (t*.151 + i*.413)%1
      const x = p.x + s*(u-.5)*22, z = p.z + (isGate?1:-1)*(2.5 + i*1.42)
      const y = p.y + 3.74 + 3.12*sin(PI*u)
      ride(id,x,y,z,s*PI/2,{x:p.x + s*13,y:p.y+12,z:z+3.4})
    }
  }
  function barricade(p, broken) {
    for (const s of [-1,1]) {
      for(let j=0;j<4;j++) {
        const x = p.x + s*(4.8+j*1.52), z = p.z + 2.04
        const y = height(x,z), fall = broken && j<2 ? 1.22 : .1
        for(const a of [-1,1]) k.box(0x573322,x,y+.65,z,.164,2.38,.18,a*.69,0,s*fall)
        k.box(0xab7444,x,y+(fall>.1?.24:1.14),z,1.81,.22,.14,.15,0,.081*s)
      }
      if (broken) debris(k,{x:p.x+s*4.6,y:p.y,z:p.z+3.6})
    }
  }
  function preview(p, line, age) {
    barricade(p,line>=2)
    for (const [i,id] of ['armored','female'].entries()) {
      const at = i ? 11 : 2
      if (line < at) continue
      const u = line === at ? ease(age,0,1.36) : 1
      const x = p.x + (i ? 5.36 : -5.36), z = p.z + 7.9 + 4*(1-u)
      const giant = shifter(id,x,height(x,z),z)
      giant.wind = line >= 22 ? ease(age,0,1.24) : 0
      foes.place(giant,t,dt)
      for (let j=0;j<16;j++) {
        const r = (t*.35+j*.619)%1
        cloud.add(0xe2cbb0,x+sin(j)*3,giant.y+r*6,z-2.14+cos(j)*2,2.7+r*2)
      }
    }
  }
  function relic(p) {
    const x = p.x + 1.59, z = p.z-2.81, y = height(x,z,4)
    k.box(0x382936,x,y+.52,z,1.2,1.1,1.2)
    for (const s of [-1,1]) k.box(0x9e6a43,x,y+.52+s*.51,z,1.34,.136,1.34)
    const h = y + 1.95 + .12 * sin(t*1.8)
    k.spark(0xff8946,x,h,z,.32,.61,.32,0,t)
    k.glowAt(0xf07d42,x,h,z,.158,.33,.158)
    for (let i=0;i<3;i++) k.band(0xf6a356,x,h,z,.48+.072*i,i*.76+t*.47,t*.71+i)
    for (let i=0;i<28;i++) {
      const a = i*2.399+t, u = (i*.357+t*.24)%1
      k.spark(0xffb665,x+.64*cos(a),h+u*1.4-.43,z+.64*sin(a),.014,.04,.014,a)
    }
    return {x,y:h,z}
  }
  function passage(p, age) {
    if (age < 1.82) {
      camp(k,t,height)
      const x = -222.94, z = 44.39 - age * 2.35
      actor('annie',x,z,PI,{ speed: 2.35 })
      const y = height(x, z)
      frame('camp-exit', x-1.23, y+1.66, z+3.69, x+.1, y+1.2, z-1.17, true)
      return
    }
    vault(k,p,t)
    relic(p)
    actor('visitor',p.x,p.z-1.03,2.47,{},p.y)
    const u = ease(age,1.82,4.41)
    const z = p.z + 6.69 - 5.66*u
    const y = p.y + .22 * max(0, (z-p.z-2.7)/.42)
    actor('annie',p.x,z,PI,{ speed: 2.26 * sin(u*PI) },y)
    frame('descent',p.x-1.13,p.y+1.48,p.z+.14,p.x,y+1.05,z,true)
  }
  function millRoad(damage = 1, horizon = true) {
    if (horizon) advanceColumns(k,cloud,t,height)
    for (const [i,[x,z]] of collapsed.entries()) ruins(k,cloud,t,height,x,z,i===0 ? damage : 1)
  }
  function story(id,p,line,elapsed,age) {
    if (futureSites[id]) return extra.play(id,p,line,elapsed,age)
    const who = speaker(paradisLines[id][line][0])
    if (['arrival','signal','regroup'].includes(id)) {
      const damage = id !== 'arrival' || line>3 ? 1 : line===3 ? ease(elapsed,0,1.3) : 0
      millRoad(damage)
    }
    if (['briefing','invitation','stranger'].includes(id)) camp(k,t,height)
    castScene(id,p,line,elapsed,who)
    const {x,y,z} = p
    if (id==='arrival' || id==='signal' || id==='bells') {
      const gate=id==='bells', sign=gate?-1:1
      for (const [i,person] of ['miller','shepherd'].entries()) {
        const progress = age*(3.21+i*.4)
        if (progress>18) continue
        const u=x+(i?1:-1)*(gate?4.2:1.41+.16*progress)
        const v=z+sign*(3.47+i*2.1-progress)
        actor(person,u,v,gate?0:PI,{ speed:3.7, brace:.27 })
      }
    }
    if (id==='briefing') {
      // The supply party stays behind the speaking cast and off the road.
      for (const [i,person] of ['soldier','messenger'].entries()) {
        const u=x+(i?5.72:-5.72), v=z+3.91
        const heading = .51 + .74*cos(age*.92+i)
        actor(person,u,v,heading,{ brace:.63, hand:.38 })
        crate(k,u+.32*sin(heading),height(u,v)+.8,v+.32*cos(heading),.55)
      }
    }
    if (id === 'arrival') {
      const drift = steady.matches ? 0 : ease(elapsed,0,3.2)
      if (line===0) {
        k.portal(x,y+1.16,z+.35,max(.02,1.34-.56*drift),0,0x8a7acb)
        return frame(0,x+1.91,y+1.63,z-4.1+drift*.81,x,y+1.13,z-.66)
      }
      if (line===1 || line===2) {
        if (line===1)
          return frame(line,x+2.3,y+2.18+drift,z-4.35,x,y+51,z+184)
        return frame(line,x-18,y+44+drift*5,z+85+drift*9,x-61,93,z+242)
      }
      return frame(3,x-4,y+2.57,z+3,x+10.5,y+2.5,z-6.23)
    }
    if (id === 'visitor') {
      vault(k,p,t)
      const stone = relic(p)
      if (line === 0 || line === 5)
        return frame(50,x-3.17,y+2.1,z+3.28,x+.55,y+1.18,z-.37)
      if (who === 'visitor')
        return frame(51,x-1.75,y+1.56,z+.82,stone.x-.86,stone.y-.38,stone.z+.83)
    }
    if (id === 'sage' && line < 9) {
      k.portal(x,y+1.63,z-1.14,.81,0,blue)
      k.band(0xffefb4,x,y+1.61,z-.96,.61,0,t*.61)
      if (paradisLines[id][line][0] === 'Sage')
        return frame(7,x+1.89,y+1.54,z+3.1,x,y+1.39,z+.23)
    }
    if (id === 'bells') {
      preview(p,line,elapsed)
      if (line===0) return frame(0,x+5,y+6.6,z+10,x,y+10,z-26)
      if ([2,4,10,11,13,15,17,22].includes(line)) {
        const focus = line<11 ? -4.8 : line===11 ? 5.1 : 0
        return frame(line,x + (line%2?1.31:-1.3),y+1.91,z-6.4,x+focus,y+6.9,z+6.9)
      }
    }
    if (id === 'outsiders' && line>=2) {
      const enemy = shifter('demon',x+3.5,height(x+3.5,z),z,-PI/2)
      enemy.height=2
      enemy.hurt=line===2?max(0,.5-elapsed):0
      foes.place(enemy,t,dt)
      if (line===5) for(const i of [0,1]) {
        const u=x-3-i*1.35
        foes.place({...shifter('shell',u,height(u,z-3),z-3,.61),index:i,height:2},t,dt)
      }
      if (line===2 || line===5) {
        const h = line===2 ? 3.5 : -3.72
        return frame(line,x+h+2,y+2,z+2.62,x+h,y+1.2,z-1.21)
      }
    }
    if (id==='regroup' && line===0)
      return frame(0,x+5,y+4,z-7,x,y+21,z+103)
    if (id==='briefing' && line===0)
      return frame(0,x-6,y+3.7,z+6.8,x,y+1.19,z-1.34)
    if (id==='stranger' && (line===0 || line===9))
      return frame(0,x+2.71,y+1.71,z+3.43,x-.41,y+1.03,z-.63)
    if (id==='signal' && line===0 || id==='witness' && line===0)
      return frame(0,x+3.36,y+1.82,z+5.4,x,y+1.27,z-.32)
    single(who,line,elapsed)
  }

  function pathEffects(p) {
    if (p.id === 'supplies') {
      crate(k,p.x,p.y,p.z)
      crate(k,p.x+1.13,p.y,p.z,.84)
      crate(k,p.x+.22,p.y+.77,p.z,.7)
    }
    if (p.id === 'shepherd') {
      actor('shepherd',p.x,p.z,0,{injured:true})
      crate(k,p.x+.87,p.y,p.z)
    }
    if (p.id === 'armin' || p.id === 'mikasa' || p.id === 'testimony')
      actor(p.id==='testimony'?'annie':p.id,p.x,p.z,p.yaw,{})
    if (p.id === 'escort') actor('levi',p.x,p.z,0)
    if (p.id === 'footprint') {
      for (let i=0;i<6;i++) {
        k.pool(0x382823,p.x-.65+i*.241,p.y+.03,p.z-1.31+sin(i)*.17,.226-i*.014)
        cloud.add(0xdfceb5,p.x+.43*sin(i),p.y+((i+t*.4)%2.81),p.z,.96)
      }
      k.plane(0x3a231f,p.x,p.y+.037,p.z,1.24,2.08,.17)
    }
  }
  function evacuation(list, rescue = null, age = 0) {
    millRoad()
    for (const p of list) {
      const clearing = rescue?.id === p.id
      const impact = clearing ? ease(age,.57,1.12) : 0
      const away = clearing ? ease(age,.83,1.82) : 0
      debris(k,p,impact)
      const id = p.id==='cart' ? 'miller' : 'shepherd'
      // Run toward the central road once the timbers are out of the way.
      // The unopened lane stays occupied throughout the other rescue.
      const d = p.id==='cart' ? 1 : -1
      actor(id,p.x+d*away*1.27,p.z-.73-away*3.01,away > 0 ? PI-.4*d : 0,
        {injured:!away, brace:impact*.44, speed:away ? 3.83 : 0})
    }
  }
  function field(data, list, active, player) {
    if (futureSites[data.id]) return extra.field(data,list,active,player)
    if (data.id === 'evacuate') {
      evacuation(list)
    } else if (data.id === 'camp' || data.id==='escort') {
      if (distance(player,locate(sites.camp,floor))<114) camp(k,t,height)
      if (distance(player,locate(sites.evacuate,floor))<114) millRoad(1,false)
      if (data.id==='camp') {
        actor('hange',-218.52,44.51,-2.82,{hand:.61})
        if (!data.tasks.includes('patrol')) {
          const x = -220 + 2.6*sin(t*.51)
          foes.place({...shifter('pure',x,height(x,115),115,PI),height:6.4,speed:1.11,moving:true},t,dt)
        }
      }
    } else {
      barricade(locate(sites.siege,floor),true)
      if (data.id==='vigil') actor('levi',-219.15,-79.43,0)
      else actor('armin',-223.59,-70.61,PI)
    }
    for (const p of list) {
      if (distance(player,p)>148) continue
      pathEffects(p)
      marker(k,p,p.id===active?.id,t)
    }
  }
  function traverse(start,pose,age,cable,list) {
    const p = start.point
    if (cable) {
      camp(k,t,height)
      const [u,v] = trainingPosts[cable.mast]
      const { x,y,z,yaw } = pose
      const hook = height(u,v)+9.4
      ride('mc',x,y,z,yaw+PI,{x:u,y:hook,z:v})
      k.band(cable.ready ? blue : gold,u,hook,v,.49+.09*sin(t*7),PI/2)
      if (cable.boost > 0) {
        for (const side of [-1,1]) for (let i=0;i<7;i++) {
          const q = (i + t*12 % 1)*.29
          cloud.add(0xdaf8ff,x+side*.31+q*sin(yaw),y+.86-.23*q,z+q*cos(yaw),
            cable.boost*(.13+.12*q),.67)
        }
      }
      frame('swing',x+sin(yaw)*4.6,y+2.18,z+cos(yaw)*4.6,x,y+1.2,z-1.6,true)
    } else {
      const {x,y,z} = start
      evacuation(list,p,age)
      const impact = ease(age,.57,1.12)
      const a = atan2(p.x-x,p.z-z)
      actor('mc',x,z,a,{hand:min(1,age*2.5),wind:sin(min(1,age/.63)*PI),hit:sin(impact*PI)})
      if (age>.57 && age-dt<=.57) foley('boom',{gain:.54})
      if (age>.57 && age<1.31) k.flash(p.x,p.y+1,p.z,(age-.57)/.74,36,blue)
      const q=ease(age,.16,.67)
      k.glowAt(blue,x+(p.x-x)*q,y+1.12,z+(p.z-z)*q,.24,.26,.21)
      k.sigil(p.x,p.y+.05,p.z,1.24,blue,t)
      frame('rescue',x+cos(a)*2.91-sin(a)*2.2,y+1.82,z-sin(a)*2.91-cos(a)*2.2,
        (p.x+x)/2,p.y+.94,(p.z+z)/2)
    }
  }
  function hook(pull) {
    const {t: enemy,from:p,age} = pull
    const u = min(1, age / 1.42)
    const v = sin(PI*u), theta = enemy.yaw+PI
    const side = sin(PI*2*u)*2.7
    const neck = { x: enemy.x + sin(theta)*.061*enemy.height,
      y: enemy.y + enemy.height*.826, z: enemy.z + cos(theta)*.061*enemy.height }
    const x = p.x+(neck.x-p.x)*v+cos(theta)*side
    const y = p.y+(neck.y-p.y-.64)*v
    const z = p.z+(neck.z-p.z)*v-sin(theta)*side
    ride('mc',x,y,z,theta+.7,neck, max(0,1-abs(u-.5)*5))
    if (u>.43&&u<.78) {
      k.flash(neck.x,neck.y,neck.z,(u-.43)/.35,38,gold)
      k.ray(blue,.048,neck.x-1.42,neck.y+1.27,neck.z,neck.x+1.65,neck.y-1,neck.z)
    }
    const a = theta + .84
    // The grapple arc is already eased. Delaying the lens a second time
    // lets the rider leave the top of the frame on the steepest ascent.
    frame('hook',x+sin(a)*5.34,y+1.73,z+cos(a)*5.34,x,y+1.08,z)
  }
  function telegraph(s) {
    for (const w of s.warnings) {
      if (w.canceled) continue
      const u = w.age/w.duration
      k.pool(red,w.x,w.y+.055,w.z,w.r)
      k.band(red,w.x,w.y+.1,w.z,w.r)
      k.band(gold,w.x,w.y+.12,w.z,w.r*u)
      if (w.wall) k.ray(red,.024,w.foe.x,w.foe.y+2.07,w.foe.z,w.x,w.y+.17,w.z)
    }
    if (s.flash) k.flash(s.flash.x,s.flash.y+.94,s.flash.z,s.flash.age/.48,31,red)
  }
  function combat(s,p,player) {
    if (s.station) return extra.battle(s,player,t,dt)
    const siege = s.id==='siege'
    if (s.id==='patrol') millRoad(1,false)
    const sign = siege ? -1 : 1
    if (siege) {
      barricade(p,true)
      actor('annie',p.x-3.42,p.z-4.61,0,{brace:.61})
      if(s.age>2.4) extra.reinforcement(p,s.age-2.4)
    }
    if (s.id==='defence' || siege) {
      if (!siege) millRoad()
      scouts(p,siege)
      for(const [i,name] of ['miller','shepherd'].entries()) {
        const x = p.x + (i ? 3.63 : -3.63)
        const z = p.z + sign * (4.4 + min(9.5,s.age * 1.1+i))
        actor(name,x,z,siege?PI:0,{speed:s.age<8?3:0})
      }
    }
    for(const foe of s.targets) {
      foes.place(foe,t,dt)
      const {x,y,z,height:h} = foe
      if (foe.hp) {
        k.pool(0x28151e,x,y+.064,z,.188*h)
        if(foe.hurt>0) k.flash(x,y+min(1.53,h/2),z,1-foe.hurt/.26,17,gold)
        if(foe.open) {
          k.band(blue,x,y+.11,z,h*.18)
          k.spark(blue,x,y+h*.86,z,.19,.38,.19,0,t)
        }
        if (foe.broken) k.band(gold,x,y+h*.64,z,.52,.48*sin(t))
      }
      if (foe.retreat || h>9) for(let i=0;i<12;i++){
        const a = i*2.33, size = foe.retreat ? .53+min(1,foe.retreat*2)*1.44 : .22
        const u = (t*.45+i*.46)%1
        cloud.add(0xe1d8cc,x+sin(a)*h*.18,y+h*u*.72,z+cos(a)*h*.16,h*size*.41)
      }
    }
    telegraph(s)
    if (s.rule==='demon') {
      const foe = s.targets[0]
      k.hoop(0xc09d67,p.x+5,height(p.x+5,p.z)+1,p.z,.92,.74,-PI/2)
      if (s.light) {
        k.ray(gold,.13,p.x+5,p.y+1,p.z,foe.x,foe.y+1,foe.z)
        k.ray(gold,.17,p.x+5,p.y+1,p.z,p.x+18,p.y+28,p.z-7)
        k.sigil(foe.x,foe.y+.12,foe.z,1.82,gold,t)
      }
    }
    if (s.pull) hook(s.pull)
    else if (!firstPerson() && !s.away && (siege || s.rule === 'pure')) {
      // Keep the napes in the picture and leave room for the HUD at the top.
      // Preserve manual yaw and pitch relative to the encounter's opening shot.
      const input = Math.asin(camera.getWorldDirection(aim).y) - (siege ? .16 : -.08)
      const r = siege ? 11.8 : 7.28
      const x = player.x + sin(player.yaw)*r, z = player.z + cos(player.yaw)*r
      const y = max(height(x,z)+.78, player.y + (siege?3.75:2.38))
      // Never widen the normal boom through a house, gate pier or deck.
      for (let d = .4; d < r+.39; d += .4) {
        const w = min(1,d/r)
        if (obstructed(player.x+(x-player.x)*w,player.z+(z-player.z)*w,player.y+(y-player.y)*w-.33)) return
      }
      frame('line',x,y,z,player.x,player.y+(siege?4.61:2.61) + r*MathUtils.clamp(input,-.42,.26),player.z,true)
    }
  }
  function end() {
    if (!began) previous = null
    k.end()
    cloud.end()
  }
  function dispose() {
    extra.dispose()
    k.dispose()
    cloud.dispose()
    actors.dispose()
    foes.dispose()
  }
  return { prepare, begin, end, cue, passage, scene: story, field, combat, traverse, cross:extra.cross, dispose }
}
