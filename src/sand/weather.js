import * as T from 'three'
import { random } from '../leaf/route.js'
export function weather(scene, sun) {
  let storm = 0,
    mode = 0,
    night = 0,
    source,
    gain,
    audio
  const moon = new T.Color(0x132344)
  const sky = scene.children.find((o) => o.isHemisphereLight)
  const day = new T.Color(0x93c9e2),
    evening = new T.Color(0x674457),
    dust = new T.Color(0xcc9868)
  const haze = new T.Color(0xe4e5da),
    late = new T.Color(0xc37763)
  return {
    get night() {
      return night
    },

    change() {
      mode = (mode + 1) % 3
      return ['Clear', 'Wind', 'Sandstorm'][mode]
    },
    async sound() {
      if (!audio) {
        audio = new AudioContext()
        const buffer = audio.createBuffer(
          1,
          audio.sampleRate * 4,
          audio.sampleRate,
        )
        const rand = random(481)
        const channel = buffer.getChannelData(0)
        for (let i = 0; i < channel.length; i++) channel[i] = 2 * rand() - 1
        source = audio.createBufferSource()
        source.buffer = buffer
        source.loop = true
        const filter = audio.createBiquadFilter()
        filter.frequency.value = 480
        gain = audio.createGain()
        gain.gain.value = 0
        source.connect(filter).connect(gain).connect(audio.destination)
        source.start()
        await audio.resume()
      } else if (audio.state === 'running') await audio.suspend()
      else await audio.resume()
      return audio.state === 'running' ? 'Wind audio on' : 'Wind audio muted'
    },
    tick(dt, t, time) {
      const phase =
        time < 165
          ? 0
          : time < 180
            ? (time - 165) / 15
            : time < 250
              ? 1
              : time < 270
                ? 1 + (time - 250) / 20
                : time < 345
                  ? 2
                  : (360 - time) / 7.5
      storm += (mode * 0.5 - storm) * Math.min(1, dt * 1.8)
      night += (phase * 0.5 - night) * Math.min(1, dt * 1.6)
      sun.intensity = 2.1 - night * 1.55 - storm * 0.42
      scene.background.copy(day).lerp(evening, night).lerp(dust, storm)
      scene.fog.color.copy(haze).lerp(late, night).lerp(dust, storm)
      const darkness = Math.max(0, night * 2 - 1)
      scene.background.lerp(moon, darkness * 0.94)
      scene.fog.color.lerp(moon, darkness * 0.86)
      sky.intensity = 1.7 - night * 1.06
      scene.fog.density = 0.00195 + storm * 0.045
      if (gain && audio.state === 'running')
        gain.gain.setTargetAtTime(
          0.055 + 0.015 * Math.sin(t * 0.001) + storm * 0.13,
          audio.currentTime,
          0.2,
        )
      return storm
    },
  }
}
