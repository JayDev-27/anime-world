import * as T from 'three'
import {color,geometry,tau} from './build.js'

// Frontal control points measured in the owner's 2172x724 study. The third
// coordinate is sculptural depth, in the same units. Every contour has side
// walls reaching back into the cliff. No part of the source image is loaded.
export const centres=[[445,191],[819,226],[1136,261],[1485,245],[1835,285]]
export function monument(b) {
  const p=[],c=[],uv=[],indices=[]
  const scale=.094
  const sandstone=0xffcd8e
  function vertex(x,y,d,shade){
    const i=p.length/3
    p.push((x-1120)*scale,85-y*scale,-151+d*scale)
    uv.push((x+d*.35)/202,(-y+d*.29)/202)
    const rgb=color(sandstone,shade)
    c.push(rgb.r,rgb.g,rgb.b)
    return i
  }
  function panel(points,depth,shade=1,base=-84){
    const ring=points.map(([x,y])=>new T.Vector2(x,y))
    const tri=T.ShapeUtils.triangulateShape(ring,[])
    const vs=points.map(([x,y,d=depth])=>vertex(x,y,d,shade))
    for(const [a,b,c] of tri)indices.push(vs[c],vs[b],vs[a])
    for(let i=0;i<points.length;i++){
      const [x,y,d=depth]=points[i], [X,Y,D=depth]=points[(i+1)%points.length]
      const k=vertex(x,y,d,shade*.64)
      vertex(X,Y,D,shade*.64)
      vertex(X,Y,base,shade*.38)
      vertex(x,y,base,shade*.38)
      indices.push(k,k+1,k+2,k,k+2,k+3)
    }
  }
  function stroke(line,d,w,s){
    for(let i=1;i<line.length;i++){
      const [x,y]=line[i-1],[xx,yy]=line[i]
      const len=Math.hypot(xx-x,yy-y)
      if(!len)continue
      const a=w*(yy-y)/len,h=w*(x-xx)/len
      panel([[x+a,y+h],[xx+a,yy+h],[xx-a,yy-h],[x-a,y-h]],d,s,d-3)
    }
  }
  function oval(x,y,w,h,d,s){
    panel(Array.from({length:24},(_,i)=>[x+Math.cos(i*tau/24)*w,y+Math.sin(i*tau/24)*h]),d,s,d-5)
  }
  function plate(x,y,w,h,tilt=0){
    const project=([a,b])=>[x+a*w,y+b*h+tilt*a]
    const outline=[[-.5,.48],[-.49,-.14],[-.41,-.45],[0,-.57],[.41,-.45],[.49,-.14],[.5,.48],[.2,.35],[-.2,.35]]
    panel(outline.map(project),143,.48,113)
    panel(outline.map(([a,b])=>project([a*.969,b*.918])),145,1.03,142)
    for(const side of [-1,1])for(const v of [-.24,0,.25]){
      const [X,Y]=project([side*.431,v])
      oval(X,Y,3.3,3.3,147,.32)
      oval(X-.6,Y-.6,2,2,148,1.1)
    }
    const curl=[]
    for(let j=0;j<25;j++){
      const a=j*.32,r=16-j*.57
      curl.push([x+3+Math.cos(a-1.12)*r*1.14,y+1+Math.sin(a-1.12)*r*.85])
    }
    stroke([[x+24,y-16],...curl],148,1.8,.21)
    stroke([[x-10,y-8],[x-23,y+10],[x+4,y+10]],148,1.67,.21)
  }
  function portrait([x,y],i){
    const w=[91,93,92,85,101][i],h=[177,161,150,148,155][i]
    const skew=[0,10,5,12,8][i]
    const chin=[.55,.45,.48,.38,.31][i]
    const local=points=>points.map(([u,v,d])=>[x+u*w-v*skew,y+v*h,d])
    const patch=(pts,d,tint,back=88)=>panel(local(pts),d,tint,back)
    // Forehead, cheeks, tapered jaw, neck and brow planes.
    patch([[-.87,.19],[.88,.19],[.77,1.21,65],[1.05,1.56,42],[1.39,1.78,32],[1.15,2.12,5],[-1.37,2.12,8],[-1.21,1.61,42],[-.89,1.18,64]],64,.74,-112)
    patch([[-.84,.6,66],[-.52,1.27,79],[.42,1.54,84],[.73,.72,66],[.71,1.32,62],[1.26,1.8,14],[-1.14,1.97,15],[-.83,1.09,60]],71,.83,25)
    patch([[-.99,-.12],[-.84,-.58],[0,-.76],[.84,-.58],[1,-.12],[.9,.54],[chin,.94],[.23,1],[-.28,1],[-chin,.92],[-.9,.55]],108,.86,-103)
    const rings=[[-.58,.85,110],[-.14,.97,124],[.06,.96,118],[.25,.922,124],[.52,.856,123],[.76,.74,120],[.928,chin,122],[.985,.26,116]]
    const nx=24
    for(let j=0;j<rings.length;j++){
      const [v,extent,d]=rings[j]
      for(let k=0;k<=nx;k++){
        const u=(2*k/nx-1)*extent
        const idx=vertex(x+w*u-skew*v,y+h*v,d-12*u*u,1.05-.14*Math.abs(u))
        if(j&&k)indices.push(idx-nx-2,idx-1,idx,idx-nx-2,idx,idx-nx-1)
      }
    }
    for(const side of [-1,1]){
      const mirror=ps=>ps.map(([u,v,d])=>[side*u,v,d])
      const detail=(ps,d,s)=>patch(mirror(ps),d,s,d-9)
      const slope=[-.072,-.046,.036,.03,.006][i]
      detail([[.09,.01],[.18,-.065],[.37,-.11],[.72,-.126+slope],[.89,-.07+slope],[.68,-.081+slope],[.53,-.058],[.26,.024]],126,.37)
      detail([[.12,.033],[.31,-.036],[.61,-.055+slope*.45],[.82,-.025+slope*.5],[.86,.034],[.75,.071],[.39,.065],[.24,.046]],125,.34)
      detail([[.18,.043],[.3,-.011],[.48,-.035],[.68,-.019+slope*.5],[.81,.034],[.72,.066],[.41,.068]],126,.68)
      detail([[.10,.002],[.26,.024],[.17,.085]],128,.48)
      detail([[.14,-.077],[.2,-.15],[.31,-.21],[.24,-.15]],126,.55)
      if(i===1)detail([[.89,.19],[.41,.109],[.58,.152],[.86,.329]],125,.28)
      if(i===2){
        detail([[.34,.27],[.56,.37],[.74,.63],[.69,.44],[.5,.306]],124,.38)
        detail([[.71,.112],[.91,.19],[.84,.183]],125,.36)
        detail([[.51,.28],[.81,.52],[.67,.345]],124,.61)
      }
      if(i===4)detail([[.15,-.07],[.32,-.14],[.68,-.17],[.39,-.12]],126,.3)
    }
    patch([[-.037,-.06,128],[-.23,.294,134],[.02,.365,136],[.203,.3,129],[.08,.242,132]],140,.54)
    patch([[-.037,-.068,129],[.111,.24,129],[.18,.298,139],[-.14,.277,144]],140,1.1)
    patch([[-.14,.277,144],[.19,.298,139],[.02,.365,136],[-.255,.298,137]],140,.56)
    for(const s of [-1,1])patch([[.13*s,.33],[.09*s,.302],[.053*s,.336]],143,.19,134)
    const width=[.48,.39,.47,.35,.283][i]
    patch([[-width,.579],[-width*.54,.496],[-width*.24,.48],[0,.488],[width*.29,.481],[width*.61,.499],[width,.576],[width*.43,.53],[0,.52],[-width*.55,.533]],124,.29,119)
    patch([[-width*.67,.65],[-width*.42,.6],[width*.42,.6],[width*.65,.65],[0,.637]],123,.49,119)
    patch([[-.5,.938],[.49,.936],[.27,1.006],[-.31,1.007]],122,.45,95)
  }
  centres.forEach(portrait)
  // The five silhouettes are independent, including the distinctive negative
  // spaces between hair spikes, forehead plates and the third portrait's beard.
  panel([[445,79],[399,53],[359,72],[308,131],[277,246],[235,347],[231,418],[278,325],[263,448],[304,404],[346,522],[363,285],[371,169],[406,82],[448,112],[490,82],[525,166],[530,513],[564,409],[591,451],[573,305],[602,372],[576,163],[533,83],[495,52]],131,1)
  panel([[290,434],[293,315],[344,196],[369,154],[355,334],[340,506],[318,358]],136,.87)
  panel([[534,486],[554,308],[546,137],[579,270],[580,413],[558,355]],136,.86)
  panel([[369,166],[386,110],[505,110],[524,170],[448,157]],140,1)
  plate(446,136,130,54)
  panel([[725,317],[665,365],[685,304],[632,336],[659,267],[613,290],[660,213],[610,219],[664,170],[615,158],[686,134],[643,103],[724,105],[691,66],[784,88],[762,46],[839,94],[833,57],[877,110],[882,84],[907,151],[936,132],[918,182],[951,204],[916,211],[941,266],[903,242],[934,287],[886,273],[856,137],[756,135]],83,.94,-111)
  panel([[700,272],[701,188],[726,149],[769,131],[875,139],[904,178],[898,294],[883,371],[867,361],[879,291],[892,296],[890,219],[845,197],[800,187],[732,199],[735,274],[755,281],[756,355],[730,365],[711,343]],132,1)
  plate(817,165,150,68,7)
  for(const [x,y] of [[745,289],[746,346],[881,304],[877,351]])oval(x,y,3,3,136,.37)
  // Third, segmented helmet and hanging plates.
  panel([[995,247],[1023,184],[1050,157],[1091,140],[1133,139],[1182,152],[1216,178],[1242,234],[1190,214],[1087,217]],108,.99,-120)
  panel([[988,282],[1015,215],[1066,183],[1132,170],[1201,184],[1238,213],[1257,285],[1191,244],[1138,230],[1060,249]],134,.99)
  plate(1136,204,145,61,4)
  for(const side of [-1,1])for(let j=0;j<4;j++){
    const x=1132+side*(89+j*7), y=243+j*44
    panel([[x,y],[x+side*(50+j*7),y+25],[x+side*(66+j*7),y+84],[x+side*9,y+51]],130-j*3,.91-j*.024,45)
    oval(x+side*23,y+25,3,3,133-j*3,.36)
    oval(x+side*45,y+36,3,3,133-j*3,.36)
  }
  panel([[1100,396],[1108,382],[1117,396],[1132,381],[1140,390],[1149,382],[1160,396],[1169,388],[1180,404],[1161,479],[1158,445],[1140,510],[1121,454],[1126,480],[1106,440]],134,.95,65)
  for(let j=-2;j<=2;j++)stroke([[1138+j*13,401],[1139+j*9,441]],136,1,.65)
  // Fourth, crown and pointed side locks.
  plate(1481,190,143,70,0)
  panel([[1281,236],[1327,183],[1276,170],[1360,137],[1305,105],[1382,105],[1354,68],[1430,99],[1412,32],[1470,88],[1476,49],[1497,86],[1557,55],[1545,108],[1614,106],[1569,146],[1632,191],[1576,179],[1622,263],[1564,219],[1600,332],[1541,205],[1517,155],[1546,225],[1508,199],[1471,139],[1506,227],[1466,162],[1439,222],[1434,151],[1387,243],[1404,170],[1366,202],[1375,172]],150,.99,40)
  panel([[1387,178],[1337,242],[1280,277],[1324,264],[1291,333],[1354,285],[1336,387],[1362,341],[1363,421],[1383,347],[1408,477],[1405,226]],132,.88,31)
  panel([[1540,175],[1586,242],[1608,333],[1580,301],[1585,389],[1565,349],[1544,475],[1548,248]],132,.89,39)
  // Fifth, split hair and diamond.
  panel([[1835,164],[1804,136],[1790,127],[1734,155],[1690,199],[1652,264],[1637,387],[1677,441],[1717,458],[1750,538],[1752,380],[1772,385],[1747,309],[1750,245],[1797,155],[1835,198],[1879,166],[1903,205],[1923,294],[1903,363],[1930,341],[1890,532],[1928,454],[1941,509],[1954,407],[1959,267],[1922,177],[1892,139],[1866,137]],133,1,28)
  panel([[1838,217],[1849,234],[1839,255],[1829,235]],129,.34,107)
  panel([[1796,155],[1835,198],[1879,166],[1898,209],[1781,200]],116,.5,60)
  // Deeper cuts along the fall of the long hair. Stagger the surfaces so
  // the edges cast shadows even at oblique street-level viewing angles.
  panel([[1697,196],[1675,241],[1671,313],[1679,362],[1711,448],[1747,538],[1731,393],[1716,303],[1726,229],[1760,166]],139,.88,113)
  panel([[1930,222],[1942,284],[1941,358],[1901,524],[1943,442],[1962,367],[1954,273]],137,.86,100)
  stroke([[1797,147],[1762,182],[1738,236],[1730,310],[1753,406]],141,1.8,.41)
  stroke([[1888,151],[1922,207],[1937,272],[1929,357],[1913,412]],140,1.7,.43)
  stroke([[398,70],[359,119],[319,216],[277,284],[244,354]],135,1.9,.52)
  stroke([[496,69],[525,103],[545,151],[559,226],[559,271]],138,1.95,.48)
  stroke([[353,214],[328,316],[340,469]],139,1.75,.54)
  for(const [x,y] of [[625,212],[637,267],[662,307],[687,338],[936,202]])
    panel([[x,y],[x+38,y-37],[x+64,y-41],[x+49,y-18]],90,.83,53)
  for(const side of [-1,1]){
    stroke([[1135+side*60,308],[1135+side*78,333],[1135+side*75,371],[1135+side*50,391]],125,1.4,.45)
    stroke([[1135+side*41,312],[1135+side*60,337],[1135+side*65,367]],127,1.6,.47)
    stroke([[1137+side*38,263],[1137+side*67,277],[1137+side*79,297]],128,1.3,.4)
  }
  // Ears and fine tool cuts.
  for(const [x,y] of [[692,282],[1680,344]]){
    oval(x,y,19,40,105,.87)
    oval(x+1,y,12,30,107,.47)
    stroke([[x-8,y+1],[x+3,y-13],[x+7,y+16]],109,3,.93)
  }
  const stone=new T.MeshStandardMaterial({map:b.mat.rock.map,side:T.DoubleSide,vertexColors:true,roughness:.96,bumpMap:b.mat.rock.map,bumpScale:.048})
  // Retain the quarry grain at a lower contrast on dressed faces.
  stone.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb*=.55+.54*texture2D(map,vMapUv).rgb;')
  }
  b.mesh(geometry(p,indices,uv,c),stone)
}
