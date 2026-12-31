// Runtime forms share a party seat, story identity and cooldowns. Gallery
// alternates that only change clothing do not acquire playable identities.
export const forms = {
  denji: { next: 'denji-human', label: 'Human form' },
  'denji-human': { next: 'denji', label: 'Chainsaw form', base: 'denji' },
  'rimuru-tempest': { next: 'rimuru-slime', label: 'Slime form' },
  'rimuru-slime': { next: 'rimuru-tempest', label: 'Human form', base: 'rimuru-tempest' },
}
export const identity = id => forms[id]?.base ?? id
export const sameHero = (a, b) => identity(a) === identity(b)
