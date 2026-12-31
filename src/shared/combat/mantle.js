import { AdditiveBlending, Color, DoubleSide, BufferAttribute, BufferGeometry, DynamicDrawUsage,
  Mesh, MeshBasicMaterial } from 'three/webgpu'

// A single two-sided strip mesh, perforated down the front for the face.
// Position and opacity vary across the flame. No transparent sorting between
// dozens of little sprites, no texture upload, no lights added to the world.
export function mantle(form, root) {
  const spokes = 17, steps = 9, count = spokes * (steps + 1) * 2
  const position = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage)
  const colour = new BufferAttribute(new Float32Array(count * 4), 4)
  const tone = new Color(form.color), edge = new Color(form.edge), shade = new Color()
  const geometry = new BufferGeometry(), index = []
  const tau = Math.PI * 2
  for (let k = 0; k < spokes; k++) {
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const n = (k * (steps + 1) + i) * 2
      shade.copy(tone).lerp(edge, Math.min(1, 0.8 * u + 0.2 * Math.sin(k)))
      const alpha = Math.sin(Math.PI * u) * (0.31 + Math.cos(k * 7) * 0.085)
      colour.setXYZW(n, shade.r, shade.g, shade.b, alpha)
      colour.setXYZW(n + 1, shade.r, shade.g, shade.b, alpha * 0.1)
      if (i < steps) index.push(n, n+1, n+2, n+2, n+1, n+3)
    }
  }
  geometry.setIndex(index)
  geometry.setAttribute('position', position)
  geometry.setAttribute('color', colour)
  const mat = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false,
    side: DoubleSide, blending: AdditiveBlending, toneMapped: false, forceSinglePass: true })
  const fire = new Mesh(geometry, mat)
  fire.name = 'Awakening • ' + form.name
  fire.frustumCulled = false
  root.add(fire)
  const speed = form.id === 'baryon' ? 6 : form.id === 'final-getsuga' ? 1.3 : 3.4
  return {
    update(t, dt, slot, phase) {
      const flare = (slot === 4 ? 1 : 0.35) * Math.sin(phase * Math.PI)
      const entry = Math.min(1, t * 4.2)
      mat.opacity = entry * (0.78 + 0.1 * Math.sin(t * 7) + 0.11 * flare)
      for (let k = 0; k < spokes; k++) {
        const a = 0.55 + (tau - 1.1) * k / (spokes - 1)
        const rise = t * speed + k * 2.39
        const high = 1.5 + Math.sin(rise) * 0.25 + Math.cos(k * 2.71) * 0.36 + flare * 0.44
        for (let i = 0; i <= steps; i++) {
          const u = i / steps, curve = u * u
          const angle = a + Math.sin(u * 4.1 - rise) * (0.23 + 0.21 * u)
          const spread = (0.33 + 0.19 * Math.sin(u * 3.8) + 0.095 * Math.sin(u * 11 - rise)) * (1 + 0.42 * flare)
          const w = (0.21 + 0.16 * Math.sin(k)) * (1 - curve)
          const n = (k * (steps + 1) + i) * 2
          const y = 0.046 + u * high * entry
          position.setXYZ(n, spread * Math.sin(angle), y, spread * Math.cos(angle))
          position.setXYZ(n + 1, spread * Math.sin(angle + w), y + 0.042, spread * Math.cos(angle + w))
        }
      }
      position.needsUpdate = true
    },
    dispose() {
      fire.removeFromParent()
      geometry.dispose()
      mat.dispose()
    },
  }
}
