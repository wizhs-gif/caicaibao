import { characterById } from '../data/characters.js';
import { esc, fmt, time, icon } from '../ui/views.js';
import { CharacterAnimator } from '../animations/characterAnimator.js';
import { CommentaryQueue } from './CommentaryQueue.js';

const typeLabels={skill_cast:'技能',ultimate_cast:'大招',character_death:'阵亡',character_revive:'复活',summon_spawn:'召唤',summon_expire:'召唤结束',mark:'标记',skill_copy:'复制',energy_steal:'偷取能量',self_destruct:'自爆',execute:'斩杀',kill:'击杀',interaction_trigger:'组合',special_dialogue:'对话',synergy_trigger:'羁绊',battle_start:'开局',battle_end:'终局',sudden_death:'决战'};
const statusNames={stun:'眩晕',silence:'沉默',taunt:'嘲讽',stealth:'隐身',invincible:'无敌',burn:'灼烧',poison:'中毒',buff:'强化',debuff:'削弱',shield:'护盾',regen:'持续恢复',confuse:'混乱',mark:'标记'};
export class BattleRenderer {
  constructor(recording,{onUltimate}={}) {
    this.recording=recording;
    this.units=new Map(recording.frames[0].characters.map(c=>[c.instanceId,c]));
    this.elements=new Map([...this.units.keys()].map(id=>[id,document.getElementById(`unit-${id}`)]));
    this.animator=new CharacterAnimator(recording,document.getElementById('battlefield'),{onUltimate});
    this.seen=new Set();this.silent=false;this.lastTick=-1;
    this.paused=false;
    this.commentary=new CommentaryQueue(({text,kind})=>{
      const box=document.querySelector('.commentary');box.dataset.kind=kind;
      document.getElementById('commentary-label').textContent=typeLabels[kind]||'解说';
      document.getElementById('commentary-text').textContent=text;
      this.animator.effects.animate(box,[{opacity:.6,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,key:'commentary'});
    });
  }
  name(id){const u=this.units.get(id);return u?characterById[u.definitionId]?.name||id:'全场';}
  get hasAnimations(){const e=this.animator.effects;return e.tracks.size>0||e.jobs.length>0||e.particles.particles.length>0;}
  update(ms){this.animator.update(ms);if(!this.paused)this.commentary.update(ms);}
  setSpeed(speed){this.animator.setSpeed(speed);}
  clearEffects(){this.animator.clear();}
  render(frame,tick) {
    if(!frame||tick===this.lastTick)return;this.lastTick=tick;
    document.getElementById('battle-clock').textContent=time(tick);
    document.getElementById('battle-progress-fill').style.transform=`scaleX(${Math.min(1,tick/this.recording.result.tick)})`;
    this.animator.sync(frame,{instant:this.silent});
    for(const unit of frame.characters){
      const card=this.elements.get(unit.instanceId);if(!card)continue;
      const ready=unit.energy>=(unit.maxEnergy||100);
      card.classList.toggle('dead',!unit.isAlive);card.classList.toggle('ult-ready',ready&&unit.isAlive);
      card.classList.toggle('low-health',unit.isAlive&&unit.hp/unit.maxHp<=.25);
      card.querySelector('.hp-fill').style.transform=`scaleX(${Math.max(0,unit.hp/unit.maxHp)})`;
      card.querySelector('.energy-fill').style.transform=`scaleX(${Math.max(0,unit.energy/(unit.maxEnergy||100))})`;
      card.querySelector('.unit-hp').textContent=unit.isAlive?`${fmt(unit.hp)} / ${fmt(unit.maxHp)}`:'已阵亡';
      card.querySelector('.unit-shield').textContent=unit.shield>0?`盾 ${fmt(unit.shield)}`:'';
      card.querySelector('.unit-energy').textContent=!unit.isAlive?'停止行动':ready?'大招就绪':`能量 ${Math.floor(unit.energy)} / ${unit.maxEnergy||100}`;
      card.querySelector('.unit-cooldown').textContent=!unit.isAlive?'已离场':unit.cooldowns.skill>0?`技能 ${Number(unit.cooldowns.skill).toFixed(1)}s`:'技能就绪';
      const statuses=[...new Set((unit.statusEffects||[]).map(s=>s.name||statusNames[s.type]||s.type))];
      const resources=characterById[unit.definitionId]?.resources||{};
      const resource=Object.entries(resources).map(([key,definition])=>`${definition.label} ${Math.floor((unit.specialResource?.[key]||0)*10)/10} / ${definition.max}`);
      card.querySelector('.unit-status').textContent=[...statuses,...resource].join(' · ');
    }
  }
  event(event) {
    if(this.silent||this.seen.has(event.id))return;this.seen.add(event.id);
    this.animator.event(event);
    const {type,actorId,targetIds=[],data={}}=event;
    if(typeLabels[type])this.log(event);
    if(['ultimate_cast','interaction_trigger','kill','special_dialogue','sudden_death'].includes(type)){
      const text=data.text||data.dialogue?.text||(type==='ultimate_cast'?`${this.name(actorId)}释放「${data.name||'专属大招'}」！`:type==='kill'?`${this.name(actorId)}完成击杀，${targetIds.map(id=>this.name(id)).join('、')}离场。`:type==='interaction_trigger'?`「${data.name||'组合联动'}」触发，队友接上了这一波！`:'');
      if(text)this.commentary.push(text,type,{sudden_death:5,kill:4,interaction_trigger:3,ultimate_cast:2,special_dialogue:1}[type]);
    }
  }
  log(event) {
    const list=document.getElementById('battle-log'),row=document.createElement('li');row.className=`log-${event.type}`;
    const label=event.data.name||event.data.text||event.targetIds?.map(id=>this.name(id)).join('、')||'双方战队';
    row.innerHTML=`<time>${time(event.tick)}</time><span class="log-type">${typeLabels[event.type]}</span><strong>${esc(this.name(event.actorId))}</strong><span>${esc(label)}</span>`;
    list.prepend(row);while(list.childElementCount>35)list.lastChild.remove();
  }
  pause(paused){this.paused=paused;this.animator.pause(paused);}
  finish(result) {
    this.animator.finish(result.winner);
    document.getElementById('live-state').textContent='本局已结束';
    document.getElementById('result-button').hidden=false;
    document.getElementById('skip-button').hidden=true;
    document.getElementById('pause-button').disabled=true;
    const text=result.winner==='draw'?'本局平局':result.winner==='blue'?'蓝方胜利':'红方胜利 · 蓝方落败';
    document.getElementById('cast-stage').innerHTML=`<div class="battle-finished ${result.winner}">${icon('trophy',44)}<strong>${text}</strong></div>`;
    this.commentary.finish(result.story?.[0]||text);
    document.getElementById('battle-announcement').textContent=`${text}，可以查看本局战报。`;
  }
  destroy(){this.animator.destroy();this.seen.clear();}
}
