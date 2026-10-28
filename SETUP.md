# FLI AV Asset Tracker - Setup (about 15 minutes, all free)

Files:
- `Code.gs` - the backend (goes into Google Apps Script)
- `index.html` - the web page (goes on your Google Cloud bucket)

## Try it first (no setup)
Open `index.html` in a browser. With `SCRIPT_URL` blank it runs in **demo mode** with fake data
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
1. Open `index.html` in a text editor. Near the top of the `<script>` section, set:
   `const SCRIPT_URL = "https://script.google.com/macros/s/XXXX/exec";`
2. In Google Cloud Console > **Cloud Storage > Buckets**, upload `index.html` to your bucket
   (make it publicly readable the same way as your other HTML pages).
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

## Moving hosting later
`index.html` is a single static file. To move to GitHub Pages or Firebase Hosting, just upload
the same file there. Nothing else changes (the Sheet and script stay where they are).

## Later: phone camera scanning
Not included yet. It can be added to `index.html` as a "Scan with camera" button
(browser BarcodeDetector API or a small library) without changing the backend.
