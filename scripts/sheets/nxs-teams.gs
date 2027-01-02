/**
 * NXS — Teams sheet. One tab, "Teams": who is in which team. The NXS Discord bot writes it (/team …) and reads it back
 * before every change, so people can also type straight into the sheet.
 *
 * The layout the bot understands (keep these three things and everything else is free):
 *   • the row that says "Lead" in column A = the leads; the row above it = the team names (a second line in the cell = what the team does)
 *   • the rows under "Lead" = the joiners, one name a cell, until the row that says "Guidelines" in column B
 *   • every line under "Guidelines" (column B) = the guidelines
 * A new column with a team name = a new team. Empty cells between names are fine.
 *
 * Set-up (once): run setup() from the editor, copy the key it shows, then Deploy → New deployment → Web app
 * (Execute as: Me · Who has access: Anyone) and copy the web app URL. Both go into the bot's settings; nowhere else.
 * To let everyone look: Share → General access → "Anyone with the link" → Viewer.
 */
var TAB = "Teams", MIN_ROWS = 10;

function setup() {
  var p = PropertiesService.getScriptProperties(), key = p.getProperty("KEY");
  if (!key) { key = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, ""); p.setProperty("KEY", key); }
  var msg = "Connection key (store it as the bot's teams sheet key, show it to nobody):\n\n" + key;
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
}

function doGet() { return out({ ok: true, what: "teams sheet" }); }

function doPost(e) {
  var body = {};
  try { body = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, error: "bad_request" }); }
  var key = PropertiesService.getScriptProperties().getProperty("KEY");
  if (!key || body.key !== key) return out({ ok: false, error: "wrong_key" });
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (x) { return out({ ok: false, error: "busy" }); }
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (body.op === "ping") return out({ ok: true, name: ss.getName() });
    if (body.op === "get") { var sh = ss.getSheetByName(TAB); return out({ ok: true, url: ss.getUrl(), grid: sh && sh.getLastRow() ? sh.getDataRange().getDisplayValues() : [] }); }
    if (body.op === "put") { put(ss, body.plan || {}); return out({ ok: true, url: ss.getUrl() }); }
    return out({ ok: false, error: "unknown_op" });
  } catch (x) { return out({ ok: false, error: String(x && x.message || x).slice(0, 300) }); }
  finally { lock.releaseLock(); }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- pure part (no spreadsheet calls): tested outside Google too ---------- */

/** plan = { teams: [{ name, lead, m: [names] }], notes: [lines] } → { grid, lead, first, rows, guide, cols } (row numbers from 0) */
function teamGrid(plan) {
  var teams = (plan.teams || []).slice(0, 25), notes = plan.notes || [], cols = Math.max(teams.length, 1) + 1, most = 0, g = [], i, r;
  teams.forEach(function (t) { most = Math.max(most, (t.m || []).length); });
  var rows = Math.max(MIN_ROWS, most + 2);
  var line = function (first, f) { var a = [first]; for (var c = 0; c < cols - 1; c++) a.push(teams[c] ? f(teams[c]) : ""); return a; };
  g.push(line("", function (t) { return t.name || ""; }));
  g.push(line("Lead", function (t) { return t.lead || ""; }));
  for (i = 0; i < rows; i++) g.push(line(i === 0 ? "Joiners" : "", (function (k) { return function (t) { return (t.m || [])[k] || ""; }; })(i)));
  g.push(line("", function () { return ""; }));
  var guide = g.length;
  r = line("", function () { return ""; }); r[1] = "Guidelines"; g.push(r);
  notes.forEach(function (n) { r = line("", function () { return ""; }); r[1] = String(n == null ? "" : n); g.push(r); });
  return { grid: g, lead: 1, first: 2, rows: rows, guide: guide, cols: cols };
}

/* ---------- spreadsheet part ---------- */

var INK = "#1B2A4A", PAPER = "#FFFFFF", LEAD = "#E8EEF9", SIDE = "#F1F3F6", LINE = "#9AA5B8";
function put(ss, plan) {
  var sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB), t = teamGrid(plan), g = t.grid, n = g.length, cols = t.cols;
  try { sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart(); } catch (e) {}
  sh.clear();
  if (sh.getMaxColumns() < cols) sh.insertColumnsAfter(sh.getMaxColumns(), cols - sh.getMaxColumns());
  sh.getRange(1, 1, n, cols).setValues(g);
  try {   // looks only: if Google refuses one of these calls the names are there all the same
    var all = sh.getRange(1, 1, n, cols);
    all.setFontColor("#1F2430").setFontWeight("normal").setWrap(true).setVerticalAlignment("middle").setHorizontalAlignment("center");
    sh.getRange(1, 2, 1, cols - 1).setBackground(INK).setFontColor(PAPER).setFontWeight("bold");
    sh.getRange(t.lead + 1, 2, 1, cols - 1).setBackground(LEAD).setFontWeight("bold");
    sh.getRange(t.lead + 1, 1, t.rows + 1, 1).setBackground(SIDE).setFontWeight("bold");
    sh.getRange(1, 1, t.first + t.rows, cols).setBorder(true, true, true, true, true, true, LINE, SpreadsheetApp.BorderStyle.SOLID);
    sh.getRange(t.first + 1, 1, t.rows, 1).mergeVertically();
    sh.getRange(t.guide + 1, 2, 1, cols - 1).merge().setFontWeight("bold").setHorizontalAlignment("left").setBackground(SIDE);
    for (var r = t.guide + 2; r <= n; r++) sh.getRange(r, 2, 1, cols - 1).merge().setHorizontalAlignment("left");
    if (n > t.guide) sh.getRange(t.guide + 1, 2, n - t.guide, cols - 1).setBorder(true, true, true, true, null, true, LINE, SpreadsheetApp.BorderStyle.SOLID);
    sh.setColumnWidth(1, 70); for (var c = 2; c <= cols; c++) sh.setColumnWidth(c, 190);
    sh.setRowHeight(1, 44); sh.setRowHeight(t.lead + 1, 44); sh.setFrozenRows(2);
  } catch (e) {}
}
