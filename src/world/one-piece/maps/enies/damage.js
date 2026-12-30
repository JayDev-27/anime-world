import { Group } from 'three/webgpu'
import { jointKit, iron, gold } from '../kit.js'
import { courtX } from './layout.js'

// Each assembly swaps a standing shape for fragments below step height.
// Keep the surrounding permanent shell out of the destructible batch.
export function breakables(town,index) {
  const pieces=[]
  function add(id,x,y,z,stone=false) {
    const width=stone?2.6:1.68, height=stone?3.24:1.27
    const shape=index.add(id,x,z,width,0.96,y+height,height,0,true)
    const views=[]
    for(let stage=0;stage<5;stage++){
      const group=new Group()
      group.position.set(x,y,z)
      const k=jointKit(group)
      if(stage===4) {
        for(let n=0;n<12;n++) {
          const a=n*2.4
          k.box(stone?0x89959c:0x8d5534,Math.cos(a)*(0.27+n/11),0.065,0.67*Math.sin(a),0.34,0.13,0.26,a)
        }
      } else {
        if(stone) {
          for(let j=0;j<6;j++) for(let i=0;i<3;i++)
            k.box((i+j)%2?0xb9b8ad:0xc8c8be,(i-1)*0.86,0.27+j*0.54,0,0.853,0.533,0.955)
        } else {
          for(let j=0;j<5;j++) k.box(j%2?0xa46d43:0x965729,0,0.125+j*0.25,0,width,0.24,0.91)
          for(const s of [-1,1]) k.box(iron,s*0.63,0.63,0,0.11,1.27,0.96)
          k.box(gold,0,0.78,0.47,0.26,0.28,0.06)
        }
        if(stage) for(const s of [-1,1]) for(let j=0;j<5;j++)
          k.beam(0x372b26,[j%2*0.28,j*height/5,s*0.493],[(1-j%2)*0.28,(j+1)*height/5,s*0.493],0.062)
      }
      if(stage===2 || stage===3) {
        group.scale.y=stage===2?0.7:0.32
        group.rotation.z=stage===2?0.09:0.2
      }
      k.finish()
      town?.add(group)
      views.push(group)
    }
    const piece={id,x,y,z,stage:0,shape,views}
    pieces.push(piece)
    return piece
  }
  function set(piece,stage) {
    piece.stage=stage
    piece.shape.disabled=stage===4
    const height=piece.shape.thickness
    piece.shape.y=piece.y+height*(stage===2?0.7:stage===3?0.32:1)
  }
  function hit(point,radius,y) {
    for(const part of pieces)
      if(Math.abs(part.y-y)<2 && Math.hypot(point.x-courtX-part.x,point.z-part.z)<radius+0.6)
        set(part,Math.min(4,part.stage+1))
  }
  function detail(eye) {
    for(const p of pieces) {
      const near=(p.exposed || Math.abs(eye.y-p.y)<11) && Math.abs(eye.z-p.z)<46 && Math.abs(eye.x-p.x)<45
      for(let i=0;i<5;i++) p.views[i].visible=near && i===p.stage
    }
  }
  for(const args of [
    ['vault',8,-3.46,-257,true],['pantry',4,32,-252],['linen',-10,41,-253],
    ['screen',2,41,-253],['masonry',-8,50,-252,true],['dispatch',2,50,-252],
    ['bench',-7,56.81,-165],['cargo',-8,78.87,-251],
  ]) add(...args)
  for(const [i,[x,z]] of [[-5,-54],[5,-64],[-5,-90],[5,-120],[-10,-181],[9,-233],[4,-281],[4,-306]].entries())
    add('barricade-'+i,x,2.54,z,i%2===0).exposed=true
  return {pieces,hit,set,detail,add}
}
