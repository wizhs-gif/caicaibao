export function actionInterval(engine, actor) {
  const speed = engine.getEffectiveStat(actor, 'spd');
  return Math.max(16, Math.round(37 - speed / 8));
}

