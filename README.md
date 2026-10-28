# FLI AV Asset Tracker

A free, no-server inventory tool for FIRST Long Island's AV equipment (cameras, monitors, laptops,
batteries, speakers, stands, etc.).

- **Front end:** one static file, `index.html`, hosted in a Google Cloud Storage bucket
  (`fliav.djgreen.org`). Plain HTML + JavaScript, no build step.
- **Database:** a Google Sheet (`Assets` tab for inventory, `Log` tab for an audit trail).
- **Backend:** `Code.gs`, a Google Apps Script web app bound to that Sheet. It checks a passcode
  on every request: an editor passcode (add/edit/delete/import) and a view-only passcode.

## Features
- Scan tags with a USB (keyboard-mode) scanner: known tag opens the item, unknown `FLI####`
  tag opens the Add form pre-filled.
- Phone camera scanning (Code 128, plus UPC/EAN/QR for search) with zoom, light, camera switch,
  and a hi-res snapshot mode. Needs https, so on phones use
  `https://storage.googleapis.com/fliav.djgreen.org/index.html`.
- Sortable/filterable table, CSV import/export, `No Label` items, category/location suggestions.

## Files
| File | Purpose |
|------|---------|
| `index.html` | The whole web app. Set `SCRIPT_URL` near the top of the script. Blank = demo mode (passcodes `edit` / `view`, fake data). |
| `Code.gs` | Apps Script backend; paste into the Sheet's Apps Script editor. |
| `SETUP.md` | Step-by-step setup, daily use, and hosting notes. |
| `HOSTING.md` | **Where it's hosted, links, Cloud Console steps, how to update, cache workaround.** Start here if you inherit this. |
| `CHANGELOG.md` | Version history. Bump `APP_VERSION` in `index.html` and add an entry for each change. |

## Quick start
See [SETUP.md](SETUP.md). To try it with no setup, open `index.html` in a browser (demo mode).

## Deploying an update
Upload `index.html` to the bucket with the Cache-Control header set so changes show right away:

```
gcloud storage cp index.html gs://fliav.djgreen.org/index.html --cache-control="no-cache, max-age=0"
```

The bucket uses uniform access with `allUsers` as Storage Object Viewer, so uploaded files are
public automatically. If `Code.gs` changes, redeploy it too (Deploy > Manage deployments >
New version); the URL stays the same.

## Notes
- `index.html` contains the Apps Script web app URL. It's useless without a passcode, but keep
  that in mind if this repo is ever made public. Passcodes themselves are stored only in the
  Apps Script project's Script Properties, never in this repo.
