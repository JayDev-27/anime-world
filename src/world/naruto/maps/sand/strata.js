import * as T from 'three'
import { random } from '../route.js'

// Static object-space strata. Derivative filtering suppresses distant shimmer.
export function sandstone() {
  const rand = random(461)
  const noise = new T.DataTexture(
    Uint8Array.from({ length: 256 * 256 }, () => rand() * 256),
    256,
    256,
    T.RedFormat,
  )
  noise.magFilter = T.LinearFilter
  noise.minFilter = T.LinearMipMapLinearFilter
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.generateMipmaps = noise.needsUpdate = true
  const mat = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.beds = { value: noise }
    s.vertexShader =
      'varying vec3 stone;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nstone=position;',
      )
    s.fragmentShader =
      'varying vec3 stone; uniform sampler2D beds;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec2 uv=vec2(stone.x*.71+stone.z,stone.y);
      float warp=texture2D(beds,uv*.00021).r;
      float ledge=stone.y+1.39*warp+.36*sin(uv.x*.18+stone.y*.08)+.55*sin(uv.x*.08);
      float vein=texture2D(beds,vec2(uv.x*.0025,ledge*.00076)).r;
      float cleft=(1.-smoothstep(.005,.05+fwidth(vein),abs(vein-.39)))*smoothstep(.37,.74,warp);
      float grain=texture2D(beds,uv*vec2(.047,.084)).r;
      float layer=texture2D(beds,vec2(uv.x*.00049,ledge*.015)).r;
      float seam=abs(fract(ledge*.65)-.5);
      float joint=(1.-smoothstep(.008,.043+fwidth(ledge),seam))*(1.-smoothstep(.04,.31,fwidth(ledge)));
      float rust=texture2D(beds,uv*vec2(.003,.00039)).r;
      diffuseColor.rgb*=mix(vec3(.79,.58,.50),vec3(1.15,1.05,.91),warp);
      diffuseColor.rgb*=.74+.24*layer+.16*rust+.14*grain-.18*joint-.31*cleft;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.67,.4,.22),.52*(1.-smoothstep(0.,4.,stone.y)));
    `,
      )
  }
  return mat
}
