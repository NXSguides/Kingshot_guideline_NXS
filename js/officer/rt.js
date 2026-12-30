/* NXS officer page — ⏱️ Rally timing (Sherry 2026-12-30: "a tool that records and at once works out when to start … a small window on the
   officer page, with double rally, triple rally, counter-rally, counter double rally, then fill in who has how many seconds of march").
   A small window opened by the ⏱️ button in the top row (every tab). It only does the arithmetic and shows a countdown — nothing is pressed
   in the game. Start = hit time − rally time − own march time. Counter modes: their hit = the moment "Set now" was tapped + their rally
   countdown + their march time; ours = theirs + the gap. Names and times stay on this device (localStorage "nxs-rt-v1"); nothing is sent anywhere.
   The copy text is always English (it is meant for the game chat). */
(function () {
const $ = (id) => document.getElementById(id), esc = OFFICER.util.esc;
let lang = OFFICER.lang || "en";
const T = {
  en: { t: "Rally timing", d2: "Double rally", d3: "Triple rally", c1: "Counter-rally", c2: "Counter double rally",
    clock: "Game clock (UTC)", fix: "Different from the small clock on the game's rally screen? Tap − or + until both show the same second.",
    rally: "Rally time (min)", who: "Leader", march: "March (s)", hit: "Hit time (UTC)", soon: "Soonest",
    eCd: "Their rally countdown (m:ss)", eM: "Their march (s)", set: "Set now", eHint: "Type what their rally shows, then tap Set now at once. Already marching: countdown 0, march = seconds left.",
    gap: "Land after them (s)", eHit: "They hit at", weHit: "we hit at", out: "Press Deploy at", inT: "in", now: "NOW", late: "too late", ifNow: "start now → lands {n} s after them", ago: "passed",
    need: "Fill in the march times and the hit time.", needE: "Fill in their countdown and march time, then tap Set now.",
    copy: "Copy for the game chat", copied: "Copied", keep: "Names and times stay on this device.", close: "Close", tip: "Rally timing" },
  zh: { t: "集結時間計算", d2: "雙集結", d3: "三集結", c1: "反集結", c2: "反雙集結",
    clock: "遊戲時間（UTC）", fix: "跟遊戲集結畫面的小時鐘不一樣？按 − 或 +，調到兩邊同一秒。",
    rally: "集結時間（分鐘）", who: "隊長", march: "行軍（秒）", hit: "打到的時間（UTC）", soon: "最快",
    eCd: "對方集結倒數（分:秒）", eM: "對方行軍（秒）", set: "現在開始算", eHint: "照對方集結畫面填，填完馬上按「現在開始算」。對方已經出發：倒數填 0，行軍填剩下的秒數。",
    gap: "比對方晚幾秒打到", eHit: "對方打到", weHit: "我們打到", out: "按出征的時間", inT: "還有", now: "現在", late: "來不及", ifNow: "現在開 → 比對方晚 {n} 秒打到", ago: "已過",
    need: "請填行軍時間和打到的時間。", needE: "請填對方的倒數和行軍時間，再按「現在開始算」。",
    copy: "複製給遊戲聊天", copied: "已複製", keep: "名字和時間只留在這台裝置上。", close: "關閉", tip: "集結時間計算" },
  pt: { t: "Tempo dos rallies", d2: "Rally duplo", d3: "Rally triplo", c1: "Contra-rally", c2: "Contra-rally duplo",
    clock: "Relógio do jogo (UTC)", fix: "Diferente do reloginho da tela de rally do jogo? Toque em − ou + até os dois mostrarem o mesmo segundo.",
    rally: "Tempo de rally (min)", who: "Capitão", march: "Marcha (s)", hit: "Hora do impacto (UTC)", soon: "O mais cedo",
    eCd: "Contagem do rally deles (m:ss)", eM: "Marcha deles (s)", set: "Marcar agora", eHint: "Digite o que o rally deles mostra e toque em Marcar agora na hora. Já em marcha: contagem 0, marcha = segundos restantes.",
    gap: "Chegar depois deles (s)", eHit: "Eles chegam às", weHit: "nós chegamos às", out: "Toque em Enviar às", inT: "em", now: "AGORA", late: "tarde demais", ifNow: "abrir agora → chega {n} s depois deles", ago: "passou",
    need: "Preencha os tempos de marcha e a hora do impacto.", needE: "Preencha a contagem e a marcha deles e toque em Marcar agora.",
    copy: "Copiar para o chat do jogo", copied: "Copiado", keep: "Nomes e tempos ficam só neste aparelho.", close: "Fechar", tip: "Tempo dos rallies" },
  ar: { t: "توقيت الحشود", d2: "حشد مزدوج", d3: "حشد ثلاثي", c1: "حشد مضاد", c2: "حشد مضاد مزدوج",
    clock: "ساعة اللعبة (UTC)", fix: "تختلف عن الساعة الصغيرة في شاشة الحشد داخل اللعبة؟ اضغط − أو + حتى تتطابق الثانية.",
    rally: "مدة الحشد (دقيقة)", who: "قائد الحشد", march: "الزحف (ث)", hit: "وقت الضربة (UTC)", soon: "الأقرب",
    eCd: "عدّاد حشدهم (د:ث)", eM: "زحفهم (ث)", set: "ابدأ الآن", eHint: "اكتب ما يظهر في حشدهم ثم اضغط «ابدأ الآن» فورًا. إن كانوا في الطريق: العدّاد 0 والزحف = الثواني المتبقية.",
    gap: "الوصول بعدهم (ث)", eHit: "يضربون في", weHit: "نضرب في", out: "اضغط الانطلاق في", inT: "بعد", now: "الآن", late: "فات الوقت", ifNow: "إن بدأت الآن ← تصل بعدهم بـ {n} ث", ago: "مضى",
    need: "أدخل أوقات الزحف ووقت الضربة.", needE: "أدخل عدّادهم وزحفهم ثم اضغط «ابدأ الآن».",
    copy: "نسخ لدردشة اللعبة", copied: "تم النسخ", keep: "الأسماء والأوقات تبقى على هذا الجهاز فقط.", close: "إغلاق", tip: "توقيت الحشود" },
  ko: { t: "집결 시간 계산", d2: "2중 집결", d3: "3중 집결", c1: "반격 집결", c2: "2중 반격 집결",
    clock: "게임 시계 (UTC)", fix: "게임 집결 화면의 작은 시계와 다른가요? − 또는 +를 눌러 같은 초로 맞추세요.",
    rally: "집결 시간 (분)", who: "대장", march: "행군 (초)", hit: "도착 시각 (UTC)", soon: "가장 빨리",
    eCd: "상대 집결 카운트다운 (분:초)", eM: "상대 행군 (초)", set: "지금 시작", eHint: "상대 집결 화면에 보이는 대로 입력하고 바로 '지금 시작'을 누르세요. 이미 행군 중이면 카운트다운 0, 행군 = 남은 초.",
    gap: "상대보다 늦게 도착 (초)", eHit: "상대 도착", weHit: "우리 도착", out: "출정 누르는 시각", inT: "남은 시간", now: "지금", late: "늦음", ifNow: "지금 열면 → 상대보다 {n}초 뒤 도착", ago: "지남",
    need: "행군 시간과 도착 시각을 입력하세요.", needE: "상대 카운트다운과 행군 시간을 입력하고 '지금 시작'을 누르세요.",
    copy: "게임 채팅용 복사", copied: "복사됨", keep: "이름과 시간은 이 기기에만 저장됩니다.", close: "닫기", tip: "집결 시간 계산" } };
const t = (k) => (T[lang] || T.en)[k] ?? T.en[k];
const MODES = { d2: 2, d3: 3, c1: 1, c2: 2 }, KEY = "nxs-rt-v1";
let S = { mode: "d2", rally: 5, rows: [], hit: "", fix: 0, eCd: "", eM: "", eAt: 0, gap: 2 };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
if (!MODES[S.mode]) S.mode = "d2";
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const now = () => Date.now() + (+S.fix || 0) * 1000;
const p2 = (n) => String(n).padStart(2, "0");
const hms = (ms) => { const d = new Date(ms); return `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}`; };
const dur = (s) => { s = Math.max(0, Math.round(s)); return s >= 3600 ? `${Math.floor(s / 3600)}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}` : `${Math.floor(s / 60)}:${p2(s % 60)}`; };
/* "42", "1:05" → seconds; "" or nonsense → NaN */
const secs = (v) => { v = String(v ?? "").trim(); if (!v) return NaN; const m = v.split(/[:：.]/).map(Number); if (m.some((x) => isNaN(x) || x < 0)) return NaN; return m.length === 1 ? m[0] : m.length === 2 ? m[0] * 60 + m[1] : m[0] * 3600 + m[1] * 60 + m[2]; };
/* "12:30:45" or "123045" (UTC) → the next time that clock time comes, in ms */
function hitMs(v) {
  v = String(v || "").trim(); let m = v.match(/^(\d{1,2})[:：.](\d{1,2})(?:[:：.](\d{1,2}))?$/) || v.match(/^(\d{2})(\d{2})(\d{2})?$/); if (!m) return NaN;
  const h = +m[1], mi = +m[2], s = +(m[3] || 0); if (h > 23 || mi > 59 || s > 59) return NaN;
  const n = now(), d = new Date(n); d.setUTCHours(h, mi, s, 0); let x = d.getTime();
  if (x < n - 12 * 3600000) x += 86400000; else if (x > n + 12 * 3600000) x -= 86400000;   // the nearest such time: one typed just after midnight UTC still means today
  return x;
}
const rows = () => { const n = MODES[S.mode]; while (S.rows.length < n) S.rows.push({ n: "", m: "" }); return S.rows.slice(0, n); };
const counter = () => S.mode[0] === "c";
/* → { hit, eHit, list: [{ n, m, start }] } or { err } */
function plan() {
  const rally = (+S.rally || 0) * 60, rs = rows().map((r) => ({ n: (r.n || "").trim(), m: secs(r.m) }));
  let hit, eHit = 0;
  if (counter()) {
    const cd = secs(S.eCd), em = secs(S.eM); if (isNaN(cd) || isNaN(em) || !S.eAt) return { err: t("needE") };
    eHit = S.eAt + (cd + em) * 1000; hit = eHit + (+S.gap || 0) * 1000;
  } else hit = hitMs(S.hit);
  if (isNaN(hit) || rs.some((r) => isNaN(r.m)) || !rally) return { err: t("need") };
  return { hit, eHit, list: rs.map((r, i) => ({ n: r.n || String.fromCharCode(65 + i), m: r.m, start: hit - (rally + r.m) * 1000 })).sort((a, b) => a.start - b.start) };
}
const EN_MODE = { d2: "Double rally", d3: "Triple rally", c1: "Counter-rally", c2: "Counter double rally" };
function copyText(p) {
  const head = counter() ? `${EN_MODE[S.mode]}: they hit ${hms(p.eHit)}, we hit ${hms(p.hit)} UTC` : `${EN_MODE[S.mode]}: hit ${hms(p.hit)} UTC`;
  return [head + ` (rally ${+S.rally} min)`, ...p.list.map((r) => `${r.n} (march ${r.m}s): start ${hms(r.start)}`)].join("\n");
}
const CSS = `#rtDlg{width:min(94vw,520px);max-height:92vh;padding:14px;border:1px solid var(--line,rgba(127,127,127,.35));border-radius:14px;background:var(--panel,#fff);color:inherit;box-sizing:border-box}
#rtDlg::backdrop{background:rgba(0,0,0,.55)}#rtDlg h2{margin:0;font-size:18px}#rtDlg .rt-h{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}
#rtDlg .rt-modes{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}#rtDlg .rt-modes .btn{min-height:40px;white-space:normal}
#rtDlg .rt-modes .btn.on{border-width:2px;font-weight:700;border-color:var(--accent,#b3541e)}
#rtDlg .rt-clock{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px}#rtDlg .rt-clock b{font-size:22px;font-variant-numeric:tabular-nums}
#rtDlg .rt-clock .btn{min-width:40px;height:36px;padding:0}#rtDlg .rt-note{font-size:12px;opacity:.75;margin-bottom:10px}
#rtDlg .rt-grid{display:grid;grid-template-columns:1fr 96px;gap:6px 8px;align-items:center;margin-bottom:10px}#rtDlg .rt-grid .rt-lbl{font-size:12.5px;opacity:.8}
#rtDlg .rt-f{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:flex-end;margin-bottom:10px}#rtDlg .rt-f label{display:flex;flex-direction:column;gap:3px;font-size:12.5px;flex:1 1 120px;min-width:0}
#rtDlg input{font:inherit;font-size:16px;height:40px;padding:0 8px;border:1px solid var(--line,rgba(127,127,127,.4));border-radius:8px;background:transparent;color:inherit;box-sizing:border-box;width:100%;min-width:0}
#rtDlg .rt-f .btn{height:40px}#rtDlg .rt-out{border-top:1px solid var(--line,rgba(127,127,127,.3));padding-top:10px}
#rtDlg .rt-row{display:flex;align-items:baseline;gap:8px;padding:6px 0;flex-wrap:wrap}#rtDlg .rt-row .rt-n{flex:1 1 90px;min-width:0;font-weight:700;overflow-wrap:anywhere}
#rtDlg .rt-row .rt-s{font-size:20px;font-weight:800;font-variant-numeric:tabular-nums}#rtDlg .rt-row .rt-c{min-width:88px;text-align:end;font-variant-numeric:tabular-nums}#rtDlg .rt-row.bad .rt-c{flex:1 1 100%;text-align:start;font-size:13.5px}
#rtDlg .rt-row.go{background:rgba(47,138,78,.18);border-radius:8px;padding-inline:6px}#rtDlg .rt-row.go .rt-c{color:#2f8a4e;font-weight:800}#rtDlg .rt-row.past{opacity:.55}#rtDlg .rt-row.bad .rt-c{color:#c0392b;font-weight:700}
#rtDlg .rt-sum{font-size:13.5px;margin-bottom:4px;font-variant-numeric:tabular-nums}#rtDlg .rt-err{font-size:13.5px;opacity:.8}`;
let dlg = null, timer = 0, made = 0;
function build() {
  if (dlg) return;
  dlg = document.createElement("dialog"); dlg.id = "rtDlg"; document.body.appendChild(dlg);
  dlg.addEventListener("close", () => { clearInterval(timer); timer = 0; });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("input", (e) => { const el = e.target, k = el.dataset.k, i = el.dataset.i;
    if (i != null) { rows(); S.rows[+i][k] = el.value; } else if (k) S[k] = el.value;
    save(); tick(); });
  dlg.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
    if (a === "close") return dlg.close();
    if (a === "mode") { S.mode = b.dataset.v; save(); return draw(); }
    if (a === "fix") { S.fix = (+S.fix || 0) + +b.dataset.v; save(); return tick(); }
    if (a === "soon") { const ms = rows().map((r) => secs(r.m)).filter((x) => !isNaN(x)); const x = now() + ((+S.rally || 5) * 60 + Math.max(0, ...ms) + 45) * 1000; S.hit = hms(Math.ceil(x / 10000) * 10000); save(); return draw(); }   // 45 s to tell everyone, rounded up to a full 10 s
    if (a === "set") { S.eAt = now(); save(); return tick(); }
    if (a === "copy") { const p = plan(); if (p.err) return; const txt = copyText(p), ok = () => { b.textContent = "✅ " + t("copied"); setTimeout(() => { b.textContent = "📋 " + t("copy"); }, 1500); };
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(ok, () => { const ta = document.createElement("textarea"); ta.value = txt; dlg.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (er) {} ta.remove(); }); }
  });
}
function draw() {
  const c = counter(), inp = (k, v, ph, i, mode) => `<input data-k="${k}"${i != null ? ` data-i="${i}"` : ""} value="${esc(v ?? "")}" placeholder="${esc(ph || "")}" inputmode="${mode || "text"}" autocomplete="off" dir="auto">`;
  dlg.innerHTML = `<style>${CSS}</style><div class="rt-h"><h2>⏱️ ${esc(t("t"))}</h2><button type="button" class="btn" data-a="close" aria-label="${esc(t("close"))}">✕</button></div>
    <div class="rt-modes">${Object.keys(MODES).map((m) => `<button type="button" class="btn${S.mode === m ? " on" : ""}" data-a="mode" data-v="${m}">${esc(t(m))}</button>`).join("")}</div>
    <div class="rt-lbl" style="font-size:12.5px;opacity:.8">${esc(t("clock"))}</div><div class="rt-clock"><b id="rtNow" dir="ltr"></b><button type="button" class="btn" data-a="fix" data-v="-1">−</button><button type="button" class="btn" data-a="fix" data-v="1">+</button><span id="rtFix" class="rt-lbl" dir="ltr"></span></div>
    <div class="rt-note">${esc(t("fix"))}</div>
    <div class="rt-grid"><span class="rt-lbl">${esc(t("who"))}</span><span class="rt-lbl">${esc(t("march"))}</span>${rows().map((r, i) => inp("n", r.n, String.fromCharCode(65 + i), i) + inp("m", r.m, "42", i, "numeric")).join("")}</div>
    <div class="rt-f"><label>${esc(t("rally"))}${inp("rally", S.rally, "5", null, "numeric")}</label>${c
      ? `<label>${esc(t("eCd"))}${inp("eCd", S.eCd, "4:30", null, "numeric")}</label><label>${esc(t("eM"))}${inp("eM", S.eM, "40", null, "numeric")}</label><label>${esc(t("gap"))}${inp("gap", S.gap, "2", null, "numeric")}</label><button type="button" class="btn primary" data-a="set">⏺ ${esc(t("set"))}</button>`
      : `<label>${esc(t("hit"))}${inp("hit", S.hit, "12:30:00", null, "numeric")}</label><button type="button" class="btn" data-a="soon">${esc(t("soon"))}</button>`}</div>
    ${c ? `<div class="rt-note">${esc(t("eHint"))}</div>` : ""}
    <div class="rt-out" id="rtOut"></div>
    <div class="rt-f" style="margin:10px 0 0"><button type="button" class="btn" data-a="copy" id="rtCopy">📋 ${esc(t("copy"))}</button></div>
    <div class="rt-note" style="margin:8px 0 0">${esc(t("keep"))}</div>`;
  made = 0; tick();
}
function tick() {
  if (!dlg || !dlg.open) return;
  const n = now(), p = plan(), out = $("rtOut"); $("rtNow").textContent = hms(n); $("rtFix").textContent = +S.fix ? `(${S.fix > 0 ? "+" : ""}${S.fix}s)` : "";
  $("rtCopy").disabled = !!p.err;
  if (p.err) { out.innerHTML = `<div class="rt-err">${esc(p.err)}</div>`; made = 0; return; }
  const sig = p.hit + "|" + p.list.map((r) => r.n + r.start).join();
  if (made !== sig) {   // the rows are rebuilt only when the plan changes, so the countdown does not flicker
    made = sig;
    out.innerHTML = `<div class="rt-sum" dir="auto">${counter() ? `${esc(t("eHit"))} <b dir="ltr">${hms(p.eHit)}</b> · ${esc(t("weHit"))} <b dir="ltr">${hms(p.hit)}</b>` : ""}</div><div class="rt-lbl" style="font-size:12.5px;opacity:.8">${esc(t("out"))}</div>`
      + p.list.map((r, i) => `<div class="rt-row" data-r="${i}"><span class="rt-n" dir="auto">${esc(r.n)}</span><span class="rt-s" dir="ltr">${hms(r.start)}</span><span class="rt-c"></span></div>`).join("");
  }
  p.list.forEach((r, i) => { const el = out.querySelector(`[data-r="${i}"]`); if (!el) return; const left = (r.start - n) / 1000, cEl = el.querySelector(".rt-c");
    el.className = "rt-row" + (left <= 0 && left > -3 ? " go" : left <= -3 ? " past" : left <= 10 ? " go" : "");
    const lateC = counter() && left <= -3 && n < p.eHit;   // a counter-rally whose second has passed: show how far behind them a start right now would land
    cEl.textContent = left > 0 ? `${t("inT")} ${dur(Math.ceil(left))}` : left > -3 ? t("now") : lateC ? `${t("late")} · ${t("ifNow").replace("{n}", Math.ceil((+S.gap || 0) - left))}` : `${t("ago")} ${dur(-left)}`;
    if (lateC) el.className = "rt-row bad"; });
}
function open() { build(); draw(); if (!dlg.open) dlg.showModal(); made = 0; tick(); clearInterval(timer); timer = setInterval(tick, 200); }
function mount() {
  const b = $("rtBtn"); if (!b || b.dataset.on) return; b.dataset.on = "1"; b.title = t("tip"); b.setAttribute("aria-label", t("tip")); b.addEventListener("click", open);
}
window.RALLYTIME = { open, setLang(l) { lang = l; const b = $("rtBtn"); if (b) { b.title = t("tip"); b.setAttribute("aria-label", t("tip")); } if (dlg && dlg.open) draw(); }, _plan: plan, _S: S };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
