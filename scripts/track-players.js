// 🔎 Player tracking (Sherry 2026-12-25: "everyone whose player data we fetch is tracked like NXS — it is evidence").
// Every run fetches the FULL record (base, ranks, heroes, troops, Governor Gear) and the power by part (/stats) of:
//   - every NXS and nxs member (from the roster files),
//   - every player on the kingdom leaderboards in the latest daily snapshot (data/mp-history, top 100 of each board, every kingdom in it),
//   - every player in the 🔭 Scout file (all Scout kingdoms),
//   - IDs added by hand (workflow input "ids"; "remove" takes them out again).
// Saved in one encrypted file per UTC day: data/track/YYYY-MM-DD-x7k2p9.json =
//   { date, runs: [{ at, n, ok }], players: { governor_id: [ snapshot, … ] } }
// The first snapshot of a player on a day is the whole record ("full"); later ones that day keep only the parts that changed
// since the previous snapshot ("diff"), and a run where nothing changed adds nothing. So the day's file rebuilds every state.
// Online / last-active fields are dropped (no activity data anywhere). Nothing is ever overwritten from another day.
// The run log is public: counts only, never names, IDs or numbers.
const fs = require("fs");
const { readData, writeData } = require("./officer-data");
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1", DIR = "data/track", IDS = "data/track/ids-x7k2p9.json";
const FRESH = "&max_age=7200&wait=30", GAP_MS = 1100, T0 = Date.now(), BUDGET_MS = 50 * 60000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(path) {
  for (let i = 1; i <= 4; i++) {
    if (Date.now() - T0 > BUDGET_MS) return { status: 0, body: null };
    try { const res = await fetch(BASE + path, { headers: { Authorization: `Bearer ${KEY}` }, signal: AbortSignal.timeout(45000) });
      if (res.status === 429) { await sleep(i < 3 ? 30000 : 60000); continue; }
      return { status: res.status, body: await res.json().catch(() => null) };
    } catch (e) { await sleep(5000); }
  }
  return { status: 0, body: null };
}
const DROP = new Set(["online", "last_active_at", "last_login", "cached_at", "age_seconds", "fresh", "refresh", "retry_after", "updated_at"]);
function clean(o) {   // a copy without activity / cache fields, at any depth
  if (Array.isArray(o)) return o.map(clean);
  if (!o || typeof o !== "object") return o;
  const r = {}; for (const [k, v] of Object.entries(o)) if (!DROP.has(k)) r[k] = clean(v); return r;
}
const PARTS = ["player", "ranks", "heroes", "troops", "gov_gear", "stats"];
function record(p, s) { const b = p || {}; return clean({ player: b.player, ranks: b.ranks, heroes: b.heroes, troops: b.troops, gov_gear: b.gov_gear, stats: s && s.stats }); }
function rebuild(list) { const st = {}; for (const sn of list || []) for (const k of PARTS) if (k in (sn.parts || {})) st[k] = sn.parts[k]; return st; }
function ids() {
  const out = new Set(), add = (x) => { const s = String(x || ""); if (/^\d{5,12}$/.test(s)) out.add(s); };
  for (const f of ["data/roster-x7k2p9.json", "data/n2-roster-x7k2p9.json"]) { try { const d = readData(f); const L = (d && (d.members || d.players || d.list)) || d || []; (Array.isArray(L) ? L : Object.values(L)).forEach((m) => add(m && m.id)); } catch (e) {} }
  try { const days = fs.readdirSync("data/mp-history").filter((f) => /^\d{4}-\d\d-\d\d-x7k2p9\.json$/.test(f)).sort(); const h = days.length && readData("data/mp-history/" + days[days.length - 1]);
    if (h) { Object.values(h.boards || {}).forEach((b) => (b.rows || []).forEach((r) => add(r.governor_id))); Object.keys(h.players || {}).forEach(add); } } catch (e) {}
  try { const sc = readData("data/scout-x7k2p9.json"); const walk = (o, d) => { if (!o || d > 5) return; if (Array.isArray(o)) return o.forEach((x) => walk(x, d + 1)); if (typeof o === "object") { if (o.governor_id) add(o.governor_id); else if (o.id && (o.raw || o.power)) add(o.id); Object.values(o).forEach((v) => typeof v === "object" && walk(v, d + 1)); } }; walk(sc, 0); } catch (e) {}
  return out;
}
(async () => {
  if (!KEY) { console.log("MIGHTPULSE_API_KEY missing"); process.exit(1); }
  fs.mkdirSync(DIR, { recursive: true });
  const man = readData(IDS) || { add: [] };
  const plus = String(process.env.TRACK_IDS || "").split(/[\s,]+/).filter((x) => /^\d{5,12}$/.test(x));
  const minus = new Set(String(process.env.UNTRACK_IDS || "").split(/[\s,]+/).filter(Boolean));
  man.add = [...new Set([...(man.add || []), ...plus])].filter((x) => !minus.has(x));
  const want = ids(); man.add.forEach((x) => want.add(x)); minus.forEach((x) => want.delete(x));
  const list = [...want];
  console.log(`players to fetch: ${list.length}`);
  const day = new Date().toISOString().slice(0, 10), file = `${DIR}/${day}-x7k2p9.json`;
  const db = readData(file) || { date: day, runs: [], players: {} };
  const jobs = [];
  for (const [i, id] of list.entries()) {   // a call starts every GAP_MS (two per player), answers are awaited together
    jobs.push(Promise.all([get(`/players/${id}?include=base,ranks,heroes,troops,gov_gear${FRESH}`), sleep(GAP_MS).then(() => get(`/players/${id}/stats`))]));
    await sleep(2 * GAP_MS);
    if ((i + 1) % 50 === 0) console.log(`  requested ${i + 1}/${list.length}`);
  }
  const res = await Promise.all(jobs), at = new Date().toISOString();
  let ok = 0, added = 0;
  res.forEach(([p, s], i) => {
    if (p.status !== 200 || !p.body) return; ok++;
    const id = list[i], rec = record(p.body, s.status === 200 ? s.body : null), prev = db.players[id];
    if (!prev || !prev.length) { db.players[id] = [{ at, full: 1, parts: rec }]; added++; return; }
    const st = rebuild(prev), parts = {};
    for (const k of PARTS) if (rec[k] !== undefined && JSON.stringify(rec[k]) !== JSON.stringify(st[k])) parts[k] = rec[k];
    if (Object.keys(parts).length) { prev.push({ at, parts }); added++; }
  });
  db.runs.push({ at, n: list.length, ok });
  writeData(file, db); writeData(IDS, man);
  console.log(`read ${ok}/${list.length}, snapshots added ${added}`);
})();
