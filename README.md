# 猜猜爆 · 全明星战斗模拟器

原生 HTML / CSS / JavaScript 的本地五对五自动战斗游戏。无运行时依赖，无账号、后端或外部 AI 调用。

## 运行

本机项目已复制到 `D:\ChatGPT\Manager`，该副本附带 `.runtime` 本地 Node.js 运行程序。Windows 直接双击 D 盘的 `start-game.cmd`，无需配置系统 PATH。启动后本机打开 `http://127.0.0.1:4173`；同一局域网中的设备打开启动窗口显示的 `http://电脑IPv4地址:4173`。如果其他设备无法连接，请允许 Node.js 通过 Windows 防火墙的专用网络。原 C 盘目录保留，后续请使用 D 盘版本。

运行程序目录不纳入 Git。若从 Git 获取项目，需另行安装 Node.js 20 或更高版本，再在项目根目录运行：

```sh
node server.mjs
```

浏览器访问 `http://127.0.0.1:4173`。Windows 也可双击 `start-game.cmd`。不要直接双击 index.html；ES Modules 需要通过静态文件服务加载。此服务只提供本地文件，不计算比赛，也不保存玩家数据。

## 游玩

1. 大厅点击「进入竞技场」，选择 BO3（三局两胜）或 BO5（五局三胜），再选择职业 BP 或快速体验。比赛种子在此页面设置。
2. 双方依次各禁 2 人、各选 2 人、再各禁 2 人、各选 3 人（B2 → P2 → B2 → P3，共18步）。赛事 BP 页面支持悬停预览、点击备选和确认锁定。Ban 30 秒、Pick 35 秒；超时确认已选角色，未选则由原有 AI 代选。可暂停计时、关闭动效或手动开启音效。锁定后不可撤回。
3. BP 完成先展示双方最终阵容和组合关系，再选择强攻、固守或运营。比赛自动进行，默认 0.5× 慢速演出，可暂停、0.5×/1×/2×/4×播放或跳过。
4. 在战报查看 MVP、双方团队总量、每名角色统计与事件复盘，可导出 JSON 或重看本局。
5. 每局重新 BP，允许调整战术，交换先手；上一局双方各自综合贡献最高的角色累计进入本系列赛全局禁用名单（沿用 MVP 评分，同分按实例 ID 排序）；达到所选赛制的 2 胜或 3 胜后结束系列赛。平局不加分，不增加全局禁用，重新 BP 后重赛本局。

每局不限时，团灭结束；不再按 75 秒剩余血量判胜。开战至少 90 秒且连续 45 秒没有减员时，进入决战；治疗、新护盾及现存护盾先降至 80%，随后每 15 秒再降 20%，最终失效。伤害与角色基础数值不增加；胜负仍由实际团灭决定。相同阵容、战术、种子和系列赛状态产生相同结果。

## 测试

```sh
node --test tests/*.test.js
```

也可使用 `npm test`。测试无需浏览器、后端或 npm 安装。

## 结构

```text
index.html                  页面入口
src/styles/index.css       唯一样式入口，明确四个级联层
src/styles/tokens.css      三套本地字体、颜色、字体和动效变量
src/styles/{foundation,battle,draft,pages}.css  当前视觉系统
assets/fonts/              本地字体与 OFL 许可证
src/ui/arenaGraphics.js    原创 SVG 图标、徽章、计时器和角色舞台
assets/characters/         统一管理的本地角色素材
assets/sources.md          素材来源、原图地址与待确认授权记录
src/data/                  冻结角色配置、羁绊、互动、克制
src/systems/               BP、BO3、战斗状态和纯逻辑系统
src/ai/                    禁选、行动、目标与大招评分
src/presentation/          只读回放时钟、DOM 战斗表现
src/animations/            统一角色动画、特效管理与 Canvas 粒子
src/ui/draftBroadcast.js    BP 舞台与阵容展示模板
src/ui/battlefield.js       地图战场与十人站位
src/ui/views.js            大厅、图鉴、禁选、战术与结果视图
src/main.js                页面流程与交互协调
tests/                     规则、回放与整合测试
docs/                      设计、实现计划、审查与交付记录
```

`BattleEngine.run()` 一次生成按 100ms Tick 排序的事件、状态帧和冻结结果。`ReplayController` 仅推进游标，`BattleRenderer` 只展示事件和帧，因此暂停或倍速不会改变结算。技能配置与战斗实例分离，不修改原始角色数据。

## 当前范围

32 名角色，每名具有独立被动、主动技能、大招、AI 配置与战斗表现。包括护盾、治疗、属性修饰、眩晕、沉默、嘲讽、隐身、无敌、持续伤害、净化与资源机制。技能和互动的战斗效果在本地执行。

未使用 AI 图片或视频生成。32 人资料研究、原始图片 URL 和版权状态见 `docs/ROSTER32-SOURCES.md` 与 `assets/sources.md`。素材是否可商用以各权利人的授权为准。战场使用 CSS/SVG/Canvas 实现冲刺残影、受击、大招、组合技与击杀演出。东海帝王、哆啦A梦可复活；召唤辅助实体不改变五对五队伍规则。无联网对战、装备、成长与账号功能。

BP 音乐以及所有角色的主题音乐已预留配置；同一角色的大招和 MVP 使用同一首。当前没有附带音频文件，接入方法见 `assets/audio/README.md`。

网页可部署到任何普通静态服务器，不依赖 Node 后端。已有 Node 启动器仅用于本地预览和测试；也可在项目目录运行 `python -m http.server 4173 --bind 127.0.0.1`。

网页入口使用已提交的 `src/app.bundle.js` 与 `src/styles/app.bundle.css`，减少首次访问时的请求数。修改 `src/` 中的 JavaScript 或 CSS 后，使用 Node.js 20+ 运行 `npm install` 和 `npm run build`，再提交生成的文件；浏览器运行游戏不需要 Node.js。

本地游戏没有自动存档；刷新或返回大厅会重置当前系列赛，离开进行中对局会有提示。数据导出用于调试和复现信息保存，当前不提供导入回放入口。

本次素材与动效升级的文件、接口、事件映射和实际验证结果见 `docs/MOTION-DELIVERY.md`；早期主体实现记录见 `docs/DELIVERY.md`。本轮仅做桌面验证，不做手机端验证。32 人实现与测试交付见 `docs/ROSTER32-DELIVERY.md`。

最新 BP 重制的实现与桌面验证记录见 `docs/BP-DELIVERY.md`。BP 动画统一位于 `src/animations/draftAnimator.js`，控制和真实倒计时位于 `src/presentation/DraftController.js` 与 `DraftClock.js`；原禁选和 AI 规则保持不变。


最新视觉、动效及赛制交付见 `docs/PREMIUM-DESIGN.md`。旧根目录四份 CSS 仅保留作迁移前参考，不再被页面加载；后续直接修改 `src/styles/`。`docs/build-visual-assets.py` 与 `docs/apply-premium-theme.py` 是一次性迁移脚本，不应重新运行覆盖当前样式。新增文字后可单独运行 `docs/build-fonts.py` 更新字体子集。
