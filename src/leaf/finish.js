import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Preserve the native density on Retina laptops and phones. Keep the
// four-sample color and depth buffers within a 4K pixel budget for scaling.
export function displayScale(width, height, dpr) {
  return Math.max(1, Math.min(dpr, 3, Math.sqrt((3840 * 2160) / (width * height))))
}

// Depth-aware contact shadows. Compare opposite samples so that a sloping
// flat surface does not darken itself. Work in view metres, not buffer Z.
export function finish(renderer, camera) {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    colorSpace: T.SRGBColorSpace,
    samples: 4,
  })
  const size = new T.Vector2()
  const pass = new FullScreenQuad(
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        frame: { value: target.texture },
        depth: { value: target.depthTexture },
        size: { value: size },
        planes: { value: new T.Vector2(camera.near, camera.far) },
      },
      vertexShader: `varying vec2 tex;
    void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `varying vec2 tex;
    uniform sampler2D frame,depth;
    uniform vec2 size,planes;
    float meters(vec2 st){
      return planes.x*planes.y/(planes.y-texture2D(depth,st).r*(planes.y-planes.x));
    }
    float shadow(vec2 du,float center,float radius){
      float dz=(center-meters(tex+du))/radius;
      return clamp(dz*6.,-1.,1.)*(1.-smoothstep(.25,1.6,abs(dz)));
    }
    void main(){
      float d=meters(tex);
      vec3 c=texture2D(frame,tex).rgb;
      float ao=0.;
      float hash=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      float a=hash*3.14159;
      vec2 dir=vec2(cos(a),sin(a));
      vec3 bloom=vec3(0.);
      // Keep nine opposite pairs on nearby surfaces. Distant contacts
      // project to only a few pixels and need fewer independent samples.
      int samples=d<14.?9:(d<47.?6:4);
      float weight=9./float(samples);
      if(d<145.)for(int i=0;i<samples;i++){
        float t=(float(i)+hash)/float(samples);
        float radius=.03+.75*t*t+min(d*.017,1.8)*t;
        vec2 du=dir*clamp(size.y*radius*.55/d,1.,46.)/size;
        ao+=max(0.,shadow(du,d,radius)+shadow(-du,d,radius)-.08);
        dir=mat2(.362,.932,-.932,.362)*dir;
        bloom+=max(texture2D(frame,tex+dir*(.024*t*t)).rgb-.68,0.);
      }
      c*=1.-min(.54,ao*.064*weight*(1.-smoothstep(40.,145.,d)));
      c+=bloom*.037*weight*(1.-smoothstep(75.,145.,d));
      c=pow(max(c,0.),vec3(1.085,1.072,1.06))*vec3(1.12,1.085,1.04);
      c+=vec3(.002,.005,.01)*(1.-min(1.,c.r*5.));
      vec2 q=tex*2.-1.;
      c*=1.-.115*dot(q,q);
      gl_FragColor=vec4(c+(hash-.5)*.003,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  return (scene, view = camera) => {
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    renderer.setRenderTarget(target)
    renderer.render(scene, view)
    renderer.setRenderTarget(null)
    pass.render(renderer)
  }
}
