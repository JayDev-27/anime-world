import { beats, dialogue } from './quest.js'

// Derive history from the linear campaign, including on resume. There is no
// second save and spoken text never needs to be read out of local storage.
export function transcript(index, traveler) {
  return beats.slice(0, index + 1).flatMap((beat) => {
    const line = dialogue[beat.scene][beat.line]
    if (!line) return []
    const [speaker, text] = line
    return [{ speaker: speaker === 'MC' ? traveler : speaker, text, scene: beat.scene }]
  })
}

// Stop before a choice, action, reward, camera event or chapter change.
export function spokenRun(index) {
  const scene = beats[index]?.scene
  let end = index
  while (beats[end]?.scene === scene && Number.isInteger(beats[end]?.line)) end++
  return end - index
}

// The caller tests actual rendered lines, including font metrics and wrapping.
export function paginate(text, fits) {
  if (fits(text)) return [text]
  const words = text.split(/\s+/)
  const pages = []
  for (let start = 0; start < words.length;) {
    let low = start + 1,
      high = words.length
    while (low < high) {
      const end = Math.ceil((high + low) / 2)
      if (fits(words.slice(start, end).join(' '))) low = end
      else high = end - 1
    }
    pages.push(words.slice(start, low).join(' '))
    start = low
  }
  return pages
}

export const readingTime = (text) => Math.max(4, 1.6 + text.trim().split(/\s+/).length * 0.4)
