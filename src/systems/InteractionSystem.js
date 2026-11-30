import { interactions } from '../data/interactions.js';

function interactionParticipants(engine, team, ids, allowDead) {
  return ids
    .map((id) => engine.state.characters.find((item) => item.team === team && item.definitionId === id && (allowDead || item.isAlive)))
    .filter(Boolean);
}

export function triggerInteractions(engine, trigger, actor = null, context = {}) {
  if (engine._interactionQueue) {
    engine._interactionQueue.push({trigger,actor,context});
    return;
  }
  engine._interactionQueue = [{trigger,actor,context}];
  const visited = new Set();
  try {
    while (engine._interactionQueue.length) {
      const next = engine._interactionQueue.shift();
      const key = `${next.trigger}:${next.actor?.instanceId || ''}:${next.context.team || ''}:${next.context.synergy?.id || ''}`;
      if (visited.has(key)) continue;
      visited.add(key);
      dispatchInteractions(engine,next.trigger,next.actor,next.context);
    }
  } finally { engine._interactionQueue = null; }
}

function dispatchInteractions(engine, trigger, actor, context) {
  for (const interaction of interactions) {
    if (interaction.trigger !== trigger) continue;
    if (interaction.actor && actor?.definitionId !== interaction.actor) continue;
    if (interaction.synergy && context.synergy?.id !== interaction.synergy) continue;
    const teams = context.team ? [context.team] : actor ? [actor.team] : ['blue', 'red'];
    for (const team of teams) {
      const participants = interactionParticipants(engine, team, interaction.participants, context.allowDeadParticipants);
      if (participants.length !== interaction.participants.length) continue;
      if (trigger === 'on_ally_death' && !participants.some(({ instanceId }) => instanceId === actor?.instanceId)) continue;
      if (trigger === 'on_low_hp' && (!actor || actor.hp / actor.maxHp > 0.4 || !interaction.participants.includes(actor.definitionId))) continue;
      const battleKey = `${team}:${interaction.id}`;
      const battleCount = engine.state.interactionCounts[battleKey] ?? 0;
      const seriesCount = engine.seriesInteractionCounts[interaction.id] ?? 0;
      const lastTick = engine.state.interactionLastTicks[battleKey] ?? -Infinity;
      if (battleCount >= interaction.maxPerBattle || seriesCount >= interaction.maxPerSeries) continue;
      if (engine.state.tick - lastTick < (interaction.cooldownTicks ?? 0)) continue;
      const source = actor?.isAlive ? actor : participants.find(({ isAlive }) => isAlive);
      if (!source) continue;

      engine.state.interactionCounts[battleKey] = battleCount + 1;
      engine.state.interactionLastTicks[battleKey] = engine.state.tick;
      engine.seriesInteractionCounts[interaction.id] = seriesCount + 1;
      engine.state.interactionTriggerCounts[team] += 1;
      const instanceIds = participants.map(({ instanceId }) => instanceId);
      engine.emit('interaction_trigger', source.instanceId, instanceIds, {
        eventId: interaction.eventId || interaction.id,
        name: interaction.name,
        participants: instanceIds,
        trigger,
      });
      const speaker = participants.find(({ definitionId }) => definitionId === interaction.dialogue.speaker) ?? source;
      engine.emit('special_dialogue', speaker.instanceId, instanceIds, {
        name: interaction.name,
        text: interaction.dialogue.text,
        participants: instanceIds,
      });
      engine.executeEffects(source, interaction.effects, participants, { name: interaction.name, participants });
      for (const participant of participants.filter(({ isAlive }) => isAlive)) engine.addCharge(participant, 50, 'combo');
    }
  }
}
