// Past KvK seasons of the current opponent and of #2189 (Sherry 2026-12-29: "過去的 KvK 資料 … 他們到底是哪一種類型": do they save for day 5?).
// Started by hand. Tries the ways a past season might be asked for and keeps what answers with another season than the current one.
// Output (encrypted): data/kvk-past-x7k2p9.json = { made, seasons: { "<kid>:<season>": { us, them, days: [[day, status, score, opponent score]], body? } } }
// The run log is public: only status codes, field names, season numbers and counts.
const { readData, writeData } = require("./officer-data");
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1", HOME = 2189, OUT = "data/kvk-past-x7k2p9.json";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(p) { for (let i = 0; i < 3; i++) { await sleep(400); try { const r = await fetch(BASE + p, { headers: { Authorization: `Bearer ${KEY}` }, signal: AbortSignal.timeout(20000) }); if (r.status === 429) { await sleep(20000); continue; } return { st: r.status, j: await r.json().catch(() => null) }; } catch (e) { await sleep(2000); } } return { st: 0, j: null }; }
const shape = (j) => !j ? "-" : Object.entries(j).map(([k, v]) => k + (Array.isArray(v) ? `[${v.length}]` : v && typeof v === "object" ? "{" + Object.keys(v).slice(0, 8).join(",") + "}" : "")).join(" ").slice(0, 260);
(async () => {
  const S = readData("data/scores-x7k2p9.json"), them = S.kvk.them, now = S.kvk.season, out = { made: new Date().toISOString(), seasons: {} };
  // a season cannot be asked for (?season= always answers the current one, tried 2026-12-29); /kvk carries previous_season
  const deep = (v, d = 0) => v == null ? String(v) : Array.isArray(v) ? `[${v.length}${v.length && d < 4 ? ":" + deep(v[0], d + 1) : ""}]` : typeof v === "object" ? "{" + Object.entries(v).map(([k, x]) => k + ":" + (d < 4 ? deep(x, d + 1) : "…")).join(",") + "}" : typeof v;
  for (const kid of [them, HOME]) { const r = await get(`/kingdoms/${kid}/kvk`), p = r.j && r.j.previous_season; console.log(`${kid} previous_season: ${r.st} ${deep(p).slice(0, 700)}`); if (p != null) out.seasons[kid] = p;
    const n = p && (typeof p === "object" ? p.season : p);
    for (const q of [`/kingdoms/${kid}/kvk/scores?phase=previous`, `/kingdoms/${kid}/kvk/scores?previous=1`, `/kingdoms/${kid}/kvk/ranks?type=players&phase=overall&scope=pair&limit=5&season=${n}`, `/kvk/matchups?season=${n}`]) { const x = await get(q); console.log(`  ${q}: ${x.st} season ${(x.j || {}).season ?? "?"} ${shape(x.j)}`); } }
  writeData(OUT, out); console.log(`saved ${Object.keys(out.seasons).length} seasons`);
})().catch((e) => { console.log("error " + e.message); process.exit(1); });
