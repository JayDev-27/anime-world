// Keep both the place name on the card and the series title people type.
const otherNames = {
  'Hidden Leaf': 'Naruto Konoha',
  'Beyond the main gate': 'Attack on Titan AOT',
  'Swordsmith Village': 'Demon Slayer Kimetsu no Yaiba Infinity Castle',
  'Water Seven': 'One Piece',
  'Clover Kingdom': 'Black Clover',
  'Soul Society': 'Bleach Seireitei',
  'My Hero Academia': 'MHA Boku no Hero Academia',
  'Attack on Titan': 'AOT Shingeki no Kyojin',
  'Fullmetal Alchemist': 'FMA Brotherhood',
  'Chainsaw Man': 'CSM',
  Tensura: 'That Time I Got Reincarnated as a Slime',
}
const normalize = (text) => text.normalize('NFKD').toLowerCase()
  .replace(/[\p{M}’']/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

// Index the descriptions once per dialog. Searching must never load any meshes.
export function characterFinder(people, kitFor) {
  const index = people.map(({ id, name, realm, home, note, skill }) => [
    id,
    normalize([id, name, realm, home, otherNames[home], note, skill,
      ...kitFor(id).map((a) => a.name)].join(' ')),
  ])
  return (query) => {
    const terms = normalize(query).split(' ')
    const ids = new Set()
    for (const [id, row] of index) if (terms.every((term) => row.includes(term))) ids.add(id)
    return ids
  }
}
