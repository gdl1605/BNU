"""Read-only handoff, document and known wire-field checks for Midnight."""
import argparse
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SRC = "Assets/BNUCampus/"
INDEX = ["AGENTS.md", "PROJECT-MAP.md", "Docs/State.md", "Docs/Checks.md",
         "Docs/Design.md", "Docs/Decisions.md", "Docs/Architecture.md", "Docs/Cast.md"]
RULES = {
    "Round.cs": [r"Duration\s*=\s*1200\b", r"Night\s*=\s*1290\b", r"Close\s*=\s*1440\b",
                 r"Start\s*=\s*1080\b", r"ClassMinutes\s*=\s*30\b", r"Attendance\[slot,room\]>=6",
                 r"Begin\(Mode\.Lesson,room,10,", r"1080,1115,1150,1185,1220,1255"],
    "CampusGame.cs": [r"GetKey\(KeyCode\.J\)", r"CommitSkillWheel\("],
    "Combat.cs": [r"StepChalks\(", r"Attack\(48,\.5f,9\.5f,25\)", r"p\.rescuable=!p\.round\.IsNight"],
    "CharacterRig.cs": [r"ActorRole\b", r"PlayerAlly", r"PlayerEnemy"],
    "Editor/CampusCastCheck.cs": [r"BNU CAST PASS"],
}


def read(name):
    return (ROOT / name).read_text(encoding="utf-8-sig")


def documents():
    errors = []
    pages = set(INDEX)
    pages.update(p.relative_to(ROOT).as_posix() for p in (ROOT / "Docs").rglob("*.md"))
    pages.update(("README.md", "WebAndOnline.md"))
    links = {}
    for name in sorted(pages):
        path = ROOT / name
        if not path.is_file():
            errors.append("Missing " + name)
            continue
        body = read(name)
        links[name] = set()
        for target in re.findall(r"\]\(([^)]+)\)", body):
            if "://" in target or target.startswith("#"):
                continue
            dest = (path.parent / target.partition("#")[0]).resolve()
            if not dest.is_relative_to(ROOT) or not dest.exists():
                errors.append(f"{name} -> {target}")
            else:
                links[name].add(dest.relative_to(ROOT).as_posix())
        if name.startswith("Docs/Plans/"):
            for section in ("目标", "状态", "进展", "验证", "下一步", "风险"):
                if not re.search(r"^## " + section + r"\s*\n[^#\s]", body, re.M):
                    errors.append(f"{name} missing {section}")
    visited, todo = set(), ["AGENTS.md"]
    while todo:
        name = todo.pop()
        if name not in visited:
            visited.add(name)
            todo.extend(links.get(name, ()))
    errors.extend("Unlinked " + p for p in sorted(pages - visited))
    for path, patterns in RULES.items():
        if not (ROOT / SRC / path).is_file():
            errors.append("Missing " + path)
            continue
        source = read(SRC + path)
        for pattern in patterns:
            if not re.search(pattern, source):
                errors.append(f"Review {path} and docs for {pattern}")
    return errors


def changed(base):
    def git(*args):
        result = subprocess.check_output(["git", "-c", "core.safecrlf=false", *args], cwd=ROOT).decode("utf-8")
        return {p for p in result.split("\0") if p}
    paths = git("diff", "--relative", "--name-only", "-z", base, "--", ".")
    paths |= git("ls-files", "--others", "--exclude-standard", "-z", "--", ".")
    required = set()
    for path in paths:
        if not path.endswith((".cs", ".shader", ".jslib")):
            continue
        required.add("Docs/State.md")
        if Path(path).stem in {"CampusWardrobe", "CharacterRig", "Students", "CampusCloth",
                              "Showcase", "Presentation", "Cycles", "CampusCastCheck"}:
            required.add("Docs/Cast.md")
        if Path(path).stem in {"Round", "Combat", "Runner", "Patrols", "LootAndRavens", "CampusGame"}:
            required.add("Docs/Design.md")
        if path.startswith("Server/") or Path(path).stem in {"Network", "OnlineSocket", "DirectRooms"}:
            required.add("Docs/Architecture.md")
    return ["Review changed code and update " + p for p in sorted(required - paths)]


def protocol():
    reader = read(SRC + "Network.cs").split("void ReadSnapshot(", 1)[1]
    writer = read("Server/RoomSim.cs").split("void WriteSnapshot(", 1)[1]
    errors = []
    for field in ("bioCd", "aiCd", "selfStun", "copiedSkill", "Boost", "critterKind",
                  "critterMag", "critterReload", "aiming"):
        if not re.search(r"\." + field + r"\s*=\s*r\.Read", reader):
            errors.append("Review snapshot reader " + field)
        if not re.search(r"w\.Write\(\s*\w+\." + field + r"\s*\)", writer):
            errors.append("Review RoomSim writer " + field)
    return errors


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--brief", action="store_true")
    parser.add_argument("--base")
    parser.add_argument("--protocol", action="store_true")
    args = parser.parse_args()
    if args.base and args.base.startswith("-"):
        parser.error("Expected a Git revision")
    if args.brief:
        print(read("Docs/State.md"), read("PROJECT-MAP.md"), sep="\n")
    issues = documents()
    if args.base:
        issues.extend(changed(args.base))
    if args.protocol:
        issues.extend(protocol())
    for issue in issues:
        print(issue)
    if issues:
        sys.exit(1)
    print("Knowledge checks passed." + (" Field names only." if args.protocol else " Protocol not tested."))
