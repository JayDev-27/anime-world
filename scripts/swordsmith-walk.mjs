/* global window */
import assert from 'node:assert/strict'

export const stats = (p) => p.evaluate(() => window.valleyStats())

// Facing into a house, right follows the first flight and forward enters the room.
export async function doorway(p, enter = true) {
  const key = enter ? 'w' : 's'
  await p.keyboard.down(key)
  try {
    await p.waitForFunction(
      (inside) => {
        const v = window.valleyStats()
        return !v.crossing && (v.room != null) === inside
      },
      enter,
      { timeout: 6500 },
    )
  } finally {
    await p.keyboard.up(key)
  }
}
export async function walk(p, key, end, run = false) {
  const axis = 'da'.includes(key) ? 'x' : 'z'
  const sign = 'ds'.includes(key) ? 1 : -1
  if (run) await p.keyboard.down('Shift')
  await p.keyboard.down(key)
  try {
    await p.waitForFunction(
      ({ axis, sign, end }) => (window.valleyStats()[axis] - end) * sign >= 0,
      { axis, sign, end },
    )
  } finally {
    await p.keyboard.up(key)
    if (run) await p.keyboard.up('Shift')
  }
}

export async function crossRoom(p, direction) {
  const { depth } = await stats(p)
  await walk(p, 'w', depth - 0.55)
  await walk(p, direction > 0 ? 'a' : 'd', -direction * 2.95)
  await walk(p, 's', depth + 0.98)
}

export async function flight(p, direction, run = false) {
  const before = await stats(p)
  if (before.x * direction > 0) await crossRoom(p, direction)
  await walk(p, direction > 0 ? 'd' : 'a', direction * 2.93, run)
  const after = await stats(p)
  assert.equal(after.level, before.level + direction)
  assert.ok(Math.abs(after.y - after.level * 3.2) < 0.001)
  assert.equal(after.stairs, false)
  assert.equal(after.room, before.room)
}
