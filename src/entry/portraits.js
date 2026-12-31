import alex from './male-face.webp'
import anya from './female-face.webp'

// The title is visible before the character renderer is ready. These are
// 512px renders of the two default travelers from the party photo studio.
export const slots = [
  { id: 'male', name: 'Alex', portrait: alex },
  { id: 'female', name: 'Anya', portrait: anya },
]
export function portrait(slot) {
  return `<img class="profile" src="${slot.portrait}" alt="" width="512" height="512" draggable="false">`
}
