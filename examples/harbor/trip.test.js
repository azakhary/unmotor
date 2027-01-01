import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, validate, step, restore } from './trip.js'
import route from './route.json' with { type:'json' }
const play=(...actions)=>actions.reduce((s,a)=>step(s,a,route), fresh())
test('route is usable',()=>validate(route))
test('bad routes are rejected',()=>{
  for (const patch of [{fare:0},{fare:13},{crossingMs:-2},{piers:['A','A']}])
    assert.throws(()=>validate({...route,...patch}))
})
test('cannot leave without a ticket',()=>assert.deepEqual(play('depart'),fresh()))
test('buying twice charges once',()=>assert.equal(play('buy','buy').coins,12-route.fare))
test('pending tickets survive reload',()=>{
  const s=play('buy')
  assert.deepEqual(restore(JSON.stringify(s),route),s)
})
test('departure consumes exactly one ticket and arrival is idempotent',()=>{
  assert.deepEqual(play('buy','depart','depart','buy','arrive','arrive'),
    {...fresh(),coins:12-route.fare,pier:1})
})
test('an interrupted trip completes once, even with a boat swap',()=>{
  const recovered=restore(JSON.stringify(play('buy','depart','swap')),route)
  assert.deepEqual(recovered,{...fresh(),boat:1,pier:1,coins:12-route.fare})
  assert.deepEqual(restore(JSON.stringify(recovered),route),recovered)
})
test('round trips never overdraw',()=>{
  let s=fresh()
  for(let i=0;i<20;i++) for(const a of ['buy','depart','arrive']) s=step(s,a,route)
  assert.equal(s.coins,12%route.fare)
  assert.equal(s.pier,Math.floor(12/route.fare)%2)
})
test('malformed save gets an explicit error',()=>assert.throws(()=>restore('{}',route)))
import {challenge,outcome} from './challenge.js'
test('challenge has a feasible goal, a deadline and a fresh restart',()=>{
  const run=challenge(route,0)
  assert.ok(run.goal*route.fare<=12)
  assert.equal(outcome(run,run.end-1),'playing')
  assert.equal(outcome(run,run.end),'lost')
  assert.equal(outcome({...run,delivered:run.goal},run.end+500),'won')
  assert.equal(challenge(route,50).delivered,0)
})
