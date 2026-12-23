import assert from 'node:assert/strict'
import test from 'node:test'
import { powers } from '../src/world/naruto/maps/sand/raid.js'
import { harm } from '../src/shared/combat/bystanders.js'
import { everyone, isTraveler } from '../src/shared/allies.js'
import { effects } from '../src/shared/combat/effects.js'
import { swordsmen } from '../src/shared/combat/katana.js'
import { attackKeys, kitFor, kits, moveOf, shows } from '../src/shared/combat/kits.js'
import { lengthOf, moves } from '../src/shared/combat/poses.js'
import { carried, propNames } from '../src/shared/combat/props.js'
import { corps } from '../src/world/demon-slayer/character/corps-cast.js'
import { sounds } from '../src/shared/foley.js'
import { originals } from '../src/shared/original.js'

const roster = everyone.map(({ id }) => id)
const residents = originals.map(({ id }) => id)
const all = { ...kits, ...shows }

test('every playable character has a mouse attack and four powers of their own', () => {
  assert.deepEqual(Object.keys(kits).sort(), [...roster].sort())
  // The original residents are met on the road. They show their attacks there.
  assert.deepEqual(Object.keys(shows).sort(), [...residents].sort())
  assert.ok(!residents.some((id) => roster.includes(id)))
  const ids = new Set()
  for (const id of [...roster, ...residents]) {
    assert.ok(all[id].length >= attackKeys.length, id + ' needs five attacks')
    for (const attack of all[id]) {
      assert.ok(!ids.has(attack.id), attack.id + ' belongs to two characters')
      ids.add(attack.id)
    }
  }
})

test('every attack has a name, an icon, an animation, an effect and sounds', () => {
  for (const id of roster) assert.equal(kitFor(id), kits[id])
  for (const id of [...roster, ...residents]) {
    const icons = all[id].map((a) => a.icon)
    assert.equal(new Set(icons).size, icons.length, id + ' repeats an icon')
    for (const a of all[id]) {
      assert.ok(a.name && a.note, a.id + ' needs a name and a note')
      assert.match(a.icon ?? '', /^M/, a.id + ' needs an icon')
      assert.match(String(a.color), /^#[0-9a-f]{6}$/i, a.id + ' needs a colour')
      assert.equal(typeof effects[a.id], 'function', a.id + ' needs an effect')
      const steps = Array.isArray(a.move) ? a.move.length : 1
      for (let i = 0; i < steps; i++) {
        const move = moveOf(a, i)
        assert.ok(moves[move], `${a.id} needs the animation ${move}`)
        assert.ok(lengthOf(move) >= a.wind, `${a.id} hits after ${move} has ended`)
      }
      assert.equal(a.sound.length, 2, a.id + ' needs a release and a hit sound')
      for (const s of a.sound) assert.ok(sounds.includes(s), `${a.id} plays the unknown sound ${s}`)
      assert.ok(a.wind > 0 && a.radius > 0 && a.range > 0, a.id + ' has no reach')
    }
  }
})

test('props carried by an attack exist', () => {
  for (const value of Object.values(carried))
    for (const name of [value].flat()) assert.ok(propNames.includes(name), name)
})

test('only the travelers and the valley’s swordsmen carry a sword on the hip', () => {
  // These four fight with claws, a pair of blades, or an axe and a flail.
  const others = ['nezuko', 'inosuke', 'sound', 'stone']
  const valley = Object.keys(corps).filter((id) => !others.includes(id))
  assert.deepEqual([...swordsmen].sort(), [...roster.filter(isTraveler), ...valley].sort())
  // Each draws their own sword, and nobody else's.
  for (const id of roster) {
    const swords = [carried[id]].flat().filter((name) => name.startsWith('katana-'))
    assert.deepEqual([...new Set(swords)], swordsmen.includes(id) ? ['katana-' + id] : [], id)
  }
})

test('every attack slot does harm in every realm', () => {
  for (const kit of Object.values(all)) assert.equal(harm.length, kit.length)
  for (const n of harm) assert.ok(n > 0)
  // The Hidden Sand siege keeps its own table for raiders and walls.
  assert.equal(powers.length, harm.length)
  for (const { damage } of powers) assert.ok(damage > 0)
})
