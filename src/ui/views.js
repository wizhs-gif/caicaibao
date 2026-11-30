import { arenaIcon, teamCrest } from './arenaGraphics.js';
import { characters, characterById } from '../data/characters.js';
import { getSynergies, synergies } from '../data/synergies.js';
import { counters } from '../data/counters.js';
import { characterArt } from '../animations/animationPresets.js';
import { battlefield } from './battlefield.js';

export const roles = { carry: '核心', tank: '先锋', support: '辅助', assassin: '突袭' };
export const franchises = { esports: '电竞', fighter: '格斗', band: '乐队', anime: '动漫', virtual: '虚拟偶像', manga: '漫画', spire: '杀戮尖塔', meme: '网络', uma: '赛马娘', plants: '植物', cartoon: '动画', game: '游戏' };
export const tactics = {
  offensive: { name: '强攻', subtitle: '锁定核心，先发制人', text: '优先集火敌方输出，以击杀窗口争夺主动。', icon: 'attack' },
  defensive: { name: '固守', subtitle: '保护核心，稳住阵线', text: '重视保护与治疗，优先在危险时刻释放救援技能。', icon: 'shield' },
  balanced: { name: '运营', subtitle: '调度资源，组合制胜', text: '利用队友增益与组合时机，让整支队伍协同发力。', icon: 'combo' }
};
const chargeNames={damage_taken:'承伤充能',damage_dealt:'伤害充能',kill:'击杀充能',low_hp:'低血量充能',comeback:'逆风充能',time:'时间充能',resource:'资源充能',ally_event:'队友事件充能',combo:'组合充能'};
export const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const fmt = n => new Intl.NumberFormat('zh-CN',{maximumFractionDigits:0}).format(Number(n)||0);
export const time = ticks => `${String(Math.floor(ticks / 600)).padStart(2,'0')}:${String(Math.floor(ticks / 10)%60).padStart(2,'0')}`;
export const icon = arenaIcon;
export function emblem(c, extra='') {
  const mark = /^[a-z]/i.test(c.name) ? c.name.slice(0,2).toUpperCase() : c.name.slice(-2);
  const art=characterArt[c.id];
  return `<span class="emblem ${extra} ${art?'has-photo':''}" style="--character-color:${esc(c.color||'#71c7ff')}" aria-hidden="true"><span>${esc(mark)}</span>${art?`<img class="character-photo" src="${extra==='selection-art'?art.select:art.portrait}" alt="" decoding="async" loading="lazy">`:''}</span>`;
}
export function characterDetail(id, compact=false) {
  const c=characterById[id]; if(!c) return '<p>选择角色以查看技能与阵容关系。</p>';
  const relations=synergies.filter(s=>s.participants.includes(id));
  const matchups=counters.filter(s=>s.source===id||s.target===id);
  return `<div class="detail-heading">${emblem(c)}<div><span class="muted">${franchises[c.franchise]} / ${roles[c.role]}</span><h2>${esc(c.name)}</h2></div></div>
    <p class="character-description">${esc(c.description)}</p>
    ${Object.keys(c.resources||{}).length?`<p class="character-resources">${Object.values(c.resources).map(resource=>`${esc(resource.label)}：${resource.initial||0} / ${resource.max}`).join(' · ')}</p>`:''}
    ${compact?'':`<div class="stat-grid">${[['生命',c.stats.hp],['攻击',c.stats.atk],['防御',c.stats.def],['速度',c.stats.spd]].map(([k,v])=>`<div><span>${k}</span><strong>${v}</strong></div>`).join('')}</div>`}
    <div class="abilities"><div><span class="ability-type">被动</span><h3>${esc(c.passive.name)}</h3><p>${esc(c.passive.description)}</p></div><div><span class="ability-type">主动 · ${c.skill.cooldown}s</span><h3>${esc(c.skill.name)}</h3><p>${esc(c.skill.description)}</p></div><div class="ultimate-detail"><span class="ability-type">${chargeNames[c.ultimate.chargeType]||'专属充能'}</span><h3>${icon('bolt',16)} ${esc(c.ultimate.name)}</h3><p>${esc(c.ultimate.description)}</p></div></div>
    <div class="relations"><h3>阵容关系</h3>${relations.length?relations.map(s=>`<p><strong>${esc(s.name)}</strong><span>${s.participants.map(p=>esc(characterById[p]?.name||p)).join(' + ')} · ${esc(s.description)}</span></p>`).join(''):'<p class="muted">自由搭配，补足队伍定位。</p>'}${compact?'':matchups.map(s=>`<p><strong>克制关系</strong><span>${esc(characterById[s.source]?.name)} → ${esc(characterById[s.target]?.name)}：${esc(s.description)}</span></p>`).join('')}</div>`;
}
export function roster(team, ids, bans=[], active=false) {
  const combos=getSynergies(ids);
  return `<aside class="roster ${team} ${active?'current-team':''}"><div class="roster-heading"><span class="team-dot"></span><h2>${team==='blue'?'你的战队':'AI 战队'}</h2><span>${ids.length}/5</span></div>
    <div class="roster-slots">${Array.from({length:5},(_,i)=>{const c=characterById[ids[i]];return c?`<button class="roster-slot filled" data-action="detail" data-id="${c.id}">${emblem(c)}<span><strong>${esc(c.name)}</strong><small>${roles[c.role]}</small></span><b class="slot-number">0${i+1}</b></button>`:`<div class="roster-slot empty"><span class="empty-mark">+</span><span>等待选手入场</span><b class="slot-number">0${i+1}</b></div>`;}).join('')}</div>
    <div class="bans"><span>禁用</span>${Array.from({length:4},(_,i)=>{const c=characterById[bans[i]];return c?`<span title="${esc(c.name)}" class="banned-emblem">${emblem(c)}${icon('ban',18)}</span>`:'<span class="ban-empty">—</span>';}).join('')}</div>
    <div class="team-synergies"><h3>阵容羁绊 <span>${combos.length}</span></h3>${combos.length?combos.map(s=>`<p title="${esc(s.description)}">${icon('combo',14)} ${esc(s.name)}</p>`).join(''):'<p class="muted">选入搭档，激活组合</p>'}</div></aside>`;
}
export function characterGrid({filter='all',search='',selected=null,draft=null,action='select'}={}) {
  const available=characters.filter(c=>(filter==='all'||c.franchise===filter)&&(`${c.name} ${roles[c.role]} ${c.tags?.join(' ')}`.toLowerCase().includes(search.toLowerCase())));
  if(!available.length)return '<div class="empty-results">没有匹配的角色。试试其他名字或分类。</div>';
  return available.map((c,index)=>{
    const ban=draft&&[...draft.bans.blue,...draft.bans.red,...draft.globalBans].includes(c.id);
    const team=draft?.teams.blue.includes(c.id)?'blue':draft?.teams.red.includes(c.id)?'red':'';
    const locked=ban||Boolean(team);
    return `<button class="character-tile ${selected===c.id?'selected':''} ${locked?'locked':''} ${team}" data-action="${action}" data-id="${c.id}" aria-pressed="${selected===c.id}" aria-label="${esc(c.name)}，${roles[c.role]}${ban?'，已禁用':team?'，已选择':''}" ${locked&&action==='select'?'disabled':''} style="--character-color:${esc(c.color||'#71c7ff')}">
      <div class="tile-art">${emblem(c,'selection-art')}<span class="tile-franchise">${franchises[c.franchise]}</span><span class="tile-index">${String(characters.indexOf(c)+1).padStart(2,'0')}</span>${locked?`<span class="tile-state">${ban?icon('ban',24):icon('check',24)}${ban?'已禁用':team==='blue'?'我方选择':'敌方选择'}</span>`:''}</div>
      <div class="tile-caption"><strong>${esc(c.name)}</strong><span>${roles[c.role]}</span></div></button>`;
  }).join('');
}
export const filterBar = (current='all',prefix='filter') => `<div class="filters" role="group" aria-label="角色分类">${[['all','全部'],...Object.entries(franchises)].map(([id,label])=>`<button class="${current===id?'active':''}" data-action="${prefix}" data-id="${id}" aria-pressed="${current===id}">${label}</button>`).join('')}</div>`;

export function lobby(seed) {
  return `<section class="lobby"><div class="lobby-copy"><div class="season-line"><span class="live-dot"></span> 跨界全明星邀请赛</div><h1>让不可能的阵容，<br>打出名场面。</h1><p>你来 Ban / Pick，五位选手自主作战。<br>读懂对手，激活羁绊，拿下这场 BO3。</p><div class="lobby-actions"><button class="button primary large" data-action="start">进入 BP ${icon('chevron')}</button><button class="button secondary large" data-action="quick">快速体验 ${icon('play',17)}</button></div><label class="seed-control">比赛种子<input id="seed" name="seed" type="number" inputmode="numeric" min="1" max="4294967295" value="${seed}" autocomplete="off"><button class="icon-button" data-action="new-seed" aria-label="换一个比赛种子">${icon('refresh',18)}</button></label><p id="seed-error" class="field-error" role="status"></p></div>
    <div class="lobby-match"><div class="match-heading"><span>今日的对局，由你定义</span><span>5 vs 5</span></div><div class="hero-team">${['faker','bin','jamie','sakiko','anon'].map((id,i)=>{const c=characterById[id];return `<button data-action="detail" data-id="${id}" class="hero-player player-${i}" style="--character-color:${esc(c.color||'#71c7ff')}"><span class="player-number">0${i+1}</span>${emblem(c)}<strong>${esc(c.name)}</strong><span>${roles[c.role]}</span></button>`;}).join('')}</div><div class="hero-match-footer"><span>${icon('combo',18)} 跨圈层组合</span><span>${icon('bolt',18)} 专属大招</span><span>${icon('trophy',18)} 三局两胜</span></div></div></section>
    <section class="lobby-bottom" aria-label="对局流程"><div><b>01</b><span><strong>拆解对手</strong><small>每局 B2 → P2 → B2 → P3</small></span></div><div><b>02</b><span><strong>选择战术</strong><small>强攻、固守、运营，找到你的节奏</small></span></div><div><b>03</b><span><strong>见证名场面</strong><small>专属互动、实时解说、事件回放</small></span></div></section>`;
}
export function draftView(draft,selected,filter) {
  const turn=draft.turn;
  const phase=draft.complete?'阵容已锁定':turn?.type==='ban'?'禁用阶段':'选人阶段';
  return `<section class="page-top"><div><p class="breadcrumb">对战大厅 / 阵容构筑</p><h1>${phase}</h1><p class="muted">${draft.complete?'双方阵容准备就绪，选择战术开始比赛。':turn?.team==='blue'?`轮到你${turn.type==='ban'?'禁用':'选择'}一位角色。先选中，再确认。`:'AI 教练正在分析阵容…'}</p></div><div class="draft-progress"><span>BP 进度</span><strong>${draft.history.length}<small> / ${draft.schedule.length}</small></strong><div class="progress-segments">${Array.from({length:draft.schedule.length},(_,i)=>`<i class="${i<draft.history.length?'done':''}"></i>`).join('')}</div></div></section>
    <section class="draft-layout">${roster('blue',draft.teams.blue,draft.bans.blue,turn?.team==='blue')}<div class="draft-center"><div class="pool-toolbar">${filterBar(filter)}<span class="muted">${draft.available.length} 位可选</span></div><div class="character-grid" id="character-grid">${characterGrid({filter,selected,draft})}</div><div class="pick-detail" id="pick-detail">${selected?characterDetail(selected,true):'<div class="selection-hint">'+icon('search',24)+'<span>选择角色，查看技能与搭档</span></div>'}</div><div class="draft-action"><span aria-live="polite">${draft.complete?'本局阵容已锁定':selected?`已选中 ${esc(characterById[selected].name)}`:turn?.team==='red'?'AI 教练正在选择…':'每位角色全场只能选择一次'}</span>${selected?`<button class="button ghost detail-shortcut" data-action="detail" data-id="${selected}">技能详情</button>`:''}${draft.complete?'<button class="button primary" data-action="tactics">选择战术</button>':`<button class="button ${turn?.type==='ban'?'danger':'primary'}" data-action="confirm-pick" ${!selected||turn?.team!=='blue'?'disabled':''}>${turn?.type==='ban'?'确认禁用':'确认选择'} ${icon('check',18)}</button>`}</div></div>${roster('red',draft.teams.red,draft.bans.red,turn?.team==='red')}</section>`;
}
export function tacticsView(series,current) {
  return `<section class="page-top"><div><p class="breadcrumb">赛前准备 / 第 ${series.round} 局</p><h1>定好战术。交给选手。</h1><p class="muted">本局${series.firstTeam==='blue'?'蓝方':'红方'}先手。本局阵容已更新，生命和能量重新初始化。</p></div><div class="score-mini"><span class="blue-text">你</span><b>${series.score.blue} : ${series.score.red}</b><span class="red-text">AI</span></div></section><section class="tactics-layout"><div class="tactics-main"><h2>你的战术</h2><div class="tactic-options">${Object.entries(tactics).map(([id,t])=>`<button class="tactic-card ${current===id?'selected':''}" data-action="choose-tactic" data-id="${id}" aria-pressed="${current===id}"><span class="tactic-icon">${icon(t.icon,28)}</span><h3>${t.name}</h3><strong>${t.subtitle}</strong><p>${t.text}</p><span class="tactic-check">${current===id?icon('check',18):''}</span></button>`).join('')}</div><div class="lineup-summary">${['blue','red'].map(team=>`<div class="${team}"><h3>${team==='blue'?'你的首发':'对方首发'}</h3><div class="lineup-emblems">${series.teams[team].map(id=>`<button data-action="detail" data-id="${id}">${emblem(characterById[id])}<span>${esc(characterById[id].name)}</span></button>`).join('')}</div><p>${getSynergies(series.teams[team]).map(s=>esc(s.name)).join(' / ')||'无固定组合 · 发挥定位优势'}</p></div>`).join('')}</div><div class="tactics-footer"><span class="muted">战至最后一人</span><button class="button primary large" data-action="battle">开始第 ${series.round} 局 ${icon('play',18)}</button></div></div></section>`;
}
export function battleCard(unit) {
  const c=characterById[unit.definitionId];
  return `<article class="battle-card ${unit.team}" id="unit-${unit.instanceId}" aria-label="${esc(c.name)}战斗状态">${emblem(c)}<div class="unit-info"><div class="unit-heading"><strong>${esc(c.name)}</strong><span>${roles[c.role]}</span></div><div class="hp-label"><span class="unit-hp">${fmt(unit.hp)} / ${fmt(unit.maxHp)}</span><span class="unit-shield"></span></div><div class="meter hp-meter"><i class="hp-fill"></i></div><div class="meter energy-meter"><i class="energy-fill"></i></div><div class="unit-meta"><span class="unit-energy">0 / 100</span><span class="unit-cooldown">技能就绪</span></div><div class="unit-status"></div></div><div class="float-layer" aria-hidden="true"></div></article>`;
}
export function battleView(recording,series,tactic) {
  const units=recording.frames[0].characters;
  return `<section class="battle-scoreboard"><div class="score-team blue"><div class="hud-side">${teamCrest('blue',48)}<div><span>蓝方 / 你的战队</span><strong>不设限战队</strong><small>${tactics[tactic].name}战术</small></div></div></div><div class="score-center"><span>BO${series.bestOf||3} · 第 ${series.round} 局</span><b>${series.score.blue}<em>:</em>${series.score.red}</b><span id="battle-clock">00:00</span></div><div class="score-team red"><div class="hud-side">${teamCrest('red',48)}<div><span>红方 / AI 战队</span><strong>破局者战队</strong><small>自适应战术</small></div></div></div></section><div class="battle-progress"><i id="battle-progress-fill"></i></div>
    <section class="arena">${battlefield(units)}</section>
    <section class="playback-bar"><div class="playback-left"><button class="button secondary" id="pause-button" data-action="pause">${icon('pause',16)} 暂停</button><div class="speed-group" role="group" aria-label="回放倍速">${[0.5,1,2,4].map(n=>`<button data-action="speed" data-id="${n}" class="${n===0.5?'active':''}" aria-pressed="${n===0.5}">${n}×</button>`).join('')}</div></div><div class="playback-right"><button class="button ghost" id="skip-button" data-action="skip">跳过演出</button><button class="button primary" id="result-button" data-action="result" hidden>查看本局战报 ${icon('chevron',16)}</button></div></section>
    <section class="battle-rosters" aria-label="双方战队状态"><div class="battle-lineup blue">${units.filter(c=>c.team==='blue').map(battleCard).join('')}</div><div class="battle-lineup red">${units.filter(c=>c.team==='red').map(battleCard).join('')}</div></section>    <details class="battle-log-panel"><summary>战斗时间线 <span>技能、大招、击杀与组合</span></summary><ol id="battle-log" class="battle-log" aria-label="战斗事件"></ol></details>`;
}
export function resultView(recording,series,{showcase='',heading=null}={}) {
  const r=recording.result, winner=r.winner, mvp=r.characters.find(c=>c.instanceId===r.mvp)||r.characters[0];
  const c=characterById[mvp.definitionId];
  const title=winner==='draw'?'势均力敌，重赛本局':winner==='blue'?'漂亮，拿下这一局。':'这一局，寻找破局点。';
  const maxDamage=Math.max(1,...r.characters.map(u=>u.statistics.damageDealt));
  return `${heading??`<section class="result-heading ${winner}"><div><p class="breadcrumb">${series.finished?'系列赛结束':'本局结算'} / ${time(r.tick)}</p><h1>${title}</h1></div><div class="result-score"><span>蓝方</span><b>${series.score.blue} <em>:</em> ${series.score.red}</b><span>红方</span></div></section>`}
    ${showcase||`<section class="result-overview"><div class="mvp-card">${emblem(c)}<div><span>${icon('trophy',17)} 本局 MVP</span><h2>${esc(c.name)}</h2><p>${fmt(mvp.statistics.damageDealt)} 伤害 · ${mvp.statistics.kills} 击杀 · ${mvp.statistics.assists} 助攻</p></div></div></section>`}
    ${series.lastRoundBans?.length?`<section class="series-ban-strip"><strong>本局最佳 · 系列赛禁用</strong>${series.lastRoundBans.map(({team,id})=>`<span class="${team}">${team==='blue'?'蓝方':'红方'} · ${esc(characterById[id].name)}</span>`).join('')}<small>累计 ${series.globalBans.length} 人</small></section>`:''}
    <details class="result-stories result-review"><summary>赛后复盘</summary>${(r.story||[]).slice(0,4).map(s=>`<p>${esc(s)}</p>`).join('')}</details>
    <section class="team-totals" aria-label="双方团队统计">${['blue','red'].map(team=>{const t=r.teams[team];return `<div class="team-total ${team}"><h3>${team==='blue'?'蓝方':'红方'}战队 <span>剩余团队生命 ${(t.hpRatio*100).toFixed(1)}%</span></h3><div class="meter hp-meter"><i style="background:var(--team);transform:scaleX(${t.hpRatio})"></i></div><dl>${[['总伤害',t.damageDealt],['总治疗',t.healingDone],['总承伤',t.damageTaken],['存活',t.survivors],['羁绊',t.synergiesTriggered],['互动',t.interactionsTriggered]].map(([name,value])=>`<div><dt>${name}</dt><dd>${fmt(value)}</dd></div>`).join('')}</dl></div>`;}).join('')}</section>
    <section class="results-table-panel"><div class="section-heading"><h2>全场表现</h2><span>本局数据 · ${r.characters.filter(u=>u.isAlive).length} 人存活</span></div><div class="table-scroll" tabindex="0" role="region" aria-label="选手统计，可横向滚动"><table><thead><tr><th scope="col">选手</th><th scope="col">总伤害</th><th scope="col">治疗</th><th scope="col">承伤</th><th scope="col">击杀 / 助攻</th><th scope="col">大招</th><th scope="col">剩余生命</th></tr></thead><tbody>${r.characters.map(u=>{const ch=characterById[u.definitionId],s=u.statistics;return `<tr class="${u.team}"><td><div class="table-name">${emblem(ch)}<span><strong>${esc(ch.name)}</strong><small>${u.team==='blue'?'蓝方':'红方'} · ${roles[ch.role]}</small></span>${u.instanceId===r.mvp?'<span class="mvp-tag">MVP</span>':''}</div></td><td><div class="damage-value">${fmt(s.damageDealt)}<i style="transform:scaleX(${s.damageDealt/maxDamage})"></i></div></td><td>${fmt(s.healingDone)}</td><td>${fmt(s.damageTaken)}</td><td>${s.kills} / ${s.assists}</td><td>${s.ultimatesUsed}</td><td>${u.isAlive?`${Math.round(u.hp/u.maxHp*100)}%`:'阵亡'}</td></tr>`;}).join('')}</tbody></table></div></section>
    <div class="result-actions"><button class="button secondary" data-action="replay">${icon('play',17)} 重看本局</button><button class="button secondary" data-action="export">导出战斗记录</button>${series.finished?'<button class="button primary large" data-action="restart">再来一场</button>':'<button class="button primary large" data-action="next-draft">进入下一局 BP</button>'}</div>`;
}


