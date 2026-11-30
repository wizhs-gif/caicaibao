import { characterAssets } from './characterAssets.js';
export const e = (type, target, rest = {}) => ({ type, target, ...rest });
export const resource = (label, max, initial = 0) => ({ label, max, initial });
export const rule = (id, trigger, effects, options = {}) => ({ id, trigger, effects, ...options });
export const rules = (name, description, entries) => ({ name, description, trigger: 'rules', effect: { type: 'rules', rules: entries } });
export const stats = (hp, atk, def, spd, critRate = 0.1, critDamage = 1.6) => ({ hp, atk, def, spd, critRate, critDamage });
export const skill = (id, name, description, cooldown, target, effects) => ({ id, name, description, cooldown, target, effects });
export const ult = (id, name, description, chargeType, target, effects, ai, extra = {}) => ({ id, name, description, chargeType, maxEnergy: 100, threshold: ai.threshold, target, effects, ai, ...extra });
export function character(config) {
  const [attack, skillMotion, ultimateMotion] = config.motions;
  return { ...config, resources: config.resources ?? {},
    animationProfile: { idle: config.role === 'support' ? 'sway' : 'breathe', enter: attack === 'dash' ? 'dash' : 'rise', attack, skill: skillMotion, hit: 'recoil', death: 'fall', ultimate: ultimateMotion, color: config.color, effect: config.visual },
    assets: { portrait: characterAssets[config.id]?.portrait ?? null, battleSprite: characterAssets[config.id]?.battle ?? null, ultimateEffect: config.ultimate.id, voice: '' },
  };
}
