import './opening.css'

const dialog = document.querySelector('#opening')
const video = dialog.querySelector('video')
const play = dialog.querySelector('#film-play')
const sound = dialog.querySelector('#film-sound')
const skip = dialog.querySelector('#film-skip')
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
    function toggle() {
      if (video.paused) resume()
      else video.pause()
    }
    const on = (target, name, callback) => target.addEventListener(name, callback, { signal })
    on(skip, 'click', () => finish())
    on(dialog, 'cancel', (e) => {
      e.preventDefault()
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
    syncControls()
    dialog.showModal()
    video.src = new URL('media/arrival.mp4', document.baseURI).href
    resume()
  })
}
