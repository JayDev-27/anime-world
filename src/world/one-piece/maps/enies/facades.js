import { gold, pi } from '../kit.js'

const ivory = 0xfff9e9, ash = 0xaebdc2, sea = 0x226b61, ink = 0x1d4053

// Keep both arcade entrances, the through arch and all four civic doors.
export function facades(k,index) {
  const {box,post,part,beam,ball}=k
  for(const side of [-1,1]) {
    for(const offset of [9.6,15.4,29.6,35.4]) {
      const x=side*offset,z=-142.35
      index.add('court-column',x,z,1.92,1.92,26.9,24.4,0,true)
      box(ash,x,2.78,z,2.15,0.48,2.15)
      post(ivory,x,14.45,z,1.35,22.91,1.35)
      for(let i=0;i<12;i++) {
        const a=i*pi/6
        post(0xe5e6df,x+0.64*Math.cos(a),14.62,z+0.64*Math.sin(a),0.09,21.5,0.09)
      }
      for(const y of [3.21,25.59]) {
        post(gold,x,y,z,1.62,0.15,1.62)
        post(ivory,x,y+0.21,z,1.81,0.27,1.81)
      }
      box(ivory,x,26.31,z,2.33,0.63,2.23)
    }
    for(const [y,c,r] of [[28.6,ash,0.95],[29.1,ivory,0.68],[28.1,gold,0.18]])
      beam(c,[0,y+7.2,-139.43],[side*39,y,-139.43],r)
    for(let j=1;j<=17;j++)
      box(ivory,side*j*2.1,27.45,-139.58,0.59,0.69,0.55)
    for(let i=0;i<5;i++) {
      const y=14+i*13, x=side*(21.77-i*2)
      for(const face of [-1,1]) {
        const z=-247+face*10.64
        box(ash,x,y+6.1,z,0.85,12.4,0.66)
        box(ivory,x,y+6.1,z+face*0.19,0.65,12.3,0.54)
        for(const a of [0.58,11.29]) box(gold,x,y+a,z,1.17,0.18,1.04)
      }
    }
  }
  for(const [y,c,h,w] of [[26.83,ash,0.5,78],[27.44,sea,0.82,77],[28,ivory,0.36,79]])
    box(c,0,y,-143.16,w,h,7)
  part('gable',ivory,0,28.17,-143.05,78,7.4,6.65)
  part('gable',ash,0,28.59,-139.69,70,6.22,0.18)
  part('gable',ivory,0,28.72,-139.56,66,5.83,0.15)
  post(gold,0,31.19,-139.19,4.75,0.38,4.75,0,pi/2)
  post(ink,0,31.19,-138.93,4.39,0.24,4.39,0,pi/2)
  for(const a of [0,pi/2,pi,pi*1.5]) {
    const x=1.33*Math.sin(a), y=31.19+1.33*Math.cos(a)
    beam(ivory,[0,31.19,-138.72],[x,y,-138.72],0.18)
    ball(ivory,x,y,-138.72,0.74,0.74,0.16)
  }
  ball(gold,0,31.19,-138.66,1,1,0.23)
}
