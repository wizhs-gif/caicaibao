# 实时战斗动效升级

模式：保留现有流程，扩展战斗表现。继续使用原生 HTML/CSS/JavaScript，不改战斗规则和数值。

已读取 ConardLi/garden-skills 的 web-design-engineer、motion-showreel 的 SKILL.md，以及 redesign-protocol、browser-acceptance、craft、recipes、comic-pop。参考快照位于 `docs/skill-references/`。用户要求直接执行，已有明确地图参考与五项动效要求，因此不增加设计确认关卡。motion-showreel 仅借用预备—冲刺—停顿—回弹、残影、主次节奏和镜头聚焦；视频、MP4、音频与其渲染依赖不适用，也未引入。

视觉决定：森林绿舞台 #142824；蓝方 #6ed5ff、红方 #ff8b79；高光米金 #f2d784。保留现有中文系统字体与蓝红比分栏。4/8px 间距、细边框、9px 场景圆角。地图为简化 SVG 三路与河道，角色占主位；原十人状态卡移至舞台下方以保留数值信息。

设计尺度：视觉变化 5/10、动效强度 8/10（仅高光）、信息密度 7/10、素材依赖 6/10、既有风格保留 8/10。普通攻击约 420ms，受击 260ms，大招 1450ms，组合 1700ms。每次只允许一段主要演出，其他攻击缩小动作幅度。减少动态效果时保留血条、伤害数值与文本提示。

本次不导入复杂动画引擎，Web Animations API 仅作插值器，由统一视觉时钟手动采样；Canvas 粒子与临时节点清理也使用该时钟。击杀只冻结视觉时钟 80ms，不冻结模拟或事件消费。
