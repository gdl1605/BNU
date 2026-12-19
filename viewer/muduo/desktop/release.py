from pathlib import Path
import os,hashlib,zipfile
os.chdir(Path(__file__).resolve().parent)
def store(name, files,root):
 dest=Path('..')/('木铎疑声-3D-Demo-v6'+name+'.zip')
 with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for p in files:z.write(p,root+'/'+str(p))
 with zipfile.ZipFile(dest) as z:
  assert not z.testzip()
  for item in z.namelist():
   file=item.split('/',1)[1]
   assert hashlib.sha256(z.read(item)).digest()==hashlib.sha256(Path(file).read_bytes()).digest()
 print(dest,dest.stat().st_size,hashlib.sha256(dest.read_bytes()).hexdigest(),flush=True)
common=sorted(Path("credits").glob("*.txt"))+[Path(f) for f in ["游戏说明.txt","校园资料.txt","场景清单.tsv"]]
model=[p for p in sorted(Path('models').glob('*.glb')) if p.stem not in ['plants','city']]
model+=[Path('models')/n for n in ['amber.hdr','flag.tex','turf.jpg','gravel.jpg','stone.jpg']]
plates=sorted(Path('campus').glob('[0-9][0-9].jpg'))+[Path('campus')/n for n in ['shots.json','places.json','layers.json']]
with open('场景清单.tsv','w',encoding='utf-8-sig') as f:
 print('源码包内路径','字节数','Git blob SHA-1','SHA-256',sep='\t',file=f)
 for p in model+plates:
  data=p.read_bytes()
  print(p,len(data),hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest(),hashlib.sha256(data).hexdigest(),sep='\t',file=f)
store('',common+['Nightwalk.exe','Nightwalk','assets.nw'],'Nightwalk-3D-v6')
files=common+['north.h','north_story.h','north_art.h','route_art.py','reading_room.py','north_garden.py','north_replay.cpp','hand.ttf','ink.ttf','letter.ttf','classroom.py','contact.cpp','folder.h','hand.h','archive.h','chapter.h','propMotion.h','mixer.h','seat.h','seat-story.h','desk.h','seat_props.py','print-19.png','seat_replay.cpp','README.md','case.json','game.cpp','linux.cpp','win.cpp','win-icon.cpp','windows-build.sh','buildmap.py','pack.py','campus_assets.py','plan.h','album.h','map.h','evidence.h','script.h','test_sdl.cpp','capture.cpp','replay.cpp','release.py','field.h','walk.h','render.h','shaders.h','glfunc.def','headless.cpp','views.cpp','buildworld.py','stations.py','landmarks.py','decode.py','foliage.py','textures.py','navigation.py','navhelper.cpp','trunk_nav.py','routes.cpp','requirements.txt','asset_idx.h','build.sh']
files+=sorted(Path('hands').glob('*.png'))
files+=sorted(Path('sound').glob('*.wav'))+['sound/make.py']
files+=sorted(Path('meshopt').glob('*.cpp'))+['meshopt/meshoptimizer.h','meshopt/LICENSE.md']
files+=model+plates
store('源码',files,'Nightwalk-3D-src')
