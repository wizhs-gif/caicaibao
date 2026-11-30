import { shouldUseUltimate as evaluateUltimate } from '../ai/UltimateAI.js';
import { setResource, consumeResource } from './ResourceSystem.js';
import { dispatchPassive } from './PassiveSystem.js';
import { hasStatus } from './StatusSystem.js';

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function noteReady(character, tick) {
  if (character.energy < character.maxEnergy) return;
  if (character.readySinceTick == null) character.readySinceTick = tick;
}

export function addCharge(engine, character, amount, reason) {
  if (!character?.isAlive || character.definition.ultimate.chargeType !== reason) return;
  character.energy = clamp(character.energy + amount, 0, character.maxEnergy);
  noteReady(character, engine.state.tick);
}

export function grantEnergyPercent(engine, character, percent) {
  if (!character?.isAlive || percent <= 0) return;
  const key = character.definition.ultimate.chargeType === 'resource' && character.definition.ultimate.consumeResource;
  if (key) {
    const spec = character.definition.resources[key];
    setResource(engine, character, key, character.specialResource[key] + spec.max * percent / 100, {reason:'能量补给'});
    return;
  }
  character.energy = clamp(character.energy + character.maxEnergy * percent / 100, 0, character.maxEnergy);
  noteReady(character, engine.state.tick);
}

export function syncResourceCharge(engine, character, resource, value, maximum) {
  setResource(engine,character,resource,value,{max:maximum});
}

export function updateUltimateCharge(engine, character) {
  if (!character.isAlive) return;
  addCharge(engine, character, 0.4, 'time');
  if (character.hp / character.maxHp <= 0.45) addCharge(engine, character, 2, 'low_hp');
  const ownRatio = engine.teamHpRatio(character.team);
  const enemyRatio = engine.teamHpRatio(character.team === 'blue' ? 'red' : 'blue');
  if (ownRatio + 0.05 < enemyRatio) addCharge(engine, character, 1.4, 'comeback');
  if (character.energy >= character.maxEnergy && character.cooldowns.ultimate <= 0) character.ultimateReadyTicks += 1;
}

export function shouldUseUltimate(engine, actor, targets) {
  return evaluateUltimate(engine, actor, targets);
}

export function performUltimate(engine, actor, targets) {
  if(!actor.isAlive || actor.energy<actor.maxEnergy || actor.cooldowns.ultimate>0 || actor.lastUltimateTick===engine.state.tick || !targets.length || hasStatus(actor,'stun') || hasStatus(actor,'silence'))return false;
  const ultimate = actor.definition.ultimate;
  if(ultimate.consumeResource && (actor.specialResource[ultimate.consumeResource]||0)<(actor.definition.resources?.[ultimate.consumeResource]?.max || actor.maxEnergy))return false;
  actor.energy = 0;
  actor.readySinceTick = null;
  actor.lastUltimateTick = engine.state.tick;
  actor.cooldowns.ultimate = ultimate.cooldown ?? 14;
  if (ultimate.consumeResource) consumeResource(engine,actor,ultimate.consumeResource,actor.specialResource[ultimate.consumeResource],ultimate.name);
  actor.statistics.ultimatesUsed += 1;
  engine.emit('ultimate_cast', actor.instanceId, targets.map(({ instanceId }) => instanceId), {
    name: ultimate.name,
    ultimateId: ultimate.id,
    color: actor.definition.color,
  });
  const impact = engine.executeEffects(actor, ultimate.effects, targets, { name: ultimate.name });
  actor.statistics.ultimateImpact += impact;
  if(!actor.isAlive)return true;
  dispatchPassive(engine,'afterUltimate',actor,{targets});
  for (const ally of engine.state.characters.filter((item) => item.team === actor.team && item !== actor && item.isAlive)) {
    engine.addCharge(ally, 18, 'ally_event');
  }
  engine.triggerInteractions('on_ultimate_used', actor);
  return true;
}
