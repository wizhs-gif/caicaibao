function hasStatus(character, type) {
  return character.statusEffects.some((status) => status.type === type && status.remainingTicks > 0);
}

function lowest(items, score) {
  return [...items].sort((left, right) => score(left) - score(right) || left.instanceId.localeCompare(right.instanceId))[0];
}

function highest(items, score) {
  return [...items].sort((left, right) => score(right) - score(left) || left.instanceId.localeCompare(right.instanceId))[0];
}

export function selectTargets(state, actor, strategy, rng, tactic = 'balanced', effectiveStat = (item, stat) => item.definition.stats[stat]) {
  const allies = state.characters.filter((item) => item.team === actor.team && item.isAlive);
  const opponents = state.characters.filter((item) => item.team !== actor.team && item.isAlive);
  const legalEnemies = opponents.filter((item) => !hasStatus(item, 'stealth') && !hasStatus(item, 'invincibility'));
  if (strategy === 'self') return actor.isAlive ? [actor] : [];
  if (strategy === 'dead_ally') return state.characters.filter(item => item.team === actor.team && !item.isAlive && item.reviveCount < 1).slice(0,1);
  if (strategy === 'all_allies') return allies;
  if (strategy === 'lowest_hp_ally') return allies.length ? [lowest(allies, (item) => item.hp)] : [];
  if (strategy === 'lowest_hp_ally_percent') return allies.length ? [lowest(allies, (item) => item.hp / item.maxHp)] : [];
  if (strategy === 'all_enemies') return legalEnemies;

  // Confusion redirects single-target offensive actions, never heals or team-wide spells.
  if (hasStatus(actor, 'confuse')) {
    const others = allies.filter(item => item !== actor);
    if (others.length) return [others[rng.int(others.length)]];
  }

  const forcedByStatus = actor.statusEffects.find((status) => status.type === 'taunted' && status.remainingTicks > 0);
  if (forcedByStatus) {
    const taunter = legalEnemies.find(({ instanceId }) => instanceId === forcedByStatus.sourceId);
    if (taunter) return [taunter];
  }
  const visibleTaunters = legalEnemies.filter((item) => hasStatus(item, 'taunt'));
  if (visibleTaunters.length) return [visibleTaunters[0]];
  if (!legalEnemies.length) return [];
  if (strategy === 'highest_energy') return [highest(legalEnemies, item => item.energy / item.maxEnergy)];
  if (strategy === 'marked_enemy') return [highest(legalEnemies, item => item.statusEffects.filter(s => s.type === 'mark' && s.sourceTeam === actor.team).reduce((sum,s)=>sum+(s.stacks||1),0))];
  if (strategy === 'lowest_hp') return [lowest(legalEnemies, (item) => item.hp)];
  if (strategy === 'lowest_hp_percent') return [lowest(legalEnemies, (item) => item.hp / item.maxHp)];
  if (strategy === 'highest_atk') return [highest(legalEnemies, (item) => effectiveStat(item, 'atk'))];
  if (strategy === 'enemy_carry') {
    const carries = legalEnemies.filter(({ definition }) => definition.role === 'carry' || definition.role === 'assassin');
    return [highest(carries.length ? carries : legalEnemies, (item) => effectiveStat(item, 'atk'))];
  }
  if (strategy === 'enemy_support') {
    const supports = legalEnemies.filter(({ definition }) => definition.role === 'support');
    return [lowest(supports.length ? supports : legalEnemies, (item) => item.hp / item.maxHp)];
  }
  if (strategy === 'random_enemy') return [legalEnemies[rng.int(legalEnemies.length)]];
  if (tactic === 'offensive') return [highest(legalEnemies, (item) => effectiveStat(item, 'atk'))];
  if (tactic === 'defensive') return [lowest(legalEnemies, (item) => item.hp / item.maxHp)];
  return [lowest(legalEnemies, (item) => item.hp)];
}

