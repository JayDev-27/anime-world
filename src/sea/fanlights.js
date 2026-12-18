import * as T from 'three'
// A recessed fanlight, coloured glass and leadwork in one instanced reveal.
// Model the projecting sill, shutters and drip edge separately for shadows.
export function fanlights() {
  const m = new T.MeshLambertMaterial()
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 panel;varying vec3 location;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
 panel=uv;
 location=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 #include <project_vertex>`,
      )
    s.fragmentShader =
      'varying vec2 panel;varying vec3 location;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
 #include <color_fragment>
 vec2 q=(panel-vec2(.5,.686))*vec2(1.48,2.32);
 float edge=length(vec2(q.x,max(0.,q.y)));
 if(edge>.737)discard;
 float aa=clamp(fwidth(q.x)+fwidth(q.y),.004,.055);
 vec3 ray=normalize(cameraPosition-location);
 float gleam=sin(q.x*5.-q.y*3.+(ray.x+ray.z)*3.);
 vec3 glass=mix(vec3(.012,.039,.079),vec3(.106,.345,.517),smoothstep(-1.32,.54,q.y+.16*gleam));
 glass+=vec3(.17,.21,.23)*smoothstep(.8,1.,gleam);
 glass+=diffuseColor.rgb*(1.-smoothstep(-.97,-.16,q.y));
 float lead=min(abs(q.x),abs(q.y));
 if(q.y>0.)lead=min(lead,abs(q.y-abs(q.x))*.707);
 else lead=min(lead,abs(abs(q.y+.51)-.51));
 vec3 ivory=vec3(.98,.866,.641);
 glass=mix(glass,ivory,1.-smoothstep(.014,.014+aa,lead));
 glass=mix(glass,vec3(.06,.079,.093),smoothstep(.528,.55,edge));
 float cuts=abs(fract(atan(max(.001,q.y),q.x)*3.5)-.5);
 float shade=q.y>.01?smoothstep(.02,.083,cuts):1.;
 diffuseColor.rgb=mix(glass,ivory*(.65+.35*shade),smoothstep(.595,.617,edge));
 `,
      )
  }
  return m
}
