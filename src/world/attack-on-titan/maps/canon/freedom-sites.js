// Campaign-only rooms share the island's map coordinates. The staging deck
// keeps a roof, street and underground passage at the same X/Z independent.
const { abs, hypot, max, min, PI } = Math
export const deck = 168
const mark = (x, z, yaw = 0, level = 41) => ({ x, z, level, yaw })
const stage = (set, x, z, area, limit) => ({ ...mark(x, z, 0, deck), set, area, limit })
const office = stage('office', -220, -183, 'Command office', 7)
const council = stage('council', -220, -169, 'Survey Corps headquarters', 8)
const lab = stage('vault', -220, -154, 'Underground laboratory', 15)
const pens = stage('pens', -220, -192, 'The western cells', 18)
const works = stage('works', 260, 37, 'Marley · Containment hall', 18)
const crown = stage('crown', 263, -60, 'Marley · Royal relay', 17)
const spine = stage('spine', 12, 42, 'The Founder · Southern spine', 16)
const sky = stage('paths', -52, 36, 'The Paths', 21)
const pit = stage('array', 190, -24, 'Central transmutation chamber', 19)
const beach = mark(-222, 288)
const gate = mark(-220, -69, PI)
export const stations = [0, 18, 36]
export const futureSites = {
  relief: gate, audience: office, doubts: mark(-220,-119), casework: mark(-220,-125),
  pursuit: mark(-220,-123,0,4.03), impostor: lab, envy: lab, archive: lab, disclosure: council,
  warriors: pens, recognition: pens, laboratory: works, bloodline: crown,
  mutiny: gate, wrath: mark(-220,-68), dispatch: office, alliance: council,
  reports: council, reunion: council, lastWarning: sky, waking: council,
  onslaught: spine, symbols: spine, sever: spine,
  thresholdPaths: { ...spine, z: spine.z - 36 }, beyond: sky, pride: sky,
  futureChoice: sky, ascension: pit, father: pit, lastStand: pit, sendBack: pit,
  claim: pit, firstRing: pit, decision: sky, shore: beach, departure: beach, onward: beach,
}
const task = (p, title, area, details = '') => ({ ...p, title, area, details })
export const futureTasks = {
  trostExit: task(mark(-215,-76), 'Explore Trost', 'Leave the story here. Resume from the title screen.'),
  cadets: task(mark(-216,-118), 'The Missing Cadets', 'Rose Avenue · duty roster',
    'Both entries use the same ink. Reiner and Bertholdt were removed from the duty roster the night before their patrol went missing.'),
  research: task(mark(-224,-168), 'The Forbidden Research', 'Survey archive · sealed crate',
    'Three inquiries into the white soldiers. Each was closed on Voss’s orders, before Hange could interview a single witness.'),
  markings: task(mark(-220,-142,0,4.03), 'Beneath the Walls', 'Underground City · follow the engraved pipes',
    'An alchemical circuit is cut into the paving. Its copper lines lead from the wall to a chamber beneath the city.'),
  orders: task(mark(-220,-192), 'The Commander’s Orders', 'North avenue · courier’s satchel',
    'The seal matches Voss’s private mail. He authorised shipments of glass cylinders to three facilities, including one across the strait.'),
  lantern: task(mark(-220,-129,0,4.03), 'Follow Annie', 'Keep her in sight past the lamp'),
  stairwell: task(mark(-220,-140,0,4.03), 'Watch the side passage', 'Follow the bootprints through the arches'),
  sealDoor: task(mark(-220,-152,0,4.03), 'Check the hidden door', 'Annie has gone through the marked wall'),
  archive: task({ ...lab, z:lab.z-4 }, 'Recover the register', 'Search the lectern behind the broken seal'),
  dispatch: task({ ...office, z:office.z-1.4 }, 'Open the dispatch case', 'Take the reports addressed to Eren'),
  sendBack: task({ ...pit, z:pit.z-2.45 }, 'Dimensional Recall', 'Return Father and the three weakened Homunculi'),
  claim: task({ ...pit, z:pit.z-2.45 }, 'Take the ring', 'The first Dimensional Ring is free'),
  departure: task(mark(-222,282), 'Cross the rift', 'Say goodbye to the Alliance'),
  onward: task(mark(-222,288), 'Explore the coast', 'Chapter V complete · return to free roam'),
}
export const futureCrew = {
  relief: ['mc','armin','voss','soldier','annie','messenger'],
  audience: ['mc','voss'], doubts: ['mc','hange'], casework: ['hange'],
  pursuit: ['annie'], impostor: ['mc','annie','envy'], envy: ['annie','envy','hange','levi'],
  archive: ['mc'], disclosure: ['mc','hange','levi','armin','mikasa'],
  warriors: ['levi','annie','reiner','bertholdt'], recognition: ['mc','annie','reiner','bertholdt'],
  laboratory: ['mikasa','pieck','porco','lara'], bloodline: ['levi','zeke'],
  mutiny: ['mc','levi','hange','voss','soldier','messenger','mikasa'],
  wrath: ['levi','voss'], dispatch: ['levi'], alliance: ['mc','hange','zeke','armin'],
  reports: ['mc','hange','armin','levi','mikasa'],
  reunion: ['mc','armin','reiner','bertholdt','jean','annie','levi','mikasa','pieck','porco','lara','zeke'],
  lastWarning: ['eren','armin','mikasa'], waking: ['mc','armin','mikasa'],
  onslaught: ['levi','mikasa','pieck','lara','zeke','porco'], symbols: ['mc','hange'],
  sever: ['levi','mikasa','zeke','porco','lara','bertholdt','pieck'],
  thresholdPaths: ['mc','zeke','mikasa'], beyond: ['mc','pride','eren'],
  pride: ['eren','pride'], futureChoice: ['mc','eren','armin','mikasa'],
  ascension: ['mc','father','eren','armin','hange'], father: ['father','levi','mikasa','eren'],
  lastStand: ['mc','father'], sendBack: ['father','envy','pride','voss'],
  claim: ['levi','mikasa'], firstRing: ['mc'], decision: ['eren','mikasa','armin'],
  shore: ['mc','annie','armin','levi','mikasa','hange','reiner','eren','soldier'],
  departure: ['annie','armin','levi','mikasa','eren','soldier'], onward: ['hange'],
}

// Collide with the same thresholds used by the stage builder. There is no
// substitute terrain on the free-roam map or during open investigation.
export function setWall(p, x, z, pad) {
  const dx = abs(x-p.x), dz = abs(z-p.z)
  if (p.set==='office'||p.set==='council') {
    return dx+pad>=p.limit-.25 || dz+pad>=p.limit-.25 || (dx<2.07+pad && abs(z-p.z+2.01)<.65+pad)
  }
  if (p.set==='spine') {
    const along = spine.z-z
    return dx+pad>9.25 || along < -11+pad || along > 47-pad
  }
  if (p.set==='vault' && dx<1.1+pad && abs(z-p.z+4.52)<.5+pad) return true
  return hypot(dx,dz)+pad>p.limit
}
export function stageTerrain(world, data, getChapter) {
  const room = () => futureSites[data.id]
  return {
    ...world,
    floor: (x,z,y) => room()?.set ? deck : world.floor(x,z,y),
    water: (x,z,y) => room()?.set ? -Infinity : world.water(x,z,y),
    obstacle(x,z,pad,y) {
      const p = room()
      if (p?.set) return setWall(p,x,z,pad) ? deck+15 : deck
      return max(world.obstacle(x,z,pad,y), getChapter()?.support(x,z,y,pad) ?? -Infinity)
    },
    ceiling(x,z,y) {
      const p = room()
      if (p?.set) return ['office','council'].includes(p.set) ? deck+5.6 : Infinity
      return min(world.ceiling?.(x,z,y) ?? Infinity, getChapter()?.cover(x,z,y) ?? Infinity)
    },
  }
}
