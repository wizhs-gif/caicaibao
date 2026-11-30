"""Import the ten images supplied on 2026-11-30; no generated imagery."""
from pathlib import Path
from collections import deque
from PIL import Image, ImageOps, ImageDraw
import json
import shutil

ROOT = Path(__file__).resolve().parents[2]
TEMP = Path('C:/Users/Administrator/AppData/Local/Temp')
# Exact order and character assignments supplied by the user.
ASSETS = [
    ('taffy', '永雏塔菲', 'b392f940-07d9-4072-88b9-2042694dfc08', 'half', None),
    ('jibo', '鸡煲', 'eabe21c9-e06f-4e13-9990-c8a5d21e51fe', 'full', 'white'),
    ('dafeiyu', '大肥鱼', '141af0bb-23f8-48c2-b432-bb06ac0bd46b', 'full', 'white'),
    ('zmjjkk', 'ZMJJKK', '4980b717-d387-42e0-8ff3-fef53bea0360', 'half', 'white'),
    ('danking', 'danking', '61f9968a-5159-41d0-9f7e-530931851125', 'half', None),
    ('uzi', 'Uzi', '56329c98-b362-4739-a190-b8dfbccfea4d', 'half', None),
    ('peashooter', '豌豆射手', 'cd66bc9c-9f60-4907-87a7-8f62d244fdd6', 'full', 'gray'),
    ('sunflower', '向日葵', '6afe7e4a-196e-4ed2-93dc-8a0cf5b54675', 'full', None),
    ('cherry', '樱桃炸弹', 'c99d802d-a7e6-495d-9e7a-4e385ebe9182', 'full', 'beige'),
    ('doraemon', '哆啦A梦', '504ceeb4-4564-4aac-b8a0-78ff8779dc61', 'full', 'white'),
]

def remove_border_background(image, mode):
    """Only remove flat background colors connected to the image border."""
    image = image.copy()
    w, h = image.size
    pixels = image.load()
    seen = bytearray(w*h)
    queue = deque([(x,y) for x in range(w) for y in (0,h-1)] + [(x,y) for y in range(h) for x in (0,w-1)])
    def background(rgb):
        r,g,b = rgb[:3]
        if mode == 'white': return min(r,g,b) >= 231 and max(r,g,b)-min(r,g,b) < 23
        if mode == 'gray': return max(abs(r-63),abs(g-70),abs(b-86)) < 24
        return r>220 and g>174 and 125<b<222 and r-g>12 and g-b>15
    while queue:
        x,y = queue.popleft()
        i = y*w+x
        if seen[i]: continue
        seen[i] = 1
        if not background(pixels[x,y]): continue
        pixels[x,y] = (*pixels[x,y][:3],0)
        if x: queue.append((x-1,y))
        if x+1<w: queue.append((x+1,y))
        if y: queue.append((x,y-1))
        if y+1<h: queue.append((x,y+1))
    return image

rows=[]
sheet=Image.new('RGB',(5*220,2*280),'#15202b')
draw=ImageDraw.Draw(sheet)
for i,(id,name,key,body,mode) in enumerate(ASSETS):
    source=TEMP/f'codex-clipboard-{key}.png'
    dest=ROOT/'assets/characters'/id
    dest.mkdir(parents=True,exist_ok=True)
    shutil.copy2(source,dest/'user-original.png')
    original=Image.open(source).convert('RGBA')
    original.save(dest/'source.png')
    art=remove_border_background(original,mode) if mode else original.copy()
    art=art.crop(art.getchannel('A').getbbox())
    art.thumbnail((800,900),Image.Resampling.LANCZOS)
    art.save(dest/'battle.png',optimize=True)
    art.save(dest/'select.png',optimize=True)
    crop=art
    if id=='dafeiyu': crop=art.crop((0,int(art.height*.13),art.width,int(art.height*.65)))
    if id=='zmjjkk': crop=art.crop((int(art.width*.12),0,int(art.width*.85),int(art.height*.43)))
    ImageOps.pad(crop,(240,240),method=Image.Resampling.LANCZOS,color=(0,0,0,0)).save(dest/'portrait.png',optimize=True)
    rows.append({'id':id,'name':name,'source':str(source),'body':body,'background':'border-color removal' if mode else 'original background retained'})
    preview=art.copy();preview.thumbnail((200,240),Image.Resampling.LANCZOS)
    x=(i%5)*220+(220-preview.width)//2;y=(i//5)*280
    sheet.paste(preview,(x,y+5),preview);draw.text(((i%5)*220+10,y+254),id,fill='white')
sheet.save(ROOT/'docs/asset-research/user-roster-contact-sheet.jpg')
(ROOT/'docs/asset-research/user-roster-import.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
print('Imported 10 user-supplied images; originals preserved.')
