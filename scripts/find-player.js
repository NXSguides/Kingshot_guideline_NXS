// One-off: is a player name in an alliance's roster? Prints only found / not found plus the alliance's member count and
// total power (alliance-level). No member list is printed.
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1";
const NAME = String(process.env.NAME || "").toLowerCase();
const LIST = (process.env.ALLIANCES || "").split(/[\s,]+/).filter(Boolean).map((s) => { const [k, t] = s.split(":"); return { kid: +k, tag: t }; });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  for (const a of LIST) {
    const r = await fetch(`${BASE}/alliances/${a.kid}/${encodeURIComponent(a.tag)}?include=info,roster`, { headers: { Authorization: `Bearer ${KEY}` } });
    const j = await r.json().catch(() => null); await sleep(1200);
    const M = (j && (j.members || (j.roster && j.roster.members) || j.roster)) || [];
    if (!Array.isArray(M) || !M.length) { console.log(`#${a.kid} [${a.tag}]: no roster (HTTP ${r.status})`); continue; }
    const hit = M.find((m) => String(m.nick_name || "").toLowerCase().includes(NAME));
    const info = (j && (j.info || j.alliance)) || {};
    console.log(`#${a.kid} [${a.tag}] ${info.name || ""}: ${M.length} members, total power ${(M.reduce((s, m) => s + (+m.power || 0), 0) / 1e9).toFixed(2)}B · "${process.env.NAME}": ${hit ? `FOUND (rank ${hit.alliance_rank ?? "?"}, power ${(hit.power / 1e6).toFixed(0)}M, TC ${hit.town_center_level})` : "not found"}`);
  }
})();
