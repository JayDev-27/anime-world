// Optional authoring utility. Keep Morphora shared-types and Zod under the
// ignored references directory so neither is loaded by the game.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import {
  CharacterConfigSchema,
  createDefaultCharacterConfig,
} from '../references/demon-slayer/morphora/index.ts'
import { dialogue, walkers } from '../src/world/demon-slayer/character/conversation.js'
import { courts } from '../src/world/demon-slayer/character/practice.js'
import alex from '../src/world/demon-slayer/character/alex-fit.json' with { type: 'json' }

const output = 'references/demon-slayer/morphora/cast'
mkdirSync(output, { recursive: true })
const slot = (assetId) => ({
  assetId,
  assetVersion: assetId === 'alex_gakuran' ? '1.0.1' : '1.0.2',
})
const residents = ['gen', 'jin', 'suzu', 'uta', ...walkers, ...courts.map((b) => b.id)]
const cast = [...residents, 'indigo', 'rust']
assert.equal(new Set(cast).size, 20)
for (const [i, id] of cast.entries()) {
  const smith = i < 4,
    student = i >= 18
  const index = smith ? 2 : student ? (i === 18 ? 1 : 0) : [0, 3, 1, 0, 1, 3][i % 6]
  const profile = alex.fits[index]
  const config = createDefaultCharacterConfig('male', 'male_lean')
  config.characterId = 'valley-' + id
  config.name = student ? (i === 18 ? 'Indigo student' : 'Rust student') : dialogue(id).name
  const scale = smith
    ? 1
    : student
      ? 1
      : i < 10
        ? [0.91, 1.05, 0.98, 1.087, 0.947, 1.019][i - 4]
        : 0.96 + 0.035 * ((i - 10) % 4)
  config.body.height = Math.round(1700 * scale) / 1000
  config.body.morphs = Object.fromEntries(alex.channels.map((key, k) => [key, profile.weights[k]]))
  config.appearance.skinTone = ['#D89B74', '#DCA783', '#BF825C', '#E3AD83'][i % 4]
  config.slots.head = {
    assetId: ['oval', 'softAngular', 'broad', 'heart'][index],
    assetVersion: '1.0.0',
    sculpt: {
      cheekVolume: (((i * 3) % 7) - 3) * 0.04,
      jawWidth: [-0.08, 0.06, 0.18, -0.03][index],
      browHeight: ((i % 5) - 2) * 0.045,
      eyeTilt: ((i % 3) - 1) * 0.065,
      chinHeight: (((i * 5) % 9) - 4) * 0.024,
    },
  }
  // Use fitting garments from the compatible V1 inventory for the studio.
  // In-game robes, masks and instructor insignia are procedural.
  config.slots.upperClothing = slot(i < 10 ? 'alex_charcoal' : 'alex_gakuran')
  config.slots.lowerClothing = slot('alex_trousers')
  const model = CharacterConfigSchema.parse(config)
  assert.equal(model.body.assetId, 'body_male_alex')
  const file = output + '/' + id + '.json'
  writeFileSync(file, JSON.stringify(model, null, 2) + '\n')
  assert.deepEqual(CharacterConfigSchema.parse(JSON.parse(readFileSync(file, 'utf8'))), model)
}
