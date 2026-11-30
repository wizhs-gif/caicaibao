> 后续视觉、慢速时长、解说与不限时决战规则已更新，见 `PREMIUM-DESIGN.md`。本文件保留首次动效接入记录。

# 《猜猜爆》素材与程序化战斗动效交付

日期：2026-11-30。项目位置：`D:\ChatGPT\Manager`。启动：双击该目录的 `start-game.cmd`，浏览器访问 `http://127.0.0.1:4173`。旧 C 盘副本保留，旧启动入口已转向 D 盘。

## 1. 新增素材与来源

完整来源页面、原始文件 URL、格式、版权说明、署名状态、本地路径见 [assets/sources.md](../assets/sources.md)。没有使用搜索缩略图、AI 图片生成、AI 视频生成或第三方特效视频。

| 角色 | 采用来源 | 本地目录 | 展示方式 |
| --- | --- | --- | --- |
| Faker | LoL Esports / T1 官方页 | `assets/characters/faker/` | 透明半身选手照 |
| Bin | LoL Esports / BLG 官方页 | `assets/characters/bin/` | 透明半身选手照 |
| 杰米 | CAPCOM Street Fighter 6 官方角色页 | `assets/characters/jamie/` | 透明角色立绘 |
| 祥子 | BanG Dream! Ave Mujica 官方角色页 | `assets/characters/sakiko/` | 透明角色立绘 |
| 爱音 | BanG Dream! MyGO!!!!! 官方角色页 | `assets/characters/anon/` | 透明角色立绘 |

每个目录包含原始像素重新编码的 `source.png`、去除透明空白并等比缩小的 `battle.png`、裁切的 `portrait.png`。BP 的 `select` 配置复用 `battle.png`，没有重复保存第三张展示文件。地图 `assets/arena-map.svg` 为程序绘制的道路、河道、树林与阵地示意，不是复制的游戏地图贴图。

## 2. 版权状态

| 素材 | 状态 | 署名 |
| --- | --- | --- |
| Faker、Bin 官方选手照 | 授权待确认；摄影、肖像及队伍相关权利未另行确认 | 未确认具体许可条款，已保留官方来源 |
| 杰米官方立绘 | CAPCOM 版权，未确认开放使用许可 | 已记录版权方，具体要求待确认 |
| 祥子、爱音官方立绘 | © BanG Dream! Project，未确认开放使用许可 | 已记录版权方，具体要求待确认 |

五项均不能据此宣称可自由商用或再分发。记录来源不替代授权。

## 3. 实现文件与表现

| 文件 | 职责 |
| --- | --- |
| `src/animations/animationPresets.js` | 统一动画配置、时长、颜色、角色素材映射和站位 |
| `src/animations/characterAnimator.js` | 事件适配与去重、角色动画、大招、组合、击杀和胜负 |
| `src/animations/effectManager.js` | 可暂停/倍速的视觉时钟、镜头、残影轨迹、光环、数字和清理 |
| `src/animations/particleSystem.js` | 有数量上限的 Canvas 火花和音乐粒子 |
| `src/ui/battlefield.js` | 地图、十名角色、血量能量、演出与观众层 |
| `battle-motion.css` | 场景、人物、特效及操作栏样式 |
| `assets/arena-map.svg` | 程序化战场地图 |
| `tests/motion.test.js` | 六项动效控制与边界测试 |

同时修改 `index.html`、`src/ui/views.js`、`src/main.js` 和 `src/presentation/BattleRenderer.js` 接入以上内容；没有改动本次任务范围外的战斗结算系统或技能数值。

- 攻击：短蓄力、快速前冲、残影、命中停顿、斩击轨迹和回弹。
- 受击：闪白、后退、抖动、冲击环和伤害数字；暴击加强数字与震动。
- 大招：镜头聚焦、背景暗化、释放者放大、技能名、能量环、全战场冲击。
- 组合：两名角色的立绘副本进入演出位置、组合名、联动轨迹和冲击；组合优先于同时发生的单人大招。
- 击杀：短暂视觉冻结、击杀提示、屏幕震动、观众弹幕；阵亡者变暗缩小淡出。
- 通用：入场、轻浮待机、胜方庆祝、败方暗化和胜负文字。

前景同一时间突出一场演出，其余角色保留较小的局部动作。角色专属差异主要为色彩和粒子样式；没有独立骨骼动画或完整空间扭曲系统。

## 4. 通用接口与时间控制

```js
const animator = new CharacterAnimator(recording, stageElement);
animator.event(battleEvent);       // 消费只读事件，使用事件 id 去重
animator.sync(frame);              // 从状态帧显示血量、能量与存活状态
animator.update(realDeltaMs);      // 主循环驱动；单位毫秒
animator.pause(true);
animator.setSpeed(4);
animator.clear();                  // 跳过前清除延迟释放和临时特效
animator.finish(winner);
animator.destroy();                // 离开页面时清理动画与 ResizeObserver

animator.effects.playEffect('slash', { x: 320, y: 180 }, { color: '#ff6754' });
animator.effects.playEffect('impact', { x: 320, y: 180 }, { critical: true });
animator.effects.playEffect('ultimate', { x: 320, y: 180 });
animator.effects.playEffect('combo', { x: 320, y: 180 });
```

坐标使用战场内部 CSS 像素。额外效果类型为 `rift`、`music`、`drunken`，复用光环/火花，音乐增加音符粒子。所有时长集中于 `animationPresets.js`；常规攻击 420ms、受击 260ms、大招 1450ms、组合 1700ms。

Web Animations API 动画由同一个视觉时钟采样，Canvas 粒子也由该时钟更新。暂停冻结临时演出，倍速作用于表现；击杀冻结只影响视觉层。战斗先生成事件、状态帧和结果，不等待动画结束，HP 显示依照状态帧即时更新。攻击命中视觉有约 130ms 延迟，大招冲击约 440ms，不参与结算。

粒子上限为 120（窄场景 60），动画轨道上限 85，延迟任务上限 80，临时特效节点上限 42。特效结束清理节点；跳过会取消未释放的特效，尺寸变化清除临时演出并保留待机。支持系统减少动态效果偏好，但没有完成其浏览器环境专项验收。

## 5. 战斗事件接入

| 现有引擎/回放输入 | 演出 |
| --- | --- |
| `battle_start` | 全员登场与待机 |
| `character_attack` | 冲刺、残影、斩击 |
| `damage` | 受击、数字、冲击；同 Tick 的大招伤害使用大招视觉延迟 |
| `heal` | 治疗数字 |
| `character_death` | 阵亡退场 |
| `ultimate_cast` | 大招聚焦与释放 |
| `interaction_trigger` | 双人组合演出 |
| `kill` | 击杀提示、冻结和弹幕 |
| 回放结束回调 | 胜利/失败展示 |

适配器还接受 `character_enter`、`character_hit`、`ultimate_start`、`ultimate_hit`、`combo_trigger`、`battle_victory`、`battle_defeat`。这些是兼容入口，不代表已将引擎原有事件改名或新增为实际输出。每条事件应保留唯一 id；相同 id 不重复播放。

## 6. 未完成与范围限制

- 其余 11 名角色仍使用文字徽记；五名核心角色的商业使用和再分发授权仍待确认。
- Faker、Bin 为半身照片，没有全身战斗立绘；BP 展示通过复用素材完成。
- 不包含配音、每角色独立完整动作、骨骼、GIF、视频及额外动画运行库。
- 地图是简化示意图。角色移动是演出，不改变寻敌、射程和结算。
- 既有引擎问题见 `engine-review.md`，没有扩大本次改动范围处理。
- 未完成所有阵容、Firefox/Safari、低性能设备和量化帧率验收；剩余检查交给用户。

## 7. 实际验证结果

已实际执行：

```powershell
& .\.runtime\node.exe --test tests/motion.test.js tests/replay.test.js tests/integration.test.js
```

结果：**12 项通过，0 项失败**。覆盖视觉时钟暂停与倍速、有限击杀冻结、跳过清理、组合替换旧大招延迟释放、事件去重与别名、粒子上限及过期清理，以及原有回放与 BP→模拟→BO3 整合。未运行完整引擎测试套件，不能据此认定所有历史问题已修复。

桌面浏览器已实际启动 D 盘版本并观察：

- 五名核心角色图片正常加载，透明背景正常，十人地图战斗显示正常。
- 实际观察冲刺、残影、伤害数字、斩击与光环；爱音「大家一起上吧」大招具有暗化、聚焦和技能标题。
- 实际观察「浪客应和」及「传奇指挥」组合；后者展示 Faker 与祥子双人立绘，优先显示组合而不是同时触发的单人大招。
- 暂停时显示时间保持在 00:17；4×可完成战斗。重看、从暂停状态跳过可显示最终阵亡与结果，比分未被重复累加。
- 观察样例于 72.4 秒结束、红方胜利；重看/跳过保持比分 0:1。
- 最后一次桌面浏览器控制台读取：错误和警告均为空。

**用户最新要求已执行：停止手机端验证，没有继续手机端验收。** 此前有限布局观察不作为手机端验收通过结论。桌面演示页已保留，供用户自行操作。

参考技能与设计取舍见 `MOTION-DESIGN.md`、`skill-references/`。参考了 `web-design-engineer` 和 `motion-showreel` 的布局、镜头、蓄力/冲刺/停顿节奏；没有引入视频生成、MP4 渲染或音视频生产依赖。
