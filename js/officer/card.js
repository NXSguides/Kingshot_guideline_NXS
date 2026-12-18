/* NXS officer page — 🪪 member card (Sherry 2026-12-07: "讓我們聯盟資料很清楚的可以列出來每個人的資訊").
   One card for one person, opened by tapping a name: any element with data-card="<governor id>".
   A tab registers how to find the person: OFFICER.cardFrom((id) => member | null).
   Sources: the person's roster / scout record (raw = what the stats source gives), the watch history
   (first seen, names, power and kills over time) and the fetched event boards (data/scores-x7k2p9.json).
   Shows only what the source gives; nothing about last login / online. */
(function () {
const esc = OFFICER.util.esc;
const T = {
  en: { gearLeg: "Hero gear: enhancement level, +Mastery Forging level. Red = Red Gear, gold = Mythic Gear. ⚙️ = exclusive gear level.", basics: "Basics", power: "Power", tc: "Town Center", kills: "Kills", troops: "Troops (infantry · cavalry · archers)", migrant: "Migrant Score", mystic: "Mystic Trial", coords: "City", heroes: "Heroes on the profile", ranks: "Kingdom ranks", gear: "Governor Gear", gearHidden: "Hidden by the player.", hist: "With us", first: "First seen", firstB: "Here since before", left: "Left", names: "Names", trend: "Power", ktrend: "Kills", events: "Event results", kvk: "KvK points", overall: "Overall", day: "Day {n}", none: "Nothing fetched for this person yet.", close: "Close", loading: "Loading…", pair: "both kingdoms" },
  zh: { gearLeg: "英雄裝備：強化等級，＋後面是專精鍛造等級。紅色 = 紅裝，金色 = 神話裝備。⚙️ = 專屬裝備等級。", basics: "基本", power: "戰力", tc: "城鎮中心", kills: "擊殺", troops: "兵種（步兵·騎兵·弓兵）", migrant: "遷城分數", mystic: "秘境試煉", coords: "城市", heroes: "個人檔案上的英雄", ranks: "王國排名", gear: "領主裝備", gearHidden: "玩家設為不公開。", hist: "在我們這裡", first: "第一次看到", firstB: "更早就在，早於", left: "離開", names: "名字", trend: "戰力", ktrend: "擊殺", events: "活動成績", kvk: "KvK 積分", overall: "總計", day: "第 {n} 天", none: "還沒有抓到這個人的資料。", close: "關閉", loading: "載入中…", pair: "兩個王國" },
  pt: { gearLeg: "Equipamento do herói: nível de aprimoramento, + nível de M. em Forja. Vermelho = equipamento vermelho, dourado = equipamento mítico. ⚙️ = nível do equipamento exclusivo.", basics: "Básico", power: "Poder", tc: "Centro da Cidade", kills: "Abates", troops: "Tropas (infantaria · cavalaria · arqueiros)", migrant: "Pontuação de Migração", mystic: "Prova Mística", coords: "Cidade", heroes: "Heróis do perfil", ranks: "Rankings do reino", gear: "Equipamento do Chefe", gearHidden: "Oculto pelo jogador.", hist: "Conosco", first: "Visto pela primeira vez", firstB: "Aqui desde antes de", left: "Saiu", names: "Nomes", trend: "Poder", ktrend: "Abates", events: "Resultados de eventos", kvk: "Pontos de KvK", overall: "Total", day: "Dia {n}", none: "Ainda não há dados desta pessoa.", close: "Fechar", loading: "Carregando…", pair: "os dois reinos" },
  ar: { gearLeg: "عتاد البطل: مستوى التحسين، + مستوى صقل التخصص. الأحمر = عتاد أحمر، الذهبي = عتاد أسطوري. ⚙️ = مستوى العتاد الحصري.", basics: "الأساسيات", power: "القوة", tc: "مركز المدينة", kills: "القتلى", troops: "القوات (مشاة · فرسان · رماة)", migrant: "نقاط الهجرة", mystic: "الاختبارات الغامضة", coords: "المدينة", heroes: "الأبطال في الملف الشخصي", ranks: "ترتيب المملكة", gear: "عتاد الحاكم", gearHidden: "أخفاه اللاعب.", hist: "معنا", first: "أول ظهور", firstB: "موجود منذ قبل", left: "غادر", names: "الأسماء", trend: "القوة", ktrend: "القتلى", events: "نتائج الأحداث", kvk: "نقاط KvK", overall: "الإجمالي", day: "اليوم {n}", none: "لا توجد بيانات لهذا الشخص بعد.", close: "إغلاق", loading: "جارٍ التحميل…", pair: "المملكتان" },
  ko: { gearLeg: "영웅 장비: 강화 레벨, + 뒤는 마스터리 제작 레벨. 빨강 = 레드 장비, 금색 = 신화 장비. ⚙️ = 전용 장비 레벨.", basics: "기본", power: "전투력", tc: "도시센터", kills: "처치", troops: "병종 (보병·기병·궁병)", migrant: "이주 점수", mystic: "신비한 시련", coords: "도시", heroes: "프로필의 영웅", ranks: "왕국 순위", gear: "영주 장비", gearHidden: "플레이어가 숨겼어.", hist: "우리와 함께", first: "처음 본 날", firstB: "이전부터 있었음, 기준일", left: "떠남", names: "이름", trend: "전투력", ktrend: "처치", events: "이벤트 결과", kvk: "KvK 점수", overall: "전체", day: "{n}일차", none: "아직 이 사람의 데이터가 없어.", close: "닫기", loading: "불러오는 중…", pair: "두 왕국" },
};
/* kingdom boards by the game's board number (English comes from the source itself) */
const BOARD = {
  zh: { 5: "城鎮中心等級", 6: "叛軍討伐", 21: "角鬥賽場", 22: "生命森林", 23: "水晶礦洞", 24: "知識樞紐", 25: "熔岩要塞", 26: "輝光尖塔", 3: "領主戰力", 4: "擊殺", 7: "單一英雄戰力", 8: "英雄總戰力", 9: "部隊實力", 10: "建築戰力", 11: "研究", 12: "英雄（不含裝備）", 13: "英雄裝備", 14: "領主裝備", 15: "領主寶石", 16: "寵物", 18: "島嶼繁榮度", 19: "遷城分數", 20: "秘境試煉", 29: "大師" },
  pt: { 5: "Nível do Centro da Cidade", 6: "Conquista Rebelde", 21: "Coliseu", 22: "Floresta da Vida", 23: "Caverna de Cristal", 24: "Nexo do Conhecimento", 25: "Forte Derretido", 26: "Pináculo Radiante", 3: "Poder", 4: "Abates", 7: "Herói mais forte", 8: "Total de heróis", 9: "Poder das tropas", 10: "Construções", 11: "Pesquisa", 12: "Heróis sem equipamento", 13: "Equipamento do Herói", 14: "Equipamento do Chefe", 15: "Amuleto do Governador", 16: "Mascotes", 18: "Prosperidade da ilha", 19: "Pontuação de Migração", 20: "Prova Mística", 29: "Mestres" },
  ar: { 5: "مستوى مركز البلدة", 6: "غزو المتمردين", 21: "الكولوسيوم", 22: "غابة الحياة", 23: "كهف الكريستال", 24: "مركز المعرفة", 25: "الحصن المصهور", 26: "برج الإشعاع", 3: "القوة الكلية", 4: "القتلى", 7: "أقوى بطل", 8: "مجموع الأبطال", 9: "قوة القوات", 10: "المباني", 11: "البحث", 12: "الأبطال بلا عتاد", 13: "عتاد البطل", 14: "عتاد الحاكم", 15: "تميمة الحاكم", 16: "الحيوانات الأليفة", 18: "ازدهار الجزيرة", 19: "نقاط الهجرة", 20: "الاختبارات الغامضة", 29: "المعلّمون" },
  ko: { 5: "도시 센터 레벨", 6: "반군 토벌", 21: "결투장", 22: "생명의 숲", 23: "수정 광산", 24: "지식의 전당", 25: "용암 요새", 26: "빛나는 첨탑", 3: "전투력", 4: "처치", 7: "단일 영웅 전투력", 8: "영웅 총 전투력", 9: "부대 전투력", 10: "건물 전투력", 11: "연구", 12: "영웅 (장비 제외)", 13: "영웅 장비", 14: "영주 장비", 15: "영주 보석", 16: "펫", 18: "섬 번영도", 19: "이주 점수", 20: "신비한 시련", 29: "마스터" },
};
const tr = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace("{" + a + "}", b), (T[OFFICER.lang] || T.en)[k] ?? T.en[k] ?? k);
const big = (n) => n == null || n === "" ? "–" : Math.abs(n) >= 1e9 ? (n / 1e9).toFixed(2) + "B" : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1) + "M" : Math.abs(n) >= 1e4 ? (n / 1e3).toFixed(1) + "K" : Number(n).toLocaleString("en-US");
const day = (s) => { const d = typeof s === "number" ? new Date(s < 1e11 ? s * 1000 : s) : new Date(s); return isNaN(d) ? String(s || "") : d.toISOString().slice(0, 10); };
const hid = (n) => String(n || "").toLowerCase().replace(/[^a-z]/g, "");

const SLOT = { helmet: "🪖", gloves: "🧤", chest: "🦺", breastplate: "🦺", armor: "🦺", boots: "🥾", shoes: "🥾" };
const finders = [];
OFFICER.cardFrom = (fn) => { finders.push(fn); };
const find = (id) => { for (const f of finders) { try { const m = f(id); if (m) return m; } catch (e) {} } return null; };

/* extra files, read once and only when a card is opened */
let EXTRA = null;
const extra = () => EXTRA || (EXTRA = (async () => {
  const get = async (u) => { try { return await OfficerData.fetchJson(u); } catch (e) { return null; } };
  const [w1, w2, sc] = await Promise.all([OFFICER.can("watch") ? get("data/watch-x7k2p9.json") : null, OFFICER.can("watch") ? get("data/watch-n2-x7k2p9.json") : null, get("data/scores-x7k2p9.json")]);
  return { watch: [w1, w2].filter(Boolean), scores: sc };
})());

const row = (k, v) => v == null || v === "" ? "" : `<div class="mc-kv"><span>${esc(k)}</span><b>${v}</b></div>`;
const sec = (title, body) => body ? `<section><h3>${esc(title)}</h3>${body}</section>` : "";

function spark(pts) {   // pts = [[date, value], …] → a small line with the first and the last value
  const p = (pts || []).filter((x) => x && x[1] != null);
  if (p.length < 2) return p.length ? `<b>${big(p[0][1])}</b>` : "";
  const vs = p.map((x) => +x[1]), lo = Math.min(...vs), hi = Math.max(...vs), W = 300, H = 44, sp = hi - lo || 1;
  const xy = vs.map((v, i) => `${(i / (vs.length - 1) * W).toFixed(1)},${(H - 4 - (v - lo) / sp * (H - 8)).toFixed(1)}`).join(" ");
  const d = vs[vs.length - 1] - vs[0];
  return `<div class="mc-sp"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${xy}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
    <div class="mc-spl"><span>${esc(day(p[0][0]))} · ${big(vs[0])}</span><span><b>${big(vs[vs.length - 1])}</b> <i class="${d < 0 ? "dn" : "up"}">${d < 0 ? "−" : "+"}${big(Math.abs(d))}</i></span></div></div>`;
}

function basics(m) {
  const pl = (m.raw && m.raw.player) || {}, tp = OFFICER.troopText(m);
  const b = `<div class="mc-grid">${row(tr("power"), (m.power ?? pl.power) != null ? big(m.power ?? pl.power) : "")}${row(tr("tc"), (m.tc ?? pl.town_center_level) != null ? esc(OFFICER.tcText(m.tc ?? pl.town_center_level)) : "")}${row(tr("kills"), (m.kills ?? pl.kills) != null ? big(m.kills ?? pl.kills) : "")}${row("VIP", esc(m.vip ?? pl.vip ?? ""))}${row(tr("migrant"), OFFICER.migrantOf(m) ? big(OFFICER.migrantOf(m)) : "")}${row(tr("mystic"), m.mystic ?? (m.raw && m.raw.ranks && m.raw.ranks.mystic_trial) ?? "")}${row(tr("coords"), (m.x ?? pl.x) != null ? `${esc(m.x ?? pl.x)}, ${esc(m.y ?? pl.y)}` : "")}</div>${tp ? `<div class="mc-line"><span>${esc(tr("troops"))}</span> <b>${esc(tp)}</b></div>` : ""}`;
  return /mc-kv|mc-line/.test(b) ? sec(tr("basics"), b) : "";
}
function heroes(m) {
  const h = m.raw && m.raw.heroes; if (!Array.isArray(h) || !h.length) return "";
  const HZH = (window.KvkIntel && window.KvkIntel.HZH) || {};
  const one = (x) => {
    const k = hid(x.name), src = HZH[k] ? `figures/heroes/hero_${k}.webp` : (x.icon || "");
    const gl = Array.isArray(x.gear) ? x.gear.filter(Boolean).map((g) => `<i class="mc-g${g.red ? " red" : g.quality_key === "mythic" ? " myth" : ""}" title="${esc(g.name || g.slot || "")}">${SLOT[String(g.slot || "").toLowerCase()] || "▫️"} ${esc(g.enhancement_level ?? g.gear_level ?? "?")}${g.refine_level ? `<b>+${esc(g.refine_level)}</b>` : ""}</i>`) : [];
    return `<div class="mc-h">${src ? `<img src="${esc(src)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : `<span class="mc-noimg"></span>`}<b><bdi>${esc(OFFICER.lang === "zh" && HZH[k] ? HZH[k] : x.name || "?")}</bdi></b>
      <small>Lv${esc(x.level ?? "?")} · ★${esc(x.stars ?? x.star ?? "?")}</small>${x.exclusive_gear_level ? `<small>⚙️ ${esc(x.exclusive_gear_level)}</small>` : ""}${gl.length ? `<div class="mc-gs">${gl.join("")}</div>` : ""}</div>`;
  };
  return sec(tr("heroes"), `<div class="mc-hs">${[...h].sort((a, b) => (a.position ?? 9) - (b.position ?? 9)).map(one).join("")}</div>${h.some((x) => Array.isArray(x.gear) && x.gear.length) ? `<div class="muted mc-leg">${esc(tr("gearLeg"))}</div>` : ""}`);
}
function ranks(m) {
  const lb = m.raw && m.raw.ranks && m.raw.ranks.leaderboards; if (!Array.isArray(lb) || !lb.length) return "";
  const B = BOARD[OFFICER.lang] || {};
  return sec(tr("ranks"), `<table class="mc-t">${lb.map((x) => `<tr><td>${esc(B[x.rank_type] || x.name || "")}</td><td class="num">${esc(x.value_label ?? big(x.value))}</td><td class="num">${x.kingdom_rank ? "#" + esc(x.kingdom_rank) : esc(x.kingdom_rank_label || "")}</td></tr>`).join("")}</table>`);
}
/* 💪 power by part, for every member (the source's /players/{id}/stats since 2026-12-18): value and kingdom rank, as fetched — the boards below only have a kingdom's top 100 */
const PARTS = [["troop_power", 9], ["building_power", 10], ["research_power", 11], ["hero_power", 12], ["hero_gear_power", 13], ["hero_total_power", 8], ["governor_gear_power", 14], ["governor_charm_power", 15], ["pet_power", 16], ["master_power", 29]];
const PART_T = { en: "Power by part", zh: "各項戰力", pt: "Poder por parte", ar: "القوة حسب الجزء", ko: "항목별 전투력" };
function parts(m) {
  const st = m.raw && m.raw.stats; if (!st) return "";
  const B = BOARD[OFFICER.lang] || {}, EN = { 9: "Troop power", 10: "Buildings", 11: "Research", 12: "Heroes (without gear)", 13: "Hero Gear", 8: "Hero total", 14: "Governor Gear", 15: "Governor Charms", 16: "Pets", 29: "Masters" };
  const rows = PARTS.filter(([k]) => st[k] && st[k].value != null).map(([k, n]) => `<tr><td>${esc(B[n] || EN[n])}</td><td class="num">${big(st[k].value)}</td><td class="num">${st[k].rank ? "#" + esc(st[k].rank) : ""}</td></tr>`).join("");
  return rows ? sec(PART_T[OFFICER.lang] || PART_T.en, `<table class="mc-t">${rows}</table>`) : "";
}
function gear(m) {
  const g = m.raw && m.raw.gov_gear; if (!g) return "";
  if (g.hidden) return sec(tr("gear"), `<div class="muted">${esc(tr("gearHidden"))}</div>`);
  const it = Array.isArray(g.items) ? g.items : []; if (!it.length) return "";
  /* each piece as fetched: its colour (the source's tier word: Green / Blue / Purple / Gold, "Purple T1" …) as a coloured square, ★ stars, + strength level.
     2026-12-18: the fields this line read before (level_label, quality_label) do not exist, so the section was empty. The piece's name is the source's English one — no table of ours has it. */
  const COL = { green: "🟩", blue: "🟦", purple: "🟪", gold: "🟨", red: "🟥", grey: "⬜", gray: "⬜", white: "⬜" };
  const val = (x) => { const tw = String(x.tier ?? x.quality ?? "").trim(), c = tw.split(/\s+/)[0].toLowerCase(), rest = COL[c] ? tw.split(/\s+/).slice(1).join(" ") : tw;
    return [[COL[c] || "", esc(rest)].filter(Boolean).join(" "), x.star != null && +x.star > 0 ? "★" + esc(x.star) : "", x.strength_level != null ? "+" + esc(x.strength_level) : ""].filter(Boolean).join(" · "); };
  const rows = it.map((x) => row(x.name || x.slot || "", val(x))).join("");
  return rows ? sec(tr("gear"), `<div class="mc-grid">${rows}</div>`) : "";
}
function history(id, X) {
  const h = X.watch.map((w) => w.members && w.members[id]).find(Boolean); if (!h) return "";
  const nm = (h.names || []).length > 1 ? (h.names || []).map(([d, n]) => `<bdi>${esc(n)}</bdi> <span class="muted">${esc(d)}</span>`).join(" → ") : "";
  return sec(tr("hist"), `<div class="mc-line"><span>${esc(tr(h.before ? "firstB" : "first"))}</span> <b>${esc(h.firstSeen || "")}</b>${h.leftOn ? ` · <span>${esc(tr("left"))}</span> <b>${esc(h.leftOn)}</b>` : ""}</div>
    ${nm ? `<div class="mc-line"><span>${esc(tr("names"))}</span> ${nm}</div>` : ""}
    ${(h.power || []).length ? `<div class="mc-line"><span>${esc(tr("trend"))}</span></div>${spark(h.power)}` : ""}
    ${(h.kills || []).length > 1 ? `<div class="mc-line"><span>${esc(tr("ktrend"))}</span></div>${spark(h.kills)}` : ""}`);
}
function results(id, X) {
  const S = X.scores; if (!S) return "";
  const hit = [];
  for (const e of S.events || []) for (const b of e.boards || []) { const r = (b.rows || []).find((x) => String(x[2]) === String(id)); if (r) hit.push(`<tr><td>${esc(e.name || "")}${(e.boards || []).length > 1 ? ` <span class="muted">${esc(b.name || "")}</span>` : ""}<div class="muted">${esc(day(e.begin))}</div></td><td class="num">#${esc(r[0])}</td><td class="num">${big(r[1])}</td></tr>`); }
  let kv = "";
  const P = S.kvk && S.kvk.players;
  if (P) {
    const rowsK = ["overall", "day_1", "day_2", "day_3", "day_4", "day_5"].map((ph) => { const r = (P[ph] || []).find((x) => String(x[2]) === String(id)); return r ? `<tr><td>${esc(ph === "overall" ? tr("overall") : tr("day", { n: ph.slice(4) }))}</td><td class="num">#${esc(r[0])}${r[1] ? ` <span class="muted">(${esc(tr("pair"))} #${esc(r[1])})</span>` : ""}</td><td class="num">${big(r[6])}</td></tr>` : ""; }).join("");
    if (rowsK) kv = sec(tr("kvk"), `<table class="mc-t">${rowsK}</table>`);
  }
  return kv + (hit.length ? sec(tr("events"), `<table class="mc-t">${hit.join("")}</table>`) : "");
}

/* everyone we have fetched anywhere (Sherry 2026-12-07: "連那種有被我們抓到的人都做"): read once, only when a name outside the
   open tab's own table is tapped. The fullest record wins: ⚡ opponents now → roster → 🔭 scout → daily snapshot → board rows. */
let PEOPLE = null;
const people = () => PEOPLE || (PEOPLE = (async () => {
  const get = async (u) => { try { return await OfficerData.fetchJson(u); } catch (e) { return null; } };
  const dayStr = (d) => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
  const firstOf = async (dir) => { for (const d of [0, 1, 2]) { const x = await get(`${dir}/${dayStr(d)}-x7k2p9.json`); if (x) return x; } return null; };
  const rk = OFFICER.can("ranking"), ak = OFFICER.can("attack");
  const [opp, r1, r2, sc, snap, X] = await Promise.all([ak ? firstOf("data/opp") : null, rk ? get("data/roster-x7k2p9.json") : null, rk ? get("data/n2-roster-x7k2p9.json") : null, ak ? get("data/scout-x7k2p9.json") : null, ak ? firstOf("data/mp-history") : null, extra()]);
  const P = {}, put = (id, m) => { id = String(id); if (!P[id]) P[id] = m; };
  const rec = (id, r) => { const pl = r.player || {}; return { id, name: pl.nick_name || "", kid: r.kid ?? pl.kid, raw: { player: pl, ranks: r.ranks || null, heroes: r.heroes || null, troops: r.troops || null, gov_gear: r.gov_gear || null } }; };
  for (const [id, r] of Object.entries((opp && opp.players) || {})) if (r && r.player) put(id, rec(id, r));
  for (const r of [r1, r2]) for (const m of (r && r.members) || []) put(m.id, { ...m, alliance: m.allianceNow || (r.alliance && r.alliance.tag) || "" });
  for (const [kid, k] of Object.entries((sc && sc.kingdoms) || {})) for (const p of k.players || []) put(p.id, { ...p, kid: Number(kid) });
  for (const [id, r] of Object.entries((snap && snap.players) || {})) if (r && r.player) put(id, rec(id, r));
  const B = {};   // people who are only a row on a kingdom board: their boards become the card's rank list
  for (const [key, bd] of Object.entries((snap && snap.boards) || {})) for (const x of bd.rows || []) { const id = String(x.governor_id); if (P[id]) continue; const m = B[id] = B[id] || { id, name: x.nick_name || "", alliance: x.alliance_abbr || "", kid: Number(key.split(":")[0]), raw: { ranks: { leaderboards: [] } } }; m.raw.ranks.leaderboards.push({ name: bd.name || key.split(":")[1], value: x.score, kingdom_rank: x.rank }); }
  for (const [id, m] of Object.entries(B)) put(id, m);
  const S = X && X.scores;   // last: only a name on an event or KvK board
  for (const e of (S && S.events) || []) for (const b of e.boards || []) for (const x of b.rows || []) put(x[2], { id: String(x[2]), name: x[3] || "", alliance: x[4] || "", kid: x[5] });
  for (const rows of Object.values((S && S.kvk && S.kvk.players) || {})) for (const x of rows || []) put(x[2], { id: String(x[2]), name: x[3] || "", alliance: x[5] || "", kid: x[4] });
  return P;
})());

let box = null, openId = null, seq = 0;
function shell() {
  if (box) return box;
  box = document.createElement("div"); box.className = "modal"; box.id = "mcard"; box.hidden = true;
  box.innerHTML = `<div class="card" role="dialog" aria-modal="true"></div>`;
  document.body.appendChild(box);
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("[data-mc-x]")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && box && !box.hidden) close(); });
  return box;
}
function close() { if (box) box.hidden = true; openId = null; }
function draw(m, X) {
  const pl = (m.raw && m.raw.player) || {}, al = m.allianceNow || m.alliance || (pl.alliance && pl.alliance.abbr) || "", kid = m.kid ?? pl.kid;
  const body = basics(m) + heroes(m) + gear(m) + (X ? results(m.id, X) + history(String(m.id), X) : `<div class="muted mc-wait">${esc(tr("loading"))}</div>`) + parts(m) + ranks(m);
  shell().firstElementChild.innerHTML = `<div class="mc-top"><div><h2><bdi>${esc(m.name || "")}</bdi></h2><div class="muted">${al ? `[${esc(al)}] ` : ""}${m.rank ? esc(m.rank) + " · " : ""}${kid ? "#" + esc(kid) + " · " : ""}ID ${esc(m.id)}</div></div><button type="button" class="btn mini" data-mc-x="1" aria-label="${esc(tr("close"))}">✕</button></div>${body || `<div class="muted">${esc(tr("none"))}</div>`}`;
}
OFFICER.card = async (m) => {
  if (!m || m.id == null) return;
  const tok = ++seq; openId = String(m.id); draw(m, null); shell().hidden = false; shell().scrollTop = 0;
  const X = await extra(); if (tok === seq && openId === String(m.id)) draw(m, X);
};
/* a tap on a name: before the row's own click (ticking) sees it */
document.addEventListener("click", (e) => {
  const el = e.target.closest && e.target.closest("[data-card]"); if (!el) return;
  const id = el.dataset.card, m = find(id);
  e.preventDefault(); e.stopPropagation();
  if (m && m.raw) { OFFICER.card(m); return; }
  const stub = m || { id, name: el.textContent.trim() };
  OFFICER.card(stub);   // opens at once; the fuller record replaces it when the files are read
  people().then((P) => { const f = P[String(id)]; if (f && openId === String(id)) OFFICER.card({ ...stub, ...f, name: f.name || stub.name }); });
}, true);
})();
