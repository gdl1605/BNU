"""Route changes using BNU's literal CODEOWNERS paths, and describe the GitHub rules."""
from pathlib import Path, PurePosixPath
import argparse
import json
import subprocess

ROOT = Path(__file__).resolve().parents[1]
OWNERS = '.github/CODEOWNERS'


def policy(ref=None):
    if ref:
        text = subprocess.check_output(['git', 'show', f'{ref}:{OWNERS}'], cwd=ROOT, encoding='utf-8')
    else:
        text = (ROOT / OWNERS).read_text(encoding='utf-8')
    rows = [line.split() for line in text.splitlines() if line.strip() and not line.startswith('#')]
    owner, = {account.removeprefix('@') for pattern, account in rows}
    return owner, [pattern for pattern, _ in rows]


def matches(path, pattern):
    # The project's CODEOWNERS uses only literal paths and directory names.
    name = pattern.strip('/')
    path = PurePosixPath(path)
    if pattern.startswith('/'):
        return path.as_posix() == name or (pattern.endswith('/') and path.as_posix().startswith(name + '/'))
    if pattern.endswith('/'):
        return name in path.parts
    return path.name == name


def maintenance(paths, patterns):
    return sorted({p for p in paths if any(matches(p, pattern) for pattern in patterns)})


def check_login(owner, protected, login):
    if login.casefold() != owner.casefold():
        raise SystemExit(f'转交维护人 @{owner} · 当前账号 @{login} · 维护范围 ' + '、'.join(protected))


def require_authority(paths, ref):
    owner, patterns = policy(ref)
    if ref and ref != 'origin/main' and 'projects.json' in paths:
        raise SystemExit('请从 main 提交注册表变更')
    protected = maintenance(paths, patterns)
    if not protected:
        return False
    login = subprocess.check_output(['gh', 'api', 'user', '--jq', '.login'], text=True).strip()
    check_login(owner, protected, login)
    return True


def ruleset(kind, owner, patterns, branch):
    # The GitHub login in CODEOWNERS is resolved to the numeric actor required by the rules API.
    uid = int(subprocess.check_output(['gh', 'api', f'users/{owner}', '--jq', '.id'], text=True))
    actor = dict(actor_type='User', actor_id=uid)
    if kind == 'push':
        paths = []
        for p in patterns:
            path = p.lstrip('/') if p.startswith('/') else '**/' + p
            paths.append(path + '**/*' if p.endswith('/') else path)
        return dict(name='BNU protected files', enforcement='active', target='push',
                    bypass_actors=[dict(**actor, bypass_mode='always')],
                    rules=[dict(type='file_path_restriction',
                                parameters=dict(restricted_file_paths=paths))])
    return dict(name='BNU ' + branch, enforcement='active', target='branch',
                conditions=dict(ref_name=dict(include=['refs/heads/' + branch], exclude=[])),
                bypass_actors=[dict(**actor, bypass_mode='pull_request')],
                rules=[
                    dict(type='deletion'), dict(type='non_fast_forward'),
                    dict(type='pull_request', parameters=dict(
                        required_approving_review_count=0, require_code_owner_review=True,
                        dismiss_stale_reviews_on_push=True, require_last_push_approval=False,
                        required_review_thread_resolution=False, allowed_merge_methods=['merge'])),
                    dict(type='required_status_checks', parameters=dict(
                        required_status_checks=[dict(context='campus-check', integration_id=15368)],
                        strict_required_status_checks_policy=False))
                ])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('paths', nargs='*', help='计划编辑的仓库相对路径')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--ruleset', choices=['main', 'push'], help='打印 GitHub 规则 JSON')
    mode.add_argument('--check', action='store_true', help='写前按实际 GitHub 登录账号检查维护权限')
    args = parser.parse_args()
    if args.check and not args.paths:
        parser.error('--check 后填写计划写入的相对路径')
    if args.check:
        remotes = subprocess.check_output(['git','remote'], cwd=ROOT, text=True).splitlines()
        ref = None
        if 'origin' in remotes:
            from projects import binding, registry, git
            ref = binding(registry(), git('branch','--show-current')).ref
        guarded = require_authority(args.paths, ref)
        print('已核对维护人账号' if guarded else '成员协作范围')
        return
    owner, patterns = policy()
    if args.ruleset:
        from projects import binding, registry, git
        project = binding(registry(), git('branch','--show-current'))
        owner, patterns = policy(project.ref)
        print(json.dumps(ruleset(args.ruleset, owner, patterns, project.branch), indent=2))
    else:
        for p in args.paths or patterns:
            role = f'维护人 @{owner}' if not args.paths or maintenance([p], patterns) else '成员协作'
            print(f'{role}  {p}')


if __name__ == '__main__':
    main()
