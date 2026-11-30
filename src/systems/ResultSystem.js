import { deepFreeze } from '../data/freeze.js';
import { deriveSeed } from './Random.js';

export function teamHpRatio(engine, team) {
  const members = engine.state.characters.filter((item) => item.team === team);
  return members.reduce((sum, item) => sum + item.hp, 0) / members.reduce((sum, item) => sum + item.maxHp, 0);
}

export function eliminationResult(engine) {
  const blueAlive = engine.state.characters.some((item) => item.team === 'blue' && item.isAlive);
  const redAlive = engine.state.characters.some((item) => item.team === 'red' && item.isAlive);
  if (blueAlive && redAlive) return null;
  if (!blueAlive && !redAlive) return { winner: 'draw', reason: 'draw' };
  return { winner: blueAlive ? 'blue' : 'red', reason: 'elimination' };
}

export function timeoutResult(engine) {
  const blue = teamHpRatio(engine, 'blue');
  const red = teamHpRatio(engine, 'red');
  if (Math.abs(blue - red) < 0.000001) return { winner: 'draw', reason: 'timeout' };
  return { winner: blue > red ? 'blue' : 'red', reason: 'timeout' };
}

export function teamSummary(engine, team) {
  const members = engine.state.characters.filter((item) => item.team === team);
  const sum = (key) => engine.round(members.reduce((total, item) => total + item.statistics[key], 0));
  return {
    damageDealt: sum('damageDealt'),
    damageTaken: sum('damageTaken'),
    healingDone: sum('healingDone'),
    kills: sum('kills'),
    assists: sum('assists'),
    ultimatesUsed: sum('ultimatesUsed'),
    survivors: members.filter(({ isAlive }) => isAlive).length,
    hpRatio: engine.round(teamHpRatio(engine, team)),
    synergiesTriggered: engine.state.synergyTriggerCounts[team],
    interactionsTriggered: engine.state.interactionTriggerCounts[team],
  };
}

export function mvpScore(character) {
  return character.statistics.damageDealt * 0.3 + character.statistics.damageTaken * 0.1
    + character.statistics.healingDone * 0.2 + character.statistics.kills * 100 + character.statistics.assists * 40
    + character.statistics.ultimateImpact * 0.2;
}

export function teamBestCharacters(characters) {
  return ['blue', 'red'].map(team => characters.filter(c => c.team === team)
    .sort((a, b) => mvpScore(b) - mvpScore(a) || a.instanceId.localeCompare(b.instanceId))[0]).filter(Boolean);
}

function buildStory(engine, ending, mvp, highlights) {
  const winnerText = ending.winner === 'draw' ? '双方战成平局' : `${ending.winner === 'blue' ? '蓝方' : '红方'}取胜`;
  const reasonText = ending.reason === 'timeout' ? '通过剩余生命比例判定' : ending.reason === 'draw' ? '双方同时倒下' : '完成团灭';
  const story = [`${winnerText}，${reasonText}，比赛在 ${engine.round(engine.state.tick / 10, 1)} 秒结束。`];
  story.push(`MVP ${mvp.definition.name}：造成 ${Math.round(mvp.statistics.damageDealt)} 伤害、${mvp.statistics.kills} 次击杀、${mvp.statistics.assists} 次助攻，关键影响值 ${Math.round(mvp.statistics.ultimateImpact)}。`);

  const key = [...highlights].sort((left, right) => {
    const impact = (event) => engine.events
      .filter((candidate) => candidate.tick === event.tick && candidate.actorId === event.actorId && ['damage', 'heal', 'shield'].includes(candidate.type))
      .reduce((sum, candidate) => sum + (candidate.data.amount ?? 0), 0);
    return impact(right) - impact(left) || left.tick - right.tick;
  })[0];
  if (key) {
    const actor = engine.state.characters.find(({ instanceId }) => instanceId === key.actorId);
    story.push(`事件记录：${engine.round(key.tick / 10, 1)} 秒，${actor?.definition.name ?? '战场'}触发“${key.data.name ?? key.type}”。`);
  } else {
    story.push('本局没有单一爆发转折，胜负来自持续伤害、治疗与承伤效率。');
  }

  const earlyDeath = [...engine.state.characters]
    .filter(({ deathTick }) => deathTick != null && deathTick < engine.state.tick * 0.5)
    .sort((left, right) => left.deathTick - right.deathTick)[0];
  const unusedReady = [...engine.state.characters]
    .filter(({ ultimateReadyTicks, statistics }) => ultimateReadyTicks >= 40 && statistics.ultimatesUsed === 0)
    .sort((left, right) => right.ultimateReadyTicks - left.ultimateReadyTicks)[0];
  const lowImpactDamageUltimate = [...engine.state.characters]
    .filter(({ definition, statistics }) => statistics.ultimatesUsed > 0
      && definition.ultimate.effects.some(({ type }) => type === 'damage')
      && statistics.ultimateImpact / statistics.ultimatesUsed < 60)
    .sort((left, right) => left.statistics.ultimateImpact / left.statistics.ultimatesUsed - right.statistics.ultimateImpact / right.statistics.ultimatesUsed)[0];
  if (earlyDeath) {
    story.push(`${earlyDeath.definition.name}在 ${engine.round(earlyDeath.deathTick / 10, 1)} 秒率先阵亡，此后仍有 ${engine.round((engine.state.tick - earlyDeath.deathTick) / 10, 1)} 秒无法参与战斗。`);
  } else if (unusedReady) {
    story.push(`${unusedReady.definition.name}的大招长时间蓄满却未找到释放窗口，错失了改变战局的机会。`);
  } else if (lowImpactDamageUltimate) {
    story.push(`${lowImpactDamageUltimate.definition.name}的伤害型大招单次平均影响仅 ${Math.round(lowImpactDamageUltimate.statistics.ultimateImpact / lowImpactDamageUltimate.statistics.ultimatesUsed)}，实际结算有限。`);
  } else {
    story.push('事件数据未显示明显的早期阵亡或蓄满未放，差距来自技能、大招与承伤效率的累积。');
  }
  return story;
}

export function settleBattle(engine, ending) {
  if (engine.state.finished) return engine.state.result;
  const ranked = [...engine.state.characters].sort((left, right) => mvpScore(right) - mvpScore(left) || left.instanceId.localeCompare(right.instanceId));
  const resultId = `battle_${deriveSeed(
    engine.seed,
    JSON.stringify(engine.teams),
    JSON.stringify(engine.tactics),
    engine.firstTeam,
    engine.state.tick,
    ending.winner,
    ending.reason,
  ).toString(16)}`;
  const highlights = engine.events.filter(({ type }) => ['ultimate_cast', 'interaction_trigger', 'kill'].includes(type)).slice(0, 8);
  const story = buildStory(engine, ending, ranked[0], highlights);
  engine.emit('battle_end', null, [], { winner: ending.winner, reason: ending.reason, text: story[0] });
  const result = {
    id: resultId,
    winner: ending.winner,
    reason: ending.reason,
    tick: engine.state.tick,
    duration: engine.state.tick / 10,
    characters: engine.state.characters.map((character) => engine.snapshotCharacter(character)),
    teams: { blue: teamSummary(engine, 'blue'), red: teamSummary(engine, 'red') },
    mvp: ranked[0]?.instanceId ?? null,
    story,
    highlights,
    seriesInteractionCounts: { ...engine.seriesInteractionCounts },
  };
  engine.state.finished = true;
  engine.state.result = result;
  engine.output = { events: engine.events, frames: engine.frames, result };
  deepFreeze(engine.output);
  deepFreeze(engine.state);
  return result;
}
