/* global document */
import { Buffer } from 'node:buffer'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import { env } from 'node:process'
import console from 'node:console'

const dir = env.SHOTS || '/tmp/episode-poses'
await mkdir(dir, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 960 } })
  await page.route('**/study.html', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<body style="margin:0"></body>' }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'study.html')
  const results = await page.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { performer } = await import('/src/world/naruto/character/ensemble.js')
    const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    renderer.setSize(1920, 960)
    document.body.append(renderer.domElement)
    renderer.setScissorTest(true)
    const scene = new T.Scene()
    scene.background = new T.Color(0x526071)
    scene.add(new T.HemisphereLight(0xfffaff, 0xcebfbf, 1.8))
    const sun = new T.DirectionalLight(0xfff2dd, 2.3)
    sun.position.set(-3, 4, 5)
    scene.add(sun)
    const back = new T.DirectionalLight(0xd9ecff, 1.6)
    back.position.set(3, 3, -4)
    scene.add(back)
    const poses = {}
    for (const name of ['Hinata', 'Tsunade', 'Annie']) {
      const actor = performer(name)
      scene.add(actor.actor)
      actor.animate(1 / 60)
      const size = actor.size
      for (const [i, yaw] of [0, -1.35, Math.PI, 0, 0.7].entries()) {
        const close = i >= 3,
          w = close ? 640 : i === 2 ? 428 : 426,
          h = close ? 480 : 960,
          x = close ? 1280 : i * 426,
          y = close ? (i === 3 ? 480 : 0) : 0
        const hh = (close ? 0.241 : 0.967) * size,
          hw = (hh * w) / h
        const camera = new T.OrthographicCamera(-hw, hw, hh, -hh, 0.01, 10)
        camera.position.set(0, (close ? 1.617 : 0.916) * size, 3)
        renderer.setViewport(x, y, w, h)
        renderer.setScissor(x, y, w, h)
        actor.actor.rotation.y = yaw
        actor.face(
          0.1,
          false,
          0,
          close && i === 4 ? { byakugan: true, widen: 0.33, open: 0.52, tension: 0.6 } : {},
        )
        renderer.render(scene, camera)
      }
      poses[name] = {
        url: renderer.domElement.toDataURL('image/jpeg', 0.94),
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
      }
      actor.dispose()
    }
    renderer.dispose()
    return poses
  })
  for (const [name, shot] of Object.entries(results)) {
    console.log(name, shot.calls, shot.triangles)
    await writeFile(dir + '/' + name + '.jpg', Buffer.from(shot.url.split(',')[1], 'base64'))
  }
} finally {
  await browser.close()
  await server.close()
}
