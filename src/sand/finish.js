import * as T from 'three'
import { random } from '../leaf/route.js'

// Tileable grain in world space. A second, broader pass breaks up large walls.
export function plaster(scene) {
  const rand = random(954)
  const bytes = Uint8Array.from({ length: 128 * 128 }, () => rand() * 256)
  const noise = new T.DataTexture(bytes, 128, 128, T.RedFormat)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.magFilter = T.LinearFilter
  noise.minFilter = T.LinearMipMapLinearFilter
  noise.generateMipmaps = true
  noise.needsUpdate = true
  const lamps = { value: 0 }
  const material = scene.children.find(
    (m) => m.isInstancedMesh && m.userData.form === 'post',
  ).material
  // The shared building kit caches a tiled waterfront shader as "outside".
  // Give desert plaster its own program so draw order cannot put tiles on vaults.
  material.customProgramCacheKey = () => 'wind-plaster-v1'
  material.onBeforeCompile = (shader) => {
    shader.uniforms.lamps = lamps
    shader.uniforms.sandNoise = { value: noise }
    shader.vertexShader =
      'varying vec3 sandPoint; varying float litPane;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
 litPane=step(.26,fract(dot(instanceMatrix[3].xyz,vec3(.331,.537,.125))));
 sandPoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`,
      )
    shader.fragmentShader =
      'uniform float lamps; uniform sampler2D sandNoise; varying vec3 sandPoint; varying float litPane;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
 // The blue-grey window inserts are the only surfaces with this linear tint.
 float pane=1.-step(.002,distance(diffuseColor.rgb,vec3(.02122,.03434,.05448)));
 vec2 sandUV=sandPoint.xz+sandPoint.y*vec2(.63,-1.);
 float grain=texture2D(sandNoise,sandUV*.23).r;
 float patchValue=texture2D(sandNoise,sandUV*.007).r;
 float ripple=sin(sandUV.y*19.+sandUV.x*3.+patchValue*9.);
 float low=1.-smoothstep(.1,1.6,sandPoint.y);
 diffuseColor.rgb*=.865+.12*grain+.15*patchValue+low*(.035*ripple-.065);
 `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      outgoingLight+=vec3(1.,.49,.14)*lamps*pane*litPane;
      #include <opaque_fragment>`,
        )
  }
  scene.traverse((mesh) => {
    if (mesh.isInstancedMesh && mesh.userData.form === 'vault')
      mesh.material = material
  })
  return lamps
}

export function flags(scene, k) {
  const cloth = new T.PlaneGeometry(0.78, 1.24, 3, 10).translate(0, -0.62, 0)
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide })
  const mesh = new T.InstancedMesh(cloth, mat, 24)
  mesh.frustumCulled = false
  scene.add(mesh)
  for (let j = 0; j < 3; j++) {
    const z = 35 - j * 21
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 1.38,
        y = 5.3 + 0.05 * x * x
      mesh.setMatrixAt(j * 8 + i, new T.Matrix4().makeTranslation(x, y, z))
      mesh.setColorAt(
        j * 8 + i,
        new T.Color([0xa53527, 0xf6ce83, 0x176967][(j + i) % 3]),
      )
      k.beam(
        0x503227,
        [x - 0.69, 5.3 + 0.05 * (x - 0.69) ** 2, z],
        [x + 0.69, 5.3 + 0.05 * (x + 0.69) ** 2, z],
        0.025,
      )
    }
    for (const s of [-1, 1]) k.post(0x633a2a, s * 5.52, 3.5, z, 0.14, 7, 0.14)
  }
  const p = cloth.attributes.position
  return (t, strength) => {
    for (let i = 0; i < p.count; i++) {
      const f = -p.getY(i)
      p.setZ(
        i,
        f *
          (0.17 +
            strength * 0.33 +
            0.13 * Math.sin(5 * f - t * 0.004 + p.getX(i))),
      )
    }
    p.needsUpdate = true
  }
}
