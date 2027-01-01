// 📋 One change to an event's in-game guides (data/events-x7k2p9.json → events[].ingame), asked for in Discord (/guide save · delete).
// The bot cannot write a site file, so the Worker starts the workflow guide-edit.yml. Job inputs can be read in the public run log,
// so the Worker ENCRYPTS the request with the officer data key and only that text travels: P = { iv, data } (AES-GCM, DATA_KEY).
// Inside: { op: "set" | "del", ev, title, text, by }. "set" with a title that exists replaces that guide; a new title adds one.
// The log gets the kind of change and counts only — never a title or a text.
const fs = require("fs"), os = require("os"), path = require("path");
const { readData, writeData } = require("./officer-data");
const FILE = process.env.EVENTS_FILE || "data/events-x7k2p9.json", MAX = 40;
const stop = (why) => { console.log("nothing changed: " + why); process.exit(0); };
const tmp = (name) => path.join(os.tmpdir(), name + "-" + process.pid + ".json");
const open = (obj, name) => { const f = tmp(name); fs.writeFileSync(f, JSON.stringify(obj)); try { return readData(f); } finally { fs.unlinkSync(f); } };
let req;
try { const p = JSON.parse(process.env.P || ""); req = open({ enc: 1, iv: String(p.iv), data: String(p.data) }, "gd-req"); }
catch (e) { if (e && e.code === "NOKEY") throw e; console.error("refused: the request could not be opened"); process.exit(1); }
const op = String((req && req.op) || ""), ev = String((req && req.ev) || ""), title = String((req && req.title) || "").replace(/\s+/g, " ").trim().slice(0, 80);
const text = String((req && req.text) || "").replace(/\r/g, "").trim().slice(0, 4000);
if (!["set", "del"].includes(op) || !/^[a-z0-9][a-z0-9-]{0,59}$/.test(ev) || !title || (op === "set" && !text)) { console.error("refused: not a guide change"); process.exit(1); }
if (!fs.existsSync(FILE)) stop("the events file does not exist yet (press 💾 Save on 📅 Events once)");
const file = JSON.parse(fs.readFileSync(FILE, "utf8")), d = file.data && file.data.enc ? open(file.data, "gd-ev") : file.data;
if (!d || !Array.isArray(d.events)) stop("the events file has no event list");
const e = d.events.find((x) => x && x.id === ev); if (!e) stop("no such event");
const list = Array.isArray(e.ingame) ? e.ingame.slice() : [], i = list.findIndex((g) => String((g && g.title) || "").trim().toLowerCase() === title.toLowerCase());
if (op === "del") { if (i < 0) stop("that guide is not there"); list.splice(i, 1); }
else if (i >= 0) { if (list[i].text === text) stop("the text is the same"); list[i] = { ...list[i], title, text }; }
else { if (list.length >= MAX) stop("this event has " + MAX + " guides already"); list.push({ title, text }); }
e.ingame = list;
if (file.data && file.data.enc) { const f = tmp("gd-out"); writeData(f, d); file.data = JSON.parse(fs.readFileSync(f, "utf8")); fs.unlinkSync(f); } else file.data = d;
file.updated = new Date().toISOString();
fs.writeFileSync(FILE, JSON.stringify(file, null, 1) + "\n");
console.log("guide " + op + ": this event has " + list.length + " guide(s) now");
