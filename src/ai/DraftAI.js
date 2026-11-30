import { characterById } from '../data/characters.js';
import { counters } from '../data/counters.js';
import { getSynergies } from '../data/synergies.js';

function powerScore(character) {
  const { hp, atk, def, spd, critRate } = character.stats;
  return hp * 0.015 + atk * 0.5 + def * 0.32 + spd * 0.16 + critRate * 80;
}

function countRole(ids, role) {
  return ids.filter((id) => characterById[id].role === role).length;
}

export function scoreDraftChoice({ id, type, team, teams, available, rng }) {
  const candidate = characterById[id];
  const enemy = team === 'blue' ? 'red' : 'blue';
  const ownPicks = teams[team];
  const enemyPicks = teams[enemy];
  let score = powerScore(candidate);

  if (type === 'ban') {
    score += getSynergies([...enemyPicks, id]).length * 80;
    score += counters.filter(({ source, target }) => source === id && ownPicks.includes(target)).length * 45;
  } else {
    const roleCount = countRole(ownPicks, candidate.role);
    score += roleCount === 0 ? 120 : -roleCount * 42;
    score += getSynergies([...ownPicks, id]).length * 110;
    score += counters.filter(({ source, target }) => source === id && enemyPicks.includes(target)).length * 55;
    score -= counters.filter(({ source, target }) => target === id && enemyPicks.includes(source)).length * 25;

    const picksRemaining = 5 - ownPicks.length;
    const missingRoles = ['carry', 'tank', 'support', 'assassin'].filter((role) => countRole(ownPicks, role) === 0);
    if (picksRemaining <= missingRoles.length && missingRoles.includes(candidate.role)) score += 180;
  }

  return score + rng() * 0.01 + available.indexOf(id) * -0.00001;
}

