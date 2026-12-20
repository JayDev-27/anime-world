import * as T from 'three'

// Two original familiars. A jade rhinoceros beetle and a copper mountain kite.
export function guardian(root, kite) {
  const animal = new T.Group(),
    wings = [],
    legs = []
  root.add(animal)
  const sphere = new T.SphereGeometry(1, 18, 12),
    spike = new T.ConeGeometry(1, 1, 9)
  const pigment = (color, metalness = 0.13) =>
    new T.MeshStandardMaterial({ color, metalness, roughness: 0.39 })
  const teal = pigment(kite ? 0xa93222 : 0x167873, 0.38),
    dark = pigment(0x18182e),
    ivory = pigment(0xffe6ad),
    gold = pigment(0xe99f36, 0.56),
    eye = new T.MeshBasicMaterial({ color: 0x82fffa })
  function piece(parent, mat, x, y, z, w, h, d, shape = sphere) {
    const m = new T.Mesh(shape, mat)
    parent.add(m)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  function joint(x, y, z) {
    const g = new T.Group()
    animal.add(g)
    g.position.set(x, y, z)
    return g
  }
  piece(animal, dark, 0, 0, -0.18, 1.04, 0.83, 1.54)
  piece(animal, teal, 0, 0.22, 0.62, 1, 0.76, 0.83)
  piece(animal, gold, 0, 0.28, 0.82, 0.95, 0.72, 0.77)
  piece(animal, kite ? ivory : dark, 0, 0.37, 1.22, 0.73, 0.66, 0.75)
  if (kite) {
    piece(animal, gold, 0, 0.21, 1.99, 0.35, 0.89, 0.26, spike).rotation.x = 1.94
    for (let i = -3; i <= 3; i++) {
      const tail = piece(animal, i % 2 ? gold : teal, 0.29 * i, 0.04, -1.99, 0.24, 0.12, 1.26)
      tail.rotation.y = -i * 0.14
    }
  } else {
    piece(animal, gold, 0, 0.77, 1.89, 0.25, 1.62, 0.24, spike).rotation.x = 0.57
    piece(animal, ivory, 0, 1.24, 1.97, 0.16, 0.76, 0.16, spike).rotation.x = -0.58
  }
  for (const side of [-1, 1]) {
    piece(animal, dark, side * 0.45, 0.46, 1.73, 0.24, 0.17, 0.15).rotation.z = side * 0.32
    piece(animal, eye, side * 0.47, 0.45, 1.82, 0.13, 0.09, 0.098)
    piece(animal, gold, side * 0.47, 0.63, 1.73, 0.36, 0.073, 0.14).rotation.z = side * 0.38
    piece(animal, teal, side * 0.48, 0.85, 1.19, 0.18, 0.94, 0.23, spike).rotation.z = -side * 0.55
    const wing = joint(side * 0.62, 0.39, 0.05)
    wings.push(wing)
    if (kite) {
      piece(wing, teal, side * 1.21, 0, 0, 1.49, 0.31, 0.82)
      for (let i = 0; i < 11; i++) {
        const feather = piece(
          wing,
          [dark, teal, gold, ivory][i % 4],
          side * (0.29 + i * 0.284),
          -0.1,
          -0.86,
          0.255,
          0.126,
          1.28 + i * 0.047,
        )
        feather.rotation.y = -side * (0.14 + i * 0.065)
        feather.rotation.z = side * 0.13
      }
    } else {
      piece(wing, teal, side * 0.09, 0, -0.85, 0.73, 0.56, 1.24)
      for (let j = 0; j < 4; j++)
        piece(
          wing,
          gold,
          side * (0.04 + j * 0.11),
          0.55 - j * 0.038,
          -0.87,
          0.026,
          0.039,
          1.03 - j * 0.07,
        )
    }
    for (let i = 0; i < (kite ? 1 : 3); i++) {
      const knee = joint(side * 0.67, -0.24, 0.65 - i * 0.66)
      legs.push(knee)
      piece(knee, teal, side * 0.43, -0.12, 0, 0.61, 0.19, 0.23).rotation.z = -side * 0.34
      piece(knee, gold, side * 0.89, -0.24, 0, 0.22, 0.22, 0.24)
      piece(knee, dark, side * 1.12, -0.61, 0.12, 0.145, 0.55, 0.16).rotation.z = side * 0.48
      for (let j = -1; j <= 1; j++)
        piece(
          knee,
          ivory,
          side * (1.33 + j * 0.105),
          -1,
          0.27,
          0.057,
          0.44,
          0.067,
          spike,
        ).rotation.x = 2.25
    }
  }
  const shade = piece(
    root,
    new T.MeshBasicMaterial({
      color: 0x261b2c,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
    0,
    0.035,
    0,
    1,
    0.012,
    1,
  )
  return (c) => {
    animal.visible = shade.visible = !!c
    if (!c) return
    const t = T.MathUtils.clamp((c.age - 0.12) / (c.skill.delay + c.skill.flight - 0.12), 0, 1)
    const rise = Math.sin(Math.PI * t),
      size =
        T.MathUtils.smoothstep(t, 0, 0.24) *
        (1 - T.MathUtils.smoothstep(c.age - c.skill.delay - c.skill.flight, 0, 0.16))
    const a = Math.atan2(c.aim.x - c.from.x, c.aim.z - c.from.z)
    const r = 2.7 * (1 - t)
    animal.position.set(
      T.MathUtils.lerp(c.from.x, c.aim.x, t) + r * Math.cos(a),
      1.34 + rise * (kite ? 5.8 : 4.4),
      T.MathUtils.lerp(c.from.z, c.aim.z, t) - r * Math.sin(a),
    )
    animal.rotation.set((t - 0.5) * 1.45, a, 0.21 * Math.sin(t * 6), 'YXZ')
    animal.scale.setScalar(size * 1.23)
    shade.position.set(animal.position.x, 0.035, animal.position.z)
    shade.scale.set(1.8 * size, 0.014, 1.97 * size)
    wings.forEach(
      (wing, i) =>
        (wing.rotation.z = (i ? 1 : -1) * (kite ? 0.76 * Math.sin(t * 14) : rise * 0.96)),
    )
    legs.forEach((leg, i) => (leg.rotation.x = 0.62 * rise * Math.cos(i + t * 8)))
  }
}
