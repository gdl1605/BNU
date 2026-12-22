"""BNU GitHub delivery: local work, pull request, merge and independent publication receipt."""
import argparse
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory, mkdtemp
from time import sleep
from urllib.error import HTTPError
from urllib.parse import quote, urlsplit
from urllib.request import Request, urlopen
from uuid import uuid4

import projects as routes
from access import maintenance, policy, require_authority
from changes import ROOT, affects_site, between
from check_effect import inspect_site


def run(*cmd):
    return subprocess.check_output(cmd, text=True, encoding='utf-8', cwd=ROOT).strip()


def git(*args):
    return run('git', *args)


def present(ref):
    return subprocess.run(['git', 'rev-parse', '--verify', '-q', ref],
                          stdout=subprocess.DEVNULL, cwd=ROOT).returncode == 0


def demo():
    from functools import partial
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

    subprocess.run([sys.executable, '-B', 'tools/build.py'], check=True)
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT / 'dist'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        print(f'本机 Demo · http://127.0.0.1:{server.server_port}/ · Ctrl+C 结束预览')
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


def plan():
    print(git('status', '--short', '--branch'))
    if not present('HEAD'):
        print('首次初始化 · 先创建 main 的第一笔提交，接入步骤见 docs/上线.md')
        return
    registry = routes.registry('origin/main' if present('origin/main') else None)
    project = routes.binding(registry, git('branch', '--show-current'))
    base = project.ref if present(project.ref) else project.branch
    print(f'{project.title} · {project.branch} → {project.site} · /{project.path}')
    if present(base):
        paths = between(git('merge-base', base, 'HEAD'))
        owner, patterns = policy(base)
        reserved = set(maintenance(paths, patterns))
        print(f'{base} 到当前提交共 {len(paths)} 个改动路径')
        for name in paths:
            print(f'维护人 @{owner}' if name in reserved else '成员协作', name)
        print('网站发布' if any(map(affects_site, paths)) else '仅 Git 合并')
    print('只推送当前分支已提交的内容，工作区改动保留在本地。')


def online_release(url, project):
    req = Request(url.rstrip('/') + '/release.json', headers={'Cache-Control': 'no-cache'})
    with urlopen(req) as response:
        release = json.load(response)
    if release['project'] != project:
        raise ValueError(f'站点返回的项目与 {project} 有差异')
    china = timezone(timedelta(hours=8))
    date = datetime.fromisoformat(release['publishedAt']).astimezone(china).strftime('%Y-%m-%d %H:%M')
    return f"v{release['version']}", date


def with_project_link(readme, project, url, repo, release):
    before, start, rest = readme.partition('<!-- bnu:online-projects -->\n\n')
    table, end, after = rest.partition('\n\n<!-- /bnu:online-projects -->')
    if not start or not end:
        raise ValueError('主线 README 缺少在线入口表标记')
    title = project.title.replace('\n', ' ').replace('|', r'\|')
    address = urlsplit(url)
    branch_url = f'https://github.com/{repo}/tree/{project.branch}'
    branch_link = f'[`{project.branch}`]({branch_url})'
    version, published = release
    row = f'| {title} | [{address.netloc}{address.path}]({url}) | `{version}` | {published} | {branch_link} |'
    lines = []
    found = False
    for line in table.splitlines():
        if line.endswith(f' | {branch_link} |'):
            if not found:
                lines.append(row)
                found = True
        else:
            lines.append(line)
    if not found:
        lines.append(row)
    return before + start + '\n'.join(lines) + end + after


class GitHub:
    def __init__(self):
        if 'origin' not in git('remote').splitlines():
            raise SystemExit('接入 GitHub 后即可使用发布功能，首次配置见 docs/上线.md。')
        remote = git('remote', 'get-url', '--push', 'origin')
        match = re.fullmatch(r'(?:git@github\.com:|ssh://git@github\.com/|https://github\.com/)'
                             r'([\w.-]+/[\w.-]+?)(?:\.git)?/?', remote)
        if not match:
            raise SystemExit('origin 需要使用 GitHub 的 SSH 或 HTTPS 仓库地址')
        self.repo = match[1]

    def gh(self, *args):
        return run('gh', *args, '--repo', self.repo)

    def api(self, path, *args):
        return json.loads(run('gh', 'api', f'repos/{self.repo}/{path}', *args))

    def pr(self, number):
        fields = ('number,url,author,isCrossRepository,baseRefName,baseRefOid,headRefName,headRefOid,'
                  'state,isDraft,reviewDecision,mergeCommit,mergeable,mergeStateStatus,statusCheckRollup')
        pr = json.loads(self.gh('pr', 'view', str(number), '--json', fields))
        if pr['isCrossRepository'] and not pr['headRefName'].startswith('task/'):
            routes.target(routes.registry(), pr['baseRefName'])
        else:
            routes.work(routes.registry(), pr['headRefName'], pr['baseRefName'])
        return pr

    def pr_paths(self, number):
        pages = self.api(f'pulls/{number}/files?per_page=100', '--paginate', '--slurp')
        return {f[key] for page in pages for f in page
                for key in ('filename', 'previous_filename') if key in f}

    def site_url(self, project, canonical=False):
        base = None if canonical else os.environ.get('BNU_SITE_URL')
        if not base:
            base = self.gh('variable', 'get', 'BNU_SITE_URL')
        return base.rstrip('/') + '/' + project.path

    def sync_readme(self, project, verified_url=None):
        routes.fetch('main')
        project = routes.lookup(routes.registry(), project.key)
        url = self.site_url(project, canonical=True)
        if verified_url != url:
            actual = inspect_site(url, project=project.key)
            if project.key != 'main':
                routes.fetch(project.branch)
                base = git('merge-base', 'origin/main', actual)
                if not any(map(affects_site, between(base, actual))):
                    raise SystemExit(f'{project.key} 当前是建项时继承的校园模板，正式入口等待项目内容发布。')
        release = online_release(url, project.key)
        readme = git('show', 'origin/main:README.md')
        if with_project_link(readme, project, url, self.repo, release) == readme:
            print('README · 已是线上版本', url)
            return

        # The project worktree may contain work from another owner or uncommitted files.
        with TemporaryDirectory(prefix='bnu-readme-') as temp:
            worktree = Path(temp) / 'repo'
            git('worktree', 'add', '--detach', str(worktree), 'origin/main')
            try:
                def in_main(*args):
                    subprocess.run(args, cwd=worktree, check=True)

                name = f'link-{project.key}-{uuid4().hex[:8]}'
                in_main('bash', 'tools/ship.sh', '--start', 'main', name)
                path = worktree / 'README.md'
                original = path.read_text(encoding='utf-8')
                updated = with_project_link(original, project, url, self.repo, release)
                if updated == original:
                    print('README · 正式入口已登记', url)
                    return
                path.write_text(updated, encoding='utf-8')
                in_main('git', 'commit', '-m', f'更新 README 线上版本：{project.key}', '--', 'README.md')
                in_main('bash', 'tools/ship.sh')
            finally:
                git('worktree', 'remove', '--force', str(worktree))

    def open_pr(self, body, issue):
        branch = git('branch', '--show-current')
        projects = routes.registry()
        project = routes.work(projects, branch)
        if project.key != 'main':
            routes.fetch(project.branch)
        elif git('merge-base', 'origin/main', 'HEAD') != git('rev-parse', 'origin/main'):
            subprocess.run(['git', 'merge', '--no-edit', 'origin/main'], check=True)
        head = git('rev-parse', 'HEAD')
        base = git('merge-base', project.ref, head)
        paths = between(base, head)
        print(f'{branch} → {project.branch} · {project.site}')
        if not paths:
            raise SystemExit('当前提交与归属分支的共同起点相同，先提交这次改动。')
        require_authority(paths, project.ref)
        # Older project branches can still send a four-column row or an Actions number.
        link_task = re.fullmatch(r'task/main/link-(.+)-[a-f0-9]{8}', branch)
        if link_task and paths == ['README.md'] and link_task[1] in projects:
            linked = projects[link_task[1]]
            original = (ROOT / 'README.md').read_text(encoding='utf-8')
            branch_link = f'[`{linked.branch}`](https://github.com/{self.repo}/tree/{linked.branch})'
            legacy = rf' \| `(?:{re.escape(linked.key)}|#\d+\.\d+)` \| '
            if any(line.endswith(f' | {branch_link} |') and re.search(legacy, line)
                   for line in original.splitlines()):
                url = self.site_url(linked, canonical=True)
                updated = with_project_link(original, linked, url, self.repo, online_release(url, linked.key))
                if updated.rstrip('\n') == git('show', f'{base}:README.md'):
                    print('README · 已是线上版本', url)
                    return None
                (ROOT / 'README.md').write_text(updated, encoding='utf-8')
                git('commit', '--amend', '--no-edit', '--', 'README.md')
                head = git('rev-parse', 'HEAD')
        if git('status', '--porcelain'):
            print('工作区另有改动。本地预览包含工作区，推送和 CI 只取提交', head)
        if any(path != routes.FILE and affects_site(path) for path in paths):
            subprocess.run([sys.executable, '-B', 'tools/build.py', '--preview', '--base', base], check=True)
        subprocess.run(['git', 'push', 'origin', f'{head}:refs/heads/{branch}'], check=True)
        owner = self.repo.split('/')[0]
        opened = self.api('pulls', '-X', 'GET', '-f', 'state=open', '-f', f'base={project.branch}',
                          '-f', f'head={owner}:{branch}')
        if opened:
            number = opened[0]['number']
            if issue:
                original = opened[0].get('body') or ''
                if not re.search(rf'(?im)\b(?:close[sd]?|fix(?:es|ed)?|resolve[sd]?)\s+#{issue}\b', original):
                    self.api(f'pulls/{number}', '-X', 'PATCH', '-f',
                             'body=' + original.rstrip() + f'\n\nCloses #{issue}')
        else:
            opts = ['--fill']
            if issue:
                if body:
                    with open(body, encoding='utf-8') as f:
                        description = f.read().rstrip()
                else:
                    description = git('log', '-1', '--format=%s%n%b')
                opts += ['--body', description + f'\n\nCloses #{issue}']
            elif body:
                opts += ['--body-file', body]
            msg = self.gh('pr', 'create', '--base', project.branch, '--head', branch, *opts)
            number = int(msg.rstrip('/').rsplit('/', 1)[-1])
        pr = self.pr(number)
        print('PR', pr['url'], '· HEAD', pr['headRefOid'])
        if pr['headRefOid'] != head:
            raise SystemExit('PR 已出现另一笔提交，按当前版本继续审查。')
        return pr

    def can_merge(self, pr, projects, actor):
        project = routes.target(projects, pr['baseRefName'])
        actor = actor.casefold()
        if actor in (project.owner.casefold(), projects['main'].owner.casefold()):
            return True
        if (project.key != 'main' or pr['isCrossRepository']
                or pr['author']['login'].casefold() != actor):
            return False

        # Creators also ship two generated changes to main. Match the actual diff.
        register = re.fullmatch(r'task/main/register-(.+)', pr['headRefName'])
        link = re.fullmatch(r'task/main/link-(.+)-[a-f0-9]{8}', pr['headRefName'])
        if not (register or link):
            return False
        head = pr['headRefOid']
        base = git('merge-base', pr['baseRefOid'], head)
        paths = between(base, head)
        if register and paths == [routes.FILE]:
            key = register[1]
            before, after = routes.registry(base), routes.registry(head)
            return (key not in before and key in after and after[key].owner.casefold() == actor
                    and after == {**before, key: after[key]})
        if link and paths == ['README.md']:
            linked = projects.get(link[1])
            if linked and linked.owner.casefold() == actor:
                url = self.site_url(linked, canonical=True)
                original = git('show', f'{base}:README.md')
                updated = with_project_link(original, linked, url, self.repo, online_release(url, linked.key))
                return git('show', f'{head}:README.md') == updated
        return False

    def merge(self, pr, expected):
        number = pr['number']
        if pr['state'] != 'OPEN':
            return pr
        projects = routes.registry()
        project = routes.target(projects, pr['baseRefName'])
        local = routes.binding(projects, git('branch','--show-current'))
        if local.key != project.key:
            raise SystemExit(f'请从 {project.branch} 或其任务分支使用该项目的 ship 续合')
        # Reviewers and PR authors can be different people.
        if not self.can_merge(pr, projects, run('gh', 'api', 'user', '--jq', '.login')):
            print(f"PR 已提交 · 等待 @{project.owner} 审核合并 · {pr['url']} · HEAD {pr['headRefOid']}")
            return None
        routes.fetch(project.branch)
        # A newly created PR can precede registration of its check. Follow the actual
        # PR while GitHub computes its mergeability; keep all writes outside this loop.
        while pr['state'] == 'OPEN':
            if pr['baseRefName'] != project.branch:
                raise SystemExit('PR 已切换归属分支')
            if pr['headRefOid'] != expected:
                raise SystemExit(f"审查版本 {expected}，当前版本 {pr['headRefOid']}。")
            if pr['isDraft'] or pr['reviewDecision'] in ('CHANGES_REQUESTED', 'REVIEW_REQUIRED') \
                    or pr['mergeable'] == 'CONFLICTING' or pr['mergeStateStatus'] == 'BEHIND':
                print('PR 等待处理', pr['url'], pr['reviewDecision'], pr['mergeStateStatus'])
                return pr
            checks = pr['statusCheckRollup']
            campus = next((c for c in checks if c.get('name') == 'campus-check'), None)
            if campus and campus.get('status') == 'COMPLETED':
                if campus.get('conclusion') != 'SUCCESS':
                    print('campus-check', campus.get('conclusion'), campus.get('detailsUrl'))
                    return pr
                break
            if not campus:
                workflow = self.api('actions/workflows/pr.yml')
                if workflow['state'] != 'active':
                    print('Campus PR', workflow['state'], workflow['html_url'])
                    return pr
                runs = json.loads(self.gh('run','list','--workflow','pr.yml','--commit',expected,
                                          '--json','status,conclusion,url'))
                if runs and runs[0]['status'] in ('completed','action_required','waiting'):
                    print('Campus PR', runs[0])
                    # The check may have registered since the first PR snapshot.
                    pr = self.pr(number)
                    if any(c.get('name') == 'campus-check' for c in pr['statusCheckRollup']):
                        continue
                    return pr
            print('等待 campus-check', pr['url'], (campus or {}).get('status','REGISTERING'))
            sleep(5)
            pr = self.pr(number)
        if pr['state'] != 'OPEN':
            return pr
        if any(c.get('status') in ('QUEUED','IN_PROGRESS','PENDING','WAITING') for c in checks):
            subprocess.run(['gh','pr','checks',str(number),'--repo',self.repo,'--required','--watch'])
        try:
            result = self.api(f'pulls/{number}/merge', '-X','PUT','-f',f'sha={expected}',
                              '-f','merge_method=merge')
            print('GitHub', result.get('message', ''), result.get('sha', ''))
        except subprocess.CalledProcessError:
            latest = self.pr(number)
            if latest['state'] != 'MERGED':
                print('合并状态', latest['mergeStateStatus'], latest['reviewDecision'], latest['url'])
                subprocess.run(['gh','pr','checks',str(number),'--repo',self.repo])
                raise
        return self.pr(number)

    def receipt(self, pr, wait):
        number = pr['number']
        print(f"#{number} {pr['state']} · {pr['url']}")
        if pr['state'] != 'MERGED':
            print('HEAD', pr['headRefOid'], '·', pr['mergeStateStatus'], pr['reviewDecision'])
            for check in pr['statusCheckRollup']:
                print(check.get('name') or check.get('context'),
                      check.get('conclusion') or check.get('status') or check.get('state'))
            return False
        sha = pr['mergeCommit']['oid']
        project = routes.target(routes.registry(), pr['baseRefName'])
        status = self.api(f'compare/{sha}...{quote(project.branch, safe="")}?per_page=1')['status']
        print('归属分支', project.branch, '· 合并提交', sha, status)
        if status not in ('identical', 'ahead'):
            return False
        if not any(map(affects_site, self.pr_paths(number))):
            print('MERGED · 仅 Git 合并')
            return True
        return self.publication(project, sha, wait)

    def publication(self, project, sha, wait):
        while True:
            runs = json.loads(self.gh('run','list','--workflow','deploy.yml','--branch',project.branch,
                                      '--commit',sha,'--json','databaseId,status,conclusion,url'))
            if runs:
                break
            config = self.api('actions/workflows/deploy.yml')
            print('PENDING · Campus release', config['state'], config['html_url'])
            if not wait or config['state'] != 'active':
                return False
            sleep(5)
        workflow = runs[0]
        print('Actions', workflow['url'], workflow['status'], workflow['conclusion'])
        if workflow['status'] in ('queued', 'in_progress', 'requested', 'pending') and wait:
            subprocess.run(['gh','run','watch',str(workflow['databaseId']),'--compact','--repo',self.repo])
        jobs = self.api(f"actions/runs/{workflow['databaseId']}/jobs")['jobs']
        for job in jobs:
            duration = ''
            if job['started_at'] and job['completed_at']:
                elapsed = datetime.fromisoformat(job['completed_at']) - datetime.fromisoformat(job['started_at'])
                duration = f'{elapsed.total_seconds():.0f} s'
            print(job['name'], job.get('conclusion') or job['status'], duration)
        try:
            url = self.site_url(project)
        except subprocess.CalledProcessError:
            print('站点地址需要由仓库变量或当前终端的 BNU_SITE_URL 提供。')
            return False
        print('成品分支', project.site, '· 站点', url)
        published = any(j['name'] == 'deploy' and j['conclusion'] == 'success' for j in jobs)
        previous = None
        while True:
            try:
                actual = inspect_site(url, sha, project.key)
            except HTTPError as exc:
                if exc.code != 404 or project.key == 'main':
                    raise
                print('项目入口等待服务器首次同步', url)
                if not (wait and published):
                    return False
                sleep(8)
                continue
            if actual == sha:
                break
            if actual != previous and re.fullmatch('[a-f0-9]{40}', actual):
                relation = self.api(f'compare/{sha}...{actual}?per_page=1')['status']
                if relation == 'ahead':
                    print('SUPERSEDED · 线上已有后续提交，本次合并位于其历史中')
                    break
            if not (wait and published):
                print('本次合并', sha, '· 当前线上', actual)
                return False
            previous = actual
            print('静态包已推送，等待生产机同步。')
            sleep(8)
        if wait:
            self.sync_readme(project, verified_url=url)
        return True


def initialize(key):
    project = routes.lookup(routes.registry(), key)
    routes.initialize(project)
    print('项目分支已创建。首次交付站点内容后发布并同步 README。')


def archive_local_files(primary, number):
    # Git removes ignored files even without --force. Keep local results, including
    # output/claims, renders, ignored Blender sources and Unity builds.
    generated = ['dist', '.venv', 'node_modules', '.cache/modules', '.cache/uv']
    for unity in ('unity', 'Unity/Midnight'):
        generated.extend(f'{unity}/{folder}' for folder in ('Library', 'Temp', 'obj'))
    files = subprocess.check_output([
        'git', 'ls-files', '--others', '--ignored', '--exclude-standard', '-z', '--', '.',
        *(':(exclude,top,icase)' + path for path in generated),
        ':(exclude,glob)**/__pycache__/**', ':(exclude,glob)**/.DS_Store',
    ], cwd=ROOT)
    if not files:
        return
    folder = primary / 'output' / datetime.now().strftime('工作树归档-%Y%m%d')
    folder.mkdir(parents=True, exist_ok=True)
    archive = Path(mkdtemp(prefix=f'pr-{number}-', dir=folder))
    for name in files.rstrip(b'\0').split(b'\0'):
        relative = Path(os.fsdecode(name))
        target = archive / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / relative, target, follow_symlinks=False)
    print('本地成果已归档', archive)


def recycle_worktree(pr):
    first = git('worktree', 'list', '--porcelain', '-z').partition('\0')[0]
    primary = Path(first.removeprefix('worktree ')).resolve()
    branch = git('branch', '--show-current')
    if ROOT == primary or not branch.startswith('task/'):
        print('保留主目录或长期分支', ROOT)
        return
    if (pr['isCrossRepository'] or branch != pr['headRefName']
            or git('rev-parse', 'HEAD') != pr['headRefOid']):
        print('当前目录与已交付的任务或版本有差异，保留', ROOT)
        return
    if git('status', '--porcelain', '--untracked-files=normal'):
        print('工作区还有改动或新文件，保留', ROOT)
        return
    archive_local_files(primary, pr['number'])
    os.chdir(primary)
    subprocess.run(['git', 'worktree', 'remove', str(ROOT)], check=True)
    print('已回收临时工作树', ROOT, '· 保留本地分支', branch)


def main():
    os.chdir(ROOT)
    p = argparse.ArgumentParser(description='创建或复用 PR，交给对应负责人合并。负责人运行时等待 campus-check 通过并跟踪发布')
    mode = p.add_mutually_exclusive_group()
    mode.add_argument('--list', action='store_true', help='列出已登记项目和发布地址')
    mode.add_argument('--start', nargs=2, metavar=('ID','TASK'), help='从指定归属分支创建全新任务分支')
    mode.add_argument('--create', nargs=2, metavar=('ID','TITLE'), help='以当前 GitHub 账号登记并初始化新玩法')
    mode.add_argument('--register', nargs=3, metavar=('ID','TITLE','OWNER'),
                      help='从 main 创建注册任务，写入项目编号、标题与负责人')
    mode.add_argument('--init', metavar='ID', help='在注册合入后首次建立并推送项目归属分支')
    mode.add_argument('--sync-readme', metavar='ID', help='核对现有正式入口并同步到 main 的 README')
    mode.add_argument('--demo', action='store_true', help='构建当前工作区并在本机启动 Demo')
    mode.add_argument('--plan', action='store_true', help='只读本地 Git 差异和部署范围')
    mode.add_argument('--merge', type=int, metavar='N', help='仅合并已有 PR 并跟踪结果')
    mode.add_argument('--status', type=int, metavar='N', help='只读查询 PR 和线上生效状态')
    p.add_argument('--head', help='指定本次审查过的完整 PR 提交号，与 --merge 同用')
    p.add_argument('--body-file', help='新 PR 的正文文件')
    p.add_argument('--recycle-worktree', action='store_true',
                   help='交付成功后归档本地成果，回收本次临时任务工作树并保留分支')
    p.add_argument('--issue', type=int, metavar='N', help='将本分支的 PR 关联到认领 Issue，合并后关闭')
    args = p.parse_args()
    if args.issue is not None and (args.start or args.create or args.register or args.init or args.sync_readme or args.list):
        p.error('--issue 用于交付已完成的任务')
    if args.head and args.merge is None:
        p.error('--head 与 --merge 同用')
    if args.issue is not None and (args.demo or args.plan or args.status is not None or args.merge is not None or args.issue < 1):
        p.error('--issue 使用正整数，搭配当前分支的一键交付')
    if args.demo:
        demo()
        return
    if args.plan:
        plan()
        return
    routes.fetch('main')
    if args.list:
        for item in routes.registry().values():
            print(item.key, item.title, '@'+item.owner, item.branch, '→', item.site, item.path or './')
        return
    if args.register:
        return routes.register(*args.register)
    if args.start:
        return routes.start(routes.lookup(routes.registry(), args.start[0]), args.start[1])
    gh = GitHub()
    if args.create:
        key, title = args.create
        routes.register(key, title)
        git('commit', '-m', f'登记玩法：{key}', '--', routes.FILE)
        pr = gh.open_pr(args.body_file, None)
        pr = gh.merge(pr, pr['headRefOid'])
        if pr is None:
            return
        print(f"玩法登记 · {pr['state']} · {pr['url']}")
        if pr['state'] != 'MERGED':
            raise SystemExit(2)
        routes.fetch('main')
        return initialize(key)
    if args.init:
        return initialize(args.init)
    if args.sync_readme:
        return gh.sync_readme(routes.lookup(routes.registry(), args.sync_readme))
    if args.status is not None:
        gh.receipt(gh.pr(args.status), False)
        return
    pr = gh.pr(args.merge) if args.merge is not None else gh.open_pr(args.body_file, args.issue)
    if pr is None:
        return
    pr = gh.merge(pr, args.head or pr['headRefOid'])
    if pr is None:
        return
    if args.issue and pr['state'] == 'MERGED':
        # GitHub automatically closes linked tasks only on its default branch.
        if pr['baseRefName'] != 'main':
            gh.gh('issue', 'close', str(args.issue))
        subprocess.run([sys.executable, '-B', 'tools/board.py'])
    if not gh.receipt(pr, True):
        raise SystemExit(2)
    if args.recycle_worktree:
        try:
            recycle_worktree(pr)
        except (OSError, subprocess.CalledProcessError) as error:
            print(f'交付已完成，工作树回收遇到问题 · {ROOT} · {error}', file=sys.stderr)


if __name__ == '__main__':
    try:
        main()
    except subprocess.CalledProcessError as error:
        if error.stdout:
            print(error.stdout.strip(), file=sys.stderr)
        raise SystemExit(error.returncode) from None
