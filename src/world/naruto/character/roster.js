import * as T from 'three/webgpu'
import { onRealmExit } from '../../../shared/realm-life.js'

// The portrait can arrive a few frames after the control becomes available.
// Keep a named medallion visible during that time and if readback is denied.
function medallion(canvas, name, accent) {
  const ctx = canvas.getContext('2d')
  const paint = ctx.createRadialGradient(47, 28, 3, 60, 56, 91)
  paint.addColorStop(0, '#777db9')
  paint.addColorStop(1, '#252948')
  ctx.fillStyle = paint
  ctx.fillRect(0, 0, 128, 128)
  ctx.lineWidth = 6
  ctx.strokeStyle = accent
  ctx.beginPath()
  ctx.arc(64, 64, 56, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#fff8df'
  ctx.font = '700 67px Cinzel, Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(name[0], 64, 69)
}

// Draw the HUD portraits from the actual base rigs using the game's GPU
// context. The 2D buttons never replace the live character in the world.
export function roster(renderer, items, select) {
  const host = document.getElementById('party')
  const portraitCount = items.length
  const buttons = items.map(({ name, color }, i) => {
    const button = document.createElement('button')
    const title = document.createElement('span')
    const portrait = document.createElement('canvas')
    portrait.width = portrait.height = 128
    portrait.setAttribute('aria-hidden', 'true')
    title.textContent = name
    const accent = '#' + color.toString(16).padStart(6, '0')
    button.style.setProperty('--accent', accent)
    medallion(portrait, name, accent)
    button.append(title, portrait)
    button.onclick = () => select(i)
    button.title = 'Play as ' + name
    button.setAttribute('aria-label', button.title)
    host.append(button)
    return button
  })
  const stage = new T.Scene()
  const key = new T.DirectionalLight(0xffefdd, 2.3)
  key.position.set(-1, 2, 3)
  stage.add(key, new T.HemisphereLight(0xfffaff, 0xf0c4ad, 1.87))
  const camera = new T.OrthographicCamera(-0.226, 0.226, 0.226, -0.226, 0.05, 6)
  const target = new T.RenderTarget(128, 128, { colorSpace: T.SRGBColorSpace, samples: 4 })

  let i = 0,
    disposed = false,
    ticket
  function dispose() {
    if (disposed) return
    disposed = true
    if (window.requestIdleCallback) window.cancelIdleCallback(ticket)
    else window.clearTimeout(ticket)
    target.dispose()
  }
  onRealmExit(dispose)
  function snapshot(model) {
    const actor = model.actor
    const parent = actor.parent,
      position = actor.position.clone(),
      rotation = actor.rotation.clone()
    const prior = renderer.getRenderTarget(),
      shadows = renderer.shadowMap.needsUpdate
    const visible = actor.visible
    try {
      actor.visible = true
      stage.add(actor)
      actor.position.set(0, 0, 0)
      actor.rotation.set(0, -0.18, 0)
      camera.position.set(0, 1.657 * model.size, 2)
      stage.background = new T.Color(model.color).multiplyScalar(0.41)
      renderer.setRenderTarget(target)
      renderer.render(stage, camera)
      return renderer.readRenderTargetPixelsAsync(target, 0, 0, 128, 128)
    } finally {
      // Restore immediately, before yielding to another gameplay tick.
      renderer.setRenderTarget(prior)
      renderer.shadowMap.needsUpdate = shadows
      actor.visible = visible
      actor.removeFromParent()
      if (parent) parent.add(actor)
      actor.position.copy(position)
      actor.rotation.copy(rotation)
    }
  }
  async function draw() {
    if (disposed || !host.isConnected) return dispose()
    try {
      const item = items[i]
      const model = item.create ? item.create() : item
      items[i] = model
      const data = await snapshot(model)
      if (disposed || !host.isConnected) return dispose()
      const bytes = new Uint8ClampedArray(128 * 128 * 4)
      const flip = renderer.coordinateSystem === T.WebGLCoordinateSystem
      for (let y = 0; y < 128; y++) {
        const start = (flip ? 127 - y : y) * 512
        bytes.set(data.subarray(start, start + 512), y * 512)
      }
      const ctx = buttons[i].lastElementChild.getContext('2d')
      ctx.putImageData(new ImageData(bytes, 128, 128), 0, 0)
    } catch {
      // Browser privacy settings can reject readback. Keep the initial.
      if (disposed) return
    }
    if (++i < portraitCount) schedule()
    else dispose()
  }
  function schedule() {
    if (window.requestIdleCallback) ticket = window.requestIdleCallback(draw, { timeout: 450 })
    else ticket = window.setTimeout(draw, 95)
  }
  if (portraitCount) schedule()
  else dispose()
  return (index, show) => {
    host.hidden = !show
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
  }
}

export const duration = 30000
export function transformation() {
  let current = 0,
    end = 0
  return {
    set(mode, now) {
      current = mode
      end = mode ? now + duration : 0
    },
    tick(now) {
      if (now >= end) current = 0
      return { mode: current, remaining: current ? Math.min(duration, end - now) : 0 }
    },
  }
}
