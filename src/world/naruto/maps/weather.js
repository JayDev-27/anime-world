import * as T from 'three'

// Keep sun direction fixed between daylight presets so cached shadow maps stay aligned.
export function weather(scene, mat) {
  const sun = scene.getObjectByProperty('isDirectionalLight', true)
  const base = new T.Color(),
    haze = new T.Color(0x97aabd)
  let fog,
    far,
    intensity,
    elapsed = 0
  return (dt) => {
    if (scene.fog !== fog) {
      fog = scene.fog
      base.copy(fog.color)
      far = fog.far
      intensity = sun.intensity
    }
    elapsed += dt
    const cloud = T.MathUtils.smoothstep(0.5 - 0.5 * Math.cos(elapsed * 0.087), 0.14, 0.95)
    mat.cover.value = cloud
    fog.color.copy(base).lerp(haze, cloud * 0.54)
    fog.far = far * (1 - cloud * 0.43)
    sun.intensity = intensity * (1 - cloud * 0.52)
  }
}
