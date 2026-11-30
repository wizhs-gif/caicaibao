/** All character resource mutation lives here, including costs and charge sync. */
export function createResources(definition) {
  return Object.fromEntries(Object.entries(definition.resources || {}).map(([key, spec]) => [key, spec.initial || 0]));
}

export function setResource(engine, unit, key, requested, { max, reason = '资源变化' } = {}) {
  const spec = unit.definition.resources?.[key];
  const limit = spec?.max ?? max;
  if (!Number.isFinite(limit) || limit <= 0) return 0;
  const previous = unit.specialResource[key] || 0;
  const value = engine.round(Math.max(0, Math.min(limit, requested)));
  unit.specialResource[key] = value;
  const ultimate = unit.definition.ultimate;
  if (ultimate.chargeType === 'resource' && ultimate.consumeResource === key) {
    unit.energy = engine.round(unit.maxEnergy * value / limit);
    unit.readySinceTick = unit.energy >= unit.maxEnergy ? (unit.readySinceTick ?? engine.state.tick) : null;
  }
  if (value !== previous) engine.emit('resource_change', unit.instanceId, [unit.instanceId], {
    resource: key, label: spec?.label || key, amount: value - previous, value, max: limit, name: reason,
  });
  return value - previous;
}

export function changeResource(engine, unit, key, amount, options) {
  if (!unit?.isAlive) return 0;
  return setResource(engine, unit, key, (unit.specialResource[key] || 0) + amount, options);
}

export function consumeResource(engine, unit, key, amount, reason) {
  return setResource(engine, unit, key, (unit.specialResource[key] || 0) - amount, { reason });
}
