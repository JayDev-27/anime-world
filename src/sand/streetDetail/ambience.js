// Synthesized impact and cloth sounds. Use the same context and mute switch as wind.
export function ambience(audio, noise) {
  const pan = audio.createStereoPanner(),
    gain = audio.createGain()
  gain.gain.value = 0
  gain.connect(pan).connect(audio.destination)
  let next = 0
  return (a, x, z, yaw, moving) => {
    const t = audio.currentTime,
      dx = a ? a.x - x : 0,
      dz = a ? a.z - z : 0,
      d = Math.hypot(dx, dz)
    const level = a ? Math.max(0, 1 - d / 15) : 0
    pan.pan.setTargetAtTime(
      ((Math.cos(yaw) * dx - Math.sin(yaw) * dz) / Math.max(1, d)) * level,
      t,
      0.12,
    )
    gain.gain.setTargetAtTime(0.038 * level + (moving ? 0.023 : 0), t, 0.15)
    if (t < next || (!moving && !level)) return
    const workshop = a?.profile === 'craft'
    next = t + (moving ? 0.4 : workshop ? 0.67 : 2.2)
    const env = audio.createGain()
    env.connect(gain)
    env.gain.setValueAtTime(0.8, t)
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.33)
    if (workshop && !moving) {
      const tone = audio.createOscillator()
      tone.frequency.setValueAtTime(436, t)
      tone.frequency.exponentialRampToValueAtTime(184, t + 0.087)
      tone.connect(env)
      tone.start()
      tone.stop(t + 0.35)
    } else {
      const filter = audio.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = moving
        ? 340
        : { medical: 290, trade: 740, home: 485, gate: 205, watch: 360 }[
            a?.profile
          ] || 580
      const sound = audio.createBufferSource()
      sound.buffer = noise
      sound.connect(filter).connect(env)
      sound.start(t, t % 3, 0.35)
    }
  }
}
