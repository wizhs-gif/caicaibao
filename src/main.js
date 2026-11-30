import { ArenaBackdrop } from './presentation/ArenaBackdrop.js';
import { characters, characterById } from './data/characters.js';
import { DraftSystem } from './systems/DraftSystem.js';
import { SeriesSystem } from './systems/SeriesSystem.js';
import { BattleEngine } from './systems/BattleEngine.js';
import { ReplayController } from './presentation/ReplayController.js';
import { BattleRenderer } from './presentation/BattleRenderer.js';
import { DraftController } from './presentation/DraftController.js';
import { battleView,characterGrid,characterDetail,filterBar,icon,esc } from './ui/views.js';
import { lobby,modeView,tacticsView,resultView,settingsView } from './ui/broadcastViews.js';
import { getPreferences,setPreference } from './presentation/preferences.js';
import { enterPage,exitPage,clearPageMotion } from './presentation/pageMotion.js';
import { MusicDirector } from './audio/MusicDirector.js';
import { startResultMotion } from './presentation/resultMotion.js';

const main=document.getElementById('main'),modal=document.getElementById('modal');
let page='lobby',seed=20261130,draft=null,series=null,tactic='balanced',draftController=null;
let recording=null,replay=null,renderer=null,animationFrame=0,lastTime=0,toastTimer=0;
let resultRecorded=false,modalResume=false,codexFilter='all',codexSearch='';
let playbackSpeed=0.5,bestOf=3,preparationAbort=null;
const backdrop=new ArenaBackdrop();
const music=new MusicDirector({enabled:getPreferences().music});
let clearResultMotion=()=>{};
function toast(text){const el=document.getElementById('toast');el.textContent=text;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3000);}
function setPage(name,html){const samePage=page===name,previousScroll=samePage?window.scrollY:0;clearResultMotion();music.setPage(name);clearPageMotion();if(!samePage)exitPage(main);backdrop.setPage(name);if(name!=='draft'){draftController?.destroy();draftController=null;}page=name;main.dataset.page=name;main.innerHTML=html;history.replaceState(null,'',`#/${name}`);window.scrollTo({top:previousScroll,behavior:'instant'});document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.action==='home'));if(!samePage)enterPage(main,name);}
function stopPlayback(){preparationAbort?.abort();preparationAbort=null;cancelAnimationFrame(animationFrame);renderer?.destroy();renderer=null;replay?.pause();}
function showLobby(){stopPlayback();setPage('lobby',lobby(seed));}
function validSeed(){const input=document.getElementById('seed');if(!input)return true;const n=Number(input.value);if(!Number.isInteger(n)||n<1||n>4294967295){document.getElementById('seed-error').textContent='请输入 1 到 4294967295 之间的整数。';input.setAttribute('aria-invalid','true');input.focus();return false;}seed=n;return true;}
function startDraft(quick=false){if(!validSeed())return;draft=new DraftSystem(seed);draft.bestOf=bestOf;series=null;recording=null;resultRecorded=false;if(quick){while(!draft.complete)draft.autoTurn();}showDraft();}
function showDraft(){draftController?.destroy();setPage('draft','');draftController=new DraftController(main,draft,{onReady:showTactics,onDetail:id=>openModal(`<div class="detail-modal-content">${characterDetail(id)}</div>`,'detail-modal'),onError:error=>{console.error(error);toast(error.message);}});}
function nextRoundDraft(){stopPlayback();if(!series||series.finished)return;draft=new DraftSystem(series.draftSeed(),{globalBans:series.globalBans,firstTeam:series.firstTeam});Object.assign(draft,{bestOf:series.bestOf,round:series.round,score:{...series.score}});recording=null;resultRecorded=false;showDraft();}
function showTactics(){stopPlayback();if(!draft?.complete)return;if(!series)series=new SeriesSystem(draft.teams,seed,draft.bestOf||bestOf);else if(series.needsDraft)series.acceptDraft(draft);setPage('tactics',tacticsView(series,tactic));}
function playRecording(isReplay=false){
  stopPlayback();
  const displaySeries={...series,round:recording.roundNumber,score:recording.scoreBefore};
  setPage('battle',battleView(recording,displaySeries,recording.playerTactic));
  renderer=new BattleRenderer(recording,{onUltimate:(id,event)=>music.ultimate(id,event)});
  replay=new ReplayController(recording,{onEvent:event=>renderer.event(event),onFrame:(frame,tick)=>renderer.render(frame,tick),onEnd:result=>{
    if(!resultRecorded&&!isReplay){series.record(result);resultRecorded=true;}
    renderer.finish(result);
    music.stop();
  }});
  replay.setSpeed(playbackSpeed);renderer.setSpeed(playbackSpeed);
  document.querySelectorAll('[data-action="speed"]').forEach(b=>{b.classList.toggle('active',Number(b.dataset.id)===playbackSpeed);b.setAttribute('aria-pressed',String(Number(b.dataset.id)===playbackSpeed));});
  renderer.render(recording.frames[0],0);replay.play();lastTime=performance.now();animationFrame=requestAnimationFrame(loop);
}
function loop(now){if(!replay)return;const delta=Math.min(100,Math.max(0,now-lastTime));lastTime=now;replay.advance(delta);renderer?.update(delta);if(!replay.finished||renderer?.hasAnimations)animationFrame=requestAnimationFrame(loop);}
async function beginBattle(button){
  if(preparationAbort)return;
  button.disabled=true;button.textContent='选手入场中…';
  const playerTactic=tactic;
  const controller=new AbortController();preparationAbort=controller;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  try{
    if(controller.signal.aborted)return;
    const aiTactic=['balanced','offensive','defensive'][(Number(series.seed)+series.round)%3];
    const options=series.battleOptions({blue:playerTactic,red:aiTactic});
    const computed=await new BattleEngine(options).runAsync({signal:controller.signal});
    if(controller.signal.aborted)return;preparationAbort=null;
    recording={...computed,roundNumber:series.round,scoreBefore:{...series.score},playerTactic,options};
    resultRecorded=false;playRecording();
  }catch(error){if(preparationAbort===controller)preparationAbort=null;if(error.name==='AbortError')return;console.error(error);toast(`比赛初始化失败：${error.message}`);button.disabled=false;button.textContent='重新开始本局';}
}
function showResult(){stopPlayback();setPage('result',resultView(recording,series));clearResultMotion=startResultMotion(main);const mvp=recording.result.characters.find(u=>u.instanceId===recording.result.mvp)||recording.result.characters[0];music.play('mvp',mvp.definitionId);}
function openModal(html,className=''){
  music.pause('modal',true);
  draftController?.pause('modal',true);
  if(!modal.open){modalResume=Boolean(replay&&!replay.paused&&!replay.finished);replay?.pause();renderer?.pause(true);}
  modal.className=className;modal.innerHTML=`<button class="modal-close icon-button" data-action="close-modal" aria-label="关闭">${icon('close')}</button>${html}`;
  if(!modal.open)modal.showModal();
}
function closeModal(){modal.close();}
modal.addEventListener('close',()=>{music.pause('modal',false);draftController?.pause('modal',false);if(modalResume&&page==='battle'&&!replay.finished){replay.play();renderer?.pause(false);}modalResume=false;});
function showCodex(){openModal(`<div class="modal-title"><span>了解每一位选手</span><h1>角色图鉴</h1><p>查看技能、充能机制与专属搭档。</p></div><div class="codex-toolbar">${filterBar(codexFilter,'codex-filter')}<label class="search-input">${icon('search',16)}<input type="search" name="character-search" id="codex-search" value="${esc(codexSearch)}" placeholder="搜索角色或定位…" aria-label="搜索角色或定位" autocomplete="off"></label></div><div class="character-grid codex-grid" id="codex-grid">${characterGrid({filter:codexFilter,search:codexSearch,action:'detail'})}</div>`,'codex-modal');}
function showHelp(){openModal(`<div class="modal-title"><h1>教练，上场前看这里。</h1><p>你负责决策，选手负责打出名场面。</p></div><div class="help-steps"><section><b>01</b><div><h2>先拆组合，再组阵容</h2><p>双方先各禁 2 人、各选 2 人，再各禁 2 人、各选 3 人。每阶段轮流操作。全场不能重复选择；点击角色可查看技能、搭档与克制。</p></div></section><section><b>02</b><div><h2>每局重新禁选</h2><p>强攻集火核心，固守优先保护，运营看重组合。每局重新 BP、重置状态，并交换先手方。上一局双方综合贡献最高的角色在本系列赛中累计禁用，综合贡献采用 MVP 评分；平局重新 BP，不新增禁用。</p></div></section><section><b>03</b><div><h2>打到最后，拿下系列赛</h2><p>角色自动攻击、放技能和大招。每局不限时，以团灭对手获胜。BO3 先赢 2 局，BO5 先赢 3 局；双方同时倒下则重赛。开战 90 秒后，若连续 45 秒没有减员，进入决战：双方治疗与新旧护盾每 15 秒降低 20%，直至失效。决战不会直接判胜。</p></div></section></div><div class="help-note"><h3>暂停、倍速和复现</h3><p>播放速度不会改变比赛结果。相同阵容、战术和种子能够复现比赛。战报可导出完整事件记录。</p><p>立绘及头像保存在本地。素材来源及待确认的授权状态见 <a href="assets/sources.md" target="_blank" rel="noopener">素材来源说明</a>。Faker 等角色为娱乐化机制设计，并非对真人能力的评价。</p></div>`,'help-modal');}
function requestHome(){if(page==='lobby')return;if(page==='modes'||(page==='result'&&series.finished)){showLobby();return;}openModal(`<div class="modal-title"><h2>返回大厅？</h2><p>当前 BP 或系列赛进度将重置。</p></div><div class="modal-actions"><button class="button secondary" data-action="close-modal">继续比赛</button><button class="button danger" data-action="confirm-home">返回大厅</button></div>`);}
document.addEventListener('click',async event=>{
  music.resume();
  const button=event.target.closest('[data-action]');if(!button||button.disabled)return;
  const {action,id}=button.dataset;
  if(button.tagName==='A')event.preventDefault();
  try{
    switch(action){
      case 'home':requestHome();break;
      case 'modes':setPage('modes',modeView(seed,bestOf));break;
      case 'format':bestOf=Number(id);document.querySelectorAll('[data-action="format"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.id)===bestOf)));break;
      case 'settings':openModal(settingsView(getPreferences()),'settings-modal');break;
      case 'confirm-home':modalResume=false;closeModal();draft=null;series=null;showLobby();break;
      case 'start':startDraft();break;
      case 'quick':startDraft(true);break;
      case 'new-seed':{const values=new Uint32Array(1);crypto.getRandomValues(values);seed=values[0]||1;document.getElementById('seed').value=seed;break;}
      case 'codex':codexSearch='';codexFilter='all';showCodex();break;
      case 'help':showHelp();break;
      case 'close-modal':closeModal();break;
      case 'detail':openModal(`<div class="detail-modal-content">${characterDetail(id)}</div><button class="button secondary" data-action="codex">查看全部角色</button>`,'detail-modal');break;
      case 'codex-filter':codexFilter=id;showCodex();break;
      case 'tactics':showTactics();break;
      case 'next-draft':nextRoundDraft();break;
      case 'choose-tactic':if(preparationAbort)break;tactic=id;setPage('tactics',tacticsView(series,tactic));document.querySelector(`[data-action="choose-tactic"][data-id="${id}"]`)?.focus({preventScroll:true});break;
      case 'battle':await beginBattle(button);break;
      case 'pause':{const paused=!replay.paused;paused?replay.pause():replay.play();renderer.pause(paused);music.pause('playback',paused);button.innerHTML=`${icon(paused?'play':'pause',16)} ${paused?'继续':'暂停'}`;button.setAttribute('aria-label',paused?'继续播放':'暂停播放');document.getElementById('live-state').textContent=paused?'回放已暂停':'比赛进行中';break;}
      case 'speed':playbackSpeed=Number(id);replay.setSpeed(playbackSpeed);renderer.setSpeed(playbackSpeed);document.querySelectorAll('[data-action="speed"]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});break;
      case 'skip':music.stop();renderer.clearEffects();renderer.silent=true;replay.skip();renderer.silent=false;break;
      case 'result':showResult();break;
      case 'replay':playRecording(true);break;
      case 'restart':draft=null;series=null;showLobby();break;
      case 'export':{const blob=new Blob([JSON.stringify({version:1,seed,options:recording.options,events:recording.events,result:recording.result},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`caicaibao-${seed}-round-${recording.roundNumber}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('战斗记录已导出');break;}
    }
  }catch(error){console.error(error);toast(error.message||'操作失败，请重试。');}
});
document.addEventListener('input',event=>{if(event.target.id==='codex-search'){codexSearch=event.target.value;document.getElementById('codex-grid').innerHTML=characterGrid({filter:codexFilter,search:codexSearch,action:'detail'});}});
document.addEventListener('change',event=>{if(event.target.dataset.setting)setPreference(event.target.dataset.setting,event.target.checked);});
window.addEventListener('presentationchange',event=>{
  const p=event.detail;music.setEnabled(p.music);if(!p.motion){clearPageMotion();clearResultMotion();}
  draftController?.applyPreferences(p);
  if(renderer){renderer.animator.effects.clear();renderer.animator.effects.reduced=!p.motion;}
});
document.addEventListener('visibilitychange',()=>{lastTime=performance.now();music.pause('hidden',document.hidden);});
window.addEventListener('beforeunload',event=>{if(['draft','tactics','battle'].includes(page)){event.preventDefault();event.returnValue='';}});
showLobby();

