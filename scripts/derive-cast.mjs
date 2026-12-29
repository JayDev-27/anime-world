// Offline Morphora modeling step. See docs/reference-cast.md. Neither the
// registry nor the studio packages are dependencies of the running game.
import { readFile, writeFile, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Texture, Vector3 } from 'three'

const root = resolve('references/morphora')
const entry = 'packages/rigging/src/index.ts'
const alias = { zod: 'zod/v3' }
for (const name of await readdir(resolve(root, 'packages')))
  alias['@character-studio/' + name] = resolve(root, 'packages', name, 'src/index.ts')
const outfile = resolve(root, 'rig-studio.mjs')
await build({
  entryPoints: [resolve(root, entry)], alias, outfile, bundle: true,
  format: 'esm', platform: 'node', external: ['three'],
})
const { validateHumanoidRig, captureRestBoneTransforms, applySkeletalProportions } =
  await import(pathToFileURL(outfile))
const loader = new GLTFLoader().register(() => ({
  name: 'measureOnly', loadTexture: async () => new Texture(),
}))

async function measure(gender) {
  const bytes = await readFile(resolve(root, 'assets/bodies', gender, gender + '_base_v2.glb'))
  const { scene } = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '',
  )
  const { valid, errors, boneMap: b, skinnedMeshes: [skin] } = validateHumanoidRig(scene)
  if (!valid) throw new Error(errors.join(', '))
  const rest = captureRestBoneTransforms(b)
  applySkeletalProportions(b, rest, {
    headSize: 1, torsoProportion: 1, neckProportion: 1, armProportion: 1.02,
    legProportion: 1, handSize: 1.02, footSize: 1,
  })
  // The two authored bind poses hold the arms at different angles. Take
  // lengths along the bones. Record each glove in its own wrist frame.
  for (const name of ['LeftUpperArm', 'LeftLowerArm', 'LeftHand']) b[name].quaternion.identity()
  const update = () => {
    scene.updateMatrixWorld(true)
    skin.skeleton.update()
  }
  update()
  const pos = (name) => b[name].getWorldPosition(new Vector3())
  const { geometry: g } = skin
  const point = (i) => skin.getVertexPosition(i, new Vector3()).applyMatrix4(skin.matrixWorld)
  let crown = 0
  const selected = new Set()
  const { skinIndex, skinWeight } = g.attributes
  for (let i = 0; i < skinIndex.count; i++) {
    crown = Math.max(crown, point(i).y)
    let hand = 0
    for (let j = 0; j < 4; j++) {
      const joint = skin.skeleton.bones[skinIndex.getComponent(i, j)].name
      if (/^(LeftHand|L(Thumb|Index|Middle|Ring|Little))/.test(joint))
        hand += skinWeight.getComponent(i, j)
    }
    if (hand > 0.36) selected.add(i)
  }
  const scale = 1720 / crown
  const height = (name) => Math.round(pos(name).y * scale)
  const length = (a, z) => Math.round(pos(a).distanceTo(pos(z)) * scale)
  const mapping = new Map(), indices = []
  for (let i = 0; i < g.index.count; i += 3) {
    const triangle = [0, 1, 2].map((j) => g.index.getX(i + j))
    if (!triangle.some((v) => selected.has(v))) continue
    for (const v of triangle) {
      if (!mapping.has(v)) mapping.set(v, mapping.size)
      indices.push(mapping.get(v))
    }
  }
  const joints = skin.skeleton.bones.filter((bone) => /^L(Thumb|Index|Middle|Ring|Little)/.test(bone.name))
  const bind = joints.map((bone) => bone.rotation.clone())
  const wrist = pos('LeftHand')
  function pose(curl) {
    joints.forEach((bone, i) => {
      bone.rotation.copy(bind[i])
      if (bone.name.startsWith('LThumb')) {
        bone.rotation.x += 0.32 * curl
        bone.rotation.z -= 0.15 * curl
      } else bone.rotation.z -= curl
    })
    update()
    return [...mapping.keys()].flatMap((i) =>
      point(i).sub(wrist).multiplyScalar(scale * 10).toArray().map(Math.round))
  }
  return {
    hip: height('Hips'), knee: height('LeftLowerLeg'), ankle: height('LeftFoot'),
    stance: Math.round(pos('LeftUpperLeg').x * scale), shoulder: height('LeftUpperArm'),
    breadth: Math.round(pos('LeftUpperArm').x * scale),
    arm: length('LeftUpperArm', 'LeftLowerArm'), fore: length('LeftLowerArm', 'LeftHand'),
    neck: height('Neck'), head: height('Head'), eye: height('LeftEye'),
    hand: { indices, open: pose(0.11), grip: pose(1.05) },
  }
}
const templates = { m: await measure('male'), f: await measure('female') }
await writeFile('src/shared/cast/morphora.json', JSON.stringify(templates) + '\n')
