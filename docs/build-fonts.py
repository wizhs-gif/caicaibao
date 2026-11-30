from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.runtime/python-tools'))
from fontTools import subset
from fontTools.ttLib import TTFont
text=''.join(p.read_text(encoding='utf-8') for p in (ROOT/'src').rglob('*.js'))+''.join(chr(i) for i in range(32,127))
for source,target,family in [('NotoSansSC.ttf','ccb-body.woff2','CCB Arena Body'),('BarlowCondensed-Bold.ttf','ccb-broadcast.woff2','CCB Arena Broadcast')]:
 font=TTFont(ROOT/'assets/fonts'/source)
 options=subset.Options();options.flavor='woff2';options.name_IDs=['*'];options.layout_features=['*']
 worker=subset.Subsetter(options=options);worker.populate(text=text);worker.subset(font)
 for record in font['name'].names:
  names={1:family,2:'Regular',3:family+' Subset 1.0',4:family,6:family.replace(' ','-'),16:family,17:'Regular'}
  if record.nameID in names:record.string=names[record.nameID].encode(record.getEncoding(),errors='replace')
 font.flavor='woff2';font.save(ROOT/'assets/fonts'/target)
 print(target,(ROOT/'assets/fonts'/target).stat().st_size)
