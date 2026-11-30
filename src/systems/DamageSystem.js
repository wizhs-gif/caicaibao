import { dispatchPassive, passiveMultiplier } from './PassiveSystem.js';
import { hasStatus } from './StatusSystem.js';
import { getSynergies } from '../data/synergies.js';
import { removeSummons } from './SummonSystem.js';

export function applyHealing(engine, target, amount, source = target) {
  if (!target?.isAlive || amount <= 0) return 0;
  const healingPower = passiveMultiplier(engine, 'healing', source);
  const actual = Math.min(target.maxHp - target.hp, amount * healingPower * (engine.sustainMultiplier ?? 1));
  target.hp = Math.min(target.maxHp, Math.max(0, target.hp + actual));
  source.statistics.healingDone += actual;
  if (actual > 0) engine.emit('heal', source.instanceId, [target.instanceId], { amount: engine.round(actual), name: '治疗' });
  return actual;
}

export function refreshSynergies(engine, team) {
  engine.state.activeSynergies[team] = getSynergies(engine.state.characters.filter(u=>u.team===team&&u.isAlive).map(u=>u.definitionId));
}

export function processDeath(engine, target, killer) {
  if (target.deathProcessed) return;
  target.deathProcessed = true;
  target.deathTick = engine.state.tick;
  engine.lastDeathTick = engine.state.tick;
  target.isAlive = false;
  target.hp = 0;
  target.shield = 0;
  removeSummons(engine,target.instanceId);
  engine.emit('character_death', target.instanceId, [], { name: target.definition.name, text: `${target.definition.name} 倒下了` });
  engine.triggerInteractions('on_ally_death', target, { team: target.team, allowDeadParticipants: true });
  if (killer && killer.team !== target.team) {
    killer.statistics.kills += 1;
    engine.addCharge(killer, killer.maxEnergy, 'kill');
    engine.emit('kill', killer.instanceId, [target.instanceId], { name: '击杀', text: `${killer.definition.name} 击败了 ${target.definition.name}` });
    for (const ally of engine.state.characters.filter((item) => item.team === killer.team && item.isAlive && item !== killer)) {
      if (!target.damageSources[ally.instanceId]) continue;
      ally.statistics.assists += 1;
      engine.emit('assist', ally.instanceId, [target.instanceId], { name: '助攻' });
    }
    dispatchPassive(engine, 'kill', killer, { target });
    engine.triggerInteractions('on_kill', killer);
  }
  refreshSynergies(engine, target.team);
  dispatchPassive(engine,'afterDeath',target,{source:killer});
}

export function applyDamage(engine, target, rawDamage, source = null, options = {}) {
  if (!target?.isAlive || rawDamage <= 0 || hasStatus(target, 'invincibility')) return 0;
  if (!options.trueDamage && dispatchPassive(engine, 'dodge', target, { source })) {
    engine.emit('buff', target.instanceId, [target.instanceId], { name: '闪避', text: `${target.definition.name} 闪避了攻击` });
    return 0;
  }

  let damage = rawDamage;
  if (source && !options.trueDamage) damage *= passiveMultiplier(engine, 'outgoingDamage', source, { target });
  if (source && !options.trueDamage) {
    const marked=target.statusEffects.filter(s=>s.type==='mark'&&s.sourceTeam===source.team&&s.remainingTicks>0);
    damage*=1+marked.reduce((sum,s)=>sum+(s.damageBonus||0)*(s.stacks||1),0);
  }
  if (!options.trueDamage) damage *= passiveMultiplier(engine, 'incomingDamage', target, { source });
  const criticalChance = source ? engine.getEffectiveStat(source, 'critRate') + (options.bonusCrit ?? 0) : 0;
  const isCritical = options.canCrit !== false && source && engine.rng() < criticalChance;
  if (isCritical) damage *= engine.getEffectiveStat(source, 'critDamage');
  damage = Math.max(1, damage);

  const shieldAbsorbed = Math.min(target.shield, damage);
  target.shield = Math.max(0, target.shield - shieldAbsorbed);
  const hpDamage = Math.min(target.hp, damage - shieldAbsorbed);
  target.hp = Math.max(0, target.hp - hpDamage);
  const actual = shieldAbsorbed + hpDamage;
  target.statistics.damageTaken += actual;
  if (source) {
    source.statistics.damageDealt += actual;
    target.damageSources[source.instanceId] = (target.damageSources[source.instanceId] ?? 0) + actual;
    engine.addCharge(source, actual * 0.24, 'damage_dealt');
  }
  engine.addCharge(target, actual * 0.24, 'damage_taken');
  engine.emit('damage', source?.instanceId ?? null, [target.instanceId], {
    amount: engine.round(actual),
    shieldAbsorbed: engine.round(shieldAbsorbed),
    isCritical: Boolean(isCritical),
    name: options.name ?? '伤害',
  });

  if (source && isCritical) dispatchPassive(engine, 'critical', source, { target });
  if (source && options.lifesteal) engine.applyHealing(source, actual * options.lifesteal, source);
  if (target.hp <= 0) processDeath(engine, target, source);
  dispatchPassive(engine, 'afterDamaged', target, { source, amount: actual, allowRetaliation: options.allowRetaliation });
  return actual;
}
