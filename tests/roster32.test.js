import test from 'node:test';
import assert from 'node:assert/strict';
import { characters, characterById } from '../src/data/characters.js';
import { interactions } from '../src/data/interactions.js';
import { validateRoster, validateInteractions } from '../src/data/validateRoster.js';
import { BattleEngine } from '../src/systems/BattleEngine.js';
import { DraftSystem } from '../src/systems/DraftSystem.js';
import { SeriesSystem } from '../src/systems/SeriesSystem.js';
import { setResource, changeResource } from '../src/systems/ResourceSystem.js';
import { updateUltimateCharge } from '../src/systems/UltimateSystem.js';
import { shouldUseUltimate, ultimateScore } from '../src/ai/UltimateAI.js';
import { dispatchPassive } from '../src/systems/PassiveSystem.js';
import { updateSummons } from '../src/systems/SummonSystem.js';

const expected=['faker','bin','chovy','knight','369','jackeylove','zmjjkk','danking','uzi','theshy','sakiko','anon','tomori','mutsumi','gojo','chunli','jamie','akuma','mai','kurumi','taffy','jibo','dafeiyu','machikane','teio','peashooter','sunflower','cherry','jerry','doraemon','tom','kirby'];
function arena(id='faker',options={}){
  const rest=expected.filter(x=>x!==id);
  return new BattleEngine({teams:{blue:[id,...rest.slice(0,4)],red:rest.slice(4,9)},seed:123,maxTicks:1200,...options});
}
function ready(engine,actor){
  for(const [key,spec] of Object.entries(actor.definition.resources))setResource(engine,actor,key,spec.max);
  actor.energy=actor.maxEnergy;actor.readySinceTick=0;actor.cooldowns.ultimate=0;
}

test('exact 32 roster is valid, can enter BP and generates independent battle state',()=>{
  assert.deepEqual([...characters.map(c=>c.id)].sort(),[...expected].sort());assert.equal(validateRoster(characters),true);
  assert.equal(validateInteractions(interactions,characters),true);
  for(const c of characters){
    const draft=new DraftSystem(1);assert.ok(draft.available.includes(c.id));
    const e=arena(c.id),u=e.state.characters[0];assert.equal(u.definitionId,c.id);assert.equal(u.hp,c.stats.hp);
    assert.notEqual(u.specialResource,c.resources);assert.equal(u.isAlive,true);
  }
});

test('every active skill and ultimate executes real effects with its own AI configuration',()=>{
  const scores=new Set();
  for(const c of characters){
    const e=arena(c.id);e.initialize();const actor=e.state.characters[0];
    for(const u of e.state.characters){u.hp=u.maxHp*.3;u.energy=u.maxEnergy*.5;u.nextActionTick=9999;}
    if(c.skill.target==='dead_ally'||c.ultimate.target==='dead_ally')e.processDeath(e.state.characters[1],null);
    actor.hp=actor.maxHp*.1;actor.cooldowns.skill=0;
    const skillStart=e.events.length;
    assert.equal(e.performSkill(actor),true,c.id+' skill');
    assert.ok(e.events.slice(skillStart).some(x=>x.type==='skill_cast'&&x.data.skillId===c.skill.id),c.id+' skill event');
    assert.ok(e.events.slice(skillStart).some(x=>!['skill_cast','passive_trigger'].includes(x.type)),c.id+' real skill effect');
    if(!actor.isAlive){actor.isAlive=true;actor.hp=actor.maxHp*.1;actor.deathProcessed=false;}
    if(c.ultimate.target==='dead_ally'&&!e.selectTargets(actor,'dead_ally').length){const ally=e.state.characters[2];e.processDeath(ally,null);}
    ready(e,actor);
    const targets=e.selectTargets(actor,c.ultimate.ai.targetPreference);
    scores.add(ultimateScore(e,actor,targets));
    // A ready emergency fixture or the configured maximum holding window must release.
    e.state.tick=Math.max(1000,c.ultimate.ai.maxHoldTicks+1);
    assert.equal(shouldUseUltimate(e,actor,targets),true,c.id+' AI release');
    const start=e.events.length;
    assert.equal(e.performUltimate(actor,targets),true,c.id+' ultimate');
    assert.ok(e.events.slice(start).some(x=>x.type==='ultimate_cast'&&x.data.ultimateId===c.ultimate.id));
    assert.ok(e.events.slice(start).some(x=>!['ultimate_cast','passive_trigger'].includes(x.type)),c.id+' real ultimate effect');
    assert.equal(actor.statistics.ultimatesUsed,1);assert.ok(actor.cooldowns.ultimate>0,c.id+' cooldown set');assert.equal(e.performUltimate(actor,targets),false,c.id+' no duplicate cast');
  }
  assert.ok(scores.size>16,'AI scores must differ across character configurations');
});

test('all declared resources clamp at both bounds, emit events and reset each BO3 round',()=>{
  for(const c of characters){
    const e=arena(c.id),u=e.state.characters[0];
    for(const [key,spec] of Object.entries(c.resources)){
      changeResource(e,u,key,99999);assert.equal(u.specialResource[key],spec.max);
      changeResource(e,u,key,-99999);assert.equal(u.specialResource[key],0);
      assert.ok(e.events.some(x=>x.type==='resource_change'&&x.data.resource===key));
    }
    const series=new SeriesSystem(e.teams,1,3);series.record({id:'first',winner:'blue'});
    series.acceptDraft({complete:true,teams:e.teams});
    const next=new BattleEngine(series.battleOptions()).state.characters[0];
    for(const [key,spec] of Object.entries(c.resources))assert.equal(next.specialResource[key],spec.initial);
    assert.equal(next.reviveCount,0);assert.deepEqual(next.passiveState,{});
  }
});

test('all nine charge routes still accumulate through their own trigger',()=>{
  const covered=new Set();
  for(const c of characters){
    const e=arena(c.id),actor=e.state.characters[0],target=e.state.characters[5],route=c.ultimate.chargeType;
    covered.add(route);actor.energy=0;
    if(route==='resource'){
      for(let i=0;i<100&&actor.energy<actor.maxEnergy;i++){
        e.state.tick+=10;actor.cooldowns.skill=0;e.performSkill(actor);dispatchPassive(e,'afterAction',actor,{succeeded:true});dispatchPassive(e,'tick',actor);
        if(!target.isAlive){target.isAlive=true;target.deathProcessed=false;target.hp=target.maxHp;}
      }
    } else if(['time','low_hp','comeback'].includes(route)){
      actor.hp=actor.maxHp*.2;
      for(let i=0;i<1000&&actor.energy<actor.maxEnergy;i++){e.state.tick++;updateUltimateCharge(e,actor);}
    } else if(route==='damage_dealt')e.applyDamage(target,1000,actor,{canCrit:false});
    else if(route==='damage_taken')e.applyDamage(actor,1000,target,{canCrit:false});
    else if(route==='kill')e.applyDamage(target,999999,actor,{canCrit:false,trueDamage:true});
    else if(route==='ally_event'||route==='combo'){
      // Combo charge requires an actual active synergy and a teammate skill.
      if(route==='combo')e.state.activeSynergies[actor.team].push({id:'charge-fixture',effect:{stat:'atk',value:0}});
      for(let i=0;i<12;i++){const ally=e.state.characters[1];ally.cooldowns.skill=0;e.performSkill(ally);}
    }
    assert.ok(actor.energy>=actor.maxEnergy,c.id+' natural '+route+' charge');
  }
  assert.equal(covered.size,9);
});

test('revive restores one life, dead units do not act, and self-destruct resolves once',()=>{
  const e=arena('doraemon'),[actor,ally]=e.state.characters;const enemy=e.state.characters[5];
  e.processDeath(ally,enemy);const before=e.events.length;
  assert.equal(e.performSkill(ally),false);assert.equal(e.performAttack(ally),false);assert.equal(e.performUltimate(ally,[enemy]),false);assert.equal(e.events.length,before);
  e.executeEffect(actor,{type:'revive',target:'selected',hpRatio:.35,maxPerTarget:1},[ally]);
  assert.equal(ally.isAlive,true);assert.equal(ally.hp,ally.maxHp*.35);assert.equal(ally.nextActionTick,e.state.tick+1);
  e.processDeath(ally,enemy);e.executeEffect(actor,{type:'revive',target:'selected',hpRatio:.35,maxPerTarget:1},[ally]);assert.equal(ally.isAlive,false);
  const bomb=arena('cherry'),b=bomb.state.characters[0];
  const victims=bomb.state.characters.filter(u=>u.team!==b.team);const hps=victims.map(u=>u.hp);
  bomb.executeEffect(b,{type:'self_destruct',target:'all_enemies',multiplier:2},victims);
  assert.equal(b.isAlive,false);assert.ok(victims.every((u,i)=>u.hp<hps[i]));
  const n=bomb.events.length;bomb.executeEffect(b,{type:'self_destruct',target:'all_enemies',multiplier:2},victims);assert.equal(bomb.events.length,n);
});

test('summons are bounded helpers, deal damage, expire and disappear with their owner',()=>{
  const e=arena('peashooter'),owner=e.state.characters[0];const effect={type:'summon',target:'self',name:'测试豌豆',count:3,duration:5,interval:1,multiplier:.5};
  e.executeEffect(owner,effect,[owner]);e.executeEffect(owner,effect,[owner]);assert.equal(e.state.summons.length,3);assert.equal(e.state.characters.length,10);
  e.state.tick=10;updateSummons(e);assert.ok(e.events.some(x=>x.type==='summon_attack'));assert.ok(e.events.some(x=>x.type==='damage'));
  e.state.tick=50;updateSummons(e);assert.equal(e.state.summons.length,0);
  e.executeEffect(owner,effect,[owner]);e.processDeath(owner,null);assert.equal(e.state.summons.length,0);
});

test('all 18 interactions have actual effects, unique IDs, battle and series caps, no recursion',()=>{
  const ids=new Set();
  for(const interaction of interactions){
    const opponent=expected.find(id=>!interaction.participants.includes(id));
    const options={teams:{blue:interaction.participants,red:[opponent]},seed:12,maxTicks:5};
    const e=new BattleEngine(options);
    for(const u of e.state.characters){u.hp=u.maxHp*.25;u.energy=0;}
    const actor=e.state.characters.find(u=>u.definitionId===(interaction.actor||interaction.participants[0]));
    const context={team:'blue',allowDeadParticipants:true,synergy:{id:interaction.synergy}};
    for(let i=0;i<30;i++){e.state.tick+=1000;e.triggerInteractions(interaction.trigger,actor,context);}
    const triggers=e.events.filter(x=>x.type==='interaction_trigger'&&x.data.eventId===interaction.eventId);
    assert.equal(triggers.length,interaction.maxPerBattle,interaction.id+' cap');ids.add(triggers[0].data.eventId);
    assert.ok(e.events.some(x=>!['interaction_trigger','special_dialogue'].includes(x.type)),interaction.id+' real effect');
    assert.ok(e.events.length<500,interaction.id+' bounded events');
    const capped=new BattleEngine({...options,seriesInteractionCounts:{[interaction.id]:interaction.maxPerSeries}});
    capped.triggerInteractions(interaction.trigger,capped.state.characters[0],context);
    assert.equal(capped.events.some(x=>x.type==='interaction_trigger'&&x.data.eventId===interaction.eventId),false);
  }
  assert.equal(ids.size,18);
});

test('mark, confuse, energy theft and copied skills affect battle state without recursion',()=>{
  const e=arena('kirby'),actor=e.state.characters[0],target=e.state.characters[5];
  e.executeEffect(actor,{type:'mark',target:'selected',mark:'测试标记',stacks:1,max:2,duration:5,damageBonus:.1},[target]);
  assert.ok(target.statusEffects.some(s=>s.type==='mark'));
  e.executeEffect(actor,{type:'confuse',target:'selected',duration:5},[target]);
  assert.equal(e.selectTargets(target,'highest_atk')[0].team,target.team);
  target.energy=target.maxEnergy;actor.energy=0;e.executeEffect(actor,{type:'steal_energy',target:'selected',amount:25},[target]);
  assert.equal(target.energy,target.maxEnergy*.75);assert.equal(actor.energy,actor.maxEnergy*.25);
  const before=e.events.length;e.executeEffect(actor,{type:'copy_skill',target:'selected',multiplier:.8},[target]);
  assert.ok(e.events.slice(before).some(x=>x.type==='skill_copy'));assert.ok(e.events.length-before<30);
});


test('initial resource charge and revived resource charge stay synchronized',()=>{
  const e=arena('jibo'),u=e.state.characters[0],healer=e.state.characters[1];
  assert.equal(u.specialResource.orbs,1);assert.equal(u.energy,1);
  setResource(e,u,'orbs',3);e.processDeath(u,null);
  e.executeEffect(healer,{type:'revive',target:'selected',hpRatio:.3},[u]);
  assert.equal(u.specialResource.orbs,1);assert.equal(u.energy,1);
  e.grantEnergyPercent(u,25);assert.equal(u.specialResource.orbs,1.75);assert.equal(u.energy,1.75);
});

test('energy theft transfers only available capacity and copies scale potency',()=>{
  const e=new BattleEngine({teams:{blue:['kirby'],red:['faker','tom']},seed:123}),a=e.state.characters[0],t=e.state.characters[1];
  a.energy=a.maxEnergy;t.energy=t.maxEnergy;
  e.executeEffect(a,{type:'steal_energy',target:'selected',amount:25},[t]);assert.equal(t.energy,t.maxEnergy);
  setResource(e,a,'stars',3);e.executeEffect(a,{type:'steal_energy',target:'selected',amount:50},[t]);
  assert.equal(t.energy,t.maxEnergy*.75);assert.equal(a.energy,a.maxEnergy);assert.equal(a.specialResource.stars,4);
  const enemy=e.state.characters[5];
  e.executeEffect(a,{type:'copy_skill',target:'selected',multiplier:.8},[t]);
  const debuff=e.events.find(x=>x.type==='debuff'&&x.actorId===a.instanceId);
  assert.ok(Math.abs(debuff.data.value-(-.128))<1e-8);
  assert.ok(e.events.some(x=>x.type==='mark'&&x.actorId===a.instanceId));
});

test('interaction kills queue a different bounded ally-death interaction',()=>{
  const e=new BattleEngine({teams:{blue:['faker','knight'],red:['theshy','369']},seed:12});e.initialize();
  const victim=e.state.characters[2];victim.hp=1;
  e.triggerInteractions('on_ultimate_used',e.state.characters[0]);
  const ids=e.events.filter(x=>x.type==='interaction_trigger').map(x=>x.data.eventId);
  assert.ok(ids.includes('interaction_marked_combo'));assert.ok(ids.includes('interaction_top_lane_ecology'));
  assert.equal(new Set(ids).size,ids.length);assert.ok(e.state.characters[3].shield>0);
});

test('newest taunt replaces its source',()=>{
  const e=arena('369'),a=e.state.characters[0],b=e.state.characters[1],t=e.state.characters[5];
  e.executeEffect(a,{type:'taunt',target:'selected',duration:3},[t]);
  e.executeEffect(b,{type:'taunt',target:'selected',duration:1},[t]);
  assert.equal(t.statusEffects.find(s=>s.type==='taunted').sourceId,b.instanceId);
  assert.equal(e.selectTargets(t,'highest_atk')[0],b);
});
