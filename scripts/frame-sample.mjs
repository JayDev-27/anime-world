import { platform, loadavg } from 'node:os'
import { execFileSync } from 'node:child_process'

export function environment() {
  const state = { time: new Date().toISOString(), load1m: +loadavg()[0].toFixed(2) }
  if (platform() === 'darwin') {
    try {
      const power = (mode) => execFileSync('/usr/bin/pmset', ['-g', ...mode], { encoding: 'utf8' })
      state.lowPower = power([]).match(/lowpowermode\s+([01])/)?.[1] === '1'
      state.source = power(['batt']).match(/drawing from '([^']+)'/)?.[1]
    } catch {
      /* Headless runners may not expose the energy policy. */
    }
  }
  return state
}

export function stats(times) {
  if (times.length < 2) return null
  const delta = times.slice(1).map((t, i) => t - times[i])
  const sorted = delta.slice().sort((a, b) => a - b)
  const rank = (p) => +(sorted[Math.ceil(p * delta.length) - 1] ?? 0).toFixed(2)
  const duration = times.at(-1) - times[0]
  let worstSecond = null,
    lo = 0
  for (let i = 0; i < times.length; i++) {
    if (times[i] - times[0] < 999.5) continue
    while (lo + 1 < i && times[i] - times[lo + 1] >= 999.5) lo++
    const fps = ((i - lo) * 1000) / (times[i] - times[lo])
    worstSecond = +Math.min(worstSecond ?? Infinity, fps).toFixed(2)
  }
  return {
    intervals: delta.length,
    ms: +duration.toFixed(1),
    fps: +((1000 * delta.length) / duration).toFixed(2),
    worstSecond,
    median: rank(0.5),
    p95: rank(0.95),
    p99: rank(0.99),
    max: rank(1),
    // rAF stamps are quantized. Allow 0.2 ms around a 60 Hz refresh.
    over60HzBudget: delta.filter((x) => x > 1000 / 60 + 0.2).length,
    over50: delta.filter((x) => x > 50.1).length,
    over100: delta.filter((x) => x > 100.1).length,
  }
}
