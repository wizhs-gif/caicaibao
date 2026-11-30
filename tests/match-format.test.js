import test from 'node:test';
import assert from 'node:assert/strict';
import { SeriesSystem } from '../src/systems/SeriesSystem.js';
import { BattleEngine } from '../src/systems/BattleEngine.js';
import { CommentaryQueue } from '../src/presentation/CommentaryQueue.js';

const teams={blue:['sakiko'],red:['tomori']};
test('BO3 and BO5 finish only at their required wins; draws and repeated results do not score',()=>{
  for(const bestOf of [3,5]){
    const series=new SeriesSystem(teams,7,bestOf);
    const draw={id:'draw',winner:'draw'};series.record(draw);assert.equal(series.round,1);
    for(let win=1;win<=series.winsRequired;win++){
      const result={id:`win${win}`,winner:'blue'};
      assert.equal(series.record(result),true);assert.equal(series.record(result),false);
      assert.equal(series.score.blue,win);assert.equal(series.finished,win===series.winsRequired);
    }
  }
  assert.throws(()=>new SeriesSystem(teams,7,4),RangeError);
});
test('unlimited match crosses 75 seconds and ends by elimination after sustain exhaustion',()=>{
  const engine=new BattleEngine({teams,seed:25,tactics:{blue:'defensive',red:'defensive'}});
  while(engine.state.tick<750&&!engine.state.finished)engine.step();
  assert.equal(engine.state.finished,false);
  // Bound the test harness, never the production match.
  while(engine.state.tick<12000&&!engine.state.finished)engine.step();
  assert.equal(engine.state.finished,true);
  assert.equal(engine.state.result.reason,'elimination');
  assert.ok(engine.events.some(e=>e.type==='sudden_death'));
  assert.ok(engine.state.result.tick>750);
});
test('sudden death waits for a stalemate and scales existing shields, new shields and healing symmetrically',()=>{
  const e=new BattleEngine({teams,seed:11});e.initialize();
  for(const u of e.state.characters){u.hp=100;u.shield=100;}
  e.state.tick=900;e.lastDeathTick=800;e.updateSuddenDeath();assert.equal(e.sustainMultiplier,1);
  e.state.tick=1250;e.updateSuddenDeath();assert.equal(e.sustainMultiplier,.8);
  for(const u of e.state.characters)assert.equal(u.shield,80);
  const u=e.state.characters[0];e.applyHealing(u,100,u);assert.ok(u.hp>100&&u.hp<=200);
  e.state.tick=1850;e.updateSuddenDeath();assert.equal(e.sustainMultiplier,0);
  for(const member of e.state.characters)assert.equal(member.shield,0);
  assert.equal(e.applyHealing(u,100,u),0);
  e.executeEffect(u,{type:'shield',amount:100,target:'selected'},[u]);assert.equal(u.shield,0);
  const count=e.events.filter(row=>row.type==='sudden_death').length;e.updateSuddenDeath();assert.equal(e.events.filter(row=>row.type==='sudden_death').length,count);
});
test('async preparation preserves deterministic output and can be cancelled',async()=>{
  const options={teams:{blue:['faker'],red:['bin']},seed:14,maxTicks:20};
  assert.deepEqual(await new BattleEngine(options).runAsync(),new BattleEngine(options).run());
  const abort=new AbortController();abort.abort();
  await assert.rejects(new BattleEngine(options).runAsync({signal:abort.signal}),{name:'AbortError'});
});
test('commentary gives messages reading time, prioritizes kills and drops old backlog',()=>{
  const shown=[];const q=new CommentaryQueue(row=>shown.push(row.text));
  q.push('大招','ultimate_cast',2);q.push('角色台词','special_dialogue',1);q.push('完成击杀','kill',4);
  q.update(2000);assert.deepEqual(shown,['大招']);q.update(800);assert.deepEqual(shown,['大招','完成击杀']);
  q.finish('蓝方胜利');assert.equal(q.queue.length,0);assert.equal(shown.at(-1),'蓝方胜利');
});
