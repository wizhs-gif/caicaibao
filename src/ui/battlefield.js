import { characterById } from '../data/characters.js';
import { characterArt, formation } from '../animations/animationPresets.js';

const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function battlefield(units) {
  const counts={blue:0,red:0};
  return `<div class="battlefield" id="battlefield" aria-label="五对五战斗舞台">
      <div class="world-shake"><div class="world-camera">
        <img class="arena-map" src="assets/arena-map.svg" alt="原创蓝红阵营竞技场，中央能量环与分层金属跑道">
        ${units.map(u=>{const c=characterById[u.definitionId],art=characterArt[c.id],pos=formation[u.team][counts[u.team]++];return `<div class="field-unit ${u.team}" id="field-${u.instanceId}" style="--x:${pos[0]};--y:${pos[1]};--character-color:${safe(c.color)}" aria-label="${safe(c.name)}">
          <div class="unit-ground"></div><div class="actor-motion"><div class="actor-hit"><div class="actor-idle"><div class="actor-art ${art?'has-art':'fallback-art'} ${art?.body==='half'?'headshot-art':''}">${art?`<img src="${art.battle}" alt="${safe(c.name)}战斗立绘" draggable="false" decoding="async">`:`<span>${safe(c.name.slice(0,2))}</span><small>${safe(c.name)}</small>`}</div></div></div></div>
          ${c.id==='jibo'?'<div class="actor-orbs" aria-hidden="true"><i hidden></i><i hidden></i><i hidden></i></div>':''}
          <div class="field-tag"><strong>${safe(c.name)}</strong><div class="field-hp"><i></i></div><div class="field-energy"><i></i></div><small class="field-resource"></small><small class="field-state"></small></div>
        </div>`;}).join('')}
        <div class="summon-layer" aria-hidden="true"></div><div class="effect-layer" aria-hidden="true"></div><canvas class="particle-canvas" aria-hidden="true"></canvas>
      </div></div>
      <div class="focus-shade" aria-hidden="true"></div><div class="highlight-banner" aria-hidden="true"></div>
      <div class="kill-feed" aria-live="off"></div><div class="audience-feed" aria-hidden="true"></div>
      <div id="cast-stage" class="cast-stage" aria-live="off"></div>
      <div class="map-corner top-left"></div><div class="map-corner bottom-right"></div>
    </div><div class="arena-footer"><div class="commentary" data-kind="battle_start"><span class="commentary-badge"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M3 11v6m5-10v14m6-18v22m6-18v14m5-10v6" fill="none" stroke="currentColor" stroke-width="2"/></svg><b id="commentary-label">解说</b></span><p id="commentary-text" aria-live="polite">双方就位，好戏开场！</p></div><span id="live-state">比赛进行中</span></div>
    <p id="battle-announcement" class="sr-only" role="status" aria-live="polite"></p>`;
}
