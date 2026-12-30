import {realms} from './realm-path.js'

// Only these existing realms have an additional province. A place in a
// province is local to that province, even if two stops use the same key.
export const expeditions={
 leaf:['naruto','Shinobi lands'],
 water:['one-piece','Outer islands'],
 swordsmith:['demon-slayer','Lantern trails'],
 clover:['black-clover','Border kingdoms'],
 bleach:['bleach','Spirit realms'],
 jjk:['jujutsu-kaisen','Barrier districts'],
 solo:['solo-leveling','Eternal Rest'],
 dragon:['dragon-ball','Other worlds'],
 titan:['attack-on-titan','Beyond the walls'],
}
export function expeditionPath(id){
 if(Object.hasOwn(expeditions,id))return '../world/'+expeditions[id][0]+'/maps/journeys.js'
}
// Hidden Rain is a direct landing in the same province as the atlas route.
export function provinceFor(id, query) {
 if (id === 'rain') return { parent: 'leaf', stop: 'assembly', title: realms.rain[0] }
 if (inProvince(id, query)) return { parent: id }
}
export function inProvince(id,query){
 if (id === 'leaf' && query?.get('realm') === 'rain') return true
 return !!expeditionPath(id)&&query?.get('journey')==='outer'
}
export function expeditionURL(id,current,slot){
 if(!expeditionPath(id))throw new RangeError('Unknown expedition')
 const query=new URLSearchParams(realms[id][4])
 const back=inProvince(id,current)
 const stop=current.get(back?'return':'stop')
 if(!back)query.set('journey','outer')
 if(stop&&/^[\w-]{1,65}$/.test(stop))query.set(back?'stop':'return',stop)
 query.set('traveler',slot==='female'?'female':'male')
 for(const key of ['backend','measure','tone'])if(current.has(key))query.set(key,current.get(key))
 return '?'+query
}
