// One-off (2026-12-24): a player who now hides Governor Gear still shows an older copy on the source's own site.
// Can our key get that saved copy? Public log: status codes, key names, hidden flag, piece count and dates only — never a name, id or gear value.
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1";
const GID = process.env.GID, UID = process.env.UID_;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (p) => { await sleep(1100); const r = await fetch(BASE + p, { headers: { Authorization: `Bearer ${KEY}` } }); let j = null; try { j = await r.json(); } catch (e) {} return { st: r.status, j }; };
const L = [], log = (s) => { L.push(s); console.log(s); };
const hide = (s) => s.split(GID).join("{gid}").split(UID).join("{uid}");
const find = (o, d = 0) => { if (!o || typeof o !== "object" || d > 4) return null; if (o.gov_gear) return o.gov_gear; for (const k of Object.keys(o)) { const f = find(o[k], d + 1); if (f) return f; } return null; };
const dates = (o) => Object.keys(o || {}).filter((k) => /at$|as_?of|date|time|updated|cached|age|snapshot/i.test(k)).map((k) => `${k}=${typeof o[k] === "object" ? "obj" : o[k]}`).join(" ");
(async () => {
  if (!GID || !UID) return log("missing ids");
  const g = GID, u = UID;
  const paths = [
    `/players/${g}?include=gov_gear`,
    `/players/${g}?include=gov_gear&max_age=99999999`,
    `/players/${g}?include=gov_gear&max_age=0&wait=30`,
    `/players/${g}?include=gov_gear&cached=1`,
    `/players/${g}?include=gov_gear&allow_hidden=1`,
    `/players/${g}?include=gov_gear&last_known=1`,
    `/players/${g}?include=gov_gear_snapshot`,
    `/players/${g}?include=gov_gear_history`,
    `/players/${g}?include=last_gov_gear`,
    `/players/${g}?include=history`,
    `/players/${g}?include=snapshots`,
    `/players/${g}?include=profile`,
    `/players/${g}?include=full`,
    `/players/${u}?id_type=uid&include=gov_gear`,
    `/players/${u}?include=gov_gear`,
    `/players/${g}/gov_gear`,
    `/players/${g}/gov-gear`,
    `/players/${g}/governor_gear`,
    `/players/${g}/gear`,
    `/players/${g}/equipment`,
    `/players/${g}/profile`,
    `/players/${g}/history`,
    `/players/${g}/snapshots`,
    `/players/${g}/battle_reports`,
    `/players/${g}/reports`,
  ];
  for (const p of paths) {
    const r = await get(p), gg = find(r.j);
    let s = `${hide(p)}: HTTP ${r.st} · keys: ${r.j ? Object.keys(r.j).join(",").slice(0, 200) : "—"}`;
    if (gg) s += ` · gov_gear keys: ${Object.keys(gg).join(",")} · hidden ${gg.hidden} · pieces ${Array.isArray(gg.items) ? gg.items.length : "?"} ${dates(gg)}`;
    else if (r.st !== 200) s += " · " + hide(JSON.stringify(r.j) || "").slice(0, 140);
    log(s);
  }
  console.log("::notice title=gov gear probe::" + L.join("%0A").slice(0, 60000));
})();
