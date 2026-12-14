import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

export function landscape(scene) {
  scene.fog = new T.Fog(0xb2d3d7, 36, 96)
  const horizon = new T.Group()
  scene.add(horizon)
  const sky = new T.Mesh(new T.SphereGeometry(320, 48, 24), new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 direction;
      void main() {
        vec3 dir = normalize(direction);
        float h = smoothstep(-0.07, 0.58, dir.y);
        vec3 sky = mix(vec3(1., 0.93, 0.78), vec3(0.08, 0.48, 0.96), sqrt(h));
        float sun = max(0., dot(dir, normalize(vec3(.35, .31, -1.))));
        sky += vec3(.65, .39, .16) * pow(sun, 34.) + smoothstep(.998, .9985, sun);
        gl_FragColor = vec4(sky, 1.);
        #include <colorspace_fragment>
      }`
  }))
  horizon.add(sky)

  // Wrap the horizon so the westbound camera also has a backdrop.
  for (let layer = 0; layer < 3; layer++) {
    const ring = new T.CylinderGeometry(1, 1, 1, 192, 1, true)
    const pos = ring.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const a = Math.atan2(pos.getX(i), pos.getZ(i))
      const r = 156 + layer * 40
      const ridge = 17 + layer * 9 + 6 * Math.sin(a * 8 + layer) +
        5 * Math.sin(a * 15 - layer) + 2 * Math.cos(a * 33) + Math.cos(a * 80)
      pos.setXYZ(i, r * Math.sin(a), pos.getY(i) < 0 ? -180 : ridge * 1.8, r * Math.cos(a))
    }
    horizon.add(new T.Mesh(ring, new T.MeshBasicMaterial({
      side: T.BackSide, fog: false, color: [0x96bfc3, 0xa4c9d1, 0xb2d3d7][layer]
    })))
  }

  const water = new Reflector(new T.PlaneGeometry(44, 640), {
    textureWidth: 768, textureHeight: 432, multisample: 0,
    shader: {
      uniforms: { ...Reflector.ReflectorShader.uniforms, phase: { value: 0 } },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 reflection;
        varying vec2 river;
        void main() {
          river = position.xy;
          reflection = textureMatrix * vec4(position, 1.);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float phase;
        varying vec4 reflection;
        varying vec2 river;
        void main() {
          vec2 uv = reflection.xy / reflection.w;
          float ripple = sin(river.y * 8. + phase * 7. + 1.8 * sin(river.x * 3.2 + phase * 3.));
          float wave = sin(river.x * 2. + river.y * 3. + phase * 4.);
          uv.y += 0.004 * (wave + ripple);
          vec3 reflected = texture2D(tDiffuse, uv).rgb;
          vec3 water = mix(vec3(0.016, 0.27, 0.29), reflected, 0.46);
          float shine = smoothstep(1.76, 1.98, wave + ripple) * (1. - smoothstep(16., 42., abs(river.y)));
          float fog = smoothstep(36., 96., distance(cameraPosition, vec3(river.x, 0., -river.y)));
          gl_FragColor = vec4(mix(water + vec3(0.55, 0.7, 0.75) * shine, vec3(.445, .651, .68), fog), 1.);
          #include <colorspace_fragment>
        }`
    }
  })
  water.rotation.x = -Math.PI / 2
  scene.add(water)
  return (eye, phase) => {
    horizon.position.copy(eye)
    water.material.uniforms.phase.value = phase
  }
}
