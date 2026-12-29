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
  for (const p of [`/kingdoms/${them}/kvk/history`, `/kingdoms/${them}/kvk/seasons`, `/kvk/seasons`, `/kvk/history`, `/kingdoms/${them}/kvk?history=1`, `/kingdoms/${them}/kvk/scores/${now - 1}`, `/kingdoms/${them}/kvk/${now - 1}`]) { const r = await get(p); console.log(`${p}: ${r.st} ${shape(r.j)}`); }
  for (const kid of [them, HOME]) for (let s = now; s > now - 5; s--) {
    const r = await get(`/kingdoms/${kid}/kvk/scores?season=${s}`), j = r.j || {}, days = Array.isArray(j.days) ? j.days : [];
    const k = await get(`/kingdoms/${kid}/kvk?season=${s}`);
    console.log(`${kid} season=${s}: scores ${r.st} answered season ${j.season ?? "?"} days ${days.length} with points ${days.filter((d) => +d.kingdom_score > 0).length} · kvk ${k.st} season ${(k.j || {}).season ?? "?"} · fields ${shape(j)}`);
    if (r.st === 200 && days.length) out.seasons[`${kid}:${s}`] = { asked: s, season: j.season ?? null, opp: (j.opponent && (j.opponent.kid || j.opponent)) || ((k.j || {}).opponent || {}).kid || null, total: [j.score, j.opponent_score], days: days.map((d) => [d.day, d.status, d.kingdom_score, d.opponent_score, d.begin_ts]) };
  }
  writeData(OUT, out); console.log(`saved ${Object.keys(out.seasons).length} seasons`);
})().catch((e) => { console.log("error " + e.message); process.exit(1); });
