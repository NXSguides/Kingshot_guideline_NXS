/* NXS officer page — ⏱️ Rally timing (Sherry 2026-12-30: "a tool that records and at once works out when to start … a small window on the
   officer page, with double rally, triple rally, counter-rally, counter double rally, then fill in who has how many seconds of march").
   A small window opened by the ⏱️ button in the top row (every tab). It only does the arithmetic — nothing is pressed in the game.
   It answers in COUNTDOWNS, the thing a rally shows in the game (Sherry, same day: "it has to use the countdown … who starts the rally first,
   and at which countdown of that rally the other one starts"), so no clock has to be matched:
     a rally lands (rally time + march time) after it is started, plus the seconds it is meant to land after the first one.
     Double / triple: the one with the smallest (lands-after − march) starts first; another one starts when that first rally's countdown
       shows  rally time − (own (lands-after − march) − the first one's).
     Counter: we start when THEIR rally's countdown shows  our rally time + our march − their march − the seconds we land after them.
       More than a whole rally time = it cannot be done; then it says how late a rally started together with theirs lands.
   Names and times stay on this device (localStorage "nxs-rt-v2"); nothing is sent anywhere. The copy text is always English (for the game chat). */
(function () {
const $ = (id) => document.getElementById(id), esc = OFFICER.util.esc;
let lang = OFFICER.lang || "en";
const T = {
  en: { t: "Rally timing", d2: "Double rally", d3: "Triple rally", c1: "Counter-rally", c2: "Counter double rally",
    rally: "Rally time (min)", who: "Rally captain", march: "March (s)", after: "Lands after (s)", aHintD: "Lands after: 0 = lands first. Type 1 for a rally that should land 1 second later.",
    aHintC: "Lands after: how many seconds after their rally ours should land.", eM: "Their march (s)",
    first: "starts the rally first", when: "starts when {a}'s rally countdown shows", same: "starts together with {a}", theirs: "starts when their rally countdown shows",
    cant: "Cannot be done: started together with theirs it lands {n} s after them.", land0: "All land in the same second.", landN: "{a} lands {n} s later.",
    need: "Fill in every march time.", needE: "Fill in their march time and ours.", note: "Same rally time for everyone. The countdown is the one shown on the rally in the game.",
    copy: "Copy for the game chat", copied: "Copied", keep: "Names and times stay on this device.", close: "Close", tip: "Rally timing" },
  zh: { t: "集結時間計算", d2: "雙集結", d3: "三集結", c1: "反集結", c2: "反雙集結",
    rally: "集結時間（分鐘）", who: "隊長", march: "行軍（秒）", after: "晚幾秒打到", aHintD: "晚幾秒打到：0 = 最先打到。要晚 1 秒打到的那一團填 1。",
    aHintC: "晚幾秒打到：我們要比對方的集結晚幾秒打到。", eM: "對方行軍（秒）",
    first: "先開集結", when: "在 {a} 的集結倒數到這個時間時開集結", same: "跟 {a} 同時開集結", theirs: "在對方的集結倒數到這個時間時開集結",
    cant: "做不到：就算跟對方同時開，也會比對方晚 {n} 秒打到。", land0: "全部同一秒打到。", landN: "{a} 晚 {n} 秒打到。",
    need: "請把每個人的行軍時間都填上。", needE: "請填對方和我們的行軍時間。", note: "大家的集結時間要一樣。倒數就是遊戲裡集結上顯示的那個倒數。",
    copy: "複製給遊戲聊天", copied: "已複製", keep: "名字和時間只留在這台裝置上。", close: "關閉", tip: "集結時間計算" },
  pt: { t: "Tempo dos rallies", d2: "Rally duplo", d3: "Rally triplo", c1: "Contra-rally", c2: "Contra-rally duplo",
    rally: "Tempo de rally (min)", who: "Capitão do Rally", march: "Marcha (s)", after: "Chega depois (s)", aHintD: "Chega depois: 0 = chega primeiro. Digite 1 no rally que deve chegar 1 segundo depois.",
    aHintC: "Chega depois: quantos segundos depois do rally deles o nosso deve chegar.", eM: "Marcha deles (s)",
    first: "abre o rally primeiro", when: "abre quando a contagem do rally de {a} mostrar", same: "abre junto com {a}", theirs: "abre quando a contagem do rally deles mostrar",
    cant: "Não dá: mesmo abrindo junto com o deles, chega {n} s depois.", land0: "Todos chegam no mesmo segundo.", landN: "{a} chega {n} s depois.",
    need: "Preencha todos os tempos de marcha.", needE: "Preencha a marcha deles e a nossa.", note: "O mesmo tempo de rally para todos. A contagem é a que aparece no rally dentro do jogo.",
    copy: "Copiar para o chat do jogo", copied: "Copiado", keep: "Nomes e tempos ficam só neste aparelho.", close: "Fechar", tip: "Tempo dos rallies" },
  ar: { t: "توقيت الحشود", d2: "حشد مزدوج", d3: "حشد ثلاثي", c1: "حشد مضاد", c2: "حشد مضاد مزدوج",
    rally: "مدة الحشد (دقيقة)", who: "قائد الحشد", march: "الزحف (ث)", after: "يصل بعد (ث)", aHintD: "يصل بعد: 0 = يصل أولًا. اكتب 1 للحشد الذي يجب أن يصل بعد ثانية واحدة.",
    aHintC: "يصل بعد: بكم ثانية يجب أن يصل حشدنا بعد حشدهم.", eM: "زحفهم (ث)",
    first: "يبدأ الحشد أولًا", when: "يبدأ عندما يُظهر عدّاد حشد {a}", same: "يبدأ مع {a} في اللحظة نفسها", theirs: "يبدأ عندما يُظهر عدّاد حشدهم",
    cant: "غير ممكن: حتى لو بدأ مع حشدهم سيصل بعدهم بـ {n} ث.", land0: "الجميع يصل في الثانية نفسها.", landN: "{a} يصل بعد {n} ث.",
    need: "أدخل كل أوقات الزحف.", needE: "أدخل زحفهم وزحفنا.", note: "مدة الحشد نفسها للجميع. العدّاد هو الظاهر على الحشد داخل اللعبة.",
    copy: "نسخ لدردشة اللعبة", copied: "تم النسخ", keep: "الأسماء والأوقات تبقى على هذا الجهاز فقط.", close: "إغلاق", tip: "توقيت الحشود" },
  ko: { t: "집결 시간 계산", d2: "2중 집결", d3: "3중 집결", c1: "반격 집결", c2: "2중 반격 집결",
    rally: "집결 시간 (분)", who: "대장", march: "행군 (초)", after: "늦게 도착 (초)", aHintD: "늦게 도착: 0 = 가장 먼저 도착. 1초 늦게 도착할 집결에는 1을 입력하세요.",
    aHintC: "늦게 도착: 상대 집결보다 몇 초 뒤에 도착할지.", eM: "상대 행군 (초)",
    first: "먼저 집결을 엽니다", when: "{a}의 집결 카운트다운이 이 시간일 때 엽니다", same: "{a}와 동시에 엽니다", theirs: "상대 집결 카운트다운이 이 시간일 때 엽니다",
    cant: "불가능: 상대와 동시에 열어도 {n}초 늦게 도착합니다.", land0: "모두 같은 초에 도착합니다.", landN: "{a}: {n}초 늦게 도착.",
    need: "행군 시간을 모두 입력하세요.", needE: "상대와 우리의 행군 시간을 입력하세요.", note: "모두 같은 집결 시간이어야 합니다. 카운트다운은 게임 집결 화면에 보이는 것입니다.",
    copy: "게임 채팅용 복사", copied: "복사됨", keep: "이름과 시간은 이 기기에만 저장됩니다.", close: "닫기", tip: "집결 시간 계산" } };
const t = (k, v) => { let s = (T[lang] || T.en)[k] ?? T.en[k]; for (const a in (v || {})) s = s.replace("{" + a + "}", v[a]); return s; };
const MODES = { d2: 2, d3: 3, c1: 1, c2: 2 }, KEY = "nxs-rt-v2";
let S = { mode: "d2", rally: 5, rows: [], eM: "" };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
if (!MODES[S.mode]) S.mode = "d2";
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const p2 = (n) => String(n).padStart(2, "0");
const dur = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${p2(s % 60)}`; };
/* "42", "1:05" → seconds; "" or nonsense → NaN */
const secs = (v) => { v = String(v ?? "").trim(); if (!v) return NaN; const m = v.split(/[:：.]/).map(Number); if (m.some((x) => isNaN(x) || x < 0)) return NaN; return m.length === 1 ? m[0] : m[0] * 60 + m[1]; };
const counter = () => S.mode[0] === "c";
const rows = () => { const n = MODES[S.mode]; while (S.rows.length < n) S.rows.push({ n: "", m: "", d: "" }); return S.rows.slice(0, n); };
const afterOf = (r) => { const d = secs(r.d); return isNaN(d) ? (counter() ? 2 : 0) : d; };   // empty = 2 s after them (counter) or together (double / triple)
/* → { rally, list: [{ n, m, d, kind: "first" | "same" | "when" | "theirs" | "cant", ref, cd, late }] } or { err }; cd = the countdown to start at, in seconds */
function plan() {
  const rally = (+S.rally || 0) * 60, rs = rows().map((r, i) => ({ n: (r.n || "").trim() || String.fromCharCode(65 + i), m: secs(r.m), d: afterOf(r) }));
  if (!rally || rs.some((r) => isNaN(r.m))) return { err: t(counter() ? "needE" : "need") };
  if (counter()) {
    const em = secs(S.eM); if (isNaN(em)) return { err: t("needE") };
    return { rally, em, list: rs.map((r) => { const cd = rally + r.m - em - r.d; return cd > rally ? { ...r, kind: "cant", late: r.d + (cd - rally) } : { ...r, kind: "theirs", cd }; }) };
  }
  const key = (r) => r.d - r.m, list = rs.slice().sort((a, b) => key(a) - key(b)), f = list[0];
  return { rally, list: list.map((r, i) => i === 0 ? { ...r, kind: "first" } : key(r) === key(f) ? { ...r, kind: "same", ref: f.n } : { ...r, kind: "when", ref: f.n, cd: rally - (key(r) - key(f)) }) };
}
const EN_MODE = { d2: "Double rally", d3: "Triple rally", c1: "Counter-rally", c2: "Counter double rally" };
function copyText(p) {
  const L = [`${EN_MODE[S.mode]} (rally ${+S.rally} min${counter() ? `, their march ${p.em}s` : ""})`];
  for (const r of p.list) { const who = `${r.n} (march ${r.m}s)`;
    L.push(r.kind === "first" ? `${who} starts the rally first.` : r.kind === "same" ? `${who} starts together with ${r.ref}.` : r.kind === "when" ? `${who} starts when ${r.ref}'s countdown shows ${dur(r.cd)}.`
      : r.kind === "theirs" ? `${who} starts when their countdown shows ${dur(r.cd)} (lands ${r.d}s after them).` : `${who}: cannot be done, started together with theirs it lands ${r.late}s after them.`); }
  if (!counter()) { const late = p.list.filter((r) => r.d > 0); L.push(late.length ? late.map((r) => `${r.n} lands ${r.d}s later.`).join(" ") : "All land in the same second."); }
  return L.join("\n");
}
const CSS = `#rtDlg{width:min(94vw,520px);max-height:92vh;padding:14px;border:1px solid var(--line,rgba(127,127,127,.35));border-radius:14px;background:var(--panel,#fff);color:inherit;box-sizing:border-box}
#rtDlg::backdrop{background:rgba(0,0,0,.55)}#rtDlg h2{margin:0;font-size:18px}#rtDlg .rt-h{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}
#rtDlg .rt-modes{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px}#rtDlg .rt-modes .btn{min-height:40px;white-space:normal}
#rtDlg .rt-modes .btn.on{border-width:2px;font-weight:700;border-color:var(--accent,#b3541e)}
#rtDlg .rt-note{font-size:12px;opacity:.75;margin-bottom:10px}#rtDlg .rt-lbl{font-size:12.5px;opacity:.8}
#rtDlg .rt-grid{display:grid;grid-template-columns:minmax(0,1fr) 76px 76px;gap:6px 8px;align-items:end;margin-bottom:6px}
#rtDlg .rt-f{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:flex-end;margin-bottom:10px}#rtDlg .rt-f label{display:flex;flex-direction:column;gap:3px;font-size:12.5px;flex:1 1 120px;min-width:0}
#rtDlg input{font:inherit;font-size:16px;height:40px;padding:0 8px;border:1px solid var(--line,rgba(127,127,127,.4));border-radius:8px;background:transparent;color:inherit;box-sizing:border-box;width:100%;min-width:0}
#rtDlg .rt-f .btn{height:40px}#rtDlg .rt-out{border-top:1px solid var(--line,rgba(127,127,127,.3));padding-top:10px}
#rtDlg .rt-row{display:flex;align-items:center;gap:6px 10px;padding:8px 0;flex-wrap:wrap;border-bottom:1px dashed var(--line,rgba(127,127,127,.25))}
#rtDlg .rt-row .rt-i{flex:none;width:24px;height:24px;border-radius:50%;background:var(--accent,#b3541e);color:#fff;font-weight:700;font-size:13px;display:inline-flex;align-items:center;justify-content:center}
#rtDlg .rt-row .rt-x{flex:1 1 150px;min-width:0;line-height:1.4}#rtDlg .rt-row .rt-x b{overflow-wrap:anywhere}
#rtDlg .rt-row .rt-s{font-size:26px;font-weight:800;font-variant-numeric:tabular-nums}#rtDlg .rt-row.bad .rt-x{color:#c0392b}
#rtDlg .rt-sum{font-size:13px;opacity:.85;margin-top:8px}#rtDlg .rt-err{font-size:13.5px;opacity:.8}`;
let dlg = null;
function build() {
  if (dlg) return;
  dlg = document.createElement("dialog"); dlg.id = "rtDlg"; document.body.appendChild(dlg);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("input", (e) => { const el = e.target, k = el.dataset.k, i = el.dataset.i;
    if (i != null) { rows(); S.rows[+i][k] = el.value; } else if (k) S[k] = el.value;
    save(); out(); });
  dlg.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
    if (a === "close") return dlg.close();
    if (a === "mode") { S.mode = b.dataset.v; save(); return draw(); }
    if (a === "copy") { const p = plan(); if (p.err) return; const txt = copyText(p), ok = () => { b.textContent = "✅ " + t("copied"); setTimeout(() => { b.textContent = "📋 " + t("copy"); }, 1500); };
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(ok, () => { const ta = document.createElement("textarea"); ta.value = txt; dlg.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (er) {} ta.remove(); }); }
  });
}
function draw() {
  const c = counter(), inp = (k, v, ph, i, mode) => `<input data-k="${k}"${i != null ? ` data-i="${i}"` : ""} value="${esc(v ?? "")}" placeholder="${esc(ph || "")}" inputmode="${mode || "text"}" autocomplete="off" dir="auto">`;
  dlg.innerHTML = `<style>${CSS}</style><div class="rt-h"><h2>⏱️ ${esc(t("t"))}</h2><button type="button" class="btn" data-a="close" aria-label="${esc(t("close"))}">✕</button></div>
    <div class="rt-modes">${Object.keys(MODES).map((m) => `<button type="button" class="btn${S.mode === m ? " on" : ""}" data-a="mode" data-v="${m}">${esc(t(m))}</button>`).join("")}</div>
    <div class="rt-f"><label>${esc(t("rally"))}${inp("rally", S.rally, "5", null, "numeric")}</label>${c ? `<label>${esc(t("eM"))}${inp("eM", S.eM, "40", null, "numeric")}</label>` : ""}</div>
    <div class="rt-grid"><span class="rt-lbl">${esc(t("who"))}</span><span class="rt-lbl">${esc(t("march"))}</span><span class="rt-lbl">${esc(t("after"))}</span>${rows().map((r, i) => inp("n", r.n, String.fromCharCode(65 + i), i) + inp("m", r.m, "42", i, "numeric") + inp("d", r.d, c ? "2" : "0", i, "numeric")).join("")}</div>
    <div class="rt-note">${esc(t(c ? "aHintC" : "aHintD"))}</div>
    <div class="rt-out" id="rtOut"></div>
    <div class="rt-f" style="margin:10px 0 0"><button type="button" class="btn" data-a="copy" id="rtCopy">📋 ${esc(t("copy"))}</button></div>
    <div class="rt-note" style="margin:8px 0 0">${esc(t("note"))} ${esc(t("keep"))}</div>`;
  out();
}
function out() {
  if (!dlg) return; const p = plan(), o = $("rtOut"); if (!o) return; $("rtCopy").disabled = !!p.err;
  if (p.err) { o.innerHTML = `<div class="rt-err">${esc(p.err)}</div>`; return; }
  const nm = (x) => `<b dir="auto">${esc(x)}</b>`;
  o.innerHTML = p.list.map((r, i) => { const big = (s) => `<span class="rt-s" dir="ltr">${dur(s)}</span>`;
    const body = r.kind === "first" ? `${nm(r.n)} ${esc(t("first"))}` : r.kind === "same" ? `${nm(r.n)} ${esc(t("same", { a: r.ref }))}` : r.kind === "when" ? `${nm(r.n)} ${esc(t("when", { a: r.ref }))}` : r.kind === "theirs" ? `${nm(r.n)} ${esc(t("theirs"))}` : `${nm(r.n)} · ${esc(t("cant", { n: r.late }))}`;
    return `<div class="rt-row${r.kind === "cant" ? " bad" : ""}"><span class="rt-i">${i + 1}</span><span class="rt-x" dir="auto">${body}</span>${r.cd != null ? big(r.cd) : ""}</div>`; }).join("")
    + (counter() ? "" : `<div class="rt-sum" dir="auto">${p.list.some((r) => r.d > 0) ? p.list.filter((r) => r.d > 0).map((r) => esc(t("landN", { a: r.n, n: r.d }))).join(" ") : esc(t("land0"))}</div>`);
}
function open() { build(); draw(); if (!dlg.open) dlg.showModal(); }
function mount() {
  const b = $("rtBtn"); if (!b || b.dataset.on) return; b.dataset.on = "1"; b.title = t("tip"); b.setAttribute("aria-label", t("tip")); b.addEventListener("click", open);
}
window.RALLYTIME = { open, setLang(l) { lang = l; const b = $("rtBtn"); if (b) { b.title = t("tip"); b.setAttribute("aria-label", t("tip")); } if (dlg && dlg.open) draw(); }, _plan: plan, _S: S };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
