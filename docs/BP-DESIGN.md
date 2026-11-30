> 最新 Premium 视觉及 BO3/BO5 追加规则见 `PREMIUM-DESIGN.md`；以下记录最初 BP 重制过程。

# BP 赛事界面重制

2026-11-30。模式：Redesign · Overhaul，仅重制 BP 表现与交互组织。

## 设计决策

阅读并参考 `skill-references/web-design-engineer/SKILL.md`、`references/redesign-protocol.md`、`references/browser-acceptance.md`，以及 `skill-references/motion-showreel/SKILL.md`、`references/craft.md`。用户任务已经明确要求直接实施，不增加设计审批轮次；仅应用动效原则，不使用视频生产工作流。

视觉：职业赛事演播舞台，近黑 #070b10、钢蓝灰 #17212e；蓝方 #7ccfea、红方 #f2857e；金色 #e6c58d 只用于选中和锁定。主要字体现已替换为本地得意黑、Noto Sans SC 与 Barlow Condensed，许可文件随项目保留。4/8px 间距，直角槽位，弱阴影，中央透明立绘为焦点。

Design Read：赛事选人交互页面；桌面观看；视觉变化 7、动效 7、信息密度 8、素材依赖 7、项目品牌保持 8。左右阵容作稳定锚点；中央大型角色预览承担主叙事；选手席作为紧凑控制条，14 步时间线作为已发生事实记录。避免普通商品网格和重复圆角面板。

参考职业赛的双方阵营、持久阵容槽位、集中计时和选人锁定仪式；不复用赛事 Logo、包装、字体、视频和游戏地图。尝试联网检索赛事参考，但当前检索工具未返回可用内容，因此没有声称逐帧复刻某场赛事。实际视觉依据为用户提供的赛事方向和本项目现有素材。

## 保留的契约

原 DraftSystem 与 DraftAI 不修改。四次交替 Ban，十次交替 Pick；全场唯一角色；每方 2 Ban / 5 Pick；原种子 AI 与 BO3 规则保留。新增控制器只调用 select / autoTurn，最终仍经 SeriesSystem 和原战术页面传入战斗。

## 状态与演出

原系统无倒计时。新增 Ban 30 秒、Pick 35 秒的展示层 deadline；超时锁定已点选角色，未选则用现有 AI。鼠标悬停只轻预览，不改变点选；点击预选后显式确认，Escape 或取消仅撤销未锁定选择。弹窗、页面不可见、手动暂停都冻结剩余时间。已提交阵容不可撤销。

提交立即通过原规则写入状态；约 1700ms 的展示过渡结束后开放下一回合，不依赖动画 finished 回调。关闭动效可跳过过渡，保留所有状态与确认功能。鼠标快速悬停最多保留两层角色画面；Canvas 粒子上限 64。动效在 DraftAnimator 中统一管理。

完整登场约 900ms，轻预览 280ms；Ban 灰化、斜线、盖章；Pick 聚光放大与头像飞入。最终阵容由双方五个角色错峰进场，展示真实配置中存在的羁绊和潜在组合，再由用户点击进入战术页。潜在组合不代表提前触发战斗效果。

音效采用原生 Web Audio 振荡器；默认关闭，在用户点击开启后初始化。无需新增音频文件或运行库。现有静态 HTTP 开发服务沿用，游戏本身在浏览器执行，没有新增 Node.js 游戏运行依赖。

## 文件与验证范围

新增 `draft-broadcast.css`、`src/ui/draftBroadcast.js`、`src/presentation/DraftController.js`、`src/presentation/DraftClock.js`、`src/animations/draftAnimator.js`、`tests/draft-clock.test.js`；修改 `index.html` 和 `src/main.js`。

复用五名已下载官方角色素材，授权状态仍见 `assets/sources.md`；其他角色仍为文字徽记，不为虚构角色错误套用同名人物素材。

只按此次任务的三个桌面尺寸（1920×1080、1600×900、1366×768）检查，不做手机端验证。实际结果另记 `BP-DELIVERY.md`。
