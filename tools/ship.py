"""BNU GitHub delivery: local work, pull request, merge and independent publication receipt."""
import argparse
from datetime import datetime
import json
import os
import re
import subprocess
import sys
from time import sleep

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


def plan():
    print(git('status', '--short', '--branch'))
    if not present('HEAD'):
        print('首次初始化 · 先创建 main 的第一笔提交，接入步骤见 docs/上线.md')
        return
    base = 'origin/main' if present('origin/main') else 'main'
    if present(base):
        paths = between(git('merge-base', base, 'HEAD'))
        owner, patterns = policy(base)
        reserved = set(maintenance(paths, patterns))
        print(f'{base} 到当前提交共 {len(paths)} 个改动路径')
        for name in paths:
            print(f'维护人 @{owner}' if name in reserved else '成员协作', name)
        print('网站发布' if any(map(affects_site, paths)) else '仅 Git 合并')
    print('只推送当前分支已提交的内容，工作区改动保留在本地。')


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
        fields = ('number,url,baseRefName,headRefOid,state,isDraft,reviewDecision,mergeCommit,'
                  'mergeable,mergeStateStatus,statusCheckRollup')
        pr = json.loads(self.gh('pr', 'view', str(number), '--json', fields))
        if pr['baseRefName'] != 'main':
            raise SystemExit(f"PR #{number} 的目标分支为 {pr['baseRefName']}，校园发布目标为 main")
        return pr

    def pr_paths(self, number):
        pages = self.api(f'pulls/{number}/files?per_page=100', '--paginate', '--slurp')
        return {f[key] for page in pages for f in page
                for key in ('filename', 'previous_filename') if key in f}

    def open_pr(self, body, issue):
        branch = git('branch', '--show-current')
        if not branch or branch == 'main':
            raise SystemExit('交付使用个人工作分支，例如 git switch --no-track -c work/用户名 origin/main')
        head = git('rev-parse', 'HEAD')
        git('fetch', '-q', 'origin', 'refs/heads/main:refs/remotes/origin/main')
        base = git('merge-base', 'origin/main', head)
        paths = between(base, head)
        if not paths:
            raise SystemExit('当前提交与主线的共同起点相同，先提交这次改动。')
        require_authority(paths, 'origin/main')
        if git('status', '--porcelain'):
            print('工作区另有改动。本地预览包含工作区，推送和 CI 只取提交', head)
        if any(map(affects_site, paths)):
            subprocess.run([sys.executable, '-B', 'tools/build.py', '--preview', '--base', base], check=True)
        subprocess.run(['git', 'push', 'origin', f'{head}:refs/heads/{branch}'], check=True)
        owner = self.repo.split('/')[0]
        opened = self.api('pulls', '-X', 'GET', '-f', 'state=open', '-f', 'base=main',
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
            msg = self.gh('pr', 'create', '--base', 'main', '--head', branch, *opts)
            number = int(msg.rstrip('/').rsplit('/', 1)[-1])
        pr = self.pr(number)
        print('PR', pr['url'], '· HEAD', pr['headRefOid'])
        if pr['headRefOid'] != head:
            raise SystemExit('PR 已出现另一笔提交，按当前版本继续审查。')
        return pr

    def merge(self, pr, expected):
        number = pr['number']
        if pr['state'] != 'OPEN':
            return pr
        # The main branch owns the policy. A PR can change both its files and its local copy of it.
        git('fetch', '-q', 'origin', 'refs/heads/main:refs/remotes/origin/main')
        owner_change = require_authority(self.pr_paths(number), 'origin/main')
        # A newly created PR can precede registration of its check. Follow the actual
        # PR while GitHub computes its mergeability; keep all writes outside this loop.
        while pr['state'] == 'OPEN':
            if pr['headRefOid'] != expected:
                raise SystemExit(f"审查版本 {expected}，当前版本 {pr['headRefOid']}。")
            if pr['isDraft'] or pr['reviewDecision'] == 'CHANGES_REQUESTED' \
                    or (pr['reviewDecision'] == 'REVIEW_REQUIRED' and not owner_change) \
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
        status = self.api(f'compare/{sha}...main?per_page=1')['status']
        print('主线合并提交', sha, '· main', status)
        if status not in ('identical', 'ahead'):
            return False
        if not any(map(affects_site, self.pr_paths(number))):
            print('MERGED · 仅 Git 合并')
            return True
        while True:
            runs = json.loads(self.gh('run','list','--workflow','deploy.yml','--branch','main',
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
        url = os.environ.get('BNU_SITE_URL')
        if not url:
            try:
                url = self.gh('variable','get','BNU_SITE_URL')
            except subprocess.CalledProcessError:
                print('站点地址需要由仓库变量或当前终端的 BNU_SITE_URL 提供。')
                return False
        published = any(j['name'] == 'deploy' and j['conclusion'] == 'success' for j in jobs)
        previous = None
        while True:
            actual = inspect_site(url, sha)
            if actual == sha:
                return True
            if actual != previous and re.fullmatch('[a-f0-9]{40}', actual):
                relation = self.api(f'compare/{sha}...{actual}?per_page=1')['status']
                if relation == 'ahead':
                    print('SUPERSEDED · 线上已有后续提交，本次合并位于其历史中')
                    return True
            if not (wait and published):
                print('本次合并', sha, '· 当前线上', actual)
                return False
            previous = actual
            print('静态包已推送，等待生产机同步。Ctrl+C 后可用 --status', number, '查询。')
            sleep(8)


def main():
    os.chdir(ROOT)
    p = argparse.ArgumentParser(description='推送工作分支，创建或复用 PR，等待 campus-check 通过后自动合并并跟踪发布')
    mode = p.add_mutually_exclusive_group()
    mode.add_argument('--plan', action='store_true', help='只读本地 Git 差异和部署范围')
    mode.add_argument('--merge', type=int, metavar='N', help='仅合并已有 PR 并跟踪结果')
    mode.add_argument('--status', type=int, metavar='N', help='只读查询 PR 和线上生效状态')
    p.add_argument('--head', help='指定本次审查过的完整 PR 提交号，与 --merge 同用')
    p.add_argument('--body-file', help='新 PR 的正文文件')
    p.add_argument('--issue', type=int, metavar='N', help='将本分支的 PR 关联到认领 Issue，合并后关闭')
    args = p.parse_args()
    if args.head and args.merge is None:
        p.error('--head 与 --merge 同用')
    if args.issue is not None and (args.plan or args.status is not None or args.merge is not None or args.issue < 1):
        p.error('--issue 使用正整数，搭配当前分支的一键交付')
    if args.plan:
        plan()
        return
    gh = GitHub()
    if args.status is not None:
        gh.receipt(gh.pr(args.status), False)
        return
    pr = gh.pr(args.merge) if args.merge is not None else gh.open_pr(args.body_file, args.issue)
    pr = gh.merge(pr, args.head or pr['headRefOid'])
    if args.issue and pr['state'] == 'MERGED':
        # GitHub owns issue state. The local HTML is only a readback of that state.
        subprocess.run([sys.executable, '-B', 'tools/board.py'])
    if not gh.receipt(pr, True):
        raise SystemExit(2)


if __name__ == '__main__':
    try:
        main()
    except subprocess.CalledProcessError as error:
        if error.stdout:
            print(error.stdout.strip(), file=sys.stderr)
        raise SystemExit(error.returncode) from None
