import { paving } from './layout.js'
import { gold, iron, cream } from '../kit.js'
export const cellar=-3.46
const slate=0x5c6a73, stone=0xa4a39a

// Cut the platform in plan, leaving two independent slabs above the hall.
export function footing(k,index) {
  function block(x1,x2,z1,z2,y,thickness,c) {
    k?.box(c,(x1+x2)/2,y-thickness/2,(z1+z2)/2,x2-x1,thickness,z2-z1)
  }
  block(-29,29,-262,-226,cellar,62,slate)
  for(const [a,b,c,d] of [[-29,-12,-262,-226],[12,29,-262,-226],[-12,12,-238,-226]]) {
    block(a,b,c,d,2.31,5.77,slate)
    block(a,b,c,d,paving,0.24,cream)
  }
  for(const [a,b,c,d] of [[-12,-10.8,-262,-238],[-10.8,-7.2,-262,-252],
    [-10.8,-7.2,-241,-238],[-7.2,12,-262,-238]]) {
    block(a,b,c,d,paving,0.48,cream)
    index.add('tower-deck',(a+b)/2,(c+d)/2,b-a,d-c,paving,0.48)
  }
  // The street is replaced by the actual stacked faces only inside this volume.
  index.excavate=(x,z)=>x>=-12 && x<=12 && z<=-238 && z>=-262 ||
    x>=-5.49 && x<=-1.83 && z< -262 && z>=-274.5
  index.add('B1',0,-250,24,24,cellar,0.49)
  function wall(x,z,w,d,top,h,c) {
    index.add('B1-wall',x,z,w,d,top,h,0,true)
    k?.box(c,x,top-h/2,z,w,h,d)
  }
  for(const s of [-1,1]) {
    wall(11.85*s,-250,0.33,24,2.07,5.53,slate)
    wall(-9+s*1.8,-246.5,0.16,11,3.55,1.06,iron)
    wall(-3.66+s*1.83,-268.3,0.18,12.6,3.55,1.08,iron)
    wall(-3.66+s*1.83,-268.3,0.26,12.6,paving,6.25,slate)
    for(const v of [-253.1,-258.2]) {
      const x=s*6.25
      index.add('B1-pier',x,v,1.04,1.04,2,5.46,0,true)
      k?.post(stone,x,-0.72,v,1.02,5.48,1.02)
      for(const y of [-3.18,1.72]) k?.post(gold,x,y,v,1.18,0.27,1.18)
    }
  }
  wall(0,-238.1,24,0.2,2.07,5.53,slate)
  wall(-8.75,-261.88,6.5,0.25,2.05,5.51,slate)
  wall(5.1,-261.88,13.8,0.25,2.05,5.51,slate)
  wall(-9,-252,3.6,0.16,3.55,1.05,iron)
  for(const [x,z,run,w,dir] of [[-9,-246.5,11,3.6,1],[-3.66,-267.25,14.5,3.66,-1]]) {
    index.add('B1-stairs',x,z,w,run,dir===1?cellar:paving,0.42,dir*6)
    for(let n=0;n<34;n++) {
      const v=z+dir*((n+0.5)/34-0.5)*run,y=cellar+(n+1)*6/34
      k?.box(n%2 ? stone : cool,x,y-0.21,v,w,0.42,run/34+0.006)
      k?.box(iron,x,y-0.07,v-dir*run/68,w,0.09,0.035)
    }
    for(const side of [-1,1]) {
      const u=x+side*w*0.46
      k?.beam(gold,[u,cellar+1,z-dir*run/2],[u,paving+1,z+dir*run/2],0.1)
    }
  }
  for(let v=-252;v>=-260;v-=2) {
    k?.part('arch',stone,0,0.66,v,12.45,2.36,5)
    for(const side of [-1,1]) {
      k?.box(iron,5.44*side,0.47,v,0.12,2.96,0.12)
      k?.part('glass',0xffbd61,5.44*side,-0.92,v,0.36,0.66,0.36)
      k?.post(iron,5.44*side,-1.28,v,0.49,0.17,0.49)
    }
  }
  for(let j=-11;j<=11;j++) k?.box(cool,j,cellar+0.007,-250,0.964,0.014,23.94)
  k?.sign('B1   ·   TRANSFER',-9,-1.05,-261.67,4,0.75)
}
const cool=0x77858c
