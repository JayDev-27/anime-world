// Only one realm may own controls, a render loop and a WebGL context.
// Shell controls (preferences, history and the transition) outlive that scope.
const cleanup = new Set()
export function onRealmExit(fn) {
  cleanup.add(fn)
}

export function listenRealm(event, fn, options) {
  window.addEventListener(event, fn, options)
  onRealmExit(() => window.removeEventListener(event, fn, options))
}

let ticket
export function drawNext(fn) {
  ticket = requestAnimationFrame(fn)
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
    renderer.forceContextLoss()
  })
}

export function leaveRealm() {
  cancelAnimationFrame(ticket)
  document.exitPointerLock?.()
  window.dispatchEvent(new Event('blur'))
  for (const dispose of [...cleanup].reverse()) dispose()
  cleanup.clear()
}
