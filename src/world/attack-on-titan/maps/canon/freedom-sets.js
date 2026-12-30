// Every scene below uses the same local metre scale as the island. A set is
// built once on entry, shared for consecutive cuts and released on leaving.
import * as T from 'three/webgpu'
import { futureSites, deck, stations } from './freedom-sites.js'

const { sin, cos, PI, abs, sqrt, pow, max, min, hypot } = Math
const tau = PI * 2, sides = [-1,1]
const gold = 0xdcae65, brass = 0x98724a, iron = 0x353542, cedar = 0x6b4131
const noise = i => { const q=sin(i*43.987+1.432)*2453.912; return q-Math.floor(q) }
const clamp = v => min(1,max(0,v))
const up = new T.Vector3(0,1,0)

function builder(root) {
  const draws = new Map()
  const part = new T.Object3D(), delta = new T.Vector3(), color = new T.Color()
  function add(key, c, power=1) {
    if (!draws.has(key)) draws.set(key,[])
    part.updateMatrix()
    draws.get(key).push(part.matrix.clone(),color.set(c).multiplyScalar(power).clone())
  }
  const shape = key => (c,x,y,z,w,h,d,turn=0,tilt=0,roll=0,strength=1) => {
    part.position.set(x,y,z)
    part.rotation.set(tilt,turn,roll,'YXZ')
    part.scale.set(w,h,d)
    add(key,c,strength)
  }
  const rod = (c,r,x,y,z,u,v,w,lit=0) => {
    delta.set(u-x,v-y,w-z)
    const length=delta.length()
    if (length<.0001) return
    part.position.set((x+u)*.5,(y+v)*.5,(z+w)*.5)
    part.quaternion.setFromUnitVectors(up,delta.multiplyScalar(1/length))
    part.scale.set(r,length+r*.5,r)
    add(lit?'shine':'pole',c,lit||1)
  }
  function ring(c,x,y,z,r,thickness=.015,lit=0,angle=PI/2) {
    part.position.set(x,y,z)
    part.rotation.set(angle,0,0)
    part.scale.set(r,r,r)
    add((lit?'ray':'band')+(thickness/r<.012?'Fine':'Wide'),c,lit||1)
  }
  function build() {
    const solid = new T.MeshStandardMaterial({roughness:.69,metalness:.12})
    const shine = new T.MeshBasicMaterial({fog:false})
    for(const [key,parts] of draws) {
      const g=key==='box'||key==='light'?new T.BoxGeometry():
        key==='oval'?new T.SphereGeometry(1,14,9):
        key==='pole'||key==='shine'?new T.CylinderGeometry(1,1,1,key==='shine'?5:9):
        new T.TorusGeometry(1,key.endsWith('Fine')?.004:.022,5,80)
      const glowing=key==='light'||key==='shine'||key.startsWith('ray')
      const batch=new T.InstancedMesh(g,glowing?shine:solid,parts.length/2)
      batch.name='Paradis · '+key
      for(let i=0;i<parts.length;i+=2) {
        batch.setMatrixAt(i/2,parts[i])
        batch.setColorAt(i/2,parts[i+1])
      }
      root.add(batch)
    }
    draws.clear()
  }
  return {box:shape('box'),light:shape('light'),oval:shape('oval'),rod,ring,build}
}

function colorSurface(g,paint) {
  const p = g.attributes.position, attr = new T.BufferAttribute(new Float32Array(p.count*3),3)
  const tint = new T.Color()
  for (let i=0;i<p.count;i++) {
    paint(tint,p.getX(i),p.getY(i),p.getZ(i),i)
    attr.setXYZ(i,tint.r,tint.g,tint.b)
  }
  g.setAttribute('color',attr)
}
function ground(root,set,size,z=0) {
  const paths=set==='paths', timber=set==='office'||set==='council',bone=set==='spine'
  const wide=bone?19:size*2, depth=bone?59:wide
  const floor = new T.PlaneGeometry(wide,depth,paths?122:56,paths?122:56)
  floor.rotateX(-PI/2)
  const pos=floor.attributes.position
  const base=paths?0x788dbf:timber?0x996544:bone?0xc69f75:0x434553
  colorSurface(floor,(color,x,_,z,i)=>{
    const d=hypot(x,z), rim = paths?clamp((d-18)/20):clamp(max(abs(x)/wide,abs(z)/depth)*2)
    const ripple = sin(z*1.16+sin(x*.45)*1.12+sin(x*.21+z*.1)*3)
    if (paths && d>20.2) pos.setY(i,clamp((d-20.2)/6)*(1.62+1.09*sin(z*.23+x*.054)+.61*ripple))
    const shade=paths ? .85+ripple*.09+sin(x*.17+z*.7)*.11+1.28*max(0,1-hypot(x,z+26)/17)
      : .92-.52*pow(rim,4)+sin(z*1.68+x*.2)*.047
    color.set(base).multiplyScalar(shade+noise(i)*.075)
  })
  if(paths) floor.computeVertexNormals()
  // Tileable height and roughness from the same joints. Mip filtering keeps
  // the mortar, fine sand ripples and floorboards stable at grazing angles.
  const dim=256, data=new Uint8Array(dim*dim*4)
  for(let j=0;j<dim;j++) for(let i=0;i<dim;i++) {
    const at=(j*dim+i)*4, u=i*tau/dim, v=j*tau/dim
    const grain=noise(at+1), row=Math.floor(j/(timber?32:64))
    const joint=j%(timber?32:64)===0 || (i+row*32)%(timber?256:64)===0
    const ripples=sin(12*v+3*cos(u)+cos(4*u+v))
    const grainColor=timber?sin(4*u+sin(u)+sin(v*17)+41*v)*.047+noise(row)*.09:
      bone?.08*sin(6*u+cos(2*v)+sin(3*u+v)):.018*sin(4*u+cos(3*v))
    const h=paths?.83+.061*ripples:bone?.81+grainColor:joint?.37:.79+grainColor
    const n=clamp(h+grain*.113)
    data[at]=data[at+1]=data[at+2]=n*255
    data[at+3]=255
  }
  const map=new T.DataTexture(data,dim,dim)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(wide/(paths?4.92:bone?5.1:3.6),depth/(timber?2.48:bone?6:3.6))
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  const material=new T.MeshStandardMaterial({vertexColors:true,map,bumpMap:map,bumpScale:paths?.014:.023,
    roughness:paths?.97:timber?.84:.77,roughnessMap:map,metalness:paths?0:.1})
  const mesh=new T.Mesh(floor,material)
  mesh.receiveShadow=true
  mesh.position.z=z
  root.add(mesh)
}

function headquarters(k,size,council) {
  const {box,light,rod,oval}=k
  const r=size-.1
  box(0x47322a,0,5.77,0,size*2+.22,.27,size*2+.22)
  for (let i=0;i<4;i++) {
    const a=i*PI/2,s=sin(a),c=cos(a)
    const panel=(x,y,r,w,h,d,color,shine=0)=>
      (shine?light:box)(color,x*c+r*s,y,r*c-x*s,w,h,d,a,0,0,shine||1)
    panel(0,2.8,r,r*2+.44,5.6,.21,council?0x827b65:0x857664)
    panel(0,.71,r-.14,r*2,1.42,.14,cedar)
    for(const h of [.08,1.28,1.44,4.74,5.32]) panel(0,h,r-.23,r*2,.094,.11,0x49291f)
    for(let j=-3;j<=3;j++) {
      const x=j*(r-.18)/3
      panel(x,2.76,r-.2,.117,5.55,.15,0x43291e)
      if(j===3) continue
      const u=x+(r-.18)/6
      if (i===2 || i===1 && abs(u)<4) {
        panel(u,3.04,r-.18,1.79,2.87,.12,cedar)
        panel(u,3.04,r-.252,1.62,2.62,.048,i===2?0xffe3ab:0xcbe4ec,i===2?1.36:.93)
        for(const offset of [-.47,0,.47]) panel(u+offset,3.04,r-.29,.033,2.66,.042,0x554031)
        for(let l=0;l<5;l++) panel(u,2.06+l*.49,r-.29,1.68,.03,.046,0x554031)
        panel(u,1.63,r-.28,1.94,.14,.36,cedar)
        for(const sign of sides) panel(u+sign*.91,3.1,r-.37,.19,3.37,.18,council?0x41564b:0x5c2934)
      } else if ((i===3||i===0) && abs(u)>1.61) {
        panel(u,2.12,r-.28,1.74,4.23,.23,0x352421)
        for(let l=0;l<6;l++) {
          panel(u,.22+l*.65,r-.43,1.73,.058,.37,cedar)
          for(let b=0;b<11;b++) {
            const n=noise(b+272*l+34*j+i),h=.36+n*.22
            const tint=[0x7f4236,0x655341,0x3f574d,0x85604a,0x402d32][Math.floor(n*5)]
            panel(u-.75+b*.15,.26+l*.65+h*.5,r-.46,.133,h,.26,tint)
            panel(u-.75+b*.15,.35+l*.65,r-.6,.121,.019,.01,brass)
          }
        }
      } else {
        panel(u,2.7,r-.22,1.36,1.96,.104,brass)
        panel(u,2.7,r-.29,1.26,1.86,.05,council?0xd4be93:0x4a534c)
        for(let l=0;l<5;l++) panel(u,2.38+l*.18,r-.32,.96-l*.13,.022,.018,council?iron:gold)
      }
    }
  }
  for(let j=-2;j<=2;j++) box(cedar,j*2.6,5.45,0,.24,.37,2*r)
  box(0x4d3021,0,.91,-2.01,4.14,.15,1.3)
  box(0xae7644,0,.985,-2.01,4.16,.043,1.33)
  box(0x38443c,0,1.017,-2.01,3.84,.021,1.05)
  for (const s of sides) for(const b of sides) {
    const x=s*1.83,z=-2.01+b*.46
    box(0x46261d,x,.44,z,.2,.88,.2)
    box(brass,x,.11,z,.21,.14,.21)
    box(brass,x,.77,z,.22,.075,.22)
  }
  for (const s of sides) {
    const x=s*1.71
    rod(brass,.042,x,1.04,-2,x,1.53,-2)
    oval(brass,x,1.04,-2,.148,.035,.148)
    light(0xffdfa8,x,1.51,-2,.29,.147,.186,0,0,0,1.42)
    box(0x315847,x,1.606,-2,.36,.08,.25)
  }
  for (let i=0;i<15;i++) {
    const x=(i%5-2)*.52,z=-2.02+.27*(Math.floor(i/5)-1)
    const y=1.031+i*.0028,turn=sin(i*3.7)*.32
    box(i%3?0xf0dfbb:0xceab77,x,y,z,.35,.003,.43,turn)
    for (let j=0;j<5;j++) {
      const v=-.14+j*.05
      box(iron,x+sin(turn)*v,y+.002,z+cos(turn)*v,.18+noise(i+j)*.11,.001,.008,turn)
    }
    if (!(i%3)) oval(0x9e3f2d,x+.094,y+.006,z+.147,.032,.008,.032)
  }
}

const network = {
  vault: [0x49404a,0xf5b968,0x5c3641],
  pens: [0x544140,0xffab52,0x642930],
  works: [0x3a4c55,0x67dcee,0x234546],
  crown: [0x4b4153,0xb29dfa,0x532d51],
  array: [0x372a36,0xff6841,0x4c1e2e],
}
function facility(k,set,r) {
  const {box,light,oval,rod,ring}=k
  const [wall,energy,inset]=network[set],last=set==='array'
  const h=set==='vault'?13:23, count=32, w=(r+.27)*2*Math.tan(PI/count)
  box(iron,0,h+.31,0,r*2+.95,.6,r*2+.95)
  const a0=last?PI/32:0
  for(let i=0;i<count;i++){
    const a=i*tau/count+a0,s=sin(a),c=cos(a)
    const p=(color,d,y,width,height,depth,power)=>
      (power?light:box)(color,d*s,y,d*c,width,height,depth,a,0,0,power||1)
    p(wall,r+.43,h/2,w+.034,h,.52)
    p(iron,r+.165,1.03,w,.82,.18)
    p(inset,r+.15,4.46,w*.83,5.32,.14)
    p(iron,r+.12,h-.95,w*.92,1.87,.16)
    for(const rail of [.18,1.59,6.94,7.17,h-2.07]) p(brass,r+.09,rail,w,.102,.15)
    const cp=cos(a+PI/count),sp=sin(a+PI/count)
    rod(iron,.31,sp*(r+.22),0,cp*(r+.22),sp*(r+.22),h,cp*(r+.22))
    rod(brass,.091,sp*(r-.09),.17,cp*(r-.09),sp*(r-.09),h-1.85,cp*(r-.09))
    rod(iron,.24,s*r,h-2,c*r,s*2,h-1,c*2)
    if(i%2===0){
      p(0x16212e,r+.062,4.36,w*.62,4.56,.11)
      for(let b=-1;b<=1;b++){
        const x=s*r+c*b*.52,z=c*r-s*b*.52
        rod(brass,.19,x,2.14,z,x,6.51,z)
        rod(energy,.096,x-s*.171,2.42,z-c*.171,x-s*.171,6.32,z-c*.171,1.1)
      }
      for(let j=0;j<7;j++) p(iron,r-.19,j*.642+2.31,1.84,.064,.145)
      if(set!=='vault') {
        p(inset,r+.14,12.58,w*.82,8.87,.15)
        p(energy,r-.018,12.58,.24,7.75,.09,1.4)
        for (let j=0;j<9;j++) p(brass,r-.09,8.84+j*.96,.56,.056,.22)
      }
    } else {
      p(iron,r+.06,4.32,.63,2.61,.17)
      p(0xffd68a,r-.056,4.32,.43,2.39,.12,1.54)
      for (let j=0;j<5;j++) p(brass,r-.14,3.31+.48*j,.77,.07,.17)
    }
    if(i%4===0) {
      const n=last?3:1
      for(let j=0;j<n;j++){
        const q=a+.013*(j-1)
        rod(energy,.017,sin(q)*2.6,.01,cos(q)*2.6,sin(q)*r,.01,cos(q)*r,1.44)
      }
    }
  }
  ring(brass,0,h-1,0,3,.16)
  ring(energy,0,h-1.18,0,2.72,.1,1.77)
  for(const d of [.151,.17,.25,.47,.51,.78,.799,.83,.85]) ring(d===.17?gold:energy,0,.009,0,r*d,.009,1.14)
  for(let j=0;j<12;j++){
    const a=tau*j/12,rad=r*.49,x=sin(a)*rad,z=cos(a)*rad
    const b=a+tau/3
    rod(energy,.015,x,.023,z,sin(b)*rad,.023,cos(b)*rad,1.18)
    ring(energy,x,.027,z,r*.071,.014,1.18)
    ring(gold,x,.027,z,r*.051,.009,.93)
    for(let n=0;n<5;n++){
      const angle=a+.022*(n-2)
      light(energy,sin(angle)*r*.812,.023,cos(angle)*r*.812,.035,.014,n===2?.49:.19,angle)
    }
  }
  if(set==='vault'){
    box(cedar,0,.46,-4.56,2.14,.91,.92)
    box(brass,0,.94,-4.51,2.25,.09,1.04)
    for(let i=0;i<4;i++) box(0xd9c396,.02*i,.998+i*.024,-4.5,.61,.019,.5,.13*i)
    for(const s of sides) {
      oval(0x46212f,.76*s,1.05,-4.57,.12,.15,.12)
      rod(brass,.04,.76*s,1.05,-4.57,.76*s,1.53,-4.57)
      light(0xffda9a,.76*s,1.46,-4.57,.18,.28,.18,0,0,0,2)
    }
  }
}

function horizon(root,night) {
  const g=new T.SphereGeometry(119,140,72)
  const low=new T.Color(night?0x628fdf:0xf0bc7a)
  const mid=new T.Color(night?0x0c2052:0xedcd95)
  const high=new T.Color(night?0x05091b:0x99533b)
  colorSurface(g,(color,x,y,z)=>{
    const v=y/119, f=sin(.11*x+sin(.14*z))*.52+.29*cos(y*.53+z*.18)+.12*cos(x*.25+z*.42+y*.7)
    const noise=sin(.6*y+.35*x+sin(z*.15))*.5+.5
    const u=clamp(4.5*v+f*.12)
    color.copy(low).lerp(mid,u).lerp(high,clamp((v-.14)*1.63))
    const edge=pow(clamp(1-abs(v-.055-.018*f)*11),2)
    color.multiplyScalar(night?1+f*.32+edge*(noise+.3):1.26+f*.58+edge*.46+noise*.12)
  })
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false})
  root.add(new T.Mesh(g,material))
}
function paths(k,root) {
  horizon(root,true)
  const {light,rod}=k
  // Packed starlight, with a brighter band close to the horizon.
  for(let i=0;i<2680;i++) {
    const a=tau*noise(i*5+1),s=pow(noise(i*5+2),1.84),d=sqrt(1-s*s)*98
    const r=.019+pow(noise(i*5+3),4)*.123
    light(i%7===0?0xfdeba3:0xb6dfff,sin(a)*d,s*98+.85,cos(a)*d,r,r,r,a,0,0,1+12*r)
  }
  const trunk=-27
  // An upward fork subdivides into increasingly thin, wind-bent threads.
  for(let i=0;i<65;i++){
    const a=tau*(i*.618%1), reach=13+28*noise(i*5+7)
    const fork=7+6*noise(i+4), lift=3.7+22*noise(i*11+5)
    let x=sin(a)*(1+noise(i+7))*1.27, y=.34, z=trunk+cos(a)*1.29
    const tint=i%3 ? 0x9ddfff : 0xedfaff
    for(let j=0;j<=13;j++){
      const q=j/13, radiate=pow(max(0,(q-.31)/.69),1.41)
      const off=reach*radiate+sin(q*31+i)*(.11+q*q*.77)+1.02*(1-q)
      const u=sin(a)*off+.45*sin(q*9.42)
      const v=fork*min(1,q/.31)+lift*max(0,(q-.31)/.69)+.81*q*sin(i*9.17+j)
      const w=trunk+cos(a)*off
      rod(tint,.032+.19*pow(1-q,3),x,y,z,u,v,w,2.48)
      if(j>6 && !(j%3)){
        let x1=u,y1=v,z1=w
        for(let b=1;b<5;b++){
          const theta=a+sin(j+i)*.94
          const x2=u+sin(theta)*2*b+.58*cos(i+b)
          const y2=v+sin(i+j)*b*1.06+.47*cos(i-b)
          const z2=w+cos(theta)*2*b
          rod(tint,.021,x1,y1,z1,x2,y2,z2,2.61)
          x1=x2; y1=y2; z1=z2
        }
      }
      x=u; y=v; z=w
    }
  }
  rod(0xccf6ff,1.26,0,-1,trunk,0,11.5,trunk,3.6)
  for(let i=0;i<32;i++){
    const a=tau*i/32
    let x=0,z=trunk
    for(let j=1;j<=6;j++){
      const x2=sin(a)*j*2.6+sin(i+j),z2=trunk+cos(a)*j*2.6
      rod(0x91ceff,.24/j,x,.19,z,x2,.19,z2,2)
      x=x2;z=z2
    }
  }
}

function skeleton(k,root) {
  horizon(root,false)
  const {rod,oval,box}=k
  // Each socket carries a pair of broad ribs, a narrow inner strut and
  // hanging ligaments. The dorsal joints leave the centre line walkable.
  for(let i=-3;i<=17;i++){
    const z=8.6-i*4.65,h=21+2.7*cos(i*.21)
    oval(0x987455,0,-1.43,z,9.61,1.4,3.09)
    oval(0xbda078,0,h,z,2.12,2.04,2.78)
    rod(0x96704e,.98,0,h,z,0,h+4+cos(i),z-1.46)
    for (const s of sides) {
      const socket=9.86
      oval(0xdaaf7d,s*socket,-.39,z,1.67,1.46,2.22)
      rod(0xc19b6b,.63,s*socket,-.24,z,0,-2,z)
      let x=0,y=h,w=z
      for(let j=1;j<=16;j++){
        const a=j/16*2.42
        const dx=s*(sin(a)*(13.48+i*.081)+max(0,a-1.55)*7.1)
        const dy=h-26*(1-cos(a))
        const dz=z+sin(a)*1.55-6.26*max(0,a-1.5)
        rod(j%3?0xc8a377:0xc29b73,1.05-j*.049,x,y,w,dx,dy,dz)
        rod(0xf2ce97,.16,x-s*.53,y,w+.48,dx-s*.53,dy,dz+.48)
        if(j===6){
          rod(0xb08765,.29,s*(socket-.22),.5,z,dx,dy,dz)
          rod(0x775439,.057,s*8.76,-2,z-4,dx,dy,dz)
          rod(0x89644a,.045,s*9.7,-.38,z+4,dx,dy,dz)
        }
        x=dx;y=dy;w=dz
      }
      if(i>=0&&i<=12) {
        rod(0xe0bc84,.33,s*9.57,.46,z+2.39,s*9.57,.46,z-2.38)
        for(let j=0;j<4;j++) {
          const a=2.4*sin(i+j*4.1)
          rod(0x7f4932,.037,s*(2+j*.25),.021,z+a,s*9.5,.05,z-.1+j*.35)
        }
      }
    }
  }
  for (const end of [11.23,-47.23]) for(let j=0;j<17;j++) {
    const x=(j-8)*1.12
    box(0xba886b,x,.36,end,1.13,1.14,.51,0,0,sin(j)*.04)
    oval(0xcfa887,x,.86,end,.52,.49,.36)
  }
  for (const d of stations) for(const s of sides) {
    rod(0x693c33,.11,s*9.6,.28,-d,0,.023,-d-3.3)
    rod(0x693c33,.11,s*9.6,.28,-d-4.5,0,.023,-d-3.3)
  }
}

export function theatre(scene) {
  let active, root
  function dispose(){
    if(!root) return
    const assets=new Set()
    root.removeFromParent()
    root.traverse(obj=>{
      if(obj.isInstancedMesh) assets.add(obj)
      if(obj.geometry) assets.add(obj.geometry)
      if(obj.material) {
        assets.add(obj.material)
        if(obj.material.map) assets.add(obj.material.map)
      }
    })
    for (const asset of assets) asset.dispose()
    root=active=undefined
  }
  function enter(id) {
    const p=futureSites[id]
    if (active===p?.set) return
    dispose()
    if (!p?.set) return
    root=new T.Group()
    const origin=p.set==='spine'?futureSites.onslaught:p
    root.position.set(origin.x,deck,origin.z)
    root.name='Story · '+p.area
    const k=builder(root)
    ground(root,p.set,p.set==='paths'?71:p.limit+.61,p.set==='spine'?-18:0)
    if(p.set==='office'||p.set==='council') headquarters(k,p.limit,p.set==='council')
    else if(p.set==='spine') skeleton(k,root)
    else if(p.set==='paths') paths(k,root)
    else facility(k,p.set,p.limit)
    k.build()
    scene.add(root)
    active=p.set
  }
  return {enter,dispose}
}
