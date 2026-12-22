import { backdrop } from '../../../../shared/atmosphere.js'
import { lightLevels } from '../../../../render/daylight.ts'
import { gameSound } from '../../../../shared/sound.ts'
import { ambience } from './streetDetail/ambience.js'
import * as T from 'three'
import { random } from '../route.js'
export function weather(scene, sun) {
  let storm = 0,
    mode = 0,
    night = 0,
    source,
    output,
    enabled = false,
    gain,
    spatial,
    audio
  const highCloud = backdrop(scene, sun, { value: 0 }, { value: 0 }, 'arid')
  const { desert, dunesNight } = lightLevels
  const moon = new T.Color(0x132344)
  const sky = scene.children.find((o) => o.isHemisphereLight)
  const day = new T.Color(0x8bc8df),
    evening = new T.Color(0x674457),
    dust = new T.Color(0xcc9868)
  const haze = new T.Color(0xf7dfbc),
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
        const bus = gameSound()
        if (!bus) return 'Wind unavailable · Check sound volume'
        audio = bus.context
        output = audio.createGain()
        output.gain.value = 0
        output.connect(bus.output)
        const buffer = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate)
        const rand = random(481)
        const channel = buffer.getChannelData(0)
        for (let i = 0; i < channel.length; i++) channel[i] = 2 * rand() - 1
        spatial = ambience(audio, buffer, output)
        source = audio.createBufferSource()
        source.buffer = buffer
        source.loop = true
        const filter = audio.createBiquadFilter()
        filter.frequency.value = 480
        gain = audio.createGain()
        gain.gain.value = 0
        source.connect(filter).connect(gain).connect(output)
        source.start()
      }
      enabled = !enabled
      output.gain.setTargetAtTime(enabled ? 1 : 0, audio.currentTime, 0.016)
      if (enabled && audio.state === 'suspended') await audio.resume()
      return enabled ? 'Wind audio on' : 'Wind audio muted'
    },
    dispose() {
      source?.stop()
      output?.disconnect()
      source = output = spatial = gain = audio = undefined
      enabled = false
    },
    street(active, { x, y, z }, yaw, moving) {
      if (!enabled || !spatial || audio.state !== 'running') return
      let closest,
        d = 15
      for (const a of active)
        if (a.r) {
          const dist = Math.hypot(x - a.x, z - a.z, y - a.y)
          if (dist < d) {
            closest = a
            d = dist
          }
        }
      spatial(closest, x, z, yaw, moving)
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
      sun.intensity = T.MathUtils.lerp(desert.key, dunesNight.key, night) - storm * 0.42
      scene.background.copy(day).lerp(evening, night).lerp(dust, storm)
      scene.fog.color.copy(haze).lerp(late, night).lerp(dust, storm)
      const darkness = Math.max(0, night * 2 - 1)
      scene.background.lerp(moon, darkness * 0.94)
      scene.fog.color.lerp(moon, darkness * 0.86)
      sky.color.setHex(0xc1d4ff).lerp(moon, darkness * 0.42)
      sky.intensity = T.MathUtils.lerp(desert.fill, dunesNight.fill, night)
      highCloud.clock.value = t * 0.001
      highCloud.cover.value = storm
      highCloud.dusk.value = Math.min(1, night * 2)
      highCloud.night.value = darkness
      scene.fog.density = 0.00195 + storm * 0.045
      if (enabled && gain && audio.state === 'running')
        gain.gain.setTargetAtTime(
          0.055 + 0.015 * Math.sin(t * 0.001) + storm * 0.13,
          audio.currentTime,
          0.2,
        )
      return storm
    },
  }
}
