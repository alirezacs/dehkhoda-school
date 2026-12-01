# Fixes (code only — images untouched)

## Theme (white/dark mismatches)
- One theme system: `theme.js` (loaded in <head>) sets `<html data-theme>` before first paint; all colours are CSS tokens in `style.css`.
- teachers/directory/sample pages were hard-coded dark/light and ignored the toggle → now follow it, also inside the modal iframe (postMessage sync).
- `--navy` was reused as heading colour AND background; split into `--heading` / `--navy`. `--surface` now changes with the theme (product cards, cart, modal, honor cards no longer stay white in dark mode).
- Light mode: achievement cards (white text on white), notice-form headings, dimmed nav icons fixed.
- Removed dead CSS: `body.dark-mode`, `* head-teacher {…}` etc., superseded `body.theme-*` override layers.
- directory.css / sample-questions.css rewritten on the same tokens.

## JS
- Crash on reload for returning visitors (TDZ: `schoolNotices` used before declaration) fixed — it stopped the store/cart code.
- Removed duplicate firework + ripple engines (two `#fireworks-container`s).
- Honors page: "تغییر رشته" kept `type=honors`; back link/Escape inside the modal now close the modal instead of loading the site inside itself.
- Storage access wrapped in try/catch.

## HTML
- index.html: added missing `</html>`, removed duplicate preconnect, stray text in an image box, unescaped `&`.

## Update 2
- Missing student/honor images now show a neat placeholder instead of the alt text overflowing the circle.
- Teachers panel: managers (logged in on the home page) can add / edit / delete teachers with name, subject, notes and photo (auto-resized), plus backup/restore JSON. Static teachers for all visitors go in `TEACHERS` in teachers-data.js.

## Update 3
- **Saving for everyone:** `school-data.js` + `site-data.js`. Manager edits (notices, teachers) save instantly in the browser; "انتشار برای همه" downloads a new `site-data.js`. Replace the file in the site folder/host and every visitor (student or guest) sees the new data. The newest of local vs published is shown per section.
- **Sample questions section** (`#samples`) on index.html: one card per track opening the sample-questions window directly on that track's subjects (`sample-questions.html?track=math|experimental|humanities`). Nav, hero shortcut and footer now point to it.
