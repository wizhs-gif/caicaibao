from pathlib import Path
import shutil

root = Path('D:/ChatGPT/Manager')
# Local provenance finalization only: this script performs no network access.
rows = [
('kurumi','福贺久留美','https://fxkurumi-info.com/','https://fxkurumi-info.com/assets/img/character/main_kurumi.webp','WebP','でむにゃん・炭酸だいすき／KADOKAWA／「FX戦士くるみちゃん」製作委員会','为挽回母亲外汇交易亏损而交易的大学生；不是时崎狂三'),
('chunli','春丽','https://www.streetfighter.com/6/character/chunli','https://www.streetfighter.com/6/assets/images/character/chunli/chunli.png','PNG','CAPCOM','前 ICPO 探员，照顾李芬并传授功夫'),
('akuma','豪鬼','https://www.streetfighter.com/6/character/gouki_akuma','https://www.streetfighter.com/6/assets/images/character/gouki_akuma/gouki_akuma.png','PNG','CAPCOM','以杀意之波动追求拳之极致'),
('tomori','高松灯','https://anime.bang-dream.com/mygo/character/tomori/','https://anime.bang-dream.com/mygo/wordpress/wp-content/themes/mygo_v1/assets/images/common/character/body_tomori.png','PNG','BanG Dream! Project','MyGO!!!!! 主唱；羽丘一年级，喜欢收集石头与落叶'),
('mutsumi','若叶睦','https://anime.bang-dream.com/avemujica/character/mutsumi/','https://anime.bang-dream.com/avemujica/wordpress/wp-content/themes/avemujica_0102/assets/images/common/character/img_mutsumi_1.png','PNG','BanG Dream! Project','Ave Mujica 吉他手 Mortis；寡言、不擅表达情绪，与祥子是幼驯染'),
('knight','Knight','https://lolesports.com/en-US/teams/bilibili-gaming','https://static.lolesports.com/players/1768348559860_knight.png','PNG','Riot Games；另涉及摄影、队伍、选手肖像权','英雄联盟职业选手，中单；使用官方选手照，不将玩法设定当作本人性格'),
('chovy','Chovy','https://lolesports.com/en-US/teams/geng','https://static.lolesports.com/players/1778842975847_LCK_GEN_Chovy_F.png','PNG','Riot Games；另涉及摄影、队伍、选手肖像权','英雄联盟职业选手；官方页姓名 JIHUN JUNG'),
('369','369','https://lolesports.com/en-US/teams/top-esports','https://static.lolesports.com/players/1768347704727_369.png','PNG','Riot Games；另涉及摄影、队伍、选手肖像权','英雄联盟职业选手；官方页姓名 JIAHAO BAI'),
('jackeylove','JackeyLove','https://lolesports.com/en-US/teams/top-esports','https://static.lolesports.com/players/1768348354504_jackeylove.png','PNG','Riot Games；另涉及摄影、队伍、选手肖像权','英雄联盟职业选手；官方页姓名 WEN BO YU'),
('theshy','TheShy','https://lolesports.com/en-US/teams/invictus-gaming','https://static.lolesports.com/players/1753279025857_image628.png','PNG','Riot Games；另涉及摄影、队伍、选手肖像权','英雄联盟职业选手；官方页姓名 SEUNG-LOK KANG'),
('miku','初音未来（已移出阵容）','https://piapro.net/intl/en_character.html','https://piapro.net/intl/images/ch_img_miku.png','PNG','Art by KEI；Crypton Future Media','虚拟歌手角色；用户改为不知火舞后保留文件但不注册'),
('machikane','待兼诗歌剧','https://umamusume.jp/character/matikanetannhauser','https://images.microcms-assets.io/assets/973fc097984b400db8729642ddff5938/6618b991e38948639d4a4ce5bf5cfa9b/matikanetannhauser_01.png?fm=webp','WebP','Cygames','マチカネタンホイザ；积极认真、努力却会在关键时刻失误，自认普通；不是待兼福来'),
('teio','东海帝王','https://umamusume.jp/character/tokaiteio','https://images.microcms-assets.io/assets/973fc097984b400db8729642ddff5938/6bcecd8749a74a26a91c8882866d803f/tokaiteio_01.png?fm=webp','WebP','Cygames','开朗、自信、有天赋，憧憬鲁道夫象征，有独特帝王舞步'),
('gojo','五条悟','https://jujutsukaisen.jp/character/shibuyajihen.php','https://jujutsukaisen.jp/images/chara_category1/chara_detail7.png','PNG','芥見下々／集英社・呪術廻戦製作委員会','东京校教师、特级咒术师；举止轻浮随性，培养下一代'),
('kirby','卡比','https://kirby.nintendo.com/about/','https://kirby.nintendo.com/assets/img/about/characters-kirby.png','PNG','Nintendo / HAL Laboratory','粉色英雄，以吸入与弹性身体为特点；使用含星星的透明角色图'),
('tom','汤姆','https://wwws.warnerbros.co.jp/tomandjerry/','https://wwws.warnerbros.co.jp/tomandjerry/img/top/visual_chara01.png','PNG','Warner Bros. Entertainment Inc.','追逐杰瑞但经常适得其反的猫；此素材是圆形官方头像替代立绘'),
('jerry','杰瑞','https://wwws.warnerbros.co.jp/tomandjerry/','https://wwws.warnerbros.co.jp/tomandjerry/img/top/visual_chara02.png','PNG','Warner Bros. Entertainment Inc.','机灵、调皮、喜欢奶酪的老鼠；此素材是圆形官方头像替代立绘'),
]
pending = [
('zmjjkk','ZmjjKK','https://www.vlr.gg/player/3520/zmjjkk','https://owcdn.net/img/677fe40edf9da.png','PNG','VLR 展示的选手照，摄影版权未披露；另涉及肖像权','677fe40edf9da.png','郑永康 / Zheng Yongkang，VALORANT 选手 Kangkang'),
('danking','DANK1NG','https://www.hltv.org/player/16207/dank1ng','https://img-cdn.hltv.org/playerbodyshot/mR_VY8izJCdqBLnJXwlDLu.png?ixlib=java-2.1.0&w=400&s=f51d408f8bb09668fc74e40423bc1f83','AVIF（服务器实际返回格式）','HLTV 展示的选手照，摄影版权未披露；另涉及肖像权','mR_VY8izJCdqBLnJXwlDLu.avif','吕郑豪 / Zhenghao Lyu，CS 选手／主播'),
('doraemon','哆啦A梦','https://dora-world.com/character/doraemon','https://dora-world.com/assets/images/characters/doraemon/doraemon/d_001_card_detail.png','PNG','藤子プロ・小学館等原权利方；未核定本项目使用许可','d_001_card_detail.png','22 世纪猫型机器人；已下载文件为完整官方角色卡，不是透明立绘'),
]
for ident, name, page, url, fmt, rights, file, fact in pending:
    dest = root/'assets/characters'/ident
    dest.mkdir(exist_ok=True)
    shutil.copy2(Path('C:/Users/Administrator/Downloads')/file, dest/('original'+Path(file).suffix))

header = '''\n\n## 32 人阵容素材收尾记录（2026-11-30）

按用户要求已停止搜索和下载，由用户后续补图。当前阵容中 **21 人已有注册素材，3 人仅保留已下载原文件，8 人尚无本地素材**。初音未来已移出阵容，旧文件保留且不再注册；不知火舞 `mai` 暂无素材。以上数量以本节及 `src/data/characterAssets.js` 为准，取代旧版 16 人阶段的缺口说明。

所有下表图片均为实际网页上的既有素材，无 AI 图像／视频生成，无搜索缩略图。**全部待确认授权**。官方页面或可下载地址不代表游戏内使用、再分发或商业使用许可；署名不代替授权。未发现适用于本项目的具体署名条款，暂保留来源和权利方。初音未来可能涉及 PCL / CC 的适用范围尚未核定，未将开放许可套用到本图。

新增处理仅有格式解码、透明边界裁切、等比缩小及头像裁切，原文件保存在 `original.*`。`battle.png` 最大 640×900，新增 `portrait.png` 为 240×240；原有五人处理规格见前文。Tom/Jerry 是官方圆形头像替代立绘，registry 标为 half。BP 复用同一 battle 文件。

| ID / 角色 | 来源页面 | 原图 URL | 原格式 | 权利方 / 许可状态 / 署名 | 本地文件（相对 assets/） |
| --- | --- | --- | --- | --- | --- |
'''
artlines=[]
for ident,name,page,url,fmt,rights,fact in rows:
    ext='webp' if fmt=='WebP' else 'png'
    status='已移出阵容，未注册' if ident=='miku' else '已注册'
    artlines.append(f'| {ident} / {name} | {page} | {url} | {fmt} | {rights}；待确认授权，保留权利方标注，具体署名条款未确认 | `characters/{ident}/original.{ext}`、`source.png`、`battle.png`、`portrait.png`；{status} |')
for ident,name,page,url,fmt,rights,file,fact in pending:
    ext=Path(file).suffix
    artlines.append(f'| {ident} / {name} | {page} | {url} | {fmt} | {rights}；待确认授权，具体署名条款未确认 | `characters/{ident}/original{ext}`；仅归档，未处理／注册 |')
sources=root/'assets/sources.md'
base=sources.read_text(encoding='utf-8')
base=base.replace('剩余 11 名角色沿用文字徽记。','这是首批五人素材记录；最新覆盖范围见文末 32 人阵容收尾记录。')
base=base.replace('素材统一在 `src/animations/animationPresets.js` 的 `characterArt` 中注册。','素材统一在 `src/data/characterAssets.js` 注册，由 `src/animations/animationPresets.js` 重导出 `characterArt`。')
sources.write_text(base+header+'\n'.join(artlines)+'\n',encoding='utf-8')

facts={row[0]:(row[1],row[6],row[2]) for row in rows if row[0]!='miku'}
facts.update({row[0]:(row[1],row[7],row[2]) for row in pending})
facts.update({
'faker':('Faker','英雄联盟职业选手；官方 T1 页面选手照','https://lolesports.com/en-US/teams/t1'),
'bin':('Bin','英雄联盟职业选手；官方 BLG 页面选手照','https://lolesports.com/en-US/teams/bilibili-gaming'),
'jamie':('杰米','Street Fighter 6 角色；官方角色立绘','https://www.streetfighter.com/6/character/jamie'),
'sakiko':('丰川祥子','Ave Mujica 角色；官方角色立绘','https://anime.bang-dream.com/avemujica/character/sakiko/'),
'anon':('千早爱音','MyGO!!!!! 角色；官方角色立绘','https://anime.bang-dream.com/mygo/character/anon/'),
'uzi':('Uzi','Jian Zihao；英雄联盟职业选手，以机械操作和无畏打法著称；2025 名人堂入选','https://lolesports.com/en-US/news/uzi-honored-as-second-hall-of-legends-inductee'),
'mai':('不知火舞','按用户要求替换初音未来；停止搜索前未完成独立来源核验','—'),
'taffy':('永雏塔菲','虚拟主播；停止搜索前未完成官方设定与原图来源归档','—'),
'jibo':('鸡煲 / 故障机器人','已通过检索确认昵称对应 Slay the Spire 的 The Defect；正式原作来源与图片未完成核验','—'),
'dafeiyu':('大肥鱼','指 DeepSeek 鲸鱼及相关社区拟人梗；未确认唯一官方拟人形象，不采用来历不明同人图','—'),
'peashooter':('豌豆射手','Plants vs. Zombies；发射豌豆攻击一行内敌人。社区原作条目，未下载','https://plantsvszombies.fandom.com/wiki/Peashooter'),
'sunflower':('向日葵','Plants vs. Zombies；生产阳光资源。社区原作条目，未下载','https://plantsvszombies.fandom.com/wiki/Sunflower'),
'cherry':('樱桃炸弹','Plants vs. Zombies；一次性范围爆炸植物。社区原作条目，未下载','https://plantsvszombies.fandom.com/wiki/Cherry_Bomb'),
})
order='faker bin chovy knight 369 jackeylove zmjjkk danking uzi theshy sakiko anon tomori mutsumi gojo chunli jamie akuma mai kurumi taffy jibo dafeiyu machikane teio peashooter sunflower cherry jerry doraemon tom kirby'.split()
pendingids={row[0] for row in pending}
registered={'faker','bin','jamie','sakiko','anon'}|{row[0] for row in rows if row[0]!='miku'}
doc='''# 32 人阵容来源与素材缺口

记录日期：2026-11-30。用户已要求停止素材搜索并自行补图。本记录如实区分完成状态，不宣称所有角色已完成来源核验或取得图片。

当前有效阵容 **21 人有已注册图片，3 人仅归档已下载原文件，8 人没有本地素材**。全部第三方角色图片使用许可待确认。已有文件的来源页、原图 URL、原格式、版权、署名状态和本地路径完整记录于 `assets/sources.md`；其中初音未来为已移出阵容的保留文件，不计入 32 人。registry 不提供 `miku` 或 `mai` 映射。

竞技机制和大招名称属于游戏改编设计，不作为现实选手性格或原作事实来源。下表仅记录此前查到的身份与设定；未核验项明确保留缺口。角色所属队伍可能随时间变化，图片来源队伍页不用于断言当前合同状态。

| ID / 角色 | 已核验内容或待补缺口 | 来源页面 | 本地素材状态 |
| --- | --- | --- | --- |
'''
for ident in order:
    name,fact,page=facts[ident]
    status='已注册；待确认授权' if ident in registered else ('已下载原文件归档，未注册；待确认授权' if ident in pendingids else '缺图，用户后续补充')
    doc+=f'| {ident} / {name} | {fact} | {page} | {status} |\n'
doc+='''
## 替换素材入口

将用户找到的文件及其来源／许可记录放入 `assets/characters/<id>/` 后，在 `src/data/characterAssets.js` 登记 battle、portrait、select、rights、body。`mai` 是不知火舞对应 ID。头像或卡图代替全身立绘时，应明确记录素材类型，不将其宣称为完整立绘。

尚未下载的植物图仅在检索时看见原图 URL，停止任务后没有继续下载，不能计入已取得素材。鸡煲、大肥鱼和永雏塔菲的完整来源归档仍有缺口，不应用无关图片补位。
'''
(root/'docs/ROSTER32-SOURCES.md').write_text(doc,encoding='utf-8')
assert len(order)==32 and len(registered)==21 and len(pendingids)==3
print('Saved provenance: 21 registered current characters, 3 archived originals, 8 missing, 1 retired Miku set.')
