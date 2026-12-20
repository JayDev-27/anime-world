import * as T from 'three'

// Draw the HUD portraits from the actual base rigs using the game's WebGL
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
    button.style.setProperty('--accent', '#' + color.toString(16).padStart(6, '0'))
    button.append(title, portrait)
    button.onclick = () => select(i)
    button.title = 'Play as ' + name
    host.append(button)
    return button
  })
  const stage = new T.Scene()
  const key = new T.DirectionalLight(0xffefdd, 2.3)
  key.position.set(-1, 2, 3)
  stage.add(key, new T.HemisphereLight(0xfffaff, 0xf0c4ad, 1.87))
  const camera = new T.OrthographicCamera(-0.226, 0.226, 0.226, -0.226, 0.05, 6)
  const target = new T.WebGLRenderTarget(128, 128, { colorSpace: T.SRGBColorSpace, samples: 4 })
  const data = new Uint8Array(128 * 128 * 4)
  let i = 0
  function draw() {
    const item = items[i]
    const model = item.create ? item.create() : item
    items[i] = model
    const o = model.actor
    const parent = o.parent,
      position = o.position.clone(),
      rotation = o.rotation.clone()
    stage.add(o)
    o.position.set(0, 0, 0)
    o.rotation.set(0, -0.18, 0)
    camera.position.set(0, 1.657 * model.size, 2)
    stage.background = new T.Color(model.color).multiplyScalar(0.41)
    const prior = renderer.getRenderTarget()
    const shadows = renderer.shadowMap.needsUpdate
    renderer.setRenderTarget(target)
    renderer.render(stage, camera)
    renderer.readRenderTargetPixels(target, 0, 0, 128, 128, data)
    renderer.setRenderTarget(prior)
    renderer.shadowMap.needsUpdate = shadows
    o.removeFromParent()
    if (parent) parent.add(o)
    o.position.copy(position)
    o.rotation.copy(rotation)
    const ctx = buttons[i].lastElementChild.getContext('2d')
    ctx.putImageData(new ImageData(new Uint8ClampedArray(data.buffer), 128, 128), 0, 0)
    if (++i < portraitCount) schedule()
    else target.dispose()
  }
  function schedule() {
    if (window.requestIdleCallback) window.requestIdleCallback(draw, { timeout: 450 })
    else window.setTimeout(draw, 95)
  }
  schedule()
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
