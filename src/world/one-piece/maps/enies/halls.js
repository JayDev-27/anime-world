import { gold, cream, iron } from '../kit.js'

export const buildings=[
  {id:'tribunal',z:-161,levels:[2.56,12,20,28,37.4,47.1,56.81],
   names:['Public entrance','Courtroom','Judicial offices','Archives','Holding rooms','Bridge watch','Court roof']},
  {id:'justice',z:-247,levels:[2.56,14,23,32,41,50,59,68,78.87],
   names:['Security','Grand hall','Cells','Galley','Bath chamber','Combat hall','Briefing room','Command office','Observation roof']},
]
const stone=0xece5d7, cool=0x8fa5b1, jade=0x16685c, oak=0x664131
export function circulation(index,k,building) {
  const {id,z,levels,names}=building
  const run=10.8
  for(let i=0;i<levels.length;i++) {
    const y=levels[i], h=(levels[i+1]??(y+1.2))-y, roof=i===levels.length-1
    const label=id+'-'+(roof?'roof':i+1)
    function slab(x,v,w,d,top,color=stone) {
      index.add(label,x,z+v,w,d,top,0.37)
      if(i || top!==y) k?.box(color,x,top-0.185,z+v,w,0.37,d)
    }
    function wall(x,v,w,d,base,height,c=cream) {
      index.add(label+'-wall',x,z+v,w,d,base+height,height,0,true)
      k?.box(c,x,base+height/2,z+v,w,height,d)
    }
    if(i) slab(-3,0,19.5,17.4,y,i%2 ? 0xc7d1d7:stone)
    else slab(5.55,6.96,2.45,3.08,y)
    slab(9.55,7.05,5.6,3.3,y)

    if (i) {
      for(const s of [-1,1]) {
        if(s===1 || roof) wall(-3,s*8.65,19.5,0.24,y,h,stone)
        else {
          wall(-3,-8.65,19.5,0.24,y,1,stone)
          wall(-3,-8.65,19.5,0.24,y+5.1,h-5.1,stone)
          let edge=-12.75
          for(const x of [-10,-6,-2,2,8]) {
            const last=x===8?6.75:x-1.24
            wall((edge+last)/2,-8.65,last-edge,0.24,y+1,4.1,stone)
            edge=x+1.24
          }
        }
        wall(9.55,s*8.65,5.6,0.24,y,h,stone)
        wall(s<0?-12.68:12.36,0,0.25,17.3,y,h,stone)
        if(k) {
          k.box(gold,-0.18,y+0.76,z+s*8.49,24.64,0.085,0.1)
          if(!roof) k.box(jade,-0.18,y+h-0.64,z+s*8.49,24.64,0.55,0.1)
        }
      }
    } else {
      // The existing street and side chambers stay open at ground level.
      wall(12.36,0,0.25,17.3,y,h)
      wall(9.55,-8.65,5.6,0.24,y,h)
      wall(9.55,8.65,5.6,0.24,y,h)
    }
    if(roof) {
      for(let i=-7;i<=7;i++) {
        k?.box(cool,-3,y+0.012,z+i,18.6,0.018,0.04)
        k?.box(cool,i-3,y+0.012,z,0.04,0.018,16.9)
      }
      for(const side of [-1,1]) for(const u of [-11.5,5.4]) {
        const v=z+side*4.02
        index.add(label+'-turret',u,v,1.54,1.54,y+3,3,0,true)
        k?.post(cream,u,y+1.16,v,1.43,2.32,1.43)
        k?.post(gold,u,y+2.33,v,1.64,0.18,1.64)
        k?.part('cone',jade,u,y+2.96,v,1.91,1.25,1.91)
        k?.ball(gold,u,y+3.62,v,0.24,0.29,0.24)
      }
    }
    const railHeight=roof ? 1.1 : h
    wall(6.74,-1.65,0.23,14.1,y,railHeight)
    if(!roof) {
      const count=Math.ceil(h/0.36),rise=h/(2*count),tread=run/count
      const mid=y+h/2
      slab(9.55,-7.05,5.6,3.3,mid,cool)
      wall(9.55,0,0.16,run,y,h,jade)
      for(const s of [-1,1]) {
        const x=9.55+s*1.4
        index.add(label+'-flight-'+s,x,z,2.8,run,mid,0.49,s*h/2)
        if(!k) continue
        for(let j=0;j<count;j++) {
          const a=s>0?mid:y
          const v=z+s*((j+0.5)*tread-run/2)
          const t=a+(j+1)*rise
          k.box(j%2 ? 0xd8e0dc:stone,x,t-0.25,v,2.8,0.5,tread+0.002)
          k.box(jade,x,t-0.044,v-s*tread/2,2.76,0.08,0.036)
          for(const u of [-1,1]) k.box(gold,x+u,t+0.004,v,0.053,0.009,tread)
        }
        for(const u of [-1,1]) {
          const edge=x+u*1.23
          k.beam(gold,[edge,mid+1,z-run/2],[edge,mid+1+s*h/2,z+run/2],0.092)
          for(let j=0;j<=6;j++) {
            const f=j/6
            k.box(iron,edge,mid+0.96+s*f*h/2,z+run*(f-0.5),0.31,0.12,0.071)
          }
        }
      }
    }
    if(k&&!roof) {
      k.sign(names[i].toUpperCase(),9.52,y+2.46,z+8.49,4.1,0.72,Math.PI)
      k.sign(String(i+1)+'   /   '+String(i+2),9.52,y+h/2+2.17,z-8.5,3.6,0.9)
      for(const v of [-7,7]) {
        k.post(gold,9.55,y+(v<0?h/2:0)+3.64,z+v,0.65,0.14,0.65)
        k.part('glass',0xffde92,9.55,y+(v<0?h/2:0)+3.43,z+v,0.43,0.39,0.43)
      }
    }
  }
}

export function interior(k,index,b,i) {
  const y=b.levels[i], z=b.z, h=b.levels[i+1]-y
  const name=b.names[i], id=b.id+'-'+(i+1)
  const tone=['Bath chamber','Command office','Courtroom'].includes(name)?0x953d43:jade
  const {box,post,part,ball}=k
  function solid(c,x,v,w,d,a,base=0) {
    index.add(id+'-fixture',x,z+v,w,d,y+base+a,a+base,0,true)
    box(c,x,y+base+a/2,z+v,w,a,d)
  }
  for(const s of [-1,1]){
    for(const v of [-6,-2,2,6]) {
      const x=s>0?6.44:-12.39
      box(tone,x,y+2.92,z+v,0.16,4.95,3.29)
      for(const t of [-1,1]) box(gold,x-s*0.1,y+2.92,z+v+1.48*t,0.07,4.86,0.055)
      box(cream,x-s*0.11,y+0.48,z+v,0.19,0.21,3.51)
    }
    for(const x of [-10,-6,-2,2]) {
      const v=z+8.31*s
      if(s===1) box(0x61829a,x,y+3.05,v,2.53,4.23,0.12)
      for(const u of [-1,0,1]) box(cream,x+1.24*u,y+3.05,v-0.11*s,0.1,4.45,0.18)
      for(const a of [1,3.55,5.13]) box(cream,x,y+a,v-0.11*s,2.71,0.12,0.15)
    }
  }
  for(let v=-8;v<=8;v++) box(cool,-3,y+0.004,z+v,19.2,0.008,0.024)
  for(let x=-12;x<=6;x++) box(cool,x,y+0.004,z,0.024,0.008,17.1)
  for(const v of [-5,0,5]) {
    post(iron,-3,y+h-1.02,z+v,0.081,2.04,0.081)
    post(gold,-3,y+h-2,z+v,1.68,0.11,1.68)
    for(let n=0;n<6;n++) part('glass',0xffd67e,-3+0.69*Math.sin(n*Math.PI/3),y+h-2.28,z+v+0.69*Math.cos(n*Math.PI/3),0.23,0.49,0.23)
  }
  function table(x,v,w,d) {
    solid(oak,x,v,w,d,0.19,1)
    for(const s of [-1,1]) for(const t of [-1,1])
      post(oak,x+s*(w/2-0.15),y+0.5,z+v+t*(d/2-0.15),0.17,1,0.17)
    box(0xffecc9,x,y+1.2,z+v,1.27,0.02,0.72,0.17)
  }
  if(name==='Courtroom'||name==='Command office'||name==='Judicial offices') {
    box(tone,-3,y+0.021,z,4.4,0.032,14)
    table(-3,-4.8,8,1.85)
    for(const s of [-1,1]) for(let n=0;n<(name==='Courtroom'?4:2);n++) {
      const x=-3+s*4.8,v=0.6+n*1.65
      solid(oak,x,v,4.1,0.69,0.56)
      box(tone,x,y+0.83,z+v+0.28,4.1,0.64,0.15)
    }
    for(const s of [-1,1]) box(tone,-3+s*2.73,y+3.01,z-7.96,1.19,5.9,0.17)
  } else if(name==='Bath chamber') {
    post(cream,-7.4,y+0.42,z,6.4,0.84,6.4)
    post(0x58bccd,-7.4,y+0.85,z,5.91,0.04,5.91)
    for(let n=0;n<28;n++) {
      const a=n*Math.PI/14
      index.add('bath',-7.4+2.98*Math.cos(a),z+2.98*Math.sin(a),0.78,0.78,y+1,1,0,true)
      ball(0xe0baba,-7.4+3.08*Math.cos(a),y+0.92,z+3.08*Math.sin(a),0.57,0.3,0.57)
    }
    for(const v of [-5,5]) {
      solid(0xcea99b,-2.4,v,0.31,6.7,h)
      solid(oak,4.9,v,1.4,1.65,0.84)
      for(let n=0;n<5;n++) post(jade,4.9,y+1.29,z+v-0.6+n*0.3,0.27,0.9,0.27)
    }
    for(let j=0;j<6;j++) box(0x984738,1,y+0.016,z-5+j*2,5.6,0.03,1.94)
  } else if(name==='Combat hall') {
    for(const v of [-5.1,5.1]) {
      solid(cool,-3,v,0.47,6.2,h)
      for(const x of [-10.9,-5,0,4.9]){
        const c=x< -3 ? cool : oak
        solid(c,x,v,0.86,0.86,h)
        for(const a of [0.36,h-0.36]) box(gold,x,y+a,z+v,1.05,0.22,1.05)
        if(x>0) part('glass',0xffac51,x,y+2.6,z+v-Math.sign(v)*0.57,0.31,0.8,0.32)
      }
    }
    for(let j=0;j<18;j++) box(j%2?oak:0x805437,1.7,y+0.012,z-7.65+j*0.9,8.8,0.023,0.89)
    for(const x of [-11.7,-3.8]) box(iron,x,y+0.01,z,0.18,0.019,16)
    for(const s of [-1,1]) box(gold,-7.75,y+0.012,z+6*s,7.78,0.023,0.16)
  } else if(name==='Cells'||name==='Holding rooms') {
    for(let n=0;n<3;n++) {
      const v=-5+n*5
      solid(cool,-9,v-2.5,6,0.28,4.6)
      for(let j=0;j<11;j++) post(iron,-6,y+2.3,z+v-2.3+j*0.45,0.085,4.6,0.085)
      index.add('bars',-6,z+v,0.14,4.96,y+4.6,4.6,0,true)
      box(oak,-9,y+0.44,z+v,2.8,0.21,1.18)
    }
  } else if(name==='Galley') {
    for(let j=0;j<5;j++) {
      solid(0x6a7580,-10,-5+j*2.55,2.4,2.48,1.08)
      post(iron,-10,y+1.21,z-5+j*2.55,1.2,0.24,1.2)
      post(0xb6b5ae,-10,y+1.58,z-5+j*2.55,1,0.55,1)
    }
    table(-2,0,3,8)
  } else if(name==='Archives') {
    for(let n=0;n<4;n++) {
      const x=-10+n*4.1
      solid(oak,x,0,1.07,10,3.81)
      for(let j=0;j<6;j++) box(0xc09357,x,y+0.31+j*0.59,z,1.29,0.09,10.1)
    }
  } else if(name==='Briefing room'||name==='Bridge watch') {
    table(-3,0,5.2,9.6)
    for(const s of [-1,1]) for(let j=-2;j<=2;j++) solid(tone,-3+s*3.31,j*1.87,0.85,0.85,0.65)
  } else {
    for(const s of [-1,1]) for(const v of [-5,0,5]) {
      const x=-3+s*6.19
      post(cream,x,y+h/2,z+v,0.98,h,0.98)
      index.add('colonnade',x,z+v,1.36,1.36,y+h,h,0,true)
      for(const a of [0.42,h-0.43]) post(gold,x,y+a,z+v,1.4,0.32,1.4)
    }
  }
}
