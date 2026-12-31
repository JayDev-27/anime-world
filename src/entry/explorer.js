import { controlGuide } from './control-guide.js'
import { compassStrip } from './hud.js'
import { preferences } from './settings.js'
import { partyRail } from './party.js'
import { face, sheet, tileFor } from './map-tile.js'
import { onRealmExit } from '../shared/realm-life.js'

// Realm buttons keep their own text as the accessible name. The strip shows a
// line icon in place of the text, as in the Hidden Leaf.
function strip(controls) {
  for (const [button, icon, hint] of controls) {
    // The round map opens the full map. Its old button only stays for scripts.
    if (icon === 'map') {
      button.style.display = 'none'
      continue
    }
    button.dataset.icon = icon
    button.title = hint
  }
}

// Shared exploration HUD: round map, heading strip and party rail. Realms only
// supply the ground painter, which draws in metres with north up.
export function explorer({ name, openMap, paint, pins = [], controls = [] }) {
  strip(controls)
  const root = document.createElement('div')
  root.id = 'explorer'
  root.innerHTML = `<div id="compass" aria-hidden="true"><div class="strip"></div><i></i></div>
    <button type="button" class="map" title="Open ${name} map (M)" aria-label="Open ${name} map">
      <canvas width="${face}" height="${face}" aria-hidden="true"></canvas>
      <svg viewBox="-92 -92 184 184" aria-hidden="true"><circle r="83" fill="none" stroke="#debd82" stroke-width="1.5"/><path fill="#fff4c9" stroke="#283330" stroke-width="1.6" d="M0-11L8 8L0 4L-8 8Z"/></svg>
      <span>N</span></button>
    <div class="party" role="group" aria-label="Party"></div>`
  document.body.append(root)
  onRealmExit(() => root.remove())
  const map = root.querySelector('.map')
  const canvas = map.querySelector('canvas')
  const arrow = map.querySelector('path')
  const north = map.querySelector('span')
  const c = canvas.getContext('2d')
  const ground = document.createElement('canvas')
  ground.width = ground.height = sheet
  const g = ground.getContext('2d')
  const turn = compassStrip(root.querySelector('.strip'))
  const rail = root.querySelector('.party')
  partyRail(rail)
  const guide = controlGuide(root)
  map.onclick = () => {
    map.blur()
    openMap()
  }
  let tile,
    last = ''
  function render(x, z, radius) {
    tile = tileFor(x, z, radius, tile)
    const k = tile.scale
    if (tile.stale) {
      tile.stale = false
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, sheet, sheet)
      g.setTransform(k, 0, 0, k, sheet / 2 - tile.x * k, sheet / 2 - tile.z * k)
      g.save()
      paint(g, { x: tile.x, z: tile.z, width: sheet, height: sheet, scale: k })
      g.restore()
      for (const { x: u, z: v, portal } of pins) {
        g.beginPath()
        g.arc(u, v, (portal ? 7 : 5) / k, 0, 7)
        g.fillStyle = portal ? '#67f3df' : '#ffd98d'
        g.fill()
        g.lineWidth = 2.4 / k
        g.strokeStyle = '#1c2740'
        g.stroke()
      }
    }
    c.clearRect(0, 0, face, face)
    c.save()
    c.beginPath()
    c.arc(face / 2, face / 2, face / 2 - 8, 0, 7)
    c.clip()
    c.drawImage(
      ground,
      (tile.x - x) * k + (face - sheet) / 2,
      (tile.z - z) * k + (face - sheet) / 2,
    )
    c.restore()
  }
  // `yaw` is the camera heading and `facing` the traveler's own heading.
  return {
    root,
    invalidateMap() {
      tile = undefined
      last = ''
    },
    update({ x, z, yaw, facing = yaw, visible = true, party = true, radius = 90, controls = 'field' }) {
      if (root.hidden === visible) root.hidden = !visible
      if (rail.hidden === party) rail.hidden = !party
      guide(visible ? controls : null)
      if (!visible || !Number.isFinite(x + z + yaw)) return
      const up = preferences.northUp
      const key = [(x * 4) | 0, (z * 4) | 0, yaw.toFixed(3), facing.toFixed(2), radius, up].join()
      if (key === last) return
      last = key
      render(x, z, radius)
      const heading = up ? 0 : yaw
      canvas.style.rotate = heading + 'rad'
      arrow.setAttribute(
        'transform',
        `rotate(${(((heading - facing) * 180) / Math.PI).toFixed(1)})`,
      )
      north.style.left = 50 + 49 * Math.sin(heading) + '%'
      north.style.top = 50 - 49 * Math.cos(heading) + '%'
      turn((((-yaw * 180) / Math.PI) % 360 + 360) % 360)
    },
  }
}
