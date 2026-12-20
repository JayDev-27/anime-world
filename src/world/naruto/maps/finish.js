import { heldView } from './held-view.js'
import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Preserve the native density on Retina laptops and phones. Keep the
// multisampled color and depth buffers within a 4K pixel budget for scaling.
export function displayScale(width, height, dpr, scale = 1) {
  return Math.max(1, Math.min(dpr, 3, Math.sqrt((3840 * 2160) / (width * height)))) * scale
}

const quad = `varying vec2 tex;
void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`

// Soft-knee threshold into half resolution, then a dual-filter pyramid.
// Bright lanterns and paper keep a wide halo without a wide kernel.
const prefilter = `varying vec2 tex;
uniform sampler2D source; uniform vec2 texel; uniform float threshold;
void main(){
  vec3 c=texture2D(source,tex+texel*vec2(-1.,-1.)).rgb+texture2D(source,tex+texel*vec2(1.,-1.)).rgb
        +texture2D(source,tex+texel*vec2(-1.,1.)).rgb+texture2D(source,tex+texel*vec2(1.,1.)).rgb;
  c*=.25;
  float l=max(c.r,max(c.g,c.b));
  float knee=threshold*.5;
  float soft=clamp(l-threshold+knee,0.,2.*knee);
  soft=soft*soft/(4.*knee+1e-4);
  c*=max(soft,l-threshold)/max(l,1e-4);
  gl_FragColor=vec4(min(c,vec3(24.)),1.);
}`
const down = `varying vec2 tex;
uniform sampler2D source; uniform vec2 texel;
void main(){
  vec3 c=texture2D(source,tex).rgb*4.;
  c+=texture2D(source,tex-texel).rgb+texture2D(source,tex+texel).rgb;
  c+=texture2D(source,tex+vec2(texel.x,-texel.y)).rgb+texture2D(source,tex-vec2(texel.x,-texel.y)).rgb;
  gl_FragColor=vec4(c/8.,1.);
}`
const up = `varying vec2 tex;
uniform sampler2D source, detail; uniform vec2 texel;
void main(){
  vec3 c=texture2D(source,tex+vec2(-2.,0.)*texel).rgb+texture2D(source,tex+vec2(2.,0.)*texel).rgb
        +texture2D(source,tex+vec2(0.,-2.)*texel).rgb+texture2D(source,tex+vec2(0.,2.)*texel).rgb;
  c+=2.*(texture2D(source,tex+vec2(-1.,1.)*texel).rgb+texture2D(source,tex+vec2(1.,1.)*texel).rgb
        +texture2D(source,tex+vec2(-1.,-1.)*texel).rgb+texture2D(source,tex+vec2(1.,-1.)*texel).rgb);
  gl_FragColor=vec4(c/12.+texture2D(detail,tex).rgb,1.);
}`

// Depth-aware contact shadows, aerial perspective, bloom, a soft highlight
// shoulder and the established warm grade. Work in view metres, not buffer Z.
const contactPass = `varying vec2 tex;
uniform sampler2D depth;
uniform vec2 size,planes;
float meters(vec2 st){
  return planes.x*planes.y/(planes.y-texture2D(depth,st).r*(planes.y-planes.x));
}
float shadow(vec2 du,float center,float radius){
  float dz=(center-meters(tex+du))/radius;
  return clamp(dz*6.,-1.,1.)*(1.-smoothstep(.25,1.6,abs(dz)));
}
void main(){
 float d=meters(tex);
 float factor=1.;
 float hash=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  if(d<145.){
    float ao=0.;
    float a=hash*3.14159;
    vec2 dir=vec2(cos(a),sin(a));
    // Keep nine opposite pairs on nearby surfaces. Distant contacts
    // project to only a few pixels and need fewer independent samples.
    int samples=d<14.?9:(d<47.?6:4);
    float weight=9./float(samples);
    for(int i=0;i<samples;i++){
      float t=(float(i)+hash)/float(samples);
      float radius=.03+.75*t*t+min(d*.017,1.8)*t;
      vec2 du=dir*clamp(size.y*radius*.55/d,1.,46.)/size;
      ao+=max(0.,shadow(du,d,radius)+shadow(-du,d,radius)-.08);
      dir=mat2(.362,.932,-.932,.362)*dir;
    }
    factor=1.-min(.54,ao*.064*weight*(1.-smoothstep(40.,145.,d)));
  }

 gl_FragColor=vec4(factor,d,0.,1.);
}`
const composite = `varying vec2 tex;
uniform sampler2D frame,depth,glow;
uniform vec2 size,planes;
uniform float bloom,occlusion,haze,sharpen,exposure,vignette,grain,grading,time,tanFov,aspect;
uniform vec3 hazeColor,sunColor,sunDir,eye;
uniform mat3 turn;
uniform sampler2D contacts;
vec3 shoulder(vec3 x){
  const float k=.76;
  return mix(x,k+(1.-k)*(1.-exp(-(x-k)/(1.-k))),step(k,x));
}
void main(){
  float raw=texture2D(depth,tex).r;
  float d=planes.x*planes.y/(planes.y-raw*(planes.y-planes.x));
  vec3 c=texture2D(frame,tex).rgb;
  float hash=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  if(sharpen>0.){
    vec2 px=1./size;
    vec3 n=texture2D(frame,tex+vec2(0.,px.y)).rgb+texture2D(frame,tex-vec2(0.,px.y)).rgb
          +texture2D(frame,tex+vec2(px.x,0.)).rgb+texture2D(frame,tex-vec2(px.x,0.)).rgb;
    vec3 edge=c-n*.25;
    // Limit the kick on high-contrast edges so it never rings.
    c=max(c+clamp(edge,-.08,.08)*sharpen*1.6,0.);
  }
  if(occlusion>0.&&d<145.){
    // Reject the low-resolution neighbour when it belongs to another
    // surface. This keeps the thin rim around eyes and hair clean.
    vec2 contact=texture2D(contacts,tex).rg;
    float valid=1.-smoothstep(.012,.08,abs(d-contact.g)/max(.001,d));
    c*=mix(1.,contact.r,valid);
  }
  if(haze>0.){
    // Exponential height fog along the view ray, brightened toward the sun.
    vec2 q=tex*2.-1.;
    vec3 ray=normalize(turn*vec3(q.x*tanFov*aspect,q.y*tanFov,-1.));
    float far=raw>.99999?900.:d;
    float b=.0115, density=.0014*haze;
    float h=max(eye.y,0.);
    float dy=abs(ray.y)<1e-3?1e-3:ray.y;
    float amount=density*exp(-h*b)*(1.-exp(-far*dy*b))/(dy*b);
    amount=clamp(amount*smoothstep(40.,170.,far),0.,.42);
    float toward=pow(max(dot(ray,sunDir),0.),6.);
    vec3 air=mix(hazeColor,sunColor,.25+.5*toward);
    c=mix(c,air,amount);
  }
  c+=texture2D(glow,tex).rgb*bloom;
  c*=exposure;
  c=pow(max(c,0.),vec3(1.085,1.072,1.06))*vec3(1.12,1.085,1.04);
  c=shoulder(c);
  float luma=dot(c,vec3(.2126,.7152,.0722));
  if(grading<.5){
    c=mix(vec3(luma),c,.9)/vec3(1.05,1.03,1.);
  } else if(grading<1.5){
    // Teal in the shade, amber in the light and a gentle S-curve.
    c+=(vec3(-.012,.004,.02))*(1.-smoothstep(.0,.45,luma))+vec3(.018,.008,-.012)*smoothstep(.45,1.,luma);
    c=mix(c,c*c*(3.-2.*c),.22);
    c=mix(vec3(luma),c,1.08);
  } else if(grading<2.5){
    c=mix(vec3(luma),c,1.24);
    c=mix(c,c*c*(3.-2.*c),.18);
  } else {
    c*=vec3(1.07,.97,.84);
    c=mix(vec3(luma),c,1.06);
  }
  c+=vec3(.002,.005,.01)*(1.-min(1.,c.r*5.));
  vec2 v=tex*2.-1.;
  c*=1.-vignette*(.13*dot(v,v)+.06*pow(dot(v,v),2.));
  float n=fract(sin(dot(gl_FragCoord.xy+fract(time)*vec2(37.,91.),vec2(12.9898,78.233)))*43758.5453);
  c+=(n-.5)*grain*.022*(1.-luma*.6);
  gl_FragColor=vec4(clamp(c,0.,1.)+(hash-.5)*.003,1.);
  #include <colorspace_fragment>
}`

function pass(fragmentShader, uniforms, blending = T.NoBlending) {
  return new FullScreenQuad(
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      blending,
      uniforms,
      vertexShader: quad,
      fragmentShader,
    }),
  )
}

export function finish(renderer, camera) {
  const held = heldView(renderer)
  const size = new T.Vector2()
  const maxSamples = renderer.capabilities.maxSamples ?? 4
  let samples = -1
  let target = null
  function ensure(n) {
    n = Math.min(n, maxSamples)
    if (n === samples) return
    target?.dispose()
    target?.depthTexture?.dispose()
    samples = n
    target = new T.WebGLRenderTarget(1, 1, {
      type: T.HalfFloatType,
      depthTexture: new T.DepthTexture(1, 1),
      samples: n,
    })
  }
  ensure(4)
  const levels = Array.from({ length: 6 }, () => ({
    down: new T.WebGLRenderTarget(1, 1, {
      type: T.HalfFloatType,
      depthBuffer: false,
    }),
    up: new T.WebGLRenderTarget(1, 1, {
      type: T.HalfFloatType,
      depthBuffer: false,
    }),
  }))
  const black = new T.DataTexture(new Uint8Array(4), 1, 1)
  black.needsUpdate = true
  const threshold = pass(prefilter, {
    source: { value: null },
    texel: { value: new T.Vector2() },
    threshold: { value: 0.84 },
  })
  const shrink = pass(down, {
    source: { value: null },
    texel: { value: new T.Vector2() },
  })
  const grow = pass(up, {
    source: { value: null },
    detail: { value: null },
    texel: { value: new T.Vector2() },
  })
  const u = {
    frame: { value: null },
    depth: { value: null },
    contacts: { value: black },
    glow: { value: black },
    size: { value: size },
    planes: { value: new T.Vector2(camera.near, camera.far) },
    bloom: { value: 0.55 },
    occlusion: { value: 1 },
    haze: { value: 1 },
    sharpen: { value: 0.35 },
    exposure: { value: 1 },
    vignette: { value: 1 },
    grain: { value: 1 },
    grading: { value: 1 },
    time: { value: 0 },
    tanFov: { value: 0.45 },
    aspect: { value: 1 },
    hazeColor: { value: new T.Color() },
    sunColor: { value: new T.Color() },
    sunDir: { value: new T.Vector3(0, 1, 0) },
    eye: { value: new T.Vector3() },
    turn: { value: new T.Matrix3() },
  }
  const contacts = new T.WebGLRenderTarget(1, 1, {
    format: T.RGFormat,
    type: T.HalfFloatType,
    depthBuffer: false,
  })
  const shade = pass(contactPass, { planes: u.planes, size: u.size, depth: u.depth })
  const final = pass(composite, u)
  const settings = { bloom: 0.55, haze: true }
  const white = new T.Color(0xffffff)
  let sun = null
  let world = null

  function glow() {
    let w = Math.max(1, size.x >> 1),
      h = Math.max(1, size.y >> 1)
    for (const level of levels) {
      level.down.setSize(w, h)
      level.up.setSize(w, h)
      w = Math.max(1, w >> 1)
      h = Math.max(1, h >> 1)
    }
    threshold.material.uniforms.source.value = target.texture
    threshold.material.uniforms.texel.value.set(1 / size.x, 1 / size.y)
    renderer.setRenderTarget(levels[0].down)
    threshold.render(renderer)
    for (let i = 1; i < levels.length; i++) {
      const from = levels[i - 1].down
      shrink.material.uniforms.source.value = from.texture
      shrink.material.uniforms.texel.value.set(1 / from.width, 1 / from.height)
      renderer.setRenderTarget(levels[i].down)
      shrink.render(renderer)
    }
    let below = levels[levels.length - 1].down
    for (let i = levels.length - 2; i >= 0; i--) {
      grow.material.uniforms.source.value = below.texture
      grow.material.uniforms.detail.value = levels[i].down.texture
      grow.material.uniforms.texel.value.set(1 / below.width, 1 / below.height)
      renderer.setRenderTarget(levels[i].up)
      grow.render(renderer)
      below = levels[i].up
    }
    return levels[0].up.texture
  }

  const render = (scene, view = camera) => {
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    if (!held.draw(scene, view, target)) {
      renderer.setRenderTarget(target)
      renderer.render(scene, view)
    }
    u.frame.value = target.texture
    u.depth.value = target.depthTexture
    u.planes.value.set(view.near, view.far)
    if (u.occlusion.value) {
      contacts.setSize(Math.max(1, size.x >> 1), Math.max(1, size.y >> 1))
      renderer.setRenderTarget(contacts)
      shade.render(renderer)
      u.contacts.value = contacts.texture
    }
    u.glow.value = settings.bloom > 0 ? glow() : black
    u.bloom.value = settings.bloom * 0.16
    u.time.value = performance.now() * 0.001
    u.tanFov.value = Math.tan((view.fov ?? 48) * (Math.PI / 360))
    u.aspect.value = view.aspect ?? size.x / size.y
    u.turn.value.setFromMatrix4(view.matrixWorld)
    view.getWorldPosition(u.eye.value)
    if (world !== scene) {
      world = scene
      sun = scene.getObjectByProperty('isDirectionalLight', true) ?? null
    }
    const fog = scene.fog
    u.haze.value = settings.haze && fog ? (fog.isFogExp2 ? 0.5 : 1) : 0
    if (fog) u.hazeColor.value.copy(fog.color).lerp(white, 0.18)
    if (sun) {
      u.sunColor.value.copy(sun.color).multiplyScalar(1.05)
      u.sunDir.value.copy(sun.position).sub(sun.target.position).normalize()
    }
    renderer.setRenderTarget(null)
    final.render(renderer)
  }
  render.configure = (q) => {
    held.reset()
    ensure(q.samples)
    settings.bloom = q.bloom
    settings.haze = q.haze
    u.occlusion.value = Number(q.occlusion)
    u.sharpen.value = q.sharpen
    u.exposure.value = q.exposure
    u.vignette.value = Number(q.vignette)
    u.grain.value = Number(q.grain)
    u.grading.value = q.grading
  }
  return render
}
