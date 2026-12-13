import * as T from 'three'
import { tile } from './terrain.js'

const scene = new T.Scene()
scene.background = new T.Color(0xffd5ac)
scene.fog = new T.FogExp2(0xffd5ac, 0.033)
const camera = new T.PerspectiveCamera(48, 1, 0.1, 120)
camera.position.set(6, 12, 23)
camera.lookAt(0, 4, -6)
const sun = new T.DirectionalLight(0xffdc9b, 3)
sun.position.set(-8, 5, -3)
scene.add(sun, new T.HemisphereLight(0xfff8dd, 0x314568, 1.5))
scene.add(new T.Mesh(tile(), new T.MeshStandardMaterial({ color: 0x215547, flatShading: true })))
const water = new T.Mesh(new T.PlaneGeometry(64, 64), new T.MeshBasicMaterial({ color: 0x599ea3 }))
water.rotation.x = -Math.PI / 2
water.position.y = 0.65
scene.add(water)
const renderer = new T.WebGLRenderer({ antialias: true })
document.body.append(renderer.domElement)
function render() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
  renderer.render(scene, camera)
}
addEventListener('resize', render)
render()
