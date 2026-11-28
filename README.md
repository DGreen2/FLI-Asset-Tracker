# FLI AV Asset Tracker

A free, no-server inventory tool for FIRST Long Island's AV equipment (cameras, monitors, laptops,
batteries, speakers, stands, etc.).

- **Front end:** one static file, `docs/index.html`, hosted on GitHub Pages at
  https://fliav.djgreen.org/. Plain HTML + JavaScript, no build step.
- **Database:** a Google Sheet (`Assets` tab for inventory, `Log` tab for an audit trail).
- **Backend:** `Code.gs`, a Google Apps Script web app bound to that Sheet. It checks a passcode
  on every request: an editor passcode (add/edit/delete/import) and a view-only passcode.

## Features
- Scan tags with a USB (keyboard-mode) scanner: known tag opens the item, unknown `FLI####`
  tag opens the Add form pre-filled.
- Phone camera scanning (Code 128, plus UPC/EAN/QR for search) with zoom, light, camera switch,
  and a hi-res snapshot mode. Needs https, which the Pages site provides.
- Sortable/filterable table, CSV import/export, `No Label` items, category/location suggestions.

## Files
| File | Purpose |
|------|---------|
| `docs/index.html` | The whole web app (this folder is what GitHub Pages publishes, along with `docs/CNAME`). Set `SCRIPT_URL` near the top of the script. Blank = demo mode (passcodes `edit` / `view`, fake data). |
| `Code.gs` | Apps Script backend; paste into the Sheet's Apps Script editor. |
| `SETUP.md` | Step-by-step setup, daily use, and hosting notes. |
| `HOSTING.md` | **Where it's hosted, links, Cloud Console steps, how to update, cache workaround.** Start here if you inherit this. |
| `CHANGELOG.md` | Version history. Bump `APP_VERSION` in `docs/index.html` and add an entry for each change. |

## Quick start
See [SETUP.md](SETUP.md). To try it with no setup, open `docs/index.html` in a browser (demo mode).

## Deploying an update
Edit `docs/index.html`, bump `APP_VERSION`, add a CHANGELOG entry, then commit and push to `main`.
GitHub Pages republishes in a minute or two. If the old page still shows, add `?v=new1` (then
`?v=new2`, ...) to the address. See [HOSTING.md](HOSTING.md). If `Code.gs` changes, redeploy it too
(Deploy > Manage deployments > New version); the URL stays the same.

## Notes
- `docs/index.html` contains the Apps Script web app URL. It's useless without a passcode, but keep
  that in mind if this repo is ever made public. Passcodes themselves are stored only in the
  Apps Script project's Script Properties, never in this repo.
