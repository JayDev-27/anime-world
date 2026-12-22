import { plan } from './plan.js'
import { stream } from './render.js'
import { compose } from './assets.js'
export function detail(scene, slice = false, damage) {
  const layout =
      slice === 'before'
        ? { objects: [], blocked: () => false, nearby: () => [] }
        : plan(slice === true || slice === 'slice'),
    props =
      slice === 'before'
        ? { active: [], count: 0, update() {} }
        : stream(scene, layout, compose, damage)
  let day = true
  function update(camera, t, storm, night, phase, time) {
    day = time < 210 && phase !== 2 && phase !== 3
    props.update(camera, t, storm, night, phase, day)
  }
  function closest(x, y, z) {
    if (y > 0.7) return
    return layout
      .nearby(x, z, 2.48)
      .filter(
        (a) =>
          !damage?.broken.has(a.building) && (day || a.profile !== 'trade'),
      )
      .sort(
        (a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z),
      )[0]
  }
  return { layout, props, update, closest }
}
export function interact(a, mission, combat, talk) {
  switch (a.interaction) {
    case 'Practice':
      return mission.speak('Instructor', talk)
    case 'Buy dates':
      return mission.speak('Trader', talk)
    case 'Rest':
    case 'Drink':
      combat.heal()
      return 'Refreshed · Health restored'
    case 'Read orders':
    case 'Read dispatch':
      return 'Watch dispatch · ' + mission.goal()
    case 'Test joint':
      return 'Brass elbow · Matching parts are kept at Puppet Works.'
    case 'Check delivery':
      return mission.data.phase >= 2
        ? 'Emergency kits ready · Direct casualties to the west ward.'
        : 'Antidotes and fresh dressings · Delivered this morning.'
    default:
      return {
        garden: 'Aloe and seed cuttings bound for the Glass Gardens.',
        birds: 'The next courier flight leaves before sunset.',
        craft: 'Caravan brass · Hand fitted in the puppet quarter.',
        school: 'Practice blocks · Return equipment before dusk.',
        medical: 'Sterile linen for the upstairs ward.',
        gate: 'Caravan manifest · Travel east to reach the camp.',
        watch: 'Guard rotations change at sundown.',
        trade: 'New supplies from the caravan depot.',
        home: 'Water is collected at first light.',
      }[a.profile]
  }
}
