import * as T from 'three/webgpu'
import { jointKit, cream, iron, gold } from '../kit.js'

// Effects are allocated only on entering the event. Each salvo follows
// an arc from the offshore battery to one of the authored impact sites.
export function bombardment(town,damage) {
  const targets=damage.pieces.filter(p=>p.exposed)
  const root=new T.Group()
  town.add(root)
  const fleet=[], impacts=[]
  const glow=new T.MeshBasicNodeMaterial({color:0xffaf38})
  const smoke=new T.MeshLambertNodeMaterial({color:0x49404a})
  const rock=new T.MeshLambertNodeMaterial({color:0x87766a})
  const ball=new T.IcosahedronGeometry(1,1)
  function effect(parent,mat){
    const o=new T.Mesh(ball,mat)
    parent.add(o)
    return o
  }
  const flameGeometry=new T.ConeGeometry(1,1,8,5)
  const pos=flameGeometry.attributes.position
  for(let i=0;i<pos.count;i++) pos.setX(i,pos.getX(i)+0.85*(pos.getY(i)+0.5)**3)
  const fires=new T.InstancedMesh(flameGeometry,new T.MeshBasicNodeMaterial({color:0xffad42}),targets.length*23)
  const clouds=new T.InstancedMesh(ball,smoke,targets.length*25)
  const debris=new T.InstancedMesh(ball,rock,targets.length*7)
  const dummy=new T.Object3D(), tint=new T.Color()
  const batches=[fires,clouds,debris]
  for(const mesh of batches) {
    // WebGPU compiles the warning frame before the first plume exists.
    // Declare the instance colour attribute before that first render.
    mesh.setColorAt(0,tint.setHex(0xffffff))
    mesh.frustumCulled=false
    root.add(mesh)
  }
  function add(mesh,x,y,z,w,h,d,angle,color){
    dummy.position.set(x,y,z)
    dummy.scale.set(w,h,d)
    dummy.rotation.set(0,angle,0)
    dummy.updateMatrix()
    mesh.setMatrixAt(mesh.count,dummy.matrix)
    mesh.setColorAt(mesh.count++,tint.setHex(color))
  }
  const alarm=new T.PointLight(0xff4215,0,40)
  root.add(alarm)
  for(let i=0;i<6;i++) {
    const g=new T.Group(), k=jointKit(g)
    root.add(g)
    for(let n=-8;n<=8;n++){
      const width=12-8*(Math.abs(n)/8)**3
      k.box(iron,0,1,n*2,width,6,2.08)
      k.box(cream,0,3.7,n*2,width+0.4,1.45,2.08)
      k.box(gold,0,4.55,n*2,width+0.48,0.24,2.08)
      if(Math.abs(n)<6 && n%2===0) for(const side of [-1,1])
        k.post(iron,side*6,3.5,n*2,1.08,3.5,1.08,0,0,Math.PI/2)
    }
    k.box(cream,0,6,7,8,4.9,8)
    k.box(0x305172,0,8,7,8.3,1.3,8.2)
    for(const v of [-7,7]){
      k.post(iron,0,14,v,0.46,22,0.46)
      for(const y of [13,20]){
        k.box(cream,0,y,v,12,5.7,0.28)
        k.box(iron,0,y+3,v,13,0.27,0.29)
        k.box(0x284672,0,y,v,2.1,2.1,0.46,0,0,Math.PI/4)
      }
    }
    k.finish()
    fleet.push(g)
  }
  for(const target of targets) {
    const plume=new T.Group()
    root.add(plume)
    plume.position.set(target.x,target.y,target.z)
    const shell=effect(root,glow)

    impacts.push({plume,shell,target})
  }
  return (state,time,p)=>{
    const {phase}=state
    root.visible=phase!==0
    if(!phase) return
    const siege=phase===2 || phase===3
    alarm.position.set(p.x-760,6,p.z-4)
    alarm.intensity=phase<5?74*(1+Math.sin(time*6)):0
    fleet.forEach((g,i)=>{
      const s=i%2?1:-1
      g.visible=phase<5
      g.position.set(s*(173+Math.sin(time*0.13+i)*5),0.41*Math.sin(time+i),-53-Math.floor(i/2)*76+10*Math.cos(time*0.12+i))
      g.rotation.z=Math.sin(time+i)*0.035
    })
    for(const mesh of batches) mesh.count=0
    impacts.forEach(({target,plume,shell},i)=>{
      const t=(time*0.36+i*0.37)%1
      shell.visible=siege
      if(siege) {
        shell.position.copy(fleet[i%fleet.length].position).lerp(plume.position,t)
        shell.position.y+=4+Math.sin(t*Math.PI)*63
        shell.scale.setScalar(t>0.94?1.8:0.59)
      }
      plume.visible=phase>=3 && target.stage>0
      if(!plume.visible) return
      const {x,y,z}=target
      for(let j=0;j<25;j++){
        const a=j*2.39+i, r=(time*0.17+j*0.317+i*0.41)%1
        const w=(0.48+3.8*r)*(1-r**5)*(phase===5?0.48:1)
        add(clouds,x+(4+i%4)*r*r+Math.sin(a+r)*r*2,y+1.9+r*(20+i%3*4),z+Math.cos(a)*r*2.8,
          w,w*1.27,w,a,j%2?0xb2a5a5:0xffffff)
        if(phase<5 && j<23) {
          const f=(time*1.04+j*0.13+i*0.3)%1, radius=0.21+0.46*(1-f)
          const h=0.54+(1-f)*(1.8+1.5*Math.sin(a+time*4))
          add(fires,x+Math.cos(a)*(0.46+0.52*f)+f*f*0.55,y+f*1.7+h/2,z+Math.sin(a)*0.72,
            radius,h,radius,a+time,[0xff5818,0xffeb88,0xff9b38,0xffffff][j%4])
        }
        if(siege && j<7) {
          const b=(time*0.87+j*0.173)%1
          add(debris,x+4*b*Math.sin(a),y+0.32+9*b*(1-b),z+4*b*Math.cos(a),0.21,0.16,0.27,a,0xffffff)
        }
      }
    })
    for(const mesh of batches) if(mesh.count) {
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.needsUpdate=true
    }
  }
}
