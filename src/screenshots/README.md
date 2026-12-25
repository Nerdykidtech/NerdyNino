# NerdyNino UI screenshots

Headless-Chrome renders of the final **v1.0.0 / 2026-12-25 03:27:08 UTC** build
(`md5 6505ae3d36c72a3fac67c8a33515c48e`), taken at the PS5 browser size (1280×720)
plus desktop/mobile widths. They are **UI previews, not hardware captures**.

Chrome no longer implements HTML5 AppCache, so the install-state screenshots apply the
same classes/text the page's own JS applies (progress 63 %, success, repair overlay); the
chain-page screenshot fills the console with sample log lines from the 14.40 hardware run.
The actual state machine was separately exercised in headless Chrome with a mocked
`applicationCache` (cache progress → `cached` → `/install` → success; `updateready` →
`swapCache` → success; `error` → repair overlay → cancel) with no JS exceptions — see
the repo's design notes. The real gate remains the console.

| File | Shows |
|---|---|
| `installer-1280x720.png` | Installer page, 63 % caching (main preview) |
| `installer-initial-1280x720.png` | Installer page, first paint (0 %, no log yet) |
| `installer-success-1280x720.png` | Installer page, "NerdyNino installed" (steps: Done) |
| `installer-error-1280x720.png` | Installer page + "cached page looks incomplete" repair dialog |
| `installer-1920x1080.png` | Installer page on a 1920×1080 desktop |
| `installer-mobile-390.png` | Installer page at 390 px wide (full height) |
| `pointer-1280x720.png` | `/app/index.html` pointer / "Preparing NerdyNino…" loading screen |
| `pointer-mobile-390.png` | Pointer screen at 390×844 |
| `chain-initial-1280x720.png` | Cached ElNino chain page, first paint |
| `chain-success-1280x720.png` | Cached ElNino chain page, jailed + Payload Manager ready (sample logs) |
| `brand-sheet.png` | Icon at home-screen sizes (dark + light), palette, wordmark |
| `social-preview.png` | 1280×640 GitHub social preview |
| `social-preview.html`, `brand-sheet.html` | Editable sources (reference `../installer/assets/icon.svg`) |

Render sources: the staged pages in `build/dist` with `[[VERSION_PLACEHOLDER]]` /
`[[BUILD_TIME_PLACEHOLDER]]` / `[[APP_DIR_PLACEHOLDER]]` substituted exactly as
`installer/tools/gen_file_registry.py` does when it embeds them in the installer ELF.
Screenshots were captured with Chrome 159 via the DevTools Protocol at 1× DPR.
