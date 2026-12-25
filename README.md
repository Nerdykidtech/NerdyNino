<div align="center">

<img src="assets/social-preview.png" alt="NerdyNino — ElNino offline autoloader for PS5" width="100%" />

# NerdyNino

### Tap once. PS5 jailbreak from your home screen — offline.

**An offline, homescreen autoloader for the [ElNino](https://github.com/BreadJS/elnino) chain — by [@NerdyKidTech](https://github.com/Nerdykidtech).**

[![PS5 14.40](https://img.shields.io/badge/PS5-14.40%20tested-e6002a?style=for-the-badge)](#-supported-firmware)
[![ElNino](https://img.shields.io/badge/chain-ElNino-8b5cf6?style=for-the-badge)](https://github.com/BreadJS/elnino)
[![Offline](https://img.shields.io/badge/no%20DNS%20%C2%B7%20no%20PC-2ea44f?style=for-the-badge)](#-how-it-works)
[![License](https://img.shields.io/badge/license-MIT%20%2B%20GPL--3.0-blue?style=for-the-badge)](#-credits--license)
[![by NerdyKidTech](https://img.shields.io/badge/by-NerdyKidTech-8b5cf6?style=for-the-badge&logo=github)](https://github.com/Nerdykidtech)
[![GitHub repo](https://img.shields.io/badge/GitHub-Nerdykidtech%2FNerdyNino-181717?style=for-the-badge&logo=github)](https://github.com/Nerdykidtech/NerdyNino)
[![Latest release](https://img.shields.io/github/v/release/Nerdykidtech/NerdyNino?style=for-the-badge&color=8b5cf6)](https://github.com/Nerdykidtech/NerdyNino/releases/latest)

</div>

---

## ✨ What is NerdyNino?

**NerdyNino turns ElNino into a one-tap home-screen app.**

One time — while your PS5 is already jailbroken — an installer caches the entire ElNino
chain inside the console's own **AppCache** and puts a **NerdyNino** tile on your home
screen.

After that, every boot is just:

> **Tap NerdyNino → ElNino runs from the console itself → kernel R/W → ★Debug Settings → elfldr → Payload Manager.**

**No DNS hijack. No PC. No server.**

---

## ⚡ Features

- 🏠 **Home-screen tile** — titleId `AUTO00001`, deeplink into the cached ElNino page
- 📴 **Fully offline after install** — a 32-entry AppCache holds the whole chain: ElNino JS,
  every firmware offset/calibration file, `elfldr.elf` and the adapted loader page
- 🎮 **Full ElNino chain** — FontRanges native → `setjmp`/`setcontext` → kernel R/W →
  `security_flags` patch (**★ Debug Settings**)
- 🧩 **Autoloads Payload Manager** — `/data/nerdynino/pldmgr_v0.6.6.elf` is launched through
  elfldr's local-file path (`127.0.0.1:9021/data/…`) right after the chain succeeds
- 🧬 **All ElNino firmware branches bundled** — picked automatically from the User-Agent
- 🔁 **Re-installable** — run the installer again to update the cached bundle

---

## 🖼️ Screens

<table>
<tr>
<td width="50%"><img src="src/screenshots/installer-1280x720.png" alt="NerdyNino installer, caching the ElNino chain"></td>
<td width="50%"><img src="src/screenshots/chain-success-1280x720.png" alt="Cached ElNino chain page inside NerdyNino"></td>
</tr>
<tr>
<td align="center"><sub><b>Installer</b> — caches the chain, stages Payload Manager, installs the tile</sub></td>
<td align="center"><sub><b>Cached ElNino page</b> — offline log console + Payload Manager handover</sub></td>
</tr>
</table>

Also: [loading screen](src/screenshots/pointer-1280x720.png) · [install success](src/screenshots/installer-success-1280x720.png) ·
[brand sheet](assets/brand-sheet.png) · [all screenshots](src/screenshots/README.md).

> UI previews rendered in headless Chrome at the PS5 browser size (1280×720); install
> states are simulated (Chrome has no AppCache) and the chain log is sample output — not
> hardware captures. The brand is a gradient **N** monogram on a midnight aurora tile:
> source [`assets/icon.svg`](assets/icon.svg) → `icon0.png` (512×512), `logo.png` (256×256),
> [`assets/social-preview.png`](assets/social-preview.png) (1280×640). Editable
> [`social-preview.html`](assets/social-preview.html) / [`brand-sheet.html`](assets/brand-sheet.html).

---

## 📱 Supported firmware

| Firmware | Status |
| :---: | :--- |
| **14.40** | ✅ **Tested** — retail PS5 |
| 14.23 | ⚪ Untested |
| 14.22 | ⚪ Untested |
| 14.20 | ⚪ Untested |
| 14.10 | ⚪ Untested |
| 14.00 | ⚪ Untested |

> **Tested on 14.40 only.** In theory it works on **every firmware ElNino supports** — it is
> the same ElNino chain, the same per-firmware offsets, and the firmware is auto-detected from
> the User-Agent. We just only had a 14.40 console to test on.
>
> **Testers very welcome** — if you try it on another firmware, open an issue with your result.

---

## 🚀 Install (one time)

### Download

Grab **`nerdynino-installer.elf`** from the [latest release](https://github.com/Nerdykidtech/NerdyNino/releases/latest) — or build it from `src/` (`./build.sh`).

### Prerequisites

- PS5 on 14.40, **already jailbroken** (elfldr listening on `127.0.0.1:9021`)
- the host setup you already use to serve ElNino (DNS → your HTTPS host), or any way to
  deliver the installer ELF and the ElNino files to the console

### Steps

1. **Load the installer** — from the menu → *PAYLOADS* → **Install NerdyNino offline
   autoloader tile (AUTO00001)**, or open this on the PS5 browser:

   ```
   http://127.0.0.1:9021/?uri=https%3A%2F%2Fmanuals.playstation.net%2Fpayloads%2Fnerdynino-installer.elf
   ```

2. The installer ELF starts a tiny HTTP server on `127.0.0.1:18181`, opens the browser and
   **caches 32 files into AppCache** (progress is shown on the page). When done it stages
   `/data/nerdynino/pldmgr_v0.6.6.elf` and registers the **NerdyNino** tile.

3. Wait until the page says **“NerdyNino installed”**.

4. **Reboot the PS5.**

5. Launch the **NerdyNino** tile on the home screen.

### After the reboot

- The tile opens `http://127.0.0.1:18181/app/index.html` — nothing is listening there any
  more; WebKit serves the whole page from **AppCache**.
- The ElNino chain runs exactly as it does normally (no `?v=` cache-busters, no GitHub
  fallback, no telemetry): logs → `✓ ELF: executed` → `pid = P12FD_GPU_WRITE|…` →
  `=== Jailbreak complete — launching Payload Manager from local storage… ===` →
  `Payload Manager is ready …`.
- **★ Debug Settings** is unlocked (security_flags patched).
- **Payload Manager** is up on `:8084`, **elfldr** on `:9021`.

---

## 🔬 How it works

```
 one-time install                          after reboot — no PC, no DNS, no server
 ─────────────────                         ────────────────────────────────────────
 installer ELF (3.7 MB)                    NerdyNino tile (AUTO00001)
   └─ tiny MHD server 127.0.0.1:18181        └─ http://127.0.0.1:18181/app/index.html
        └─ browser loads page ──► AppCache        └─ served from AppCache (offline)
             32 entries cached                        └─ ElNino chain runs
             /install:                                  FontRanges → kernel R/W
               • /data/nerdynino/pldmgr_v0.6.6.elf        → security_flags → ★Debug Settings
               • tile AUTO00001 (deeplink)                → elfldr on 127.0.0.1:9021
                                                         └─ fetch 127.0.0.1:9021/data/nerdynino/pldmgr_v0.6.6.elf
                                                              └─ elfldr reads the local file → spawns
                                                                 Payload Manager → :8084
```

**Key pieces**

- **Installer** — built on the itsPLK WebKit-Autoloader-style MHD server + remote-loader
  `installer/common` (GPL-3.0); serves the offline page, generates the AppCache registry,
  stages Payload Manager to `/data/nerdynino/` and registers the tile via
  `sceAppInstUtilAppInstallTitleDir`.
- **Cached page** — ElNino adapted for offline use: no cache-busters, no CDN fallback,
  `PROBE_SEND=false`, all six firmware branches kept.
- **`cache.appcache`** — needs `NETWORK: *` (without it the AppCache online whitelist blocks
  the post-chain `127.0.0.1:9021` fetch — that was the last bug found).
- **Autoload** — after the chain succeeds the page fetches
  `http://127.0.0.1:9021/data/nerdynino/pldmgr_v0.6.6.elf?pipe=0`; elfldr reads the local
  file and spawns it (the same trick Dump Forge uses), then the page waits for `:8084`.
- **HydraPS5 autoload** — the standalone HydraPS5 payload (`hydraps5.elf`) is looked up as a
  best-effort candidate in `/data/nerdynino/hydraps5.elf`, `/data/hydraps5/hydraps5.elf`,
  `/data/pldmgr/payloads/local/hydraps5/hydraps5.elf` — one tile launch brings up
  **Payload Manager (:8084) + HydraPS5 (:8090)**.

---

## 📦 Repo layout

```
installer/nerdynino-installer.elf   prebuilt installer (3.7 MB, 3,687,680 B)
installer/pldmgr_v0.6.6.elf         Payload Manager staged to /data/nerdynino/
src/                                installer source, AppCache page glue, build scripts
src/README.md                       full design notes, hardware evidence, limitations
src/screenshots/                    headless UI previews + screenshot sources
assets/                             brand: icon.svg, icon0.png, logo.png,
                                    social-preview.png/.html, brand-sheet.png/.html
```

---

## 🔐 Hashes

| File | Size | MD5 | SHA-256 |
|---|---:|---|---|
| `installer/nerdynino-installer.elf` | 3,687,680 | `6505ae3d36c72a3fac67c8a33515c48e` | `bf822db57d36c4833acc2af379a55ed17e3d3011e9ad5ba6b921affedf0403dc` |

Build **v1.0.0**, built **2026-12-25 03:27:08 UTC** — the UI/branding refresh. It keeps the
same installer logic, 32-entry AppCache and ElNino chain files as the 14.40 hardware-tested
build (2026-12-24 23:01:35 UTC, md5 `694c42a49c88b54729aee0e4993c6dc6`); only the installer
page, pointer page, cached-chain-page skin, GitHub links and tile/logo artwork changed.
The refresh build has not been re-run on a console yet — re-run the installer from the
jailbroken menu to refresh the cached page + tile. See
[`src/README.md`](src/README.md) for the detailed build notes and hardware evidence.

---

## 🧠 Credits

- **ElNino** — **BreadJS**, **Ascend**, **GK1899** and contributors — the exploit chain this
  autoloader runs. <https://github.com/BreadJS/elnino>
- **14.40 support** — **sidharthify** (ElNino PR #39: 14.40 offsets, GOT/heap/native-chain
  changes, patched elfldr / Payload Manager).
- **ps5-webkit-autoloader** & **ps5-webkit-remote-loader** (`installer/common`) — **itsPLK**
  (GPL-3.0) — installer main loop/HTTP routes, AppCache registry generator, tile installer
  (`Wudg3Xe3heE`), notifications, launcher, libmicrohttpd build recipe.
- **ps5-payload-sdk** / **elfldr** — **John Törnblom** and the ps5-payload-dev contributors.
- **Dump Forge** — the launch-on-open local-file elfldr pattern this reuses.
- **Payload Manager** — itsPLK (v0.6.6, unmodified).
- **HydraPS5** standalone payload — hydra-pkg (optional autoload candidate).

---

## ❓ FAQ

**Do I need my PC after installing?**
No. The tile, the chain and the payloads all live on the console. The only time you need a
PC/server is the one-time install (to deliver the installer ELF + ElNino files).

**Do I need to change DNS every time?**
No. After the install, the tile is a home-screen app that runs from AppCache.

**It didn't show the tile after the installer.**
Reboot once — the PS5 enumerates a newly registered title at boot.

**The tile shows but the page fails.**
Re-install: reboot, get back to a jailbroken state, load the installer again (refreshes the
AppCache). The on-screen ElNino log text is the diagnostic.

**Will it work on 14.00–14.23 / 14.42?**
All ElNino firmware files are bundled and auto-detected; we only tested 14.40. Testers
welcome (14.42 is not in ElNino's supported list — unofficial).

**Why does it need `NETWORK: *` in the AppCache manifest?**
Without it the AppCache online whitelist blocks the post-chain local fetch to
`127.0.0.1:9021` (and any beacons).

**Does this change my console permanently?**
It installs one home-screen tile (`AUTO00001`) and files in `/data/nerdynino/`. It runs the
same ElNino chain — anything ElNino does to the console is what this does.

---

## ⚠️ Disclaimer

For research and homebrew use on your own console. Use at your own risk — jailbreaking can
brick or ban your console. Not affiliated with Sony Interactive Entertainment, Rockstar
Games, BreadJS / the ElNino team, itsPLK, or any of the credited projects.

---

## 📜 License / credits & license

- New NerdyNino page glue / build scripts — **MIT** (see `LICENSE`).
- Vendored `src/installer/common` (from ps5-webkit-remote-loader) — **GPL-3.0**
  (`LICENSE-GPL-3.0.txt`); the combined installer ELF is therefore **GPL-3.0**.
- ElNino chain — see its repository for its license.
