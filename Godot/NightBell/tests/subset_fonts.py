"""Regenerate the small offline font set used by this project (FontTools 4.60.x).

Pass a local copy of the 'ofl' directory in google/fonts with mashanzheng,
notoserifsc and notosanssc including their OFL.txt files. No downloads.
"""
from __future__ import annotations

import sys
from pathlib import Path
from urllib.parse import unquote
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "assets" / "type"
FACES = [
    ("MaShanZheng", "SchoolBrush", None),
    ("NotoSerifSC", "SchoolSong", 580),
    ("NotoSansSC", "SchoolSans", 440),
    ("NotoSansSC", "SchoolBold", 650),
]


def make_ofl_set(source: Path) -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    scripts = sorted((ROOT / "scripts").glob("*.gd"))
    chars = set("".join(script.read_text("utf-8") for script in scripts))
    codes = set(range(0x20, 0x7F)) | {ord(c) for c in chars if ord(c) >= 128}
    for original, name, weight in FACES:
        folder = source / original.lower()
        filename = original + ("[wght]" if weight else "-Regular") + ".ttf"
        src = next(p for p in folder.glob("*.ttf") if unquote(p.name) == filename)
        licence = (folder / "OFL.txt").read_text(encoding="utf-8")
        licence = "\n".join(line.rstrip() for line in licence.splitlines()) + "\n"
        (DEST / f"OFL-{original}.txt").write_text(licence, encoding="utf-8", newline="\n")
        font = TTFont(src, recalcTimestamp=False)
        opts = subset.Options()
        opts.name_IDs = ["*"]
        opts.name_languages = ["*"]
        opts.layout_features = ["kern", "mark", "ccmp", "liga", "locl"]
        sub = subset.Subsetter(options=opts)
        sub.populate(unicodes=codes)
        sub.subset(font)
        if weight:
            font = instantiateVariableFont(font, {"wght": weight}, inplace=True)
        # Derivative font names stay distinct from the upstream families.
        family = "Night Bell " + name
        for record in font["name"].names:
            replacement = {
                1: family, 2: "Regular", 3: "NightBell-" + name + "-1.0",
                4: family, 6: "NightBell-" + name, 16: family, 17: "Regular",
                18: family, 21: family, 22: "Regular", 25: "NightBell-" + name,
            }.get(record.nameID)
            if replacement:
                record.string = replacement.encode(record.getEncoding())
        file = DEST / f"{name}.ttf"
        font.save(file)
        missing = codes.difference(font.getBestCmap())
        print(name, len(font.getBestCmap()), "code points,", file.stat().st_size,
              "bytes, fallback:", sorted(hex(c) for c in missing))
        if missing and weight:
            raise SystemExit("Uncovered characters in the default text faces")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("python tests/subset_fonts.py PATH_TO_FONTS/ofl")
    make_ofl_set(Path(sys.argv[1]))
