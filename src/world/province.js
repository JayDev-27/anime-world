import {landPatches,provinceView,treeVisibility} from './province-visibility.js'
import {meadows} from './meadows.js'
import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import {smooth,noise} from '../shared/terrain-math.js'
import {Builder} from './jujutsu-kaisen/maps/fitout.js'
import {broadleaf,pine} from './black-clover/maps/trees.js'
import {grain,foliage} from './black-clover/maps/surface-nodes.js'
import {streetMaterials,streetMesh} from './roam-batches.js'
import {half,seaLevel} from './province-plan.js'
const clockNode=clock=>N.reference('value','float',clock)
const fieldNoise=(p,size)=>N.texture(grain(),p.mul(1/(size*256))).r

function landscape(scene,plan,clock,night){
 const {heights,span,pitch,across}=plan.terrain
 const {pads,path,fieldColor}=plan
 const g=new T.PlaneGeometry(span*2,span*2,across-1,across-1).rotateX(-Math.PI/2)
 const color=new Float32Array(heights.length*3)
 const dirt=new T.Color(0xbda079),sand=new T.Color(0xd9c697)
 const c=new T.Color(),paints=pads.map(p=>new T.Color(p[4]??fieldColor))
 for(let i=0;i<heights.length;i++){
   const x=i%across*pitch-span,z=Math.floor(i/across)*pitch-span,y=heights[i]
   g.attributes.position.setY(i,y)
   c.set(fieldColor)
   for(let j=0;j<pads.length;j++){
     const [a,b,,r]=pads[j]
     const d=Math.hypot(x-a,z-b)
     if(d<r+83)c.lerp(paints[j],1-smooth(d,r,r+83))
   }
   // Steep cut banks carry exposed stone instead of stretching a road
   // texture vertically. Snow and worn paths retain their local tint.
   const rise=Math.hypot((heights[i+1]??y)-(heights[i-1]??y),(heights[i+across]??y)-(heights[i-across]??y))/(2*pitch)
   const track=plan.tint?.(c,x,z,y,rise)??1
   c.lerp(dirt,(1-smooth(path(x,z),-1.7,2.5))*track*(1-smooth(rise,.55,1.18)))
   c.lerp(sand,1-smooth(y,-1.3,.15))
   c.multiplyScalar(1+noise(x*.072,z*.072)*.097).toArray(color,i*3)
 }
 g.setAttribute('tint',new T.BufferAttribute(color,3))
 g.computeVertexNormals()
 const paint=new T.MeshStandardNodeMaterial({roughness:.96})
 const p=N.positionWorld.xz,t=clockNode(clock)
 const y=N.positionWorld.y
 // Skew each octave in a different direction. The samples remain fixed
 // in world space, including on steep faces viewed from below.
 const grainy=fieldNoise(p.add(N.vec2(.89,-.51).mul(y)),.065).sub(.5)
 const lichen=fieldNoise(p.add(N.vec2(.26,.71).mul(y)),2.8).sub(.5)
 const flakes=fieldNoise(p.add(N.vec2(-.38,.92).mul(y)),.42).sub(.5)
 const sunlight=N.attribute('tint','vec3').mul(grainy.mul(.17).add(lichen.mul(.21)).add(flakes.mul(.23)).add(1))
 const shallow=N.smoothstep(seaLevel-4,seaLevel,N.positionWorld.y)
 const submerged=N.step(N.positionWorld.y,N.float(seaLevel))
 const beams=fieldNoise(p.add(N.vec2(t.mul(.32),t.mul(.05))),.73).sub(fieldNoise(p.sub(N.vec2(t.mul(.18),t.mul(.13))),.43)).abs()
 const caustic=N.smoothstep(0,.085,beams).oneMinus().mul(shallow).mul(submerged)
 paint.colorNode=N.mix(sunlight,N.color(0x33768b),submerged.mul(.6))
 paint.emissiveNode=N.vec3(.23,.53,.48).mul(caustic).mul(clockNode(night).mul(-.8).add(1))
 const ground=new T.Mesh(g,paint)
 ground.name='Meadow, beaches and lake bed'
 ground.receiveShadow=true
 scene.add(ground)
 return landPatches(g,across)
}

function horizon(scene,clock,{night,sunDir},pal,terrain){
 const sky=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false,fog:false})
 const d=N.positionWorld.sub(N.cameraPosition).normalize(),t=clockNode(clock)
 const uv=d.xz.div(d.y.abs().add(.11)).mul(12).add(N.vec2(t.mul(.042),t.mul(.003)))
 const height=N.smoothstep(.005,.62,d.y)
 const clouds=fieldNoise(uv,2.15).mul(.69).add(fieldNoise(uv,.81).mul(.21)).add(fieldNoise(uv,.31).mul(.1))
 const body=N.smoothstep(.50,.645,clouds).mul(N.smoothstep(-.02,.18,d.y))
 const base=N.mix(N.color(pal.fog),N.color(pal.sky),height)
 const grey=N.mix(N.color(0xb7cbe3),N.color(0xfffcf2),N.smoothstep(.55,.75,clouds))
 const forward=d.dot(N.uniform(sunDir)).max(0).pow(14)
 sky.colorNode=N.mix(base,grey,body).add(N.vec3(.43,.35,.23).mul(forward))
 const dome=new T.Mesh(new T.SphereGeometry(3550,40,25),sky)
 dome.frustumCulled=false
 dome.userData.realmSky=true
 dome.renderOrder=50
 scene.add(dome)
 const ocean=new T.Mesh(new T.PlaneGeometry(5800,5800).rotateX(-Math.PI/2),current(clock,night,terrain))
 ocean.position.y=seaLevel
 ocean.receiveShadow=true
 scene.add(ocean)
 return camera=>{
    dome.position.copy(camera.position)
    ocean.position.x=camera.position.x
    ocean.position.z=camera.position.z
 }
}

function current(clock,night,terrain,deep=0x157b93,light=0x7ac9d1){
 const t=clockNode(clock)
 const liquid=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,metalness:.16,roughness:.19})
 const p=N.positionWorld.xz
 const breeze=fieldNoise(p.add(N.vec2(.32,.17).mul(t)),.67)
 const ripple=fieldNoise(p.mul(N.vec2(1,2.2)).sub(t.mul(.16)),.24)
 const line=ripple.add(breeze).mul(.5)
 const view=N.cameraPosition.sub(N.positionWorld).normalize()
 const rim=N.abs(view.y).oneMinus().pow(3)
 liquid.colorNode=N.mix(N.color(deep),N.color(light),line).add(N.color(0xcbe5ec).mul(.31).mul(rim))
 liquid.normalNode=N.cameraViewMatrix.mul(N.vec4(N.vec3(breeze.sub(.5).mul(.095),1,ripple.sub(.5).mul(.097)).normalize(),0)).xyz
 const alpha=rim.mul(.36).add(.58)
 if(terrain){
   // At swim height a sightline can leave the terrain far beyond its
   // surface intersection. Bound both ends using this map's deepest bed.
   const {span,pitch,heights}=terrain
   const depth=seaLevel-heights.reduce((low,y)=>Math.min(low,y),seaLevel)
   const bottom=p.sub(view.xz.mul(depth).div(view.y.max(.001)))
   const edge=p.abs().max(bottom.abs())
   const offshore=N.smoothstep(span-64,span-pitch-1,edge.x.max(edge.y))
   liquid.opacityNode=N.mix(alpha,N.float(1),offshore)
 }else liquid.opacityNode=alpha
 liquid.emissiveNode=N.color(0x27648a).mul(.13).add(N.smoothstep(.81,.94,line).mul(.22).mul(clockNode(night).mul(-.8).add(1)))
 return liquid
}

export function channel(site,width,length,height,deep,light){
 site.move((group,materials,{night})=>{
   const time={value:0}
   const water=new T.Mesh(new T.PlaneGeometry(width,length).rotateX(-Math.PI/2),current(time,night,null,deep,light))
   water.position.y=height-site.y
   water.receiveShadow=true
   group.add(water)
   return t=>{time.value=t}
 })
}

const tints={amber:[0x8c3b21,0xd78934,0xffdb70],blush:[0xae657d,0xe997b5,0xffdddb],willow:[0x1a5145,0x468961,0x99ca69]}
function wood(scene,items,clock){
 const sets=new Map(),m=foliage(clock)
 for(const tree of items){
   if(!sets.has(tree.type))sets.set(tree.type,[])
   sets.get(tree.type).push(tree)
 }
 const groups=[]
 for(const [type,trees] of sets){
   const needle=type==='pine'||type==='fir'
   const shapes=[1,3].map(level=>needle?pine(883,level,type==='fir'):broadleaf('oak',631,level,tints[type]))
   if(type==='fir')for(const geometry of shapes){
     const {leaf,color,position}=geometry.attributes
     const c=new T.Color(),frost=new T.Color(0xd6e6ec)
     for(let i=0;i<leaf.count;i++)if(leaf.getZ(i)===3){
        const mask=.31+.21*Math.sin(position.getY(i)*4.17)+.11*Math.sin(position.getX(i)*9.3)
        c.fromBufferAttribute(color,i).lerp(frost,mask)
        color.setXYZ(i,c.r,c.g,c.b)
     }
   }
   groups.push(treeVisibility(scene,trees,shapes,m,needle))
 }
 return (eye,frustum)=>{
   for(const group of groups)group(eye,frustum)
 }
}

// One shared radial texture per region. Each pool rests on the same physical
// floor as its lamp. It needs no per-light shadow map or ray march.
function lightPools(scene,plan,night){
 if(!plan.lights.length)return
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=96
 const ctx=canvas.getContext('2d')
 const glow=ctx.createRadialGradient(48,48,0,48,48,48)
 glow.addColorStop(0,'#fff')
 glow.addColorStop(.45,'#ffffff70')
 glow.addColorStop(1,'#ffffff00')
 ctx.fillStyle=glow;ctx.fillRect(0,0,96,96)
 const mat=new T.MeshBasicNodeMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 mat.opacityNode=clockNode(night).mul(.31).add(.016).mul(N.texture(mat.map,N.uv()).a)
 const pools=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat,plan.lights.length)
 const transform=new T.Matrix4()
 plan.lights.forEach(([x,y,z,color,r],i)=>{
   pools.setMatrixAt(i,transform.makeScale(r*2,1,r*2).setPosition(x,y+.062,z))
   pools.setColorAt(i,new T.Color(color))
 })
 scene.add(pools)
}
export function region(plan,spec){
 const {floor,obstacle,water,ceiling,drawMap}=plan
 function build(scene,clock,env){
   const {night}=env,signs=new Builder(),materials=streetMaterials(night)
   const details=[]
   const ground=landscape(scene,plan,clock,night)
   const sky=horizon(scene,clock,env,world,plan.terrain)
   const visible=provinceView(ground,wood(scene,plan.trees,clock))
   lightPools(scene,plan,night)
   meadows(scene,clock,plan)
   const finish = spec.surfaces?.(materials, clock, night)
   for(const {k,range,x,z} of plan.batches()){
     const mesh=streetMesh(k,finish?.(x,z) ?? materials)
     mesh.receiveShadow=mesh.castShadow=true
     mesh.userData.fixedBatch=true
     scene.add(mesh)
     if(range){
       mesh.geometry.computeBoundingSphere()
       const sphere=mesh.geometry.boundingSphere
       details.push({mesh,center:sphere.center,dist:(range+sphere.radius)**2})
     }
     signs.signs.push(...k.signs)
   }
   if(signs.signs.length)scene.add(signs.placards())
   const motions=plan.motions.map(({x,y,z,yaw,make})=>{
     const group=new T.Group()
     group.position.set(x,y,z)
     group.rotation.y=yaw
     scene.add(group)
     return make(group,materials,env)
   })
   return {
     update(t,dt,body,camera){
       sky(camera)
       visible(camera)
       for(const {mesh,center,dist} of details)mesh.visible=camera.position.distanceToSquared(center)<dist
       for(const step of motions)step(t,dt,body,camera)
     }
   }
 }
 const world={half,fly:true,links:[],portal:{x:0,z:59,yaw:Math.PI},
   sky:0x4585ce,fog:0xc2d5e4,density:.0047,sun:0xffedcc,power:2.35,ambient:1.42,
   floor,obstacle,water,ceiling,drawMap,build,...spec}
 return world
}
