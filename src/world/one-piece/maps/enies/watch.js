import { paving } from './layout.js'

const ivory = 0xf7f3df, slate = 0x657c8a, green = 0x12665c, gold = 0xd7ab54
export const watches = [-1,1].map(side => ({
  id: side > 0 ? 'east-watch' : 'west-watch', x: side*18, z: -10,
  steps: 30, rise: 0.18, tread: 0.4, width: 4, span: 12, depth: 5.8,
}))

export function watchWalks(index,k) {
  for (const {id,x,z,steps,rise,tread,width,span,depth} of watches) {
    const run = steps*tread, lift = steps*rise, top = paving+lift
    const start = z+run, center = start+depth/2
    index.add(id+'-stairs',x,z+run/2,width,run,paving,0.65,lift)
    index.add(id,x,center,span,depth,top,0.63)
    // Covered watch room on the inner end of each terrace. The open
    // entrance faces the stair. The slot in the south wall overlooks town.
    const side = Math.sign(x)
    const u=x-side*4
    const wall=(name,dx,dz,w,h,d,base,c)=>{
      index.add(id+name,u+side*dx,center+dz,w,d,top+base+h,h,0,true)
      k?.box(c,u+side*dx,top+base+h/2,center+dz,w,h,d)
    }
    wall('-canopy',0,0,4.23,0.29,5.9,3.48,ivory)
    wall('-lintel',0,-2.56,3.88,0.52,0.45,2.98,green)
    wall('-sill',0,-2.56,3.88,0.97,0.45,0,ivory)
    wall('-west',-1.72,0,0.29,3.48,5.31,0,ivory)
    wall('-desk',-0.91,0.24,0.97,1.08,2.37,0,0x654637)
    for(const s of [-1,1]) {
      wall('-jamb',1.72,1.91*s,0.29,3.48,1.62,0,ivory)
      wall('-pier',s*1.54,-2.56,0.62,3.45,0.45,0,ivory)
      k?.box(gold,u,top+3.44,center+2.86*s,4.25,0.09,0.14)
    }
    if(k) {
      k.box(gold,u,top+1,center-2.56,3.91,0.07,0.57)
      k.box(0xb78655,u-side*0.91,top+1.1,center+0.24,1.04,0.08,2.45)
      for(let n=0;n<5;n++) k.box(n%2 ? green : slate,u-side*0.89,top+1.18+n*0.074,center-0.38,0.55,0.07,0.41,n*0.1)
      k.post(gold,u,top+3.17,center,0.08,0.62,0.08)
      k.part('glass',0xffce83,u,top+2.77,center,0.39,0.56,0.39)
    }
    for (let i=0;i<steps;i++) {
      const y = paving+(i+1)*rise, v = z+(i+0.5)*tread
      k?.box(i%2 ? ivory : 0xdde3da,x,y-0.32,v,width,0.64,tread+0.002)
      k?.box(slate,x,y-0.046,v-tread/2,width+0.024,0.088,0.038)
      for(const side of [-1,1]) k?.box(gold,x+side*1.33,y+0.006,v,0.052,0.012,tread)
    }
    k?.box(slate,x,top-0.39,center,span,0.48,depth)
    k?.box(ivory,x,top-0.09,center,span+0.08,0.18,depth)
    k?.box(green,x,top-0.36,start,span,0.21,0.13)
    k?.box(gold,x,top-0.48,start,span,0.049,0.14)
    function rail(u,v,dx,dz,h=0,base=top) {
      const length = Math.hypot(dx,dz)
      index.add(id+'-rail',u+dx/2,v+dz/2,Math.abs(dx)||0.18,Math.abs(dz)||0.18,
        base+1.19,1.26,h,true)
      if (!k) return
      const n = Math.ceil(length/0.68)
      for (let i=0;i<=n;i++) {
        const t=i/n, a=u+dx*t, b=v+dz*t, y=base+h*t
        const end = i===0 || i===n || i%5===0
        const w = end ? 0.24 : 0.105
        k.post(end ? green : ivory,a,y+0.52,b,w,1.12,w)
        if (end) {
          k.post(gold,a,y+1.06,b,0.29,0.1,0.29)
          k.ball(gold,a,y+1.21,b,0.25,0.28,0.25)
        }
      }
      for(const j of [0.28,1.02]) k.beam(j>1 ? gold : green,[u,base+j,v],[u+dx,base+j+h,v+dz],0.12)
    }
    for(const side of [-1,1]) {
      const u=x+side*width/2, a=x+side*(span/2-0.15)
      rail(u,z,0,run,lift,paving)
      rail(u,start,a-u,0)
      rail(a,start,0,depth)
      const column=x+side*5.18
      for(const v of [start+0.72,start+depth-0.74]) {
        index.add(id+'-pier',column,v,0.98,0.98,top-0.5,lift,0,true)
        if(!k) continue
        k.post(ivory,column,paving+lift/2-0.3,v,0.69,lift-0.6,0.69)
        for(const y of [paving+0.19,top-0.86]) {
          k.post(slate,column,y,v,1.01,0.38,1.01)
          k.post(gold,column,y+0.16,v,1.08,0.074,1.08)
        }
      }
      k?.beam(green,[u,paving-0.12,z],[u,top-0.12,start],0.34)
    }
  }
}
