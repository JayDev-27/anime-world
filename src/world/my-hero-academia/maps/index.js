import {region} from '../../province.js'
import {province} from '../../province-plan.js'
import {people} from '../character/residents.js'
import {streets,roads} from './roads.js'
import {campus,housing} from './school.js'
import {musutafu} from './skyline.js'
import {track} from './drills.js'
import {rescue,enclosure} from './rescue.js'
import {facilities,pool,inPool,schoolBasin} from './facilities.js'
import {water,basin} from './weather.js'
import {smooth,lerp} from '../../../shared/terrain-math.js'
export const stops=[
 ['school','U.A. High School',-1.1,58,-.018,-.255],
 ['entrance','Main Gate',-2,102,-.025,-.148],
 ['lift','U.A. • Campus Lift',0,5,0,-.121,3],
 ['class','Classroom 1-A',0,5.52,0,-.052,25],
 ['passage','Sky Corridor',-6.6,8.81,-1.51,.056,25],
 ['door','Classroom Door',-3.08,8.81,0,-.116,25],
 ['roof','East Tower • Roof',18,4,2.27,.19,61.65],
 ['lunch','Cafeteria',-85,11,0,-.032,3.12],
 ['pool','Campus Pool',-90,-48,-.093,.089],
 ['gamma','Ground Gamma',18,-127,0,-.129],
 ['dorm','Heights Alliance',-177,27,-.03,-.247],
 ['track','Athletics Field',-176,-132,0,-.08],
 ['city','Musutafu City',-3,259,-.066,-.145],
 ['concourse','Musutafu Station',0,200,0,-.233],
 ['train','Campus Line',-2,187,.79,.067,13.53],
 ['coast','Seafront Promenade',-18,345,Math.PI,.052],
 ['usj','USJ Training Facility',256,113,0,-.29],
 ['terrace','Rescue Observation Terrace',256,55,0,.034,9],
 ['plaza','Central Rescue Plaza',251,16,-.262,.012],
 ['flood','Flood Zone',273,4,-1.38,-.104],
 ['flume','Rescue Tower',315,-1,2.79,.32,21.34],
 ['fire','Fire Zone',274,-17,-.775,-.154],
 ['burned','Conflagration Street',288.1,-31.05,-.78,.025],
 ['storm','Storm Zone',270,21,-2.505,-.133],
 ['rain','Rain Simulation',281.4,39.62,-2.42,.052],
 ['rock','Landslide Zone',229,-7,1.245,-.173],
 ['mountain','Mountain Zone',251,-20,.536,-.294],
 ['collapse','Collapse Zone',233,29,1.41,-.106]
]
const p=province({seed:489,rough:10,fieldColor:0x749955,pads:[[0,0,3,149],[-91,-73,3,57],[18,-169,3,57],[-176,0,3,67],[-176,-176,3,71,0x579655],[256,0,3,126,0x70a34e],[0,240,3,164,0x83a05b]],
 trails:streets,tint:()=>0,pools:[[basin.x,basin.z,basin.rx,basin.rz],[0,411,279,49]],climate:(x,z)=>z>110&&z<359&&Math.abs(x)<264?null:z< -116?'pine':'oak',
 excavate:schoolBasin,relief:(x,z,y)=>lerp(y,3,1-smooth(Math.max(Math.abs(x)-272,Math.abs(z-40)-318),0,53))})
campus(p);housing(p);track(p.site(-176,-176));rescue(p);musutafu(p);facilities(p);roads(p)
for(const s of [-1,1]){
 p.meadow(s*17,33,6,56,520,[0xff9dac,0xffd050,0xffebc7],1.44)
 p.meadow(-176+11*s,13,10,22,312,[0xffebe8,0xff8ba0])
}
p.forest(435)
export const world=region(p,{id:'academy',realm:'my-hero-academia',number:'15',title:'My Hero Academia',stops,people,
 portal:{x:-47,z:95,yaw:Math.PI/2},sky:0x3887dc,fog:0xbdcde6,density:.00248,
 water:(x,z)=>inPool(x,z)?pool.y:water(x,z),...enclosure(p),
 links:[[0,0,'Take the lift to 1-A','passage',3],[-6,8.74,'Lift to campus','lift',25],[6,8.74,'Continue to the roof','roof',25],[18,.9,'Lift to the corridor','passage',61.65],
 [0,196,'Go up to the station','train'],[0,187,'Return to street level','concourse',13.53],[5,187,'Ride to campus','entrance',13.53],[4,83,'Train to Musutafu','train']]})
