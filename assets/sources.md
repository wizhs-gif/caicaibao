# 角色素材来源与版权状态

## 页面加载用派生文件（2026-12-02）

`src/data/characterAssets.js` 引用的角色 WebP 由同目录 PNG 以原像素尺寸转换，保留透明通道；原 PNG 仍在本地。BP 候选区使用 `assets/characters/portrait-atlas-80.webp`：按 `characterAssets.js` 注册顺序，将 32 张头像排为 8 列、4 行，每格 80×80。该图集仅供小尺寸候选格使用，中央战斗立绘保持原像素尺寸。派生文件沿用各自 PNG 的来源和授权状态，转换格式不改变使用许可。

采集日期：2026-11-30。本项目本地开发预览使用；未获得再分发或商业使用授权。以下均从原始官方页面找到文件地址，未使用搜索缩略图、未绕过访问限制、未调用图像生成模型。**官方可下载不等于自由商用；五项均为授权待确认。**

| 角色 | 来源页面 | 原始文件 URL | 格式 | 权利说明 / 使用许可 | 署名要求 | 本地文件 |
| --- | --- | --- | --- | --- | --- | --- |
| Faker | https://lolesports.com/en-US/teams/t1 | https://static.lolesports.com/players/1769087499078_LCK_T1_Faker_F.PNG | 透明 PNG | LoL Esports 官方选手照；页面 © Riot Games，All Rights Reserved。摄影、选手肖像与队伍相关权利可能另有约束；本项目使用授权待确认 | 未发现适用于本项目的具体许可；保留来源不替代授权 | `characters/faker/source.png`、`battle.png`、`portrait.png` |
| Bin | https://lolesports.com/en-US/teams/bilibili-gaming | https://static.lolesports.com/players/1768347827679_bin.png | 透明 PNG | LoL Esports 官方选手照；页面 © Riot Games，All Rights Reserved。摄影、选手肖像与队伍相关权利可能另有约束；本项目使用授权待确认 | 同上 | `characters/bin/source.png`、`battle.png`、`portrait.png` |
| 杰米 / Jamie | https://www.streetfighter.com/6/character/jamie | https://www.streetfighter.com/6/assets/images/character/jamie/jamie.png | 透明 PNG | CAPCOM 官方 Street Fighter 6 角色宣传立绘；没有发现该文件的开放许可，游戏内再利用授权待确认 | 未确认具体要求；记录 CAPCOM 来源不替代授权 | `characters/jamie/source.png`、`battle.png`、`portrait.png` |
| 丰川祥子 | https://anime.bang-dream.com/avemujica/character/sakiko/ | https://anime.bang-dream.com/avemujica/wordpress/wp-content/themes/avemujica_0102/assets/images/common/character/img_sakiko_1.png | 透明 PNG | © BanG Dream! Project；官方角色页立绘，未发现开放许可，授权待确认 | 未确认具体要求；保留版权方标注 | `characters/sakiko/source.png`、`battle.png`、`portrait.png` |
| 千早爱音 | https://anime.bang-dream.com/mygo/character/anon/ | https://anime.bang-dream.com/mygo/wordpress/wp-content/themes/mygo_v1/assets/images/common/character/body_anon.png | 透明 PNG | © BanG Dream! Project；官方角色页立绘，未发现开放许可，授权待确认 | 未确认具体要求；保留版权方标注 | `characters/anon/source.png`、`battle.png`、`portrait.png` |

路径均相对于 `assets/`。`source.png` 保存下载的原始像素内容（PNG 重新编码）；`battle.png` 仅去除四周透明空白并等比缩小至最大 640×900；`portrait.png` 为 192px 内头像裁切。没有使用 AI 抠图或补画。BP 的 `select` 映射到同一张 `battle.png`，由 CSS 复用，无需重复保存。

Faker、Bin 为半身选手照，其余三位为角色立绘；不将半身照宣称为全身立绘。这是首批五人素材记录；最新覆盖范围见文末 32 人阵容收尾记录。

## 其他来源与代码绘制内容

- `arena-map.svg`：本项目原创程序绘制的金属竞技场、分层跑道、能量环与蓝红阵地。没有复制商业游戏地图、Logo 或贴图。
- 斩击、冲击环、能量轨迹、粒子、残影均为原生 SVG/CSS/Canvas 绘制，不使用第三方特效图、GIF 或视频。
- 已查询 Wikimedia Commons 的 Faker 图片元数据；存在标注 CC BY 的照片候选。本次为统一透明半身展示选用上表官方选手照，不能把候选照片许可套用到实际采用文件。

## 替换入口

素材统一在 `src/data/characterAssets.js` 注册，由 `src/animations/animationPresets.js` 重导出 `characterArt`。需要公开发布或商业使用时，可换入已获授权的文件；来源记录和许可状态需同步更新。


## Premium 视觉系统新增资源（2026-11-30）

| 资源 | 来源 / 原始文件 | 格式与本地路径 | 许可 / 署名 |
| --- | --- | --- | --- |
| 得意黑 Smiley Sans 2.0.1 | https://github.com/atelier-anchor/smiley-sans / https://github.com/atelier-anchor/smiley-sans/releases/download/v2.0.1/smiley-sans-v2.0.1.zip | WOFF2；`fonts/smiley/SmileySans-Oblique.ttf.woff2` | SIL OFL 1.1；保留 `fonts/SmileySans-OFL.txt`，未修改原字体 |
| Noto Sans SC | https://github.com/google/fonts/tree/main/ofl/notosanssc / https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf | 原始 TTF + 本地子集 `fonts/ccb-body.woff2` | SIL OFL 1.1；保留 `fonts/NotoSansSC-OFL.txt`；子集内部名称改为 CCB Arena Body |
| Barlow Condensed Bold | https://github.com/google/fonts/tree/main/ofl/barlowcondensed / https://raw.githubusercontent.com/google/fonts/main/ofl/barlowcondensed/BarlowCondensed-Bold.ttf | 原始 TTF + 子集 `fonts/ccb-broadcast.woff2` | SIL OFL 1.1；保留 `fonts/BarlowCondensed-OFL.txt`；子集内部名称改为 CCB Arena Broadcast |
| 蓝红徽章、角色定位、战术、倒计时、舞台 | 本项目代码绘制 | `src/ui/arenaGraphics.js` 中的 SVG | 原创程序图形，无外部图片来源 |
| 网格与金属纹理 | 本项目代码绘制 | SVG；`assets/ui/arena-texture.svg` | 原创程序图形 |
| 环境光点与竞技场轮廓 | 本项目代码绘制 | Canvas；`src/presentation/ArenaBackdrop.js` | 原创程序图形；固定 32 粒子、最多 30fps |

字体来源与许可文件均随项目保留。字体只从本地加载，不调用在线字体服务；子集构建入口为 `docs/build-fonts.py`。五名角色原有素材版权状态仍然待确认，没有因为字体及 UI 重制而改变。


## 32 人阵容素材收尾记录（2026-11-30）

按用户要求已停止搜索和下载，由用户后续补图。当前阵容中 **21 人已有注册素材，3 人仅保留已下载原文件，8 人尚无本地素材**。初音未来已移出阵容，旧文件保留且不再注册；不知火舞 `mai` 暂无素材。以上数量以本节及 `src/data/characterAssets.js` 为准，取代旧版 16 人阶段的缺口说明。

所有下表图片均为实际网页上的既有素材，无 AI 图像／视频生成，无搜索缩略图。**全部待确认授权**。官方页面或可下载地址不代表游戏内使用、再分发或商业使用许可；署名不代替授权。未发现适用于本项目的具体署名条款，暂保留来源和权利方。初音未来可能涉及 PCL / CC 的适用范围尚未核定，未将开放许可套用到本图。

新增处理仅有格式解码、透明边界裁切、等比缩小及头像裁切，原文件保存在 `original.*`。`battle.png` 最大 640×900，新增 `portrait.png` 为 240×240；原有五人处理规格见前文。Tom/Jerry 是官方圆形头像替代立绘，registry 标为 half。BP 复用同一 battle 文件。

| ID / 角色 | 来源页面 | 原图 URL | 原格式 | 权利方 / 许可状态 / 署名 | 本地文件（相对 assets/） |
| --- | --- | --- | --- | --- | --- |
| kurumi / 福贺久留美 | https://fxkurumi-info.com/ | https://fxkurumi-info.com/assets/img/character/main_kurumi.webp | WebP | でむにゃん・炭酸だいすき／KADOKAWA／「FX戦士くるみちゃん」製作委員会；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/kurumi/original.webp`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| chunli / 春丽 | https://www.streetfighter.com/6/character/chunli | https://www.streetfighter.com/6/assets/images/character/chunli/chunli.png | PNG | CAPCOM；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/chunli/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| akuma / 豪鬼 | https://www.streetfighter.com/6/character/gouki_akuma | https://www.streetfighter.com/6/assets/images/character/gouki_akuma/gouki_akuma.png | PNG | CAPCOM；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/akuma/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| tomori / 高松灯 | https://anime.bang-dream.com/mygo/character/tomori/ | https://anime.bang-dream.com/mygo/wordpress/wp-content/themes/mygo_v1/assets/images/common/character/body_tomori.png | PNG | BanG Dream! Project；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/tomori/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| mutsumi / 若叶睦 | https://anime.bang-dream.com/avemujica/character/mutsumi/ | https://anime.bang-dream.com/avemujica/wordpress/wp-content/themes/avemujica_0102/assets/images/common/character/img_mutsumi_1.png | PNG | BanG Dream! Project；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/mutsumi/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| knight / Knight | https://lolesports.com/en-US/teams/bilibili-gaming | https://static.lolesports.com/players/1768348559860_knight.png | PNG | Riot Games；另涉及摄影、队伍、选手肖像权；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/knight/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| chovy / Chovy | https://lolesports.com/en-US/teams/geng | https://static.lolesports.com/players/1778842975847_LCK_GEN_Chovy_F.png | PNG | Riot Games；另涉及摄影、队伍、选手肖像权；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/chovy/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| 369 / 369 | https://lolesports.com/en-US/teams/top-esports | https://static.lolesports.com/players/1768347704727_369.png | PNG | Riot Games；另涉及摄影、队伍、选手肖像权；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/369/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| jackeylove / JackeyLove | https://lolesports.com/en-US/teams/top-esports | https://static.lolesports.com/players/1768348354504_jackeylove.png | PNG | Riot Games；另涉及摄影、队伍、选手肖像权；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/jackeylove/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| theshy / TheShy | https://lolesports.com/en-US/teams/invictus-gaming | https://static.lolesports.com/players/1753279025857_image628.png | PNG | Riot Games；另涉及摄影、队伍、选手肖像权；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/theshy/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| miku / 初音未来（已移出阵容） | https://piapro.net/intl/en_character.html | https://piapro.net/intl/images/ch_img_miku.png | PNG | Art by KEI；Crypton Future Media；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/miku/original.png`、`source.png`、`battle.png`、`portrait.png`；已移出阵容，未注册 |
| machikane / 待兼诗歌剧 | https://umamusume.jp/character/matikanetannhauser | https://images.microcms-assets.io/assets/973fc097984b400db8729642ddff5938/6618b991e38948639d4a4ce5bf5cfa9b/matikanetannhauser_01.png?fm=webp | WebP | Cygames；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/machikane/original.webp`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| teio / 东海帝王 | https://umamusume.jp/character/tokaiteio | https://images.microcms-assets.io/assets/973fc097984b400db8729642ddff5938/6bcecd8749a74a26a91c8882866d803f/tokaiteio_01.png?fm=webp | WebP | Cygames；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/teio/original.webp`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| gojo / 五条悟 | https://jujutsukaisen.jp/character/shibuyajihen.php | https://jujutsukaisen.jp/images/chara_category1/chara_detail7.png | PNG | 芥見下々／集英社・呪術廻戦製作委員会；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/gojo/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| kirby / 卡比 | https://kirby.nintendo.com/about/ | https://kirby.nintendo.com/assets/img/about/characters-kirby.png | PNG | Nintendo / HAL Laboratory；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/kirby/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| tom / 汤姆 | https://wwws.warnerbros.co.jp/tomandjerry/ | https://wwws.warnerbros.co.jp/tomandjerry/img/top/visual_chara01.png | PNG | Warner Bros. Entertainment Inc.；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/tom/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| jerry / 杰瑞 | https://wwws.warnerbros.co.jp/tomandjerry/ | https://wwws.warnerbros.co.jp/tomandjerry/img/top/visual_chara02.png | PNG | Warner Bros. Entertainment Inc.；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/jerry/original.png`、`source.png`、`battle.png`、`portrait.png`；已注册 |
| zmjjkk / ZmjjKK | https://www.vlr.gg/player/3520/zmjjkk | https://owcdn.net/img/677fe40edf9da.png | PNG | VLR 展示的选手照，摄影版权未披露；另涉及肖像权；待确认授权，具体署名条款未确认 | `characters/zmjjkk/original.png`；仅归档，未处理／注册 |
| danking / DANK1NG | https://www.hltv.org/player/16207/dank1ng | https://img-cdn.hltv.org/playerbodyshot/mR_VY8izJCdqBLnJXwlDLu.png?ixlib=java-2.1.0&w=400&s=f51d408f8bb09668fc74e40423bc1f83 | AVIF（服务器实际返回格式） | HLTV 展示的选手照，摄影版权未披露；另涉及肖像权；待确认授权，具体署名条款未确认 | `characters/danking/original.avif`；仅归档，未处理／注册 |
| doraemon / 哆啦A梦 | https://dora-world.com/character/doraemon | https://dora-world.com/assets/images/characters/doraemon/doraemon/d_001_card_detail.png | PNG | 藤子プロ・小学館等原权利方；未核定本项目使用许可；待确认授权，具体署名条款未确认 | `characters/doraemon/original.png`；仅归档，未处理／注册 |

## 用户提供的 10 张图片（2026-11-30）

以下图片按用户给出的顺序绑定角色，并作为当前生效素材。原始来源页面 URL、原始网络文件 URL、作者、许可及署名要求均未提供，标记为待确认；聊天附件路径只用于导入追踪，不作为版权授权证明。没有在线搜索或 AI 生成。原图完整保留，纯色背景图仅移除与边界连通的背景。塔菲、danking、Uzi、向日葵保留原背景；没有删除水印或重新绘制人物。

|角色|来源与原始文件|格式|许可 / 署名|当前本地文件|处理|
|---|---|---|---|---|---|
|永雏塔菲 / taffy|用户聊天附件：`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-b392f940-07d9-4072-88b9-2042694dfc08.png`；来源 URL / 原图 URL 未提供|PNG|待确认 / 待确认|`assets/characters/taffy/{user-original,source,battle,portrait,select}.png`|保留原背景、等比缩放|
|鸡煲 / jibo|用户聊天附件：`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-eabe21c9-e06f-4e13-9990-c8a5d21e51fe.png`；来源 URL / 原图 URL 未提供|PNG|待确认 / 待确认|`assets/characters/jibo/{user-original,source,battle,portrait,select}.png`|边界纯色背景透明化、头像裁切|
|大肥鱼 / dafeiyu|用户聊天附件：`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-141af0bb-23f8-48c2-b432-bb06ac0bd46b.png`；来源 URL / 原图 URL 未提供|PNG|待确认 / 待确认|`assets/characters/dafeiyu/{user-original,source,battle,portrait,select}.png`|边界纯色背景透明化、头像裁切|
|ZMJJKK / zmjjkk|用户聊天附件：`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-4980b717-d387-42e0-8ff3-fef53bea0360.png`；来源 URL / 原图 URL 未提供|PNG|待确认 / 待确认|`assets/characters/zmjjkk/{user-original,source,battle,portrait,select}.png`|边界纯色背景透明化、头像裁切|
|danking / danking|用户聊天附件：`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-61f9968a-5159-41d0-9f7e-530931851125.png`；来源 URL / 原图 URL 未提供|PNG|待确认 / 待确认|`assets/characters/danking/{user-original,source,battle,portrait,select}.png`|保留原背景、等比缩放|
|Uzi / uzi|用户聊天附件：`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-56329c98-b362-4739-a190-b8dfbccfea4d.png`；来源 URL / 原图 URL 未提供|PNG|待确认 / 待确认|`assets/characters/uzi/{user-original,source,battle,portrait,select}.png`|保留原背景、等比缩放|
|豌豆射手 / peashooter|用户聊天附件：`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-cd66bc9c-9f60-4907-87a7-8f62d244fdd6.png`；来源 URL / 原图 URL 未提供|PNG|待确认 / 待确认|`assets/characters/peashooter/{user-original,source,battle,portrait,select}.png`|边界纯色背景透明化、头像裁切|
|向日葵 / sunflower|用户聊天附件：`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-6afe7e4a-196e-4ed2-93dc-8a0cf5b54675.png`；来源 URL / 原图 URL 未提供|PNG|待确认 / 待确认|`assets/characters/sunflower/{user-original,source,battle,portrait,select}.png`|保留原背景、等比缩放|
|樱桃炸弹 / cherry|用户聊天附件：`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-c99d802d-a7e6-495d-9e7a-4e385ebe9182.png`；来源 URL / 原图 URL 未提供|PNG|待确认 / 待确认|`assets/characters/cherry/{user-original,source,battle,portrait,select}.png`|边界纯色背景透明化、头像裁切|
|哆啦A梦 / doraemon|用户聊天附件：`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-504ceeb4-4564-4aac-b8a0-78ff8779dc61.png`；来源 URL / 原图 URL 未提供|PNG|待确认 / 待确认|`assets/characters/doraemon/{user-original,source,battle,portrait,select}.png`|边界纯色背景透明化、头像裁切|

当前 **31 / 32 人有已注册素材**，仅不知火舞（mai）待用户补图。此前下载的 ZMJJKK、danking、哆啦A梦原文件保留，但不再作为当前展示源；初音未来未注册、不在可选池。

## 用户追加替换：不知火舞、曼波、东海帝王

用户明确将待兼诗歌剧的游戏显示名改为“曼波”，内部 ID 保持 machikane，技能/互动/音频映射沿用。三张图片全部保留原背景与原内容，没有 AI 生成、抠除水印或重新绘制。曼波和东海帝王先前处理图保存为 previous-*.png，原始下载文件不变。

|角色|用户附件路径（来源 URL / 原图 URL 均未提供）|格式|许可 / 署名|当前本地文件|
|---|---|---|---|---|
|不知火舞 / mai|`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-33facc33-6633-4e53-9dd9-b4d3559bee23.png`|PNG|待确认 / 待确认|`assets/characters/mai/{user-original,source,battle,portrait,select}.png`|
|曼波 / machikane|`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-72afe9aa-f925-41fd-b469-aba2341441d3.png`|PNG|待确认 / 待确认|`assets/characters/machikane/{user-original,source,battle,portrait,select}.png`|
|东海帝王 / teio|`C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-e2ca2d50-1946-4a14-abe5-7b18f6f02f7f.png`|PNG|待确认 / 待确认|`assets/characters/teio/{user-original,source,battle,portrait,select}.png`|

当前最终状态：**32 / 32 人已注册图片**；本轮共导入13张用户图片，其中两张替换已有角色素材。
