import assert from 'node:assert/strict'
import test from 'node:test'
import { greenCrown, floret } from '../src/world/naruto/maps/greenery.js'

function inspect(geometry, budget) {
  const {position,normal,blade,color} = geometry.attributes
  const index = geometry.getIndex()
  assert.equal(index.count%3,0)
  assert.ok(index.count/3 <= budget)
  for(const n of index.array) assert.ok(n >= 0 && n < position.count)
  for(const attr of [position,normal,blade,color]){
    assert.equal(attr.count,position.count)
    assert.ok(attr.array.every(Number.isFinite))
  }
  for(let i=0;i<normal.count;i++){
    assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.8)
    assert.ok(blade.getY(i)>=0 && blade.getY(i)<=1)
  }
  geometry.computeBoundingBox()
  const {min,max}=geometry.boundingBox
  assert.ok(min.y>-.08 && max.y>1 && max.y<1.32)
  assert.ok(min.x> -1.21 && min.z> -1.21 && max.x<1.21 && max.z<1.21)
  return blade
}
function buds(g) {
  const {position,blade}=g.attributes
  const points = new Set()
  for(let i=0;i<position.count;i++){
    // A blade tip always follows the base, including on solid distant leaves.
    if (blade.getY(i) !== 1) continue
    points.add([position.getX(i-1),position.getY(i-1),position.getZ(i-1)].join('/'))
  }
  return points
}

for(const shrub of [true,false]) test((shrub?'Shrub':'Street canopy')+' keeps the same buds when the camera changes detail', () => {
  const budgets=shrub?[3200,340]:[8900,1650,610,210]
  let origins
  for(const [level, triangles] of budgets.entries()) {
    const crown = greenCrown(level,shrub)
    const blade = inspect(crown,triangles)
    const tips = buds(crown)
    assert.equal(tips.size,shrub?48:95)
    origins ??= tips
    assert.deepEqual(tips,origins)
    assert.equal(blade.array.some((v,i)=>i%3===2 && v>.5), level===0)
    if(!level){
      assert.ok(crown.boundingBox.min.y<0)
      assert.deepEqual(crown.attributes.position.array,greenCrown(0,shrub).attributes.position.array)
    }
  }
})
test('Planter flowers meet the soil and have five individually cupped petals', () => {
  const flower = floret()
  inspect(flower,120)
  const {position,color} = flower.attributes
  assert.ok(flower.boundingBox.min.y<0)
  assert.ok(flower.boundingBox.max.y<1.04)
  let petalEdges=0
  for(let i=0;i<color.count;i++) if(color.getZ(i)>1.5 && position.getY(i)>.9) petalEdges++
  assert.equal(petalEdges,65)
})
