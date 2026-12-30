import { rescueTeams } from '../../../../story/canon/route.js'
import { stations } from './freedom-sites.js'

// One group per operation. Each has a different controller. Their occupants
// never enter the attack list and the tethers are cut only after a stagger.
export const operations = {
  envy: [['disguise'], ['chimera']],
  warriors: [['female','armored','colossal']],
  laboratory: [['carrier','claw','hammer']],
  bloodline: [['royal']],
  wrath: [['voss']],
  onslaught: [['echo','echo']],
  sever: [['echo'],['echo','echo'],['echo']],
  pride: [['specter','specter'],['specter','specter','specter']],
  father: [['shell','shell','barrier'],['sentinel','reserve','reserve'],['father'],['shield']],
}
const { hypot, sin, cos, min, max, abs } = Math
const distance = (a,b) => hypot(a.x-b.x,a.z-b.z)
const dec = (n,dt) => max(0,n-dt)
const titles = {
  envy: ['Envy  ·  Borrowed faces','Envy  ·  Unmasked'],
  warriors: ['The Lost Warriors'], laboratory:['The Marleyan Facility'], bloodline:['The Royal Connection'],
  wrath:['Wrath  ·  The Ultimate Eye'], onslaught:['Warriors of the past'],
  sever:['Pelvic seal','Spinal seal','Crown seal'], pride:['Pride  ·  Shadow sentries','Pride  ·  The last link'],
  father:['Father  ·  The Alchemist','Father  ·  The Stolen Power','Father  ·  The False God','Father  ·  The Final Strike'],
}
// Named opponents, height, resistance, approach speed, warning, impact.
const forms = {
  disguise:['Impostor',1.69,72,2.7,'False strike',12],
  chimera:['Envy',5.7,131,2.4,'Claw rush',16],
  female:['Annie',14,55,1.6,'Heel sweep',11],
  armored:['Reiner',15,65,1.2,'Armoured fist',13],
  colossal:['Bertholdt',15.8,58,.7,'Steam field',14],
  carrier:['Pieck',4.2,59,2.7,'Supply ram',10],
  claw:['Porco',5.8,50,3.1,'Jaw rush',12],
  hammer:['Lara Tybur',9.4,60,1.4,'Rising spikes',14],
  royal:['Zeke',11.2,116,.75,'Rock barrage',15],
  voss:['Wrath',1.84,145,5.6,'Cross cut',13],
  echo:['Replica',6.3,64,2.01,'Bone sweep',13],
  specter:['Shadow',2.41,47,2.7,'Bind Eren',14],
  shell:['Mannequin',1.96,47,2.3,'Spearhead',8],
  barrier:['Alchemical wall',3.2,64,0,'Stone lance',10],
  sentinel:['Construct',10.1,180,1.26,'Shatter',17],
  reserve:['Stone',2.16,54,0,'Red flare',10],
  father:['Father',1.88,124,1.45,'Dimensional fracture',19],
  shield:['Last bastion',4.6,72,0,'Last surge',16],
}
export const opponents = Object.fromEntries(Object.entries(forms).map(([id,form]) => {
  const [title,height,hp,speed,attack,damage] = form
  const radius = id==='voss'?1.24:height>=5?2.83:2.05
  return [id,{title,height,hp,speed,attack,damage,radius}]
}))
const guide = {
  envy: 'Use Bookmark to see through the borrowed faces. Attack the marked body.',
  warriors: 'Overload the shared lock with a power, then cut the three harnesses.',
  laboratory: 'Reverse the moving current. Free the Warriors before it recharges.',
  bloodline: 'Reflect a volley into the royal seal, then free Zeke.',
  wrath: 'Let Levi draw the Eye during a wind-up. Counter with close strikes.',
  onslaught: 'Protect the Alliance. Use Bookmark on a replica and attack. Eren must live.',
  sever: 'Defeat the replicas, then sever the glowing anchor. Leave Eren alive.',
  pride: 'Break the shadows and ward Eren until the Alliance cuts the outside anchors.',
}
const finalGoals = [
  'Break the advancing soldiers and their alchemical wall. Levi and Mikasa cover you.',
  'Break both stone reserves while the Alliance holds the construct.',
  'Evade the ring’s pulses. Strike Father while the ring is unstable.',
  'Help the nine break the final shield. Separate Father from the ring.',
]
const roles = ['Reiner blocks the charge','Annie breaks the line','Bertholdt clears the ridge',
  'Lara braces the spine','Pieck brings supplies','Porco flanks the echoes','Zeke covers the crossing']

export function operation(id, origin, floor, signal = () => {}) {
  const waves = operations[id]
  const people = rescueTeams[id]
  const state = {
    id, phase:0, rule:id, hp:100, guard:100, age:0, phaseTime:0,
    name:'', goal:'', message:'', action:'', heading:'', open:0, mark:0, delay:0,
    warnings:[], targets:[], saved:[], away:false, failed:false, won:false,
    control:!!people, charge:0, ward:0, linked:0, outside:0, insight:0,
    ally:'', allyClock:0, shift:0, flash:null, pull:null, cut:false,
    station:{...origin}, player:origin, nextStation:false,
  }
  const s = state
  function prepare() {
    s.name = titles[id][s.phase]
    s.goal = id==='father' ? finalGoals[s.phase] :
      id==='envy' && s.phase ? 'Envy has dropped the disguise. Drive the creature out of the vault.' : guide[id]
    s.phaseTime = s.delay = s.open = s.insight = s.mark = 0
    s.nextStation = false
    s.warnings.length = 0
    s.action = s.message = ''
    s.flash = null
    const group = waves[s.phase]
    if (id==='sever') s.station.z = origin.z - stations[s.phase]
    s.targets = group.map((kind,i) => {
      const {title,height,hp,speed,attack,damage,radius} = opponents[kind]
      let x = origin.x+(i-(group.length-1)*.5)*(people ? 5.9 : 3.4)
      let z = s.station.z-(height>7?5.4:3.6)
      if (kind==='reserve') { x = origin.x+(i===1?-3:3); z = origin.z-2.5 }
      if (kind==='barrier' || kind==='sentinel') { x = origin.x; z = origin.z-6 }
      return { id:kind,index:i,title,x,y:floor(x,z,origin.level),z,hp,max:hp,height,speed,
        attack,damage,radius,yaw:0,cool:(id==='wrath'?1.1:2.72) + i*1.18,wind:0,hurt:0,swing:0,open:0,
        recovering:0,retreat:0,gait:0,moving:false,broken:0,captive:people?.[i] }
    })
  }
  prepare()
  const playing = () => !(s.failed || s.won || s.away || s.delay || s.pull)
  const active = t => t.hp>0 && !t.open
  const combatants = t => active(t) && !(t.id==='sentinel' || t.id==='shield' && s.phaseTime<2.7)
  function target(p, range, yaw) {
    if (!playing()) return
    let best, score = Infinity
    for (const t of s.targets) {
      if (!combatants(t)) continue
      const d=distance(t,p)
      const gaze=(sin(yaw)*(t.x-p.x)+cos(yaw)*(t.z-p.z))/max(.01,d)
      const cost=d-gaze*2.2
      if (d>range+(t.height>4?1.4:.25) || cost>=score || d>3.3 && gaze<-.2) continue
      score=cost
      best=t
    }
    return best
  }
  function cancel(t) {
    t.wind = 0
    t.cool = id==='wrath' ? 1.8 : 3.6
    for (const w of s.warnings) if(w.foe===t) w.canceled = true
  }
  function hit(t,n) {
    t.hp = max(people?1:0,t.hp-n)
    t.hurt = .23
    signal('hit')
    if (!t.hp || people && t.hp===1) {
      cancel(t)
      if (people) { t.open=1; signal('expose') }
    }
  }
  function strike(point, radius, slot) {
    if (!playing()) return 0
    let hits=0
    for (const t of s.targets) {
      if (!combatants(t) || distance(t,point)>radius+(t.height>4?1:.24)) continue
      hits++
      if (s.control) {
        if (id==='warriors') s.charge=min(1,s.charge+(slot?1:.34))
        signal('miss')
        continue
      }
      if ((t.id==='disguise' || t.id==='voss'||t.id==='father') && !s.insight) {
        if (t.id==='voss') t.cool=min(t.cool,.18)
        signal('miss')
        continue
      }
      const base=[17,28,32,34,40][slot] ?? 17
      if (t.id==='voss' && slot>0 && distance(t,s.player)>3.6) { signal('miss'); continue }
      hit(t, t.id==='voss' && !slot ? 29 : s.insight && id==='onslaught' ? base*2 : base)
    }
    return hits
  }
  function finish() {
    if (s.delay) return
    s.delay = 1.05
    s.action = ''
    s.warnings.length = 0
    signal('light')
  }
  function action(p) {
    if (!playing()) return null
    const exposed = s.targets.find(t=>t.open && t.hp && distance(t,p)<23)
    if (exposed) return ['release','Cut harness · '+exposed.title,exposed]
    if (s.control) {
      if (id==='warriors' && s.charge) return s.charge>=1 ? ['break','Break the common seal'] : null
      if (id==='laboratory') return ['invert','Reverse the current']
      if (id==='bloodline' && s.warnings.some(w=>!w.canceled)) return ['return','Deflect volley']
    }
    if (id==='envy' && !s.phase && !s.insight) return ['reveal','Bookmark · Reveal Envy']
    if (id==='wrath' && !s.insight && s.warnings.some(w=>!w.canceled)) return ['flank','Levi · Draw the Eye']
    if (id==='onslaught' && !s.insight) return ['spot','Bookmark · Counter']
    if (id==='pride' && !s.ward && s.warnings.some(w=>!w.canceled)) return ['ward','Protect Eren']
    if (s.targets.every(t=>!t.hp)) {
      if (id==='sever') return ['anchor',s.phase===2?'Cut the crown seal':'Sever and grapple onward']
      if (id==='father' && s.phase===3 && !s.cut) return ['separate','Separate the ring']
    }
    return null
  }
  function grapple(p) {
    const choice=action(p)
    if (!choice) return false
    const [task,,t] = choice
    s.action=''
    if (task==='release' || task==='anchor') {
      const between=task==='anchor' && s.phase<2
      s.pull={ age:0, from:{...p}, t, between, task, struck:false }
      s.warnings.length=0
      for(const foe of s.targets) cancel(foe)
      signal('hook')
    } else if(task==='separate') {
      s.cut=true
      finish()
    } else if(task==='ward') {
      s.ward=4.2
      signal('light')
    } else if (s.control) {
      s.control=false
      if (task==='invert') s.linked=12
      if (task==='return') hit(s.targets[0],38)
      for (const foe of s.targets) cancel(foe)
      signal('slash')
    } else {
      s.insight = task==='flank' ? 2.42 : task==='reveal' ? 5.34 : 4.6
      for (const foe of s.targets) cancel(foe)
      signal('expose')
    }
    return true
  }
  function pull(dt) {
    const a=s.pull
    a.age+=dt
    if (!a.struck && a.age>=.69) {
      a.struck=true
      if (a.t) {
        a.t.hp=a.t.open=0
        s.saved.push(a.t.captive)
      }
      signal('slash')
    }
    if(a.age<1.44) return
    s.pull=null
    if (a.between) {
      s.phase++
      prepare()
      s.nextStation=true
    } else if (s.targets.every(t=>!t.hp)) finish()
  }

  function warning(t,p) {
    const duel = id==='wrath'
    const guard = id==='pride' || (id==='onslaught'||id==='sever') && t.index===1
    const duration=duel?.96:t.id==='father'?1.22:1.85
    const x=guard ? s.station.x : p.x
    const z=guard ? s.station.z+(id==='pride'?-5:3) : p.z
    s.warnings.push({foe:t, x, y:floor(x,z,origin.level), z, duration, skill:t.attack,
      age:0, r:t.radius, guard, canceled:false})
    t.wind=.001
  }
  function update(t,p,dt) {
    t.moving=false
    if (!t.hp) { t.retreat+=dt; return }
    for(const k of ['hurt','swing','recovering']) t[k]=dec(t[k],dt)
    if (t.open || t.wind || t.recovering || t.id==='voss'&&s.insight) return
    const d=distance(t,p)
    t.yaw=Math.atan2(p.x-t.x,p.z-t.z)
    const reach= t.height>11 ? 5.3 : t.height>4 ? 3.12 : 1.53
    const speed = t.id==='voss' && t.cool<.42 ? 9.6 : t.speed
    const step=min(speed*dt,max(0,d-reach))
    if(step && !t.hurt && t.id!=='specter') {
      const x=t.x+sin(t.yaw)*step, z=t.z+cos(t.yaw)*step
      const buffer = t.height>9?4.6:t.height>4?2.62:1.4
      if (!s.targets.some(a=>a!==t && a.hp && hypot(x-a.x,z-a.z)<buffer)) {
        t.x=x; t.z=z; t.y=floor(x,z,origin.level); t.gait+=step; t.moving=true
      }
    }
    t.cool-=dt
    if (t.cool<=0 && (t.id!=='voss'||d<=2.75)) warning(t,p)
  }
  function resolve(w,p,dt) {
    if (w.canceled || !active(w.foe)) return false
    const t=w.foe
    w.age+=dt
    t.wind=min(1,w.age/w.duration)
    if (w.age<w.duration) return true
    t.wind=0
    t.swing=.45; t.recovering=id==='wrath'?.38:.82
    t.cool=id==='wrath'?1.1:t.id==='father'?1.43:3.61
    const intercept=s.ward>0 || s.ally===roles[0]
    const contact=!intercept && distance(w,p)<w.r && p.y<w.y+1.14
    if (w.guard && !intercept) s.guard=max(0,s.guard-t.damage)
    if (contact) s.hp=max(0,s.hp-t.damage)
    if (id==='wrath' && !contact) s.insight=1.35
    s.flash={...w,age:0}
    signal(contact || w.guard&&!intercept ? 'hurt' : 'miss')
    s.failed=!s.hp||!s.guard
    return false
  }
  function alliance(dt) {
    if (!['onslaught','sever','father'].includes(id)) return
    const before=s.ally
    s.allyClock+=dt
    const index=Math.floor(s.allyClock/2.72)%roles.length
    s.ally=roles[index]
    if(before===s.ally) return
    if(index===4) s.hp=min(100,s.hp+17)
    if(index===3) s.guard=min(100,s.guard+18)
    if(index===2) for (const t of s.targets) cancel(t)
    if(index===1 || index===5 || index===6) {
      const t=s.targets.find(t=>active(t) && ['shell','echo','sentinel'].includes(t.id))
      if(t) hit(t,min(t.hp-1,12))
    }
  }
  function hud(p) {
    const available=action(p)
    s.action=available?.[1] ?? ''
    const w=s.warnings.find(w=>!w.canceled)
    s.mark=s.open=s.insight||s.ward||(available?1:0)
    const g=s.targets.filter(t=>t.hp)
    const time=n=>n.toFixed(1)+' s'
    const progress=g.map(t=>t.title+' '+Math.ceil(t.hp)).join('  /  ')
    s.heading=people ? 'Rescued  ·  '+s.saved.length+' / '+people.length :
      id==='pride' ? 'Eren '+s.guard+'%  ·  Outer anchors '+s.outside+' / 3' :
      id==='sever' ? 'Eren  ·  '+(s.phase+Number(!!s.pull?.struck||!!s.delay))+' / 3 seals cut' :
      id==='onslaught' ? 'Alliance  ·  '+s.guard+'% safe' :
      id==='father' ? ['I','II','III','IV'][s.phase]+'  /  IV  ·  '+s.ally : undefined
    const timeLeft=w ? time(max(0,w.duration-w.age)) : ''
    s.message = s.insight ? (id==='father'?'Unstable':id==='wrath'?'Eye diverted':'Marked')+'  ·  '+time(s.insight) :
      w ? w.skill+'  ·  '+timeLeft :
      id==='laboratory' && s.linked ? 'Current reversed  ·  '+time(s.linked) :
      s.control ? id==='warriors' ? 'Seal charge  ·  '+Math.round(s.charge*100)+'%' :
        id==='bloodline' ? 'Wait for Zeke’s volley' : 'The regulator is live' :
        s.ward ? 'Ward  ·  '+time(s.ward) :
        id==='pride' && !g.length ? 'Hold the breach for the Alliance' :
        id==='father' && s.phase===2 ? 'Ring charging  ·  '+time(max(0,3.4-s.phaseTime%6.2)) :
        id==='father' && s.phase===3 && s.phaseTime<2.7 ? 'Eren is breaking the outer wall' :
        s.ally && id!=='father' ? s.ally : progress
  }
  function step(dt,p) {
    if (s.failed||s.won) return
    s.player=p
    s.away = !s.pull && (distance(p,s.station)>(id==='wrath'?10.4:13.6)||abs(p.y-origin.y)>6)
    if (s.away) return
    s.age+=dt
    s.phaseTime+=dt
    if (s.flash && (s.flash.age+=dt)>.44) s.flash=null
    if (s.pull) { pull(dt); return }
    if (s.delay) {
      s.delay=dec(s.delay,dt)
      for(const t of s.targets) t.retreat+=dt
      if(!s.delay) {
        if (s.phase===waves.length-1) s.won=true
        else { s.phase++; prepare() }
      }
      return
    }
    s.ward=dec(s.ward,dt)
    s.insight=dec(s.insight,dt)
    if(id==='envy' && !s.insight) s.shift=Math.floor(s.age/1.82)%3
    if (s.linked) {
      s.linked=dec(s.linked,dt)
      if (!s.linked) s.control=s.targets.some(active)
    }
    if (id==='father' && s.phase===2) {
      // Casting the ring consumes the reserve. Only the exposed intervals
      // accept a hit. The player has to survive at least the initial surge.
      const t=s.targets[0], phase=s.phaseTime%6.2
      s.insight=phase>=3.4?6.2-phase:0
      if (t.hp) t.hp=max(1,t.hp-dt*(s.insight?0:3.7))
    }
    if (id==='pride') s.outside=min(3,Math.floor(s.age/4.4))
    alliance(dt)
    for(const t of s.targets) update(t,p,dt)
    if (s.warnings.length) s.warnings=s.warnings.filter(w=>resolve(w,p,dt))
    if (!s.targets.some(t=>t.hp) || (id==='father' && s.phase===1 && !s.targets.some(t=>t.id==='reserve' && t.hp))) {
      if (id==='sever' || id==='father' && s.phase===3 ||
        id==='pride' && s.phase===1 && s.outside<3) return hud(p)
      finish()
    }
    hud(p)
  }
  return { state:s, step, target, strike, grapple }
}
