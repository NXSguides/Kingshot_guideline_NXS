// 🎯 One change to the All Out blacklist (data/blacklist-x7k2p9.json), asked for in Discord (/blacklist add · remove · note).
// The bot cannot write a site file, so the Worker starts the workflow blacklist-edit.yml. Job inputs can be read in the public run log,
// so the Worker ENCRYPTS the request with the officer data key and only that text travels: P = { iv, data } (AES-GCM, DATA_KEY).
// Inside: { op: "add" | "remove" | "note", id, note, by }. The log gets the kind of change and counts only — never an ID, a name or a note.
const fs = require("fs"), os = require("os"), path = require("path");
const { readData, writeData } = require("./officer-data");
const LIST = "data/blacklist-x7k2p9.json", MAX = 40;
const stop = (why) => { console.log("nothing changed: " + why); process.exit(0); };
let req;
try { const p = JSON.parse(process.env.P || ""), tmp = path.join(os.tmpdir(), "bl-req.json"); fs.writeFileSync(tmp, JSON.stringify({ enc: 1, iv: String(p.iv), data: String(p.data) })); req = readData(tmp); fs.unlinkSync(tmp); }
catch (e) { if (e && e.code === "NOKEY") throw e; console.error("refused: the request could not be opened"); process.exit(1); }
const op = String((req && req.op) || ""), id = String((req && req.id) || "").replace(/\D/g, ""), note = String((req && req.note) || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 300), by = String((req && req.by) || "").slice(0, 40);
if (!["add", "remove", "note"].includes(op) || !/^\d{5,12}$/.test(id)) { console.error("refused: not a blacklist change"); process.exit(1); }
const L = readData(LIST) || { list: [] }, list = Array.isArray(L.list) ? L.list.slice() : [], i = list.findIndex((x) => String(x.id).replace(/\D/g, "") === id);
const join = (a, b) => (a && b ? a + " | " + b : a || b || "").slice(0, 600);
if (op === "remove") { if (i < 0) stop("that player was not on the list"); list.splice(i, 1); }
else if (op === "note") { if (i < 0) stop("that player is not on the list"); if (!note) stop("no text"); list[i] = { ...list[i], note: join(list[i].note, note) }; }
else if (i >= 0) { if (!note) stop("already on the list"); list[i] = { ...list[i], note: join(list[i].note, note) }; }
else { if (list.length >= MAX) stop("the list is full (" + MAX + ")"); list.push({ id, note }); }
writeData(LIST, { ...L, list, by: by || L.by || "", at: new Date().toISOString() });
console.log("blacklist " + op + ": " + list.length + " player(s) on the list now");
