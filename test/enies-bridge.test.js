import assert from 'node:assert/strict'
import test from 'node:test'
import {bridgeMotion} from '../src/world/one-piece/maps/enies/crossing.js'
test('drawbridge interlocks, moving collision and routes',()=>{
  for(const fps of [20,60,144]) {
    const b=bridgeMotion(), p={x:763,z:-184}
    assert.ok(b.control(p))
    assert.ok(!b.toggle({x:760,z:-204}))
    assert.ok(b.toggle(p))
    for(let i=0;i<2.75*fps;i++) b.tick(1/fps,p)
    assert.ok(Math.abs(b.state.fraction-0.5)<1e-5)
    const a=b.angle()
    assert.ok(b.hit(760,-186-10*Math.cos(a),2.54+10*Math.sin(a)))
    assert.ok(!b.pass(760,-204) && b.pass(782.75,-204))
    assert.ok(!b.toggle(p))
    b.tick(3,p)
    assert.equal(b.state.phase,'raised')
    assert.equal(b.hit(760,-205),false)
    assert.ok(b.toggle(p))
    b.tick(1,{x:760,z:-206})
    assert.equal(b.state.fraction,1)
    b.tick(6,p)
    assert.ok(b.pass(760,-204))
    for(const flag of ['locked','damaged','disabled']){
      b.state[flag]=true
      b.tick(1,p)
      assert.equal(b.state.phase,flag)
      assert.equal(b.toggle(p),false)
      b.state[flag]=false
    }
  }
})
