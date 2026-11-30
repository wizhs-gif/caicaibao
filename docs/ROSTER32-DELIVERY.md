# 32 名角色交付与验证记录

工作目录：`D:\ChatGPT\Manager`。沿用原生 HTML/CSS/JavaScript、BP、BattleEngine、录制回放、BO3/BO5 和 MVP，没有第二套战斗引擎或新增运行时依赖。

## 已实现

- 固定 32 人可选池；每人有基础属性、被动、主动技能、大招、独立 AI 参数和完整动作配置。逐人机制、数值、释放倾向与 18 组互动见 [ROSTER32-MECHANICS.md](ROSTER32-MECHANICS.md)。
- 统一 EffectDefinition 执行入口覆盖 damage、heal、shield、buff、debuff、control、energy、resource、taunt、cleanse、revive、summon、mark、confuse、steal_energy、copy_skill、self_destruct、execute、multi_hit，保留原有持续伤害、无敌和隐身。
- 特殊资源由 ResourceSystem 管理。初始值、上下限、消耗、百分比能量补给、窃能、复活重置及每局初始化保持同步。通用能量百分比映射到资源百分比，允许小数进度。
- 统一大招评分使用角色专属优先级、目标偏好、血量与人数条件、资源门槛、组合权重、紧急条件和最长等待时间。满能量不会统一立即开大。
- 18 组互动都有实际效果、唯一 eventId、单局及系列赛次数限制。触发队列允许“组合技击杀→另一组阵亡互动”，同一触发链按类型、角色、队伍和羁绊去重，防止递归循环。
- 召唤物为每召唤者最多 3 个的辅助实体，有攻击间隔和寿命，归属主人统计；主人阵亡后清理，不占五对五席位。
- 每目标每局最多复活 1 次，下一 tick 才能行动；阵亡期间禁止攻击、技能和大招。自爆只结算一次。复制过滤递归和复活、自爆、召唤、特殊资源类效果，倍率应用于连续强度字段。
- 保留每局不限时的团灭规则。长期僵持逐步削弱治疗与护盾，不按剩余血量判胜。
- 角色头像、战斗立绘、BP 展示和 MVP 统一读取 characterAssets。不存在虚构的失效图片路径；无可用素材时显示文字徽记。

## 最新规则与名称

- 每方 B2 → P2 → B2 → P3，共18步；每小局重新 BP，保留系列比分并交替先手。
- 每局双方各自 MVP 综合贡献最高者在该系列赛累计禁用；同分按实例 ID 稳定排序。平局重开 BP、不新增禁用；新系列赛清空名单。重看不会重复计分或重复禁用。BO5 第五局仍可完成禁选。
- 25 个指定名称全部作为大招名生效；其余7人大招不变。初音未来替换为不知火舞：火扇灼烧、技能后隐身、五段火焰大招，共用现有技能结算入口。
- 用户提供13张图片已按指定顺序接入头像、BP、战斗和 MVP；32/32 人有注册素材。“待兼诗歌剧”显示名改为“曼波”，内部 ID machikane 不变。素材不再网上搜集。原图和版权来源记录见 assets/sources.md。

## 文件入口

| 领域 | 文件 |
| --- | --- |
| 32 人数据与校验 | src/data/characters.js、rosterOpening.js、rosterCrossover.js、rosterHelpers.js、validateRoster.js |
| 18 互动、羁绊和克制 | src/data/interactions.js、synergies.js、counters.js |
| 统一资源、召唤 | src/systems/ResourceSystem.js、SummonSystem.js |
| 原战斗系统扩展 | BattleState.js、BattleEngine.js、SkillSystem.js、PassiveSystem.js、DamageSystem.js、StatusSystem.js、UltimateSystem.js、InteractionSystem.js |
| 目标与大招 AI | src/ai/TargetAI.js、UltimateAI.js |
| 角色动作与图形 | src/animations/animationPresets.js、characterAnimator.js、effectManager.js、particleSystem.js；src/styles/roster-motion.css |
| UI 与帧同步 | src/presentation/BattleRenderer.js；src/ui/battlefield.js、views.js、draftBroadcast.js |
| 素材登记 | src/data/characterAssets.js；assets/sources.md；docs/ROSTER32-SOURCES.md |
| 音乐与 MVP | src/audio/musicManifest.js、MusicDirector.js；src/ui/mvpShowcase.js；src/presentation/resultMotion.js；src/styles/results.css |
| 验证 | tests/roster32.test.js、roster-motion.test.js 和原有回归测试；docs/roster-sample.mjs |

## 动画接口

`CharacterAnimator.event(BattleEvent)` 消费录制事件，按事件 ID 去重。`pause(bool)`、`setSpeed(multiplier)`、`update(ms)`、`clear()` 和 `destroy()` 操作演出时钟与临时对象，不能修改模拟结算。

`EffectManager.playEffect(type, {x,y}, {color,large,critical})` 支持 slash、impact、ultimate、combo、support，以及 flame、rift、drunken、music、domain、laser、barrage、solar、explosion、chase、portal、star、race、market、orb 等程序图形。坐标相对舞台；图形、数字、残影和粒子在结束后清理。

接入事件：battle_start / character_enter、character_attack、skill_cast、damage / character_hit / ultimate_hit、character_death、character_revive、ultimate_cast / ultimate_start、interaction_trigger / combo_trigger、kill、summon_spawn / summon_attack / summon_expire、resource_change、mark、skill_copy、energy_steal、self_destruct、execute、battle_victory、battle_defeat。结算由 Renderer.finish 展示胜负。

普通攻击支持冲刺或弹道；主动技能有标签和动作；受击闪白后退；大招聚焦、暗化、人物特写和冲击；组合使用双角色残影与联动；击杀短暂演出停顿、震动和弹幕。16 种 SVG 主题共享同一系统，不制作独立骨骼动画。

## 音乐插入

BP 循环音乐和 32 名角色主题槽已预留。每名角色的大招/MVP 共用同一主题文件；并发大招只播放前景角色音乐。暂停、隐藏页面、跳过和离开页面有对应生命周期处理。当前所有 src 为 null，没有附带音频，也未进行实际音频试听。插入方法见 [assets/audio/README.md](../assets/audio/README.md)。

MVP 结算使用金色舞台、人物和标题分段入场、光线掠过、KDA 与占比数字递增，显示真实本局统计和系列 MVP 次数。

## 验证证据与边界

- 自动测试：74 项通过，覆盖全部角色进 BP / 生成实例 / 技能效果 / 大招和 AI / 9 种充能路线 / 资源 / 死亡停止行动 / 复活 / 自爆 / 召唤 / 18 组互动限制 / 确定性 / 暂停倍速跳过 / BO3 和 BO5 / 音乐生命周期 / 动画去重。
- 本轮发现并修正：资源初始和复活充能失配、偷能超接收容量、互动递归防护误吞正常阵亡联动、复制技能固定增减益未缩放、嘲讽刷新来源滞留、角色分类显示 undefined。
- 50 场正常配置、固定种子的样本战斗均结束，时长 38–250.3 秒，32 名角色都实际释放过大招。详细样本见 [ROSTER32-SAMPLE.json](ROSTER32-SAMPLE.json)。该样本未自然触发“上路生态”“最强之间”“永恒追逐”，三者已在定向条件测试中验证；不能把样本未出现理解成无法触发。
- 桌面实际经过：大厅→职业 BP（32 人）→阵容展示→战术→五对五战斗→暂停/恢复→2×→跳过→MVP。观察到开场组合、技能和大招特效、受击数字、状态/资源更新和结算数字入场。暂停时战斗时钟保持不变，跳过后可正常进入战报；没有页面横向溢出，检查时无 console error/warn。
- 最新桌面验证：BO5 首局结算得到蓝方最佳东海帝王、红方最佳 Faker；第二局 BP 显示0:1、18步和这两名全局禁用角色，按钮禁用；完成新 BP 后进入第二局，双方已更换阵容。图鉴含32张图片，曼波显示名和不知火舞图片生效；检查时无图片加载失败和 console error/warn。
- 未逐一在浏览器中观察全部 32 人的每一个动画；全角色技能和大招执行通过逻辑测试，动作配置与去重另有表现层测试。没有做手机端验证。
- 本轮强度验证为初始样本观察，不宣称竞技平衡完成；不为提高强度测试结果而更改 BP 规则或加入装备/成长系统。

## 运行

Windows 双击 `D:\ChatGPT\Manager\start-game.cmd`，打开 `http://127.0.0.1:4173`。网页可托管在任何静态文件服务器；Node 仅是仓库现有的开发预览/测试工具，不是游戏后端。

可选：安装了 Python 的机器可在项目目录执行 `python -m http.server 4173 --bind 127.0.0.1`。

重新跑逻辑测试：`.runtime\node.exe --test`。重新跑样本：`.runtime\node.exe docs/roster-sample.mjs`。

## 尚需使用者处理

音乐实际文件尚未配置。版权或使用条件不明确的素材不能视为已获商业使用授权；逐项状态和本地路径见素材来源表。没有 AI 图像/视频生成、MP4 制作、复杂骨骼或新动画引擎。
