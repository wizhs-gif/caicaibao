import { actionInterval } from '../ai/CombatAI.js';
import { selectTargets } from '../ai/TargetAI.js';
import { createBattleState } from './BattleState.js';
import { applyDamage, applyHealing, processDeath, refreshSynergies } from './DamageSystem.js';
import { triggerInteractions } from './InteractionSystem.js';
import { dispatchPassive, passiveStatAdjustment } from './PassiveSystem.js';
import { createRandom } from './Random.js';
import { eliminationResult, settleBattle, teamHpRatio, timeoutResult } from './ResultSystem.js';
import { executeEffect, executeEffects, performAttack, performSkill, resolveEffectTargets } from './SkillSystem.js';
import { addStatus, hasStatus, statusTicks, updateStatuses } from './StatusSystem.js';
import { changeResource } from './ResourceSystem.js';
import { updateSummons } from './SummonSystem.js';
import {
  addCharge,
  grantEnergyPercent,
  performUltimate,
  shouldUseUltimate,
  syncResourceCharge,
  updateUltimateCharge,
} from './UltimateSystem.js';

const TACTICS = new Set(['offensive', 'defensive', 'balanced']);

export class BattleEngine {
  constructor({ teams, seed = 'battle', tactics = { blue: 'offensive', red: 'balanced' }, firstTeam = 'blue', maxTicks = Infinity, seriesInteractionCounts = {} }) {
    if (!['blue', 'red'].includes(firstTeam)) throw new Error('firstTeam must be blue or red');
    this.teams = { blue: [...teams.blue], red: [...teams.red] };
    this.seed = seed;
    this.rng = createRandom(seed);
    this.tactics = {
      blue: TACTICS.has(tactics.blue) ? tactics.blue : 'balanced',
      red: TACTICS.has(tactics.red) ? tactics.red : 'balanced',
    };
    this.firstTeam = firstTeam;
    this.maxTicks = Math.max(1, Math.floor(maxTicks));
    this.seriesInteractionCounts = { ...seriesInteractionCounts };
    this.state = createBattleState(this.teams);
    this.events = [];
    this.frames = [];
    this.output = null;
    this._initialized = false;
    this.lastDeathTick = 0;
    this.suddenDeathTick = null;
    this.suddenDeathLevel = 0;
    this.sustainMultiplier = 1;
  }

  round(value, places = 3) {
    const factor = 10 ** places;
    return Math.round((value + Number.EPSILON) * factor) / factor;
  }

  statusTicks(seconds) { return statusTicks(seconds); }

  emit(type, actorId = null, targetIds = [], data = {}) {
    const event = {
      id: `event_${String(this.events.length + 1).padStart(5, '0')}`,
      tick: this.state.tick,
      type,
      actorId,
      targetIds: [...targetIds],
      data: { ...data },
    };
    this.events.push(event);
    return event;
  }

  initialize() {
    if (this._initialized) return;
    this._initialized = true;
    this.emit('battle_start', null, this.state.characters.map(({ instanceId }) => instanceId), { text: '战斗开始', firstTeam: this.firstTeam });
    for (const team of ['blue', 'red']) {
      for (const synergy of this.state.activeSynergies[team]) {
        const participants = this.participants(team, synergy.participants);
        this.state.synergyTriggerCounts[team] += 1;
        this.emit('synergy_trigger', participants[0]?.instanceId ?? null, participants.map(({ instanceId }) => instanceId), {
          name: synergy.name,
          participants: participants.map(({ instanceId }) => instanceId),
          text: synergy.description,
        });
        for (const participant of participants) this.addCharge(participant, 45, 'combo');
        this.triggerInteractions('on_synergy_activated', participants[0] ?? null, { team, synergy });
      }
    }
    this.triggerInteractions('battle_start');
    for (const unit of this.state.characters) dispatchPassive(this, 'battle_start', unit);
    this.captureFrame();
  }

  participants(team, ids, allowDead = false) {
    return ids
      .map((id) => this.state.characters.find((item) => item.team === team && item.definitionId === id && (allowDead || item.isAlive)))
      .filter(Boolean);
  }

  getEffectiveStat(character, stat) {
    const base = character.definition.stats[stat] ?? 0;
    let multiplier = 0;
    let flat = 0;
    for (const status of character.statusEffects) {
      if (status.remainingTicks <= 0 || status.stat !== stat) continue;
      if (status.flat) flat += status.value;
      else multiplier += status.value;
    }
    for (const synergy of this.state.activeSynergies[character.team]) {
      if (synergy.effect.stat !== stat) continue;
      if (synergy.effect.flat) flat += synergy.effect.value;
      else multiplier += synergy.effect.value;
    }
    const passive = passiveStatAdjustment(this, character, stat);
    return Math.max(0, base * (1 + multiplier + passive.multiplier) + flat + passive.flat);
  }

  selectTargets(actor, strategy) {
    return selectTargets(this.state, actor, strategy, this.rng, this.tactics[actor.team], (character, stat) => this.getEffectiveStat(character, stat));
  }

  addStatus(target, status) { return addStatus(target, status); }
  addCharge(character, amount, reason) { return addCharge(this, character, amount, reason); }
  grantEnergyPercent(character, percent) { return grantEnergyPercent(this, character, percent); }
  syncResourceCharge(character, resource, value, maximum) { return syncResourceCharge(this, character, resource, value, maximum); }
  changeResource(character, key, amount, options) { return changeResource(this, character, key, amount, options); }
  applyHealing(target, amount, source = target) { return applyHealing(this, target, amount, source); }
  applyDamage(target, rawDamage, source = null, options = {}) { return applyDamage(this, target, rawDamage, source, options); }
  processDeath(target, killer) { return processDeath(this, target, killer); }
  refreshSynergies(team) { return refreshSynergies(this, team); }
  resolveEffectTargets(actor, effect, selected, participants = []) { return resolveEffectTargets(this, actor, effect, selected, participants); }
  executeEffect(actor, effect, selected, context = {}) { return executeEffect(this, actor, effect, selected, context); }
  executeEffects(actor, effects, selected, context = {}) { return executeEffects(this, actor, effects, selected, context); }
  performSkill(actor) { return performSkill(this, actor); }
  performUltimate(actor, targets) { return performUltimate(this, actor, targets); }
  performAttack(actor) { return performAttack(this, actor); }
  triggerInteractions(trigger, actor = null, context = {}) { return triggerInteractions(this, trigger, actor, context); }
  teamHpRatio(team) { return teamHpRatio(this, team); }
  eliminationResult() { return eliminationResult(this); }
  timeoutResult() { return timeoutResult(this); }
  settle(ending) { return settleBattle(this, ending); }

  act(actor) {
    if (!actor.isAlive || hasStatus(actor, 'stun')) return;
    const silenced = hasStatus(actor, 'silence');
    const ultimateTargets = this.selectTargets(actor, actor.definition.ultimate.ai?.targetPreference || actor.definition.ultimate.target);
    let succeeded;
    if (!silenced && shouldUseUltimate(this, actor, ultimateTargets)) {
      this.performUltimate(actor, ultimateTargets);
      succeeded = true;
    } else if (!silenced && actor.cooldowns.skill <= 0) {
      succeeded = this.performSkill(actor);
    } else {
      succeeded = this.performAttack(actor);
    }
    if (actor.isAlive) {
      dispatchPassive(this, 'afterAction', actor, { succeeded });
      actor.nextActionTick = this.state.tick + actionInterval(this, actor);
    }
  }

  updatePersistentEffects() {
    updateStatuses(this);
    updateSummons(this);
    for (const character of this.state.characters) {
      if (!character.isAlive) continue;
      dispatchPassive(this, 'tick', character);
      updateUltimateCharge(this, character);
      if (character.hp / character.maxHp <= 0.4) this.triggerInteractions('on_low_hp', character);
    }
  }

  initiativeOrder() {
    const teamRank = this.firstTeam === 'blue' ? { blue: 0, red: 1 } : { red: 0, blue: 1 };
    return this.state.characters
      .filter((item) => item.isAlive && item.nextActionTick <= this.state.tick)
      .sort((left, right) => teamRank[left.team] - teamRank[right.team]
        || this.getEffectiveStat(right, 'spd') - this.getEffectiveStat(left, 'spd')
        || left.instanceId.localeCompare(right.instanceId));
  }

  snapshotCharacter(character) {
    return {
      instanceId: character.instanceId,
      definitionId: character.definitionId,
      team: character.team,
      hp: this.round(character.hp),
      maxHp: character.maxHp,
      energy: this.round(character.energy),
      maxEnergy: character.maxEnergy,
      isAlive: character.isAlive,
      shield: this.round(character.shield),
      cooldowns: {
        skill: this.round(Math.max(0, character.cooldowns.skill)),
        ultimate: this.round(Math.max(0, character.cooldowns.ultimate)),
      },
      statusEffects: character.statusEffects.map((status) => ({
        type: status.type,
        name: status.name,
        remaining: this.round(status.remainingTicks / 10),
        ...(status.stat ? { stat: status.stat, value: status.value } : {}),
      })),
      specialResource: { ...character.specialResource },
      statistics: Object.fromEntries(Object.entries(character.statistics).map(([key, value]) => [key, this.round(value)])),
    };
  }

  captureFrame() {
    this.frames.push({ tick: this.state.tick, characters: this.state.characters.map((character) => this.snapshotCharacter(character)), summons: this.state.summons.map(s => ({ ...s })) });
  }

  updateSuddenDeath() {
    // No timer decides the winner. A prolonged stalemate progressively exhausts sustain.
    // Explicit finite simulations retain their diagnostic timeout behavior.
    if (Number.isFinite(this.maxTicks)) return;
    const tick = this.state.tick;
    if (this.suddenDeathTick === null) {
      if (tick < 900 || tick - this.lastDeathTick < 450) return;
      this.suddenDeathTick = tick;
    }
    const level = Math.min(5, 1 + Math.floor((tick - this.suddenDeathTick) / 150));
    if (level === this.suddenDeathLevel) return;
    const previous = this.sustainMultiplier;
    this.suddenDeathLevel = level;
    this.sustainMultiplier = Math.max(0, this.round(1 - level * .2));
    for (const unit of this.state.characters) unit.shield *= previous ? this.sustainMultiplier / previous : 0;
    this.emit('sudden_death', null, [], {
      name: level === 1 ? '决战开启' : '决战升级', level,
      sustainMultiplier: this.sustainMultiplier,
      text: level === 5 ? '退路已断！治疗与护盾耗尽，最后的交锋！' : `${level === 1 ? '久战未决，决战开启！' : '决战升级！'}双方治疗与护盾降至 ${Math.round(this.sustainMultiplier * 100)}%，谁能抓住突破口？`,
    });
  }

  step() {
    if (this.state.finished) return this.state.result;
    this.initialize();
    this.state.tick += 1;
    this.updateSuddenDeath();
    this.updatePersistentEffects();
    let ending = this.eliminationResult();
    if (!ending) {
      for (const actor of this.initiativeOrder()) this.act(actor);
      ending = this.eliminationResult();
    }
    this.captureFrame();
    if (!ending && this.state.tick >= this.maxTicks) ending = this.timeoutResult();
    if (ending) return this.settle(ending);
    return null;
  }

  run() {
    this.initialize();
    while (!this.state.finished) this.step();
    return this.output;
  }

  async runAsync({ signal } = {}) {
    this.initialize();
    while (!this.state.finished) {
      if (signal?.aborted) throw new DOMException('比赛准备已取消', 'AbortError');
      for (let i = 0; i < 100 && !this.state.finished; i++) this.step();
      if (!this.state.finished) await new Promise(resolve => setTimeout(resolve, 0));
    }
    return this.output;
  }
}
