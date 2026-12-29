import { random } from './math.js'

// Character sounds, built as short recordings from physical parts: a heel and
// a toe, the ringing modes of the floor, loose grains, sheets of water and the
// bubbles they trap. Pure sample data, so it can be measured without a device.
const tau = Math.PI * 2

function studio(seconds, seed, rate) {
  const out = new Float32Array(Math.ceil(seconds * rate))
  const next = random(seed)
  const between = (a, b) => a + (b - a) * next()
  // Noise through a resonant band. `shape` maps 0..1 of the length to level.
  function wash(at, length, low, high, level, shape) {
    const start = Math.floor(at * rate),
      n = Math.floor(length * rate)
    let lp = 0,
      lp2 = 0,
      hp = 0
    const a = 1 - Math.exp((-tau * high) / rate),
      b = 1 - Math.exp((-tau * low) / rate)
    for (let i = 0; i < n && start + i < out.length; i++) {
      lp += a * (next() * 2 - 1 - lp)
      lp2 += a * (lp - lp2)
      hp += b * (lp2 - hp)
      out[start + i] += (lp2 - hp) * level * shape(i / n)
    }
  }
  // One decaying mode. Pitch may slide while it rings.
  function ring(at, hz, decay, level, slide = 1) {
    const start = Math.floor(at * rate),
      n = Math.floor(Math.min(decay * 7, seconds - at) * rate)
    let phase = 0
    for (let i = 0; i < n && start + i < out.length; i++) {
      const t = i / rate
      phase += (tau * hz * slide ** Math.min(1, t / decay)) / rate
      out[start + i] += Math.sin(phase) * level * Math.exp(-t / decay) * Math.min(1, t / 0.0012)
    }
  }
  // Loose particles: many tiny clicks, each with its own size.
  function grains(at, length, count, low, high, level, shape) {
    for (let i = 0; i < count; i++) {
      const t = next()
      const size = next() ** 2
      wash(
        at + t * length,
        between(0.0015, 0.006),
        low,
        high,
        level * (0.25 + size) * shape(t),
        hit,
      )
    }
  }
  // Air trapped under water rises in pitch as it nears the surface.
  function bubbles(at, length, count, low, high, level) {
    for (let i = 0; i < count; i++) {
      const hz = low * (high / low) ** next()
      ring(
        at + next() * length,
        hz,
        between(0.012, 0.034) * (600 / hz) ** 0.35,
        level * between(0.3, 1),
        between(1.15, 1.6),
      )
    }
  }
  return { out, next, between, wash, ring, grains, bubbles }
}
const hit = (t) => (1 - t) ** 3
const swell = (t) => Math.sin(Math.PI * t ** 0.6) ** 1.5
const settle = (t) => Math.min(1, t * 14) * (1 - t) ** 2.2

const floors = {
  stone(s, at, k) {
    s.wash(at, 0.035, 700, 3400, 1.5 * k, hit)
    for (const hz of [410, 930, 1720]) s.ring(at, hz * s.between(0.93, 1.07), 0.009, 0.2 * k)
    s.grains(at + 0.01, 0.05, 7, 2600, 7000, 0.35 * k, hit)
  },
  wood(s, at, k) {
    for (const [hz, d, a] of [
      [128, 0.05, 0.6],
      [214, 0.042, 0.45],
      [365, 0.026, 0.3],
      [612, 0.014, 0.2],
    ])
      s.ring(at, hz * s.between(0.92, 1.08), d, a * k, 0.96)
    s.wash(at, 0.03, 300, 1900, 1.1 * k, hit)
  },
  earth(s, at, k) {
    s.wash(at, 0.075, 90, 620, 2.6 * k, hit)
    s.grains(at + 0.006, 0.08, 14, 1200, 4200, 0.45 * k, hit)
  },
  sand(s, at, k) {
    s.wash(at, 0.12, 900, 4300, 0.6 * k, swell)
    s.grains(at, 0.13, 70, 1500, 6500, 0.4 * k, swell)
  },
  grass(s, at, k) {
    s.wash(at, 0.15, 2300, 7600, 0.62 * k, swell)
    s.wash(at, 0.07, 120, 700, 1.3 * k, hit)
    s.grains(at + 0.015, 0.12, 16, 2600, 8200, 0.55 * k, swell)
  },
  metal(s, at, k) {
    for (const [hz, d] of [
      [318, 0.12],
      [857, 0.09],
      [1493, 0.07],
      [2411, 0.045],
    ])
      s.ring(at, hz * s.between(0.97, 1.03), d, 0.24 * k)
    s.wash(at, 0.02, 1500, 6000, 1.1 * k, hit)
  },
  water(s, at, k) {
    s.wash(at, 0.2, 420, 2300, 1.05 * k, settle)
    s.wash(at + 0.03, 0.2, 2400, 7000, 0.32 * k, swell)
    s.bubbles(at + 0.03, 0.16, 7, 420, 1500, 0.13 * k)
  },
}
export const surfaces = Object.keys(floors)

// The heel lands first and the ball of the foot rolls down after it.
function step(floor) {
  return (s) => {
    const roll = s.between(0.055, 0.075)
    s.ring(0, s.between(74, 92), 0.022, 0.5, 0.7)
    floors[floor](s, 0.001, 1)
    floors[floor](s, roll, s.between(0.36, 0.5))
    s.wash(0, 0.13, 1100, 3600, 0.05, swell)
  }
}
// Both feet at once, with the weight of the body behind them.
function land(floor) {
  return (s) => {
    s.ring(0, s.between(56, 66), 0.055, 1, 0.62)
    s.wash(0, 0.1, 60, 420, 2, hit)
    floors[floor](s, 0.001, 1.25)
    floors[floor](s, s.between(0.018, 0.034), 1)
    s.wash(0.04, 0.2, 900, 3400, 0.12, swell)
  }
}

const recipes = {
  // Cloth and air as the legs push off.
  jump: [
    0.36,
    (s) => {
      s.ring(0, 88, 0.018, 0.3, 0.7)
      s.wash(0, 0.09, 500, 2600, 0.6, hit)
      s.wash(0.02, 0.3, 320, 1500, 0.8, swell)
      s.wash(0.05, 0.2, 1900, 5200, 0.16, swell)
    },
  ],
  cloth: [
    0.2,
    (s) => {
      s.wash(0, 0.17, 1300, 5200, 0.5, swell)
      s.grains(0, 0.15, 12, 1900, 6500, 0.25, swell)
    },
  ],
  // The slap, the hole closing under it, then the spray coming back down.
  splash: [
    1.7,
    (s) => {
      s.wash(0, 0.05, 350, 6500, 2.2, hit)
      s.ring(0.01, 74, 0.11, 0.9, 0.6)
      s.wash(0.02, 0.5, 90, 720, 2.7, settle)
      s.wash(0.04, 0.95, 900, 4200, 0.85, settle)
      s.wash(0.1, 1.45, 2800, 8200, 0.42, settle)
      s.grains(0.25, 1.25, 110, 2100, 7600, 0.42, (t) => (1 - t) ** 1.4)
      s.bubbles(0.12, 0.85, 34, 260, 1300, 0.16)
    },
  ],
  // One arm entering, pulling and trailing water.
  stroke: [
    0.78,
    (s) => {
      s.wash(0, 0.16, 500, 3000, 0.8, settle)
      s.wash(0.05, 0.62, 240, 1250, 1.35, swell)
      s.wash(0.16, 0.5, 2100, 6200, 0.18, swell)
      s.bubbles(0.06, 0.5, 13, 300, 1150, 0.13)
      s.grains(0.3, 0.42, 14, 2300, 7000, 0.3, hit)
    },
  ],
  // Hands slap the edge, then water runs off the clothes.
  climb: [
    1.5,
    (s) => {
      for (const at of [0, 0.09]) {
        s.wash(at, 0.035, 500, 3600, 1.3, hit)
        s.ring(at, 120, 0.02, 0.35, 0.8)
      }
      s.wash(0.06, 0.75, 500, 2700, 0.95, settle)
      s.wash(0.12, 1.1, 2500, 7600, 0.32, settle)
      s.grains(0.3, 1.1, 70, 2200, 7400, 0.4, (t) => (1 - t) ** 1.3)
      s.bubbles(0.35, 1, 18, 700, 2400, 0.1)
    },
  ],
  // Rising glass tones over a breath of air, as one body gives way to another.
  switch: [
    1.1,
    (s) => {
      s.wash(0, 0.34, 700, 5200, 0.5, swell)
      ;[659, 988, 1319, 1976].forEach((hz, i) => {
        s.ring(0.05 + i * 0.045, hz * s.between(0.998, 1.002), 0.15, 0.3 / (1 + i * 0.4))
        s.ring(0.05 + i * 0.045, hz * 2.01, 0.07, 0.08)
      })
      s.grains(0.12, 0.7, 34, 4200, 9500, 0.22, (t) => (1 - t) ** 1.5)
    },
  ],
  // A latch, dry hinges and the leaf reaching its stop.
  door: [
    0.95,
    (s) => {
      s.wash(0, 0.012, 1200, 6000, 1.6, hit)
      s.ring(0, 940, 0.012, 0.4)
      s.ring(0.055, 330, 0.02, 0.45, 0.9)
      s.wash(0.055, 0.02, 700, 3800, 1.1, hit)
      let at = 0.16
      while (at < 0.62) {
        const t = (at - 0.16) / 0.46
        const level = 0.075 * Math.sin(Math.PI * t)
        s.ring(at, 520 + 130 * t, 0.006, level)
        s.ring(at, 1240 + 260 * t, 0.004, level * 0.7)
        at += s.between(0.0085, 0.0125) - 0.003 * t
      }
      s.ring(0.72, 118, 0.045, 0.4, 0.9)
      s.wash(0.72, 0.05, 150, 1100, 0.9, hit)
    },
  ],
  // Attacks. Air first, then the weight or the element behind it.
  whoosh: [
    0.34,
    (s) => {
      s.wash(0, 0.3, 260, 1700, 1.2, swell)
      s.wash(0.03, 0.2, 1700, 5200, 0.4, swell)
    },
  ],
  slash: [
    0.42,
    (s) => {
      s.wash(0, 0.2, 1800, 9000, 1, swell)
      s.wash(0.02, 0.24, 500, 2400, 0.7, swell)
      for (const hz of [3150, 4710, 6240]) s.ring(0.05, hz * s.between(0.98, 1.02), 0.05, 0.1)
    },
  ],
  punch: [
    0.4,
    (s) => {
      s.ring(0, 132, 0.05, 1, 0.45)
      s.wash(0, 0.035, 500, 4200, 1.7, hit)
      s.wash(0.004, 0.13, 90, 700, 2, hit)
      s.grains(0.02, 0.14, 12, 1200, 5000, 0.3, hit)
    },
  ],
  boom: [
    1.9,
    (s) => {
      s.ring(0, 74, 0.34, 1.3, 0.42)
      s.ring(0.01, 41, 0.5, 1, 0.7)
      s.wash(0, 0.06, 300, 5200, 2, hit)
      s.wash(0.01, 1.5, 40, 340, 3.4, settle)
      s.wash(0.05, 1.1, 340, 1900, 0.5, settle)
      s.grains(0.12, 1.4, 90, 700, 4600, 0.5, (t) => (1 - t) ** 1.6)
    },
  ],
  zap: [
    0.9,
    (s) => {
      s.wash(0, 0.04, 1500, 11000, 2, hit)
      for (let i = 0; i < 26; i++)
        s.wash(s.next() ** 1.6 * 0.7, s.between(0.004, 0.02), 1300, 10000, s.between(0.3, 1.2), hit)
      s.ring(0, 96, 0.14, 0.6, 0.6)
    },
  ],
  // A thousand small, uneven chirps of current.
  birds: [
    1.05,
    (s) => {
      for (let at = 0.02; at < 0.95; at += s.between(0.006, 0.02)) {
        const level = Math.min(1, at * 2.6) * Math.min(1, (1.03 - at) * 9)
        s.ring(at, s.between(2300, 5600), 0.006, 0.36 * level, s.between(0.85, 1.35))
        s.wash(at, 0.006, 2500, 11000, 0.8 * level * s.next(), hit)
      }
      s.wash(0, 1, 90, 420, 0.5, swell)
    },
  ],
  thunder: [
    2.6,
    (s) => {
      s.wash(0, 0.09, 900, 11000, 2.4, hit)
      for (let i = 0; i < 12; i++) s.wash(s.next() * 0.26, 0.03, 600, 7000, s.between(0.5, 1.5), hit)
      s.ring(0.01, 52, 0.6, 1.2, 0.6)
      s.wash(0.02, 2.4, 35, 260, 4, settle)
      s.wash(0.3, 1.9, 60, 480, 1.4, swell)
    },
  ],
  blaze: [
    1.3,
    (s) => {
      s.wash(0, 1.2, 110, 760, 2, settle)
      s.wash(0.03, 0.9, 700, 3400, 0.6, settle)
      s.grains(0.05, 1.1, 60, 900, 6000, 0.45, settle)
    },
  ],
  gather: [
    1,
    (s) => {
      const rise = (t) => t ** 1.7 * Math.min(1, (1 - t) * 14)
      s.wash(0, 0.98, 500, 2700, 0.75, rise)
      s.wash(0, 0.98, 2700, 8200, 0.32, rise)
      for (let i = 0; i < 11; i++)
        s.ring(0.08 * i, 240 * 1.13 ** i, 0.07, 0.05 + 0.02 * i, 1.06)
    },
  ],
  chime: [
    1.2,
    (s) => {
      ;[523, 784, 1175, 1568, 2349].forEach((hz, i) => {
        s.ring(i * 0.05, hz * s.between(0.998, 1.002), 0.2, 0.26 / (1 + i * 0.3))
        s.ring(i * 0.05, hz * 2.76, 0.06, 0.05)
      })
      s.wash(0, 0.9, 3400, 9000, 0.12, swell)
    },
  ],
  crystal: [
    0.9,
    (s) => {
      s.wash(0, 0.02, 2200, 10000, 1.5, hit)
      for (let i = 0; i < 17; i++)
        s.ring(s.next() ** 2 * 0.45, s.between(1700, 6900), s.between(0.02, 0.1), s.between(0.08, 0.3))
      s.grains(0.05, 0.6, 30, 3000, 10000, 0.4, hit)
    },
  ],
  rumble: [
    1.4,
    (s) => {
      s.wash(0, 1.35, 35, 210, 4, swell)
      s.ring(0.05, 47, 0.45, 0.7, 0.9)
      s.grains(0.1, 1.1, 80, 500, 3200, 0.6, swell)
    },
  ],
  poof: [
    0.5,
    (s) => {
      s.ring(0, 190, 0.03, 0.6, 0.5)
      s.wash(0, 0.42, 380, 2500, 1.4, settle)
      s.wash(0, 0.03, 900, 5000, 0.9, hit)
    },
  ],
  wings: [
    1,
    (s) => {
      for (let i = 0; i < 19; i++) s.wash(s.next() * 0.85, 0.075, 500, 3400, s.between(0.3, 1), swell)
      for (let i = 0; i < 3; i++) {
        const at = 0.1 + 0.27 * i
        for (let j = 0; j < 9; j++) s.ring(at + j * 0.014, 760 - 22 * j, 0.012, 0.2)
      }
    },
  ],
  // Short physical transients for cast combat. They share the variant,
  // envelope, peak normalization and preferences of every other cue.
  snap: [0.33, (s) => {
    s.wash(0, 0.029, 2100, 9600, 2.07, hit)
    s.wash(0.009, 0.067, 620, 3200, 1.51, hit)
    s.ring(0.009, s.between(592, 628), 0.031, 0.58, 0.76)
    s.grains(0.03, 0.25, 7, 2800, 8400, 0.32, settle)
  }],
  transmute: [0.83, (s) => {
    s.wash(0, 0.15, 810, 5100, 1.42, hit)
    s.wash(0.04, 0.52, 74, 387, 2.38, settle)
    for (let i = 0; i < 7; i++) {
      const t = s.between(0.05, 0.43)
      s.ring(t, s.between(880, 1623), 0.023, 0.33, 1.36)
      s.wash(t, 0.056, 2300, 8300, 1.22, hit)
    }
    s.grains(0.13, 0.52, 33, 300, 2460, 0.57, settle)
  }],
  ringsteel: [0.85, (s) => {
    s.wash(0, 0.11, 650, 8900, 1.48, hit)
    for (const hz of [337, 819, 1437, 2784, 4216])
      s.ring(0, hz * s.between(0.98, 1.02), 0.125, 0.21 * (337 / hz) ** 0.35)
    s.wash(0.01, 0.38, 90, 730, 0.78, settle)
  }],
  report: [0.56, (s) => {
    s.wash(0, 0.048, 1400, 9120, 2.42, hit)
    s.wash(0.002, 0.17, 170, 2480, 2.64, hit)
    s.ring(0.001, s.between(141, 164), 0.045, 0.8, 0.32)
    s.wash(0.079, 0.38, 186, 1295, 0.71, settle)
    s.ring(0.1, 2270, 0.043, 0.13)
  }],
  recoil: [0.36, (s) => {
    s.wash(0, 0.028, 600, 3400, 1.37, hit)
    s.wash(0.05, 0.13, 880, 6600, 0.8, hit)
    s.ring(0.051, s.between(1330, 1740), 0.053, 0.43, 1.7)
    s.ring(0.048, 573, 0.027, 0.36, 0.77)
  }],
  chainsaw: [0.81, (s) => {
    s.wash(0, 0.63, 77, 673, 1.59, settle)
    for (let j = 0; j < 58; j++) {
      const u = j / 58, t = 0.72 * u ** 0.81
      s.wash(t, 0.016, 371, s.between(3700, 7120), 1.23 * (1 - u ** 4), hit)
      s.ring(t, 123 + 104 * u, 0.014, 0.51 * (1 - u ** 3), 1.1)
    }
  }],
  pressure: [0.87, (s) => {
    s.ring(0, 115, 0.24, 0.75, 0.48)
    s.wash(0, 0.089, 630, 5010, 1.9, hit)
    s.wash(0.029, 0.79, 58, 777, 2.74, settle)
    s.wash(0.05, 0.68, 1140, 4100, 0.56, settle)
  }],
  pulse: [0.76, (s) => {
    s.ring(0, s.between(713, 836), 0.124, 0.17, 0.52)
    s.ring(0, 210, 0.17, 0.53, 0.34)
    s.wash(0, 0.6, 200, 1320, 1.71, settle)
    s.wash(0.017, 0.46, 1510, 8220, 0.83, settle)
  }],
  wire: [
    0.8,
    (s) => {
      s.wash(0, 0.05, 600, 7000, 1.5, hit)
      s.ring(0, 1480, 0.07, 0.35, 1.3)
      s.wash(0.04, 0.7, 2400, 7400, 0.6, settle)
      s.wash(0.06, 0.6, 300, 1500, 0.9, swell)
    },
  ],
}
for (const floor of surfaces) {
  recipes['step-' + floor] = [floor === 'metal' ? 0.6 : 0.36, step(floor)]
  recipes['land-' + floor] = [floor === 'metal' ? 0.75 : 0.5, land(floor)]
}
export const sounds = Object.keys(recipes)
export const variants = 5

export function render(name, variant, rate = 44100) {
  const [seconds, play] = recipes[name]
  let seed = 7919 * (variant + 1)
  for (const c of name) seed = (seed * 31 + c.charCodeAt(0)) % 1000003
  const s = studio(seconds, seed, rate)
  play(s)
  const { out } = s
  // Remove any offset, fade the last few milliseconds and set one peak level.
  let mean = 0,
    peak = 0
  for (const v of out) mean += v / out.length
  const fade = Math.floor(0.03 * rate)
  for (let i = 0; i < out.length; i++) {
    out[i] = (out[i] - mean) * Math.min(1, (out.length - 1 - i) / fade, i / 24)
    peak = Math.max(peak, Math.abs(out[i]))
  }
  for (let i = 0; i < out.length; i++) out[i] *= 0.9 / peak
  return out
}
