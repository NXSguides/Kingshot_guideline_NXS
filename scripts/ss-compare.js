// One-off: alliance-vs-alliance totals for past Swordland opponents. Prints ONLY alliance-level aggregates (sums, averages,
// counts) — never a member name, id or single member's value. Sparrow 2026-12-22: these totals may be public.
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1";
const LIST = (process.env.ALLIANCES || "").split(/[\s,]+/).filter(Boolean).map((s) => { const [k, t] = s.split(":"); return { kid: +k, tag: t }; });
const BOARDS = ["troop_power", "single_hero", "hero_total", "hero_equip", "gov_gear", "gov_charm", "pet_power", "research_power", "master_power", "migrant_score"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (p) => { for (let i = 0; i < 3; i++) { const r = await fetch(BASE + p, { headers: { Authorization: `Bearer ${KEY}` } }); const j = await r.json().catch(() => null); await sleep(1100); if (r.ok && j) return j; if (r.status === 429) await sleep(20000); } return null; };
(async () => {
  if (!KEY) { console.log("❌ MIGHTPULSE_API_KEY not found"); process.exit(1); }
  const boardCache = {}, out = [];
  for (const a of LIST) {
    const j = await get(`/alliances/${a.kid}/${encodeURIComponent(a.tag)}?include=info,roster`);
    const M = (j && (j.members || (j.alliance && j.alliance.members) || (j.roster && j.roster.members) || j.roster)) || [];
    if (!Array.isArray(M) || !M.length) { console.log(`#${a.kid} [${a.tag}]: no roster (${j ? Object.keys(j).join(",") : "no reply"})`); continue; }
    if (!boardCache[a.kid]) { boardCache[a.kid] = {}; for (const b of BOARDS) { const r = await get(`/kingdoms/${a.kid}/ranks?board=${b}&limit=100`); boardCache[a.kid][b] = new Map((((r && r.board && r.board.rows) || (r && r.rows) || [])).map((x) => [String(x.governor_id), +x.score || 0])); } }
    const sorted = [...M].sort((x, y) => (+y.power || 0) - (+x.power || 0));
    const res = { kid: a.kid, tag: a.tag, members: M.length, groups: {} };
    for (const [g, n] of [["all", 1e9], ["top50", 50], ["top30", 30]]) {
      const S = sorted.slice(0, n), sum = (f) => S.reduce((s, m) => s + (+f(m) || 0), 0);
      const tc = {}; S.forEach((m) => { const t = +m.town_center_level || 0; tc[t] = (tc[t] || 0) + 1; });
      const o = { n: S.length, power: sum((m) => m.power), kills: sum((m) => m.kills), tcAvg: +(sum((m) => m.town_center_level) / S.length).toFixed(2), tc, boards: {} };
      for (const b of BOARDS) { const B = boardCache[a.kid][b]; let c = 0, s = 0; S.forEach((m) => { const v = B.get(String(m.governor_id)); if (v != null) { c++; s += v; } }); o.boards[b] = { inTop100: c, sum: s }; }
      res.groups[g] = o;
    }
    out.push(res); console.log(`#${a.kid} [${a.tag}]: ${M.length} members read`);
  }
  console.log("RESULT " + JSON.stringify(out));
})();
