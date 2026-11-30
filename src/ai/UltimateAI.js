export function ultimateScore(engine, actor, targets) {
  const allies = engine.state.characters.filter((item) => item.team === actor.team && item.isAlive);
  const enemies = engine.state.characters.filter((item) => item.team !== actor.team && item.isAlive);
  const averageRatio = (items) => items.reduce((sum, item) => sum + item.hp / item.maxHp, 0) / Math.max(1, items.length);
  const teamNeed = 1 - averageRatio(allies);
  const enemyVulnerability = 1 - averageRatio(enemies);
  const injuredAllies = allies.filter((item) => item.hp / item.maxHp < 0.75).length;
  const criticalAllies = allies.filter((item) => item.hp / item.maxHp < 0.4).length;
  const vulnerableTargets = targets.filter((item) => item.team !== actor.team && item.hp / item.maxHp < 0.35).length;
  const supportive = actor.definition.ultimate.effects.some(({ type, target }) => ['heal', 'shield'].includes(type) || (type === 'buff' && target !== 'selected'));
  const offensive = actor.definition.ultimate.effects.some(({ type }) => ['damage','multi_hit','execute','self_destruct','copy_skill','summon'].includes(type));
  const urgency = Math.min(1, engine.state.tick / Math.max(1, Number.isFinite(engine.maxTicks) ? engine.maxTicks : 750));
  const ai=actor.definition.ultimate.ai || {};
  let score = ai.basePriority ?? 5;

  if (supportive) score += teamNeed * 60 + injuredAllies * 9 + criticalAllies * 18;
  if (offensive) score += enemyVulnerability * 55 + vulnerableTargets * 18 + Math.min(10, Math.max(0, targets.length - 1) * 2.5);

  const ownRatio = actor.hp / actor.maxHp;
  const ownTeamRatio = averageRatio(allies);
  const enemyTeamRatio = averageRatio(enemies);
  const chargeType = actor.definition.ultimate.chargeType;
  if (chargeType === 'comeback') score += Math.max(0, enemyTeamRatio - ownTeamRatio) * 55;
  if (chargeType === 'low_hp') score += (1 - ownRatio) * 35;
  if (chargeType === 'damage_taken') score += (1 - ownRatio) * 20;
  if (chargeType === 'resource') score += 15;
  if (chargeType === 'combo') score += engine.state.interactionTriggerCounts[actor.team] * 5;
  if (chargeType === 'kill') score += vulnerableTargets ? 12 : 0;
  if (chargeType === 'time') score += urgency * 15;
  if(ai.ownHpBelow!=null)score+=ownRatio<=ai.ownHpBelow?25:-15;
  if(ai.targetHpBelow!=null)score+=targets.some(u=>u.team!==actor.team&&u.hp/u.maxHp<=ai.targetHpBelow)?25:-12;
  if(ai.minEnemies!=null)score+=enemies.length>=ai.minEnemies?10:-15;
  if(ai.minAllies!=null)score+=allies.length>=ai.minAllies?8:-10;
  score+=Math.min(3,engine.state.interactionTriggerCounts[actor.team])*(ai.comboWeight || 0);
  if(actor.definition.ultimate.effects.some(e=>e.type==='revive')&&targets.some(u=>!u.isAlive))score+=70;
  if(ai.resourceThreshold&&(actor.specialResource[ai.resourceThreshold.key]||0)>=ai.resourceThreshold.min)score+=12;
  if(ai.emergencyHp!=null&&ownRatio<=ai.emergencyHp)score+=70;
  return score;
}

export function shouldUseUltimate(engine, actor, targets) {
  if (!actor.isAlive || actor.energy < actor.maxEnergy || actor.cooldowns.ultimate > 0 || actor.lastUltimateTick === engine.state.tick || !targets.length) return false;
  const ultimate = actor.definition.ultimate;
  const ai=ultimate.ai || {};
  if (ultimate.chargeType === 'resource' && ultimate.consumeResource) {
    if ((actor.specialResource[ultimate.consumeResource] ?? 0) < (actor.definition.resources?.[ultimate.consumeResource]?.max || actor.maxEnergy)) return false;
  }
  if(ai.resourceThreshold&&(actor.specialResource[ai.resourceThreshold.key]||0)<ai.resourceThreshold.min)return false;
  if (actor.statusEffects.some(({ type, remainingTicks }) => remainingTicks > 0 && ['silence', 'stun'].includes(type))) return false;
  if(ai.maxHoldTicks && actor.readySinceTick!=null && engine.state.tick-actor.readySinceTick>=ai.maxHoldTicks)return true;
  return ultimateScore(engine, actor, targets) >= (ai.threshold ?? ultimate.threshold ?? 50);
}

