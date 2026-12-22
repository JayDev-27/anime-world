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

// The dialog owns input only while it is visible. Each showing gets its own
// listeners so a late media error cannot interrupt a later replay or the game.
export function showOpening() {
  return new Promise((resolve) => {
    const events = new AbortController()
    const { signal } = events
    let timeout
    function finish() {
      if (signal.aborted) return
      events.abort()
      clearTimeout(timeout)
      video.pause()
      video.removeAttribute('src')
      video.load()
      dialog.close()
      replay.hidden = false
      resolve()
    }
    function buffering() {
      clearTimeout(timeout)
      status.textContent = 'Loading opening…'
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
        status.textContent = 'Press play to watch'
        syncControls()
        play.focus()
      }
    }
    function synopsis(show) {
      if (show) video.pause()
      summary.hidden = !show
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
    on(video, 'ended', () => finish())
    on(video, 'error', () => finish())
    on(video, 'waiting', () => {
      if (!video.paused) buffering()
    })
    on(video, 'playing', () => {
      clearTimeout(timeout)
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
    video.style.visibility = ''
    video.muted = true
    syncControls()
    dialog.showModal()
    const manual = preferences.steady || !preferences.flashes
    video.preload = manual ? 'metadata' : 'auto'
    video.src = new URL('media/arrival.mp4', document.baseURI).href
    if (manual) {
      status.textContent = 'Contains flashes and fast motion. Play, read or skip the opening.'
      play.focus()
    } else resume()
  })
}
