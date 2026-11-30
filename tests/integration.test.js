import test from 'node:test';
import assert from 'node:assert/strict';
import { DraftSystem } from '../src/systems/DraftSystem.js';
import { SeriesSystem } from '../src/systems/SeriesSystem.js';
import { BattleEngine } from '../src/systems/BattleEngine.js';
import { ReplayController } from '../src/presentation/ReplayController.js';
import { battleView, resultView, characterDetail } from '../src/ui/views.js';
import { characters } from '../src/data/characters.js';

test('real draft, simulation, all playback speeds and BO3 finish without mutating battle records',()=>{
  const draft=new DraftSystem(20261130);
  while(!draft.complete)draft.autoTurn();
  const series=new SeriesSystem(draft.teams,20261130);
  for(let attempt=0;attempt<9&&!series.finished;attempt++){
    if(series.needsDraft){const next=new DraftSystem(series.draftSeed(),{globalBans:series.globalBans,firstTeam:series.firstTeam});while(!next.complete)next.autoTurn();series.acceptDraft(next);}
    const recording=new BattleEngine(series.battleOptions({blue:'balanced',red:'offensive'})).run();
    const before=JSON.stringify(recording.result);
    assert.equal((battleView(recording,series,'balanced').match(/class="battle-card /g)||[]).length,10);
    for(const speed of [1,2,4]){
      const events=[];let endings=0;
      const replay=new ReplayController(recording,{onEvent:event=>events.push(event.id),onEnd:()=>endings++});
      replay.setSpeed(speed);replay.play();replay.advance(1000);replay.pause();const tick=replay.tick;replay.advance(1000);assert.equal(replay.tick,tick);
      replay.play();replay.advance(100000);replay.skip();
      assert.equal(endings,1);assert.deepEqual(events,recording.events.map(e=>e.id));assert.equal(JSON.stringify(recording.result),before);
    }
    assert.equal(series.record(recording.result),true);assert.equal(series.record(recording.result),false);
    const html=resultView(recording,series);assert.ok(html.includes('剩余团队生命'));assert.ok(!html.includes('NaN'));assert.ok(!html.includes('undefined'));
  }
  assert.equal(series.finished,true);assert.equal(Math.max(series.score.blue,series.score.red),2);
});
test('all launch characters show their own real passive, skill and ultimate descriptions',()=>{
  for(const c of characters){const html=characterDetail(c.id);assert.ok(html.includes(c.passive.name));assert.ok(html.includes(c.skill.name));assert.ok(html.includes(c.ultimate.name));assert.ok(!html.includes('undefined'));}
});
