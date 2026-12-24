#!/usr/bin/env python3
"""Stage the NerdyNino offline (AppCache) page tree.

dist/
  index.html            installer page (manifest="/cache.appcache")
  logo.png
  hb.js                 stub for the chain's optional heartbeat Worker
  app/index.html        stable pointer -> /app/<version>/index.html
  app/<version>/        ElNino chain + adapted main.js + elfldr.elf
  app/<version>/__complete__   written by gen_file_registry.py (last in cache)

Only files that the offline chain actually requests are staged; everything is
listed verbatim in cache.appcache. boot.js / boot.original.js / unused elnino
asset copies are NOT staged (the offline main.js always uses boot.fast.js).
"""
import argparse
import os
import shutil

# Relative to document/en/ps5/elnino. All firmware offsets/calibrations are
# copied so the chain's own UA detection keeps supporting every ElNino firmware.
ELNINO_FILES = [
    "styles.css",
    "src/core.js",
    "src/userland.js",
    "src/firmware/supported.js",
    "src/firmware/impl.js",
    "src/webkit/arw.js",
    "src/webkit/fontranges-entry.js",
    "src/native/boot.fast.js",
    "src/native/rop.js",
    "src/native/call.js",
    "src/native/arena.js",
    "elfldr.elf",
]


def copy_file(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copy2(src, dst)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--elnino", required=True, help="document/en/ps5/elnino directory")
    ap.add_argument("--page", required=True, help="installer/page directory (NerdyNino adaptations)")
    ap.add_argument("--assets", default=None, help="installer/assets directory (default: sibling of page)")
    ap.add_argument("--dist", required=True)
    ap.add_argument("--version", required=True)
    args = ap.parse_args()

    elnino = os.path.abspath(args.elnino)
    page = os.path.abspath(args.page)
    dist = os.path.abspath(args.dist)
    assets = os.path.abspath(args.assets or os.path.join(os.path.dirname(page), "assets"))

    if os.path.isdir(dist):
        shutil.rmtree(dist)
    appdir = os.path.join(dist, "app", args.version)
    os.makedirs(appdir, exist_ok=True)

    # Installer page + its logo (root of the installer server).
    copy_file(os.path.join(page, "installer.html"), os.path.join(dist, "index.html"))
    copy_file(os.path.join(assets, "logo.png"), os.path.join(dist, "logo.png"))
    copy_file(os.path.join(page, "hb.js"), os.path.join(dist, "hb.js"))

    # Stable pointer page.
    copy_file(os.path.join(page, "pointer.html"), os.path.join(dist, "app", "index.html"))

    # Versioned autoloader page.
    copy_file(os.path.join(page, "app-index.html"), os.path.join(appdir, "index.html"))
    copy_file(os.path.join(page, "main.js"), os.path.join(appdir, "src", "main.js"))
    copy_file(os.path.join(assets, "logo.png"), os.path.join(appdir, "project-logo.png"))

    for rel in ELNINO_FILES:
        copy_file(os.path.join(elnino, rel), os.path.join(appdir, rel))

    # Every ElNino firmware offset + calibration file (14.00 .. 14.40).
    for sub in ("src/firmware/offsets", "src/firmware/calibration"):
        src_dir = os.path.join(elnino, sub)
        for name in sorted(os.listdir(src_dir)):
            if name.endswith(".js"):
                copy_file(os.path.join(src_dir, name), os.path.join(appdir, sub, name))

    with open(os.path.join(dist, "VERSION"), "w", encoding="utf-8") as f:
        f.write(args.version + "\n")

    count = 0
    total = 0
    for root, _, names in os.walk(dist):
        for name in names:
            p = os.path.join(root, name)
            count += 1
            total += os.path.getsize(p)
    print(f"staged {count} files ({total / 1024 / 1024:.2f} MiB) into {dist}")
    print("  firmware offsets:", sorted(os.listdir(os.path.join(appdir, "src/firmware/offsets"))))
    print("  firmware calibration:", sorted(os.listdir(os.path.join(appdir, "src/firmware/calibration"))))


if __name__ == "__main__":
    main()
