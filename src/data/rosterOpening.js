import { character, e, resource, rule, rules, stats, skill, ult } from './rosterHelpers.js';

const baseFive = [
  ({
    id: 'faker', name: 'Faker', franchise: 'esports', role: 'carry', color: '#38bdf8',
    description: '擅长在逆风中捕捉决定性反击窗口的传奇核心。', tags: ['esports', 'core', 'comeback'],
    stats: { hp: 2050, atk: 142, def: 62, spd: 108, critRate: 0.14, critDamage: 1.65 },
    passive: { name: '大赛经验', description: '低生命时提高攻击与防御。', trigger: 'low_hp', effect: { type: 'low_hp_power', threshold: 0.4, atk: 0.2, def: 0.15 } },
    skill: { id: 'tactical_counter', name: '战术反击', description: '打击生命比例最低的敌人并削弱攻击。', cooldown: 8, target: 'lowest_hp_percent', effects: [e('damage', 'selected', { multiplier: 1.45 }), e('debuff', 'selected', { stat: 'atk', value: -0.16, duration: 4 })] },
    ultimate: { id: 'legendary_moment', name: '吓哭了', description: '重创敌方核心并强化自身。', chargeType: 'comeback', maxEnergy: 100, threshold: 62, target: 'enemy_carry', effects: [e('damage', 'selected', { multiplier: 2.8 }), e('buff', 'self', { stat: 'atk', value: 0.3, duration: 6 })] },
  }),
  ({
    id: 'bin', name: 'Bin', franchise: 'esports', role: 'carry', color: '#fb7185',
    description: '持续压迫敌方核心的单线强攻手。', tags: ['esports', 'duelist', 'pressure'],
    stats: { hp: 2250, atk: 138, def: 72, spd: 101, critRate: 0.12, critDamage: 1.6 },
    passive: { name: '单带压力', description: '攻击输出角色时伤害提高。', trigger: 'on_attack', effect: { type: 'role_damage', role: 'carry', value: 0.22 } },
    skill: { id: 'side_lane_break', name: '破阵强袭', description: '突进敌方输出并造成短暂眩晕。', cooldown: 9, target: 'enemy_carry', effects: [e('damage', 'selected', { multiplier: 1.55 }), e('control', 'selected', { status: 'stun', name: '击飞', duration: 0.8 })] },
    ultimate: { id: 'worlds_edge', name: '世一上', description: '锁定敌方核心完成强力斩击。', chargeType: 'damage_dealt', maxEnergy: 100, threshold: 58, target: 'enemy_carry', effects: [e('damage', 'selected', { multiplier: 3.05, executeThreshold: 0.25 })] },
  }),
  ({
    id: 'jamie', name: '杰米', franchise: 'fighter', role: 'assassin', color: '#f59e0b',
    description: '以醉意积累换取爆发机会的自由斗士。', tags: ['fighter', 'resource', 'burst'],
    stats: { hp: 2100, atk: 148, def: 58, spd: 112, critRate: 0.16, critDamage: 1.7 },
    passive: { name: '醉意渐浓', description: '每次行动积累醉意并提高暴击。', trigger: 'on_action', effect: { type: 'resource_on_action', resource: 'drinks', amount: 1, max: 4, critPerStack: 0.035 } },
    skill: { id: 'breakdance_kick', name: '醉步旋踢', description: '旋踢后积累醉意。', cooldown: 7, target: 'lowest_hp', effects: [e('damage', 'selected', { multiplier: 1.5 }), e('resource', 'self', { resource: 'drinks', amount: 1, max: 4 })] },
    ultimate: { id: 'level_four', name: '超级爆爆回', description: '消耗醉意打出连续重击。', chargeType: 'resource', maxEnergy: 4, threshold: 48, target: 'lowest_hp', consumeResource: 'drinks', effects: [e('damage', 'selected', { multiplier: 3.25 }), e('control', 'selected', { status: 'stun', name: '踉跄', duration: 1 })] },
  }),
  ({
    id: 'sakiko', name: '祥子', franchise: 'band', role: 'support', color: '#a78bfa',
    description: '通过精密调度维持队伍资源与生命线。', tags: ['band', 'support', 'conductor'],
    stats: { hp: 2180, atk: 92, def: 72, spd: 99, critRate: 0.06, critDamage: 1.45 },
    passive: { name: '舞台调度', description: '自身治疗效果提高。', trigger: 'always', effect: { type: 'healing_power', value: 0.22 } },
    skill: { id: 'resource_cue', name: '资源调度', description: '治疗最虚弱队友并补充能量。', cooldown: 7, target: 'lowest_hp_ally', effects: [e('heal', 'selected', { amount: 230, atkMultiplier: 0.7 }), e('energy', 'selected', { amount: 12 })] },
    ultimate: { id: 'perfect_score', name: '为什么要演奏春日影', description: '治疗全队并提供护盾。', chargeType: 'ally_event', maxEnergy: 100, threshold: 48, target: 'all_allies', effects: [e('heal', 'all_allies', { amount: 260, atkMultiplier: 0.8 }), e('shield', 'all_allies', { amount: 220 })] },
  }),
  ({
    id: 'anon', name: '爱音', franchise: 'band', role: 'support', color: '#f472b6',
    description: '用热情合奏把队友的优势连成完整节拍。', tags: ['band', 'support', 'combo'],
    stats: { hp: 2200, atk: 100, def: 68, spd: 104, critRate: 0.08, critDamage: 1.5 },
    passive: { name: '气氛担当', description: '羁绊生效时获得额外减伤。', trigger: 'synergy', effect: { type: 'synergy_guard', value: 0.12 } },
    skill: { id: 'bright_chord', name: '闪亮和弦', description: '为全队提供短暂攻击增益。', cooldown: 9, target: 'all_allies', effects: [e('buff', 'all_allies', { stat: 'atk', value: 0.12, duration: 5 }), e('shield', 'lowest_hp_ally', { amount: 120 })] },
    ultimate: { id: 'everyone_together', name: '爱音唐笑', description: '全队加速并恢复生命。', chargeType: 'combo', maxEnergy: 100, threshold: 45, target: 'all_allies', effects: [e('heal', 'all_allies', { amount: 180, atkMultiplier: 0.5 }), e('buff', 'all_allies', { stat: 'spd', value: 0.25, duration: 6 })] },
  }),
];

// Keep the existing five IDs and base roles while adding shared roster metadata.
const firstFiveSettings = {
  faker: { motions: ['projectile', 'burst', 'rift'], visual: 'crown-counter', ai: { basePriority: 12, threshold: 62, targetPreference: 'enemy_carry', ownHpBelow: 0.5, comboWeight: 7, emergencyHp: 0.24, maxHoldTicks: 85 } },
  bin: { motions: ['dash', 'dash', 'slash'], visual: 'side-lane-blade', ai: { basePriority: 15, threshold: 58, targetPreference: 'enemy_carry', targetHpBelow: 0.3, comboWeight: 4, emergencyHp: 0.2, maxHoldTicks: 70 } },
  jamie: { motions: ['dash', 'burst', 'drunken'], visual: 'drunken-spiral', resources: { drinks: resource('醉意', 4) }, ai: { basePriority: 20, threshold: 48, targetPreference: 'lowest_hp', resourceThreshold: { key: 'drinks', min: 4 }, targetHpBelow: 0.55, comboWeight: 3, maxHoldTicks: 45 } },
  sakiko: { name: '丰川祥子', motions: ['projectile', 'support', 'music'], visual: 'score-curtain', ai: { basePriority: 9, threshold: 48, targetPreference: 'all_allies', minAllies: 3, comboWeight: 8, emergencyHp: 0.35, maxHoldTicks: 110 } },
  anon: { name: '千早爱音', motions: ['projectile', 'support', 'music'], visual: 'pink-chord', ai: { basePriority: 13, threshold: 45, targetPreference: 'all_allies', minAllies: 2, comboWeight: 11, emergencyHp: 0.3, maxHoldTicks: 65 } },
};
for (const config of baseFive) {
  const settings = firstFiveSettings[config.id];
  Object.assign(config, { ...settings, name: settings.name ?? config.name });
  config.ultimate.ai = settings.ai;
}
baseFive[0].skill.effects.push(e('mark', 'selected', { mark: 'tactics', stacks: 1, max: 3, duration: 6, damageBonus: 0.06 }));
baseFive[0].skill.description += '并留下战术标记。';
baseFive[1].ultimate.effects = [e('execute', 'selected', { threshold: 0.18, multiplier: 3.05 })];
baseFive[1].ultimate.description = '斩击核心；生命低于18%的目标被直接终结。';
baseFive[2].ultimate.effects[0] = e('multi_hit', 'selected', { hits: 4, multiplier: 0.85 });
baseFive[2].ultimate.description = '消耗4层醉意，四连击并使目标踉跄。';

export const openingRoster = [...baseFive.map(character),
  character({
    id: 'chovy', name: 'Chovy', franchise: 'esports', role: 'carry', color: '#f3c969', motions: ['projectile', 'burst', 'solar'], visual: 'golden-ledger',
    description: '补刀账本积累经济，再兑换持续火力。', tags: ['esports', 'economy', 'resource'], stats: stats(2080, 145, 60, 103, 0.13, 1.64), resources: { farm: resource('补刀经济', 6) },
    passive: rules('补刀账本', '每次普攻增加1点经济；每三次普攻回复60生命。', [rule('farm_income', 'afterAttack', [e('resource', 'self', { resource: 'farm', amount: 1 })]), rule('farm_sustain', 'afterAttack', [e('heal', 'self', { amount: 60 })], { every: 3 })]),
    skill: skill('lane_ledger', '兵线结算', '压制敌方核心并增加2点经济。', 8, 'enemy_carry', [e('damage', 'selected', { multiplier: 1.35 }), e('resource', 'self', { resource: 'farm', amount: 2 })]),
    ultimate: ult('perfect_farm', '黄金右手', '消耗6点经济强化自身并轰击核心。', 'resource', 'enemy_carry', [e('buff', 'self', { stat: 'atk', value: 0.26, duration: 7 }), e('multi_hit', 'selected', { hits: 3, multiplier: 0.95 })], { basePriority: 18, threshold: 49, targetPreference: 'enemy_carry', resourceThreshold: { key: 'farm', min: 6 }, minEnemies: 2, comboWeight: 6, maxHoldTicks: 75 }, { maxEnergy: 6, consumeResource: 'farm' }),
  }),
  character({
    id: 'knight', name: 'knight', franchise: 'esports', role: 'assassin', color: '#a78bfa', motions: ['dash', 'burst', 'rift'], visual: 'violet-crossmark',
    description: '叠加印记，沿标记寻找连招目标。', tags: ['esports', 'mark', 'combo'], stats: stats(1985, 151, 54, 115, 0.17, 1.68),
    passive: rules('连招注记', '每两次普攻为敌方核心施加一层连招印记。', [rule('combo_annotation', 'afterAttack', [e('mark', 'enemy_carry', { mark: 'combo', stacks: 1, max: 3, duration: 8, damageBonus: 0.07 })], { every: 2 })]),
    skill: skill('mark_arc', '连招起手', '伤害目标并叠加两层连招印记。', 7, 'marked_enemy', [e('mark', 'selected', { mark: 'combo', stacks: 2, max: 3, duration: 8, damageBonus: 0.07 }), e('damage', 'selected', { multiplier: 1.4 })]),
    ultimate: ult('purple_checkmate', '黄金左手', '追击带标记的敌人，三连击后沉默。', 'combo', 'marked_enemy', [e('multi_hit', 'selected', { hits: 3, multiplier: 1.05 }), e('control', 'selected', { status: 'silence', name: '连招封锁', duration: 1.5 })], { basePriority: 16, threshold: 51, targetPreference: 'marked_enemy', targetHpBelow: 0.55, comboWeight: 12, maxHoldTicks: 55 }),
  }),
  character({
    id: '369', name: '369', franchise: 'esports', role: 'tank', color: '#60a5fa', motions: ['burst', 'support', 'domain'], visual: 'triple-guard',
    description: '每三次承伤架起防线，为队伍吸收压力。', tags: ['esports', 'tank', 'guard'], stats: stats(2860, 107, 102, 81, 0.07, 1.5),
    passive: rules('三拍防线', '每承受三次伤害获得150护盾，最短间隔3秒。', [rule('three_guard', 'afterDamaged', [e('shield', 'self', { amount: 150 })], { every: 3, cooldownTicks: 30 })]),
    skill: skill('frontline_roll', '前排接管', '嘲讽全体敌人并提高防御。', 10, 'all_enemies', [e('taunt', 'all_enemies', { duration: 2 }), e('buff', 'self', { stat: 'def', value: 0.25, duration: 4 })]),
    ultimate: ult('ninefold_bastion', '瓦场悟道', '为全队提供护盾，震慑敌方前线。', 'damage_taken', 'all_allies', [e('shield', 'all_allies', { amount: 290 }), e('control', 'all_enemies', { status: 'stun', name: '壁垒震击', duration: 0.7 })], { basePriority: 11, threshold: 47, targetPreference: 'all_allies', ownHpBelow: 0.55, minAllies: 3, emergencyHp: 0.3, maxHoldTicks: 90 }),
  }),
  character({
    id: 'jackeylove', name: 'JackeyLove', franchise: 'esports', role: 'carry', color: '#ff795f', motions: ['projectile', 'projectile', 'barrage'], visual: 'forward-barrage',
    description: '主动前压，用多段火力换取输出窗口。', tags: ['esports', 'marksman', 'risk'], stats: stats(1930, 158, 51, 111, 0.19, 1.7),
    passive: rules('向前一步', '释放技能后提高速度并降低自身防御4秒。', [rule('forward_step', 'afterSkill', [e('buff', 'self', { stat: 'spd', value: 0.2, duration: 4 }), e('debuff', 'self', { stat: 'def', value: -0.12, duration: 4 })])]),
    skill: skill('forward_crossfire', '前压交火', '对敌方核心发动三段射击。', 7, 'enemy_carry', [e('multi_hit', 'selected', { hits: 3, multiplier: 0.57 })]),
    ultimate: ult('all_in_barrage', '听见你说', '连续五枪追击残血目标。', 'damage_dealt', 'lowest_hp_percent', [e('multi_hit', 'selected', { hits: 5, multiplier: 0.72 }), e('buff', 'self', { stat: 'critRate', value: 0.2, duration: 5 })], { basePriority: 24, threshold: 46, targetPreference: 'lowest_hp_percent', targetHpBelow: 0.65, emergencyHp: 0.28, comboWeight: 5, maxHoldTicks: 35 }),
  }),
  character({
    id: 'zmjjkk', name: 'ZmjjKK', franchise: 'esports', role: 'assassin', color: '#ff496a', motions: ['projectile', 'dash', 'barrage'], visual: 'dash-tracer',
    description: '突破切入，击倒目标后快速转移。', tags: ['esports', 'entry', 'reset'], stats: stats(1920, 153, 50, 123, 0.2, 1.72),
    passive: rules('突破转点', '击杀后获得短暂隐身与20%能量。', [rule('entry_reset', 'kill', [e('stealth', 'self', { duration: 1.1 }), e('energy', 'self', { amount: 20 })], { cooldownTicks: 10 })]),
    skill: skill('entry_dash', '突破冲刺', '突袭敌方辅助并短暂隐身。', 8, 'enemy_support', [e('damage', 'selected', { multiplier: 1.65 }), e('stealth', 'self', { duration: 0.7 })]),
    ultimate: ult('clutch_magazine', '酱味大鸡', '四段爆发集中打击残血敌人。', 'kill', 'lowest_hp_percent', [e('multi_hit', 'selected', { hits: 4, multiplier: 0.9 })], { basePriority: 21, threshold: 47, targetPreference: 'lowest_hp_percent', targetHpBelow: 0.45, comboWeight: 4, maxHoldTicks: 30 }, { maxEnergy: 1 }),
  }),
  character({
    id: 'danking', name: 'DANKING', franchise: 'esports', role: 'carry', color: '#b5df71', motions: ['projectile', 'projectile', 'laser'], visual: 'scope-ray',
    description: '积攒瞄准层数，寻找单发决胜机会。', tags: ['esports', 'sniper', 'resource'], stats: stats(1990, 168, 55, 87, 0.22, 1.85), resources: { aim: resource('瞄准', 3) },
    passive: rules('屏息瞄准', '每5秒积累1层瞄准。', [rule('scope_focus', 'tick', [e('resource', 'self', { resource: 'aim', amount: 1 })], { intervalTicks: 50 })]),
    skill: skill('long_sight', '长线架枪', '狙击最高攻击敌人并降低其速度，增加1层瞄准。', 10, 'highest_atk', [e('damage', 'selected', { multiplier: 1.9 }), e('debuff', 'selected', { stat: 'spd', value: -0.18, duration: 3 }), e('resource', 'self', { resource: 'aim', amount: 1 })]),
    ultimate: ult('one_shot_line', '我要打上海major！', '消耗3层瞄准，终结生命低于22%的目标。', 'resource', 'lowest_hp_percent', [e('execute', 'selected', { threshold: 0.22, multiplier: 3.5 })], { basePriority: 10, threshold: 60, targetPreference: 'lowest_hp_percent', resourceThreshold: { key: 'aim', min: 3 }, targetHpBelow: 0.4, comboWeight: 8, maxHoldTicks: 120 }, { maxEnergy: 3, consumeResource: 'aim' }),
  }),
  character({
    id: 'uzi', name: 'Uzi', franchise: 'esports', role: 'carry', color: '#f5c542', motions: ['projectile', 'projectile', 'barrage'], visual: 'gold-kite',
    description: '以走位节奏和持续输出积累优势。', tags: ['esports', 'marksman', 'sustain'], stats: stats(2060, 150, 59, 110, 0.18, 1.75),
    passive: rules('走位节拍', '每两次普攻获得70护盾与短暂加速。', [rule('kite_rhythm', 'afterAttack', [e('shield', 'self', { amount: 70 }), e('buff', 'self', { stat: 'spd', value: 0.1, duration: 2 })], { every: 2 })]),
    skill: skill('kite_volley', '走射齐发', '双重射击并吸血恢复。', 7, 'lowest_hp', [e('damage', 'selected', { multiplier: 0.9, lifesteal: 0.3 }), e('damage', 'selected', { multiplier: 0.9, lifesteal: 0.3 })]),
    ultimate: ult('golden_freefire', '偷奖杯', '获得护盾与持续火力，集中三段射击。', 'damage_dealt', 'enemy_carry', [e('shield', 'self', { amount: 230 }), e('buff', 'self', { stat: 'atk', value: 0.22, duration: 6 }), e('multi_hit', 'selected', { hits: 3, multiplier: 0.9 })], { basePriority: 17, threshold: 52, targetPreference: 'enemy_carry', ownHpBelow: 0.7, minEnemies: 2, emergencyHp: 0.3, maxHoldTicks: 65 }),
  }),
];

