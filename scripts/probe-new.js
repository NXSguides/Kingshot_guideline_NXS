// One-off (2026-12-14): which include names give the new player data (main march, Governor Charms, troop levels, Governor Gear)?
// Public log: status codes and key names only — never a name, id or value.
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (p) => { await sleep(1100); const r = await fetch(BASE + p, { headers: { Authorization: `Bearer ${KEY}` } }); let j = null; try { j = await r.json(); } catch (e) {} return { st: r.status, j }; };
const shape = (o, d = 0) => { if (Array.isArray(o)) return o.length ? `[${o.length}× ${shape(o[0], d + 1)}]` : "[]"; if (o && typeof o === "object") return d > 3 ? "{…}" : "{" + Object.keys(o).map((k) => `${k}:${shape(o[k], d + 1)}`).join(", ") + "}"; return typeof o; };
const L = [], log = (s) => { L.push(s); console.log(s); };
(async () => {
  const b = await get(`/kingdoms/2189/ranks?board=personal_power&limit=100`); const rows = (b.j && b.j.board && b.j.board.rows) || [];
  const id = (rows.find((r) => r.alliance_abbr === "NXS") || rows[0] || {}).governor_id; if (!id) return log("no player");
  for (const inc of ["base", "main_march", "march", "solo", "solo_march", "charms", "gov_charm", "gov_charms", "governor_charms", "troops", "troop_levels", "gov_gear", "governor_gear", "stats", "all"]) {
    const r = await get(`/players/${id}?include=${inc}`);
    const extra = r.j ? Object.keys(r.j).filter((k) => !["ok", "player", "base"].includes(k)) : [];
    log(`include=${inc}: HTTP ${r.st} · top keys: ${r.j ? Object.keys(r.j).join(",") : "—"}${r.st !== 200 ? " · " + JSON.stringify(r.j).slice(0, 160) : ""}`);
    for (const k of extra) log(`   ${k} = ${shape(r.j[k]).slice(0, 900)}`);
    if (r.j && r.j.player) log(`   player = ${shape(r.j.player).slice(0, 900)}`);
  }
  const all = await get(`/players/${id}?include=base,ranks,heroes,troops,gov_gear,main_march,charms,gov_charms`); log(`combined: HTTP ${all.st} keys ${all.j ? Object.keys(all.j).join(",") : "—"} ${all.st !== 200 ? JSON.stringify(all.j).slice(0, 300) : ""}`);
  console.log("::notice title=new data::" + L.join("%0A").slice(0, 60000));
})();
