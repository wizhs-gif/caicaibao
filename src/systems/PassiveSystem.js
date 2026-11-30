import { changeResource } from './ResourceSystem.js';

function noAdjustment() {
  return { multiplier: 0, flat: 0 };
}

export const passiveHandlers = {
  low_hp_power: {
    stat({ character, effect, stat }) {
      if (character.hp / character.maxHp > effect.threshold) return noAdjustment();
      if (stat === 'atk') return { multiplier: effect.atk, flat: 0 };
      if (stat === 'def') return { multiplier: effect.def, flat: 0 };
      return noAdjustment();
    },
  },
  role_damage: {
    outgoingDamage({ target, effect }) {
      return target.definition.role === effect.role ? 1 + effect.value : 1;
    },
  },
  resource_on_action: {
    stat({ character, effect, stat }) {
      if (stat !== 'critRate') return noAdjustment();
      return { multiplier: 0, flat: (character.specialResource[effect.resource] ?? 0) * effect.critPerStack };
    },
    afterAction({ character, effect, engine, succeeded }) {
      if (!succeeded) return;
      changeResource(engine,character,effect.resource,effect.amount,{max:effect.max,reason:character.definition.passive.name});
    },
  },
  healing_power: {
    healing({ effect }) { return 1 + effect.value; },
  },
  synergy_guard: {
    incomingDamage({ character, effect, engine }) {
      return engine.state.activeSynergies[character.team].length ? 1 - effect.value : 1;
    },
  },
  execute_bonus: {
    outgoingDamage({ target, effect }) {
      return target.hp / target.maxHp <= effect.threshold ? 1 + effect.value : 1;
    },
  },
  periodic_heal: {
    tick({ character, effect, engine }) {
      if (engine.state.tick % effect.interval === 0) engine.applyHealing(character, effect.amount, character);
    },
  },
  retaliate: {
    afterDamaged({ character, source, effect, engine, allowRetaliation }) {
      if (!source?.isAlive || !character.isAlive || allowRetaliation === false || engine.rng() >= effect.chance) return;
      engine.applyDamage(source, engine.getEffectiveStat(character, 'atk') * effect.multiplier, character, {
        canCrit: false,
        allowRetaliation: false,
        name: '反击',
      });
    },
  },
  dodge: {
    dodge({ character, effect, engine }) {
      return character.hp / character.maxHp <= effect.threshold && engine.rng() < effect.chance;
    },
  },
  crit_ramp: {
    critical({ character, effect, engine }) {
      engine.addStatus(character, {
        type: 'buff', name: '星火', stat: 'atk', value: effect.value, remainingTicks: engine.statusTicks(effect.duration),
      });
    },
  },
  ally_energy: {
    allySkill({ character, effect, engine }) {
      engine.grantEnergyPercent(character, effect.amount);
    },
  },
  kill_haste: {
    kill({ character, effect, engine }) {
      character.nextActionTick = Math.max(engine.state.tick + 1, character.nextActionTick - effect.ticks);
    },
  },
  shield_power: {
    shield({ effect }) { return 1 + effect.value; },
  },
  low_hp_crit: {
    stat({ character, effect, stat }) {
      if (stat !== 'critRate' || character.hp / character.maxHp > effect.threshold) return noAdjustment();
      return { multiplier: 0, flat: effect.value };
    },
  },
  damage_reduction: {
    incomingDamage({ effect }) { return 1 - effect.value; },
  },
  skill_stealth: {
    afterSkill({ character, effect, engine }) {
      engine.addStatus(character, {
        type: 'stealth', name: '超频隐身', remainingTicks: engine.statusTicks(effect.duration),
      });
    },
  },
};

export function dispatchPassive(engine, trigger, character, context = {}) {
  if (!character || (!character.isAlive && trigger !== 'afterDeath')) return;
  const effect = character.definition.passive.effect;
  if (effect.type === 'rules') return runRules(engine,trigger,character,effect,context);
  const handler = passiveHandlers[effect.type]?.[trigger];
  return handler?.({ engine, character, effect, ...context });
}

function runRules(engine,trigger,character,effect,context) {
  if (trigger === 'stat') {
    let multiplier=0,flat=0;
    for(const adjustment of effect.stats || []) {
      if(adjustment.stat!==context.stat || (adjustment.ownHpBelow!=null && character.hp/character.maxHp>adjustment.ownHpBelow))continue;
      const value=adjustment.resource ? (character.specialResource[adjustment.resource]||0)*(adjustment.perStack||0) : (adjustment.value||0);
      if(adjustment.flat)flat+=value;else multiplier+=value;
    }
    return {multiplier,flat};
  }
  if(engine._passiveDepth && trigger!=='afterDeath')return;
  for(const rule of effect.rules || []) {
    if(rule.trigger!==trigger)continue;
    const state=character.passiveState[rule.id] ||= {seen:0,count:0,lastTick:-Infinity};
    state.seen+=1;
    if(rule.intervalTicks && engine.state.tick%rule.intervalTicks!==0)continue;
    if(rule.every && state.seen%rule.every!==0)continue;
    if(state.count>=(rule.maxPerBattle??Infinity)||engine.state.tick-state.lastTick<(rule.cooldownTicks||0))continue;
    const condition=rule.condition || {}, ratio=character.hp/character.maxHp;
    if(condition.ownHpBelow!=null&&ratio>condition.ownHpBelow)continue;
    if(condition.ownHpAbove!=null&&ratio<condition.ownHpAbove)continue;
    if(condition.resource&&(character.specialResource[condition.resource.key]||0)<condition.resource.min)continue;
    state.count+=1;state.lastTick=engine.state.tick;
    engine.emit('passive_trigger',character.instanceId,[character.instanceId],{name:character.definition.passive.name,ruleId:rule.id});
    engine._passiveDepth=(engine._passiveDepth||0)+1;
    try {
      const selected=context.targets || (context.target?[context.target]:context.source?[context.source]:[character]);
      engine.executeEffects(character,rule.effects,selected,{name:character.definition.passive.name,passive:true,allowDead:trigger==='afterDeath'});
    } finally {engine._passiveDepth-=1;}
  }
}

export function passiveStatAdjustment(engine, character, stat) {
  return dispatchPassive(engine, 'stat', character, { stat }) ?? noAdjustment();
}

export function passiveMultiplier(engine, trigger, character, context = {}) {
  return dispatchPassive(engine, trigger, character, context) ?? 1;
}

