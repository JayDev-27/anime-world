import * as T from 'three'

// The porch extends 1.24 m past the facade. Both cameras measure the same
// signed distance from the open panels, even on the rotated shop rows.
export function anchors(door, room) {
  const gallery = door.building.floors > 1
  const bay = door.building.w / Math.max(3, Math.floor(door.building.w / 4) * 2 + 1)
  return {
    width: bay - 0.29,
    outer: new T.Vector3(door.x - door.dx * 2.04, door.building.y + 0.43, door.z - door.dz * 2.04),
    inner: new T.Vector3(gallery ? -3.06 : 0, 0, room.depth + (gallery ? 2.2 : 0) - 0.22),
    depth: gallery ? 0.88 : 0.82,
  }
}

// Signed metres from the same sill in either coordinate frame.
// Positive is outside. No clock or stored direction is involved.
export function portalPoint(d, inside, x, z) {
  const origin = inside ? d.inner : d.outer
  const dx = inside ? 0 : d.dx,
    dz = inside ? 1 : d.dz
  return {
    along: (x - origin.x) * dx + (z - origin.z) * dz,
    across: (x - origin.x) * dz - (z - origin.z) * dx,
  }
}
export function portalStep(d, inside, x, z, vx, vz) {
  const p = portalPoint(d, inside, x + vx, z + vz)
  const along = Math.max(-d.depth, Math.min(1.71, p.along))
  const edge = d.width / 2 - 0.34
  const across = T.MathUtils.clamp(p.across, -edge, edge)
  const room = along < 0
  const origin = room ? d.inner : d.outer
  const dx = room ? 0 : d.dx,
    dz = room ? 1 : d.dz
  return {
    along,
    across,
    room,
    x: origin.x + dx * along + dz * across,
    z: origin.z + dz * along - dx * across,
  }
}

export function doorwayView(renderer, traveler) {
  // During the crossing the body straddles the portal plane. Render it
  // once with its own depth so neither the sill nor the reverse facade
  // slices a moving foot or hand. Use the current room's actual lights.
  const bodyEye = new T.PerspectiveCamera()
  function drawBody(world, eye) {
    const background = world.background
    const saved = []
    const enable = (node) => {
      saved.push([node, node.layers.mask])
      node.layers.enable(7)
    }
    world.traverse((node) => {
      if (node.isLight) enable(node)
    })
    traveler.traverse(enable)
    traveler.visible = true
    bodyEye.copy(eye)
    bodyEye.layers.set(7)
    bodyEye.near = 0.06
    bodyEye.updateProjectionMatrix()
    world.background = null
    const shadow = renderer.shadowMap.autoUpdate
    const auto = renderer.autoClear
    try {
      renderer.shadowMap.autoUpdate = false
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(world, bodyEye)
    } finally {
      renderer.autoClear = auto
      renderer.shadowMap.autoUpdate = shadow
      for (const [node, mask] of saved) node.layers.mask = mask
      world.background = background
    }
  }

  const buffer = new T.WebGLRenderTarget(1, 1)
  const up = new T.Vector3(0, 1, 0)
  const lens = new T.PerspectiveCamera()
  const rotation = new T.Quaternion()
  const direction = new T.Vector3()
  const size = new T.Vector2()
  const pane = new T.Mesh(
    new T.PlaneGeometry(),
    new T.ShaderMaterial({
      uniforms: { viewMap: { value: buffer.texture }, size: { value: size } },
      vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D viewMap;
      uniform vec2 size;
      void main(){
        gl_FragColor=texture2D(viewMap,gl_FragCoord.xy/size);
        #include <colorspace_fragment>
      }`,
    }),
  )
  return (camera, scene, d, time, night, updateOutside) => {
    const { house, inner, outer, building, along, across } = d
    const inRoom = along < 0
    const angle = d.yaw - (inRoom ? 0 : building.yaw)
    const leaving = Math.cos(angle) < 0
    const source = leaving ? house.scene : scene
    const dest = leaving ? scene : house.scene
    const inside = leaving ? camera : lens
    const outside = leaving ? lens : camera
    const side = leaving ? -1 : 1
    const eye = camera.position.clone()
    const aim = camera.quaternion.clone()
    // Keep the camera on the same side as its viewing direction until
    // the aperture fills the frame. Retract the boom by distance walked.
    const depth = -side * along
    const blend = inRoom
      ? T.MathUtils.smoothstep(-along, 0.56, d.depth)
      : T.MathUtils.smoothstep(along, 0.93, 1.71)
    const through = depth > 0
    const squeeze = T.MathUtils.smoothstep(depth, -0.38, 0.56)
    const radius = 2.68 - 1.32 * squeeze
    const sideView = 1 - T.MathUtils.smoothstep(Math.abs(Math.cos(angle)), 0, 0.86)
    const fov =
      57 +
      43 *
        Math.max(squeeze, sideView) *
        (1 - T.MathUtils.smoothstep(Math.abs(along), 0.56, inRoom ? d.depth : 1.71))
    // An edge-on eye must stay clear of the wall cutaway plane. Give the
    // orbit room on the same side as the traveler at grazing angles.
    const gap =
      along + T.MathUtils.lerp(Math.cos(angle) * radius, inRoom ? -0.64 : 0.64, sideView ** 3)
    // Keep the sightline inside the clear width of the jamb at oblique
    // approaches. Move the boom toward the opening, preserving input yaw.
    const limit = d.width * 0.5 - 0.18
    const offset = Math.sin(angle) * radius
    const confined = T.MathUtils.clamp(across + offset, -limit, limit)
    // When looking along the wall, a clamped eye can end up inside the
    // shoulder. Let it orbit on the near side of the screen instead.
    const lateral = T.MathUtils.lerp(confined, across + Math.sin(angle) * 1.94, sideView)
    const bearing = Math.atan2(lateral - across, gap - along)
    // Frame both sandals and the topknot even when a jamb shortens the boom.
    const reach = Math.hypot(lateral - across, gap - along)
    camera.fov = Math.max(
      fov,
      (1 - blend) * 2 * T.MathUtils.radToDeg(Math.atan2(1.18, Math.max(0.88, reach))) + blend * 57,
    )
    camera.updateProjectionMatrix()
    const eyeHeight = 1.015 + T.MathUtils.clamp(d.tilt, -0.1, 0.31) * 0.56
    lens.copy(camera)
    for (const [cam, base, yaw] of [
      [inside, inner, 0],
      [outside, outer, building.yaw],
    ]) {
      cam.position.set(lateral, eyeHeight, gap).applyAxisAngle(up, yaw).add(base)
      cam.rotation.set(-T.MathUtils.clamp(d.tilt, -0.1, 0.31) * 0.45, yaw + bearing, 0, 'YXZ')
    }
    const current = inRoom ? inside : outside
    current.position.lerp(eye, blend)
    current.quaternion.slerp(aim, blend)
    // Match both eyes AFTER blending back to the free camera. Blending only
    // one of them made the doorway slip across the room during a slow retreat.
    const other = inRoom ? outside : inside
    rotation.setFromAxisAngle(up, (inRoom ? 1 : -1) * building.yaw)
    other.position
      .copy(current.position)
      .sub(inRoom ? inner : outer)
      .applyQuaternion(rotation)
      .add(inRoom ? outer : inner)
    other.quaternion.copy(rotation).multiply(current.quaternion)
    const actualGap = inside.position.z - inner.z
    if (leaving) {
      const forward = inside.getWorldDirection(direction).z
      outside.near = Math.max(0.06, (-actualGap + 0.04) / Math.max(0.4, forward))
      if (!inRoom) outside.near = T.MathUtils.lerp(outside.near, 0.06, blend)
      outside.updateProjectionMatrix()
    }
    inside.updateMatrixWorld()
    outside.updateMatrixWorld()
    house.update(inside, time, night)
    updateOutside(outside)
    const showCurrent = side * actualGap < 0.08 || sideView > 0.94
    const crossing = Math.abs(along) < 0.65
    const expand = T.MathUtils.smoothstep(depth, 0.14, 0.55)
    // Both lenses use the same projection at the join. Restore the free
    // camera lens even if the player stops exactly on the sill.
    const restore = () => {
      camera.fov = 57
      camera.updateProjectionMatrix()
    }
    traveler.visible = !crossing
    if (showCurrent || (through && expand >= 1)) {
      renderer.render(traveler.parent, current)
      if (crossing) drawBody(traveler.parent, current)
      restore()
      return
    }
    if (d.open > 0) {
      renderer.getDrawingBufferSize(size)
      buffer.setSize(size.x, size.y)
      const output = renderer.getRenderTarget()
      renderer.setRenderTarget(buffer)
      renderer.render(dest, lens)
      renderer.setRenderTarget(output)
      pane.rotation.y = leaving ? Math.PI : building.yaw
      pane.position.copy(leaving ? inner : outer)
      pane.position.y += 1.03
      pane.scale.set(
        d.width * T.MathUtils.smoothstep(d.open, 0, 1) + expand * 6,
        2.06 + expand * 3,
        1,
      )
      pane.material.depthTest = expand === 0
      pane.renderOrder = expand > 0 ? 101 : 0
      source.add(pane)
    }
    renderer.render(source, camera)
    pane.removeFromParent()
    if (crossing) drawBody(traveler.parent, traveler.parent === source ? camera : lens)
    restore()
  }
}
