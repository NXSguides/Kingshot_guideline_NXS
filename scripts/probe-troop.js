// One-off (Sherry 2026-12-14): what is "troop power", is it the Swordland troop power, and how does KvK matchmaking use it?
// Public log: kingdom-level numbers and anonymous statistics only — never a player's name, id or value.
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1", K = 2189;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (p) => { await sleep(1100); const r = await fetch(BASE + p, { headers: { Authorization: `Bearer ${KEY}` } }); let j = null; try { j = await r.json(); } catch (e) {} return { st: r.status, j }; };
const L = [], log = (s) => { L.push(s); console.log(s); };
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
const corr = (x, y) => { const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n; let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { a += (x[i] - mx) * (y[i] - my); b += (x[i] - mx) ** 2; c += (y[i] - my) ** 2; } return a / Math.sqrt(b * c); };
const M = (v) => (v == null ? "—" : (v / 1e6).toFixed(1) + "M");
const board = async (kid, b) => { const { st, j } = await get(`/kingdoms/${kid}/ranks?board=${b}&limit=100`); return st === 200 && j && j.board ? j.board.rows || [] : null; };
(async () => {
  // 1. kingdom fields
  const k = await get(`/kingdoms/${K}`); const kd = (k.j && (k.j.kingdom || k.j)) || {};
  log(`kingdom ${K}: HTTP ${k.st}; numeric fields: ` + Object.entries(kd).filter(([, v]) => typeof v === "number").map(([n, v]) => `${n}=${v > 1e5 ? M(v) : v}`).join(", "));
  // 2. troop_power board vs other boards, matched by player (anonymous stats)
  const tp = await board(K, "troop_power"), pp = await board(K, "personal_power"), ms = await board(K, "migrant_score");
  log(`boards: troop_power ${tp ? tp.length : "✗"} rows, personal_power ${pp ? pp.length : "✗"}, migrant_score ${ms ? ms.length : "✗"}`);
  if (tp) { const sum = tp.reduce((s, r) => s + (+r.score || 0), 0); log(`troop_power top 100 sum = ${M(sum)}; top-1 ${M(+tp[0].score)}, #100 ${M(+tp[tp.length - 1].score)}; kingdom troop_power field = ${M(kd.troop_power)}`); }
  const by = (rows) => new Map((rows || []).map((r) => [String(r.governor_id), +r.score]));
  const T = by(tp), P = by(pp), S = by(ms);
  const pair = (A, B, name) => { const x = [], y = []; for (const [id, v] of A) if (B.has(id)) { x.push(v); y.push(B.get(id)); } if (x.length < 5) return log(`${name}: only ${x.length} shared players`);
    const rt = x.map((v, i) => v / y[i]); log(`${name}: ${x.length} shared · ratio median ${med(rt).toFixed(4)}, min ${Math.min(...rt).toFixed(4)}, max ${Math.max(...rt).toFixed(4)} · correlation ${corr(x, y).toFixed(3)}`); };
  pair(T, P, "troop_power ÷ personal_power"); pair(T, S, "troop_power ÷ migrant_score"); pair(S, P, "migrant_score ÷ personal_power");
  // what else a player says about troops (structure only)
  if (tp && tp[0]) { const p = await get(`/players/${tp[0].governor_id}?include=base,ranks`); const lb = (p.j && p.j.ranks && p.j.ranks.leaderboards) || [];
    log(`a top troop player: base keys = ${Object.keys((p.j && p.j.base) || {}).join(",")}; leaderboards = ${lb.map((x) => x.name).join(" | ")}`);
    const t = lb.find((x) => /troop/i.test(x.name)), pw = lb.find((x) => /personal power/i.test(x.name)); if (t && pw) log(`  that player: troop ÷ personal = ${(+t.value / +pw.value).toFixed(4)}`); }
  // 3. Mighty: this season's matchups
  const mk = await get(`/kingdoms/${K}/kvk`); log(`/kingdoms/${K}/kvk: HTTP ${mk.st} ${mk.st === 200 ? JSON.stringify(mk.j).slice(0, 600) : JSON.stringify(mk.j).slice(0, 200)}`);
  const mm = await get(`/kvk/matchups`); log(`/kvk/matchups: HTTP ${mm.st}`);
  if (mm.st === 200 && mm.j) {
    const arr = mm.j.matchups || mm.j.pairs || mm.j.data || (Array.isArray(mm.j) ? mm.j : []);
    log(`top keys: ${Object.keys(mm.j).join(",")}; ${arr.length} matchups; first: ${JSON.stringify(arr[0] || {}).slice(0, 300)}`);
    const kidsOf = (m) => { const v = Object.values(m).flatMap((x) => (typeof x === "object" && x ? Object.values(x) : [x])); return [...new Set(JSON.stringify(m).match(/\b(1\d{3}|2\d{3}|[1-9]\d{2})\b/g) || [])].map(Number).slice(0, 2); };
    const near = arr.map((m) => ({ m, ks: kidsOf(m) })).filter((x) => x.ks.length === 2).sort((a, b) => Math.abs(a.ks[0] - K) - Math.abs(b.ks[0] - K)).slice(0, 14);
    log(`pair | kingdom field troop_power A / B (ratio) | top-100 troop board sum A / B (ratio) | kingdom power A / B (ratio)`);
    for (const { ks: [a, b] } of near) {
      const ka = (await get(`/kingdoms/${a}`)).j, kb = (await get(`/kingdoms/${b}`)).j, A = (ka && (ka.kingdom || ka)) || {}, B = (kb && (kb.kingdom || kb)) || {};
      const ta = await board(a, "troop_power"), tb = await board(b, "troop_power"), sa = ta ? ta.reduce((s, r) => s + (+r.score || 0), 0) : null, sb = tb ? tb.reduce((s, r) => s + (+r.score || 0), 0) : null;
      const r = (x, y) => (x && y ? (Math.max(x, y) / Math.min(x, y)).toFixed(3) : "—");
      log(`#${a} vs #${b} | ${M(A.troop_power)} / ${M(B.troop_power)} (${r(A.troop_power, B.troop_power)}) | ${M(sa)} / ${M(sb)} (${r(sa, sb)}) | ${M(A.power)} / ${M(B.power)} (${r(A.power, B.power)})`);
    }
  }
  console.log("::notice title=troop probe::" + L.join("%0A").slice(0, 60000));
})();
