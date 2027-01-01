/**
 * Kingdom 2189 — NAP sheet. The kingdom bot writes here and reads back what people change by hand.
 *
 * Tabs (made by the bot):
 *   "Violations"  one row per player. Yellow columns are yours to edit: Status (a drop-down) and Note.
 *                 A change here reaches Discord within about 10 minutes. Columns right of "Note" are free: add your own.
 *   "Incidents"   every incident, newest first: when, who, what happened, the evidence link, who recorded it. Rebuilt by the bot.
 *   "Look-ups"    who looked up whose upgrades with /changes, and when. Rebuilt by the bot.
 *
 * Set-up (once): run setup() from the editor, copy the key it shows, then Deploy → New deployment → Web app
 * (Execute as: Me · Who has access: Anyone) and copy the web app URL. Both go into the bot's settings; nowhere else.
 */
var HEAD = ["Key", "Player Name", "Gov ID", "Kingdom", "Alliance", "Status", "Incidents", "Last incident (UTC)", "Last: what happened", "First recorded (UTC)", "Note"];
var C = { key: 0, st: 5, note: 10 };
var STATUS = ["On record", "Warned", "Blacklisted", "Cleared"];

function setup() {
  var p = PropertiesService.getScriptProperties(), key = p.getProperty("KEY");
  if (!key) { key = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, ""); p.setProperty("KEY", key); }
  var msg = "Connection key (store it as the bot's NAP sheet key, show it to nobody):\n\n" + key;
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
}

function doGet() { return out({ ok: true, what: "nap sheet" }); }

function doPost(e) {
  var body = {};
  try { body = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, error: "bad_request" }); }
  var key = PropertiesService.getScriptProperties().getProperty("KEY");
  if (!key || body.key !== key) return out({ ok: false, error: "wrong_key" });
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (x) { return out({ ok: false, error: "busy" }); }
  try {
    if (body.op === "ping") return out({ ok: true, name: SpreadsheetApp.getActiveSpreadsheet().getName() });
    if (body.op === "sync") return out(sync(body));
    if (body.op === "share") return out(share(body));
    return out({ ok: false, error: "unknown_op" });
  } catch (x) { return out({ ok: false, error: String(x && x.message || x).slice(0, 300) }); }
  finally { lock.releaseLock(); }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- pure parts (no spreadsheet calls): tested outside Google too ---------- */

function rowOf(r) { return [String(r.k), r.name || "", r.id || "", r.kid || "", r.al || "", r.st || "On record", Number(r.n) || 0, r.last || "", r.what || "", r.first || "", r.note || ""]; }

/**
 * Merge what the bot sends with what is in the sheet. touch: { key: ["st","note"] } = fields the bot itself just changed (they win).
 * Otherwise a Status or a Note typed in the sheet stays and goes back to the bot as "edits". People's own columns stay with their row.
 */
function mergeRows(was, rows, touch) {
  var old = {}, edits = [], outRows = [];
  (was || []).forEach(function (w) { if (w && String(w[C.key]) !== "") old[String(w[C.key])] = w; });
  rows.forEach(function (r) {
    var row = rowOf(r), w = old[String(r.k)], t = (touch && touch[String(r.k)]) || [], e = {};
    if (w) ["st", "note"].forEach(function (f) {
      var have = String(w[C[f]] == null ? "" : w[C[f]]).trim(), mine = String(row[C[f]] == null ? "" : row[C[f]]).trim();
      if (f === "st" && STATUS.indexOf(have) < 0) have = mine;
      if (t.indexOf(f) < 0 && have !== mine) { row[C[f]] = have; e[f] = have; }
    });
    outRows.push(row.concat(w ? w.slice(HEAD.length) : []));
    if (Object.keys(e).length) { e.k = r.k; edits.push(e); }
  });
  return { rows: outRows, edits: edits };
}

/* ---------- spreadsheet parts ---------- */

function table(ss, name, head, rows, widths) {   // a tab the bot owns completely: rewritten every time
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clearContents();
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight("bold").setBackground("#E8EAF0");
  sh.setFrozenRows(1);
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows.map(function (r) { r = r.slice(0, head.length); while (r.length < head.length) r.push(""); return r; }));
  (widths || []).forEach(function (w, i) { if (w) sh.setColumnWidth(i + 1, w); });
}

function sync(b) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), rows = b.rows || [];
  var sh = ss.getSheetByName("Violations"), fresh = !sh;
  if (!sh) sh = ss.insertSheet("Violations");
  var lastRow = sh.getLastRow(), lastCol = Math.max(sh.getLastColumn(), HEAD.length);
  var was = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues() : [];
  var m = mergeRows(was, rows, b.touch || {});
  var width = Math.max.apply(null, [lastCol].concat(m.rows.map(function (r) { return r.length; })));
  var grid = m.rows.map(function (r) { while (r.length < width) r.push(""); return r; });
  if (lastRow > 1) sh.getRange(2, 1, lastRow - 1, lastCol).clearContent();
  sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight("bold").setBackground("#E8EAF0");
  if (grid.length) {
    sh.getRange(2, 1, grid.length, width).setValues(grid);
    sh.getRange(2, C.st + 1, grid.length, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUS, true).setAllowInvalid(false).build());
  }
  if (fresh) {
    sh.setFrozenRows(1); sh.hideColumns(1);
    sh.setColumnWidth(2, 190); sh.setColumnWidth(9, 360); sh.setColumnWidth(11, 300);
    sh.getRange(1, C.st + 1).setBackground("#FFF2CC"); sh.getRange(1, C.note + 1).setBackground("#FFF2CC");
    try {
      var p = sh.protect().setDescription("Filled in by the kingdom bot. Edit Status and Note, or add your own columns on the right.");
      p.setUnprotectedRanges([sh.getRange(2, C.st + 1, sh.getMaxRows() - 1, 1), sh.getRange(2, C.note + 1, sh.getMaxRows() - 1, 1), sh.getRange(1, HEAD.length + 1, sh.getMaxRows(), Math.max(1, sh.getMaxColumns() - HEAD.length))]);
      p.setWarningOnly(true);
    } catch (e) {}
  }
  table(ss, "Incidents", ["When (UTC)", "Player", "Gov ID", "Alliance", "What happened", "Evidence", "Recorded by"], b.incidents || [], [130, 180, 100, 80, 460, 260, 140]);
  table(ss, "Look-ups", ["When (UTC)", "Who looked", "What", "Range", "Alliance", "Player looked for"], b.lookups || [], [130, 160, 150, 80, 180, 180]);
  return { ok: true, edits: m.edits, rows: grid.length };
}

/** A team member asked in Discord for access: their Google account becomes an editor (or a viewer) of this file. Google mails them the link. */
function share(b) {
  var email = String(b.email || "").trim();
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email)) return { ok: false, error: "bad_email" };
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (b.mode === "view") ss.addViewer(email); else ss.addEditor(email);
  return { ok: true, url: ss.getUrl() };
}
