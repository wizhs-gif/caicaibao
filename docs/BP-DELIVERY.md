# BP 交付记录

最新视觉和赛制说明见 [PREMIUM-DESIGN.md](PREMIUM-DESIGN.md)。

核心文件：`src/ui/draftBroadcast.js`、`src/presentation/DraftController.js`、`DraftClock.js`、`src/animations/draftAnimator.js`、`src/styles/draft.css`。

保留四次 Ban、十次 Pick、角色唯一性、种子 AI 和原禁选状态机。新增真实倒计时、预览/备选/确认、暂停、弹窗暂停、超时选定角色或 AI 代选。Ban 30 秒、Pick 35 秒不属于战斗时限；战斗已按最新要求改为不限时。

锁定演出 1700ms；完整角色切换 900ms、轻预览 280ms。Ban 为斜线封禁与盖章，Pick 为聚光锁定与头像飞入；最终阵容十人错峰亮相。减少动态效果时保留全部选择功能。

已实际操作完整 BP、取消预选、暂停、超时处理、阵容完成后进入战术与战斗。最新三个桌面尺寸已实际观察；不做手机端验证。新增 BO3/BO5 由模式页决定，并贯穿 BP 与最终阵容。

五名角色素材版权待确认，11 名保留文字徽记。详细来源见 [assets/sources.md](../assets/sources.md)。
