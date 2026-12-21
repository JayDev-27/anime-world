// Same screen-space glyph on both charts. The raised arch remains clickable
// when the traveler arrow occupies the precise landing coordinate.
export function portalPin(gate, go) {
  const title = gate.id === 'leaf' ? 'Leaf portal' : 'Sand portal'
  const badge = `<path fill="#101e2c" stroke="#ecca84" stroke-width="2" d="M0 0L-13-18A16 16 0 1 1 13-18Z"/>`
  const arch = `<path fill="none" stroke="#60e1d2" stroke-width="3" d="M-7-20V-28A7 7 0 0 1 7-28V-20M-10-20H10"/>
    <path fill="#fff7da" d="M0-32L3-27L0-22L-3-27Z"/>`
  // The desert checkpoint lies immediately north of the Sand gate.
  const art =
    gate.id === 'sand'
      ? `<g transform="scale(1 -1)">${badge}</g><g transform="translate(0 53)">${arch}</g>`
      : badge + arch
  const pin = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  pin.innerHTML = `<title>${title}</title><g class="pin-art">${art}</g>`
  pin.classList.add('pin')
  pin.dataset.portal = gate.id
  pin.style.cursor = 'pointer'
  pin.setAttribute('role', 'button')
  pin.setAttribute('aria-label', title)
  const button = document.createElement('button')
  button.dataset.portal = gate.id
  button.innerHTML = `<svg width="26" height="32" viewBox="-18 -46 36 48" aria-hidden="true">${badge}${arch}</svg><span>${title}</span>`
  button.title = 'Return to the ' + title
  button.onclick = pin.onclick = go
  return { button, pin, tags: title.toLowerCase() + ' realm gate waygate' }
}
