import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

export function ocean(scene, clock, noise) {
  const sea = new Reflector(new T.PlaneGeometry(2400, 1900), {
    textureWidth: 896,
    textureHeight: 504,
    multisample: 0,
    clipBias: 0.001,
  })
  sea.rotation.x = -Math.PI / 2
  sea.position.x = 360
  const mat = sea.material
  mat.uniforms.time = clock
  mat.uniforms.grain = { value: noise }
  mat.vertexShader = `
 uniform mat4 textureMatrix;
 varying vec4 projected;
 varying vec3 point;
 void main(){
  point=(modelMatrix*vec4(position,1.)).xyz;
  projected=textureMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
 }`
  mat.fragmentShader = `
 uniform float time;
 uniform sampler2D tDiffuse,grain;
 varying vec4 projected;
 varying vec3 point;
 void main(){
  vec2 p=point.xz;
  vec3 view=normalize(cameraPosition-point);
  float a=texture2D(grain,p*vec2(.025,.092)+time*.014).r;
  float b=texture2D(grain,p.yx*vec2(.051,.024)-time*.017).r;
  float phase=sin(p.x*1.4+p.y*4.+a*7.+time*2.);
  vec2 shift=vec2(a-b,phase*.22+b-.5);
  vec2 uv=projected.xy/projected.w;
  vec3 reflection=texture2D(tDiffuse,uv+shift*vec2(.019,.045)).rgb;
  vec3 color=mix(vec3(.004,.135,.32),vec3(.015,.73,.73),smoothstep(.12,.92,a*.55+b*.45));
  vec3 normal=normalize(vec3(.48*shift.x,1.,.52*shift.y));
  float glow=pow(max(0.,dot(reflect(-view,normal),normalize(vec3(-.55,.43,.68)))),110.);
  float caustic=pow(clamp(1.-abs(a+b-1.)*4.,0.,1.),4.);
  color+=caustic*vec3(.08,.19,.15)*max(view.y,0.);
  color=mix(color,reflection,.29+.54*pow(1.-max(0.,view.y),4.));
  float froth=1.-smoothstep(.1,2.4,abs(abs(p.x)-9.4)+max(0.,abs(p.y-37.)-39.));
  color+=vec3(glow+froth*max(0.,phase)*a*.32);
  color=mix(color,vec3(.56,.82,.97),smoothstep(190.,630.,distance(cameraPosition,point)));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`
  scene.add(sea)
  const render = sea.onBeforeRender
  let last = -1
  sea.onBeforeRender = function (...args) {
    if (clock.value - last < 0.046) return
    last = clock.value
    render.apply(this, args)
  }
  return () => {
    last = -1
  }
}

export function falls(scene, clock, x, z, width, top, bottom, depth) {
  const mat = new T.ShaderMaterial({
    uniforms: { time: clock },
    side: T.DoubleSide,
    vertexShader: `varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float time; varying vec2 v;
 void main(){
 float t=v.y+time*.86;
 float n=sin(v.x*188.+sin(12.*t))*.26+sin(v.x*407.-t*7.)*.09+sin(t*12.+v.x*44.)*.08;
 vec3 c=mix(vec3(.025,.45,.74),vec3(.37,.94,1.),.57+n);
 c+=smoothstep(.8,1.,max(1.-v.y,abs(v.x-.5)*2.)+n*.16)*.61;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  })
  const sheet = new T.Mesh(new T.PlaneGeometry(width, top - bottom), mat)
  sheet.position.set(x, (top + bottom) / 2, z)
  scene.add(sheet)
  if (depth) {
    const pool = new T.Mesh(new T.PlaneGeometry(width, depth), mat)
    pool.rotation.x = -Math.PI / 2
    pool.position.set(x, bottom, z + depth / 2)
    scene.add(pool)
  }
}
