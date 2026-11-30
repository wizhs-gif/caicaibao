import { dispatchPassive, passiveMultiplier } from './PassiveSystem.js';
import { NEGATIVE_STATUSES, hasStatus } from './StatusSystem.js';
import { changeResource, setResource } from './ResourceSystem.js';
import { summon } from './SummonSystem.js';

export function resolveEffectTargets(engine,actor,effect,selected=[],participants=[]) {
  if(effect.target==='selected')return selected;
  if(effect.target==='participants')return participants;
  if(effect.type==='revive'&&effect.target==='self')return [actor];
  return engine.selectTargets(actor,effect.target);
}
function damage(engine,actor,target,effect,context) {
  const raw=Math.max(1,engine.getEffectiveStat(actor,'atk')*(effect.multiplier??1)-engine.getEffectiveStat(target,'def')*.45);
  return engine.applyDamage(target,raw*(effect.executeThreshold&&target.hp/target.maxHp<=effect.executeThreshold?1.35:1),actor,{bonusCrit:effect.bonusCrit,lifesteal:effect.lifesteal,name:context.name,allowRetaliation:context.passive?false:undefined});
}
const COPYABLE=new Set(['damage','multi_hit','heal','shield','buff','debuff','control','taunt','cleanse','dot','mark','confuse','energy','steal_energy','stealth']);
/** Shared by skills, ultimates, passives, summons and interactions. */
export const effectHandlers={
  damage,
  multi_hit(engine,actor,target,effect,context){let impact=0;for(let i=0;i<Math.min(8,effect.hits);i++){if(!actor.isAlive||!target.isAlive)break;impact+=damage(engine,actor,target,effect,context);}return impact;},
  execute(engine,actor,target,effect,context){if(target.hp/target.maxHp>effect.threshold)return damage(engine,actor,target,effect,context);engine.emit('execute',actor.instanceId,[target.instanceId],{name:context.name});return engine.applyDamage(target,target.hp+target.shield+1,actor,{trueDamage:true,canCrit:false,name:context.name});},
  heal(engine,actor,target,effect){return engine.applyHealing(target,(effect.amount||0)+engine.getEffectiveStat(actor,'atk')*(effect.atkMultiplier||0),actor);},
  shield(engine,actor,target,effect,context){const amount=effect.amount*passiveMultiplier(engine,'shield',actor)*engine.sustainMultiplier;target.shield+=amount;engine.emit('shield',actor.instanceId,[target.instanceId],{amount:engine.round(amount),name:context.name||'护盾'});return amount;},
  buff:statEffect,debuff:statEffect,
  control(engine,actor,target,effect,context){const name=effect.name||context.name||'控制';engine.addStatus(target,{type:effect.status,name,remainingTicks:engine.statusTicks(effect.duration)});engine.emit('control',actor.instanceId,[target.instanceId],{name,status:effect.status,duration:effect.duration});return 0;},
  taunt(engine,actor,target,effect){engine.addStatus(target,{type:'taunted',name:'嘲讽',sourceId:actor.instanceId,remainingTicks:engine.statusTicks(effect.duration)});engine.emit('control',actor.instanceId,[target.instanceId],{name:'嘲讽',status:'taunted',duration:effect.duration});return 0;},
  energy(engine,actor,target,effect){engine.grantEnergyPercent(target,effect.amount);return 0;},
  resource(engine,actor,target,effect,context){changeResource(engine,target,effect.resource,effect.amount,{max:effect.max,reason:context.name});return 0;},
  cleanse(engine,actor,target,effect,context){const count=target.statusEffects.length;target.statusEffects=target.statusEffects.filter(({type})=>!NEGATIVE_STATUSES.has(type));engine.emit('cleanse',actor.instanceId,[target.instanceId],{name:context.name,removed:count-target.statusEffects.length});return 0;},
  dot(engine,actor,target,effect,context){engine.addStatus(target,{type:'dot',name:context.name||'持续伤害',amount:effect.amount,sourceId:actor.instanceId,remainingTicks:engine.statusTicks(effect.duration),intervalTicks:effect.interval||10});return 0;},
  stealth:specialStatus,invincibility:specialStatus,
  mark(engine,actor,target,effect,context){engine.addStatus(target,{type:'mark',name:effect.mark,sourceTeam:actor.team,sourceId:actor.instanceId,stacks:effect.stacks||1,max:effect.max||1,damageBonus:effect.damageBonus||0,remainingTicks:engine.statusTicks(effect.duration)});engine.emit('mark',actor.instanceId,[target.instanceId],{name:context.name,mark:effect.mark,stacks:target.statusEffects.find(s=>s.type==='mark'&&s.name===effect.mark)?.stacks||1});return 0;},
  confuse(engine,actor,target,effect,context){engine.addStatus(target,{type:'confuse',name:context.name||'混乱',remainingTicks:engine.statusTicks(effect.duration)});engine.emit('control',actor.instanceId,[target.instanceId],{name:context.name,status:'confuse',duration:effect.duration});return 0;},
  steal_energy(engine,actor,target,effect,context){const fraction=Math.max(0,Math.min(target.energy/target.maxEnergy,effect.amount/100,1-actor.energy/actor.maxEnergy));const key=target.definition.ultimate.chargeType==='resource'&&target.definition.ultimate.consumeResource;if(key)setResource(engine,target,key,target.specialResource[key]-target.definition.resources[key].max*fraction,{reason:context.name});else{target.energy=Math.max(0,target.energy-target.maxEnergy*fraction);target.readySinceTick=null;}engine.grantEnergyPercent(actor,fraction*100);engine.emit('energy_steal',actor.instanceId,[target.instanceId],{name:context.name,amount:engine.round(fraction*100)});return 0;},
  revive(engine,actor,target,effect,context){if(target.isAlive||target.reviveCount>=Math.min(1,effect.maxPerTarget??1))return 0;target.reviveCount+=1;target.isAlive=true;target.deathProcessed=false;target.deathTick=null;target.hp=Math.max(1,target.maxHp*effect.hpRatio);target.shield=0;target.energy=0;target.readySinceTick=null;target.statusEffects=[];target.damageSources={};for(const [key,spec] of Object.entries(target.definition.resources))setResource(engine,target,key,spec.initial,{reason:'复活重置'});target.nextActionTick=engine.state.tick+1;engine.refreshSynergies(target.team);engine.emit('character_revive',actor.instanceId,[target.instanceId],{name:context.name,amount:engine.round(target.hp)});return target.hp;},
  summon(engine,actor,target,effect){return summon(engine,actor,effect);},
  copy_skill(engine,actor,target,effect,context){if(context.copied)return 0;const skill=target.definition.skill;const effects=skill.effects.filter(e=>COPYABLE.has(e.type)).map(e=>{const copy={...e};for(const key of ['multiplier','amount','value','damageBonus','atkMultiplier'])if(typeof copy[key]==='number')copy[key]*=effect.multiplier??1;return copy;});if(!effects.length)return 0;engine.emit('skill_copy',actor.instanceId,[target.instanceId],{name:skill.name,skillId:skill.id});return executeEffects(engine,actor,effects,engine.selectTargets(actor,skill.target),{...context,name:`复制·${skill.name}`,copied:true});},
};
function statEffect(engine,actor,target,effect,context){engine.addStatus(target,{type:effect.type,name:context.name||'属性变化',stat:effect.stat,value:effect.value,remainingTicks:engine.statusTicks(effect.duration)});engine.emit(effect.type,actor.instanceId,[target.instanceId],{name:context.name,stat:effect.stat,value:effect.value,duration:effect.duration});return 0;}
function specialStatus(engine,actor,target,effect){const name=effect.type==='stealth'?'隐身':'无敌';engine.addStatus(target,{type:effect.type,name,remainingTicks:engine.statusTicks(effect.duration)});engine.emit('buff',actor.instanceId,[target.instanceId],{name,duration:effect.duration});return 0;}
export function executeEffect(engine,actor,effect,selected=[],context={}){
  if(!actor.isAlive&&!(context.allowDead&&effect.type==='revive'))return 0;
  const targets=resolveEffectTargets(engine,actor,effect,selected,context.participants).filter(Boolean);
  if(effect.type==='self_destruct'){
    engine.emit('self_destruct',actor.instanceId,targets.map(u=>u.instanceId),{name:context.name});let impact=0;
    for(const target of targets.filter(u=>u.isAlive&&u!==actor))impact+=engine.applyDamage(target,engine.getEffectiveStat(actor,'atk')*effect.multiplier,actor,{canCrit:false,allowRetaliation:false,name:context.name});
    if(actor.isAlive)engine.processDeath(actor,null);return impact;
  }
  const handler=effectHandlers[effect.type];if(!handler)throw new Error(`Unsupported effect: ${effect.type}`);
  let impact=0;for(const target of targets){if(!actor.isAlive&&!(context.allowDead&&effect.type==='revive'))break;if(!target.isAlive&&effect.type!=='revive')continue;impact+=handler(engine,actor,target,effect,context)||0;if(effect.type==='summon')break;}return impact;
}
export function executeEffects(engine,actor,effects,selected,context={}){return effects.reduce((sum,effect)=>sum+executeEffect(engine,actor,effect,selected,context),0);}
export function performSkill(engine,actor){
  if(!actor.isAlive||actor.cooldowns.skill>0||hasStatus(actor,'stun')||hasStatus(actor,'silence'))return false;
  const skill=actor.definition.skill,targets=engine.selectTargets(actor,skill.target);if(!targets.length)return false;
  actor.cooldowns.skill=skill.cooldown;engine.emit('skill_cast',actor.instanceId,targets.map(u=>u.instanceId),{name:skill.name,skillId:skill.id});executeEffects(engine,actor,skill.effects,targets,{name:skill.name});
  if(!actor.isAlive)return true;dispatchPassive(engine,'afterSkill',actor,{targets});const coordinated=engine.state.activeSynergies[actor.team].length>0;
  for(const ally of engine.state.characters.filter(u=>u.team===actor.team&&u!==actor&&u.isAlive)){engine.addCharge(ally,12,'ally_event');if(coordinated)engine.addCharge(ally,12,'combo');dispatchPassive(engine,'allySkill',ally,{actor,skill});}
  engine.triggerInteractions('on_skill_used',actor);return true;
}
export function performAttack(engine,actor){
  if(!actor.isAlive||hasStatus(actor,'stun'))return false;const targets=engine.selectTargets(actor,null);if(!targets.length)return false;const target=targets[0];
  engine.emit('character_attack',actor.instanceId,[target.instanceId],{name:'普通攻击'});damage(engine,actor,target,{multiplier:1},{name:'普通攻击'});
  if(actor.isAlive){dispatchPassive(engine,'afterAttack',actor,{targets,target});engine.triggerInteractions('on_attack',actor,{target});}return true;
}
