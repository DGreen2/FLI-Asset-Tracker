# FLI AV Asset Tracker - Setup (about 15 minutes, all free)

Files:
- `Code.gs` - the backend (goes into Google Apps Script)
- `docs/index.html` - the web page (published by GitHub Pages; see HOSTING.md)

## Try it first (no setup)
Open `docs/index.html` in a browser. With `SCRIPT_URL` blank it runs in **demo mode** with fake data
(passcodes `edit` and `view`). Nothing is saved.

## Part 1 - The Google Sheet + backend
1. Go to https://sheets.google.com and create a blank sheet named **FLI AV Assets**.
2. In the sheet: **Extensions > Apps Script**.
3. Delete the starter code, paste in all of `Code.gs`, and click **Save**.
4. Set passcodes: gear icon **Project Settings** > scroll to **Script Properties** > **Add script property**:
   - `EDIT_PASSCODE` = a long passcode for you and the 2 other managers
   - `VIEW_PASSCODE` = a different passcode for the board (read-only)
   Use something long (e.g. 3-4 random words). Anyone who guesses it can edit.
5. **Deploy > New deployment** > gear icon > **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, then **Authorize access** (Google will warn the app is unverified:
     Advanced > Go to project > Allow. That's normal for your own script).
6. Copy the **Web app URL** (ends in `/exec`).

"Anyone" only means anyone who has the URL *and* a valid passcode can do anything; the script
rejects every request without one.

## Part 2 - The web page
1. Open `docs/index.html` in a text editor. Near the top of the `<script>` section, set:
   `const SCRIPT_URL = "https://script.google.com/macros/s/XXXX/exec";`
2. Commit and push to GitHub. GitHub Pages publishes the `docs/` folder (see HOSTING.md for the
   one-time Pages and DNS setup).
3. Open the page, sign in with your name + passcode. The `Assets` and `Log` tabs are created
   in the Sheet automatically on first use.

## Daily use
- Click in the "Scan or search" box and scan a tag with the USB scanner.
  - Known tag: opens the item to view or edit.
  - Unknown tag (FLI####): opens the Add form with the tag already filled in. Type the name,
    Tab through the rest, press Enter on any field except Asset Tag, or click Save.
- Untagged items: enter `No Label` as the Asset Tag.
- Click any column header to sort. Use the dropdowns to filter by category/location.
- **Export CSV** exports what's currently shown. **Import CSV** accepts columns
  `Asset Tag, Name, Category, Make, Model, Serial Number, Location, Notes` (tag + name required);
  tags already in the database are skipped.
- The Sheet's `Log` tab records who added/edited/deleted what and when.
- You can also edit the Sheet directly. Rows pasted in without an ID or tag are fixed up the
  next time the page loads (blank tag becomes `No Label`).

## Changing the backend code later
After editing `Code.gs`: **Deploy > Manage deployments > pencil icon > Version: New version > Deploy**.
The URL stays the same.

## Phone camera scanning
The **Scan** button next to the scan box uses the phone camera (needs https, which the Pages site
provides). Zoom, Light and Hi-res snap controls appear where the phone supports them.
