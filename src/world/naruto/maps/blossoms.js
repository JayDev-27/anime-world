import * as T from 'three'
import { cherryGrove } from './sakura.js'

/** Two old cherries frame the duel yard. A strong gust shakes petals loose. */
export function arenaOrchard(root) {
  const grove = cherryGrove(
    root,
    [-1, 1].map((side) => ({ x: side * 10, y: -0.05, z: -11, h: 9.4 })),
  )
  const eye = new T.Vector3(0, 2, 5)
  return (t, gust) => grove(t, eye, 0.25 + gust)
}
