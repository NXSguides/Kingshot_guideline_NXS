// One-off: which kingdom is each alliance tag in? Reads the alliance_power board (top 100 alliances) of every kingdom in a range
// and prints tag → kingdom, alliance name and board rank. Only alliance-level data (tags, names, kingdom numbers) is printed.
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1";
const TAGS = (process.env.TAGS || "").split(/[\s,]+/).filter(Boolean);
const [A, B] = (process.env.RANGE || "2100-2280").split("-").map(Number);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  if (!KEY) { console.log("❌ MIGHTPULSE_API_KEY not found"); process.exit(1); }
  const want = new Map(TAGS.map((t) => [t.toLowerCase(), t])), hits = {}; let ok = 0, bad = 0, shown = 0;
  for (let k = A; k <= B; k++) {
    try {
      const res = await fetch(`${BASE}/kingdoms/${k}/ranks?board=alliance_power&limit=100`, { headers: { Authorization: `Bearer ${KEY}` } });
      const j = await res.json().catch(() => null); if (!res.ok || !j) { bad++; await sleep(1100); continue; } ok++;
      const rows = (j.board && j.board.rows) || j.rows || [];
      if (!shown++) console.log("row fields: " + Object.keys(rows[0] || {}).join(","));
      for (const r of rows) { const tag = String(r.alliance_abbr || r.abbr || r.tag || ""); const w = want.get(tag.toLowerCase()); if (!w) continue;
        (hits[w] = hits[w] || []).push(`#${k} [${tag}] ${r.nick_name || r.name || ""} · alliance rank ${r.rank}`); }
    } catch (e) { bad++; }
    await sleep(1100);
  }
  console.log(`kingdoms read ${ok}, failed ${bad} (range ${A}-${B})`);
  for (const t of TAGS) console.log(`${t}: ${(hits[t] || ["— not found"]).join(" | ")}`);
})();
