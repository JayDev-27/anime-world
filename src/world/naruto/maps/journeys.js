import {region} from '../../province.js'
import {province} from '../../province-plan.js'
import {smooth,noise} from '../../../shared/terrain-math.js'
import {ridges,mountainStone} from '../../orography.js'
import {weatherBands} from '../../weather-bands.js'
import {people} from '../character/outer.js'
import {height,topRiver,valley} from './outer/valley.js'
import { rainSurfaces, rainSky } from './rain/storm.js'
import { rainBed, rainWeight, rainStops, rainDistricts, districtMap } from './rain/network.js'
import {rain,portBed} from './outer/rain.js'
import {mist,shore} from './outer/mist.js'
import {basin,water,mountain} from './outer/myoboku.js'

const {abs,hypot,max}=Math
const peaks=ridges([
 [-354,194,87,112,84],[-98,167,86,138,90],[-186,18,113,104,71],
 [-360,-111,98,153,93],[-227,-367,88,114,90],[-146,-336,68,117,120],[-94,-185,82,106,84],
 [120,-344,78,78,83],[209,-344,99,68,54],[314,-355,62,77,88],[35,-201,65,124,96],
 [65,-94,52,74,68],[329,-102,53,74,73],[395,-222,71,143,81],[41,-381,64,49,65],
 [43,50,153,73,30],[-86,335,53,62,33],[51,338,68,103,39]
])
const soil=mountainStone(155,0x527650,0xd3ebe0)
const fogWeight=(x,z)=>1-smooth(max(abs(x-220),abs(z+220)),106,206)
const toadWeight=(x,z)=>1-smooth(hypot(x+220,z+220),71,169)
const climateBands=weatherBands([
 {weight:rainWeight,paint:rainSky,sky:0x393553,haze:0x666784,clouds:0x727293,sun:0xa4bace,power:.45,ambient:.84,density:.0067},
 {weight:fogWeight,sky:0x8c9daf,haze:0xc5d8df,clouds:0xdfe6eb,sun:0xdbefff,power:.78,density:.0062},
 {weight:toadWeight,sky:0x80bfab,haze:0xffe069,clouds:0xe4ffc5,sun:0xffda92,power:1.16,density:.0049},
])
const p=province({
 seed:433,rough:16,fieldColor:0x668d45,climate:(x,z)=>rainWeight(x,z)>.28?null:x<0&&z>0?'oak':'willow',
 pads:[[-220,209,2.27,142,0x6f8746],[220,220,4,131,0x536372],[220,-220,3,112,0x769976],[-220,-220,14,84,0xcbaa58]],
 trails:[[-220,350,-220,261],[-239,-198,-239,-245],[-220,-174,-220,-208],[220,-154,220,-268],[220,323,220,170]],
 excavate:(x,z,h)=>basin(x,z,height(x,z,peaks(x,z,h))),
 coastline:(x,z,h)=>rainBed(x,z,portBed(x,z,shore(x,z,h))),
 tint:(c,x,z,y,slope)=>{
    const crag=smooth(slope,.39,1.51)
    soil(c,x,z,y)
    if(toadWeight(x,z)>.34)c.lerp({r:.7,g:.39,b:.09},crag)
    else c.lerp({r:.126,g:.164,b:.133},crag*(.68+noise(x*.049,z*.071)*.27))
    if(rainWeight(x,z)>.31)return 0
    return 1
 }
})
valley(p)
mountain(p)
mist(p)
rain(p,rainWeight)
rainDistricts(p)
p.forest(1420)
export const stops=[
 ['valley','Valley of the End',-221,283,-.044,-.372],
 ['crossing','Twin Sentinels',-222.6,243,0,-.38],
 ['fall','Beneath the Cascade',-217,161,Math.PI,-.16],
 ['source','Upper River',-219.2,116,3.12,.174],
 ['crest','West Sentinel',-252.64,198,-Math.PI/2,.176,61.39],
 ['rain','Hidden Rain Village',219.1,287,-.035,-.28],
 ['market','Rain • Pipe Street',223.1,235,.086,-.363,4.03],
 ['pump','Rain • Pressure Hall',220,169.32,-.035,-.18,4],
 ['skywalk','Rain • East Walkway',215,234.41,-Math.PI/2,-.219,18.1],
 ['quay','Rain • South Harbour',219,301.4,-2.77,.12],
 ['packet','Rain • Mail Jetty',230.4,338,.36,-.265,.27],
 ...rainStops,
 ['myoboku','Mount Myōboku',-220,-188,0,-.17],
 ['oil','Myōboku • Golden Pool',-218,-216,.03,-.164],
 ['toads','Myōboku • Stone Choir',-228,-202,1.96,-.062],
 ['temple','Myōboku • Sage Hall',-220,-265,0,-.087,14.06],
 ['mist','Hidden Mist Village',222,-162,.065,-.206],
 ['hall','Mist • Council Hall',220,-207,0,-.215,3],
 ['garden','Mist • Roof Garden',220,-224,Math.PI,.235,37.465],
 ['piers','Mist • Harbour Steps',220,-150,-3.01,.267],
 ['west-pier','Mist • Tea Ship',200.18,-130,1.53,-.127,.25],
]
export const world=region(p,{id:'leaf',realm:'naruto',number:'01',title:'Shinobi Lands',
 portal:{x:-220,z:314,yaw:Math.PI},sky:0x4e9fde,fog:0xb5d4de,density:.0034,power:2.17,
 musicAt:({x,z},previous)=>rainWeight(x,z)>(previous==='rain'?.35:.65)?'rain':'leaf',
 drawMap:districtMap(p),climateBands,surfaces:rainSurfaces,people,stops,water:(x,z)=>max(topRiver(x,z),water(x,z)),
 links:[[-224.52,276,'Follow the canal to Rain','rain'],[215,277,'Follow the gorge road','valley'],
 [-215.52,276,'Climb to Mount Myōboku','myoboku'],[-224,-190,'Return to the valley','valley'],
 [225,277,'Take the mail boat to Mist','mist'],[224.6,-154,'Sail to Rain','rain'],
 [215,-154,'Cross to Mount Myōboku','myoboku'],[-216,-190,'Descend to the harbour','mist']]
})

