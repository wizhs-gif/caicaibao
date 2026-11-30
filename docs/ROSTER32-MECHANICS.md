# 首批32人机制清单

本清单对应当前可选池：32名角色、18个特殊互动、19项存活羁绊。所有战斗数值与技能组合均为本项目的原创娱乐设计，不陈述现实人物的性格、实际能力或跨作品官方战力。素材与设定来源由独立素材记录维护。

## 数据边界

- `characters.js` 只组装首批12人和其余20人，并在冻结数据前调用校验器。不存在第二套角色池。
- `validateRoster.js` 无引擎依赖，检查固定32个ID、唯一技能ID、效果/目标/被动白名单、数值范围、资源声明、独立大招AI和完整演出配置。互动、羁绊与克制提示在各模块构建时检查引用。
- 对局内资源初始值、上限与消耗由统一ResourceSystem处理；资源角色满层才可开大；百分比能量补给按资源上限同比换算，允许小数进度，显示保留一位小数。复活时资源重置为该角色初始值并同步能量。各角色有等待上限，健康比例和人数偏好用于评分，不能永久锁死满资源大招。
- 召唤是跟随召唤者的有寿命辅助实体，不占5v5席位。复活每目标每局最多一次，下一tick才可行动。复制过滤复制、复活、自爆、资源与召唤等不安全/递归效果。
- 久留美为《FX战士久留美》的福贺久留美；鸡煲为《杀戮尖塔》故障机器人；大肥鱼采用蓝鲸民间二创意象，不声称存在唯一官方人物设定。

## 角色配置

|角色 / ID|定位；基础生命/攻击/防御/速度|独特被动|普通技能|大招；充能路线|AI重点；最长等待|资源|演出：攻击/技能/大招|
|---|---|---|---|---|---|---|---|
|Faker / faker|carry；2050/142/62/108|大赛经验：低生命时提高攻击与防御。|战术反击：打击生命比例最低的敌人并削弱攻击。并留下战术标记。|吓哭了：重创敌方核心并强化自身。；逆风|enemy_carry；自身≤50%；自身≤24%紧急；85tick|无专属计量|projectile/burst/rift|
|Bin / bin|carry；2250/138/72/101|单带压力：攻击输出角色时伤害提高。|破阵强袭：突进敌方输出并造成短暂眩晕。|世一上：斩击核心；生命低于18%的目标被直接终结。；造成伤害|enemy_carry；目标≤30%；自身≤20%紧急；70tick|无专属计量|dash/dash/slash|
|杰米 / jamie|assassin；2100/148/58/112|醉意渐浓：每次行动积累醉意并提高暴击。|醉步旋踢：旋踢后积累醉意。|超级爆爆回：消耗4层醉意，四连击并使目标踉跄。；专属资源|lowest_hp；目标≤55%；45tick|醉意 0/4|dash/burst/drunken|
|丰川祥子 / sakiko|support；2180/92/72/99|舞台调度：自身治疗效果提高。|资源调度：治疗最虚弱队友并补充能量。|为什么要演奏春日影：治疗全队并提供护盾。；队友事件|all_allies；偏好3+队友；自身≤35%紧急；110tick|无专属计量|projectile/support/music|
|千早爱音 / anon|support；2200/100/68/104|气氛担当：羁绊生效时获得额外减伤。|闪亮和弦：为全队提供短暂攻击增益。|爱音唐笑：全队加速并恢复生命。；组合联动|all_allies；偏好2+队友；自身≤30%紧急；65tick|无专属计量|projectile/support/music|
|Chovy / chovy|carry；2080/145/60/103|补刀账本：每次普攻增加1点经济；每三次普攻回复60生命。|兵线结算：压制敌方核心并增加2点经济。|黄金右手：消耗6点经济强化自身并轰击核心。；专属资源|enemy_carry；偏好2+敌人；75tick|补刀经济 0/6|projectile/burst/solar|
|knight / knight|assassin；1985/151/54/115|连招注记：每两次普攻为敌方核心施加一层连招印记。|连招起手：伤害目标并叠加两层连招印记。|黄金左手：追击带标记的敌人，三连击后沉默。；组合联动|marked_enemy；目标≤55%；55tick|无专属计量|dash/burst/rift|
|369 / 369|tank；2860/107/102/81|三拍防线：每承受三次伤害获得150护盾，最短间隔3秒。|前排接管：嘲讽全体敌人并提高防御。|瓦场悟道：为全队提供护盾，震慑敌方前线。；承受伤害|all_allies；自身≤55%；偏好3+队友；自身≤30%紧急；90tick|无专属计量|burst/support/domain|
|JackeyLove / jackeylove|carry；1930/158/51/111|向前一步：释放技能后提高速度并降低自身防御4秒。|前压交火：对敌方核心发动三段射击。|听见你说：连续五枪追击残血目标。；造成伤害|lowest_hp_percent；目标≤65%；自身≤28%紧急；35tick|无专属计量|projectile/projectile/barrage|
|ZmjjKK / zmjjkk|assassin；1920/153/50/123|突破转点：击杀后获得短暂隐身与20%能量。|突破冲刺：突袭敌方辅助并短暂隐身。|酱味大鸡：四段爆发集中打击残血敌人。；击杀|lowest_hp_percent；目标≤45%；30tick|无专属计量|projectile/dash/barrage|
|DANKING / danking|carry；1990/168/55/87|屏息瞄准：每5秒积累1层瞄准。|长线架枪：狙击最高攻击敌人并降低其速度，增加1层瞄准。|我要打上海major！：消耗3层瞄准，终结生命低于22%的目标。；专属资源|lowest_hp_percent；目标≤40%；120tick|瞄准 0/3|projectile/projectile/laser|
|Uzi / uzi|carry；2060/150/59/110|走位节拍：每两次普攻获得70护盾与短暂加速。|走射齐发：双重射击并吸血恢复。|偷奖杯：获得护盾与持续火力，集中三段射击。；造成伤害|enemy_carry；自身≤70%；偏好2+敌人；自身≤30%紧急；65tick|无专属计量|projectile/projectile/barrage|
|TheShy / theshy|carry；2210/155/63/105|极限换血：生命低于45%时受击获得攻击增益，每5秒最多触发一次。|锋线换血：攻击最强敌人并以伤害恢复生命。|阿一古：濒危时横扫战场，并短暂免疫伤害。；低生命|all_enemies；自身≤45%；偏好3+敌人；自身≤22%紧急；55tick|无专属计量|dash/dash/slash|
|高松灯 / tomori|support；2240/86/76/91|拾起星星：每6秒净化最虚弱队友并恢复70生命。|小小的诗：净化并治疗最虚弱队友。|咕咕嘎嘎：为全队回复生命，并守护最虚弱的队友。；队友事件|all_allies；偏好3+队友；自身≤32%紧急；120tick|无专属计量|projectile/support/music|
|若叶睦 / mutsumi|support；2160/112/74/96|无声回应：队友每释放两次技能，自身获得100护盾和8%能量。|弱音弦：压制敌方辅助，降低攻击并沉默。|黄瓜攻击：短暂沉默全体敌人，并提高全队防御。；组合联动|all_enemies；偏好3+敌人；自身≤28%紧急；70tick|无专属计量|projectile/burst/music|
|五条悟 / gojo|carry；2320/147/70/100|无下限间隔：开场获得1秒无敌；半血以下受击可再触发0.6秒无敌，每局最多两次。|术式·苍：牵引敌方全体，造成伤害并减速。|领域展开：领域造成群体伤害并短暂眩晕。；时间|all_enemies；偏好3+敌人；自身≤25%紧急；90tick|无专属计量|burst/burst/domain|
|春丽 / chunli|assassin；2130/139/65/119|行云流水：每次普攻增加1层架势；每次技能增加2层。|百裂脚：三段腿技击退敌方核心。|回旋鹤脚踢：消耗5层架势，六连击后使目标浮空。；专属资源|enemy_carry；目标≤60%；40tick|架势 0/5|dash/dash/barrage|
|豪鬼 / akuma|assassin；2030/160/56/108|杀意觉醒：半血以下受击时获得暴击与攻击增益，每6秒最多一次。|豪波动拳：造成伤害并留下持续灼烧。|一瞬千击：终结生命低于20%的敌人，否则造成高额伤害。；低生命|lowest_hp_percent；自身≤50%；目标≤35%；自身≤20%紧急；60tick|无专属计量|dash/burst/slash|
|不知火舞 / mai|assassin；2070/149/59/117|忍舞余影：主动技能后隐身0.7秒并加速18%、持续3秒。|花蝶扇：攻击敌方核心并灼烧4秒。|超级炎炎舞：五段火焰连击，余焰灼烧全体敌人。；伤害充能|enemy_carry；目标≤55%；偏好2+敌人；自身≤23%紧急；65tick|无专属计量|dash/burst/flame|
|福贺久留美 / kurumi|carry；1970/146/54/102|追加仓位：技能后增加2层杠杆；生命低于35%受击时强制减仓2层并获得180护盾，每局一次。|杠杆建仓：攻击最高能量敌人，积累1层杠杆。|老实赚钱很枯燥吧：消耗6层杠杆爆发全场，随后自身防御降低25%。；专属资源|all_enemies；自身≤70%；偏好3+敌人；50tick|杠杆 0/6|projectile/burst/market|
|永雏塔菲 / taffy|support；2290/103/73/103|弹幕反应：每3秒首次受击获得7%能量；首次低于40%生命时恢复150生命。|猫猫诱饵：获得护盾并挑衅敌人，给最高攻击敌人施加混乱。|关注塔菲谢谢喵：让敌方全体陷入短暂混乱，并降低攻击。；承受伤害|all_enemies；自身≤60%；偏好3+敌人；自身≤30%紧急；60tick|无专属计量|projectile/burst/chase|
|鸡煲（故障机器人） / jibo|carry；2370/127/83/90|充能球循环：每两次普攻获得1颗充能球；每5秒获得一层冰霜护盾。|双重释放：两次雷击并生成1颗充能球。|我已启动：消耗3颗充能球，雷电扫场并获得冰霜护盾。；专属资源|all_enemies；偏好3+敌人；自身≤28%紧急；70tick|充能球 1/3|projectile/burst/solar|
|大肥鱼 / dafeiyu|support；2420/105/79/88|推理缓存：队友释放技能时增加1点算力，每秒最多一次。|上下文窗口：窃取最高能量敌人10%能量，并增加2点算力。|吃白饭：消耗5点算力，回复全队能量，召唤两枚推理节点。；专属资源|all_allies；偏好3+队友；75tick|算力 0/5|projectile/support/portal|
|曼波 / machikane|support；2215/104/65/114|斗志积累：每三次普攻积累1点斗志；每7秒额外积累1点。|斗志接棒：守护最虚弱队友并增加1点斗志。|曼波曼波：消耗5点斗志，全队净化、加速并回复能量。；专属资源|all_allies；偏好3+队友；70tick|斗志 0/5|dash/support/race|
|东海帝王 / teio|carry；2110/137/61/122|再一次起跑：首次阵亡后以30%生命复活；每目标每局仅可复活一次。|帝王步伐：快速冲击目标，随后提高速度。|哈基米：恢复自身并强化攻击和速度，追击残血目标。；逆风|lowest_hp_percent；自身≤55%；目标≤50%；自身≤25%紧急；65tick|无专属计量|dash/dash/race|
|豌豆射手 / peashooter|carry；2190/132/70/94|连发根系：每三次普攻追加一发豌豆。|豌豆幼苗：召唤两株持续8秒的豌豆幼苗辅助射击。|加特林花园：向全体敌人连续发射四轮豌豆。；造成伤害|all_enemies；偏好3+敌人；自身≤25%紧急；75tick|无专属计量|projectile/projectile/barrage|
|向日葵 / sunflower|support；2310/79/75/85|阳光生产：每4秒产生1点阳光并回复最虚弱队友45生命。|阳光照料：治疗最虚弱队友并产生1点阳光。|灿烂盛放：消耗5点阳光，全队恢复生命并补充能量。；专属资源|all_allies；偏好3+队友；自身≤35%紧急；115tick|阳光 0/5|projectile/support/solar|
|樱桃炸弹 / cherry|tank；2580/151/77/77|引信升温：每受击两次增加1层引信；开场获得200护盾。|引信火花：火花伤害全体敌人并增加1层引信。|樱桃大爆炸：消耗4层引信，对全体敌人造成高额伤害后自身阵亡。；专属资源|all_enemies；自身≤40%；偏好3+敌人；自身≤20%紧急；150tick|引信 0/4|burst/burst/explosion|
|杰瑞 / jerry|assassin；1840/126/48/132|小洞逃生：低于45%生命受击时短暂隐身并恢复70生命，每局最多三次。|奶酪大盗：偷取最高能量敌人15%能量并造成伤害。|老鼠机关阵：连续三次机关打击，并使目标混乱。；时间|highest_energy；目标≤65%；自身≤25%紧急；45tick|无专属计量|dash/dash/chase|
|哆啦A梦 / doraemon|support；2460/90/86/84|备用道具：开场为最虚弱队友提供160护盾；每两次技能给自身补充12%能量。|救援道具：净化最虚弱队友，提供护盾并恢复生命。|时光包袱救援：复活一名阵亡队友至35%生命，并为存活全队提供护盾；每目标每局最多复活一次。；时间|dead_ally；自身≤40%紧急；10tick|无专属计量|projectile/support/portal|
|汤姆 / tom|tank；2750/118/92/89|摔不坏的猫：每承受四次伤害回复150生命；最短间隔5秒。|平底锅追击：敲晕最高攻击敌人，并获得锅盖护盾。|铁砧多米诺：连续落下铁砧，伤害并减速全体敌人。；承受伤害|all_enemies；自身≤60%；偏好2+敌人；自身≤25%紧急；80tick|无专属计量|dash/burst/chase|
|卡比 / kirby|carry；2350/125/72/97|星星胃袋：每次普攻获得1颗星星；释放技能后恢复70生命。|吸入复制：复制目标普通技能中的安全效果，伤害倍率与固定数值按80%结算，并获得1颗星星。|星星大餐：消耗4颗星星，向全体敌人吐出三轮星弹并恢复自身。；专属资源|all_enemies；自身≤75%；偏好3+敌人；70tick|星星 0/4|burst/burst/star|

## 18个实际互动

以下对白均为项目原创舞台台词，不能视作现实人物或原作角色的真实引语。所有互动仅在己方所需角色满足存活/死亡条件时触发；次数同时受单局与系列赛限制。

|互动 / 唯一eventId|参与者|触发；指定行动者|实际效果|单局/系列赛上限|
|---|---|---|---|---|
|双神中路 / interaction_twin_mid_gods|faker + chovy|on_skill_used；chovy|buff→participants {"stat":"atk","value":0.12,"duration":5}；energy→participants {"amount":10}|1/3|
|标记连招 / interaction_marked_combo|faker + knight|on_ultimate_used；faker|mark→enemy_carry {"mark":"mid_combo","stacks":2,"max":3,"duration":6,"damageBonus":0.08}；damage→enemy_carry {"multiplier":0.7}|1/3|
|上路保护 / interaction_top_lane_cover|bin + 369|on_low_hp；bin|shield→participants {"amount":200}；buff→participants {"stat":"def","value":0.12,"duration":4}|1/3|
|上路大乱斗 / interaction_top_lane_brawl|bin + theshy|on_attack；theshy|buff→participants {"stat":"atk","value":0.16,"duration":4}；debuff→participants {"stat":"def","value":-0.08,"duration":4}|2/5|
|双射手 / interaction_double_marksmen|jackeylove + uzi|on_ultimate_used；uzi|buff→participants {"stat":"spd","value":0.18,"duration":5}；heal→participants {"amount":100}|1/3|
|一枪一梭 / interaction_scope_and_magazine|zmjjkk + danking|on_skill_used；danking|mark→enemy_carry {"mark":"crossfire","stacks":1,"max":2,"duration":5,"damageBonus":0.12}；damage→enemy_carry {"multiplier":0.8}|1/3|
|上路生态 / interaction_top_lane_ecology|theshy + 369|on_ally_death；参与者事件|shield→participants {"amount":280}；buff→participants {"stat":"def","value":0.18,"duration":5}|1/2|
|舞台事故 / interaction_stage_accident|sakiko + anon|on_skill_used；anon|energy→participants {"amount":12}；confuse→random_enemy {"duration":1.2}|1/3|
|春日影 / interaction_spring_sunlight|sakiko + tomori|on_ultimate_used；tomori|heal→all_allies {"amount":180}；cleanse→participants {}|1/2|
|沉默的默契 / interaction_silent_understanding|sakiko + mutsumi|on_synergy_activated；参与者事件|shield→participants {"amount":160}；energy→participants {"amount":8}|1/3|
|社交灾难 / interaction_social_meltdown|anon + taffy|on_attack；taffy|confuse→highest_atk {"duration":1.5}；buff→participants {"stat":"spd","value":0.1,"duration":4}|2/4|
|最强之间 / interaction_between_the_strongest|gojo + akuma|on_ultimate_used；gojo|damage→all_enemies {"multiplier":0.55}；buff→participants {"stat":"atk","value":0.12,"duration":4}|1/2|
|格斗酒友 / interaction_fighters_toast|chunli + jamie|on_skill_used；jamie|resource→self {"resource":"drinks","amount":1}；buff→participants {"stat":"spd","value":0.16,"duration":4}|1/3|
|杠杆与算力 / interaction_leverage_compute|kurumi + dafeiyu|on_skill_used；dafeiyu|resource→self {"resource":"compute","amount":1}；energy→participants {"amount":10}；shield→participants {"amount":110}|1/3|
|阳光供应链 / interaction_sunlight_supply|peashooter + sunflower|on_skill_used；sunflower|resource→self {"resource":"sunlight","amount":1}；buff→participants {"stat":"atk","value":0.16,"duration":5}|2/5|
|永恒追逐 / interaction_eternal_chase|tom + jerry|on_low_hp；tom|shield→participants {"amount":200}；confuse→highest_atk {"duration":1.5}|1/3|
|奇迹接力 / interaction_miracle_relay|machikane + teio|on_ultimate_used；machikane|heal→participants {"amount":180}；buff→participants {"stat":"spd","value":0.15,"duration":5}|1/3|
|四次元胃袋 / interaction_four_dimensional_stomach|kirby + doraemon|on_skill_used；kirby|copy_skill→enemy_carry {"multiplier":0.35}；shield→participants {"amount":100}|1/2|

## 新效果字段

|类型|使用字段|
|---|---|
|revive|hpRatio, maxPerTarget=1|
|summon|name, count, duration（秒）, interval（秒）, multiplier|
|mark|mark, stacks, max, duration（秒）, damageBonus|
|confuse|duration（秒）|
|steal_energy|amount（目标最大能量百分比；转移实际可用部分）|
|copy_skill|multiplier（伤害倍率和固定数值缩放）|
|self_destruct|multiplier|
|execute|threshold（目标生命比例）, multiplier|
|multi_hit|hits, multiplier（每段倍率）|

传统效果使用 multiplier / lifesteal / amount / atkMultiplier / stat / value / duration / status / name / resource / interval。所有被动规则只使用约定trigger、every、intervalTicks、cooldownTicks、maxPerBattle、condition.ownHpBelow及effects，不依赖角色ID特判。

## 验证记录与边界

- 首批12人模块独立schema校验通过。
- 全部模块导入校验通过：32角色、18互动、19羁绊、12条克制提示；9种充能路线齐全。
- 所有角色具有独立基础属性、被动、普通技能、大招、AI评分配置与演出profile。演出profile使用共享语义动作与每人不同的effect标识。
- 本文记录数据结构与设计意图，不代表引擎行为测试或竞技平衡完成。技能执行、死亡/复活时序、互动事件、回放与系列赛重置由主任务测试验证。

