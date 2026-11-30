import { deepFreeze } from './freeze.js';
import { characters } from './characters.js';
import { validateCounters } from './validateRoster.js';

// Draft hints describe implemented kit interactions; these are not guaranteed matchups.
const pool = [
  { source: 'bin', target: 'faker', description: 'Bin针对输出角色的增伤可压迫Faker。' },
  { source: 'knight', target: 'sakiko', description: 'knight的连招沉默可打断祥子的支援节奏。' },
  { source: '369', target: 'zmjjkk', description: '369的嘲讽可把突破火力引向前排。' },
  { source: 'tomori', target: 'akuma', description: '灯的净化与治疗可减轻灼烧压力。' },
  { source: 'gojo', target: 'jackeylove', description: '短暂无敌可抵消一段集中射击窗口。' },
  { source: 'jerry', target: 'danking', description: '能量窃取可延后狙击大招释放。' },
  { source: 'mutsumi', target: 'tomori', description: '辅助优先的沉默可延缓治疗支援。' },
  { source: 'cherry', target: 'sunflower', description: '集中群体爆发可突破持续治疗的节奏。' },
  { source: 'doraemon', target: 'bin', description: '复活道具可给被斩杀的队友一次回场机会。' },
  { source: 'taffy', target: 'uzi', description: '混乱与攻击削弱可扰乱持续射击。' },
  { source: 'dafeiyu', target: 'kurumi', description: '窃取能量可推迟杠杆爆发；算力资源仍独立积累。' },
  { source: 'peashooter', target: 'jerry', description: '持续幼苗火力可在隐身间隙保持压制。' },
];
validateCounters(pool, characters);
export const counters = deepFreeze(pool);
