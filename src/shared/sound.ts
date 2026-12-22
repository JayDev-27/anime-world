import { random } from './math.js'

// One user-activated mixer for the whole document, including gate transfers.
// Realm loops route through their own gain so turning off wind never mutes the
// menu, the whistle or the next realm. No audio files or autoplay required.
type Bus = { context: AudioContext; output: GainNode }
let bus: Bus | undefined
let noise: AudioBuffer | undefined
let volume = 0
let lastContact = -1,
  lastCue = -1

export function setVolume(value: number) {
  volume = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) / 100 : 0
  if (!bus) return
  const { context, output } = bus
  const t = context.currentTime
  output.gain.cancelScheduledValues(t)
  if (volume === 0) output.gain.setValueAtTime(0, t)
  else output.gain.setTargetAtTime(volume, t, 0.013)
}

export function gameSound() {
  return volume > 0 ? bus : undefined
}

function unlock() {
  if (!volume || !window.AudioContext || document.hidden) return
  try {
    if (!bus) {
      const context = new AudioContext()
      const output = context.createGain()
      output.gain.value = volume
      output.connect(context.destination)
      bus = { context, output }
    }
    if (bus.context.state === 'suspended') void bus.context.resume().catch(() => {})
  } catch {
    // A blocked or unavailable audio device must leave all controls usable.
  }
}

function silence() {
  if (bus?.context.state === 'running') void bus.context.suspend().catch(() => {})
}

export function installSound() {
  const activate = (event: Event) => {
    if (event.isTrusted) unlock()
  }
  for (const event of ['keydown', 'pointerdown', 'pointerup'])
    window.addEventListener(event, activate, true)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silence()
    else if (bus) unlock()
  })
  window.addEventListener('pagehide', (e) => {
    if (e.persisted) {
      silence()
      return
    }
    if (bus) void bus.context.close().catch(() => {})
    bus = undefined
    noise = undefined
  })
  document.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element) || !event.isTrusted) return
      const item = event.target.closest('button:enabled,a[href]')
      if (!item?.closest('#choose,#companion,#preferences,#photo-studio,#atlas,#realm-controls'))
        return
      if (item.matches('[data-gate],#gate-start,#replay')) return
      const active = gameSound()
      if (!active) return
      const now = active.context.currentTime
      if (now - lastCue < 0.085) return
      lastCue = now
      const back = item.matches('[aria-label^="Back" i],[aria-label^="Close" i],#realms-back')
      bell(active, back ? [554.37, 415.3] : [659.25, 987.77], 0.014, 0.16, 0.036)
    },
    true,
  )
}

export function bell(
  { context, output }: Bus,
  notes: number[],
  level: number,
  length: number,
  step: number,
) {
  const now = context.currentTime
  for (const [i, hz] of notes.entries()) {
    const t = now + i * step
    const voice = context.createOscillator(),
      env = context.createGain()
    voice.frequency.value = hz
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(level / (1 + 0.23 * i), t + 0.009)
    env.gain.exponentialRampToValueAtTime(0.00001, t + length)
    voice.connect(env).connect(output)
    voice.start(t)
    voice.stop(t + length + 0.01)
  }
}

const surfaces = {
  grass: [1400, 0.17, 0.042],
  earth: [580, 0.1, 0.062],
  sand: [1050, 0.14, 0.046],
  stone: [850, 0.086, 0.092],
  metal: [2120, 0.14, 0.075],
  water: [2400, 0.23, 0.053],
  wood: [465, 0.11, 0.085],
} as const

/** The sound and visual effects share the very same contact events. */
export function footfall(surface: keyof typeof surfaces, strength: number, impact = false) {
  const audio = gameSound()
  if (!audio || audio.context.state !== 'running') return
  const { context, output } = audio
  const t = context.currentTime
  if (t - lastContact < (impact ? 0.07 : 0.165)) return
  lastContact = t
  if (!noise) {
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate)
    const data = noise.getChannelData(0),
      next = random(881211)
    for (let i = 0; i < data.length; i++) data[i] = next() * 2 - 1
  }
  const [pitch, tail, loudness] = surfaces[surface]
  const length = tail * (impact ? 1.68 : 1)
  const peak = loudness * (impact ? 1.8 : 1) * strength
  const filter = context.createBiquadFilter(),
    env = context.createGain()
  filter.type = surface === 'water' ? 'bandpass' : 'lowpass'
  filter.frequency.setValueAtTime(pitch * (0.97 + 0.17 * Math.sin(t * 9)), t)
  filter.frequency.exponentialRampToValueAtTime(surface === 'water' ? 520 : 146, t + length)
  filter.Q.value = surface === 'metal' ? 3.5 : 0.65
  const source = context.createBufferSource()
  source.buffer = noise
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(peak, t + 0.006)
  env.gain.exponentialRampToValueAtTime(0.00001, t + length)
  source.connect(filter).connect(env).connect(output)
  source.start(t, t % 0.5, length)
  if (impact || surface === 'wood') {
    const hz = surface === 'metal' ? 1174.66 : surface === 'wood' ? 137 : 79
    bell(audio, [hz, hz * 1.51], impact ? 0.036 : 0.009, length * 1.2, 0.008)
  }
}
