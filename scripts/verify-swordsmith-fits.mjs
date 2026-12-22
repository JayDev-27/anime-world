/* global console */
import process from 'node:process'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await b.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.route('**/fitting-test', (r) => r.fulfill({ contentType: 'text/html', body: '<body>' }))
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + 'fitting-test')

  const report = await p.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
    const records = []
    for (const id of ['indigo', 'rust']) {
      const { scene, animations } = await new GLTFLoader().loadAsync(
        '/references/demon-slayer/morphora/models/valley-' + id + '.glb',
      )
      const mixer = new T.AnimationMixer(scene)
      mixer.clipAction(animations[0]).play()
      let max = 0,
        key = 0
      for (let i = 0; i <= 360; i++) {
        mixer.setTime(i / 120)
        scene.updateMatrixWorld(true)
        for (const s of [-1, 1]) {
          const hand = scene.getObjectByName(s < 0 ? 'RightHand' : 'LeftHand')
          const palm = hand.localToWorld(new T.Vector3(-s * 0.025, -0.068, 0))
          const handle = scene
            .getObjectByName('Bokken')
            .localToWorld(new T.Vector3(0, 0, s < 0 ? 0 : -0.138))
          max = Math.max(max, palm.distanceTo(handle))
          if (i % 2 === 0) key = Math.max(key, palm.distanceTo(handle))
        }
      }
      records.push({
        id,
        max,
        key,
        tracks: animations[0].tracks.length,
        duration: animations[0].duration,
      })
    }
    return records
  })
  assert.deepEqual(errors, [])
  for (const row of report) {
    console.log(row)
    assert.equal(row.duration, 3)
    assert.ok(row.key < 1e-6 && row.max < 0.001)
  }
} finally {
  await b.close()
}
