import * as T from 'three'
import { crown } from '../leaf/trees.js'
import { random } from '../leaf/route.js'

export const pi = Math.PI
export const cream = 0xffedc4,
  iron = 0x234155,
  gold = 0xe6a443,
  green = 0x187877,
  brick = 0xbb4933
export function kit(parent, seed = 713) {
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pick = (a) => a[Math.floor(rand() * a.length)]
  const shapes = {
    box: new T.BoxGeometry(),
    post: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    ball: new T.SphereGeometry(0.5, 14, 10),
    cone: new T.CylinderGeometry(0.08, 0.5, 1, 12),
    crown: crown(random(722), 14, 21),
  }
  const mat = new T.MeshLambertMaterial()
  const leaf = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 surfacePoint;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
    surfacePoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    #include <project_vertex>`,
      )
    s.fragmentShader =
      'varying vec3 surfacePoint;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec3 p=surfacePoint;
    vec2 q=p.xz+vec2(.36,.95)*p.y;
    float grit=fract(sin(dot(floor(q*72.),vec2(12.9898,78.233)))*43758.5453);
    diffuseColor.rgb*=.955+.09*grit;
    if(abs(p.y-2.54)<.002){
      vec2 t=q*vec2(.94,1.8);
      t.x+=.5*mod(floor(t.y),2.);
      vec2 uv=abs(fract(t)-.5);
      float seam=smoothstep(.465,.5,max(uv.x,uv.y));
      float stain=fract(sin(dot(floor(t),vec2(7.13,28.1)))*4231.);
      diffuseColor.rgb*=.87+stain*.18-.38*seam;
    }
    diffuseColor.rgb*=.54+.46*smoothstep(.0,2.35,p.y);
  `,
      )
  }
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
    const key = type + ':' + Math.floor(m.elements[12] / 96) + ':' + Math.floor(m.elements[14] / 96)
    if (!groups.has(key)) groups.set(key, { type, items: [] })
    groups.get(key).items.push([m, new T.Color(c)])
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
  function finish() {
    for (const { type, items } of groups.values()) {
      const mesh = new T.InstancedMesh(shapes[type], type === 'crown' ? leaf : mat, items.length)
      items.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, c)
      })
      mesh.castShadow = mesh.receiveShadow = true
      mesh.matrixAutoUpdate = false
      parent.add(mesh)
    }
    groups.clear()
  }
  return { origin, part, box, post, ball, beam, rand, pick, sign, finish }
}
