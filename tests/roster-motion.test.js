import test from 'node:test';
import assert from 'node:assert/strict';
import { profileFor } from '../src/animations/animationPresets.js';
import { CharacterAnimator } from '../src/animations/characterAnimator.js';
import { EffectManager } from '../src/animations/effectManager.js';

function element() {
  const classes=new Set(),children=new Map();
  return {classList:{add(...names){names.forEach(n=>classes.add(n));},remove(...names){names.forEach(n=>classes.delete(n));},contains(n){return classes.has(n);},toggle(n,value){value?classes.add(n):classes.delete(n);}},querySelector(selector){if(!children.has(selector))children.set(selector,{style:{},textContent:''});return children.get(selector);}};
}
function animator() {
  const a=Object.create(CharacterAnimator.prototype),el=element();
  const e=Object.create(EffectManager.prototype);
  Object.assign(e,{time:0,tracks:new Set(),jobs:[],keyed:new Map(),reduced:false,number(){},playEffect(){},label(){},point(){return{x:10,y:10};}});
  Object.assign(a,{effects:e,seen:new Set(),dead:new Set(),lives:new Map(),hitAt:new Map(),featured:new Map(),summons:new Map(),attackTicks:new Map(),skillTicks:new Map(),ultimateTicks:new Map(),units:new Map([['blue_faker',{instanceId:'blue_faker',definitionId:'faker',team:'blue',element:el}]])});
  return {a,e,el};
}

test('character definition overrides legacy profiles and supports wrapped definitions',()=>{
  const definition={id:'faker',color:'#123456',animationProfile:{attack:'projectile',skill:'support',ultimate:'domain',color:'#abcdef'}};
  assert.equal(profileFor(definition).attack,'projectile');
  assert.equal(profileFor({definition}).ultimate,'domain');
  assert.equal(profileFor(definition).color,'#abcdef');
  assert.equal(profileFor({id:'unlisted'}).attack,'dash');
});

test('skill events are animated once and revived target differs from caster',()=>{
  const {a}=animator();let skills=0;const revived=[];
  a.skill=()=>skills++;a.revive=id=>revived.push(id);
  const event={id:'skill1',type:'skill_cast',tick:10,actorId:'blue_faker',targetIds:[],data:{}};
  a.event(event);a.event(event);assert.equal(skills,1);
  a.event({id:'revive1',type:'character_revive',tick:10,actorId:'blue_faker',targetIds:['blue_bin'],data:{}});
  assert.deepEqual(revived,['blue_bin']);
});

test('revive cancels delayed death cleanup and pre-revive hit flashes',()=>{
  const {a,e,el}=animator();let numbers=0;e.number=()=>numbers++;
  a.hit('blue_faker',{amount:100},500);
  e.keyed.set('death:blue_faker',{animation:{cancel(){}},cleanup:()=>el.classList.add('departed')});
  a.dead.add('blue_faker');el.classList.add('eliminated','defeated');
  a.revive('blue_faker',{instant:true});
  for(const job of e.jobs)job.callback();
  assert.equal(numbers,0);assert.equal(a.dead.has('blue_faker'),false);
  assert.equal(el.classList.contains('departed'),false);assert.equal(el.classList.contains('defeated'),false);
  assert.equal(e.keyed.has('death:blue_faker'),false);
});

test('silent final frame restores a revived unit and removes expired summons',()=>{
  const {a,el}=animator();a.dead.add('blue_faker');el.classList.add('departed','eliminated');
  let removed=0;a.summons.set('old',{id:'old',ownerId:'blue_faker',element:{remove(){removed++;}}});
  a.sync({characters:[{instanceId:'blue_faker',definitionId:'faker',hp:50,maxHp:100,energy:0,maxEnergy:100,isAlive:true,specialResource:{}}],summons:[]},{instant:true});
  assert.equal(a.dead.size,0);assert.equal(el.classList.contains('departed'),false);assert.equal(a.summons.size,0);assert.equal(removed,1);
});

test('all semantic motifs render distinct SVG and stay in the existing effect manager',()=>{
  const e=Object.create(EffectManager.prototype),nodes=[];let tracks=0;
  e.node=(className)=>{const n={className,remove(){}};nodes.push(n);return n;};e.animate=()=>tracks++;e.particles={burst(){}};
  for(const type of ['flame','domain','orb','music','explosion','star','solar','portal','rift','laser','barrage','drunken','chase','race','market','support'])assert.equal(e.motif(type,{x:0,y:0}),true);
  assert.equal(tracks,16);assert.equal(new Set(nodes.map(n=>n.innerHTML)).size,16);
  assert.equal(e.motif('unknown',{x:0,y:0}),false);
});
