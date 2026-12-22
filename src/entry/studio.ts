import { still } from '../render/still.ts'
import { preferences } from './settings.js'
import { resolve } from './options.js'
import { badge } from './badges.ts'
import './studio.css'

const controls = [
  ['zoom', 'Zoom', 1, 4, 0.05, '×'],
  ['roll', 'Tilt', -20, 20, 1, '°'],
  ['focus', 'Focus', 0.5, 60, 0.25, ' m'],
  ['exposure', 'Exposure', 0.5, 1.6, 0.05, '×'],
] as const
let dialog: HTMLDialogElement
function studio() {
  const panel = document.createElement('dialog')
  panel.id = 'photo-studio'
  panel.setAttribute('aria-label', 'Photo mode')
  panel.innerHTML = `<div class="framing" aria-hidden="true"></div>
 <div class="studio-menu">
   <h2>${badge('camera')} Photo mode</h2>
   <p>Drag or use the arrow keys to look around.</p>
   ${controls.map(([id, label, min, max, step]) => `<label>${label}<span data-output="${id}"></span><input name="${id}" type="range" min="${min}" max="${max}" step="${step}"></label>`).join('')}
   <label>Colour<select name="grade"><option>Natural</option><option>Cinematic</option><option>Vivid</option><option>Warm dusk</option></select></label>
   <label>Depth of field<input name="depth" type="checkbox"></label>
   <label>Grid<input name="grid" type="checkbox"></label>
   <div class="studio-actions"><button data-act="reset">Reset</button><button data-act="save">Save PNG</button></div>
   <p role="status"></p>
 </div>
 <div class="studio-tools"><button data-act="hide">Hide controls</button><button data-act="exit">Close</button></div>`
  document.body.append(panel)
  const find = (key: string) => panel.querySelector<HTMLInputElement>(`[name="${key}"]`)!
  const status = panel.querySelector<HTMLElement>('[role=status]')!
  const save = panel.querySelector<HTMLButtonElement>('[data-act=save]')!
  const grade = panel.querySelector<HTMLSelectElement>('select')!
  function sync() {
    for (const [id, , , , , suffix] of controls) {
      const v = Number(find(id).value)
      still[id] = id === 'roll' ? (v * Math.PI) / 180 : v
      panel.querySelector<HTMLElement>(`[data-output="${id}"]`)!.textContent = v + suffix
    }
    still.depth = find('depth').checked
    find('focus').disabled = !still.depth
    still.grade = grade.selectedIndex
    panel.classList.toggle('grid', find('grid').checked)
    still.revision++
  }
  function reset() {
    const q = resolve(preferences)
    const initial = { zoom: 1, roll: 0, exposure: q.exposure, focus: q.focus }
    still.pitch = still.yaw = 0
    for (const [id] of controls) find(id).value = String(initial[id])
    find('depth').checked = true
    find('grid').checked = false
    grade.selectedIndex = q.grading
    status.textContent = ''
    sync()
  }
  function hide() {
    const hidden = panel.classList.toggle('collapsed')
    panel.querySelector<HTMLElement>('[data-act=hide]')!.textContent = hidden
      ? 'Show controls'
      : 'Hide controls'
  }
  function close() {
    if (!panel.open) return
    still.active = false
    still.capture = undefined
    save.disabled = false
    still.revision++
    panel.close()
  }
  panel.oninput = sync
  panel.onclick = (e) => {
    switch ((e.target as HTMLElement).dataset.act) {
      case 'reset':
        reset()
        break
      case 'hide':
        hide()
        break
      case 'exit':
        close()
        break
      case 'save':
        save.disabled = true
        status.textContent = 'Preparing image…'
        still.capture = (blob) => {
          save.disabled = false
          if (!blob) {
            status.textContent = 'Could not save the image.'
            return
          }
          const link = document.createElement('a')
          const url = URL.createObjectURL(blob)
          link.href = url
          link.download = 'anime-world-' + Date.now() + '.png'
          link.click()
          status.textContent = 'PNG ready'
          setTimeout(() => URL.revokeObjectURL(url), 30000)
        }
        break
    }
  }
  panel.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  window.addEventListener('popstate', close)
  window.addEventListener(
    'keydown',
    (e) => {
      if (!panel.open) return
      e.stopImmediatePropagation()
      if ((e.target as Element).matches('input,select')) return
      if (e.code === 'KeyH') {
        e.preventDefault()
        if (!e.repeat) hide()
      }
      if (e.code.startsWith('Arrow')) {
        e.preventDefault()
        const step = 0.035 / still.zoom
        look(
          (+(e.code === 'ArrowLeft') - +(e.code === 'ArrowRight')) * step,
          (+(e.code === 'ArrowUp') - +(e.code === 'ArrowDown')) * step,
        )
      }
    },
    true,
  )
  let lastX = 0,
    lastY = 0
  function look(dx: number, dy: number) {
    still.yaw += dx
    still.pitch = Math.max(-1.44, Math.min(1.44, still.pitch + dy))
  }
  panel.onpointerdown = (e) => {
    if (e.target !== panel) return
    panel.setPointerCapture(e.pointerId)
    lastX = e.clientX
    lastY = e.clientY
  }
  panel.onpointermove = (e) => {
    if (!panel.hasPointerCapture(e.pointerId)) return
    const rate = 1.4 / Math.max(320, panel.clientHeight) / still.zoom
    look((lastX - e.clientX) * rate, (lastY - e.clientY) * rate)
    lastX = e.clientX
    lastY = e.clientY
  }
  panel.addEventListener('prepare', () => {
    if (panel.classList.contains('collapsed')) hide()
    reset()
  })
  return panel
}

export function openStudio() {
  dialog ??= studio()
  still.active = true
  dialog.dispatchEvent(new Event('prepare'))
  dialog.showModal()
  dialog.querySelector<HTMLElement>('[data-act=hide]')?.focus()
}
