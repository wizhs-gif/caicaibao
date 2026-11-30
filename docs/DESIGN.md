# 界面与动效设计

## 已安装并应用的技能

| 用途 | 技能 | 来源 |
| --- | --- | --- |
| 整体风格与可访问性 | ui-ux-pro-max | nextlevelbuilder/ui-ux-pro-max-skill，.claude/skills/ui-ux-pro-max |
| 页面设计 | frontend-design | anthropics/skills，skills/frontend-design |
| 战斗反馈与交互 | emil-design-eng | emilkowalski/skills，skills/emil-design-eng |
| 最终界面检查 | web-design-guidelines | vercel-labs/agent-skills，skills/web-design-guidelines |

安装位置 C:/Users/Administrator/.codex/skills/，使用官方 skill-installer 脚本安装。

UI/UX Pro Max 的 esports strategy game dark 搜索命中游戏配色与电竞字重，但建议 3D 展示站，与用户指定的 DOM 战斗模拟器不符。因此不采用营销页面、3D 和外部字体，使用该技能的可访问性、触控、响应式、语义颜色要求，并以 Frontend Design 的题材优先原则完成以下设计。

## 设计体系

- 场景：教练席的电竞直播控制台。中心任务是识别阵容、拆组合、看战斗。
- 背景 #0b111b，面板 #141e2c，边线 #2a3748，正文 #f2f5f8，次要正文 #a4b1c3。
- 蓝方 #71c7ff，红方 #ff8a87，主要行动 #d8fa73。颜色配合文字标记，不仅依靠颜色表达状态。
- 中文使用系统等线/微软雅黑/苹方，标题粗重紧凑，数字使用 tabular-nums；无需联网加载字体。
- 桌面中部角色池、两侧阵容；战斗两列五人，中心解说与大招；手机将阵容压缩为可查看的横排并让角色池重排。
- 文字徽记替代头像：用户要求先不生成图片。没有使用未取得的生成图，也不宣称存在图像概念验收。

## 交互与动画

- 按钮按下缩放 0.97，160ms；所有键盘焦点可见。
- 状态栏只更新 transform；普通攻击 220ms，受击 160ms；动画只消费事件。
- 大招以角色徽记、专属配色和技能名称展示；可打断，无计算暂停。组合展示参与者徽记与实际对话。
- 同时播放量受限，4x 下保留重点事件；跳过只结算回放，不播放积压动画。
- prefers-reduced-motion 关闭位移与闪动；回放暂停同时暂停演出动画。

## 设计偏差记录

最初尝试图像参考和头像生成，工具返回超时及缺少 image_generation_call.result；用户随后明确要求不再生成图片。本次采用文字徽记，不交付生成图片或立绘。后续可替换头像接口。
