export const MAX_SUMMONS_PER_OWNER = 3;

export function summon(engine, owner, effect) {
  const present = engine.state.summons.filter(s => s.ownerId === owner.instanceId).length;
  const count = Math.max(0, Math.min(MAX_SUMMONS_PER_OWNER - present, effect.count || 1));
  for (let i = 0; i < count; i++) {
    const entity = {
      id: `summon_${++engine.state.summonSequence}`, ownerId: owner.instanceId,
      name: effect.name, expires: engine.state.tick + engine.statusTicks(effect.duration),
      interval: engine.statusTicks(effect.interval), nextTick: engine.state.tick + engine.statusTicks(effect.interval),
      multiplier: effect.multiplier,
    };
    engine.state.summons.push(entity);
    engine.emit('summon_spawn', owner.instanceId, [owner.instanceId], { ...entity });
  }
  return count;
}

export function removeSummons(engine, ownerId) {
  engine.state.summons = engine.state.summons.filter(s => {
    if (s.ownerId !== ownerId) return true;
    engine.emit('summon_expire', ownerId, [], { summonId: s.id, name: s.name });
    return false;
  });
}

export function updateSummons(engine) {
  for (const entity of [...engine.state.summons]) {
    if (!engine.state.summons.includes(entity)) continue;
    const owner = engine.state.characters.find(u => u.instanceId === entity.ownerId);
    if (!owner?.isAlive || engine.state.tick >= entity.expires) {
      engine.state.summons = engine.state.summons.filter(s => s.id !== entity.id);
      engine.emit('summon_expire', entity.ownerId, [], { summonId: entity.id, name: entity.name });
      continue;
    }
    if (engine.state.tick < entity.nextTick) continue;
    entity.nextTick += entity.interval;
    const targets = engine.selectTargets(owner, 'lowest_hp_percent');
    if (!targets.length) continue;
    engine.emit('summon_attack', owner.instanceId, targets.map(u => u.instanceId), { summonId: entity.id, name: entity.name });
    engine.executeEffect(owner, { type: 'damage', target: 'selected', multiplier: entity.multiplier }, targets, { name: entity.name });
  }
}
