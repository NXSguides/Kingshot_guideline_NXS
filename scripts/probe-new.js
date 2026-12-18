// One-off (2026-12-14): which include names give the new player data (main march, Governor Charms, troop levels, Governor Gear)?
// Public log: status codes and key names only — never a name, id or value.
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (p) => { await sleep(1100); const r = await fetch(BASE + p, { headers: { Authorization: `Bearer ${KEY}` } }); let j = null; try { j = await r.json(); } catch (e) {} return { st: r.status, j }; };
const shape = (o, d = 0) => { if (Array.isArray(o)) return o.length ? `[${o.length}× ${shape(o[0], d + 1)}]` : "[]"; if (o && typeof o === "object") return d > 3 ? "{…}" : "{" + Object.keys(o).map((k) => `${k}:${shape(o[k], d + 1)}`).join(", ") + "}"; return typeof o; };
const L = [], log = (s) => { L.push(s); console.log(s); };
(async () => {
  // 2026-12-18: the source announced per-player power stats (reply: { ok, id_type, uid, governor_id, nick_name, kid, fresh, cached_at, age_seconds, refresh, stats: { troop_power: { value, rank }, … } }).
  // Which path / include gives it on our key? Status codes and key names only.
  const b = await get(`/kingdoms/2189/ranks?board=personal_power&limit=100`); const rows = (b.j && b.j.board && b.j.board.rows) || [];
  const nx = rows.filter((r) => r.alliance_abbr === "NXS"), id = (nx[0] || rows[0] || {}).governor_id, low = (nx[nx.length - 1] || {}).governor_id; if (!id) return log("no player");
  const paths = [`/players/${id}/stats`, `/players/${id}/power`, `/players/${id}/powers`, `/players/${id}/power-stats`, `/players/${id}/power_stats`, `/players/${id}?include=stats`, `/players/${id}?include=power`, `/players/${id}?include=power_stats`, `/players/${id}?include=powers`, `/players/${id}/stats?id_type=governor_id`, `/stats/${id}`, `/power/${id}`, `/players/stats?ids=${id}`, `/players?ids=${id}&include=stats`];
  let hit = "";
  for (const p of paths) {
    const r = await get(p), keys = r.j ? Object.keys(r.j) : [];
    log(`${p.replace(String(id), "{id}")}: HTTP ${r.st} · keys: ${keys.join(",") || "—"}${r.st !== 200 ? " · " + JSON.stringify(r.j).slice(0, 160) : ""}`);
    const st = r.j && (r.j.stats || (r.j.players && r.j.players[0] && r.j.players[0].stats));
    if (r.st === 200 && st) { log(`   stats = ${shape(st).slice(0, 900)}`); log(`   which are null: ${Object.keys(st).filter((k) => st[k] === null).join(",") || "none"} · fresh ${typeof r.j.fresh} · refresh ${JSON.stringify(r.j.refresh)}`); if (!hit) hit = p; }
  }
  if (hit && low && low !== id) { const r = await get(hit.replace(String(id), String(low))); const st = r.j && r.j.stats;
    log(`a member low on the power board, same path: HTTP ${r.st} · stats ${st ? "yes" : "no"} · with a value: ${st ? Object.keys(st).filter((k) => st[k] && st[k].value != null).length : 0} · with a rank: ${st ? Object.keys(st).filter((k) => st[k] && st[k].rank != null).length : 0}`); }
  const u = await get(`/usage`); log(`usage: HTTP ${u.st} · keys ${u.j ? Object.keys(u.j).join(",") : "—"}`);
  console.log("::notice title=power stats::" + L.join("%0A").slice(0, 60000));
})();
