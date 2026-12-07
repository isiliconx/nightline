"""Rebuild the editable source archive after generating nightline.html."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parent.parent
fixed = ("README.md", ".gitignore", "nightline.mjs", "nightline.html", "scripts/package.py")
folders = ("src", "vendor", "tests", "docs", "media")
paths = {root / name for name in fixed}
for folder in folders:
    paths.update(p for p in (root / folder).rglob("*") if p.is_file()
                 and "__pycache__" not in p.parts and not p.name.startswith("."))
target = root / "Nightline-source.zip"
with ZipFile(target, "w", compression=ZIP_DEFLATED, compresslevel=8) as archive:
    for path in sorted(paths):
        info = ZipInfo("Nightline/" + path.relative_to(root).as_posix(), (2026, 12, 7, 0, 0, 0))
        info.compress_type = ZIP_DEFLATED
        info.create_system = 3
        info.external_attr = (0o100644 << 16)
        archive.writestr(info, path.read_bytes(), compresslevel=8)
with ZipFile(target) as archive:
    assert archive.testzip() is None
print(f"{target.name}: {target.stat().st_size:,} bytes")
