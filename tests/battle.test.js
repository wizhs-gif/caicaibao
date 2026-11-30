import test from 'node:test';
import assert from 'node:assert/strict';

import { characters } from '../src/data/characters.js';
import { BattleEngine } from '../src/systems/BattleEngine.js';

const teams = {
  blue: ['faker', 'bin', 'sakiko', 'anon', 'jamie'],
  red: ['zmjjkk', 'tomori', '369', 'theshy', 'gojo'],
};

function makeEngine(options = {}) {
  return new BattleEngine({ teams, seed: 'battle-test', maxTicks: 750, ...options });
}

function actorEventsAfterDeath(output, instanceId) {
  const death = output.events.find((event) => event.type === 'character_death' && event.actorId === instanceId);
  if (!death) return [];
  const actionTypes = new Set(['character_attack', 'skill_cast', 'ultimate_cast']);
  return output.events.filter((event) => event.actorId === instanceId && event.tick > death.tick && actionTypes.has(event.type));
}

test('battle is deterministic and emits serializable tick-zero frames and ordered events', () => {
  const first = makeEngine().run();
  const second = makeEngine().run();
  assert.deepEqual(first, second);
  assert.equal(first.frames[0].tick, 0);
  assert.equal(first.frames[0].characters.length, 10);
  assert.ok(first.frames.length >= 2);
  assert.ok(first.events.length > 10);
  assert.ok(first.events.every((event, index) => event.id === `event_${String(index + 1).padStart(5, '0')}`));
  assert.ok(first.events.every((event, index) => index === 0 || event.tick >= first.events[index - 1].tick));
  assert.doesNotThrow(() => JSON.stringify(first));
  const sample = first.frames.at(-1).characters[0];
  assert.deepEqual(Object.keys(sample), [
    'instanceId', 'definitionId', 'team', 'hp', 'maxHp', 'energy', 'maxEnergy', 'isAlive',
    'shield', 'cooldowns', 'statusEffects', 'specialResource', 'statistics',
  ]);
  assert.equal(typeof sample.cooldowns.skill, 'number');
});

test('dead characters never act again and each victim has one death and kill processing', () => {
  const output = makeEngine().run();
  const deaths = output.events.filter(({ type }) => type === 'character_death');
  for (const death of deaths) {
    assert.deepEqual(actorEventsAfterDeath(output, death.actorId), []);
    assert.equal(deaths.filter(({ actorId }) => actorId === death.actorId).length, 1);
    assert.equal(output.events.filter(({ type, targetIds }) => type === 'kill' && targetIds.includes(death.actorId)).length, 1);
  }
});

test('simultaneous damage-over-time deaths settle as a draw', () => {
  const engine = new BattleEngine({ teams: { blue: ['faker'], red: ['zmjjkk'] }, seed: 1, maxTicks: 5 });
  for (const character of engine.state.characters) {
    character.hp = 5;
    character.statusEffects.push({ type: 'dot', name: 'Final burn', remainingTicks: 2, amount: 10, sourceId: null });
  }
  const output = engine.run();
  assert.equal(output.result.winner, 'draw');
  assert.equal(output.result.reason, 'draw');
  assert.equal(output.events.filter(({ type }) => type === 'character_death').length, 2);
});

test('silence blocks a ready ultimate and cooldown permits a later recharged cast', () => {
  const engine = new BattleEngine({ teams: { blue: ['gojo'], red: ['tom'] }, seed: 2, maxTicks: 300 });
  const nova = engine.state.characters.find(({ definitionId }) => definitionId === 'gojo');
  const atlas = engine.state.characters.find(({ definitionId }) => definitionId === 'tom');
  atlas.maxHp = 100000;
  atlas.hp = 25000;
  nova.energy = nova.maxEnergy;
  nova.statusEffects.push({ type: 'silence', name: 'Muted', remainingTicks: 2 });
  engine.step();
  assert.equal(engine.events.some(({ type, actorId }) => type === 'ultimate_cast' && actorId === nova.instanceId), false);
  nova.nextActionTick = 2;
  engine.step();
  assert.equal(engine.events.filter(({ type, actorId }) => type === 'ultimate_cast' && actorId === nova.instanceId).length, 1);
  nova.energy = nova.maxEnergy;
  nova.nextActionTick = engine.state.tick + 1;
  engine.step();
  assert.equal(engine.events.filter(({ type, actorId }) => type === 'ultimate_cast' && actorId === nova.instanceId).length, 1, 'ultimate cooldown must prevent an immediate duplicate');
  while (!engine.state.finished && engine.events.filter(({ type, actorId }) => type === 'ultimate_cast' && actorId === nova.instanceId).length < 2) engine.step();
  assert.equal(engine.events.filter(({ type, actorId }) => type === 'ultimate_cast' && actorId === nova.instanceId).length, 2);
});

test('fully charged support holds at full health and casts when allies need recovery', () => {
  const engine = new BattleEngine({ teams: { blue: ['sakiko', 'anon'], red: ['tom'] }, seed: 21, maxTicks: 20 });
  const sakiko = engine.state.characters.find(({ definitionId }) => definitionId === 'sakiko');
  const anon = engine.state.characters.find(({ definitionId }) => definitionId === 'anon');
  sakiko.energy = sakiko.maxEnergy;
  engine.step();
  assert.equal(engine.events.some(({ type, actorId }) => type === 'ultimate_cast' && actorId === sakiko.instanceId), false);
  anon.hp = anon.maxHp * 0.25;
  sakiko.nextActionTick = engine.state.tick + 1;
  engine.step();
  assert.equal(engine.events.filter(({ type, actorId }) => type === 'ultimate_cast' && actorId === sakiko.instanceId).length, 1);
});

test('fully charged offensive ultimate waits for a valuable target window', () => {
  const engine = new BattleEngine({ teams: { blue: ['faker'], red: ['tom'] }, seed: 22, maxTicks: 20 });
  const faker = engine.state.characters.find(({ definitionId }) => definitionId === 'faker');
  const atlas = engine.state.characters.find(({ definitionId }) => definitionId === 'tom');
  atlas.nextActionTick = 999; // Isolate the AI window from Tom's opening stun.
  faker.energy = faker.maxEnergy;
  engine.step();
  assert.equal(engine.events.some(({ type, actorId }) => type === 'ultimate_cast' && actorId === faker.instanceId), false);
  atlas.hp = atlas.maxHp * 0.25;
  faker.hp = faker.maxHp * 0.4;
  faker.nextActionTick = engine.state.tick + 1;
  engine.step();
  assert.equal(engine.events.filter(({ type, actorId }) => type === 'ultimate_cast' && actorId === faker.instanceId).length, 1);
});

test('generic energy grants are normalized to the recipient maximum', () => {
  const engine = new BattleEngine({ teams: { blue: ['sakiko', 'zmjjkk'], red: ['tom'] }, seed: 23, maxTicks: 2 });
  const rookie = engine.state.characters.find(({ definitionId }) => definitionId === 'zmjjkk');
  rookie.hp = rookie.maxHp * 0.5;
  engine.step();
  assert.equal(rookie.maxEnergy, 1);
  assert.equal(rookie.energy, 0.12);
});

test('successful coordinated skill use completes combo charging', () => {
  const engine = new BattleEngine({ teams: { blue: ['sakiko', 'anon'], red: ['tom'] }, seed: 24, maxTicks: 3 });
  const anon = engine.state.characters.find(({ definitionId }) => definitionId === 'anon');
  engine.initialize();
  const sakiko = engine.state.characters[0];
  for (let i = 0; i < 10 && anon.energy < anon.maxEnergy; i++) { sakiko.cooldowns.skill = 0; engine.performSkill(sakiko); }
  assert.equal(anon.energy, anon.maxEnergy);
  assert.equal(engine.events.some(({ type, actorId }) => type === 'skill_cast' && actorId === 'blue_sakiko'), true);
});

test('control skips all actions while cooldowns, shields, and healing remain clamped', () => {
  const engine = new BattleEngine({ teams: { blue: ['sakiko'], red: ['zmjjkk'] }, seed: 3, maxTicks: 5 });
  const sakiko = engine.state.characters[0];
  sakiko.hp = sakiko.maxHp - 1;
  sakiko.shield = 1;
  sakiko.cooldowns.skill = 0.05;
  sakiko.statusEffects.push({ type: 'buff', name: 'Harmless buff', stat: 'atk', value: 0.1, remainingTicks: 5 });
  sakiko.statusEffects.push({ type: 'stun', name: 'Stunned', remainingTicks: 2 });
  engine.step();
  assert.equal(engine.events.some(({ actorId, type }) => actorId === sakiko.instanceId && ['character_attack', 'skill_cast', 'ultimate_cast'].includes(type)), false);
  assert.equal(sakiko.cooldowns.skill, 0);
  engine.applyHealing(sakiko, 9999, sakiko);
  assert.equal(sakiko.hp, sakiko.maxHp);
  engine.applyDamage(sakiko, 9999, engine.state.characters[1], { canCrit: false });
  assert.equal(sakiko.shield, 0);
  assert.ok(sakiko.hp >= 0);
});

test('the same victim cannot be processed as a kill twice in one tick', () => {
  const engine = new BattleEngine({ teams: { blue: ['faker', 'bin'], red: ['zmjjkk'] }, seed: 31, maxTicks: 2 });
  const [faker, bin, rookie] = engine.state.characters;
  engine.applyDamage(rookie, 99999, faker, { canCrit: false });
  engine.applyDamage(rookie, 99999, bin, { canCrit: false });
  assert.equal(engine.events.filter(({ type }) => type === 'character_death').length, 1);
  assert.equal(engine.events.filter(({ type }) => type === 'kill').length, 1);
  assert.equal(faker.statistics.kills + bin.statistics.kills, 1);
});

test('taunt overrides targeting while stealth and invincibility remove illegal enemy targets', () => {
  const engine = new BattleEngine({
    teams: { blue: ['faker'], red: ['tom', 'knight', 'zmjjkk'] },
    seed: 4,
    maxTicks: 2,
    tactics: { blue: 'offensive', red: 'balanced' },
  });
  const [, atlas, pixel, rookie] = engine.state.characters;
  atlas.statusEffects.push({ type: 'taunt', name: 'Challenge', remainingTicks: 10 });
  pixel.statusEffects.push({ type: 'stealth', name: 'Hidden', remainingTicks: 10 });
  rookie.statusEffects.push({ type: 'invincibility', name: 'Untouchable', remainingTicks: 10 });
  engine.step();
  const attack = engine.events.find(({ actorId, type }) => actorId === 'blue_faker' && ['character_attack', 'skill_cast'].includes(type));
  assert.ok(attack);
  assert.deepEqual(attack.targetIds, ['red_tom']);
});

test('taunt only overrides single-target choices and never collapses an all-enemies skill', () => {
  const engine = new BattleEngine({ teams: { blue: ['gojo'], red: ['tom', 'knight'] }, seed: 45, maxTicks: 2 });
  const atlas = engine.state.characters.find(({ definitionId }) => definitionId === 'tom');
  atlas.statusEffects.push({ type: 'taunt', name: 'Challenge', remainingTicks: 10 });
  engine.step();
  const starfall = engine.events.find(({ type, actorId }) => type === 'skill_cast' && actorId === 'blue_gojo');
  assert.deepEqual(new Set(starfall.targetIds), new Set(['red_tom', 'red_knight']));
});

test('highest attack targeting uses live modifiers and lowest_hp_ally uses absolute HP', () => {
  const engine = new BattleEngine({ teams: { blue: ['sakiko'], red: ['tom', 'knight'] }, seed: 46, maxTicks: 2 });
  const sakiko = engine.state.characters[0];
  const atlas = engine.state.characters.find(({ definitionId }) => definitionId === 'tom');
  const pixel = engine.state.characters.find(({ definitionId }) => definitionId === 'knight');
  atlas.statusEffects.push({ type: 'buff', name: 'Power', stat: 'atk', value: 1, remainingTicks: 10 });
  assert.equal(engine.selectTargets(sakiko, 'highest_atk')[0], atlas);

  atlas.team = 'blue';
  pixel.team = 'blue';
  atlas.hp = 100;
  pixel.hp = 80;
  assert.equal(engine.selectTargets(sakiko, 'lowest_hp_ally')[0], pixel);
});

test('a live synergy affects combat and is removed when a required participant dies', () => {
  const engine = new BattleEngine({ teams: { blue: ['faker', 'bin'], red: ['zmjjkk'] }, seed: 5, maxTicks: 4 });
  const faker = engine.state.characters.find(({ definitionId }) => definitionId === 'faker');
  const bin = engine.state.characters.find(({ definitionId }) => definitionId === 'bin');
  const buffedAttack = engine.getEffectiveStat(faker, 'atk');
  engine.applyDamage(bin, 99999, engine.state.characters.at(-1), { canCrit: false });
  assert.equal(bin.isAlive, false);
  assert.ok(engine.getEffectiveStat(faker, 'atk') < buffedAttack);
  assert.equal(engine.state.activeSynergies.blue.some(({ id }) => id === 'mid_top_link'), false);
});

test('interactions have battle and series caps and produce dialogue plus an actual effect', () => {
  const options = { teams: {blue:['sakiko','mutsumi'],red:['tom']}, seed:6,maxTicks:2 };
  const engine = new BattleEngine({...options,seriesInteractionCounts:{silent_understanding:2}});
  const output=engine.run();
  assert.equal(output.events.filter(e=>e.type==='interaction_trigger').length,1);
  assert.equal(output.events.filter(e=>e.type==='special_dialogue').length,1);
  assert.ok(output.frames[0].characters.slice(0,2).every(u=>u.shield>=160));
  assert.equal(output.result.seriesInteractionCounts.silent_understanding,3);
  const capped=new BattleEngine({...options,seriesInteractionCounts:{silent_understanding:3}}).run();
  assert.equal(capped.events.some(e=>e.type==='interaction_trigger'),false);
});

test('attack, ally-death, low-health, and synergy-activation interactions are live hooks', () => {
  const synergyEngine=new BattleEngine({teams:{blue:['sakiko','mutsumi'],red:['tom']},seed:41,maxTicks:1});
  synergyEngine.run();
  assert.ok(synergyEngine.events.some(e=>e.type==='interaction_trigger'&&e.data.trigger==='on_synergy_activated'));
  const attackEngine=new BattleEngine({teams:{blue:['bin','theshy'],red:['tom']},seed:42,maxTicks:80});
  attackEngine.state.characters.at(-1).hp=attackEngine.state.characters.at(-1).maxHp=100000;
  while(!attackEngine.state.finished&&!attackEngine.events.some(e=>e.type==='interaction_trigger'&&e.data.trigger==='on_attack'))attackEngine.step();
  assert.ok(attackEngine.events.some(e=>e.type==='interaction_trigger'&&e.data.trigger==='on_attack'));
  const deathEngine=new BattleEngine({teams:{blue:['theshy','369'],red:['faker']},seed:43,maxTicks:5});
  deathEngine.initialize();
  deathEngine.applyDamage(deathEngine.state.characters[0],99999,deathEngine.state.characters[2],{canCrit:false});
  assert.ok(deathEngine.events.some(e=>e.type==='interaction_trigger'&&e.data.trigger==='on_ally_death'));
  assert.ok(deathEngine.state.characters[1].shield>0);
  const lowEngine=new BattleEngine({teams:{blue:['bin','369'],red:['tom']},seed:44,maxTicks:3});
  lowEngine.state.characters[0].hp=lowEngine.state.characters[0].maxHp*.35;
  lowEngine.step();
  assert.ok(lowEngine.events.some(e=>e.type==='interaction_trigger'&&e.data.trigger==='on_low_hp'));
});

test('all nine ultimate charge types reach full through their own battle conditions', () => {
  const charge = new Map();

  const taken = new BattleEngine({ teams: { blue: ['369'], red: ['tom'] }, seed: 51, maxTicks: 2 });
  const kai = taken.state.characters[0];
  for (let index = 0; index < 5; index += 1) taken.applyDamage(kai, 100, taken.state.characters[1], { canCrit: false, allowRetaliation: false });
  charge.set('damage_taken', kai.energy);

  const dealt = new BattleEngine({ teams: { blue: ['bin'], red: ['tom'] }, seed: 52, maxTicks: 2 });
  const bin = dealt.state.characters[0];
  dealt.applyDamage(dealt.state.characters[1], 600, bin, { canCrit: false });
  charge.set('damage_dealt', bin.energy);

  const killed = new BattleEngine({ teams: { blue: ['zmjjkk'], red: ['knight'] }, seed: 53, maxTicks: 2 });
  const rookie = killed.state.characters[0];
  killed.applyDamage(killed.state.characters[1], 99999, rookie, { canCrit: false });
  charge.set('kill', rookie.energy);

  const tickCases = [
    ['low_hp', 'theshy', 55, (actor) => { actor.hp = actor.maxHp * 0.4; }],
    ['comeback', 'faker', 80, (actor) => { actor.hp = actor.maxHp * 0.25; }],
    ['time', 'gojo', 260, () => {}],
    ['resource', 'jamie', 100, () => {}],
  ];
  for (const [type, id, ticks, arrange] of tickCases) {
    const engine = new BattleEngine({ teams: { blue: [id], red: ['tom'] }, seed: `charge-${type}`, maxTicks: ticks + 2 });
    const actor = engine.state.characters[0];
    const enemy = engine.state.characters[1];
    enemy.maxHp = 100000;
    enemy.hp = 100000;
    actor.statusEffects.push({ type: 'silence', name: 'Charge test', remainingTicks: ticks + 1 });
    actor.statusEffects.push({ type: 'invincibility', name: 'Charge test guard', remainingTicks: ticks + 1 });
    arrange(actor);
    for (let index = 0; index < ticks && !engine.state.finished; index += 1) engine.step();
    charge.set(type, actor.energy);
  }

  const allyEvent = new BattleEngine({ teams: { blue: ['sakiko', 'tomori', 'anon'], red: ['tom'] }, seed: 58, maxTicks: 320 });
  const sakiko = allyEvent.state.characters[0];
  allyEvent.state.characters.at(-1).maxHp = 100000;
  allyEvent.state.characters.at(-1).hp = 100000;
  sakiko.statusEffects.push({ type: 'silence', name: 'Charge test', remainingTicks: 310 });
  for (let index = 0; index < 300 && sakiko.energy < sakiko.maxEnergy && !allyEvent.state.finished; index += 1) allyEvent.step();
  charge.set('ally_event', sakiko.energy);

  const combo = new BattleEngine({ teams: { blue: ['sakiko', 'anon'], red: ['tom'] }, seed: 59, maxTicks: 3 });
  const anon = combo.state.characters[1];
  combo.initialize();
  for (let i=0;i<10&&anon.energy<anon.maxEnergy;i++) {combo.state.characters[0].cooldowns.skill=0;combo.performSkill(combo.state.characters[0]);}
  charge.set('combo', anon.energy);

  assert.deepEqual([...charge.keys()].sort(), ['ally_event', 'combo', 'comeback', 'damage_dealt', 'damage_taken', 'kill', 'low_hp', 'resource', 'time']);
  for (const [type, energy] of charge) {
    const maximum = type === 'kill' ? 1 : type === 'resource' ? 4 : 100;
    assert.equal(energy, maximum, `${type} should reach full charge through its own route`);
  }
});

test('battle responsibilities are exposed as reusable focused systems with passive registry coverage', async () => {
  const [status, damage, skill, ultimate, interaction, result, passive] = await Promise.all([
    import('../src/systems/StatusSystem.js'),
    import('../src/systems/DamageSystem.js'),
    import('../src/systems/SkillSystem.js'),
    import('../src/systems/UltimateSystem.js'),
    import('../src/systems/InteractionSystem.js'),
    import('../src/systems/ResultSystem.js'),
    import('../src/systems/PassiveSystem.js'),
  ]);
  assert.equal(typeof status.updateStatuses, 'function');
  assert.equal(typeof damage.applyDamage, 'function');
  assert.equal(typeof skill.performSkill, 'function');
  assert.equal(typeof ultimate.shouldUseUltimate, 'function');
  assert.equal(typeof interaction.triggerInteractions, 'function');
  assert.equal(typeof result.settleBattle, 'function');
  assert.equal(typeof passive.dispatchPassive, 'function');
  for (const definition of characters) {
    if (definition.passive.effect.type === 'rules') assert.ok(definition.passive.effect.rules.length, definition.id);
    else assert.equal(typeof passive.passiveHandlers[definition.passive.effect.type], 'object', `missing passive handler for ${definition.id}`);
  }
});

test('timeout compares team HP ratios and returns complete team statistics', () => {
  const output = makeEngine({ maxTicks: 1 }).run();
  assert.equal(output.result.reason, 'timeout');
  assert.equal(output.result.tick, 1);
  assert.ok(['blue', 'red', 'draw'].includes(output.result.winner));
  for (const team of ['blue', 'red']) {
    assert.deepEqual(Object.keys(output.result.teams[team]), [
      'damageDealt', 'damageTaken', 'healingDone', 'kills', 'assists', 'ultimatesUsed',
      'survivors', 'hpRatio', 'synergiesTriggered', 'interactionsTriggered',
    ]);
  }
});

test('typical battles feature skills, ultimates, synergies, interactions, and finish near target pacing', () => {
  const output = makeEngine({ seed: 'pacing-seed' }).run();
  const types = new Set(output.events.map(({ type }) => type));
  assert.ok(types.has('skill_cast'));
  assert.ok(types.has('ultimate_cast'));
  assert.ok(types.has('synergy_trigger'));
  assert.ok(types.has('interaction_trigger'));
  assert.ok(output.result.tick >= 350 && output.result.tick <= 750, `battle ended at tick ${output.result.tick}`);
  assert.equal(output.result.duration, output.result.tick / 10);
  assert.ok(output.result.story.length >= 2);
  assert.ok(output.result.highlights.length >= 1);
});

test('result story cites timeline evidence, MVP impact, and contextual underperformance', () => {
  const output = makeEngine({ seed: 'story-seed' }).run();
  assert.ok(output.result.story.length >= 3 && output.result.story.length <= 4);
  assert.ok(output.result.story.some((line) => /MVP/.test(line)));
  assert.ok(output.result.story.some((line) => /(伤害|治疗|承伤|击杀)/.test(line)));
  assert.ok(output.result.story.some((line) => /(阵亡|大招|影响|释放窗口|关键)/.test(line)));
  const mvp = output.result.characters.find(({ instanceId }) => instanceId === output.result.mvp);
  assert.ok(output.result.story.some((line) => line.includes(mvp.definitionId) || line.includes('MVP')));
});

test('settled events, frames, result, and state are immutable', () => {
  const engine = makeEngine({ maxTicks: 2 });
  const output = engine.run();
  assert.ok(Object.isFrozen(output));
  assert.ok(Object.isFrozen(output.events));
  assert.ok(Object.isFrozen(output.frames[0].characters[0].statistics));
  assert.ok(Object.isFrozen(output.result.teams.blue));
  assert.ok(Object.isFrozen(engine.state));
  assert.throws(() => { output.result.winner = 'blue'; }, TypeError);
  assert.throws(() => { output.events.push({}); }, TypeError);
});
