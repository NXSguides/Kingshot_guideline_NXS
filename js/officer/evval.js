/* NXS officer page — 📊 resource value vs KvK inside each point event of 📅 Events (Sherry 2026-12-24).
   For Strongest Governor, Alliance Brawl, Armament Competition and Officer Project: per day, the free items (no KvK resources),
   the best-value item(s) of that day and the full table: event points, KvK points, value = event ÷ KvK (higher = more worth spending here).
   Points per unit from the Kingshot Optimizer event guides (read 2026-12-24); KvK = the highest Kingdom of Power day. Project doc claude/event-points-vs-kvk-2026-12-24.md.
   Training troops, Intel Missions, caravans, Beasts, Terror rallies, gathering and Hero Roulette count as free (Sherry 2026-12-24). No member data. */
(function () {
const KVK = { tt: 30000, tg: 2000, td: 1000, mi: 40000, wi: 8000, fh: 4000, em: 6000, ms: 60, sm: 3040, se: 1220, sr: 350, at: 15000, ct: 1150, pa: 50, gc: 70, gg: 36, su: 30 };
const NM = {
  su: { en: "Speedups (per min)", zh: "加速（每分鐘）", ko: "가속 (분당)", pt: "Velocidade (por min)", ar: "عناصر التسريع (لكل دقيقة)" },
  tt: { en: "Tempered Truegold", zh: "回火黃金" }, tg: { en: "Truegold", zh: "黃金", ko: "순금", pt: "Adamante", ar: "الذهب الخالص" }, td: { en: "Truegold Dust", zh: "黃金粉" },
  mi: { en: "Mithril", zh: "秘銀", ko: "미스릴", pt: "Mithril", ar: "ميثريل" }, wi: { en: "Widget", zh: "零件", ko: "부속품", pt: "Ferramenta", ar: "جزء" },
  fh: { en: "Forgehammer", zh: "鍛造錘", ko: "제작 망치", pt: "Martelo de Forja", ar: "مطرقة الحدادة" },
  em: { en: "Master Emblem", zh: "大師徽記", ko: "거장 배지", pt: "Emblema Mestre", ar: "شعار المتخصص" },
  ms: { en: "Master's Manuscript", zh: "大師手稿", ko: "거장의 원고", pt: "Manuscrito de Mestre", ar: "مخطوطة المتخصص" },
  sm: { en: "Mythic Hero Shard", zh: "傳說英雄碎片", ko: "레전드 영웅 파편", pt: "Fragmento de Herói Mítico", ar: "شظية بطل خيالي" },
  se: { en: "Epic Hero Shard", zh: "史詩英雄碎片", ko: "에픽 영웅 파편", pt: "Fragmento de Herói Épico", ar: "شظية بطل ملحمي" },
  sr: { en: "Rare Hero Shard", zh: "稀有英雄碎片", ko: "레어 영웅 파편", pt: "Fragmento de Herói Raro", ar: "شظية بطل نادر" },
  at: { en: "Advanced Taming Mark", zh: "高級馴化印記", ko: "고급 훈련 기록", pt: "Marca de Domesticação Avançada", ar: "علامة ترويض متقدمة" },
  ct: { en: "Common Taming Mark", zh: "普通馴化印記", ko: "일반 훈련 기록", pt: "Marca de Domesticação Comum", ar: "علامة ترويض شائعة" },
  pa: { en: "Pet Advancement +1", zh: "寵物突破 +1" },
  gc: { en: "Governor Charm score +1", zh: "領主寶石評分 +1", ko: "영주 보석 점수 +1", pt: "Pontuação do Amuleto do Governador +1", ar: "نقاط تميمة الحاكم +1" },
  gg: { en: "Governor Gear score +1", zh: "領主裝備評分 +1", ko: "영주 장비 점수 +1", pt: "Pontuação do Equipamento do Chefe +1", ar: "نقاط عتاد الحاكم +1" },
  // free items
  tr: { en: "Train troops", zh: "訓練士兵", ko: "병사 훈련", pt: "Treinar tropas", ar: "تدريب القوات" },
  rl: { en: "Hero Roulette", zh: "英雄轉盤", ko: "영웅 룰렛", pt: "Roleta do Herói", ar: "روليت البطل" },
  ga: { en: "Gathering", zh: "採集", ko: "채집", pt: "Coleta", ar: "الجمع" },
  tk: { en: "Caravans (escort / raid)", zh: "商旅（護送、搶車）" },
  te: { en: "Terror rallies", zh: "集結巨獸", ko: "괴수 집결", pt: "Rally de Terror", ar: "حشد الوحش العملاق" },
  be: { en: "Beasts", zh: "擊殺野獸", ko: "야수", pt: "Feras", ar: "الوحوش" },
  in: { en: "Intel Missions", zh: "情報事件", ko: "정보 이벤트", pt: "Missão de Informação", ar: "مهمة المعلومات" },
};
const SG_D = [["tt tg td gc su", ""], ["mi tt wi em fh sm tg se td sr ms su", "rl"], ["at em sm se ct sr gc ms pa", "rl"], ["mi wi fh gc", "tr"], ["mi wi fh tg su", ""], ["gg", "tr"], ["tt at sm tg se ct td sr pa gg su", "ga"]];
const AB_P = { tt: 18750, tg: 1250, td: 625, mi: 18750, wi: 3750, fh: 1875, em: 3600, ms: 36, sm: 1875, se: 750, sr: 210, at: 9370, ct: 680, pa: 30, gc: 45, gg: 22, su: 18 };
const AB_D = [["tt em tg td ms su", "tk ga"], ["tt em sm tg se td sr ms su", "tk in"], ["at ct gc pa", "tk ga"], ["mi wi fh gc", "tk tr in"], ["tt tg td gg su", "tk te be"], ["mi tt at wi fh sm tg se ct td sr gc pa gg su", "tk te be"]];
const day = (items, free, pts) => ({ items: items.split(" ").map((k) => [k, pts ? pts[k] : KVK[k]]), free: free ? free.split(" ") : [] });
const DATA = {
  "strongest-governor": { days: SG_D.map(([a, f]) => day(a, f, null)) },
  "alliance-brawl": { days: AB_D.map(([a, f]) => day(a, f, AB_P)) },
  // two versions: picked by the weekday the run starts on (same rule as the 📋 overview)
  "armament-competition": { ver: { 1: "A", 5: "B" }, v: {
    A: { items: [["tt", 1500], ["em", 200], ["sm", 125], ["tg", 100], ["td", 50], ["se", 50], ["sr", 15], ["gg", 3], ["ms", 2], ["su", 1]], free: [] },
    B: { items: [["mi", 8000], ["wi", 1600], ["tt", 1500], ["fh", 800], ["tg", 100], ["td", 50], ["gg", 3], ["su", 1]], free: [] } } },
  "officer-project": { ver: { 3: "A", 0: "B" }, v: {
    A: { items: [["mi", 60000], ["wi", 12000], ["fh", 6000], ["gc", 70]], free: ["tr"] },
    B: { items: [["wi", 12000], ["fh", 6000], ["sm", 3040], ["se", 1220], ["sr", 350], ["gg", 70]], free: [], warn: "gg" } } },
};
const T = {
  en: { h: "📊 Resource value vs KvK", help: "Value = event points ÷ KvK points. Higher = more worth spending here; 1 = same as KvK.", d: "Day {n}", free: "🆓 Free (no KvK resources)", none: "none",
    best: "⭐ Best value", same: "Every item scores the same as in KvK (1): no loss, use what you have.", it: "Item", ev: "Event", kvk: "KvK", val: "Value",
    vA: "Version A", vB: "Version B", warn: "⚠ Governor Gear 70: as the source site shows it, not yet checked in game.", src: "Source: Kingshot Optimizer event guides (2026-12-24)." },
  zh: { h: "📊 資源比值（對照 KvK）", help: "比值 = 活動分 ÷ KvK 分。越高越值得在這裡花；1 = 跟 KvK 一樣。", d: "第 {n} 天", free: "🆓 免費（不花 KvK 資源）", none: "沒有",
    best: "⭐ 最划算", same: "每樣都跟 KvK 同分（1）：用哪個都不虧，看自己有什麼。", it: "項目", ev: "活動分", kvk: "KvK 分", val: "比值",
    vA: "A 版", vB: "B 版", warn: "⚠ 領主裝備 70 分：照網站寫的，還沒在遊戲裡確認。", src: "來源：Kingshot Optimizer 活動指南（2026-12-24）。" },
  ko: { h: "📊 자원 가치 (KvK 대비)", help: "가치 = 이벤트 점수 ÷ KvK 점수. 높을수록 여기서 쓰는 게 이득이고, 1은 KvK와 같아.", d: "{n}일차", free: "🆓 무료 (KvK 자원 안 씀)", none: "없음",
    best: "⭐ 가장 이득", same: "모든 항목이 KvK와 같은 점수(1): 손해 없음, 가진 걸로 써.", it: "항목", ev: "이벤트", kvk: "KvK", val: "가치",
    vA: "A 버전", vB: "B 버전", warn: "⚠ 영주 장비 70점: 사이트에 나온 대로이며 게임에서 아직 확인 안 됨.", src: "출처: Kingshot Optimizer 이벤트 가이드 (2026-12-24)." },
  pt: { h: "📊 Valor dos recursos vs KvK", help: "Valor = pontos do evento ÷ pontos do KvK. Quanto maior, mais vale gastar aqui; 1 = igual ao KvK.", d: "Dia {n}", free: "🆓 Grátis (sem recursos do KvK)", none: "nenhum",
    best: "⭐ Melhor valor", same: "Todo item pontua igual ao KvK (1): sem perda, use o que tiver.", it: "Item", ev: "Evento", kvk: "KvK", val: "Valor",
    vA: "Versão A", vB: "Versão B", warn: "⚠ Equipamento do Chefe 70: como o site mostra, ainda não conferido no jogo.", src: "Fonte: guias de eventos do Kingshot Optimizer (2026-12-24)." },
  ar: { h: "📊 قيمة الموارد مقارنة بـ KvK", help: "القيمة = نقاط الفعالية ÷ نقاط KvK. كلما زادت كان الإنفاق هنا أفضل؛ 1 = مثل KvK.", d: "اليوم {n}", free: "🆓 مجاني (بدون موارد KvK)", none: "لا يوجد",
    best: "⭐ الأفضل قيمة", same: "كل العناصر بنفس نقاط KvK (1): لا خسارة، استخدم ما لديك.", it: "العنصر", ev: "الفعالية", kvk: "KvK", val: "القيمة",
    vA: "النسخة A", vB: "النسخة B", warn: "⚠ عتاد الحاكم 70: كما يعرضه الموقع، لم يُتحقق منه في اللعبة بعد.", src: "المصدر: أدلة فعاليات Kingshot Optimizer ‏(2026-12-24)." },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = (n) => Number(n).toLocaleString("en-US");
const rnd = (x) => (x >= 1 ? +x.toFixed(2) : x >= 0.1 ? +x.toFixed(2) : +x.toFixed(3));
function panel(d, t, lang) {
  const nm = (k) => (NM[k] && (NM[k][lang] || NM[k].en)) || k;
  const rows = d.items.map(([k, p]) => ({ k, p, q: KVK[k], v: p / KVK[k] })).sort((a, b) => b.v - a.v);
  const max = rows.length ? rows[0].v : 0, min = rows.length ? rows[rows.length - 1].v : 0;
  const best = rows.filter((r) => Math.abs(r.v - max) < 1e-9);
  let h = `<div class="evv-f"><b>${esc(t.free)}:</b> ${d.free.length ? d.free.map((k) => esc(nm(k))).join(lang === "zh" ? "、" : ", ") : esc(t.none)}</div>`;
  h += `<div class="evv-b"><b>${esc(t.best)}:</b> ${!rows.length ? esc(t.none) : max === min ? esc(t.same) : best.map((r) => `${esc(nm(r.k))} (${rnd(r.v)})`).join(lang === "zh" ? "、" : ", ")}</div>`;
  if (rows.length) h += `<table class="evv-t"><thead><tr><th>${esc(t.it)}</th><th>${esc(t.ev)}</th><th>${esc(t.kvk)}</th><th>${esc(t.val)}</th></tr></thead><tbody>${rows.map((r) =>
    `<tr${Math.abs(r.v - max) < 1e-9 && max !== min ? ' class="evv-top"' : ""}><td>${esc(nm(r.k))}${d.warn === r.k ? " ⚠" : ""}</td><td>${num(r.p)}</td><td>${num(r.q)}</td><td class="${r.v > 1 ? "evv-hi" : r.v < 1 ? "evv-lo" : ""}">${rnd(r.v)}</td></tr>`).join("")}</tbody></table>`;
  if (d.warn) h += `<div class="muted evv-n">${esc(t.warn)}</div>`;
  return h;
}
/* r = one run of the 📋 overview: { k, st (UTC ms), days }; today = UTC day start ms. Returns "" for events without data. */
function html(r, today, lang) {
  const D = DATA[r && r.k]; if (!D) return "";
  const t = T[lang] || T.en, DAYMS = 86400000;
  let body = "";
  if (D.days) {
    const n = Math.min(D.days.length, r.days || D.days.length);
    let cur = Math.floor((today - r.st) / DAYMS); if (!(cur >= 0 && cur < n)) cur = 0;
    body = `<div class="evv-tabs">${Array.from({ length: n }, (_, i) => `<button type="button" class="btn small${i === cur ? " primary" : ""}" data-evvd="${i}">${esc(t.d.replace("{n}", i + 1))}</button>`).join("")}</div>`
      + Array.from({ length: n }, (_, i) => `<div class="evv-p" data-evvp="${i}"${i === cur ? "" : " hidden"}>${panel(D.days[i], t, lang)}</div>`).join("");
  } else {
    const v = D.ver[new Date(r.st).getUTCDay()];
    const list = v ? [v] : ["A", "B"];
    body = list.map((x) => `${list.length > 1 || v ? `<div class="evv-v">${esc(t["v" + x])}</div>` : ""}${panel(D.v[x], t, lang)}`).join("");
  }
  return `<details class="ov-val"><summary>${esc(t.h)}</summary><div class="muted evv-n">${esc(t.help)}</div>${body}<div class="muted evv-n">${esc(t.src)}</div></details>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-evvd]"); if (!b) return;
  const box = b.closest(".ov-val"); if (!box) return;
  box.querySelectorAll("[data-evvd]").forEach((x) => x.classList.toggle("primary", x === b));
  box.querySelectorAll("[data-evvp]").forEach((p) => { p.hidden = p.dataset.evvp !== b.dataset.evvd; });
});
window.EVVAL = { html, DATA };
})();
