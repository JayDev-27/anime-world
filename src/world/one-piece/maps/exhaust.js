import * as T from 'three'

// Each puff expands in view space. Instance depth is still tested against
// the chimney and station canopy, even in the reflected camera.
export function exhaust(group) {
  const count = 52
  const steam = new T.InstancedMesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 uvPuff;
      varying float age;
      void main(){
        age=instanceColor.r;
        uvPuff=position.xy;
        vec4 centre=modelViewMatrix * instanceMatrix[3];
        centre.xy+=position.xy*instanceMatrix[0][0];
        gl_Position=projectionMatrix*centre;
      }`,
      fragmentShader: `
      varying vec2 uvPuff;
      varying float age;
      void main(){
        vec2 p=uvPuff;
        float edge=length(p)+.083*sin(11.*p.x+age*9.)*sin(8.*p.y-age*14.)
                            +.046*cos(20.*p.y+age*8.)*cos(p.x*22.);
        float veil=(1.-smoothstep(.22,1.,edge))*(1.-smoothstep(.42,1.,age));
        vec3 col=mix(vec3(.11,.15,.18),vec3(.91,.955,1.),smoothstep(-.13,.76,age+.13*p.y));
        gl_FragColor=vec4(col,veil*.58);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
    count,
  )
  steam.frustumCulled = false
  group.add(steam)
  const m = new T.Matrix4(),
    color = new T.Color()
  return (t, speed) => {
    for (let i = 0; i < count; i++) {
      const f = (i / count + t * 0.42) % 1
      const r = (0.62 + f * 4.38) * (0.95 + 0.23 * Math.sin(63 * f - t * 24 + i))
      m.makeScale(r, r, r).setPosition(
        8.91 - f * (4 + speed * 1.03) + 0.7 * f * Math.sin(23 * i),
        8.85 + f * (12 + 1.66 * Math.cos(i * 43)),
        f * (1.66 * Math.sin(i * 5) + Math.cos(12 * f + t)),
      )
      steam.setColorAt(i, color.setScalar(f))
      steam.setMatrixAt(i, m)
    }
    steam.instanceColor.needsUpdate = steam.instanceMatrix.needsUpdate = true
  }
}
