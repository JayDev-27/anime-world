import assert from 'node:assert/strict'
import test from 'node:test'
import { bystanders, harm, rules } from '../src/shared/combat/bystanders.js'

const spot = { x: 0, y: 0, z: 2 },
  player = { x: 0, y: 0, z: 0 }
function town() {
  const puffs = []
  const folk = bystanders({ puff: (s) => puffs.push(s.id) })
  const run = (seconds, from = player) => {
    let laid
    for (let t = 0; t < seconds; t += 0.05) {
      folk.begin(0.05, from)
      laid = folk.meet('cook', spot.x, spot.y, spot.z)
    }
    return laid
  }
  run(0.1)
  folk.begin(0.05, player)
  return { folk, run, puffs }
}

test('a blow in the middle of a tick finds the people of the last one', () => {
  const { folk } = town()
  assert.equal(folk.aim(player, 0, 3)?.id, 'cook')
  assert.equal(folk.aim(player, Math.PI, 3), undefined)
  assert.equal(folk.strike(spot, 1, 0, player).hits, 1)
  assert.equal(folk.state('cook'), 'stagger')
  assert.equal(folk.speaks('cook'), false)
})

test('enough blows knock a person down, and they always come back', () => {
  const { folk, run, puffs } = town()
  const needed = Math.ceil(rules.health / harm[0])
  for (let i = 0; i < needed; i++) {
    folk.strike(spot, 1, 0, player)
    if (i < needed - 1) run(0.3)
  }
  assert.equal(folk.state('cook'), 'down')
  assert.equal(folk.strike(spot, 1, 3, player).hits, 0, 'nobody is hit on the ground')
  assert.ok(run(0.8).fall > 1.3, 'the body reaches the ground')
  assert.equal(run(rules.down), null, 'then leaves')
  const far = { x: 40, y: 0, z: 0 }
  run(rules.away + 1, far)
  assert.equal(folk.state('cook'), 'well')
  assert.equal(folk.speaks('cook'), true)
  assert.deepEqual(puffs, ['cook', 'cook'])
})

test('standing on the spot delays a return but cannot prevent it', () => {
  const { folk, run } = town()
  folk.strike(spot, 1, 3, player)
  run(rules.down + rules.away + 2)
  assert.equal(folk.state('cook'), 'away')
  run(rules.away + 2)
  assert.equal(folk.state('cook'), 'well')
})
