// Short two-pipe steam whistle synthesised locally. Start only on boarding.
export function whistle() {
  let context, gain
  function tune(volume) {
    if (gain) gain.gain.setTargetAtTime(volume / 100, context.currentTime, 0.015)
  }
  function signal(volume, arrival = false) {
    if (!volume || !globalThis.AudioContext) return
    if (!context) {
      context = new AudioContext()
      gain = context.createGain()
      gain.connect(context.destination)
    }
    tune(volume)
    context.resume().catch(() => {})
    for (const offset of arrival ? [0, 0.39] : [0]) {
      const t = context.currentTime + offset
      for (const frequency of [392, 493.88, 784]) {
        const pipe = context.createOscillator(),
          breath = context.createGain()
        const peak = frequency > 700 ? 0.013 : 0.049
        pipe.frequency.setValueAtTime(frequency * 0.93, t)
        pipe.frequency.exponentialRampToValueAtTime(frequency, t + 0.067)
        const length = arrival ? 0.32 : 1.11
        pipe.frequency.exponentialRampToValueAtTime(0.974 * frequency, t + length)
        breath.gain.setValueAtTime(0, t)
        breath.gain.linearRampToValueAtTime(peak, t + 0.081)
        breath.gain.setValueAtTime(peak * 0.94, t + length * 0.62)
        breath.gain.linearRampToValueAtTime(0, t + length)
        pipe.connect(breath).connect(gain)
        pipe.start(t)
        pipe.stop(t + length + 0.02)
      }
    }
  }
  return { tune, signal }
}
