// Event results and KvK points for Kingdom 2189, for the officer page (Sherry 2026-12-07: "the more detail the better — one clear place
// with each member's information; and a way to get other people's when we need it, e.g. KvK or the kingdom rankings").
// - the four ranked events the game keeps boards for (Officer Project, Armament Competition, All Out, Strongest Governor): top 100 of the kingdom
// - KvK: who we are matched with, the score per preparation day, and the point rankings (players and alliances, both kingdoms)
// Output (encrypted like the other officer files): data/scores-x7k2p9.json
//   { updated, events: [{ id, slug, name, begin, end, status, final, boards: [{ key, name, cutoff, rows: [[rank, score, governor_id, name, tag]] }] }],
//     opp: { kid, events: [same shape] } | null   (the KvK opponent's ranked events, since 2026-12-29),
//     kvk: { season, stage, bye, us, them, score: {…} | null, players: { overall: [[rank, pair_rank, governor_id, name, kid, tag, score]], day_1 … }, alliances: { overall: [[rank, pair_rank, tag, name, kid, score]] … } } | null }
// The run log is public: only counts are printed.
const { readData, writeData } = require("./officer-data");
const KEY = process.env.MIGHTPULSE_API_KEY, BASE = "https://api.mightpulse.com/v1", KID = 2189, OUT = "data/scores-x7k2p9.json";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(path) {
  for (let i = 0; i < 3; i++) {
    try { const res = await fetch(BASE + path, { headers: { Authorization: `Bearer ${KEY}` } });
      if (res.status === 429) { await sleep(20000); continue; }
      return { status: res.status, body: await res.json().catch(() => null) };
    } catch (e) { await sleep(3000); }
  }
  return { status: 0, body: null };
}
/* the ranked events of one kingdom, newest first; null = the list could not be read (what we have stays) */
async function readEvents(kid, had) {
  const list = await get(`/kingdoms/${kid}/event-scores`);
  if (list.status !== 200 || !list.body || !Array.isArray(list.body.events)) { console.log(`event list: ${list.status}`); return null; }
  const have = new Map(had.map((e) => [e.id, e])), next = [];
  for (const e of list.body.events) {
    const prev = have.get(e.event_id);
    if (prev && prev.status === "ended" && prev.boards && prev.boards.length) { next.push(prev); continue; }
    await sleep(250);
    const r = await get(`/kingdoms/${kid}/event-scores/${e.slug}/${e.date_key}?board=all`);
    if (r.status !== 200 || !r.body) { if (prev) next.push(prev); continue; }
    next.push({ id: e.event_id, slug: e.slug, name: e.name, begin: e.begin_ts, end: e.end_ts, status: r.body.status || e.status, final: !!(r.body.snapshot && r.body.snapshot.is_final_result),
      boards: (r.body.boards || []).map((b) => ({ key: b.key, name: b.name, type: b.type, cutoff: b.all_ranked_listed ? 0 : b.rank_cutoff_score || 0,
        rows: (b.rows || []).map((x) => b.type === "kingdoms" ? [x.rank, x.score, x.kingdom] : [x.rank, x.score, x.governor_id, (x.current && x.current.nick_name) || "", (x.current && x.current.alliance_abbr) || "", x.kingdom_at_event || 0]) })) });
  }
  return next.sort((a, b) => b.begin - a.begin);
}
(async () => {
  if (!KEY) { console.log("❌ no key"); process.exit(1); }
  let old = null; try { old = readData(OUT); } catch (e) { if (e.code === "NOKEY") throw e; }
  const out = { updated: new Date().toISOString(), events: (old && old.events) || [], kvk: (old && old.kvk) || null, opp: (old && old.opp) || null };
  // ---- ranked events: an ended event whose final board we already have is not read again
  const mine = await readEvents(KID, out.events); if (mine) out.events = mine;
  // ---- KvK
  const m = await get(`/kingdoms/${KID}/kvk`);
  if (m.status === 200 && m.body && m.body.ok) {
    const k = { season: m.body.season, stage: m.body.stage, bye: !!m.body.bye, us: KID, them: (m.body.opponent && m.body.opponent.kid) || 0, score: null, players: {}, alliances: {} };
    const keep = old && old.kvk && old.kvk.season === k.season ? old.kvk : null;   // the same season: days that are final are kept
    const s = await get(`/kingdoms/${KID}/kvk/scores`);
    if (s.status === 200 && s.body) k.score = { us: s.body.score, them: s.body.opponent_score, at: s.body.updated_at || "", days: (s.body.days || []).map((d) => [d.day, d.status, d.kingdom_score, d.opponent_score, d.begin_ts, d.end_ts]) };
    else if (keep) k.score = keep.score;
    for (const type of ["players", "alliances"]) for (const phase of ["overall", "day_1", "day_2", "day_3", "day_4", "day_5"]) {
      await sleep(250);
      const r = await get(`/kingdoms/${KID}/kvk/ranks?type=${type}&phase=${phase}&scope=pair&limit=100`);
      if (r.status === 200 && r.body && Array.isArray(r.body.rows)) k[type][phase] = r.body.rows.map((x) => type === "players" ? [x.rank, x.pair_rank, x.governor_id || 0, x.nick_name || "", x.kid, x.alliance_abbr || "", x.score] : [x.rank, x.pair_rank, x.abbr || "", x.name || "", x.kid, x.score]);
      else if (keep && keep[type] && keep[type][phase]) k[type][phase] = keep[type][phase];
    }
    /* 🗓️ every pair of the season (Sherry 2026-12-09): [[kingdom, opponent]], each pair once, smaller number first */
    const mm = await get(`/kvk/matchups`);
    if (mm.status === 200 && mm.body && Array.isArray(mm.body.matchups)) { const seen = new Set();
      k.pairs = mm.body.matchups.map((x) => [+x.kingdom, +x.opponent]).filter(([a, b]) => a && b).map(([a, b]) => a < b ? [a, b] : [b, a]).filter(([a, b]) => !seen.has(a + ":" + b) && seen.add(a + ":" + b)).sort((x, y) => x[0] - y[0]);
    } else if (keep && keep.pairs) k.pairs = keep.pairs;
    out.kvk = k;
  } else console.log(`kvk: ${m.status} ${(m.body && m.body.error) || ""}`);
  // ---- the KvK opponent's own ranked events (Sherry 2026-12-29): what they spent on before and during KvK
  const them = out.kvk && out.kvk.them;
  if (them) { const had = out.opp && out.opp.kid === them ? out.opp.events : [], ev = await readEvents(them, had); if (ev || had.length) out.opp = { kid: them, events: ev || had }; }
  writeData(OUT, out);
  // which events (game data, no member data): slug, start day, status, final, rows per board
  for (const e of out.events) console.log(`  ${e.slug} ${new Date(e.begin * 1000).toISOString().slice(0, 10)} ${e.status}${e.final ? " final" : ""} rows ${e.boards.map((b) => b.rows.length).join("/")}`);
  for (const e of (out.opp && out.opp.events) || []) console.log(`  opponent ${e.slug} ${new Date(e.begin * 1000).toISOString().slice(0, 10)} ${e.status} boards ${e.boards.map((b) => `${b.key}[${b.type}] ${b.rows.length}`).join(" · ")}`);
  console.log(`events: ${out.events.length} (boards ${out.events.reduce((a, e) => a + e.boards.length, 0)}), kvk: ${out.kvk ? `season ${out.kvk.season}, stage ${out.kvk.stage}, pairs ${(out.kvk.pairs || []).length}, player phases ${Object.keys(out.kvk.players).length}, alliance phases ${Object.keys(out.kvk.alliances).length}` : "none"}`);
})();
