# 首批 32 人实现计划与进度

目标：沿用 HTML/CSS/原生 JS、现有 BP / BattleEngine / ReplayController / BO3 与 BO5 / MVP，扩展到指定 32 人。
最终网页无需 Node 运行时；Node 仅用于本地开发和测试。

## 开始实施时的现状
- 16 人数据，其中 5 人属于新名单。统一效果执行器、9 种充能路线、事件录制回放已存在。
- 尚缺统一 ResourceSystem、复活、召唤、标记、混乱、偷能、复制、自爆、多段与斩杀。
- 大招 AI 已有通用分数，但没有每角色独立决策配置。
- 音乐接口与新版 MVP 已完成；本次扩充角色音乐槽。

## 实施顺序
- [x] 1. 角色字段/效果格式/数据校验，第一批 12 人配置。
- [x] 2. 统一资源、效果与被动触发器、AI 参数，第一批 12 人可实际战斗。
- [x] 3. 18 个有次数上限和唯一 eventId 的互动；技能与特殊事件演出。
- [x] 4. 其余 20 人、全阵容 BP/图鉴/资源显示/音乐映射与素材整合。（用户提供13张并完成整合，32人已有注册图片；原始来源与版权未明项见来源表）
- [x] 5. 确定性、全部技能、大招与特殊机制、18 互动、回放与系列赛初始化测试；桌面运行验证。

## 数据与引擎契约
- 继续使用原 characters 定义（id/name/franchise/role/color/stats/passive/skill/ultimate）；新增 resources 与 animationProfile。
- resources: `{key:{label,max,initial:0}}`；所有增减由 ResourceSystem；状态可有 `resourceStats` 配置按资源调整属性。
- EffectDefinition 保留 type/target；新增 revive(hpRatio,maxPerTarget), summon(name,count,duration,interval,multiplier), mark(mark,stacks,max,duration,damageBonus), confuse(duration), steal_energy(amount), copy_skill(multiplier), self_destruct(multiplier), execute(threshold,multiplier), multi_hit(hits,multiplier)。
- selected/self/all_allies/all_enemies/lowest_hp_ally 等原目标继续；新增 dead_ally、highest_energy、marked_enemy。resource 的 key 用 resource 字段，amount 可负，禁止直接写 specialResource。
- Passive rules: effect.type='rules', rules 数组；每项 id, trigger(battle_start/afterAttack/afterSkill/afterUltimate/afterDamaged/kill/allySkill/tick/afterDeath), every, intervalTicks, cooldownTicks, maxPerBattle, condition(ownHpBelow/ownHpAbove/resource:{key,min}), effects。被动默认不递归，伤害反击不会无限触发。
- 保留原被动类型供核心五人使用；新增 rules 支持组合化独特行为。
- ultimate.ai: basePriority, threshold, targetPreference, resourceThreshold:{key,min}, ownHpBelow, targetHpBelow, minEnemies, minAllies, comboWeight, emergencyHp, maxHoldTicks。阈值评分统一，条件分与紧急分区分。
- animationProfile 每人配置 idle/enter/attack/skill/hit/death/ultimate/color/effect；大招 key 对应程序图形，无图片生成。
- 召唤是有数量与寿命上限的辅助实体，挂在召唤者附近，不改变 5v5 队伍人数；召唤者阵亡后召唤清理。复制不复制复制/复活/自爆等递归或终局效果。
- 复活每目标每局上限 1 次；复活后下一 tick 才能行动，重置死亡标志、清除负面状态；记录 character_revive。阵亡期间不行动。
- 非名单 11 名旧占位角色移出可选池；现有测试将用新名单角色迁移，不保留第二套战斗系统。

## 工作划分
- 主线程：统一引擎扩展、测试、接入与最终运行。
- 数据任务：32 角色配置、18 互动、数据校验与机制清单。
- 素材任务：逐个研究设定与立绘，来源和版权记录；不得调用生成模型。
- 视觉任务（数据契约稳定后）：新资源/召唤/复活表现与逐角色演出。

## 验证边界
按本次要求覆盖所有角色及效果、资源上下限、18 互动有限触发、暂停倍速跳过与确定性、BO3/BO5重置。
每阶段运行项目；仅桌面，不做手机验证。强度报告只称首轮样本观察，不声称竞技平衡已完成。

验证结果与范围限制见 ROSTER32-DELIVERY.md；素材搜集已按用户要求停止；32人图片已注册，用户提供素材的原始来源与授权状态记录为待确认。
