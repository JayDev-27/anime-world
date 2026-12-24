import './opening.css'
import { preferences, setOpeningCaptions } from './settings.js'

const dialog = document.querySelector('#opening')
const video = dialog.querySelector('video')
const play = dialog.querySelector('#film-play')
const sound = dialog.querySelector('#film-sound')
const skip = dialog.querySelector('#film-skip')
const captions = dialog.querySelector('#film-captions')
const read = dialog.querySelector('#film-read')
const summary = dialog.querySelector('#film-summary')
const status = dialog.querySelector('#film-status')
const progress = dialog.querySelector('progress')
const replay = document.querySelector('#replay')

function label(button, text) {
  button.title = text
  button.setAttribute('aria-label', text)
}

function syncControls() {
  label(play, video.paused ? 'Play' : 'Pause')
  label(sound, video.muted ? 'Unmute' : 'Mute')
  dialog.classList.toggle('paused', video.paused)
  dialog.classList.toggle('muted', video.muted)
  captions.setAttribute('aria-pressed', String(preferences.captions))
  if (video.textTracks[0]) video.textTracks[0].mode = preferences.captions ? 'showing' : 'disabled'
  read.setAttribute('aria-expanded', String(!summary.hidden))
  label(read, summary.hidden ? 'Read opening' : 'Back to film')
}

function filmUrl() {
  return new URL('media/arrival.mp4', document.baseURI).href
}

// Start buffering the opening film while the village builds so playback begins
// immediately in full quality without flashing a black loading screen.
export function preloadOpening() {
  if (preferences.steady || !preferences.flashes) return
  const src = filmUrl()
  if (video.getAttribute('src') === src || video.src === src) return
  video.preload = 'auto'
  video.src = src
  video.load()
}

// The dialog owns input only while it is visible. Each showing gets its own
// listeners so a late media error cannot interrupt a later replay or the game.
export function showOpening() {
  return new Promise((resolve) => {
    const events = new AbortController()
    const { signal } = events
    let timeout
    function markReady() {
      dialog.classList.add('ready')
    }
    function finish() {
      if (signal.aborted) return
      events.abort()
      clearTimeout(timeout)
      video.pause()
      video.removeAttribute('src')
      video.load()
      dialog.classList.remove('ready', 'manual', 'reading')
      dialog.close()
      replay.hidden = false
      resolve()
    }
    function buffering() {
      clearTimeout(timeout)
      status.textContent = ''
      timeout = setTimeout(() => finish(), 15000)
    }
    async function resume() {
      buffering()
      try {
        await video.play()
      } catch (error) {
        if (signal.aborted || error.name === 'AbortError') return
        if (error.name !== 'NotAllowedError') return finish()
        clearTimeout(timeout)
        dialog.classList.add('manual')
        status.textContent = 'Press play to watch'
        syncControls()
        play.focus()
      }
    }
    function synopsis(show) {
      if (show) video.pause()
      summary.hidden = !show
      dialog.classList.toggle('reading', show)
      video.style.visibility = show ? 'hidden' : ''
      status.hidden = show
      syncControls()
      if (show) {
        summary.scrollTop = 0
        summary.focus()
      } else read.focus()
    }
    function toggle() {
      if (!summary.hidden) synopsis(false)
      if (video.paused) resume()
      else video.pause()
    }
    const on = (target, name, callback) => target.addEventListener(name, callback, { signal })
    on(captions, 'click', () => {
      setOpeningCaptions(!preferences.captions)
      syncControls()
    })
    on(read, 'click', () => synopsis(summary.hidden))
    on(skip, 'click', () => finish())
    on(dialog, 'cancel', (e) => {
      e.preventDefault()
      if (!summary.hidden) return synopsis(false)
      finish()
    })
    on(dialog, 'keydown', (e) => {
      if (e.code === 'Space' && e.target === play) {
        e.preventDefault()
        if (!e.repeat) toggle()
      }
    })
    on(video, 'loadeddata', markReady)
    on(video, 'canplay', markReady)
    on(video, 'ended', () => finish())
    on(video, 'error', () => finish())
    on(video, 'waiting', () => {
      if (!video.paused) buffering()
    })
    on(video, 'playing', () => {
      clearTimeout(timeout)
      markReady()
      status.textContent = ''
      syncControls()
    })
    on(video, 'pause', () => {
      clearTimeout(timeout)
      status.textContent = 'Paused'
      syncControls()
    })
    on(document, 'visibilitychange', () => {
      if (document.hidden && !video.paused) video.pause()
    })
    on(video, 'timeupdate', () => {
      if (video.duration > 0) progress.value = video.currentTime / video.duration
    })
    on(play, 'click', toggle)
    on(video, 'click', toggle)
    on(sound, 'click', () => {
      video.muted = !video.muted
      syncControls()
    })
    progress.value = 0
    summary.hidden = true
    status.hidden = false
    status.textContent = ''
    video.style.visibility = ''
    video.muted = true
    const manual = preferences.steady || !preferences.flashes
    dialog.classList.remove('ready', 'reading')
    dialog.classList.toggle('manual', manual)
    syncControls()
    dialog.showModal()
    const src = filmUrl()
    const preloaded = video.getAttribute('src') === src || video.src === src
    if (preloaded && video.error && !manual) return finish()
    video.preload = manual ? 'metadata' : 'auto'
    if (!preloaded) video.src = src
    if (video.readyState >= 2) markReady()
    if (manual) {
      status.textContent = 'Contains flashes and fast motion. Play, read or skip the opening.'
      play.focus()
    } else resume()
  })
}
