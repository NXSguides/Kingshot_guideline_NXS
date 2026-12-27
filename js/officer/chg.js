/* NXS officer page — 🔎 Changes (registers OFFICER_PAGES.chg). Sherry 2026-12-26: "like the before / after cards we made for two players — I want this as a feature".
   Reads the player-tracking files (data/track/YYYY-MM-DD-x7k2p9.json, every tracked player of the kingdom, several records a day) and puts two records of
   one player side by side: key numbers, troop levels, power by part, heroes and hero gear, Governor Gear pieces, kingdom boards. Only what changed is listed.
   Facts only: the fetched numbers and their difference. No score, no rating, no ranking of people, nothing about last login / online.
   The data is read in the browser from the encrypted files; nothing here goes to the Worker or the AI. No names in this file. */
(function () {
const $ = (id) => document.getElementById(id);
const esc = OFFICER.util.esc;
const T = {
  en: { moved: "moved or swapped (not an upgrade)", skills: "Skills", ev: "Event", evNone: "No event", evOn: "On these days", evHelp: "{e}: the KvK resources that score in it show up in the parts ticked here. Biggest change first.", sum: "these parts", tab: "🔎 Changes", title: "🔎 Changes", sub: "What changed in each tracked player's record between two fetches. Numbers come from the public stats source and can lag the game by up to about an hour.",
    from: "Before", to: "After", scope: "Who", sOurs: "NXS + nxs", sKid: "Kingdom #2189", sAll: "Everyone tracked", what: "Show", wAny: "Any change", find: "Name or ID",
    load: "Loading…", noFile: "No record for {d}.", same: "Pick two different times.", count: "{n} of {m} players changed", more: "Show {n} more", none: "Nothing changed for these players.",
    pick: "Tap a name for the full before / after card.", back: "← Back to the list", key: "Key numbers", change: "Change", troops: "Troops (tier · Truegold level)",
    parts: "Power by part", rank: "Kingdom rank", heroes: "Heroes and hero gear", gg: "Governor Gear", ggHidden: "Governor Gear pieces are hidden by the player; only the Governor Gear power is visible.",
    boards: "Other kingdom boards", newRec: "not in the earlier record", noBefore: "No earlier record for this player.", shaded: "Shaded = changed.", ours: "NXS + nxs only",
    power: "Power", kills: "Kills", tc: "Town Center", name: "Name", al: "Alliance", inf: "Infantry", cav: "Cavalry", arc: "Archer", lv: "Lv", star: "Star", excl: "Exclusive Gear", ref: "Refine",
    c_power: "Power", c_tc: "Town Center", c_tier: "Troop level", c_troop: "Troops", c_build: "Buildings", c_res: "Research", c_hero: "Heroes", c_hgear: "Hero Gear", c_ggear: "Governor Gear", c_charm: "Governor Charms", c_pet: "Pets", c_master: "Masters", c_id: "Name / alliance", c_kills: "Kills", c_other: "Other" },
  zh: { moved: "移動或換裝（不是升級）", skills: "技能", ev: "活動", evNone: "不選活動", evOn: "這幾天有", evHelp: "{e}：這個活動會計分的 KvK 資源，用掉後會反映在這裡勾選的項目。變化大的排前面。", sum: "這些項目", tab: "🔎 資料變化", title: "🔎 資料變化", sub: "每個追蹤到的玩家，在兩次抓取之間資料變了什麼。數字來自公開的統計來源，可能比遊戲慢約一小時。",
    from: "之前", to: "之後", scope: "對象", sOurs: "NXS + nxs", sKid: "王國 #2189", sAll: "所有追蹤到的人", what: "顯示", wAny: "任何變化", find: "名字或 ID",
    load: "讀取中…", noFile: "{d} 沒有紀錄。", same: "請選兩個不同的時間。", count: "{m} 人裡有 {n} 人有變化", more: "再顯示 {n} 人", none: "這些玩家沒有變化。",
    pick: "點名字看完整的前後對照。", back: "← 回到列表", key: "主要數字", change: "變化", troops: "部隊（等級 · 黃金等級）",
    parts: "各項戰力", rank: "王國排名", heroes: "英雄與英雄裝備", gg: "領主裝備", ggHidden: "這位玩家隱藏了領主裝備，只看得到領主裝備戰力。",
    boards: "其他王國排行", newRec: "之前的紀錄沒有", noBefore: "這位玩家沒有更早的紀錄。", shaded: "有底色 = 有變化。", ours: "只有 NXS + nxs",
    power: "戰力", kills: "擊殺", tc: "城鎮中心", name: "名字", al: "聯盟", inf: "步兵", cav: "騎兵", arc: "弓兵", lv: "Lv", star: "星", excl: "專屬裝備", ref: "專精",
    c_power: "戰力", c_tc: "城鎮中心", c_tier: "部隊等級", c_troop: "部隊", c_build: "建築", c_res: "研究", c_hero: "英雄", c_hgear: "英雄裝備", c_ggear: "領主裝備", c_charm: "領主寶石", c_pet: "寵物", c_master: "大師", c_id: "名字／聯盟", c_kills: "擊殺", c_other: "其他" },
  pt: { moved: "movido ou trocado (não é melhoria)", skills: "Habilidades", ev: "Evento", evNone: "Sem evento", evOn: "Nestes dias", evHelp: "{e}: os recursos de KvK que pontuam nele aparecem nas partes marcadas aqui. Maior mudança primeiro.", sum: "estas partes", tab: "🔎 Mudanças", title: "🔎 Mudanças", sub: "O que mudou no registro de cada jogador acompanhado entre duas leituras. Os números vêm da fonte pública de estatísticas e podem atrasar até cerca de uma hora.",
    from: "Antes", to: "Depois", scope: "Quem", sOurs: "NXS + nxs", sKid: "Reino #2189", sAll: "Todos os acompanhados", what: "Mostrar", wAny: "Qualquer mudança", find: "Nome ou ID",
    load: "Carregando…", noFile: "Sem registro para {d}.", same: "Escolha dois horários diferentes.", count: "{n} de {m} jogadores mudaram", more: "Mostrar mais {n}", none: "Nada mudou para estes jogadores.",
    pick: "Toque em um nome para ver o cartão completo de antes / depois.", back: "← Voltar à lista", key: "Números principais", change: "Mudança", troops: "Tropas (nível · nível de Ouro)",
    parts: "Poder por parte", rank: "Posição no reino", heroes: "Heróis e equipamento de herói", gg: "Equipamento do Governador", ggHidden: "As peças do Equipamento do Governador estão ocultas pelo jogador; só o poder é visível.",
    boards: "Outros rankings do reino", newRec: "não está no registro anterior", noBefore: "Sem registro anterior para este jogador.", shaded: "Sombreado = mudou.", ours: "só NXS + nxs",
    power: "Poder", kills: "Abates", tc: "Centro da Cidade", name: "Nome", al: "Aliança", inf: "Infantaria", cav: "Cavalaria", arc: "Arquearia", lv: "Nv", star: "Estrela", excl: "Equipamento exclusivo", ref: "Forja",
    c_power: "Poder", c_tc: "Centro da Cidade", c_tier: "Nível das tropas", c_troop: "Tropas", c_build: "Construções", c_res: "Pesquisa", c_hero: "Heróis", c_hgear: "Equip. de herói", c_ggear: "Equip. do Governador", c_charm: "Amuletos", c_pet: "Mascotes", c_master: "Mestres", c_id: "Nome / aliança", c_kills: "Abates", c_other: "Outros" },
  ar: { moved: "نُقل أو استُبدل (ليس ترقية)", skills: "المهارات", ev: "الحدث", evNone: "بلا حدث", evOn: "في هذه الأيام", evHelp: "{e}: موارد KvK التي تُحتسب فيه تظهر في الأجزاء المحددة هنا. الأكبر تغيّرًا أولًا.", sum: "هذه الأجزاء", tab: "🔎 التغييرات", title: "🔎 التغييرات", sub: "ما الذي تغيّر في سجل كل لاعب متابَع بين قراءتين. الأرقام من مصدر الإحصاءات العام وقد تتأخر عن اللعبة نحو ساعة.",
    from: "قبل", to: "بعد", scope: "مَن", sOurs: "NXS + nxs", sKid: "المملكة #2189", sAll: "كل المتابَعين", what: "عرض", wAny: "أي تغيير", find: "الاسم أو المعرّف",
    load: "جارٍ التحميل…", noFile: "لا يوجد سجل ليوم {d}.", same: "اختر وقتين مختلفين.", count: "تغيّر {n} من {m} لاعبًا", more: "عرض {n} آخرين", none: "لا تغيير لهؤلاء اللاعبين.",
    pick: "اضغط على اسم لرؤية بطاقة قبل / بعد كاملة.", back: "← العودة إلى القائمة", key: "الأرقام الرئيسية", change: "التغيير", troops: "القوات (المستوى · مستوى الذهب)",
    parts: "القوة حسب الجزء", rank: "ترتيب المملكة", heroes: "الأبطال وعتاد الأبطال", gg: "عتاد الحاكم", ggHidden: "قطع عتاد الحاكم مخفية من اللاعب؛ تظهر قوة العتاد فقط.",
    boards: "لوحات المملكة الأخرى", newRec: "غير موجود في السجل السابق", noBefore: "لا يوجد سجل سابق لهذا اللاعب.", shaded: "المظلَّل = تغيّر.", ours: "NXS + nxs فقط",
    power: "القوة", kills: "القتلى", tc: "مركز المدينة", name: "الاسم", al: "التحالف", inf: "المشاة", cav: "الفرسان", arc: "الرماة", lv: "م", star: "نجمة", excl: "العتاد الحصري", ref: "الصقل",
    c_power: "القوة", c_tc: "مركز المدينة", c_tier: "مستوى القوات", c_troop: "القوات", c_build: "المباني", c_res: "الأبحاث", c_hero: "الأبطال", c_hgear: "عتاد الأبطال", c_ggear: "عتاد الحاكم", c_charm: "جواهر الحاكم", c_pet: "الحيوانات", c_master: "الأساتذة", c_id: "الاسم / التحالف", c_kills: "القتلى", c_other: "أخرى" },
  ko: { moved: "옮기거나 교체함 (강화 아님)", skills: "스킬", ev: "이벤트", evNone: "이벤트 없음", evOn: "이 기간에", evHelp: "{e}: 이 이벤트에서 점수가 되는 KvK 자원은 여기 표시된 항목에 나타나요. 변화가 큰 순서예요.", sum: "이 항목들", tab: "🔎 변화", title: "🔎 변화", sub: "추적 중인 각 플레이어의 기록이 두 번의 조회 사이에 무엇이 바뀌었는지 보여줘요. 숫자는 공개 통계 출처에서 오며 게임보다 한 시간쯤 늦을 수 있어요.",
    from: "이전", to: "이후", scope: "대상", sOurs: "NXS + nxs", sKid: "왕국 #2189", sAll: "추적 중인 모두", what: "보기", wAny: "모든 변화", find: "이름 또는 ID",
    load: "불러오는 중…", noFile: "{d} 기록이 없어요.", same: "서로 다른 두 시간을 골라 주세요.", count: "{m}명 중 {n}명이 바뀌었어요", more: "{n}명 더 보기", none: "이 플레이어들은 바뀐 것이 없어요.",
    pick: "이름을 누르면 전체 이전 / 이후 카드를 볼 수 있어요.", back: "← 목록으로", key: "주요 숫자", change: "변화", troops: "부대 (티어 · 황금 레벨)",
    parts: "항목별 전투력", rank: "왕국 순위", heroes: "영웅과 영웅 장비", gg: "영주 장비", ggHidden: "이 플레이어는 영주 장비를 숨겼어요. 영주 장비 전투력만 보여요.",
    boards: "다른 왕국 랭킹", newRec: "이전 기록에 없음", noBefore: "이 플레이어의 이전 기록이 없어요.", shaded: "색칠 = 바뀜.", ours: "NXS + nxs만",
    power: "전투력", kills: "처치", tc: "도시센터", name: "이름", al: "연맹", inf: "보병", cav: "기병", arc: "궁병", lv: "Lv", star: "성", excl: "전용 장비", ref: "제련",
    c_power: "전투력", c_tc: "도시센터", c_tier: "부대 레벨", c_troop: "부대", c_build: "건물", c_res: "연구", c_hero: "영웅", c_hgear: "영웅 장비", c_ggear: "영주 장비", c_charm: "영주 보석", c_pet: "펫", c_master: "마스터", c_id: "이름 / 연맹", c_kills: "처치", c_other: "기타" },
};
const t = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace("{" + a + "}", b), (T[OFFICER.lang] || T.en)[k] ?? T.en[k] ?? k);
const DIR = "data/track/", KID = 2189, OURS = ["NXS", "nxs"], PAGE = 150;
const PARTS = [["troop_power", "troop"], ["building_power", "build"], ["research_power", "res"], ["hero_power", "hero"], ["hero_gear_power", "hgear"], ["governor_gear_power", "ggear"], ["governor_charm_power", "charm"], ["pet_power", "pet"], ["master_power", "master"]];
/* what the list is about (Sherry 2026-12-26: "the point is the KvK resources"): the parts KvK resources go into. Troop power is left out of the list — training and healing move it for
   almost everyone every day — research is too (only speedups go into it, and speedups cannot be policed: Sherry), and so are kills, names and rank fields; the card still shows all of them. Buildings and Town Center level only count from Town Center 30
   (Truegold is what matters there, and it is only used from 30); players below 30 are listed for everything else. */
const CATS = ["tc", "tier", "build", "hero", "hgear", "ggear", "charm", "pet", "master"], MIN_TC = 30;
const ICON = { power: "💪", tc: "🏰", tier: "🎖️", troop: "⚔️", build: "🏗️", res: "🔬", hero: "🦸", hgear: "🛡️", ggear: "👑", charm: "💎", pet: "🐾", master: "🎓", id: "🏷️", kills: "☠️", other: "📋" };
/* which parts of a record move when the KvK resources that score in an event are used (Project doc event-points-vs-kvk-2026-12-24):
   speedups → buildings / research / troops / Town Center · Truegold → Town Center / buildings / troop level · Mithril, Widgets, Forgehammers → Hero Gear ·
   shards → heroes · Master Emblems, Manuscripts → Masters · Taming Marks, pet advancement → pets · Charm score → Governor Charms · Gear score → Governor Gear · training → troops.
   Armament Competition and Officer Project each have two versions; which one a run is follows the weekday it starts on (same table as 📊 event values, evval.js):
   Armament Mon = A (shards, Master Emblems), Fri = B (Mithril, Widgets, Forgehammers); Officer Project Wed = A (Forgehammers, Charm score, training), Sun = B (shards, Gear score). */
const EVENTS = {
  "Armament Competition|A": ["ggear", "tc", "tier", "build", "hero", "master"],
  "Armament Competition|B": ["hgear", "ggear", "tc", "tier", "build", "master"],   // in-game list 2026-12-26: Truegold 100, Governor Gear score 3, Forgehammer 800, Widget 1,600, four speedups (construction, research, training, master skills) 1 / min
  "Officer Project|A": ["hgear", "charm"],
  "Officer Project|B": ["hgear", "hero", "ggear"],
  "Alliance Brawl": ["charm", "tc", "tier", "build", "pet", "hero", "ggear", "master", "hgear"],
  "Strongest Governor": ["tc", "tier", "build", "hero", "hgear", "ggear", "charm", "pet", "master"],
};
const VER = { "Armament Competition": { 1: "A", 5: "B" }, "Officer Project": { 3: "A", 0: "B" } };
const evKey = (e) => { const v = VER[e.id]; if (!v) return e.id; const w = v[new Date(e.start + "T00:00:00Z").getUTCDay()]; return w ? e.id + "|" + w : ""; };
const POWER_CATS = ["build", "hero", "hgear", "ggear", "charm", "pet", "master"];
let CAL = null;
const cal = () => CAL || (CAL = fetch("data/calendar.json").then((r) => r.json()).catch(() => null));
const evName = (key) => { const [id, v] = key.split("|"), e = S.cal && (S.cal.events || []).find((x) => x.id === id); return (e ? (e.emoji ? e.emoji + " " : "") + ((e.name && (e.name[OFFICER.lang] || e.name.en)) || id) : id) + (v ? " " + v : ""); };
/* the mapped events that run on any day from the "before" day to the "after" day */
const evOn = () => { if (!S.cal || !S.A || !S.B) return []; const lo = S.A.date, hi = S.B.date; return [...new Set((S.cal.events || []).filter((e) => e.start <= hi && e.end >= lo).map(evKey).filter((k) => k && EVENTS[k]))]; };
const S = { cal: null, ev: "", files: {}, a: null, b: null, scope: "kid", cat: "", q: "", rows: null, open: null, shown: PAGE, busy: 0, err: "" };

const ymd = (d) => new Date(d).toISOString().slice(0, 10);
const hm = (iso) => String(iso).slice(5, 16).replace("T", " ") + " UTC";
const full = (n) => n == null || n === "" || isNaN(+n) ? esc(n ?? "–") : Number(n).toLocaleString("en-US");
const short = (n) => { const a = Math.abs(n); return a >= 1e9 ? (n / 1e9).toFixed(2) + "B" : a >= 1e6 ? (n / 1e6).toFixed(2) + "M" : a >= 1e4 ? (n / 1e3).toFixed(1) + "K" : Number(n).toLocaleString("en-US"); };
const sign = (n, f = full) => (n > 0 ? "+" : n < 0 ? "−" : "") + f(Math.abs(n));
const tcText = (lv) => lv == null ? "–" : OFFICER.tcText(lv) + (+lv >= 35 ? " (" + lv + ")" : "");
const flat = (v) => Array.isArray(v) ? v.map((x) => x && typeof x === "object" ? (x.level ?? x.lv ?? "?") : x).join("/") : v;
const scalar = (v) => v == null || typeof v !== "object" || (Array.isArray(v) && v.every((x) => x == null || typeof x !== "object" || x.level != null || x.lv != null));
const skip = (k, v) => /icon|avatar|image|url|portrait|_id$|^id$|position|updated|cached|fetched|^ts$|time/i.test(k) || (typeof v === "string" && /^https?:/.test(v));

async function file(date) {
  if (date in S.files) return S.files[date];
  let d = null; try { d = await OfficerData.fetchJson(DIR + date + "-x7k2p9.json"); } catch (e) {}
  return (S.files[date] = d && d.players ? d : null);
}
/* a player's record as it stood at a run: the day's first record is whole, later ones only hold the parts that changed */
function stateAt(db, id, at) {
  let st = null;
  for (const x of db.players[id] || []) { if (x.at > at) break; st = Object.assign(st || {}, x.parts); }
  return st;
}
const alOf = (r) => { const a = r && r.player && r.player.alliance; return (a && (a.abbr || a.tag || a.name)) || (r && r.player && r.player.alliance_abbr) || ""; };
const kidOf = (r) => +(r && r.player && (r.player.kid ?? r.player.kingdom_id)) || 0;

/* everything that differs between two records of one player. A value only counts when both records have it. */
function diff(a, b) {
  const d = { cats: {}, key: [], troops: [], parts: [], heroes: [], gg: [], boards: [], ggHidden: !!(b.gov_gear && b.gov_gear.hidden) };
  const hit = (c, n) => { d.cats[c] = (d.cats[c] || 0) + (n || 0); };
  const pa = a.player || {}, pb = b.player || {};
  if ((pa.nick_name || "") !== (pb.nick_name || "") && pa.nick_name && pb.nick_name) { d.key.push(["name", pa.nick_name, pb.nick_name, 1]); hit("id"); }
  if (alOf(a) !== alOf(b) && a.player && b.player) { d.key.push(["al", alOf(a) || "–", alOf(b) || "–", 1]); hit("id"); }
  const KNOWN = { power: "power", kills: "kills", town_center_level: "tc" };
  for (const k of ["power", "kills", "town_center_level", ...Object.keys(pb).filter((k) => !(k in KNOWN))]) {
    const x = pa[k], y = pb[k];
    if (k === "nick_name" || k === "alliance" || k === "alliance_abbr" || k === "x" || k === "y" || k === "uid" || k === "fid" || k === "language" || skip(k, y) || (y != null && typeof y === "object")) continue;
    const ch = x != null && y != null && String(x) !== String(y);
    if (KNOWN[k]) { d.key.push([KNOWN[k], x, y, ch, k === "town_center_level" ? "tc" : ""]); if (ch) hit(KNOWN[k], +y - +x); }
    else if (ch) { d.key.push([k, x, y, 1, "raw"]); hit("other"); }
  }
  const ra = a.ranks || {}, rb = b.ranks || {};
  for (const k of Object.keys(rb)) { const x = ra[k], y = rb[k]; if (y == null || typeof y === "object" || skip(k, y) || k === "power" || k === "kills" || k === "town_center_level" || x == null || String(x) === String(y)) continue; d.key.push([k, x, y, 1, "raw"]); if (!/rank/i.test(k)) hit("other"); }
  const la = {}; for (const x of ra.leaderboards || []) la[x.rank_type ?? x.name] = x;
  for (const y of rb.leaderboards || []) { const x = la[y.rank_type ?? y.name]; if (!x || x.value == null || y.value == null || +x.value === +y.value) continue; d.boards.push([y.name || String(y.rank_type), x.value, y.value, x.kingdom_rank, y.kingdom_rank]); }
  const ta = a.troops || {}, tb = b.troops || {};
  for (const [k, lab] of [["infantry", "inf"], ["cavalry", "cav"], ["archer", "arc"]]) {
    const x = ta[k], y = tb[k]; if (!y) continue;
    const txt = (z) => !z ? null : "T" + (z.tier ?? "?") + (z.truegold_level ? " TG" + z.truegold_level : "");
    const ch = !!x && txt(x) !== txt(y); d.troops.push([lab, txt(x), txt(y), ch]); if (ch && +x.tier >= 10 && +y.tier >= 10) hit("tier");   // only from T10 on (Truegold levels): getting to T10 is plain training
  }
  const sa = a.stats || {}, sb = b.stats || {};
  for (const [k, c] of [...PARTS, ["hero_total_power", ""]]) {
    const x = sa[k], y = sb[k]; if (!y || y.value == null) continue;
    const ch = !!x && x.value != null && +x.value !== +y.value; d.parts.push([k, x && x.value, y.value, ch, x && x.rank, y.rank]); if (ch && c) hit(c, +y.value - +x.value);
  }
  const ha = {}; for (const h of Array.isArray(a.heroes) ? a.heroes : []) ha[String(h.name || "").toLowerCase()] = h;
  for (const h of [...(Array.isArray(b.heroes) ? b.heroes : [])].sort((p, q) => (p.position ?? 9) - (q.position ?? 9))) {
    const o = ha[String(h.name || "").toLowerCase()], row = { name: h.name || "?", isNew: !o && Array.isArray(a.heroes), f: [], gear: [] };
    for (const k of Object.keys(h)) { const y = h[k]; if (k === "name" || k === "gear" || k === "star_label" || k === "quality" || (k === "star" && h.stars != null) || skip(k, y) || !scalar(y) || y == null) continue; const x = o ? o[k] : undefined, ch = o != null && x != null && String(flat(x)) !== String(flat(y)); row.f.push([k, flat(x), flat(y), ch]); if (ch) hit("hero"); }
    const og = {}; for (const g of (o && Array.isArray(o.gear) ? o.gear : []).filter(Boolean)) og[String(g.slot || g.name).toLowerCase()] = g;
    const had = !!(o && Array.isArray(o.gear) && o.gear.filter(Boolean).length);
    for (const g of (Array.isArray(h.gear) ? h.gear : []).filter(Boolean)) {
      const x = og[String(g.slot || g.name).toLowerCase()], lv = (z) => z.enhancement_level ?? z.gear_level, q = (z) => z.red ? "red" : (z.quality_key || z.quality || "");
      const c1 = !!x && String(lv(x)) !== String(lv(g)), c2 = !!x && String(x.refine_level ?? 0) !== String(g.refine_level ?? 0), c3 = !!x && (q(x) !== q(g) || (x.name || "") !== (g.name || ""));
      row.gear.push({ slot: g.slot || "", name: g.name || "", q: q(g), lv: [x ? lv(x) : null, lv(g), c1], ref: [x ? x.refine_level ?? 0 : null, g.refine_level ?? 0, c2], was: c3 ? (x.name || "") + (q(x) ? " · " + q(x) : "") : "", isNew: !x && had, noOld: !had && !!o });
      /* only a piece that went UP counts: one that dropped or became another piece was moved between heroes */
      if (!c3 && ((c1 && parseFloat(lv(g)) > parseFloat(lv(x))) || (c2 && parseFloat(g.refine_level ?? 0) > parseFloat(x.refine_level ?? 0)))) hit("hgear");
    }
    d.heroes.push(row);
  }
  const ga = {}; for (const g of (a.gov_gear && Array.isArray(a.gov_gear.items) ? a.gov_gear.items : [])) ga[String(g.slot || g.name).toLowerCase()] = g;
  for (const g of (b.gov_gear && Array.isArray(b.gov_gear.items) ? b.gov_gear.items : [])) {
    const x = ga[String(g.slot || g.name).toLowerCase()], txt = (z) => !z ? null : [z.tier ?? z.quality ?? "", z.star != null && +z.star > 0 ? "★" + z.star : "", z.strength_level != null ? "+" + z.strength_level : ""].filter(Boolean).join(" · ");
    const ch = !!x && txt(x) !== txt(g); d.gg.push([g.name || g.slot || "", txt(x), txt(g), ch]); if (ch) hit("ggear");
  }
  return d;
}

async function compute() {
  S.rows = null; S.err = ""; S.open = null; S.shown = PAGE;
  if (!S.a || !S.b) return;
  if (S.a.at === S.b.at) { S.err = t("same"); return; }
  const [A, B] = S.a.at < S.b.at ? [S.a, S.b] : [S.b, S.a];
  const fa = await file(A.date), fb = await file(B.date);
  if (!fa) { S.err = t("noFile", { d: A.date }); return; }
  if (!fb) { S.err = t("noFile", { d: B.date }); return; }
  const rows = [];
  for (const id of Object.keys(fb.players)) {
    const b = stateAt(fb, id, B.at); if (!b || !b.player) continue;
    const a = stateAt(fa, id, A.at);
    const al = alOf(b), kid = kidOf(b), ours = kid === KID && OURS.includes(al);
    // tc = the level in the BEFORE record: 29 → 30 does not count, from 30 on it does (Sherry 2026-12-26)
    rows.push({ id, name: b.player.nick_name || id, al, kid, ours, power: +b.player.power || 0, tc: +((a && a.player ? a.player : b.player).town_center_level) || 0, a, b, d: a ? diff(a, b) : null });
  }
  rows.sort((x, y) => (y.ours - x.ours) || (x.ours ? OURS.indexOf(x.al) - OURS.indexOf(y.al) : 0) || y.power - x.power);
  S.rows = rows; S.A = A; S.B = B;
}
const inScope = (r) => (S.scope === "all" || (S.scope === "kid" ? r.kid === KID : r.ours));
const has = (r, c) => c in r.d.cats && (r.tc >= MIN_TC || (c !== "build" && c !== "tc"));
const changed = (r) => r.d && CATS.some((c) => has(r, c));
const want = () => S.cat ? [S.cat] : S.ev && EVENTS[S.ev] ? EVENTS[S.ev] : null;
const match = (r) => { const w = want(); return inScope(r) && (!w ? changed(r) : r.d && w.some((c) => has(r, c))) && (!S.q || r.name.toLowerCase().includes(S.q) || r.id.includes(S.q)); };
/* how much the picked parts grew (Sherry 2026-12-26: "find who changed a lot"): the sum of the power-by-part differences, as fetched — a level change (Town Center, troop level) goes first */
const amount = (r) => { const w = want() || POWER_CATS, c = r.d.cats; return w.reduce((n, k) => n + (POWER_CATS.includes(k) && has(r, k) ? Math.abs(c[k] || 0) : 0), 0); };
const level = (r) => { const w = want() || ["tc", "tier"], c = r.d.cats; return (w.includes("tc") && has(r, "tc") ? 1 : 0) + (w.includes("tier") && "tier" in c ? 1 : 0); };

function chips(d, w, tg) {
  const out = [], c = d.cats, on = (k) => w && w.includes(k) ? " on" : "";
  const tcRow = tg && d.key.find((k) => k[0] === "tc" && k[3]); if (tcRow) out.push(`<span class="cg-chip hot">${ICON.tc} ${esc(tcText(tcRow[1]))} → ${esc(tcText(tcRow[2]))}</span>`);
  if ("tier" in c) for (const x of d.troops) if (x[3] && /^T1\d/.test(x[1] || "")) out.push(`<span class="cg-chip hot">${ICON.tier} ${esc(t(x[0]))} ${esc(x[1])} → ${esc(x[2])}</span>`);
  for (const k of ["build", "hero", "hgear", "ggear", "charm", "pet", "master"]) if (k in c && (tg || k !== "build")) out.push(`<span class="cg-chip${on(k)}">${ICON[k]} ${esc(t("c_" + k))}${c[k] ? " " + esc(sign(c[k], short)) : ""}</span>`);
  return out.join("");
}
/* the exact amounts under each name (Sherry 2026-12-26: "list the details — how much it really went up", then "hard to read — make it easier"):
   one block per counted part — its name and the difference on the first line, before → after small under it, then one short line per thing that
   went up (which hero, which gear piece). Gear that only went down or became another piece was moved between heroes, not upgraded: named in one grey line. */
function details(r) {
  const d = r.d, out = [];
  const part = (c) => { const k = PARTS.find((p) => p[1] === c)[0], x = d.parts.find((p) => p[0] === k); return x && x[3] ? x : null; };
  const block = (c, head, subs, grey) => { const x = POWER_CATS.includes(c) ? part(c) : null; if (!x && !head && !(subs && subs.length) && !grey) return;
    out.push(`<div class="cg-b"><div class="cg-bh"><span>${ICON[c]} ${esc(t("c_" + c))}</span>${x ? `<b class="${+x[2] < +x[1] ? "dn" : ""}">${esc(sign(+x[2] - +x[1]))}</b>` : head ? `<b>${head}</b>` : ""}</div>${x ? `<div class="cg-bv">${full(x[1])} → ${full(x[2])}</div>` : ""}${(subs || []).map((l) => `<div class="cg-bs">${l}</div>`).join("")}${grey ? `<div class="cg-bs grey">${grey}</div>` : ""}</div>`); };
  const tcRow = d.key.find((k) => k[0] === "tc" && k[3]);
  if (tcRow && has(r, "tc")) block("tc", `${esc(tcText(tcRow[1]))} → ${esc(tcText(tcRow[2]))}`);
  if (has(r, "tier")) block("tier", "", d.troops.filter((x) => x[3] && /^T1\d/.test(x[1] || "")).map((x) => `${esc(t(x[0]))} · ${esc(x[1])} → <b>${esc(x[2])}</b>`));
  if (has(r, "build")) block("build");
  const up = (a, b) => !isNaN(parseFloat(a)) && !isNaN(parseFloat(b)) ? parseFloat(b) > parseFloat(a) : String(a) !== String(b);
  if (has(r, "hero")) block("hero", "", d.heroes.flatMap((h) => h.f.filter((f) => f[3] && f[0] !== "power").map((f) => `<bdi>${esc(heroName(h.name))}</bdi> · ${esc(LAB[f[0]] ? t(LAB[f[0]]) : f[0].replace(/_/g, " "))} ${esc(f[1])} → <b>${esc(f[2])}</b>`)));
  if (has(r, "hgear")) { const ups = [], moved = [];
    d.heroes.forEach((h) => h.gear.forEach((g) => { if (!(g.lv[2] || g.ref[2] || g.was)) return;
      const a = g.lv[2] && up(g.lv[0], g.lv[1]), b = g.ref[2] && up(g.ref[0], g.ref[1]);
      if (g.was || !(a || b)) return moved.push(`<bdi>${esc(heroName(h.name))}</bdi> ${esc(g.slot)}`);
      ups.push(`<bdi>${esc(heroName(h.name))}</bdi> · ${esc(g.slot)} · ${[g.lv[2] ? `${esc(t("lv"))} ${esc(g.lv[0])} → <b>${esc(g.lv[1])}</b>` : "", g.ref[2] ? `${esc(t("ref"))} ${esc(g.ref[0])} → <b>${esc(g.ref[1])}</b>` : ""].filter(Boolean).join(", ")}`); }));
    block("hgear", "", ups, moved.length ? `${esc(t("moved"))}: ${moved.join(", ")}` : ""); }
  if (has(r, "ggear")) block("ggear", "", d.gg.filter((g) => g[3]).map((g) => `${esc(g[0])} · ${esc(g[1])} → <b>${esc(g[2])}</b>`));
  for (const c of ["charm", "pet", "master"]) if (has(r, c)) block(c);
  return out.join("");
}
const arrow = (x, y, ch, f = (v) => esc(v ?? "–")) => ch ? `${f(x)} → <b>${f(y)}</b>` : f(y);
const heroName = (n) => { const H = (window.KvkIntel && window.KvkIntel.HZH) || {}, k = String(n || "").toLowerCase().replace(/[^a-z]/g, ""); return OFFICER.lang === "zh" && H[k] ? H[k] : n; };
const LAB = { level: "lv", stars: "star", star: "star", exclusive_gear_level: "excl", power: "power", skill_levels: "skills", skills: "skills" };

function card(r) {
  const d = r.d, sec = (h, body) => body ? `<h3>${esc(h)}</h3>${body}` : "";
  const head = `<div class="cg-top"><div><h2><bdi>${esc(r.name)}</bdi></h2><div class="muted">${r.al ? "[" + esc(r.al) + "] · " : ""}${r.kid ? "#" + esc(r.kid) + " · " : ""}ID ${esc(r.id)}</div></div><button type="button" class="btn small" data-cg-back="1">${esc(t("back"))}</button></div>
    <div class="cg-when"><span>${esc(t("from"))} <b>${esc(hm(S.A.at))}</b></span><span>${esc(t("to"))} <b>${esc(hm(S.B.at))}</b></span></div>`;
  if (!d) return head + `<div class="muted">${esc(t("noBefore"))}</div>`;
  const th = `<tr><th></th><th>${esc(t("from"))}</th><th>${esc(t("to"))}</th><th>${esc(t("change"))}</th></tr>`;
  const key = d.key.map(([k, x, y, ch, kind]) => { const f = kind === "tc" ? tcText : (v) => full(v), num = !kind && x != null && y != null && !isNaN(+x) && !isNaN(+y) && k !== "name" && k !== "al";
    return `<tr class="${ch ? "ch" : ""}"><td>${esc(kind === "raw" ? k.replace(/_/g, " ") : t(k))}</td><td class="num"><bdi>${k === "name" || k === "al" || kind === "raw" ? esc(x ?? "–") : f(x)}</bdi></td><td class="num"><bdi>${k === "name" || k === "al" || kind === "raw" ? esc(y ?? "–") : f(y)}</bdi></td><td class="num">${ch && num ? esc(sign(+y - +x)) : ch && (kind === "raw" || kind === "tc") && !isNaN(+x) && !isNaN(+y) ? esc(sign(+y - +x)) : "–"}</td></tr>`; }).join("");
  const troops = d.troops.length ? `<div class="cg-tr">${d.troops.map(([l, x, y, ch]) => `<div class="${ch ? "ch" : ""}"><span>${esc(t(l))}</span><b>${arrow(x, y, ch)}</b></div>`).join("")}</div>` : "";
  const parts = d.parts.map(([k, x, y, ch, rx, ry]) => `<tr class="${ch ? "ch" : ""}"><td>${esc(k === "hero_total_power" ? t("c_hero") + " + " + t("c_hgear") : t("c_" + PARTS.find((p) => p[0] === k)[1]))}</td><td class="num">${full(x)}</td><td class="num">${full(y)}</td><td class="num">${ch ? esc(sign(+y - +x)) : "–"}</td><td class="num">${ry ? "#" + esc(ry) + (rx && +rx !== +ry ? ` <span class="muted">(#${esc(rx)} → #${esc(ry)})</span>` : "") : ""}</td></tr>`).join("");
  const heroes = d.heroes.map((h) => {
    const f = h.f.map(([k, x, y, ch]) => `<span class="${ch ? "ch" : ""}">${esc(LAB[k] ? t(LAB[k]) : k.replace(/_/g, " "))} ${arrow(x, y, ch)}</span>`).join(" · ");
    const g = h.gear.map((p) => `<div class="cg-g${p.lv[2] || p.ref[2] || p.was ? " ch" : ""}${p.q === "red" ? " red" : /myth/i.test(p.q) ? " myth" : ""}"><small>${esc(p.slot)}</small><b>${esc(p.name)}</b><span>${esc(t("lv"))} ${arrow(p.lv[0], p.lv[1], p.lv[2])} · ${esc(t("ref"))} ${arrow(p.ref[0], p.ref[1], p.ref[2])}</span>${p.was ? `<i>← ${esc(p.was)}</i>` : ""}${p.isNew || p.noOld ? `<i>${esc(t("newRec"))}</i>` : ""}</div>`).join("");
    return `<div class="cg-h"><div class="cg-hn"><b><bdi>${esc(heroName(h.name))}</bdi></b>${h.isNew ? ` <i>${esc(t("newRec"))}</i>` : ""}<div>${f}</div></div><div class="cg-gs">${g}</div></div>`; }).join("");
  const gg = d.gg.length ? `<div class="cg-tr">${d.gg.map(([n, x, y, ch]) => `<div class="${ch ? "ch" : ""}"><span>${esc(n)}</span><b>${arrow(x, y, ch)}</b></div>`).join("")}</div>` : d.ggHidden ? `<div class="muted">${esc(t("ggHidden"))}</div>` : "";
  const boards = d.boards.map(([n, x, y, rx, ry]) => `<tr class="ch"><td>${esc(n)}</td><td class="num">${full(x)}</td><td class="num">${full(y)}</td><td class="num">${esc(sign(+y - +x))}</td><td class="num">${ry ? "#" + esc(ry) + (rx && +rx !== +ry ? ` <span class="muted">(#${esc(rx)} → #${esc(ry)})</span>` : "") : ""}</td></tr>`).join("");
  const thr = th.replace("</tr>", `<th>${esc(t("rank"))}</th></tr>`);
  return head + sec(t("key"), `<div class="cg-wrap"><table class="cg-t">${th}${key}</table></div>`) + sec(t("troops"), troops) + sec(t("parts"), parts && `<div class="cg-wrap"><table class="cg-t">${thr}${parts}</table></div>`)
    + sec(t("heroes"), heroes) + sec(t("gg"), gg) + sec(t("boards"), boards && `<div class="cg-wrap"><table class="cg-t">${thr}${boards}</table></div>`) + `<div class="muted cg-note">${esc(t("shaded"))}</div>`;
}

function runOpts(db, sel) {
  return (db ? db.runs : []).map((r) => `<option value="${esc(r.at)}"${r.at === sel ? " selected" : ""}>${esc(String(r.at).slice(11, 16))} UTC${r.only ? " · " + esc(t("ours")) : ""}</option>`).join("");
}
function draw() {
  const app = $("cg_app"); if (!app) return;
  const side = (k, lab) => { const s = S[k] || {}; return `<label><span>${esc(lab)}</span><span class="cg-pick"><input type="date" class="inp" data-cg-date="${k}" value="${esc(s.date || "")}" max="${ymd(Date.now())}"><select class="btn" data-cg-run="${k}">${runOpts(S.files[s.date], s.at)}</select></span></label>`; };
  const bar = `<div class="card cg-bar" id="cg_bar">${side("a", t("from"))}${side("b", t("to"))}
    <label><span>${esc(t("scope"))}</span><select class="btn" id="cg_scope">${[["kid", "sKid"], ["ours", "sOurs"], ["all", "sAll"]].map(([v, k]) => `<option value="${v}"${S.scope === v ? " selected" : ""}>${esc(t(k))}</option>`).join("")}</select></label>
    <label><span>${esc(t("ev"))}</span><select class="btn" id="cg_ev"><option value="">${esc(t("evNone"))}</option>${(() => { const on = evOn(); return (on.length ? `<optgroup label="${esc(t("evOn"))}">${on.map((id) => `<option value="${esc(id)}"${S.ev === id ? " selected" : ""}>${esc(evName(id))}</option>`).join("")}</optgroup>` : "") + Object.keys(EVENTS).filter((id) => !on.includes(id)).map((id) => `<option value="${esc(id)}"${S.ev === id ? " selected" : ""}>${esc(evName(id))}</option>`).join(""); })()}</select></label>
    <label><span>${esc(t("what"))}</span><select class="btn" id="cg_cat"><option value="">${esc(t("wAny"))}</option>${CATS.map((c) => `<option value="${c}"${S.cat === c ? " selected" : ""}>${ICON[c]} ${esc(t("c_" + c))}</option>`).join("")}</select></label>
    <label><span>${esc(t("find"))}</span><input class="inp" id="cg_q" value="${esc(S.qRaw || "")}" autocomplete="off"></label></div>${S.ev && !S.cat ? `<div class="muted cg-evh" id="cg_evh">${esc(t("evHelp", { e: evName(S.ev) }))} ${EVENTS[S.ev].map((c) => ICON[c] + " " + esc(t("c_" + c))).join(" · ")}</div>` : ""}`;
  let body = "";
  if (S.busy) body = `<div class="muted">${esc(t("load"))}</div>`;
  else if (S.err) body = `<div class="card muted">${esc(S.err)}</div>`;
  else if (S.rows) {
    if (S.open) { const r = S.rows.find((x) => x.id === S.open); body = r ? `<div class="card cg-card" id="cg_card">${card(r)}</div>` : ""; }
    else {
      const pool = S.rows.filter(inScope), hit = S.rows.filter(match).sort((x, y) => level(y) - level(x) || amount(y) - amount(x)), w = want();
      body = `<div class="cg-count" id="cg_count"><b>${esc(t("count", { n: pool.filter(changed).length, m: pool.length }))}</b> <span class="muted">${esc(t("pick"))}</span></div>`
        + (hit.length ? `<div id="cg_list">${hit.slice(0, S.shown).map((r) => `<button type="button" class="cg-row" data-cg-open="${esc(r.id)}"><span class="cg-who"><b><bdi>${esc(r.name)}</bdi></b>${r.al ? ` <small>[${esc(r.al)}]</small>` : ""}</span>${amount(r) ? `<span class="cg-sum">Σ ${esc(sign(amount(r)))}</span>` : ""}${r.d ? `<span class="cg-det">${details(r)}</span>` : ""}</button>`).join("")}</div>${hit.length > S.shown ? `<button type="button" class="btn" id="cg_more">${esc(t("more", { n: Math.min(PAGE, hit.length - S.shown) }))}</button>` : ""}` : `<div class="card muted">${esc(t("none"))}</div>`);
    }
  }
  const q = document.activeElement && document.activeElement.id === "cg_q", pos = q ? document.activeElement.selectionStart : 0;
  app.innerHTML = bar + `<div id="cg_body">${body}</div>`;
  if (q) { const el = $("cg_q"); el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) {} }
}
async function run() { S.busy = 1; draw(); try { await compute(); } catch (e) { S.err = String(e && e.message || e); } S.busy = 0; draw(); }
/* a day picked: its file is read and a run chosen — the last one for "before", the newest for "after" */
async function setDate(k, date) {
  S.busy = 1; draw();
  const db = await file(date), runs = db ? db.runs : [];
  S[k] = { date, at: runs.length ? runs[runs.length - 1].at : "" };
  if (!runs.length) { S.busy = 0; S.rows = null; S.err = t("noFile", { d: date }); draw(); return; }
  await run();
}
/* first look: after = the newest record (today, else the newest of the last days); before = the last record of the day before it, i.e. the one from just before the reset */
async function first() {
  S.busy = 1; draw(); S.cal = await cal();
  let bd = null; for (let i = 0; i < 4 && !bd; i++) { const d = ymd(Date.now() - i * 864e5), db = await file(d); if (db && db.runs.length) bd = d; }
  if (!bd) { S.busy = 0; S.err = t("noFile", { d: ymd(Date.now()) }); draw(); return; }
  const fb = S.files[bd]; S.b = { date: bd, at: fb.runs[fb.runs.length - 1].at };
  const pd = ymd(Date.parse(bd) - 864e5), fa = await file(pd);
  S.a = fa && fa.runs.length ? { date: pd, at: fa.runs[fa.runs.length - 1].at } : { date: bd, at: fb.runs[0].at };
  await run();
}
/* an event picked (Sherry 2026-12-26: "it should start from the day before"): Before = the last record before the run starts (the last one of the day before its
   first day), After = the last record of its last day, or the newest one while it is still running. A run with no record before it keeps the times as they are. */
async function evDates() {
  const run1 = S.cal && S.B && (S.cal.events || []).filter((e) => evKey(e) === S.ev && e.start <= S.B.date).sort((x, y) => (x.end >= S.A.date ? 0 : 1) - (y.end >= S.A.date ? 0 : 1) || (x.start < y.start ? 1 : -1))[0];
  if (!run1) { draw(); return; }
  S.busy = 1; draw();
  const pd = ymd(Date.parse(run1.start) - 864e5), fa = await file(pd), today = ymd(Date.now());
  let bd = run1.end < today ? run1.end : today, fb = await file(bd);
  for (let i = 0; i < 3 && !(fb && fb.runs.length) && bd > run1.start; i++) { bd = ymd(Date.parse(bd) - 864e5); fb = await file(bd); }
  if (fa && fa.runs.length && fb && fb.runs.length) { S.a = { date: pd, at: fa.runs[fa.runs.length - 1].at }; S.b = { date: bd, at: fb.runs[fb.runs.length - 1].at }; }
  await run();
}
function applyTexts() { const a = document.querySelector('.tabs a[data-tab="chg"]'); if (a) a.textContent = t("tab"); if ($("cg_title")) $("cg_title").textContent = t("title"); if ($("cg_sub")) $("cg_sub").textContent = t("sub"); }
let started = 0;
function init() {
  applyTexts();
  const app = $("cg_app");
  app.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.cgDate) { if (el.value) setDate(el.dataset.cgDate, el.value); }
    else if (el.dataset.cgRun) { S[el.dataset.cgRun].at = el.value; run(); }
    else if (el.id === "cg_scope") { S.scope = el.value; S.shown = PAGE; draw(); }
    else if (el.id === "cg_ev") { S.ev = el.value; S.cat = ""; S.shown = PAGE; evDates(); }
    else if (el.id === "cg_cat") { S.cat = el.value; S.shown = PAGE; draw(); }
  });
  app.addEventListener("input", (e) => { if (e.target.id === "cg_q") { S.qRaw = e.target.value; S.q = e.target.value.trim().toLowerCase(); S.shown = PAGE; draw(); } });
  app.addEventListener("click", (e) => {
    const o = e.target.closest("[data-cg-open]"); if (o) { S.open = o.dataset.cgOpen; draw(); const c = $("cg_card"); if (c) c.scrollIntoView({ block: "start" }); return; }
    if (e.target.closest("[data-cg-back]")) { S.open = null; draw(); return; }
    if (e.target.id === "cg_more") { S.shown += PAGE; draw(); }
  });
}
document.addEventListener("DOMContentLoaded", () => { try { applyTexts(); } catch (e) {} });   // the tab is named in the reader's language before it is first opened (found 2026-12-27: it said "Changes" on a Chinese page)
OFFICER_PAGES.chg = { init, applyTexts, setLang: () => { applyTexts(); draw(); }, onShow: () => { if (!started) { started = 1; first(); } } };
OFFICER.chgDiff = diff;   // for the tests
})();
