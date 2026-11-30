"""One-off development asset builder; no runtime Python or packages are shipped to the browser."""
from pathlib import Path
import sys,re
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.runtime/python-tools'))
import tinycss2
from fontTools import subset
from fontTools.ttLib import TTFont

text=''.join(p.read_text(encoding='utf-8') for p in (ROOT/'src').rglob('*.js'))+''.join(chr(i) for i in range(32,127))
text+='临界蓄势冲击收束暂无立绘先手后手生命危急低动态效果每局开始换位全明星邀请赛观赛设置图鉴'
for source,target in [('NotoSansSC.ttf','ccb-body.woff2'),('BarlowCondensed-Bold.ttf','ccb-broadcast.woff2')]:
    font=TTFont(ROOT/'assets/fonts'/source)
    options=subset.Options();options.flavor='woff2';options.name_IDs=['*'];options.layout_features=['*']
    worker=subset.Subsetter(options=options);worker.populate(text=text);worker.subset(font);font.flavor='woff2';font.save(ROOT/'assets/fonts'/target)
    print(target,(ROOT/'assets/fonts'/target).stat().st_size)

# Consolidate each exact selector in its own conditional context. Preserve cascade layers.
def merge(css):
    rules=tinycss2.parse_stylesheet(css,skip_comments=True,skip_whitespace=True)
    output=[];seen={}
    for rule in rules:
        if rule.type=='qualified-rule':
            selector=tinycss2.serialize(rule.prelude).strip()
            if selector==':root':continue
            declarations=tinycss2.parse_declaration_list(rule.content,skip_comments=True,skip_whitespace=True)
            if selector in seen:
                old=seen[selector]
                for d in declarations:
                    if d.type=='declaration':old.append(d)
            else:seen[selector]=declarations;output.append((selector,declarations))
        elif rule.type=='at-rule':
            if rule.content is None:continue
            if rule.lower_at_keyword=='layer':
                inner=merge(tinycss2.serialize(rule.content));output.append(inner)
            elif rule.lower_at_keyword in ('media','supports'):
                output.append('@'+rule.at_keyword+' '+tinycss2.serialize(rule.prelude).strip()+'{\n'+merge(tinycss2.serialize(rule.content))+'\n}')
            else:output.append(tinycss2.serialize([rule]))
    result=[]
    for item in output:
        if isinstance(item,str):result.append(item);continue
        selector,ds=item;props={}
        for d in ds:
            if d.type!='declaration':continue
            value=tinycss2.serialize(d.value).strip()
            if d.lower_name in props and props[d.lower_name][1] and not d.important:continue
            if d.lower_name in props:del props[d.lower_name]
            if d.lower_name=='font-family':value='var(--font-label)' if any(x in value.lower() for x in ['consolas','monospace']) else 'var(--font-body)'
            if d.lower_name=='font':
                value=re.sub(r'(?:[\"\']?Arial Black[\"\']?|[\"\']?Consolas[\"\']?|monospace|[\"\']Microsoft YaHei[\"\']|sans-serif|serif).*$','var(--font-label)',value,flags=re.I)
            props[d.lower_name]=(value,d.important)
        result.append(selector+'{'+''.join(k+':'+v+('!important' if imp else '')+';' for k,(v,imp) in props.items())+'}')
    return '\n'.join(result)

layers=[('foundation','styles.css'),('battle','battle-motion.css'),('draft','draft-broadcast.css'),('pages','broadcast-system.css')]
for layer,source in layers:
    (ROOT/'src/styles'/f'{layer}.css').write_text(merge((ROOT/source).read_text(encoding='utf-8')),encoding='utf-8')
print('Consolidated style sources into src/styles; original files no longer loaded.')
