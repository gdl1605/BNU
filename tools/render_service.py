"""One Blender still at a time, on this computer. Only camera values cross the loopback API."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from threading import Lock, Thread
from time import time
from uuid import uuid4

HERE = Path(__file__).resolve().parent
PORT = int(os.getenv('BNU_RENDER_PORT', '8767'))
allowed = {'https://snapulse.cn','http://127.0.0.1:8836','http://localhost:8836',f'http://127.0.0.1:{PORT}'}
lock = Lock()
jobs = {}


def camera(payload):
    def vector(key,n):
        values = payload[key]
        if len(values)!=n or any(type(v) not in (int,float) or not math.isfinite(v) for v in values):
            raise ValueError('相机参数需要有限数值')
        return values
    frame, edge, kind = payload['frame'], payload['edge'], payload['type']
    if type(frame)!=int or not 1<=frame<=1440 or edge not in (1920,3840) or kind not in ('perspective','ortho'):
        raise ValueError('请选择原作时间线、有效镜头与输出尺寸')
    width,height = vector('viewport',2)
    projection = vector('projection',3)
    if min(width,height,projection[0])<=0:
        raise ValueError('投影宽度与画幅必须为正')
    size = [max(1,round(edge*d/max(width,height))) for d in (width,height)]
    return dict(matrix=vector('matrix',16), projection=projection, frame=frame,
                size=size, type=kind, edge=edge, viewport=[width,height])


def render(key, data):
    path = output/key
    image = path.with_suffix('.png')
    payload = path.with_suffix('.json')
    log = path.with_suffix('.log')
    try:
        payload.write_text(json.dumps(data))
        with log.open('w') as f:
            p = subprocess.run([engine,'-b','--factory-startup','--disable-autoexec',
                '--python-exit-code','1',scene,'--python',HERE/'render_still.py','--',
                payload,image,*region_args],stdout=f,stderr=subprocess.STDOUT)
        if p.returncode or not image.is_file():
            raise RuntimeError('Blender 渲染中断，详见 '+log.name)
        jobs[key].update(state='done',elapsed=round(time()-jobs[key]['start'],1))
        print('已出图', image, flush=True)
    except Exception as exc:
        jobs[key].update(state='error',error=str(exc))
    finally:
        lock.release()


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, value=None):
        body = json.dumps(value,ensure_ascii=False).encode() if value is not None else b''
        self.send_response(code)
        origin = self.headers.get('Origin')
        if origin in allowed:
            self.send_header('Access-Control-Allow-Origin',origin)
            self.send_header('Access-Control-Allow-Private-Network','true')
            self.send_header('Access-Control-Allow-Headers','Content-Type')
            self.send_header('Access-Control-Allow-Methods','GET, POST, OPTIONS')
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.reply(204 if self.headers.get('Origin') in allowed else 403)

    def do_POST(self):
        if (self.path!='/stills' or self.headers.get('Origin') not in allowed or
                self.headers.get('Host')!=f'127.0.0.1:{PORT}' or
                self.headers.get_content_type()!='application/json'):
            return self.reply(403)
        try:
            length = int(self.headers['Content-Length'])
            if not 0 < length <= 16384:
                return self.reply(413)
            data = camera(json.loads(self.rfile.read(length)))
        except (ValueError,KeyError,TypeError,OverflowError):
            return self.reply(400,dict(error='机位数据格式有误'))
        if not lock.acquire(False):
            return self.reply(409,dict(error='本机正在渲染上一张图'))
        key = uuid4().hex
        jobs[key] = dict(state='rendering',start=time(),size=data['size'],id=key)
        Thread(target=render,args=(key,data)).start()
        self.reply(202,jobs[key])

    def do_GET(self):
        if self.path=='/status':
            return self.reply(200,dict(engine='Blender Cycles',busy=lock.locked()))
        request = re.fullmatch(r'/stills/([0-9a-f]{32})(\.png)?',self.path)
        if not request or request[1] not in jobs:
            return self.reply(404)
        key = request[1]
        if not request[2]:
            return self.reply(200,jobs[key])
        if jobs[key]['state']!='done':
            return self.reply(409)
        image = output/(key+'.png')
        self.send_response(200)
        self.send_header('Content-Type','image/png')
        self.send_header('Content-Disposition',f'attachment; filename="BNU-{key[:8]}.png"')
        self.send_header('Content-Length',str(image.stat().st_size))
        self.end_headers()
        with image.open('rb') as f:
            shutil.copyfileobj(f,self.wfile)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,default=HERE.parent)
    parser.add_argument('--blender',type=Path)
    parser.add_argument('--scene',type=Path)
    parser.add_argument('--job',type=Path,help='直接使用网页导出的机位文件')
    args = parser.parse_args()
    root = args.root.resolve()
    scene = (args.scene or root/'private/upstream/bnu-jingshi-blender-v2.0.0/BNU_Campus.blend').resolve()
    # Explicit --scene is a ready-to-render master. Otherwise append the local checkout's edits.
    region_args = [root/'tools'] if args.scene is None and (root/'campus/v2/regions').is_dir() else []
    exe = 'Blender.app/Contents/MacOS/Blender'
    engine = args.blender or next((p for p in (root/'private/render'/exe,Path('/Applications')/exe)
                                  if p.is_file()),None) or shutil.which('blender')
    if not engine or not scene.is_file():
        sys.exit('请使用 --blender 和 --scene 指定 Blender 5.3.1 与 BNU_Campus.blend')
    output = root/'output/stills'
    output.mkdir(parents=True,exist_ok=True)
    if args.job:
        key = uuid4().hex
        jobs[key] = dict(start=time())
        lock.acquire()
        render(key,camera(json.loads(args.job.read_text())))
        if jobs[key]['state']=='error':
            sys.exit(jobs[key]['error'])
    else:
        with ThreadingHTTPServer(('127.0.0.1',PORT),Handler) as server:
            print(f'本机渲染已就绪 · {output} · Ctrl+C 结束服务',flush=True)
            server.serve_forever()
