# NerdyNino UI screenshots

Headless-Chrome renders at the PS5 browser size (1280×720) plus a mobile width.
They are **UI previews, not hardware captures**.

Chrome no longer implements HTML5 AppCache, so the live installer state machine (progress →
`cached` → `/install`, `updateready` → `swapCache`, error → repair overlay) can't be
screenshotted in desktop Chrome; it was exercised with a mocked `applicationCache` in
headless Chrome instead (no JS exceptions). The real gate is the console.

| File | Shows |
|---|---|
| `pointer-1280x720.png` | `/app/index.html` pointer / "Preparing NerdyNino…" loading screen |
| `pointer-mobile-390.png` | Pointer screen at 390×844 |
| `chain-initial-1280x720.png` | Cached ElNino chain page (NerdyNino skin), first paint |
| `brand-sheet.png` | Icon at home-screen sizes (dark + light), palette, wordmark |
| `social-preview.png` | 1280×640 GitHub social preview |
| `social-preview.html`, `brand-sheet.html` | Editable sources (reference `../installer/assets/icon.svg`) |

Render sources: the staged pages in `build/dist` with `[[VERSION_PLACEHOLDER]]` /
`[[BUILD_TIME_PLACEHOLDER]]` / `[[APP_DIR_PLACEHOLDER]]` substituted, captured with
Chrome via the DevTools Protocol at 1× DPR.
