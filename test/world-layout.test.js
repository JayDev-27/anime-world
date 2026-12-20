import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
test('each README realm has one map and character directory', () => {
  const root = 'src/world'
  const names = [
    ...readFileSync('README.md', 'utf8').matchAll(/<summary><strong>\d+ · ([^<]+)/g),
  ].map((m) => m[1].toLowerCase().replace(' × ', '-x-').replaceAll(' ', '-'))
  names.unshift(
    readFileSync('README.md', 'utf8')
      .match(/^### (Naruto) ·/m)[1]
      .toLowerCase(),
  )
  assert.equal(names.length, 10)
  assert.deepEqual(
    readdirSync(root, { withFileTypes: true })
      .filter((f) => f.isDirectory())
      .map((f) => f.name)
      .sort(),
    names.sort(),
  )
  for (const name of names)
    for (const child of ['maps', 'character'])
      assert.ok(statSync(root + '/' + name + '/' + child).isDirectory())
})
