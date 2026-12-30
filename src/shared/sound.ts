import { random } from './math.js'
import { surfaces, variants } from './foley.js'

import { createScore } from './realm-music.js'

// One user-activated device persists through gate transfers.
type Bus = { context: AudioContext; output: GainNode }
type Mixer = Bus & { music: GainNode; score: ReturnType<typeof createScore> }
type MixSettings = {
  musicVolume?: number
  effectsVolume?: number
  footstepVolume?: number
  muteMusic?: boolean
  muteEffects?: boolean
}
let bus: Mixer | undefined
let waiting: AudioContext | undefined
let effects = 0, music = 0, steps = 1
let destination = ''
let lastContact = -1,
  lastCue = -1

function ratio(value: number) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) / 100 : 0
}

function adjust(node: GainNode, amount: number) {
  const t = node.context.currentTime
  node.gain.cancelScheduledValues(t)
  if (amount === 0) node.gain.setValueAtTime(0, t)
  else node.gain.setTargetAtTime(amount, t, 0.013)
}

export function playRealmMusic(id: string) {
  if (!music && id !== destination) bus?.score.clear()
  destination = id
  if (music && bus) void bus.score.play(id)
}

export function setVolume(value: number, mix: MixSettings = {}) {
  const master = ratio(value)
  const wasSilent = !music
  effects = mix.muteEffects ? 0 : master * ratio(mix.effectsVolume ?? 100)
  music = mix.muteMusic ? 0 : master * ratio(mix.musicVolume ?? 35)
  steps = ratio(mix.footstepVolume ?? 80)
  if (!bus) return
  adjust(bus.output, effects)
  adjust(bus.music, music)
  if (wasSilent && music && destination) void bus.score.play(destination)
}

export function gameSound() {
  return effects > 0 ? bus : undefined
}

function unlock() {
  if (!window.AudioContext || document.hidden) return
  try {
    if (!bus) {
      const context = waiting ?? new AudioContext()
      waiting = undefined
      const output = context.createGain()
      const songs = context.createGain()
      output.gain.value = effects
      songs.gain.value = music
      const limiter = context.createDynamicsCompressor()
      limiter.threshold.value = -9
      limiter.ratio.value = 8
      limiter.attack.value = 0.002
      limiter.release.value = 0.12
      output.connect(limiter).connect(context.destination)
      songs.connect(limiter)
      bus = { context, output, music: songs, score: createScore(context, songs) }
      void loadFootsteps(context)
      if (music && destination) void bus.score.play(destination)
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
    if ((effects || music) && window.AudioContext) waiting ??= new AudioContext()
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
    if (bus) void bus.score.play('')
    if (bus) void bus.context.close().catch(() => {})
    void waiting?.close().catch(() => {})
    bus = waiting = undefined
    soles.clear()
    room = undefined
    lastContact = lastCue = -1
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
  step: 0.21,
  land: 0.26,
  jump: 0.15,
  cloth: 0.021,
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

// Each 320 ms cell contains a different dry shoe contact, five per surface.
// Decode one mono file per document. The worker covers slow or missing audio.
const soles = new Map<string, AudioBuffer>()
async function loadFootsteps(context: AudioContext) {
  try {
    const response = await fetch(new URL('./footsteps.wav', import.meta.url))
    if (!response.ok) return
    const tape = await context.decodeAudioData(await response.arrayBuffer())
    if (context !== bus?.context || Math.abs(tape.duration - surfaces.length * variants * 0.32) > 0.001) return
    const data = tape.getChannelData(0)
    let cell = 0
    for (const surface of surfaces) {
      for (let i = 0; i < variants; i++) {
        const start = Math.round(cell * 0.32 * tape.sampleRate)
        const end = Math.round(++cell * 0.32 * tape.sampleRate)
        const foot = context.createBuffer(1, end - start, tape.sampleRate)
        foot.getChannelData(0).set(data.subarray(start, end))
        soles.set('step-' + surface + i, foot)
      }
    }
  } catch {
    // Procedural contacts stay available offline.
  }
}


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
  const shoe = soles.get(id)
  if (shoe) return shoe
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
  const shoe = name.startsWith('step-') || name.startsWith('land-') || name === 'cloth'
  if (shoe && !steps) return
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
  source.playbackRate.value = speed * (shoe ? 0.98 + Math.random() * 0.04 : 0.95 + Math.random() * 0.1)
  level.gain.value = levels[name.split('-')[0]] * gain * (shoe ? steps : 1) * (0.9 + Math.random() * 0.16)
  place.pan.value = pan
  wet.gain.value = indoors ? (shoe ? 0.13 : 0.3) : (shoe ? 0.012 : 0.05)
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
  if (t - lastContact < (impact ? 0.07 : 0.145)) return
  lastContact = t
  foley((impact ? 'land-' : 'step-') + surface, { ...mix, gain: strength * (mix.gain ?? 1) })
}
