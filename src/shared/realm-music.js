// Vite emits URLs here. Only the destination the player enters fetches audio.
export const tracks = {
  leaf: new URL('../world/naruto/maps/music/leaf.mp3', import.meta.url).href,
  sand: new URL('../world/naruto/maps/music/sand.mp3', import.meta.url).href,
  rain: new URL('../world/naruto/maps/music/rain.mp3', import.meta.url).href,
  ocean: new URL('../world/one-piece/maps/music/ocean.mp3', import.meta.url).href,
  water: new URL('../world/one-piece/maps/music/water.mp3', import.meta.url).href,
  enies: new URL('../world/one-piece/maps/music/enies.mp3', import.meta.url).href,
  swordsmith: new URL('../world/demon-slayer/maps/music/swordsmith.mp3', import.meta.url).href,
  castle: new URL('../world/demon-slayer/maps/music/castle.mp3', import.meta.url).href,
  clover: new URL('../world/black-clover/maps/music/clover.mp3', import.meta.url).href,
  bleach: new URL('../world/bleach/maps/music/bleach.mp3', import.meta.url).href,
  jjk: new URL('../world/jujutsu-kaisen/maps/music/jjk.mp3', import.meta.url).href,
  solo: new URL('../world/solo-leveling/maps/music/solo.mp3', import.meta.url).href,
  chainsaw: new URL('../world/chainsaw-man/maps/music/chainsaw.mp3', import.meta.url).href,
  dragon: new URL('../world/dragon-ball/maps/music/dragon.mp3', import.meta.url).href,
  titan: new URL('../world/attack-on-titan/maps/music/titan.mp3', import.meta.url).href,
  ghoul: new URL('../world/tokyo-ghoul/maps/music/ghoul.mp3', import.meta.url).href,
  alchemy: new URL('../world/fullmetal-alchemist/maps/music/alchemy.mp3', import.meta.url).href,
  tempest: new URL('../world/tensura/maps/music/tempest.mp3', import.meta.url).href,
  frieren: new URL('../world/frieren/maps/music/frieren.mp3', import.meta.url).href,
  academy: new URL('../world/my-hero-academia/maps/music/academy.mp3', import.meta.url).href,
}

const fade = 0.85

export function createScore(context, output, request = fetch) {
  let current, pending
  function retire(immediate = false) {
    if (!current) return
    const { node, level } = current
    current = undefined
    const now = context.currentTime
    const gain = level.gain
    const volume = gain.value
    gain.cancelScheduledValues(now)
    gain.setValueAtTime(volume, now)
    const end = immediate ? now : now + fade
    if (immediate) gain.setValueAtTime(0, now)
    else gain.linearRampToValueAtTime(0, end)
    node.stop(end)
  }

  async function play(id) {
    if (pending && pending.id === id) return
    pending?.abort.abort()
    pending = undefined
    if (current?.id === id) return
    if (!Object.hasOwn(tracks, id)) return retire()
    const abort = new AbortController()
    pending = { id, abort }
    try {
      const response = await request(tracks[id], { signal: abort.signal })
      if (!response.ok) throw new Error('Music unavailable')
      const data = await response.arrayBuffer()
      if (abort.signal.aborted) return
      const buffer = await context.decodeAudioData(data)
      // A browser decoder can finish long after another crossing.
      if (abort.signal.aborted || context.state === 'closed') return
      const node = context.createBufferSource()
      const level = context.createGain()
      node.buffer = buffer
      node.loop = true
      node.connect(level).connect(output)
      node.onended = () => {
        node.disconnect()
        level.disconnect()
        node.buffer = null
      }
      retire()
      const now = context.currentTime
      level.gain.setValueAtTime(0, now)
      level.gain.linearRampToValueAtTime(1, now + fade)
      node.start(now)
      current = { id, node, level }
    } catch {
      // A missing track should leave a quiet realm and working effects.
      if (!abort.signal.aborted) retire()
    } finally {
      if (pending?.abort === abort) pending = undefined
    }
  }
  // A muted crossing must discard the old destination, including a
  // decoder that has already received all bytes. No new request until unmute.
  function clear() {
    pending?.abort.abort()
    pending = undefined
    retire(true)
  }
  return { play, clear }
}
