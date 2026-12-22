import { finish } from '../../../render/finish.ts'
import { resolve } from '../../../entry/options.js'
import { onPreferences } from '../../../entry/settings.js'

export function ink(renderer, camera) {
  const post = finish(renderer, true)
  onPreferences((q) => post.configure(resolve(q)))
  return (scene, night, rain, draw, caster) => post.draw(scene, camera, draw, night, rain, caster)
}
