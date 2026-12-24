//#region Errors
window.onerror = function (message, source, line, column, error) {
  let msg = message;

  if (error && error.stack) {
    msg += `\n${error.stack}`;
  } else {
    msg += `\n@${source}:${line}:${column}`;
  }

  logger.error(msg);
  return true;
};

window.onunhandledrejection = function (event) {
  const err = event.reason;

  let msg = err && err.message ? err.message : String(err);

  if (err && err.stack) {
    msg += `\n${err.stack}`;
  }

  logger.error(msg);
};
//#endregion

//#region Loader
const LOAD_TIMEOUT_MS = 15000;
// Offline: every asset is listed verbatim in cache.appcache. Do NOT add a
// cache-busting `?v=` query — AppCache matches URLs exactly, so a query string
// would miss the cache and try the network (and fail without a PC/server).

// Base URL for the rest of the src/ chain. Derived from where main.js itself
// was loaded from, so if index.html fell back to the GitHub Pages copy of
// main.js, its dependencies are pulled from the same origin rather than from
// the (possibly broken) host the page is served on.
const CHAIN_BASE = (function () {
  const self = document.currentScript && document.currentScript.src;
  // Strip the trailing "src/main.js" (and any query string) to get the root
  // that contains the src/ directory.
  const m = self && self.match(/^(.*\/)src\/main\.js(?:\?.*)?$/);
  return m ? m[1] : '';
})();

function load_script(src) {
  if (CHAIN_BASE && src.indexOf('://') === -1) {
    src = CHAIN_BASE + src;
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Timeout loading script: ${src}`));
    }, LOAD_TIMEOUT_MS);

    function cleanup() {
      clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
      script.remove();
    }

    script.src = src;
    script.onload = () => {
      cleanup();
      resolve();
    };
    script.onerror = () => {
      cleanup();
      reject(new Error(`Failed to load script: ${src}`));
    };

    document.head.appendChild(script);
  });
}
//#endregion

//#region Bootstrap
async function main() {
  await load_script('src/core.js');
  logger.init();

  version.init();

  await load_script('src/firmware/supported.js');

  if (version.console !== 5) throw new Error(`Unsupported console ${version.console}`);

  // Autodetect firmware, show it under the brand, and gate on the supported list.
  const fw_supported =
    typeof SUPPORTED_FIRMWARES !== 'undefined' && SUPPORTED_FIRMWARES.indexOf(FW_VERSION) !== -1;
  show_firmware(FW_VERSION, fw_supported);

  if (!fw_supported) {
    const list =
      typeof SUPPORTED_FIRMWARES !== 'undefined' ? SUPPORTED_FIRMWARES.join(', ') : '(none)';
    logger.info(`Firmware ${FW_VERSION} is not supported by ElNino.`);
    logger.info(`Supported firmwares: ${list}.`);
    set_status('Unsupported firmware');
    return;
  }

  logger.info(`Detected PS5 firmware ${FW_VERSION} — supported.`);

  await load_script(`src/firmware/offsets/${FW_VERSION}.js`);
  if (typeof OFFSETS === 'undefined' || OFFSETS.firmware !== FW_VERSION) {
    throw new Error(`Offsets do not match firmware ${FW_VERSION}`);
  }
  if (OFFSETS.calibrated === false) {
    logger.info(`offsets: placeholder values for ${FW_VERSION}`);
  }
  await load_script(`src/firmware/calibration/${FW_VERSION}.js`);
  if (typeof GEOMETRY === 'undefined' || GEOMETRY.firmware !== FW_VERSION) {
    throw new Error(`Calibration does not match firmware ${FW_VERSION}`);
  }
  if (!GEOMETRY.calibrated) {
    logger.info(`geometry: placeholder values for ${FW_VERSION}`);
  }
  await load_script('src/firmware/impl.js');
  await load_script('src/webkit/arw.js');
  // Offline bundle stages only the default fast boot script.
  await load_script('src/native/boot.fast.js');
  await load_script('src/native/rop.js');
  await load_script('src/native/call.js');
  await load_script('src/native/arena.js');
  await load_script('src/userland.js');
  await load_script('src/webkit/fontranges-entry.js');

  const result = await fontranges_main();

  if (!result.ok) {
    logger.error(`verdict: ${result.verdict}`);
    return;
  }

  show_success();
  logger.info(`pid = ${result.verdict}`);

  // Chain is done and elfldr is up on 127.0.0.1:9021. The NerdyNino installer
  // staged Payload Manager on the console's /data volume before it created
  // this tile, so ask elfldr to execute that local copy: a plain GET whose
  // path elfldr reads as a file: URI (the same launch-on-open mechanism the
  // Dump Forge cached page uses). No PC and no DNS are needed after install.
  try {
    logger.info('');
    logger.info('=== Jailbreak complete — launching Payload Manager from local storage… ===');
    set_status('Jailbroken — loading Payload Manager');
    const outcome = await autoload_staged_payloads();
    if (outcome.ok) {
      const isHydra = outcome.path.indexOf('hydra') !== -1;
      const port = isHydra ? 8090 : PAYLOAD_MANAGER_PORT;
      const label = isHydra ? 'HydraPS5' : 'Payload Manager';
      logger.info(`elfldr accepted ${outcome.path}${outcome.timed_out ? ' (socket still open while the payload starts)' : ''}.`);
      logger.info(`Waiting for ${label} on http://127.0.0.1:${port}/ …`);
      set_status(`Jailbroken — ${label} starting`);
      const up = await wait_for_local_http('http://127.0.0.1:' + port + '/', 30000);
      if (up) {
        logger.info(`${label} is ready: http://<PS5-IP>:${port}/ (or http://127.0.0.1:${port}/ on the console).`);
        if (isHydra) logger.info('The HydraPS5 tile (HYDR00001) is installed by the payload itself; launch it like any other tile.');
        else logger.info('Add payloads in Payload Manager; they are stored on the console and survive reboot.');
        set_status(`Jailbroken — ${label} ready`);
        show_payload_link(port, label);
        if (!isHydra) {
          // Optional second payload: if hydraps5.elf was dropped in one of the
          // staged locations (e.g. by the Hydra payload's own self-copy, or via
          // Dump Forge's file explorer) start it too. Absence is not an error.
          try {
            const hydro = await autoload_optional_hydra();
            if (hydro.ok) {
              logger.info(`elfldr accepted ${hydro.path} — waiting for HydraPS5 on http://127.0.0.1:8090/ …`);
              const hup = await wait_for_local_http('http://127.0.0.1:8090/', 30000);
              if (hup) {
                logger.info('HydraPS5 is up at http://<PS5-IP>:8090/ (its HYDR00001 tile is installed by the payload).');
                show_payload_link(8090, 'HydraPS5');
              } else {
                logger.info('HydraPS5 was handed to elfldr but :8090 is not answering yet — check again in a few seconds.');
              }
            } else {
              logger.info('Optional HydraPS5 payload not present in /data/nerdynino or /data/hydraps5 — skipped.');
            }
          } catch (e) {
            logger.info('Optional HydraPS5 autoload skipped: ' + ((e && e.message) || e));
          }
        }
      } else {
        logger.info(`elfldr took the ELF but :${port} is not answering yet. Give it a few seconds, then open http://<PS5-IP>:${port}/ from your computer.`);
        set_status('Jailbroken — elfldr running');
      }
    } else {
      logger.error('Autoload: ' + outcome.reason);
      logger.info('elfldr is running on 127.0.0.1:9021. Load an ELF via ?uri= or place one at ' + AUTOLOAD_CANDIDATES[0] + '.');
      set_status('Jailbroken — elfldr running');
    }
  } catch (e) {
    logger.error(`pldmgr autoload: ${(e && e.message) || e}`);
  }
}
//#endregion

//#region Offline payload autoload (elfldr local-file launch)
// Mirrors the launch-on-open request Dump Forge's cached page makes: a plain
// fetch to elfldr (127.0.0.1:9021) whose request path is a local file to
// execute. elfldr turns a GET path without ?uri= into `file:/<path>` and reads
// it from the console's own disk, so the ELF lives in /data/nerdynino/ and no
// PC / DNS / AppCache access is needed by elfldr.
const ELFLDR_BASE = 'http://127.0.0.1:9021';
const PAYLOAD_MANAGER_PORT = 8084;
// Payload Manager is staged by the installer. hydraps5.elf is optional: if it
// exists in /data/nerdynino (or /data/hydraps5) it is tried only after
// Payload Manager is found missing. Candidates are probed in order; an
// "Error reading" reply from elfldr means that path is not on disk.
const HYDRA_CANDIDATES = [
  '/data/nerdynino/hydraps5.elf',
  '/data/hydraps5/hydraps5.elf',
  // pldmgr v0.6.6 "Upload ELF Payload" stores local uploads in a slot under
  // /data/pldmgr/payloads/local/<key>/ — uploading hydraps5.elf there yields
  // this path (slot key = filename without .elf).
  '/data/pldmgr/payloads/local/hydraps5/hydraps5.elf',
];
const AUTOLOAD_CANDIDATES = [
  '/data/nerdynino/pldmgr_v0.6.6.elf',
].concat(HYDRA_CANDIDATES);

// Like Dump Forge's fetchText helper: resolves {headers:true} if the response
// headers arrived but the body never ended before the deadline (elfldr can
// keep the connection open while it spawns), {headers:false} if the loader
// did not answer at all, and {status,text} for a clean reply.
async function elfldr_get(url, ms) {
  let headers = false;
  let timer;
  let abort = null;
  try { abort = new AbortController(); } catch (e) { abort = null; }
  const deadline = new Promise((resolve) => {
    timer = setTimeout(() => {
      try { if (abort) abort.abort(); } catch (e) {}
      resolve({ headers: headers, timed_out: true });
    }, ms);
  });
  const attempt = (async () => {
    try {
      const res = await fetch(url, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        cache: 'no-store',
        signal: abort ? abort.signal : undefined,
      });
      headers = true;
      let text = '';
      try { text = await res.text(); } catch (e) {}
      return { headers: true, status: res.status, text: text };
    } catch (e) {
      return { headers: headers, error: String((e && e.message) || e) };
    }
  })();
  const result = await Promise.race([attempt, deadline]);
  clearTimeout(timer);
  return result;
}

async function autoload_staged_payloads() {
  // The chain has only just triggered the elfldr entry: it may take a moment
  // to bind 127.0.0.1:9021. Retry while the loader is not listening; once it
  // answers, probe the candidate paths in order. A reply containing
  // "Error reading" means that path is not on disk.
  const deadline = Date.now() + 20000;
  let lastError = 'no headers';
  while (Date.now() < deadline) {
    let loader_answered = false;
    for (let i = 0; i < AUTOLOAD_CANDIDATES.length; i++) {
      const path = AUTOLOAD_CANDIDATES[i];
      const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      const url = ELFLDR_BASE + path + '?pipe=0&n=' + nonce;
      logger.info(`elfldr ← ${path}`);
      const r = await elfldr_get(url, 10000);
      if (!r.headers) {
        lastError = r.error || 'no headers';
        continue; // loader not up yet, or this attempt died before headers
      }
      loader_answered = true;
      if (r.timed_out) return { ok: true, path: path, timed_out: true };
      if (r.status !== 200) continue;
      const text = typeof r.text === 'string' ? r.text : '';
      if (text.indexOf('Error reading') !== -1) continue; // not on disk; try the next candidate
      if (text.indexOf('Error spawning') !== -1) { logger.error(`elfldr could not spawn ${path}`); continue; }
      return { ok: true, path: path, timed_out: false };
    }
    if (loader_answered) {
      return { ok: false, reason: 'no staged payload found (tried ' + AUTOLOAD_CANDIDATES.join(', ') + ')' };
    }
    logger.info('elfldr is not listening on 127.0.0.1:9021 yet — retrying…');
    await new Promise((resolve) => setTimeout(resolve, 600));
  }
  return { ok: false, reason: 'elfldr did not answer on 127.0.0.1:9021 within 20s (' + lastError + ')' };
}

// Best-effort optional HydraPS5 start once Payload Manager is up. Each
// candidate is probed with the same elfldr local-file GET; "Error reading"
// simply means that file is not staged. Never surfaces an error banner.
async function autoload_optional_hydra() {
  for (let i = 0; i < HYDRA_CANDIDATES.length; i++) {
    const path = HYDRA_CANDIDATES[i];
    const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const url = ELFLDR_BASE + path + '?pipe=0&n=' + nonce;
    logger.info(`elfldr (optional) ← ${path}`);
    const r = await elfldr_get(url, 15000);
    if (!r.headers) return { ok: false };
    if (r.timed_out) return { ok: true, path: path, timed_out: true };
    if (r.status !== 200) continue;
    const text = typeof r.text === 'string' ? r.text : '';
    if (text.indexOf('Error reading') !== -1) continue;
    if (text.indexOf('Error spawning') !== -1) { logger.info(`elfldr could not spawn ${path}`); continue; }
    return { ok: true, path: path, timed_out: false };
  }
  return { ok: false };
}

async function wait_for_local_http(url, ms) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url + (url.indexOf('?') === -1 ? '?' : '&') + 'probe=' + Date.now(), {
        method: 'GET',
        mode: 'no-cors',
        credentials: 'omit',
        cache: 'no-store',
      });
      if (res) return true;
    } catch (e) {}
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }
  return false;
}

// After the payload's web server answers, expose a tappable way into its UI
// from inside the PS5 browser. (The page stays on the logs; no auto-redirect.)
function show_payload_link(port, label) {
  try {
    const el = document.getElementById('success-banner');
    if (!el) return;
    const link = document.createElement('a');
    link.href = 'http://127.0.0.1:' + port + '/';
    link.textContent = '\u2192 Open ' + label + ' UI';
    link.style.cssText = 'display:inline-block;margin-top:10px;padding:8px 14px;border:1px solid #2a6a8a;border-radius:6px;color:#9fe3ff;text-decoration:none;font-weight:600';
    el.hidden = false;
    el.appendChild(document.createElement('br'));
    el.appendChild(link);
  } catch (ignore_link) {}
}
//#endregion

//#region Firmware UI
// Shows the autodetected firmware under the brand line and colours it by support.
function show_firmware(fw, supported) {
  try {
    const el = document.getElementById('fw-detect');
    if (!el) return;
    el.textContent = `PS5 firmware ${fw} — ${supported ? 'supported' : 'not supported'}`;
    el.classList.remove('fw-ok', 'fw-bad');
    el.classList.add(supported ? 'fw-ok' : 'fw-bad');
    el.hidden = false;
  } catch (ignore) {}
}

// Updates the console status pill (e.g. "Ready" -> "Unsupported firmware").
function set_status(text) {
  try {
    const t = document.getElementById('status-text');
    if (t) t.textContent = text;
  } catch (ignore) {}
}

// Shown once when the chain succeeds: a success banner at the bottom (the green
// twin of the red restart banner) telling the user the jailbreak is done.
function show_success() {
  try {
    const el = document.getElementById('success-banner');
    if (el) {
      el.innerHTML =
        '\uD83C\uDFC4 <strong>Jailbreak complete!</strong> ElNino rode the wave all the way in &mdash; your PS5 is yours now. Go have some fun. \uD83E\uDD19';
      el.hidden = false;
    }
    set_status('Jailbroken');
  } catch (ignore) {}
}
//#endregion

main().catch((error) => logger.error((error && error.stack) || error));
