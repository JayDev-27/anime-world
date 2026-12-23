import { Buffer } from 'node:buffer'
import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { figures, prepareFigure } from '../src/shared/figure.js'

// The real model files, without their face pictures, which need a browser.
export async function readFigure(url) {
  const file = await readFile(url)
  const length = file.readUInt32LE(12)
  const json = JSON.parse(file.subarray(20, 20 + length).toString())
  delete json.images
  delete json.textures
  delete json.samplers
  for (const m of json.materials) delete m.pbrMetallicRoughness.baseColorTexture
  let text = Buffer.from(JSON.stringify(json))
  text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)])
  const head = Buffer.from(file.subarray(0, 20))
  head.writeUInt32LE(text.length, 12)
  const rest = file.subarray(20 + length)
  head.writeUInt32LE(20 + text.length + rest.length, 8)
  const whole = Buffer.concat([head, text, rest])
  const bytes = whole.buffer.slice(whole.byteOffset, whole.byteOffset + whole.length)
  return new GLTFLoader().parseAsync(bytes, '')
}
export const wardrobe = () =>
  Promise.all(Object.keys(figures).map((id) => prepareFigure(id, readFigure)))
