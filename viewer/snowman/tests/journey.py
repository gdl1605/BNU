"""Browser journey through all nine snowman chapters' stages.

CHROMIUM can point to a system executable. --out DIR retains the results, page
captures and a frame-indexed browser input trace. --replay DIR/inputs.json can
reproduce those inputs on a served build via --url, without a game-state hook.
"""
import argparse
import json
import math
import os
from pathlib import Path
import re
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
 complete:g?.complete,wick:g?.wick,spark:g?.spark,finalTime:g?.finalTime});"""

CLOCK = """let now=0,queue=[];window.requestAnimationFrame=fn=>{queue.push(fn);return queue.length};
window.advance=n=>{while(n--){const fs=queue;queue=[];now+=50;for(const f of fs)f(now)}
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


def run(page, url, out, replay):
    errors, events, times = [], [], []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.add_init_script(CLOCK)
    page.goto(url)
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
            with page.expect_download(timeout=6000) as picture:
                page.locator('#savePhoto').evaluate("el=>el.scrollIntoView({block:'nearest'})")
                loc=page.locator('#savePhoto').bounding_box()
                page.mouse.click(loc['x']+loc['width']/2,loc['y']+loc['height']/2)
            assert picture.value.path().read_bytes()[:8] == b'\x89PNG\r\n\x1a\n'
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
        assert leaves in (1,2,3)
        assert score.locator('.gold').count()==leaves
        actual = float(page.locator('#roundtime').inner_text().split()[0])
        assert actual == elapsed, (actual, elapsed, i)
        result = dict(level=i+1, name=page.locator('#heading').inner_text(),
                      seconds=actual, leaves=leaves)
        times.append(result)
        print(json.dumps(result, ensure_ascii=False), flush=True)
        snap(f'{i+1:02}-win')
        save()

    def journey():
        advance()
        send('click','start')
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
        advance(2)

    try:
        if replay:
            for at,action,*args in json.loads(replay.read_text()):
                assert at>=frame
                if at>frame:
                    advance(at-frame)
                send(action,*args)
            advance(2)
        else:
            journey()
        assert len(times)==9 and page.locator('#cards').is_visible()
        page.wait_for_timeout(320)
        with page.expect_download() as book:
            page.locator('#downloadBook').click(force=True)
        assert book.value.path().read_bytes()[:8] == b'\x89PNG\r\n\x1a\n'
        if out:
            book.value.save_as(out/'book.png')
        page.reload()
        advance(2)
        send('click','book')
        advance()
        send('settle')
        for chapter in range(3):
            send('click',f'tab{chapter}')
            advance()
            assert page.locator('#cards button:enabled').count()==3
            for i in range(3*chapter,3*chapter+3):
                assert page.locator(f'#card{i} .gold').count()==times[i]['leaves']
            snap(f'album-{chapter+1}')
        send('click','card8')
        advance()
        assert page.locator('#goal').is_visible()
        assert not errors, errors
        print('PASS: nine stages, PNG saves, chapter tabs and reload',flush=True)
    except Exception:
        snap('failure')
        raise


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path)
    parser.add_argument('--game', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--replay', type=Path)
    parser.add_argument('--url', help='Only for replay on a served build')
    args=parser.parse_args()
    if args.url and not args.replay:
        parser.error('--url requires --replay')
    if args.out:
        args.out.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        url=args.url or stage(args.game, Path(work))
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1112,'height':660})
        try:
            run(page,url,args.out,args.replay)
        finally:
            browser.close()


if __name__ == '__main__':
    main()
