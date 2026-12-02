import { teamCrest,timerGraphic,stageGraphic } from './arenaGraphics.js';
import { characters, characterById } from '../data/characters.js';
import { getSynergies } from '../data/synergies.js';
import { interactions } from '../data/interactions.js';
import { characterArt } from '../animations/animationPresets.js';
import { esc, icon, roles, franchises } from './views.js';

export const teamNames = { blue: '不设限战队', red: '破局者战队' };
// The candidate atlas uses the registration order in characterAssets.js.
const candidateSpriteIds = Object.keys(characterArt);
export function draftArt(id, mode = 'portrait', priority = false) {
  const c = characterById[id], art = characterArt[id];
  return art ? `<img data-body="${art.body==='half'?'half':'full'}" src="${art[mode]}" alt="${esc(c.name)}" draggable="false" decoding="async"${priority?' fetchpriority="high"':''}>` : `<span class="draft-monogram" style="--portrait-color:${c.color}" aria-label="${esc(c.name)}角色徽记"><b>${esc(c.name.slice(0,2))}</b><small>${roles[c.role]}</small></span>`;
}
export function broadcastShell(draft) {
  return `<section class="draft-broadcast" id="draft-broadcast" aria-label="赛事禁选舞台">
    <div class="draft-masthead"><div class="draft-team-label blue"><span class="team-code">${teamCrest('blue')}</span><div><small>BLUE SIDE / 你的战队</small><h1>${teamNames.blue}</h1></div><b>${draft.score?.blue??0}</b></div><div class="draft-event"><img src="assets/mark.svg" alt="" width="26" height="26"><span>跨界全明星邀请赛<strong>BO${draft.bestOf||3} · 第 ${draft.round||1} 局</strong></span></div><div class="draft-team-label red"><b>${draft.score?.red??0}</b><div><small>RED SIDE / AI 战队</small><h1>${teamNames.red}</h1></div><span class="team-code">${teamCrest('red')}</span></div></div>
    <div class="draft-phasebar"><span class="draft-live"><i></i> DRAFT LIVE</span><div class="draft-phase-title" aria-live="polite"><b id="draft-phase">BAN PHASE</b><span id="draft-turn">蓝方禁用</span></div><div class="draft-clock" role="timer" aria-label="本轮剩余时间">${timerGraphic()}<strong id="draft-seconds">30</strong><span>SEC</span></div><span id="draft-step">01 / ${draft.schedule.length}</span><div class="draft-time-track"><i></i></div></div>
    <div class="draft-arena"><aside class="draft-team blue" id="draft-blue" aria-label="蓝方阵容"></aside><div class="draft-showcase">${stageGraphic()}<div class="draft-spotlight"></div><div class="draft-orbit"></div><div class="draft-grid-floor"></div><span class="draft-watermark" aria-hidden="true">ALL STAR</span><div id="draft-hero"></div><div class="draft-stamp" aria-hidden="true"></div><svg class="draft-ban-slash" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true"><path d="M90 340 510 60M60 340 480 60"/></svg><div class="draft-action-panel"><span id="draft-selection-status">点击角色准备禁用</span><div><button class="draft-text-button" data-draft-action="detail" id="draft-detail">技能详情</button><button class="draft-text-button" data-draft-action="cancel" id="draft-cancel" disabled>取消选择</button><button class="draft-confirm" data-draft-action="confirm" disabled>确认禁用 ${icon('ban',17)}</button></div></div></div><aside class="draft-team red" id="draft-red" aria-label="红方阵容"></aside><canvas class="draft-particles" aria-hidden="true"></canvas><div class="draft-flight-layer" aria-hidden="true"></div></div>
    ${draft.globalBans.length?`<div class="series-ban-strip"><strong>系列赛禁用</strong>${draft.globalBans.map(id=>`<span>${esc(characterById[id].name)}</span>`).join('')}</div>`:''}
    <div class="draft-pool"><div class="draft-pool-toolbar"><span>选手席 <small id="draft-available">${characters.length} AVAILABLE</small></span><div class="draft-filters" role="group" aria-label="角色分类">${[['all','全部'],...Object.entries(franchises)].map(([id,name])=>`<button data-draft-action="filter" data-id="${id}" aria-pressed="${id==='all'}">${name}</button>`).join('')}</div><span class="draft-hover-hint">悬停预览 · 点击备选 · 确认锁定</span></div><div id="draft-candidates" class="draft-candidates"></div></div>
    <div class="draft-timeline-row"><span>BP 时间线<small>B2 → P2 → B2 → P3</small></span><ol id="draft-timeline" class="draft-timeline" aria-label="禁选记录"></ol><span class="draft-seed">SEED ${esc(draft.seed)}</span></div>
    <footer class="draft-footer"><button data-action="home">← 返回大厅</button><span id="draft-time-rule">超时确认已选角色；未选由 AI 代选</span><div><button data-draft-action="pause" aria-pressed="false">暂停计时</button><button data-draft-action="motion" aria-pressed="true">动效：开</button><button data-draft-action="sound" aria-pressed="false">音效：关</button><details class="draft-dev"><summary>开发工具</summary><button data-draft-action="quick">AI 完成剩余 BP</button></details></div></footer><p id="draft-announcer" class="sr-only" role="status" aria-live="polite"></p>
  </section>`;
}
export function teamRoster(draft,team) {
  const active = draft.turn?.team === team;
  return `<div class="draft-side-caption"><span>${team==='blue'?'YOUR LINEUP':'OPPONENT LINEUP'}</span><b>${active ? '● 当前操作' : '等待下一轮'}</b></div><ol class="draft-pick-slots">${Array.from({length:5},(_,i)=>{
    const id=draft.teams[team][i],c=characterById[id],next=active&&draft.turn.type==='pick'&&draft.teams[team].length===i;
    return `<li id="draft-slot-${team}-${i}" class="draft-pick-slot ${id?'filled':''} ${next?'on-clock':''}"><span class="draft-slot-number">0${i+1}</span>${c?`<div class="draft-slot-art">${draftArt(id)}</div><span class="draft-slot-name"><strong>${esc(c.name)}</strong><small>${roles[c.role]} / ${franchises[c.franchise]}</small></span><span class="draft-slot-lock">${icon('check',13)}</span>`:`<span class="draft-empty-outline">${icon('shield',25)}</span><span class="draft-slot-name"><strong>${next?'选择你的选手':'等待锁定'}</strong><small>${next?'ON THE CLOCK':'AWAITING PICK'}</small></span>`}</li>`;
  }).join('')}</ol><div class="draft-ban-row"><span>BANS</span>${Array.from({length:4},(_,i)=>{const id=draft.bans[team][i];return `<div id="draft-ban-${team}-${i}" class="draft-ban-slot ${id?'filled':''}" title="${id?esc(characterById[id].name):'等待禁用'}">${id?`${draftArt(id)}<span>${icon('ban',19)}</span>`:'<span>—</span>'}</div>`;}).join('')}<small>${draft.bans[team].length} / 4</small></div>`;
}
export function candidatePool(draft,filter,selected,busy=false) {
  return characters.filter(c=>filter==='all'||c.franchise===filter).map(c=>{
    const entry=draft.history.find(h=>h.id===c.id),globalBan=draft.globalBans.includes(c.id),unavailable=globalBan||Boolean(entry);
    const spriteIndex=candidateSpriteIds.indexOf(c.id),spriteX=(spriteIndex%8)/7*100,spriteY=Math.floor(spriteIndex/8)/3*100;
    return `<button class="draft-candidate ${globalBan||entry?.type==='ban'?'banned':''} ${entry?.team||''}" data-draft-action="select" data-id="${c.id}" ${unavailable?'disabled':''} aria-disabled="${unavailable||busy||draft.turn?.team!=='blue'}" aria-pressed="${selected===c.id}" aria-label="${esc(c.name)}，${roles[c.role]}${globalBan?'，全局禁用':entry?`，${entry.type==='ban'?'已禁用':'已锁定'}`:''}"><span class="draft-candidate-art"><span class="draft-candidate-sprite" style="--sprite-x:${spriteX}%;--sprite-y:${spriteY}%"></span>${globalBan?'<span class="draft-candidate-state">全局禁用</span>':entry?`<span class="draft-candidate-state">${entry.type==='ban'?'BAN':entry.team==='blue'?'蓝方':'红方'}</span>`:''}</span><strong>${esc(c.name)}</strong></button>`;
  }).join('');
}
export function heroMarkup(id, priority = false) {
  const c=characterById[id];
  return `<div class="draft-hero-layer" data-character="${id}" style="--hero-color:${c.color}"><div class="draft-hero-copy"><span class="draft-hero-kicker">${icon(c.role,19)} ${franchises[c.franchise]} / ${roles[c.role]}</span><h2>${esc(c.name)}</h2><p>${esc(c.description)}</p><div class="draft-hero-ability"><span>ULTIMATE</span><strong>${esc(c.ultimate.name)}</strong><small>${esc(c.ultimate.description)}</small></div><div class="draft-hero-stats"><span>ATK <b>${c.stats.atk}</b></span><span>DEF <b>${c.stats.def}</b></span><span>SPD <b>${c.stats.spd}</b></span></div></div><div class="draft-hero-art ${characterArt[id]?'':'no-art'}">${draftArt(id,'battle',priority)}${!characterArt[id]?'<span class="draft-art-note">角色徽记 / 暂无立绘</span>':''}</div></div>`;
}
export function timeline(draft) {
  return draft.schedule.map(({team,type},i)=>{const h=draft.history[i];return `<li class="${team} ${h?'done':''} ${i===draft.history.length?'current':''}" title="${h?`${h.team==='blue'?'蓝方':'红方'}${h.type==='ban'?'禁用':'选择'} ${characterById[h.id].name}`:`${team==='blue'?'蓝方':'红方'} ${type.toUpperCase()}`}"><span>${String(i+1).padStart(2,'0')}</span><b>${h?esc(characterById[h.id].name):type.toUpperCase()}</b>${h?icon(type==='ban'?'ban':'check',10):''}</li>`;}).join('');
}
export function finalLineups(draft) {
  return `<section class="draft-finale" id="draft-finale"><header><span>ALL-STAR INVITATIONAL / DRAFT COMPLETE</span><h1>阵容就位。<em>好戏开场。</em></h1><p>BO${draft.bestOf||3} · 第 ${draft.round||1} 局 · 双方阵容已锁定</p></header><div class="draft-final-teams">${['blue','red'].map(team=>{
    const ids=draft.teams[team],links=interactions.filter(c=>c.participants.every(id=>ids.includes(id))),synergies=getSynergies(ids);
    const counts=Object.entries(roles).map(([role,name])=>`${name} ${ids.filter(id=>characterById[id].role===role).length}`).join(' · ');
    return `<section class="draft-final-team ${team}"><h2><small>${team==='blue'?'BLUE SIDE':'RED SIDE'}</small>${teamNames[team]}</h2><div class="draft-final-five">${ids.map((id,i)=>`<article class="draft-final-player" style="--entry:${i};--hero-color:${characterById[id].color}"><span class="draft-final-number">0${i+1}</span><div class="draft-final-art">${draftArt(id,'battle')}</div><div><small>${roles[characterById[id].role]}</small><h3>${esc(characterById[id].name)}</h3></div></article>`).join('')}</div><p class="draft-final-roles">${counts}</p><div class="draft-final-combos"><span>阵容羁绊</span><p>${synergies.map(s=>`<b title="${esc(s.description)}">${esc(s.name)}</b>`).join('')||'自由搭配 · 无固定羁绊'}</p><span>潜在组合 · 满足战斗条件后触发</span><p>${links.map(s=>`<b title="${s.participants.map(id=>characterById[id].name).join(' × ')}">${esc(s.name)}</b>`).join('')||'补足定位，寻找个人突破'}</p></div></section>`;
  }).join('')}</div><footer><button data-action="home">← 返回大厅</button><div><span>READY TO PLAY</span><button class="draft-confirm" data-draft-action="ready">选择战术，准备开战 ${icon('chevron',18)}</button></div></footer></section>`;
}
