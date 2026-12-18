// One-off (2026-12-18): which words does the source send that the officer page shows as they are (English)? Game words only — board keys / names,
// Governor Gear piece and quality words, hero gear words, hero names. Never a player's name, id or numbers.
const { readData } = require("./officer-data");
const fs = require("fs");
const L = [], log = (s) => { L.push(s); console.log(s); };
const set = () => new Map(), add = (m, v) => { if (v == null || typeof v === "object") return; const k = String(v); m.set(k, (m.get(k) || 0) + 1); };
const list = (m, n = 80) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k).join(" | ");
(() => {
  const days = fs.readdirSync("data/mp-history").filter((f) => /^\d{4}-\d\d-\d\d-x7k2p9\.json$/.test(f)).sort(), snap = days.length ? readData("data/mp-history/" + days[days.length - 1]) : null;
  const bk = set(); for (const [key, bd] of Object.entries((snap && snap.boards) || {})) add(bk, key.split(":")[1] + " = " + (bd.name || "?"));
  log(`board keys = names in the daily snapshot (${bk.size}): ${list(bk)}`);
  const R = [...((readData("data/roster-x7k2p9.json") || {}).members || []), ...((readData("data/n2-roster-x7k2p9.json") || {}).members || [])];
  const lb = set(), gk = set(), F = {}, hk = set(), HF = {}, hn = set(), tk = set();
  for (const m of R) { const r = m.raw || {};
    for (const x of (r.ranks && r.ranks.leaderboards) || []) add(lb, x.rank_type + " = " + x.name);
    const g = r.gov_gear; if (g) for (const it of g.items || []) for (const [k, v] of Object.entries(it)) { add(gk, k); if (typeof v === "string") add(F[k] = F[k] || set(), v); }
    for (const h of r.heroes || []) { add(hn, h.name); for (const ge of h.gear || []) if (ge) for (const [k, v] of Object.entries(ge)) { add(hk, k); if (typeof v === "string" && !/icon|url|img/i.test(k)) add(HF[k] = HF[k] || set(), v); } }
    if (r.troops) for (const [k, v] of Object.entries(r.troops)) { add(tk, k); if (v && typeof v === "object") for (const [k2, v2] of Object.entries(v)) if (typeof v2 === "string" && !/icon|url|img/i.test(k2)) add(tk, k + "." + k2 + " = " + v2); } }
  log(`leaderboards on a player (rank_type = name): ${list(lb)}`);
  log(`Governor Gear item fields: ${list(gk)}`);
  for (const [k, m] of Object.entries(F)) if (!/icon|url|img/i.test(k)) log(`   ${k} (${m.size} different): ${list(m, 40)}`);
  log(`hero gear fields: ${list(hk)}`);
  for (const [k, m] of Object.entries(HF)) log(`   ${k} (${m.size} different): ${list(m, 40)}`);
  log(`hero names (${hn.size}): ${list(hn, 60)}`);
  log(`troops: ${list(tk, 40)}`);
  console.log("::notice title=words from the source::" + L.join("%0A").slice(0, 60000));
})();
