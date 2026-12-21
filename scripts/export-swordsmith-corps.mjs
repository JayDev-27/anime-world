/* global console,Blob,FileReader */
import { Buffer } from 'node:buffer'
// Offline review copies. Runtime builds each resident in corps.js.
import { chromium } from 'playwright-core'
import { validateBytes } from '../references/demon-slayer/morphora/node_modules/@morphora/styleguard/node_modules/gltf-validator/module.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
const out = 'references/demon-slayer/corps/'
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage()
  await p.route('**/cast-export', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<script type=importmap>{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script><body>',
    }),
  )
  await p.goto('http://localhost:5247/cast-export')
  const names = await p.evaluate(async () => {
    const { corps } = await import('/src/world/demon-slayer/character/corps.js')
    return Object.entries(corps).map(([id, [name]]) => [id, name])
  })
  for (const [id, name] of names) {
    let data = await p.evaluate(async (id) => {
      const T = await import('/node_modules/three/build/three.module.js')
      const { GLTFExporter } =
        await import('/node_modules/three/examples/jsm/exporters/GLTFExporter.js')
      const { makeCorps } = await import('/src/world/demon-slayer/character/corps.js')
      const actor = new T.Group(),
        pose = makeCorps(actor, id)
      const { exercise } = await import('/src/world/demon-slayer/character/alex-rig.js')
      const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
      const alex = (
        await new GLTFLoader().loadAsync(
          '/references/demon-slayer/morphora/training/' + id + '.glb',
        )
      ).scene
      // Place all skins at scene level as required by glTF. Garment bind
      // matrices use the measured pose. The source skin keeps its own binds.
      const scene = new T.Scene()
      scene.add(actor)
      const skeleton = actor.children.find((n) => n.isSkinnedMesh).skeleton
      for (const child of [...actor.children]) if (child.isSkinnedMesh) scene.add(child)
      const skin = alex.getObjectsByProperty('isSkinnedMesh', true)
      for (const mesh of skin) {
        const bones = mesh.skeleton.bones.map((b, i) => {
          if (b.name !== skeleton.bones[i].name) throw Error('Joint order mismatch')
          return skeleton.bones[i]
        })
        mesh.bind(new T.Skeleton(bones, mesh.skeleton.boneInverses), new T.Matrix4())
        mesh.name = 'Foundation_' + mesh.material.name
        scene.add(mesh)
      }
      const curves = []
      let n = 0
      scene.traverse((o) => {
        if (!o.name) o.name = 'Pivot' + ++n
        if (o.isMesh) {
          const colors = o.geometry.attributes.color.array
          for (let k = 0; k < colors.length; k++) colors[k] = Math.min(1, colors[k])
          const a = o.geometry.attributes.normal
          for (let j = 0; j < a.count; j++)
            if (Math.hypot(a.getX(j), a.getY(j), a.getZ(j)) < 0.01) a.setXYZ(j, 0, 1, 0)
        }
        for (const k of ['quaternion', 'position', 'scale']) curves.push([o, k, []])
      })
      function clip(name, length, perform) {
        const times = [],
          tracks = []
        for (const [, , values] of curves) values.length = 0
        for (let i = 0; i <= Math.round(length * 60); i++) {
          const t = i / 60
          times.push(t)
          perform(t)
          for (const [o, k, v] of curves) v.push(...o[k].toArray())
        }
        for (const [o, k, v] of curves) {
          const size = k === 'quaternion' ? 4 : 3
          if (!v.some((x, i) => x !== v[i % size]) && o.name !== id + ' blade') continue
          const C = size === 4 ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack
          tracks.push(new C(o.uuid + '.' + k, times, v.slice()))
        }
        return new T.AnimationClip(name, length, tracks)
      }
      const animations = [
        clip('Conversation', 4, (t) => pose(t, 0, 0, Math.sin((t * Math.PI) / 4) ** 2, t)),
      ]
      for (const side of [-1, 1])
        animations.push(
          clip(side === 1 ? 'Rising guard and right cut' : 'Cross guard and left cut', 2.7, (t) =>
            pose(t, 0, 0, 0, t, 0, exercise(t, side)),
          ),
        )
      animations.push(
        clip('Double cut and recovery', 5.4, (t) =>
          pose(t, 0, 0, 0, t, 0, exercise(t % 2.7, t < 2.7 ? 1 : -1)),
        ),
      )
      pose(0)
      const buffer = await new GLTFExporter().parseAsync(scene.children.slice(), {
        binary: true,
        animations: [animations],
      })
      return await new Promise((resolve) => {
        let reader = new FileReader()
        reader.onload = () => resolve(reader.result.split(',')[1])
        reader.readAsDataURL(new Blob([buffer]))
      })
    }, id)
    const bytes = Buffer.from(data, 'base64')
    const doc = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)))
    if (doc.animations?.length !== 4) throw Error('Missing combat clips')
    const { issues } = await validateBytes(bytes)
    console.log(name, issues.numErrors, issues.numWarnings)
    if (issues.numErrors || issues.numWarnings)
      throw Error(JSON.stringify(issues.messages.filter((x) => x.severity === 1).slice(0, 13)))
    writeFileSync(out + name + '.glb', bytes)
  }
} finally {
  await b.close()
}
