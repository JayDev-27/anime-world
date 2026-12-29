import { random } from './math.js'
import { variants } from './foley.js'

// One user-activated mixer for the whole document, including gate transfers.
// Realm loops route through their own gain so turning off wind never mutes the
// menu, the whistle or the next realm. No audio files or autoplay required.
type Bus = { context: AudioContext; output: GainNode }
let bus: Bus | undefined
// Opening the audio device can take half a second. It happens behind the
// loading screen. Nothing plays on it before the player presses something.
let waiting: AudioContext | undefined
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
      const context = waiting ?? new AudioContext()
      waiting = undefined
      const output = context.createGain()
      output.gain.value = volume
      // Holds a splash over several footsteps below clipping.
      const limiter = context.createDynamicsCompressor()
      limiter.threshold.value = -9
      limiter.ratio.value = 8
      limiter.attack.value = 0.002
      limiter.release.value = 0.12
      output.connect(limiter).connect(context.destination)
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
  stock()
  try {
    if (volume && window.AudioContext) waiting ??= new AudioContext()
  } catch {
    // The first press tries again.
  }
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
    void waiting?.close().catch(() => {})
    bus = waiting = undefined
    last = {}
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

// How loud each kind of sound sits under the music of the realm.
const levels: Record<string, number> = {
  step: 0.2,
  land: 0.38,
  jump: 0.15,
  cloth: 0.05,
  splash: 0.62,
  stroke: 0.24,
  climb: 0.36,
  door: 0.3,
  switch: 0.2,
  whoosh: 0.2,
  slash: 0.22,
  punch: 0.34,
  boom: 0.55,
  zap: 0.3,
  birds: 0.2,
  thunder: 0.6,
  blaze: 0.36,
  gather: 0.2,
  chime: 0.17,
  crystal: 0.24,
  rumble: 0.45,
  poof: 0.28,
  wings: 0.24,
  wire: 0.24,
  snap: 0.26,
  transmute: 0.28,
  ringsteel: 0.22,
  report: 0.24,
  recoil: 0.2,
  chainsaw: 0.23,
  pressure: 0.32,
  pulse: 0.26,
}
type Surface = 'grass' | 'earth' | 'sand' | 'stone' | 'metal' | 'water' | 'wood'
type Mix = { gain?: number; pan?: number; rate?: number; indoors?: boolean }
let room: { context: AudioContext; send: GainNode } | undefined

// Every recording is made once per document, on a worker. A sound asked for in
// the first moments stays silent instead of holding up the frame.
const rate = 48000
const shelf = new Map<string, Float32Array<ArrayBuffer> | AudioBuffer>()
let studio: Worker | undefined
function stock() {
  if (studio) return
  studio = new Worker(new URL('./foley-worker.js', import.meta.url), { type: 'module' })
  studio.onmessage = ({ data }) => shelf.set(data.name + data.variant, data.samples)
  studio.onerror = (event) => console.warn('Sound effects unavailable', event.message)
  studio.postMessage(rate)
}
function take({ context }: Bus, name: string, variant: number) {
  // Fall back to whichever version is finished.
  let id = name + variant
  for (let v = 0; v < variants && !shelf.has(id); v++) id = name + v
  const made = shelf.get(id)
  if (!(made instanceof Float32Array)) return made
  const buffer = context.createBuffer(1, made.length, rate)
  buffer.copyToChannel(made, 0)
  shelf.set(id, buffer)
  return buffer
}
// Interiors answer with a short room. Streets stay almost dry.
function reverb({ context, output }: Bus) {
  if (room?.context === context) return room.send
  const length = Math.floor(context.sampleRate * 0.55)
  const tail = context.createBuffer(2, length, context.sampleRate)
  for (const side of [0, 1]) {
    const data = tail.getChannelData(side),
      next = random(4401 + side)
    for (let i = 0; i < length; i++) data[i] = (next() * 2 - 1) * (1 - i / length) ** 4
  }
  const send = context.createGain(),
    hall = context.createConvolver(),
    dull = context.createBiquadFilter()
  hall.buffer = tail
  dull.type = 'lowpass'
  dull.frequency.value = 3200
  send.connect(dull).connect(hall).connect(output)
  room = { context, send }
  return send
}

let last: Record<string, number> = {}
export function foley(name: string, { gain = 1, pan = 0, rate: speed = 1, indoors = false }: Mix = {}) {
  const audio = gameSound()
  if (!audio || audio.context.state !== 'running') return
  const { context, output } = audio
  // Never play the same recording twice in a row.
  const pick = ((last[name] ?? 0) + 1 + Math.floor(Math.random() * (variants - 1))) % variants
  last[name] = pick
  const buffer = take(audio, name, pick)
  if (!buffer) return
  const source = context.createBufferSource(),
    level = context.createGain(),
    place = context.createStereoPanner(),
    wet = context.createGain()
  source.buffer = buffer
  source.playbackRate.value = speed * (0.95 + Math.random() * 0.1)
  level.gain.value = levels[name.split('-')[0]] * gain * (0.88 + Math.random() * 0.2)
  place.pan.value = pan
  wet.gain.value = indoors ? 0.3 : 0.05
  source.connect(level).connect(place).connect(output)
  level.connect(wet).connect(reverb(audio))
  source.onended = () => {
    for (const node of [source, level, place, wet]) node.disconnect()
  }
  source.start()
}

/** The sound and visual effects share the very same contact events. */
export function footfall(surface: Surface, strength: number, impact = false, mix: Mix = {}) {
  const audio = gameSound()
  if (!audio) return
  const t = audio.context.currentTime
  if (t - lastContact < (impact ? 0.07 : 0.11)) return
  lastContact = t
  foley((impact ? 'land-' : 'step-') + surface, { ...mix, gain: strength * (mix.gain ?? 1) })
}
