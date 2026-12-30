import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { URL } from 'node:url'
import { tracks, createScore } from '../src/shared/realm-music.js'
import { realms } from '../src/shared/realm-path.js'

test('Every gate maps to a distinct local recording, including all three island routes', () => {
  assert.deepEqual(Object.keys(tracks).sort(),Object.keys(realms).sort())
  const first = new Set()
  for (const [id, url] of Object.entries(tracks)) {
    const path = new URL(url)
    assert.equal(path.protocol, 'file:')
    assert.ok(path.pathname.endsWith('/maps/music/'+id+'.mp3'))
    const mp3 = readFileSync(path)
    assert.ok(mp3.length > 500000, id)
    assert.ok(mp3.subarray(0,3).toString() === 'ID3' || mp3[0] === 255, id)
    first.add(mp3.subarray(40000,40192).toString('hex'))
  }
  assert.equal(first.size,Object.keys(realms).length)
})

function mixer(fetcher, decoder = bytes => bytes) {
  const sources = [], requests = []
  const context = {
    state:'running', currentTime:4,
    decodeAudioData: decoder,
    createBufferSource() {
      const node = {
        start(time) { this.started = time },
        stop(time) { this.stopped = time },
        connect(next) { return this.level = next },
        disconnect() { this.disconnected = true },
      }
      sources.push(node)
      return node
    },
    createGain() {
      const log = []
      return {
        log,
        gain: {
          value: 1,
          cancelScheduledValues(t) { log.push(['cancel', t]) },
          setValueAtTime(value,t) { log.push(['set',value,t]) },
          linearRampToValueAtTime(value,t) { log.push(['ramp',value,t]) },
        },
        connect(output) { this.output = output },
        disconnect() { this.disconnected = true },
      }
    },
  }
  const score = createScore(context, 'songs', (url,init) => {
    requests.push([url,init.signal])
    return fetcher?.(url,init) ?? { ok: true, arrayBuffer: () => url }
  })
  return { ...score, requests, context, sources }
}

test('Duplicate visits reuse the loop and transitions release both source and gain', async () => {
  const { play, requests, sources, context } = mixer()
  await Promise.all([play('leaf'),play('leaf')])
  await play('leaf')
  assert.equal(requests.length,1)
  const leaf = sources[0]
  assert.equal(leaf.loop,true)
  assert.equal(leaf.buffer, tracks.leaf)
  assert.equal(leaf.level.output, 'songs')
  assert.deepEqual(leaf.level.log,[['set',0,4],['ramp',1,4.85]])
  context.currentTime = 12
  await play('rain')
  assert.equal(sources[1].started,12)
  assert.equal(leaf.stopped,12.85)
  assert.deepEqual(leaf.level.log.at(-1),['ramp',0,12.85])
  leaf.onended()
  assert.ok(leaf.disconnected && leaf.level.disconnected)
  assert.equal(leaf.buffer,null)
  assert.equal(sources[1].stopped,undefined)
})

test('A muted transfer and a late decoder cannot play the previous realm on unmute', async () => {
  let ready, unblock
  const loaded = new Promise(resolve => { ready=resolve })
  const {play, clear, requests, sources} = mixer(null, url => {
    if (url!==tracks.titan) return url
    return new Promise(resolve => { unblock=resolve; ready() })
  })
  await play('rain')
  const last = play('titan')
  await loaded
  clear()
  assert.ok(requests[1][1].aborted)
  assert.equal(sources[0].stopped,4)
  assert.deepEqual(sources[0].level.log.at(-1),['set',0,4])
  await play('ocean')
  unblock(tracks.titan)
  await last
  assert.deepEqual(sources.map(node=>node.buffer),[tracks.rain,tracks.ocean])
})

test('A missing or undecodable recording leaves the next gate usable', async () => {
  const { play, requests, sources } = mixer(url => {
    if (url===tracks.sand) return { ok:false }
  }, url => {
    if (url===tracks.bleach) throw new Error('invalid audio')
    return url
  })
  await play('leaf')
  await play('sand')
  assert.ok(sources[0].stopped)
  await play('bleach')
  await play('__proto__')
  assert.equal(requests.length,3)
  await play('water')
  assert.equal(sources.length,2)
  assert.equal(sources[1].buffer,tracks.water)
})
