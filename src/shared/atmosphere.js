import * as T from 'three'
import { surface } from './surface.js'

export function atmosphere({ scene, mat }) {
  const sky = new T.Mesh(
    new T.SphereGeometry(800, 40, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { clock: mat.breeze, clouds: { value: surface('sky') }, dusk: { value: 0 } },
      vertexShader: `varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      fragmentShader: `varying vec3 ray;
    uniform sampler2D clouds;
    uniform float dusk, clock;
    void main(){
      vec3 d=normalize(ray);
      float h=max(0.,d.y);
      vec3 top=mix(vec3(.029,.213,.54),vec3(.058,.09,.24),dusk);
      vec3 horizon=mix(vec3(.56,.805,.995),vec3(1.,.46,.23),dusk);
      vec3 sky=mix(horizon,top,1.-exp(-6.9*h));
      vec2 p=d.xz/(h+.075)*.164+vec2(.00062*clock,0.);
      vec2 drift=vec2(.002,-.001)*clock;
      float cloudBase=texture2D(clouds,p).r;
      float wisps=texture2D(clouds,p*9.+drift).r;
      float n=cloudBase+.18*texture2D(clouds,p*3.).r+.11*(wisps-.5);
      float occlusion=texture2D(clouds,p-vec2(.021,.008)).r;
      float rim=clamp(3.6*(cloudBase-occlusion),-.52,1.);
      float a=smoothstep(.63,.744,n)*smoothstep(.01,.19,h);
      vec3 white=mix(vec3(.47,.64,.79),vec3(1.15,1.10,1.04),smoothstep(.51,.83,n+rim*.23));
      white*=mix(vec3(1.),vec3(.95,.48,.35),dusk);
      vec3 c=mix(sky,white,a);
      float sun=max(0.,dot(d,normalize(vec3(-.82,.37,-.63))));
      gl_FragColor=vec4(c+pow(sun,15.)*vec3(.4,.26,.11),1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = 2
  scene.add(sky)
  const light = new T.DirectionalLight()
  const hemi = new T.HemisphereLight(0xfffaff, 0xeac0a1)
  light.castShadow = true
  Object.assign(light.shadow.camera, {
    left: -278,
    right: 278,
    bottom: -258,
    top: 258,
    near: 2,
    far: 800,
  })
  light.shadow.mapSize.set(4096, 4096)
  light.shadow.normalBias = 0.068
  light.shadow.bias = -0.00013
  light.shadow.radius = 1.6
  light.target.position.z = -34
  scene.add(hemi, light, light.target)
  return (dusk) => {
    scene.fog = new T.Fog(dusk ? 0xcc8a70 : 0x93b7cd, dusk ? 19 : 38, dusk ? 510 : 615)
    light.color.set(dusk ? 0xff9858 : 0xffe5c1)
    light.position.set(-259, dusk ? 109 : 309, dusk ? 118 : 217)
    light.intensity = dusk ? 3.35 : 3.45
    hemi.color.set(dusk ? 0xb3baff : 0xcde3ff)
    hemi.groundColor.set(dusk ? 0x9c6864 : 0xf2c69a)
    hemi.intensity = dusk ? 1.22 : 1.76
    sky.material.uniforms.dusk.value = Number(dusk)
  }
}
