// Standalone schema validation: no engine or data-module imports.
export const EFFECT_TYPES = new Set(['damage', 'heal', 'shield', 'buff', 'debuff', 'control', 'taunt', 'energy', 'resource', 'cleanse', 'dot', 'stealth', 'invincibility', 'revive', 'summon', 'mark', 'confuse', 'steal_energy', 'copy_skill', 'self_destruct', 'execute', 'multi_hit']);
export const TARGET_TYPES = new Set(['selected', 'self', 'participants', 'all_allies', 'all_enemies', 'lowest_hp_ally', 'lowest_hp', 'lowest_hp_percent', 'highest_atk', 'enemy_carry', 'enemy_support', 'random_enemy', 'dead_ally', 'highest_energy', 'marked_enemy']);
export const PASSIVE_TYPES = new Set(['low_hp_power', 'role_damage', 'resource_on_action', 'healing_power', 'synergy_guard', 'execute_bonus', 'periodic_heal', 'retaliate', 'dodge', 'crit_ramp', 'ally_energy', 'kill_haste', 'shield_power', 'low_hp_crit', 'damage_reduction', 'skill_stealth', 'rules']);
const RULE_TRIGGERS = new Set(['battle_start', 'afterAttack', 'afterSkill', 'afterUltimate', 'afterDamaged', 'kill', 'allySkill', 'tick', 'afterDeath']);
const INTERACTION_TRIGGERS = new Set(['battle_start', 'on_skill_used', 'on_ultimate_used', 'on_attack', 'on_low_hp', 'on_ally_death', 'on_synergy_activated']);
const CHARGE_TYPES = new Set(['comeback', 'damage_dealt', 'damage_taken', 'resource', 'ally_event', 'combo', 'kill', 'time', 'low_hp']);
const STAT_KEYS = ['hp', 'atk', 'def', 'spd', 'critRate', 'critDamage'];
export const ROSTER_IDS = Object.freeze(['faker', 'bin', 'jamie', 'sakiko', 'anon', 'chovy', 'knight', '369', 'jackeylove', 'zmjjkk', 'danking', 'uzi', 'theshy', 'tomori', 'mutsumi', 'gojo', 'chunli', 'akuma', 'mai', 'kurumi', 'taffy', 'jibo', 'dafeiyu', 'machikane', 'teio', 'peashooter', 'sunflower', 'cherry', 'jerry', 'doraemon', 'tom', 'kirby']);
function check(condition, message) { if (!condition) throw new Error(`Roster data: ${message}`); }
function finite(value, name, min = -Infinity, max = Infinity) { check(Number.isFinite(value) && value >= min && value <= max, `${name} must be finite in [${min}, ${max}]`); }
function unique(items, key, label) { const values = items.map((item) => item[key]); check(values.every((value) => typeof value === 'string' && value.length), `${label} missing ${key}`); check(new Set(values).size === values.length, `${label} duplicate ${key}`); }
function effects(items, owner, resources, allowParticipants = false) {
  check(Array.isArray(items) && items.length > 0, `${owner} needs effects`);
  for (const effect of items) {
    check(EFFECT_TYPES.has(effect.type), `${owner} unknown effect ${effect.type}`);
    check(TARGET_TYPES.has(effect.target) && (allowParticipants || effect.target !== 'participants'), `${owner} unknown target ${effect.target}`);
    for (const [key, value] of Object.entries(effect)) if (typeof value === 'number') finite(value, `${owner}.${key}`);
    if (['damage', 'multi_hit', 'execute', 'self_destruct', 'copy_skill', 'summon'].includes(effect.type)) finite(effect.multiplier, `${owner}.multiplier`, 0.01, 10);
    if (['heal', 'shield', 'energy', 'resource', 'dot', 'steal_energy'].includes(effect.type)) finite(effect.amount ?? (effect.type === 'heal' ? 0 : undefined), `${owner}.amount`);
    if (['buff', 'debuff'].includes(effect.type)) { check(STAT_KEYS.includes(effect.stat), `${owner} invalid stat`); finite(effect.value, `${owner}.value`, -0.9, 2); }
    if (['buff', 'debuff', 'control', 'taunt', 'dot', 'stealth', 'invincibility', 'mark', 'confuse', 'summon'].includes(effect.type)) finite(effect.duration, `${owner}.duration`, 0.05, 60);
    if (effect.type === 'control') check(['stun', 'silence'].includes(effect.status), `${owner} invalid control`);
    if (effect.type === 'resource') { check(typeof effect.resource === 'string', `${owner} missing resource key`); if (effect.target === 'self' && resources) check(resources[effect.resource], `${owner} undeclared resource ${effect.resource}`); }
    if (effect.type === 'multi_hit') { finite(effect.hits, `${owner}.hits`, 1, 8); check(Number.isInteger(effect.hits), `${owner} noninteger hits`); }
    if (effect.type === 'execute') finite(effect.threshold, `${owner}.threshold`, 0, 0.35);
    if (effect.type === 'revive') { finite(effect.hpRatio, `${owner}.hpRatio`, 0.01, 1); check(effect.maxPerTarget === 1, `${owner} revive cap must be 1`); }
    if (effect.type === 'mark') { check(typeof effect.mark === 'string' && effect.mark.length, `${owner} missing mark`); finite(effect.stacks, `${owner}.stacks`, 1, 5); finite(effect.max, `${owner}.max`, 1, 5); finite(effect.damageBonus, `${owner}.damageBonus`, 0, 0.3); }
    if (effect.type === 'summon') { check(typeof effect.name === 'string' && effect.name.length, `${owner} unnamed summon`); finite(effect.count, `${owner}.count`, 1, 3); finite(effect.interval, `${owner}.interval`, 0.1, 30); }
  }
}
export function validateRoster(roster, { expectedCount = 32 } = {}) {
  check(Array.isArray(roster) && roster.length === expectedCount, `expected ${expectedCount} characters`);
  unique(roster, 'id', 'characters'); unique(roster.map((item) => item.skill), 'id', 'skills'); unique(roster.map((item) => item.ultimate), 'id', 'ultimates');
  if (expectedCount === 32) check(ROSTER_IDS.every((id) => roster.some((item) => item.id === id)), 'roster differs from the required 32 IDs');
  for (const item of roster) {
    check(['carry', 'assassin', 'support', 'tank'].includes(item.role), `${item.id} invalid role`);
    for (const field of ['name', 'description', 'franchise', 'color']) check(typeof item[field] === 'string' && item[field].length, `${item.id} missing ${field}`);
    check(Array.isArray(item.tags) && item.tags.length > 0, `${item.id} missing tags`);
    for (const key of STAT_KEYS) finite(item.stats[key], `${item.id}.stats.${key}`, key === 'critRate' ? 0 : 0.01, key === 'critRate' ? 1 : Infinity);
    check(item.resources && typeof item.resources === 'object', `${item.id} missing resources`);
    for (const [key, config] of Object.entries(item.resources)) { check(config.label, `${item.id}.${key} missing label`); finite(config.max, `${item.id}.${key}.max`, 1, 1000); finite(config.initial, `${item.id}.${key}.initial`, 0, config.max); }
    const passive = item.passive?.effect; check(PASSIVE_TYPES.has(passive?.type), `${item.id} invalid passive`);
    check(item.passive.name && item.passive.description, `${item.id} incomplete passive`);
    if (passive.type === 'resource_on_action') check(item.resources[passive.resource], `${item.id} undeclared passive resource`);
    if (passive.type === 'rules') {
      check(Array.isArray(passive.rules) && passive.rules.length, `${item.id} empty passive rules`); unique(passive.rules, 'id', `${item.id} rules`);
      for (const entry of passive.rules) {
        check(RULE_TRIGGERS.has(entry.trigger), `${item.id} invalid rule trigger`);
        for (const key of ['every', 'intervalTicks', 'cooldownTicks', 'maxPerBattle']) if (entry[key] !== undefined) { finite(entry[key], `${item.id}.${key}`, 1); check(Number.isInteger(entry[key]), `${item.id}.${key} not integer`); }
        if (entry.condition?.resource) { const { key, min } = entry.condition.resource; check(item.resources[key], `${item.id} undeclared condition resource`); finite(min, `${item.id} resource condition`, 0, item.resources[key].max); }
        for (const key of ['ownHpBelow', 'ownHpAbove']) if (entry.condition?.[key] !== undefined) finite(entry.condition[key], `${item.id} condition.${key}`, 0, 1);
        if (entry.trigger === 'afterDeath') check(entry.effects.every((effect) => effect.type === 'revive'), `${item.id} death rule must use supported revive effects`);
        effects(entry.effects, `${item.id}.${entry.id}`, item.resources);
      }
    }
    for (const action of [item.skill, item.ultimate]) { check(action.name && action.description, `${item.id} incomplete action`); check(TARGET_TYPES.has(action.target) && !['selected', 'participants'].includes(action.target), `${item.id} invalid action target`); effects(action.effects, `${item.id}.${action.id}`, item.resources); }
    finite(item.skill.cooldown, `${item.id} cooldown`, 1, 30);
    check(CHARGE_TYPES.has(item.ultimate.chargeType), `${item.id} invalid charge type`); finite(item.ultimate.maxEnergy, `${item.id} maxEnergy`, 1, 1000);
    const ai = item.ultimate.ai; check(ai && TARGET_TYPES.has(ai.targetPreference), `${item.id} missing AI target`); finite(ai.basePriority, `${item.id} priority`, 0, 100); finite(ai.threshold, `${item.id} AI threshold`, 1, 150); finite(ai.maxHoldTicks, `${item.id} hold ticks`, 1, 1000);
    for (const key of ['ownHpBelow', 'targetHpBelow', 'emergencyHp']) if (ai[key] !== undefined) finite(ai[key], `${item.id} ai.${key}`, 0, 1);
    for (const key of ['minEnemies', 'minAllies']) if (ai[key] !== undefined) finite(ai[key], `${item.id} ai.${key}`, 1, 5);
    if (ai.comboWeight !== undefined) finite(ai.comboWeight, `${item.id} comboWeight`, 0, 30);
    if (ai.resourceThreshold) { check(item.resources[ai.resourceThreshold.key], `${item.id} missing AI resource`); finite(ai.resourceThreshold.min, `${item.id} AI resource threshold`, 0, item.resources[ai.resourceThreshold.key].max); }
    if (item.ultimate.chargeType === 'resource') { check(item.resources[item.ultimate.consumeResource], `${item.id} missing consumed resource`); check(item.ultimate.maxEnergy === item.resources[item.ultimate.consumeResource].max, `${item.id} inconsistent resource charge cap`); }
    for (const key of ['idle', 'enter', 'attack', 'skill', 'hit', 'death', 'ultimate', 'color', 'effect']) check(typeof item.animationProfile?.[key] === 'string' && item.animationProfile[key].length, `${item.id} missing animation ${key}`);
  }
  return true;
}
function participants(items, roster, label) { const ids = new Set(roster.map((item) => item.id)); unique(items, 'id', label); for (const item of items) { check(item.participants.length >= 2 && new Set(item.participants).size === item.participants.length, `${item.id} invalid participants`); for (const id of item.participants) check(ids.has(id), `${item.id} missing participant ${id}`); } }
export function validateInteractions(items, roster) {
  check(items.length === 18, 'expected 18 interactions'); participants(items, roster, 'interactions'); unique(items, 'eventId', 'interaction events');
  for (const item of items) { check(INTERACTION_TRIGGERS.has(item.trigger), `${item.id} invalid trigger`); if (item.actor) check(item.participants.includes(item.actor), `${item.id} actor not participant`); check(item.dialogue?.text && item.participants.includes(item.dialogue.speaker), `${item.id} invalid dialogue`); for (const key of ['maxPerBattle', 'maxPerSeries']) { finite(item[key], `${item.id}.${key}`, 1, 10); check(Number.isInteger(item[key]), `${item.id} invalid cap`); } check(item.maxPerSeries >= item.maxPerBattle, `${item.id} series cap below battle cap`); effects(item.effects, item.id, null, true); }
  return true;
}
export function validateSynergies(items, roster) { participants(items, roster, 'synergies'); for (const item of items) { check(STAT_KEYS.includes(item.effect?.stat), `${item.id} invalid synergy stat`); finite(item.effect.value, `${item.id} synergy value`, 0, 0.3); } return true; }
export function validateCounters(items, roster) { const ids = new Set(roster.map((item) => item.id)); for (const item of items) check(ids.has(item.source) && ids.has(item.target) && item.source !== item.target, 'invalid counter reference'); return true; }
