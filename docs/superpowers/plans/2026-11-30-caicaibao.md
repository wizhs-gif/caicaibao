# 猜猜爆实施计划

## 当前交付状态（2026-11-30）

主体代码已实现：角色数据、BP、BO3、战斗模块、界面、回放、战报及本地启动入口。README 与 `docs/DELIVERY.md` 已提供运行方式、历史检查结果、最新未验证改动和待处理问题。

用户最新要求「不要进行复杂检查，实现之后所有检查内容交给我」优先于下列原始验证安排，因此停止后续测试与审查，最终验收交由用户。下面保留原计划作为历史记录，未勾选项不应视为仍需自动执行的指令；不宣称所有验收项通过。

> 执行方式：superpowers:executing-plans，在当前会话按任务实施。

**目标：** 可完整游玩的本地 BP 与 BO3 自动战斗游戏。
**架构：** 数据驱动模拟、稳定事件流、独立回放和 DOM 界面。
**技术：** 原生 ES Modules、HTML/CSS、Node test runner。
**规格：** ../specs/2026-11-30-caicaibao-design.md

## 约束

无后端、账号、联网对战、物理引擎和外部 AI 战斗调用。100ms Tick，75s 上限。所有随机性使用 seed。配置不可变。

## 任务 1：角色、BP 与系列赛

- [ ] 添加 tests/draft.test.js，验证 16 角色技能引用、14 次禁选合法性、AI 完成阵容、两胜结束。
- [ ] 执行 `node --test tests/draft.test.js`，确认缺少模块失败。
- [ ] 实现 src/data/*.js、src/systems/Random.js、DraftSystem.js、SeriesSystem.js。
- [ ] 接口：`new DraftSystem(seed)`，`select(id)`，`autoTurn()`，`teams`；`new SeriesSystem(teams,seed)`，`record(result)`。
- [ ] 测试通过。

## 任务 2：战斗模拟

- [ ] 添加 tests/battle.test.js 覆盖 15 项指定边界与机制；先运行失败。
- [ ] 实现 BattleState 和事件、目标、状态、伤害、技能、被动、大招、羁绊、互动与结果系统。
- [ ] 接口：`new BattleEngine({teams,seed,tactics,firstTeam,maxTicks}).run()` 返回 `{events,frames,result}`；`step()` 单步；`state` 可用于场景测试。
- [ ] 大招 AI 输出评分，主动技能冷却独立；技能按 effects 执行。
- [ ] 执行 `node --test`；用多种种子检测非法数值、死后行动和重复击杀。

## 任务 3：界面与回放

- [ ] 添加 tests/replay.test.js，验证暂停、速度、跳过、事件顺序及结果不变。
- [ ] 实现 presentation/ReplayController.js：`advance(ms)`、`pause()`、`play()`、`skip()`、`setSpeed(n)`。
- [ ] 实现 index.html、styles.css、src/main.js、ui/views.js、presentation/BattleRenderer.js。
- [ ] 启动 `node server.mjs`；在浏览器完成完整 BO3，验证图鉴、筛选、禁选和重开。

## 任务 4：验收与交付

- [ ] 完成实际机制和数据的独立审查；修复发现的问题。
- [ ] 跑全部测试并保留结果；检查移动端与桌面截图。
- [ ] 写 README.md 和 docs/DELIVERY.md，包含文件清单、架构、已实现/未实现项、运行和测试命令、已知限制。
