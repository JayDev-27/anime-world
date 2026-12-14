import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

export async function verifyVillage(page, folder, report) {
  const session = await page.context().newCDPSession(page)
  async function snapshot() {
    await page.requestGC()
    const { usedSize, backingStorageSize } = await session.send('Runtime.getHeapUsage')
    const resources = await page.evaluate(() => window.review.snapshot())
    return { ...resources, heapBytes: usedSize, backingBytes: backingStorageSize }
  }
  Object.assign(report, await page.evaluate(() => {
    window.review = window.villageReview()
    return window.review.metadata
  }))
  assert.deepEqual(report.resolution, [2560, 1440])
  console.log('Warming the village walk on', report.renderer)
  await page.evaluate(() => window.review.lap(false))
  report.baseline = await snapshot()
  for (const dusk of [false, true, false, true]) {
    const run = await page.evaluate(value => window.review.lap(value), dusk)
    run.memory = await snapshot()
    report.runs.push(run)
    await writeFile(folder + '/village.json', JSON.stringify(report, null, 2) + '\n')
    console.log(run.light, run.frameMs, 'stalls', run.stalls, 'heap', run.memory.heapBytes)
    for (const key of ['geometries', 'textures', 'activeTiles']) {
      assert.equal(run.memory[key], report.baseline[key], key)
    }
    assert.equal(run.visited.length, 9)
  }
  for (const id of report.places) {
    for (const light of ['noon', 'dusk']) {
      await page.evaluate(([id, light]) => window.review.capture(id, light === 'dusk'), [id, light])
      await page.screenshot({ path: `${folder}/walk-${id}-${light}.jpg`, type: 'jpeg', quality: 89 })
    }
  }
  console.log('Walk captures and report saved in', folder)
}
