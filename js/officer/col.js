/* 🐦 Sparrow's little column on the officer page too (Sherry 2026-12-17: "我們的幹部頁面沒有嗎 … 也放一下吧").
   Same box, same texts and same "seen" mark as the site (js/app.js); read from data/announcements.json (public, style "column").
   Phone / narrow: a small box on the right, tap = read. Very wide screen (1560px+): the text sits beside the page. */
(function () {
  const LS = "nxs-column-seen-v1", DAY_LANG = { zh: "zh-TW", en: "en", pt: "pt-BR", ar: "ar", ko: "ko" };
  const HEAD = { en: "Occasional column", zh: "不定期更新專欄", ko: "비정기 칼럼", pt: "Coluna ocasional", ar: "عمود غير دوري" };
  const OLD = { en: "‹ Older", zh: "‹ 上一篇", ko: "‹ 이전", pt: "‹ Anterior", ar: "‹ الأقدم" }, NEW = { en: "Newer ›", zh: "下一篇 ›", ko: "다음 ›", pt: "Próximo ›", ar: "الأحدث ›" };
  const TX = {"ph": {"en": "Paper title, link, or a few words…", "zh": "paper 標題、連結，或幾句話…", "pt": "Título, link ou algumas palavras…", "ar": "عنوان الورقة أو رابطها أو بضع كلمات…", "ko": "논문 제목, 링크 또는 몇 마디…"}, "nm": {"en": "Your name (optional)", "zh": "你的名字（可不填）", "pt": "Seu nome (opcional)", "ar": "اسمك (اختياري)", "ko": "이름 (선택)"}, "btn": {"en": "Send", "zh": "送出", "pt": "Enviar", "ar": "إرسال", "ko": "보내기"}, "ok": {"en": "Sent. Thank you!", "zh": "已送出，謝謝！", "pt": "Enviado. Obrigada!", "ar": "تم الإرسال. شكرًا!", "ko": "보냈어요. 고마워요!"}, "bad": {"en": "Could not send. Please try again later.", "zh": "沒有送出，請晚點再試。", "pt": "Não foi possível enviar. Tente mais tarde.", "ar": "تعذّر الإرسال. حاول لاحقًا.", "ko": "보내지 못했어요. 나중에 다시 시도해 주세요."}, "short": {"en": "Write a little more first.", "zh": "先多寫幾個字。", "pt": "Escreva um pouco mais antes.", "ar": "اكتب قليلًا أكثر أولًا.", "ko": "조금 더 적어 주세요."}, "send": {"en": "Something you'd like to see here? Send it in.", "zh": "有什麼想放上去的？歡迎投稿。", "ko": "여기에 올리고 싶은 것이 있나요? 투고 환영해요.", "pt": "Quer ver algo aqui? Mande para nós.", "ar": "هل لديك شيء تود نشره هنا؟ أرسله إلينا."}};
  const draft = { t: "", n: "", msg: "", busy: false };
  let cols = [], idx = 0, open = false, drawn = "";
  const e = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lang = () => (typeof OFFICER !== "undefined" && OFFICER.lang) || "";
  const pick = (m) => (m && (m[lang()] || m.en || Object.values(m)[0])) || "";
  const seen = () => { try { return localStorage.getItem(LS) || ""; } catch (x) { return ""; } };
  const mark = (id) => { try { if (id) localStorage.setItem(LS, id); else localStorage.removeItem(LS); } catch (x) {} };
  const img = (a) => { const m = Object.values(a.content || {}).join("\n").match(/\[\[img:([\w./-]+)\]\]/); return m ? m[1] : (a.images || [])[0] || ""; };
  const wide = () => false;   // the officer page now uses its whole width on a computer (🖥️ desktop layout), so the column is always the small box here
  function body(a) {
    const h = e(pick(a.content).replace(/\[\[img:[\w./-]+\]\]\s*/, "")).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
    return typeof annFormat === "function" ? annFormat(h) : h;
  }
  function draw() {
    let box = document.getElementById("colBox");
    if (!cols.length || !lang()) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement("aside"); box.id = "colBox"; document.body.appendChild(box); }
    if (idx >= cols.length) idx = 0;
    const a = cols[idx], top = cols[0], pi = img(a), ti = img(top), hd = e(pick(HEAD));
    box.className = "col-box col-off" + (seen() === top.id ? " mini" : "") + (open ? " open" : "");
    box.innerHTML = `
      <button type="button" class="col-tab" data-c="show" aria-label="${hd}">🐦</button>
      <div class="col-card" data-c="show">
        <button type="button" class="col-x" data-c="hide" aria-label="×">×</button>
        ${ti ? `<img src="${e(ti)}" alt="">` : ""}
        <span class="col-cap"><span class="col-k">🐦 ${hd}</span>
        <b dir="auto">${e(pick(top.title))}</b></span>
      </div>
      <div class="col-full" data-c="back">
        <div class="col-in">
          <div class="col-hd"><span>🐦 ${hd}</span><button type="button" class="col-x" data-c="hide" aria-label="×">×</button></div>
          ${pi ? `<img class="col-pic" src="${e(pi)}" alt="">` : ""}
          <div class="col-title" dir="auto">${e(pick(a.title))}</div>
          <div class="col-date">${new Date(a.createdAt).toLocaleDateString(DAY_LANG[lang()] || "en")}</div>
          <div class="ann-text col-text" dir="auto">${body(a)}</div>
          <div class="col-send"><div>${e(pick(TX.send))}</div>
            <textarea maxlength="600" rows="3" dir="auto" data-d="t" placeholder="${e(pick(TX.ph))}">${e(draft.t)}</textarea>
            <div class="col-sub-row"><input maxlength="40" dir="auto" data-d="n" placeholder="${e(pick(TX.nm))}" value="${e(draft.n)}"><button type="button" data-c="send"${draft.busy ? " disabled" : ""}>${e(pick(TX.btn))}</button></div>
            <div class="col-sub-msg">${draft.msg ? e(pick(TX[draft.msg])) : ""}</div></div>
          ${cols.length > 1 ? `<div class="col-nav"><button type="button" data-c="old" ${idx >= cols.length - 1 ? "disabled" : ""}>${e(pick(OLD))}</button><span>${cols.length - idx} / ${cols.length}</span><button type="button" data-c="new" ${idx <= 0 ? "disabled" : ""}>${e(pick(NEW))}</button></div>` : ""}
        </div>
      </div>`;
    drawn = lang();
  }
  document.addEventListener("input", (ev) => { const el = ev.target; if (el && el.dataset && el.dataset.d && el.closest("#colBox")) draft[el.dataset.d] = el.value; });
  async function send() {
    const text = draft.t.trim(); if (draft.busy) return;
    if (text.length < 3) { draft.msg = "short"; draw(); return; }
    draft.busy = true; draft.msg = ""; draw();
    let ok = false;
    try { const r = await fetch(AUTH_API + "/colsub", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, name: draft.n.trim(), lang: lang() }) }); const j = await r.json().catch(() => ({})); ok = r.ok && j.ok === true; } catch (x) {}
    draft.busy = false; draft.msg = ok ? "ok" : "bad"; if (ok) draft.t = "";
    draw();
  }
  document.addEventListener("click", (ev) => {
    const box = document.getElementById("colBox"); if (!box || !box.contains(ev.target)) return;
    const el = ev.target.closest("[data-c]"); if (!el) return;
    const c = el.dataset.c;
    if (c === "back" && ev.target !== el) return;
    if (c === "send") { ev.stopPropagation(); send(); return; }
    /* closing the opened text brings the picture card back; only the card's own × turns it into the small 🐦 (Sherry 2026-12-17) */
    if (c === "show") { mark(""); if (!wide()) open = true; }
    else if (c === "hide" || c === "back") { const wasOpen = open && !wide(); open = false; idx = 0; if (!wasOpen) mark(cols[0].id); }
    else if (c === "old") idx = Math.min(cols.length - 1, idx + 1);
    else if (c === "new") idx = Math.max(0, idx - 1);
    ev.stopPropagation(); draw();
    if (c === "old" || c === "new") { const s = document.querySelector("#colBox .col-in"); if (s) s.scrollTop = 0; }
  });
  fetch("data/announcements.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : [])).then((list) => {
    cols = (Array.isArray(list) ? list : []).filter((a) => a && a.style === "column" && a.content).sort((x, y) => Date.parse(y.createdAt) - Date.parse(x.createdAt));
    draw(); setInterval(() => { if (lang() !== drawn) draw(); }, 1000);   // drawn once the officer is in, and again when the page language changes
  }).catch(() => {});
})();
