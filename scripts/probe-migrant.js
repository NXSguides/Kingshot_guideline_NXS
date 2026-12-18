// One-off (2026-12-18, second pass — Sherry: "we researched this before, continue from that"). Project doc claude/migrant-score-spec.md (11/04–11/06,
// two accounts, item by item): weight 1 = Governor Charms, Governor Gear, pets, research, Hero Gear · masters about 0.5 · heroes 0.2–0.5 · troops and
// buildings 0 · and every account has its own "points per 1M" (9,110 at TC40 TG2, 5,935 at TC25; guess: about 230 × Town Center level).
// Here: does that hold on all our members, and what decides the points per 1M? Public log: counts, coefficients, group medians (3+ people) only.
const { readData } = require("./officer-data");
const P = ["troop_power", "building_power", "research_power", "hero_power", "hero_gear_power", "governor_gear_power", "governor_charm_power", "pet_power", "master_power"];
const L = [], log = (s) => { L.push(s); console.log(s); };
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const f = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : "—");
const rows = (file) => ((readData(file) || {}).members || []).filter((m) => m.migrant > 0 && m.raw && m.raw.stats && m.tc).map((m) => { const st = m.raw.stats, o = { y: m.migrant, tc: +m.tc, power: m.power || 0 }; for (const k of P) o[k] = ((st[k] && st[k].value) || 0) / 1e6;
  const tr = m.raw.troops || {}; o.tg = Math.max(0, ...["infantry", "cavalry", "archer"].map((k) => (tr[k] && +tr[k].truegold_level) || 0)); return o; });
const err = (D, pred) => { const e = D.map((d) => Math.abs(pred(d) / d.y - 1) * 100); return `error: median ${f(q(e, 0.5))}% · 9 in 10 within ${f(q(e, 0.9))}% · worst ${f(Math.max(...e))}%`; };
const base = (d, wm = 0.5, wh = 0.35) => d.governor_charm_power + d.governor_gear_power + d.pet_power + d.research_power + d.hero_gear_power + wm * d.master_power + wh * d.hero_power;
(() => {
  const A = rows("data/roster-x7k2p9.json"), B = rows("data/n2-roster-x7k2p9.json"), D = [...A, ...B];
  log(`players: NXS ${A.length}, nxs ${B.length}`);
  const tcs = [...new Set(D.map((d) => d.tc))].sort((a, b) => a - b); log(`Town Center values as stored: ${tcs.map((t) => `${t}×${D.filter((d) => d.tc === t).length}`).join(" ")}`);
  log(`troop Truegold level (highest of the three types): ${[...new Set(D.map((d) => d.tg))].sort((a, b) => a - b).map((t) => `TG${t}×${D.filter((d) => d.tg === t).length}`).join(" ")}`);
  // 1. the old weights: points per 1M of weighted power, per player
  for (const d of D) d.r = d.y / base(d);
  log(`— 1. old weights (charms, gear, pets, research, hero gear = 1 · masters 0.5 · heroes 0.35): points per 1M —`);
  log(`   all: median ${f(q(D.map((d) => d.r), 0.5), 0)} (10%–90%: ${f(q(D.map((d) => d.r), 0.1), 0)}–${f(q(D.map((d) => d.r), 0.9), 0)})`);
  log(`   by Town Center value (3+ people): ${tcs.map((t) => { const g = D.filter((d) => d.tc === t).map((d) => d.r); return g.length >= 3 ? `${t}: ${f(q(g, 0.5), 0)} (${f(q(g, 0.1), 0)}–${f(q(g, 0.9), 0)}, n=${g.length})` : ""; }).filter(Boolean).join(" · ")}`);
  log(`   by troop Truegold level: ${[...new Set(D.map((d) => d.tg))].sort((a, b) => a - b).map((t) => { const g = D.filter((d) => d.tg === t).map((d) => d.r); return g.length >= 3 ? `TG${t}: ${f(q(g, 0.5), 0)} (${f(q(g, 0.1), 0)}–${f(q(g, 0.9), 0)}, n=${g.length})` : ""; }).filter(Boolean).join(" · ")}`);
  // 2. how well does "old weights × a multiplier" give the total?
  log(`— 2. total = old weights × points per 1M —`);
  const med = q(D.map((d) => d.r), 0.5); log(`   one multiplier for everyone (${f(med, 0)}): ${err(D, (d) => base(d) * med)}`);
  const byTc = {}; for (const t of tcs) byTc[t] = q(D.filter((d) => d.tc === t).map((d) => d.r), 0.5); log(`   each Town Center value its own multiplier: ${err(D, (d) => base(d) * byTc[d.tc])}`);
  // straight line in TC: r = a + b·tc (least squares)
  const n = D.length, sx = D.reduce((s, d) => s + d.tc, 0), sy = D.reduce((s, d) => s + d.r, 0), sxx = D.reduce((s, d) => s + d.tc * d.tc, 0), sxy = D.reduce((s, d) => s + d.tc * d.r, 0), b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n;
  log(`   multiplier = ${f(a, 0)} + ${f(b, 1)} × Town Center value: ${err(D, (d) => base(d) * (a + b * d.tc))}`);
  const k = D.reduce((s, d) => s + d.r * d.tc, 0) / sxx; log(`   multiplier = ${f(k, 1)} × Town Center value (the old guess was about 230): ${err(D, (d) => base(d) * k * d.tc)}`);
  // 3. which master / hero weight fits best with a per-TC multiplier (grid)
  log(`— 3. master and hero weight, tried on a grid (each Town Center value its own multiplier) —`);
  let best = null; for (let wm = 0; wm <= 1.001; wm += 0.1) for (let wh = 0; wh <= 1.001; wh += 0.1) { const r = D.map((d) => d.y / base(d, wm, wh)), m = {}; for (const t of tcs) m[t] = q(D.filter((d) => d.tc === t).map((d) => d.y / base(d, wm, wh)), 0.5);
    const e = q(D.map((d) => Math.abs(base(d, wm, wh) * m[d.tc] / d.y - 1) * 100), 0.5); if (!best || e < best.e) best = { wm, wh, e }; }
  log(`   best: masters ${f(best.wm)} · heroes ${f(best.wh)} → median error ${f(best.e)}%`);
  for (const [wm, wh] of [[0.5, 0.35], [0.5, 0], [0, 0], [1, 1]]) { const m = {}; for (const t of tcs) m[t] = q(D.filter((d) => d.tc === t).map((d) => d.y / base(d, wm, wh)), 0.5); log(`   masters ${wm} · heroes ${wh}: ${err(D, (d) => base(d, wm, wh) * m[d.tc])}`); }
  // 4. does adding troops or buildings help? (old result: 0)
  log(`— 4. old result "troops and buildings count 0": spread of points per 1M when they are added with weight 1 —`);
  const sp = (fn) => { const r = D.map(fn); return `${f((q(r, 0.9) - q(r, 0.1)) / q(r, 0.5) * 100, 0)}% wide`; };
  log(`   old weights: ${sp((d) => d.y / base(d))} · + troops: ${sp((d) => d.y / (base(d) + d.troop_power))} · + buildings: ${sp((d) => d.y / (base(d) + d.building_power))} · everything (= Power): ${sp((d) => d.y / P.reduce((s, x) => s + d[x], 0))}`);
  // 5. inside one Town Center value, is the multiplier steady? (state vs accumulated: accumulated → older / bigger accounts at the same TC sit lower)
  log(`— 5. inside the biggest Town Center groups: points per 1M of the smaller half vs the bigger half (by weighted power) —`);
  for (const t of tcs) { const g = D.filter((d) => d.tc === t).sort((x, y) => base(x) - base(y)); if (g.length < 10) continue; const h = Math.floor(g.length / 2); log(`   ${t} (n=${g.length}): smaller half ${f(q(g.slice(0, h).map((d) => d.r), 0.5), 0)} · bigger half ${f(q(g.slice(h).map((d) => d.r), 0.5), 0)}`); }
  console.log("::notice title=Migrant Score, second pass::" + L.join("%0A").slice(0, 60000));
})();
