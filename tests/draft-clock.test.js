import test from 'node:test';
import assert from 'node:assert/strict';
import { DraftClock } from '../src/presentation/DraftClock.js';
import { DraftSystem } from '../src/systems/DraftSystem.js';

test('deadline uses elapsed time and expires only once per turn',()=>{
  const clock=new DraftClock();clock.reset(0,100,30000);
  assert.equal(clock.remaining(20100),10000);
  assert.equal(clock.expire(0,30099),false);
  assert.equal(clock.expire(0,30100),true);
  assert.equal(clock.expire(0,90000),false);
});
test('modal or hidden tab suspension preserves remaining decision time',()=>{
  const clock=new DraftClock();clock.reset(0,0,30000);clock.pause(5000);
  assert.equal(clock.remaining(60000),25000);assert.equal(clock.expire(0,60000),false);
  clock.pause(60000);clock.resume(65000);
  assert.equal(clock.remaining(65000),25000);assert.equal(clock.remaining(70000),20000);
});
test('a stale turn timeout cannot lock the next turn',()=>{
  const clock=new DraftClock();clock.reset(0,0);clock.reset(1,10000);
  assert.equal(clock.expire(0,90000),false);assert.equal(clock.expire(1,40000),true);
});
test('timeout fallback retains legal unique picks and unchanged seeded AI order',()=>{
  const timed=new DraftSystem(20261130),reference=new DraftSystem(20261130),clock=new DraftClock();
  while(!timed.complete){const key=timed.history.length;clock.reset(key,0);assert.equal(clock.expire(key,30000),true);timed.autoTurn();assert.equal(clock.expire(key,30000),false);}
  while(!reference.complete)reference.autoTurn();
  assert.deepEqual(timed.history,reference.history);
  assert.equal(timed.teams.blue.length,5);assert.equal(timed.teams.red.length,5);
  assert.equal(timed.bans.blue.length,4);assert.equal(timed.bans.red.length,4);
  assert.equal(new Set(timed.history.map(h=>h.id)).size,18);
});
