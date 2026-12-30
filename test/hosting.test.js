/* global ReadableStream, Request, Response */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { URL } from 'node:url'
import worker, { range, sizes } from '../worker/media.js'

const root = new URL('../', import.meta.url)
// Cloudflare refuses a deployment that holds a larger file.
const limit = 25 * 1024 * 1024

async function measure(folder, keep = () => true) {
  const names = await readdir(new URL(folder, root), { recursive: true })
  const files = names.filter(keep).map(async (name) => {
    const info = await stat(new URL(folder + encodeURI(name), root))
    return { name: folder + name, size: info.isFile() ? info.size : 0 }
  })
  return Promise.all(files)
}

test('every published file fits the hosting limit', async () => {
  const models = await measure('src/', (name) => /\.(glb|mp4|webp|jpg|png|mp3|ogg)$/.test(name))
  const files = [...(await measure('public/')), ...models]
  assert.ok(files.some((file) => file.name === 'public/media/arrival.mp4'))
  assert.ok(models.length > 20)
  assert.deepEqual(
    files.filter((file) => file.size > limit),
    [],
  )
})

test('hashed files are cached and the page itself is not', async () => {
  const rules = await readFile(new URL('public/_headers', root), 'utf8')
  const blocks = Object.fromEntries(
    rules
      .split(/\n(?=\/)/)
      .filter((block) => block.trim())
      .map((block) => {
        const lines = block.split('\n').filter((line) => line && !line.startsWith('#'))
        return [lines[0], lines.slice(1).join('\n')]
      }),
  )
  assert.match(blocks['/assets/*'], /immutable/)
  assert.doesNotMatch(blocks['/*'], /Cache-Control/)
})

test('the media Worker knows the size of every media file', async () => {
  const files = (await measure('public/media/')).filter((file) => file.size)
  const real = files.map((file) => [file.name.replace('public', ''), file.size])
  assert.deepEqual(Object.fromEntries(real), sizes)
})

test('the film answers byte ranges, which Safari needs', async () => {
  const size = sizes['/media/arrival.mp4']
  const bytes = new Uint8Array(size).map((_, i) => i % 251)
  const ASSETS = {
    fetch: async (request) => {
      assert.equal(request.headers.get('Range'), null)
      const body = new ReadableStream({
        start(controller) {
          for (let i = 0; i < size; i += 65536) controller.enqueue(bytes.subarray(i, i + 65536))
          controller.close()
        },
      })
      return new Response(body, { headers: { ETag: '"a"' } })
    },
  }
  const ask = (headers = {}, search = '') =>
    worker.fetch(new Request('https://game.test/media/arrival.mp4' + search, { headers }), {
      ASSETS,
    })
  for (const [header, start, end] of [
    ['bytes=0-1', 0, 1],
    ['bytes=60-70', 60, 70],
    ['bytes=65536-131071', 65536, 131071],
    ['bytes=65000-70000', 65000, 70000],
    [`bytes=${size - 100}-`, size - 100, size - 1],
    ['bytes=-10', size - 10, size - 1],
    [`bytes=${size - 500}-${size + 9}`, size - 500, size - 1],
  ]) {
    const reply = await ask({ Range: header })
    assert.equal(reply.status, 206, header)
    assert.equal(reply.headers.get('Content-Range'), `bytes ${start}-${end}/${size}`)
    assert.equal(reply.headers.get('Content-Length'), String(end - start + 1))
    assert.deepEqual(new Uint8Array(await reply.arrayBuffer()), bytes.slice(start, end + 1))
  }
  const fresh = await ask({ Range: 'bytes=0-1' }, '?v=uncanon-1')
  assert.equal(fresh.status, 206)
  assert.equal(fresh.headers.get('Content-Range'), `bytes 0-1/${size}`)
  assert.deepEqual(new Uint8Array(await fresh.arrayBuffer()), bytes.slice(0, 2))
  const whole = await ask()
  assert.equal(whole.status, 200)
  assert.equal(whole.headers.get('Accept-Ranges'), 'bytes')
  assert.equal((await whole.arrayBuffer()).byteLength, size)
  assert.equal((await ask({ Range: `bytes=${size}-` })).status, 416)
  assert.equal((await ask({ Range: 'bytes=0-9', 'If-Range': '"old"' })).status, 200)
  assert.equal(range('bytes=5-2', 10), null)
  assert.equal(range('bytes=0-1,4-5', 10), null)
})

test('a shared link names the game and shows its picture', async () => {
  const page = await readFile(new URL('index.html', root), 'utf8')
  assert.match(page, /<title>Uncanon<\/title>/)
  const tag = (name) => page.match(new RegExp(`property="og:${name}" content="([^"]+)"`))?.[1]
  assert.equal(tag('title'), 'Uncanon')
  assert.equal(tag('site_name'), 'Uncanon')
  assert.match(tag('description'), /^This wasn’t supposed to happen\./)
  assert.match(page, /<h1>Uncanon<\/h1>/)
  assert.match(page, /<p class="tagline">This wasn’t supposed to happen\.<\/p>/)
  const image = new URL(tag('image'))
  assert.equal(image.origin, new URL(tag('url')).origin)
  // Chat apps skip large pictures.
  assert.ok((await stat(new URL('public' + image.pathname, root))).size < 300 * 1024)
})

test('the Uncanon opening is streamable and the final ring has a timed caption', async () => {
  const bytes = await readFile(new URL('public/media/arrival.mp4', root))
  const vtt = await readFile(new URL('src/entry/arrival.vtt', root), 'utf8')
  const boxes = new Map()
  for (let start = 0; start < bytes.length;) {
    const length = bytes.readUInt32BE(start)
    assert.ok(length >= 8 && start + length <= bytes.length)
    boxes.set(bytes.toString('ascii', start + 4, start + 8), start)
    start += length
  }
  assert.equal(boxes.get('ftyp'), 0)
  assert.ok(boxes.get('moov') < boxes.get('mdat'), 'A slow connection should get the index first')
  const movie = bytes.subarray(boxes.get('moov'), boxes.get('mdat'))
  assert.ok(movie.includes('avc1') && movie.includes('mp4a'))
  assert.ok(movie.includes('Uncanon'))
  const header = movie.indexOf('mvhd')
  assert.ok(header > 0)
  const extended = movie[header + 4] === 1
  const timescale = movie.readUInt32BE(header + (extended ? 24 : 16))
  const duration = extended
    ? Number(movie.readBigUInt64BE(header + 28))
    : movie.readUInt32BE(header + 20)
  assert.equal(duration / timescale, 50)
  assert.match(vtt, /00:00:46\.417 --> 00:00:49\.380[^\n]*\n\[A metallic click/)
})
