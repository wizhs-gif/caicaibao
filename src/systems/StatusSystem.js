export const NEGATIVE_STATUSES = new Set(['debuff', 'stun', 'silence', 'taunted', 'dot', 'mark', 'confuse']);

export function statusTicks(seconds) {
  return Math.max(1, Math.round(seconds * 10));
}

export function hasStatus(character, type) {
  return character.statusEffects.some((status) => status.type === type && status.remainingTicks > 0);
}

export function addStatus(target, status) {
  if (!target.isAlive) return;
  const existing = target.statusEffects.find((item) => item.type === status.type && item.name === status.name && item.stat === status.stat && (status.type !== 'mark' || item.sourceTeam === status.sourceTeam));
  if (existing) {
    existing.remainingTicks = Math.max(existing.remainingTicks, status.remainingTicks);
    if (status.value != null) existing.value = status.value;
    if (status.type === 'taunted') {
      existing.sourceId = status.sourceId;
      existing.remainingTicks = status.remainingTicks;
    }
    if (status.type === 'mark') existing.stacks = Math.min(status.max || 1, (existing.stacks || 0) + (status.stacks || 1));
    return;
  }
  target.statusEffects.push({ ...status });
}

export function updateStatuses(engine) {
  for (const character of engine.state.characters) {
    if (!character.isAlive) continue;
    character.cooldowns.skill = Math.max(0, engine.round(character.cooldowns.skill - 0.1));
    character.cooldowns.ultimate = Math.max(0, engine.round(character.cooldowns.ultimate - 0.1));
    for (const status of [...character.statusEffects]) {
      const due = status.intervalTicks == null || engine.state.tick % status.intervalTicks === 0;
      if (status.type === 'dot' && due) {
        const source = engine.state.characters.find(({ instanceId }) => instanceId === status.sourceId) ?? null;
        engine.applyDamage(character, status.amount, source, { canCrit: false, allowRetaliation: false, name: status.name });
      }
    }
  }
  for (const character of engine.state.characters) {
    if (!character.isAlive) continue;
    for (const status of character.statusEffects) status.remainingTicks = Math.max(0, status.remainingTicks - 1);
    character.statusEffects = character.statusEffects.filter(({ remainingTicks }) => remainingTicks > 0);
  }
}
