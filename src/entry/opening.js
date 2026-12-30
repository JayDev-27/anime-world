import './opening.css'
import { preferences, setOpeningCaptions } from './settings.js'

const filmUrl = () => new URL('media/arrival.mp4?v=uncanon-1', document.baseURI).href
let mutedByViewer = false

function label(button, text) {
  button.title = text
  button.setAttribute('aria-label', text)
}

export function preloadOpening() {
  if (preferences.steady || !preferences.flashes) return
  const video = document.querySelector('#opening video')
  if (video.src === filmUrl()) return
  video.preload = 'auto'
  video.src = filmUrl()
  video.load()
}

// Resolve the current title's controls on every showing. Realm travel can
// replace the entire launch screen, including its video and text tracks.
export function showOpening() {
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
  const rotation = document.querySelector('#rotate')
  const manual = preferences.steady || !preferences.flashes

  return new Promise((resolve) => {
    const events = new AbortController()
    const { signal } = events
    let timeout, idle
    let autoMuted = false
    let resumeOnTurn = false

    function syncControls() {
      label(play, video.paused ? 'Play' : 'Pause')
      label(sound, sound.disabled ? 'Master volume is zero' : video.muted ? 'Unmute' : 'Mute')
      dialog.classList.toggle('paused', video.paused)
      dialog.classList.toggle('muted', video.muted)
      dialog.classList.toggle('offer-sound', autoMuted)
      captions.setAttribute('aria-pressed', String(preferences.captions))
      if (video.textTracks[0])
        video.textTracks[0].mode = preferences.captions ? 'showing' : 'disabled'
      read.setAttribute('aria-expanded', String(!summary.hidden))
      label(read, summary.hidden ? 'Read opening' : 'Back to film')
    }
    function reveal() {
      clearTimeout(idle)
      dialog.classList.remove('idle')
      if (!video.paused && !manual) {
        idle = setTimeout(() => dialog.classList.add('idle'), autoMuted ? 7000 : 2600)
      }
    }
    function markReady() {
      dialog.classList.add('ready')
    }
    function finish() {
      if (signal.aborted) return
      events.abort()
      clearTimeout(timeout)
      clearTimeout(idle)
      video.pause()
      video.removeAttribute('src')
      video.load()
      dialog.classList.remove('ready', 'manual', 'reading', 'idle', 'offer-sound')
      dialog.close()
      resolve()
    }
    function buffering() {
      clearTimeout(timeout)
      status.textContent = ''
      timeout = setTimeout(finish, 15000)
    }
    async function resume(autoplay = false) {
      // The landscape prompt is a second modal. Loading may continue
      // underneath it, but don't consume any of the film there.
      if (rotation?.open) {
        resumeOnTurn = true
        return
      }
      buffering()
      try {
        await video.play()
      } catch (error) {
        if (signal.aborted || error.name === 'AbortError') return
        if (error.name !== 'NotAllowedError') return finish()
        // Only an autoplay policy denial should silently change the mix.
        // A deliberate mute stays muted on every replay in this session.
        if (autoplay && !video.muted) {
          video.muted = autoMuted = true
          syncControls()
          return resume()
        }
        clearTimeout(timeout)
        if (autoMuted) video.muted = autoMuted = false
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
    on(dialog, 'pointermove', reveal)
    on(dialog, 'pointerdown', reveal)
    on(dialog, 'focusin', reveal)
    on(captions, 'click', () => {
      setOpeningCaptions(!preferences.captions)
      syncControls()
    })
    on(read, 'click', () => synopsis(summary.hidden))
    on(skip, 'click', finish)
    on(dialog, 'cancel', (e) => {
      e.preventDefault()
      if (!summary.hidden) return synopsis(false)
      finish()
    })
    on(dialog, 'keydown', (e) => {
      reveal()
      if (e.code === 'Space' && e.target === play) {
        e.preventDefault()
        if (!e.repeat) toggle()
      }
    })
    on(video, 'loadeddata', markReady)
    on(video, 'canplay', markReady)
    on(video, 'ended', () => {
      dialog.closest('#launch').classList.add('film-ended')
      finish()
    })
    on(video, 'error', finish)
    on(video, 'waiting', () => {
      if (!video.paused) buffering()
    })
    on(video, 'playing', () => {
      clearTimeout(timeout)
      markReady()
      status.textContent = ''
      syncControls()
      reveal()
    })
    on(video, 'pause', () => {
      clearTimeout(timeout)
      status.textContent = 'Paused'
      syncControls()
      reveal()
    })
    on(document, 'visibilitychange', () => {
      if (document.hidden && !video.paused) video.pause()
    })
    if (rotation) {
      const orientation = new MutationObserver(() => {
        if (rotation.open) {
          if (!video.paused) {
            resumeOnTurn = true
            video.pause()
          }
        } else if (resumeOnTurn) {
          resumeOnTurn = false
          if (!document.hidden) resume(true)
        }
      })
      orientation.observe(rotation, { attributeFilter: ['open'] })
      signal.addEventListener('abort', () => orientation.disconnect(), { once: true })
    }
    on(video, 'timeupdate', () => {
      if (video.duration > 0) progress.value = video.currentTime / video.duration
    })
    on(play, 'click', toggle)
    on(video, 'click', toggle)
    on(sound, 'click', () => {
      autoMuted = false
      mutedByViewer = video.muted = !video.muted
      syncControls()
      reveal()
    })
    progress.value = 0
    summary.hidden = true
    status.hidden = false
    status.textContent = ''
    video.style.visibility = ''
    video.volume = preferences.volume / 100
    sound.disabled = !preferences.volume
    video.muted =
      sound.disabled || mutedByViewer || preferences.muteMusic || !preferences.musicVolume
    dialog.closest('#launch').classList.remove('film-ended')
    dialog.classList.toggle('manual', manual)
    syncControls()
    dialog.showModal()
    const preloaded = video.src === filmUrl()
    if (preloaded && video.error && !manual) return finish()
    video.preload = manual ? 'metadata' : 'auto'
    if (!preloaded) video.src = filmUrl()
    if (video.readyState >= 2) markReady()
    if (manual) {
      status.textContent = 'Contains flashes and fast motion. Play, read or skip the opening.'
      play.focus()
    } else resume(true)
  })
}
