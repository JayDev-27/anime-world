/* global document,createImageBitmap,atob,Blob */
// node scripts/blind-eyes.mjs <file.glb>
// Morphora always paints a dark pupil. Gyomei is blind and his eyes are pale,
// so this paints the pupils over in the picture stored inside the model. Run it
// after slim-model.mjs.
import { Buffer } from 'node:buffer'
import { readFileSync, writeFileSync } from 'node:fs'
import { argv } from 'node:process'
import { chromium } from './chrome.mjs'

const file = argv[2]
const bytes = readFileSync(file)
const size = bytes.readUInt32LE(12)
const json = JSON.parse(bytes.subarray(20, 20 + size))
const body = bytes.subarray(28 + size)
const view = json.bufferViews[json.images[0].bufferView]
const start = view.byteOffset ?? 0
const picture = body.subarray(start, start + view.byteLength)

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
const painted = await page.evaluate(async (data) => {
  const raw = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
  const image = await createImageBitmap(new Blob([raw], { type: 'image/png' }))
  const canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 })
  const ink = canvas.getContext('2d')
  ink.drawImage(image, 0, 0, 1024, 1024)
  const all = ink.getImageData(0, 0, 1024, 1024)
  for (let y = 300; y < 424; y++)
    for (let x = 244; x < 390; x++) {
      // The upper lash slopes down toward the nose and stays black.
      if (y < 326 + (x - 250) * 0.075 + Math.max(0, x - 340) * 0.16) continue
      const pupil = ((x - 316) / 46) ** 2 + ((y - 350) / 57) ** 2 < 1
      for (const at of [x, 1023 - x]) {
        const i = (y * 1024 + at) * 4
        const dark = 1 - Math.min(1, (all.data[i] * 0.4 + all.data[i + 1] * 0.6) / 170)
        const tone = pupil ? [226, 224, 233] : [150, 145, 162]
        const mix = pupil ? 1 : dark
        for (let k = 0; k < 3; k++) all.data[i + k] += (tone[k] - all.data[i + k]) * mix
      }
    }
  ink.putImageData(all, 0, 0)
  return canvas.toDataURL('image/png').split(',')[1]
}, picture.toString('base64'))
await browser.close()

// Put the new picture at the end and let go of the old one.
const fresh = Buffer.from(painted, 'base64')
const pad = (n) => (4 - (n % 4)) % 4
const kept = Buffer.concat([
  body.subarray(0, start),
  body.subarray(start + view.byteLength + pad(view.byteLength)),
])
const gone = body.length - kept.length
for (const other of json.bufferViews)
  if (other !== view && (other.byteOffset ?? 0) > start) other.byteOffset -= gone
const tail = pad(kept.length)
view.byteOffset = kept.length + tail
view.byteLength = fresh.length
const bin = Buffer.concat([kept, Buffer.alloc(tail), fresh, Buffer.alloc(pad(fresh.length))])
json.buffers[0].byteLength = bin.length
let head = JSON.stringify(json)
head += ' '.repeat(pad(Buffer.byteLength(head)))
const lead = Buffer.alloc(20),
  join = Buffer.alloc(8)
lead.write('glTF', 0)
lead.writeUInt32LE(2, 4)
lead.writeUInt32LE(28 + Buffer.byteLength(head) + bin.length, 8)
lead.writeUInt32LE(Buffer.byteLength(head), 12)
lead.write('JSON', 16)
join.writeUInt32LE(bin.length, 0)
join.write('BIN\0', 4)
writeFileSync(file, Buffer.concat([lead, Buffer.from(head), join, bin]))
