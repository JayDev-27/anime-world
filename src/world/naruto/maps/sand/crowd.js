import { assignments, shift } from './streetDetail/activity.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { population, sample, wardRoutes } from './routine.js'
import { ground } from './route.js'

// Bake each costume once. Local pivots on the legs and sleeves let a single
// instanced draw per costume carry independent walk and work cycles.
export function uniforms(template, count) {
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
        p.y < 0.56
          ? side
          : Math.abs(p.x) > 0.25 && p.y < 1.1
            ? side * 2
            : p.y > 1.34
              ? 3
              : 0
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
 if(joint>2.5){
   float turn=motion.x*.13+min(1.,motion.y)*.105;
   transformed.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*transformed.xz;
   transformed.y+=.009*motion.x;
 }else if(abs(joint)>.5){
 bool sleeve=abs(joint)>1.5;
 if(motion.y<0. && !sleeve){
   float leg=.66-transformed.y;
   transformed.y=.66-max(0.,leg-.32);
   transformed.z+=min(.32,leg);
 } else {
 float pivot=sleeve?1.23:.66;
 float lift=motion.y;
 if(lift>2.)lift=joint>0.?lift-3.:.14;
 float angle=sign(joint)*motion.x*(sleeve?-.57:1.)-(sleeve?lift:0.);
 float c=cos(angle),s=sin(angle);
 transformed.yz=mat2(c,s,-s,c)*(transformed.yz-vec2(pivot,0.))+vec2(pivot,0.);
 } }`,
      )
  }
  const mesh = new T.InstancedMesh(geometry, material, count)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return mesh
}
export function neighborhood(scene, costume, objects = [], broken) {
  const people = population().concat(wardRoutes(), assignments(objects)),
    batches = new Map(),
    pose = new T.Object3D()
  for (const person of people) {
    const role = person.role
    const group = person.anchor
      ? role
      : person.guard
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
  // Contact shade stays attached to each walking or working NPC.
  const feet = new T.InstancedMesh(
    new T.CircleGeometry(0.43, 12),
    new T.MeshBasicMaterial({
      color: 0x482e21,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
    people.length,
  )
  const freight = new T.InstancedMesh(
    new T.BoxGeometry(0.46, 0.54, 0.31),
    new T.MeshLambertMaterial({ color: 0x9b6036 }),
    people.length,
  )
  feet.frustumCulled = freight.frustumCulled = false
  const baskets = new T.InstancedMesh(
    new T.CylinderGeometry(0.23, 0.16, 0.26, 12),
    new T.MeshLambertMaterial({ color: 0xbe8344 }),
    people.length,
  )
  baskets.frustumCulled = false
  scene.add(feet, freight, baskets)
  const tick = (x, z, time, storm, phase) => {
    feet.count = freight.count = baskets.count = 0
    let near = null,
      best = 2.3
    for (const batch of batches.values()) batch.count = 0
    for (const person of people) {
      if (person.anchor && broken?.has(person.anchor.building)) continue
      const base =
        person.seat && time >= 30 && time < 65
          ? person.seat
          : person.terrace && time >= 135 && time < 195
            ? person.terrace
            : person.home
      if (Math.abs(base.x - x) > 86 || Math.abs(base.z - z) > 88) continue
      if (person.ward !== undefined && !person.guard && storm > 0.65) continue
      const state = person.anchor
        ? shift(person, time, storm, phase)
        : sample(person, time, storm)
      if (state.task === 'resting') continue
      const dx = x - state.x,
        dz = z - state.z,
        distance = Math.hypot(dx, dz)
      if (distance > 64) continue
      const y = state.y ?? ground(state.x, state.z, 0, broken)
      if (!Number.isFinite(y)) continue
      const vendor = state.task === 'trading'
      const talking =
        state.seated || person.roof || person.visit
          ? false
          : person.anchor
            ? distance < 1.8 && distance < best
            : vendor
              ? distance < 3.12
              : distance < best && ground(x - dx * 0.5, z - dz * 0.5) < 0.4
      if (talking) {
        near = person.name + ' — ' + state.task
        best = vendor ? 0 : distance
      }
      const stride = time * 8.2 + person.offset
      const walk = state.moving ? Math.sin(stride) * 0.47 : 0
      const work =
        state.task === 'calling to passersby' && !talking
          ? 4.32 + Math.sin(stride * 0.8) * 0.43
          : person.visit && !state.moving
            ? state.basket
              ? 0.97
              : 3.51 + 0.42 * Math.sin(stride * 0.51)
            : !state.moving && !talking && !person.guard
              ? 0.72 + Math.sin(stride * 0.57) * 0.32
              : 0
      pose.position.set(
        state.x,
        y - (state.seated ? 0.17 : 0) + Math.abs(walk) * 0.06,
        state.z,
      )
      pose.rotation.set(0, talking ? Math.atan2(dx, dz) : state.yaw, 0)
      pose.scale.setScalar(person.scale)
      pose.updateMatrix()
      if (person.role === 'Carrier') {
        pose.translateZ(-0.28)
        pose.translateY(0.98)
        pose.updateMatrix()
        freight.setMatrixAt(freight.count++, pose.matrix)
        pose.translateY(-0.98)
        pose.translateZ(0.28)
        pose.updateMatrix()
      }
      const batch = person.mesh,
        i = batch.count++
      batch.setMatrixAt(i, pose.matrix)
      batch.geometry.attributes.motion.setXY(i, walk, state.seated ? -1 : work)
      if (state.basket) {
        pose.translateZ(state.moving ? 0.12 : 0.42)
        pose.translateY(state.moving ? 0.66 : 0.92)
        pose.translateX(state.moving ? 0.36 : 0)
        pose.updateMatrix()
        baskets.setMatrixAt(baskets.count++, pose.matrix)
      }
      pose.position.set(state.x, y + 0.034, state.z)
      pose.rotation.set(-Math.PI / 2, 0, 0)
      pose.scale.set(1, 0.7, 1)
      pose.updateMatrix()
      feet.setMatrixAt(feet.count++, pose.matrix)
    }
    baskets.instanceMatrix.needsUpdate = true
    feet.instanceMatrix.needsUpdate = freight.instanceMatrix.needsUpdate = true
    for (const batch of batches.values()) {
      batch.visible = batch.count > 0
      batch.instanceMatrix.needsUpdate = true
      batch.geometry.attributes.motion.needsUpdate = true
    }
    tick.count = 0
    for (const b of batches.values()) tick.count += b.count
    return near
  }
  return tick
}
