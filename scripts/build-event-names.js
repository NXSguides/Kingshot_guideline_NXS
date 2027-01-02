// Builds data/event-names.js from data/terms.js: the event names the ⏰ panel may need in all 12 languages.
const fs = require("fs"), path = require("path");
const T = fs.readFileSync(path.join(__dirname, "../data/terms.js"), "utf8");
const L = ["en", "zh", "ko", "de", "fr", "pt", "tr", "id", "ru", "th", "ar", "es"];
const WANT = ["Bear Hunt", "Alliance Championship", "Alliance Mobilization", "Mystic Trial", "Swordland Showdown", "Tri-Alliance Clash", "All Out", "Fishing Tournament", "Cesares Fury", "Bastion Breakout", "Sanctuary Battle", "Alliance Brawl", "Merchant Empire", "Call of the Sovereign", "Strongest Governor", "Castle Battle", "Hall of Heroes", "Hero Rally", "Arena of Glory", "Champagne Fair", "Finder's Fortune", "Golden Glaives", "Kingdom Transfer", "Armament Competition", "Officer Project", "Defeat nearby beasts", "Viking Vengeance", "Eternity's Reach", "Desert Trial", "Treasure Raiders", "Grand Defense", "Governor Duel", "Hero Roulette", "Mystic Divination", "Buccaneer Bounty", "Adventure Stall", "Kingdom of Power", "Golden Glaives"];
const out = {};
const TERMS = new Function(T + "\nreturn TERMS;")();   // read terms.js as code: rows may span several lines
const ROWS = new Map(); for (const c of TERMS) for (const r of (c && c.rows) || []) if (Array.isArray(r) && !ROWS.has(r[0])) ROWS.set(r[0], r);
for (const w of WANT) {
  const a = ROWS.get(w); if (!a) { console.warn("not in terms.js:", w); continue; }
  const o = {}; L.forEach((l, i) => { if (a[i] && a[i] !== "—") o[l] = a[i]; }); out[w] = o;
}
fs.writeFileSync(path.join(__dirname, "../data/event-names.js"), "/* Event names in every site language, generated from data/terms.js (official in-game wording) — used by the ⏰ panel for events that have no guide page.\n   Regenerate: node scripts/build-event-names.js */\nconst EVENT_NAMES = {\n" + Object.entries(out).map(([k, v]) => "  " + JSON.stringify(k) + ": " + JSON.stringify(v)).join(",\n") + "\n};\n");
console.log(Object.keys(out).length, "events");
