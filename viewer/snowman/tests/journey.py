"""Browser journey through all fifteen stages of Snowman.

CHROMIUM can point to a system executable. --out DIR retains the results, page
captures and a frame-indexed browser input trace. --replay DIR/inputs.json can
reproduce those inputs on a served build via --url, without a game-state hook.
--prefix V2-TRACE reuses the original nine-stage input sequence, then plays six
new stages on a staged copy. --upgrade-only checks migration in a fresh context.
"""
import argparse
import json
import math
import os
from pathlib import Path
import re
import struct
import tempfile

from playwright.sync_api import sync_playwright


# Unobstructed waypoints in the game's 1440 × 840 coordinate system.
ROUTES = [
    [(361,606),(667,335),(1028,621),(1295,413)],
    [(278,324),(341,331),(770,492),(1076,658),(1295,322)],
    [(287,356),(342,546),(710,701),(794,479),(1187,339),(1242,668)],
    [(329,395),(708,666),(1097,337),(1272,670)],
    [(280,651),(410,307),(530,359),(689,528),(964,584),(1112,687),(1241,305),(743,321)],
    [(260,386),(623,664),(749,305),(1140,430),(1090,728),(409,728)],
    [(412,736),(1092,736),(1340,594),(611,594),(205,452),(990,452),(544,310),(1276,310)],
    [(334,382),(753,674),(1216,337),(1239,711)],
    [(286,682),(417,334),(722,699),(836,321),(1142,701),(1254,353),(929,473),(729,478)],
]

PROBE = """window.qaState=()=>({mode,modal,idx,scale,left,top,p:g?.p,time:g?.time,
 elapsed:g?.elapsed,ready:g?.ready,found:g?.found,held:g?.holding,book:g?.book,
 visible:g?.people.map(a=>[a.state,sees(g.p,a)]),friends:g?.friends.length,
 items:g?.items.map(o=>o.done),cool:g?.cool,ring:g?.ring,caught:g?.caught,
 complete:g?.complete,wick:g?.wick,spark:g?.spark,finalTime:g?.finalTime,
 points:g?.items.map(a=>({x:a.x,y:a.y,bx:a.bx,by:a.by,awake:a.awake})),end:g?.end,
 unsafeFollower:idx===14&&g?.items.some(a=>a.walk&&inSight(a)),
 rolling:!!g?.extra?.ball});"""

CLOCK = """let now=0,queue=[];window.requestAnimationFrame=fn=>{queue.push(fn);return queue.length};
window.advance=n=>{while(n--){const fs=queue;queue=[];now+=50;for(const f of fs)f(now);
 if(window.qaState?.().unsafeFollower)throw Error('Follower moved inside a warning or watch cone')}
return window.qaState?.()}"""

def stage(game, folder):
    imports = re.findall(r"import\s+'\./([^']+)'", (game/'main.js').read_text(encoding='utf8'))
    scripts = '\n'.join((game/name).read_text(encoding='utf8') for name in imports)
    marker = 'updateSound();home();requestAnimationFrame(draw);'
    assert marker in scripts
    page = (game/'index.html').read_text(encoding='utf8').replace(
        '__CSS__', (game/'style.css').read_text(encoding='utf8'))
    page = page.replace('<script type="module" src="__ENTRY__"></script>',
                        '<script>'+scripts.replace(marker, PROBE+marker)+'</script>')
    path = folder/'journey.html'
    path.write_text(page, encoding='utf8')
    return path.as_uri()


def run(page, url, out, replay, prefix):
    errors, events, times = [], [], []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.add_init_script(CLOCK)
    page.goto(url, timeout=60000)
    frame = 0

    def save():
        if out:
            (out/'times.json').write_text(json.dumps(times, indent=2, ensure_ascii=False))
            (out/'inputs.json').write_text(json.dumps(events, separators=(',',':')))

    def snap(label):
        if out:
            page.screenshot(path=str(out/(label+'.jpg')), quality=89)

    def advance(n=1):
        nonlocal frame
        frame += n
        state = page.evaluate('n=>advance(n)', n)
        assert not errors, errors
        return state

    def download(selector, name):
        with page.expect_download(timeout=8000) as asset:
            loc=page.locator('#'+selector)
            loc.evaluate("el=>el.scrollIntoView({block:'nearest'})")
            box=loc.bounding_box()
            assert box and loc.is_enabled(), selector
            page.mouse.click(box['x']+box['width']/2, box['y']+box['height']/2)
        result=asset.value
        with result.path().open('rb') as stream:
            header = stream.read(24)
            assert header[:8]==b'\x89PNG\r\n\x1a\n'
            if name:
                assert struct.unpack('>II',header[16:24])==(1620,1490 if selector=='legacyBook' else 2308)
        if out and name:
            result.save_as(out/name)

    def send(action, *args):
        events.append([frame, action, *args])
        if action == 'click':
            # Real input, independent of the custom RAF clock.
            loc = page.locator('#'+args[0])
            loc.evaluate("el=>el.scrollIntoView({block:'nearest'})")
            box = loc.bounding_box()
            assert box and loc.is_enabled(), args
            page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
        elif action == 'download':
            download('savePhoto',None)
        elif action == 'hold':
            page.mouse.move(*args)
            page.mouse.down()
        elif action == 'release':
            page.mouse.up()
        elif action == 'press':
            page.keyboard.press(*args)
        elif action == 'down':
            page.keyboard.down(*args)
        elif action == 'up':
            page.keyboard.up(*args)
        elif action == 'settle':
            page.wait_for_timeout(265)
        elif action == 'check':
            verify(*args)
        else:
            raise AssertionError(action)

    def verify(i, elapsed):
        score = page.locator('#reward')
        leaves = int(score.get_attribute('data-leaves', timeout=3500))
        assert i == len(times) and leaves in (1,2,3), (i,times)
        assert score.locator('.gold').count()==leaves
        actual = float(page.locator('#roundtime').inner_text().split()[0])
        assert actual == elapsed, (actual, elapsed, i)
        result = dict(level=i+1, name=page.locator('#heading').inner_text(),
                      seconds=actual, leaves=leaves)
        times.append(result)
        print(json.dumps(result, ensure_ascii=False), flush=True)
        snap(f'{i+1:02}-win')
        save()

    def story(chapter):
        # The chapter prologues and the coda use their own clock over an inert game.
        reel = page.locator('#interlude')
        assert reel.is_visible() and reel.get_attribute('data-ch') == str(chapter)
        state = advance(40)
        assert page.locator('#storyPoem').inner_text().strip()
        if chapter != 5:
            assert state['elapsed'] == 0
        snap(f'story-{chapter}')
        send('click','storySkip')
        assert reel.is_hidden()

    def classic():
        advance()
        send('click','start')
        story(0)
        assert advance(12)['elapsed']==0
        send('down','d')
        first = advance(5)
        assert first['p']['x']>150 and first['elapsed']>0
        send('up','d')
        send('click','pause')
        assert advance(12)['elapsed']==first['elapsed']
        send('settle')
        send('click','retry')
        send('down','d')
        advance(1)
        send('up','d')
        advance(87)
        send('down','d')
        caught = advance(12)
        send('up','d')
        assert caught['found']==1 and caught['caught']>0, caught
        snap('caught')
        assert advance(24)['p']=={'x':132,'y':689}
        send('click','pause')
        send('settle')
        send('click','retry')
        for i,path in enumerate(ROUTES):
            if i in (3,6):
                story(i//3)
            s = advance(2)
            assert s['idx']==i and s['elapsed']==0 and s['modal']=='', s
            snap(f'{i+1:02}-start')
            down = warned = False
            for j,(x,y) in enumerate(path):
                for _ in range(130):
                    if s['complete'] or math.hypot(x-s['p']['x'], y-s['p']['y'])<33:
                        break
                    danger = any(mode in ('warn','watch') and visible for mode,visible in s['visible'])
                    if danger:
                        if down:
                            send('release')
                            down = False
                        if not warned:
                            snap(f'{i+1:02}-warn')
                            warned = True
                        if i not in (0,3) and s['cool']==0:
                            send('press','Space')
                            s = advance(1)
                            assert s['ring']>0, s
                        else:
                            s = advance(3)
                    else:
                        if not down:
                            send('hold',s['left']+s['scale']*x,s['top']+s['scale']*y)
                            down = True
                        s = advance(2)
                    assert s['found']==0, (i,j,s)
                else:
                    raise AssertionError(('stuck',i,j,x,y,s))
                if down:
                    send('release')
                    down = False
                if i in (3,7) and j<len(path)-1:
                    s=advance(15 if i==3 else 21)
                    assert s['items'][j],s
                if j==len(path)-2:
                    snap(f'{i+1:02}-ready')
            assert s['complete'] and all(s['items']), (i,s)
            assert s['friends']==[0,2,2,3,0,0,0,2,2][i], s
            assert advance(32)['modal']=='win'
            send('settle')
            send('check',i,s['finalTime'])
            send('download')
            send('click','next')
            save()

    def extensions():
        def move_to(x, y, radius=24, avoid=True, at_most=165):
            nonlocal state
            pressed = False
            for _ in range(at_most):
                if state['complete'] or math.hypot(x-state['p']['x'], y-state['p']['y'])<radius:
                    break
                danger=avoid and any(phase in ('warn','watch') and seen
                                     for phase,seen in state['visible'])
                if danger:
                    if pressed:
                        send('release')
                        pressed=False
                    if state['cool']==0:
                        send('press','Space')
                        state=advance()
                        assert state['ring']>0, state
                    else:
                        state=advance(2)
                else:
                    if not pressed:
                        send('hold',state['left']+state['scale']*x,state['top']+state['scale']*y)
                        pressed=True
                    state=advance(2)
                assert state['found']==0, (i,x,y,state)
            else:
                raise AssertionError(('blocked at',i,x,y,state))
            if pressed:
                send('release')

        def wait_until(predicate, seconds):
            nonlocal state
            for _ in range(round(seconds*20)+1):
                if predicate(state):
                    return
                state=advance(1)
            raise AssertionError(('timeout in stage',i+1,state))

        for i in range(9,15):
            if i in (9,12):
                story(i//3)
            state=advance(2)
            assert state['idx']==i and state['elapsed']==0 and not state['modal'], state
            points=state['points']
            end=state['end']
            snap(f'{i+1:02}-start')
            if i==9:
                # Aim and fire each row with ordinary controls.
                for row,y in enumerate((345,515,688)):
                    move_to(state['p']['x'],y,14)
                    wait_until(lambda s:not s['rolling'],2.6)
                    if row==0:
                        send('click','bell')
                    else:
                        send('press','Space')
                    state=advance(8)
                    if row==0:
                        snap('10-roll')
                    wait_until(lambda s:not s['rolling'] or s['complete'],2.6)
                    assert sum(state['items'])>=(row+1)*3, state
            elif i==10:
                # Each drag follows the next uninked stretch of the leaf.
                for _ in range(len(points)+2):
                    if state['ready']:
                        break
                    j=state['items'].index(False)
                    target=points[min(j+1,len(points)-1)]
                    move_to(target['x'],target['y'])
                    state=advance(1)
                    if not state['items'][j]:
                        move_to(points[j]['x'],points[j]['y'],16)
                        state=advance(1)
                    assert state['items'][j], (j,state)
                snap('11-print')
            elif i in (11,12):
                for j,point in enumerate(points):
                    move_to(point['x'],point['y'])
                    wait_until(lambda s:s['items'][j], 6)
                    if j==1:
                        snap(f'{i+1:02}-pair')
            elif i==13:
                for j,point in enumerate(points):
                    move_to(point['x'],point['y'],16)
                    state=advance(19)
                    move_to(point['bx'],point['by'],34)
                    wait_until(lambda s:s['items'][j], 4)
                    if j==1:
                        snap('14-repeat')
            elif i==14:
                for j,point in enumerate(points):
                    move_to(point['x'],point['y'])
                    wait_until(lambda s:s['points'][j]['awake'] or s['items'][j],1.1)
                snap('15-awake')
            if not state['complete'] and i!=9:
                move_to(end['x'],end['y'])
            wait_until(lambda s:s['complete'], 9)
            assert all(state['items']),state
            assert state['found']==0, state
            snap(f'{i+1:02}-ready')
            wait_until(lambda s:s['modal']=='win',5)
            if i==14:
                story(5)
            send('settle')
            send('check',i,state['finalTime'])
            send('download')
            send('click','next')
            save()

    def play_trace(file):
        trace=json.loads(file.read_text(encoding='utf8'))
        legacy = not any(step[1:] == ['click','storySkip'] for step in trace)
        for ix,(at,action,*args) in enumerate(trace):
            assert at>=frame
            if at>frame:
                advance(at-frame)
            send(action,*args)
            # Legacy traces predate prologues. Skip them in the same logical frame.
            if legacy and action=='click' and args[0] in ('start','next') and len(times)<9:
                if page.locator('#interlude').is_visible():
                    send('press','Escape')
            if action=='check' and (ix+1==len(trace) or trace[ix+1][1]!='download'):
                download('savePhoto',None)

    try:
        if replay:
            play_trace(replay)
            save()
        else:
            if prefix:
                play_trace(prefix)
                assert len(times)==9
            else:
                classic()
            extensions()
        advance(2)
        assert len(times)==15 and page.locator('#cards').is_visible()
        page.wait_for_timeout(340)
        download('downloadBook','book.png')
        download('legacyBook','legacy-book.png')
        page.reload(timeout=60000)
        advance(2)
        send('click','book')
        advance()
        send('settle')
        totals=page.locator('#totals')
        assert str(sum(t['leaves'] for t in times))==totals.locator('b').inner_text()
        assert '/ 45' in totals.inner_text()
        for chapter in range(5):
            send('click',f'tab{chapter}')
            advance()
            assert page.locator('#cards button:enabled').count()==3
            for i in range(3*chapter,3*chapter+3):
                assert page.locator(f'#card{i} .gold').count()==times[i]['leaves']
            snap(f'album-{chapter+1}')
        send('click','card14')
        advance()
        assert page.locator('#goal').is_visible()
        assert not errors, errors
        print('PASS: all fifteen stages, nine- and fifteen-scene albums, chapter tabs and reload',flush=True)
    except Exception:
        snap('failure')
        raise


def upgrade(browser,url,out,ignore_https_errors):
    # Dedicated throwaway mobile context. These are the only seeded records.
    key='bnu.snowman.handbook.v1'
    old={'mute':True,'records':[{'time':t,'found':i%2,'least':0}
                               for i,t in enumerate([15,16,48,16,14,31,40,12,24])]}
    context=browser.new_context(viewport={'width':390,'height':844},
                 is_mobile=True,has_touch=True,ignore_https_errors=ignore_https_errors)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    try:
        page.goto(url,timeout=60000)
        page.evaluate('([key,old])=>localStorage.setItem(key,JSON.stringify(old))',[key,old])
        page.reload(timeout=60000)
        assert page.locator('#go').inner_text()=='继续游戏'
        assert page.locator('#sound').get_attribute('aria-label')=='开启声音'
        page.tap('#book')
        page.wait_for_timeout(340)
        assert page.locator('#tab3').get_attribute('aria-pressed')=='true'
        assert page.locator('#card9').is_enabled()
        assert not page.locator('#card10').is_enabled()
        assert page.locator('#legacyBook').is_visible()
        assert not page.locator('#downloadBook').is_visible()
        if out:
            page.screenshot(path=str(out/'upgrade.jpg'), quality=90)
        with page.expect_download() as photo:
            page.tap('#legacyBook')
        assert photo.value.path().read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
        page.tap('#tab0')
        assert [page.locator(f'#card{i} .gold').count() for i in range(3)]==[3,2,1]
        page.tap('#close')
        page.tap('#start')
        assert page.locator('#interlude').get_attribute('data-ch')=='3'
        page.tap('#storySkip')
        assert page.locator('#interlude').is_hidden()
        assert page.locator('#place').inner_text()=='雪地球场'
        assert page.locator('#bell').get_attribute('aria-label')=='投雪球'
        assert page.locator('#elapsed').inner_text()=='0.0 秒'
        page.tap('#bell')
        page.wait_for_timeout(240)
        assert page.locator('#elapsed').inner_text()!='0.0 秒'
        page.tap('#pause')
        page.wait_for_timeout(280)
        page.tap('#retry')
        assert page.locator('#elapsed').inner_text()=='0.0 秒'
        page.tap('#sound')
        state=page.evaluate('key=>JSON.parse(localStorage.getItem(key))',key)
        assert state['records'][:9]==old['records']
        assert not state['mute'] and not any(state['records'][9:])
        assert state['winter']['seen'] & (1 << 3)
        assert not errors,errors
        print('PASS: v2 migration, legacy album, mobile continue, restart and record preservation',flush=True)
    finally:
        context.close()


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path)
    parser.add_argument('--game', type=Path, default=Path(__file__).resolve().parents[1])
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--replay', type=Path)
    mode.add_argument('--prefix', type=Path)
    mode.add_argument('--upgrade-only',action='store_true')
    parser.add_argument('--proxy',help='Optional browser proxy address')
    parser.add_argument('--ignore-https-errors',action='store_true',help='Isolated HTTPS test contexts only')
    parser.add_argument('--url', help='Only for replay on a served build')
    args=parser.parse_args()
    if args.url and not (args.replay or args.upgrade_only):
        parser.error('--url requires --replay or --upgrade-only')
    if args.out:
        args.out.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        url=args.url or stage(args.game, Path(work))
        options={'proxy':{'server':args.proxy}} if args.proxy else {}
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
                args=['--disable-gpu','--disable-dev-shm-usage'],**options)
        try:
            upgrade(browser, url, args.out, args.ignore_https_errors)
            if not args.upgrade_only:
                page=browser.new_page(viewport={'width':1112,'height':660},
                        ignore_https_errors=args.ignore_https_errors)
                run(page,url,args.out,args.replay,args.prefix)
        finally:
            browser.close()


if __name__ == '__main__':
    main()
