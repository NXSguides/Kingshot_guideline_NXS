// 🔎 Changes, worked out ahead (Sherry 2026-12-31: "I thought the site had it calculated and we just fetch it" → yes, as a summary).
// After every player-tracking run this writes three small encrypted files, data/track/digest-{1,3,7}-x7k2p9.json:
// who changed what since the end of yesterday / of 3 days ago / of 7 days ago, up to the newest record of today.
// The same rules as 🔎 Changes on the officer page (js/officer/chg.js, diff): only the parts KvK resources go into — Town Center and buildings
// from Town Center 30, troop level from T10, heroes, Hero Gear (only a piece that went UP; a moved or swapped piece is not an upgrade),
// Governor Gear, Governor Charms, pets, Masters. Fetched numbers and their difference only: no score, no rating.
// The Discord bot reads these (never the day files, which are far too big for it). The run log is public: counts only.
const fs = require("fs");
const { readData, writeData } = require("./officer-data");
const DIR = "data/track/", KID = 2189, OURS = ["NXS", "nxs", "nXs"], MIN_TC = 30, RANGES = [1, 3, 7];
const PARTS = [["building_power", "build"], ["hero_power", "hero"], ["hero_gear_power", "hgear"], ["governor_gear_power", "ggear"], ["governor_charm_power", "charm"], ["pet_power", "pet"], ["master_power", "master"]];
const alOf = (r) => { const a = r && r.player && r.player.alliance; return (a && (a.abbr || a.tag || a.name)) || (r && r.player && r.player.alliance_abbr) || ""; };
const stateAt = (db, id, at) => { let st = null; for (const x of (db.players || {})[id] || []) { if (at && x.at > at) break; st = Object.assign(st || {}, x.parts); } return st; };
const num = (v) => (v == null || isNaN(parseFloat(v)) ? null : parseFloat(v));
/* one player, before → after: { tc, tier, p: { part: [before, after] }, hero, hg, gg } with only what went up or changed; null = nothing counted */
function diff(a, b) {
  const out = {}, pa = a.player || {}, pb = b.player || {}, tc0 = +pa.town_center_level || 0, big = tc0 >= MIN_TC;
  if (big && pa.town_center_level != null && pb.town_center_level != null && +pb.town_center_level !== +pa.town_center_level) out.tc = [+pa.town_center_level, +pb.town_center_level];
  const tier = [];
  for (const [k, lab] of [["infantry", "Infantry"], ["cavalry", "Cavalry"], ["archer", "Archer"]]) { const x = (a.troops || {})[k], y = (b.troops || {})[k]; if (!x || !y) continue;
    const txt = (z) => "T" + (z.tier ?? "?") + (z.truegold_level ? " TG" + z.truegold_level : ""); if (txt(x) !== txt(y) && +x.tier >= 10 && +y.tier >= 10) tier.push(lab + " " + txt(x) + " → " + txt(y)); }
  if (tier.length) out.tier = tier;
  const p = {};
  for (const [k, c] of PARTS) { const x = (a.stats || {})[k], y = (b.stats || {})[k]; if (!x || !y || x.value == null || y.value == null || +x.value === +y.value) continue; if (c === "build" && !big) continue; p[c] = [+x.value, +y.value]; }
  if (Object.keys(p).length) out.p = p;
  const ha = {}; for (const h of Array.isArray(a.heroes) ? a.heroes : []) ha[String(h.name || "").toLowerCase()] = h;
  const hero = [], hg = [];
  for (const h of Array.isArray(b.heroes) ? b.heroes : []) { const o = ha[String(h.name || "").toLowerCase()]; if (!o) continue;
    for (const [k, lab] of [["level", "Lv"], ["stars", "Star"], ["exclusive_gear_level", "Exclusive Gear"]]) { const x = num(o[k]), y = num(h[k]); if (x != null && y != null && y > x) hero.push((h.name || "?") + " · " + lab + " " + o[k] + " → " + h[k]); }
    if (Array.isArray(o.skills) && Array.isArray(h.skills) && o.skills.join("/") !== h.skills.join("/") && h.skills.every((s) => typeof s !== "object")) hero.push((h.name || "?") + " · Skills " + o.skills.join("/") + " → " + h.skills.join("/"));
    const og = {}; for (const g of (Array.isArray(o.gear) ? o.gear : []).filter(Boolean)) og[String(g.slot || g.name).toLowerCase()] = g;
    for (const g of (Array.isArray(h.gear) ? h.gear : []).filter(Boolean)) { const x = og[String(g.slot || g.name).toLowerCase()]; if (!x) continue;
      const lv = (z) => z.enhancement_level ?? z.gear_level, q = (z) => (z.red ? "red" : z.quality_key || z.quality || "");
      if (q(x) !== q(g) || (x.name || "") !== (g.name || "")) continue;   // another piece now: moved between heroes, not an upgrade
      const l0 = num(lv(x)), l1 = num(lv(g)), r0 = num(x.refine_level ?? 0), r1 = num(g.refine_level ?? 0), bits = [];
      if (l0 != null && l1 != null && l1 > l0) bits.push("Lv " + lv(x) + " → " + lv(g)); if (r0 != null && r1 != null && r1 > r0) bits.push("Refine " + (x.refine_level ?? 0) + " → " + (g.refine_level ?? 0));
      if (bits.length) hg.push((h.name || "?") + " · " + (g.slot || g.name || "?") + " · " + bits.join(", ")); } }
  if (hero.length) out.hero = hero.slice(0, 30); if (hg.length) out.hg = hg.slice(0, 40);
  const ga = {}; for (const g of (a.gov_gear && Array.isArray(a.gov_gear.items) ? a.gov_gear.items : [])) ga[String(g.slot || g.name).toLowerCase()] = g;
  const gg = [], gtxt = (z) => [z.tier ?? z.quality ?? "", z.star != null && +z.star > 0 ? "★" + z.star : "", z.strength_level != null ? "+" + z.strength_level : ""].filter(Boolean).join(" · ");
  for (const g of (b.gov_gear && Array.isArray(b.gov_gear.items) ? b.gov_gear.items : [])) { const x = ga[String(g.slot || g.name).toLowerCase()]; if (x && gtxt(x) !== gtxt(g)) gg.push((g.name || g.slot || "?") + " · " + gtxt(x) + " → " + gtxt(g)); }
  if (gg.length) out.gg = gg;
  return Object.keys(out).length ? out : null;
}
/* files: { "YYYY-MM-DD": day file | null }, today: "YYYY-MM-DD" → { 1: digest, 3: digest, 7: digest } (a range without its "before" day is left out) */
function build(files, today) {
  const now = files[today], res = {}; if (!now || !now.players) return res;
  const newest = (now.runs || []).map((r) => r.at).sort().pop() || today + "T00:00:00Z";
  for (const n of RANGES) {
    const d0 = new Date(Date.parse(today + "T00:00:00Z") - n * 86400000).toISOString().slice(0, 10), old = files[d0]; if (!old || !old.players) continue;
    const rows = []; let seen = 0;
    for (const id of Object.keys(now.players)) { const b = stateAt(now, id), a = stateAt(old, id); if (!a || !b || !a.player || !b.player) continue; seen++;
      const d = diff(a, b); if (!d) continue; const al = alOf(b), kid = +(b.player.kid ?? b.player.kingdom_id) || 0;
      rows.push({ id, n: String(b.player.nick_name || id).slice(0, 40), al: String(al).slice(0, 12), o: kid === KID && OURS.includes(al) ? 1 : 0, k: kid === KID ? 1 : 0, ...d }); }
    res[n] = { v: 1, days: n, from: d0, to: newest, players: seen, rows };
  }
  return res;
}
module.exports = { build, diff };
if (require.main === module) {
  const today = new Date().toISOString().slice(0, 10), files = {};
  for (const n of [0, ...RANGES]) { const d = new Date(Date.parse(today + "T00:00:00Z") - n * 86400000).toISOString().slice(0, 10); try { files[d] = readData(DIR + d + "-x7k2p9.json"); } catch (e) { if (e.code === "NOKEY") throw e; files[d] = null; } }
  const res = build(files, today);
  for (const n of RANGES) { const f = DIR + "digest-" + n + "-x7k2p9.json"; if (res[n]) { writeData(f, res[n]); console.log("digest " + n + " day(s): " + res[n].rows.length + " of " + res[n].players + " players changed"); } else console.log("digest " + n + " day(s): no earlier record, left as it was"); }
}
