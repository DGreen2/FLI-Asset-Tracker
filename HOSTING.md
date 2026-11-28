# Hosting & Updating Notes (read this first if you inherit the project)

## Where everything lives
| Piece | Location |
|-------|----------|
| Web page (`docs/index.html`) | **GitHub Pages**, served from the `/docs` folder of the `main` branch of `DGreen2/FLI-Asset-Tracker` |
| Public address | https://fliav.djgreen.org/ (https works, so phone camera scanning works) |
| Database | Google Sheet "FLI AV Assets" (tabs: `Assets`, `Log`) |
| Backend | Apps Script bound to that Sheet (**Extensions > Apps Script**), deployed as a Web app. Its `/exec` URL is `SCRIPT_URL` in `docs/index.html` |
| Passcodes | Apps Script **Project Settings > Script Properties**: `EDIT_PASSCODE`, `VIEW_PASSCODE` (not stored in this repo) |
| Domain / DNS | `djgreen.org` at Squarespace. CNAME `fliav` -> `dgreen2.github.io` |

Only the `docs/` folder is published (`index.html` and the `CNAME` file). `Code.gs` and the `.md`
files in the repo root are not part of the website. (The repo itself is public, so they're still
visible on GitHub.)

## Links
- Live site: https://fliav.djgreen.org/
- Repo: https://github.com/DGreen2/FLI-Asset-Tracker
- Pages settings: https://github.com/DGreen2/FLI-Asset-Tracker/settings/pages

## One-time Pages setup (already done; here in case it's ever rebuilt)
1. `docs/CNAME` contains `fliav.djgreen.org` (keep this file, or the custom domain gets dropped on deploy).
2. Repo **Settings > Pages**: Source = **Deploy from a branch**, Branch = `main`, Folder = **/docs**. Custom domain = `fliav.djgreen.org`.
3. Squarespace DNS: CNAME with Host `fliav` (not the full name) and value `dgreen2.github.io`.
4. Once the domain check passes, tick **Enforce HTTPS** in the Pages settings (the certificate can take a few minutes to an hour to appear).
5. Free GitHub Pages requires a **public** repo. Nothing secret is stored in it.

## Updating the web page
1. Edit `docs/index.html`. Bump `APP_VERSION` and add a line to `CHANGELOG.md`.
2. Commit and push to `main` (GitHub Desktop is fine). Pages rebuilds in a minute or two
   (watch the **Actions** tab, or the Pages settings page for "Your site is live").
3. Open https://fliav.djgreen.org/ and check the version number in the header.

### If the old version still shows (caching)
GitHub Pages sends a 10-minute cache header, so a browser can show the old copy briefly. To force
the newest copy:
- Hard-refresh (Ctrl+F5 / pull-to-refresh), or
- Add a throwaway query string you haven't used before: `https://fliav.djgreen.org/?v=new1`, then `?v=new2`, etc. (Reusing the exact same value can return the cached copy from last time.)

## Updating the backend (`Code.gs`)
1. In the Sheet: **Extensions > Apps Script**, paste the new `Code.gs`, **Save**.
2. **Deploy > Manage deployments > pencil icon > Version: New version > Deploy.** The `/exec` URL stays the same, so `index.html` doesn't need changing.
3. Changing passcodes needs no redeploy: edit the Script Properties.

## Troubleshooting quick list
- Site shows a GitHub 404: check Pages settings (branch `main`, folder `/docs`) and that `docs/index.html` exists.
- Custom domain not working / certificate error: `nslookup fliav.djgreen.org` should point to `dgreen2.github.io`; confirm `docs/CNAME` exists; re-save the custom domain in Pages settings; wait for the certificate before ticking Enforce HTTPS.
- Page loads but sign-in says "Could not connect": `SCRIPT_URL` is wrong, or the Apps Script web app isn't deployed with "Anyone" access.
- Camera scan button says it needs https: make sure you're on `https://fliav.djgreen.org/` (not `http://`).

## History: the old Google Cloud bucket
Until 2026-11 the page was hosted from a Google Cloud Storage bucket named `fliav.djgreen.org`
(project `disco-history-332105`), which could only serve http on the custom domain. After confirming
the Pages site works, that bucket can be deleted (Cloud Console > Cloud Storage > Buckets).
