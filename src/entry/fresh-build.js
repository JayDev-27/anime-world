// A deployment replaces every hashed file. A tab opened before it asks for
// names that no longer exist, so characters, the creator and realms would
// stop loading. Reload once into the new build when that is the reason.
const key = 'aw:build-reload'

export function outdated(entry, html) {
  return !!entry && /<script[^>]+type="module"/.test(html) && !html.includes(entry)
}

let checking = false
export async function refreshBuild() {
  if (checking) return false
  checking = true
  try {
    const entry = document.querySelector('script[type="module"][src]')?.getAttribute('src')
    const page = await fetch(location.pathname, { cache: 'no-store' })
    if (!page.ok || !outdated(entry, await page.text())) return false
    // One reload for each old build. A second failure is a different fault.
    if (sessionStorage.getItem(key) === entry) return false
    sessionStorage.setItem(key, entry)
    location.reload()
    return true
  } catch {
    // Offline or private storage: the screen's own error message stands.
    return false
  } finally {
    checking = false
  }
}

globalThis.addEventListener?.('vite:preloadError', refreshBuild)
