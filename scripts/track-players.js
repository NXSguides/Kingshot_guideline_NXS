// 🔎 Player tracking (Sherry 2026-12-25: "everything we can possibly track gets tracked — it is evidence").
// Who (Sherry 2026-12-30: "only the NAP members — the rules only bind them anyway"; the KvK opponent stays): every NXS and nxs member,
//      the members of the NAP 5 alliances and their academy / farm tags (NAP below; read from the 🕵️ watch file),
//      every 🔭 Scout player and the players the daily snapshot fetched (the KvK opponent's top players), plus IDs added by hand.
//      Until 2026-12-30 it was all 40 alliances of the kingdom and everyone on its leaderboards: 2,110 players, about 4,750 calls a run — more than the day's allowance carried
//      (workflow input "ids"; "remove" takes them out again).
// What, every run: the FULL player record (base, ranks, heroes, troops, Governor Gear) and the power by part (/stats),
//      through the 50-ID list calls; players whose update was still queued are asked again once (that call is free).
//      Also every kingdom leaderboard (all boards, top 100) and the kingdom totals of the kingdoms the players are in.
// What, once per UTC day (first run that day): each player's event-score history (/players/{id}/event-scores).
// Saved in one encrypted file per UTC day: data/track/YYYY-MM-DD-x7k2p9.json =
//   { date, runs: [{ at, n, ok, usage }], players: { id: [snapshot…] }, events: { id: […] }, kingdoms: { kid: [snapshot…] } }
// A day's first snapshot of anything is the whole record ("full"); later ones keep only the parts that changed, and a run where
// nothing changed adds nothing, so the file rebuilds every state of the day. Nothing is overwritten from another day.
// Online / last-active fields are dropped (no activity data anywhere). The run log is public: counts only.
const fs = require("fs");
const { readData, writeData } = require("./officer-data");
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1", DIR = "data/track", IDS = "data/track/ids-x7k2p9.json";
// TRACK_ONLY=ours (Sherry 2026-12-26: "I need the newest data at the reset, to see who uses resources on which event day"): only NXS and nxs,
// records no older than 10 minutes, no event histories and no boards — a 2–3 minute run started at 23:50 UTC, so each day ends (and the next begins) with a record from just before the reset.
// TRACK_REQ=1: started by a change to data/track-request.json (not secret: it only says when, and which kind of run)
let REQ = null; if (process.env.TRACK_REQ) { try { REQ = JSON.parse(require("fs").readFileSync("data/track-request.json", "utf8")); } catch (e) { REQ = {}; } }
const OURS = process.env.TRACK_ONLY === "ours" || !!(REQ && REQ.only === "ours");
const FRESH = OURS ? "max_age=600&wait=30" : "max_age=7200&wait=30", T0 = Date.now(), BUDGET_MS = 55 * 60000, KEEP_DAILY = 2000;
const BOARDS = ["personal_power", "kills", "town_center", "rebel_conquest", "single_hero", "hero_total", "troop_power", "building_power",
  "research_power", "hero_no_equip", "hero_equip", "gov_gear", "gov_charm", "pet_power", "island_prosperity", "migrant_score",
  "mystic_trial", "coliseum", "forest_of_life", "crystal_cave", "knowledge_nexus", "molten_fort", "radiant_spire", "master_power",
  "alliance_power", "alliance_kills"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let minuteLeft = 60, outOfCalls = false;
async function get(path) {
  for (let i = 1; i <= 4; i++) {
    if (outOfCalls || Date.now() - T0 > BUDGET_MS) return { status: 0, body: null };
    try {
      const res = await fetch(BASE + path, { headers: { Authorization: `Bearer ${KEY}` }, signal: AbortSignal.timeout(80000) });
      const m = +res.headers.get("x-ratelimit-remaining-minute"); if (!isNaN(m) && res.headers.get("x-ratelimit-remaining-minute") != null) minuteLeft = m;
      if (res.status === 429 && +res.headers.get("retry-after") > 300) { outOfCalls = true; console.log("the daily allowance is used up: stopping"); return { status: 429, body: null }; }
      if (res.status === 429) { await sleep((+res.headers.get("retry-after") || 30) * 1000 + 1000); continue; }
      if (res.status >= 500) { await sleep(5000); continue; }
      return { status: res.status, body: await res.json().catch(() => null) };
    } catch (e) { await sleep(5000); }
  }
  return { status: 0, body: null };
}
async function pace(cost) { if (minuteLeft < cost + 5) { const s = 61 - new Date().getUTCSeconds(); await sleep(s * 1000); minuteLeft = 60; } minuteLeft -= cost; }
const DROP = new Set(["online", "last_active_at", "last_login", "cached_at", "age_seconds", "fresh", "refresh", "retry_after", "read_ts", "ok"]);
function clean(o) {
  if (Array.isArray(o)) return o.map(clean);
  if (!o || typeof o !== "object") return o;
  const r = {}; for (const [k, v] of Object.entries(o)) if (!DROP.has(k)) r[k] = clean(v); return r;
}
// add a snapshot: whole record the first time today, then only the parts that changed
function addSnap(store, id, at, rec) {
  const prev = store[id];
  if (!prev || !prev.length) { store[id] = [{ at, full: 1, parts: rec }]; return 1; }
  const st = {}; for (const sn of prev) Object.assign(st, sn.parts);
  const parts = {}; for (const k of Object.keys(rec)) if (rec[k] !== undefined && JSON.stringify(rec[k]) !== JSON.stringify(st[k])) parts[k] = rec[k];
  if (!Object.keys(parts).length) return 0;
  prev.push({ at, parts }); return 1;
}
const NAP = new Set(["NXS", "nxs", "nXs", "NRD", "nBd", "Nbd", "RED", "ReD", "ESA", "EsA", "UNI", "IDN", "idn"]);   // the tags of the 🤝 NAP Rules guide, case-sensitive
function who() {
  const out = new Set(), add = (x) => { const s = String(x || ""); if (/^\d{5,12}$/.test(s)) out.add(s); };
  const kids = new Set([2189]), seen = new Set(["NXS", "nxs"]);
  for (const f of ["data/roster-x7k2p9.json", "data/n2-roster-x7k2p9.json"]) { try { (readData(f).members || []).forEach((m) => add(m.id)); } catch (e) {} }
  if (OURS) return { ids: out, kids: new Set() };
  for (const f of ["data/watch-x7k2p9.json", "data/watch-n2-x7k2p9.json"]) {
    try { const w = readData(f); for (const a of Object.values((w && w.others) || {})) { if (+a.kid !== 2189 || !NAP.has(a.tag)) continue; seen.add(a.tag); (a.members || []).forEach((m) => add(Array.isArray(m) ? m[0] : m && m.id)); } } catch (e) {}
  }
  try { const days = fs.readdirSync("data/mp-history").filter((f) => /^\d{4}-\d\d-\d\d-x7k2p9\.json$/.test(f)).sort(); const h = days.length && readData("data/mp-history/" + days[days.length - 1]);
    if (h) { Object.keys(h.players || {}).forEach(add); Object.keys(h.kingdoms || {}).forEach((k) => kids.add(+k)); } } catch (e) {}
  try { const sc = readData("data/scout-x7k2p9.json"); for (const k of Object.values(sc.kingdoms || {})) { if (k.kingdom && k.kingdom.kid) kids.add(+k.kingdom.kid); (k.players || []).forEach((p) => add(p.id)); } } catch (e) {}
  console.log(`NAP tags found: ${seen.size}/${NAP.size}` + (seen.size < NAP.size ? ` (not in the watch file: ${[...NAP].filter((x) => !seen.has(x)).join(", ")})` : ""));
  return { ids: out, kids };
}
(async () => {
  if (!KEY) { console.log("MIGHTPULSE_API_KEY missing"); process.exit(1); }
  fs.mkdirSync(DIR, { recursive: true });
  const u0 = await get("/usage"), usage = u0.body && u0.body.daily ? { left: u0.body.daily.remaining, limit: u0.body.daily.limit } : null;
  if (u0.body && u0.body.minute) minuteLeft = u0.body.minute.remaining;
  console.log(`daily allowance left: ${usage ? usage.left + "/" + usage.limit : "?"}`);
  const man = readData(IDS) || { add: [] };
  const plus = String(process.env.TRACK_IDS || "").split(/[\s,]+/).filter((x) => /^\d{5,12}$/.test(x));
  const minus = new Set(String(process.env.UNTRACK_IDS || "").split(/[\s,]+/).filter(Boolean));
  man.add = [...new Set([...(man.add || []), ...plus])].filter((x) => !minus.has(x));
  const { ids: want, kids } = who(); if (!OURS) man.add.forEach((x) => want.add(x)); minus.forEach((x) => want.delete(x));
  const list = [...want];
  const day = new Date().toISOString().slice(0, 10), file = `${DIR}/${day}-x7k2p9.json`;
  const db = readData(file) || { date: day, runs: [], players: {}, events: {}, kingdoms: {} };
  db.events = db.events || {}; db.kingdoms = db.kingdoms || {};
  // a full run that comes less than 3 hours after today's last full run is the same due time started twice (the Worker and GitHub's own schedule): skip it, it would only use up the allowance
  const lastFull = db.runs.filter((r) => !r.only).map((r) => Date.parse(r.at)).pop() || 0;
  if (!OURS && !REQ && !plus.length && !minus.size && Date.now() - lastFull < (process.env.TRACK_BACKUP ? 5.5 : 3) * 3600000) { console.log("the last full run is recent enough: nothing to do"); return; }   // GitHub's schedule is only a backup for the Worker and may start hours late
  const perRun = list.length * 2 + (OURS ? 0 : list.filter((x) => !db.events[x]).length) + kids.size * (BOARDS.length + 1);
  console.log(`players: ${list.length}, kingdoms: ${kids.size}, requests needed about ${perRun}`);
  if (!OURS && !plus.length && !minus.size && usage && usage.left < perRun * 1.12 + KEEP_DAILY) { console.log("not enough daily allowance left for a full run: skipped, the rest is kept for the 23:50 UTC run and the roster"); return; }
  if (usage && usage.left < perRun + 200) console.log("⚠️ not enough daily allowance for everything — the run stops when it runs out");
  const at = new Date().toISOString(), recs = {};
  // 1. players + stats, 50 at a time
  const chunks = []; for (let i = 0; i < list.length; i += 50) chunks.push(list.slice(i, i + 50));
  const ask = async (part) => {
    await pace(part.length); const p = await get(`/players?ids=${part.join(",")}&include=base,ranks,heroes,troops,gov_gear&${FRESH}`);
    await pace(part.length); const s = await get(`/players/stats?ids=${part.join(",")}&${FRESH}`);
    const stale = [];
    for (const x of (p.body && p.body.players) || []) { const id = String(x.governor_id); (recs[id] = recs[id] || {}); Object.assign(recs[id], { player: x.player, ranks: x.ranks, heroes: x.heroes, troops: x.troops, gov_gear: x.gov_gear }); if (x.fresh === false) stale.push(id); }
    for (const x of (s.body && s.body.players) || []) { const id = String(x.governor_id); (recs[id] = recs[id] || {}).stats = x.stats; if (x.fresh === false && !stale.includes(id)) stale.push(id); }
    return stale;
  };
  let stale = [];
  for (const [i, part] of chunks.entries()) { stale.push(...await ask(part)); console.log(`  players ${Math.min((i + 1) * 50, list.length)}/${list.length}`); }
  if (stale.length) {   // queued updates: the same call again within 10 minutes is free
    console.log(`  still updating: ${stale.length}, asking again`); await sleep(90000);
    for (let i = 0; i < stale.length; i += 50) await ask(stale.slice(i, i + 50));
  }
  if (!Object.keys(recs).length) { console.log("nothing could be read: nothing saved"); process.exit(1); }
  let ok = 0, added = 0;
  for (const id of list) if (recs[id] && recs[id].player) { ok++; added += addSnap(db.players, id, at, clean(recs[id])); }
  // 2. event-score history, once a day
  let ev = 0;
  {   // players without today's event history (normally everyone on the day's first run)
    const jobs = [];
    for (const id of (OURS ? [] : list).filter((x) => !db.events[x])) { await pace(1); jobs.push(get(`/players/${id}/event-scores?limit=50`).then((r) => { if (r.status === 200 && r.body) { db.events[id] = clean(r.body.events || r.body.entries || r.body); ev++; } })); await sleep(250); }
    await Promise.all(jobs);
  }
  // 3. kingdom totals and every leaderboard
  let kb = 0;
  for (const kid of kids) {
    const rec = {};
    await pace(1); const k = await get(`/kingdoms/${kid}`); if (k.status === 200 && k.body) rec.kingdom = clean(k.body.kingdom || k.body);
    for (const b of BOARDS) { await pace(1); const r = await get(`/kingdoms/${kid}/ranks?board=${b}&limit=100`); if (r.status === 200 && r.body) { rec[b] = clean(r.body.board || r.body); kb++; } }
    addSnap(db.kingdoms, String(kid), at, rec);
  }
  const u1 = await get("/usage");
  db.runs.push({ at, ...(OURS ? { only: "ours" } : {}), n: list.length, ok, events: ev, boards: kb, usage: u1.body && u1.body.daily ? u1.body.daily.remaining : null });
  writeData(file, db); writeData(IDS, man);
  console.log(`read ${ok}/${list.length}, player snapshots added ${added}, event histories ${ev}, boards ${kb}, allowance left ${u1.body && u1.body.daily ? u1.body.daily.remaining : "?"}`);
})();
