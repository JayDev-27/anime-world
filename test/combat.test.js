import assert from 'node:assert/strict'
import test from 'node:test'
import { everyone, isTraveler } from '../src/shared/allies.js'
import { effects } from '../src/shared/combat/effects.js'
import { swordsmen } from '../src/shared/combat/katana.js'
import { attackKeys, kitFor, kits, moveOf } from '../src/shared/combat/kits.js'
import { lengthOf, moves } from '../src/shared/combat/poses.js'
import { carried, propNames } from '../src/shared/combat/props.js'
import { sounds } from '../src/shared/foley.js'

const roster = everyone.map(({ id }) => id)

test('every playable character has at least four attacks of their own', () => {
  assert.deepEqual(Object.keys(kits).sort(), [...roster].sort())
  const ids = new Set()
  for (const id of roster) {
    assert.ok(kits[id].length >= attackKeys.length, id + ' needs four attacks')
    for (const attack of kits[id]) {
      assert.ok(!ids.has(attack.id), attack.id + ' belongs to two characters')
      ids.add(attack.id)
    }
  }
})

test('every attack has a name, an icon, an animation, an effect and sounds', () => {
  for (const id of roster) {
    const icons = kitFor(id).map((a) => a.icon)
    assert.equal(new Set(icons).size, icons.length, id + ' repeats an icon')
    for (const a of kitFor(id)) {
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

test('only the two travelers carry a katana, and both do', () => {
  assert.deepEqual([...swordsmen].sort(), roster.filter(isTraveler).sort())
})
