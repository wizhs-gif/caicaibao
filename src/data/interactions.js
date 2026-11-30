import { deepFreeze } from './freeze.js';
import { characters } from './characters.js';
import { validateInteractions } from './validateRoster.js';
import { e } from './rosterHelpers.js';

function interaction(id, name, participants, trigger, actor, text, effects, options = {}) {
  return { id, eventId: `interaction_${id}`, name, participants, trigger, ...(actor ? { actor } : {}),
    maxPerBattle: 1, maxPerSeries: 3, cooldownTicks: 60,
    dialogue: { speaker: actor ?? participants[0], text }, effects, ...options };
}

const pool = [
  interaction('twin_mid_gods', '双神中路', ['faker', 'chovy'], 'on_skill_used', 'chovy', '把这条兵线变成我们的回合。', [e('buff', 'participants', { stat: 'atk', value: 0.12, duration: 5 }), e('energy', 'participants', { amount: 10 })]),
  interaction('marked_combo', '标记连招', ['faker', 'knight'], 'on_ultimate_used', 'faker', '看见标记了吗？接上这一手！', [e('mark', 'enemy_carry', { mark: 'mid_combo', stacks: 2, max: 3, duration: 6, damageBonus: 0.08 }), e('damage', 'enemy_carry', { multiplier: 0.7 })]),
  interaction('top_lane_cover', '上路保护', ['bin', '369'], 'on_low_hp', 'bin', '先稳住，这一波有人接。', [e('shield', 'participants', { amount: 200 }), e('buff', 'participants', { stat: 'def', value: 0.12, duration: 4 })]),
  interaction('top_lane_brawl', '上路大乱斗', ['bin', 'theshy'], 'on_attack', 'theshy', '这一条线，就用操作说话！', [e('buff', 'participants', { stat: 'atk', value: 0.16, duration: 4 }), e('debuff', 'participants', { stat: 'def', value: -0.08, duration: 4 })], { maxPerBattle: 2, maxPerSeries: 5, cooldownTicks: 120 }),
  interaction('double_marksmen', '双射手', ['jackeylove', 'uzi'], 'on_ultimate_used', 'uzi', '输出窗口到了，一起开火！', [e('buff', 'participants', { stat: 'spd', value: 0.18, duration: 5 }), e('heal', 'participants', { amount: 100 })]),
  interaction('scope_and_magazine', '一枪一梭', ['zmjjkk', 'danking'], 'on_skill_used', 'danking', '我架住这一线，你接着突破。', [e('mark', 'enemy_carry', { mark: 'crossfire', stacks: 1, max: 2, duration: 5, damageBonus: 0.12 }), e('damage', 'enemy_carry', { multiplier: 0.8 })]),
  interaction('top_lane_ecology', '上路生态', ['theshy', '369'], 'on_ally_death', null, '这一轮的防线，由剩下的人守住。', [e('shield', 'participants', { amount: 280 }), e('buff', 'participants', { stat: 'def', value: 0.18, duration: 5 })], { maxPerSeries: 2 }),
  interaction('stage_accident', '舞台事故', ['sakiko', 'anon'], 'on_skill_used', 'anon', '刚刚那个杂音……也算演出效果吧！', [e('energy', 'participants', { amount: 12 }), e('confuse', 'random_enemy', { duration: 1.2 })]),
  interaction('spring_sunlight', '春日影', ['sakiko', 'tomori'], 'on_ultimate_used', 'tomori', '这段旋律，我们都还记得。', [e('heal', 'all_allies', { amount: 180 }), e('cleanse', 'participants')], { maxPerSeries: 2 }),
  interaction('silent_understanding', '沉默的默契', ['sakiko', 'mutsumi'], 'on_synergy_activated', null, '不用说出口，下一拍就在这里。', [e('shield', 'participants', { amount: 160 }), e('energy', 'participants', { amount: 8 })], { synergy: 'silent_duet' }),
  interaction('social_meltdown', '社交灾难', ['anon', 'taffy'], 'on_attack', 'taffy', '这句真的能在舞台上说吗？', [e('confuse', 'highest_atk', { duration: 1.5 }), e('buff', 'participants', { stat: 'spd', value: 0.1, duration: 4 })], { maxPerBattle: 2, maxPerSeries: 4, cooldownTicks: 150 }),
  interaction('between_the_strongest', '最强之间', ['gojo', 'akuma'], 'on_ultimate_used', 'gojo', '那么，下一招就认真一点。', [e('damage', 'all_enemies', { multiplier: 0.55 }), e('buff', 'participants', { stat: 'atk', value: 0.12, duration: 4 })], { maxPerSeries: 2 }),
  interaction('fighters_toast', '格斗酒友', ['chunli', 'jamie'], 'on_skill_used', 'jamie', '脚步要稳，连招可别断。', [e('resource', 'self', { resource: 'drinks', amount: 1 }), e('buff', 'participants', { stat: 'spd', value: 0.16, duration: 4 })]),
  interaction('leverage_compute', '杠杆与算力', ['kurumi', 'dafeiyu'], 'on_skill_used', 'dafeiyu', '先把风险算清楚，再追加这一笔。', [e('resource', 'self', { resource: 'compute', amount: 1 }), e('energy', 'participants', { amount: 10 }), e('shield', 'participants', { amount: 110 })]),
  interaction('sunlight_supply', '阳光供应链', ['peashooter', 'sunflower'], 'on_skill_used', 'sunflower', '阳光到账，下一轮豌豆准备！', [e('resource', 'self', { resource: 'sunlight', amount: 1 }), e('buff', 'participants', { stat: 'atk', value: 0.16, duration: 5 })], { maxPerBattle: 2, maxPerSeries: 5, cooldownTicks: 120 }),
  interaction('eternal_chase', '永恒追逐', ['tom', 'jerry'], 'on_low_hp', 'tom', '追逐暂停？不，换条路线继续！', [e('shield', 'participants', { amount: 200 }), e('confuse', 'highest_atk', { duration: 1.5 })]),
  interaction('miracle_relay', '奇迹接力', ['machikane', 'teio'], 'on_ultimate_used', 'machikane', '把斗志接住，一起跑到终点！', [e('heal', 'participants', { amount: 180 }), e('buff', 'participants', { stat: 'spd', value: 0.15, duration: 5 })]),
  interaction('four_dimensional_stomach', '四次元胃袋', ['kirby', 'doraemon'], 'on_skill_used', 'kirby', '口袋里还有道具，胃袋里还有星星！', [e('copy_skill', 'enemy_carry', { multiplier: 0.35 }), e('shield', 'participants', { amount: 100 })], { maxPerSeries: 2 }),
];
validateInteractions(pool, characters);
export const interactions = deepFreeze(pool);
