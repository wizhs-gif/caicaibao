import { characterById } from '../data/characters.js';
import { characterArt } from '../animations/animationPresets.js';
import { esc, roles, time } from './views.js';

export function mvpMetrics(recording, series) {
  const r = recording.result;
  const unit = r.characters.find(u => u.instanceId === r.mvp) || r.characters[0];
  const stats = unit.statistics, team = r.teams[unit.team];
  const share = (value, total) => total > 0 ? Math.min(100, value / total * 100) : 0;
  return {
    unit, stats,
    deaths: recording.events.filter(e => e.type === 'character_death' && e.actorId === unit.instanceId).length,
    participation: share(stats.kills + stats.assists, team.kills),
    damageShare: share(stats.damageDealt, team.damageDealt),
    tankShare: share(stats.damageTaken, team.damageTaken),
    awards: series.history.filter(match => match.characters.find(u => u.instanceId === match.mvp)?.definitionId === unit.definitionId).length,
  };
}

export function mvpShowcase(recording, series) {
  const m = mvpMetrics(recording, series), c = characterById[m.unit.definitionId], a = characterArt[c.id];
  const portrait = a ? `<img src="${a?.body==='half'?a.battle:a.portrait}" alt="${esc(c.name)}" decoding="async">` : `<span class="mvp-initial">${esc(c.name.slice(0,2))}</span>`;
  const figure = a ? `<img src="${a.battle}" alt="" decoding="async">` : `<span class="mvp-initial">${esc(c.name.slice(0,2))}</span>`;
  const metrics = [
    ['KP%', '参团率', m.participation, '%'], ['DMG%', '伤害占比', m.damageShare, '%'],
    ['DT%', '承伤占比', m.tankShare, '%'], ['ULT', '大招释放', m.stats.ultimatesUsed, ''],
    ['MVP', '本系列获选', m.awards, ''],
  ];
  return `<section class="mvp-showcase ${m.unit.team}" aria-label="本局最佳选手 ${esc(c.name)}" style="--mvp-color:${esc(c.color)}" data-art="${a?'image':'monogram'}" data-body="${a?.body==='half'?'half':'full'}">
    <div class="mvp-stage-light" aria-hidden="true"></div><div class="mvp-light-sweep" aria-hidden="true"></div>
    <header class="mvp-showcase-header"><div class="mvp-name"><span>${m.unit.team==='blue'?'不设限战队':'破局者战队'} / ${roles[c.role]}</span><h1>${esc(c.name)}</h1></div><div class="mvp-award-title"><p>PLAYER OF THE GAME</p><span>本局最佳选手 <b>MVP</b></span></div></header>
    <div class="mvp-showcase-scene"><div class="mvp-portrait-panel">${portrait}<span class="mvp-portrait-caption">${esc(c.name)}<small>${esc(c.id.toUpperCase())}</small></span></div>
      <div class="mvp-performance"><div class="mvp-stage-lines" aria-hidden="true"></div><span class="mvp-watermark" aria-hidden="true">MVP</span><div class="mvp-hero-figure">${figure}</div>
        <div class="mvp-kda"><span>K / D / A<small>击杀 / 阵亡 / 助攻</small></span><strong>${m.stats.kills}<i>/</i>${m.deaths}<i>/</i>${m.stats.assists}</strong></div>
        <div class="mvp-signature"><span>${esc(c.ultimate.name)}</span><small>本局时长 ${time(recording.result.tick)}</small></div>
        <div class="mvp-impact"><span>总伤害 <b>${Math.round(m.stats.damageDealt).toLocaleString('en-US')}</b></span><span>总治疗 <b>${Math.round(m.stats.healingDone).toLocaleString('en-US')}</b></span></div>
      </div></div>
    <dl class="mvp-metric-strip">${metrics.map(([tag,label,value,suffix],i)=>`<div style="--metric-order:${i}"><dt><b>${tag}</b><span>${label}</span></dt><dd><span data-count="${Math.round(value)}">${Math.round(value)}</span><small>${suffix}</small></dd></div>`).join('')}</dl>
  </section>`;
}
