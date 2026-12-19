"""Build unmodified texture sheets, waveform recordings and a glyph cache for both desktop ports."""
from pathlib import Path
from PIL import ImageFont
import json,subprocess,os
root=Path(__file__).resolve().parent
os.chdir(root)
d=json.load(open('case.json'))
def q(v):return json.dumps(v,ensure_ascii=False)
def array(key,values):
 return 'static const char* const '+key+'[]={' + ','.join(map(q,values))+'};\n'
words=''
for attr in ['quote','name','extra']:
 words+=array(attr,[l[attr] for l in d['openings']])
words+=array('letters',['\n'.join(l['story'])for l in d['openings']])
for attr in ['name','short','key','fact','result','after','riddle','title','story']:
 words+=array('st_'+attr,[s[attr] for s in d['stations'].values()])
words+=array('hints',[h for s in d['stations'].values() for h in s['hint']])
words+=array('ending_text',[e for v in d['endings'] for e in v])
words+=array('reveal',d['reveal'])
words+=array('tagline',[d['last'],d['tag']])
Path('script.h').write_text(words)
import campus_assets
chars=set(words+Path("field.h").read_text()+Path("walk.h").read_text()+Path("map.h").read_text()+Path("album.h").read_text()+json.dumps(campus_assets.shots,ensure_ascii=False)+Path('game.cpp').read_text()+Path('evidence.h').read_text()+'    !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_\u0060abcdefghijklmnopqrstuvwxyz{|}~')
for part in ('north.h','north_art.h','north_story.h','chapter.h','propMotion.h','seat.h','seat-story.h','desk.h','folder.h','hand.h','archive.h'):
 chars.update(Path(part).read_text())
chars=sorted(c for c in chars if ord(c)>=32)
buf=bytearray()
def payload(bytes_):
 buf.extend(bytes((-len(buf))%16))
 start=len(buf)
 buf.extend(bytes_)
 return str(start)
tracks=[payload(Path('sound/'+a+'.wav').read_bytes())for a in ['title','walk','end','test','north']]
defs='static const int songs[]={'+','.join(tracks)+'};\n'
effects=[payload(Path('sound/'+a+'.wav').read_bytes()) for a in ['page','file','latch','align','deduce','grove','graphite','crease','step']]
defs+='static const int foley[]={'+','.join(effects)+'};\n'
defs+=campus_assets.add(payload)
from route_art import cards
sketches=list(cards())
assert len(sketches)==4 and all(pic.size==(600,330) for pic in sketches)
defs+='static const int northArt[]={'+','.join(payload(pic.convert('RGB').tobytes())for pic in sketches)+'};\n'
del sketches
# Store the original in-world print at full size as a single channel.
negative=subprocess.check_output(['magick','print-19.png','-depth','8','gray:-'])
assert len(negative)==1536*1024
defs+='static const int print19='+payload(negative)+';\n'
prints=Path('cache/contact.raw').read_bytes()
assert len(prints)==640*360*4
defs+='static const int contactSheet='+payload(prints)+';\n'
hands=[]
for name in ('historian','photographer','physics','alumnus'):
 data=subprocess.check_output(['magick','hands/'+name+'.png','-alpha','on','-depth','8','rgba:-'])
 assert len(data)==656*600*4
 hands.append(payload(data))
defs+='static const int handOffsets[]={'+','.join(hands)+'};\n'
defs+='struct Glyph{unsigned off; short x,y,w,h,dx;};\n'
defs+='static const int points[]={'+','.join(str(ord(c))for c in chars)+'};\n'
defs+='static const Glyph glyphs[]['+str(len(chars))+']={\n'
for i,(font,px) in enumerate([('SansCJK-Regular',16),('SansCJK-Regular',19),('SerifCJK-Regular',22),('SerifCJK-Bold',30),('SerifCJK-Bold',46),('SerifCJK-Bold',78),('SansCJK-Regular',13),('hand.ttf',25),('ink.ttf',31),('letter.ttf',26),('hand.ttf',21),('SansCJK-Regular',21),('SerifCJK-Regular',23),('SerifCJK-Regular',36),('SansCJK-Regular',17),('hand.ttf',23),('SerifCJK-Regular',64)]):
 path=Path(os.environ.get('NIGHTWALK_FONTS','/usr/share/fonts/opentype/noto'))/('Noto'+font+'.ttc')
 custom=font.endswith('.ttf')
 ft=ImageFont.truetype(font if custom else str(path),px,index=0 if custom else 2,layout_engine=ImageFont.Layout.BASIC)
 defs+='{'
 for c in chars:
  if i in (4,5,16) and c not in '拾铎社档案室没有北方的地图给你带路纸上两座主楼谁画向左走她铅笔第一次来这里第十三个座位木铎疑声拾社最后一课新馆门口见0123456789:第九秒第二次点名我在旧图窗口八案卷。点名练习陌生人的信再听一遍夜归来':defs+='{0,0,0,0,0,0},';continue
  bitmap,(x,y)=ft.getmask2(c,mode='L',anchor='ls')
  sz=bitmap.size
  entry=[len(buf),x,y,*sz,round(ft.getlength(c))]
  buf.extend(bytes(bitmap))
  defs+='{'+','.join(map(str,entry))+'},'
 defs+='},\n'
defs+='};\n'
for symbol,path in [('geoOffset','cache/world.bin'),('textureOffset','cache/textures.bin'),('navOffset','nav_trees.bin')]:
 defs+='static const int '+symbol+'='+payload(Path(path).read_bytes())+';\n'
defs+='static const int assetsSize='+str(len(buf))+';\n'
Path('asset_idx.h').write_text(defs)
Path('assets.nw').write_bytes(buf)
print('packed',len(chars),'codepoints and',len(buf),'bytes')
