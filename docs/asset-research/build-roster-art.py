from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
import json,shutil
root=Path('D:/ChatGPT/Manager'); downloads=Path('C:/Users/Administrator/Downloads')
files={'kurumi':'main_kurumi.webp','chunli':'chunli.png','akuma':'gouki_akuma.png','tomori':'body_tomori.png','mutsumi':'img_mutsumi_1.png','knight':'knight.png','chovy':'chovy.png','369':'369.png','jackeylove':'jackeylove.png','theshy':'theshy.png','miku':'ch_img_miku.png','machikane':'matikanetannhauser_01.webp','teio':'tokaiteio_01.webp','gojo':'chara_detail7.png','kirby':'characters-kirby.png','tom':'visual_chara01.png','jerry':'visual_chara02.png'}
for id,f in files.items():
 dest=root/'assets/characters'/id;dest.mkdir(exist_ok=True)
 im=Image.open(downloads/f).convert('RGBA')
 shutil.copy2(downloads/f,dest/('original'+Path(f).suffix))
 im.save(dest/'source.png')
 box=im.getchannel('A').getbbox(); im=im.crop(box)
 im.thumbnail((640,900),Image.Resampling.LANCZOS);im.save(dest/'battle.png',optimize=True)
 # Keep a complete upper-body area; short round characters use their whole silhouette.
 if id in ['kirby','tom','jerry']: crop=im
 else: crop=im.crop((0,0,im.width,min(im.height,int(im.width*1.2))))
 portrait=ImageOps.pad(crop,(240,240),method=Image.Resampling.LANCZOS,color=(0,0,0,0));portrait.save(dest/'portrait.png',optimize=True)
ids=['faker','bin','jamie','sakiko','anon']+[id for id in files if id != 'miku']
lines=['/** Source-backed assets; rights and provenance: assets/sources.md. */','export const characterAssets = Object.freeze({']
for id in ids:
 body='half' if id in ['faker','bin','knight','chovy','369','jackeylove','theshy','tom','jerry'] else 'full'
 lines.append('  '+json.dumps(id)+': '+json.dumps({'battle':f'assets/characters/{id}/battle.png','portrait':f'assets/characters/{id}/portrait.png','select':f'assets/characters/{id}/battle.png','rights':'待确认授权','body':body},ensure_ascii=False)+',')
lines+=['});','export const characterArt = characterAssets;','']
(root/'src/data/characterAssets.js').write_text('\n'.join(lines),encoding='utf-8')
print('Registered',len(ids),'characters')
canvas=Image.new('RGB',(6*210,4*260),'#15202b');draw=ImageDraw.Draw(canvas)
for i,id in enumerate(ids):
 im=Image.open(root/f'assets/characters/{id}/battle.png').convert('RGBA');im.thumbnail((190,220));x=(i%6)*210+(210-im.width)//2;y=(i//6)*260;canvas.paste(im,(x,y),im);draw.text(((i%6)*210+10,y+230),id,fill='white')
canvas.save(root/'docs/asset-research/roster32-contact-sheet.jpg')
