import * as T from 'three'

// One arched bay per cell. The instanced plane repeats complete cells along each floor.
export function bays() {
  const tile = document.createElement('canvas')
  tile.width = 384
  tile.height = 512
  const c = tile.getContext('2d')
  function arch(x, y, w, h, fill) {
    c.fillStyle = fill
    c.beginPath()
    c.arc(x, y, w / 2, Math.PI, 2 * Math.PI)
    c.lineTo(x + w / 2, y + h)
    c.lineTo(x - w / 2, y + h)
    c.fill()
  }
  function rect(x, y, w, h, color) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  rect(0, 0, 384, 512, '#ffffff')
  const shade = c.createLinearGradient(0, 0, 0, 120)
  shade.addColorStop(0, '#7c615d88')
  shade.addColorStop(1, '#91635800')
  rect(0, 0, 384, 120, shade)
  arch(203, 183, 217, 259, '#967569')
  arch(192, 167, 214, 260, '#fff5dd')
  arch(192, 167, 189, 246, '#754f42')
  const sky = c.createLinearGradient(0, 79, 0, 400)
  sky.addColorStop(0, '#101f35')
  sky.addColorStop(0.48, '#5384a0')
  sky.addColorStop(0.5, '#243650')
  sky.addColorStop(1, '#102533')
  arch(192, 167, 167, 235, sky)
  for (const a of [-0.81, 0, 0.81]) {
    c.save()
    c.translate(192, 167)
    c.rotate(a)
    rect(-3, -85, 6, 86, '#ecdcb7')
    rect(-9, -113, 18, 22, '#ffeac0')
    c.restore()
  }
  rect(185, 166, 11, 236, '#eee0ca')
  for (const y of [163, 251, 334]) rect(106, y, 172, 8, '#ead8bd')
  for (const x of [20, 294]) {
    rect(x + 5, 171, 72, 249, '#443633')
    rect(x, 168, 69, 241, '#2b6766')
    for (let i = 0; i < 15; i++) {
      rect(x + 6, 175 + 15 * i, 56, 12, '#193d49')
      rect(x + 6, 175 + 15 * i, 56, 4, '#629a8b')
    }
    for (const y of [191, 377]) rect(x, y, 68, 6, '#162436')
  }
  rect(73, 424, 252, 34, '#8b635766')
  rect(74, 414, 236, 24, '#e3c8a5')
  rect(67, 408, 250, 12, '#fffbee')
  const texture = new T.CanvasTexture(tile)
  texture.colorSpace = T.SRGBColorSpace
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.anisotropy = 4
  const mat = new T.MeshLambertMaterial({ map: texture })
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying float style;\n' +
      s.vertexShader.replace(
        '#include <uv_vertex>',
        `
 #include <uv_vertex>
 style=fract(sin(dot(instanceMatrix[3].xz,vec2(73.2,2.86)))*398.4);
 vMapUv=uv*max(vec2(1.),floor(vec2(length(instanceMatrix[0].xyz)/(2.55+style*.89)+.5,length(instanceMatrix[1].xyz)/3.45+.5)));
 `,
      )
    s.fragmentShader =
      'varying float style;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
 vec2 cell=fract(vMapUv);
 float trim=step(.268,abs(cell.x-.5))*step(abs(cell.x-.5),.45)*step(diffuseColor.g,.43)*step(.205,cell.y)*step(cell.y,.67);
 vec3 pigment=diffuseColor.rgb;
 vec3 shutters=style<.28?vec3(2.6,.61,.39):style<.64?vec3(.74,.96,.9):vec3(.45,.88,1.43);
 pigment*=mix(vec3(1.),shutters,trim);
 float glass=step(abs(cell.x-.5),.215)*step(.23,cell.y)*step(cell.y,.69);
 float sunshine=fract(sin(dot(floor(vMapUv),vec2(73.,7.2))+style*58.)*342.);
 if(sunshine>.79) pigment+=glass*vec3(.13,.071,.011);
 diffuseColor.rgb=pigment*mix(vec3(1.),vColor.rgb,smoothstep(.51,.92,pigment.g));
 `,
      )
  }
  return mat
}
