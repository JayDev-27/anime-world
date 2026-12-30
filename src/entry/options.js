// Pure preference model. The settings dialog, renderer and crowd read the
// resolved values; storage and migration stay testable without a document.

import { directed } from './realm-looks.js'

export const storageKey = 'aw:preferences:2'
export const legacyKey = 'aw:preferences:1'
export const version = 2

// Each preset is a complete graphics description. Choosing an individual
// option afterwards switches the preset to 'custom' and keeps the rest.
export const presets = {
  low: {
    renderScale: 75,
    antialias: 0,
    shadows: 'low',
    occlusion: false,
    bloom: 0,
    haze: false,
    viewDistance: 80,
    characterDetail: 'low',
    foliage: 'low',
    sharpen: 0,
    depthOfField: false,
    motionBlur: false,
  },
  medium: {
    renderScale: 90,
    antialias: 2,
    shadows: 'medium',
    occlusion: true,
    bloom: 40,
    haze: true,
    viewDistance: 100,
    characterDetail: 'medium',
    foliage: 'medium',
    sharpen: 25,
    depthOfField: false,
    motionBlur: false,
  },
  high: {
    renderScale: 100,
    antialias: 4,
    shadows: 'high',
    occlusion: true,
    bloom: 55,
    haze: true,
    viewDistance: 130,
    characterDetail: 'high',
    foliage: 'high',
    sharpen: 35,
    depthOfField: false,
    motionBlur: false,
  },
  ultra: {
    renderScale: 100,
    antialias: 8,
    shadows: 'ultra',
    occlusion: true,
    bloom: 65,
    haze: true,
    viewDistance: 160,
    characterDetail: 'ultra',
    foliage: 'ultra',
    sharpen: 45,
    depthOfField: false,
    motionBlur: false,
  },
  cinematic: {
    renderScale: 100,
    antialias: 8,
    shadows: 'ultra',
    occlusion: true,
    bloom: 70,
    haze: true,
    viewDistance: 200,
    characterDetail: 'ultra',
    foliage: 'ultra',
    sharpen: 35,
    depthOfField: true,
    motionBlur: true,
  },
}
// Auto shares the maximum sampling, shadow, foliage and distance budgets.
// Keep the gameplay camera sharp while moving, including in first person.
presets.auto = { ...presets.cinematic, depthOfField: false, motionBlur: false }
export const graphicsKeys = Object.keys(presets.high)

export const defaults = {
  quality: 'high',
  ...presets.high,
  timeOfDay: 'cycle',
  exposure: 100,
  grading: 'cinematic',
  vignette: true,
  grain: true,
  jjkReflections: true,
  bleachReflections: true,
  castleReflections: true,
  fov: 48,
  focus: 5,
  contrast: false,
  subtitles: 100,
  northUp: false,
  flashes: true,
  showFps: false,
  hudScale: 100,
  compass: true,
  hints: true,
  sensitivity: 100,
  mouseLook: true,
  captions: false,
  volume: 70,
  musicVolume: 35,
  effectsVolume: 100,
  footstepVolume: 80,
  muteMusic: false,
  muteEffects: false,
  steady: false,
  invert: false,
  compact: false,
}

// Allowed values per field. Numbers carry [min, max, step]; strings list
// their choices; booleans are flags.
export const schema = {
  timeOfDay: ['cycle', 'morning', 'day', 'sunset', 'night'],
  quality: ['auto', 'low', 'medium', 'high', 'ultra', 'cinematic', 'custom'],
  renderScale: [50, 100, 5],
  antialias: { choices: [0, 2, 4, 8] },
  shadows: ['off', 'low', 'medium', 'high', 'ultra'],
  occlusion: 'flag',
  bloom: [0, 100, 5],
  haze: 'flag',
  viewDistance: [60, 200, 10],
  characterDetail: ['low', 'medium', 'high', 'ultra'],
  foliage: ['low', 'medium', 'high', 'ultra'],
  sharpen: [0, 100, 5],
  exposure: [60, 140, 5],
  grading: ['natural', 'cinematic', 'vivid', 'warm dusk'],
  vignette: 'flag',
  grain: 'flag',
  jjkReflections: 'flag',
  bleachReflections: 'flag',
  castleReflections: 'flag',
  fov: [40, 75, 1],
  focus: [1, 30, 1],
  motionBlur: 'flag',
  depthOfField: 'flag',
  contrast: 'flag',
  subtitles: [90, 170, 5],
  northUp: 'flag',
  flashes: 'flag',
  showFps: 'flag',
  hudScale: [80, 125, 5],
  compass: 'flag',
  hints: 'flag',
  sensitivity: [25, 200, 5],
  captions: 'flag',
  volume: [0, 100, 5],
  musicVolume: [0, 100, 5],
  effectsVolume: [0, 100, 5],
  footstepVolume: [0, 100, 5],
  muteMusic: 'flag',
  muteEffects: 'flag',
  steady: 'flag',
  invert: 'flag',
  mouseLook: 'flag',
  compact: 'flag',
}

// Discrete options, in display order; null for flags and ranges.
export function choicesOf(id) {
  const rule = schema[id]
  if (rule?.choices) return rule.choices
  return Array.isArray(rule) && typeof rule[0] === 'string' ? rule : null
}

export function sanitize(id, value) {
  const rule = schema[id]
  if (!rule) return undefined
  if (rule === 'flag') return typeof value === 'boolean' ? value : undefined
  const choices = choicesOf(id)
  if (choices) return choices.includes(value) ? value : undefined
  const n = typeof value === 'string' ? Number(value) : value
  if (typeof n !== 'number' || !Number.isFinite(n)) return undefined
  const [min, max, step] = rule
  return Math.min(max, Math.max(min, Math.round((n - min) / step) * step + min))
}

// Read version 1 (five flat fields) or version 2 records. Unknown or
// malformed fields fall back to defaults; a half-written record is ignored.
export function restore(storage, reduced = false) {
  const result = { ...defaults, steady: reduced, flashes: !reduced }
  let stored
  try {
    stored = JSON.parse(storage?.getItem(storageKey) ?? 'null')
    if (!stored || stored.version !== version) {
      const legacy = JSON.parse(storage?.getItem(legacyKey) ?? 'null')
      stored = legacy && typeof legacy === 'object' ? { values: legacy } : null
    }
  } catch {
    stored = null
  }
  const values = stored?.values
  if (values && typeof values === 'object')
    for (const id of Object.keys(defaults)) {
      const v = sanitize(id, values[id])
      if (v !== undefined) result[id] = v
    }
  if (result.quality !== 'custom') Object.assign(result, presets[result.quality])
  return result
}

export function persist(storage, values) {
  try {
    storage?.setItem(storageKey, JSON.stringify({ version, values }))
    return true
  } catch {
    return false
  }
}

// Apply one change, keeping quality and its graphics fields consistent.
export function change(values, id, raw) {
  const value = sanitize(id, raw)
  if (value === undefined) return values
  const next = { ...values, [id]: value }
  if (id === 'quality' && value !== 'custom') Object.assign(next, presets[value])
  else if (values.quality === 'auto' && (graphicsKeys.includes(id) || directed.has(id)))
    next.quality = 'custom'
  else if (graphicsKeys.includes(id)) next.quality = matchPreset(next)
  return next
}

export function matchPreset(values) {
  for (const [name, preset] of Object.entries(presets))
    if (name !== 'auto' && graphicsKeys.every((k) => preset[k] === values[k])) return name
  return 'custom'
}

// Preserve each realm's authored framing at the neutral slider position.
// A wider preference carries the same angular offset through every gate.
export function explorationFov(value, realm, aspect = 1) {
  const base =
    realm === 'water-seven'
      ? aspect < 0.9
        ? 78
        : 61
      : realm === 'demon-slayer'
        ? 57
        : realm === 'sand'
          ? 69
          : 48
  return base + value - defaults.fov
}

// Distances in metres and budgets derived from the chosen levels.
const detailLevels = {
  low: { full: 13, budget: 6, features: 22, range: 60 },
  medium: { full: 22, budget: 10, features: 34, range: 72 },
  high: { full: 32, budget: 16, features: 48, range: 90 },
  ultra: { full: 46, budget: 24, features: 64, range: 110 },
}
const shadowSizes = {
  off: 0,
  low: 1024,
  medium: 2048,
  high: 4096,
  ultra: 4096,
}
const foliageLevels = { low: 0.75, medium: 1, high: 1.25, ultra: 1.5 }

export function resolve(values) {
  const view = values.viewDistance / 100
  return {
    cinematic: values.quality === 'cinematic' || values.quality === 'auto',
    scale: values.renderScale / 100,
    samples: values.antialias,
    shadowSize: shadowSizes[values.shadows],
    softShadows: values.shadows === 'ultra',
    occlusion: values.occlusion,
    bloom: values.bloom / 100,
    haze: values.haze,
    view,
    crowd: detailLevels[values.characterDetail],
    foliage: foliageLevels[values.foliage] * Math.sqrt(view),
    sharpen: values.sharpen / 100,
    exposure: values.exposure / 100,
    grading: schema.grading.indexOf(values.grading),
    vignette: values.vignette,
    grain: values.grain,
    depthOfField: values.depthOfField,
    motionBlur: values.motionBlur && !values.steady,
    focus: values.focus,
    steady: values.steady,
    fov: values.fov,
  }
}
