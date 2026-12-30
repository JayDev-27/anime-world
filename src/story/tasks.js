import { listenRealm } from '../shared/realm-life.js'
import { relic } from './relic.js'
import { sites, groundLevel } from '../world/naruto/maps/city.js'
import { current as currentChapter, heldRings, opens } from './canon/save.js'
import { checkpoint, books, routeURL } from './canon/route.js'
import { errands } from './quest.js'

const techniques = {
  naruto: [
    ['Wind sprint', 'rush'],
    ['Chakra leap', 'vault'],
    ['Sage sense', 'sense'],
    ['Whirlwind step', 'surge'],
  ],
  annie: [
    ['Titan stride', 'surge'],
    ['Pursuit', 'rush'],
    ['High kick', 'vault'],
    ['Scout instinct', 'sense'],
  ],
}
export function assignments(log, world, camera, menu, list, update, slot) {
  const { data } = log
  const sequel = currentChapter(slot, data)
  const chapter = checkpoint(sequel?.id)
  const banner = document.createElement('button')
  banner.id = 'objective'
  menu.prepend(banner)
  const report = document.createElement('div')
  report.id = 'dispatch'
  list.prepend(report)
  const powers = document.createElement('div')
  powers.id = 'techniques'
  menu.append(powers)
  let near,
    active,
    toast = '',
    until = 0,
    techUntil = 0,
    current
  const marks = []
  for (const id of ['memorial', 'river', 'forest-road', ...Object.keys(errands)]) {
    const site = sites.find((o) => o.id === id)
    const [x, z] = site.door
    const offset = id === 'forest-road' ? 7 : 2.7
    const heading = id === 'forest-road' ? 0 : Math.atan2(site.x - x, site.z - z)
    const mx = x + offset * Math.sin(heading),
      mz = z + offset * Math.cos(heading)
    const ring = relic(id)
    ring.position.set(mx, groundLevel(mx, mz) + 1.2, mz)
    world.add(ring)
    marks.push({ id, ring, y: ring.position.y })
  }
  function pending(id) {
    if (data.legacy) return false
    if (errands[id])
      return !data.errands.includes(id) && (id !== 'cemetery' || data.errands.includes('clan'))
    return !data.rings.includes('leaf') && (data.clue ? id === 'forest-road' : id !== 'forest-road')
  }
  function message(text) {
    toast = text
    until = Date.now() + 3800
  }
  function interact() {
    if (data.legacy) {
      if (log.resume()) location.reload()
      else message(data.active ? 'Wait for your form to expire' : 'Save unavailable')
      return
    }
    if (!near) {
      list.hidden = !list.hidden
      return
    }
    const marker = marks.find((m) => m.id === near)
    if (!marker || marker.ring.position.distanceTo(camera.position) > 4.8 || !log.investigate(near))
      return
    const result = errands[near]?.[0]
    message(
      result
        ? result.toUpperCase() + ' · Bookmark unlocked'
        : near === 'forest-road'
          ? 'Ring recovered · Konoha stabilized'
          : near === 'river'
            ? 'Gold dust flows upstream · Forest road'
            : 'The inscription points south · Forest road',
    )
    near = null
  }
  banner.onclick = interact
  function technique(i) {
    const spec = techniques[data.active]?.[i]
    if (!spec || Date.now() >= data.until || Date.now() < techUntil) return
    current = spec[1]
    techUntil = Date.now() + 3400
    if (current !== 'sense') update.empower(current, false)
    message(spec[0])
  }
  listenRealm(
    'keydown',
    (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]'))
        return
      if (e.code === 'KeyI') interact()
      if (/^Digit[1-4]$/.test(e.code) && techniques[data.active]) {
        e.stopImmediatePropagation()
        technique(Number(e.code.at(-1)) - 1)
      }
    },
    true,
  )
  let previous = ''
  return () => {
    const now = Date.now()
    if (active !== data.active) {
      active = data.active
      current = null
      techUntil = 0
      powers.replaceChildren()
      techniques[active]?.forEach(([name], i) => {
        const button = document.createElement('button')
        button.innerHTML = `<kbd>${i + 1}</kbd>${name}`
        button.onclick = () => technique(i)
        powers.append(button)
      })
    }
    if (current && now >= techUntil) {
      current = null
      update.empower(active, data.bonds[active] === 3)
    }
    for (const button of powers.children) button.disabled = !!current
    let closest = '',
      distance = Infinity
    near = null
    for (const { id, ring, y } of marks) {
      if (!pending(id)) {
        ring.visible = false
        continue
      }
      const dx = ring.position.x - camera.position.x,
        dz = ring.position.z - camera.position.z
      const d = Math.hypot(dx, dz)
      ring.visible = d < 65
      ring.position.y = y + 0.064 * Math.sin(now * 0.0025)
      ring.rotation.y = Math.atan2(-dx, -dz) + 0.41 * Math.sin(now * 0.002)
      ring.rotation.z = id === 'clan' ? 0.53 : 0.11 * Math.cos(now * 0.002)
      ring.userData.arc.rotation.z = now * 0.002
      ring.userData.arc.rotation.x = 0.48 * Math.cos(now * 0.0019)
      if (d < distance) {
        distance = d
        closest = id
        near = d < 3.6 && Math.abs(ring.position.y - camera.position.y) < 3 ? id : null
      }
    }
    const count = sequel ? heldRings(data, sequel).length : data.rings.length
    const progress = count + ' / 10 rings'
    const goal = data.rings.includes('leaf')
      ? chapter?.title ?? 'Konoha stabilized'
      : data.clue
        ? 'Find the ring · Forest road'
        : 'Memorial Stone or Naka River'
    const main = data.legacy ? 'Continue Episode 1 · I' : goal + '  ·  ' + progress
    const text = near
      ? (errands[near]?.[2] ?? (near === 'forest-road' ? 'Recover ring' : 'Inspect golden trace')) +
        ' · I'
      : now < until
        ? toast
        : main
    const line =
      current === 'sense' && closest && !near
        ? (errands[closest]?.[1] ?? closest) + ' · ' + Math.round(distance) + ' m'
        : text
    // The goal on one line, then its progress or the key that does it.
    if (banner.dataset.line !== line) {
      banner.dataset.line = line
      const [, first, last] = /^(.*?)(?:\s+·\s+(I|\d+ \/ 10 rings))?$/.exec(line)
      banner.replaceChildren(first)
      if (last === 'I') banner.append(' ', Object.assign(document.createElement('kbd'), { textContent: last }))
      else if (last) banner.append(Object.assign(document.createElement('small'), { textContent: last }))
    }
    const signature = [main, ...data.errands, log.saved].join('|')
    if (signature !== previous) {
      previous = signature
      report.replaceChildren()
      const heading = document.createElement('b')
      heading.textContent = 'Dimensional Rings · ' + progress
      report.append(heading)
      const note = document.createElement('p')
      note.textContent = data.legacy
        ? 'Continue from the interrogation with your existing bonds.'
        : data.rings.includes('leaf')
          ? sequel
            ? 'Konoha stabilized. ' + (count < data.rings.length ? 'The first ring was taken. ' : '') + chapter.title + '.'
            : 'Konoha stabilized. Travel to the Land of Wind when you’re ready.'
          : goal + '. Approach a gold marker and press I. Turquoise markers indicate side missions.'
      if (!log.saved) note.textContent += ' Session only.'
      report.append(note)
      if (!data.legacy && log.saved && ['male', 'female'].includes(slot)) {
        if (opens(data)) {
          const next = document.createElement('a')
          next.href = routeURL(sequel, slot, new URLSearchParams(location.search))
          next.textContent = (chapter ? 'Resume' : 'Begin') + ' · ' + books[(chapter?.chapter ?? 2) - 2] + ' ↗'
          next.style.cssText = 'display:block;color:#ffd795;margin:8px 0;'
          report.append(next)
        }
        const link = document.createElement('a')
        link.href = '?realm=sand&traveler=' + slot
        link.style.color = '#ffd795'
        link.textContent = 'Hidden Sand · Free roam ↗'
        report.append(link)
      }
      if (!data.legacy)
        for (const [id, [hero, place, task]] of Object.entries(errands)) {
          const item = document.createElement('p')
          item.textContent =
            (data.errands.includes(id) ? '✓ ' : '◇ ') +
            hero.toUpperCase() +
            ' · ' +
            (id === 'cemetery' && !data.errands.includes('clan')
              ? 'Complete the patrol scroll first'
              : task + ' · ' + place)
          report.append(item)
        }
    }
  }
}
