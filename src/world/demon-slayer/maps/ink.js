import * as T from 'three'

// One full-resolution pass. Compare relative eye depths, so outlines
// follow silhouettes and layered roofs without tracing every paper fibre.
export function ink(renderer) {
  const size = new T.Vector2()
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    colorSpace: T.SRGBColorSpace,
  })
  const scene = new T.Scene()
  const camera = new T.Camera()
  const uniforms = {
    paint: { value: target.texture },
    depthMap: { value: target.depthTexture },
    size: { value: size },
    night: { value: 0 },
    rain: { value: 0 },
  }
  const mat = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: `void main(){gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      uniform vec2 size;
      uniform sampler2D paint,depthMap;
      uniform float night,rain;
      void main(){
        vec2 uv=gl_FragCoord.xy/size;
        vec2 px=max(vec2(1.),vec2(size.y/880.))/size;
        vec3 c=texture2D(paint,uv).rgb;
        float near=1.-texture2D(depthMap,uv).r;
        float far=1.;
        vec3 scatter=vec3(0.),aa=vec3(0.);
        for(int i=0;i<4;i++){
          vec2 axis=i<2?vec2(px.x,0.):vec2(0.,px.y);
          if(i==0||i==2)axis=-axis;
          far=min(far,1.-texture2D(depthMap,uv+axis).r);
          vec3 glow=texture2D(paint,uv+axis*.72).rgb;
          aa+=glow;
          scatter+=glow*smoothstep(.66,.99,max(glow.r,glow.b));
        }
        float edge=smoothstep(.085,.42,(near-far)/max(near,.0001))*smoothstep(.00032,.002,near);
        c=mix(c,aa*.25,.28+.21*edge);
        float l=dot(c,vec3(.2126,.7152,.0722));
        vec3 cool=vec3(.81,.89,1.16);
        vec3 gold=vec3(1.11,1.045,.96);
        float sun=smoothstep(.14,.25,l);
        c*=mix(cool,gold,sun);
        c=mix(vec3(l),c,1.09);
        c+=scatter*(.018+.017*night);
        c=mix(c,vec3(.013,.008,.029),edge*(.58-.16*rain));
        c*=1.05-.21*dot(uv-.5,uv-.5);
        gl_FragColor=vec4(max(vec3(.0),c),1.);
        #include <colorspace_fragment>
      }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  quad.frustumCulled = false
  scene.add(quad)
  renderer.info.autoReset = false
  return (night, rain, draw) => {
    renderer.info.reset()
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    uniforms.night.value = night
    uniforms.rain.value = rain
    renderer.setRenderTarget(target)
    draw()
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
  }
}
