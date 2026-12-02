import { characterById } from '../data/characters.js';
import { DraftClock } from './DraftClock.js';
import { DraftAnimator } from '../animations/draftAnimator.js';
import { getPreferences,setPreference } from './preferences.js';
import { timing } from '../animations/animationPresets.js';
import { broadcastShell,teamRoster,candidatePool,timeline,finalLineups } from '../ui/draftBroadcast.js';

export class DraftController {
  constructor(host,draft,{onReady,onDetail,onError}={}) {
    this.host=host;this.draft=draft;this.onReady=onReady;this.onDetail=onDetail;this.onError=onError;
    this.selected=null;this.filter='all';this.busy=false;this.pauses=new Set();this.destroyed=false;this.previewTimer=0;
    host.innerHTML=broadcastShell(draft);this.root=host.firstElementChild;this.animator=new DraftAnimator(this.root);
    this.clock=new DraftClock();this.abort=new AbortController();const options={signal:this.abort.signal};
    this.root.addEventListener('click',e=>this.click(e),options);
    this.root.addEventListener('pointerover',e=>this.preview(e),options);
    this.root.addEventListener('focusin',e=>this.preview(e),options);
    this.root.addEventListener('pointerleave',()=>this.restorePreview(),options);
    this.root.querySelector('#draft-candidates').addEventListener('pointerleave',()=>this.restorePreview(),options);
    this.root.addEventListener('keydown',e=>{if(e.key==='Escape')this.cancel();},options);
    document.addEventListener('visibilitychange',()=>this.pause('hidden',document.hidden),options);
    this.root.querySelector('[data-draft-action="motion"]').setAttribute('aria-pressed',String(this.animator.enabled));
    this.root.querySelector('[data-draft-action="motion"]').textContent=`动效：${this.animator.enabled?'开':'关'}`;
    this.applyPreferences(getPreferences());
    if(draft.complete)this.complete();else this.startTurn();
    this.last=performance.now();this.frame=requestAnimationFrame(t=>this.tick(t));
  }
  startTurn(){
    if(this.destroyed)return;
    if(this.draft.complete){this.complete();return;}
    this.clearPreview();
    this.busy=false;this.selected=null;this.displayId=this.draft.available[0];
    const now=performance.now();this.clock.reset(this.draft.history.length,now,this.draft.turn.type==='ban'?30000:35000);
    if(this.pauses.size)this.clock.pause(now);
    this.updatePanels();this.animator.phase(this.draft.turn.team,this.draft.turn.type);this.animator.showCharacter(this.displayId,true);
    const {team,type}=this.draft.turn;
    this.root.querySelector('#draft-phase').textContent=`${type.toUpperCase()} PHASE ${this.draft.history.length<8?'I':'II'}`;
    this.root.querySelector('#draft-turn').textContent=`${team==='blue'?'蓝方 · 你的回合':'红方 · AI 思考中'} / ${type==='ban'?'禁用':'选择'}选手`;
    this.root.querySelector('#draft-step').textContent=`${String(this.draft.history.length+1).padStart(2,'0')} / ${this.draft.schedule.length}`;
    this.announce(`${team==='blue'?'蓝方':'红方'}${type==='ban'?'禁用':'选择'}，第 ${this.draft.history.length+1} 步`);
    this.lastSecond=null;this.updateClock(now);
    if(document.hidden)this.pause('hidden',true);
  }
  updatePanels(){
    for(const team of ['blue','red']){const el=this.root.querySelector(`#draft-${team}`);el.innerHTML=teamRoster(this.draft,team);el.classList.toggle('active-team',this.draft.turn?.team===team);}
    this.root.querySelector('#draft-timeline').innerHTML=timeline(this.draft);this.updatePool();this.updateControls();
  }
  updatePool(){
    this.root.querySelector('#draft-candidates').innerHTML=candidatePool(this.draft,this.filter,this.selected,this.busy||this.pauses.size>0);
    this.root.querySelector('#draft-available').textContent=`${this.draft.available.length} AVAILABLE`;
    this.root.querySelectorAll('[data-draft-action="filter"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===this.filter)));
  }
  updateControls(){
    const turn=this.draft.turn,confirm=this.root.querySelector('[data-draft-action="confirm"]');
    confirm.disabled=!this.selected||this.busy||this.pauses.size>0||turn?.team!=='blue';
    confirm.textContent=turn?.type==='ban'?'确认禁用':'锁定选手';
    this.root.querySelector('#draft-cancel').disabled=!this.selected||this.busy;
    this.root.querySelector('#draft-selection-status').textContent=this.busy?'选择已确认 · 正在切换回合':this.selected?`已备选 ${characterById[this.selected].name}`:turn?.team==='red'?'AI 教练正在决策…':`点击选手，准备${turn?.type==='ban'?'禁用':'锁定'}`;
  }
  preview(event){
    if(this.busy||this.draft.complete)return;
    const b=event.target.closest('[data-draft-action="select"]');if(!b||b.disabled||b.contains(event.relatedTarget))return;
    this.displayId=b.dataset.id;this.clearPreview();
    const id=this.displayId;
    this.previewTimer=setTimeout(()=>{this.previewTimer=0;if(!this.destroyed&&!this.busy&&!this.draft.complete&&this.displayId===id){this.animator.showCharacter(id,false);this.animator.beep('hover');}},140);
  }
  clearPreview(){clearTimeout(this.previewTimer);this.previewTimer=0;}
  restorePreview(){this.clearPreview();if(!this.busy&&!this.draft.complete){this.displayId=this.selected||this.draft.available[0];this.animator.showCharacter(this.displayId,false);}}
  cancel(){if(this.busy||this.draft.complete)return;this.selected=null;this.restorePreview();this.updatePool();this.updateControls();}
  async click(event){
    const b=event.target.closest('[data-draft-action]');if(!b||b.disabled)return;
    const action=b.dataset.draftAction;
    try{
      if(action==='ready'){if(this.draft.complete)this.onReady();return;}
      if(this.draft.complete)return;
      switch(action){
        case 'select':if(!this.busy&&!this.pauses.size&&this.draft.turn.team==='blue'&&this.draft.available.includes(b.dataset.id)){this.clearPreview();this.selected=b.dataset.id;this.displayId=this.selected;this.animator.showCharacter(this.selected,true);this.animator.beep('hover');this.root.querySelectorAll('.draft-candidate').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.id===this.selected)));this.updateControls();}break;
        case 'confirm':if(!this.busy&&!this.pauses.size&&this.draft.turn.team==='blue'&&this.selected)this.commit(false);break;
        case 'cancel':this.cancel();break;
        case 'filter':this.filter=b.dataset.id;this.updatePool();break;
        case 'detail':this.onDetail(this.displayId);break;
        case 'pause':this.pause('manual',!this.pauses.has('manual'));b.textContent=this.pauses.has('manual')?'继续计时':'暂停计时';b.setAttribute('aria-pressed',String(this.pauses.has('manual')));break;
        case 'motion':setPreference('motion',!this.animator.enabled);break;
        case 'sound':setPreference('sound',!this.animator.sound);break;
        case 'quick':if(!this.busy){this.animator.clear();while(!this.draft.complete)this.draft.autoTurn();this.complete();}break;
      }
    }catch(error){this.onError?.(error);}
  }
  commit(auto=false){
    if(this.busy||this.draft.complete||this.destroyed)return;
    this.clearPreview();
    this.busy=true;const turn={...this.draft.turn};
    const index=(turn.type==='ban'?this.draft.bans[turn.team]:this.draft.teams[turn.team]).length;
    // Commit exactly once through the existing rules. Visual callbacks never mutate draft state.
    const entry=auto?this.draft.autoTurn():this.draft.select(this.selected);
    this.updatePanels();this.animator.commit(entry,index);
    this.announce(`${characterById[entry.id].name}${entry.type==='ban'?'已禁用':'已锁定'}，${entry.team==='blue'?'蓝方':'红方'}`);
    this.transitionLeft=this.animator.enabled?timing.draftLock:0;
  }
  updateClock(now){
    const left=this.clock.remaining(now),second=Math.ceil(left/1000);
    if(second!==this.lastSecond){this.root.querySelector('#draft-seconds').textContent=String(second).padStart(2,'0');if(second>0&&second<=5)this.animator.beep('tick');this.lastSecond=second;}
    this.root.querySelector('.draft-clock').classList.toggle('urgent',second<=5);
    this.root.querySelector('.draft-clock').classList.toggle('critical',second<=3);
    this.root.querySelector('.draft-time-track i').style.transform=`scaleX(${left/this.clock.duration})`;
    this.root.querySelector('.draft-clock').style.setProperty('--time-progress',left/this.clock.duration);
  }
  tick(now){
    if(this.destroyed)return;const dt=Math.max(0,now-this.last);this.last=now;
    if(!this.draft.complete||this.busy){
      this.animator.update(dt);
      if(this.busy&&!this.pauses.size){this.transitionLeft-=dt;if(this.transitionLeft<=0)this.startTurn();}
      else if(!this.busy&&!this.pauses.size){
        this.updateClock(now);
        if(this.draft.turn.team==='red'&&this.clock.duration-this.clock.remaining(now)>=1700)this.commit(true);
        else if(this.clock.expire(this.draft.history.length,now))this.commit(!this.selected);
      }
    }
    if(!this.destroyed&&!this.finalized)this.frame=requestAnimationFrame(t=>this.tick(t));
  }
  pause(reason,value){
    if(this.finalized||this.destroyed)return;
    const was=this.pauses.size>0;value?this.pauses.add(reason):this.pauses.delete(reason);
    const paused=this.pauses.size>0,now=performance.now();
    if(paused&&!was)this.clock.pause(now);else if(!paused&&was){this.clock.resume(now);this.last=now;}
    this.animator.pause(paused);this.updateControls();
    this.root.querySelectorAll('.draft-candidate').forEach(b=>b.setAttribute('aria-disabled',String(b.disabled||paused||this.busy||this.draft.turn?.team!=='blue')));
  }
  announce(text){this.root.querySelector('#draft-announcer').textContent=text;}
  applyPreferences(p){
    this.animator.setEnabled(p.motion);if(!p.motion&&this.busy)this.transitionLeft=0;
    this.animator.enableSound(p.sound).catch(error=>this.onError?.(error));
    for(const [key,value] of [['motion',p.motion],['sound',p.sound]]){const b=this.root.querySelector(`[data-draft-action="${key}"]`);if(b){b.textContent=`${key==='motion'?'动效':'音效'}：${value?'开':'关'}`;b.setAttribute('aria-pressed',String(value));}}
  }
  complete(){
    this.clearPreview();
    this.finalized=true;this.animator.beep('complete');this.animator.clear();this.animator.observer.disconnect();
    this.root.innerHTML=finalLineups(this.draft);this.root.classList.add('is-complete');
    this.root.querySelector('[data-draft-action="ready"]').focus({preventScroll:true});
  }
  destroy(){this.destroyed=true;this.clearPreview();cancelAnimationFrame(this.frame);this.abort.abort();this.animator.destroy();}
}
