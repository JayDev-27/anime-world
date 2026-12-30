import { realms, realmFromQuery } from '../shared/realm-path.js'
import { expeditions, inProvince } from '../shared/expeditions.js'

// A location is independent of the display's speed or device class. These
// numbers use the same units and steps as the sliders in the settings panel.
// The simulation, not the grade, owns the time, weather and local lights.
function look(grading, exposure, bloom, sharpen, vignette = false, grain = false) {
  return { grading, exposure, bloom, sharpen, vignette, grain }
}

const home = {
  // Warm timber and cool foliage, then high-key sand and sea.
  leaf: look('cinematic', 100, 55, 45),
  sand: look('natural', 95, 45, 40),
  rain: look('cinematic', 105, 50, 45),
  ocean: look('vivid', 95, 50, 35),
  water: look('vivid', 100, 50, 40),
  enies: look('natural', 95, 40, 45),
  // The indoor lanterns get a tighter frame than the open valley.
  swordsmith: look('cinematic', 105, 70, 40, true),
  castle: look('cinematic', 100, 75, 45, true),
  clover: look('vivid', 100, 55, 40),
  bleach: look('natural', 100, 50, 50),
  jjk: look('cinematic', 105, 60, 45, true),
  solo: look('cinematic', 105, 70, 50, true),
  chainsaw: look('natural', 105, 55, 45, true, true),
  dragon: look('vivid', 100, 50, 50),
  titan: look('warm dusk', 100, 45, 50, true, true),
  ghoul: look('cinematic', 110, 65, 45, true, true),
  alchemy: look('warm dusk', 100, 50, 45, false, true),
  tempest: look('vivid', 100, 60, 40),
  frieren: look('natural', 105, 55, 35, false, true),
  academy: look('vivid', 95, 50, 45),
}

// The separate atlas maps have their own skylines, fog and weather. Keep
// white cliffs, snow, portals and the white training room below clipping.
const outer = {
  leaf: look('cinematic', 105, 50, 45),
  water: look('vivid', 95, 55, 40),
  swordsmith: look('cinematic', 100, 65, 40, true),
  clover: look('cinematic', 100, 55, 45),
  bleach: look('cinematic', 100, 55, 40),
  jjk: look('cinematic', 105, 65, 50, true),
  solo: look('cinematic', 110, 70, 40, true),
  dragon: look('vivid', 95, 45, 45),
  titan: look('cinematic', 105, 50, 45, false, true),
}

export function destination(query) {
  const id = realmFromQuery(query)
  return { id: id ?? 'leaf', outer: inProvince(id, query) }
}

export function destinationName(place) {
  return place.outer ? expeditions[place.id][1] : realms[place.id][0]
}

export function graphicsFor(place) {
  return (place.outer ? outer : home)[place.id]
}

export const directed = new Set([
  ...Object.keys(home.leaf),
  'jjkReflections',
  'bleachReflections',
  'castleReflections',
])

// Renderer subscribers and the dialog see this live projection. Only user
// choices are stored, so entering a realm cannot overwrite a manual grade.
export function atDestination(selected, place) {
  if (selected.quality !== 'auto') return selected
  return {
    ...selected,
    ...graphicsFor(place),
    jjkReflections: true,
    bleachReflections: true,
    castleReflections: true,
  }
}
