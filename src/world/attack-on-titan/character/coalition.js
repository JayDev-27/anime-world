// Original field costumes for the roles in the owner's continuation. The
// quartermaster tags become the seven release plates on the consoles.
import { sides } from '../../../shared/cast/sculpt.js'
import { belt, collar } from '../../../shared/cast/tailor.js'
import { robe } from '../../../shared/cast/layers.js'
import { hood } from '../../../shared/cast/street.js'

const bone = 0xe7d8b3, slate = 0x253645, cedar = 0x593e35, gold = 0xddad57
const coal = 0x191725, net = 0x421e3c
function captive(tag, stripe) {
  return ({ t, pelvis, ...parts }) => {
    collar(t, stripe, 54, bone)
    belt(pelvis, cedar, gold, 995, 64)
    for (const s of sides) {
      t.tube(cedar, [[s*139,1412,-76],[s*143,1434,24],[s*116,1358,103],[s*75,1154,127],[s*69,1026,116]], 10)
      const a = parts[s<0?'left':'right']
      if (a?.arm) a.arm.loop(stripe,[0,1291,0],57,52,8,'xz')
    }
    t.box(stripe,[76,1304,137],[66,65,13],5)
    for (let j=0;j<tag;j++) t.box(bone,[55+j%3*20,1319-22*Math.floor(j/3),146],[9,13,6],1)
    for (let j=0;j<5;j++) t.ball(cedar,[0,1320-j*55,132],[6,6,5])
  }
}
function mantle(base, band, stone, short = false) {
  return ({ t, skirt, pelvis }) => {
    robe(skirt,base,{gap:.17,opening:.48,hem:short?466:156,radius:292,stripe:band,lining:coal,seam:4,wave:8})
    hood(t,base,coal,null)
    belt(pelvis,coal,band,991,71,167,134)
    for (const s of sides) {
      for (let j=0;j<3;j++) t.tube(j===1?band:base, [
        [s*166,1412-j*18,15],[s*143,1382-j*24,82],[s*84,1346-j*32,144],[0,1311-j*34,154],
      ],j===1?5:12,10)
      t.tube(band, [[s*8,1306,151],[s*47,1191,133],[s*21,1034,136]],3,8)
    }
    t.loop(band,[0,1295,177],39,53,7)
    t.ball(stone,[0,1295,178],[29,42,20])
  }
}

export const coalition = {
  voss: {
    cm:184,build:1.08,skin:0x985c44,hair:0xb3a7a0,part:-59,length:83,
    face:{iris:0xb86e36,tired:true,stubble:true,mouth:41},top:0x203b43,sleeves:0x2e4d4d,pants:slate,
    shoe:0x272235,bootY:481,tucked:458,detail({ t, pelvis, skirt }) {
      collar(t,slate,72,gold)
      belt(pelvis,coal,gold,985,71,176,127)
      robe(skirt,slate,{hem:591,opening:.52,gap:.11,lining:net,radius:226,stripe:gold})
      for(const s of sides) {
        t.ball(0x213240,[s*179,1407,-2],[84,29,81])
        for (let j=0;j<6;j++) {
          const x=s*(135+18*j)
          t.tube(gold,[[x,1411,47],[x,1438,10],[x,1414,-61]],5)
          t.ball(gold,[s*58,1344-j*56,138],[8,8,5])
        }
      }
      t.tube(0x792f4e,[[141,1420,73,38],[85,1323,152,38],[-17,1201,147,38],[-146,1030,72,32]],14,14)
      for (let j=0;j<3;j++) {
        const x=-126+21*j
        t.box([gold,0xe3dbba,0x8f3245][j],[x,1324,119],[20,31,10])
        t.ball(gold,[x,1300,127],[11,11,5])
      }
    },
  },
  bertholdt: {cm:190,hair:0x372b3c,length:57,part:38,skin:0xc99a76,top:0xb0a38a,sleeves:bone,
    pants:slate,face:{tired:true,iris:0x66858c},detail:captive(3,0x734749)},
  pieck: {cm:159,body:'f',hair:0x563343,part:-45,length:344,skin:0xe3aa8d,top:0x728981,
    sleeves:0x949984,pants:slate,face:{tired:true,lashes:true,iris:0x245756},detail:captive(4,0x295453)},
  porco: {cm:174,hair:0x99472c,part:21,length:69,skin:0xd9986f,top:0x544755,sleeves:0x876243,
    pants:coal,build:1.15,face:{iris:0x7198ae,mouth:41},detail:captive(5,0xb46339)},
  lara: {cm:178,body:'f',hair:0x46322f,part:34,length:141,skin:0xb56f57,top:0xeae0c5,sleeves:0xb8bebf,
    pants:0x49383d,face:{iris:0xc79031,lashes:true},detail:captive(6,0x6a3972)},
  zeke: {cm:187,hair:0x795645,length:125,part:67,skin:0xdba17b,top:0x525768,sleeves:0xbdac80,
    pants:coal,build:1.09,face:{iris:0x52797c,tired:true,stubble:true},detail:captive(7,0xa35f44)},
  envy: {cm:176,skin:0xc5b0c9,hair:0x273572,length:172,part:52,top:coal,pants:0x343149,
    sleeves:net,face:{iris:0xb7e066,smile:3},detail:mantle(0x233655,0x79cebb,0x9bff9f,true)},
  pride: {cm:143,skin:0xc38e73,hair:0xd0c4f2,length:146,headSize:1.12,part:-19,top:net,sleeves:coal,
    pants:coal,face:{iris:0xe88793,size:5},detail:mantle(0x381e51,0xa386b5,0xff3366)},
  father: {cm:188,skin:0x9f7052,hair:0x553448,length:89,part:30,build:1.13,top:0x332838,sleeves:0x422f48,
    pants:coal,face:{iris:0xf8b843,stubble:true,tired:true},detail:mantle(0x211d29,gold,0xfd5553)},
}

// Each laboratory's projected bodies are alchemical armour, with open
// joints, an inset core and a distinct headpiece. Human rescues use the cast.
function effigy(plate, circuit, kind) {
  return {
    cm:172, skin:plate, helmet:true, hair:coal, top:plate, pants:coal, sleeves:plate,
    build:kind==='carrier'?1.62:1.32, shoe:plate, headSize:1.12,
    detail({ h,t }) {
      h.loft(plate,[[-125,52,82],[-87,89,114],[49,115,131],[119,72,85],[141,2,4]],14,{folds:6})
      for (const side of sides) {
        h.ball(circuit,[side*45,-7,117],[32,10,13])
        h.tube(plate,[[side*81,47,25,41],[side*161,92,38,23],
          [side*194,kind==='royal'?298:132,61,2]],13,9)
        for (let j=0;j<6;j++) {
          const y=1386-j*56
          t.tube(plate,[[side*216,y,-68,18],[side*172,y,87,34],[side*88,y-31,150,26],[side*8,y-34,146,7]])
        }
      }
      t.loop(coal,[0,1282,157],43,66,12)
      t.ball(circuit,[0,1282,157],[39,54,26])
    },
  }
}
export const constructs = {
  chimera:effigy(0x463858,0xa7ed5e,'envy'), colossal:effigy(0x853942,0xffb46c,'tall'),
  carrier:effigy(0x50444b,0x95dad3,'carrier'), claw:effigy(0x956e51,0xe3bd8c,'jaw'),
  hammer:effigy(0xd3cbc5,0xffc9d9,'hammer'), royal:effigy(0x743e29,0xffde5a,'royal'),
  echo:effigy(0xa58d72,0xff6b33,'replica'), specter:effigy(0x211833,0xf14a8a,'shadow'),
  sentinel:effigy(0x6f3645,0xffd776,'guardian'),
}
