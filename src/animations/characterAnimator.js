import { characterById } from '../data/characters.js';
import { characterArt, profileFor, timing } from './animationPresets.js';
import { EffectManager } from './effectManager.js';

/** Visual adapter only: consumes recorded events and never writes battle state. */
export class CharacterAnimator {
  constructor(recording,stage,{onUltimate=()=>{}}={}) {
    this.onUltimate=onUltimate;
    this.effects=new EffectManager(stage);this.stage=stage;this.seen=new Set();this.dead=new Set();this.attackTicks=new Map();this.skillTicks=new Map();this.ultimateTicks=new Map();this.lives=new Map();this.summons=new Map();
    this.units=new Map(recording.frames[0].characters.map(unit=>[unit.instanceId,{...unit,element:document.getElementById(`field-${unit.instanceId}`)}]));
    this.cinematicUntil=0;this.finished=false;this.featured=new Map();this.hitAt=new Map();
  }
  unit(id){return this.units.get(id);}
  point(id){return this.effects.point(this.unit(id)?.element);}
  definition(id){return characterById[this.unit(id)?.definitionId];}
  profile(id){const c=this.definition(id);return c?profileFor(c):{color:'#e4edc8',effect:'slash'};}
  enter(id,index=0) {
    const u=this.unit(id);if(!u||this.dead.has(id))return;
    const motion=u.element.querySelector('.actor-motion'),idle=u.element.querySelector('.actor-idle'),profile=this.profile(id);
    const arrival=profile.enter==='rise'?'translate(0,35px) scale(.85)':`translate(${u.team==='blue'?-260:260}px,30px) scale(.85)`;
    this.effects.animate(motion,[{opacity:0,transform:arrival},{opacity:1,offset:.7,transform:'translate(0,-5px) scale(1.06)'},{opacity:1,transform:'translate(0) scale(1)'}],{duration:timing.enter,delay:index*35,key:`action:${id}`});
    const resting=profile.idle==='sway'?['rotate(-1deg)','rotate(1deg)','rotate(-1deg)']:profile.idle==='breathe'?['scale(1)','scale(1.018)','scale(1)']:['translateY(0)','translateY(-4px)','translateY(0)'];
    this.effects.animate(idle,[{transform:resting[0]},{transform:resting[1],offset:.5},{transform:resting[2]}],{duration:2300+index*110,key:`idle:${id}`,loop:true});
    const orbs=u.element.querySelector('.actor-orbs');
    if(orbs)this.effects.animate(orbs,[{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:5400,key:`orbs:${id}`,loop:true,easing:'linear'});
  }
  motif(id){const profile=this.profile(id);return this.definition(id)?.id==='jibo'?'orb':profile.ultimate||profile.effect||'slash';}
  attack(id,target,kind=this.profile(id).attack,{skill=false}={}) {
    const u=this.unit(id),v=this.unit(target);if(!u||!v||this.dead.has(id)||this.effects.time<(this.featured.get(id)||0))return;
    const e=this.effects,a=this.point(id),b=this.point(target),dx=(b.x-a.x)*.82,dy=(b.y-a.y)*.82;
    const motion=u.element.querySelector('.actor-motion'),color=this.profile(id).color,motif=this.motif(id);
    const duration=skill?timing.skill:timing.attack,hit=skill?timing.skillHit:timing.attackHit;
    if(kind!=='dash'){
      e.animate(motion,[{transform:'translateY(0) scale(1)'},{transform:`translateY(-8px) scale(${skill?1.16:1.07})`,offset:.3},{transform:'translateY(0) scale(1)'}],{duration,key:`action:${id}`});
      if(kind==='projectile')e.projectile(a,b,color,{type:motif,duration:hit});
      if(kind==='burst')e.charge(a,color,hit);
      if(kind==='support'){e.playEffect('support',a,{color});if(target!==id)e.projectile(a,b,color,{type:motif,duration:hit});}
      e.later(()=>e.playEffect(kind==='support'?'support':skill?motif:'impact',b,{color}),hit);
      return;
    }
    // Other units keep a small local action during a featured cinematic.
    const scale=e.time<this.cinematicUntil ? .12 : 1;
    e.animate(motion,[{transform:'translate(0) scale(1)',easing:'ease-in-out'},{transform:`translate(${-dx*.045}px,${-dy*.045}px) scale(.94)`,offset:.22,easing:'cubic-bezier(.1,.9,.2,1)'},{transform:`translate(${dx*scale}px,${dy*scale}px) scale(1.1)`,offset:.35},{transform:`translate(${dx*scale}px,${dy*scale}px) scale(1.1)`,offset:.56,easing:'cubic-bezier(.4,0,.2,1)'},{transform:'translate(0) scale(1)'}],{duration,key:`action:${id}`,easing:'linear'});
    if(scale===1)e.later(()=>{e.trail(a,b,color);this.ghost(id,a,{x:a.x+dx*.6,y:a.y+dy*.6},360);this.ghost(id,{x:a.x+dx*.2,y:a.y+dy*.2},{x:a.x+dx*.8,y:a.y+dy*.8},300,false,50);},timing.attack*.22);
    e.later(()=>e.playEffect('slash',b,{color}),hit);
  }
  skill(event) {
    const id=event.actorId,c=this.definition(id);if(!c||this.dead.has(id))return;
    this.skillTicks.set(id,event.tick);
    this.effects.label(this.point(id),event.data?.name||c.skill.name,this.profile(id).color);
    const targets=event.targetIds?.length?event.targetIds:[id];
    this.attack(id,targets[0],this.profile(id).skill,{skill:true});
    if(['gojo','kirby'].includes(c.id))for(const target of targets.slice(0,5))this.effects.projectile(this.point(target),this.point(id),this.profile(id).color,{type:c.id==='kirby'?'star':'orb',duration:timing.skillHit});
    if(this.motif(id)==='music')this.effects.playEffect('music',this.point(id),{color:this.profile(id).color});
    for(const target of targets.slice(1,5))this.effects.later(()=>this.effects.playEffect(this.profile(id).skill==='support'?'support':this.motif(id),this.point(target),{color:this.profile(id).color}),timing.skillHit);
  }
  ghost(id,from,to,duration=400,large=false,delay=0) {
    const u=this.unit(id);if(!u||this.effects.reduced)return;
    const e=this.effects,n=e.node(`actor-echo ${large?'combo-double':''}`,from,this.profile(id).color);if(!n)return;
    n.append(u.element.querySelector('.actor-art').cloneNode(true));
    e.animate(n,[{opacity:0,transform:'translate(-50%,-75%) scale(.9)'},{opacity:large?1:.35,offset:.18},{opacity:large?1:.16,offset:.7,transform:`translate(calc(-50% + ${to.x-from.x}px),calc(-75% + ${to.y-from.y}px)) scale(${large?1.1:.95})`},{opacity:0,transform:`translate(calc(-50% + ${to.x-from.x}px),calc(-75% + ${to.y-from.y}px)) scale(.9)`}],{duration,delay,cleanup:()=>n.remove()});
  }
  hit(id,data={},delay=0) {
    const u=this.unit(id);if(!u)return;
    const life=this.lives.get(id)||0;
    this.hitAt.set(id,this.effects.time+delay);
    this.effects.later(()=>{
      if((this.lives.get(id)||0)!==life)return;
      const p=this.point(id),e=this.effects,color=data.isCritical?'#ffdf7a':this.profile(id).color;
      e.number({x:p.x,y:p.y-44},data.amount||0,{critical:data.isCritical});
      e.playEffect('impact',p,{color,critical:data.isCritical});
      if(!u.element.classList.contains('departed'))e.animate(u.element.querySelector('.actor-hit'),[{filter:'brightness(1)',transform:'translate(0)'},{filter:'brightness(3)',transform:`translate(${u.team==='blue'?-14:14}px,2px)`,offset:.14},{filter:'brightness(2)',transform:`translate(${u.team==='blue'?-14:14}px,2px)`,offset:.3},{filter:'brightness(1.15)',transform:'translate(-4px,0)',offset:.55},{filter:'brightness(1)',transform:'translate(0)'}],{duration:timing.impact,key:`hit:${id}`,easing:'linear'});
      if(data.isCritical)e.shake(3);
    },delay);
  }
  death(id) {
    const u=this.unit(id);if(!u||this.dead.has(id))return;this.dead.add(id);
    const e=this.effects;e.cancel(`idle:${id}`);e.cancel(`orbs:${id}`);e.cancel(`action:${id}`);
    e.animate(u.element.querySelector('.actor-motion'),[{opacity:1,transform:'translate(0) scale(1)',filter:'grayscale(0)'},{opacity:.3,offset:.55,transform:'translate(0,16px) rotate(-10deg) scale(.85)',filter:'grayscale(1)'},{opacity:0,transform:'translate(0,28px) rotate(-18deg) scale(.7)',filter:'grayscale(1)'}],{duration:timing.death,delay:Math.max(0,(this.hitAt.get(id)||0)-e.time)+100,key:`death:${id}`,cleanup:()=>u.element.classList.add('departed')});
    u.element.classList.add('eliminated');
    for(const [summonId,summon] of this.summons)if(summon.ownerId===id)this.removeSummon(summonId);
  }
  revive(id,{instant=false}={}) {
    const u=this.unit(id);if(!u)return;
    this.lives.set(id,(this.lives.get(id)||0)+1);
    for(const key of ['death','hit','action'])this.effects.cancel(`${key}:${id}`);
    this.dead.delete(id);this.hitAt.delete(id);this.featured.delete(id);
    u.element.classList.remove('eliminated','departed','defeated');
    if(!instant){this.enter(id);this.effects.playEffect('support',this.point(id),{color:'#c0ffc7',large:true});this.effects.label(this.point(id),'重新站起','#c0ffc7');}
  }
  spawnSummon(data,ownerId,{instant=false}={}) {
    const id=data.id||data.summonId,owner=this.unit(data.ownerId||ownerId);if(!id||!owner||this.summons.has(id))return;
    const host=this.stage.querySelector('.summon-layer');if(!host)return;
    const owned=[...this.summons.values()].filter(s=>s.ownerId===owner.instanceId);if(owned.length>=3)return;
    const n=document.createElement('div');n.className=`field-summon ${owner.team}`;n.dataset.summonId=id;n.style.setProperty('--fx',this.profile(owner.instanceId).color);
    const symbol=document.createElement('b');symbol.textContent=this.definition(owner.instanceId)?.id==='jibo'?'◉':'✦';
    const label=document.createElement('small');label.textContent=data.name||'召唤物';n.append(symbol,label);host.append(n);
    this.summons.set(id,{...data,id,ownerId:owner.instanceId,element:n});this.positionSummons();
    if(!instant)this.effects.animate(n,[{opacity:0,transform:'translate(-50%,-50%) scale(.3)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:420,key:`summon:${id}`});
  }
  positionSummons() {
    const counts=new Map();
    for(const s of this.summons.values()){
      const owner=this.unit(s.ownerId),index=counts.get(s.ownerId)||0,p=this.point(s.ownerId);counts.set(s.ownerId,index+1);
      s.position={x:p.x+(owner.team==='blue'?1:-1)*(50+index*22),y:p.y+32-index*12};
      s.element.style.left=`${s.position.x}px`;s.element.style.top=`${s.position.y}px`;
    }
  }
  removeSummon(id){const summon=this.summons.get(id);if(!summon)return;this.effects.cancel(`summon:${id}`);summon.element.remove();this.summons.delete(id);}
  syncSummons(items=[]) {
    const active=new Set(items.map(s=>s.id));
    for(const id of this.summons.keys())if(!active.has(id))this.removeSummon(id);
    for(const s of items)this.spawnSummon(s,s.ownerId,{instant:true});
    this.positionSummons();
  }
  ultimate(event) {
    const id=event.actorId,u=this.unit(id);if(!u)return;
    const e=this.effects,p=this.point(id),c=this.definition(id),profile=this.profile(id);
    this.ultimateTicks.set(id,event.tick);
    // Keep every cast in the log; one foreground scene at a time avoids overlapping titles.
    const motif=this.motif(id),targets=(event.targetIds||[]).filter(target=>this.unit(target));
    if(e.time<this.cinematicUntil){e.playEffect(motif,p,{color:profile.color,large:true});e.label(p,event.data.name||c.ultimate.name,profile.color);return;}
    this.onUltimate(c.id,event);
    this.cinematicUntil=e.time+timing.ultimate;
    this.featured.set(id,this.cinematicUntil);
    e.focus(p,profile.color,timing.ultimate);
    e.cutin(characterArt[c.id]?.battle,c.name,profile.color,timing.ultimate);
    e.banner(event.data.name||c.ultimate.name,`${c.name} / ULTIMATE`,'ultimate');
    e.animate(u.element.querySelector('.actor-motion'),[{transform:'scale(1)'},{transform:'scale(1.48) translateY(-8px)',offset:.25},{transform:'scale(1.48) translateY(-8px)',offset:.52},{transform:'scale(1)'}],{duration:timing.ultimate,key:`action:${id}`});
    e.charge(p,profile.color,timing.ultimateHit);
    e.later(()=>{
      const center=motif==='domain'?{x:e.width*.5,y:e.height*.46}:p;
      e.playEffect(motif,center,{color:profile.color,large:true});
      const rounds=Math.min(3,c.ultimate.effects?.find(effect=>effect.type==='multi_hit')?.hits||1);
      for(let round=0;round<rounds;round++)for(const target of targets.slice(0,5)){const b=this.point(target);if(target!==id)e.projectile(p,b,profile.color,{type:motif,duration:240,delay:round*120});e.later(()=>e.playEffect(motif==='domain'?'rift':motif,b,{color:profile.color}),240+round*120);}
      if(['star','orb','music'].includes(motif))for(let i=0;i<3;i++){const angle=i*Math.PI*2/3;e.later(()=>e.playEffect(motif,{x:p.x+Math.cos(angle)*90,y:p.y+Math.sin(angle)*65},{color:profile.color}),i*100);}
      e.shake(motif==='music'?3:8);
    },timing.ultimateHit,'cinematic-release');
  }
  combo(event) {
    const ids=[...new Set(event.data.participants||[event.actorId,...(event.targetIds||[])])].filter(id=>this.unit(id)&&!this.dead.has(id)).slice(0,2);
    if(ids.length<2)return;
    const e=this.effects;
    // Combinations outrank solo casts, including a combo caused by that very ultimate.
    e.cancel('cutin');
    for(const id of ids)e.cancel(`action:${id}`);
    this.cinematicUntil=e.time+timing.combo;
    ids.forEach(id=>this.featured.set(id,this.cinematicUntil));
    const center={x:e.width*.5,y:e.height*.43};e.focus(center,'#f2d384',timing.combo);
    e.banner(event.data.name||'跨界连携',ids.map(id=>this.definition(id).name).join(' × '),'combo',ids.map(id=>characterArt[this.definition(id).id]?.portrait).filter(Boolean));
    ids.forEach((id,i)=>this.ghost(id,this.point(id),{x:e.width*(i?.61:.39),y:e.height*.42},1900,true,i*90));
    e.charge(center,'#f2d384',1000);
    e.later(()=>{e.trail({x:e.width*.32,y:e.height*.4},{x:e.width*.68,y:e.height*.6},'#f2d384');e.playEffect('slash',{x:center.x-70,y:center.y},{color:'#7ccfea'});e.playEffect('slash',{x:center.x+70,y:center.y},{color:'#f2857e'});e.playEffect('combo',center,{color:'#f2d384'});e.shake(7);},1000,'cinematic-release');
  }
  kill(event) {
    const e=this.effects,actor=this.definition(event.actorId),target=this.definition(event.targetIds?.[0]);
    e.freeze=this.effects.reduced?0:110;e.shake(7);
    const feed=this.stage.querySelector('.kill-feed'),row=document.createElement('div');
    row.className='kill-feed-row';row.textContent=`${actor?.name||'战场'}  击败  ${target?.name||'对手'}`;feed.prepend(row);while(feed.children.length>3)feed.lastChild.remove();
    e.animate(row,[{opacity:0,transform:'translateX(24px)'},{opacity:1,offset:.12,transform:'translateX(0)'},{opacity:1,offset:.85},{opacity:0,transform:'translateX(10px)'}],{duration:2300,essential:true,cleanup:()=>row.remove()});
    this.danmaku(['这波操作，回放安排！','弹幕：好开！','这就是跨界联动吗？'][this.seen.size%3]);
  }
  danmaku(text) {
    const e=this.effects,host=this.stage.querySelector('.audience-feed');if(e.reduced||host.children.length>=3)return;
    const n=document.createElement('span');n.textContent=text;host.append(n);
    e.animate(n,[{opacity:0,transform:'translateX(35px)'},{opacity:.9,offset:.15,transform:'translateX(0)'},{opacity:.9,offset:.75},{opacity:0,transform:'translateX(-40px)'}],{duration:2200,cleanup:()=>n.remove()});
  }
  event(event) {
    const key=event.id||`${event.type}:${event.tick}:${event.actorId}:${(event.targetIds||[]).join(',')}`;
    if(this.seen.has(key))return;this.seen.add(key);
    const {type,actorId,targetIds=[],data={}}=event;
    if(type==='battle_start'){[...this.units.keys()].forEach((id,i)=>this.enter(id,i));}
    if(type==='character_enter')this.enter(actorId);
    if(type==='character_attack'){this.attackTicks.set(actorId,event.tick);this.attack(actorId,targetIds[0]);}
    if(type==='skill_cast')this.skill(event);
    if(type==='damage'||type==='character_hit'||type==='ultimate_hit'){
      const isUlt=type==='ultimate_hit'||(this.ultimateTicks.get(actorId)===event.tick&&data.name===this.definition(actorId)?.ultimate.name);
      const delay=isUlt?timing.ultimateHit:this.skillTicks?.get(actorId)===event.tick?timing.skillHit:this.attackTicks.get(actorId)===event.tick?timing.attackHit:0;
      for(const id of targetIds)this.hit(id,data,delay);
    }
    if(type==='heal')for(const id of targetIds)this.effects.number(this.point(id),data.amount,{heal:true});
    if(type==='character_death')this.death(actorId);
    if(type==='character_revive')for(const id of targetIds)this.revive(id);
    if(type==='summon_spawn')this.spawnSummon(data,actorId);
    if(type==='summon_expire')this.removeSummon(data.summonId);
    if(type==='summon_attack'){
      const summon=this.summons.get(data.summonId);
      for(const target of targetIds)this.effects.projectile(summon?.position||this.point(actorId),this.point(target),this.profile(actorId).color,{type:this.motif(actorId)});
    }
    if(type==='resource_change'&&data.amount>0&&data.value===data.max)this.effects.label(this.point(actorId),`${data.label||data.resource}已满`,this.profile(actorId).color);
    if(['mark','skill_copy','energy_steal','self_destruct','execute'].includes(type)){
      const labels={mark:data.name||'施加标记',skill_copy:'技能复制',energy_steal:'能量夺取',self_destruct:'自爆',execute:'斩杀'};
      this.effects.label(this.point(actorId),labels[type],this.profile(actorId).color);
      if(type==='self_destruct')this.effects.playEffect('explosion',this.point(actorId),{color:this.profile(actorId).color,large:true});
      if(type==='energy_steal')for(const id of targetIds)this.effects.projectile(this.point(id),this.point(actorId),this.profile(actorId).color);
      if(type==='mark'||type==='execute')for(const id of targetIds)this.effects.playEffect(type==='execute'?'slash':'rift',this.point(id),{color:this.profile(actorId).color});
    }
    if(type==='ultimate_cast'||type==='ultimate_start')this.ultimate(event);
    if(type==='interaction_trigger'||type==='combo_trigger')this.combo(event);
    if(type==='kill')this.kill(event);
    if(type==='battle_victory')this.finish(data.winner||this.unit(actorId)?.team||'blue');
    if(type==='battle_defeat')this.finish(data.winner||(this.unit(actorId)?.team==='red'?'blue':'red'));
  }
  sync(frame,{instant=false}={}) {
    for(const unit of frame.characters){const el=this.unit(unit.instanceId)?.element;if(!el)continue;
      el.querySelector('.field-hp i').style.transform=`scaleX(${Math.max(0,unit.hp/unit.maxHp)})`;
      el.querySelector('.field-energy i').style.transform=`scaleX(${Math.max(0,unit.energy/unit.maxEnergy)})`;
      el.classList.toggle('ready',unit.isAlive&&unit.energy>=unit.maxEnergy);
      el.classList.toggle('low-health',unit.isAlive&&unit.hp/unit.maxHp<=.25);
      el.querySelector('.field-state').textContent=unit.isAlive?(unit.shield>0?'护盾':unit.energy>=unit.maxEnergy?'大招就绪':unit.hp/unit.maxHp<=.25?'生命危急':''):'已阵亡';
      const resources=el.querySelector('.field-resource'),definition=characterById[unit.definitionId];
      if(resources)resources.textContent=Object.entries(definition?.resources||{}).map(([key,resource])=>`${resource.label} ${Math.floor((unit.specialResource?.[key]||0)*10)/10}/${resource.max}`).join(' · ');
      if(definition?.id==='jibo')for(const [index,orb] of [...el.querySelectorAll('.actor-orbs i')].entries())orb.hidden=index>=Math.floor(unit.specialResource?.orbs||0);
      if(unit.isAlive&&(this.dead.has(unit.instanceId)||el.classList.contains('departed')))this.revive(unit.instanceId,{instant});
      if(!unit.isAlive){el.classList.add('eliminated');if(instant){this.effects.cancel(`death:${unit.instanceId}`);this.dead.add(unit.instanceId);el.classList.add('departed');}}
    }
    this.syncSummons(frame.summons||[]);
  }
  finish(winner) {
    if(this.finished)return;this.finished=true;
    const e=this.effects;e.clear();e.paused=false;this.cinematicUntil=0;
    for(const u of this.units.values()){
      if(u.team===winner&&!this.dead.has(u.instanceId)){e.animate(u.element.querySelector('.actor-motion'),[{transform:'translateY(0)'},{transform:'translateY(-12px) scale(1.08)',offset:.4},{transform:'translateY(0)'}],{duration:750});}
      else if(winner!=='draw')u.element.classList.add('defeated');
    }
    if(winner!=='draw')e.playEffect('ultimate',{x:e.width*.5,y:e.height*.4},{color:winner==='blue'?'#7dd8ff':'#ff9186'});
  }
  pause(value){this.effects.paused=value;}
  setSpeed(value){this.effects.speed=value;}
  update(ms){this.effects.update(ms);}
  clear(){this.effects.clear();}
  destroy(){for(const id of this.summons.keys())this.removeSummon(id);this.effects.destroy();this.seen.clear();}
}
