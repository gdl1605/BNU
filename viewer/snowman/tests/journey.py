"""E2E with real pointer and keyboard input. Uses deterministic RAF and read-only diagnostic snapshots."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import math,sys,json
import os, tempfile
work = tempfile.TemporaryDirectory()
here = Path(work.name)
game = Path(__file__).resolve().parents[1]
tmp = here/'test.html'
scripts = '\n'.join((game/(name+'.js')).read_text(encoding='utf-8') for name in ('sound','actors','props','art','core'))
s = (game/'index.html').read_text(encoding='utf-8').replace('__CSS__',(game/'style.css').read_text(encoding='utf-8'))
s = s.replace('<script type="module" src="__ENTRY__"></script>','<script>'+scripts+'</script>')
marker='updateSound();home();requestAnimationFrame(draw);'
assert marker in s
tmp.write_text(s.replace(marker, """window.qaState=()=>({mode,modal,idx,scale,left,top,p:g?.p,time:g?.time,ready:g?.ready,found:g?.found,
  visible:g?.people.map(a=>[a.state,sees(g.p,a)]),friends:g?.friends.length,complete:g?.complete,
  items:g?.items.map(o=>o.done),cool:g?.cool,ring:g?.ring,caught:g?.caught});"""+marker))
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1112,'height':660})
 errs=[]
 page.on('pageerror',lambda e: errs.append(str(e)))
 page.add_init_script("""let now=0,queue=[];window.requestAnimationFrame=fn=>{queue.push(fn);return 1};window.advance=(n)=>{while(n--){let fs=queue;queue=[];now+=50;for(let f of fs)f(now)}return qaState()}""")
 page.goto(tmp.resolve().as_uri())
 def step(n=0):return page.evaluate('n=>advance(n)',n)
 def shot(f):page.screenshot(path=str(here/f'verify-{f}.jpg'),quality=85)
 def click(s):
  b=page.locator('#'+s).bounding_box();assert b,s
  page.mouse.click(b['x']+b['width']/2,b['y']+b['height']/2)
 def move(s,x,y):page.mouse.move(s['left']+s['scale']*x,s['top']+s['scale']*y)
 step(1);click('start')
 page.keyboard.down('d');assert step(5)['p']['x']>150;page.keyboard.up('d')
 click('pause');s=step(1);assert s['modal']=='rest' and step(10)['time']==s['time']
 page.wait_for_timeout(300);click('retry');s=step(1)
 # Let one unguarded move expose us at a predictable moment.
 s=step(88);page.keyboard.down('d');s=step(12);page.keyboard.up('d')
 print('Catch',s,flush=True);shot('caught')
 assert s['found']==1 and s['caught']>0
 s=step(24);assert s['p']=={'x':132,'y':689}
 click('pause');page.wait_for_timeout(250);click('retry')
 routes=[[(361,606),(667,335),(1028,621),(1295,413)],[(278,324),(341,331),(770,492),(1076,658),(1295,322)],[(287,356),(342,546),(710,701),(794,479),(1187,339),(1242,668)]]
 for i,path in enumerate(routes):
  s=step(1);assert s['idx']==i
  shot(str(i)+'start');down=False;warn=False;used=False
  for j,(x,y) in enumerate(path):
   for _ in range(160):
    if s['complete'] or math.hypot(x-s['p']['x'],y-s['p']['y'])<32:break
    danger=any(mode in ('warn','watch') and visible for mode,visible in s['visible'])
    if danger:
     if down:page.mouse.up();down=False
     if not warn:shot(str(i)+'warn');warn=True
     if i>0 and s['cool']==0:
      page.keyboard.press('Space');s=step(1);assert s['ring']>0;used=True
     else:s=step(3)
    else:
     if not down:move(s,x,y);page.mouse.down();down=True
     s=step(2)
    assert s['found']==0,s
   else:raise AssertionError(('stuck',x,y,s))
   if down:page.mouse.up();down=False
   print('Reached',i,j,s['p'],s['time'],s['items'],s['friends'],flush=True)
   if j==len(path)-2:shot(str(i)+'ready')
  assert s['complete'],s
  if i:assert s['friends']==2
  s=step(32);assert s['modal']=='win';page.wait_for_timeout(250);shot(str(i)+'win')
  print('Stage',i,'success, vehicle bell',used,flush=True)
  with page.expect_download() as picture:
   click('savePhoto')
  assert picture.value.path().read_bytes()[:8] == b'\x89PNG\r\n\x1a\n'
  click('next')
 s=step(2);assert s['modal']=='album';page.wait_for_timeout(300);shot('album')
 page.reload();step(2);click('book');page.wait_for_timeout(270);shot('reload')
 assert page.locator('#cards button:enabled').count()==3
 click('card2');s=step(2);assert s['idx']==2
 print('Reloaded and replayed stage 3. Errors:',errs,flush=True);assert not errs
 browser.close()
