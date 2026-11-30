import { characterById } from '../data/characters.js';
import { getSynergies } from '../data/synergies.js';
import { createResources } from './ResourceSystem.js';

function createStatistics() {
  return {
    damageDealt: 0,
    damageTaken: 0,
    healingDone: 0,
    kills: 0,
    assists: 0,
    ultimatesUsed: 0,
    ultimateImpact: 0,
  };
}

function createInstance(team, definitionId, index) {
  const definition = characterById[definitionId];
  if (!definition) throw new Error(`Unknown character: ${definitionId}`);
  const specialResource = createResources(definition);
  const chargeResource = definition.ultimate.chargeType === 'resource' ? definition.ultimate.consumeResource : null;
  const energy = chargeResource ? definition.ultimate.maxEnergy * specialResource[chargeResource] / definition.resources[chargeResource].max : 0;
  return {
    instanceId: `${team}_${definitionId}`,
    definitionId,
    definition,
    team,
    hp: definition.stats.hp,
    maxHp: definition.stats.hp,
    energy,
    maxEnergy: definition.ultimate.maxEnergy,
    isAlive: true,
    shield: 0,
    cooldowns: { skill: 0, ultimate: 0 },
    statusEffects: [],
    specialResource,
    passiveState: {},
    reviveCount: 0,
    statistics: createStatistics(),
    nextActionTick: 1 + index,
    lastUltimateTick: -1,
    readySinceTick: energy >= definition.ultimate.maxEnergy ? 0 : null,
    ultimateReadyTicks: 0,
    deathTick: null,
    deathProcessed: false,
    damageSources: {},
  };
}

export function createBattleState(teams) {
  const characters = [];
  for (const team of ['blue', 'red']) {
    if (!Array.isArray(teams?.[team]) || teams[team].length < 1) throw new Error(`Battle requires ${team} characters`);
    teams[team].forEach((id, index) => characters.push(createInstance(team, id, index)));
  }
  return {
    tick: 0,
    summons: [],
    summonSequence: 0,
    characters,
    activeSynergies: {
      blue: getSynergies(teams.blue),
      red: getSynergies(teams.red),
    },
    synergyTriggerCounts: { blue: 0, red: 0 },
    interactionTriggerCounts: { blue: 0, red: 0 },
    interactionCounts: {},
    interactionLastTicks: {},
    finished: false,
    result: null,
  };
}

