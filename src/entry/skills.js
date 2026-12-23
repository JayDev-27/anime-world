// Attack buttons look and sit the same in every realm: a ring of round
// buttons at the bottom left, the first and largest anchoring the corner.
// The ring refills as the technique recovers.
// One list for every realm, duel and page. The first is the mouse.
export const powerKeys = ['Click', 'Q', 'E', 'Z', 'X']
export const powerOf = (code) => (code.startsWith('Key') ? powerKeys.indexOf(code.slice(3)) : -1)

export const glyphs = {
  wind: 'M2 9Q12 1 20 6T12 11Q16 7 19 10M2 14Q14 10 16 17T7 18',
  flame: 'M12 2Q11 8 6 11T9 21Q7 16 13 13Q17 17 14 21Q24 17 16 8L15 12Z',
  target:
    'M12 1V6M1 12H6M12 23V18M23 12H18M20 12A8 8 0 1 0 4 12A8 8 0 1 0 20 12M15 12A3 3 0 1 0 9 12A3 3 0 1 0 15 12',
  blades: 'M4 3L20 19M20 3L4 19M15 20L21 14M3 14L9 20',
  shield: 'M12 2L20 5V11Q20 18 12 22Q4 18 4 11V5ZM12 7V17M8 11H16',
  meteor: 'M14 3L9 8M20 4L12 12M21 10L16 15M13 16A5 5 0 1 1 3 16A5 5 0 1 1 13 16',
  hawk: 'M12 20Q11 14 2 11Q8 11 9 8Q6 6 3 6Q10 2 12 8Q14 2 21 6Q18 6 15 8Q16 11 22 11Q13 14 12 20Z',
  titan: 'M3 20H21M5 20V13L8 11V6L12 3L16 6V11L19 13V20M10 9H11M13 9H14M10 20V15H14V20',
  sword: 'M20 3L9 14M20 3L19 8L11 16M20 3L15 4L7 12M5 12L12 19M8 16L3 21',
}

export function skill(key, label, icon, tone, button = document.createElement('button')) {
  button.type = 'button'
  button.classList.add('skill')
  if (label) button.setAttribute('aria-label', `${label} (${key})`)
  button.style.setProperty('--tone', tone)
  button.innerHTML = `<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg><b></b></i><span><kbd>${key}</kbd><em>${label}</em></span>`
  return button
}
const write = (node, text) => {
  if (node.textContent !== text) node.textContent = text
}
// `ready` runs from 0 to 1. `count` is shown in the middle while it waits.
export function recover(button, ready, count = '', disabled = ready < 1) {
  if (button.disabled !== disabled) button.disabled = disabled
  const turn = ready.toFixed(2)
  if (button.style.getPropertyValue('--ready') !== turn) button.style.setProperty('--ready', turn)
  write(button.querySelector('b'), count)
}
export const rename = (button, label) => write(button.querySelector('em'), label)
