import * as T from 'three'

// A single burst at water contact, then alternating arcs on each pull.
// The GPU keeps the droplets in world units at every device pixel ratio.
export function shorelineSplash(scene, clock, swimmer) {
  const count = 168
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3))
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: clock, swimmer: { value: swimmer }, scale: { value: 1 } },
    vertexShader: `
 uniform vec4 swimmer;
 uniform float time,scale;
 varying float strength;
 void main(){
  float id=float(gl_VertexID);
  float f=fract(0.75487766*id);
  float a=id*2.39996;
  float v=fract(id*.419643);
  bool impact=id<118.;
  float t=impact?swimmer.w:fract(time*2.5+v)*.4;
  float life=impact?.29+.43*f:.22+.15*f;
  float radius=impact?.13+t*(1.25+2.*v):.29+.78*t;
  float h=max(0.,t*(life-t))*(impact?8.:7.);
  vec3 p=vec3(swimmer.x+sin(a)*radius,h+.05,swimmer.y+cos(a)*radius);
  vec4 eye=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=clamp((.018+.031*v)*scale/max(.1,-eye.z),1.,22.);
  strength=(1.-smoothstep(life*.5,life,t))*(impact?1.:swimmer.z)*smoothstep(0.,.047,swimmer.w);
 }`,
    fragmentShader: `
 varying float strength;
 void main(){
   float d=length(gl_PointCoord-.5);
   gl_FragColor=vec4(.87,.98,1.,strength*(1.-smoothstep(.26,.5,d)));
   #include <colorspace_fragment>
 }`,
  })
  const spray = new T.Points(geo, mat)
  spray.frustumCulled = false
  spray.renderOrder = 3
  spray.onBeforeRender = (renderer) => {
    mat.uniforms.scale.value = renderer.domElement.height
  }
  scene.add(spray)
  return spray
}
