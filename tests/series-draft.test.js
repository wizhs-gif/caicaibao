import test from 'node:test';
import assert from 'node:assert/strict';
import { DraftSystem } from '../src/systems/DraftSystem.js';
import { SeriesSystem } from '../src/systems/SeriesSystem.js';
import { characterById } from '../src/data/characters.js';

const names={faker:'吓哭了',bin:'世一上',jamie:'超级爆爆回',sakiko:'为什么要演奏春日影',anon:'爱音唐笑',chovy:'黄金右手',knight:'黄金左手','369':'瓦场悟道',jackeylove:'听见你说',zmjjkk:'酱味大鸡',danking:'我要打上海major！',uzi:'偷奖杯',theshy:'阿一古',tomori:'咕咕嘎嘎',mutsumi:'黄瓜攻击',gojo:'领域展开',chunli:'回旋鹤脚踢',akuma:'一瞬千击',mai:'超级炎炎舞',kurumi:'老实赚钱很枯燥吧',taffy:'关注塔菲谢谢喵',jibo:'我已启动',dafeiyu:'吃白饭',machikane:'曼波曼波',teio:'哈基米'};
const complete=d=>{while(!d.complete)d.autoTurn();return d;};
const row=(id,team,damage=100)=>({instanceId:`${team}_${id}`,definitionId:id,team,statistics:{damageDealt:damage,damageTaken:0,healingDone:0,kills:0,assists:0,ultimateImpact:0}});

test('requested ultimate names are exact and Mai replaces Miku',()=>{
  for(const [id,name] of Object.entries(names))assert.equal(characterById[id]?.ultimate.name,name,id);
  assert.equal(characterById.miku,undefined);
  assert.equal(characterById.mai.name,'不知火舞');
  assert.ok(characterById.mai.skill.effects.some(e=>e.type==='dot'));
});

test('B2 P2 B2 P3 excludes global bans and already selected characters in both ban phases',()=>{
  const d=new DraftSystem(11,{globalBans:['faker','bin'],firstTeam:'red'});
  assert.equal(d.turn.team,'red');
  assert.throws(()=>d.select('faker'),/available/);
  for(let i=0;i<8;i++)d.autoTurn();
  assert.equal(d.turn.type,'ban');
  assert.throws(()=>d.select(d.teams.red[0]),/available/);
  complete(d);
  assert.deepEqual(d.history.map(h=>h.type),[...Array(4).fill('ban'),...Array(4).fill('pick'),...Array(4).fill('ban'),...Array(6).fill('pick')]);
  assert.equal(d.bans.blue.length,4);assert.equal(d.teams.blue.length,5);
  assert.ok(d.history.every(h=>!['faker','bin'].includes(h.id)));
});

test('series bans the best of each side once, requires redraft, preserves score and resets on a new series',()=>{
  const d=complete(new DraftSystem(1));const s=new SeriesSystem(d.teams,1,5);
  const result={id:'one',winner:'blue',characters:[...d.teams.blue.map(id=>row(id,'blue')), ...d.teams.red.map(id=>row(id,'red'))]};
  s.record(result);s.record({...result});
  const best=team=>result.characters.filter(c=>c.team===team).sort((a,b)=>a.instanceId.localeCompare(b.instanceId))[0].definitionId;
  assert.deepEqual(s.globalBans,[best('blue'),best('red')]);
  assert.throws(()=>s.battleOptions(),/draft/i);
  assert.throws(()=>s.acceptDraft(d),/banned/i);
  const next=complete(new DraftSystem(s.draftSeed(),{globalBans:s.globalBans,firstTeam:s.firstTeam}));
  s.acceptDraft(next);
  assert.deepEqual(s.battleOptions().teams,next.teams);assert.deepEqual(s.score,{blue:1,red:0});
  assert.deepEqual(new SeriesSystem(d.teams,1).globalBans,[]);
  s.record({id:'draw',winner:'draw',characters:result.characters});
  assert.equal(s.globalBans.length,2);assert.equal(s.needsDraft,true);
});

test('BO5 can complete all five fresh drafts without exhausting the 32-character pool',()=>{
  const s=new SeriesSystem(complete(new DraftSystem(5)).teams,5,5);
  for(let i=0;i<5;i++){
    if(i)s.acceptDraft(complete(new DraftSystem(s.draftSeed(),{globalBans:s.globalBans,firstTeam:s.firstTeam})));
    const {teams}=s.battleOptions();
    assert.ok([...teams.blue,...teams.red].every(id=>!s.globalBans.includes(id)));
    s.record({id:`round${i}`,winner:i%2?'red':'blue',characters:[...teams.blue.map((id,n)=>row(id,'blue',n*100)),...teams.red.map((id,n)=>row(id,'red',n*100))]});
    assert.equal(s.globalBans.length,(i+1)*2);
  }
  assert.equal(s.finished,true);assert.deepEqual(s.score,{blue:3,red:2});
});
