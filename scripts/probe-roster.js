// Shapes only (the run log is public): how the two roster files differ — counts of rank labels by kind, the numeric rank, missing fields. No names, IDs or numbers of a player.
const { readData } = require("./officer-data");
for (const [tag, f] of [["NXS", "data/roster-x7k2p9.json"], ["nxs", "data/n2-roster-x7k2p9.json"]]) {
  const d = readData(f), M = (d && d.members) || [];
  const kind = {}, rn = {}, miss = {};
  for (const m of M) {
    const r = String(m.rank || ""), k = !r ? "empty" : /^R[1-5]$/.test(r) ? r : /\d/.test(r) ? "other with a digit" : /leader/i.test(r) ? "leader word" : "text without a digit";
    kind[k] = (kind[k] || 0) + 1; rn[String(m.rankN)] = (rn[String(m.rankN)] || 0) + 1;
    for (const key of ["id", "name", "power", "tc", "rank", "rankN", "mystic", "migrant", "kills", "raw", "asOf"]) if (m[key] == null || m[key] === "") miss[key] = (miss[key] || 0) + 1;
    if (m.raw) for (const key of ["player", "ranks", "heroes", "troops", "gov_gear", "stats"]) if (!m.raw[key]) miss["raw." + key] = (miss["raw." + key] || 0) + 1;
  }
  console.log(tag, "· updated", d && d.updated, "· members", M.length, "· top-level keys:", Object.keys(d || {}).join(","));
  console.log("  rank label kinds:", JSON.stringify(kind)); console.log("  rankN:", JSON.stringify(rn)); console.log("  missing fields (count of members):", JSON.stringify(miss));
  console.log("  member keys:", Object.keys(M[0] || {}).join(","));
}
