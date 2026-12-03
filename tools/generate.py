"""Compile the finished HTML reference into a lossless React render tree.
Never modifies design/web. Run with --check to detect source drift.
"""
from html.parser import HTMLParser
from pathlib import Path
import json,re,sys,hashlib,shutil,html
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
WEB=ROOT/'source/design/web'
VOID={'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
class Parser(HTMLParser):
 def __init__(self):
  super().__init__(convert_charrefs=True); self.root={'tag':'root','attrs':{},'children':[]}; self.stack=[self.root]
 def handle_starttag(self,tag,attrs):
  n={'tag':tag,'attrs':dict(attrs),'children':[]}; self.stack[-1]['children'].append(n)
  if tag not in VOID:self.stack.append(n)
 def handle_startendtag(self,tag,attrs):
  self.handle_starttag(tag,attrs)
  if tag not in VOID:self.handle_endtag(tag)
 def handle_endtag(self,tag):
  for i in range(len(self.stack)-1,0,-1):
   if self.stack[i]['tag']==tag:self.stack=self.stack[:i];break
 def handle_data(self,data):self.stack[-1]['children'].append(data)
def parse(s):
 p=Parser();p.feed(s);return p.root['children']
def find(nodes,tag):
 for n in nodes:
  if isinstance(n,dict):
   if n['tag']==tag:return n
   result=find(n['children'],tag)
   if result:return result
pages={}
for path in sorted(WEB.glob('*.html')):
 s=path.read_text();tree=parse(s);body=find(tree,'body'); title=find(tree,'title')
 head=find(tree,'head')
 meta={n['attrs'].get('name') or n['attrs'].get('property'):n['attrs'].get('content','') for n in head['children'] if isinstance(n,dict) and n['tag']=='meta'}
 canonical=next(n['attrs']['href'] for n in head['children'] if isinstance(n,dict) and n['tag']=='link' and n['attrs'].get('rel')=='canonical')
 pages[path.stem]={'title':''.join(title['children']),'description':meta['description'],'canonicalPath':urlsplit(canonical).path,'image':{'url':urlsplit(meta['og:image']).path,'width':int(meta['og:image:width']),'height':int(meta['og:image:height']),'alt':meta['og:image:alt']},'nodes':[n for n in body['children'] if isinstance(n,str) or n['tag']!='script'],'css':'\n'.join(re.findall(r'<style>(.*?)</style>',s,re.S)),'sourceHash':hashlib.sha256(s.encode()).hexdigest()}
s=(WEB/'glass.js').read_text();icon_src=s.split('const ICONS = {',1)[1].split('\n  };',1)[0]
icons={name:parse(svg) for name,svg in re.findall(r"\s*(\w+):\s*'([^']*)'",icon_src)}
screens=[]
for b in re.split(r'\n\s*<!-- ============ ',(WEB/'screens.html').read_text())[1:]:
 m=re.search(r'<figure[^>]*>\s*(.*?)\s*<figcaption>(.*?)<span>(.*?)</span></figcaption>',b,re.S)
 if m:screens.append({'id':b.split(' ',1)[0].lower(),'title':html.unescape(m[2]),'description':html.unescape(m[3]),'nodes':parse(m[1])})
data={'pages':pages,'icons':icons,'screens':screens,'brandVersion':hashlib.sha256((WEB/'assets/brand/favicon.ico').read_bytes()).hexdigest()[:12]}
outputs={ROOT/'lib/reference.json':json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',ROOT/'app/glass.css':re.sub(r'@import url\([^\n]+\);','',(WEB/'glass.css').read_text()),ROOT/'app/site.css':(WEB/'site.css').read_text(),ROOT/'app/motion.css':(WEB/'motion.css').read_text(),ROOT/'public/clarity.js':(WEB/'clarity.js').read_text()}
brand=WEB/'assets/brand'
brand_outputs={ROOT/'public'/name:(brand/name).read_bytes() for name in ['icon.svg','favicon.ico','favicon-48.png','apple-touch-icon.png']}
brand_outputs.update({ROOT/'public/icons'/name:(brand/name).read_bytes() for name in ['icon-192.png','icon-512.png']})
if '--check' in sys.argv:
 stale=[str(p.relative_to(ROOT)) for p,v in outputs.items() if not p.exists() or p.read_text()!=v]
 stale += [str(p.relative_to(ROOT)) for p,v in brand_outputs.items() if not p.exists() or p.read_bytes()!=v]
 if stale:raise SystemExit('Out of date: '+', '.join(stale))
else:
 for p,v in outputs.items():p.parent.mkdir(parents=True,exist_ok=True);p.write_text(v)
 for p,v in brand_outputs.items():p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(v)
 for path in (ROOT/'source/app/fonts').glob('*'):shutil.copy2(path,ROOT/'public/fonts'/path.name)
print(f'{len(pages)} pages, {len(screens)} screens, {len(icons)} SVG icons: source parity verified')
