// One wind-up per technique. Keep both feet braced during the Gatling
// sequence and move the guard across the face between alternating punches.
const guard = [0.61, 0.22, -0.16, 1.91]
const straight = [1.52, 0.04, 0, 0.06]
const back = [-0.85, 0.39, 0.28, 0.29]
function pose(turn, R, L, bend = 0.12, drop = 0.32, lift = 0) {
  return {
    chest: [bend, turn, -turn * 0.13],
    head: [-bend * 0.57, -turn * 0.76, turn * 0.09],
    R,
    L,
    r: [drop, 0.32, drop * 1.53],
    l: [drop * 0.62, 0.24, drop * 1.27],
    lift,
  }
}
const rest = pose(0, [0.1, 0.21, 0, 0.27], [0.1, 0.21, 0, 0.27], 0, 0.04)
const jab = (left = false) =>
  left ? pose(-0.29, guard, straight, 0.19) : pose(0.29, straight, guard, 0.19)
export function captainMotion({ slot, wind, fly }, i = 0) {
  const hit = wind + fly,
    finish = hit + (slot ? 0.39 : 0.26)
  const prep = pose(-0.62, back, guard, -0.05, 0.46)
  const clips = []
  const add = (t, p) => clips.push([t, p])
  if (!slot) {
    const start = i === 1 ? pose(0.62, guard, back, -0.05, 0.46) : prep
    add(0, start)
    add(wind * 0.44, i === 2 ? pose(-0.81, back, straight, 0.29, 0.59) : start)
    add(
      wind,
      i === 2 ? pose(0.43, [1.82, 0.08, -0.22, 0.06], back, 0.06, 0.23, 0.13) : jab(i === 1),
    )
    add(hit, jab(i === 1))
  } else if (slot === 1) {
    add(0, pose(0, guard, guard, 0.26, 0.47))
    for (let j = 0; j < 8; j++) add(wind + (j * fly) / 7, jab(j % 2 === 1))
  } else if (slot === 2) {
    add(0, pose(0.29, [0.05, 0.3, 0, 0.1], guard, 0.72, 0.98))
    add(0.63 * wind, pose(0, back, back, 0.37, 0.63))
    add(wind, pose(0, straight, straight, 0.25, 0.22, 0.24))
    add(hit, pose(0, straight, straight, 0.16, 0.21, 0.09))
  } else if (slot === 3) {
    add(0, pose(0.11, guard, guard, 0.63, 0.89))
    add(wind * 0.56, pose(-0.96, [-1.32, 0.57, -0.31, 0.16], straight, -0.23, 0.57))
    add(wind, pose(0.25, straight, back, 0.29, 0.21, 0.38))
    add(hit, pose(0.51, straight, back, 0.31, 0.13, 0.26))
  } else {
    add(0, pose(-0.26, [0.47, 0.01, -0.53, 2.42], guard, 0.31, 0.53))
    add(wind * 0.48, pose(-0.68, [2.71, 0.83, 0.23, 0.25], straight, -0.34, 0.72))
    add(wind, pose(-0.11, [2.13, 0.46, 0, 0.19], back, -0.25, 0.31, 0.56))
    add(hit, pose(0.29, [1.28, 0.08, 0, 0.03], back, 0.39, 0.52, 0.08))
  }
  add(finish - 0.13, pose(0.08, guard, guard, 0.2, 0.41))
  add(finish, rest)
  return clips
}
