import { characterById, characters } from '../data/characters.js';
import { scoreDraftChoice } from '../ai/DraftAI.js';
import { createRandom } from './Random.js';

export const DRAFT_PHASES = Object.freeze([
  { type: 'ban', count: 2 }, { type: 'pick', count: 2 },
  { type: 'ban', count: 2 }, { type: 'pick', count: 3 },
]);

export class DraftSystem {
  constructor(seed = 'draft', { globalBans = [], firstTeam = 'blue' } = {}) {
    this.seed = seed;
    this.rng = createRandom(seed);
    this.teams = { blue: [], red: [] };
    this.bans = { blue: [], red: [] };
    this.history = [];
    this.globalBans = [...new Set(globalBans)];
    this.schedule = DRAFT_PHASES.flatMap(({ type, count }) =>
      Array.from({ length: count * 2 }, (_, i) => ({
        team: i % 2 ? (firstTeam === 'blue' ? 'red' : 'blue') : firstTeam, type,
      })));
    this.turn = { ...this.schedule[0] };
    this.complete = false;
    this.available = characters.map(({ id }) => id).filter(id => !this.globalBans.includes(id));
    if (this.available.length < this.schedule.length) throw new Error('Not enough available characters for draft');
  }

  select(id) {
    if (this.complete) throw new Error('Draft is complete');
    if (!characterById[id]) throw new Error(`Unknown character: ${id}`);
    const index = this.available.indexOf(id);
    if (index < 0) throw new Error(`Character is not available: ${id}`);

    const { team, type } = this.turn;
    const target = type === 'ban' ? this.bans[team] : this.teams[team];
    target.push(id);
    this.available.splice(index, 1);
    this.history.push({ team, type, id });

    const next = this.schedule[this.history.length];
    this.complete = !next;
    this.turn = next ? { ...next } : null;
    return { accepted: true, team, type, id };
  }

  autoTurn() {
    if (this.complete) throw new Error('Draft is complete');
    const { team, type } = this.turn;
    let bestId = this.available[0];
    let bestScore = -Infinity;
    for (const id of this.available) {
      const score = scoreDraftChoice({
        id,
        type,
        team,
        teams: this.teams,
        available: this.available,
        rng: this.rng,
      });
      if (score > bestScore) {
        bestScore = score;
        bestId = id;
      }
    }
    return this.select(bestId);
  }
}

