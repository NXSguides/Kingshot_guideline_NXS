// Who holds each of the 74 Outposts of our kingdom right now, and when its Protected / Vulnerable time ends, as the game has it
// (Sherry 2026-12-07). The officer page (🗺️ Map / 🚩 Territory) reads this file, so nobody has to type countdowns.
// Output: data/outposts-live.json = { at, checked, o: { "x,y": [state, alliance tag, end (Unix s), alliance name] } }
// state: protected · vulnerable · capturing · unoccupied · locked · unknown. Alliances only — nothing about members.
const fs = require("fs");
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1", KID = 2189, FILE = "data/outposts-live.json";
(async () => {
  if (!KEY) { console.log("❌ no key"); process.exit(1); }
  let old = {}; try { old = JSON.parse(fs.readFileSync(FILE, "utf8")); } catch (e) {}
  const get = async (q) => { const r = await fetch(`${BASE}/kingdoms/${KID}/outposts${q}`, { headers: { Authorization: `Bearer ${KEY}` } }); return { status: r.status, body: await r.json().catch(() => null) }; };
  let r = await get("?wait=40");
  if (r.status === 200 && r.body && r.body.fresh === false) { await new Promise((z) => setTimeout(z, Math.min(30, r.body.retry_after || 10) * 1000)); const r2 = await get("?wait=40"); if (r2.status === 200) r = r2; }
  if (r.status !== 200 || !r.body || !Array.isArray(r.body.outposts)) { console.log(`outposts: ${r.status} ${(r.body && r.body.error) || ""}`); process.exit(1); }
  const o = {};
  for (const p of r.body.outposts) o[p.x + "," + p.y] = [p.verified === false ? "unknown" : p.state || "unknown", (p.owner && p.owner.abbr) || "", p.end_time || 0, (p.owner && p.owner.name) || ""];
  const now = new Date().toISOString(), same = JSON.stringify(o) === JSON.stringify(old.o || {});
  // unchanged: the file is only touched every 3 hours (so the page can still see the job is alive without a commit every run)
  if (same && old.checked && Date.now() - Date.parse(old.checked) < 3 * 36e5) { console.log("outposts: no change"); return; }
  fs.writeFileSync(FILE, JSON.stringify({ at: same ? old.at || now : now, checked: now, o }) + "\n");
  console.log(`outposts: ${Object.keys(o).length}, ${same ? "no change (time stamp only)" : "changed"}`);
})();
