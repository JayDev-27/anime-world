import * as T from 'three/webgpu'

// The dial sits beyond the model and its shadow plane. The luminous meridian
// stays in place while the engraved scale quietly turns behind the traveler.
export function creatorSky(scene, keep) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1536
  const c = canvas.getContext('2d')
  c.translate(768, 768)
  const tau = 2 * Math.PI
  const glow = c.createRadialGradient(0, 0, 35, 0, 0, 750)
  glow.addColorStop(0, '#50a9ca8a')
  glow.addColorStop(0.64, '#4490b143')
  glow.addColorStop(1, '#26557600')
  c.fillStyle = glow
  c.fillRect(-768, -768, 1536, 1536)
  c.lineWidth = 1.4
  function ring(r, start, span, color) {
    c.beginPath()
    c.arc(0, 0, r, start, start + span)
    c.strokeStyle = color
    c.stroke()
  }
  for (const r of [527, 532, 565, 670]) ring(r, 0, tau, '#a1e3ec4d')
  for (let i = 0; i < 8; i++) {
    ring(570, tau * i / 8 + 0.02, 0.24, '#f6d69f80')
    ring(581, tau * i / 8 - 0.08, 0.165, '#f6d69f50')
  }
  for (let i = 0; i < 240; i++) {
    c.rotate(tau / 240)
    c.fillStyle = i % 5 ? '#9ac7df70' : '#eac387ab'
    c.fillRect(539, -1, i % 5 ? 6 : i % 15 ? 12 : 19, 2)
    if (i % 30) continue
    c.beginPath()
    c.moveTo(559, 0)
    c.lineTo(570, 5)
    c.lineTo(589, 0)
    c.lineTo(570, -5)
    c.fill()
  }
  let seed = 91
  const next = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 610; i++) {
    const a = tau * next(), r = 740 * Math.sqrt(next())
    const x = Math.cos(a) * r, y = Math.sin(a) * r
    const s = 0.6 + next() ** 4 * 2.3
    c.fillStyle = i % 5 ? '#bfe9f198' : '#ffd99add'
    c.fillRect(x, y, s, s)
    if (s < 2.72) continue
    c.fillRect(x - 4, y + 1, 11, 1)
    c.fillRect(x + 1, y - 5, 1, 13)
  }
  const map = keep(new T.CanvasTexture(canvas))
  map.colorSpace = T.SRGBColorSpace
  const disk = new T.Mesh(keep(new T.PlaneGeometry(1, 1)), keep(new T.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending,
  })))
  disk.renderOrder = -2
  scene.add(disk)
  return (camera, h, now) => {
    const z = camera.position.z + 1.7
    disk.position.set(0, h - 0.035 * 1.7, -1.7)
    disk.scale.setScalar(0.51 * z)
    disk.rotation.z = now * 0.000018
  }
}
