"""Edit the canonical styles in place, replacing values instead of stacking overrides."""
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'.runtime/python-tools'))
import tinycss2
def edit(file,changes,addition=''):
    p=ROOT/'src/styles'/file;rules=tinycss2.parse_stylesheet(p.read_text(encoding='utf-8'),skip_comments=True,skip_whitespace=True)
    for rule in rules:
        if rule.type!='qualified-rule':continue
        sel=tinycss2.serialize(rule.prelude).strip()
        if sel not in changes:continue
        props=changes.pop(sel);ds=tinycss2.parse_declaration_list(rule.content,skip_comments=True,skip_whitespace=True)
        kept=[d for d in ds if d.type=='declaration' and d.lower_name not in props]
        rule.content=tinycss2.parse_component_value_list(tinycss2.serialize(kept)+''.join(k+':'+v+';' for k,v in props.items()))
    result=tinycss2.serialize(rules)
    for sel,props in changes.items():result+='\n'+sel+'{'+''.join(k+':'+v+';' for k,v in props.items())+'}'
    p.write_text(result+'\n'+addition,encoding='utf-8')

edit('foundation.css',{
 'body':{'background':'var(--bg)','font-family':'var(--font-body)'},
 'h1,h2,h3':{'font-family':'var(--font-display)','font-weight':'400','letter-spacing':'.02em'},
 '.brand strong':{'font-family':'var(--font-display)','font-weight':'400'},
 '.codex-modal':{'width':'min(1160px,calc(100vw - 64px))'},
 '.codex-grid .tile-art':{'height':'190px'},
 '.character-grid':{'grid-template-columns':'repeat(4,minmax(0,1fr))','gap':'16px'},
 '.character-tile':{'clip-path':'var(--cut)','border':'0','border-bottom':'2px solid var(--character-color)','background':'#142438','text-align':'left','padding':'0','overflow':'hidden','position':'relative'},
 '.tile-caption strong':{'font-family':'var(--font-display)','font-size':'21px','font-weight':'400'},
 '.tile-art':{'background':'url("../../assets/ui/arena-texture.svg"),radial-gradient(ellipse at 50% 100%,color-mix(in srgb,var(--character-color) 20%,#132132),#0b1522)'},
 '.detail-heading h2':{'font-family':'var(--font-display)','font-size':'42px'},
 '.detail-heading .emblem':{'width':'110px','height':'130px'},
 '.abilities h3':{'font-family':'var(--font-display)','font-size':'20px'},
 '.help-steps b':{'font-family':'var(--font-number)','font-size':'40px'},
 '.help-steps h2':{'font-family':'var(--font-display)','font-size':'25px'},
 '.help-note':{'border':'0','border-left':'2px solid var(--blue)','background':'#102236','padding':'20px'},
 '.stat-grid strong':{'font-family':'var(--font-number)','font-size':'32px'},
},'''.arena-icon{overflow:visible;flex-shrink:0}.team-crest{color:var(--team);filter:drop-shadow(0 0 8px color-mix(in srgb,var(--team) 22%,transparent))}.arena-backdrop{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}.arena-transition{position:fixed;z-index:40;pointer-events:none;background:#091321;overflow:hidden;contain:paint}.arena-transition *{pointer-events:none!important}
.setting-row strong{font-family:var(--font-display);font-size:20px}.settings-modal .modal-title h1,.help-modal .modal-title h1{font-family:var(--font-display);font-size:36px}
''')
edit('pages.css',{
 'body':{'background':'url("../../assets/ui/arena-texture.svg"),radial-gradient(ellipse at 75% 0,#1c334b55,transparent 58%),var(--bg)','isolation':'isolate'},
 '.site-header':{'background':'#070d16e8','border-bottom':'1px solid #2a3d51'},
 '.brand strong':{'font-family':'var(--font-display)','font-weight':'400','font-size':'29px'},
 '.brand strong span':{'font-family':'var(--font-label)','font-size':'10px'},
 '.button':{'clip-path':'var(--cut)','border-radius':'0','font-family':'var(--font-body)','letter-spacing':'.06em','position':'relative'},
 '.button.primary':{'background':'linear-gradient(120deg,#edcf9c,#cba565)','color':'#111922','box-shadow':'inset 0 0 0 1px #f4deb6'},
 '.button.secondary':{'background':'#16283b','border-color':'#49647c'},
 '.lobby-editorial h1':{'font-family':'var(--font-display)','font-size':'clamp(56px,5.2vw,94px)','font-weight':'400','line-height':'1.2','letter-spacing':'.02em'},
 '.lobby-editorial h1 em':{'color':'var(--text)','font-style':'normal'},
 '.outline-title':{'font-family':'var(--font-label)','font-size':'clamp(40px,4.6vw,86px)','font-weight':'700','letter-spacing':'.02em','-webkit-text-stroke':'1px #8bb8d766'},
 '.hero-description':{'font-size':'14px'},
 '.lobby-poster':{'background':'url("../../assets/ui/arena-texture.svg"),radial-gradient(ellipse at 50% 60%,#31547580,transparent 68%)','border-bottom':'2px solid var(--blue)','clip-path':'polygon(12% 0,100% 0,100% 89%,90% 100%,0 100%,0 12%)','min-height':'460px'},
 '.poster-word':{'font-family':'var(--font-label)','font-size':'clamp(120px,15vw,260px)','letter-spacing':'-.02em','color':'#567c9a26'},
 '.poster-character':{'width':'51%','height':'94%'},
 '.poster-caption b':{'font-family':'var(--font-display)','font-size':'34px','font-weight':'400'},
 '.lobby-format b':{'font-family':'var(--font-number)','font-size':'32px'},
 '.broadcast-bottom strong':{'font-family':'var(--font-display)','font-size':'23px','font-weight':'400'},
 '.broadcast-bottom b':{'font-family':'var(--font-label)','font-size':'14px','color':'var(--blue)'},
 '.broadcast-page-heading h1':{'font-family':'var(--font-display)','font-size':'48px','font-weight':'400'},
 '.mode-option':{'display':'flex','flex-direction':'column','align-items':'flex-start','justify-content':'flex-start','clip-path':'var(--cut)','border':'0','border-bottom':'3px solid var(--blue)','background':'url("../../assets/ui/arena-texture.svg"),linear-gradient(125deg,#204766,#0d1b2b 65%)'},
 '.mode-option.spectator':{'background':'url("../../assets/ui/arena-texture.svg"),linear-gradient(125deg,#48272f,#191b2c 70%)','border-color':'var(--red)'},
 '.mode-option h2':{'font-family':'var(--font-display)','font-size':'44px','font-weight':'400'},
 '.mode-number':{'font-family':'var(--font-number)','font-size':'130px','color':'#c7dce315'},
 '.mode-kicker':{'font-family':'var(--font-label)','font-size':'14px'},
 '.mode-illustration':{'height':'85%','opacity':'.88'},
 '.preparation-header h1':{'font-family':'var(--font-display)','font-size':'42px','font-weight':'400'},
 '.preparation-score b':{'font-family':'var(--font-number)','font-size':'68px'},
 '.prep-players button':{'clip-path':'polygon(0 0,calc(100% - 9px) 0,100% 9px,100% 100%,0 100%)','background':'url("../../assets/ui/arena-texture.svg"),linear-gradient(170deg,#1c344b,#0c1728)'},
 '.prep-players strong':{'font-family':'var(--font-display)','font-size':'17px','font-weight':'400'},
 '.broadcast-monogram':{'font-family':'var(--font-label)','font-size':'56px','font-weight':'700','background':'url("../../assets/ui/arena-texture.svg"),linear-gradient(140deg,#1b344d,#0a1626)'},
 '.tactic-card':{'clip-path':'var(--cut)','border':'0','border-left':'2px solid #4b647c','background':'url("../../assets/ui/arena-texture.svg"),#122236'},
 '.tactic-card.selected':{'background':'url("../../assets/ui/arena-texture.svg"),#273242','border-color':'var(--gold)','box-shadow':'inset 0 0 0 1px #c5a771'},
 '.tactic-card h3':{'font-family':'var(--font-display)','font-size':'30px','font-weight':'400'},
 '.series-recap h1':{'font-family':'var(--font-label)','font-size':'clamp(60px,6vw,104px)','letter-spacing':'.02em'},
 '.mvp-card h2':{'font-family':'var(--font-display)','font-size':'46px','font-weight':'400'},
 '.mvp-card':{'clip-path':'var(--cut)','background':'url("../../assets/ui/arena-texture.svg"),linear-gradient(110deg,#353947,#142940)'},
 '.result-heading h1':{'font-family':'var(--font-display)','font-size':'32px','font-weight':'400'},
 '.result-score b':{'font-family':'var(--font-number)','font-size':'56px'},
 'dialog':{'border':'1px solid #5c7390','border-top':'3px solid var(--blue)','border-radius':'0','background':'url("../../assets/ui/arena-texture.svg"),#101c2d'},
 '.draft-clock.critical #draft-seconds':{'animation':'countdown-critical .9s ease-in-out infinite'},
 '.fx-number':{'font-family':'var(--font-number)','font-size':'30px'},
 '.fx-number.critical':{'font-family':'var(--font-number)','font-size':'40px'},
 '.highlight-banner>strong':{'font-family':'var(--font-display)','font-size':'clamp(34px,3.2vw,56px)','font-weight':'400'},
 '.battlefield':{'height':'clamp(330px,calc(100dvh - 450px),630px)'},
 '.battle-rosters .battle-card':{'border':'0','border-left':'2px solid var(--team)','border-bottom':'1px solid #34526b','background':'url("../../assets/ui/arena-texture.svg"),#101f32','min-height':'100px'},
 '.score-team>strong':{'font-family':'var(--font-display)','font-size':'29px','font-weight':'400'},
 '.score-center b':{'font-family':'var(--font-number)','font-size':'50px'},
 '.score-center>span:last-child':{'font-family':'var(--font-number)','font-size':'20px'},
 '.arena-map':{'filter':'none'},
 '.field-unit':{'transform':'none'},
},'''.button.primary:before{content:'';position:absolute;inset:4px;border:1px solid #6b552c55;clip-path:var(--cut);pointer-events:none}.button.secondary:after{content:'';position:absolute;right:5px;top:5px;width:12px;height:1px;background:var(--blue)}.mode-option:before{content:'';position:absolute;inset:6px;border:1px solid #7398b644;clip-path:var(--cut);pointer-events:none}.mode-option.spectator:before{border-color:#b4777955}.mode-enter{font-family:var(--font-display);font-size:21px}
.hud-side{display:flex;align-items:center;gap:18px}.score-team.red .hud-side{justify-content:flex-end}.hud-side>div{display:flex;flex-direction:column}.hud-side strong{font-family:var(--font-display);font-size:29px;font-weight:400}.hud-side small{font-size:11px;color:var(--muted)}
.hp-meter,.field-hp{height:7px;clip-path:polygon(0 0,100% 0,calc(100% - 3px) 100%,0 100%);border-top:1px solid #cbe3f329}.hp-fill,.field-hp i{background:linear-gradient(0deg,var(--team),color-mix(in srgb,var(--team) 50%,white));box-shadow:inset 0 1px #ffffff55}.energy-meter,.field-energy{height:4px;border-top:1px solid #edcd8d22}.energy-fill,.field-energy i{background:repeating-linear-gradient(90deg,#edcb87 0px,#edcb87 10px,#987a47 11px,#987a47 12px)}
.actor-art.fallback-art{clip-path:polygon(15% 0,85% 0,100% 15%,100% 80%,50% 100%,0 80%,0 15%);border-radius:0;border:1px solid var(--character-color);background:url('../../assets/ui/arena-texture.svg'),linear-gradient(150deg,#2c425d,#102239)}.fallback-art>span{font-family:var(--font-label);font-size:27px}.field-tag strong{font-family:var(--font-body);font-size:12px}.fx-number.heal{font-size:26px;color:var(--success)}
@media(max-height:800px) and (min-width:1000px){.field-unit{width:70px;height:90px;margin:-60px 0 0 -35px}.field-tag{top:86px;left:-7px;width:84px}.unit-ground{width:58px;left:6px;bottom:6px}.headshot-art{height:78px}.fallback-art{width:54px;height:64px;left:8px;top:14px}.battlefield{height:330px}.arena-footer{padding:8px 16px}.score-center b{font-size:36px}.hud-side strong{font-size:23px}.battle-rosters .battle-card{min-height:88px}.lobby-editorial h1{font-size:62px}.mode-option h2{font-size:38px}.preparation-header h1{font-size:34px}}
''')
edit('draft.css',{
 '.draft-broadcast':{'--draft-blue':'var(--blue)','--draft-red':'var(--red)','--draft-gold':'var(--gold)','background':'#091321','border':'1px solid #344b63'},
 '.draft-masthead':{'background':'url("../../assets/ui/arena-texture.svg"),#0f1b2c','height':'78px'},
 '.draft-team-label':{'gap':'16px'},
 '.team-code':{'border':'0','clip-path':'none','padding':'0','font-size':'0'},
 '.draft-team-label h1':{'font-family':'var(--font-display)','font-size':'30px','font-weight':'400','letter-spacing':'.02em'},
 '.draft-team-label>b':{'font-family':'var(--font-number)','font-size':'46px','color':'#9cb3c9'},
 '.draft-team-label small':{'font-family':'var(--font-label)','font-size':'12px'},
 '.draft-event strong':{'font-family':'var(--font-label)','font-size':'13px'},
 '.draft-phasebar':{'height':'70px','background':'linear-gradient(90deg,#102137,#0c1524 50%,#241b2a)'},
 '.draft-phase-title b':{'font-family':'var(--font-label)','font-size':'24px','letter-spacing':'.08em'},
 '.draft-clock':{'position':'relative','width':'78px','height':'70px','padding':'0','border':'0','justify-content':'center','align-items':'center','color':'var(--team-accent)'},
 '.draft-clock strong':{'font-family':'var(--font-number)','font-size':'40px','font-weight':'700','z-index':'1'},
 '.draft-clock span':{'position':'absolute','bottom':'6px','font-family':'var(--font-label)','font-size':'9px','left':'30px'},
 '.draft-arena':{'height':'clamp(320px,calc(100dvh - 455px),660px)','grid-template-columns':'minmax(200px,20%) minmax(0,1fr) minmax(200px,20%)','background':'#091321'},
 '.draft-team':{'background':'url("../../assets/ui/arena-texture.svg"),linear-gradient(90deg,#123252d9,#0d1c30a0)','padding':'14px 14px 8px'},
 '.draft-team.red':{'background':'url("../../assets/ui/arena-texture.svg"),linear-gradient(-90deg,#44232ed9,#211a2ba0)'},
 '.draft-pick-slot':{'clip-path':'polygon(0 0,calc(100% - 9px) 0,100% 9px,100% 100%,0 100%)','background':'#0d1b2bb3','border':'0','border-left':'2px solid color-mix(in srgb,var(--side) 45%,transparent)','box-shadow':'inset 0 -1px #66809b35','min-height':'0'},
 '.draft-pick-slot.filled':{'background':'linear-gradient(90deg,color-mix(in srgb,var(--side) 15%,#0c1829),#101b2b)','border-left':'3px solid var(--side)'},
 '.draft-slot-name strong':{'font-family':'var(--font-display)','font-size':'20px','font-weight':'400'},
 '.draft-slot-name small':{'font-size':'10px'},
 '.draft-showcase':{'background':'radial-gradient(ellipse at 65% 65%,color-mix(in srgb,var(--hero-color) 15%,#0c1829),#09121e 75%)','overflow':'clip'},
 '.draft-orbit,.draft-grid-floor':{'display':'none'},
 '.draft-watermark':{'font-family':'var(--font-label)','color':'#8fb2d00a','font-size':'120px'},
 '.draft-hero-copy h2':{'font-family':'var(--font-display)','font-size':'clamp(54px,5vw,88px)','font-weight':'400','letter-spacing':'.01em','text-shadow':'0 4px 20px #020712'},
 '.draft-hero-copy>p':{'font-size':'12px','max-width':'220px','line-height':'1.9'},
 '.draft-hero-art':{'width':'66%','right':'-1%','top':'-2%','bottom':'53px','filter':'drop-shadow(0 0 15px color-mix(in srgb,var(--hero-color) 22%,transparent))'},
 '.draft-hero-ability strong':{'font-family':'var(--font-display)','font-size':'23px','font-weight':'400'},
 '.draft-hero-stats b':{'font-family':'var(--font-number)','font-size':'19px'},
 '.draft-stamp':{'font-family':'var(--font-label)','font-size':'clamp(44px,5vw,76px)','letter-spacing':'.08em','border':'2px solid var(--gold)','box-shadow':'inset 0 0 0 4px #091321,inset 0 0 0 5px #e5be7944'},
 '.draft-confirm':{'font-family':'var(--font-display)','font-size':'21px','font-weight':'400','clip-path':'var(--cut)','background':'linear-gradient(120deg,#edd09c,#c4a062)'},
 '.draft-pool':{'padding':'9px 18px 8px','background':'#0b1625'},
 '.draft-candidate':{'clip-path':'polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,0 100%)'},
 '.draft-candidate>strong':{'font-family':'var(--font-display)','font-size':'14px','font-weight':'400'},
 '.draft-timeline-row':{'height':'44px','background':'#101d2d'},
 '.draft-final-player':{'animation-duration':'1.1s','animation-delay':'calc(var(--entry)*140ms)','clip-path':'var(--cut)','border':'0','border-bottom':'2px solid var(--side)'},
 '.draft-final-player h3':{'font-family':'var(--font-display)','font-size':'23px','font-weight':'400'},
 '.draft-finale h1':{'font-family':'var(--font-display)','font-size':'48px','font-weight':'400'},
},'''.timer-graphic{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.timer-progress{stroke-dashoffset:calc(100 - var(--time-progress,100));transform:rotate(-90deg);transform-origin:center}.stage-graphic{position:absolute;inset:0;width:100%;height:100%;color:var(--hero-color);pointer-events:none;transition:color .8s}.draft-hero-kicker{display:flex;align-items:center;gap:8px}.draft-hero-kicker .arena-icon{width:20px;height:20px}.draft-team-label .team-crest{width:48px;height:48px}.draft-slot-number{font-family:var(--font-number);font-size:12px}.draft-monogram b{font-family:var(--font-label)}
@media(max-width:1400px){.draft-phasebar{height:62px}.draft-clock{height:62px}.draft-clock strong{font-size:36px}.draft-phase-title b{font-size:21px}.draft-team-label h1{font-size:25px}.draft-hero-copy h2{font-size:62px}.draft-hero-copy>p{font-size:11px;max-width:190px}.draft-hero-ability strong{font-size:20px}.draft-hero-ability small{font-size:10px}.draft-hero-art{width:64%;bottom:55px}.draft-slot-name strong{font-size:17px}.draft-candidate>strong{font-size:13px}.draft-arena{height:calc(100dvh - 432px);min-height:320px}.draft-final-player h3{font-size:20px}}
@media(min-width:1700px){.draft-arena{height:calc(100dvh - 475px);max-height:660px}.draft-hero-copy h2{font-size:88px}.draft-hero-art{width:69%;bottom:64px}.draft-candidate-art{height:74px}.draft-final-art{height:clamp(180px,calc(100dvh - 520px),450px)}}
''')
print('Premium visual values replaced in canonical styles.')
