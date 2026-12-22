import { render, sounds, variants } from './foley.js'

// Recordings are made here, away from the frame loop. The most common ones
// come first and one of each kind is ready before any gets a second version.
self.onmessage = ({ data: rate }) => {
  const usual = (name) => (/^step|^switch|^jump|^splash/.test(name) ? 0 : 1)
  const order = [...sounds].sort((a, b) => usual(a) - usual(b))
  for (let v = 0; v < variants; v++)
    for (const name of order) {
      const samples = render(name, v, rate)
      self.postMessage({ name, variant: v, samples }, [samples.buffer])
    }
  self.close()
}
