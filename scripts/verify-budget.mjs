import { readFile } from 'node:fs/promises'
import process from 'node:process'
import console from 'node:console'

// Read saved timing evidence without opening a browser. Keep this separate
// from measuring so a failed run still leaves all samples for diagnosis.
export function ultraBudget(report) {
  const issues = []
  const { samples, quality, errors, route, laps } = report
  if (quality !== 'ultra') issues.push('Expected the Ultra preset')
  if (errors?.length !== 0) issues.push('Missing or failed browser checks')
  if (!samples?.length || !route?.length || !Number.isInteger(laps) || laps < 1)
    return issues.concat('Missing route samples')
  const expected = new Set()
  for (let lap = 1; lap <= laps; lap++) {
    for (const id of route) {
      if (lap > 1 && id === 'street' && route.includes('leaf')) continue
      expected.add(`${id} lap ${lap}`)
    }
  }
  for (const { id, lap, surface, warm } of samples) {
    const label = `${id} lap ${lap}`
    if (!expected.delete(label)) issues.push(label + ' was unexpected or repeated')
    if (surface?.width !== 1920 || surface?.height !== 1080 || surface.backend !== report.backend)
      issues.push(label + ' has the wrong drawing buffer or backend')
    if (!Number.isFinite(warm?.fps) || !Number.isFinite(warm.worstSecond))
      issues.push(label + ' has no complete one-second window')
    else if (Math.min(warm.fps, warm.worstSecond) < 30)
      issues.push(
        `${label} averaged ${warm.fps} FPS and reached ${warm.worstSecond} in its slowest second`,
      )
  }
  for (const label of expected) issues.push('Missing ' + label)
  return issues
}

if (import.meta.main) {
  const paths = process.argv.slice(2)
  if (!paths.length) {
    console.error('Pass one or more Ultra timing reports from scripts/verify-renderer.mjs')
    process.exitCode = 2
  }
  for (const path of paths) {
    const report = JSON.parse(await readFile(path, 'utf8'))
    const issues = ultraBudget(report)
    console.log(path, issues.length ? 'below target or incomplete' : 'passed for the sampled views')
    for (const issue of issues) console.error('  ' + issue)
    if (issues.length) process.exitCode = 1
  }
}
