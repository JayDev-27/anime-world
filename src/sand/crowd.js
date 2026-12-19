import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { population, sample, wardRoutes } from './routine.js'
import { ground } from './route.js'

// Bake each costume once. Local pivots on the legs and sleeves let a single
// instanced draw per costume carry independent walk and work cycles.
function uniforms(template, count) {
  const parts = [],
    m = new T.Matrix4(),
    ink = new T.Color(),
    p = new T.Vector3()
  for (const batch of template.children)
    for (let i = 0; i < batch.count; i++) {
      batch.getMatrixAt(i, m)
      batch.getColorAt(i, ink)
      p.setFromMatrixPosition(m)
      const g = batch.geometry.clone().applyMatrix4(m),
        n = g.attributes.position.count
      const colors = new Float32Array(n * 3),
        limbs = new Float32Array(n)
      const side = Math.sign(p.x)
      const joint =
        p.y < 0.56 ? side : Math.abs(p.x) > 0.25 && p.y < 1.1 ? side * 2 : 0
      for (let j = 0; j < n; j++) {
        ink.toArray(colors, j * 3)
        limbs[j] = joint
      }
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
      g.setAttribute('joint', new T.BufferAttribute(limbs, 1))
      parts.push(g)
    }
  const geometry = mergeGeometries(parts)
  const motion = new T.InstancedBufferAttribute(new Float32Array(count * 2), 2)
  geometry.setAttribute('motion', motion)
  const material = new T.MeshLambertMaterial({ vertexColors: true })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute float joint; attribute vec2 motion;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 if(abs(joint)>.5){
 bool sleeve=abs(joint)>1.5;
 float pivot=sleeve?1.23:.66;
 float angle=sign(joint)*motion.x*(sleeve?-.57:1.)-(sleeve?motion.y:0.);
 float c=cos(angle),s=sin(angle);
 transformed.yz=mat2(c,s,-s,c)*(transformed.yz-vec2(pivot,0.))+vec2(pivot,0.);
 }`,
      )
  }
  const mesh = new T.InstancedMesh(geometry, material, count)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return mesh
}
export function neighborhood(scene, costume) {
  const people = population().concat(wardRoutes()),
    batches = new Map(),
    pose = new T.Object3D()
  for (const person of people) {
    const role = person.role
    const group = person.guard
      ? 'Guard'
      : role === 'Carrier'
        ? 'Worker'
        : person.zone === 'Wind Clinic' && person.index > 3
          ? 'Medic'
          : role === 'Vendor'
            ? 'Vendor'
            : role === 'Student'
              ? 'Student'
              : 'Resident'
    const style =
      group === 'Resident' ? person.index % 3 : group === 'Student' ? 1 : 0
    const id = group + style
    if (!batches.has(id)) {
      const mesh = uniforms(costume(style, group), people.length)
      batches.set(id, mesh)
      scene.add(mesh)
    }
    person.mesh = batches.get(id)
    person.scale = role === 'Student' ? 0.88 : 0.94 + (person.offset % 7) * 0.02
  }
  return (x, z, time, storm) => {
    let near = null,
      best = 2.3
    for (const batch of batches.values()) batch.count = 0
    for (const person of people) {
      if (
        Math.abs(
          (person.ward === undefined ? person.side * 28 : person.home.x) - x,
        ) > 54 ||
        Math.abs(person.home.z - z) > 64
      )
        continue
      if (person.ward !== undefined && !person.guard && storm > 0.65) continue
      const state = sample(person, time, storm)
      if (state.task === 'resting') continue
      const dx = x - state.x,
        dz = z - state.z,
        distance = Math.hypot(dx, dz)
      if (distance > 42) continue
      const y = ground(state.x, state.z)
      if (!Number.isFinite(y)) continue
      const vendor = state.task === 'trading'
      const talking = vendor
        ? distance < 3.12
        : distance < best && ground(x - dx * 0.5, z - dz * 0.5) < 0.4
      if (talking) {
        near = person.name + ' — ' + state.task
        best = vendor ? 0 : distance
      }
      const phase = time * 8.2 + person.offset
      const walk = state.moving ? Math.sin(phase) * 0.47 : 0
      const work =
        !state.moving && !talking && !person.guard
          ? 0.72 + Math.sin(phase * 0.57) * 0.32
          : 0
      pose.position.set(state.x, y + Math.abs(walk) * 0.06, state.z)
      pose.rotation.set(0, talking ? Math.atan2(dx, dz) : state.yaw, 0)
      pose.scale.setScalar(person.scale)
      pose.updateMatrix()
      const batch = person.mesh,
        i = batch.count++
      batch.setMatrixAt(i, pose.matrix)
      batch.geometry.attributes.motion.setXY(i, walk, work)
    }
    for (const batch of batches.values()) {
      batch.visible = batch.count > 0
      batch.instanceMatrix.needsUpdate = true
      batch.geometry.attributes.motion.needsUpdate = true
    }
    return near
  }
}
