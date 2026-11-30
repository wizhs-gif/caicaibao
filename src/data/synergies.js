import { deepFreeze } from './freeze.js';
import { characters } from './characters.js';
import { validateSynergies } from './validateRoster.js';

const synergy = (id, name, participants, stat, value, description) => ({ id, name, participants, description, effect: { stat, value } });
const pool = [
  synergy('mid_top_link', '中上联动', ['faker', 'bin'], 'atk', 0.06, 'Faker与Bin同时存活时，全队攻击提高6%。'),
  synergy('mid_lane_ledger', '双核运营', ['faker', 'chovy'], 'def', 0.07, '双核同时存活时，全队防御提高7%。'),
  synergy('mark_relay', '标记接力', ['faker', 'knight'], 'atk', 0.06, '双核同时存活时，全队攻击提高6%。'),
  synergy('top_guard', '上路掩护', ['bin', '369'], 'def', 0.08, '两人同时存活时，全队防御提高8%。'),
  synergy('sharp_edges', '双刃压迫', ['bin', 'theshy'], 'atk', 0.07, '双刃同时存活时，全队攻击提高7%。'),
  synergy('marksmen_lane', '双射手阵线', ['jackeylove', 'uzi'], 'spd', 0.06, '双射手同时存活时，全队速度提高6%。'),
  synergy('crossfire_lane', '交叉火线', ['zmjjkk', 'danking'], 'atk', 0.07, '双枪同时存活时，全队攻击提高7%。'),
  synergy('top_ecology', '攻守生态', ['theshy', '369'], 'def', 0.07, '攻守双核同时存活时，全队防御提高7%。'),
  synergy('stage_repair', '舞台补位', ['sakiko', 'anon'], 'def', 0.07, '两人同时存活时，全队防御提高7%。'),
  synergy('remembered_melody', '记忆旋律', ['sakiko', 'tomori'], 'def', 0.08, '两人同时存活时，全队防御提高8%。'),
  synergy('silent_duet', '无言二重奏', ['sakiko', 'mutsumi'], 'def', 0.08, '两人同时存活时，全队防御提高8%。'),
  synergy('chat_stage', '弹幕舞台', ['anon', 'taffy'], 'spd', 0.06, '两人同时存活时，全队速度提高6%。'),
  synergy('strongest_duel', '强者共鸣', ['gojo', 'akuma'], 'atk', 0.07, '两人同时存活时，全队攻击提高7%。'),
  synergy('flowing_fists', '流水拳脚', ['chunli', 'jamie'], 'spd', 0.07, '两人同时存活时，全队速度提高7%。'),
  synergy('risk_model', '风险模型', ['kurumi', 'dafeiyu'], 'def', 0.08, '两人同时存活时，全队防御提高8%。'),
  synergy('garden_line', '花园防线', ['peashooter', 'sunflower'], 'atk', 0.07, '两株植物同时存活时，全队攻击提高7%。'),
  synergy('cat_mouse_show', '猫鼠闹剧', ['tom', 'jerry'], 'spd', 0.07, '猫鼠同时存活时，全队速度提高7%。'),
  synergy('lucky_finish', '斗志终点', ['machikane', 'teio'], 'spd', 0.07, '两人同时存活时，全队速度提高7%。'),
  synergy('pocket_stars', '口袋星空', ['kirby', 'doraemon'], 'def', 0.08, '两人同时存活时，全队防御提高8%。'),
];
validateSynergies(pool, characters);
export const synergies = deepFreeze(pool);
export function getSynergies(ids) { const present = new Set(ids); return synergies.filter(({ participants }) => participants.every((id) => present.has(id))); }
