import test from 'node:test';
import assert from 'node:assert/strict';
import { EffectManager } from '../src/animations/effectManager.js';
import { CharacterAnimator } from '../src/animations/characterAnimator.js';
import { ParticleSystem } from '../src/animations/particleSystem.js';

function clock() {
  const manager=Object.create(EffectManager.prototype);
  Object.assign(manager,{time:0,speed:1,paused:false,freeze:0,tracks:new Set(),jobs:[],keyed:new Map(),numberLanes:new Map(),reduced:false,focusUntil:0,layer:{replaceChildren(){}},particles:{update(){},clear(){}}});
  return manager;
}
function node(){return {animate(){return{currentTime:0,pause(){},cancel(){this.cancelled=true;}};}};}

test('pause freezes delayed effects and sampling; speed applies to the same clock',()=>{
  const e=clock();let called=0;const track=e.animate(node(),[],{duration:500});e.later(()=>called++,180);
  e.update(100);assert.equal(track.animation.currentTime,100);
  e.paused=true;e.update(100);assert.equal(e.time,100);assert.equal(called,0);
  e.paused=false;e.speed=2;e.update(50);assert.equal(e.time,200);assert.equal(called,1);assert.equal(track.animation.currentTime,200);
});
test('kill freeze is bounded and applies only to the visual clock',()=>{
  const e=clock();e.freeze=80;e.update(50);assert.equal(e.time,0);assert.equal(e.freeze,30);e.update(50);assert.equal(e.time,20);assert.equal(e.freeze,0);
});
test('skip cancels pending releases, animations and transient cleanups',()=>{
  const e=clock();let released=0,cleaned=0;e.later(()=>released++,440);e.animate(node(),[],{duration:500,cleanup:()=>cleaned++});e.clear();e.update(100);
  assert.equal(e.jobs.length,0);assert.equal(e.tracks.size,0);assert.equal(released,0);assert.equal(cleaned,1);
});
test('replacing cinematic release cannot replay the superseded ultimate',()=>{
  const e=clock();const calls=[];e.later(()=>calls.push('solo'),100,'cinematic-release');e.later(()=>calls.push('combo'),150,'cinematic-release');e.update(100);e.update(100);assert.deepEqual(calls,['combo']);
});
test('same battle event is consumed once and alias names use the adapter',()=>{
  const a=Object.create(CharacterAnimator.prototype);a.seen=new Set();a.attackTicks=new Map();a.ultimateTicks=new Map();let attacks=0,ults=0,combos=0;
  a.attack=()=>attacks++;a.ultimate=()=>ults++;a.combo=()=>combos++;
  const event=Object.freeze({id:'1',type:'character_attack',tick:3,actorId:'blue_faker',targetIds:['red_bin'],data:{}});
  a.event(event);a.event(event);assert.equal(attacks,1);
  a.event({id:'2',type:'ultimate_start',data:{}});a.event({id:'3',type:'combo_trigger',data:{}});assert.equal(ults,1);assert.equal(combos,1);
});
test('particle bursts respect the cap and expired particles are removed',()=>{
  const ctx={clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(){}};
  const p=new ParticleSystem({getContext(){return ctx;}},60);p.burst({x:10,y:20},'#fff',200);assert.equal(p.particles.length,60);p.update(1000);p.update(1);assert.equal(p.particles.length,0);
});
