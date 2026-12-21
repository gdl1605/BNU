"""A local view of BNU work. Team claims are GitHub Issues, local cards stay in output/."""
import argparse
from base64 import b64encode
from datetime import datetime
import getpass
import json
import os
import subprocess

import yaml
from projects import local_project
from build import triangle_budget
from ship import GitHub, ROOT, git

OUT = ROOT / 'output'
LOCAL = OUT / 'claims'
PREFIX = '[BNU] '
FIELDS = dict(project='项目', module='模块', place='部位', task='任务', agent='Agent', branch='分支')


def timestamp():
    return datetime.now().astimezone().isoformat(timespec='seconds')


def local_cards():
    return {p.stem: json.loads(p.read_text(encoding='utf-8')) for p in sorted(LOCAL.glob('*.json'))}


def save(card):
    LOCAL.mkdir(parents=True, exist_ok=True)
    (LOCAL / (card['id'] + '.json')).write_text(
        json.dumps(card, ensure_ascii=False, indent=2), encoding='utf-8')


def issue_body(card):
    return '\n'.join(f'- {label} · {card.get(key, "main")}' for key, label in FIELDS.items())


def read_issue(issue):
    if 'pull_request' in issue or not issue['title'].startswith(PREFIX):
        return
    fields = {label: key for key, label in FIELDS.items()}
    card = {}
    for line in (issue['body'] or '').splitlines():
        label, _, value = line.removeprefix('- ').partition(' · ')
        if label in fields:
            card[fields[label]] = value
    if not card.get('module'):
        return
    people = issue.get('assignees') or [issue['user']]
    return dict(card, id='#'+str(issue['number']), user=', '.join(a['login'] for a in people),
                status=issue['state'], url=issue['html_url'], time=issue['updated_at'])


def team_cards(hub, project):
    pages = hub.api('issues?state=all&per_page=100&sort=updated', '--paginate', '--slurp')
    return [card for page in pages for issue in page if (card := read_issue(issue))
            and card.get('project', 'main') == project]


def module_data():
    manifest = yaml.safe_load((ROOT / 'campus/manifest.yaml').read_text(encoding='utf-8'))
    limits = json.loads((ROOT / 'campus/triangle-limits.json').read_text(encoding='utf-8'))
    scene = ROOT / 'dist/scene.json'
    metrics = {}
    if scene.exists():
        metrics = {m['id']: m for m in json.loads(scene.read_bytes())['modules']}
    modules = {}
    for key, mod in manifest['modules'].items():
        item = dict(name=mod['name'], position=mod['position'], triangleLimit=limits.get(key))
        if key in metrics:
            item['triangles'] = metrics[key]['triangles']
            item.update(triangle_budget(item['triangles'], limits.get(key)))
        image = OUT/'review'/(key.replace('/', '-')+'-angle.png')
        if image.is_file():
            item['image'] = 'data:image/png;base64,'+b64encode(image.read_bytes()).decode()
        modules[key] = item
    return modules


def render(cards, repo):
    modules = module_data()
    places = json.loads((ROOT/'reference/v2/places.json').read_bytes())
    for ref, title, *_ in places:
        modules['v2/'+ref] = dict(name=title+' · '+ref)
    for card in cards:
        modules.setdefault(card['module'], dict(name=card['module']))
    data = dict(modules=modules, cards=cards, repo=repo, places=places, time=timestamp())
    template = (ROOT / 'tools/board.html').read_text(encoding='utf-8')
    payload = json.dumps(data, ensure_ascii=False).replace('<', r'\u003c')
    OUT.mkdir(exist_ok=True)
    (OUT/'board.html').write_text(template.replace('__DATA__', payload), encoding='utf-8')
    for card in cards:
        print(card['id'], card['status'], modules[card['module']]['name'], card['module'], card.get('place',''), card['user'],
              card.get('agent',''), card.get('task',''), card.get('url',''))
    print('已生成', OUT/'board.html', '·', repo or '本机记录')


def main():
    os.chdir(ROOT)
    p = argparse.ArgumentParser(description='刷新看板。claim --share 直接共享，claim 单独使用时登记本机。')
    sub = p.add_subparsers(dest='command')
    create = sub.add_parser('claim', help='登记本机认领')
    create.add_argument('module', help='模块路径，如 buildings/library')
    create.add_argument('place', help='空间范围，如南立面二层')
    create.add_argument('task', help='具体任务')
    create.add_argument('--agent', required=True, help='执行 Agent，如 Codex 或 Claude')
    create.add_argument('--share', action='store_true', help='立即发布到公开的 GitHub Issues')
    for op, help_text in [('publish','将本机认领发布为 GitHub Issue'), ('done','结束本机记录')]:
        sub.add_parser(op, help=help_text).add_argument('id')
    args = p.parse_args()
    published = None
    project = local_project()
    local = {k: c for k, c in local_cards().items() if c.get('project', 'main') == project}
    print('看板项目', project)
    if args.command == 'claim':
        name = subprocess.run(['git','config','user.name'], text=True, capture_output=True).stdout.strip()
        cid = datetime.now().strftime('%y%m%d-%H%M%S-%f')
        card = dict(id=cid, project=project, module=args.module, place=args.place, task=args.task, agent=args.agent,
                    user=name or getpass.getuser(), branch=git('branch','--show-current'),
                    status='open', time=timestamp())
        save(card)
        local[cid] = card
        print('本机认领', cid)
        if args.share:
            args.command, args.id = 'publish', cid
    if args.command in ('publish', 'done'):
        if args.id not in local:
            raise SystemExit('此操作使用看板中本机卡片的编号。')
        card = local[args.id]
        if card.get('url'):
            print('该卡片已交给 GitHub 管理', card['url'])
        elif args.command == 'done':
            card.update(status='closed', time=timestamp())
            save(card)
        elif card['status'] == 'open':
            hub = GitHub()
            title = PREFIX + (f'[{project}] ' if project != 'main' else '') + card['module'] + ' · ' + card['place'] + ' · ' + card['task']
            login = subprocess.check_output(['gh','api','user','--jq','.login'], text=True).strip()
            current = team_cards(hub, project)
            key = (card['module'], card['place'])
            for other in current:
                if other['status'] != 'open' or (other['module'], other.get('place')) != key:
                    continue
                if other['user'] == login and other.get('branch') == card['branch'] and other.get('task') == card['task']:
                    card['url'] = other['url']
                    break
                print('同一部位已有任务', other['user'], other['url'], other.get('task',''))
            if not card.get('url'):
                card['url'] = hub.gh('issue', 'create', '--assignee', '@me', '--title', title,
                                     '--body', issue_body(card))
            save(card)
            print('共享认领', card['url'])
            published = int(card['url'].rsplit('/',1)[-1])
            print('提交并合并时使用 bash tools/ship.sh --issue', published)
    hub = GitHub() if 'origin' in git('remote').splitlines() else None
    cards = team_cards(hub, project) if hub else []
    # The issue listing can lag the create response. Read that issue directly when needed.
    if published and not any(c['id'] == f'#{published}' for c in cards):
        cards.append(read_issue(hub.api(f'issues/{published}')))
    cards.extend(c for c in local.values() if not c.get('url'))
    cards.sort(key=lambda c: c['time'], reverse=True)
    render(cards, hub.repo if hub else None)


if __name__ == '__main__':
    main()
