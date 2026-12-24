#!/usr/bin/env python3
"""Sanity checks for the staged offline page tree.

Checks that every URL the cached page loads is present verbatim in
cache.appcache (AppCache matches URLs exactly), that no developer-only or
online-only URLs remain, and that all ElNino firmwares are staged.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))  # autoloader-1440
DIST = os.path.join(ROOT, "build", "dist")
VERSION = open(os.path.join(DIST, "VERSION")).read().strip()
APP = os.path.join(DIST, "app", VERSION)


def fail(msg):
    print("FAIL:", msg)
    sys.exit(1)


def main():
    manifest = open(os.path.join(DIST, "cache.appcache")).read()
    cache = []
    in_cache = False
    for line in manifest.splitlines():
        if line.strip() == "CACHE:":
            in_cache = True
            continue
        if line.strip() in ("NETWORK:", "FALLBACK:") or line.startswith("#"):
            in_cache = False
            continue
        if in_cache and line.strip():
            cache.append(line.strip())
    if not cache:
        fail("empty CACHE section")
    if not re.search(r"(?m)^\*\s*$", manifest.split("FALLBACK:")[0]):
        fail("NETWORK: * wildcard missing (the cached page could not fetch elfldr on 9021)")
    for url in cache:
        if not os.path.isfile(os.path.join(DIST, url.lstrip("/"))):
            fail(f"manifest entry missing on disk: {url}")

    # Files loaded by the app page.
    index = open(os.path.join(APP, "index.html")).read()
    for ref in ("styles.css", "project-logo.png", "src/main.js"):
        if ref not in index:
            fail(f"app index does not reference {ref}")
        if f"/app/{VERSION}/{ref}" not in cache:
            fail(f"{ref} is not listed in cache.appcache")
    if "window.PROBE_SEND = false" not in index:
        fail("PROBE_SEND must be false in the offline page")
    if "breadjs.github.io" in index:
        fail("GitHub fallback still present in app index")

    main_js = open(os.path.join(APP, "src", "main.js")).read()
    scripts = re.findall(r"load_script\('([^']+)'\)", main_js)
    for s in scripts:
        if s.startswith("src/firmware/"):
            continue  # dynamic firmware path, checked below for every firmware
        if f"/app/{VERSION}/{s}" not in cache:
            fail(f"main.js loads {s} but it is not cached")
    for fw in ("14.00", "14.10", "14.20", "14.22", "14.23", "14.40"):
        for sub in ("offsets", "calibration"):
            rel = f"src/firmware/{sub}/{fw}.js"
            if not os.path.isfile(os.path.join(APP, rel)):
                fail(f"missing firmware file {rel}")
            if f"/app/{VERSION}/{rel}" not in cache:
                fail(f"{rel} not listed in cache.appcache")
    supported = open(os.path.join(APP, "src", "firmware", "supported.js")).read()
    for fw in ("14.00", "14.10", "14.20", "14.22", "14.23", "14.40"):
        if f"'{fw}'" not in supported:
            fail(f"supported.js does not list {fw}")
    if "?v=${CACHE_TAG}" in main_js or "CACHE_TAG" in main_js:
        fail("cache-busting query string still present in main.js")
    if "raw.githubusercontent.com" in main_js:
        fail("raw.githubusercontent.com URL still present in main.js")
    if "http://127.0.0.1:9021/?uri=" in main_js:
        fail("old ?uri= autoload path still present in main.js")
    if "/data/nerdynino/pldmgr_v0.6.6.elf" not in main_js:
        fail("local Payload Manager path missing from main.js")
    if "/data/nerdynino/hydraps5.elf" not in main_js or "/data/hydraps5/hydraps5.elf" not in main_js:
        fail("Hydra autoload candidates missing from main.js")
    if "new Worker('/hb.js')" not in open(os.path.join(APP, "src", "webkit", "fontranges-entry.js")).read():
        fail("expected /hb.js Worker reference not found (hb.js stub may be unnecessary now)")
    if "/hb.js" not in cache:
        fail("/hb.js not cached")
    if "/app/index.html" not in cache or f"/app/{VERSION}/__complete__" not in cache:
        fail("pointer or __complete__ marker missing from manifest")
    if not cache[-1] == f"/app/{VERSION}/__complete__":
        fail("__complete__ must be last in cache.appcache")
    if "elfldr.elf" not in open(os.path.join(APP, "src", "native", "boot.fast.js")).read():
        fail("elfldr.elf fetch not found in boot.fast.js")
    if f"/app/{VERSION}/elfldr.elf" not in cache:
        fail("elfldr.elf not cached")

    # No unresolved template placeholders once gen_file_registry applies its
    # replacements (it substitutes VERSION/BUILD_TIME in HTML, APP_DIR in pointer).
    for rel in ("index.html", "app/index.html", f"app/{VERSION}/index.html"):
        data = open(os.path.join(DIST, rel)).read()
        data = data.replace("[[VERSION_PLACEHOLDER]]", VERSION)
        data = data.replace("[[BUILD_TIME_PLACEHOLDER]]", "BUILD_TIME")
        data = data.replace("[[APP_DIR_PLACEHOLDER]]", VERSION)
        if "[[" in data:
            fail(f"unresolved placeholder in {rel}")

    # Installer page gate covers exactly the ElNino supported list.
    inst = open(os.path.join(DIST, "index.html")).read()
    for fw in ("14.00", "14.10", "14.20", "14.22", "14.23", "14.40"):
        if f"'{fw}'" not in inst:
            fail(f"installer page gate lacks {fw}")
    if "3.00" in inst and "13.60" in inst:
        fail("old Wobkot 3.00-13.60 gate still present in installer page")

    print(f"OK: {len(cache)} cache entries, v{VERSION}, all required URLs present")
    print("  scripts:", ", ".join(scripts))
    return 0


if __name__ == "__main__":
    sys.exit(main())
