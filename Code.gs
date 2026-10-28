/**
 * FLI Asset Tracker - Apps Script backend
 *
 * Bound to a Google Sheet (Extensions > Apps Script). Creates two tabs:
 *   Assets - the inventory
 *   Log    - an audit trail of every add / edit / delete / import
 *
 * Passcodes live in Project Settings > Script Properties:
 *   EDIT_PASSCODE  (can add / edit / delete / import)
 *   VIEW_PASSCODE  (read-only)
 * If neither is set, every request is refused.
 */

const ASSETS_SHEET = 'Assets';
const LOG_SHEET = 'Log';
const FIELDS = ['id', 'tag', 'name', 'category', 'make', 'model', 'serial', 'location', 'notes', 'updated'];
const HEADERS = ['ID', 'Asset Tag', 'Name', 'Category', 'Make', 'Model', 'Serial Number', 'Location', 'Notes', 'Last Updated'];
const NO_LABEL = 'No Label';

function doGet() {
  return json_({ ok: true, message: 'FLI Asset Tracker API is running. Open the web page to use it.' });
}

function doPost(e) {
  let req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'Bad request' });
  }

  const role = roleFor_(req.passcode);
  if (!role) return json_({ ok: false, error: 'auth' });

  const user = String(req.user || '').slice(0, 60) || 'unknown';
  const lock = LockService.getScriptLock();
  let locked = false;
  try {
    lock.waitLock(20000);
    locked = true;
    const sh = assetsSheet_();
    const action = req.action;

    if (action === 'list') {
      return respond_(sh, role);
    }

    if (role !== 'editor') return json_({ ok: false, error: 'This passcode is view-only.' });

    if (action === 'add') {
      const item = clean_(req.item);
      validate_(item, sh, null);
      item.id = Utilities.getUuid();
      item.updated = now_();
      writeRows_(sh, sh.getLastRow() + 1, [toRow_(item)]);
      log_(user, 'add', item.tag, item.name, '');
    } else if (action === 'update') {
      const item = clean_(req.item);
      const row = findRow_(sh, req.item.id);
      if (!row) throw new Error('Item not found (it may have been deleted).');
      validate_(item, sh, req.item.id);
      item.id = req.item.id;
      item.updated = now_();
      writeRows_(sh, row, [toRow_(item)]);
      log_(user, 'update', item.tag, item.name, '');
    } else if (action === 'delete') {
      const row = findRow_(sh, req.id);
      if (!row) throw new Error('Item not found (it may have already been deleted).');
      const old = rowToItem_(sh.getRange(row, 1, 1, HEADERS.length).getValues()[0]);
      sh.deleteRow(row);
      log_(user, 'delete', old.tag, old.name, '');
    } else if (action === 'import') {
      const result = importItems_(sh, req.items || []);
      log_(user, 'import', '', '', result.added + ' added, ' + result.skipped.length + ' skipped');
      return respond_(sh, role, { added: result.added, skipped: result.skipped });
    } else {
      throw new Error('Unknown action');
    }
    return respond_(sh, role);
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally {
    if (locked) lock.releaseLock();
  }
}

// ---------- helpers ----------

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function respond_(sh, role, extra) {
  const out = { ok: true, role: role, items: readAll_(sh) };
  if (extra) Object.keys(extra).forEach(function (k) { out[k] = extra[k]; });
  return json_(out);
}

function roleFor_(pass) {
  if (!pass) return null;
  const props = PropertiesService.getScriptProperties();
  const edit = props.getProperty('EDIT_PASSCODE');
  const view = props.getProperty('VIEW_PASSCODE');
  if (edit && pass === edit) return 'editor';
  if (view && pass === view) return 'viewer';
  return null;
}

function now_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
}

function assetsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ASSETS_SHEET);
  if (!sh) {
    sh = ss.insertSheet(ASSETS_SHEET, 0);
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#e8f0fe');
    sh.setFrozenRows(1);
    sh.hideColumns(1); // ID column
    sh.setColumnWidth(3, 220);
    sh.setColumnWidth(9, 260);
  }
  return sh;
}

function log_(user, action, tag, name, details) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(LOG_SHEET);
  if (!sh) {
    sh = ss.insertSheet(LOG_SHEET);
    sh.getRange(1, 1, 1, 6).setValues([['Timestamp', 'User', 'Action', 'Asset Tag', 'Name', 'Details']]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  const row = sh.getLastRow() + 1;
  const range = sh.getRange(row, 1, 1, 6);
  range.setNumberFormat('@');
  range.setValues([[now_(), user, action, tag, name, details]]);
}

function cell_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  return v === null || v === undefined ? '' : String(v);
}

function rowToItem_(row) {
  const item = {};
  FIELDS.forEach(function (f, i) { item[f] = cell_(row[i]); });
  return item;
}

function toRow_(item) {
  return FIELDS.map(function (f) { return item[f] || ''; });
}

// Write rows as plain text (so "=..." or "0123" never get reinterpreted by Sheets).
function writeRows_(sh, startRow, rows) {
  if (!rows.length) return;
  const range = sh.getRange(startRow, 1, rows.length, HEADERS.length);
  range.setNumberFormat('@');
  range.setValues(rows);
}

// Reads every item; fills in missing IDs (e.g. rows typed directly into the Sheet).
function readAll_(sh) {
  const last = sh.getLastRow();
  if (last < 2) return [];
  const values = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
  const items = [];
  let dirty = false;
  values.forEach(function (row) {
    if (row.every(function (c) { return c === '' || c === null; })) return;
    if (!row[0]) { row[0] = Utilities.getUuid(); dirty = true; }
    if (!row[1]) { row[1] = NO_LABEL; dirty = true; }
    items.push(rowToItem_(row));
  });
  if (dirty) {
    // Write back only the ID and tag columns so typed-in data is untouched.
    const idsAndTags = values.map(function (r) { return [r[0], r[1]]; });
    const range = sh.getRange(2, 1, values.length, 2);
    range.setNumberFormat('@');
    range.setValues(idsAndTags);
  }
  return items;
}

function findRow_(sh, id) {
  const last = sh.getLastRow();
  if (last < 2 || !id) return 0;
  const ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (ids[i][0] === id) return i + 2;
  }
  return 0;
}

function normTag_(t) {
  t = String(t || '').trim();
  if (t.toLowerCase() === NO_LABEL.toLowerCase()) return NO_LABEL;
  return t.toUpperCase();
}

function clean_(raw) {
  raw = raw || {};
  const item = {};
  FIELDS.forEach(function (f) { item[f] = String(raw[f] === undefined || raw[f] === null ? '' : raw[f]).trim().slice(0, 500); });
  item.tag = normTag_(item.tag);
  return item;
}

function validate_(item, sh, ownId) {
  if (!item.tag) throw new Error('Asset Tag is required (use "No Label" if the item has no tag).');
  if (!item.name) throw new Error('Name is required.');
  if (item.tag !== NO_LABEL) {
    const last = sh.getLastRow();
    if (last >= 2) {
      const vals = sh.getRange(2, 1, last - 1, 2).getValues();
      for (let i = 0; i < vals.length; i++) {
        if (normTag_(vals[i][1]) === item.tag && vals[i][0] !== ownId) {
          throw new Error('Asset Tag ' + item.tag + ' already exists.');
        }
      }
    }
  }
}

function importItems_(sh, items) {
  const existing = {};
  const last = sh.getLastRow();
  if (last >= 2) {
    sh.getRange(2, 2, last - 1, 1).getValues().forEach(function (r) { existing[normTag_(r[0])] = true; });
  }
  const rows = [];
  const skipped = [];
  items.forEach(function (raw) {
    const item = clean_(raw);
    if (!item.tag) item.tag = NO_LABEL;
    if (!item.name) { skipped.push({ tag: item.tag, reason: 'missing name' }); return; }
    if (item.tag !== NO_LABEL) {
      if (existing[item.tag]) { skipped.push({ tag: item.tag, reason: 'duplicate tag' }); return; }
      existing[item.tag] = true;
    }
    item.id = Utilities.getUuid();
    item.updated = now_();
    rows.push(toRow_(item));
  });
  writeRows_(sh, sh.getLastRow() + 1, rows);
  return { added: rows.length, skipped: skipped };
}
