import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { summary } from './measure.js'

function timing(frames, cpu, gpu, crossings) {
  return {
    frameMs: summary(frames), cpuMs: summary(cpu), gpuMs: summary(gpu),
    crossingMs: summary(crossings), overBudget: frames.filter(v => v > 16.67).length,
    stalls: frames.filter(v => v > 33.34).length
  }
}

export async function verifyTerrain(page, folder, report) {
  const session = await page.context().newCDPSession(page)
  const snapshot = async () => {
    await page.requestGC()
    const { usedSize, backingStorageSize } = await session.send('Runtime.getHeapUsage')
    const resources = await page.evaluate(() => window.trial.snapshot())
    return { ...resources, heapBytes: usedSize, backingBytes: backingStorageSize }
  }
  Object.assign(report, await page.evaluate(() => {
    window.trial = window.createTrial()
    return window.trial.metadata
  }))
  assert.deepEqual(report.resolution, [2560, 1440])
  console.log('Warming one complete loop on', report.renderer)
  await page.evaluate(async () => { await window.trial.lap() })
  report.baseline = await snapshot()
  const frames = []
  const cpu = []
  const gpu = []
  const crossings = []
  for (let trip = 1; trip <= 10; trip++) {
    const run = await page.evaluate(() => window.trial.lap())
    const memory = await snapshot()
    const intervals = run.seams.map(seam => run.frames[seam.frame])
    const result = {
      trip, ...timing(run.frames, run.cpu, run.gpu, intervals),
      peakResident: run.peakResident, hits: run.hits, misses: run.misses,
      mismatches: run.seams.filter(seam => !seam.match), memory
    }
    report.runs.push(result)
    frames.push(...run.frames)
    cpu.push(...run.cpu)
    gpu.push(...run.gpu)
    crossings.push(...intervals)
    if (trip === 1) report.route = run.seams
    report.total = timing(frames, cpu, gpu, crossings)
    await writeFile(folder + '/terrain.json', JSON.stringify(report, null, 2) + '\n')
    console.log('Trip', trip, result.frameMs, 'seams', intervals.length, 'misses', run.misses,
      'stalls', result.stalls, 'heap', memory.heapBytes)
    assert.equal(run.seams.length, 14)
    assert.deepEqual(result.mismatches, [])
    assert.equal(run.misses, 0)
    assert.equal(memory.built - memory.released, memory.active + memory.ready)
    assert.equal(memory.active, report.baseline.active)
    assert.equal(memory.geometries, report.baseline.geometries)
    assert.equal(memory.textures, report.baseline.textures)
  }
  // Revisit the two closely spaced high-pass seams outside the timed intervals.
  for (const index of [4, 5]) {
    const seam = report.route[index]
    for (const offset of [-1, 1]) {
      await page.evaluate(t => window.trial.renderTrail(t), seam.time + offset / 30)
      const path = `${folder}/seam-${index + 1}-${offset < 0 ? 'before' : 'after'}.jpg`
      await page.screenshot({ path, type: 'jpeg', quality: 94 })
    }
  }
  console.log(folder, report.total)
}
