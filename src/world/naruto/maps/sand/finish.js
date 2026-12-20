import * as T from 'three'
import { random } from '../route.js'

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
  material.customProgramCacheKey = () => 'wind-plaster-v3'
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
 pane=max(pane,1.-step(.002,distance(diffuseColor.rgb,vec3(.0331,.06125,.09759))));
 vec2 sandUV=sandPoint.xz+sandPoint.y*vec2(.63,-1.);
 float grain=texture2D(sandNoise,sandUV*.23).r;
 float patchValue=texture2D(sandNoise,sandUV*.007).r;
 float ripple=sin(sandUV.y*19.+sandUV.x*3.+patchValue*9.);
 float low=1.-smoothstep(.1,1.6,sandPoint.y);
 float nearWall=1.-smoothstep(18.,95.,length(cameraPosition-sandPoint));
 float stain=texture2D(sandNoise,vec2((sandPoint.x+sandPoint.z)*.036,sandPoint.y*.004)).r;
 float repair=smoothstep(.61,.64,patchValue);
 float timber=(1.-smoothstep(.11,.22,diffuseColor.g))*step(diffuseColor.b,diffuseColor.r);
 float fissure=(1.-smoothstep(.003,.014,abs(stain-.43)))*smoothstep(.55,.74,patchValue);
 // Recessed courses and mineral streaks on sun-baked walls.
 float clay=smoothstep(.24,.48,diffuseColor.r)*(1.-pane);
 float course=sandPoint.y*2.3+.036*(patchValue-.5);
 vec2 brick=fract(vec2((sandPoint.x+sandPoint.z)*1.1+.5*mod(floor(course),2.)+.05*stain,course));
 float mortar=1.-smoothstep(.012,.06,min(abs(brick.x-.5),min(brick.y,1.-brick.y)));
 float exposed=clay*nearWall*smoothstep(.58,.82,patchValue);
 diffuseColor.rgb*=1.-.23*fissure*nearWall-.21*mortar*exposed-.1*low*stain;
 diffuseColor.rgb+=vec3(.18,.1,.045)*pane*nearWall*pow(max(0.,sin(sandPoint.y*4.+sandPoint.x)),10.);

 float beds=1.-smoothstep(.012,.04,abs(fract(sandPoint.y*.75+stain*.035)-.5));
 diffuseColor.rgb*=.84+.13*grain+.14*patchValue+.055*repair+low*(.025*ripple-.2)+nearWall*(.09*(stain-.5)-.075*beds+timber*.08*ripple);
 `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      float edgeInk=1.-smoothstep(.025,.18,abs(dot(normal,normalize(vViewPosition))));
 float band=smoothstep(.38,.48,dot(normal,normalize(mat3(viewMatrix)*vec3(.89,1.,.59))));
 outgoingLight*=mix(vec3(.83,.87,.98),vec3(1.03,1.,.97),band)*(1.-.23*edgeInk*nearWall);
 outgoingLight+=vec3(1.,.49,.14)*lamps*pane*litPane;
      #include <opaque_fragment>`,
        )
  }
  scene.traverse((mesh) => {
    if (
      mesh.isInstancedMesh &&
      [
        'vault',
        'reveal',
        'earthen',
        'lancet',
        'box',
        'shell',
        'post',
        'batter',
        'collar',
        'rotunda',
        'arch',
      ].includes(mesh.userData.form)
    )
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
      const x = (i - 3.5) * 2.25,
        y = 5.3 + 0.019 * x * x
      mesh.setMatrixAt(j * 8 + i, new T.Matrix4().makeTranslation(x, y, z))
      mesh.setColorAt(
        j * 8 + i,
        new T.Color([0xa53527, 0xf6ce83, 0x176967][(j + i) % 3]),
      )
      k.beam(
        0x503227,
        [x - 1.125, 5.3 + 0.019 * (x - 1.125) ** 2, z],
        [x + 1.125, 5.3 + 0.019 * (x + 1.125) ** 2, z],
        0.025,
      )
    }
    for (const s of [-1, 1]) k.post(0x633a2a, s * 9, 3.5, z, 0.14, 7, 0.14)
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
