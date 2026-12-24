// 🔎 Tracked players: the full MightPulse record (base, ranks, heroes, troops, Governor Gear) + power by part (/stats) of a few chosen
// players who are not in NXS / nxs (those are in the roster already). Every run ADDS one snapshot per player to
// data/track-players-x7k2p9.json (encrypted) — nothing is overwritten, so changes during a day can be compared.
// IDs: TRACK_IDS (workflow input, space-separated) plus the ones already in the file. The run log is public: counts only, no names or numbers.
const { readData, writeData } = require("./officer-data");
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1", OUT = "data/track-players-x7k2p9.json";
const FRESH = "&max_age=7200&wait=30", KEEP = 200;   // snapshots kept per player
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(path) {
  for (let i = 1; i <= 4; i++) {
    try { const res = await fetch(BASE + path, { headers: { Authorization: `Bearer ${KEY}` }, signal: AbortSignal.timeout(45000) });
      if (res.status === 429) { await sleep(30000); continue; }
      return { status: res.status, body: await res.json().catch(() => null) };
    } catch (e) { await sleep(5000); }
  }
  return { status: 0, body: null };
}
(async () => {
  if (!KEY) { console.log("MIGHTPULSE_API_KEY missing"); process.exit(1); }
  const db = readData(OUT) || { players: {} };
  const add = String(process.env.TRACK_IDS || "").split(/[\s,]+/).filter((x) => /^\d{5,12}$/.test(x));
  const drop = new Set(String(process.env.UNTRACK_IDS || "").split(/[\s,]+/).filter(Boolean));
  for (const id of add) if (!db.players[id]) db.players[id] = [];
  for (const id of drop) delete db.players[id];
  const ids = Object.keys(db.players); let ok = 0;
  for (const id of ids) {
    const p = await get(`/players/${id}?include=base,ranks,heroes,troops,gov_gear${FRESH}`); await sleep(1100);
    const s = await get(`/players/${id}/stats`); await sleep(1100);
    if (p.status !== 200 || !p.body) continue;
    db.players[id].push({ at: new Date().toISOString(), player: p.body, stats: s.status === 200 ? s.body : null });
    db.players[id] = db.players[id].slice(-KEEP); ok++;
  }
  db.updated = new Date().toISOString();
  writeData(OUT, db);
  console.log(`tracked players: ${ids.length}, snapshots added: ${ok}`);
})();
