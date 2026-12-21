"""Project registry in main. Every project has its own integration and static branches."""
import argparse
from dataclasses import dataclass
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
FILE = 'projects.json'


def git(*args):
    return subprocess.check_output(['git', *args], text=True, cwd=ROOT).strip()


def login():
    return subprocess.check_output(['gh', 'api', 'user', '--jq', '.login'], text=True).strip()


def fetch(branch):
    git('fetch', '-q', 'origin', f'refs/heads/{branch}:refs/remotes/origin/{branch}')


@dataclass(frozen=True)
class Project:
    key: str
    title: str
    branch: str
    owner: str

    @property
    def ref(self):
        return 'origin/' + self.branch

    @property
    def site(self):
        return 'bnu-site' if self.key == 'main' else 'bnu-site-' + self.key

    @property
    def path(self):
        return '' if self.key == 'main' else f'p/{self.key}/'

    def task(self, name):
        return f'task/{self.key}/{name}'


def parse(rows):
    result = {}
    for key, row in rows.items():
        expected = 'main' if key == 'main' else 'project/' + key
        if not re.fullmatch('[a-z0-9][a-z0-9-]*', key) or row['branch'] != expected:
            raise SystemExit(f'项目 {key} 需要小写网址编号和归属分支 {expected}')
        if not row['title'].strip() or not re.fullmatch('[a-zA-Z0-9-]+', row['owner']):
            raise SystemExit(f'项目 {key} 需要标题与 GitHub 账号')
        result[key] = Project(key, **row)
    if 'main' not in result:
        raise SystemExit('注册表需要保留真实校园 main')
    return result


def registry(ref='origin/main'):
    if ref is None:
        return parse(json.loads((ROOT / FILE).read_text(encoding='utf-8')))
    # The first migration PR targets a version of main that predates the registry.
    if not git('ls-tree', '--name-only', ref, '--', FILE):
        return {'main': Project('main', '海淀校园', 'main', 'gdl1605')}
    return parse(json.loads(git('show', f'{ref}:{FILE}')))


def lookup(projects, key):
    if key not in projects:
        raise SystemExit(f'项目 {key} 尚待 main 注册。已注册项目：' + ', '.join(projects))
    return projects[key]


def target(projects, branch):
    for p in projects.values():
        if p.branch == branch:
            return p
    raise SystemExit(f'{branch} 不是已登记的归属分支')


def binding(projects, head):
    if head.startswith('task/'):
        _, _, suffix = head.partition('/')
        key, _, name = suffix.partition('/')
        if not name:
            raise SystemExit('任务分支格式为 task/<项目编号>/<任务名>')
        return lookup(projects, key)
    if head.startswith('project/'):
        return target(projects, head)
    if head.startswith(('bnu-site-', 'play/')) or head == 'bnu-site':
        raise SystemExit('请用 ship.sh --start 项目编号 任务名 创建工作分支')
    # Existing personal and infrastructure branches belong exclusively to the real campus.
    return projects['main']


def local_project():
    branch = git('branch', '--show-current')
    if branch.startswith(('task/', 'project/')):
        return binding(registry(), branch).key
    return 'main'


def work(projects, head, base=None):
    p = binding(projects, head)
    if not head or head == p.branch:
        raise SystemExit(f'归属分支仅接收 PR。请执行 bash tools/ship.sh --start {p.key} 任务名')
    if base is not None and base != p.branch:
        raise SystemExit(f'{head} 归属 {p.branch}，PR 实际目标为 {base}')
    return p


def start(p, task):
    if p.key != 'main':
        fetch(p.branch)
    name = p.task(task)
    git('check-ref-format', '--branch', name)
    git('switch', '--no-track', '-c', name, p.ref)
    print(f'{name} → {p.branch} · 当前目录使用该项目的 ship 和维护规则')


def register(key, title, owner=None):
    from access import check_login, policy
    account = login()
    admin, _ = policy('origin/main')
    owner = owner.lstrip('@') if owner else account
    if account.casefold() != admin.casefold():
        check_login(owner, [FILE], account)
    current = registry()
    if key in current:
        raise SystemExit(f'已登记 {key} → {current[key].branch}')
    if git('status', '--porcelain', '--', FILE):
        raise SystemExit('请先保存当前注册表改动')
    rows = json.loads(git('show', 'origin/main:' + FILE))
    rows[key] = dict(title=title, branch='project/' + key, owner=owner)
    parse(rows)
    start(current['main'], 'register-' + key)
    (ROOT / FILE).write_text(json.dumps(rows, indent=2, ensure_ascii=False)+'\n', encoding='utf-8')
    print('已写入注册表。提交 projects.json 后运行 bash tools/ship.sh，合并后用 --init ' + key + ' 建立归属分支。')


def initialize(p):
    from access import check_login, policy
    if p.key == 'main':
        raise SystemExit('main 已经存在')
    admin, _ = policy('origin/main')
    account = login()
    if account.casefold() != admin.casefold():
        check_login(p.owner, [p.branch], account)
    if git('ls-remote', '--heads', 'origin', 'refs/heads/'+p.branch):
        raise SystemExit(f'{p.branch} 已建立，后续任务使用 --start {p.key} 任务名')
    if git('status', '--porcelain', '--', '.github/CODEOWNERS'):
        raise SystemExit('请先保存当前 CODEOWNERS 改动')
    # First push creates the registered branch; all subsequent work goes through PRs.
    git('switch', '--no-track', '-c', p.branch, 'origin/main')
    owners = ROOT / '.github/CODEOWNERS'
    if p.owner != admin:
        owners.write_text(owners.read_text(encoding='utf-8').replace('@'+admin, '@'+p.owner),
                          encoding='utf-8')
        git('commit', '-m', f'{p.title} · 初始化项目维护人 @{p.owner}', '--', '.github/CODEOWNERS')
    git('push', 'origin', f'HEAD:refs/heads/{p.branch}')
    print(f'已建立 {p.branch} → {p.site} · {p.path} · 后续使用 --start {p.key} 任务名')


def check_registry_update(before, after, author, admin):
    parse(after)
    if author.casefold() == admin.casefold():
        return
    if any(after.get(key) != row for key, row in before.items()):
        raise SystemExit(f'修改已有项目登记由主站维护人 @{admin} 处理')
    for key in after.keys() - before.keys():
        if after[key]['owner'].casefold() != author.casefold():
            raise SystemExit(f'自助新增 {key} 的负责人须为 PR 作者 @{author}')


def ci():
    parser = argparse.ArgumentParser()
    parser.add_argument('branch')
    parser.add_argument('--head')
    parser.add_argument('--base')
    parser.add_argument('--author')
    parser.add_argument('--fork', action='store_true')
    args = parser.parse_args()
    projects = registry()
    p = target(projects, args.branch)
    if args.head:
        from access import policy, maintenance, check_login
        # Forks can use a local branch name. Explicit BNU task names still bind to their project.
        if not args.fork or args.head.startswith('task/'):
            work(projects, args.head, args.branch)
        changed = git('diff', '--no-renames', '--name-only', '-z', args.base, 'HEAD').strip('\0').split('\0')
        owner, patterns = policy(args.base)
        if FILE in changed:
            if p.key != 'main' or args.fork:
                raise SystemExit('项目登记由协作者从 BNU 仓库向 main 提交。创作者申请见 README。')
            if not (ROOT / FILE).is_file():
                raise SystemExit('主站须保留项目注册表')
            before = json.loads(git('show', f'{args.base}:{FILE}'))
            after = json.loads((ROOT / FILE).read_text(encoding='utf-8'))
            check_registry_update(before, after, args.author, owner)
        reserved = maintenance(changed, patterns)
        if reserved:
            check_login(owner, reserved, args.author)
    print(f'project={p.key}')
    print(f'publish_branch={p.site}')
    print(f'url_path={p.path}')


if __name__ == '__main__':
    ci()
