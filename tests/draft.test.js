import test from 'node:test';
import assert from 'node:assert/strict';

import { characters, characterById } from '../src/data/characters.js';
import { counters } from '../src/data/counters.js';
import { getSynergies, synergies } from '../src/data/synergies.js';
import { DraftSystem } from '../src/systems/DraftSystem.js';
import { SeriesSystem } from '../src/systems/SeriesSystem.js';
import { characterAssets } from '../src/data/characterAssets.js';

const expectedIds = ['faker','bin','jamie','sakiko','anon','chovy','knight','369','jackeylove','zmjjkk','danking','uzi','theshy','tomori','mutsumi','gojo','chunli','akuma','mai','kurumi','taffy','jibo','dafeiyu','machikane','teio','peashooter','sunflower','cherry','jerry','doraemon','tom','kirby'];

test('character pool is complete, ordered, deeply frozen, and covers all charge modes', () => {
  assert.deepEqual(characters.map(({ id }) => id), expectedIds);
  assert.equal(characters.length, 32);
  assert.equal(Object.keys(characterById).length, 32);
  for (const character of characters) {
    assert.equal(characterById[character.id], character);
    assert.ok(character.franchise);
    assert.ok(['carry', 'tank', 'support', 'assassin'].includes(character.role));
    assert.ok(character.description);
    assert.match(character.color, /^#[0-9a-f]{6}$/i);
    assert.ok(character.stats.hp > 0 && character.stats.atk > 0 && character.stats.def >= 0);
    assert.ok(character.skill.id && character.skill.name && character.skill.cooldown > 0);
    assert.ok(character.passive.name && character.passive.description);
    assert.ok(character.ultimate.id && character.ultimate.name && character.ultimate.maxEnergy > 0);
    assert.equal(character.assets.portrait, characterAssets[character.id]?.portrait ?? null);
    assert.ok(Object.isFrozen(character));
    assert.ok(Object.isFrozen(character.stats));
    assert.ok(Object.isFrozen(character.skill.effects));
  }
  assert.deepEqual(
    new Set(characters.map(({ ultimate }) => ultimate.chargeType)),
    new Set(['damage_taken', 'damage_dealt', 'kill', 'low_hp', 'comeback', 'time', 'resource', 'ally_event', 'combo']),
  );
});

test('synergies require all participants and counter data references valid characters', () => {
  assert.ok(synergies.length >= 4);
  assert.deepEqual(getSynergies(['faker', 'bin']).map(({ id }) => id), ['mid_top_link']);
  assert.deepEqual(getSynergies(['faker']), []);
  assert.deepEqual(getSynergies(['faker', 'bin', 'sakiko']).map(({ id }) => id), ['mid_top_link']);
  for (const counter of counters) {
    assert.ok(characterById[counter.source]);
    assert.ok(characterById[counter.target]);
    assert.ok(counter.description);
  }
});

test('draft enforces the B2 P2 B2 P3 sequence without duplicates', () => {
  const draft = new DraftSystem('draft-contract');
  const selections = expectedIds.slice(0, 18);
  const expectedTurns = [
    ['blue', 'ban'], ['red', 'ban'], ['blue', 'ban'], ['red', 'ban'],
    ['blue', 'pick'], ['red', 'pick'], ['blue', 'pick'], ['red', 'pick'],
    ['blue', 'ban'], ['red', 'ban'], ['blue', 'ban'], ['red', 'ban'],
    ['blue', 'pick'], ['red', 'pick'], ['blue', 'pick'], ['red', 'pick'],
    ['blue', 'pick'], ['red', 'pick'],
  ];
  selections.forEach((id, index) => {
    assert.deepEqual([draft.turn.team, draft.turn.type], expectedTurns[index]);
    assert.equal(draft.select(id).accepted, true);
  });
  assert.equal(draft.complete, true);
  assert.equal(draft.turn, null);
  assert.deepEqual(draft.bans, { blue: ['faker', 'jamie', 'jackeylove', 'danking'], red: ['bin', 'sakiko', 'zmjjkk', 'uzi'] });
  assert.equal(draft.teams.blue.length, 5);
  assert.equal(draft.teams.red.length, 5);
  assert.equal(new Set(draft.history.map(({ id }) => id)).size, 18);
  assert.throws(() => draft.select('kirby'), /complete/i);
});

test('draft rejects unknown and unavailable characters without advancing', () => {
  const draft = new DraftSystem(9);
  assert.throws(() => draft.select('missing'), /unknown/i);
  assert.deepEqual(draft.turn, { team: 'blue', type: 'ban' });
  draft.select('faker');
  const turn = { ...draft.turn };
  assert.throws(() => draft.select('faker'), /available/i);
  assert.deepEqual(draft.turn, turn);
  assert.equal(draft.history.length, 1);
});

test('draft AI is deterministic and completes a role-aware legal draft', () => {
  const runDraft = () => {
    const draft = new DraftSystem('auto-draft');
    while (!draft.complete) draft.autoTurn();
    return draft;
  };
  const first = runDraft();
  const second = runDraft();
  assert.deepEqual(first.history, second.history);
  assert.equal(new Set(first.history.map(({ id }) => id)).size, 18);
  for (const team of ['blue', 'red']) {
    const roles = new Set(first.teams[team].map((id) => characterById[id].role));
    assert.ok(roles.size >= 3, `${team} should draft at least three roles`);
  }
});

test('series replays draws, swaps initiative after decisive rounds, and ends at two wins', () => {
  const teams = { blue: expectedIds.slice(0, 5), red: expectedIds.slice(5, 10) };
  const series = new SeriesSystem(teams, 'series-seed');
  const firstOptions = series.battleOptions({ blue: 'offensive', red: 'defensive' });
  assert.equal(firstOptions.firstTeam, 'blue');
  assert.deepEqual(firstOptions.teams, teams);
  const draw = { id: 'draw-1', winner: 'draw' };
  assert.equal(series.record(draw), true);
  assert.equal(series.record(draw), false);
  assert.deepEqual(series.score, { blue: 0, red: 0 });
  assert.equal(series.round, 1);
  assert.equal(series.firstTeam, 'blue');
  const redraft=()=>{const d=new DraftSystem(series.draftSeed(),{globalBans:series.globalBans});while(!d.complete)d.autoTurn();series.acceptDraft(d);};
  redraft();
  assert.notEqual(series.battleOptions({}).seed, firstOptions.seed);
  assert.equal(series.record({ id: 'blue-1', winner: 'blue', seriesInteractionCounts: { combo: 1 } }), true);
  assert.deepEqual(series.score, { blue: 1, red: 0 });
  assert.equal(series.round, 2);
  assert.equal(series.firstTeam, 'red');
  redraft();
  assert.deepEqual(series.battleOptions({}).seriesInteractionCounts, { combo: 1 });
  const final = { id: 'blue-2', winner: 'blue' };
  assert.equal(series.record(final), true);
  assert.equal(series.record({ ...final }), false);
  assert.deepEqual(series.score, { blue: 2, red: 0 });
  assert.equal(series.finished, true);
  assert.equal(series.round, 2);
  assert.throws(() => series.record({ id: 'late', winner: 'red' }), /finished/i);
});
