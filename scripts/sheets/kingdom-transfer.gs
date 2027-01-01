/**
 * Kingdom 2189 — Transfer sheet. The kingdom bot writes here and reads back what people change by hand.
 *
 * Tabs (made by the bot, one set per batch):
 *   "List <n>"    one row per applicant. Grey columns are the bot's; Status, Joining and Comment are yours to edit
 *                 (a change here reaches Discord within about 10 minutes). Columns right of "Looked up" are free: add your own.
 *   "Roster <n>"  the same people laid out per kingdom + alliance, strongest first. Rebuilt by the bot: look, do not edit.
 *   "Batches"     dates, invites left, power cap and notes of every batch (from /transfer batch).
 *   "Log"         every status change and comment, with who and when.
 *
 * Set-up (once): run setup() from the editor, copy the key it shows, then Deploy → New deployment → Web app
 * (Execute as: Me · Who has access: Anyone) and copy the web app URL. Both go into the bot's settings; nowhere else.
 */
var HEAD = ["Key", "#", "Player Name", "TC", "Mystic Trial", "Power", "Red Gear", "Gov ID", "Kingdom", "Alliance", "Status", "Joining", "Comment", "Note", "Added by", "Added (UTC)", "Looked up (UTC)"];
var C = { key: 0, st: 10, to: 11, cm: 12 };            // 0-based columns the merge cares about
var STATUS = ["Applied", "Checking", "Approved", "Invited", "Arrived", "Declined", "Withdrew"];
var FILL = ["#C5CAE9", "#A8DCC4", "#F5D79E", "#D7BDE2", "#F2B8B5", "#B3D4EC"];   // light header fills, one per table
var R_HEAD = ["#", "Player Name", "TC", "Mystic Trial", "Power", "Red Gear of Top 10", "Gov ID", "Status"];

function setup() {
  var p = PropertiesService.getScriptProperties(), key = p.getProperty("KEY");
  if (!key) { key = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, ""); p.setProperty("KEY", key); }
  var msg = "Connection key (store it as the bot's sheet key, show it to nobody):\n\n" + key;
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
}

function doGet() { return out({ ok: true, what: "transfer sheet" }); }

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
    if (body.op === "drop") return out(drop(body));
    if (body.op === "share") return out(share(body));
    return out({ ok: false, error: "unknown_op" });
  } catch (x) { return out({ ok: false, error: String(x && x.message || x).slice(0, 300) }); }
  finally { lock.releaseLock(); }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- pure parts (no spreadsheet calls): tested outside Google too ---------- */

/** TC as people write it: TG3 / TG2 / TG1 from level 35 up, the plain level below. */
function tcText(lv) { lv = Number(lv); if (!lv) return ""; return lv >= 35 ? "TG" + Math.floor((lv - 30) / 5) : String(lv); }

/** One sheet row for an applicant (bot columns + the three columns people may edit). */
function rowOf(r, i) {
  return [String(r.k), i + 1, r.name || "", tcText(r.tc), r.my == null ? "" : Number(r.my), r.pw == null ? "" : Math.round(Number(r.pw) / 1e5) / 10,
    r.pcs ? r.red + " / " + r.pcs : "", r.id || "", r.kid || "", r.al || "", r.st || "Applied", r.to || "", r.cm || "", r.note || "", r.by || "", r.at || "", r.lk || ""];
}

/**
 * Merge what the bot sends with what is in the sheet.
 * was:   rows now in the sheet (arrays, HEAD order).   rows: the bot's applicants.   touch: { key: ["st","to","cm"] } = fields the bot itself just changed.
 * A field the bot did not just change keeps what a person typed in the sheet; those differences go back to the bot as "edits".
 */
function mergeRows(was, rows, touch) {
  var old = {}, edits = [], outRows = [];
  (was || []).forEach(function (w) { if (w && String(w[C.key]) !== "") old[String(w[C.key])] = w; });
  rows.forEach(function (r, i) {
    var row = rowOf(r, i), w = old[String(r.k)], t = (touch && touch[String(r.k)]) || [], e = {};
    if (w) ["st", "to", "cm"].forEach(function (f) {
      var have = String(w[C[f]] == null ? "" : w[C[f]]).trim(), mine = String(row[C[f]] == null ? "" : row[C[f]]).trim();
      if (f === "st" && STATUS.indexOf(have) < 0) have = mine;                 // an unknown status typed by hand is not taken over
      if (t.indexOf(f) < 0 && have !== mine) { row[C[f]] = have; e[f] = have; }
    });
    var extra = w ? w.slice(HEAD.length) : [];                                  // people's own columns stay with their row
    outRows.push(row.concat(extra));
    if (Object.keys(e).length) { e.k = r.k; edits.push(e); }
  });
  return { rows: outRows, edits: edits };
}

/** Roster layout: one table per kingdom + alliance with 5 or more people, the rest together as OTHERS; strongest first; red gear for the top 10. */
function rosterBlocks(rows) {
  var groups = {}, order = [];
  rows.forEach(function (r) { var k = r.kid && r.al ? "Kingdom " + r.kid + " " + r.al : r.kid ? "Kingdom " + r.kid : "—"; if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(r); });
  var sortFn = function (a, b) { return (Number(b.tc) || 0) - (Number(a.tc) || 0) || (Number(b.pw) || 0) - (Number(a.pw) || 0); };
  var big = order.filter(function (k) { return k !== "—" && groups[k].length >= 5; }).sort(function (a, b) { return groups[b].length - groups[a].length; });
  var rest = []; order.forEach(function (k) { if (big.indexOf(k) < 0) rest = rest.concat(groups[k]); });
  var line = function (r, i, tag) {
    return [tag ? "" : i + 1, (tag && r.al ? "[" + r.al + "]" : "") + (r.name || "(no name yet)"), tcText(r.tc), r.my == null ? "" : Number(r.my), r.pw == null ? "" : Math.round(Number(r.pw) / 1e5) / 10,
      i < 10 && r.pcs ? r.red + " / " + r.pcs : "", r.id || "", r.st || "Applied"];
  };
  var blocks = big.map(function (k) { var l = groups[k].slice().sort(sortFn); return { title: k + " (" + l.length + ")", rows: l.map(function (r, i) { return line(r, i, false); }) }; });
  if (rest.length) { rest.sort(sortFn); blocks.push({ title: "OTHERS (" + rest.length + ")", rows: rest.map(function (r, i) { return line(r, i, true); }), others: true }); }
  return blocks;
}

/* ---------- spreadsheet parts ---------- */

function sync(b) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), n = Number(b.batch), rows = b.rows || [];
  if (!(n >= 1 && n <= 99)) return { ok: false, error: "bad_batch" };

  // List <n>
  var name = "List " + n, sh = ss.getSheetByName(name), fresh = !sh;
  if (!sh) sh = ss.insertSheet(name);
  var lastRow = sh.getLastRow(), lastCol = Math.max(sh.getLastColumn(), HEAD.length);
  var was = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues() : [];
  var m = mergeRows(was, rows, b.touch || {});
  var width = Math.max.apply(null, [lastCol].concat(m.rows.map(function (r) { return r.length; })));
  var grid = m.rows.map(function (r) { while (r.length < width) r.push(""); return r; });
  if (lastRow > 1) sh.getRange(2, 1, lastRow - 1, lastCol).clearContent();
  sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight("bold").setBackground("#E8EAF0");
  if (grid.length) sh.getRange(2, 1, grid.length, width).setValues(grid);
  if (fresh || b.format) formatList(sh);
  if (grid.length) {
    sh.getRange(2, 6, grid.length, 1).setNumberFormat('0.0"M"');
    sh.getRange(2, 5, grid.length, 1).setNumberFormat("#,##0");
    sh.getRange(2, C.st + 1, grid.length, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUS, true).setAllowInvalid(false).build());
  }

  // Roster <n> (rebuilt every time: a view)
  var rn = "Roster " + n, rs = ss.getSheetByName(rn) || ss.insertSheet(rn);
  rs.clear();
  var merged = rows.map(function (r, i) { var g = m.rows[i]; return { name: r.name, tc: r.tc, my: r.my, pw: r.pw, red: r.red, pcs: r.pcs, id: r.id, kid: r.kid, al: r.al, st: g[C.st] }; });
  var blocks = rosterBlocks(merged), col = 1;
  blocks.forEach(function (bl, gi) {
    var fill = bl.others ? "#DADDE1" : FILL[gi % FILL.length];
    rs.getRange(1, col, 1, R_HEAD.length).merge().setValue(bl.title).setFontWeight("bold").setHorizontalAlignment("center").setBackground(fill);
    rs.getRange(2, col, 1, R_HEAD.length).setValues([R_HEAD]).setFontWeight("bold").setBackground(fill);
    if (bl.rows.length) {
      rs.getRange(3, col, bl.rows.length, R_HEAD.length).setValues(bl.rows);
      rs.getRange(3, col + 4, bl.rows.length, 1).setNumberFormat('0.0"M"').setHorizontalAlignment("right");
      rs.getRange(3, col + 3, bl.rows.length, 1).setNumberFormat("#,##0");
      for (var i = 1; i < bl.rows.length; i += 2) rs.getRange(3 + i, col, 1, R_HEAD.length).setBackground("#F6F8F9");
    }
    rs.setColumnWidth(col + 1, 190);
    col += R_HEAD.length + 1;
  });
  if (!blocks.length) rs.getRange(1, 1).setValue("Nobody on batch " + n + " yet.");
  rs.setFrozenRows(2);

  // Batches
  if (b.info) {
    var bs = ss.getSheetByName("Batches") || ss.insertSheet("Batches"), BH = ["Batch", "Dates", "Ordinary invites left", "Special invites left", "Transfer Power Cap", "Notes", "Applicants", "Updated (UTC)"];
    bs.getRange(1, 1, 1, BH.length).setValues([BH]).setFontWeight("bold").setBackground("#E8EAF0"); bs.setFrozenRows(1);
    var ids = bs.getLastRow() > 1 ? bs.getRange(2, 1, bs.getLastRow() - 1, 1).getValues().map(function (r) { return Number(r[0]); }) : [];
    var at = ids.indexOf(n), line = [n, b.info.dates || "", b.info.inv || "", b.info.sp || "", b.info.cap || "", b.info.notes || "", rows.length, new Date().toISOString().slice(0, 16).replace("T", " ")];
    bs.getRange(at < 0 ? bs.getLastRow() + 1 : at + 2, 1, 1, BH.length).setValues([line]);
  }

  // Log
  if (b.log && b.log.length) {
    var ls = ss.getSheetByName("Log") || ss.insertSheet("Log"), LH = ["When (UTC)", "Batch", "Player", "Gov ID", "Who", "What"];
    if (ls.getLastRow() === 0) { ls.getRange(1, 1, 1, LH.length).setValues([LH]).setFontWeight("bold").setBackground("#E8EAF0"); ls.setFrozenRows(1); ls.setColumnWidth(6, 520); }
    ls.getRange(ls.getLastRow() + 1, 1, b.log.length, LH.length).setValues(b.log.map(function (l) { var r = l.slice(0, LH.length); while (r.length < LH.length) r.push(""); return r; }));
  }
  return { ok: true, edits: m.edits, rows: grid.length };
}

/** A team member asked in Discord for access: their Google account becomes an editor (or a viewer) of this file. Google mails them the link. */
function share(b) {
  var email = String(b.email || "").trim();
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email)) return { ok: false, error: "bad_email" };
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (b.mode === "view") ss.addViewer(email); else ss.addEditor(email);
  if (b.log && b.log.length) {
    var ls = ss.getSheetByName("Log") || ss.insertSheet("Log"), LH = ["When (UTC)", "Batch", "Player", "Gov ID", "Who", "What"];
    if (ls.getLastRow() === 0) { ls.getRange(1, 1, 1, LH.length).setValues([LH]).setFontWeight("bold").setBackground("#E8EAF0"); ls.setFrozenRows(1); ls.setColumnWidth(6, 520); }
    var r = b.log.slice(0, LH.length); while (r.length < LH.length) r.push(""); ls.getRange(ls.getLastRow() + 1, 1, 1, LH.length).setValues([r]);
  }
  return { ok: true, url: ss.getUrl() };
}

/** A batch was deleted in Discord: its two tabs and its line on "Batches" go too. The Log keeps its lines. */
function drop(b) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), n = Number(b.batch), gone = 0;
  if (!(n >= 1 && n <= 99)) return { ok: false, error: "bad_batch" };
  ["List " + n, "Roster " + n].forEach(function (name) { var sh = ss.getSheetByName(name); if (sh && ss.getSheets().length > 1) { ss.deleteSheet(sh); gone++; } });
  var bs = ss.getSheetByName("Batches");
  if (bs && bs.getLastRow() > 1) { var ids = bs.getRange(2, 1, bs.getLastRow() - 1, 1).getValues(); for (var i = ids.length - 1; i >= 0; i--) if (Number(ids[i][0]) === n) bs.deleteRow(i + 2); }
  return { ok: true, gone: gone };
}

function formatList(sh) {
  sh.setFrozenRows(1); sh.hideColumns(1);
  sh.setColumnWidth(3, 190); sh.setColumnWidth(13, 320); sh.setColumnWidth(14, 220);
  sh.getRange(1, C.st + 1, 1, 3).setBackground("#FFF2CC");                      // the three columns people may edit
  try {
    var p = sh.protect().setDescription("Filled in by the kingdom bot. Edit Status, Joining, Comment, or add your own columns on the right.");
    p.setUnprotectedRanges([sh.getRange(2, C.st + 1, sh.getMaxRows() - 1, 3), sh.getRange(1, HEAD.length + 1, sh.getMaxRows(), Math.max(1, sh.getMaxColumns() - HEAD.length))]);
    p.setWarningOnly(true);                                                      // a warning, not a lock: the owner decides who may edit the file
  } catch (e) {}
}
