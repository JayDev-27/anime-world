import * as T from 'three'
import { random } from '../../../shared/math.js'

// Droplets leave the lip in groups, arc into the basin and stretch as
// they fall. Only the clock changes. One draw covers the entire rim.
export function rimSpray(clock) {
  const rng = random(37159)
  const groupCount = 650,
    drops = 8
  const mesh = new T.InstancedBufferGeometry()
  const shard = new T.OctahedronGeometry(1)
  mesh.setAttribute('position', shard.getAttribute('position'))
  const seeds = new Float32Array(groupCount * drops * 4)
  for (let i = 0; i < groupCount; i++) {
    const angle = ((i + rng()) * 2 * Math.PI) / groupCount
    const start = rng(),
      speed = rng()
    for (let j = 0; j < drops; j++) {
      const base = (i * drops + j) * 4
      seeds[base] = angle + 0.007 * (rng() - 0.5)
      seeds[base + 1] = start + rng() * 0.045
      seeds[base + 2] = 0.74 * speed + 0.26 * rng()
      seeds[base + 3] = rng()
    }
  }
  mesh.instanceCount = groupCount * drops
  mesh.setAttribute('splash', new T.InstancedBufferAttribute(seeds, 4))
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, -9, 0), 155)
  const material = new T.ShaderMaterial({
    uniforms: { time: clock },
    vertexShader: `
     attribute vec4 splash;
     uniform float time;
     varying float brightness;
     void main(){
       float arc=splash.z;
       float seconds=fract(splash.y+time*.424)*2.36;
       vec2 radial=vec2(sin(splash.x),cos(splash.x));
       float lift=1.4+arc*4.2;
       float y=.23+seconds*(lift-4.9*seconds);
       float speed=lift-9.8*seconds;
       float radius=150.9-(3.1+arc*2.6)*seconds;
       vec3 center=vec3(radial.x*radius,y,radial.y*radius);
       float scale=(.014+.058*splash.w)*smoothstep(.0,.23,seconds)*(1.-smoothstep(1.61,2.36,seconds));
       vec3 size=vec3(1.,1.+abs(speed)*.32,1.);
       vec3 p=center+position*scale*size;
       p.xz-=radial*position.y*scale*sign(speed)*1.4;
       brightness=.76+.24*splash.w;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    fragmentShader: `
     varying float brightness;
     void main(){
       gl_FragColor=vec4(vec3(.83,.96,1.)*brightness,1.);
       #include <colorspace_fragment>
     }`,
  })
  const spray = new T.Mesh(mesh, material)
  spray.position.z = -128
  return spray
}
