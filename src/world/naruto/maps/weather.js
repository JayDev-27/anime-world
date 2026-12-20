import * as T from 'three'

// Keep sun direction fixed between daylight presets so cached shadow maps stay aligned.
export function weather(scene, mat) {
  const sun = scene.getObjectByProperty('isDirectionalLight', true)
  const sky = scene.children.find((o) => o.material?.uniforms?.clouds).material
  sky.uniforms.cover = mat.cover
  sky.fragmentShader =
    'uniform float cover;\n' +
    sky.fragmentShader
      .replace('float cloudBase=', 'p+=vec2(.041,-.016)*cover; float cloudBase=')
      .replace('smoothstep(.63,.744,n)', 'smoothstep(.63,.744,n+.21*cover)')
      .replace(
        'vec3 c=mix(sky,white,a);',
        `
      vec3 grey=mix(vec3(.18,.24,.34),vec3(.68,.74,.81),smoothstep(.27,.8,n+rim*.12));
      vec3 c=mix(sky,white,a);
      c=mix(c,grey,cover*.68);
    `,
      )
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
