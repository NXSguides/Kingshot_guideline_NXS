/* NXS officer page — ✅ Which buff works in which event (a folded card on 📅 Events, under 🗓️ KvK sign-up; Sherry 2026-12-25).
   Our own table of a Korean community chart (Naver Cafe "kingshot1", by TEN; Sherry's screenshot of 2026-11-11) — not tested by us.
   Names are the game's own words (data/terms.js); "Territory buff" and "March speedup" have no official entry there yet.
   A cell: 1 = works, 0 = does not, 2 = works, but not on a rally. No member data. */
(function () {
const $ = (id) => document.getElementById(id), esc = OFFICER.util.esc;
let lang = OFFICER.lang || "en";
const COLS = [{"en": "City Bonus", "zh": "城鎮增益", "pt": "Bônus da Cidade", "ar": "مكافأة المدينة", "ko": "도시 버프"}, {"en": "Deployment capacity", "zh": "出征容量", "pt": "Capacidade de implantação", "ar": "سعة الانتشار", "ko": "출정 수용량"}, {"en": "Pet Skills", "zh": "寵物技能", "pt": "Habilidades dos mascotes", "ar": "مهارات الحيوان الأليف", "ko": "펫 스킬"}, {"en": "Oasis Island", "zh": "綠洲島", "pt": "Ilha Oásis", "ar": "جزيرة الواحة", "ko": "오아시스"}, {"en": "King Skills", "zh": "國王技能", "pt": "Habilidades de Rei", "ar": "مهارات الملك", "ko": "국왕 스킬"}, {"en": "Position perks", "zh": "官職增益", "pt": "Vantagens de posição", "ar": "امتيازات المنصب", "ko": "관직 버프"}, {"en": "Territory buff", "zh": "聯盟領地增益", "pt": "Bônus do Território", "ar": "مكافأة الإقليم", "ko": "영지 버프"}, {"en": "Outpost Bonus", "zh": "據點增益", "pt": "Bônus de Posto Avançado", "ar": "مكافآت المستوطنة", "ko": "거점 버프"}, {"en": "March speedup", "zh": "行軍加速", "pt": "Aceleração de marcha", "ar": "تسريع الزحف", "ko": "행군 가속"}];
const ROWS = [{"n": {"en": "Bear Hunt", "zh": "狩獵巨熊", "pt": "Caça ao Urso", "ar": "صيد الدببة", "ko": "자이언트 베어 사냥"}, "c": "111111012", "reg": 0}, {"n": {"en": "Viking Vengeance", "zh": "維京人的掠奪", "pt": "Vingança Viking", "ar": "انتقام الفايكنغ", "ko": "바이킹의 약탈"}, "c": "111111111", "reg": 0}, {"n": {"en": "Alliance Championship", "zh": "聯盟爭霸賽", "pt": "Campeonato da Aliança", "ar": "بطولة التحالف", "ko": "연맹 챔피언십"}, "c": "111111010", "reg": 1}, {"n": {"en": "Swordland Showdown", "zh": "聖劍爭奪", "pt": "Confronto entre Espadas", "ar": "مواجهة أرض السيوف", "ko": "성검 쟁탈"}, "c": "111111011", "reg": 0}, {"n": {"en": "Eternity's Reach", "zh": "失落的遺跡", "pt": "Alcance da Eternidade", "ar": "وصول الأبدية", "ko": "사라진 유적"}, "c": "111100011", "reg": 0}, {"n": {"en": "Sanctuary Battle", "zh": "遺跡爭奪", "pt": "Batalha do Santuário", "ar": "معركة المأوى", "ko": "유적 쟁탈"}, "c": "111111012", "reg": 0}, {"n": {"en": "Outpost Battle", "zh": "據點爭奪", "pt": "Batalha do Posto Avançado", "ar": "معركة المستوطنة", "ko": "거점 쟁탈"}, "c": "111111012", "reg": 0}, {"n": {"en": "Castle Battle", "zh": "決戰王城", "pt": "Batalha do Castelo", "ar": "معركة القلعة", "ko": "캐슬 전투"}, "c": "111100012", "reg": 0}, {"n": {"en": "Merchant Empire", "zh": "貿易復興", "pt": "Império Mercante", "ar": "إمبراطورية التجارة", "ko": "무역 부흥"}, "c": "111111011", "reg": 0}, {"n": {"en": "Tri-Alliance Clash", "zh": "三盟爭霸", "pt": "Confronto Tri-Aliança", "ar": "صراع التحالف الثلاثي", "ko": "삼대 연맹전"}, "c": "101111011", "reg": 1}];
const T = {
  en: { t: "✅ Which buff works in which event", ev: "Event", yes: "works", no: "does not work", tri: "not on a rally", reg: "* The buffs must be on when you register.", src: "From a Korean community chart (Naver Cafe, by TEN). We have not tested it ourselves." },
  zh: { t: "✅ 哪個增益在哪個活動有效", ev: "活動", yes: "有效", no: "無效", tri: "集結時無效", reg: "* 增益要在報名的時候開著。", src: "整理自韓國社群的對照表（Naver Cafe，TEN 製作）。我們自己沒有測過。" },
  pt: { t: "✅ Qual bônus vale em qual evento", ev: "Evento", yes: "vale", no: "não vale", tri: "não em rally", reg: "* Os bônus precisam estar ativos na hora da inscrição.", src: "De uma tabela da comunidade coreana (Naver Cafe, por TEN). Nós não testamos." },
  ar: { t: "✅ أي تعزيز يعمل في أي فعالية", ev: "الفعالية", yes: "يعمل", no: "لا يعمل", tri: "ليس في الحشد", reg: "* يجب أن تكون التعزيزات مفعّلة عند التسجيل.", src: "من جدول للمجتمع الكوري (Naver Cafe، من إعداد TEN). لم نختبره بأنفسنا." },
  ko: { t: "✅ 어떤 버프가 어떤 이벤트에 적용되나", ev: "이벤트", yes: "적용", no: "미적용", tri: "집결 공격 시 불가", reg: "* 버프는 등록 단계에서 켜져 있어야 해.", src: "한국 커뮤니티 표(네이버 카페, TEN 제작)를 정리한 것. 우리가 직접 테스트하지는 않았어." } };
const t = (k) => (T[lang] || T.en)[k] ?? T.en[k], nm = (o) => o[lang] || o.en;
const CSS = `#bfCard .bf-wrap{overflow-x:auto;margin-top:8px}#bfCard table{border-collapse:collapse;font-size:13px;min-width:720px;width:100%}
#bfCard th,#bfCard td{border:1px solid var(--line,rgba(127,127,127,.3));padding:6px 6px;text-align:center;vertical-align:middle}
#bfCard thead th{font-weight:700;font-size:12.5px}#bfCard tbody th{text-align:start;font-weight:700;white-space:nowrap;position:sticky;inset-inline-start:0;background:var(--panel,#fff)}
#bfCard .y{color:#2f8a4e;font-weight:800}#bfCard .n{color:#c0392b;font-weight:800}#bfCard .w{color:#b7791f;font-weight:700;font-size:12px;line-height:1.25}
#bfCard .bf-leg{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:8px;font-size:12.5px}`;
function draw() {
  const b = $("bfBody"); if (!b) return;
  const cell = (c) => c === "1" ? `<td class="y" title="${esc(t("yes"))}">✓</td>` : c === "0" ? `<td class="n" title="${esc(t("no"))}">✗</td>` : `<td class="w">△<br>${esc(t("tri"))}</td>`;
  b.innerHTML = `<style>${CSS}</style><div class="bf-wrap"><table><thead><tr><th>${esc(t("ev"))}</th>${COLS.map((c) => `<th>${esc(nm(c))}</th>`).join("")}</tr></thead>
    <tbody>${ROWS.map((r) => `<tr><th>${esc(nm(r.n))}${r.reg ? " *" : ""}</th>${r.c.split("").map(cell).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="bf-leg"><span><b class="y">✓</b> ${esc(t("yes"))}</span><span><b class="n">✗</b> ${esc(t("no"))}</span><span><b class="w">△</b> ${esc(t("tri"))}</span></div>
    <div class="muted" style="font-size:12.5px;margin-top:6px">${esc(t("reg"))}</div><div class="muted" style="font-size:12px;margin-top:4px">${esc(t("src"))}</div>`;
}
function mount() {
  const card = $("bfCard"); if (!card || card.dataset.on) return; card.dataset.on = "1";
  card.querySelector("summary").textContent = t("t"); draw();
}
window.BUFFS = { mount, setLang(l) { lang = l; const c = $("bfCard"); if (c) c.querySelector("summary").textContent = t("t"); draw(); } };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
