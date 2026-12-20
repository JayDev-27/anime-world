import * as T from 'three'
import { random } from '../route.js'

// A world-locked periodic volume. Fade particles at the wrap planes.
export function gusts(scene) {
  const rand = random(670)
  const geo = new T.BufferGeometry()
  const pos = new Float32Array(7200)
  for (let i = 0; i < pos.length; i++) pos[i] = rand()
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  const flow = { value: 0 },
    density = { value: 0 },
    height = { value: 0 }
  const cloud = new T.Points(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { flow, density, height, haze: { value: scene.fog.color } },
      vertexShader: `uniform float flow,density,height;
  varying float alpha;
  void main(){
   vec3 p=position*vec3(38.,9.,38.);
   p.x+=flow*(.8+.6*position.y);
   p.z+=1.2*sin(flow*.33+position.x*23.);
   p.xz=mod(p.xz-cameraPosition.xz+19.,38.)-19.;
   float curl=sin(p.z*.51+flow*.41+cameraPosition.z*.51);
   float dist=length(p.xz);
   p.y=position.y*position.y*8.+.16+curl*curl*.95;
   p.xz+=cameraPosition.xz;
   vec4 mv=viewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*mv;
   float plume=step(.94,position.z);

   gl_PointSize=clamp(height*mix(.017,.52,plume)/max(1.,-mv.z),1.,170.);
   alpha=density*(1.-smoothstep(13.,18.,dist))*smoothstep(1.,3.,dist)*mix(.72,.15,plume);
  }`,
      fragmentShader: `uniform vec3 haze;varying float alpha;
  void main(){
    vec2 p=gl_PointCoord-.5;
    p.y*=2.7;
    gl_FragColor=vec4(haze*1.34,(1.-smoothstep(.04,.49,length(p)))*alpha);
    #include <colorspace_fragment>
  }`,
    }),
  )
  cloud.frustumCulled = false
  scene.add(cloud)
  return (dt, storm, camera) => {
    cloud.visible = storm > 0.02 && camera.position.y < 16
    flow.value += dt * (5 + storm * 10)
    density.value = storm
    height.value = innerHeight
  }
}
