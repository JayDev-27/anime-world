// Only one realm may own controls, a render loop and a GPU context.
// Shell controls (preferences, history and the transition) outlive that scope.
const cleanup = new Set()
let temporary

// Some existing factories register their GPU cleanup while constructing a
// model. A title preview has a shorter lifetime than the first playable realm.
// Scope only the synchronous constructor, never the async loader or a frame.
export function untilAborted(signal, construct) {
  signal.throwIfAborted()
  const previous = temporary
  temporary = signal
  try {
    return construct()
  } finally {
    temporary = previous
  }
}
export function onRealmExit(fn) {
  if (temporary) temporary.addEventListener('abort', fn, { once: true })
  else cleanup.add(fn)
}

// Let keyboard activation reach the element with focus before handling game
// shortcuts. A focused menu button at a gate must never send a traveler away.
export function activatesControl(event) {
  return (
    (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') &&
    !!event.target?.closest?.(
      'button, a[href], input, select, textarea, summary, [contenteditable=true]',
    )
  )
}

export function listenRealm(event, fn, options) {
  window.addEventListener(event, fn, options)
  onRealmExit(() => window.removeEventListener(event, fn, options))
}

export function ownRenderer(renderer, scene) {
  onRealmExit(() => {
    renderer.setAnimationLoop(null)
    // Shared materials can outlive the scene through module-level caches.
    // Dispatch disposal before destroying the renderer so their listeners
    // no longer keep its context and all the old scene closures alive.
    const materials = new Set()
    scene.traverse((object) => {
      if (Array.isArray(object.material)) {
        for (const material of object.material) materials.add(material)
      } else if (object.material) materials.add(object.material)
      if (object.customDepthMaterial) materials.add(object.customDepthMaterial)
    })
    for (const material of materials) material.dispose()
    renderer.dispose()
    renderer.forceContextLoss?.()
  })
}

export function leaveRealm() {
  document.exitPointerLock?.()
  window.dispatchEvent(new Event('blur'))
  for (const dispose of [...cleanup].reverse()) dispose()
  cleanup.clear()
}
