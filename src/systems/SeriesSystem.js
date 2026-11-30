import { deriveSeed } from './Random.js';
import { teamBestCharacters } from './ResultSystem.js';
import { characterById } from '../data/characters.js';

export class SeriesSystem {
  constructor(teams, seed = 'series', bestOf = 3) {
    if (!teams?.blue?.length || !teams?.red?.length) throw new Error('Series requires blue and red teams');
    if (![3, 5].includes(bestOf)) throw new RangeError('赛制必须为 BO3 或 BO5');
    this.bestOf = bestOf;
    this.winsRequired = (bestOf + 1) / 2;
    this.teams = { blue: [...teams.blue], red: [...teams.red] };
    this.seed = seed;
    this.score = { blue: 0, red: 0 };
    this.round = 1;
    this.firstTeam = 'blue';
    this.finished = false;
    this.history = [];
    this.globalBans = [];
    this.lastRoundBans = [];
    this.needsDraft = false;
    this.seriesInteractionCounts = {};
    this._resultObjects = new WeakSet();
    this._resultIds = new Set();
    this._attempt = 0;
  }

  record(result) {
    if (!result || !['blue', 'red', 'draw'].includes(result.winner)) throw new Error('Invalid battle result');
    if (this._resultObjects.has(result) || (result.id != null && this._resultIds.has(result.id))) return false;
    if (this.finished) throw new Error('Series is finished');

    this._resultObjects.add(result);
    if (result.id != null) this._resultIds.add(result.id);
    this.history.push(result);
    this._attempt += 1;
    if (result.seriesInteractionCounts) {
      this.seriesInteractionCounts = { ...result.seriesInteractionCounts };
    }

    this.needsDraft = true;
    this.lastRoundBans = [];
    // Draws replay with a new draft, but do not exhaust the series character pool.
    if (result.winner === 'draw') return true;
    this.lastRoundBans = teamBestCharacters(result.characters ?? []).map(c => ({ team: c.team, id: c.definitionId }));
    for (const { id } of this.lastRoundBans) if (!this.globalBans.includes(id)) this.globalBans.push(id);
    this.score[result.winner] += 1;
    if (this.score[result.winner] >= this.winsRequired) {
      this.finished = true;
      return true;
    }
    this.round += 1;
    this.firstTeam = this.firstTeam === 'blue' ? 'red' : 'blue';
    return true;
  }

  draftSeed() { return deriveSeed(this.seed, this.round, this._attempt, 'draft'); }

  acceptDraft(draft) {
    if (this.finished) throw new Error('Series is finished');
    if (!draft?.complete) throw new Error('Draft is incomplete');
    const ids = [...draft.teams.blue, ...draft.teams.red];
    if (ids.some(id => this.globalBans.includes(id))) throw new Error('Draft contains a globally banned character');
    if (draft.teams.blue.length !== 5 || draft.teams.red.length !== 5 || new Set(ids).size !== 10 || ids.some(id => !characterById[id])) throw new Error('Draft requires ten unique characters');
    this.teams = { blue: [...draft.teams.blue], red: [...draft.teams.red] };
    this.needsDraft = false;
  }

  battleOptions(tactics = {}) {
    if (this.finished) throw new Error('Series is finished');
    if (this.needsDraft) throw new Error('Complete a new draft before the next battle');
    return {
      teams: { blue: [...this.teams.blue], red: [...this.teams.red] },
      seed: deriveSeed(this.seed, this.round, this._attempt),
      tactics: { blue: tactics.blue ?? 'balanced', red: tactics.red ?? 'balanced' },
      firstTeam: this.firstTeam,
      seriesInteractionCounts: { ...this.seriesInteractionCounts },
    };
  }
}
