// One-off (2026-12-18, Sherry: "can the power by part give us the Migrant Score?"): fits Migrant Score = Σ coefficient × part over our two rosters.
// Public log: counts, coefficients and error figures only — never a name, an id or one player's numbers.
const { readData } = require("./officer-data");
const PARTS = ["troop_power", "building_power", "research_power", "hero_power", "hero_gear_power", "governor_gear_power", "governor_charm_power", "pet_power", "master_power"];
const L = [], log = (s) => { L.push(s); console.log(s); };
const rows = (file, tag) => ((readData(file) || {}).members || []).filter((m) => m.migrant > 0 && m.raw && m.raw.stats).map((m) => { const st = m.raw.stats, o = { tag, y: m.migrant, power: m.power || 0, total: st.hero_total_power && st.hero_total_power.value }; for (const k of PARTS) o[k] = (st[k] && st[k].value) || 0; return o; });
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const f = (x, d = 3) => (Number.isFinite(x) ? x.toFixed(d) : "—");
function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; if (Math.abs(M[c][c]) < 1e-12) return null;
    for (let r = 0; r < n; r++) if (r !== c) { const k = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; } }
  return M.map((r, i) => r[n] / r[i]); }
const ols = (D, keys) => { const n = keys.length, A = Array.from({ length: n }, () => Array(n).fill(0)), b = Array(n).fill(0);
  for (const d of D) for (let i = 0; i < n; i++) { b[i] += d[keys[i]] * d.y; for (let j = 0; j < n; j++) A[i][j] += d[keys[i]] * d[keys[j]]; } return solve(A, b); };
const nnls = (D, keys) => { const n = keys.length, w = Array(n).fill(0), xx = keys.map((k) => D.reduce((s, d) => s + d[k] * d[k], 0));   // coordinate descent, coefficients ≥ 0
  for (let it = 0; it < 4000; it++) for (let i = 0; i < n; i++) { if (!xx[i]) continue; let g = 0; for (const d of D) { let p = 0; for (let j = 0; j < n; j++) p += w[j] * d[keys[j]]; g += d[keys[i]] * (d.y - p + w[i] * d[keys[i]]); } w[i] = Math.max(0, g / xx[i]); } return w; };
const pred = (d, keys, w) => keys.reduce((s, k, i) => s + w[i] * d[k], 0);
const score = (D, keys, w) => { const e = D.map((d) => Math.abs(pred(d, keys, w) / d.y - 1) * 100), my = D.reduce((s, d) => s + d.y, 0) / D.length;
  const ssr = D.reduce((s, d) => s + (d.y - pred(d, keys, w)) ** 2, 0), sst = D.reduce((s, d) => s + (d.y - my) ** 2, 0);
  return `R² ${f(1 - ssr / sst, 4)} · error: median ${f(q(e, 0.5), 1)}% · 9 in 10 within ${f(q(e, 0.9), 1)}% · worst ${f(Math.max(...e), 1)}%`; };
const show = (keys, w) => keys.map((k, i) => `${k.replace(/_power$/, "")} ${f(w[i], 3)}`).join(" · ");
(() => {
  const A = rows("data/roster-x7k2p9.json", "NXS"), B = rows("data/n2-roster-x7k2p9.json", "nxs"), D = [...A, ...B];
  log(`players with a Migrant Score and the power by part: NXS ${A.length}, nxs ${B.length}`); if (D.length < 30) return log("too few");
  const r1 = D.filter((d) => d.total).map((d) => d.total / (d.hero_power + d.hero_gear_power)); log(`hero total ÷ (heroes + hero gear): median ${f(q(r1, 0.5))} (10%–90%: ${f(q(r1, 0.1))}–${f(q(r1, 0.9))})`);
  const sum = (d) => PARTS.reduce((s, k) => s + d[k], 0), r2 = D.filter((d) => d.power).map((d) => sum(d) / d.power); log(`sum of the 9 parts ÷ Power: median ${f(q(r2, 0.5))} (10%–90%: ${f(q(r2, 0.1))}–${f(q(r2, 0.9))})`);
  const r3 = D.filter((d) => d.power).map((d) => d.y / d.power); log(`Migrant Score ÷ Power: median ${f(q(r3, 0.5))} (10%–90%: ${f(q(r3, 0.1))}–${f(q(r3, 0.9))})`);
  for (const d of D) { d.noTroop = d.power - d.troop_power; d.sumNoTroop = sum(d) - d.troop_power; }
  const one = (name, keys, fit = nnls, set = D) => { const w = fit(set, keys); if (!w) return log(`${name}: could not be solved`); log(`${name}: ${show(keys, w)}`); log(`   ${score(set, keys, w)}`); return w; };
  log("— one number —");
  one("Power only", ["power"]); one("Power − troop power", ["noTroop"]); one("sum of the parts without troops", ["sumNoTroop"]);
  log("— all 9 parts —");
  one("free coefficients (may go below 0)", PARTS, ols); one("coefficients ≥ 0", PARTS);
  log("— leaving one part out (coefficients ≥ 0): how much worse —");
  for (const k of PARTS) { const keys = PARTS.filter((x) => x !== k), w = nnls(D, keys); log(`   without ${k.replace(/_power$/, "")}: ${score(D, keys, w)}`); }
  log("— does it carry over? fitted on NXS only, tried on nxs —");
  const w = nnls(A, PARTS); log(`   NXS fit: ${show(PARTS, w)}`); log(`   on NXS: ${score(A, PARTS, w)}`); if (B.length > 5) log(`   on nxs: ${score(B, PARTS, w)}`);
  const big = D.filter((d) => d.power >= q(D.map((x) => x.power), 0.5)), small = D.filter((d) => !big.includes(d)), wa = nnls(D, PARTS);
  log(`— the all-player fit, by size — upper half: ${score(big, PARTS, wa)}`); log(`   lower half: ${score(small, PARTS, wa)}`);
  console.log("::notice title=Migrant Score from the parts::" + L.join("%0A").slice(0, 60000));
})();
