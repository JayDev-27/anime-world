// A traveler comes out of a portal walking: a few steps in front of the arch,
// with the realm ahead and the portal behind the camera. Every realm gets its
// arrival from here. `yaw` of a gate is the direction it opens towards, and
// the result's `yaw` is a camera heading, which looks along minus z at zero.
export const stride = 6.8

export function emerge({ x, y = 0, z, yaw }, out = stride) {
  const turn = yaw + Math.PI
  return {
    x: x + out * Math.sin(yaw),
    y,
    z: z + out * Math.cos(yaw),
    yaw: Math.atan2(Math.sin(turn), Math.cos(turn)),
  }
}
