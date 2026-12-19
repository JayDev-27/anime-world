import { insideLip, screened } from './courtVisibility.js'
import { canopy } from './canopy.js'
import { fanlights } from './fanlights.js'
import { envelope, behindTerrace } from './visibility.js'
import { bays } from './facade.js'
import * as T from 'three'
import { crown } from '../leaf/trees.js'
import { random } from '../leaf/route.js'

export const pi = Math.PI
export const cream = 0xffedc4,
  iron = 0x234155,
  gold = 0xe6a443,
  green = 0x187877,
  brick = 0xbb4933
export function kit(parent, seed = 713, clock = { value: 0 }, windows = null, garden = false, cellSize = 0, extraShapes = {}) {
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pick = (a) => a[Math.floor(rand() * a.length)]
  const triangle = new T.Shape()
  triangle.moveTo(-0.5, 0)
  triangle.lineTo(0.5, 0)
  triangle.lineTo(0, 1)
  triangle.closePath()
  const shapes = {
    ...extraShapes,
    pebble: cellSize ? new T.IcosahedronGeometry(0.5, 0) : null,
    gable: new T.ExtrudeGeometry(triangle, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5),
    arch: new T.TorusGeometry(0.5, 0.047, 6, 24, pi),
    disk: new T.CylinderGeometry(0.5, 0.5, 1, 192),
    bowl: new T.CylinderGeometry(0.5, 0.29, 1, 96),
    bay: new T.PlaneGeometry(),
    fanlight: new T.PlaneGeometry(),
    bloom: garden ? new T.SphereGeometry(0.5, 10, 8) : null,
    box: new T.BoxGeometry(),
    post: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    ball: new T.SphereGeometry(0.5, 14, 10),
    cone: new T.CylinderGeometry(0.08, 0.5, 1, 12),
    crown: crown(random(722), 14, 21),
    grove: garden ? canopy(1) : crown(random(421), 6, 13),
    glass: new T.CylinderGeometry(0.53, 0.4, 1, 6),
  }
  const mat = new T.MeshLambertMaterial()
  const leaf = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const luminous = new T.MeshBasicMaterial()
  leaf.customProgramCacheKey = () => (garden ? 'garden-leaf' : 'leaf')
  // Beyond the individual leaf range the closed crown has no cutouts.
  // A discard-free variant lets the depth buffer reject hidden fragments.
  const shell = garden ? new T.MeshLambertMaterial({ vertexColors: true }) : null
  if (shell) {
    shell.customProgramCacheKey = () => 'garden-shell'
    shell.onBeforeCompile = (s) => shadeLeaves(s, true)
  }
  leaf.onBeforeCompile = (s) => shadeLeaves(s, false)
  function shadeLeaves(s, shellOnly) {
    s.uniforms.wind = clock
    s.vertexShader =
      'uniform float wind; attribute vec3 blade; varying vec3 petal,leafSpace;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    petal=blade;leafSpace=position;
    vec3 world=instanceMatrix[3].xyz;
    float gust=wind*1.74+world.x*.62+world.z*.41;
    transformed.x+=.022*sin(gust+position.z)*max(position.y,0.);
    if(blade.z>.5){
      float flutter=sin(gust*2.8+position.z*14.+position.y*28.);
      transformed.y+=.017*flutter*blade.y;
      transformed.z+=.021*flutter*blade.y;
    }
    transformed.z+=.014*cos(gust*1.28+position.x*3.)*max(position.y,0.);
    `,
      )
    s.fragmentShader =
      'varying vec3 petal,leafSpace;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    ${
      garden && !shellOnly
        ? `
    // Cut only the part of the canopy between a retracted camera and the
    // traveler. The rest of the crown and its ground shadow remain intact.
    if(vViewPosition.z<3.4){
      float radius=length(vViewPosition.xy);
      float cut=smoothstep(.5,1.08,radius)+smoothstep(2.15,3.4,vViewPosition.z);
      if(cut<fract(dot(floor(gl_FragCoord.xy),vec2(.25,.6875)))+.001) discard;
    }`
        : ''
    }
    ${
      shellOnly
        ? ''
        : `if(petal.z>.5){
      float width=pow(max(0.,sin(petal.y*3.14159)),.62);
      float curl=sin(petal.y*47.);
      if(abs(petal.x)>width*(.947+.053*curl))discard;
      float vein=abs(fract((petal.y-.21*abs(petal.x))*5.)-.5);
      diffuseColor.rgb*=vec3(.96+.29*petal.y,1.+.18*petal.y,.95)+.19*(1.-smoothstep(.02,.086,vein));
      diffuseColor.rgb*=1.26+.28*(1.-smoothstep(.0,.086,abs(petal.x)));
    }else`
    } {
      vec2 f=vec2(leafSpace.x+.65*leafSpace.z,leafSpace.y-.53*leafSpace.z)*12.;
      f.x+=.51*floor(f.y);
      vec2 oval=fract(f)-.5;
      float tone=fract(sin(dot(floor(f),vec2(51.4,17.7)))*1433.);
      float lobe=1.-smoothstep(.08,.28,dot(oval,oval)+.82*oval.x*oval.y);
      float scale=1.-smoothstep(.17,.68,fwidth(f.y));
      diffuseColor.rgb*=.96+scale*(.26*(tone-.5)+.45*(lobe-.49));
    }
    `,
      )
  }
  mat.customProgramCacheKey = () => (windows ? 'shop' : garden ? 'civic' : 'outside')
  mat.onBeforeCompile = (s) => {
    if (windows) s.uniforms.roomLight = windows
    s.vertexShader =
      'varying vec3 surfacePoint;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
    surfacePoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    #include <project_vertex>`,
      )
    s.fragmentShader =
      (windows ? 'uniform vec4 roomLight;\n' : '') +
      'varying vec3 surfacePoint;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec3 p=surfacePoint;
    vec2 q=p.xz+vec2(.36,.95)*p.y;
    float grit=fract(sin(dot(floor(q*72.),vec2(12.9898,78.233)))*43758.5453);
    diffuseColor.rgb*=.955+.09*grit;
    vec3 N=abs(normalize(cross(dFdx(p),dFdy(p))));
    float fade=1.-smoothstep(60.,150.,distance(p,cameraPosition));
    if(N.y>.35&&N.y<.965&&diffuseColor.r>diffuseColor.g*1.6){
      vec2 tile=vec2((p.x+p.z)*3.7,p.y*5.);
      diffuseColor.rgb*=1.+fade*(.14*cos(6.283*tile.x)-.27*smoothstep(.85,1.,fract(tile.y)));
    }
    if(N.y<.02&&diffuseColor.r>.52&&diffuseColor.b>.27){
      vec2 st=vec2((p.x+p.z)*.82,p.y*1.68);
      st.x+=.5*mod(floor(st.y),2.);
      diffuseColor.rgb*=1.-fade*(.15*smoothstep(.46,.499,max(abs(fract(st.x)-.5),abs(fract(st.y)-.5)))+.07*fract(sin(dot(floor(st),vec2(11.,29.)))*4512.));
    }
    if(p.x>600. && N.y>.999 && abs(p.y-2.54)<.022 && diffuseColor.g>diffuseColor.r*1.45){
      float turf=sin(p.x*.97+p.z*.55)+cos(1.6*p.z-.38*p.x);
      float grass=sin(q.x*48.+cos(q.y*14.))*sin(q.y*24.+q.x*11.);
      diffuseColor.rgb*=vec3(.99,.92,.86)+.104*turf+fade*(.16*grass+.2*(grit-.5));
    }
    ${
      garden
        ? `
    if(abs(p.x-760.)<16. && p.z< -50. && p.z> -133. && p.y<6.55 && diffuseColor.r>.102 && diffuseColor.r<.46 && diffuseColor.g<.136){
      float grain=p.z*48.+2.7*sin(p.y*2.1+.7*cos(p.z*9.));
      diffuseColor.rgb*=1.+(.071*sin(grain)+.043*cos(grain*2.7))*(1.-smoothstep(5.,22.,distance(p,cameraPosition)));
    }
    // Mosaic glass on the green court panels, with darker grout and mottling.
    if(N.y<.04 && diffuseColor.g>diffuseColor.r*2. && diffuseColor.g>diffuseColor.b*1.28){
      vec2 panel=vec2(p.x+p.z,p.y);
      vec2 cut=vec2(panel.x+panel.y,panel.y-panel.x)*4.6;
      float fleck=fract(sin(dot(floor(cut),vec2(7.39,29.74)))*4392.);
      float seam=max(abs(fract(cut.x)-.5),abs(fract(cut.y)-.5));
      float wash=sin(panel.x*3.7+.7*sin(panel.y*4.1))*sin(panel.y*2.3+cos(panel.x*3.7));
      diffuseColor.rgb*=1.+.155*wash+(.53*(fleck-.5)-.28*smoothstep(.44,.5,seam))*(1.-smoothstep(9.,34.,distance(p,cameraPosition)));
    }
    `
        : ''
    }
    ${
      garden
        ? `
    vec2 quay=vec2(abs(p.x-760.),p.z);
    bool woodDeck=abs(p.y-2.54)<.002 && ((quay.x>=16. && quay.x<=48. && abs(p.z-56.)<4.) ||
      (abs(quay.x-29.)<3. && p.z>=27. && p.z<72.));
    if(woodDeck && N.y>.999){
      vec2 board=abs(p.z-56.)<4.?quay.yx:quay;
      float grain=board.y*176.+2.9*sin(board.x*2.2+.4*cos(board.y*41.))+1.3*sin(board.x*6.);
      float ink=.095*sin(grain)+.061*cos(grain*1.9)+.068*sin(grain*.37);
      diffuseColor.rgb*=1.+ink*(1.-smoothstep(.4,3.7,fwidth(grain)));
    }else`
        : ''
    }
    if(N.y>.999 && (abs(p.y-2.54)<.002||p.y>=21.95${garden ? '||abs(p.y-7.22)<.002||abs(p.y-2.555)<.001' : ''})){
      vec2 t=q*vec2(.94,1.8);
      t.x+=.5*mod(floor(t.y),2.);
      vec2 uv=abs(fract(t)-.5);
      float seam=smoothstep(.465,.5,max(uv.x,uv.y));
      float stain=fract(sin(dot(floor(t),vec2(7.13,28.1)))*4231.);
      diffuseColor.rgb*=1.+fade*(-.13+stain*.18-.38*seam);
    }
    diffuseColor.rgb*=.54+.46*smoothstep(.0,2.35,p.y);
    ${
      windows
        ? `
      float gap=roomLight.y*1.6/roomLight.z;
      float dx=roomLight.x-p.x;
      vec2 pane=vec2(p.z-.354*dx,p.y+.455*dx-2.38);
      pane.x=(fract(pane.x/gap+.5*roomLight.z)-.5)*gap;
      vec2 border=(1.-smoothstep(vec2(.542,.929),vec2(.732,1.132),abs(pane)))*smoothstep(vec2(.01),vec2(.088),abs(pane));
      float sun=border.x*border.y*(1.-smoothstep(.43,.52,abs(p.z-.354*dx)/roomLight.y))*roomLight.w;
      diffuseColor.rgb*=vec3(.946,.905,.912)+sun*vec3(.87,.667,.443);
      if(p.y<.035){
        float grain=sin(p.x*194.+.7*sin(p.z*2.8)+3.*sin(p.x*19.+p.z*.6));
        diffuseColor.rgb*=1.+.058*grain;
      }
    `
        : ''
    }
  `,
      )
  }
  let closeLeaves
  const groups = new Map()
  const transform = new T.Object3D(),
    base = new T.Matrix4()
  function origin(x = 0, y = 0, z = 0, yaw = 0) {
    base.makeRotationY(yaw).setPosition(x, y, z)
  }
  function part(type, c, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
    transform.position.set(x, y, z)
    transform.rotation.set(rx, ry, rz, 'YXZ')
    transform.scale.set(w, h, d)
    transform.updateMatrix()
    const m = transform.matrix.clone().premultiply(base)
    const size = cellSize || (
      type === 'grove'
        ? garden
          ? 10
          : 22
        : type === 'bloom'
          ? 24
          : garden && (type === 'box' || type === 'post' || type === 'ball')
            ? 40
            : !windows && Math.abs(m.elements[12]) < 130 && m.elements[14] >= 0
              ? 36
              : 96)
    const key =
      type +
      ':' +
      size +
      ':' +
      Math.floor(m.elements[12] / size) +
      ':' +
      Math.floor(m.elements[14] / size)
    if (!groups.has(key)) groups.set(key, { type, items: [] })
    // Keep silhouette pieces first so the distant draw can end before small fittings.
    const fine = Math.max(w, h, d) < 2.7 && Math.min(w, h, d) < 0.48
    groups.get(key).items.push([m, new T.Color(c), fine ? (Math.max(w, h, d) < 0.9 ? 2 : 1) : 0])
  }
  const box = (...args) => part('box', ...args)
  const post = (...args) => part('post', ...args)
  const ball = (...args) => part('ball', ...args)
  function beam(c, a, b, r) {
    const from = new T.Vector3(...a),
      to = new T.Vector3(...b)
    const q = new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      to.clone().sub(from).normalize(),
    )
    const e = new T.Euler().setFromQuaternion(q, 'YXZ')
    post(c, ...from.clone().lerp(to, 0.5), r, from.distanceTo(to), r, e.y, e.x, e.z)
  }
  function sign(label, x, y, z, w, h, yaw = 0, bg = '#174954', fg = '#ffecb7') {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = Math.round((768 * h) / w)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 768, canvas.height)
    ctx.strokeStyle = ctx.fillStyle = fg
    ctx.lineWidth = 5
    ctx.strokeRect(9, 9, 750, canvas.height - 18)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold ' + Math.round(canvas.height * 0.62) + 'px Georgia'
    ctx.fillText(label, 384, canvas.height * 0.54, 714)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map }))
    o.position.set(x, y, z)
    o.rotation.y = yaw
    o.applyMatrix4(base)
    parent.add(o)
  }
  function finish(scaleDetail = false) {
    const batches = []
    const distant = scaleDetail
      ? {
          crown: crown(random(722), 0, 0),
          grove: garden ? canopy(0) : crown(random(421), 0, 0),
          bloom: garden ? new T.IcosahedronGeometry(0.5, 0) : null,
          ball: new T.SphereGeometry(0.5, 7, 5),
          post: new T.CylinderGeometry(0.5, 0.5, 1, 8),
          arch: new T.TorusGeometry(0.5, 0.047, 4, 12, pi),
        }
      : null
    const panes = garden ? fanlights() : null
    const facade =
      shapes.bay && Array.from(groups.values()).some((g) => g.type === 'bay') ? bays() : null
    for (const { type, items } of groups.values()) {
      const mesh = new T.InstancedMesh(
        shapes[type],
        type === 'fanlight'
          ? panes
          : type === 'bay'
            ? facade
            : type === 'glass'
              ? luminous
              : type === 'crown' || type === 'grove'
                ? leaf
                : mat,
        items.length,
      )
      if (scaleDetail) items.sort((a, b) => Number(a[2]) - Number(b[2]))
      items.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, c)
      })
      mesh.userData.form = type
      mesh.castShadow = type !== 'bay' && type !== 'fanlight' && type !== 'bloom'
      mesh.receiveShadow = true
      mesh.matrixAutoUpdate = false
      if (scaleDetail) {
        const firstFine = items.findIndex((item) => item[2])
        const firstTiny = items.findIndex((item) => item[2] === 2)
        if (garden || firstFine >= 0 || distant[type]) {
          mesh.computeBoundingSphere()
          mesh.computeBoundingBox()
          if (type === 'grove' && !closeLeaves)
            closeLeaves = garden
              ? canopy(2)
              : crown(random(774), 13, 24, true, {
                  rng: random(772),
                  extra: 6,
                  twigs: true,
                })
          const bounds = envelope(mesh.boundingBox)
          if (garden) mesh.boundingBox.expandByScalar(0.27)
          batches.push({
            bounds,
            interior: garden && insideLip(bounds.x, bounds.z, bounds.w, bounds.d),
            medium: firstTiny < 0 ? items.length : firstTiny,
            close: type === 'grove' ? closeLeaves : null,
            foliage: garden && (type === 'grove' || type === 'bloom'),
            mesh,
            near: shapes[type],
            curved: !!distant[type],
            far: distant[type] ?? shapes[type],
            count: items.length,
            coarse: firstFine < 0 ? items.length : firstFine,
          })
        }
      }
      parent.add(mesh)
    }
    groups.clear()
    const reflected = new T.Vector3()
    return (camera, mirror = false, terrain = false, clip = null) => {
      const eye = mirror
        ? reflected.copy(camera.position).setY(-camera.position.y)
        : camera.position
      const dry = garden && mirror && insideLip(eye.x, eye.z)
      for (const b of batches) {
        if (garden) {
          b.mesh.visible =
            !(dry && b.interior) &&
            (!clip || (clip.intersectsBox(b.mesh.boundingBox) && !screened(eye, b.bounds)))
          if (!b.mesh.visible) continue
        }
        const distance = b.mesh.boundingBox.distanceToPoint(eye)
        if (terrain && distance > 36 && behindTerrace(eye, b.bounds)) {
          b.mesh.count = 0
          continue
        }
        // Reflected fittings cover only a few pixels. Keep silhouettes in the
        // mirror and restore full detail before the main pass resumes.
        const low = camera.position.y < 2.3
        const far = distance > (cellSize ? 81 : mirror ? 21 : low ? 88 : 142)
        const round = b.curved && distance > (mirror ? 0 : b.foliage ? 32 : low ? 34 : 53)
        b.mesh.geometry =
          b.close && !mirror && distance < (b.foliage ? 10 : 24) ? b.close : round ? b.far : b.near
        if (shell && b.close) b.mesh.material = round ? shell : leaf
        b.mesh.count = far ? b.coarse : distance > (cellSize ? 41 : 72) ? b.medium : b.count
      }
    }
  }
  function frame() {
    const m = base.elements
    return { x: m[12], y: m[13], z: m[14], dx: m[8], dz: m[10] }
  }
  return { frame, origin, part, box, post, ball, beam, rand, pick, sign, finish }
}
