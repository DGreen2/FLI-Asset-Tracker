# Hosting & Updating Notes (read this first if you inherit the project)

## Where everything lives
| Piece | Location |
|-------|----------|
| Web page (`index.html`) | Google Cloud Storage bucket **`fliav.djgreen.org`**, project `disco-history-332105` ("My First Project") |
| Database | Google Sheet "FLI AV Assets" (tabs: `Assets`, `Log`) |
| Backend | Apps Script bound to that Sheet (**Extensions > Apps Script**), deployed as a Web app. Its `/exec` URL is `SCRIPT_URL` in `index.html` |
| Passcodes | Apps Script **Project Settings > Script Properties**: `EDIT_PASSCODE`, `VIEW_PASSCODE` (not stored in this repo) |
| Domain / DNS | `djgreen.org` at Squarespace. CNAME `fliav` -> `c.storage.googleapis.com` |

## Links
- Live site (desktop): http://fliav.djgreen.org/  (**http only**, see below)
- Live site (phone / camera scanning): https://storage.googleapis.com/fliav.djgreen.org/index.html  (https required for the camera)
- Google Cloud Console: https://console.cloud.google.com/
- The bucket: https://console.cloud.google.com/storage/browser/fliav.djgreen.org;tab=objects?project=disco-history-332105
- Bucket settings (permissions, website config): same page, use the **Permissions** and **Configuration** tabs, and the **⋮** menu on the bucket list row for "Edit website configuration"

## Why http only?
Custom domains pointed at a bucket with a CNAME can't use https (Google has no certificate for them).
Browsers also only allow camera access on https pages, which is why phones use the
`storage.googleapis.com` link. To get https on the custom domain later, host the same file on GitHub
Pages or Firebase Hosting (both free). Nothing else would change; the Sheet and script stay put.

## One-time bucket setup (already done; here in case it's ever rebuilt)
1. Bucket name must exactly equal the hostname: `fliav.djgreen.org` (needs the domain verified in Google Search Console).
2. **DNS:** in Squarespace, add a CNAME with Host `fliav` (not the full name) and value `c.storage.googleapis.com`.
3. **Website config:** bucket list > **⋮ > Edit website configuration** > Index (main) page = `index.html`. Without this the bare domain shows an error even though the direct file link works.
4. **Permissions:** bucket **Permissions** tab:
   - Access control = **Uniform** (not Fine-grained).
   - **Grant access**: principal `allUsers`, role **Storage Object Viewer**. This makes every uploaded file public automatically, so you never click "Make public" per file.

## Updating the web page
1. Edit `index.html`. Bump `APP_VERSION` and add a line to `CHANGELOG.md`.
2. Upload it to the bucket, using either method:
   - **Command line (best; sets the cache header for you).** One-time: install the Google Cloud CLI, then `gcloud auth login` and `gcloud config set project disco-history-332105`. Each update:
     ```
     gcloud storage cp index.html gs://fliav.djgreen.org/index.html --cache-control="no-cache, max-age=0"
     ```
   - **Console:** open the bucket > **Upload files** and pick `index.html` (it replaces the old one). Then click the file > **Edit metadata** > Cache-Control = `no-cache, max-age=0` > Save. (Uploading through the console resets this header every time, so redo it.)
3. Check the version number in the page header to confirm the new copy loaded.

### If the old version still shows (caching)
Cloud Storage serves public files with `Cache-Control: public, max-age=3600` by default, so browsers
and Google's servers can hold the old copy for up to an hour, even though the bucket shows the new
modified time. To force the newest copy:
- Add a throwaway query string that you haven't used before: `.../index.html?v=new1`, then `?v=new2`, etc. (Reusing the exact same value can return the cached copy from last time.)
- Or hard-refresh (Ctrl+F5 / pull-to-refresh), or wait up to an hour.
- To see what the file is currently being served with:
  ```
  curl -sI https://storage.googleapis.com/fliav.djgreen.org/index.html
  ```
  Look at the `cache-control:` line. `no-cache, max-age=0` means it's set correctly; `public, max-age=3600` means the header was reset by the upload.

## Updating the backend (`Code.gs`)
1. In the Sheet: **Extensions > Apps Script**, paste the new `Code.gs`, **Save**.
2. **Deploy > Manage deployments > pencil icon > Version: New version > Deploy.** The `/exec` URL stays the same, so `index.html` doesn't need changing.
3. Changing passcodes needs no redeploy: edit the Script Properties.

## Troubleshooting quick list
- Custom domain won't load: use `http://` not `https://`; confirm website config main page is `index.html`; `nslookup fliav.djgreen.org` should show `c.storage.googleapis.com`.
- New upload is a "Access denied" / XML error page: the bucket's `allUsers` Storage Object Viewer permission is missing (see one-time setup, step 4).
- Page loads but sign-in says "Could not connect": `SCRIPT_URL` is wrong, or the Apps Script web app isn't deployed with "Anyone" access.
- Camera scan button says it needs https: use the `https://storage.googleapis.com/...` link on the phone.
