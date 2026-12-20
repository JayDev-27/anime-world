import * as T from 'three'
import { city, center } from './basin.js'
import { random } from '../route.js'

// One metre per texel, evaluated only once. The same contact field covers
// adjoining pavement, plaza and sand, including outside the live shadow map.
export function contactField() {
  const size = 1280,
    data = new Uint8Array(size * size)
  for (const { x, z, r, h } of city) {
    const cx = x + size / 2,
      cz = z - center + size / 2
    for (let j = Math.floor(cz - r - h * 0.6 - 6); j < cz + r + 6; j++)
      for (let i = Math.floor(cx - r - h * 0.9 - 6); i < cx + r + 6; i++) {
        const u = i - cx,
          v = j - cz,
          t = Math.min(h, Math.max(0, -(u * 0.89 + v * 0.59) / 1.14))
        const contact = Math.max(
          0,
          1 - Math.max(0, Math.sqrt(u * u + v * v) - r + 0.6) / 5,
        )
        const shade = Math.min(
          1,
          Math.max(0, (r * 0.89 - Math.hypot(u + 0.89 * t, v + 0.59 * t)) / 2),
        )
        const p = i + j * size
        data[p] = Math.max(data[p], Math.round(148 * contact + 94 * shade))
      }
  }
  return data
}
export function surface() {
  const rand = random(831)
  function map(data, size, wrap) {
    const m = new T.DataTexture(data, size, size, T.RedFormat)
    if (wrap) m.wrapS = m.wrapT = T.RepeatWrapping
    m.generateMipmaps = true
    m.minFilter = T.LinearMipMapLinearFilter
    m.magFilter = T.LinearFilter
    m.needsUpdate = true
    return m
  }
  const field = map(contactField(), 1280, false)
  const sand = map(
    Uint8Array.from({ length: 128 * 128 }, () => rand() * 256),
    128,
    true,
  )
  return (mesh, lane = false) => {
    const mat = mesh.material
    mat.customProgramCacheKey = () => (lane ? 'suna-lane' : 'suna-sand')
    mat.onBeforeCompile = (s) => {
      s.uniforms.contacts = { value: field }
      s.uniforms.grit = { value: sand }
      s.vertexShader =
        'varying vec2 atGround;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n atGround=position.xz;',
        )
      s.fragmentShader =
        'uniform sampler2D contacts,grit; varying vec2 atGround;\n' +
        s.fragmentShader
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
 vec2 p=atGround;
 float shade=texture2D(contacts,(p-vec2(0.,${center}.))/1280.+.5).r;
 float dune=texture2D(grit,p*.0019).r;
 float fleck=texture2D(grit,p*.135).r;
 float fade=1.-smoothstep(12.,80.,length(p-cameraPosition.xz));
 vec2 laneUV=vec2(p.x*1.12,p.y*1.65);
 laneUV.x+=.5*mod(floor(laneUV.y),2.);
 vec2 grout=abs(fract(laneUV+.029*(dune-.5))-.5);
 float flagstone=smoothstep(.455,.498,max(grout.x,grout.y));
 float paving=(1.-smoothstep(4.9,5.35,abs(p.x)))*smoothstep(-48.,-41.,p.y)*(1.-smoothstep(45.,50.,p.y));
 diffuseColor.rgb*=1.+paving*fade*(.1-.19*flagstone-.095*step(.86,dune));
 float ripples=sin(p.x*7.+p.y*13.+dune*10.)*.026;
 diffuseColor.rgb*=.87+.19*dune+fade*(.11*(fleck-.5)+ripples);
 ${
   lane
     ? `
 vec2 radial=p-vec2(0.,${center}.);
 float angle=atan(radial.x,radial.y);
 // Break the shoulder line with shallow sand drifts and staggered flagstones.
 float course=length(radial);
 float bearing=angle-floor(angle/.785398+.5)*.785398;
 vec2 road=vec2(sin(bearing),cos(bearing))*course;
 float shoulder=smoothstep(5.65,7.05,abs(road.x)) * smoothstep(53.,56.,course);
 float square=1.-smoothstep(48.,54.,course);
 vec2 slab=mix(road,radial,square)+.045*vec2(dune,fleck);
 slab.x*=.82;
 slab.y=slab.y*1.43+floor(slab.x)*.5;
 vec2 edge=min(fract(slab),1.-fract(slab));
 float joint=1.-smoothstep(.005,.034,min(edge.x,edge.y));
 float swept=smoothstep(.46,.77,dune+.13*fleck);
 float wear=fade*max(shoulder,square);
 diffuseColor.rgb*=1.-.25*joint*wear*(1.-swept);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.493,.262),fade*swept*(.13+.61*shoulder));
 float ring=abs(course-40.);
 diffuseColor.rgb*=1.-.23*fade*(1.-smoothstep(.07,.16,ring));
 float track=abs(sin(angle-floor(angle/.785398+.5)*.785398))*length(radial);
 float stepIndex=floor(length(radial)*1.5);
 vec2 foot=vec2((track-3.35-.32*sin(stepIndex*.24)-.11*cos(3.14159*stepIndex))*17.,(fract(length(radial)*1.5)-.5)*5.);
 diffuseColor.rgb*=1.-.105*fade*(1.-smoothstep(.68,1.,length(foot)))*smoothstep(.5,.86,dune);
 diffuseColor.rgb*=1.-.14*fade*(1.-smoothstep(.035,.12,abs(track-1.13)))*smoothstep(54.,64.,length(radial));
 `
     : ''
 }`,
          )
          .replace(
            '#include <opaque_fragment>',
            `
 outgoingLight*=mix(vec3(1.),vec3(.35,.41,.54),shade);
 #include <opaque_fragment>`,
          )
    }
  }
}
