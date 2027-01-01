/**
 * Kingdom 2189 — NAP sheet. The kingdom bot writes here and reads back what people change by hand.
 *
 * Tabs (made by the bot):
 *   "Violations"  one row per player. Yellow columns are yours to edit: Status (a drop-down) and Note.
 *                 A change here reaches Discord within about 10 minutes. Columns right of "Note" are free: add your own.
 *   "Incidents"   every incident, newest first: when, who, what happened, the evidence link, who recorded it. Rebuilt by the bot.
 *   "Look-ups"    who looked up whose upgrades with /changes, and when. Rebuilt by the bot.
 *   "Sanctuaries" the Sanctuaries and forts by phase: one row per alliance, one column per phase, this week's phase marked,
 *                 the free ones (FFA) underneath, and this week's text for the game. Rebuilt by the bot; change the plan with /sanctuary paste.
 *   "Rules"       the NAP team's rules and decisions (/record in Discord), with the short wording for the game next to the Discord one. Rebuilt by the bot; write and edit them in Discord.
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

/* The look of every tab: a dark header, light stripes, wrapped text. Looks only — if Google refuses one of these calls the data is there all the same. */
var INK = "#2F3B52", PAPER = "#FFFFFF", STRIPE = "#F4F6FA", GOLD = "#F4B400", SOFT = "#FFF8E1";
function dress(sh, cols, rows) {
  try {
    sh.getRange(1, 1, 1, cols).setBackground(INK).setFontColor(PAPER).setFontWeight("bold").setVerticalAlignment("middle").setWrap(true);
    sh.setRowHeight(1, 34); sh.setFrozenRows(1);
    sh.getBandings().forEach(function (x) { x.remove(); });
    if (rows > 0) {
      var body = sh.getRange(2, 1, rows, cols);
      body.setFontColor("#1F2430").setFontWeight("normal").setFontStyle("normal").setVerticalAlignment("top").setWrap(true);
      var band = sh.getRange(1, 1, rows + 1, cols).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
      band.setHeaderRowColor(INK).setFirstRowColor(PAPER).setSecondRowColor(STRIPE);
    }
  } catch (e) {}
}
function table(ss, name, head, rows, widths) {   // a tab the bot owns completely: rewritten every time
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clear();
  sh.getRange(1, 1, 1, head.length).setValues([head]);
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows.map(function (r) { r = r.slice(0, head.length); while (r.length < head.length) r.push(""); return r; }));
  (widths || []).forEach(function (w, i) { if (w) sh.setColumnWidth(i + 1, w); });
  dress(sh, head.length, rows.length);
  return sh;
}

/* ── Sanctuaries and forts by phase ── pure part: the grid as the tab shows it (tested in node) */
function sancGrid(s) {   // s = { n, now, tags, forts, cells: [alliance][phase] = "sign 9\nkeep 12\ncxl 11", ffa: [phase] }
  var head = ["Alliance", "Fort"], n = Number(s.n) || 0, i, p;
  for (p = 1; p <= n; p++) head.push("Phase " + p + (p === Number(s.now) ? "  ◀ this week" : ""));
  var rows = (s.tags || []).map(function (t, a) { var r = [t, (s.forts || [])[a] ? "F" + s.forts[a] : ""]; for (i = 0; i < n; i++) r.push(((s.cells || [])[a] || [])[i] || ""); return r; });
  var f = ["FFA", ""]; for (i = 0; i < n; i++) f.push((s.ffa || [])[i] || "");
  rows.push(f);
  return { head: head, rows: rows };
}
function sancTab(ss, s) {
  if (!s || !s.n || !(s.tags || []).length) return;
  var sh = ss.getSheetByName("Sanctuaries") || ss.insertSheet("Sanctuaries"), g = sancGrid(s), cols = g.head.length, n = g.rows.length;
  sh.clear();
  try { sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart(); } catch (e) {}
  sh.getRange(1, 1, 1, cols).setValues([g.head]);
  sh.getRange(2, 1, n, cols).setValues(g.rows);
  var foot = n + 3;
  sh.getRange(foot, 1).setValue("This week: phase " + s.now + " — the text for the game");
  sh.getRange(foot + 1, 1).setValue(s.text || "");
  sh.getRange(foot + 3, 1).setValue((s.run || "No weekly post is set.") + "   ·   plan saved " + (s.at || "") + " UTC by " + (s.by || "?") + "   ·   change it in Discord: /sanctuary paste");
  try {
    dress(sh, cols, n);
    sh.setFrozenColumns(2);
    sh.setColumnWidth(1, 90); sh.setColumnWidth(2, 60); for (var c = 3; c <= cols; c++) sh.setColumnWidth(c, 124);
    sh.getRange(2, 1, n, 1).setFontWeight("bold").setFontSize(11);
    sh.getRange(2, 2, n, cols - 1).setHorizontalAlignment("center");
    sh.getRange(1, 1, 1, cols).setHorizontalAlignment("center");
    sh.getRange(n + 1, 1, 1, cols).setFontStyle("italic").setBackground("#E9ECF2");            // the FFA row
    var now = Number(s.now); if (now >= 1 && now <= s.n) { sh.getRange(1, now + 2).setBackground(GOLD).setFontColor("#1F2430"); sh.getRange(2, now + 2, n, 1).setBackground(SOFT).setFontWeight("bold"); }
    sh.getRange(foot, 1, 1, cols).merge().setFontWeight("bold").setFontColor(INK);
    sh.getRange(foot + 1, 1, 1, Math.min(cols, 6)).merge().setFontFamily("Courier New").setWrap(true).setVerticalAlignment("top").setBackground("#F7F7F2");
    sh.setRowHeight(foot + 1, 210);
    sh.getRange(foot + 3, 1, 1, cols).merge().setFontColor("#6B7280").setFontSize(9);
  } catch (e) {}
}

/* ── Rules and decisions ── pure part: rules first (in the order they were written), then decisions, newest first */
function ruleRows(list) {
  var L = (list || []).slice(), rules = L.filter(function (r) { return r.kind === "rule"; }).sort(function (a, b) { return a.k - b.k; }), dec = L.filter(function (r) { return r.kind !== "rule"; }).sort(function (a, b) { return b.k - a.k; });
  return rules.concat(dec).map(function (r) { return ["#" + r.k, r.kind === "rule" ? "Rule" : "Decision", r.title || "", r.text || "", r.game || "", r.at || "", r.by || "", r.ed || ""]; });
}
function rulesTab(ss, list) {
  if (!list) return;
  var rows = ruleRows(list), sh = table(ss, "Rules", ["#", "Kind", "Title", "Text (Discord)", "Game version (512 characters at most)", "Written (UTC)", "By", "Changed"], rows, [50, 90, 220, 480, 420, 110, 140, 190]);
  try { for (var i = 0; i < rows.length; i++) sh.getRange(i + 2, 2).setBackground(rows[i][1] === "Rule" ? "#D9E8FB" : "#DFF2E1").setFontWeight("bold").setHorizontalAlignment("center");
    if (rows.length) sh.getRange(2, 3, rows.length, 1).setFontWeight("bold"); } catch (e) {}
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
  sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]);
  dress(sh, HEAD.length, grid.length);
  try { sh.getRange(1, C.st + 1).setBackground(GOLD).setFontColor("#1F2430"); sh.getRange(1, C.note + 1).setBackground(GOLD).setFontColor("#1F2430"); } catch (e) {}   // the two columns people edit
  if (grid.length) {
    sh.getRange(2, 1, grid.length, width).setValues(grid);
    sh.getRange(2, C.st + 1, grid.length, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUS, true).setAllowInvalid(false).build());
  }
  if (fresh) {
    sh.setFrozenRows(1); sh.hideColumns(1);
    sh.setColumnWidth(2, 190); sh.setColumnWidth(9, 360); sh.setColumnWidth(11, 300);
    try {
      var p = sh.protect().setDescription("Filled in by the kingdom bot. Edit Status and Note, or add your own columns on the right.");
      p.setUnprotectedRanges([sh.getRange(2, C.st + 1, sh.getMaxRows() - 1, 1), sh.getRange(2, C.note + 1, sh.getMaxRows() - 1, 1), sh.getRange(1, HEAD.length + 1, sh.getMaxRows(), Math.max(1, sh.getMaxColumns() - HEAD.length))]);
      p.setWarningOnly(true);
    } catch (e) {}
  }
  table(ss, "Incidents", ["When (UTC)", "Player", "Gov ID", "Alliance", "What happened", "Evidence", "Recorded by"], b.incidents || [], [130, 180, 100, 80, 460, 260, 140]);
  table(ss, "Look-ups", ["When (UTC)", "Who looked", "What", "Range", "Alliance", "Player looked for"], b.lookups || [], [130, 160, 150, 80, 180, 180]);
  var extra = [];
  try { sancTab(ss, b.sanc); if (b.sanc) extra.push("sanc"); } catch (e) {}
  try { rulesTab(ss, b.records); if (b.records) extra.push("rules"); } catch (e) {}
  return { ok: true, edits: m.edits, rows: grid.length, tabs: extra };
}

/** A team member asked in Discord for access: their Google account becomes an editor (or a viewer) of this file. Google mails them the link. */
function share(b) {
  var email = String(b.email || "").trim();
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email)) return { ok: false, error: "bad_email" };
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (b.mode === "view") ss.addViewer(email); else ss.addEditor(email);
  return { ok: true, url: ss.getUrl() };
}
