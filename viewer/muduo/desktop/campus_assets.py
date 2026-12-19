"""Additional texture pages from BNU v2 stills. Data -> renderer only."""
from pathlib import Path
import subprocess,json
from concurrent.futures import ThreadPoolExecutor
shots=json.loads(Path("campus/shots.json").read_text())
def readplate(n):
 b=subprocess.check_output(["magick",f"campus/{n:02}.jpg","-resize","1024x576","-depth","8","BGR:-"])
 assert len(b)==1024*576*3
 return b
def add(payload):
 with ThreadPoolExecutor(max_workers=3) as pool:pages=list(pool.map(readplate,range(1,13)))
 meta=['static const int plates[]={'+','.join(payload(p) for p in pages)+'};']
 for field,label in [('name','plateName'),('camera','cameraName')]:
  meta.append('static const char *const '+label+'[]='+json.dumps([s[field] for s in shots],ensure_ascii=False).replace('[','{').replace(']','}')+';')
 lens=[('%.2f'%s['lens']).rstrip('0').rstrip('.')+' mm' for s in shots]
 meta.append('static const char *const lens[]='+json.dumps(lens).replace('[','{').replace(']','}')+';')
 return '\n'.join(meta)+'\n'
