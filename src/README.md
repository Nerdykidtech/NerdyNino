# NerdyNino — offline ElNino autoloader for PS5

Design & build notes for **NerdyNino**: a home-screen tile (**`AUTO00001`**, title
**NerdyNino**) that runs the [BreadJS/ElNino](../../document/en/ps5/elnino) exploit chain
**from the console's own AppCache**, brings up `elfldr` on `127.0.0.1:9021`, and then
autoloads Payload Manager from `/data/nerdynino/pldmgr_v0.6.6.elf`. After the one-time
install there is **no PC, no DNS hijack and no network server** in the path.

- Installer ELF (mirrored): [`../payloads/nerdynino-installer.elf`](../payloads/nerdynino-installer.elf)
- Tile: **NerdyNino** (`AUTO00001`), deeplink `http://127.0.0.1:18181/app/index.html`
- All ElNino firmware branches kept: **14.00, 14.10, 14.20, 14.22, 14.23, 14.40** (UA-detected).
  **Tested on 14.40** only (retail PS5, including the offline cold boot). The other
  firmwares are ElNino's own supported ones and are bundled unchanged — testers welcome.

---

## 1. How to use

### One-time install (needs the current jailbroken state + the host serving the installer)

Prerequisites: PS5 on 14.40, jailbroken (elfldr on `127.0.0.1:9021`), and a way to deliver
one ELF to the console (the menu's PAYLOADS card, an `elfldr ?uri=` URL, **Payload
Manager → Upload ELF Payload → ▶**, or a payload sender).

1. Load **`nerdynino-installer.elf`**.
2. It starts a tiny HTTP server on `127.0.0.1:18181`, opens the PS5 browser at it, and the
   page caches the whole ElNino bundle via **HTML5 AppCache** (progress is shown).
3. On completion the page calls `/install`: the installer **stages
   `/data/nerdynino/pldmgr_v0.6.6.elf`** and **registers the `AUTO00001` tile**
   (`/user/app/AUTO00001/sce_sys/{param.json,icon0.png}`).
4. Wait for the page to say **“NerdyNino installed”**.
5. **Reboot the PS5.**
6. Launch the **NerdyNino** tile on the home screen.

### After the reboot: launch the tile

1. The tile opens `http://127.0.0.1:18181/app/index.html` — nothing listens on 18181 any
   more; WebKit serves the page from **AppCache**.
2. `/app/index.html` checks the cached `__complete__` marker and redirects to
   `/app/1.0.0/index.html` — the ElNino log page.
3. The ElNino chain runs exactly as before (FontRanges native → kernel R/W →
   `security_flags` → elfldr on 9021). **No `?v=` cache-busters, no GitHub fallback, no
   telemetry**: everything is a manifest entry.
4. When the chain succeeds, `main.js` asks the freshly started elfldr to execute the
   staged local file:

   ```
   GET http://127.0.0.1:9021/data/nerdynino/pldmgr_v0.6.6.elf?pipe=0
   ```

   elfldr reads it through a `file:` URI and spawns it. The page waits for
   `http://127.0.0.1:8084/` and shows an **“→ Open Payload Manager UI”** link.

If the chain fails, the page's restart banner appears as usual: restart the console and
launch the tile again. The tile URL is fixed; launching it while a jailbreak from this boot
is already active hits the chain's `ALREADY_JAILBROKEN` short-circuit (it then just tries
the payload autoload again).

### Updating / reinstalling

Re-run the installer from the jailbroken state: its build time changes, so `cache.appcache`
changes → the browser downloads the updated entries → `updateready` → `swapCache()` →
`/install` (stages pldmgr, re-registers the tile if the icon/param bytes changed).

---

## 2. How it works

```
 one-time install                                   after reboot — no PC, no DNS, no server
 ─────────────────                                  ────────────────────────────────────────
 nerdynino-installer.elf                            NerdyNino tile (AUTO00001)
  ├─ MHD server 127.0.0.1:18181                      └─ http://127.0.0.1:18181/app/index.html
  │    installer page + cache.appcache + 32 files          └─ served from AppCache (offline)
  ├─ opens the PS5 browser at 127.0.0.1:18181/                └─ ElNino chain runs
  │    → page caches everything via AppCache                      FontRanges → kernel R/W
  │    → page calls /install                                       → security_flags → ★Debug Settings
  ├─ /install: stage /data/nerdynino/pldmgr_v0.6.6.elf            → elfldr on 127.0.0.1:9021
  │             write /user/app/AUTO00001/sce_sys/*                └─ GET 127.0.0.1:9021/data/nerdynino/pldmgr_v0.6.6.elf
  │             register AUTO00001                                     → elfldr file: read + spawn → pldmgr :8084
  └─ server exits, installer exits
```

### The offline bundle (32 AppCache entries)

- the ElNino chain: `src/main.js` (adapted), `core.js`, `arw.js`, `userland.js`,
  `fontranges-entry.js`, `native/{boot.fast.js,rop.js,call.js,arena.js}`,
  `firmware/offsets/*.js` + `calibration/*.js` for all six firmwares, `supported.js`
- `elfldr.elf`, `styles.css`, `project-logo.png`, `/hb.js` stub, `__complete__` marker
- the NerdyNino page glue: `installer/page/index.html` (pointer) + the versioned app page

### Changes to ElNino for the offline bundle

`installer/page/main.js` (from `document/en/ps5/elnino/src/main.js`):

- removes `CACHE_TAG` and the `?v=` cache-buster;
- always loads `src/native/boot.fast.js`;
- replaces the `raw.githubusercontent.com` + `?uri=` autoload with the local elfldr
  launch (`elfldr_get` + retry until 9021 is listening + candidate probe) and a
  “wait for :8084” helper;
- adds `show_payload_link()`, which appends a tappable link to the success banner.

Everything else is the shipped ElNino chain verbatim (same files, same order, same
`check_environment`/firmware UA gate). `SUPPORTED_FIRMWARES` is untouched
(`14.00, 14.10, 14.20, 14.22, 14.23, 14.40`), and the installer bundles **every**
corresponding offsets + calibration file, so the chain's own UA detection still chooses
the firmware. The installer’s own gate is the same list (kept in sync in
`installer/page/installer.html` and `installer/src/http_server.c` → `firmware_supported()`,
which withholds the manifest attribute for unknown firmware so AppCache never half-starts).

### Autoload after the chain

| # | path | when | port |
|---|------|------|------|
| 1 | `/data/nerdynino/pldmgr_v0.6.6.elf` | staged by the installer | 8084 |

When the chain succeeds, `main.js` asks the freshly started elfldr to execute that local
file (`GET http://127.0.0.1:9021/data/nerdynino/pldmgr_v0.6.6.elf?pipe=0`). A reply
containing “Error reading” means the path is not on disk; “Error spawning” is logged. The
page waits for `http://127.0.0.1:8084/` and shows an “→ Open Payload Manager UI” link.
**No other payload is autoloaded.**

### Why the AppCache manifest needs `NETWORK: *`

Without a wildcard the AppCache **online whitelist is blocking**: the cached page runs the
whole chain fine, but every `fetch('http://127.0.0.1:9021/…')` fails with `Load failed`.
`cache.appcache` now has `NETWORK: *` (the same as Dump Forge's `forge.appcache`);
`verify_page.py` asserts it. Do not remove it.

---

## 3. Installer ELF internals

- MHD (libmicrohttpd) server on `127.0.0.1:18181`, tile installer (`Wudg3Xe3heE` resolved at
  runtime via `kernel_dynlib_handle/resolve`; on 14.40 that NID is not exported, so the
  installer falls back to `sceAppInstUtilAppInstallAll(0)`, which registered `AUTO00001`).
- Installer main loop / HTTP routes / AppCache registry generator / notifications / launcher
  come from **ps5-webkit-autoloader** + **ps5-webkit-remote-loader** `installer/common`
  (itsPLK, GPL-3.0 — see `installer/common/` and `LICENSE-GPL-3.0.txt`).
- Playload staging: `installer/src/payload_store.c` (`/data/nerdynino/pldmgr_v0.6.6.elf`,
  `installed.txt`).

---

## 4. Hardware evidence (2026-12-24, 14.40 retail)

- **Installer runs** (many, initial + updates + debug): logs show `Payload Manager staged at
  /data/nerdynino/pldmgr_v0.6.6.elf (2845144 bytes)`, `App installed and payload staged.
  Stopping server...`; 18181 opened→closed on `/install`. Dump Forge's API confirms
  `/user/app/AUTO00001/sce_sys` and `/data/nerdynino` files.
- **No-reboot offline dry run** (18181 closed, tile URL opened via
  `sceSystemServiceLaunchWebBrowser`): AppCache page → ElNino chain
  (`ALREADY_JAILBROKEN|secflags-preset` — console had been jailbroken) →
  `elfldr accepted /data/nerdynino/pldmgr_v0.6.6.elf` → `Payload Manager is ready` →
  pldmgr PID handover (e.g. 148→156, later 156→162 on repeat).
- **Cold boot — verified on retail 14.40**: reboot → launch the **NerdyNino** tile →
  offline ElNino chain → ★ Debug Settings → Payload Manager (confirmed working, 2026-12-25).

## 5. Files

```
autoloader-1440/
├── README.md                    this file
├── Makefile / build.sh / Dockerfile.sdk
├── installer/page/              installer.html, pointer.html (app-index), main.js (chain glue)
├── installer/src/               installer main (MHD server, staging, tile registration)
├── installer/include/, common/  vendored itsPLK installer/common (GPL-3.0)
├── installer/assets/            icon0.png, logo.png, icon.svg, param.json, pldmgr
├── installer/tools/             gen_file_registry.py, gen_version.py, stage.py, verify_page.py
├── build/                       build output (dist/, nerdynino-installer.elf)
└── screenshots/                 UI previews (headless Chrome) + brand sheet
```

Mirrored in `payloads/`: `nerdynino-installer.elf`, `pldmgr_v0.6.6.elf`.

## 6. Build

```
./build.sh          # stages the page tree + writes cache.appcache + file registry,
                    # compiles in the SDK image (ps5-autoloader-sdk:arm64), mirrors the ELF
```

Needs Docker with the `ps5-autoloader-sdk:arm64` image (built from `Dockerfile.sdk`:
Ubuntu 26.04 + clang-18/lld + libmicrohttpd + PS5 payload SDK). `verify_page.py` checks
the staged `cache.appcache` (32 entries, `NETWORK: *`, firmware files, `__complete__`
last, no unresolved placeholders).

---

## 7. Limitations / notes

- **Tested on 14.40 only**; the other ElNino firmwares are bundled but untested (testers
  welcome).
- AppCache lives in WebKit user data; clearing the browser's site data requires re-running
  the installer. `/data/nerdynino/` is unaffected.
- The installer itself needs a way to be delivered once (elfldr `?uri=`, pldmgr upload, …);
  the tile needs nothing external after that.
- AppCache has been removed from modern desktop Chrome — that only matters for previewing
  the page locally; the PS5 WebKit still supports it.
- No other payload is autoloaded (only Payload Manager from `/data/nerdynino/`).

---

## 8. Credits / license

- **ElNino** chain — BreadJS, Ascend, GK1899 (and contributors). Offline adaptations are
  described above.
- **14.40 support** — sidharthify (ElNino PR #39: 14.40 offsets, GOT/heap/native-chain
  changes, patched elfldr / Payload Manager).
- **ps5-webkit-autoloader** and **ps5-webkit-remote-loader installer/common** — itsPLK
  (GPL-3.0): installer main loop/HTTP routes, AppCache registry generator, tile installer
  (`Wudg3Xe3heE`), notifications, launcher, libmicrohttpd build recipe.
- **ps5-payload-sdk / elfldr** — John Törnblom and the ps5-payload-dev contributors.
- **Dump Forge** — the launch-on-open local-file elfldr pattern this reuses.
- **Payload Manager** — itsPLK (v0.6.6, unmodified).

Their GPL-3.0 license is in `LICENSE-GPL-3.0.txt`; the combined installer ELF is therefore
GPL-3.0. The new NerdyNino page/glue code in this directory is offered under the repo’s
MIT license where compatible.

NerdyNino is for research / homebrew; use at your own risk.
