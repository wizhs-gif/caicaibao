import test from 'node:test';
import assert from 'node:assert/strict';
import { MusicDirector } from '../src/audio/MusicDirector.js';
import { musicManifest, musicCue } from '../src/audio/musicManifest.js';
import { characters } from '../src/data/characters.js';
import { mvpMetrics } from '../src/ui/mvpShowcase.js';

test('all characters have a silent slot and ultimate/MVP resolve the same source', () => {
  for (const c of characters) {
    assert.ok(Object.hasOwn(musicManifest.characters,c.id));
    assert.equal(musicCue('ultimate',c.id),null);
  }
  musicManifest.characters.faker.src='assets/audio/characters/faker.mp3';
  try {
    assert.equal(musicCue('ultimate','faker').src,musicCue('mvp','faker').src);
    assert.equal(musicCue('ultimate','faker').loop,false);
    assert.equal(musicCue('mvp','faker').loop,true);
  } finally { musicManifest.characters.faker.src=null; }
});

test('music lifecycle deduplicates, pauses, limits snippets and stops on navigation', () => {
  const created=[];
  const director=new MusicDirector({
    resolveCue:(kind,id)=>({src:id||kind,volume:.5,loop:kind!=='ultimate',duration:kind==='ultimate'?6:null,startSeconds:0}),
    createAudio:()=>{const audio={paused:true,currentTime:0,duration:60,play(){this.paused=false;return Promise.resolve();},pause(){this.paused=true;},removeAttribute(){this.src='';},load(){}};created.push(audio);return audio;},
  });
  director.setPage('draft'); assert.equal(created[0].paused,false);
  director.setPage('battle'); assert.equal(created[0].paused,true);
  director.ultimate('faker',{tick:10,actorId:'blue_faker'});
  director.ultimate('faker',{tick:10,actorId:'blue_faker'}); assert.equal(created.length,2);
  const audio=created[1]; audio.onloadedmetadata();
  director.pause('playback',true); director.pause('hidden',true); director.pause('playback',false);
  assert.equal(audio.paused,true);
  director.pause('hidden',false); assert.equal(audio.paused,false);
  director.setEnabled(false); assert.equal(audio.paused,true);
  director.setEnabled(true); assert.equal(audio.paused,false);
  audio.currentTime=6;audio.ontimeupdate();assert.equal(director.current,null);
  director.play('mvp','faker');director.setPage('lobby');assert.equal(created[2].paused,true);
});

test('unconfigured themes create no audio and blocked autoplay retries on interaction', async () => {
  const silent=new MusicDirector({createAudio:()=>{throw new Error('must not create');}});
  silent.setPage('draft');silent.ultimate('faker',{tick:1,actorId:'blue_faker'});silent.play('mvp','faker');
  let plays=0;
  const audio={paused:true,play(){plays++;return plays===1?Promise.reject(Object.assign(new Error(),{name:'NotAllowedError'})):Promise.resolve();},pause(){},removeAttribute(){},load(){}};
  const director=new MusicDirector({createAudio:()=>audio,resolveCue:()=>({src:'test.mp3',volume:.5})});
  director.play('bp');await Promise.resolve();director.resume();assert.equal(plays,2);
  audio.onerror();director.resume();assert.equal(plays,2);director.stop();
});

test('MVP metrics use recorded deaths, team shares and series awards without mutating data', () => {
  const unit={instanceId:'blue_faker',definitionId:'faker',team:'blue',statistics:{kills:2,assists:3,damageDealt:200,damageTaken:100}};
  const result={mvp:unit.instanceId,characters:[unit],teams:{blue:{kills:5,damageDealt:500,damageTaken:400}}};
  const recording={result,events:[{type:'character_death',actorId:unit.instanceId}]};
  const original=JSON.stringify(recording);
  const values=mvpMetrics(recording,{history:[result,result]});
  assert.equal(values.deaths,1);assert.equal(values.participation,100);assert.equal(values.damageShare,40);assert.equal(values.tankShare,25);assert.equal(values.awards,2);
  assert.equal(JSON.stringify(recording),original);
  result.teams.blue.kills=0;assert.equal(mvpMetrics(recording,{history:[]}).participation,0);
});
