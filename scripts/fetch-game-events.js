// The game's own event calendar for our kingdom, kept as a history of runs (Sherry 2026-12-07: "I need the exact dates of the
// recurring events"). Every run the game has shown is kept, so the real cycle of each event can be read from the file.
// Output: data/game-events.json = { updated, events: { "<name in the game calendar>": { cat, runs: [[begin, end], …] } } }
// (Unix seconds, UTC; newest run last). Nothing about members is in this file.
const fs = require("fs");
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1", KID = 2189, FILE = "data/game-events.json";
const get = async (p) => { const r = await fetch(BASE + p, { headers: { Authorization: `Bearer ${KEY}` } }); return { status: r.status, body: await r.json().catch(() => null) }; };
(async () => {
  if (!KEY) { console.log("❌ no key"); process.exit(1); }
  let out = { updated: "", events: {} };
  try { out = JSON.parse(fs.readFileSync(FILE, "utf8")); } catch (e) {}
  out.events = out.events || {};
  const add = (name, cat, b, e) => {
    if (!name || !b || !e) return 0;
    const ev = out.events[name] = out.events[name] || { cat: cat || "", runs: [] };
    if (cat && !ev.cat) ev.cat = cat;
    const same = ev.runs.find((r) => Math.abs(r[0] - b) < 43200);   // the same run seen again (its end can move by a second)
    if (same) { if (e > same[1]) same[1] = e; return 0; }
    ev.runs.push([b, e]); ev.runs.sort((x, y) => x[0] - y[0]); return 1;
  };
  let n = 0;
  const cal = await get(`/kingdoms/${KID}/events`);
  if (cal.status === 200 && cal.body && Array.isArray(cal.body.categories)) {
    for (const c of cal.body.categories) for (const e of c.events || []) n += add(e.name, e.category || c.name, e.begin_ts, e.end_ts);
  } else console.log(`calendar: ${cal.status} ${(cal.body && cal.body.error) || ""}`);
  // older runs of the four ranked events (their boards keep the dates)
  const sc = await get(`/kingdoms/${KID}/event-scores`);
  if (sc.status === 200 && sc.body && Array.isArray(sc.body.events)) for (const e of sc.body.events) n += add(e.name, "", e.begin_ts, e.end_ts);
  out.updated = new Date().toISOString();
  fs.writeFileSync(FILE, JSON.stringify(out, null, 1) + "\n");
  console.log(`events: ${Object.keys(out.events).length} names, ${n} new run(s)`);
})();
