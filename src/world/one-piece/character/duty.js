import { courtX, barracks } from '../maps/precinct.js'
import { streetProfile } from './routine.js'
import { galleryHeight } from '../maps/steps.js'

const trades = {
  platform: [
    'sailor',
    'platform inspector',
    'stamp',
    'lantern',
    [
      'stamp the first tickets',
      'check the mail sacks',
      'count the return fares',
      'light the signal lamp',
    ],
    'Hear those two short whistles? That’s my cue to meet the mail coach. Last week it brought us a sack of letters with no stamps and perfectly dry seals.',
    'Board the green carriage at the centre of the platform. You can walk the aisle or switch to the exterior view once the doors close.',
  ],
  harbour: [
    'sailor',
    'tide keeper',
    'lookout',
    'read',
    ['check the tide marks', 'signal the express', 'log the swell', 'light the pier lamps'],
    'See the bands on the piles? If the water hides the red stripe, I ring the bell and clear the pier.',
    'Jump off either end to swim. You can climb out at the other pier or circle the falls to Keep Shore.',
  ],
  diver: [
    'carpenter',
    'salvage diver',
    'inspect',
    'splice',
    [
      'check the mooring lines',
      'mend a frayed cable',
      'raise a lost anchor',
      'repair the diving bell',
    ],
    'A silver watch fell between the planks this morning. Three dives later I came back with four watches.',
    'Swim around the end of the tracks to reach open water. Keep clear of the white lip of the falls.',
  ],

  guard: [
    'sailor',
    'gate guard',
    'lookout',
    'read',
    ['check arrivals', 'inspect the gate', 'report to the courthouse', 'relieve the bridge watch'],
    'The light never changes here. We keep the shifts by the station bell.',
    'Follow the broad street through the courthouse. The narrow bridge leads to the tower.',
  ],
  courier: [
    'passenger',
    'dispatch runner',
    'read',
    'stamp',
    [
      'collect the red envelopes',
      'sort the dispatches',
      'deliver a summons',
      'return the court stamp',
    ],
    'Every seal leaves a different mark. Two crossed keys mean I deliver it straight to the bench.',
    'Take the gate on either side of the courtroom. Both lead to the gallery stairs.',
  ],
  porter: [
    'porter',
    'bonded porter',
    'idle',
    'idle',
    ['meet the express', 'count the cases', 'bring up the evidence', 'return the empty crates'],
    'This crate came all the way from the shipyard. If I tip it even a little, it starts ticking.',
    'The straight avenue runs all the way back to the train.',
  ],
  clerk: [
    'passenger',
    'court reporter',
    'write',
    'read',
    ['read the docket', 'take testimony', 'check my shorthand', 'file the minutes'],
    'I can write faster than most people speak. The chief judge still makes me sharpen three pencils before a hearing.',
    'The public doors face each other inside the central arch.',
  ],
  engineer: [
    'carpenter',
    'bridge rigger',
    'splice',
    'inspect',
    ['measure the span', 'splice a guide rope', 'check the bolts', 'inspect the railings'],
    'The trick to tying a knot out here is to work with wet rope. The mist from the falls gets everywhere.',
    'Both stairs behind the courthouse reach the same balcony on this side.',
  ],
  steward: [
    'merchant',
    'mess steward',
    'weigh',
    'drink',
    ['brew the first pot', 'weigh the tea', 'serve the second watch', 'wash the cups'],
    'When the sea wind hits the kitchen, you can smell our orange tea halfway down the street.',
    'Look for the Watch Mess sign above the double doors.',
  ],
  surveyor: [
    'sailor',
    'falls surveyor',
    'lookout',
    'write',
    ['take a bearing', 'measure the spray', 'draw the current', 'compare the tide books'],
    'A bright strip of foam tells me where the current turns. Today the white line goes all the way around.',
    'Walk the gallery to its far end for a second staircase back to the court.',
  ],
}

export function dutyRoster() {
  const list = []
  function post(key, x, z, dx = 0, dz = 0) {
    const [role, job, first, second, tasks, story, tip] = trades[key]
    const index = 2071 + list.length
    const profile = {
      ...streetProfile(405 + list.length, role),
      judicial: true,
      job,
      tasks,
      story,
      tip,
    }
    const g = {
      index,
      profile,
      role: key === 'guard' ? 'watch' : role,
      first,
      second,
      centreX: x,
      centreZ: z,
      dx,
      dz,
      span: Math.hypot(dx, dz),
      phase: index * 2.39,
      speed: 1,
      hold: 0,
      stride: 0,
    }
    advanceDuty(g, 0)
    list.push(g)
  }
  for (const side of [-1, 1]) {
    for (const z of [22, 5, -30, -52, -75, -94, -117, -139, -153, -179, -231, -314]) {
      const patrol = z <= -52 && z >= -139
      post('guard', side * (patrol ? 6.21 : z === -314 ? 4.76 : 3.62), z, 0, patrol ? 6 : 0)
    }
  }
  for (const side of [-1, 1]) {
    post('courier', side * 3.46, -62, 0, 11)
    post('porter', side * 28.5, -85, 0, 26)
    post('clerk', side * 3.92, -123, 0, 9)
    post('steward', side * 3.66, -86, 0, 6)
    post('engineer', side * 49.5, -103, 0, 19)
    post('surveyor', side * 38, -204, side * 11)
    post('engineer', side * 53.2, -202)
    post('clerk', side * 24.15, -151)
  }
  for (const b of barracks) {
    if (!b.walk) continue
    const role = ['surveyor', 'courier', 'steward', 'engineer', 'clerk', 'guard'][b.dept]
    post(role, Math.sign(b.x) * 14.16, b.z, 0, b.dept === 1 || b.dept === 5 ? 4.5 : 0)
  }
  for (const side of [-1, 1]) {
    post('harbour', side * 38, 58.55, side * 4.3)
    post('diver', side * 27.45, 39, 0, 8)
    post('porter', side * 28.1, 68, 0, 4.5)
  }
  // Append to keep existing journal identities stable.
  post('platform', -6.24, 87.61, 1.84)
  return list
}

// Hold the path phase together with the feet when a passer-by stops to talk.
// Integrating distance keeps both directions of the stride continuous on turns.
export function advanceDuty(g, dt, visitor = null, speaker = null) {
  const dx = visitor ? visitor.x - courtX - g.x : Infinity
  const dz = visitor ? visitor.z - g.z : Infinity
  const distance = Math.hypot(dx, dz)
  g.talking = speaker?.profile === g.profile
  const pause = g.talking || distance < 1.62
  g.speed = pause ? 0 : Math.min(1, g.speed + dt * 3)
  const rate = 1.07 + (g.index % 4) * 0.083
  const old = g.phase
  if (g.hold > 0) {
    if (!pause) g.hold = Math.max(0, g.hold - dt)
  } else {
    g.phase += (dt * g.speed * rate) / (g.span || 4)
    // Spend a few seconds inspecting a docket or the horizon. Snap the
    // path phase to the turning point so both feet stay planted.
    if (g.span && Math.floor(old / Math.PI + 0.5) < Math.floor(g.phase / Math.PI + 0.5)) {
      g.phase = (Math.floor(g.phase / Math.PI) + 0.5) * Math.PI + 1e-10
      g.hold = 3 + (g.index % 4) * 0.73
    }
  }
  const offset = Math.sin(g.phase)
  g.x = g.centreX + g.dx * offset
  g.z = g.centreZ + g.dz * offset
  g.y = galleryHeight(g.x, g.z)
  g.stride += (Math.abs(offset - Math.sin(old)) * g.span * Math.PI) / 0.57
  const speed = Math.cos(g.phase)
  g.gait = g.span ? Math.abs(speed) * g.speed : 0
  const turn = Math.max(0, Math.min(1, 0.5 - speed * 3))
  const targetYaw = pause
    ? Math.atan2(dx, dz)
    : g.span
      ? Math.atan2(g.dx, g.dz) + Math.PI * turn * turn * (3 - 2 * turn)
      : -Math.sign(g.x) * 0.79
  if (dt > 0 && Number.isFinite(g.yaw)) {
    const delta = Math.atan2(Math.sin(targetYaw - g.yaw), Math.cos(targetYaw - g.yaw))
    g.yaw += delta * (1 - Math.exp(-dt * 8))
  } else g.yaw = targetYaw
  g.task = g.talking
    ? 'talk'
    : pause
      ? 'idle'
      : g.span && !g.hold
        ? 'walk'
        : offset > 0
          ? g.first
          : g.second
  g.mood = g.talking ? speaker.mood : null
}

// A player returned from fast travel can always move out of an overlap.
export function clearDuty(people, x, z, p) {
  for (const g of people) {
    if(g.offDuty) continue
    const dx = x - courtX - g.x,
      dz = z - g.z
    if (Math.abs(dx) > 0.74 || Math.abs(dz) > 0.74) continue
    const radius = g.role === 'porter' ? 0.73 : 0.56
    const d = dx * dx + dz * dz
    if (d < radius * radius && d < (p.x - courtX - g.x) ** 2 + (p.z - g.z) ** 2) return false
  }
  return true
}

// An inset box fits inside the solid part of each office, including the
// recessed ground floor. Stay conservative for carried crates and tools.
const cores = barracks.map((b) => {
  const recess = b.walk?.depth ?? 0
  return {
    x: b.x + courtX - ((b.walk?.side ?? 0) * recess) / 2,
    z: b.z,
    width: (b.w - recess) * 0.5 - 1.5,
    depth: b.d * 0.5 - 1.5,
  }
})
export function behindOffice(eye, x, z) {
  if (eye.y < 2.54 || eye.y > 9.9) return false
  const dx = x - eye.x,
    dz = z - eye.z,
    len = dx * dx + dz * dz
  if (len < 64) return false
  for (const c of cores) {
    const u = c.x - eye.x,
      v = c.z - eye.z
    const t = (u * dx + v * dz) / len
    if (t > 0 && t < 1 && Math.abs(u - dx * t) < c.width && Math.abs(v - dz * t) < c.depth)
      return true
  }
  return false
}
