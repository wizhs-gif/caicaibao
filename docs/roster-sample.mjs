import {characters} from '../src/data/characters.js';
import {interactions} from '../src/data/interactions.js';
import {BattleEngine} from '../src/systems/BattleEngine.js';
import {writeFileSync} from 'node:fs';
const ids=characters.map(c=>c.id), report={matches:[],characters:Object.fromEntries(ids.map(id=>[id,{appearances:0,wins:0,skills:0,ultimates:0,passiveTriggers:0}])),interactions:{},events:{}};
const samples=[];
for(let n=0;n<32;n++)samples.push({blue:Array.from({length:5},(_,i)=>ids[(n+i*3)%32]),red:Array.from({length:5},(_,i)=>ids[(n+1+i*3)%32])});
for(const item of interactions){const rest=ids.filter(id=>!item.participants.includes(id));samples.push({blue:[...item.participants,...rest.slice(0,3)],red:rest.slice(3,8)});}
for(const [n,teams] of samples.entries()){
 const engine=new BattleEngine({teams,seed:`roster-sample-${n}`});
 for(let i=0;i<6000&&!engine.state.finished;i++)engine.step();
 if(!engine.state.finished)throw new Error(`unresolved sample ${n}`);
 const out=engine.output;
 report.matches.push({seed:engine.seed,teams,winner:out.result.winner,duration:out.result.duration,reason:out.result.reason});
 for(const u of engine.state.characters){const row=report.characters[u.definitionId];row.appearances++;if(u.team===out.result.winner)row.wins++;}
 for(const e of out.events){report.events[e.type]=(report.events[e.type]||0)+1;
 const id=engine.state.characters.find(u=>u.instanceId===e.actorId)?.definitionId;
 if(id&&e.type==='skill_cast')report.characters[id].skills++;
 if(id&&e.type==='ultimate_cast')report.characters[id].ultimates++;
 if(id&&e.type==='passive_trigger')report.characters[id].passiveTriggers++;
 if(e.type==='interaction_trigger')report.interactions[e.data.eventId]=(report.interactions[e.data.eventId]||0)+1;
 }
}
report.summary={matches:report.matches.length,minSeconds:Math.min(...report.matches.map(m=>m.duration)),maxSeconds:Math.max(...report.matches.map(m=>m.duration)),allElimination:report.matches.every(m=>['elimination','draw'].includes(m.reason)),missingUltimate:ids.filter(id=>!report.characters[id].ultimates),missingInteraction:interactions.filter(i=>!report.interactions[i.eventId]).map(i=>i.name)};
writeFileSync(new URL('./ROSTER32-SAMPLE.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify(report.summary));
