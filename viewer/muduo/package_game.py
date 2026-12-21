"""Stage the Muduo case files using the campus site's static asset format.

Each .js payload is a single JSON string of base64 bytes. The web client
parses it as data. Only the asset stream is published. Keep the legacy native clients in source control.
"""
import base64
import hashlib
from pathlib import Path
import struct
import zipfile

_CHUNK = 3 * 1024 * 1024
_LOCAL_HEADER = struct.Struct("<4s5H3I2H")


def _game_data(archive):
    """Locate the raw DEFLATE stream via the ZIP local header, in bytes."""
    with zipfile.ZipFile(archive) as package:
        matches = [i for i in package.infolist() if Path(i.filename).name == "assets.nw"]
        if len(matches) != 1:
            raise ValueError("Expected exactly one assets.nw in desktop.zip")
        item = matches[0]
        if item.compress_type != zipfile.ZIP_DEFLATED or item.flag_bits & 1:
            raise ValueError("assets.nw must use unencrypted DEFLATE")
        # The central directory can have a different extra-field length.
        with archive.open("rb") as stream:
            stream.seek(item.header_offset)
            header = _LOCAL_HEADER.unpack(stream.read(_LOCAL_HEADER.size))
            if header[0] != b"PK\x03\x04" or header[3] != item.compress_type:
                raise ValueError("Invalid ZIP local header for assets.nw")
            offset = stream.tell() + header[-2] + header[-1]
        digest = hashlib.sha256()
        with package.open(item) as source:
            while block := source.read(_CHUNK):
                digest.update(block)
        return {"offset": offset, "compressed": item.compress_size,
                "size": item.file_size, "sha256": digest.hexdigest()}


def _stage_data(assets, blob):
    # Base64 has no quotes, backslashes or line breaks. A quoted value is
    # both a JSON string and a JavaScript string expression.
    payload = b'"' + base64.b64encode(blob) + b'"'
    name = "muduo-" + hashlib.sha256(payload).hexdigest() + ".js"
    target = assets / name
    if not target.exists() or target.read_bytes() != payload:
        target.write_bytes(payload)
    return "assets/" + name


def stage(root, assets, scene):
    """Populate scene['game'] and return the generated site-relative paths."""
    root, assets = Path(root), Path(assets)
    assets.mkdir(parents=True, exist_ok=True)
    archive = root / "desktop.zip"
    wasm = (root / "web" / "core.wasm").read_bytes()
    if not wasm.startswith(b"\0asm\x01\x00\x00\x00"):
        raise ValueError("Invalid core.wasm header")
    game_data = _game_data(archive)
    parts = []
    digest = hashlib.sha256()
    with archive.open("rb") as source:
        source.seek(game_data["offset"])
        remaining = game_data["compressed"]
        while remaining:
            block = source.read(min(_CHUNK, remaining))
            if not block:
                raise ValueError("Unexpected end of assets.nw")
            remaining -= len(block)
            digest.update(block)
            parts.append(_stage_data(assets, block))
        size = game_data["compressed"]
        game_data["offset"] = 0
    wasm_path = _stage_data(assets, wasm)
    art = {}
    for file in sorted((root / "art").glob("*.jpg")):
        photo = file.read_bytes()
        name = hashlib.sha256(photo).hexdigest()[:24] + ".jpg"
        (assets / name).write_bytes(photo)
        art[file.stem] = "assets/" + name
    scene["game"] = {"title": "木铎疑声", "version": "archive-1", "cover": art["desk"],
                     "art": art, "size": size, "sha256": digest.hexdigest(), "parts": parts,
                     "wasm": wasm_path, "wasmSha256": hashlib.sha256(wasm).hexdigest(),
                     "assets": game_data}
    return set(parts) | {wasm_path, *art.values()}
