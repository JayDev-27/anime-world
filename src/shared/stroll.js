const { cos, atan2 } = Math

// Stop within the same distance as turning to a visitor, or they walk sideways.
export const greet = 3.2

/** Which way a stroller wants to face. On arrival they settle to their rest. */
export function heading(p, toward, attending) {
  if (attending) return toward
  if (!p.length || p.wait > 0) return p.rest
  return atan2(p.to[0] - p.from[0], p.to[1] - p.from[1]) + (p.way > 0 ? 0 : Math.PI)
}

/** Turn on the spot first. Nobody sets off backwards. */
export const stride = (yaw, course) => Math.max(0, cos(course - yaw)) ** 2
