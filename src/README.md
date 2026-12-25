# NerdyNino — offline ElNino autoloader for PS5 (14.40 hardware-tested; ElNino's 14.00–14.40 support kept)

NerdyNino is a homescreen tile (**AUTO00001**, title **NerdyNino**) that runs the
[BreadJS/ElNino](../document/en/ps5/elnino) exploit chain **from the console's own
AppCache**, brings up `elfldr` on `127.0.0.1:9021`, and then autoloads Payload Manager
from `/data/nerdynino/pldmgr_v0.6.6.elf`. After the one-time install there is **no PC,
no DNS hijack and no network server** in the path.

- Installer ELF (mirrored): [`../payloads/nerdynino-installer.elf`](../payloads/nerdynino-installer.elf)
- Menu entry: `document/en/ps5/index.html` → PAYLOADS card → “Install NerdyNino offline autoloader tile (AUTO00001)”
- Tile: **NerdyNino** (`AUTO00001`), deeplink `http://127.0.0.1:18181/app/index.html`

> **Status — hardware-tested build (2026-12-24 23:01 UTC, v1.0.0 / 23:01:35, 3,507,456 B,
> md5 `694c42a49c88b54729aee0e4993c6dc6`).** Installed on the live retail 14.40 PS5: tile
> `AUTO00001`, `/data/nerdynino/pldmgr_v0.6.6.elf`, 32-entry AppCache. The **offline path
> has been exercised without a reboot**: with 18181 shut down and the tile URL opened
> directly, the AppCache page loaded, the ElNino chain ran (its
> `ALREADY_JAILBROKEN|secflags-preset` short-circuit — the console was still jailbroken),
> and the page fetched `127.0.0.1:9021/data/nerdynino/pldmgr_v0.6.6.elf` → Payload Manager
> was respawned from `/data` (pldmgr PID 148→156). HydraPS5 was then uploaded into pldmgr's
> storage and its optional autoload verified too (pldmgr 156→162, hydra live on `:8090`,
> its beacons `00-start … 04-tile-ok`). **Still unobserved: a cold boot** (fresh
> `security_flags`, no elfldr) → launch tile → kernel patch + elfldr start → autoload; that
> needs a reboot from someone at the console. See
> [“Hardware evidence”](#hardware-evidence-2026-12-24). Other ElNino firmwares are supported
> by the same code/bundle but could not be tested here.
>
> **Current build — UI/branding refresh (2026-12-25 03:27:08 UTC, v1.0.0, 3,687,680 B,
> md5 `6505ae3d36c72a3fac67c8a33515c48e`, sha256
> `bf822db57d36c4833acc2af379a55ed17e3d3011e9ad5ba6b921affedf0403dc`).** Same JS hooks,
> routes, 32 AppCache entries and chain files as the hardware-tested build — only the
> installer page, pointer page, cached-chain-page skin, GitHub links and tile/logo artwork
> changed. It has **not** been re-run on a console yet: re-run the installer from the
> jailbroken menu (the changed manifest build-time triggers AppCache `updateready` →
> `swapCache()` → `/install`) to refresh the cached page and tile. See
> [UI and branding screenshots](#ui-and-branding-screenshots).

### UI and branding screenshots

The 2026-12-25 refresh gives NerdyNino one brand across every screen: a midnight
"aurora" theme (violet → indigo → cyan with a magenta kiss), a new gradient **N**
monogram with an orbit comet + spark, GitHub links to
[@NerdyKidTech](https://github.com/Nerdykidtech) and the
[NerdyNino repo](https://github.com/Nerdykidtech/NerdyNino), and a consistent
"ElNino offline autoloader for PS5" lockup.

- `installer/page/installer.html` — split hero (brand + "what happens next") beside a
  live install panel: status/detail, progress bar, 3-step stage row (Caching chain →
  Installing tile → Done), auto-revealed scrolling log, and the cache-corrupt repair dialog. Every
  ID the JS drives is unchanged (`status`, `detail`, `progress`, `progressBar`, `percent`,
  `logContainer`, `cacheCorruptOverlay`, `repair`, `cancelRepair`, `repairTitle`,
  `repairMessage`, `footer`); new `#steps` / `#meter` wrappers are optional/null-guarded.
- `installer/page/pointer.html` — branded "Preparing NerdyNino…" loading screen
  (same `__complete__` gate and redirect).
- `installer/page/app-index.html` — a slim NerdyNino top bar (icon, wordmark, version,
  GitHub) and footer around ElNino's untouched console; palette/typography overrides
  only — `styles.css` and `src/main.js` are byte-identical to the hardware-tested build.
- `installer/assets/icon.svg` → `icon0.png` (512×512 PS5 tile) and `logo.png`
  (256×256); the old flask is gone. The page artwork is embedded in the installer ELF
  (`file_registry.c` + `INCASSET`), so the ELF grew by 180,224 B.
- `screenshots/social-preview.png` (1280×640), `screenshots/brand-sheet.png`.

Screenshots below are headless-Chrome UI previews at the PS5 browser size (1280×720) and
desktop/mobile widths; install states are simulated (headless Chrome has no AppCache) and
chain logs are sample output — **not hardware captures**. See `screenshots/README.md`.
The install state machine was separately exercised in headless Chrome with a mocked
`applicationCache`: `downloading` → `progress` → `cached` → `/install` → success;
`updateready` → `swapCache()` → success; and `error` → repair overlay → cancel. All
transitions set the expected text/classes/step-stage, with no JS exceptions and no
scroll overflow at 1280×720.

| | |
|---|---|
| ![Installer, caching](screenshots/installer-1280x720.png) | ![Installer, installed](screenshots/installer-success-1280x720.png) |
| ![Pointer / loading screen](screenshots/pointer-1280x720.png) | ![Cached ElNino chain page](screenshots/chain-success-1280x720.png) |

[Brand sheet](screenshots/brand-sheet.png) · [social preview 1280×640](screenshots/social-preview.png) ·
[installer @ 1920×1080](screenshots/installer-1920x1080.png) · [installer mobile](screenshots/installer-mobile-390.png) ·
[repair dialog](screenshots/installer-error-1280x720.png) · [chain first paint](screenshots/chain-initial-1280x720.png).

---

## 1. How to use

### One-time install (needs the current jailbroken state + our Mac serving DNS/HTTPS)

Prerequisites: PS5 on 14.40, jailbroken (elfldr at `127.0.0.1:9021`), DNS hijack to this Mac
active, `serve.py` running (as it already is for the current chain).

1. Open the menu (`document/en/ps5/index.html`) in the PS5 browser, or just visit the
   direct URL on the console:
   `http://127.0.0.1:9021/?uri=https%3A%2F%2Fmanuals.playstation.net%2Fpayloads%2Fnerdynino-installer.elf`
2. The installer ELF starts a tiny HTTP server on `127.0.0.1:18181`, launches the PS5
   browser at it, and the page caches the offline bundle via HTML5 AppCache, showing
   progress. Keep the page open until it says **“NerdyNino installed”**.
3. **Reboot the PS5** (the AppCache and `/data` survive; the jailbreak, elfldr and
   `security_flags` do not).
4. Launch the **NerdyNino** tile on the homescreen.

During step 2 the installer also writes `/data/nerdynino/pldmgr_v0.6.6.elf` and
`/data/nerdynino/installed.txt`. The installer ELF itself is loaded from the Mac
(`https://manuals.playstation.net/payloads/nerdynino-installer.elf`, mirrored at
`payloads/nerdynino-installer.elf`).

### After the reboot: launch the tile

1. The tile opens `http://127.0.0.1:18181/app/index.html`; though nothing is listening on
   18181 any more, WebKit serves the whole page from AppCache.
2. `/app/index.html` checks the cached `__complete__` marker and redirects to
   `/app/1.0.0/index.html` — the normal ElNino log page.
3. The ElNino chain runs exactly as before (FontRanges native → kernel R/W →
   `security_flags` → elfldr on 9021). **No `?v=` cache-busters, no GitHub fallback,
   no `/beacon/*` telemetry**: everything is a manifest entry.
4. When the chain succeeds, `main.js` asks the freshly started elfldr to execute the staged
   local file:
   `GET http://127.0.0.1:9021/data/nerdynino/pldmgr_v0.6.6.elf?pipe=0`
   elfldr reads it through a `file:` URI and spawns it. The page waits for
   `http://127.0.0.1:8084/` and shows an **“→ Open Payload Manager UI”** link.
5. Optional: if `/data/hydraps5/hydraps5.elf` is present, the page also asks elfldr to
   start it and waits for `:8090` (HydraPS5 installs its own `HYDR00001` tile).

If the chain fails, the page's restart banner appears as usual: restart the console and
launch the tile again. The tile URL is fixed; do not launch it while a jailbreak from this
boot is already active unless you know the chain's `ALREADY_JAILBROKEN` short-circuit
applies (it will then just try the payload autoload again).

### Updating / reinstalling

Run the installer again (same menu button / URL) while jailbroken and online. The cache
manifest's build-time comment changes, so WebKit sees a new manifest, downloads the
updated entries, `swapCache()`s, and calls `/install` again. This was exercised twice on
hardware (runs 2 and 3 below).

If the cached page is ever half-written/corrupt, the installer page has the same
“Clear WebKit Data & Retry” path as itsPLK's WebKit Autoloader (`/clear-webkit-data` →
installer clears `/user/home/<uid>/webkit/shell` and reopens the browser).

---

## 2. Why this design

The ElNino chain is a **browser** exploit: it must run inside PS5 WebKit. After a reboot
there is no server, so both the chain and the page have to come from the console.

- **The page** — everything (html/css/js/offets/elfldr) is cached in **HTML5 AppCache** by
  the installer, keyed by the origin `http://127.0.0.1:18181`. AppCache is the same
  mechanism itsPLK's WebKit Autoloader and Dump Forge use on this WebKit.
- **elfldr's payload** — elfldr runs *outside* the browser and cannot read AppCache. But
  its HTTP handler treats a `GET /<path>` **without `?uri=`** as `file:/<path>` and reads
  that path from the console's filesystem (verified on this 14.40 elfldr; it is the
  mechanism Dump Forge's cached launcher page uses for its launch-on-open self copy).
  So the installer writes Payload Manager to `/data/nerdynino/` once, and the cached page
  issues `fetch('http://127.0.0.1:9021/data/nerdynino/pldmgr_v0.6.6.elf?pipe=0')` after
  the chain succeeds.
- **Raw ELF over TCP** from page JS was deliberately *not* used: the ElNino native arena is
  only `0x20000` bytes (`STAGE_SIZE`), and its post-chain native-call state is not the
  Wobkot `api.p` runtime the WKAL `autoload.js` expects. The elfldr `file:` path is the
  proven, much smaller route.
- **AppCache networking — `NETWORK: *` is required.** A page associated with an AppCache
  follows the AppCache networking model: without `NETWORK: *` (or a matching whitelist
  entry) any request that is not in the manifest — including the cross-origin
  `fetch('http://127.0.0.1:9021/...')` — fails with `Load failed` even though elfldr is
  listening. The chain still runs; only the post-chain fetch dies. This was observed on
  14.40 and fixed by adding `*` to NETWORK (Dump Forge's `forge.appcache` does the same:
  `NETWORK: *`). Image requests to our Mac were blocked by the same rule until then.

The local-file spawn path was verified before building: on the live 14.40 console
`GET http://10.0.4.102:9021/user/app/PDFG00001/sce_sys/param.json` returned
“Error spawning payload” (file read OK), and `GET .../data/dumpforge/ps5-dump-forge.elf`
actually spawned Dump Forge. `elfldr.elf` in the bundle (`document/en/ps5/elnino/elfldr.elf`)
contains the same `file:/%s`, `file:/` and `rnps-action-cards` strings as itsPLK's elfldr.

```
ONE-TIME (jailbroken + Mac online)                       AFTER REBOOT (no PC, no DNS)
─────────────────────────────────────────────            ────────────────────────────────
menu → elfldr:9021 → nerdynino-installer.elf             NerdyNino tile (AUTO00001)
  ├─ MHD server 127.0.0.1:18181                            → browser opens 127.0.0.1:18181/app/index.html
  │    installer page + cache.appcache + 32 files           → AppCache serves /app/index.html + /app/1.0.0/*
  ├─ opens PS5 browser at 127.0.0.1:18181/                    → ElNino chain → elfldr 127.0.0.1:9021
  ├─ page caches everything via AppCache,                    → page GET 9021/data/nerdynino/pldmgr_v0.6.6.elf?pipe=0
  │    then calls /install                                     → elfldr file: read + spawn → pldmgr :8084
  ├─ /install: stage /data/nerdynino/pldmgr…               → optional HydraPS5 candidates → :8090
  │             write /user/app/AUTO00001/sce_sys/*
  │             register AUTO00001 (Wudg3Xe3heE)
  └─ server exits, installer exits
```

---

## 3. What is in the offline bundle

Staged page tree (`build/dist`, 32 files, 1.26 MiB before compression):

```
/index.html                 NerdyNino installer page (manifest="/cache.appcache")
/logo.png
/hb.js                      stub for the chain's optional `new Worker('/hb.js')`
/cache.appcache             generated manifest (CACHE / NETWORK / FALLBACK)
/app/index.html             stable pointer → checks __complete__ → /app/1.0.0/index.html
/app/1.0.0/index.html       adapted ElNino page (log panel, success/restart banners)
/app/1.0.0/styles.css, project-logo.png
/app/1.0.0/src/main.js      adapted loader/autoload (this repo)
/app/1.0.0/src/core.js, userland.js
/app/1.0.0/src/firmware/{supported.js, impl.js, offsets/*.js, calibration/*.js}
                             all of 14.00, 14.10, 14.20, 14.22, 14.23, 14.40
/app/1.0.0/src/webkit/{arw.js, fontranges-entry.js}
/app/1.0.0/src/native/{boot.fast.js, rop.js, call.js, arena.js}
/app/1.0.0/elfldr.elf       the exact elfldr.elf from the working ElNino bundle
/app/1.0.0/__complete__     version marker, listed LAST in cache.appcache
```

**Not in AppCache (on purpose):** `pldmgr_v0.6.6.elf` (2.85 MB) is embedded in the
installer ELF and written to `/data/nerdynino/pldmgr_v0.6.6.elf` on `/install`.
`boot.js`, `boot.original.js` and the duplicate `boot.original.js` are not staged; the
offline `main.js` always uses `boot.fast.js` (the default ElNino path; the `?full/debug/slow`
dev switch is not available offline).

### Changes to ElNino for the offline bundle

`installer/page/app-index.html` (from `document/en/ps5/elnino/index.html`):
- drops the `https://breadjs.github.io/elnino/...` fallback and cache-busted loader;
- loads `src/main.js` verbatim (no query string — AppCache matches URLs exactly);
- sets `window.PROBE_SEND = false` (no `/beacon/*` network telemetry);
- adds a version/build footer and a small footer style.

`installer/page/main.js` (from `document/en/ps5/elnino/src/main.js`):
- removes `CACHE_TAG` and the `?v=` cache-buster;
- always loads `src/native/boot.fast.js`;
- replaces the `raw.githubusercontent.com` + `?uri=` autoload with the local elfldr
  launch (`elfldr_get` + retry until 9021 is listening + candidate probe + optional
  Hydra) and a “wait for :8084/:8090” helper;
- adds `show_payload_link()`, which appends a tappable link to the success banner.

Everything else is the shipped ElNino chain verbatim (same files, same order, same
`check_environment`/firmware UA gate). `SUPPORTED_FIRMWARES` is untouched
(`14.00, 14.10, 14.20, 14.22, 14.23, 14.40`), and the installer bundles **every**
corresponding offsets + calibration file, so the chain's own UA detection still chooses
the firmware. The installer’s own gate is the same list (three places, kept in sync):

- `installer/page/installer.html` → `SUPPORTED_FIRMWARES`
- `installer/src/http_server.c` → `firmware_supported()` (withholds the manifest
  attribute for unknown firmware, so AppCache never half-starts)
- `installer/page/pointer.html` → no gate (the app page shows the Unsupported message)

### Autoload candidates after the chain (in order)

| # | path | when | port |
|---|------|------|------|
| 1 | `/data/nerdynino/pldmgr_v0.6.6.elf` | staged by the installer | 8084 |
| 2 | `/data/nerdynino/hydraps5.elf` | optional | 8090 |
| 3 | `/data/hydraps5/hydraps5.elf` | optional (hydra-pkg’s target path) | 8090 |
| 4 | `/data/pldmgr/payloads/local/hydraps5/hydraps5.elf` | optional (uploaded through pldmgr’s UI) | 8090 |

Candidates 2–4 are probed **only after Payload Manager is up**, best-effort and silently
skipped when missing. A `GET` that contains “Error reading” means that path is not on
disk; “Error spawning” is logged and skipped. Only `/data/nerdynino/pldmgr_v0.6.6.elf`
is required. (If Hydra is uploaded via pldmgr and its own autoload list is also enabled
you can get two spawns; use one mechanism or the other.)

HydraPS5 is standalone (`payloads/hydraps5.elf`, 30,136,584 B, sha256 `48175fe8…`; an earlier build was `dd3438bd…`, only the embedded README changed) and
installs its own `HYDR00001` tile when it runs. It has no self-copy step. The simplest
staging path (used and verified here) is uploading it into Payload Manager's storage — the
UI's **Upload ELF Payload**, or the same route from a shell:

```sh
curl -X POST -H 'X-PLDMGR-Request: 1' --data-binary @payloads/hydraps5.elf \
  'http://<PS5-IP>:8084/manage:upload?filename=hydraps5.elf&mode=new'
```

That stores it at **`/data/pldmgr/payloads/local/hydraps5/hydraps5.elf`** (= candidate 4;
`GET /list_payloads` shows the real slot; it survives reboot). It can also be dropped at
`/data/hydraps5/hydraps5.elf` or `/data/nerdynino/hydraps5.elf` by any file manager.
Verified on 14.40: after upload, the cached page (18181 closed) → chain → pldmgr
(PID 156→162) → optional candidate 4 → Hydra (PID 163, HTTP 200 on `:8090`, hydra beacons
`00-start … 04-tile-ok`), with `HYDR00001` present. It is staged on this console now, so
the post-reboot flow should start both Payload Manager and HydraPS5.

---

## 4. Installer ELF internals

`nerdynino-installer.elf` (3,687,680 B; 3,507,456 B before the 2026-12-25 brand refresh
added the new icon/logo PNGs) is built from:

- **itsPLK/ps5-webkit-autoloader** (`main.c`, `http_server.c`) + **ps5-webkit-remote-loader**
  `installer/common` (GPL-3.0, vendored verbatim under `installer/common/`): the
  `/install`, `/version`, `/logs`, `/clear-webkit-data`, `/exit` routes; the
  `sceAppInstUtil` tile installer (`Wudg3Xe3heE` = `sceAppInstUtilAppInstallTitleDir`,
  as in Dump Forge / itsPLK / ftpsrv); notifications; webkit-data cleaner; raw-DEFLATE
  `puff` inflate; PS5 launcher.
- **new here**: `installer/src/payload_store.c` (embeds `pldmgr_v0.6.6.elf` with
  `.incbin`, writes `/data/nerdynino/pldmgr_v0.6.6.elf` + `installed.txt`, fsync),
  `installer/include/{aldr.h,installer_config.h,aldr_version.h}`, the page/registry
  tooling, and the ElNino page adaptations.
- **libmicrohttpd 1.0.1** built for the PS5 target with remote-loader’s
  `build_deps.sh`; image `ps5-autoloader-sdk:arm64` (see `Dockerfile.sdk`; starts from the
  local `leonida-ee-build:amd64` which has the PS5 SDK, adds wget + libmicrohttpd).

Flow: kill stale `aldr-installer.elf` → `sceNetCtlInit` / `sceUserServiceInitialize` →
MHD daemon on `ALDR_PORT` 18181 (8-thread pool) → browser URL
`http://127.0.0.1:18181/?v=1.0.0&uid=<foreground-uid>` → wait for `/install` (or `/exit`);
success → notify → stop daemon → exit. On `/install`: **stage payload first**, then
`installer_install_app_if_needed()` (writes `param.json` + `icon0.png` under
`/user/app/AUTO00001/sce_sys/`, registers via `Wudg3Xe3heE`); only then return 200 and stop.
A failure leaves the server running so the page can show the error.

Tile metadata (`installer/assets/param.json`):

```json
{
    "titleId": "AUTO00001",
    "applicationCategoryType": 65536,
    "deeplinkUri": "http://127.0.0.1:18181/app/index.html",
    "localizedParameters": { "defaultLanguage": "en-US", "en-US": { "titleName": "NerdyNino" } }
}
```

Tile icon / logo: `installer/assets/icon0.png` (512×512) and `logo.png` (256×256), both
rendered from `installer/assets/icon.svg` — the NerdyNino gradient **N** monogram with an
orbit comet and spark (not the old ElNino flask). `param.json` still titles the tile
**NerdyNino** (`titleId AUTO00001`). The SVG source is also in the repo at `assets/icon.svg`.

---

## 5. Hardware evidence (2026-12-24)

Console: PS5 10.0.4.102, FW 14.40, already jailbroken via ElNino; elfldr on 9021, pldmgr
8084 and Dump Forge 8095 running. Installer loaded through elfldr with the exact menu URL.

All runs below used the **2026-12-24 23:01:35 UTC** build (3,507,456 B, md5
`694c42a49c88b54729aee0e4993c6dc6`). The 2026-12-25 UI/branding refresh build uses the same
functional code and AppCache entries; its page/asset changes were verified in headless
Chrome (see "UI and branding screenshots"), not on the console.

**Run 1 — initial install, 22:46 UTC (16:46 local).** `curl 'http://10.0.4.102:9021/?uri=https%3A%2F%2Fmanuals.playstation.net%2Fpayloads%2Fnerdynino-installer.elf'`
returned the installer's own stdout, including:

```
[ALDR] NerdyNino Installer v1.0.0 (ElNino offline autoloader; installer base by itsPLK) starting on port 18181...
[ALDR] Launching browser: http://127.0.0.1:18181/?v=1.0.0&uid=12e90e79
[HTTP] Serving /cache.appcache (size: 418)
[HTTP] Serving /index.html (size: 4692)
... all 32 manifest entries served (hb.js, every firmware offsets/calibration, boot.fast.js,
    elfldr.elf, main.js, __complete__ ...)
[ALDR] Payload Manager staged at /data/nerdynino/pldmgr_v0.6.6.elf (2845144 bytes)
[Notify] NerdyNino: Payload Manager staged
[ALDR] Installing browser launcher app (AUTO00001)...
[Notify] Installing NerdyNino App...
```

18181 opened at 16:46:01 and closed at 16:46:05 — `/install` succeeded (the server only
stops on success; failure keeps it up and returns 500). A later run's log ends with
`[ALDR] App installed and payload staged. Stopping server...`.

**Post-install state, read back through Dump Forge's API** (`POST /api/list_dir`,
`http://10.0.4.102:8095`):

```
/user/app/AUTO00001/sce_sys:
  icon0.png  128342
  param.json    267
/data/nerdynino:
  installed.txt      205
  pldmgr_v0.6.6.elf  2845144     (exactly the source size)
```

`GET http://10.0.4.102:9021/user/app/AUTO00001/sce_sys/param.json` →
`[elfldr.elf] Error spawning payload` (file read OK; non-ELF magic), which also confirms
elfldr can see the title. `18181` was closed afterwards; 9021/8084/8095 unaffected.

**Runs 2–4 — update / reinstalls** (after the retry fix, the optional-Hydra addition, and
the extra Hydra candidate). Each time the installer served a new `cache.appcache` (changed
build-time comment), the browser downloaded the updated entries, `updateready` →
`swapCache()` → `/install`, and the server stopped:

- run 2 (22:47 UTC): new `main.js` (4524 B served→compressed 4733 in log? see run log);
  `App installed and payload staged. Stopping server...`
- run 3 (22:48 UTC): manifest 418 B, all entries served, 18181 closed again.
- run 4 (22:49 UTC): manifest includes the extra Hydra candidates; installer rebuilt.

Because `/install` also calls `installer_stage_payloads()`, each run re-wrote
`/data/nerdynino/pldmgr_v0.6.6.elf` and `installed.txt` with the build's version stamp.

**Runs 5–9 — debug + fix rounds (22:54–23:01 UTC).** Temporary telemetry (an `<img>`
beacon to an HTTPS listener on the Mac, plus a beacon in the installer page) was used to
observe the cached page without a screen; it was removed for the final build. Two findings:

1. **The cached page works from AppCache, offline.** With the installer server down and
   18181 closed, opening `http://127.0.0.1:18181/app/index.html` (the tile URL) through
   `sceSystemServiceLaunchWebBrowser` produced the page's JS and the full ElNino run:
   `Agent: Mozilla/5.0 (PlayStation; PlayStation 5/14.40) AppleWebKit/605.1.15 ...`,
   firmware `14.40 supported`, FontRanges steps, native handoff, … then
   `chain-result ok ALREADY_JAILBROKEN|secflags-preset` (~20 s). So AppCache navigation,
   UA/firmware detection and the chain all work from the cached page in the system browser.
2. **The post-chain fetch to 9021 was blocked by AppCache.** The chain succeeded but the
   autoload logged `elfldr is not listening on 127.0.0.1:9021 yet — retrying…` for 20 s and
   ended with `Load failed`, while 9021 was open and elfldr PID 81 was alive. Cause: the
   manifest's `NETWORK:` section listed only `/install /version /logs /clear-webkit-data
   /exit`, so the AppCache online-whitelist wildcard was **blocking** and the cross-origin
   fetch to 9021 (and image beacons to 10.0.4.21) failed per the AppCache networking model.
   Adding `NETWORK: *` to `cache.appcache` fixed it (Dump Forge's manifest uses the same
   `NETWORK: *`; `build.sh` + `gen_file_registry.py` now emit it and `verify_page.py`
   asserts it).

**After the fix — no-reboot offline dry run (23:01–23:02 UTC, final clean build md5
`694c42a49c88b54729aee0e4993c6dc6`).** 18181 was closed; the cached app page was opened
at the tile URL with `sceSystemServiceLaunchWebBrowser`. Observed:

- debug run (17:01:13 local): chain → `ALREADY_JAILBROKEN|secflags-preset` → log
  `=== Jailbreak complete — launching Payload Manager from local storage… ===` →
  `elfldr accepted /data/nerdynino/pldmgr_v0.6.6.elf.` → `Payload Manager is ready:
  http://<PS5-IP>:8084/ …` → `Optional HydraPS5 payload not present … — skipped.`
  Payload Manager was respawned from `/data` (pldmgr PID 82→148; a new pldmgr kills the
  old one, so the PID change is the evidence). 18181 stayed closed throughout.
- final clean build (no debug beacons, 17:01:53 local): same navigation; pldmgr PID
  **148→156** at 17:02:18 (~25 s after opening the cached page) — so the final artifact
  really does load from AppCache and autoload Payload Manager from `/data`. (An earlier
  run before `NETWORK: *` behaved exactly as “chain ok, autoload fail”; see runs 5–9.)

**Optional Hydra autoload (17:05–17:07 UTC).** HydraPS5 was uploaded into pldmgr's slot
(`/data/pldmgr/payloads/local/hydraps5/hydraps5.elf`, candidate 4) via
`POST /manage:upload?filename=hydraps5.elf&mode=new` with `X-PLDMGR-Request: 1`; the
running hydra was then killed and the cached page opened again with 18181 closed. Result:
pldmgr PID 156→162, `:8090` went 200 and a new hydra PID 163 started; hydra's own beacons
`00-start → 01-logged → 02-listening → 03-tile-start → 04-tile-ok` appeared at 17:06:17,
and `/user/app/HYDR00001/sce_sys/{param.json,icon0.png}` exist. So after the reboot the
cached page should autoload **both** Payload Manager (`:8084`) and HydraPS5 (`:8090`).
Hydra-pkg later rebuilt hydraps5.elf with only README text changed (sha256 `48175fe8…`,
same 30,136,584 B) and replaced the pldmgr slot at the same path; it was re-verified by a
direct elfldr spawn of the slot path (hydra PID 165, `:8090` 200, beacons
`00-start … 04-tile-ok`, tile “files up to date and already registered”), not again through
the cached page — the candidate list/path is unchanged.

**Still unobserved on hardware — the cold-boot run.** All of the above used the chain's
`ALREADY_JAILBROKEN|secflags-preset` short-circuit (the console had been jailbroken
already). What remains is a **cold reboot → launch the NerdyNino tile → full kernel patch +
elfldr start (`P12FD_GPU_WRITE`) → autoload**. Nothing here has been shown to break across
a reboot (AppCache is WebKit website data on disk, `/data` survives, the `NETWORK: *`
manifest stays), but the cold-boot path has not been executed. Expected screen sequence:

```
NerdyNino v1.0.0 ... footer
[+] Agent: … PlayStation 5/…
[+] Detected PS5 firmware 14.40 — supported.
… (the usual ElNino step lines) …
✓ ELF: executed
[+] pid = P12FD_GPU_WRITE|…
[+] === Jailbreak complete — launching Payload Manager from local storage… ===
[+] elfldr ← /data/nerdynino/pldmgr_v0.6.6.elf
[+] elfldr accepted /data/nerdynino/pldmgr_v0.6.6.elf (socket still open while the payload starts).
[+] Waiting for Payload Manager on http://127.0.0.1:8084/ …
[+] Payload Manager is ready: http://<PS5-IP>:8084/ …
→ Open Payload Manager UI   (link)
```

After a reboot the chain's verdict should be `P12FD_GPU_WRITE|…` (not
`ALREADY_JAILBROKEN`), then the same autoload lines and pldmgr PID handover.

If the chain fails: restart the console, launch the tile again (same page). If the page
never loads: the AppCache got cleared/corrupted — re-run the installer from the menu
(while jailbroken and the Mac is up) to re-cache. Record any error text shown on screen;
the on-screen log is the primary diagnostic for the offline run.

Also verified from the Mac (before/while building): PS5 is reachable on 102: 9021, 8084,
8095; `/data/dumpforge/ps5-dump-forge.elf` exists and spawns Dump Forge via an elfldr
path GET; `/user/app/PDFG00001/sce_sys/param.json` exists; `/user/app/HYDR00001/...` did
not exist before the Hydra payload was tested (the old `hydra-tile` installer never ran).

---

## 6. Files

```
autoloader-1440/
├── README.md                    this file
├── LICENSE-GPL-3.0.txt          license of the vendored installer/common code (and this combined installer)
├── build.sh                     stage → AppCache/registry → docker compile → mirror
├── Makefile                     installer.elf build (run inside SDK image)
├── Dockerfile.sdk               ps5-autoloader-sdk:arm64 (SDK + libmicrohttpd 1.0.1)
├── tools/openurl.c              dev helper: open a URL in the system browser (used for the offline dry runs)
├── screenshots/                 headless UI previews + brand/social sources (see screenshots/README.md)
├── build/
│   ├── nerdynino-installer.elf  built installer (same bytes as payloads/ mirror)
│   └── dist/                    staged offline page tree (32 files + cache.appcache)
├── installer/
│   ├── assets/{icon.svg, icon0.png, logo.png, param.json, pldmgr_v0.6.6.elf}
│   ├── common/                  vendored ps5-webkit-remote-loader installer/common (GPL-3.0)
│   ├── include/{aldr.h, aldr_version.h, installer_config.h, payload_store.h,
│   │            file_registry.h, file_registry.c}   (generated: version, registry)
│   ├── page/{installer.html, app-index.html, main.js, pointer.html, hb.js}
│   ├── src/{main.c, http_server.c, payload_store.c}
│   └── tools/{build_deps.sh, gen_file_registry.py, gen_version.py, stage.py, verify_page.py}
└── (build/dist/cache.appcache etc.)

REPO/payloads/nerdynino-installer.elf     ← installer mirror (menu URL target)
REPO/payloads/pldmgr_v0.6.6.elf           ← Payload Manager mirror (already in elnino/payloads)
REPO/payloads/hydraps5.elf                ← HydraPS5 standalone (hydra-pkg; optional candidate)
document/en/ps5/index.html                ← one appended PAYLOADS button (NerdyNino)
document/en/ps5/elnino/...                ← untouched source bundle the page is built from
```

`build/dist` and `build/nerdynino-installer.elf` are regenerable (`./build.sh`); the source
of truth is `installer/` + `document/en/ps5/elnino/`. `.orig.html` files under
`installer/page/` are the unmodified itsPLK reference pages (for diffing).

---

## 7. Build

Requirements: Docker (colima), local image `leonida-ee-build:amd64` with the PS5 payload
SDK at `/opt/ps5-payload-sdk`, Python 3, Node (only for optional `node --check`). The
first build builds `ps5-autoloader-sdk:arm64` from `Dockerfile.sdk` (adds wget +
libmicrohttpd 1.0.1, same `build_deps.sh` as ps5-webkit-remote-loader):

```sh
cd autoloader-1440
./build.sh                 # stage, generate manifest+registry, docker make, mirror ELF
# optional:
./build.sh --no-docker     # only stage + registry
python3 installer/tools/verify_page.py   # manifest/URL/firmware-consistency checks
```

`build.sh` pins `BUILD_VERSION` (default `1.0.0`) and `BUILD_TIME` (UTC now) and exports
them so `aldr_version.h`, the page footer and the manifest comment all agree. Bump
`BUILD_VERSION` for a release; every build also changes the manifest's build-time comment,
which is enough for WebKit to see a new manifest and fetch the updated AppCache.
Outputs: `build/nerdynino-installer.elf` and `REPO/payloads/nerdynino-installer.elf`.

`verify_page.py` checks: every manifest entry exists; all 32 required URLs present; no
cache-busting query, no GitHub fallback, no `raw.githubusercontent.com`, no old `?uri=`
path; all six firmwares in offsets/calibration/supported.js; `__complete__` is last;
placeholders resolve; installer gate includes exactly the ElNino list and the old
3.00–13.60 Wobkot gate is gone.

Current build (v1.0.0, built 2026-12-25 03:27:08 UTC, `verify_page.py`: `OK: 32 cache
entries, v1.0.0, all required URLs present`):

| File | Size (B) | MD5 | SHA-256 |
|---|---:|---|---|
| `build/nerdynino-installer.elf` (also `payloads/nerdynino-installer.elf`) | 3,687,680 | `6505ae3d36c72a3fac67c8a33515c48e` | `bf822db57d36c4833acc2af379a55ed17e3d3011e9ad5ba6b921affedf0403dc` |
| `installer/assets/icon0.png` | 229,638 | — | — |
| `installer/assets/logo.png` | 69,288 | — | — |
| `build/dist/index.html` | 50,196 | — | — |

---

## 8. Updating / changing things

- **New page build**: `./build.sh` then run the installer again on the console (jailbroken,
  Mac up). Manifest comment changes → AppCache update → swapCache → reinstall.
- **New Payload Manager**: replace `installer/assets/pldmgr_v0.6.6.elf`, bump names in
  `payload_store.c` (`ALDR_PAYLOAD_PATH`), `main.js` (`AUTOLOAD_CANDIDATES`), rebuild.
- **Hydra**: drop `hydraps5.elf` at `/data/hydraps5/hydraps5.elf` (hydra-pkg's path) or
  upload through pldmgr; the cached page already probes it. No rebuild needed for
  `/data/hydraps5/hydraps5.elf`.
- **Tile name/title ID**: `installer/assets/param.json`, `aldr.h` (`ALDR_TITLE_ID`), README.
- **Ports**: `ALDR_PORT` 18181 (installer), `PAYLOAD_MANAGER_PORT` 8084, Hydra 8090.

---

## 9. Limitations / notes

- **Cold-boot path is the remaining hardware check**: the cached page → chain → local-file
  autoload → pldmgr handover was verified offline without a reboot (≈§5), but a fresh boot
  with no elfldr (full `P12FD_GPU_WRITE` path) has not been observed yet. If the tile does
  not come up or the chain misbehaves after a cold boot, the on-screen log is the thing to
  capture; fall back to the menu (the old DNS/PC flow) to reinstall.
- **Do not remove `NETWORK: *` from the manifest.** With a blocking whitelist the cached
  page can run the chain but may not fetch elfldr on 127.0.0.1:9021 (observed: `Load
  failed`); `verify_page.py` checks for the wildcard. (Dump Forge’s AppCache does the same.)
- **Firmware support**: the bundle keeps ElNino's full supported list
  (14.00, 14.10, 14.20, 14.22, 14.23, 14.40) and every offsets/calibration file; the
  installer gates on the same list. Only a 14.40 console was available for testing.
- **AppCache is WebKit-profile data** in `/user/home/<uid>/webkit/shell`: clearing browser
  data (or the installer's “Clear WebKit Data”) removes the cached page; run the installer
  again. The Payload Manager in `/data/nerdynino/` is unaffected.
- **The installer still needs the Mac** (one time): the ELF is fetched by elfldr from
  `https://manuals.playstation.net/payloads/nerdynino-installer.elf` (our DNS/HTTPS host),
  and the browser loads 127.0.0.1:18181 during install. After that, no network is used by
  the tile.
- **Chain stability** is ElNino's: if the heap groom/exploit fails, restart and retry (the
  page shows the restart banner). Running the tile again in the same boot should hit the
  chain's `ALREADY_JAILBROKEN|secflags-preset` short-circuit and then simply re-trigger
  the autoload.
- **HydraPS5 autoload is optional but now staged and verified**: it sits at
  `/data/pldmgr/payloads/local/hydraps5/hydraps5.elf` (uploaded via pldmgr; 30 MB, *not*
  embedded in the installer). On reboot the cached page starts it from that slot after
  Payload Manager. If pldmgr's own autoload list also includes Hydra you could get two
  spawns; only one can bind `:8090`. Old duplicate hydra processes from testing may linger
  harmlessly (they don't hold the port).
- Payload Manager v0.6.6 itself is itsPLK's; its UI/upload/autoload are unchanged.
- `hb.js` is a no-op stub; the original site had no hb.js either (the chain does
  `new Worker('/hb.js')` inside a try/catch). Listing it in AppCache keeps that request
  off the network.
- No `?full/debug/slow` boot.original.js dev switch offline.
- The installer clears WebKit data only for the *foreground* user (`sceUserServiceGetForegroundUser`),
  same as WKAL.

---

## 10. Credits / license

- **ElNino** chain — BreadJS, Ascend, GK1899 (and contributors). Copied from the working
  `document/en/ps5/elnino` bundle; `README` of the chain is at
  `document/en/ps5/elnino` source / BreadJS/elnino. Offline adaptations are described in §3.
- **ps5-webkit-autoloader** and **ps5-webkit-remote-loader installer/common** — itsPLK
  (GPL-3.0). The installer main loop/HTTP routes, AppCache registry generator, tile
  installer (`Wudg3Xe3heE`, after ftpsrv/John Törnblom), notifications, launcher,
  webkit cleaner, puff inflate and the libmicrohttpd build recipe come from there.
  Their GPL-3.0 license is in `LICENSE-GPL-3.0.txt`; the combined installer ELF is
  therefore GPL-3.0. The new NerdyNino page/glue code in this directory is offered under
  the repo's MIT license where compatible.
- **ps5-payload-sdk / elfldr** — John Törnblom and the ps5-payload-dev contributors.
- **Dump Forge** — for the launch-on-open local-file elfldr pattern (inspected in
  `ps5/launcher.c`, `app/src/launcher.ts`), which this reuses.
- **Payload Manager** — itsPLK (v0.6.6, unmodified).
- **HydraPS5 standalone payload** — hydra-pkg (unmodified; optional candidate).

NerdyNino is for research / homebrew; use at your own risk.
