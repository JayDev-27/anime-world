const clamp = (x) => Math.max(0, Math.min(1, x))
function smooth(x) {
  const a = clamp(x)
  return a * a * (3 - 2 * a)
}
const pulse = (t, inAt, peak, outAt) =>
  smooth((t - inAt) / (peak - inAt)) - smooth((t - peak) / (outAt - peak))

export function entranceAt(age) {
  // Derivative of a smooth step along the diagonal approach.
  const u = clamp(age / 1.1)
  return { remaining: 1 - smooth(u), speed: (Math.hypot(1.42, 0.74) * 6 * u * (1 - u)) / 1.1 }
}

export function articulation(line, age) {
  const at = age * 15
  const index = Math.floor(at)
  const current = line[index]
  if (!current || /[\s.,!?…—]/.test(current)) return { open: 0, round: 0 }
  const pressed = /[mbp]/i.test(current)
  const round = /[owu]/i.test(current)
  const peak = pressed ? 0.03 : /[aey]/i.test(current) ? 0.84 : round ? 0.68 : 0.44
  return { open: peak * (0.72 + 0.28 * Math.sin(Math.PI * (at - index))), round: round ? 0.88 : 0 }
}

export function actRole(model, t, state) {
  const { role, rig, face, name } = model
  const { beat, age, speaker, line = '', dt = 1 / 60 } = state
  const witness = role === 'witness',
    chief = role === 'commander'
  const speaking = name === speaker
  const nod = witness && beat.id === 'witness'
  const exhausted = beat.id === 'titan-3'
  const { open, round } = articulation(speaking ? line : '', age)
  const breath = Math.sin(t * (chief ? 1.63 : witness ? 2.6 : 3.32))
  const settle = nod ? smooth((age - 0.63) / 0.51) : 1
  const dip = nod ? pulse(age, 0.81, 1.14, 1.52) + 0.36 * pulse(age, 1.56, 1.75, 2.02) : 0
  const emphasize = chief ? pulse(age, 0.18, 0.89, 1.92) + 0.43 * pulse(age, 2.2, 2.6, 3.18) : 0
  const tired = !witness && !chief
  const recover = exhausted ? 1 - smooth((age - 0.63) / 1.41) : 0
  // Look at the other speaker first. The head catches up after the eyes.
  const shift = witness
    ? nod
      ? 1 - settle
      : -0.54
    : chief
      ? beat.line === 1
        ? -0.58 * pulse(age, 0.16, 0.46, 1.21)
        : 0
      : speaking
        ? 0.12
        : -0.52
  const glance = shift + 0.06 * Math.tanh(11 * Math.sin(t * 2.68))
  const target = [
    open + (tired ? 0.073 + 0.046 * breath : 0),
    round,
    glance,
    shift,
    chief ? 0.37 + 0.14 * emphasize : witness ? 0.08 : 0.19,
    witness ? 0.69 - 0.29 * settle : tired ? 0.56 : 0.11,
    dip,
    emphasize,
    recover,
  ]
  const v = (rig.performance ??= target.slice())
  for (let i = 0; i < v.length; i++) {
    const speed = i < 3 ? 28 : i === 3 ? 6.8 : 12
    v[i] += (target[i] - v[i]) * (1 - Math.exp(-dt * speed))
  }
  const [jaw, shape, gaze, turn, tension, concern, yes, point, low] = v
  const eyeLine = witness ? -0.22 : chief ? -0.29 : -0.63 * low
  face(t, false, 0, {
    open: jaw,
    round: shape,
    concern,
    tension,
    gaze,
    glanceY: eyeLine + yes * 0.44,
    close: Math.max(yes * 0.69, low * 0.65),
    lift: chief ? point : 0.37 * turn,
    smile: witness ? 0.36 * settle : 0,
    widen: witness ? 0.15 : -0.06,
  })
  const lean = tired ? 0.109 + low * 0.31 : chief ? 0.025 + 0.042 * point : 0.055
  rig.body.rotation.x += lean + (tired ? 0.029 : 0.012) * breath
  rig.body.rotation.y += 0.103 * turn + (chief ? -0.098 * point : 0)
  rig.head.rotation.y += turn * 0.37 + Math.sin(t * 0.88) * 0.027
  rig.head.rotation.x +=
    0.066 +
    (nod ? 0.112 * (1 - settle) : 0) -
    lean * 0.72 +
    0.265 * yes +
    0.36 * low +
    0.014 * breath +
    0.06 * point
  rig.head.rotation.z += 0.034 * Math.sin(t * 1.17) + (witness ? -0.051 : 0.02)
  for (const { s, arm, elbow } of rig.limbs) {
    if (witness) {
      // Halt before bringing a hand in toward the heart.
      const palm = settle * (s < 0 ? 1 : 0.19)
      arm.rotation.x -= 0.44 * palm
      arm.rotation.y -= s * 0.76 * palm
      arm.rotation.z -= s * 0.23 * palm
      elbow.rotation.x -= 1.63 * palm
    } else if (chief) {
      const cue = (s > 0 ? 1 : 0.24) * point
      arm.rotation.x -= 0.14 + cue * 0.94
      arm.rotation.z += s * (0.045 + cue * 0.21)
      elbow.rotation.x -= 0.42 + cue * 0.13
    } else {
      const brace = s < 0 ? 0.26 : 0.68
      arm.rotation.x -= brace * (0.61 + low * 0.19)
      arm.rotation.y -= s * brace * 0.55
      elbow.rotation.x -= brace * (1.18 - 0.78 * low)
    }
  }
}
