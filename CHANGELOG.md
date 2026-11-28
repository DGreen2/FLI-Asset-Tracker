# FLI AV Asset Tracker - Changelog

The version shows in the page header (and on the sign-in screen). It is set by `APP_VERSION`
near the top of the script in `docs/index.html`. `Code.gs` (the Apps Script backend) has not changed
since v1.0; if it ever does, that will be noted here and needs a new deployment version.

## Unreleased - 2026-11-28 (hosting move, no app change)
- Moved from a Google Cloud Storage bucket to GitHub Pages (https://fliav.djgreen.org/, now with https).
- `index.html` moved to `docs/index.html` (published folder), with `docs/CNAME`. Docs updated.

## v1.5 - 2026-10-23
- Camera: Light (flashlight) button is always shown; if the phone/browser doesn't expose the
  torch to web pages (e.g. iPhone Safari), it says so instead of hiding.
- Camera: requests up to 4K video for more pixels on small barcodes.
- Camera: new "Hi-res snap" button (where supported) reads a full-resolution still photo.
- Camera: manual Focus slider and Auto button on phones that expose focus distance.
- Camera: tapping the picture now says when tap-to-focus isn't supported.

## v1.4 - 2026-10-23
- Version number shown in the header and on the sign-in screen.

## v1.3 - 2026-10-23
- Camera: requests 1920x1080 and continuous autofocus; tap to refocus where supported.
- Camera: zoom slider, light button, and camera-switch button (when the phone offers them).
- Camera: also reads UPC/EAN/QR codes (non-tag values just search the table).
- Camera: diagnostic line (reader, resolution, focus modes).

## v1.2 - 2026-10-22
- Phone camera scanning ("Scan" button): built-in browser reader with ZXing fallback, Code 128.
  Needs https (use the storage.googleapis.com link).

## v1.1 - 2026-10-22
- Location dropdown now: Closing kit, Coffin, Laptop tote, Loose in trailer, Marshall case,
  OBSBOT case (alphabetical; other values can still be typed in).

## v1.0 - 2026-10-22
- First release: Google Sheet + Apps Script backend, single-file web UI, USB-scanner workflow,
  editor/view-only passcodes, Log tab, sortable/filterable table, CSV import/export,
  "No Label" items, category suggestions.
