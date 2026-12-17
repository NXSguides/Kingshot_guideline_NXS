/* 🐦 Sparrow's little column on the officer page too (Sherry 2026-12-17: "我們的幹部頁面沒有嗎 … 也放一下吧").
   Same box, same texts and same "seen" mark as the site (js/app.js); read from data/announcements.json (public, style "column").
   Phone / narrow: a small box on the right, tap = read. Very wide screen (1560px+): the text sits beside the page. */
(function () {
  const LS = "nxs-column-seen-v1", DAY_LANG = { zh: "zh-TW", en: "en", pt: "pt-BR", ar: "ar", ko: "ko" };
  const HEAD = { en: "Sparrow's little column", zh: "麻雀小專欄", ko: "참새의 작은 칼럼", pt: "A coluninha da Sparrow", ar: "عمود Sparrow الصغير" };
  const OLD = { en: "‹ Older", zh: "‹ 上一篇", ko: "‹ 이전", pt: "‹ Anterior", ar: "‹ الأقدم" }, NEW = { en: "Newer ›", zh: "下一篇 ›", ko: "다음 ›", pt: "Próximo ›", ar: "الأحدث ›" };
  let cols = [], idx = 0, open = false, drawn = "";
  const e = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lang = () => (typeof OFFICER !== "undefined" && OFFICER.lang) || "";
  const pick = (m) => (m && (m[lang()] || m.en || Object.values(m)[0])) || "";
  const seen = () => { try { return localStorage.getItem(LS) || ""; } catch (x) { return ""; } };
  const mark = (id) => { try { if (id) localStorage.setItem(LS, id); else localStorage.removeItem(LS); } catch (x) {} };
  const img = (a) => { const m = Object.values(a.content || {}).join("\n").match(/\[\[img:([\w./-]+)\]\]/); return m ? m[1] : (a.images || [])[0] || ""; };
  const wide = () => window.matchMedia("(min-width: 1560px)").matches;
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
        <span class="col-k">🐦 ${hd}</span>
        <b dir="auto">${e(pick(top.title))}</b>
      </div>
      <div class="col-full" data-c="back">
        <div class="col-in">
          <div class="col-hd"><span>🐦 ${hd}</span><button type="button" class="col-x" data-c="hide" aria-label="×">×</button></div>
          ${pi ? `<img class="col-pic" src="${e(pi)}" alt="">` : ""}
          <div class="col-title" dir="auto">${e(pick(a.title))}</div>
          <div class="col-date">${new Date(a.createdAt).toLocaleDateString(DAY_LANG[lang()] || "en")}</div>
          <div class="ann-text col-text" dir="auto">${body(a)}</div>
          ${cols.length > 1 ? `<div class="col-nav"><button type="button" data-c="old" ${idx >= cols.length - 1 ? "disabled" : ""}>${e(pick(OLD))}</button><span>${cols.length - idx} / ${cols.length}</span><button type="button" data-c="new" ${idx <= 0 ? "disabled" : ""}>${e(pick(NEW))}</button></div>` : ""}
        </div>
      </div>`;
    drawn = lang();
  }
  document.addEventListener("click", (ev) => {
    const box = document.getElementById("colBox"); if (!box || !box.contains(ev.target)) return;
    const el = ev.target.closest("[data-c]"); if (!el) return;
    const c = el.dataset.c;
    if (c === "back" && ev.target !== el) return;
    if (c === "show") { if (wide()) mark(""); else { open = true; mark(cols[0].id); } }
    else if (c === "hide" || c === "back") { open = false; idx = 0; mark(cols[0].id); }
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
