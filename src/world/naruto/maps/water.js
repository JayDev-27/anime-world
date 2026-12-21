import * as T from 'three'
import { geometry, tau } from './build.js'
import { bed, creek, naka } from './waterline.js'
import { creekBed, stream } from './exam-ground.js'
import { eye, random } from './route.js'

export function mirrorLevel({ x, y, z }) {
  const river = Math.abs(x - 100) < 23 && z > -112 && z < 62
  const woods = Math.abs(z - stream(x)) < 19
  const level = river ? naka : creek
  return (!river && !woods) || y < level + 0.04 || y > 16 ? null : level
}

// Both channels share one small, clipped reflection and one ring buffer.
// Mirroring the player view preserves perspective at water level even as
// the chase camera retracts near railings.
export function reflection(renderer, scene, surfaces, uniforms) {
  const frustum = new T.Frustum()
  const clipFromWorld = new T.Matrix4()
  // The shader uses world-space positions. Include the sum of its three
  // wave amplitudes (0.054 m) and a small rounding margin.
  const channels = surfaces.map(({ geometry }) => {
    geometry.computeBoundingBox()
    return geometry.boundingBox.clone().expandByScalar(0.055)
  })
  // Only fixed workshop batches have stable bounds in scene coordinates.
  // Moving actors and the sky always use the normal mirror camera.
  const batches = scene.children.filter(
    (o) => o.isInstancedMesh && !o.matrixAutoUpdate && o.boundingSphere && !o.children.length,
  )
  const hidden = []
  const side = new T.Plane()
  const center = new T.Vector3()
  const sphere = new T.Sphere()
  const target = new T.WebGLRenderTarget(640, 360)
  const mirror = new T.PerspectiveCamera()
  const aim = new T.Vector3(),
    plane = new T.Plane()
  const clip = new T.Vector4(),
    corner = new T.Vector4()
  uniforms.mirrorMap = { value: target.texture }
  uniforms.toMirror = { value: new T.Matrix4() }
  uniforms.mirroring = { value: 0 }
  let last = -1
  let lastLevel, lastChannels, hadRipples
  const active = (r) => r.w > 0 && uniforms.clock.value - r.z <= 1.88
  return (view, time) => {
    const level = mirrorLevel(view.position)
    if (level === null || renderer.shadowMap.needsUpdate) {
      uniforms.mirroring.value = 0
      return
    }
    view.updateWorldMatrix(true, false)
    clipFromWorld.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse)
    frustum.setFromProjectionMatrix(clipFromWorld)
    const visible =
      Number(frustum.intersectsBox(channels[0])) |
      (channels[1] && frustum.intersectsBox(channels[1]) ? 2 : 0)
    if (!visible) {
      // Force a fresh mirror on re-entry, even inside the refresh interval.
      uniforms.mirroring.value = 0
      return
    }
    const ripples = uniforms.rings?.value.some(active) ?? false
    if (
      uniforms.mirroring.value &&
      level === lastLevel &&
      visible === lastChannels &&
      (!ripples || hadRipples) &&
      time - last < 0.065
    )
      return
    lastChannels = visible
    hadRipples = ripples
    lastLevel = level
    last = time
    mirror.copy(view, false)
    mirror.position.y = 2 * level - view.position.y
    view.getWorldDirection(aim)
    aim.y *= -1
    mirror.lookAt(aim.add(mirror.position))
    mirror.updateMatrixWorld()
    uniforms.toMirror.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    // Oblique near plane in camera space, as in Three's Reflector.
    plane.setComponents(0, 1, 0, -level + 0.025).applyMatrix4(mirror.matrixWorldInverse)
    clip.set(...plane.normal, plane.constant)
    const p = mirror.projectionMatrix.elements
    corner.set(Math.sign(clip.x) / p[0], Math.sign(clip.y) / p[5], -1, (1 + p[10]) / p[14])
    clip.multiplyScalar(2 / clip.dot(corner))
    p[2] = clip.x
    p[6] = clip.y
    p[10] = clip.z + 1
    p[14] = clip.w
    // A ribbon entirely left or right of clip X=0 cannot sample the
    // opposite side except through distortion. In UV units the shader adds
    // at most .06 * (.214 + 8 * 1.36 * .28) with all eight ripples active.
    // Double for NDC and include filtering and rounding margins.
    const m = uniforms.toMirror.value.elements
    const channel = visible === 1 ? channels[0] : channels[1]
    side.setComponents(m[0], m[4], m[8], m[12])
    const previous = renderer.getRenderTarget()
    uniforms.mirroring.value = 0
    target.scissorTest = false
    try {
      if (visible !== 3 && !channel.intersectsPlane(side)) {
        const sign = Math.sign(side.distanceToPoint(channel.getCenter(center)))
        const pad = ripples ? 0.42 : 0.04
        // Keep the original pixel grid. Scissor only fragments beyond the
        // padded sampling range, including those in straddling batches.
        const width = Math.ceil((target.width * (1 + pad)) / 2)
        target.scissor.set(sign < 0 ? 0 : target.width - width, 0, width, target.height)
        target.scissorTest = true
        side
          .setComponents(
            sign * m[0] + pad * m[3],
            sign * m[4] + pad * m[7],
            sign * m[8] + pad * m[11],
            sign * m[12] + pad * m[15],
          )
          .normalize()
        for (const obj of batches) {
          if (!obj.visible) continue
          sphere.copy(obj.boundingSphere).applyMatrix4(obj.matrixWorld)
          if (side.distanceToPoint(sphere.center) < -sphere.radius) {
            hidden.push(obj)
            obj.visible = false
          }
        }
      }
      for (const s of surfaces) {
        if (s.visible) hidden.push(s)
        s.visible = false
      }
      renderer.setRenderTarget(target)
      renderer.render(scene, mirror)
    } finally {
      for (const obj of hidden) obj.visible = true
      hidden.length = 0
      renderer.setRenderTarget(previous)
    }
    uniforms.mirroring.value = 1
  }
}

function ribbon(b, material, woods) {
  const p = [],
    indices = [],
    uv = [],
    floor = []
  const steps = woods ? 736 : 616,
    width = woods ? 28 : 44
  for (let j = 0; j <= steps; j++)
    for (let i = 0; i <= width; i++) {
      const u = i / width
      const x = woods ? 41 + j * 0.25 : 94 + 12 * u
      const z = woods ? stream(x) + 8.6 * (u - 0.5) : -101 + j * 0.25
      const h = woods ? creekBed(x, z) : bed(x, z)
      const level = woods ? creek : naka
      const k = p.length / 3
      p.push(x, level, z)
      uv.push(level - h, Number(woods))
      if (!woods) floor.push(x, h - 0.067, z)
      if (i && j) {
        const a = k - width - 2,
          d = k - width - 1
        if (woods) indices.push(a, d, k, a, k, k - 1)
        else indices.push(a, k, d, a, k - 1, k)
      }
    }
  if (!woods) {
    const gravel = b.mat.earth.clone()
    gravel.color.setHex(0x9c9c78)
    const coords = []
    for (let i = 0; i < floor.length; i += 3) coords.push(floor[i] * 0.59, floor[i + 2] * 0.59)
    b.mesh(geometry(floor, indices, coords), gravel, false)
  }
  const surface = b.mesh(geometry(p, indices, uv), material, false)
  surface.renderOrder = 1
  return surface
}
const vertexShader = `
  varying vec3 world;
  varying vec2 channel;
  varying vec4 projected;
  uniform float clock;
  uniform mat4 toMirror;
  void main(){
    world=position;
    channel=uv;
    projected=toMirror*vec4(world,1.);
    float a=dot(world.xz,vec2(1.5,3.5))+clock*2.2;
    float b=dot(world.xz,vec2(3.8,-.75))+clock*1.5;
    world.y+=.027*sin(a)+.018*cos(b)+.009*sin(2.*a+b);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`
const fragmentShader = `
  varying vec3 world;
  varying vec2 channel;
  varying vec4 projected;
  uniform float clock,mirroring;
  uniform sampler2D grain, mirrorMap;
  uniform vec3 sunlight;
  uniform vec4 rings[8];
  void main(){
    vec2 p=world.xz;
    vec2 flow=mix(vec2(.16,.91),vec2(.96,.12),channel.y)*clock;
    float n=texture2D(grain,p*.09+flow*.036).g;
    float m=texture2D(grain,p*.164-flow*.021).r;
    float h=channel.x;
    vec3 V=normalize(cameraPosition-world);
    float a=dot(p,vec2(1.5,3.5))+clock*2.2;
    float b=dot(p,vec2(3.8,-.75))+clock*1.5;
    vec2 N=vec2(.045*cos(a)-.07*sin(b),.093*cos(a)+.018*sin(b));
    N+=.068*cos(2.*a+b)+vec2(n-.46,m-.48)*.26;
    N*=.66;
    float crest=0.;
    for(int i=0;i<8;i++){
      vec4 r=rings[i];
      float age=clock-r.z;
      if(age<0. || age>1.88 || r.w<=0.) continue;
      vec2 d=p-r.xy;
      float dist=length(d);
      float delta=dist-age*1.52+min(age*2.,1.)*(.18*sin(a+2.*m)+.12*cos(b+3.*n));
      float mask=exp(-13.*delta*delta)*r.w*(1.-smoothstep(.05,1.88,age));
      float wave=sin(delta*31.+2.*m);
      N+=d/max(.01,dist)*wave*mask*.28;
      crest+=smoothstep(.38,.98,wave)*mask*smoothstep(.25,.88,n+.32*sin(3.*a+5.*b));
    }
    vec3 normal=normalize(vec3(-N.x,1.,-N.y));
    float fresnel=pow(1.-clamp(dot(V,normal),0.,1.),3.);
    vec2 st=.5+.5*projected.xy/max(.001,projected.w)+N*vec2(.06,.107);
    float valid=smoothstep(.0,.04,min(min(st.x,st.y),min(1.-st.x,1.-st.y)));
    vec3 reflected=mix(vec3(.34,.6,.74)*sunlight,texture2D(mirrorMap,st).rgb,valid*mirroring);
    float ripple=sin(p.x*7.+sin(p.y*3.7+clock)+4.*n)+cos(p.y*6.+sin(p.x*4.-clock)+3.*m);
    float caustic=smoothstep(.78,1.,1.-abs(ripple));
    float deep=smoothstep(.03,1.32,h);
    vec3 water=mix(vec3(.08,.39,.29),vec3(.004,.137,.174),deep);
    water*=.69+.75*n+.15*m;
    water+=vec3(.35,.62,.48)*caustic*.23*(1.-deep);
    float glitter=pow(max(0.,dot(reflect(-V,normal),normalize(vec3(-.82,.37,-.63)))),128.);
    float foam=1.-smoothstep(.0,.105,abs(h-.065+n*.08-.047*sin(a)));
    vec3 c=mix(water*sunlight,reflected,.23+.74*fresnel);
    c+=vec3(.79,1.,1.)*(.52*crest+.13*foam+.18*smoothstep(1.81,2.,ripple));
    c+=sunlight*glitter*2.5;
    gl_FragColor=vec4(c,clamp(.4+.55*deep+fresnel+.4*crest+.21*foam,.4,1.));
    #include <colorspace_fragment>
  }`

export function waterways(b, renderer) {
  const rings = Array.from({ length: 8 }, () => new T.Vector4(0, 0, -10, 0))
  const uniforms = {
    clock: b.mat.breeze,
    grain: { value: b.mat.earth.map },
    rings: { value: rings },
    sunlight: { value: b.scene.getObjectByProperty('isDirectionalLight', true).color },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
  })
  const surfaces = [ribbon(b, material, false), ribbon(b, material, true)]
  const reflect = reflection(renderer, b.scene, surfaces, uniforms)
  const drops = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshBasicMaterial({ color: 0xd4ffff, transparent: true, opacity: 0.79 }),
    96,
  )
  drops.frustumCulled = false
  drops.renderOrder = 2
  b.scene.add(drops)
  const temp = new T.Object3D(),
    rng = random(302)
  const spray = Array.from({ length: 96 }, () => ({
    pos: new T.Vector3(),
    v: new T.Vector3(),
    life: 0,
  }))
  let ring = 0,
    drop = 0,
    wait = 0,
    cut
  return (dt, pos, motion, view, revision) => {
    const clock = uniforms.clock.value
    const w = motion.water
    if (cut !== revision) {
      for (const d of spray) d.life = 0
      for (const r of rings) r.w = 0
      cut = revision
      wait = 0
    }
    wait -= dt
    const speed = Math.hypot(motion.vx, motion.vz)
    if (w?.depth > 0.025 && (w.entry || wait <= 0)) {
      const impact = motion.land > 0.12 || w.entry
      const force = impact ? 1.36 : Math.min(0.82, 0.08 + 0.28 * speed)
      const side = ring % 2 ? 1 : -1
      const x = pos.x + (side * 0.21 * motion.vz) / Math.max(1, speed)
      const z = pos.z - (side * 0.21 * motion.vx) / Math.max(1, speed)
      rings[ring++ % rings.length].set(x, z, clock, force)
      wait = speed > 0.1 ? 0.28 : 0.93
      if (speed > 0.14 || impact)
        for (let i = 0; i < (impact ? 36 : 10); i++) {
          const d = spray[drop++ % spray.length],
            angle = rng() * tau
          const vx = Math.sin(angle),
            vz = Math.cos(angle)
          d.pos.set(x + vx * 0.17, w.level + 0.02, z + vz * 0.17)
          d.v.set(vx * (0.53 + rng()), force * (1.5 + rng() * 1.8), vz * (0.53 + rng()))
          d.life = 0.73
          d.radius = 0.009 + rng() * 0.022
        }
    } else if (w?.damp && !w.depth && wait <= 0) {
      const d = spray[drop++ % spray.length]
      d.pos.set(
        pos.x + (rng() - 0.5) * 0.51,
        pos.y - eye + rng() * w.line,
        pos.z + (rng() - 0.5) * 0.32,
      )
      d.v.set(0, -0.42, 0)
      d.radius = 0.012 * w.damp
      d.life = 0.48
      wait = 0.12 / Math.max(0.1, w.damp)
    }
    drops.count = 0
    for (const d of spray) {
      if (d.life <= 0) continue
      d.life -= dt
      d.v.y -= 9.81 * dt
      d.pos.addScaledVector(d.v, dt)
      if (d.pos.y < (w?.level ?? pos.y - eye)) {
        d.life = 0
        continue
      }
      temp.position.copy(d.pos)
      temp.scale.set(d.radius, d.radius * (1 + 0.51 * Math.abs(d.v.y)), d.radius)
      temp.updateMatrix()
      drops.setMatrixAt(drops.count++, temp.matrix)
    }
    drops.instanceMatrix.needsUpdate = true
    reflect(view, clock)
  }
}
