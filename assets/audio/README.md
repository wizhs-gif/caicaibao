# 音乐插入说明

目前只预留接口，未附带音乐文件。未配置的条目为 `null`，不会发送音频请求。

## 插入方法

1. 把可使用的音乐放入下表路径（也可以自行调整文件名）。
2. 编辑 `src/audio/musicManifest.js`，将对应 `src: null` 改成相对网站根目录的字符串路径。
3. 刷新游戏。观赛设置中的「比赛音乐」默认开启，和「BP 提示音」分别控制。

例如：

```js
bp: { src: 'assets/audio/bp/theme.mp3', volume: 0.45 },
characters: {
  faker: { src: 'assets/audio/characters/faker.mp3' },
  // 保留其余角色条目
},
```

每位角色只有一份主题配置。大招和 MVP 自动使用同一个 `src`，不需要复制两份文件。

| 角色 / 场景 | 建议本地路径 |
| --- | --- |
| BP 背景音乐 | assets/audio/bp/theme.mp3 |
| Faker | assets/audio/characters/faker.mp3 |
| Bin | assets/audio/characters/bin.mp3 |
| 杰米 | assets/audio/characters/jamie.mp3 |
| 丰川祥子 | assets/audio/characters/sakiko.mp3 |
| 千早爱音 | assets/audio/characters/anon.mp3 |
| Chovy | assets/audio/characters/chovy.mp3 |
| knight | assets/audio/characters/knight.mp3 |
| 369 | assets/audio/characters/369.mp3 |
| JackeyLove | assets/audio/characters/jackeylove.mp3 |
| ZmjjKK | assets/audio/characters/zmjjkk.mp3 |
| DANKING | assets/audio/characters/danking.mp3 |
| Uzi | assets/audio/characters/uzi.mp3 |
| TheShy | assets/audio/characters/theshy.mp3 |
| 高松灯 | assets/audio/characters/tomori.mp3 |
| 若叶睦 | assets/audio/characters/mutsumi.mp3 |
| 五条悟 | assets/audio/characters/gojo.mp3 |
| 春丽 | assets/audio/characters/chunli.mp3 |
| 豪鬼 | assets/audio/characters/akuma.mp3 |
| 不知火舞 | assets/audio/characters/mai.mp3 |
| 福贺久留美 | assets/audio/characters/kurumi.mp3 |
| 永雏塔菲 | assets/audio/characters/taffy.mp3 |
| 鸡煲（故障机器人） | assets/audio/characters/jibo.mp3 |
| 大肥鱼 | assets/audio/characters/dafeiyu.mp3 |
| 曼波 | assets/audio/characters/machikane.mp3 |
| 东海帝王 | assets/audio/characters/teio.mp3 |
| 豌豆射手 | assets/audio/characters/peashooter.mp3 |
| 向日葵 | assets/audio/characters/sunflower.mp3 |
| 樱桃炸弹 | assets/audio/characters/cherry.mp3 |
| 杰瑞 | assets/audio/characters/jerry.mp3 |
| 哆啦A梦 | assets/audio/characters/doraemon.mp3 |
| 汤姆 | assets/audio/characters/tom.mp3 |
| 卡比 | assets/audio/characters/kirby.mp3 |

推荐 MP3，也可使用浏览器支持的 OGG/WAV；修改配置中的扩展名即可。音频来源与授权请补记到 `assets/sources.md`。

## 播放规则与可调参数

- BP 阶段循环播放，进入战术页停止。
- 大招音乐跟随前景大招特写启动。多人同时施放时，只播放当前聚焦角色的音乐，避免叠音；重复角色/时刻事件不重播。默认截取 6 秒，后续新的前景大招可以替换当前音乐。
- MVP 页循环播放获选角色的同一主题，离开结算页停止。这里是原有规则选出的**本局 MVP**，不是重新评选整个系列赛 MVP。
- `characterDefaults.volume` 默认 `0.65`；单角色可用 `volume` 覆盖，范围 0–1。
- `startSeconds`：主题开始位置，默认 0；大招和 MVP 共用。
- `ultimateSeconds`：大招片段最长播放时长，默认 6 秒；MVP 不使用这个截断时长。
- 暂停播放、弹窗和隐藏网页时暂停音乐，解除相应暂停原因后恢复。跳过比赛时停止音乐，不补播过去的大招。
- 倍速只影响战斗演出，音乐保持原速，避免变调。
- 播放始终非阻塞；文件错误不会影响比赛。自动播放受浏览器限制时，下次点击界面再尝试。
- 「比赛音乐」关闭时暂停当前音乐，重新开启时恢复。尚未填入文件时没有声音是正常状态。

实现入口：`src/audio/MusicDirector.js`。使用单个活动音频通道，不引入音频库。
