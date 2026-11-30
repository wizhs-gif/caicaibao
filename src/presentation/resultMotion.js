import { getPreferences } from './preferences.js';

/** One reveal, then a quiet hold. All tasks are cancelled when leaving results. */
export function startResultMotion(root) {
  const stage = root.querySelector('.mvp-showcase');
  if (!stage || !getPreferences().motion) return () => {};
  let frame = 0, stopped = false;
  const values = [...stage.querySelectorAll('[data-count]')];
  const started = performance.now();
  const restore = () => values.forEach(el => el.textContent = el.dataset.count);
  stage.classList.add('is-revealing');
  values.forEach(el => el.textContent = '0');
  function tick(now) {
    if (stopped) return;
    const progress = Math.min(1, Math.max(0, (now - started - 1400) / 1500));
    const eased = 1 - Math.pow(1 - progress, 3);
    values.forEach(el => el.textContent = Math.round(Number(el.dataset.count) * eased));
    if (progress < 1) frame = requestAnimationFrame(tick); else restore();
  }
  frame = requestAnimationFrame(tick);
  return () => { stopped = true; cancelAnimationFrame(frame); restore(); stage.classList.remove('is-revealing'); };
}
