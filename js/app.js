const HTML_LANG = Object.fromEntries(LANGS.map((l) => [l.code, l.htmlLang]));
/* Site title shown at the top of every page, in every language */
const SITE_TITLE = "NXS Guidelines";
const STORAGE_KEYS = { lang: "ks-lang", theme: "ks-theme", guide: "ks-guide" };

let currentLang = "en";
let currentGuide = Object.keys(GUIDES)[0];
let langChosen = false; // false = show the language picker first

function safeGet(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function safeSet(key, val) {
  try { localStorage.setItem(key, val); } catch (e) { /* ignore */ }
}

function pickLang(code) {
  return LANGS.some((l) => l.code === code) ? code : "en";
}

function pickGuide(id) {
  return GUIDES[id] ? id : Object.keys(GUIDES)[0];
}

function t(map, fallbackLang = "en") {
  if (!map) return "";
  return map[currentLang] || map[fallbackLang] || map.zh || "";
}

function heroName(id) {
  if (!id) return "…";
  return (HEROES[id] && t(HEROES[id])) || id;
}

function formatHeroes(heroes) {
  if (!heroes) return "";
  if (typeof heroes === "string") {
    return heroes
      .split(/\s*·\s*/)
      .map((part) => heroName(part.trim()))
      .join(" · ");
  }
  return heroes.map((id) => heroName(id)).join(" · ");
}

let pendingJump = "", guideLand = false;
/* 🔗 a link straight to one announcement (Sherry 2026-11-15): …/#a/<key>. No language in it, so each reader keeps their own; the board opens on that
   announcement, scrolled into view, and does not auto-switch away until the reader moves on. */
let pendingAnn = "", annLinkHold = false;
/* 🔒 a link-only announcement (Sherry 2026-11-19): …/#s/<id>. It is not in data/announcements.json — it is fetched from our Worker with the id in
   the link, shown on the board like any other (every language, the reader's own), and gone once an officer deletes it. The id leaves the
   address bar as soon as the page opens (the usual #/lang/guide takes its place); since 2026-11-28 it is kept on the device (below). */
let pendingSecret = "";
const SECRET_API = "https://nxs-ai.tapegirljoke.workers.dev/secret/get", SECRET_SS = "nxs-secret";
const SECRET_GONE = { en: "This announcement is no longer available.", zh: "這則公告已經不存在了。", ko: "이 공지는 더 이상 볼 수 없어요.", de: "Diese Ankündigung ist nicht mehr verfügbar.", fr: "Cette annonce n'est plus disponible.", pt: "Este anúncio não está mais disponível.", tr: "Bu duyuru artık mevcut değil.", id: "Pengumuman ini sudah tidak tersedia.", ru: "Это объявление больше недоступно.", th: "ประกาศนี้ไม่มีอยู่แล้ว", ar: "هذا الإعلان لم يعد متاحًا.", es: "Este anuncio ya no está disponible." };
/* 📲 kept on this device (Sherry 2026-11-28: "解鎖後會跟著裝置…關掉後打開還會在"): every link opened here is remembered in localStorage and
   asked for again on each visit until the officers delete it or it expires (then it is dropped quietly). */
const SECRET_LS = "nxs-secrets-v1";
const secKept = () => { try { const l = JSON.parse(localStorage.getItem(SECRET_LS)); return Array.isArray(l) ? l.filter((x) => /^[A-Za-z0-9_-]{20,40}$/.test(x)) : []; } catch (e) { return []; } };
const secKeep = (l) => { try { localStorage.setItem(SECRET_LS, JSON.stringify([...new Set(l)].slice(-30))); } catch (e) {} };
async function loadSecret() {
  let id = pendingSecret; pendingSecret = "";
  let ss = ""; try { ss = sessionStorage.getItem(SECRET_SS) || ""; sessionStorage.removeItem(SECRET_SS); } catch (e) {}   // older tabs kept it here
  const ids = [...new Set([id, ss, ...secKept()].filter(Boolean))].filter((x) => !announcements.some((a) => a.secret === x));
  if (!ids.length) return;
  const got = await Promise.all(ids.map(async (x) => { try { const r = await fetch(SECRET_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: x }), cache: "no-store" }); return { x, j: await r.json() }; } catch (e) { return { x, j: null }; } }));
  const gone = new Set(got.filter((g) => g.j && g.j.error === "gone").map((g) => g.x));   // offline / errors: keep the id, try again next time
  secKeep([...secKept(), ...got.filter((g) => g.j && g.j.ok).map((g) => g.x)].filter((x) => !gone.has(x)));
  if (id && gone.has(id)) secretGone();
  const add = got.filter((g) => g.j && g.j.ok && g.j.a && !announcements.some((a) => a.secret === g.x)).map((g) => ({ ...g.j.a, secret: g.x, images: [] }));
  if (!add.length) return;
  const keep = announcements[currentAnnIndex];
  announcements = [...add, ...announcements];
  dropExpired();
  const opened = id && announcements.find((a) => a.secret === id);
  if (opened) { currentAnnIndex = announcements.indexOf(opened); pendingAnn = annKey(opened); if (langChosen) { openPendingAnn(); return; } }
  else { const k = keep ? announcements.indexOf(keep) : -1; currentAnnIndex = k >= 0 ? k : 0; }
  renderAll();
}
/* 📥 Paste a link (top row, in the home-screen app; Sherry 2026-11-28): a link opened from Discord lands in the browser, not in the app —
   copy it, open the app, tap 📥. Any link to this site works (a guide, a page, an announcement); a link-only one opens like its link would.
   Reads the clipboard when the phone allows it, otherwise asks for the link. Nothing on it says anything is locked. */
const PASTE_ASK = { en: "Paste the link:", zh: "貼上連結：", ko: "링크를 붙여넣으세요:", de: "Link einfügen:", fr: "Collez le lien :", pt: "Cole o link:", tr: "Bağlantıyı yapıştır:", id: "Tempel tautan:", ru: "Вставьте ссылку:", th: "วางลิงก์:", ar: "الصق الرابط:", es: "Pega el enlace:" };
async function pasteLink(btn) {
  const flash = (ok) => { if (!btn) return; const was = btn.textContent; btn.textContent = ok ? "✓" : "✕"; setTimeout(() => { btn.textContent = was; }, 1500); };
  let v = ""; try { v = String(await navigator.clipboard.readText() || ""); } catch (e) {}
  if (!/nxsguides\.github\.io\/Kingshot_guideline_NXS|#s\//i.test(v)) { const x = window.prompt(t(PASTE_ASK)); if (x == null) return; v = String(x); }
  v = v.trim();
  const sec = v.match(/#s\/([A-Za-z0-9_-]{20,40})/);
  if (sec) {
    const have = announcements.findIndex((a) => a.secret === sec[1]);
    if (have >= 0) { goToAnnouncements(have); flash(true); return; }
    pendingSecret = sec[1]; currentGuide = "recent-events"; await loadSecret(); flash(true); return;
  }
  const m = v.match(/nxsguides\.github\.io\/Kingshot_guideline_NXS\/([^\s]*)/i);
  if (!m) { flash(false); return; }
  const rest = m[1], page = rest.split(/[?#]/)[0];
  if (!page || page === "index.html") { const h = rest.slice(rest.indexOf("#")); if (rest.includes("#")) { location.hash = h; flash(true); } else flash(false); return; }
  if (/^[\w.-]+\.html$/.test(page)) { location.href = rest; return; }   // another page of the site, inside the app
  flash(false);
}
function secretGone() {
  const el = document.createElement("div");
  el.setAttribute("role", "status"); el.textContent = "🔒 " + t(SECRET_GONE);
  el.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9000;max-width:min(92vw,420px);padding:12px 16px;border-radius:12px;background:#2a2118;color:#f3e6c8;border:1px solid #8a6a3a;box-shadow:0 6px 24px rgba(0,0,0,.35);font-size:15px;text-align:center";
  document.body.appendChild(el); setTimeout(() => el.remove(), 7000);
}
const annKey = (a) => { const n = new Date(a.createdAt).getTime(); return isNaN(n) ? "" : n.toString(36); };
function openPendingAnn() {
  if (!pendingAnn || !langChosen || !announcements.length) return;
  const i = announcements.findIndex((a) => annKey(a) === pendingAnn); pendingAnn = "";
  if (i < 0) return; annLinkHold = true; goToAnnouncements(i);
}
function readHash() {
  const hash = (location.hash || "").replace(/^#\/?/, "");
  { const m = hash.match(/^a\/([0-9a-z]+)$/); if (m) { pendingAnn = m[1]; return; } }
  { const m = hash.match(/^s\/([A-Za-z0-9_-]{20,40})$/); if (m) { pendingSecret = m[1]; return; } }
  const [lang, guide, jump] = hash.split("/");
  pendingJump = jump || "";
  guideLand = !!(lang && guide && !jump && pickGuide(guide) !== HOME_GUIDE);   // a link to a guide lands on the guide, not on the top of the page
  if (lang) { currentLang = pickLang(lang); langChosen = true; }
  if (guide) currentGuide = pickGuide(guide);
}

/* ‹ 🏠 › (Sherry 2026-12-15, a member's feedback: "back one page, forward one page, Home in the middle"): opening another guide is a new
   history entry (it used to replace the old one, so there was nothing to go back to); a language switch still replaces. history.state.ix numbers
   the entries, so ‹ / › show only when there is a guide of this site to go to. */
let navCur = 0, navTop = 0;
try { navTop = +sessionStorage.getItem("nxs-site-nav-top") || 0; } catch (e) {}
function navSave() { try { sessionStorage.setItem("nxs-site-nav-top", navTop); } catch (e) {} }
function writeHash() {
  const next = `#/${currentLang}/${currentGuide}`;
  if (location.hash !== next) {
    const was = (location.hash || "").replace(/^#\/?/, "").split("/")[1] || "";
    try { if (was && was !== currentGuide && langChosen) { navCur++; navTop = navCur; navSave(); history.pushState({ ix: navCur }, "", next); }
      else history.replaceState({ ...(history.state || {}), ix: navCur }, "", next); } catch (e) { /* ignore */ }
  }
}
(function () { const s = history.state && typeof history.state.ix === "number" ? history.state.ix : null;
  if (s != null) { navCur = s; if (navTop < s) navTop = s; } else { try { history.replaceState({ ...(history.state || {}), ix: 0 }, ""); } catch (e) {} navTop = 0; navSave(); } })();
window.addEventListener("popstate", () => { const s = history.state && typeof history.state.ix === "number" ? history.state.ix : null;
  if (s != null) navCur = s; else { navCur++; navTop = navCur; try { history.replaceState({ ...(history.state || {}), ix: navCur }, ""); } catch (e) {} }
  navSave(); try { renderGuideRow(); } catch (e) {} });

/* true when opened from the home-screen app (PWA), not from a browser tab */
function isInstalledApp() {
  try {
    return window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      window.navigator.standalone === true;
  } catch (e) { return false; }
}

/* The home-screen app has no browser reload button, so it gets its own ↻ (top right).
   It asks the service worker to look for a new version first, then reloads from the network. */
/* the home-screen app has no address bar either, so it gets a 🔗 that copies the link of the page being viewed */
function copyText(t) {
  const old = () => { const a = document.createElement("textarea"); a.value = t; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} a.remove(); return ok; };
  try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(() => true, old); } catch (e) {}
  return Promise.resolve(old());
}
function setupCopyUrlButton(btn) {
  if (!btn) return;
  btn.hidden = false;
  btn.onclick = async () => {
    const ok = await copyText(location.href), was = btn.textContent;
    btn.textContent = ok ? "✓" : "✕"; setTimeout(() => { btn.textContent = was; }, 1500);
  };
}
function setupReloadButton() {
  const btn = document.getElementById("reloadBtn");
  if (!btn || !isInstalledApp()) return;
  setupCopyUrlButton(document.getElementById("copyUrlBtn"));
  const pb = document.getElementById("pasteUrlBtn"); if (pb) { pb.hidden = false; pb.onclick = () => pasteLink(pb); }
  btn.hidden = false;
  btn.onclick = async () => {
    btn.disabled = true; btn.style.opacity = ".5";
    try { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch (e) {}
    location.reload();
  };
}
document.addEventListener("DOMContentLoaded", setupReloadButton);
if (document.readyState !== "loading") setupReloadButton();

function restorePrefs() {
  // Opening the plain site link in a browser always starts on the language picker.
  // A shared link with a hash (e.g. #/ko/swordland-showdown) still opens that page.
  readHash();
  // The home-screen app remembers the last language chosen in it.
  if (!langChosen && (isInstalledApp() || pendingAnn || pendingSecret)) {   // a 🔗 link to one announcement: a reader who already chose a language here skips the picker
    const saved = safeGet(STORAGE_KEYS.lang);
    if (saved && LANGS.some((l) => l.code === saved)) {
      currentLang = saved;
      currentGuide = "recent-events";
      langChosen = true;
    }
  }
}

function persistPrefs() {
  writeHash();
  if (langChosen) safeSet(STORAGE_KEYS.lang, currentLang);
}

function applyTheme(theme) {
  const root = document.documentElement;
  const toggle = document.getElementById("themeToggle");
  if (theme === "light" || theme === "dark") {
    root.setAttribute("data-theme", theme);
  } else {
    root.removeAttribute("data-theme");
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  toggle.textContent = theme === "dark" ? "☀" : "☾";
}

function initTheme() {
  const saved = safeGet(STORAGE_KEYS.theme);
  applyTheme(saved);
  window.addEventListener("storage", (e) => { if (e.key === STORAGE_KEYS.theme) applyTheme(e.newValue); });   // switched on the officer page in another tab
  document.getElementById("themeToggle").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    let next;
    if (cur === "dark") next = "light";
    else if (cur === "light") next = "dark";
    else next = systemDark ? "light" : "dark";
    safeSet(STORAGE_KEYS.theme, next);
    applyTheme(next);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ---- 通用區塊渲染（blocks） ---------------------------------------- */

function term(id) { return GLOSSARY[id] ? t(GLOSSARY[id]) : id; }

/* 跳脫 HTML → {id} 換成遊戲用語 → **粗體** */
/* ---- Times written as "08:00 UTC" / "UTC 08:00" (also ranges like 12:00–22:00 UTC) get the reader's own
   local time added after them, from the browser's time zone — e.g. "08:00 UTC (16:00 local)".
   Nothing is added when the reader is already on UTC. ---- */
const LT_LABEL = { en:"local", zh:"當地", ko:"현지", de:"Ortszeit", fr:"heure locale", pt:"local", es:"local", tr:"yerel", id:"lokal", ru:"местное", th:"ท้องถิ่น", ar:"محلي" };
function localTimes(html, lang) {
  const off = -new Date().getTimezoneOffset();          // minutes east of UTC
  if (!off) return html;
  const conv = (hm) => {
    const [h, m] = hm.split(":").map(Number);
    let t = h * 60 + m + off, day = 0;
    if (t < 0) { t += 1440; day = -1; } else if (t >= 1440) { t -= 1440; day = 1; }
    return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0") + (day ? (day > 0 ? "⁺¹" : "⁻¹") : "");
  };
  const label = LT_LABEL[lang] || LT_LABEL.en;
  // one time, a range (12:00–22:00) or a list (11:00 & 22:00 / 11:00 和 22:00) next to the word UTC
  const T = "\\d{1,2}:\\d{2}", SEP = "\\s*(?:[–\\-,/]|&amp;|&|和|and)\\s*";
  const G = `${T}(?:${SEP}${T})*`;
  const tag = (g) => ` <span class="lt">(${g.replace(/\d{1,2}:\d{2}/g, conv)} ${label})</span>`;
  return html
    .replace(new RegExp(`(${G})\\s*UTC(?![\\w+-])`, "g"), (m, g) => m + tag(g))
    .replace(new RegExp(`UTC\\s*(${G})(?!\\s*<span class="lt")`, "g"), (m, g) => m + tag(g));
}

/* troop limits the officers can change (officer page → Events → Troop limits); guides write them as {=bear} / {=rally} */
const LIMITS = { bear: 90000, rally: 70080 };
/* the hero generation our kingdom is on: Bear Hunt shows only this generation's leader lineups (data/limits.json "gen" can change it) */
let CURRENT_GEN = 3;
fetch("data/limits.json?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => {
  if (!d) return; let ch = false;
  for (const k of Object.keys(LIMITS)) if (+d[k] > 0 && +d[k] !== LIMITS[k]) { LIMITS[k] = +d[k]; ch = true; }
  if (+d.gen > 0 && +d.gen !== CURRENT_GEN) { CURRENT_GEN = +d.gen; ch = true; }
  if (ch && typeof langChosen !== "undefined" && langChosen) renderAll();
}).catch(() => {});
function fmtLimit(k) {
  const n = LIMITS[k]; if (!n) return "";
  try { return n.toLocaleString(currentLang === "ar" ? "en" : (HTML_LANG[currentLang] || currentLang)); } catch (e) { return String(n); }
}
const withLimits = (str) => String(str).replace(/\{=(\w+)\}/g, (m, k) => (LIMITS[k] ? fmtLimit(k) : m));

function keyPointsHtml() {
  const hl = typeof HIGHLIGHTS !== "undefined" && HIGHLIGHTS[currentGuide];
  const lines = hl && (hl[currentLang] || hl.en);
  if (!lines || !lines.length) return "";
  return `<div class="key-points"><div class="kp-title">${escapeHtml(t(HIGHLIGHT_TITLE))}</div><ul>${lines.map((x) => `<li>${rich(x)}</li>`).join("")}</ul></div>`;
}
function rich(str) {
  return localTimes(discordTimes(richRaw(str), currentLang), currentLang);
}
/* Discord time codes pasted from Discord (<t:1795996800:F>) → that moment in the reader's own language and time zone, like Discord shows it
   (t / T time, d / D date, f / F date + time, R "in 3 days"); the UTC moment is in the tooltip */
function discordTimes(html, lang) {
  return html.replace(/&lt;t:(-?\d{1,12})(?::([tTdDfFR]))?&gt;/g, (m, n, st) => {
    const d = new Date(+n * 1000); if (isNaN(d)) return m;
    const loc = HTML_LANG[lang] || lang || "en", s = st || "f";
    let out = "";
    try {
      if (s === "R") { const sec = (d - Date.now()) / 1000, U = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1]], u = U.find(([, v]) => Math.abs(sec) >= v) || U[6];
        out = new Intl.RelativeTimeFormat(loc, { numeric: "auto" }).format(Math.round(sec / u[1]), u[0]); }
      else out = d.toLocaleString(loc, { t: { timeStyle: "short" }, T: { timeStyle: "medium" }, d: { dateStyle: "short" }, D: { dateStyle: "long" }, f: { dateStyle: "long", timeStyle: "short" }, F: { dateStyle: "full", timeStyle: "short" } }[s]);
    } catch (e) { out = d.toUTCString(); }
    return `<span class="dts" title="${escapeHtml(d.toISOString().slice(0, 16) + "Z")}">${escapeHtml(out)}</span>`;
  });
}
function richRaw(str) {
  return escapeHtml(withLimits(str))
    .replace(/\{(\w+)\}/g, (m, id) => (GLOSSARY[id] ? escapeHtml(term(id)) : m))
    .replace(/\[\[link:([\w-]+)\]\]/g, (m, guideId) => {
      const target = GUIDES[guideId];
      if (!target) return "";
      const label = escapeHtml(t(target.name) || guideId);
      return `<button type="button" class="guide-link-btn ann-link-btn" onclick="switchGuide('${guideId}')">
        <span class="emoji">${target.emoji}</span>
        <span dir="auto">${label}</span>
        <span class="arrow">›</span>
      </button>`;
    })
    .replace(/\[\[squad:(page|guide)\]\]/g, (m, k) => k === "page"
      ? `<a class="kvk-plan-link" href="squad-guide.html?lang=${currentLang}" dir="auto">${escapeHtml(t(SQUAD_LINK))}</a>`
      : `<button type="button" class="kvk-plan-link" onclick="switchGuide('formations-rally-tips');window.scrollTo({top:0,behavior:'smooth'})" dir="auto">${escapeHtml(t(BEAR_SQUAD_LINK))}</button>`)
    .replace(/\[\[img:([\w./-]+)\]\]/g, (m, src) => `<img class="ann-img" src="${src}" loading="lazy" style="display:block;max-width:100%;height:auto;margin:8px 0">`)
    .replace(/\[\[table:([\w./-]+\.json)\]\]/g, (m, src) => `<div class="ann-bt" data-src="${src}"></div>`)   // ⚔️🔱 battle table in the reader's language (js/battle-table.js)
    .replace(/\[\[video:([\w./-]+\.mp4)\]\]/g, (m, src) => `<video class="ann-img" controls playsinline preload="metadata" src="${src}" style="display:block;max-width:100%;max-height:70vh;margin:8px 0;background:#000"></video>`)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/https?:\/\/[A-Za-z0-9\-._~:\/?#@!$&'()*+,;=%]+/g, (m) => {
      /* A link is ASCII only and ends before closing punctuation (2026-12-11: in Chinese text "（https://…/）算出…" the bracket and the whole rest of the
         sentence became part of the link, because Chinese has no space after it). */
      const cut = (m.match(/[.,;:!?'"]+$|\)+$/) || [""])[0], tail = cut && !(cut[0] === ")" && m.includes("(")) ? cut : "", url = tail ? m.slice(0, -tail.length) : m;
      // Long links wrap instead of running off the screen; "https://" and the trailing "/" are hidden
      const shown = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
      return `<a class="xlink" href="${url}" target="_blank" rel="noopener" style="overflow-wrap:anywhere;word-break:break-word">${shown}</a>${tail}`;
    });
}

function fmt(n) {
  const loc = (HTML_LANG[currentLang] || "en") + (currentLang === "ar" ? "-u-nu-latn" : "");
  return n.toLocaleString(loc);
}

function kvkTab(btn, i) { const t = btn.closest(".kt"); t.querySelectorAll(".kt-btn").forEach((b, j) => b.classList.toggle("on", j === i)); t.querySelectorAll(".kt-pane").forEach((p, j) => { p.hidden = j !== i; }); }
/* ⛶ opens the open sheet full screen (wide enough for Nia's layout on a computer; turn the phone sideways) */
function kvkZoom(btn) {
  const pane = [...btn.closest(".kt").querySelectorAll(".kt-pane")].find((p) => !p.hidden);
  const o = document.createElement("div"); o.className = "kt-zoom";
  o.innerHTML = `<button type="button" class="kt-zoom-x" aria-label="✕">✕</button><div class="kt-zoom-in">${pane.querySelector(".kvk-sheet").outerHTML}</div>`;
  const close = () => { o.remove(); document.removeEventListener("keydown", esc); };
  const esc = (e) => { if (e.key === "Escape") close(); };
  o.querySelector(".kt-zoom-x").onclick = close; document.addEventListener("keydown", esc);
  document.body.appendChild(o);
}
function kvkWeekday(n) { try { return new Intl.DateTimeFormat(HTML_LANG[currentLang] || "en", { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 4 + n))); } catch (e) { return ""; } }   // n = 1 Monday … 6 Saturday
const ul = (items) =>
  `<ul class="prep-list">${items.map((i) => `<li>${rich(i)}</li>`).join("")}</ul>`;

/* the small video window of the tip cards; nothing is loaded from YouTube before a ▶ is tapped.
   The player is told where to be (Sherry 2026-12-30: it must open at the part to watch): start / end in the address, and — because YouTube sometimes
   ignores those after an advert or on a phone — the player's own messages are read: playing outside the part → jump to its start; at its end → stop there, back at the start. */
function openClip(btn) {
  const { yt, s, e, t: title } = btn.dataset;
  const d = document.createElement("dialog"); d.className = "clip-dlg";
  const link = `https://www.youtube.com/watch?v=${yt}&t=${s}s`;
  d.innerHTML = `<div class="clip-h"><b dir="auto"></b><button type="button" class="clip-x" aria-label="✕">✕</button></div>`
    + `<div class="video-wrap"><iframe src="https://www.youtube-nocookie.com/embed/${yt}?start=${s}&end=${e}&autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><a class="clip-yt" href="${link}" target="_blank" rel="noopener">YouTube ↗</a>`;
  d.querySelector("b").textContent = title; const f = d.querySelector("iframe"); if (f) f.title = title;
  d.querySelector(".clip-x").onclick = () => d.close();
  d.addEventListener("click", (ev) => { if (ev.target === d) d.close(); });
  const YT = "https://www.youtube-nocookie.com", S0 = +s, E0 = +e;
  const say = (o) => { try { f.contentWindow.postMessage(JSON.stringify(o), YT); } catch (er) {} }, cmd = (func, args) => say({ event: "command", func, args: args || [] });
  let heard = false, lastJump = 0, n = 0;
  const hello = setInterval(() => { if (heard || ++n > 40) return clearInterval(hello); say({ event: "listening", id: 1, channel: "widget" }); }, 500);
  const onMsg = (ev) => {
    if (ev.origin !== YT || ev.source !== f.contentWindow) return;
    let m; try { m = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data; } catch (er) { return; }
    const i = m && m.info; if (!i || typeof i !== "object") return; heard = true;
    if (typeof i.currentTime === "number") d._t = i.currentTime; if (typeof i.playerState === "number") d._st = i.playerState;
    const now = Date.now();
    if (d._st === 0 || (d._st === 1 && d._t > E0 + 1)) { cmd("pauseVideo"); cmd("seekTo", [S0, true]); lastJump = now; d._st = 2; }   // the part is over: stay on it
    else if (d._st === 1 && typeof d._t === "number" && d._t < S0 - 2 && now - lastJump > 1500) { cmd("seekTo", [S0, true]); lastJump = now; }   // playing before the part (an advert first, or start was ignored)
  };
  window.addEventListener("message", onMsg);
  d.addEventListener("close", () => { clearInterval(hello); window.removeEventListener("message", onMsg); d.remove(); });
  document.body.appendChild(d); d.showModal();
}
function youtubeId(u) {
  const str = String(u || "").trim();
  const m = str.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  if (m) return m[1];
  return /^[\w-]{11}$/.test(str) ? str : null;
}

const EVENT_SCHEDULES = {
  "eternity-reach":       { anchor: Date.UTC(2026, 8, 22), periodDays: 14, activeDays: 1 },
  "viking-vengeance":     { anchor: Date.UTC(2026, 8, 22), periodDays: 14, activeDays: 3 },
  "swordland-showdown":   { anchor: Date.UTC(2026, 8, 28), periodDays: 14, activeDays: 7 },
  "all-out": { anchor: Date.UTC(2026, 8, 25), periodDays: 28, activeDays: 2 },
  "fishing-tournament": { anchor: Date.UTC(2026, 8, 29), periodDays: 28, activeDays: 3 },
  "hall-of-heroes": { anchor: Date.UTC(2026, 11, 20), periodDays: 14, activeDays: 3 },   // every 14 days: Sherry 2026-12-23, from memory (not checked yet). a Deals event, not on the game calendar. Seen 12/20 and 12/21 with a countdown ending 12/23 00:00 UTC; the first day (12/20) is taken from a 3-day run, not seen. One-off until we see it again (2026-12-21)
  "grand-defense": { anchor: Date.UTC(2026, 11, 17), periodDays: 100000, activeDays: 3 },   // first run 12/17–12/19; one-off until we see it repeat (2026-12-17)
  "tri-alliance-clash": { anchor: Date.UTC(2026, 8, 28), periodDays: 28, activeDays: 6 },
  "kvk": { anchor: Date.UTC(2026, 9, 5), periodDays: 28, activeDays: 8 },
  "hero-roulette": { anchor: Date.UTC(2026, 9, 6), periodDays: 14, activeDays: 3 },
  "cesares-fury": { anchor: Date.UTC(2026, 9, 10), periodDays: 21, activeDays: 3 }, // last one ~9/19, this one 10/10–10/12 → every 3 weeks (check 10/31)
  "governor-duel": { anchor: Date.UTC(2026, 10, 15), periodDays: 100000, activeDays: 7 }, // first run 11/15 (Sun sign-up) – 11/21; one-off until we see it repeat (2026-11-16)
  "fantasy-theater": { anchor: Date.UTC(2026, 10, 10), periodDays: 100000, activeDays: 6 }, // one-off (irregular): 11/10 00:00 – 11/15 24:00 UTC (Sherry 2026-11-11)
  "harvest-celebration": { anchor: Date.UTC(2026, 10, 24), periodDays: 100000, activeDays: 7 }, // one-off until we see it repeat: 11/24 00:00 – 11/30 24:00 UTC (in-game timer 2026-11-24); Alliance Feast on 12/1
  "blizzard-brawl": { anchor: Date.UTC(2026, 11, 3), periodDays: 100000, activeDays: 2 }, // first run 12/3 00:00 – 12/4 24:00 UTC (in-game event card); one-off until we see it repeat
  "wavebound-voyage": { anchor: Date.UTC(2026, 9, 20), periodDays: 28, activeDays: 5 }, // seen 10/20 and 11/17 (28 days apart), 5 days each; the game renames it every run
  "sanctuary-battle": { anchor: Date.UTC(2026, 9, 6), periodDays: 7, activeDays: 4 } // in-game calendar: Tue 00:00 – Fri 24:00 UTC every week (sign-up first, contest phase at the voted time slot)
};

/* Bear Hunt runs every 2 days; kept apart from EVENT_SCHEDULES so its guide link always shows */
const BEAR_SCHED = { anchor: Date.UTC(2026, 9, 7), periodDays: 2, activeDays: 1 };
/* one-off events that only have an announcement (no guide): shown on the Today card, tap → that announcement.
   match = text in the announcement's English title; start = first day (UTC); days = how long */
const ANN_EVENTS = [
];
/* events with no guide and no announcement, straight from the in-game calendar: shown on the Today card and the month
   calendar with their official name (data/event-names.js) and times. h = [from, to] UTC hours.
   fight = true (every day is a battle) or the battle's day number (Sanctuary: day 4 = Friday); no fight = just an event, no ⚔️ (Sherry 2026-11-06) */
const NOTE_EVENTS = [
  // Castle Battle is every other Saturday, 5 h; on KvK weeks it's the cross-kingdom one (KvK's day 6: 10/10, 11/7 …), so ours comes every 28 days
  { name: "Castle Battle", emoji: "🏰", start: "2026-10-24", every: 28, days: 1, h: [12, 17], fight: true },   // in-game calendar: 10/24 12:00 – 17:00 UTC
  { name: "Finder's Fortune", emoji: "🔍", start: "2026-10-11", every: 28, days: 3 },
  { name: "Champion's Way", emoji: "🛡️", start: "2026-12-23", every: 14, days: 3 },   // 12/23 00:00 – 12/25 24:00 UTC (game calendar); every 14 days from Kingshot Optimizer's K2189 calendar (Sherry 2026-12-23)
  { name: "Champagne Fair", emoji: "🥂", start: "2026-11-23", every: 28, days: 2 },   // Mon 00:00 – Tue 24:00 UTC (game calendar 2026-11-22); every 28 days — Sherry 2026-11-22
  // weekly / 28-day events from the officer calendar with no guide page (Sherry 2026-11-06: put them on the home calendar too)
  { name: "Sanctuary Battle", emoji: "🏯", start: "2026-10-06", every: 7, days: 4, fight: 4 },        // Tue – Fri, contest at the voted slot
  { name: "Alliance Championship", emoji: "🏆", start: "2026-09-28", every: 7, days: 7, todo: [1, 2] },   // 📝 day 1–2: sign up + update your teams (Sherry 2026-11-06)
  { name: "Alliance Mobilization", emoji: "🔥", start: "2026-09-28", every: 28, days: 7 },
  { name: "Alliance Brawl", emoji: "🤜", start: "2026-10-12", every: 28, days: 7 },
  { name: "Merchant Empire", emoji: "🐫", start: "2026-10-12", every: 28, days: 7 },
  { name: "Call of the Sovereign", emoji: "📯", start: "2026-10-13", every: 28, days: 3 },
  { name: "Strongest Governor", emoji: "💪", start: "2026-10-19", every: 28, days: 7 },
  { name: "Golden Glaives", emoji: "🪙", start: "2026-10-19", every: 14, days: 2 },
  { name: "Kingdom Transfer", emoji: "🧳", start: "2026-11-08", every: 56, days: 7 },   // 11/08 (game calendar) and 01/03 (Kingshot Optimizer K2189) → every 56 days, not checked yet
  // from Kingshot Optimizer's K2189 calendar (Sherry 2026-12-23: "we need the other events"); cycles are theirs, not checked in game yet
  { name: "Mystic Divination", emoji: "🔮", start: "2026-12-11", every: 28, days: 2 },   // game calendar 12/11 – 12/12 UTC
  { name: "Blizzard Brawl", emoji: "❄️", start: "2026-12-03", every: 28, days: 2 },
  { name: "Treasure Cove", emoji: "🏝️", start: "2026-11-30", every: 28, days: 7 },   // KvK week, Mon – Sun
  { name: "Buccaneer Bounty", emoji: "🏴‍☠️", start: "2026-12-02", every: 51, days: 7 },   // game calendar 12/02 – 12/08; next 01/22 from Kingshot Optimizer (51 days). Their run after that is 02/24 (33 days), so no fixed cycle yet — check after 01/22
  // the three 2-day ranking events, every 14 days (cycles from Sherry's ranking-reward mails, 2026-11-18; see js/officer/events.js)
  { name: "Armament Competition", emoji: "⚒️", start: "2026-11-09", every: 14, days: 2 },
  // no guide page yet, so it was on no calendar (Sherry 2027-01-02: the run of 01/02 was missing). tk = its key for our set time and battle day (data/event-times.json)
  { name: "Cesares Fury", emoji: "🗡️", start: "2026-10-10", every: 21, days: 3, tk: "cesares-fury" },
  // new event, first run 2027-01-04 00:00 – 01-10 24:00 UTC (game calendar, seen 2026-12-31); the game's feed did not list it yet on 2027-01-02. One-off until we see it repeat
  { name: "Bastion Breakout", emoji: "🚩", start: "2027-01-04", days: 7 },
  { name: "Officer Project", emoji: "🎖️", start: "2026-11-11", every: 14, days: 2 },
  { name: "Defeat nearby beasts", emoji: "🐺", start: "2026-11-03", every: 14, days: 2 },
  //   // 11/08–11/14 (in-game calendar); probably periodic — add `every` once the next one is known   // 尋物奇緣: 10/11–10/13, 11/08–11/10 → every 28 days, 3 days (Sherry 2026-11-06)
];
const noteName = (ev) => (typeof EVENT_NAMES !== "undefined" && EVENT_NAMES[ev.name] && (EVENT_NAMES[ev.name][currentLang] || EVENT_NAMES[ev.name].en)) || ev.name;
/* our alliance's fixed times (UTC hours) — set as close to Bear Hunt as possible */
const EVENT_TIMES = { "bear-hunt": [13, 22, 19], "swordland-showdown": [2, 14], "tri-alliance-clash": [14, 21], "viking-vengeance": [14, 23], "cesares-fury": [22 + 35 / 60], "eternity-reach": [3, 5, 11, 14, 16, 18] };
/* officers set these on the officer Events tab → data/event-times.json ("13:30" → 13.5); the ⏰ timers read them too */
const hmToH = (v) => { const m = String(v).match(/^(\d{1,2})(?::(\d{2}))?$/); return m && +m[1] < 24 && +(m[2] || 0) < 60 ? +m[1] + (+(m[2] || 0)) / 60 : null; };
const hToHM = (h) => String(Math.floor(h)).padStart(2, "0") + ":" + String(Math.round((h % 1) * 60)).padStart(2, "0");
/* which day of the event the battle is (officer Events tab → "days" in event-times.json): -1 = last day, 1.. = that day, missing = every day */
const FIGHT_DAY = { "swordland-showdown": -1, "tri-alliance-clash": -1, "viking-vengeance": -1, "cesares-fury": 1, "kvk": 6 };
/* days after the battle that are a phase of their own (KvK: 2 repair days — heal with first-aid kits) */
const REPAIR_DAYS = { "kvk": [7, 8] }, REPAIR_EMOJI = "💊";
/* events whose prep days matter as much as the battle: prep keeps the guide emoji at full strength, the battle day gets its own */
const PHASED = { "kvk": { fight: "💥" } };
/* events with a guide but no battle: the calendar shows them without ⚔️ and without "not the battle day" (Sherry 2026-11-06) */
const NO_FIGHT = new Set(["fishing-tournament", "hero-roulette", "wavebound-voyage", "fantasy-theater", "harvest-celebration"]);
const isRepairDay = (k, dayIdx) => (REPAIR_DAYS[k] || []).includes(dayIdx + 1);
/* times on different days of the run (event-times.json "timeDays": the n-th time → that day of the run, e.g. Viking: 13:00 on day 3, 22:00 on day 1) */
const TIME_DAY = {};
const timesOnDay = (k, day) => (TIME_DAY[k] && day ? (EVENT_TIMES[k] || []).filter((_, i) => TIME_DAY[k][i] === day) : EVENT_TIMES[k]);
const isFightDay = (k, dayIdx, activeDays) => { if (TIME_DAY[k]) return TIME_DAY[k].includes(dayIdx + 1); if (!(k in FIGHT_DAY)) return true; const f = FIGHT_DAY[k] < 0 ? activeDays + FIGHT_DAY[k] : FIGHT_DAY[k] - 1; return dayIdx === f; };
fetch("data/event-times.json?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => {
  if (!d) return;
  let changed = false;
  for (const [k, n] of Object.entries(d.days || {})) { if (+n >= 1) FIGHT_DAY[k] = +n; else if (+n === 0) delete FIGHT_DAY[k]; changed = true; }
  for (const [k, v] of Object.entries(d.timeDays || {})) if (Array.isArray(v) && v.length) { TIME_DAY[k] = v.map(Number); changed = true; }
  for (const [k, v] of Object.entries(d)) { if (k === "timeDays") continue; const hs = (Array.isArray(v) ? v : []).map(hmToH).filter((x) => x != null); if (hs.length) { EVENT_TIMES[k] = hs; changed = true; } }
  if (changed && langChosen) renderAll();
}).catch(() => {});

/* Schedules edited on the officer Events tab (data/events-x7k2p9.json, "sched") replace the ones above */
fetch("data/events-x7k2p9.json?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((f) => {
  if (!f || !f.sched) return;
  let changed = false;
  for (const [k, v] of Object.entries(f.sched)) {
    const a = Date.parse(v.anchor + "T00:00:00Z");
    if (k === "bear-hunt" && !isNaN(a) && v.periodDays > 0) { Object.assign(BEAR_SCHED, { anchor: a, periodDays: v.periodDays, activeDays: v.activeDays || 1 }); changed = true; continue; }
    if (!EVENT_SCHEDULES[k] || isNaN(a) || !(v.periodDays > 0) || !(v.activeDays > 0)) continue;
    EVENT_SCHEDULES[k] = { anchor: a, periodDays: v.periodDays, activeDays: v.activeDays };
    changed = true;
  }
  if (changed && langChosen) renderAll();
}).catch(() => {});

function isEventActive(key) {
  const sched = EVENT_SCHEDULES[key];
  if (!sched) return true; // 沒設定排程的攻略一律顯示
  return !!runAt(sched, Math.floor(Date.now() / 86400000) * 86400000, key);
}

/* 🎮 The game's own calendar (data/game-events.json, refreshed every day from the in-game calendar) corrects the fixed
   "anchor + every N days" schedules (Sherry 2026-12-15: the calendar must follow the game — a Voyage that wasn't on, Officer
   Project / Defeat nearby beasts missing). Same rules as the officer Events tab:
   - a run the game has shown is used as it is;
   - days the game calendar already covers (from 2026-12-07, its first day, to 3 days after the last fetch) show only what the game shows;
   - later days repeat the game's newest runs every N days (every run inside the last period, so pairs like Armament Competition stay pairs);
   - events the game calendar never lists (Bear Hunt, Castle Battle …) keep their own schedule. */
let GAMECAL = null;
const GAME_FROM = Date.UTC(2026, 11, 7);
const GAME_NAME = { "eternity-reach": "Eternity's Reach", "viking-vengeance": "Viking Vengeance", "swordland-showdown": "Swordland Showdown", "all-out": "All Out",
  "kvk": "Kingdom of Power", "hero-roulette": "Hero Roulette", "cesares-fury": "Cesares Fury", "governor-duel": "Governor Duel", "grand-defense": "Grand Defense", "sanctuary-battle": "Sanctuary Battle" };
const GAME_SHIFT = { "kvk": 2 };   // the game's Kingdom of Power bar starts with 2 days of matchmaking before our day 1
const GAME_ONLY = new Set(["wavebound-voyage"]);   // renamed by the game every run: on covered days only the game can say it is on
function runAt(sc, day, key, gname) {   // → { r: day index in the run (0 = first day), days } or null
  const DAY = 86400000, per = sc.periodDays, act = sc.activeDays;
  const sched = () => { const n = Math.floor((day - sc.anchor) / DAY); if (n < 0) return null; const r = n % per; return r < act ? { r, days: act } : null; };
  if (!GAMECAL || !GAMECAL.events) return sched();
  const known = Math.floor(Date.parse(GAMECAL.updated) / DAY) * DAY + 3 * DAY, name = gname || GAME_NAME[key], g = name && GAMECAL.events[name];
  if (!g || !(g.runs || []).length) { const o = sched(); if (o && GAME_ONLY.has(key)) { const st = day - o.r * DAY; if (st >= GAME_FROM && st <= known) return null; } return o; }   // a whole run that would have started on covered days is not on
  const sh = GAME_SHIFT[key] || 0;
  const real = g.runs.map(([b, e]) => { const st = Math.floor(b * 1000 / DAY) * DAY + sh * DAY; return { st, en: sh ? st + act * DAY : Math.ceil(e * 1000 / DAY) * DAY }; }).sort((x, y) => x.st - y.st);
  for (const x of real) if (day >= x.st && day < x.en) return { r: Math.round((day - x.st) / DAY), days: Math.round((x.en - x.st) / DAY) };
  if (day < real[0].st - 3 * DAY) return sched();
  const last = real[real.length - 1];
  if (day <= known || day < last.en || per >= 1000) return null;
  for (const x of real.filter((x) => x.st > last.st - per * DAY)) {
    const k = Math.floor((day - x.st) / (per * DAY)); if (k < 1) continue;
    const st = x.st + k * per * DAY; if (st > known && day < st + (x.en - x.st)) return { r: Math.round((day - st) / DAY), days: Math.round((x.en - x.st) / DAY) };
  }
  return null;
}
const noteSched = (ev) => ({ anchor: Date.parse(ev.start + "T00:00:00Z"), periodDays: ev.every || 100000, activeDays: ev.days });
fetch("data/game-events.json?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.events) { GAMECAL = j; if (langChosen) renderAll(); } }).catch(() => {});

/* ---- Hero cards ---------------------------------------------------- */
const hcFilter = { gen: 0, troop: "", role: "" };
const HC_TROOP_ICON = { infantry: "🛡️", cavalry: "🐎", archer: "🏹" };
const HC_ROLES = ["bl", "bj", "pl", "gl", "pj", "so", "ar"];
function hcVal(v) {
  if (v === "y") return "✅";
  if (v === "n") return "❌";
  if (v === "c") return "⚠️";
  return /^★/.test(v || "") ? `<span class="hc-stars">${escapeHtml(v)}</span>` : "—";
}
const hcGood = (v) => v === "y" || /^★/.test(v || "");
/* Widget, where the shards come from, how far to raise, how long the hero is used: from the 🧬 report (data/hero-extra.js, made by scripts/build-hero-extra.js) */
function hcExtra(id) {
  const X = window.HERO_EXTRA;
  if (!X) { if (!hcExtra.asked) { hcExtra.asked = 1; const sc = document.createElement("script"); sc.src = "data/hero-extra.js"; sc.onload = () => { const r = document.getElementById("hcRoot"); if (r) r.innerHTML = heroCardsHtml(); }; document.body.appendChild(sc); } return ""; }
  const rows = ((X.cards[currentLang] || X.cards.en)[id] || []).map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd dir="auto">${escapeHtml(v)}</dd>`).join("");
  return rows ? `<dl class="hc-extra">${rows}</dl>` : "";
}
function heroCardsHtml() {
  const U = HERO_CARD_UI, f = hcFilter;
  const gens = [...new Set(HERO_CARDS.map((h) => h.gen))];
  const chip = (on, k, v, label) => `<button type="button" class="hc-chip${on ? " on" : ""}" onclick="hcSet('${k}','${v}')">${label}</button>`;
  const bar = `<div class="hc-filters">
    <div class="hc-row">${chip(!f.gen, "gen", 0, escapeHtml(t(U.all)))}${gens.map((g) => chip(f.gen === g, "gen", g, escapeHtml(t(U.gen).replace("{n}", g)))).join("")}</div>
    <div class="hc-row">${chip(!f.troop, "troop", "", escapeHtml(t(U.all)))}${["infantry", "cavalry", "archer"].map((x) => chip(f.troop === x, "troop", x, `${HC_TROOP_ICON[x]} ${escapeHtml(term(x))}`)).join("")}</div>
    <label class="hc-row hc-role">${escapeHtml(t(U.goodFor))}
      <select onchange="hcSet('role',this.value)"><option value="">${escapeHtml(t(U.anyRole))}</option>
      ${HC_ROLES.map((r) => `<option value="${r}"${f.role === r ? " selected" : ""}>${rich(t(U.roles[r]))}</option>`).join("")}</select></label>
    <div class="legend">${escapeHtml(t(U.legend))}</div>
  </div>`;
  const list = HERO_CARDS.filter((h) => (!f.gen || h.gen === f.gen) && (!f.troop || h.troop === f.troop) && (!f.role || (h.r && hcGood(h.r[f.role]))));
  const card = (h) => {
    const tx = h.t[currentLang] || h.t.en;
    const roles = h.r
      ? `<ul class="hc-roles">${HC_ROLES.filter((r) => h.r[r]).map((r) => `<li class="${f.role === r ? "hl" : ""}"><span>${rich(t(U.roles[r]))}</span><span class="hc-v">${hcVal(h.r[r])}</span></li>`).join("")}</ul>`
      : `<p class="hc-note">${escapeHtml(t(U.noRatings))}</p>`;
    return `<div class="hc-card">
      <div class="hc-art"><img src="figures/heroes/hero_${h.id}.webp" alt="${escapeHtml(term(h.id))}" loading="lazy" onerror="this.remove()">${h.rarity === "SSR" ? `<b class="hc-gen"><i>S</i>${h.gen}</b>` : ""}
        <div class="hc-head"><div class="hc-name">${escapeHtml(term(h.id))}</div>
          <div class="hc-tags"><span class="hc-tag r-${h.rarity}">${h.rarity}</span><span class="hc-tag">${escapeHtml(t(U.gen).replace("{n}", h.gen))}</span>
          <span class="hc-tag">${HC_TROOP_ICON[h.troop]} ${escapeHtml(term(h.troop))}</span><span class="hc-tag">${h.kind === "growth" ? "🔨" : "⚔️"} ${escapeHtml(t(U[h.kind]))}</span></div></div></div>
      <div class="hc-body">${roles}${ul(tx.sum || [])}${hcExtra(h.id)}${tx.quip ? `<p class="hc-quip">“${rich(tx.quip)}”</p>` : ""}</div>
    </div>`;
  };
  return bar + (list.length ? `<div class="hc-grid">${list.map(card).join("")}</div>` : `<p class="legend">${escapeHtml(t(U.none))}</p>`);
}
function hcSet(k, v) {
  hcFilter[k] = k === "gen" ? Number(v) : v;
  const root = document.getElementById("hcRoot");
  if (root) root.innerHTML = heroCardsHtml();
}

const ITEM_ICONS = new Set(["tidalCommon", "tidalPremium", "tidalExquisite", "tidalMajestic", "mythicGeneralShard", "luckyGearChest", "forgehammer", "enhXpPart100", "mithril", "gearBoostChest", "charmGuide", "charmDesign", "charmMatChest", "gems", "speed5m", "speed1h"]);   // pictures in figures/items/
const BLOCKS = {
  h: (b) => `<h3 class="section-h"${b.id ? ` id="sec-${escapeHtml(b.id)}"` : ""}>${rich(b.text)}</h3>`,
  /* a button that scrolls to a heading with that id in the same guide (the hash is used for routing, so no #anchor links) */
  jump: (b) => `<button type="button" class="guide-link-btn jump-btn" onclick="(document.getElementById('sec-${escapeHtml(b.to)}')||{}).scrollIntoView&&document.getElementById('sec-${escapeHtml(b.to)}').scrollIntoView({behavior:'smooth',block:'start'})"><span dir="auto">${rich(b.text)}</span><span class="arrow">›</span></button>`,
  sub: (b) => `<h4 class="sub-h">${rich(b.text)}</h4>`,
  p: (b) => `<p>${rich(b.text)}</p>`,
  list: (b) => ul(b.items),
  /* 🏛️ this week's Sanctuary split (Sherry 2026-11-25): the list changes with the phase — one a week, from Sat 00:00 UTC — so the page works out
     the phase from the date and shows that week's row of GUIDES["new-here"].sanc, with the dates it is for. Fortresses are the same every week. */
  sancweek: (b) => { const S = (GUIDES["new-here"] || {}).sanc; if (!S) return "";
    const wk = 7 * 864e5, t0 = Date.parse(S.p1 + "T00:00:00Z"), w = Math.floor((Date.now() - t0) / wk), p = ((w % 8) + 8) % 8;
    const md = (ms) => new Date(ms).toISOString().slice(5, 10), from = t0 + w * wk;
    const fill = (s, o) => String(s || "").replace(/\{(\w)\}/g, (m, k) => (k in o ? o[k] : m));
    const rows = Object.keys(S.plan).map((g) => `${g}: {sanctuary} ${S.plan[g][p].join(", ")}${S.fort[g] ? ` · ${b.fort} ${S.fort[g]}` : ""}`);
    return `<div class="nap-card"><div class="nap-t">🗓️ ${rich(fill(b.phase, { s: S.s1 + Math.floor(w / 8), p: p + 1 }))}</div>${ul(rows)}<p>⚠️ ${rich(fill(b.note, { a: md(from), b: md(from + wk - 864e5) }))}</p></div>`; },
  callout: (b) => `<div class="callout flat">${rich(b.text)}</div>`,
  /* 🎁 reward comparison table (Sherry 2026-11-17: the voyage event's rewards per run, side by side, with the item pictures).
     A cell can name an item as ::termKey:: → its picture (figures/items/<key>.png) when we have one, otherwise the item's name;
     ::termKey+:: = picture and name. Pictured items without their name get a small legend under the table. */
  rtable: (b) => { const used = [];
    const nameOf = (k) => escapeHtml(GLOSSARY[k] ? term(k) : String((b.names || {})[k] || k).replace(/\{(\w+)\}/g, (m, id) => (GLOSSARY[id] ? term(id) : m)));   // b.names: items that are not glossary terms (e.g. "5m General Speedup")
    const cell = (c) => rich(String(c)).replace(/::(\w+?)(\+?)::/g, (m, k, plus) => { const n = nameOf(k);
      if (!ITEM_ICONS.has(k)) return n; if (!plus && !used.includes(k)) used.push(k);
      return `<img class="it-ic" src="figures/items/${k}.png" alt="${n}" title="${n}" loading="lazy">${plus ? " " + n : ""}`; });
    const figs = (h) => h.replace(/@@(figures\/[\w\/.-]+\.(?:webp|png|jpe?g))@@/g, (m, src) => `<a class="rt-fig" href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="" loading="lazy"></a>`);   // a picture in a cell (tap = full size)
    const body = (b.rows || []).map((r) => `<tr>${r.map((c, i) => i ? `<td>${figs(cell(c).replace(/ · /g, "<br>"))}</td>` : `<th scope="row">${cell(c)}</th>`).join("")}</tr>`).join("");
    return `<div class="rt-wrap${b.narrow ? " narrow" : ""}"><table class="rt c${(b.head || []).length}${b.w1 ? " w1" : ""}${b.cls ? " " + escapeHtml(b.cls) : ""}"><thead><tr>${(b.head || []).map((h) => `<th>${cell(h)}</th>`).join("")}</tr></thead><tbody>${body}</tbody></table></div>`
      + (used.length ? `<div class="rt-legend">${used.map((k) => `<span><img class="it-ic" src="figures/items/${k}.png" alt=""> ${nameOf(k)}</span>`).join("")}</div>` : ""); },
  /* the NAP rule: its own card so it stands out (Armada asked), alliance tags as chips */
  nap: (b) => `<div class="nap-card"><div class="nap-t">${rich(b.text)}</div><div class="nap-tags">${(b.tags || []).map((t) => `<span class="nap-tag" dir="ltr">${escapeHtml(t)}</span>`).join("")}</div></div>`,
  /* home page: the short NAP card — tapping it opens the 🤝 NAP Rules guide */
  napHome: (b) => `<button type="button" class="nap-card nap-home" onclick="switchGuide('nap-rules')"><div class="nap-t">${rich(b.text)}</div><div class="nap-tags">${(b.tags || []).map((t) => `<span class="nap-tag" dir="ltr">${escapeHtml(t)}</span>`).join("")}</div><div class="nap-more">${escapeHtml(b.more || "")}</div></button>`,
  /* 📍 Where's my spot?: the live hive map (filled by spotInit below) */
  spot: () => `<div class="spot-app" id="spotApp"></div>`,
  /* a button that opens another guide */
  /* one line to copy (e.g. the 亗 ᴺᵉˣᵘˢ亗 name format on 🔰 New here?) */
  copy: (b) => `<div class="copy-line"><code dir="ltr">${escapeHtml(b.value || "")}</code><button type="button" class="spot-copy" data-v="${escapeHtml(b.value || "")}" onclick="copyText(this.dataset.v).then(() => { const o = this.textContent; this.textContent = '✓'; setTimeout(() => { this.textContent = o; }, 1500); })">📋 ${escapeHtml(b.label || "Copy")}</button></div>`,
  goto: (b) => `<button type="button" class="guide-link-btn" onclick="switchGuide('${escapeHtml(b.to)}')"><span>${rich(b.text)}</span></button>`,
  /* a closed box: the title shows, the blocks inside open on tap (details that most readers don't need yet) */
  fold: (b, g) => `<details class="fold"${b.id ? ` id="sec-${escapeHtml(b.id)}"` : ""}><summary>${rich(b.title)}</summary><div class="fold-body">${(b.blocks || []).map((x) => (BLOCKS[x.type] || (() => ""))(x, g)).join("")}</div></details>`,
  img: (b) => `<img class="fig" src="${escapeHtml(b.src)}" alt="${escapeHtml(b.alt || "")}" loading="lazy">`,
  /* 🎬 battle tips: each one folds open — ▶ with the part of the video it plays, from – to (Sherry 2026-12-30: the clip's length alone, "1:20", read like a start time; a small window plays the clip from its start to its end second), the text, the steps in pictures */
  tips: (b) => (b.items || []).map((c) => `<details class="tip-s"><summary><span class="emoji">${c.e}</span><span class="tip-t" dir="auto">${rich(c.t)}</span></summary><div class="tip-b">${(c.v || []).map((v) => { const mm = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`; return `<button type="button" class="clip-btn" onclick="openClip(this)" data-yt="${v.yt}" data-s="${v.s}" data-e="${v.e}" data-t="${escapeHtml(c.t)}">▶ <span dir="ltr">${mm(v.s)} – ${mm(v.e)}</span><small dir="auto">${escapeHtml(v.by)}</small></button>`; }).join("")}<p dir="auto">${rich(c.p)}</p>${(c.s || []).length ? `
    <ol class="tip-grid">${c.s.map((x, i) => `<li><img src="${x.img}" alt="" loading="lazy"><span dir="auto"><b>${i + 1}</b> ${rich(x.p)}</span></li>`).join("")}</ol><small class="tip-by" dir="ltr">📷 ${escapeHtml(c.by)} · YouTube</small>` : ""}</div></details>`).join(""),
  video: (b) => {
    const cap = b.caption ? `<p class="legend">${rich(b.caption)}</p>` : "";
    const yt = b.url ? youtubeId(b.url) : null;
    if (yt) {
      return `<div class="video-wrap"><iframe src="https://www.youtube-nocookie.com/embed/${yt}" title="${escapeHtml(b.alt || "Video")}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>${cap}`;
    }
    if (b.src) {
      return `<video class="fig${b.poster && !b.wide ? " clip" : ""}" controls playsinline preload="${b.poster ? "none" : "metadata"}"${b.poster ? ` poster="${escapeHtml(b.poster)}"` : ""} src="${escapeHtml(b.src)}"></video>${cap}`;   // with a poster picture nothing of the video is fetched until it is played (the Bear Hunt guide has 15 clips)
    }
    return "";
  },

  /* Highlighted summary box: a bold title and a bullet list, with an accent border so it stands out */
  box: (b) => `<div class="callout flat" style="border:2px solid var(--accent);border-radius:12px">
    ${b.title ? `<div style="font-weight:800;font-size:1.05em;margin-bottom:.4em">${rich(b.title)}</div>` : ""}${ul(b.items || [])}</div>`,

  /* Numbered steps, each with an optional screenshot (screenshots of any shape are shown at a similar size) */
  steps: (b) => `<ol class="shot-steps" style="padding-inline-start:1.4em;margin:0 0 1em">${(b.items || []).map((it) => `
    <li style="margin:0 0 1.2em">${rich(it.text)}${it.img ? `
      <img src="${escapeHtml(it.img)}" alt="${escapeHtml(it.alt || "")}" loading="lazy" onerror="this.remove()"
        style="display:block;margin:.6em auto 0;width:auto;height:auto;max-width:min(100%,360px);max-height:420px;border-radius:12px;border:1px solid var(--rule);box-shadow:0 2px 8px var(--shadow)">` : ""}
    </li>`).join("")}</ol>`,

  /* Hero cards: one card per hero with filters (data: HERO_CARDS / HERO_CARD_UI in data/content.js) */
  herocards: () => (typeof HERO_CARDS === "undefined" ? "" : `<div id="hcRoot">${heroCardsHtml()}</div>`),

  cards: (b) => `<div class="card-grid">${(b.items || []).map((c) => `
    <div class="info-card">
      ${c.img ? `<img class="info-card-img" src="${escapeHtml(c.img)}" alt="${escapeHtml(c.alt || "")}" loading="lazy" onerror="this.remove()">` : ""}
      <div class="info-card-body">
        ${c.title ? `<div class="info-card-title">${rich(c.title)}</div>` : ""}
        ${c.meta ? `<div class="info-card-meta">${rich(c.meta)}</div>` : ""}
        ${c.lines ? ul(c.lines) : ""}
      </div>
    </div>`).join("")}</div>`,

  buildings: (b, g) => {
    const legend = b.legend ? `<p class="legend">${rich(b.legend)}</p>` : "";
    const wrapB = (h) => (b.fold ? `<details class="fold"><summary>📊 ${rich(b.legend || "")}</summary><div class="fold-body">${h}</div></details>` : legend + h);   // fold: the score cards start closed (Sherry 2026-12-26: the page was too long)
    return wrapB(g.buildings.map((x) => {
      if (x.gather) {
        return `<div class="bld-card"><div class="bld-head"><span class="bld-name">${rich(`{${x.id}}`)}</span></div>
          <div class="bld-meta">${rich(b.gather)}</div></div>`;
      }
      const c = b.cols;
      return `<div class="bld-card">
        <div class="bld-head">
          <span class="bld-name">${rich(`{${x.id}}`)}</span>
          <span class="tag pr-${x.priority}">${escapeHtml(b.priority[x.priority])}</span>
        </div>
        <div class="bld-pts">
          <div><span>${escapeHtml(c.first)}</span><bdi dir="ltr">${fmt(x.first[0])} / ${fmt(x.first[1])}</bdi></div>
          <div><span>${escapeHtml(c.hold)}</span><bdi dir="ltr">+${fmt(x.hold[0])} / +${fmt(x.hold[1])}</bdi> <bdi dir="ltr">${escapeHtml(c.perMin)}</bdi></div>
        </div>
        <div class="bld-meta">${escapeHtml(c.open)}${escapeHtml(c.sep != null ? c.sep : "：")}${x.opens} ${escapeHtml(c.min)} · ${rich(b.purposes[x.id] || "")}</div>
      </div>`;
    }).join(""));
  },

  zones: (b, g) => g.zones.map((z) => {
    const items = z.items.map((i) =>
      `<li>${i.n ? `#${i.n} ` : ""}${rich(`{${i.id}}`)}${i.x ? ` ×${i.x}` : ""}</li>`).join("");
    return `<div class="zone-card zone-${z.color}"><div class="zone-title">${rich(b.labels[z.color])}</div><ul>${items}</ul></div>`;
  }).join(""),

  /* 🗓️ KvK cheat-sheets (Nia's three pictures, rebuilt as page blocks): the phase timeline, what to use on which prep day,
     and the biggest point items per day. Day colours: Day 1 orange · 2 green · 3 teal · 4 yellow · 5 coral. */
  /* the three cheat-sheets as tabs: one shows at a time; each keeps Nia's wide layout and scrolls sideways on a phone */
  kvktabs: (b, g) => {
    const r = (x) => BLOCKS[x.type](x, g);
    const tabs = b.tabs.map((x, i) => `<button type="button" class="kt-btn${i ? "" : " on"}" onclick="kvkTab(this,${i})">${rich(x.tab)}</button>`).join("");
    return `<div class="kt"><div class="kt-bar" role="tablist">${tabs}<button type="button" class="kt-zoom-btn" onclick="kvkZoom(this)" aria-label="⛶">⛶</button></div>${b.tabs.map((x, i) => `<div class="kt-pane"${i ? " hidden" : ""}><div class="ks-scroll">${r(x)}</div></div>`).join("")}</div>`;
  },
  kvkflow: (b) => {
    const wd = kvkWeekday;
    const phases = b.phases.map((ph, i) => `<div class="kf-ph kc-${["o", "g", "y", "t"][i]}"><div class="kf-hd"><span class="kf-n">${i + 1}</span><div><b>${rich(ph.title)}</b><small>${rich(ph.tag)}</small></div></div>${ul(ph.lines)}</div>`).join('<span class="kf-arrow" aria-hidden="true"></span>');
    const days = b.days.map((d, i) => `<div class="kf-day kc-d${i + 1}"><b>${rich(d.label)}</b> <span>${rich(d.theme)}</span><small>${d.when ? rich(d.when) : escapeHtml(wd(i + 1))}</small></div>`).join("");
    return `<div class="kvk-sheet"><h3 class="ks-t">${rich(b.title)}</h3><p class="ks-sub">${rich(b.sub)}</p><div class="kf">${phases}</div><div class="ks-lab">${rich(b.daysTitle)}</div><div class="kf-days">${days}</div></div>`;
  },
  kvkitems: (b) => {
    const days = b.days.map((d, i) => `<div class="ki-row kc-d${i + 1}"><div class="ki-day"><b>${rich(d.label)}</b><span>${rich(d.theme)}</span></div><ul class="ki-list">${d.items.map((x) => `<li>${rich(x)}</li>`).join("")}</ul></div>`).join("");
    const notes = b.notes.map((n) => `<div class="ki-note kc-${n.color}"><b>${rich(n.title)}</b><ul class="ki-list">${n.lines.map((x) => `<li>${rich(x)}</li>`).join("")}</ul></div>`).join("");
    return `<div class="kvk-sheet"><h3 class="ks-t">${rich(b.title)}</h3><p class="ks-sub">${rich(b.sub)}</p><div class="ki"><div class="ki-days">${days}</div><div class="ki-notes">${notes}</div></div></div>`;
  },
  kvkpoints: (b) => {
    const cols = b.days.map((d, i) => `<div class="kq-col kc-d${i + 1}"><div class="kq-hd"><b>${rich(d.label)}</b><span>${rich(d.theme)}</span></div><div class="kq-rows">${d.rows.map(([v, n]) => `<div><b>${escapeHtml(v)}</b><span>${rich(n)}</span></div>`).join("")}</div></div>`).join("");
    return `<div class="kvk-sheet"><h3 class="ks-t">${rich(b.title)}</h3><p class="ks-sub">${rich(b.sub)}</p><div class="kq">${cols}</div><div class="kq-foot"><b>${rich(b.foot.title)}</b>${b.foot.lines.map((x) => `<div>${rich(x)}</div>`).join("")}</div></div>`;
  },
  /* ⚔️ the battle as a drawn timeline (Sherry 2026-12-26: "畫一個時間軸… 可以用成直的 這樣就不用一定要往旁邊滑"): time runs down, one column per role.
     rows: [{ id, name, bars: [[from, to, colour, text]] }]; a role with one bar for the whole battle is a line under the chart instead of a column.
     The column (or line) of the role picked at the top of the guide is lit (goJump). */
  tlchart: (b) => { const whole = (r) => r.bars.length === 1 && r.bars[0][0] === 0 && r.bars[0][1] === 60, cols = (b.rows || []).filter((r) => !whole(r)), notes = (b.rows || []).filter(whole);
    const row = (a2, z) => `grid-row:${a2 + 2}/${z + 2}`;
    return `<div class="tlv" style="grid-template-columns:30px repeat(${cols.length},minmax(0,1fr))">
      <div class="tlv-c"></div>${cols.map((r, i) => `<div class="tlv-h" style="grid-column:${i + 2}"${r.id ? ` data-role="${escapeHtml(r.id)}"` : ""}>${rich(r.name)}</div>`).join("")}
      ${(b.phases || []).map(([a2, z, tx]) => `<div class="tlv-ax" style="grid-column:1;${row(a2, z)}">${(b.marks || []).some(([m]) => m === a2) ? "" : `<b dir="ltr">${a2}</b>`}<span>${rich(tx)}</span></div>`).join("")}
      ${cols.map((r, i) => r.bars.map(([a2, z, c2, tx]) => `<div class="tlc-b ${c2}" style="grid-column:${i + 2};${row(a2, z)}"${r.id ? ` data-role="${escapeHtml(r.id)}"` : ""}><span>${rich(tx)}</span></div>`).join("")).join("")}
      ${(b.marks || []).map(([m]) => `<i class="tlv-m" style="grid-column:1/-1;grid-row:${m + 2}"><b dir="ltr">${m}</b></i>`).join("")}
    </div>
    <ul class="tlv-notes">${(b.marks || []).filter(([, tx]) => tx).map(([m, tx]) => `<li><b class="tlv-t" dir="ltr">${m}:00</b> ${rich(tx)}</li>`).join("")}${b.note ? `<li>${rich(b.note)}</li>` : ""}
      ${notes.map((r) => `<li class="tlv-n"${r.id ? ` data-role="${escapeHtml(r.id)}"` : ""}><b>${rich(r.name)}</b> <span dir="ltr">0–60</span>: ${rich(r.bars[0][3])}</li>`).join("")}</ul>`; },
  timeline: (b) => b.items.map((it) => {
    const groups = (it.groups || []).map((gp) =>
      `${gp.title ? `<div class="tl-sub">${rich(gp.title)}</div>` : ""}${ul(gp.lines)}`).join("");
    return `<div class="tl-card">
      <div class="tl-head"><span class="tl-time">${escapeHtml(it.time)}</span><span>${rich(it.title)}</span></div>
      ${it.lines ? ul(it.lines) : ""}${groups}
      ${it.warn ? `<div class="callout flat">${rich(it.warn)}</div>` : ""}
    </div>`;
  }).join(""),
  leaders: (b, g) => (g.leaders || []).map((gen, i) => {
    if (i + 1 !== CURRENT_GEN) return "";
    const rows = gen.rows.map((r, j) => {
      const note = (b.notes && b.notes[i] && b.notes[i][j]) || "";
      const tagLabel = (UI.tags[r.tag] && t(UI.tags[r.tag])) || r.tag.toUpperCase();
      const ratio = r.ratio ? `<span class="ratio">${escapeHtml(r.ratio)}</span>` : "";
      const img = r.img ? `<img class="lineup-img" src="${escapeHtml(r.img)}" alt="${escapeHtml(formatHeroes(r.heroes))}" loading="lazy" onerror="this.remove()">` : "";
      return `
        <div class="lineup-row">
          <div class="lineup-left">
            <span class="tag ${escapeHtml(r.tag)}">${escapeHtml(tagLabel)}</span>
            <span class="heroes">${escapeHtml(formatHeroes(r.heroes))}</span>
          </div>
          ${ratio}
        </div>
        ${img}
        ${note ? `<div class="gen-note">${rich(note)}</div>` : ""}`;
    }).join("");
    return `<div class="gen-card"><div class="gen-label">${escapeHtml((b.gens && b.gens[i]) || "")}</div>${rows}</div>`;
  }).join(""),
  /* 🌊 Bear Hunt wave assignments: the names are in the guide's own data (g.waves), the same for every language */
  waves: (b, g) => (g.waves || []).map((w) => `<h4 class="sub-h" dir="ltr">${escapeHtml(w.bt)}</h4><ul>${w.rows.map((r) => `<li><b dir="ltr">${escapeHtml(r[0])}</b> — <span dir="auto">${escapeHtml(r[1])}${r[2] && b.else ? escapeHtml((currentLang === "zh" ? "、" : currentLang === "ar" ? "، " : ", ") + b.else) : ""}</span></li>`).join("")}</ul>`).join(""),
  joiners: (b, g) => `<div class="joiner-list">${(g.joiners || []).map((j) => {
    const name = heroName(j.hero || j.name);
    const role = (UI.roles[j.role] && t(UI.roles[j.role])) || "";
    const initial = escapeHtml((name || "?").charAt(0));
    const avatar = j.img
      ? `<img src="${escapeHtml(j.img)}" alt="${escapeHtml(name)}" loading="lazy" onerror="this.replaceWith('${initial}')">`
      : initial;
    return `<div class="joiner-card">
      <div class="joiner-avatar" aria-hidden="true">${avatar}</div>
      <div class="joiner-meta">
        <div class="joiner-name">${escapeHtml(name)}</div>
        ${role ? `<div class="joiner-role">${escapeHtml(role)}</div>` : ""}
      </div>
    </div>`;
  }).join("")}</div>`,
  guideLink: (b) => {
    if (!isEventActive(b.guide)) return "";
    const target = GUIDES[b.guide];
    if (!target) return "";
    const label = escapeHtml(t(target.name) || b.guide);
    return `<button type="button" class="guide-link-btn" onclick="switchGuide('${b.guide}')">
      <span class="emoji">${target.emoji}</span>
      <span dir="auto">${label}</span>
      <span class="arrow">›</span>
    </button>`;
  },
  announcements: () => {
    if (!announcements.length) return "";
    if (currentAnnIndex >= announcements.length) currentAnnIndex = 0;
    const tabs = announcements.map((a, i) => `
      <button type="button" class="ann-tab${i === currentAnnIndex ? " active" : ""}" onclick="selectAnnouncement(${i})" title="${escapeHtml(annLabel(a))}">
        ${escapeHtml(annLabel(a))}
      </button>
    `).join("");
    return `
      <div class="ann-board">
        <div class="ann-tabs" data-drag="all">${tabs}</div>
        <div class="ann-body">${annBodyHtml(announcements[currentAnnIndex])}</div>
      </div>
    `;
  },
  checklist: (b, guide) => {
  const head = `<tr><th></th>${b.days.map((d) => `<th>${d}</th>`).join("")}</tr>`;
  const rows = b.rows.map((r) => `
    <tr>
      <td class="chk-label">${rich(r.label)}</td>
      ${r.icons.map((ic) => `<td class="chk-icon">${ic}</td>`).join("")}
    </tr>
  `).join("");
  const legend = b.legend ? `
    <div class="chk-legend">
      ${b.legend.map((l) => `<span>${l.icon} ${rich(l.label)}</span>`).join("")}
    </div>` : "";
  // KvK guide: small link to Kingshot Optimizer's KvK Score Builder (Sherry 2026-12-05: their tool works it out better than our own planner, so we link to it)
  const plan = guide === GUIDES.kvk ? `<a class="kvk-plan-link" href="https://kingshotoptimizer.com/events/kingdom-of-power/score-builder/" target="_blank" rel="noopener" dir="auto">${escapeHtml(t(KVK_PLAN_LINK))}</a> <a class="kvk-plan-link" href="booking-guide.html?lang=${currentLang}" dir="auto">${escapeHtml(t(KVK_BOOK_LINK))}</a>`
    : "";
  return `${plan}
    <div class="chk-wrap">
      <table class="chk-table">${head}${rows}</table>
    </div>
    ${legend}
  `;
}
};

const BEAR_SQUAD_LINK = { en:"🛡️ Need a fixed squad? See Formations & Rally Tips ›", zh:"🛡️ 要固定編隊？看「部隊編組與集結技巧」›", ko:"🛡️ 고정 편성이 필요하면 '부대 편성 및 집결 팁' 보기 ›", de:"🛡️ Feste Aufstellung nötig? Siehe Trupp-Formationen & Rally-Tipps ›", fr:"🛡️ Besoin d'une escouade fixe ? Voir Formations de troupe et conseils ›", pt:"🛡️ Precisa de um esquadrão fixo? Veja Formações das Tropas e dicas ›", es:"🛡️ ¿Necesitas un escuadrón fijo? Ve Formaciones y Consejos ›", tr:"🛡️ Sabit ekip mi lazım? Birlik Dizilişleri ve İpuçları'na bak ›", id:"🛡️ Butuh skuad tetap? Lihat Formasi Pasukan & Tips Reli ›", ru:"🛡️ Нужен фиксированный отряд? См. «Войско и советы по рейдам» ›", th:"🛡️ ต้องการทีมแบบตายตัว? ดู รูปแบบการจัดวางทหารและเคล็ดลับ ›", ar:"🛡️ تحتاج فرقة ثابتة؟ انظر القوات ونصائح الحشد ‹" };
const SQUAD_LINK = { en:"🛡️ How to save a Formation (exact count or ratio) ›", zh:"🛡️ 部隊編組怎麼存（數量或比例）›", ko:"🛡️ 부대 편성 저장 방법 (수량 또는 비율) ›", de:"🛡️ Formation speichern (Anzahl oder Verhältnis) ›", fr:"🛡️ Enregistrer une formation (nombre ou ratio) ›", pt:"🛡️ Como salvar uma Formação (quantidade ou proporção) ›", es:"🛡️ Cómo guardar una Formación (cantidad o proporción) ›", tr:"🛡️ Diziliş nasıl kaydedilir (sayı veya oran) ›", id:"🛡️ Cara menyimpan Formasi (jumlah atau rasio) ›", ru:"🛡️ Как сохранить построение (число или соотношение) ›", th:"🛡️ วิธีบันทึกรูปแบบการจัดวางทหาร (จำนวนหรือสัดส่วน) ›", ar:"🛡️ كيفية حفظ تشكيلة القوات (عدد أو نسبة) ‹" };
const KVK_BOOK_LINK = { en:"👑 How to book Chief Minister / Noble Advisor ›", zh:"👑 總理大臣／參謀長怎麼預約？›", ko:"👑 총리대신 / 참모장 예약 방법 ›", de:"👑 Höchster Minister / Nobler Berater buchen ›", fr:"👑 Réserver Premier Ministre / Noble Conseiller ›", pt:"👑 Como reservar Primeiro-ministro / Conselheiro Nobre ›", es:"👑 Cómo reservar Ministro principal / Noble asesor ›", tr:"👑 Başbakan / Asil Danışman nasıl rezerve edilir ›", id:"👑 Cara memesan Perdana Menteri / Penasihat Kerajaan ›", ru:"👑 Как записаться: Премьер-министр / Советник ›", th:"👑 วิธีจองอัครเสนาบดี / ขุนนางที่ปรึกษา ›", ar:"👑 كيفية حجز رئيس الوزراء / المستشار النبيل ‹" };
const KVK_PLAN_LINK = { en:"🧮 Want to work out your own points? Kingshot Optimizer: KvK Score Builder ›", zh:"🧮 想自己算積分？Kingshot Optimizer 的 KvK 積分試算›", ko:"🧮 점수를 직접 계산해 보고 싶다면? Kingshot Optimizer의 KvK 점수 계산기 ›", de:"🧮 Punkte selbst ausrechnen? Kingshot Optimizer: KvK-Punkterechner ›", fr:"🧮 Envie de calculer vos points vous-même ? Kingshot Optimizer : calculateur de points KvK ›", pt:"🧮 Quer calcular seus pontos por conta própria? Kingshot Optimizer: calculadora de pontos KvK ›", es:"🧮 ¿Quieres calcular tus puntos tú mismo? Kingshot Optimizer: calculadora de puntos KvK ›", tr:"🧮 Puanını kendin hesaplamak ister misin? Kingshot Optimizer: KvK puan hesaplayıcı ›", id:"🧮 Ingin hitung poin sendiri? Kingshot Optimizer: kalkulator poin KvK ›", ru:"🧮 Хотите посчитать очки сами? Kingshot Optimizer: калькулятор очков KvK ›", th:"🧮 อยากคำนวณคะแนนเอง? Kingshot Optimizer: ตัวคำนวณคะแนน KvK ›", ar:"🧮 تريد حساب نقاطك بنفسك؟ Kingshot Optimizer: حاسبة نقاط KvK ‹" };

/* ---- 荒野冒險問答：按顏色／人物篩選 --------------------------------- */
const JQ_COLORS = { gold: "#d4a017", purple: "#8e5bd0", blue: "#3a7bd5", grey: "#8a8a8a", none: "#c8bfae" };
const JQ_PEOPLE = ["pan","roman","valora","cassia","guinevere","wilson","aena","isnor","petra","zoe","quinn","edwin","gordon","hilde","olive","diana","grid","longFei"];
const JQ_TOPICS = ["vikings","cesares","survivor","beast","mercenaries","trade","fishing","cooking","games","other"];
let jqState = { c: "", tag: "", q: "", open: -1 };

function jqText(s) {
  const tr = (typeof JOURNEY_TR !== "undefined" && JOURNEY_TR[currentLang]) || {};
  const out = String(tr[s] || s).replace(/\{(\w+)\}/g, (m, id) => (GLOSSARY[id] ? term(id) : m));
  return out.charAt(0).toLocaleUpperCase(HTML_LANG[currentLang] || "en") + out.slice(1);
}
function jqUI(k) { return t(JOURNEY_UI[k]); }
function jqTagLabel(tag) { return JOURNEY_UI.tags[tag] ? t(JOURNEY_UI.tags[tag]) : jqText(`{${tag}}`); }

function jqMatches(e) {
  if (jqState.c && (e.c || "none") !== jqState.c) return false;
  if (jqState.tag && !e.tags.includes(jqState.tag)) return false;
  if (jqState.q) {
    const q = jqState.q.toLocaleLowerCase();
    const hay = [e.t, ...e.o.flat()].filter((x) => typeof x === "string")
      .map((s) => jqText(s) + " " + s.replace(/\{(\w+)\}/g, (m, id) => (GLOSSARY[id] ? (GLOSSARY[id].en || "") : m)))
      .join(" ").toLocaleLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

function jqChip(label, active, onclick, dot) {
  const d = dot ? `<span class="jq-dot" style="background:${dot}"></span>` : "";
  return `<button type="button" class="jq-chip${active ? " on" : ""}" onclick="${onclick}">${d}<span dir="auto">${escapeHtml(label)}</span></button>`;
}

function jqList() {
  const items = JOURNEY.map((e, i) => [e, i]).filter(([e]) => jqMatches(e));
  if (!items.length) return `<p class="jq-empty">${escapeHtml(jqUI("none"))}</p>`;
  const order = { gold: 0, purple: 1, blue: 2, grey: 3, "": 4 };
  items.sort((a, b) => order[a[0].c] - order[b[0].c] || a[1] - b[1]);
  return `<div class="jq-count">${escapeHtml(jqUI("count").replace("{n}", items.length))}</div>` + items.map(([e, i]) => {
    const col = JQ_COLORS[e.c || "none"];
    const open = jqState.open === i;
    const hasBest = e.o.some((o) => o[2]);
    const opts = !open ? "" : `<div class="jq-opts">${e.o.map((o) => `
        <div class="jq-opt${o[2] ? " best" : ""}">
          <div class="jq-opt-t" dir="auto">${o[2] ? "✅ " : ""}${escapeHtml(jqText(o[0]))}</div>
          <div class="jq-opt-r" dir="auto">${escapeHtml(jqText(o[1]))}</div>
        </div>`).join("")}
        ${hasBest ? "" : `<div class="jq-nobest">${escapeHtml(jqUI("noBest"))}</div>`}
      </div>`;
    return `<div class="jq-card${open ? " open" : ""}" style="border-inline-start-color:${col}">
      <button type="button" class="jq-head" onclick="jqToggle(${i})">
        <span class="jq-dot" style="background:${col}"></span>
        <span class="jq-title" dir="auto">${escapeHtml(jqText(e.t))}</span>
        <span class="jq-kind">${escapeHtml(t(JOURNEY_UI.kinds[e.k]))}</span>
        <span class="jq-arrow">${open ? "▾" : (currentLang === "ar" ? "◂" : "▸")}</span>
      </button>${opts}
    </div>`;
  }).join("");
}

function jqFilters() {
  const colors = [jqChip(jqUI("all"), !jqState.c, "jqSet('c','')")]
    .concat(["gold","purple","blue","grey","none"].map((c) => jqChip(t(JOURNEY_UI.colors[c]), jqState.c === c, `jqSet('c','${c}')`, JQ_COLORS[c])));
  const used = new Set(JOURNEY.flatMap((e) => e.tags));
  const people = JQ_PEOPLE.filter((p) => used.has(p)).map((p) => jqChip(jqTagLabel(p), jqState.tag === p, `jqSet('tag','${p}')`));
  const topics = JQ_TOPICS.filter((p) => used.has(p)).map((p) => jqChip(jqTagLabel(p), jqState.tag === p, `jqSet('tag','${p}')`));
  return `
    <div class="jq-label">${escapeHtml(jqUI("color"))}</div><div class="jq-chips">${colors.join("")}</div>
    <div class="jq-label">${escapeHtml(jqUI("people"))}</div><div class="jq-chips">${jqChip(jqUI("all"), !jqState.tag, "jqSet('tag','')")}${people.join("")}</div>
    <div class="jq-label">${escapeHtml(jqUI("topics"))}</div><div class="jq-chips">${topics.join("")}</div>`;
}

function jqRefresh() {
  const f = document.getElementById("jqFilters"), l = document.getElementById("jqList");
  if (f) f.innerHTML = jqFilters();
  if (l) l.innerHTML = jqList();
}
function jqSet(k, v) { jqState[k] = jqState[k] === v && k === "tag" ? "" : v; jqState.open = -1; jqRefresh(); }
function jqToggle(i) { jqState.open = jqState.open === i ? -1 : i; jqRefresh(); }
function jqSearch(v) { jqState.q = v.trim(); jqState.open = -1; const l = document.getElementById("jqList"); if (l) l.innerHTML = jqList(); }

const JQ_CSS = `
.jq{margin:8px 0 16px}
.jq-search{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--rule);background:var(--panel);color:var(--text);font-size:15px;margin-bottom:6px}
.jq-label{font-size:12px;color:var(--text-muted);margin:8px 0 4px;font-weight:600}
.jq-chips{display:flex;flex-wrap:wrap;gap:6px}
.jq-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;border:1px solid var(--rule);background:var(--panel);color:var(--text);font-size:13px;cursor:pointer}
.jq-chip.on{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
.jq-dot{width:11px;height:11px;border-radius:50%;flex:none;display:inline-block;box-shadow:0 0 0 1px rgba(0,0,0,.15)}
.jq-count{font-size:12px;color:var(--text-muted);margin:12px 0 6px}
.jq-empty{color:var(--text-muted)}
.jq-card{border:1px solid var(--rule);border-inline-start-width:6px;border-radius:10px;background:var(--panel);margin-bottom:6px;overflow:hidden}
.jq-head{display:flex;align-items:center;gap:8px;width:100%;padding:10px 12px;background:none;border:0;color:var(--text);font-size:15px;text-align:start;cursor:pointer}
.jq-title{flex:1;font-weight:600;min-width:0}
.jq-kind{font-size:11px;color:var(--text-muted);white-space:nowrap}
.jq-arrow{color:var(--text-muted)}
.jq-opts{padding:0 12px 10px;display:flex;flex-direction:column;gap:6px}
.jq-opt{padding:8px 10px;border-radius:8px;background:var(--panel-2);border:1px solid transparent}
.jq-opt.best{border-color:var(--tag-alt);box-shadow:inset 3px 0 0 var(--tag-alt)}
.jq-opt-t{font-weight:600}
.jq-opt.best .jq-opt-t{color:var(--tag-alt)}
.jq-opt-r{font-size:13px;color:var(--text-muted);margin-top:2px}
.jq-nobest{font-size:12px;color:var(--text-muted)}
`;

BLOCKS.journey = () => {
  if (typeof JOURNEY === "undefined") return "";
  if (!document.getElementById("jqStyle")) {
    const st = document.createElement("style"); st.id = "jqStyle"; st.textContent = JQ_CSS; document.head.appendChild(st);
  }
  return `<div class="jq">
    <input class="jq-search" type="search" dir="auto" placeholder="${escapeHtml(jqUI("search"))}" value="${escapeHtml(jqState.q)}" oninput="jqSearch(this.value)">
    <div id="jqFilters">${jqFilters()}</div>
    <div id="jqList">${jqList()}</div>
  </div>`;
};

function renderBlocks(guide, s) {
  const wrap = document.createElement("div");
  wrap.innerHTML = s.blocks.map((b) => (BLOCKS[b.type] || (() => ""))(b, guide)).join("");
  return wrap;
}

/* ---- 共用 UI --------------------------------------------------------- */

function renderLangRow() {
  const row = document.getElementById("langRow");
  row.innerHTML = "";
  /* 🌐 the language is chosen once on the first screen; after that it is switched right here, in place (Sherry 2026-11-15) — the same guide,
     the same announcement and about the same spot on the page stay in front of the reader, instead of going back to the language screen. */
  const btn = document.createElement("select");
  btn.className = "lang-btn lang-sel"; btn.id = "langSel"; btn.title = "Language"; btn.setAttribute("aria-label", "Language");
  btn.innerHTML = LANGS.map((l) => `<option value="${l.code}"${l.code === currentLang ? " selected" : ""}>🌐 ${escapeHtml(l.label)}</option>`).join("");
  btn.onchange = () => {
    const to = btn.value; if (!to || to === currentLang) return;
    const max = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight), ratio = window.scrollY / max();
    const back = () => window.scrollTo(0, Math.round(ratio * max()));
    const go = () => { currentLang = to; persistPrefs(); renderAll(); requestAnimationFrame(back); setTimeout(back, 250); setTimeout(back, 900); };
    if (typeof loadContentLang === "function" && !CONTENT_LOADED[to]) loadContentLang(to).then(go, go); else go();
  };
  row.appendChild(btn);

  // "How to install as an app" page — hidden from the guide list; not shown inside the installed app
  if (GUIDES["install-app"] && !isInstalledApp()) {
    const inst = document.createElement("button");
    inst.className = "lang-btn install-btn" + (currentGuide === "install-app" ? " active" : "");
    inst.textContent = "📲 " + t(GUIDES["install-app"].name);
    inst.style.marginInlineStart = "8px";
    inst.onclick = () => switchGuide("install-app");
    row.appendChild(inst);
  }
}

function renderPicker() {
  document.documentElement.lang = "en";
  document.documentElement.dir = "ltr";
  document.title = SITE_TITLE;
  document.getElementById("langRow").innerHTML = "";
  document.getElementById("guideRow").innerHTML = "";
  const doc = document.getElementById("doc");
  doc.innerHTML = '<div class="doc-title"><span>Select your language</span></div><div class="lang-grid" id="langGrid"></div>';
  const grid = document.getElementById("langGrid");
  LANGS.forEach((l) => {
    const btn = document.createElement("button");
    btn.className = "lang-pick";
    btn.textContent = l.label;
    btn.onclick = () => {
      currentLang = l.code;
      currentGuide = "recent-events";
      langChosen = true;
      persistPrefs();
      renderAll();
      legionAsk();   // ⚔️ a first-time visitor is asked once the language is picked
    };
    grid.appendChild(btn);
  });
}

/* ---- 上方指南按鈕：「🏠 首頁」＋兩個可展開的分類 ------------------- */
/* Guides listed in GUIDE_GROUPS.growth go under 養成; everything else (except the home guide) goes under 活動. */
const HOME_GUIDE = "recent-events";
const TOP_GUIDES = ["new-here", "nap-rules", "my-spot"];   // guides with their own button next to 📢 Home (not inside a group)
const GUIDE_GROUPS = {
  tips: { emoji: "🎬", name: {"en":"Battle Tips","zh":"戰鬥小技巧","ko":"전투 팁","de":"Kampftipps","fr":"Astuces de combat","pt":"Dicas de Batalha","es":"Trucos de batalla","tr":"Savaş İpuçları","id":"Tips Bertempur","ru":"Боевые советы","th":"เคล็ดลับการต่อสู้","ar":"نصائح المعارك"}, guides: ["battle-tips", "tips-rally", "tips-gear", "tips-heal"] },
  events: { emoji: "🏆", name: { en:"Event Guides", zh:"活動指南", ko:"이벤트 가이드", de:"Event-Guides", fr:"Guides d'événements", pt:"Guias de eventos", tr:"Etkinlik Rehberleri", id:"Panduan Event", ru:"Гайды по событиям", th:"คู่มือกิจกรรม", ar:"أدلة الفعاليات", es:"Guías de eventos" } },
  growth: { emoji: "🌱", name: { en:"Growth Guides", zh:"養成指南", ko:"육성 가이드", de:"Aufbau-Guides", fr:"Guides de progression", pt:"Guias de evolução", tr:"Gelişim Rehberleri", id:"Panduan Pengembangan", ru:"Гайды по развитию", th:"คู่มือพัฒนา", ar:"أدلة التطوير", es:"Guías de progreso" },
    guides: ["account-direction", "formations-rally-tips", "hero-cards", "f2p-heroes", "master-academy", "pet", "general-tips"] },
};
/* 🔬 Research reports (Sherry 2026-11-21): a third group in the top row, same level as 🔰 New here?. Its chips are links to the
   public research pages (research.html?r=… and research-viking.html), which open in the language the site is in. */
const RESEARCH_GROUP = { emoji: "🔬", name: { en:"Research Reports", zh:"研究報告", ko:"연구 보고서", de:"Forschungsberichte", fr:"Rapports de recherche", pt:"Relatórios de pesquisa", tr:"Araştırma Raporları", id:"Laporan Riset", ru:"Отчёты исследований", th:"รายงานวิจัย", ar:"تقارير الأبحاث", es:"Informes de investigación" } };
const RESEARCH_PAGES = [
  { r: "vv", emoji: "🪓", name: {"en": "Viking report", "zh": "維京研究", "ko": "바이킹 연구", "de": "Wikinger-Bericht", "fr": "Rapport Viking", "pt": "Estudo Viking", "es": "Informe vikingo", "tr": "Viking raporu", "id": "Laporan Viking", "ru": "Отчёт о викингах", "th": "รายงานไวกิ้ง", "ar": "دراسة الفايكنغ"} },
  { r: "rg", emoji: "⚔️", name: {"en": "Rally & Garrison", "zh": "集結與駐防", "ko": "집결과 방어", "de": "Rally & Besetzung", "fr": "Ralliement & Garnison", "pt": "Rally e Guarnição", "es": "Ataque Conjunto y Guarnición", "tr": "Seferberlik ve Garnizon", "id": "Reli & Garnisun", "ru": "Рейд и гарнизон", "th": "ทีมระดมพลและทหารคุ้มกัน", "ar": "الحشد والحامية"} },
  { r: "bh", emoji: "🐻", name: {"en": "Bear Hunt report", "zh": "狩獵巨熊研究", "ko": "자이언트 베어 사냥 연구", "de": "Bärenjagd-Bericht", "fr": "Rapport Chasse à l'Ours", "pt": "Estudo da Caça ao Urso", "es": "Informe de la Cacería del Oso", "tr": "Ayı Avı raporu", "id": "Laporan Bear Hunt", "ru": "Отчёт об Охоте на медведя", "th": "รายงานล่าหมี", "ar": "دراسة صيد الدببة"} },
  { r: "ls", emoji: "🩹", name: {"en": "Battle losses", "zh": "戰鬥與損兵", "ko": "전투와 손실", "de": "Kampfverluste", "fr": "Pertes au combat", "pt": "Perdas em batalha", "es": "Bajas en batalla", "tr": "Savaş kayıpları", "id": "Kerugian pertempuran", "ru": "Боевые потери", "th": "ความสูญเสียในการต่อสู้", "ar": "خسائر المعارك"} },
  { r: "tb", emoji: "🦣", name: {"en": "Terror rallies", "zh": "巨獸集結", "ko": "괴수 집결", "de": "Terror-Rallys", "fr": "Ralliements de Terreur", "pt": "Rallies de Terror", "es": "Ataques Conjuntos de Terror", "tr": "Dehşet seferberlikleri", "id": "Reli Terror", "ru": "Рейды на Ужас", "th": "ทีมระดมพลอสูรร้าย", "ar": "حشود الوحوش العملاقة"} },
  { r: "hr", group: "growth", tab: true, emoji: "🦸", name: {"en": "Heroes", "zh": "英雄", "ko": "영웅", "de": "Helden", "fr": "Héros", "pt": "Heróis", "es": "Héroes", "tr": "Kahramanlar", "id": "Pahlawan", "ru": "Герои", "th": "ฮีโร่", "ar": "الأبطال"} },
  { r: "hx", group: "growth", tab: true, emoji: "🧬", name: {"en": "Heroes across generations", "zh": "英雄跨代比較", "ko": "세대별 영웅 비교", "de": "Helden über die Generationen", "fr": "Héros à travers les générations", "pt": "Heróis entre gerações", "es": "Héroes a través de las generaciones", "tr": "Nesiller boyunca kahramanlar", "id": "Hero lintas generasi", "ru": "Герои по поколениям", "th": "ฮีโร่ข้ามรุ่น", "ar": "الأبطال عبر الأجيال"} },   // public since 2026-12-29 (Sherry)
  { r: "ma", group: "growth", tab: true, emoji: "🎓", name: {"en": "Masters", "zh": "大師", "ko": "거장", "de": "Meister", "fr": "Experts", "pt": "Mestres", "es": "Maestros", "tr": "Ustalar", "id": "Master", "ru": "Мастера", "th": "มาสเตอร์", "ar": "المتخصصون"} },
  /* 🧭 shown under 🌱 Growth Guides, not under 🔬 (Sherry 2026-12-27: "放在養成指南那邊"). hold: the page opens by its address (#/zh/research-growth) but has no chip yet — waiting for her 上線 */
  { r: "growth", emoji: "🧭", group: "growth", hold: true, name: {"en": "Account direction", "zh": "帳號發展方向", "ko": "계정 육성 방향", "de": "Ausrichtung des Accounts", "fr": "Orientation du compte", "pt": "Direção da conta", "es": "Dirección de la cuenta", "tr": "Hesap yönü", "id": "Arah akun", "ru": "Направление развития", "th": "ทิศทางการพัฒนาบัญชี", "ar": "اتجاه تطوير الحساب"} },
];
/* One page, several tabs (Sherry 2026-12-30: heroes, heroes across generations and masters belong under 🌱 Growth Guides, as sub-tabs of one page).
   The menu shows only the page; every tab keeps its own address (#/zh/research-hx …), so old links still work. */
const PAGE_TABS = {
  "hero-cards": { emoji: "🦸", name: RESEARCH_PAGES.find((p) => p.r === "hr").name, tabs: [
    ["hero-cards", "🃏", {"en": "Hero Cards", "zh": "英雄卡", "ko": "영웅 카드", "de": "Heldenkarten", "fr": "Fiches des héros", "pt": "Cartas de Heróis", "es": "Fichas de héroes", "tr": "Kahraman Kartları", "id": "Kartu Hero", "ru": "Карточки героев", "th": "การ์ดฮีโร่", "ar": "بطاقات الأبطال"}],
    ["research-hx", "🧬", {"en": "Compare generations", "zh": "跨代比較", "ko": "세대별 비교", "de": "Generationen im Vergleich", "fr": "Comparer les générations", "pt": "Comparar gerações", "es": "Comparar generaciones", "tr": "Nesil karşılaştırması", "id": "Bandingkan generasi", "ru": "Сравнение поколений", "th": "เทียบข้ามรุ่น", "ar": "مقارنة الأجيال"}],
    ["research-hr", "🤝", {"en": "Joiners", "zh": "加入者", "ko": "집결원", "de": "Teilnehmer", "fr": "Participants", "pt": "Participantes", "es": "Participantes", "tr": "Katılımcılar", "id": "Peserta", "ru": "Участники", "th": "ผู้เข้าร่วม", "ar": "المنضمون"}],
    ["f2p-heroes", "🎯", {"en": "F2P path", "zh": "無課路線", "ko": "무과금 루트", "de": "F2P-Weg", "fr": "Parcours F2P", "pt": "Rota F2P", "es": "Ruta F2P", "tr": "F2P yolu", "id": "Jalur F2P", "ru": "Путь F2P", "th": "เส้นทาง F2P", "ar": "مسار اللاعب المجاني"}]] },
  "master-academy": { emoji: "🎓", name: RESEARCH_PAGES.find((p) => p.r === "ma").name, tabs: [
    ["master-academy", "📘", {"en": "Guide", "zh": "攻略", "ko": "가이드", "de": "Guide", "fr": "Guide", "pt": "Guia", "es": "Guía", "tr": "Rehber", "id": "Panduan", "ru": "Гайд", "th": "คู่มือ", "ar": "الدليل"}],
    ["research-ma", "🔬", {"en": "Values & costs", "zh": "效果和花費", "ko": "효과와 비용", "de": "Werte & Kosten", "fr": "Effets et coûts", "pt": "Efeitos e custos", "es": "Efectos y costes", "tr": "Etki ve maliyet", "id": "Efek & biaya", "ru": "Эффект и цена", "th": "ผลและค่าใช้จ่าย", "ar": "التأثير والتكلفة"}]] },
};
const pageOf = (key) => Object.keys(PAGE_TABS).find((k) => PAGE_TABS[k].tabs.some((x) => x[0] === key)) || null;
const pageTabsHtml = (key) => { const pg = pageOf(key); if (!pg) return ""; const P = PAGE_TABS[pg];
  return `<div class="page-tabs"><div class="page-tabs-t"><span class="emoji">${P.emoji}</span> <span dir="auto">${escapeHtml(t(P.name))}</span></div><div class="page-tabs-r" role="tablist">${P.tabs.map(([id, e, n]) => `<button type="button" role="tab" aria-selected="${id === key}" class="page-tab${id === key ? " on" : ""}" onclick="switchGuide('${id}')">${e} <span dir="auto">${escapeHtml(t(n))}</span></button>`).join("")}</div></div>`; };
const RESEARCH_MENU = RESEARCH_PAGES.filter((p) => !p.group && !p.hold);   // the chips under 🔬
const researchHref = (r, part) => (r === "vv" ? "research-viking.html?lang=" : `research.html?r=${r}${part ? "&part=" + part : ""}&lang=`) + currentLang;
/* what a report page shows: 🧬 = the generations report, then the head-to-head numbers of the 🦸 report; the 🤝 tab = the joiner parts of the 🦸 report */
const RESEARCH_PARTS = { hx: [["hx"], ["hr", "cmp"]], hr: [["hr", "join"]] };
/* Each report is a page of the site like any guide (#/zh/research-rg): same top row, language row, Little Sparrow and AI.
   The report itself is drawn by its own file inside a frame (its styles are the officer page's and must not leak into the site);
   the frame grows to the report's height and follows the site's light / dark setting. */
RESEARCH_PAGES.forEach((p) => { GUIDES["research-" + p.r] = { emoji: p.emoji, name: p.name, hidden: true, research: p.r, sections: {} }; });
function renderResearch(doc, guide) {
  const name = escapeHtml(t(guide.name)), pg = pageOf("research-" + guide.research);
  doc.innerHTML = pageTabsHtml("research-" + guide.research) + (pg ? "" : `<div class="doc-title"><span class="emoji">${guide.emoji}</span><span>${name}</span></div>`)
    + (RESEARCH_PARTS[guide.research] || [[guide.research]]).map(([r, part]) => `<iframe class="research-frame" title="${name}" src="${researchHref(r, part)}&embed=1" scrolling="no" style="display:block;width:100%;border:0;height:60vh;background:transparent"></iframe>`).join("");
  doc.querySelectorAll("iframe").forEach(fitFrame);
}
function fitFrame(f) {
  /* the frame is exactly as tall as the report: measured on the report's own wrapper (never on the frame's document, whose
     height follows the frame), again every time the report changes size — a folded part, a calculator, the language */
  const fit = () => { try { const d = f.contentDocument; if (!d || !d.documentElement) return;
    const th = document.documentElement.getAttribute("data-theme"); if (th) d.documentElement.setAttribute("data-theme", th); else d.documentElement.removeAttribute("data-theme");
    const w = d.querySelector(".wrap"); if (!w) return;
    const h = Math.ceil(w.getBoundingClientRect().bottom + (d.defaultView.scrollY || 0)) + 2; if (h > 2 && Math.abs(h - f.offsetHeight) > 1) f.style.height = h + "px"; } catch (e) {} };
  f.addEventListener("load", () => { fit(); try { const d = f.contentDocument, ro = new ResizeObserver(fit); ro.observe(d.querySelector(".wrap")); d.querySelectorAll(".wrap > *").forEach((e) => ro.observe(e)); } catch (e) {}
    try { new MutationObserver(fit).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); } catch (e) {}
    [300, 1200, 3000].forEach((ms) => setTimeout(fit, ms)); });
}
let openGuideGroup = null;

function guideGroupOf(key) {
  if (key === HOME_GUIDE || TOP_GUIDES.includes(key)) return null;
  return ["tips", "growth"].find((g) => GUIDE_GROUPS[g].guides.includes(key)) || "events";
}

/* one-off events (no fixed cycle) get a small "irregular" tag next to their name (Sherry 2026-11-11) */
const IRREG_TXT = { en:"Irregular", zh:"不定期", ko:"비정기", de:"Unregelmäßig", fr:"Ponctuel", pt:"Irregular", tr:"Düzensiz", id:"Tidak rutin", ru:"Нерегулярно", th:"ไม่ประจำ", ar:"غير منتظم", es:"Irregular" };
const isIrregular = (key) => !!(EVENT_SCHEDULES[key] && EVENT_SCHEDULES[key].periodDays >= 1000);
function guideChipHtml(key) {
  const g = PAGE_TABS[key] || GUIDES[key];
  return `<button type="button" class="guide-chip${key === (pageOf(currentGuide) || currentGuide) ? " active" : ""}" onclick="pickGuideChip('${key}')">
    <span class="emoji">${g.emoji}</span><span dir="auto">${escapeHtml(t(g.name) || key)}</span>${isIrregular(key) ? `<span class="irreg">${escapeHtml(t(IRREG_TXT))}</span>` : ""}</button>`;
}

function renderGuideRow() {
  const row = document.getElementById("guideRow");
  const keys = guideKeys();
  const members = { tips: [], events: [], growth: [] };
  keys.forEach((k) => { const grp = guideGroupOf(k); if (grp && (!pageOf(k) || pageOf(k) === k)) members[grp].push(k); });   // a page with tabs is one entry
  RESEARCH_PAGES.forEach((p) => { if (p.group && !p.hold && members[p.group] && !p.tab) members[p.group].push("research-" + p.r); });   // a report that lives in a guide group
  members.events = [...members.events.filter((k) => !isIrregular(k)), ...members.events.filter(isIrregular)];   // the irregular (不定期) events go last (Sherry 2026-12-26)

  let html = `<div class="guide-groups">`;
  if (keys.includes(HOME_GUIDE)) html += `<span class="nav-trio" id="navTrio"><button type="button" class="guide-chip nav-arrow" aria-label="Back" onclick="history.back()"${navCur > 0 ? "" : " disabled"}>‹</button>`
    + guideChipHtml(HOME_GUIDE).replace('class="guide-chip', 'class="guide-chip guide-home')
    + `<button type="button" class="guide-chip nav-arrow" aria-label="Forward" onclick="history.forward()"${navCur < navTop ? "" : " disabled"}>›</button></span>`;
  TOP_GUIDES.forEach((k) => { if (keys.includes(k)) html += guideChipHtml(k); });
  for (const id of ["tips", "events", "growth"]) {
    if (!members[id].length) continue;
    const grp = GUIDE_GROUPS[id];
    const isOpen = openGuideGroup === id;
    const here = members[id].includes(pageOf(currentGuide) || (GUIDES[currentGuide] && GUIDES[currentGuide].parent) || currentGuide), hp = PAGE_TABS[pageOf(currentGuide)] || GUIDES[currentGuide];
    const cur = here && !isOpen
      ? `<span class="gg-cur"> · ${hp.emoji} <span dir="auto">${escapeHtml(t(hp.name))}</span></span>` : "";
    html += `<button type="button" class="guide-chip guide-group-btn${here ? " active" : ""}${isOpen ? " open" : ""}" onclick="toggleGuideGroup('${id}')" aria-expanded="${isOpen}">
      <span class="emoji">${grp.emoji}</span><span dir="auto">${escapeHtml(t(grp.name))}</span>
      <span class="gg-n">(${members[id].length})</span>${cur}<span class="gg-arrow">${isOpen ? "▴" : "▾"}</span></button>`;
    if (isOpen) html += `<div class="guide-group-panel">${members[id].map(guideChipHtml).join("")}</div>`;   // right under its own button (2026-12-30: on a phone it used to open below all the groups, far from the one tapped)
  }
  { const isOpen = openGuideGroup === "research", here = RESEARCH_MENU.some((p) => "research-" + p.r === currentGuide);
    const cur = here && !isOpen ? `<span class="gg-cur"> · ${GUIDES[currentGuide].emoji} <span dir="auto">${escapeHtml(t(GUIDES[currentGuide].name))}</span></span>` : "";
    html += `<button type="button" id="ggResearch" class="guide-chip guide-group-btn${here ? " active" : ""}${isOpen ? " open" : ""}" onclick="toggleGuideGroup('research')" aria-expanded="${isOpen}">
      <span class="emoji">${RESEARCH_GROUP.emoji}</span><span dir="auto">${escapeHtml(t(RESEARCH_GROUP.name))}</span>
      <span class="gg-n">(${RESEARCH_MENU.length})</span>${cur}<span class="gg-arrow">${isOpen ? "▴" : "▾"}</span></button>`;
    if (isOpen) html += `<div class="guide-group-panel">${RESEARCH_MENU.map((p) => guideChipHtml("research-" + p.r)).join("")}</div>`; }
  html += `</div>`;
  row.innerHTML = html;

  if (!document.getElementById("guideGroupStyle")) {
    const st = document.createElement("style");
    st.id = "guideGroupStyle";
    st.textContent = `
      #guideRow{display:block}
      .guide-groups{display:flex;flex-wrap:wrap;gap:8px}
      .guide-home{border-width:2px}
      .guide-group-btn{font-weight:600;max-width:100%}
      .guide-group-btn .gg-n{opacity:.6;font-weight:400}
      .guide-group-btn .gg-cur{font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
      .guide-group-btn .gg-arrow{margin-inline-start:2px}
      .guide-group-panel{display:flex;flex-wrap:wrap;gap:8px;flex:0 0 100%;box-sizing:border-box;padding:10px;border:1px dashed var(--rule);border-radius:12px}
      @media (min-width:760px){.guide-group-panel{order:9}}
    `;
    document.head.appendChild(st);
  }
}

function toggleGuideGroup(id) {
  openGuideGroup = openGuideGroup === id ? null : id;
  renderGuideRow();
}

function pickGuideChip(key) {
  currentGuide = key;
  openGuideGroup = null;
  persistPrefs();
  renderAll();
}
window.toggleGuideGroup = toggleGuideGroup;
window.pickGuideChip = pickGuideChip;

/* Order of the guide buttons at the top. Guides not listed here are added at the end. */
const GUIDE_ORDER = ["recent-events", "new-here", "nap-rules", "account-direction", "formations-rally-tips", "battle-tips", "tips-rally", "tips-gear", "tips-heal", "f2p-heroes", "hero-cards", "hero-roulette", "master-academy", "general-tips", "mystic-trial", "pet", "bear-hunt", "swordland-showdown", "kvk"];

function guideKeys() {
  const all = Object.keys(GUIDES).filter((k) => !GUIDES[k].hidden && !GUIDES[k].calOnly);   // calOnly: on the calendar, not a guide in the menu (Hall of Heroes — Sherry 2026-12-26: "只有說要在行事曆裡面而已")
  return GUIDE_ORDER.filter((k) => all.includes(k)).concat(all.filter((k) => !GUIDE_ORDER.includes(k)));
}

let announcements = [];
let currentAnnIndex = 0;

/* 🐦 SPARROW'S COLUMN (Sherry 2026-12-17: "每日或是幾日的小專欄 … 手機放在右邊上面偏中間一點點的一個框框 … 電腦版在旁邊空白的地方出現它的內容"):
   an announcement posted with the look "🐦 Column" never goes on the board or the ticker. It is a small box on the right edge (picture + title,
   tap = read it); on a wide screen the whole text sits in the empty space beside the page. ✕ folds it to a 🐦 tab until the next issue. */
let columns = [], colIdx = 0, colOpen = false;
const COL_LS = "nxs-column-seen-v1";
const COL_T = {
  head: { en: "Occasional column", zh: "不定期更新專欄", ko: "비정기 칼럼", de: "Unregelmäßige Kolumne", fr: "Chronique occasionnelle", pt: "Coluna ocasional", tr: "Ara sıra güncellenen köşe", id: "Kolom tak berkala", ru: "Нерегулярная колонка", th: "คอลัมน์อัปเดตไม่ประจำ", ar: "عمود غير دوري", es: "Columna ocasional" },
  send: { en: "Something you'd like to see here? Send it in.", zh: "有什麼想放上去的？歡迎投稿。", ko: "여기에 올리고 싶은 것이 있나요? 투고 환영해요.", de: "Etwas, das hier stehen soll? Schick es uns.", fr: "Une idée à publier ici ? Envoie-la.", pt: "Quer ver algo aqui? Mande para nós.", tr: "Burada görmek istediğin bir şey mi var? Gönder.", id: "Ada yang ingin dimuat di sini? Kirim saja.", ru: "Хотите что-то здесь увидеть? Присылайте.", th: "มีอะไรอยากให้ลงที่นี่ไหม ส่งมาได้เลย", ar: "هل لديك شيء تود نشره هنا؟ أرسله إلينا.", es: "¿Algo que quieras ver aquí? Envíalo." },
  older: { en: "‹ Older", zh: "‹ 上一篇", ko: "‹ 이전", de: "‹ Älter", fr: "‹ Plus ancien", pt: "‹ Anterior", tr: "‹ Önceki", id: "‹ Sebelumnya", ru: "‹ Раньше", th: "‹ ก่อนหน้า", ar: "‹ الأقدم", es: "‹ Anterior" },
  ph: { en: "Paper title, link, or a few words…", zh: "paper 標題、連結，或幾句話…", ko: "논문 제목, 링크 또는 몇 마디…", de: "Titel, Link oder ein paar Worte…", fr: "Titre, lien ou quelques mots…", pt: "Título, link ou algumas palavras…", tr: "Makale başlığı, bağlantı ya da birkaç söz…", id: "Judul paper, tautan, atau beberapa kata…", ru: "Название статьи, ссылка или пара слов…", th: "ชื่อเปเปอร์ ลิงก์ หรือข้อความสั้น ๆ…", ar: "عنوان الورقة أو رابطها أو بضع كلمات…", es: "Título, enlace o unas palabras…" },
  nm: { en: "Your name (optional)", zh: "你的名字（可不填）", ko: "이름 (선택)", de: "Dein Name (optional)", fr: "Ton nom (facultatif)", pt: "Seu nome (opcional)", tr: "Adın (isteğe bağlı)", id: "Namamu (opsional)", ru: "Ваше имя (необязательно)", th: "ชื่อของคุณ (ไม่ใส่ก็ได้)", ar: "اسمك (اختياري)", es: "Tu nombre (opcional)" },
  btn: { en: "Send", zh: "送出", ko: "보내기", de: "Senden", fr: "Envoyer", pt: "Enviar", tr: "Gönder", id: "Kirim", ru: "Отправить", th: "ส่ง", ar: "إرسال", es: "Enviar" },
  ok: { en: "Sent. Thank you!", zh: "已送出，謝謝！", ko: "보냈어요. 고마워요!", de: "Gesendet. Danke!", fr: "Envoyé. Merci !", pt: "Enviado. Obrigada!", tr: "Gönderildi. Teşekkürler!", id: "Terkirim. Terima kasih!", ru: "Отправлено. Спасибо!", th: "ส่งแล้ว ขอบคุณ!", ar: "تم الإرسال. شكرًا!", es: "Enviado. ¡Gracias!" },
  bad: { en: "Could not send. Please try again later.", zh: "沒有送出，請晚點再試。", ko: "보내지 못했어요. 나중에 다시 시도해 주세요.", de: "Senden fehlgeschlagen. Bitte später noch einmal.", fr: "Envoi impossible. Réessaie plus tard.", pt: "Não foi possível enviar. Tente mais tarde.", tr: "Gönderilemedi. Lütfen sonra tekrar dene.", id: "Gagal mengirim. Coba lagi nanti.", ru: "Не удалось отправить. Попробуйте позже.", th: "ส่งไม่ได้ ลองใหม่ภายหลัง", ar: "تعذّر الإرسال. حاول لاحقًا.", es: "No se pudo enviar. Inténtalo más tarde." },
  short: { en: "Write a little more first.", zh: "先多寫幾個字。", ko: "조금 더 적어 주세요.", de: "Schreib erst ein bisschen mehr.", fr: "Écris d'abord un peu plus.", pt: "Escreva um pouco mais antes.", tr: "Önce biraz daha yaz.", id: "Tulis sedikit lebih banyak dulu.", ru: "Сначала напишите чуть больше.", th: "เขียนเพิ่มอีกนิดก่อน", ar: "اكتب قليلًا أكثر أولًا.", es: "Escribe un poco más primero." },
  newer: { en: "Newer ›", zh: "下一篇 ›", ko: "다음 ›", de: "Neuer ›", fr: "Plus récent ›", pt: "Próximo ›", tr: "Sonraki ›", id: "Berikutnya ›", ru: "Новее ›", th: "ถัดไป ›", ar: "الأحدث ›", es: "Siguiente ›" },
};
function colTake() {
  columns = announcements.filter((a) => a.style === "column").sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  announcements = announcements.filter((a) => a.style !== "column");
}
const colSeen = () => { try { return localStorage.getItem(COL_LS) || ""; } catch (e) { return ""; } };
const colMark = (id) => { try { if (id) localStorage.setItem(COL_LS, id); else localStorage.removeItem(COL_LS); } catch (e) {} };
const colText = (a) => a.content[currentLang] || a.content.en || Object.values(a.content)[0] || "";
function colImg(a) {
  const m = Object.values(a.content || {}).join("\n").match(/\[\[img:([\w./-]+)\]\]/);
  return m ? m[1] : (a.images || [])[0] || "";
}
function renderColumn() {
  let box = document.getElementById("colBox");
  if (!columns.length || !langChosen) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement("aside"); box.id = "colBox"; document.body.appendChild(box); }
  if (colIdx >= columns.length) colIdx = 0;
  const a = columns[colIdx], top = columns[0], img = colImg(a), timg = colImg(top);
  const body = colText(a).replace(/\[\[img:[\w./-]+\]\]\s*/, "");
  const html = typeof annFormat === "function" ? annFormat(rich(body)) : rich(body);
  box.className = "col-box" + (colSeen() === top.id ? " mini" : "") + (colOpen ? " open" : "");
  box.innerHTML = `
    <button type="button" class="col-tab" onclick="colShow()" aria-label="${escapeHtml(t(COL_T.head))}">🐦</button>
    <div class="col-card" onclick="colShow()">
      <button type="button" class="col-x" onclick="event.stopPropagation();colHide()" aria-label="×">×</button>
      ${timg ? `<img src="${escapeHtml(timg)}" alt="">` : ""}
      <span class="col-cap"><span class="col-k">🐦 ${escapeHtml(t(COL_T.head))}</span>
      <b dir="auto">${escapeHtml(top.title ? annLabel(top) : "")}</b></span>
    </div>
    <div class="col-full" onclick="if (event.target === this) colHide()">
      <div class="col-in">
        <div class="col-hd"><span>🐦 ${escapeHtml(t(COL_T.head))}</span><button type="button" class="col-x" onclick="colHide()" aria-label="×">×</button></div>
        ${img ? `<img class="col-pic" src="${escapeHtml(img)}" alt="">` : ""}
        ${a.title ? `<div class="col-title" dir="auto">${escapeHtml(annLabel(a))}</div>` : ""}
        <div class="col-date">${new Date(a.createdAt).toLocaleDateString(HTML_LANG[currentLang] || "en")}</div>
        <div class="ann-text col-text" dir="auto">${html}</div>
        ${columns.length > 1 ? `<div class="col-nav"><button type="button" ${colIdx >= columns.length - 1 ? "disabled" : ""} onclick="colGo(1)">${escapeHtml(t(COL_T.older))}</button><span>${columns.length - colIdx} / ${columns.length}</span><button type="button" ${colIdx <= 0 ? "disabled" : ""} onclick="colGo(-1)">${escapeHtml(t(COL_T.newer))}</button></div>` : ""}
        <div class="col-send"><div>${escapeHtml(t(COL_T.send))}</div>
          <textarea id="colSubT" maxlength="600" rows="3" dir="auto" placeholder="${escapeHtml(t(COL_T.ph))}" oninput="colDraft.t=this.value">${escapeHtml(colDraft.t)}</textarea>
          <div class="col-sub-row"><input id="colSubN" maxlength="40" dir="auto" placeholder="${escapeHtml(t(COL_T.nm))}" value="${escapeHtml(colDraft.n)}" oninput="colDraft.n=this.value"><button type="button" onclick="colSubmit()"${colDraft.busy ? " disabled" : ""}>${escapeHtml(t(COL_T.btn))}</button></div>
          <div class="col-sub-msg" id="colSubM">${colDraft.msg ? escapeHtml(t(COL_T[colDraft.msg])) : ""}</div></div>
      </div>
    </div>`;
}
/* 🐦 the box under the column: send Sparrow a paper (Worker /colsub; she reads them on her 🗂️ workspace). What is typed survives a redraw. */
const COLSUB_API = "https://nxs-ai.tapegirljoke.workers.dev/colsub", colDraft = { t: "", n: "", msg: "", busy: false };
async function colSubmit() {
  const text = colDraft.t.trim(); if (colDraft.busy) return;
  if (text.length < 3) { colDraft.msg = "short"; renderColumn(); return; }
  colDraft.busy = true; colDraft.msg = ""; renderColumn();
  let ok = false;
  try { const r = await fetch(COLSUB_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, name: colDraft.n.trim(), lang: currentLang }) }); const j = await r.json().catch(() => ({})); ok = r.ok && j.ok === true; } catch (e) {}
  colDraft.busy = false; colDraft.msg = ok ? "ok" : "bad"; if (ok) colDraft.t = "";
  renderColumn();
}
const colWide = () => window.matchMedia("(min-width: 1200px)").matches;
/* tap the box or the 🐦 tab: a phone opens the text over the page (and it counts as read); a wide screen brings the side panel back */
/* closing the opened text brings the picture card back; only the card's own × turns it into the small 🐦 (Sherry 2026-12-17) */
function colShow() { colMark(""); if (!colWide()) colOpen = true; renderColumn(); }
function colHide() { const wasOpen = colOpen && !colWide(); colOpen = false; colIdx = 0; if (!wasOpen) colMark(columns[0] && columns[0].id); renderColumn(); }
function colGo(d) { colIdx = Math.max(0, Math.min(columns.length - 1, colIdx + d)); renderColumn(); const el = document.querySelector("#colBox .col-in"); if (el) el.scrollTop = 0; }

async function loadAnnouncements() {
  try {
    const res = await fetch("data/announcements.json", { cache: "no-store" });
    announcements = await res.json();
  } catch (e) {
    announcements = [];
  }
  dropExpired();
  colTake();
  renderAll();
  openPendingAnn();
  loadSecret().finally(loadOfficerSecrets).finally(loadLegion);
}
/* 🔒 officers see every link-only announcement too (Sherry 2026-11-28: "連結跟幹部都看得到"): a browser logged in to the officer page
   (Discord) asks the Worker for the live ones; anyone the 👥 table lists gets them. Shown with the 🔒 mark like one opened by its link. */
let annOfficer = false;   // 🔒 an officer (feed answered) may copy a link-only announcement's link (Sherry 2026-11-29)
async function loadOfficerSecrets() {
  let tk = ""; try { tk = localStorage.getItem("nxs-discord-v1") || ""; } catch (e) {} if (!tk) return;
  let j = null;
  try { const r = await fetch(SECRET_API.replace(/\/get$/, ""), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: tk, op: "feed" }), cache: "no-store" });
    j = await r.json(); if (j && j.token) { try { localStorage.setItem("nxs-discord-v1", j.token); } catch (e) {} } } catch (e) { return; }
  if (!j || !j.ok) return;
  if (!annOfficer) { annOfficer = true; if (langChosen && announcements.some((a) => a.secret)) renderAll(); }
  if (!Array.isArray(j.list) || !j.list.length) return;
  const have = new Set(announcements.filter((a) => a.secret).map((a) => a.secret));
  const add = j.list.filter((x) => x && x.id && !have.has(x.id)).map((x) => ({ author: x.author, createdAt: x.createdAt, expiresAt: x.expiresAt || "", style: x.style || "", title: x.title, content: x.content, secret: x.id, images: [] }));
  if (!add.length) return;
  const keep = announcements[currentAnnIndex];
  announcements = [...announcements.filter((a) => a.secret), ...add, ...announcements.filter((a) => !a.secret)];
  /* an officer has every link-only announcement on the board anyway: those are not "hidden plans" any more, so the ⚔️ ask-again button goes */
  if (typeof legionLive !== "undefined" && legionLive.length) { for (const h of legionLive) { const o = announcements.find((x) => x.secret === h.secret); if (o && !o.legion) o.legion = h.legion; } legionLive = legionLive.filter((h) => !announcements.some((x) => x.secret === h.secret)); }
  dropExpired();
  const i = keep ? announcements.indexOf(keep) : -1; currentAnnIndex = i >= 0 ? i : 0;
  if (langChosen) renderAll();
}
/* auto-delete time set on the officer Post page: hidden right on time (the hourly clean-up then removes it from the files) */
/* ⚔️ BATTLE ANNOUNCEMENTS (Sherry 2026-12-17). Passing a link-only link on in the game was the hard part (group mail puts "(group info)" in
   front of what members copy), so a Swordland Showdown / Tri-Alliance Clash announcement is open to everyone who opens the site — no link, no lock —
   from its publication until the event ends; then the Worker drops it. It sits on the board like any announcement (first, marked ⚔️). Each visitor
   is asked once per announcement: "which Legion are you in?" → taken to it; "not taking part" → "sure you don't want a look?" → shown or left alone. */
const LEGION_API = "https://nxs-ai.tapegirljoke.workers.dev/secret/live", LEGION_LS = "nxs-legion-asked-v1";
const LEGION_EV = { ss: "Swordland Showdown", tac: "Tri-Alliance Clash" };
const LEGION_T = {
  which: { en: "The battle plan is out. Which Legion are you in?", zh: "作戰公告出來了。你是哪個軍團？", ko: "전투 공지가 올라왔어요. 어느 군단인가요?", de: "Der Schlachtplan ist da. In welcher Legion bist du?", fr: "Le plan de bataille est disponible. Dans quelle Légion es-tu ?", pt: "O plano de batalha saiu. Em qual Legião você está?", tr: "Savaş planı yayınlandı. Hangi Lejyondasın?", id: "Rencana pertempuran sudah keluar. Kamu di Legiun mana?", ru: "План битвы опубликован. В каком вы Легионе?", th: "แผนการรบออกแล้ว คุณอยู่กองทัพไหน?", ar: "صدرت خطة المعركة. في أي كتيبة أنت؟", es: "El plan de batalla ya está disponible. ¿En qué Legión estás?" },
  one: { en: "The battle plan for {lg} is out. Are you in {lg}?", zh: "{lg}的作戰公告出來了。你是{lg}嗎？", ko: "{lg} 전투 공지가 올라왔어요. {lg}인가요?", de: "Der Schlachtplan für {lg} ist da. Bist du in {lg}?", fr: "Le plan de bataille de la {lg} est disponible. Es-tu dans la {lg} ?", pt: "O plano de batalha da {lg} saiu. Você está na {lg}?", tr: "{lg} savaş planı yayınlandı. {lg} içinde misin?", id: "Rencana pertempuran {lg} sudah keluar. Apakah kamu di {lg}?", ru: "План битвы для «{lg}» опубликован. Вы в «{lg}»?", th: "แผนการรบของ{lg}ออกแล้ว คุณอยู่{lg}ใช่ไหม?", ar: "صدرت خطة المعركة لـ{lg}. هل أنت في {lg}؟", es: "El plan de batalla de la {lg} ya está disponible. ¿Estás en la {lg}?" },
  part: { en: "The battle plan is out. Are you taking part?", zh: "作戰公告出來了。你有參加嗎？", ko: "전투 공지가 올라왔어요. 참가하시나요?", de: "Der Schlachtplan ist da. Nimmst du teil?", fr: "Le plan de bataille est disponible. Est-ce que tu participes ?", pt: "O plano de batalha saiu. Você vai participar?", tr: "Savaş planı yayınlandı. Katılıyor musun?", id: "Rencana pertempuran sudah keluar. Apakah kamu ikut?", ru: "План битвы опубликован. Вы участвуете?", th: "แผนการรบออกแล้ว คุณเข้าร่วมไหม?", ar: "صدرت خطة المعركة. هل ستشارك؟", es: "El plan de batalla ya está disponible. ¿Vas a participar?" },
  whichEv: { en: "The battle plans are out. Which event are you taking part in?", zh: "作戰公告出來了。你參加的是哪個活動？", ko: "전투 공지가 올라왔어요. 어느 이벤트에 참가하시나요?", de: "Die Schlachtpläne sind da. An welchem Event nimmst du teil?", fr: "Les plans de bataille sont disponibles. À quel évènement participes-tu ?", pt: "Os planos de batalha saíram. De qual evento você vai participar?", tr: "Savaş planları yayınlandı. Hangi etkinliğe katılıyorsun?", id: "Rencana pertempuran sudah keluar. Kamu ikut event yang mana?", ru: "Планы битв опубликованы. В каком событии вы участвуете?", th: "แผนการรบออกแล้ว คุณเข้าร่วมกิจกรรมไหน?", ar: "صدرت خطط المعركة. في أي فعالية ستشارك؟", es: "Los planes de batalla ya están. ¿En qué evento participas?" },
  legion: { en: "Legion {n}", zh: "軍團{n}", ko: "군단 {n}", de: "Legion {n}", fr: "Légion {n}", pt: "Legião {n}", tr: "{n}. Lejyon", id: "Legiun {n}", ru: "Легион {n}", th: "กองทัพ {n}", ar: "الكتيبة {n}", es: "Legión {n}" },
  yes: { en: "Yes", zh: "是", ko: "네", de: "Ja", fr: "Oui", pt: "Sim", tr: "Evet", id: "Ya", ru: "Да", th: "ใช่", ar: "نعم", es: "Sí" },
  no: { en: "No", zh: "不是", ko: "아니요", de: "Nein", fr: "Non", pt: "Não", tr: "Hayır", id: "Tidak", ru: "Нет", th: "ไม่ใช่", ar: "لا", es: "No" },
  none: { en: "I'm not taking part", zh: "我沒有參加", ko: "참가하지 않아요", de: "Ich nehme nicht teil", fr: "Je ne participe pas", pt: "Não vou participar", tr: "Katılmıyorum", id: "Saya tidak ikut", ru: "Я не участвую", th: "ฉันไม่ได้เข้าร่วม", ar: "لن أشارك", es: "No voy a participar" },
  sure: { en: "Sure you don't want a look?", zh: "確定不看一下嗎？", ko: "정말 안 보셔도 될까요?", de: "Wirklich nicht ansehen?", fr: "Tu es sûr de ne pas vouloir y jeter un œil ?", pt: "Tem certeza de que não quer dar uma olhada?", tr: "Bakmak istemediğine emin misin?", id: "Yakin tidak mau melihatnya?", ru: "Точно не хотите посмотреть?", th: "แน่ใจนะว่าไม่อยากดู?", ar: "هل أنت متأكد أنك لا تريد إلقاء نظرة؟", es: "¿Seguro que no quieres echar un vistazo?" },
  look: { en: "Show me", zh: "看一下", ko: "볼게요", de: "Zeig ihn mir", fr: "Montre-moi", pt: "Quero ver", tr: "Göster", id: "Tunjukkan", ru: "Показать", th: "ขอดูหน่อย", ar: "أرني", es: "Enséñamelo" },
  skip: { en: "No thanks", zh: "不用了", ko: "괜찮아요", de: "Nein danke", fr: "Non merci", pt: "Não, obrigado", tr: "Hayır, teşekkürler", id: "Tidak, terima kasih", ru: "Нет, спасибо", th: "ไม่เป็นไร", ar: "لا، شكرًا", es: "No, gracias" },
};
const legionAsked = () => { try { const l = JSON.parse(localStorage.getItem(LEGION_LS)); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
const legionEvName = (ev) => { const n = LEGION_EV[ev] || ""; return (typeof EVENT_NAMES !== "undefined" && EVENT_NAMES[n] && (EVENT_NAMES[n][currentLang] || EVENT_NAMES[n].en)) || n; };
/* 👀 Only the plans a visitor asked for are on the board (Sherry 2026-12-25: "沒有想看的就不用露出來 … 說自己是哪個活動的哪個軍團的才可以看到"):
   the others wait in legionLive, off the board. What was picked is remembered on the device (LEGION_PICK). A wrong answer: the small ⚔️ button
   on the board asks again. */
const LEGION_PICK = "nxs-legion-pick-v1";
let legionLive = [];
const legionPicked = () => { try { const l = JSON.parse(localStorage.getItem(LEGION_PICK)); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
function legionShow(list) {
  try { localStorage.setItem(LEGION_PICK, JSON.stringify([...new Set([...legionPicked(), ...list.map((a) => a.secret)])].slice(-60))); } catch (e) {}
  const add = list.filter((a) => !announcements.includes(a));
  legionLive = legionLive.filter((a) => !list.includes(a));
  if (add.length) { announcements = [...add, ...announcements]; dropExpired(); }
}
async function loadLegion() {
  let j = null;
  try { const r = await fetch(LEGION_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}", cache: "no-store" }); j = await r.json(); } catch (e) { return; }
  const list = ((j && j.ok && j.list) || []).filter((x) => x && x.id && x.a && LEGION_EV[x.ev]);
  if (!list.length) return;
  /* the first visit after 2026-12-25: nothing was remembered as picked before, so whoever already answered is asked once more for the plans that are up */
  try { if (localStorage.getItem(LEGION_PICK) == null) { const live = new Set(list.map((x) => x.id)); localStorage.setItem(LEGION_LS, JSON.stringify(legionAsked().filter((id) => !live.has(id)))); localStorage.setItem(LEGION_PICK, "[]"); } } catch (e) {}
  for (const x of list) { const a = announcements.find((y) => y.secret === x.id); if (a) a.legion = { ev: x.ev, lg: x.lg || 0 }; }   // already here through its link, or for an officer
  const picked = new Set(legionPicked());
  const fresh = list.filter((x) => !announcements.some((a) => a.secret === x.id)).map((x) => ({ ...x.a, secret: x.id, images: [], legion: { ev: x.ev, lg: x.lg || 0 } }));
  legionLive = fresh.filter((a) => !picked.has(a.secret));
  const add = fresh.filter((a) => picked.has(a.secret));
  if (add.length || legionLive.length) {
    const keep = announcements[currentAnnIndex];
    if (add.length) { announcements = [...add, ...announcements]; dropExpired(); }
    const k = keep ? announcements.indexOf(keep) : -1; currentAnnIndex = k >= 0 ? k : 0;
    renderAll();
  }
  legionAsk();
}
function legionAsk(again) {
  if (!langChosen || document.querySelector(".popup-overlay")) return;
  const asked = new Set(again ? [] : legionAsked());
  const pool = again ? legionLive : [...announcements.filter((a) => a.legion), ...legionLive];
  /* 🔑 the pop-up is the key (Sherry 2026-12-25): plans of two events up at once → first "which event?", then "which Legion?" when that event has
     more than one up; only what was picked goes on the board. The event that was not picked is asked about on a later visit (or with the ⚔️ button). */
  const evs = Object.keys(LEGION_EV).filter((e) => pool.some((a) => a.legion.ev === e && !asked.has(a.secret)));
  if (!evs.length) return;
  let ev = evs[0], items = [];
  const setEv = (e) => { ev = e; items = pool.filter((a) => a.legion.ev === e).sort((a, b) => a.legion.lg - b.legion.lg); };
  const allItems = () => pool.filter((a) => evs.includes(a.legion.ev));
  const done = (open) => {
    try { localStorage.setItem(LEGION_LS, JSON.stringify([...new Set([...legionAsked(), ...items.map((a) => a.secret)])].slice(-60))); } catch (e) {}
    overlay.remove();
    if (open) { const l = Array.isArray(open) ? open : [open]; legionShow(l); goToAnnouncements(Math.max(0, announcements.indexOf(l[0]))); }
    else { if (!again) legionAsk();   // the other event, if it has one too
      /* "No" = straight back to what the visitor came for (Sherry 2026-12-27: "選擇不需要 就讓他們直接可以去他們原本貼上去的連結") — the guide or the
         announcement their link pointed at; no second question any more */
      if (!document.querySelector(".popup-overlay")) { if (annLinkHold) goToAnnouncements(currentAnnIndex);
        else if (currentGuide !== HOME_GUIDE) { const d = document.querySelector("#doc .doc-title") || document.getElementById("doc"); if (d) d.scrollIntoView({ block: "start" }); } } }
  };
  const lgName = (n) => t(LEGION_T.legion).replace("{n}", n);
  const overlay = document.createElement("div"); overlay.className = "popup-overlay";
  const show = (text, btns) => {
    overlay.innerHTML = `<div class="popup-box"><div class="popup-text"><strong>⚔️ ${escapeHtml(items.length && items.length < allItems().length || evs.length === 1 ? legionEvName(ev) : evs.map(legionEvName).join(" · "))}</strong><br>${escapeHtml(text)}</div><div class="popup-btns">${btns.map((b, i) => `<button type="button" class="${b.alt ? "popup-alt-btn" : "popup-confirm-btn"}" data-i="${i}">${escapeHtml(b.label)}</button>`).join("")}</div></div>`;
    overlay.querySelectorAll("button").forEach((el) => { el.onclick = () => btns[+el.dataset.i].go(); });
  };
  const second = () => done(null);   // until 2026-12-27 a second question ("sure you don't want a look?") came first
  const askLegion = () => {
    const numbered = items.filter((a) => a.legion.lg > 0), many = new Set(numbered.map((a) => a.legion.lg)).size > 1;
    if (many) show(t(LEGION_T.which), [...numbered.map((a) => ({ label: lgName(a.legion.lg), go: () => done(a) })), { label: t(LEGION_T.none), alt: true, go: second }]);
    else {
      const a = items.find((x) => !asked.has(x.secret)) || items[0];
      if (evs.length > 1) return done(a);   // the event was just picked and it has one plan: that was the answer
      show(a.legion.lg ? t(LEGION_T.one).replace(/\{lg\}/g, lgName(a.legion.lg)) : t(LEGION_T.part), [{ label: t(LEGION_T.yes), go: () => done(a) }, { label: t(LEGION_T.no), alt: true, go: second }]);
    }
  };
  if (evs.length > 1) { items = allItems();   // "not taking part" here covers every event that is up
    show(t(LEGION_T.whichEv), [...evs.map((e) => ({ label: legionEvName(e), go: () => { setEv(e); askLegion(); } })), { label: t(LEGION_T.none), alt: true, go: second }]); }
  else { setEv(ev); askLegion(); }
  document.body.appendChild(overlay);
}
function dropExpired() {
  const now = Date.now(), live = (a) => !a.expiresAt || Date.parse(a.expiresAt) > now;
  if (!Array.isArray(announcements)) announcements = [];
  announcements = announcements.filter(live);
  const next = Math.min(...announcements.filter((a) => a.expiresAt).map((a) => Date.parse(a.expiresAt)));
  if (isFinite(next) && next - now < 864e5) setTimeout(() => { currentAnnIndex = 0; dropExpired(); if (langChosen) renderAll(); }, next - now + 1000);
}

function annLabel(a) {
  if (a.title) {
    const label = t(a.title);
    if (label) return label;
  }
  const d = new Date(a.createdAt);
  return `${d.getMonth() + 1}/${d.getDate()} ${a.author}`;
}

function annBodyHtml(a) {
  const text = a.content[currentLang] || a.content.en || Object.values(a.content)[0] || "";
  const imgs = (a.images || []).map((src) => `<img class="ann-img" src="${escapeHtml(src)}" loading="lazy">`).join("");
  const body = typeof annFormat === "function" ? annFormat(rich(text)) : rich(text);   // ✍️ bold / lists / headings … (js/ann-themes.js)
  return `
          <div class="ann-meta">
            <span class="ann-who"><span>${escapeHtml(a.author)}</span><span>${new Date(a.createdAt).toLocaleDateString(HTML_LANG[currentLang] || "en")}</span></span>
            <span class="ann-acts">${legionLive.length ? ` <button type="button" class="ann-pin" onclick="legionAsk(true)">⚔️ ${escapeHtml([...new Set(legionLive.map((a) => a.legion.ev))].map(legionEvName).join(" · "))}</button>` : ""}${announcements.length > 1 ? ` <button type="button" class="ann-pin${annPinned ? " on" : ""}" onclick="annPinToggle()">${escapeHtml(t(annPinned ? ANN_AUTO : ANN_STAY))}</button>` : ""}${a.secret ? ` <span class="ann-pin" style="cursor:default" aria-hidden="true">${a.legion ? "⚔️" : "🔒"}</span>${annOfficer ? ` <button type="button" class="ann-pin ann-link" onclick="annCopyLink(this,'${String(a.secret).replace(/[^A-Za-z0-9_-]/g, "")}',1)">${escapeHtml(t(ANN_LINK))}</button>` : ""}` : annKey(a) ? ` <button type="button" class="ann-pin ann-link" onclick="annCopyLink(this,'${annKey(a)}')">${escapeHtml(t(ANN_LINK))}</button>` : ""}</span>
          </div>
          ${a.style && typeof annThemeHtml === "function"   /* 📜 scroll / theme look (js/ann-themes.js): the paper grows with the text */
            ? annThemeHtml(a.style, a.title ? escapeHtml(annLabel(a)) : "", `<div class="ann-text" dir="auto">${body.replace(/\n[ \t]*\n\s*/g, "<span class=\"sc2-gap\"></span>")}</div>${imgs}`)
            : `${a.title ? `<div class="ann-title" dir="auto">${escapeHtml(annLabel(a))}</div>` : ""}
          <div class="ann-text">${body}</div>
          ${imgs}`}`;
}
function selectAnnouncement(i) {
  if (i !== currentAnnIndex) annLinkHold = false;   // the reader moved on from the linked announcement: auto-switch may run again
  // the board is on the page: swap just the announcement (re-drawing the whole page made it jump to the top)
  const board = document.querySelector(".ann-board"), bodyEl = board && board.querySelector(".ann-body");
  if (bodyEl && announcements[i]) {
    currentAnnIndex = i;
    board.querySelectorAll(".ann-tab").forEach((t, k) => t.classList.toggle("active", k === i));
    // each announcement keeps its own height; the box eases from the old height to the new one instead of jumping
    /* a much shorter announcement used to pull the whole window up (Sherry 2026-11-19): the page got shorter than where the reader was, and the
       browser moved the window to fit. Now the page never gets shorter than the reader's screen: the box keeps just enough empty room under
       the short announcement, and gives it back as the reader scrolls up (annRoom, below). */
    const root = document.documentElement, from = bodyEl.offsetHeight, docH = root.scrollHeight, rootMin = root.style.minHeight;
    root.style.minHeight = docH + "px";   // hold the page while the new text is measured
    bodyEl.style.minHeight = ""; bodyEl.style.transition = ""; bodyEl.style.height = "";
    bodyEl.innerHTML = annBodyHtml(announcements[i]);
    const nat = bodyEl.offsetHeight, need = Math.ceil(window.scrollY + window.innerHeight - (docH - from + nat)), room = need > 0 ? need + 2 : 0;
    bodyEl._annNat = nat; bodyEl.style.minHeight = room ? nat + room + "px" : "";
    const to = nat + room;
    root.style.minHeight = rootMin;
    if (from !== to && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bodyEl.style.overflow = "hidden"; bodyEl.style.height = from + "px"; void bodyEl.offsetHeight;
      bodyEl.style.transition = "height .25s ease"; bodyEl.style.height = to + "px";
      clearTimeout(bodyEl._annT); bodyEl._annT = setTimeout(() => { bodyEl.style.height = ""; bodyEl.style.overflow = ""; bodyEl.style.transition = ""; }, 300);
    }
    return;
  }
  const tabs = document.querySelector(".ann-tabs");
  const tabScroll = tabs ? tabs.scrollLeft : 0;
  const pageY = window.scrollY;
  currentAnnIndex = i;
  renderDoc();
  const newTabs = document.querySelector(".ann-tabs");
  if (newTabs) newTabs.scrollLeft = tabScroll;
  window.scrollTo(0, pageY);
}
window.selectAnnouncement = selectAnnouncement;
/* the empty room kept under a short announcement goes away as the reader scrolls up (never while it would move the window) */
function annRoom() {
  const bodyEl = document.querySelector(".ann-board .ann-body"); if (!bodyEl || !bodyEl.style.minHeight || !bodyEl._annNat) return;
  const cur = parseFloat(bodyEl.style.minHeight) || 0, nat = bodyEl._annNat, room = Math.max(0, Math.ceil(window.scrollY + window.innerHeight - (document.documentElement.scrollHeight - Math.max(cur, nat) + nat)));
  if (nat + room < cur) bodyEl.style.minHeight = room ? nat + room + "px" : "";
}
window.addEventListener("scroll", annRoom, { passive: true });
window.addEventListener("resize", annRoom, { passive: true });
/* more than one announcement: after 8 s on screen with nothing done to it, the next one shows.
   Only the time it is actually on screen counts (at least half of it visible); any tap, swipe, wheel or mouse move on it starts the 8 s again. */
const ANN_IDLE = 7000;
/* ⏸ Stay here (Sherry 2026-11-01: "it jumps away while I'm reading"): no auto-switch until ▶ is pressed; remembered on this device. Swipes and tabs still work. */
const ANN_LINK = { en: "🔗 Copy link", zh: "🔗 複製連結", ko: "🔗 링크 복사", de: "🔗 Link kopieren", fr: "🔗 Copier le lien", pt: "🔗 Copiar link", tr: "🔗 Bağlantıyı kopyala", id: "🔗 Salin tautan", ru: "🔗 Копировать ссылку", th: "🔗 คัดลอกลิงก์", ar: "🔗 نسخ الرابط", es: "🔗 Copiar enlace" };
function annCopyLink(btn, key, sec) {
  const url = location.origin + location.pathname + (sec ? "#s/" : "#a/") + key, done = () => { const o = btn.textContent; btn.textContent = "✅"; setTimeout(() => { btn.textContent = o; }, 1500); };
  const fall = () => { const ta = document.createElement("textarea"); ta.value = url; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, fall); else fall();
}
window.annCopyLink = annCopyLink;
const ANN_STAY = { en: "⏸ Stay here", zh: "⏸ 停在這則", ko: "⏸ 여기 고정", de: "⏸ Hier bleiben", fr: "⏸ Rester ici", pt: "⏸ Ficar aqui", tr: "⏸ Burada kal", id: "⏸ Tetap di sini", ru: "⏸ Остаться здесь", th: "⏸ อยู่ที่นี่", ar: "⏸ ابقَ هنا", es: "⏸ Quedarse aquí" };
const ANN_AUTO = { en: "▶ Auto-switch", zh: "▶ 自動切換", ko: "▶ 자동 넘김", de: "▶ Automatisch wechseln", fr: "▶ Défilement auto", pt: "▶ Troca automática", tr: "▶ Otomatik geçiş", id: "▶ Ganti otomatis", ru: "▶ Автопрокрутка", th: "▶ เลื่อนอัตโนมัติ", ar: "▶ تبديل تلقائي", es: "▶ Cambio automático" };
let annPinned = safeGet("nxs-ann-pin") === "1";
function annPinToggle() {
  annPinned = !annPinned; safeSet("nxs-ann-pin", annPinned ? "1" : "0"); annShown = 0;
  document.querySelectorAll("button.ann-pin:not(.ann-link)").forEach((b) => { b.classList.toggle("on", annPinned); b.textContent = t(annPinned ? ANN_AUTO : ANN_STAY); });   // only the ⏸/▶ button: the 🔒 mark and 🔗 copy-link share the class (2026-12-13: all three turned into ▶)
}
window.annPinToggle = annPinToggle;
let annShown = 0, annLast = Date.now(), annIdx = -1;
const annReset = (e) => { if (e.target.closest && e.target.closest(".ann-board")) annShown = 0; };
document.addEventListener("pointerdown", annReset, true);
document.addEventListener("pointermove", annReset, { passive: true });
document.addEventListener("wheel", annReset, { passive: true });
document.addEventListener("scroll", (e) => { if (e.target.classList && e.target.classList.contains("ann-tabs") && Date.now() - annMoved > 1000) annShown = 0; }, true);
let annMoved = 0;   // when we moved the tabs ourselves (that scroll doesn't count)
/* a finger (or mouse button) resting on the announcement holds it: nothing moves on until it's lifted, then 8 s again */
let annHold = false;
const annDown = (e) => { if (e.target.closest && e.target.closest(".ann-board")) { annHold = true; annShown = 0; } };
const annUp = () => { if (annHold) { annHold = false; annShown = 0; } };
document.addEventListener("touchstart", annDown, { passive: true, capture: true });
document.addEventListener("pointerdown", annDown, true);
for (const ev of ["touchend", "touchcancel", "pointerup"]) document.addEventListener(ev, annUp, { passive: true, capture: true });
/* swipe left / right on an announcement: it follows your finger (or the mouse), then slides to the next / previous one */
function annSlide(dir) {   // dir 1 = next (comes in from the right), -1 = previous
  const n = announcements.length;
  selectAnnouncement((currentAnnIndex + (dir > 0 ? 1 : n - 1)) % n);
  annMoved = Date.now();
  const tabs = document.querySelector(".ann-tabs"), t = tabs && tabs.querySelector(".ann-tab.active");
  if (t) tabs.scrollTo({ left: t.offsetLeft - (tabs.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
  const body = document.querySelector(".ann-body"); if (!body) return;
  body.style.transition = "none"; body.style.transform = `translateX(${dir > 0 ? 40 : -40}%)`; body.style.opacity = "0";
  void body.offsetWidth;
  body.style.transition = "transform .28s ease-out, opacity .28s ease-out"; body.style.transform = ""; body.style.opacity = "";
}
let annSwipe = null;
document.addEventListener("pointerdown", (e) => {
  const body = e.target.closest && e.target.closest(".ann-body");
  if (!body || announcements.length < 2 || (e.pointerType === "mouse" && e.button !== 0) || e.target.closest("a,button")) return;
  annSwipe = { body, x: e.clientX, y: e.clientY, dx: 0, on: false, t: Date.now() };
});
document.addEventListener("pointermove", (e) => {
  const s = annSwipe; if (!s) return;
  const dx = e.clientX - s.x, dy = e.clientY - s.y;
  if (!s.on) {
    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { annSwipe = null; return; }   // scrolling the page up/down
    if (Math.abs(dx) < 10) return;
    s.on = true; s.body.style.transition = "none"; s.body.style.userSelect = "none";
    // no pointer capture here: iOS keeps it after the swipe and then swallows every later tap on the page (the listeners are on document anyway)
  }
  s.dx = dx;
  s.body.style.transform = `translateX(${dx}px)`;
  s.body.style.opacity = String(Math.max(0.35, 1 - Math.abs(dx) / (s.body.offsetWidth * 1.2)));
});
function annRelease() {
  const s = annSwipe; annSwipe = null;
  if (!s || !s.on) return;
  s.body.style.userSelect = "";
  const w = s.body.offsetWidth, fast = Math.abs(s.dx) / Math.max(1, Date.now() - s.t) > 0.5;
  if (Math.abs(s.dx) > w * 0.25 || (fast && Math.abs(s.dx) > 30)) {   // far or fast enough: slide out, then the next one slides in
    const dir = s.dx < 0 ? 1 : -1;
    s.body.style.transition = "transform .18s ease-in, opacity .18s ease-in";
    s.body.style.transform = `translateX(${dir > 0 ? -w : w}px)`; s.body.style.opacity = "0";
    setTimeout(() => annSlide(dir), 170);
  } else {   // not far enough: back to where it was
    s.body.style.transition = "transform .2s ease-out, opacity .2s ease-out"; s.body.style.transform = ""; s.body.style.opacity = "";
  }
}
document.addEventListener("pointerup", annRelease);
document.addEventListener("pointercancel", annRelease);
document.addEventListener("click", (e) => { if (Date.now() - annMoved < 400 && e.target.closest && e.target.closest(".ann-body")) { e.preventDefault(); e.stopPropagation(); } }, true);
setInterval(() => {
  const now = Date.now(), dt = Math.min(now - annLast, 1000); annLast = now;
  const board = document.querySelector(".ann-board");
  if (!board || announcements.length < 2) return;
  if (annIdx !== currentAnnIndex) { annIdx = currentAnnIndex; annShown = 0; }
  const r = board.getBoundingClientRect(), seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
  if (annHold || annPinned || annLinkHold) return;
  if (document.visibilityState !== "visible" || seen < Math.min(r.height, innerHeight) / 2) { annShown = 0; return; }   // off screen: start over when it comes back
  annShown += dt;
  if (annShown < ANN_IDLE) return;
  annSlide(1);
}, 250);

function renderAnnTicker() {
  const ticker = document.getElementById("annTicker");
  const track = document.getElementById("annTickerTrack");
  if (!announcements.length) { ticker.hidden = true; return; }
  ticker.hidden = false;

  const toPlain = (text) => text
    .replace(/\{=(\w+)\}/g, (m, k) => fmtLimit(k) || m)
    .replace(/<t:-?\d{1,12}(?::[tTdDfFR])?>/g, (m) => { const el = document.createElement("span"); el.innerHTML = discordTimes(escapeHtml(m), currentLang); return el.textContent; })
    .replace(/\[\[(?:link|img|video|table):[^\]]*\]\]/g, "")   // pictures / videos / links / battle tables aren't shown in the ticker
    .replace(/\{(\w+)\}/g, (m, id) => (GLOSSARY[id] ? t(GLOSSARY[id]) : m))
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\s*\n+\s*/g, " ")
    .trim();
  const firstParagraph = (text) =>
    (text.split(/\n\s*\n/).map((p) => toPlain(p)).find((p) => p) || "");

  track.innerHTML = "";
  let totalLen = 0;
  announcements.forEach((a, i) => {
    const title = a.title ? t(a.title) : "";
    const body = a.content[currentLang] || a.content.en || Object.values(a.content)[0] || "";
    const lead = firstParagraph(body);
    const label = `📢 ${title && lead ? `${title}：${lead}` : (title || lead)}`;
    totalLen += label.length;
    const item = document.createElement("span");
    item.className = "ann-ticker-item";
    item.textContent = label;
    item.onclick = (e) => { e.stopPropagation(); goToAnnouncements(i); };
    track.appendChild(item);
  });
  // Same on-screen speed for every language: measure the real width instead of counting characters
  const TICKER_PX_PER_SEC = 100; // bigger = faster
  track.style.animationDuration = `${Math.max(15, Math.round(totalLen * 0.15))}s`; // fallback
  requestAnimationFrame(() => {
    const width = track.scrollWidth + ticker.clientWidth;
    if (width > 0) track.style.animationDuration = `${Math.max(10, Math.round(width / TICKER_PX_PER_SEC))}s`;
  });
}

function goToAnnouncements(i) {
  if (typeof i === "number") currentAnnIndex = i;
  currentGuide = "recent-events";
  persistPrefs();
  renderAll();
  requestAnimationFrame(() => {
    const tab = document.querySelector(".ann-tab.active");
    if (tab) tab.scrollIntoView({ block: "nearest", inline: "center" });
    const el = document.querySelector(".ann-board");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}
window.goToAnnouncements = goToAnnouncements;

function switchGuide(id) {
  currentGuide = pickGuide(id);
  persistPrefs();
  renderAll();
  // a new guide always opens at its top (links in announcements, the This-week card… used to keep the old scroll position)
  window.scrollTo({ top: 0, behavior: "auto" });
}
window.switchGuide = switchGuide;


/* ---- troop counts for our usual ratios (from the troop limits) — shown on the Formations guide ---- */
const RATIO_TXT = {
  title: { en:"🧮 Troop counts for our ratios", zh:"🧮 常用比例的兵數", ko:"🧮 자주 쓰는 비율별 병력 수", de:"🧮 Truppenzahlen für unsere Verhältnisse", fr:"🧮 Nombre de troupes par ratio", pt:"🧮 Tropas para nossas proporções", es:"🧮 Tropas para nuestras proporciones", tr:"🧮 Oranlarımız için asker sayıları", id:"🧮 Jumlah pasukan per rasio", ru:"🧮 Число войск по нашим соотношениям", th:"🧮 จำนวนทหารตามสัดส่วนที่ใช้", ar:"🧮 أعداد القوات لنسبنا" },
  bear: { en:"Bear Hunt (join)", zh:"狩獵巨熊（參加集結）", ko:"자이언트 베어 사냥 (집결 참여)", de:"Bärenjagd (beitreten)", fr:"Chasse à l'Ours (rejoindre)", pt:"Caça ao Urso (entrar)", es:"Cacería del Oso (unirse)", tr:"Ayı Avı (katılma)", id:"Bear Hunt (gabung)", ru:"Охота на медведя (вступить)", th:"ล่าหมี (เข้าร่วม)", ar:"صيد الدببة (انضمام)" },
  atk: { en:"Attack", zh:"進攻", ko:"공격", de:"Angriff", fr:"Attaque", pt:"Ataque", es:"Ataque", tr:"Saldırı", id:"Serang", ru:"Атака", th:"โจมตี", ar:"هجوم" },
  def: { en:"Defense", zh:"防守", ko:"방어", de:"Verteidigung", fr:"Défense", pt:"Defesa", es:"Defensa", tr:"Savunma", id:"Bertahan", ru:"Защита", th:"ป้องกัน", ar:"دفاع" },
  hq: { en:"Viking HQ", zh:"維京總部", ko:"바이킹 본부", de:"Wikinger-HQ", fr:"QG Vikings", pt:"QG Viking", es:"CG vikingo", tr:"Viking Karargahı", id:"Markas Viking", ru:"Штаб (викинги)", th:"กองบัญชาการไวกิ้ง", ar:"مقر الفايكنج" },
  copy: { en:"Copy", zh:"複製", ko:"복사", de:"Kopieren", fr:"Copier", pt:"Copiar", es:"Copiar", tr:"Kopyala", id:"Salin", ru:"Копировать", th:"คัดลอก", ar:"نسخ" },
  copied: { en:"Copied ✓", zh:"已複製 ✓", ko:"복사됨 ✓", de:"Kopiert ✓", fr:"Copié ✓", pt:"Copiado ✓", es:"Copiado ✓", tr:"Kopyalandı ✓", id:"Disalin ✓", ru:"Скопировано ✓", th:"คัดลอกแล้ว ✓", ar:"تم النسخ ✓" },
};
const RATIOS = [["🐻", "bear", "bear", [10, 10, 80]], ["⚔️", "atk", "rally", [50, 20, 30]], ["🛡️", "def", "rally", [60, 20, 20]], ["🪓", "hq", "rally", [60, 40, 0]]];
function ratioSplit(total, r) {
  const sum = r.reduce((a, b) => a + b, 0), c = r.map((x) => Math.floor(total * x / sum));
  let gap = total - c.reduce((a, b) => a + b, 0); for (let i = r.length - 1; i >= 0 && gap > 0; i--) if (r[i]) { c[i] += gap; gap = 0; }
  return c;
}
function ratioCardHtml() {
  const loc = currentLang === "ar" ? "en" : (HTML_LANG[currentLang] || currentLang), f = (n) => n.toLocaleString(loc);
  // everyone reads ratios as Infantry:Cavalry:Archer, so just the numbers in that order
  const rows = RATIOS.map(([emo, lab, lim, r], i) => {
    const total = LIMITS[lim], c = ratioSplit(total, r);
    const nums = c.filter((n, j) => r[j]).map(f).join(" : ");
    return `<div class="rc-row"><div class="rc-main"><b>${emo} ${escapeHtml(t(RATIO_TXT[lab]))}</b> <span class="rc-r">${r.filter(Boolean).join(":")} · ${f(total)}</span>
      <div class="rc-n" dir="ltr">${escapeHtml(nums)}</div></div>
      <button type="button" class="rc-copy" data-copy="${escapeHtml(nums)}" onclick="rcCopy(this)">${escapeHtml(t(RATIO_TXT.copy))}</button></div>`; }).join("");
  return `<div class="ratio-card"><div class="td-title">${escapeHtml(t(RATIO_TXT.title))}</div>${rows}</div>`;
}
window.rcCopy = (b) => copyText(b.dataset.copy).then((ok) => { if (!ok) return; const o = b.textContent; b.textContent = t(RATIO_TXT.copied); setTimeout(() => (b.textContent = o), 1500); });

/* ---- "Today / coming up" card at the top of the home page (from the schedules above) ---- */
const TODAY_TXT = {
  title: { en:"📅 This week", zh:"📅 這週", ko:"📅 이번 주", de:"📅 Diese Woche", fr:"📅 Cette semaine", pt:"📅 Esta semana", es:"📅 Esta semana", tr:"📅 Bu hafta", id:"📅 Minggu ini", ru:"📅 На этой неделе", th:"📅 สัปดาห์นี้", ar:"📅 هذا الأسبوع" },
  now: { en:"Now", zh:"進行中", ko:"진행 중", de:"Läuft", fr:"En cours", pt:"Agora", es:"Ahora", tr:"Şimdi", id:"Sekarang", ru:"Сейчас", th:"ตอนนี้", ar:"الآن" },
  soon: { en:"Coming up", zh:"即將開始", ko:"곧 시작", de:"Demnächst", fr:"À venir", pt:"Em breve", es:"Próximamente", tr:"Yaklaşan", id:"Segera", ru:"Скоро", th:"เร็วๆ นี้", ar:"قريبًا" },
  day: { en:"day {n}/{d}", zh:"第 {n}/{d} 天", ko:"{n}/{d}일차", de:"Tag {n}/{d}", fr:"jour {n}/{d}", pt:"dia {n}/{d}", es:"día {n}/{d}", tr:"{n}/{d}. gün", id:"hari {n}/{d}", ru:"день {n}/{d}", th:"วันที่ {n}/{d}", ar:"اليوم {n}/{d}" },
  today: { en:"today", zh:"今天", ko:"오늘", de:"heute", fr:"aujourd'hui", pt:"hoje", es:"hoy", tr:"bugün", id:"hari ini", ru:"сегодня", th:"วันนี้", ar:"اليوم" },
  tomorrow: { en:"tomorrow", zh:"明天", ko:"내일", de:"morgen", fr:"demain", pt:"amanhã", es:"mañana", tr:"yarın", id:"besok", ru:"завтра", th:"พรุ่งนี้", ar:"غدًا" },
  inDays: { en:"in {n} days", zh:"{n} 天後", ko:"{n}일 후", de:"in {n} Tagen", fr:"dans {n} jours", pt:"em {n} dias", es:"en {n} días", tr:"{n} gün sonra", id:"{n} hari lagi", ru:"через {n} дн.", th:"อีก {n} วัน", ar:"بعد {n} أيام" },
  yours: { en:"local time", zh:"當地時間", ko:"현지 시간", de:"Ortszeit", fr:"heure locale", pt:"horário local", es:"hora local", tr:"yerel saat", id:"waktu lokal", ru:"местное время", th:"เวลาท้องถิ่น", ar:"التوقيت المحلي" },
  also: { en:"Also on:", zh:"也在進行：", ko:"함께 진행 중:", de:"Außerdem:", fr:"Aussi en cours :", pt:"Também em andamento:", es:"También en curso:", tr:"Ayrıca sürüyor:", id:"Juga berlangsung:", ru:"Также идёт:", th:"กำลังจัดด้วย:", ar:"جارٍ أيضًا:" },
  signup: { en:"sign up & update your teams", zh:"記得報名 更新隊伍", ko:"신청하고 부대 업데이트하기", de:"anmelden & Teams aktualisieren", fr:"inscris-toi et mets tes équipes à jour", pt:"inscreva-se e atualize suas equipes", es:"inscríbete y actualiza tus equipos", tr:"kayıt ol ve takımlarını güncelle", id:"daftar & perbarui tim", ru:"запишись и обнови отряды", th:"ลงทะเบียนและอัปเดตทีม", ar:"سجّل وحدّث فرقك" },
  above: { en:"Today's events are in 📅 This week above ↑", zh:"今天的活動在上面 📅 這週 ↑", ko:"오늘 이벤트는 위 📅 이번 주에 있어요 ↑", de:"Die heutigen Events stehen oben unter 📅 Diese Woche ↑", fr:"Les événements du jour sont plus haut dans 📅 Cette semaine ↑", pt:"Os eventos de hoje estão acima em 📅 Esta semana ↑", es:"Los eventos de hoy están arriba en 📅 Esta semana ↑", tr:"Bugünün etkinlikleri yukarıda 📅 Bu hafta bölümünde ↑", id:"Acara hari ini ada di 📅 Minggu ini di atas ↑", ru:"События на сегодня — выше, в 📅 На этой неделе ↑", th:"กิจกรรมวันนี้อยู่ด้านบนใน 📅 สัปดาห์นี้ ↑", ar:"فعاليات اليوم في 📅 هذا الأسبوع بالأعلى ↑" },
  none: { en:"Nothing scheduled in the next 7 days.", zh:"接下來 7 天沒有排定的活動。", ko:"앞으로 7일간 예정된 이벤트가 없어요.", de:"Keine Events in den nächsten 7 Tagen.", fr:"Rien de prévu dans les 7 prochains jours.", pt:"Nada marcado para os próximos 7 dias.", es:"Nada programado en los próximos 7 días.", tr:"Önümüzdeki 7 günde etkinlik yok.", id:"Tidak ada event 7 hari ke depan.", ru:"В ближайшие 7 дней ничего нет.", th:"ไม่มีกิจกรรมใน 7 วันข้างหน้า", ar:"لا شيء مجدول خلال 7 أيام." },
};
/* ---- 📆 month calendar under the "This week" card: every event's active days, from the same schedules ---- */
const CAL_TXT = {
  title: { en:"📆 Calendar", zh:"📆 行事曆", ko:"📆 달력", de:"📆 Kalender", fr:"📆 Calendrier", pt:"📆 Calendário", es:"📆 Calendario", tr:"📆 Takvim", id:"📆 Kalender", ru:"📆 Календарь", th:"📆 ปฏิทิน", ar:"📆 التقويم" },
  repair: { en:"repair days", zh:"修復日", ko:"복구일", de:"Reparaturtage", fr:"jours de réparation", pt:"dias de reparo", es:"días de reparación", tr:"onarım günleri", id:"hari perbaikan", ru:"дни восстановления", th:"วันซ่อมแซม", ar:"أيام الإصلاح" },
  prepPhase: { en:"prep days", zh:"準備期", ko:"준비 기간", de:"Vorbereitung", fr:"préparation", pt:"preparação", es:"preparación", tr:"hazırlık", id:"persiapan", ru:"подготовка", th:"ช่วงเตรียมตัว", ar:"أيام التحضير" },
  prep: { en:"not the battle day", zh:"還沒開打", ko:"전투일 아님", de:"kein Kampftag", fr:"pas le jour du combat", pt:"não é o dia da batalha", es:"no es el día de batalla", tr:"savaş günü değil", id:"bukan hari pertempuran", ru:"не день битвы", th:"ยังไม่ใช่วันต่อสู้", ar:"ليس يوم المعركة" },
  none: { en:"No events that day.", zh:"這天沒有活動。", ko:"이 날은 이벤트가 없어요.", de:"An dem Tag kein Event.", fr:"Pas d'événement ce jour-là.", pt:"Nenhum evento nesse dia.", es:"No hay eventos ese día.", tr:"O gün etkinlik yok.", id:"Tidak ada acara hari itu.", ru:"В этот день событий нет.", th:"วันนั้นไม่มีกิจกรรม", ar:"لا توجد فعاليات في ذلك اليوم." },
};
let calShift = 0, calPick = null;   // months from the current one; picked day (UTC midnight ms)
function calEventsOn(day) {   // [{key|ann, emoji, name, day, days}] active on that UTC day
  const DAY = 86400000, out = [];
  for (const [key, sc] of Object.entries(EVENT_SCHEDULES).concat([["bear-hunt", BEAR_SCHED]])) {
    if (!GUIDES[key] || GUIDES[key].hidden) continue;
    const o = runAt(sc, day, key); if (o) { const r = o.r, act = o.days; const rep = isRepairDay(key, r); const fight = !rep && isFightDay(key, r, act), ph = PHASED[key];
      out.push({ key, emoji: rep ? REPAIR_EMOJI : fight && ph ? ph.fight : GUIDES[key].emoji, name: t(GUIDES[key].name), day: r + 1, days: act, fight: fight && !NO_FIGHT.has(key), plain: NO_FIGHT.has(key), repair: rep, prep: !!ph && !fight && !rep }); }
  }
  for (const ev of ANN_EVENTS) {
    const i = announcements.findIndex((a) => ((a.title && (a.title.en || "")) + " " + JSON.stringify(a.title || {})).includes(ev.match)); if (i < 0) continue;
    const n = Math.floor((day - Date.parse(ev.start + "T00:00:00Z")) / DAY);
    if (n >= 0 && n < ev.days) out.push({ ann: i, emoji: ev.emoji, name: t(announcements[i].title) || ev.match, day: n + 1, days: ev.days, fight: true });
  }
  for (const ev of NOTE_EVENTS) {
    const o = runAt(noteSched(ev), day, "", ev.name), n = o ? o.r : -1, evd = o ? o.days : ev.days;
    if (o) { const fight = ev.tk ? isFightDay(ev.tk, n, evd) : ev.fight === true || ev.fight === n + 1; out.push({ note: ev, emoji: ev.emoji, name: noteName(ev), day: n + 1, days: evd, fight, plain: !ev.fight && !ev.tk, todo: (ev.todo || []).includes(n + 1) }); }
  }
  return out;
}
/* 📅 The same calendar as data for other tools (the NXS Weekly repo copies data/calendar.json once a day; scripts/export-calendar.mjs).
   One row per run: start / end day (UTC, end = last day), names in 12 languages, battle days and our fixed UTC times. Nothing private. */
// The export names the EVENT, not our guide page about it (Sherry 2027-01-02: "為什麼活動叫做guide 我這邊只打算列出活動而已"):
// where the game has its own name for a keyed event (GAME_NAME → data/event-names.js) that name is used; KvK keeps "(KvK)" because that is what everyone calls it.
window.nxsCalendarExport = function (days) {
  const DAY = 86400000, L = ["en", "zh", "ko", "de", "fr", "pt", "tr", "id", "ru", "th", "ar", "es"], from = Math.floor(Date.now() / DAY) * DAY;
  const names = (o) => (o && typeof o === "object" ? Object.fromEntries(L.map((l) => [l, o[l] || o.en || ""])) : { en: String(o || "") });
  const iso = (x) => new Date(x).toISOString().slice(0, 10), runs = new Map();
  const evOwnName = (key) => { const g = typeof EVENT_NAMES !== "undefined" && EVENT_NAMES[GAME_NAME[key]]; if (!g) return names(GUIDES[key].name); const o = names(g); if (key === "kvk") for (const l of L) o[l] += " (KvK)"; return o; };
  for (let d = from; d < from + (days || 42) * DAY; d += DAY) for (const e of calEventsOn(d)) {
    if (e.ann != null) continue;
    const id = e.key || e.note.tk || e.note.name, st = d - (e.day - 1) * DAY, k = id + "|" + st;
    let r = runs.get(k);
    if (!r) { r = { id, emoji: e.emoji, name: e.key ? evOwnName(e.key) : names((typeof EVENT_NAMES !== "undefined" && EVENT_NAMES[e.note.name]) || e.note.name),
      start: iso(st), end: iso(st + (e.days - 1) * DAY), days: e.days, fightDays: [], times: {} }; runs.set(k, r); }
    if (e.fight) r.fightDays.push(e.day);
    const tm = e.key ? timesOnDay(e.key, e.day) : e.note.tk ? timesOnDay(e.note.tk, e.day) : e.note.h ? [e.note.h[0]] : null;
    if (e.fight && tm && tm.length) r.times[e.day] = tm.map(hToHM);
    if (e.key && GUIDES[e.key]) r.guide = e.key;
  }
  return { updated: new Date().toISOString(), timezone: "UTC", from: iso(from), days: days || 42, events: [...runs.values()].sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id)) };
};
const SOON_TXT = {
  title: { en:"👑 Coming to our kingdom", zh:"👑 王國即將開放", ko:"👑 왕국에 곧 열리는 것", de:"👑 Kommt bald in unser Königreich", fr:"👑 Bientôt dans notre royaume", pt:"👑 Chegando ao nosso reino", es:"👑 Próximamente en nuestro reino", tr:"👑 Krallığımıza yakında geliyor", id:"👑 Segera hadir di kerajaan kita", ru:"👑 Скоро в нашем королевстве", th:"👑 เร็ว ๆ นี้ในอาณาจักรของเรา", ar:"👑 قريبًا في مملكتنا" },
  sub: { en:"New things that unlock before the 3rd KvK from now ({d}). Dates in UTC.", zh:"從現在算起第 3 次 KvK（{d}）之前會開放的新內容。日期為 UTC。", ko:"지금부터 3번째 KvK({d}) 전에 열리는 새로운 것들. 날짜는 UTC.", de:"Neues, das vor dem 3. KvK ab jetzt ({d}) freigeschaltet wird. Daten in UTC.", fr:"Les nouveautés qui se débloquent avant le 3e KvK à partir de maintenant ({d}). Dates en UTC.", pt:"Novidades que desbloqueiam antes do 3º KvK a partir de agora ({d}). Datas em UTC.", es:"Novedades que se desbloquean antes del 3.er KvK a partir de ahora ({d}). Fechas en UTC.", tr:"Şu andan itibaren 3. KvK'dan ({d}) önce açılacak yenilikler. Tarihler UTC.", id:"Hal baru yang terbuka sebelum KvK ke-3 dari sekarang ({d}). Tanggal dalam UTC.", ru:"Новое, что откроется до 3-го KvK от сегодняшнего дня ({d}). Даты по UTC.", th:"สิ่งใหม่ที่จะปลดล็อกก่อน KvK ครั้งที่ 3 นับจากนี้ ({d}) วันที่เป็น UTC", ar:"الجديد الذي يُفتح قبل ثالث KvK من الآن ({d}). التواريخ بتوقيت UTC." },
  inDays: { en:"in {n} days", zh:"{n} 天後", ko:"{n}일 후", de:"in {n} Tagen", fr:"dans {n} jours", pt:"em {n} dias", es:"en {n} días", tr:"{n} gün sonra", id:"{n} hari lagi", ru:"через {n} дн.", th:"อีก {n} วัน", ar:"بعد {n} يوم" },
  today: { en:"today", zh:"今天", ko:"오늘", de:"heute", fr:"aujourd'hui", pt:"hoje", es:"hoy", tr:"bugün", id:"hari ini", ru:"сегодня", th:"วันนี้", ar:"اليوم" },
  none: { en:"Nothing new before then.", zh:"那之前沒有新內容。", ko:"그 전에 새로 열리는 것이 없어요.", de:"Bis dahin nichts Neues.", fr:"Rien de nouveau d'ici là.", pt:"Nada novo até lá.", es:"Nada nuevo hasta entonces.", tr:"O zamana kadar yeni bir şey yok.", id:"Belum ada hal baru sampai saat itu.", ru:"До тех пор ничего нового.", th:"ยังไม่มีสิ่งใหม่ก่อนถึงตอนนั้น", ar:"لا جديد قبل ذلك." },
};
/* 👑 Coming to our kingdom (Sherry + the R5, 2026-11-22): everything on the kingdom timeline (data/kingdom-timeline.js) that unlocks before the
   3rd KvK battle day from today, so members can plan about two months ahead. The window moves on by itself after each KvK. */
function kingdomSoonHtml() {
  const DAY = 86400000, today = Math.floor(Date.now() / DAY) * DAY, sc = EVENT_SCHEDULES["kvk"], list = window.KINGDOM_TIMELINE;
  if (!sc || !Array.isArray(list)) return "";
  const first = sc.anchor + ((FIGHT_DAY["kvk"] || 6) - 1) * DAY, per = sc.periodDays * DAY;
  const lim = first + (Math.max(0, Math.ceil((today - first) / per)) + 2) * per;   // battle day of the 3rd KvK from today
  const loc = HTML_LANG[currentLang] || currentLang, yr = new Date(today).getUTCFullYear();
  const fmt = (x) => new Date(x).toLocaleDateString(loc, { month: "short", day: "numeric", timeZone: "UTC", ...(new Date(x).getUTCFullYear() !== yr ? { year: "numeric" } : {}) });
  const rows = list.map((m) => ({ t: Date.parse(m.d + "T00:00:00Z"), l: m[currentLang] || m.en })).filter((m) => m.t >= today && m.t < lim)
    .map((m) => { const n = Math.round((m.t - today) / DAY); return `<div class="ks-row"><span class="ks-d"><b>${escapeHtml(fmt(m.t))}</b><small>${escapeHtml(n ? t(SOON_TXT.inDays).replace("{n}", n) : t(SOON_TXT.today))}</small></span><span class="ks-l" dir="auto">${m.l.map((x) => `<span>${escapeHtml(x)}</span>`).join("")}</span></div>`; }).join("");
  return `<div id="kingdomSoon"><div class="td-h">${escapeHtml(t(SOON_TXT.title))}</div><div class="ks-sub">${escapeHtml(t(SOON_TXT.sub).replace("{d}", fmt(lim)))}</div>${rows || `<div class="td-none">${escapeHtml(t(SOON_TXT.none))}</div>`}</div>`;
}
function monthCalHtml() {
  const DAY = 86400000, today = Math.floor(Date.now() / DAY) * DAY, td = new Date(today);
  const first = Date.UTC(td.getUTCFullYear(), td.getUTCMonth() + calShift, 1), fd = new Date(first), nDays = new Date(Date.UTC(fd.getUTCFullYear(), fd.getUTCMonth() + 1, 0)).getUTCDate();
  const loc = HTML_LANG[currentLang] || currentLang;
  const pick = calPick != null && calPick >= first && calPick < first + nDays * DAY ? calPick : (today >= first && today < first + nDays * DAY ? today : first);
  calPick = pick;
  const wd = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(loc, { weekday: "narrow", timeZone: "UTC" }));   // Monday first
  let cells = ""; const lead = (fd.getUTCDay() + 6) % 7;
  for (let i = 0; i < lead; i++) cells += `<span class="cal-d pad"></span>`;
  for (let d = 0; d < nDays; d++) {
    const day = first + d * DAY, evs = calEventsOn(day), big = evs.filter((e) => e.key !== "bear-hunt"), bear = evs.length !== big.length;
    const em = big.slice(0, 3).map((e) => `<i class="${e.fight || e.repair || e.prep ? "f" : "s"}">${e.emoji}</i>`).join("") + (big.length > 3 ? "⋯" : "");
    cells += `<button type="button" class="cal-d${day === today ? " today" : ""}${day === pick ? " pick" : ""}${bear ? " bear" : ""}" onclick="calPick=${day};renderCal()"><span class="n">${d + 1}</span><span class="e">${em}</span></button>`;
  }
  const fill = (str, v) => str.replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m));
  const list = calEventsOn(pick), dl = new Date(pick).toLocaleDateString(loc, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
  const rows = pick === today && currentGuide === HOME_GUIDE ? `<div class="td-none">${escapeHtml(t(TODAY_TXT.above))}</div>` : list.length ? list.map((it) => `<button type="button" class="td-row" onclick="${it.note ? "" : it.ann !== undefined ? `goToAnnouncements(${it.ann})` : `switchGuide('${it.key}')`}"><span class="emoji">${it.emoji}</span><span class="td-main"><b dir="auto">${escapeHtml(it.name)}${it.fight ? " ⚔️" : ""}${it.todo ? " 📝" : ""}</b>${it.days > 1 ? `<span class="td-meta">${escapeHtml(fill(t(TODAY_TXT.day), { n: it.day, d: it.days }))}${it.todo ? " · " + escapeHtml(t(TODAY_TXT.signup)) : it.fight || it.plain ? "" : " · " + escapeHtml(t(it.repair ? CAL_TXT.repair : it.prep ? CAL_TXT.prepPhase : CAL_TXT.prep))}</span>` : ""}</span><span class="arrow">›</span></button>`).join("")
    : `<div class="td-none">${escapeHtml(t(CAL_TXT.none))}</div>`;
  return `<div class="td-title cal-head"><span>${escapeHtml(t(CAL_TXT.title))}</span><span class="cal-nav"><button type="button" onclick="calShift--;calPick=null;renderCal()">‹</button><b>${escapeHtml(fd.toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "UTC" }))}</b><button type="button" onclick="calShift++;calPick=null;renderCal()">›</button>${calShift !== 0 || pick !== today ? `<button type="button" class="cal-todaybtn" onclick="calShift=0;calPick=null;renderCal()">⤺ ${escapeHtml(t(TODAY_TXT.today))}</button>` : ""}</span></div>
    <div class="cal-grid">${wd.map((w) => `<span class="cal-w">${escapeHtml(w)}</span>`).join("")}${cells}</div><div class="td-h">${escapeHtml(dl)}</div>${rows}${kingdomSoonHtml()}`;
}
function renderCal() { const el = document.getElementById("monthCal"); if (el) el.innerHTML = monthCalHtml(); }
/* ⏰ timers are still a test (js/timers.js): the bear calculator link shows where they are on. To open it to everyone: return true */
const timersOn = () => true;   // ⏰ open to everyone (2026-10-16)
const timersOnOld = () => { try { return !!localStorage.getItem("nxs-timers-beta") || !!localStorage.getItem("nxs-discord-v1") || !!(JSON.parse(localStorage.getItem("nxs-post-v1") || "{}").pw); } catch (e) { return false; } };
const BT_LINK = { en: "🧮 BT calculator", zh: "🧮 BT 計算器", ko: "🧮 BT 계산기", de: "🧮 BT-Rechner", fr: "🧮 Calculateur BT", pt: "🧮 Calculadora BT", es: "🧮 Calculadora BT",
  tr: "🧮 BT hesaplayıcı", id: "🧮 Kalkulator BT", ru: "🧮 Калькулятор BT", th: "🧮 เครื่องคำนวณ BT", ar: "🧮 حاسبة BT" };
/* 🧮 the rally calculator (bear-calculator.html: 🐻 Bear Hunt + 🪓 Viking Vengeance tabs, 2026-12-10): linked from both guides and from the Viking row of This week */
const CALC_LINK = { en: "🧮 Rally calculator", zh: "🧮 集結計算機", ko: "🧮 집결 계산기", de: "🧮 Rally-Rechner", fr: "🧮 Calculateur de ralliement", pt: "🧮 Calculadora de rally", es: "🧮 Calculadora de ataque conjunto",
  tr: "🧮 Seferberlik hesaplayıcı", id: "🧮 Kalkulator reli", ru: "🧮 Калькулятор рейда", th: "🧮 เครื่องคำนวณทีมระดมพล", ar: "🧮 حاسبة الحشد" };
const CALC_TAB = { "bear-hunt": "bear", "viking-vengeance": "viking" };
function todayCardHtml() {
  const DAY = 86400000, now = Date.now(), today = Math.floor(now / DAY) * DAY;
  const fill = (str, v) => str.replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m));
  const nowItems = [], soon = [], also = [];   // also = events just running (no battle, nothing to do today): one short line
  const scheds = Object.entries(EVENT_SCHEDULES).concat([["bear-hunt", BEAR_SCHED]]);
  for (const [key, sc] of scheds) {
    if (!GUIDES[key] || GUIDES[key].hidden) continue;           // only events with a guide on the site
    const o = runAt(sc, today, key);
    if (!o && today < sc.anchor && !(GAMECAL && GAMECAL.events && GAMECAL.events[GAME_NAME[key]])) { const n = Math.round((sc.anchor - today) / DAY); if (n <= 7) soon.push({ key, until: n, start: sc.anchor }); continue; }   // schedule moved to a later start (e.g. Bear Hunt pushed back)
    if (o && isRepairDay(key, o.r)) { nowItems.push({ key, day: o.r + 1, days: o.days, repair: true }); continue; }
    if (o && PHASED[key] && !isFightDay(key, o.r, o.days)) { nowItems.push({ key, day: o.r + 1, days: o.days, prep: true }); continue; }
    if (o && isFightDay(key, o.r, o.days)) { nowItems.push({ key, day: o.r + 1, days: o.days }); continue; }
    // next battle day within 7 days (an event already running but not yet at its battle day counts too)
    for (let u = 1; u <= 7; u++) { const q = runAt(sc, today + u * DAY, key); if (q && isFightDay(key, q.r, q.days)) { soon.push({ key, until: u, start: today + u * DAY, day: q.r + 1 }); break; } }
  }
  for (const ev of ANN_EVENTS) {                                // announcement-only events
    const i = announcements.findIndex((a) => ((a.title && (a.title.en || "")) + " " + JSON.stringify(a.title || {})).includes(ev.match));
    if (i < 0) continue;
    const st = Date.parse(ev.start + "T00:00:00Z"), n = Math.floor((today - st) / DAY);
    const item = { ann: i, emoji: ev.emoji, name: t(announcements[i].title) || ev.match };
    if (n >= 0 && n < ev.days) nowItems.push({ ...item, day: n + 1, days: ev.days });
    else if (n < 0 && -n <= 7) soon.push({ ...item, until: -n });
  }
  for (const ev of NOTE_EVENTS) {                               // in-game calendar events with no guide
    const sc = noteSched(ev), o = runAt(sc, today, "", ev.name);
    const item = { note: ev, emoji: ev.emoji, name: noteName(ev) };
    if (o) { const n = o.r, fight = ev.tk ? isFightDay(ev.tk, n, o.days) : ev.fight === true || ev.fight === n + 1, todo = (ev.todo || []).includes(n + 1);
      (fight || todo ? nowItems : also).push({ ...item, day: n + 1, days: o.days, fight, todo }); }
    else for (let u = 1; u <= 7; u++) { const q = runAt(sc, today + u * DAY, "", ev.name); if (q && q.r === 0) { soon.push({ ...item, until: u }); break; } }   // a countdown to the next one
  }
  soon.sort((a, b) => a.until - b.until);
  const hh = hToHM;
  const local = (h) => { const d = new Date(Math.floor(Date.now() / 864e5) * 864e5 + Math.round(h * 60) * 6e4); return d.toLocaleTimeString(HTML_LANG[currentLang] || currentLang, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); };
  const times = (key, day) => { const T = [...(timesOnDay(key, day) || [])].sort((p, q) => p - q); if (!T.length) return "";   // shown earliest first, whatever order they were saved in (the ⏰ switches go by saved position)
    const off = new Date().getTimezoneOffset() !== 0 ? ` <span class="td-loc">(${escapeHtml(t(TODAY_TXT.yours))} ${T.map(local).join(" & ")})</span>` : "";
    return `<span class="td-time">⏰ ${T.map(hh).join(" & ")} UTC${off}</span>`; };
  const row = (it, meta) => {
    if (it.note) { const [a, b] = it.note.h || [], off = new Date().getTimezoneOffset() !== 0;
      const tm = it.note.tk ? (it.fight ? times(it.note.tk, it.day) : "") : a != null ? `<span class="td-time">⏰ ${hh(a)}–${hh(b)} UTC${off ? ` <span class="td-loc">(${escapeHtml(t(TODAY_TXT.yours))} ${local(a)}–${local(b)})</span>` : ""}</span>` : "";
      return `<div class="td-row"><span class="emoji">${it.emoji}</span><span class="td-main"><b dir="auto">${escapeHtml(it.name)}${it.fight ? " ⚔️" : ""}${it.todo ? " 📝" : ""}</b><span class="td-meta">${meta}${it.todo ? " · " + escapeHtml(t(TODAY_TXT.signup)) : typeof it.note.fight === "number" && it.day && it.day !== it.note.fight ? " · " + escapeHtml(t(CAL_TXT.prep)) : ""}</span>${tm}</span></div>`; }
    if (it.ann !== undefined) return `<button type="button" class="td-row" onclick="goToAnnouncements(${it.ann});setTimeout(()=>{const x=document.querySelector('.ann-tab.active');if(x)x.scrollIntoView({behavior:'smooth',block:'start'})},150)"><span class="emoji">${it.emoji}</span>
      <span class="td-main"><b dir="auto">${escapeHtml(it.name)}</b><span class="td-meta">${meta}</span></span><span class="arrow">›</span></button>`;
    const g = GUIDES[it.key];
    return `<button type="button" class="td-row"${g.calOnly ? "" : ` onclick="switchGuide('${it.key}')"`}><span class="emoji">${it.repair ? REPAIR_EMOJI : it.prep ? g.emoji : (PHASED[it.key] || {}).fight || g.emoji}</span>
      <span class="td-main"><b dir="auto">${escapeHtml(t(g.name))}</b><span class="td-meta">${meta}${it.repair ? " · " + escapeHtml(t(CAL_TXT.repair)) : it.prep ? " · " + escapeHtml(t(CAL_TXT.prepPhase)) : ""}</span>${it.repair || it.prep ? "" : times(it.key, it.day)}${it.bt ? `<span class="td-bt" role="link" tabindex="0" onclick="event.stopPropagation();location.href='./bear-calculator.html?lang=${currentLang}#${CALC_TAB[it.key] || "bear"}'">${escapeHtml(t(it.key === "viking-vengeance" ? CALC_LINK : BT_LINK))}</span>` : ""}</span><span class="arrow">›</span></button>`; };
  const when = (u) => u === 1 ? t(TODAY_TXT.tomorrow) : fill(t(TODAY_TXT.inDays), { n: u });
  let h = `<div class="today-card"><div class="td-title">${escapeHtml(t(TODAY_TXT.title))}</div>`;
  if (!nowItems.length && !soon.length) h += `<div class="td-none">${escapeHtml(t(TODAY_TXT.none))}</div>`;
  // 🧮 on a Bear Hunt day its row also links to the bear calculator (for now: browsers that have ⏰ timers; later everyone)
  if (nowItems.length) h += `<div class="td-h">${escapeHtml(t(TODAY_TXT.now))}</div>` + nowItems.map((it) => row({ ...it, bt: !!CALC_TAB[it.key] && timersOn() }, it.days > 1 ? escapeHtml(fill(t(TODAY_TXT.day), { n: it.day, d: it.days })) : escapeHtml(t(TODAY_TXT.today)))).join("");
  if (also.length) h += `<div class="td-also">${escapeHtml(t(TODAY_TXT.also))} ${also.map((it) => `<span class="td-chip">${it.emoji} ${escapeHtml(it.name)} <small>${it.day}/${it.days}</small></span>`).join(" ")}</div>`;
  // coming up: one line per day, events starting that day side by side (short — the 📆 calendar has the details)
  const chip = (it) => { const name = it.note ? it.name : it.ann !== undefined ? it.name : t(GUIDES[it.key].name), em = it.note || it.ann !== undefined ? it.emoji : GUIDES[it.key].emoji;
    const on = it.key && !(GUIDES[it.key] || {}).calOnly ? ` role="link" tabindex="0" onclick="switchGuide('${it.key}')"` : it.ann !== undefined ? ` role="link" tabindex="0" onclick="goToAnnouncements(${it.ann})"` : "";
    return `<span class="td-chip${on ? " link" : ""}"${on}>${em} ${escapeHtml(name)}${it.key && it.day && em !== "⚔️" ? " ⚔️" : ""}</span>`; };
  if (soon.length) { const by = []; for (const it of soon) { const g = by.find((x) => x.u === it.until); g ? g.l.push(it) : by.push({ u: it.until, l: [it] }); }
    h += `<div class="td-h">${escapeHtml(t(TODAY_TXT.soon))}</div><div class="td-soon">` + by.map((g) => `<div class="td-sline"><span class="td-when">${escapeHtml(when(g.u))}</span><span class="td-chips">${g.l.map(chip).join("")}</span></div>`).join("") + `</div>`; }
  return h + dailyHintHtml() + `</div><div class="today-card month-card" id="monthCal">${monthCalHtml()}</div>`;
}
function renderDoc() {
  const doc = document.getElementById("doc");
  const guide = GUIDES[currentGuide];
  if (guide.research) { renderResearch(doc, guide); return; }
  const s = guide.sections[currentLang];

  if (!s) {
    const langLabel = LANGS.find((l) => l.code === currentLang)?.label || currentLang;
    doc.innerHTML = `<div class="missing-lang">${escapeHtml(langLabel)} ${escapeHtml(t(UI.missingLang))}</div>`;
    return;
  }

  // sub-pages (e.g. Hero Cards inside the F2P Heroes guide): a link from the parent, a back link on the child
  const btn = (id, back) => { const g = GUIDES[id]; return `<button type="button" class="guide-link-btn${back ? " sub-back" : ""}" onclick="switchGuide('${id}');window.scrollTo({top:0,behavior:'smooth'})">
    ${back ? `<span class="arrow" style="margin:0">‹</span>` : ""}<span class="emoji">${g.emoji}</span><span dir="auto">${escapeHtml(t(g.name))}</span>${back ? "" : `<span class="arrow">›</span>`}</button>`; };
  const kids = Object.keys(GUIDES).filter((k) => GUIDES[k].parent === currentGuide);
  const back = guide.parent && GUIDES[guide.parent] ? btn(guide.parent, true) : "";
  doc.innerHTML = (currentGuide === HOME_GUIDE ? todayCardHtml() : "") + pageTabsHtml(currentGuide) + back + `<div class="doc-title"><span class="emoji">${currentGuide === HOME_GUIDE ? "📢" : guide.emoji}</span><span>${escapeHtml(s.title)}</span></div>` + (CALC_TAB[currentGuide] ? `<a class="kvk-plan-link" id="calcLink" href="bear-calculator.html?lang=${currentLang}#${CALC_TAB[currentGuide]}" dir="auto">${escapeHtml(t(CALC_LINK))}</a>` : "") + kids.map((k) => btn(k)).join("") + keyPointsHtml() + (currentGuide === "formations-rally-tips" ? ratioCardHtml() : "");
  // General Tips: the daily checklist sits on top as a card you can tick (cleared at 00:00 UTC)
  const daily = currentGuide === DAILY_GUIDE ? dailySection(s) : null;
  if (daily) doc.insertAdjacentHTML("beforeend", dailyCardHtml(daily));
  doc.appendChild(renderBlocks(guide, daily ? { ...s, blocks: s.blocks.filter((b, k) => k < daily.from || k >= daily.to) } : s));
  jumpCard(doc);
  const sp = doc.querySelector(".spot-app"); if (sp) spotInit(sp);
}

/* ===== 📍 Where's my spot? (Nia & Sherry, 2026-11-05) =====
   The 🐝 Hive moving plan from the officer page, read live from the Worker (/hive): every planned city with the member put there
   (names follow the daily roster), Bear Traps, HQ, banners. Find your name → your new X:Y (copy it) and your Bear Trap group.
   Drawn like the in-game map / Kingshot Mapper: screen right = X−Y, up = X+Y; each tile shows its X,Y. */
const SPOT_API = "https://nxs-ai.tapegirljoke.workers.dev/hive";
const SPOT_TXT = {
  find: { en:"Type your name…", zh:"輸入你的名字…", ko:"이름을 입력하세요…", de:"Deinen Namen eingeben…", fr:"Tape ton nom…", pt:"Digite seu nome…", es:"Escribe tu nombre…", tr:"Adını yaz…", id:"Ketik namamu…", ru:"Введите своё имя…", th:"พิมพ์ชื่อของคุณ…", ar:"اكتب اسمك…" },
  your: { en:"Your new spot", zh:"你的新位置", ko:"새 자리", de:"Dein neuer Platz", fr:"Ta nouvelle place", pt:"Seu novo lugar", es:"Tu nuevo lugar", tr:"Yeni yerin", id:"Tempat barumu", ru:"Ваше новое место", th:"ตำแหน่งใหม่ของคุณ", ar:"مكانك الجديد" },
  copy: { en:"📋 Copy X:Y", zh:"📋 複製 X:Y", ko:"📋 X:Y 복사", de:"📋 X:Y kopieren", fr:"📋 Copier X:Y", pt:"📋 Copiar X:Y", es:"📋 Copiar X:Y", tr:"📋 X:Y kopyala", id:"📋 Salin X:Y", ru:"📋 Копировать X:Y", th:"📋 คัดลอก X:Y", ar:"📋 نسخ X:Y" },
  copied: { en:"Copied ✅", zh:"已複製 ✅", ko:"복사됨 ✅", de:"Kopiert ✅", fr:"Copié ✅", pt:"Copiado ✅", es:"Copiado ✅", tr:"Kopyalandı ✅", id:"Tersalin ✅", ru:"Скопировано ✅", th:"คัดลอกแล้ว ✅", ar:"تم النسخ ✅" },
  bt: { en:"Bear Trap {n}", zh:"熊陷阱 {n}", ko:"곰 함정 {n}", de:"Bärenfalle {n}", fr:"Piège à ours {n}", pt:"Armadilha de Urso {n}", es:"Trampa de Oso {n}", tr:"Ayı Tuzağı {n}", id:"Perangkap Beruang {n}", ru:"Медвежья ловушка {n}", th:"กับดักหมี {n}", ar:"فخ الدب {n}" },
  none: { en:"Not found on the plan. Check the spelling, or ask an officer — maybe you don't have a spot yet.", zh:"計畫裡找不到。檢查一下拼法，或問幹部——你可能還沒分到位置。", ko:"계획에서 찾을 수 없어요. 철자를 확인하거나 간부에게 물어보세요 — 아직 자리가 없을 수도 있어요.", de:"Nicht im Plan gefunden. Prüf die Schreibweise oder frag einen Offizier — vielleicht hast du noch keinen Platz.", fr:"Introuvable dans le plan. Vérifie l'orthographe ou demande à un officier — tu n'as peut-être pas encore de place.", pt:"Não encontrado no plano. Confira a grafia ou pergunte a um oficial — talvez você ainda não tenha lugar.", es:"No está en el plan. Revisa cómo lo escribiste o pregunta a un oficial; quizá aún no tienes lugar.", tr:"Planda bulunamadı. Yazımı kontrol et ya da bir subaya sor — belki henüz yerin yok.", id:"Tidak ada di rencana. Cek ejaannya atau tanya officer — mungkin kamu belum dapat tempat.", ru:"Нет в плане. Проверьте написание или спросите офицера — возможно, места пока нет.", th:"ไม่พบในแผน ลองเช็กการสะกด หรือถามเจ้าหน้าที่ — คุณอาจยังไม่ได้ตำแหน่ง", ar:"غير موجود في الخطة. تحقّق من الإملاء أو اسأل ضابطًا — ربما لم يُحدَّد لك مكان بعد." },
  many: { en:"{n} names match — tap yours:", zh:"有 {n} 個名字符合——點你的：", ko:"{n}개 이름이 맞아요 — 내 이름을 누르세요:", de:"{n} Namen passen — tipp auf deinen:", fr:"{n} noms correspondent — touche le tien :", pt:"{n} nomes combinam — toque no seu:", es:"{n} nombres coinciden — toca el tuyo:", tr:"{n} isim eşleşiyor — seninkine dokun:", id:"{n} nama cocok — ketuk namamu:", ru:"Совпадает {n} имён — нажмите своё:", th:"มี {n} ชื่อที่ตรง — แตะชื่อของคุณ:", ar:"{n} أسماء مطابقة — اضغط اسمك:" },
  noPlan: { en:"No hive plan right now.", zh:"目前沒有搬家計畫。", ko:"지금은 벌집 계획이 없어요.", de:"Gerade gibt es keinen Hive-Plan.", fr:"Pas de plan de ruche pour l'instant.", pt:"Nenhum plano de colmeia no momento.", es:"Ahora no hay plan de colmena.", tr:"Şu an kovan planı yok.", id:"Belum ada rencana sarang.", ru:"Сейчас плана улья нет.", th:"ตอนนี้ยังไม่มีแผนรัง", ar:"لا توجد خطة خلية الآن." },
  err: { en:"Couldn't load the map — try ↻ in a moment.", zh:"地圖載入失敗——等一下再按 ↻ 試試。", ko:"지도를 불러오지 못했어요 — 잠시 후 ↻ 를 눌러 보세요.", de:"Karte konnte nicht geladen werden — gleich nochmal ↻.", fr:"Impossible de charger la carte — réessaie ↻ dans un instant.", pt:"Não deu para carregar o mapa — tente ↻ daqui a pouco.", es:"No se pudo cargar el mapa — prueba ↻ en un momento.", tr:"Harita yüklenemedi — birazdan ↻ dene.", id:"Peta gagal dimuat — coba ↻ sebentar lagi.", ru:"Не удалось загрузить карту — попробуйте ↻ чуть позже.", th:"โหลดแผนที่ไม่ได้ — ลองกด ↻ อีกครั้งสักครู่", ar:"تعذّر تحميل الخريطة — جرّب ↻ بعد قليل." },
  load: { en:"Loading the map…", zh:"地圖載入中…", ko:"지도 불러오는 중…", de:"Karte wird geladen…", fr:"Chargement de la carte…", pt:"Carregando o mapa…", es:"Cargando el mapa…", tr:"Harita yükleniyor…", id:"Memuat peta…", ru:"Загрузка карты…", th:"กำลังโหลดแผนที่…", ar:"جارٍ تحميل الخريطة…" },
  upd: { en:"Plan updated {d}", zh:"計畫更新於 {d}", ko:"계획 업데이트 {d}", de:"Plan aktualisiert {d}", fr:"Plan mis à jour {d}", pt:"Plano atualizado {d}", es:"Plan actualizado {d}", tr:"Plan güncellendi {d}", id:"Rencana diperbarui {d}", ru:"План обновлён {d}", th:"อัปเดตแผน {d}", ar:"حُدّثت الخطة {d}" },
  tap: { en:"Tip: tap any city on the map to see who is there.", zh:"小提示：點地圖上的城，就會看到那是誰。", ko:"팁: 지도의 도시를 누르면 누구 자리인지 보여요.", de:"Tipp: Tipp auf eine Stadt, um zu sehen, wer dort ist.", fr:"Astuce : touche une ville sur la carte pour voir qui est là.", pt:"Dica: toque numa cidade do mapa para ver quem está lá.", es:"Consejo: toca una ciudad del mapa para ver quién está ahí.", tr:"İpucu: kimin orada olduğunu görmek için haritadaki bir şehre dokun.", id:"Tips: ketuk kota di peta untuk melihat siapa di sana.", ru:"Совет: нажмите на город на карте, чтобы увидеть, чей он.", th:"เคล็ดลับ: แตะเมืองบนแผนที่เพื่อดูว่าเป็นของใคร", ar:"نصيحة: اضغط مدينة على الخريطة لترى من هناك." },
  closed: { en:"This page isn't open yet — the officers will open it when the new spots are ready.", zh:"這一頁還沒開放——新位置排好後，幹部就會打開。", ko:"이 페이지는 아직 열리지 않았어요 — 새 자리가 준비되면 간부들이 열어 줄 거예요.", de:"Diese Seite ist noch nicht offen — die Offiziere öffnen sie, wenn die neuen Plätze fertig sind.", fr:"Cette page n'est pas encore ouverte — les officiers l'ouvriront quand les nouvelles places seront prêtes.", pt:"Esta página ainda não está aberta — os oficiais vão abrir quando os novos lugares estiverem prontos.", es:"Esta página aún no está abierta — los oficiales la abrirán cuando los nuevos lugares estén listos.", tr:"Bu sayfa henüz açık değil — yeni yerler hazır olunca subaylar açacak.", id:"Halaman ini belum dibuka — officer akan membukanya saat tempat baru sudah siap.", ru:"Эта страница ещё не открыта — офицеры откроют её, когда новые места будут готовы.", th:"หน้านี้ยังไม่เปิด — เจ้าหน้าที่จะเปิดเมื่อจัดตำแหน่งใหม่เสร็จ", ar:"هذه الصفحة غير مفتوحة بعد — سيفتحها الضباط عندما تجهز الأماكن الجديدة." },
  naughtyH: { en:"🤗 Naughty ({n})", zh:"🤗 調皮（{n}）", ko:"🤗 장난꾸러기 ({n})", de:"🤗 Frechdachse ({n})", fr:"🤗 Coquins ({n})", pt:"🤗 Travessos ({n})", es:"🤗 Traviesos ({n})", tr:"🤗 Yaramazlar ({n})", id:"🤗 Usil ({n})", ru:"🤗 Шалуны ({n})", th:"🤗 ซนจัง ({n})", ar:"🤗 مشاغبون ({n})" },
  naughty: { en:"{a} that's {b}'s spot", zh:"{a} 那是 {b} 的位置", ko:"{a} 거기는 {b} 님 자리예요", de:"{a} das ist der Platz von {b}", fr:"{a} c'est la place de {b}", pt:"{a} esse é o lugar de {b}", es:"{a} ese es el lugar de {b}", tr:"{a} orası {b} adlı oyuncunun yeri", id:"{a} itu tempat {b}", ru:"{a} это место {b}", th:"{a} นั่นที่ของ {b}", ar:"{a} هذا مكان {b}" },
  goBtn: { en:"📍 Spot", zh:"📍 位置", ko:"📍 자리", de:"📍 Platz", fr:"📍 Place", pt:"📍 Lugar", es:"📍 Lugar", tr:"📍 Yer", id:"📍 Tempat", ru:"📍 Место", th:"📍 ตำแหน่ง", ar:"📍 المكان" },
  noSpotMsg: { en:"No spot was assigned to you please contact an R4", zh:"你沒被安排到位置 請聯絡 R4", ko:"배정된 자리가 없어요 R4에게 연락하세요", de:"Dir wurde kein Platz zugeteilt bitte melde dich bei einem R4", fr:"Aucune place ne t'a été attribuée contacte un R4", pt:"Você não recebeu um lugar fale com um R4", es:"No se te asignó un lugar contacta a un R4", tr:"Sana bir yer verilmedi lütfen bir R4 ile iletişime geç", id:"Kamu belum dapat tempat hubungi R4 ya", ru:"Тебе не назначено место свяжись с R4", th:"คุณยังไม่ได้รับที่ ติดต่อ R4 นะ", ar:"لم يُخصص لك مكان تواصل مع أحد R4" },
  wanderH: { en:"🫥 Where are you? ({n})", zh:"🫥 人呢？（{n}）", ko:"🫥 어디 있어요? ({n})", de:"🫥 Wo bist du? ({n})", fr:"🫥 T'es où ? ({n})", pt:"🫥 Cadê você? ({n})", es:"🫥 ¿Dónde estás? ({n})", tr:"🫥 Neredesin? ({n})", id:"🫥 Di mana kamu? ({n})", ru:"🫥 Ты где? ({n})", th:"🫥 อยู่ไหน? ({n})", ar:"🫥 أين أنت؟ ({n})" },
  wander: { en:"{a} remember to come home", zh:"{a} 記得回家", ko:"{a} 님 집에 오는 거 잊지 마세요", de:"{a} denk dran nach Hause zu kommen", fr:"{a} n'oublie pas de rentrer", pt:"{a} lembre de voltar pra casa", es:"{a} acuérdate de volver a casa", tr:"{a} eve dönmeyi unutma", id:"{a} jangan lupa pulang", ru:"{a} не забудь вернуться домой", th:"{a} อย่าลืมกลับบ้านนะ", ar:"{a} لا تنسَ العودة إلى البيت" },
  meWander: { en:"🫥 Remember to come home", zh:"🫥 記得回家", ko:"🫥 집에 오는 거 잊지 마세요", de:"🫥 Denk dran nach Hause zu kommen", fr:"🫥 N'oublie pas de rentrer", pt:"🫥 Lembre de voltar pra casa", es:"🫥 Acuérdate de volver a casa", tr:"🫥 Eve dönmeyi unutma", id:"🫥 Jangan lupa pulang", ru:"🫥 Не забудь вернуться домой", th:"🫥 อย่าลืมกลับบ้านนะ", ar:"🫥 لا تنسَ العودة" },
  meOcc: { en:"You're on {b}'s spot you'll keep them from coming home 😡😡", zh:"你佔到 {b} 的位置了 你會害人家回不了家😡😡", ko:"{b} 님 자리를 차지했어요 그분이 집에 못 와요 😡😡", de:"Du stehst auf dem Platz von {b} so kommt {b} nicht nach Hause 😡😡", fr:"Tu es sur la place de {b} {b} ne pourra pas rentrer 😡😡", pt:"Você está no lugar de {b} assim {b} não consegue voltar pra casa 😡😡", es:"Estás en el lugar de {b} así {b} no podrá volver a casa 😡😡", tr:"{b} adlı oyuncunun yerindesin evine dönemeyecek 😡😡", id:"Kamu menempati tempat {b} dia jadi nggak bisa pulang 😡😡", ru:"Ты занял место {b} он не сможет вернуться домой 😡😡", th:"คุณนั่งทับที่ของ {b} เขาจะกลับบ้านไม่ได้ 😡😡", ar:"أنت في مكان {b} لن يستطيع العودة إلى بيته 😡😡" },
  tiltH: { en:"🙃 Crooked ({n})", zh:"🙃 歪了（{n}）", ko:"🙃 삐뚤어요 ({n})", de:"🙃 Schief ({n})", fr:"🙃 De travers ({n})", pt:"🙃 Torto ({n})", es:"🙃 Torcido ({n})", tr:"🙃 Kaymış ({n})", id:"🙃 Miring ({n})", ru:"🙃 Криво ({n})", th:"🙃 เบี้ยว ({n})", ar:"🙃 مائل ({n})" },
  tilt: { en:"{a} you're crooked", zh:"{a} 你歪了", ko:"{a} 님 삐뚤어요", de:"{a} du stehst schief", fr:"{a} tu es de travers", pt:"{a} você tá torto", es:"{a} estás torcido", tr:"{a} kaymışsın", id:"{a} kamu miring", ru:"{a} ты стоишь криво", th:"{a} เบี้ยวแล้ว", ar:"{a} أنت مائل" },
  meTilt: { en:"🙃 You're crooked", zh:"🙃 你歪了", ko:"🙃 삐뚤어요", de:"🙃 Du stehst schief", fr:"🙃 Tu es de travers", pt:"🙃 Você tá torto", es:"🙃 Estás torcido", tr:"🙃 Kaymışsın", id:"🙃 Kamu miring", ru:"🙃 Ты стоишь криво", th:"🙃 เบี้ยวแล้ว", ar:"🙃 أنت مائل" },
  posNote: { en:"Positions come from the alliance roster and can be a few hours old{d}.", zh:"位置來自聯盟名冊，可能晚幾個小時{d}。", ko:"위치는 연맹 명단에서 와서 몇 시간 늦을 수 있어요{d}.", de:"Positionen kommen aus der Allianzliste und können ein paar Stunden alt sein{d}.", fr:"Les positions viennent de la liste de l'alliance et peuvent dater de quelques heures{d}.", pt:"As posições vêm da lista da aliança e podem estar algumas horas atrasadas{d}.", es:"Las posiciones vienen de la lista de la alianza y pueden tener unas horas de retraso{d}.", tr:"Konumlar ittifak listesinden gelir, birkaç saat eski olabilir{d}.", id:"Posisi diambil dari daftar aliansi, bisa terlambat beberapa jam{d}.", ru:"Позиции берутся из списка альянса и могут отставать на несколько часов{d}.", th:"ตำแหน่งมาจากรายชื่อพันธมิตร อาจช้าไม่กี่ชั่วโมง{d}", ar:"المواقع من قائمة التحالف وقد تتأخر بضع ساعات{d}." },
  posAt: { en:" · checked {d}", zh:" · 檢查時間 {d}", ko:" · 확인 {d}", de:" · geprüft {d}", fr:" · vérifié {d}", pt:" · conferido {d}", es:" · revisado {d}", tr:" · kontrol {d}", id:" · dicek {d}", ru:" · проверено {d}", th:" · ตรวจเมื่อ {d}", ar:" · فُحص {d}" },
  offMap: { en:"🗺️ Update the map", zh:"🗺️ 更新地圖", ko:"🗺️ 지도 업데이트", de:"🗺️ Karte aktualisieren", fr:"🗺️ Mettre la carte à jour", pt:"🗺️ Atualizar o mapa", es:"🗺️ Actualizar el mapa", tr:"🗺️ Haritayı güncelle", id:"🗺️ Perbarui peta", ru:"🗺️ Обновить карту", th:"🗺️ อัปเดตแผนที่", ar:"🗺️ تحديث الخريطة" },
  offPos: { en:"📍 Update positions", zh:"📍 更新位置", ko:"📍 위치 업데이트", de:"📍 Positionen aktualisieren", fr:"📍 Mettre les positions à jour", pt:"📍 Atualizar posições", es:"📍 Actualizar posiciones", tr:"📍 Konumları güncelle", id:"📍 Perbarui posisi", ru:"📍 Обновить позиции", th:"📍 อัปเดตตำแหน่ง", ar:"📍 تحديث المواقع" },
  offBusy: { en:"Looking up…", zh:"查詢中…", ko:"찾는 중…", de:"Suche…", fr:"Recherche…", pt:"Buscando…", es:"Buscando…", tr:"Aranıyor…", id:"Mencari…", ru:"Поиск…", th:"กำลังค้นหา…", ar:"جارٍ البحث…" },
  offHint: { en:"Officers only: ① update the map ② then update positions (about 10 s).", zh:"幹部專用：① 先更新地圖 ② 再更新位置（大約 10 秒）。", ko:"운영진 전용: ① 지도 업데이트 ② 그다음 위치 업데이트 (약 10초).", de:"Nur für Offiziere: ① Karte aktualisieren ② dann Positionen aktualisieren (ca. 10 s).", fr:"Officiers seulement : ① mettre la carte à jour ② puis les positions (environ 10 s).", pt:"Só oficiais: ① atualize o mapa ② depois as posições (uns 10 s).", es:"Solo oficiales: ① actualiza el mapa ② luego las posiciones (unos 10 s).", tr:"Sadece subaylar: ① haritayı güncelle ② sonra konumları güncelle (yaklaşık 10 sn).", id:"Khusus pengurus: ① perbarui peta ② lalu perbarui posisi (sekitar 10 detik).", ru:"Только для офицеров: ① обновите карту ② затем позиции (около 10 с).", th:"เฉพาะเจ้าหน้าที่: ① อัปเดตแผนที่ ② แล้วอัปเดตตำแหน่ง (ราว 10 วินาที)", ar:"للضباط فقط: ① حدّث الخريطة ② ثم حدّث المواقع (نحو 10 ثوانٍ)." },
  legend: { en:"Light = not on their spot yet · green edge = on their spot", zh:"淺色 = 還沒到自己的位置 · 綠邊 = 已經在位置上", ko:"옅은 색 = 아직 자리에 없음 · 초록 테두리 = 자리에 있음", de:"Hell = noch nicht auf dem Platz · grüner Rand = auf dem Platz", fr:"Clair = pas encore à sa place · bord vert = à sa place", pt:"Claro = ainda não está no lugar · borda verde = no lugar", es:"Claro = aún no está en su lugar · borde verde = en su lugar", tr:"Açık = henüz yerinde değil · yeşil kenar = yerinde", id:"Pucat = belum di tempatnya · tepi hijau = sudah di tempat", ru:"Светлое = ещё не на месте · зелёная рамка = на месте", th:"สีอ่อน = ยังไม่อยู่ที่ตำแหน่ง · ขอบเขียว = อยู่ที่ตำแหน่งแล้ว", ar:"فاتح = ليس في مكانه بعد · حافة خضراء = في مكانه" },
  empty: { en:"empty spot", zh:"空位", ko:"빈 자리", de:"freier Platz", fr:"place libre", pt:"lugar vazio", es:"lugar libre", tr:"boş yer", id:"tempat kosong", ru:"свободное место", th:"ที่ว่าง", ar:"مكان فارغ" },
};
let SPOT = null, spotSel = -1;
/* ⚠️ who is not on their spot (Sherry 2026-11-06). A castle is 2×2; it "sits on" a spot when the two squares overlap.
   The Worker sends everyone who has a spot (anywhere): not exactly on your spot = still wandering. Members without a spot are left out on purpose, unless they sit on someone's spot (🤗). */
function spotWarn() {
  if (!SPOT || !Array.isArray(SPOT.cities)) return [];
  const real = (n) => n && !/^nxs$/i.test(n), mine = new Map();
  SPOT.spots.forEach(([n, x, y], i) => { if (real(n)) mine.set(spotNorm(n), { x, y, i }); });
  const out = [];
  for (const [n, x, y] of SPOT.cities) {
    const me = mine.get(spotNorm(n));
    if (me && me.x === x && me.y === y) continue;
    const on = SPOT.spots.find(([m, sx, sy]) => real(m) && spotNorm(m) !== spotNorm(n) && Math.abs(sx - x) < 2 && Math.abs(sy - y) < 2);
    if (!me && !on) continue;   // no spot on the plan = left out on purpose, unless they sit on someone's spot (Sherry 2026-11-06)
    const tilt = !on && me && Math.abs(me.x - x) < 2 && Math.abs(me.y - y) < 2;   // overlaps their own spot a little, nobody else's
    out.push({ n, x, y, sx: me ? me.x : null, sy: me ? me.y : null, si: me ? me.i : -1, victim: on ? on[0] : "", tilt });
  }
  return out.sort((a, b) => (b.victim ? 1 : 0) - (a.victim ? 1 : 0) || a.n.localeCompare(b.n));
}
const spotFill = (k, w) => t(SPOT_TXT[k]).replace(/\{a\}/g, w.n).replace(/\{b\}/g, w.victim).replace("{sx}", w.sx).replace("{sy}", w.sy);
function spotWarnHtml() {
  const W = spotWarn(); if (!W.length) return "";
  const occ = W.filter((w) => w.victim), tilt = W.filter((w) => w.tilt), wan = W.filter((w) => !w.victim && !w.tilt);
  const when = SPOT.posAt ? t(SPOT_TXT.posAt).replace("{d}", new Date(SPOT.posAt).toLocaleString(HTML_LANG[currentLang] || "en", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })) : "";
  return (occ.length ? `<div class="spot-occ"><div class="spot-occ-h">${escapeHtml(t(SPOT_TXT.naughtyH).replace("{n}", occ.length))}</div>${occ.map((w) => `<div class="spot-occ-r"><span dir="auto">${escapeHtml(spotFill("naughty", w))}</span><button type="button" class="spot-go" data-go="${escapeHtml(w.n)}">${escapeHtml(t(SPOT_TXT.goBtn))}</button><div class="spot-go-msg" hidden></div></div>`).join("")}</div>` : "")
    + (tilt.length ? `<details class="spot-warn tilt"><summary>${escapeHtml(t(SPOT_TXT.tiltH).replace("{n}", tilt.length))}</summary>
    <ul>${tilt.map((w) => `<li><span dir="auto">${escapeHtml(spotFill("tilt", w))}</span> <button type="button" class="spot-go" data-go="${escapeHtml(w.n)}">${escapeHtml(t(SPOT_TXT.goBtn))}</button></li>`).join("")}</ul></details>` : "")
    + (wan.length ? `<details class="spot-warn"><summary>${escapeHtml(t(SPOT_TXT.wanderH).replace("{n}", wan.length))}</summary>
    <ul>${wan.map((w) => `<li><span dir="auto">${escapeHtml(spotFill("wander", w))}</span> <button type="button" class="spot-go" data-go="${escapeHtml(w.n)}">${escapeHtml(t(SPOT_TXT.goBtn))}</button></li>`).join("")}</ul></details>` : "")
    ;   // no "where the positions come from" line (Sherry 2026-11-11: not important)
}
/* 🔍 zoom: － / ＋, Ctrl / ⌘ + wheel, two-finger pinch — stays centred */
let spotZ = (() => { try { return Math.min(3, Math.max(0.4, +localStorage.getItem("nxs-spot-zoom") || 1)); } catch (e) { return 1; } })();
function spotZoom(z) {
  const box = document.getElementById("spotMap"), svg = box && box.querySelector("svg"); z = Math.min(3, Math.max(0.4, z)); if (!svg) { spotZ = z; return; }
  const fx = (box.scrollLeft + box.clientWidth / 2) / (box.scrollWidth || 1), fy = (box.scrollTop + box.clientHeight / 2) / (box.scrollHeight || 1);
  spotZ = z; try { localStorage.setItem("nxs-spot-zoom", String(z)); } catch (e) {}
  svg.setAttribute("width", Math.round(box._w0 * z)); box.scrollLeft = fx * box.scrollWidth - box.clientWidth / 2; box.scrollTop = fy * box.scrollHeight - box.clientHeight / 2;
  const r = document.querySelector('.spot-zoom [data-sz="0"]'); if (r) r.textContent = Math.round(z * 100) + "%";
}
function spotZoomBind(box) {
  if (box._zb) return; box._zb = 1;
  box.addEventListener("wheel", (e) => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); spotZoom(spotZ * (e.deltaY < 0 ? 1.1 : 0.9)); }, { passive: false });
  let p0 = null; const dist = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  box.addEventListener("touchstart", (e) => { if (e.touches.length === 2) p0 = { d: dist(e), z: spotZ }; }, { passive: true });
  box.addEventListener("touchmove", (e) => { if (!p0 || e.touches.length !== 2) return; e.preventDefault(); spotZoom(p0.z * dist(e) / p0.d); }, { passive: false });
  box.addEventListener("touchend", () => { p0 = null; });
}
/* hidden until the officers open it (🐝 Hive → 🌐): the 📍 button shows only while data/hive-public.json says { on: true } */
if (GUIDES["my-spot"]) GUIDES["my-spot"].hidden = true;
(async () => { try { const r = await fetch("data/hive-public.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-store" }); const j = r.ok ? await r.json() : null;
  if (j && j.on && GUIDES["my-spot"]) { GUIDES["my-spot"].hidden = false; if (typeof renderGuideRow === "function") renderGuideRow(); } } catch (e) {} })();
const spotNorm = (x) => String(x || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
async function spotInit(el) {
  el.innerHTML = `<div class="spot-msg">${escapeHtml(t(SPOT_TXT.load))}</div>`;
  try { const r = await fetch(SPOT_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}", cache: "no-store" }); SPOT = await r.json(); if (!r.ok || !SPOT.ok) throw 0; }
  catch (e) { el.innerHTML = `<div class="spot-msg">${escapeHtml(t(SPOT_TXT.err))}</div>`; return; }
  if (!el.isConnected) return;
  if (SPOT.hidden) { el.innerHTML = `<div class="spot-msg">${escapeHtml(t(SPOT_TXT.closed))}</div>`; return; }
  if (SPOT.none || !(SPOT.spots || []).length) { el.innerHTML = `<div class="spot-msg">${escapeHtml(t(SPOT_TXT.noPlan))}</div>`; return; }
  let q = ""; try { q = localStorage.getItem("nxs-spot-name") || ""; } catch (e) {}
  const named = [...new Set(SPOT.spots.map((r) => r[0]).filter((n) => n && !/^nxs$/i.test(n)))].sort((a, b) => a.localeCompare(b));
  el.innerHTML = `<input class="spot-q" id="spotQ" list="spotNames" type="search" autocomplete="off" placeholder="${escapeHtml(t(SPOT_TXT.find))}" value="${escapeHtml(q)}">
    <datalist id="spotNames">${named.map((n) => `<option value="${escapeHtml(n)}">`).join("")}</datalist>
    <div class="spot-res" id="spotRes"></div>
    <div id="spotWarn">${spotWarnHtml()}</div>
    <div class="spot-zoom"><button type="button" data-sz="-1" aria-label="zoom out">－</button><button type="button" data-sz="0" aria-label="reset zoom">${Math.round(spotZ * 100)}%</button><button type="button" data-sz="1" aria-label="zoom in">＋</button></div>
    <div class="spot-map" id="spotMap"></div>
    <div class="spot-foot">${escapeHtml(t(SPOT_TXT.legend))}</div>
    <div id="spotOff" hidden></div>
    <div class="spot-foot">${escapeHtml(t(SPOT_TXT.tap))}${SPOT.at ? " · " + escapeHtml(t(SPOT_TXT.upd).replace("{d}", new Date(SPOT.at).toLocaleString(HTML_LANG[currentLang] || "en", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }))) : ""}</div>`;
  spotDraw(); spotGoBind(el); spotOfficer(el);
  el.querySelectorAll("[data-sz]").forEach((x) => x.onclick = () => spotZoom(+x.dataset.sz === 0 ? 1 : spotZ * (+x.dataset.sz > 0 ? 1.25 : 0.8)));
  const qi = el.querySelector("#spotQ");
  qi.oninput = () => { try { localStorage.setItem("nxs-spot-name", qi.value); } catch (e) {} spotFind(qi.value, true); };
  if (q) spotFind(q, true); else spotCenter(null);
}
/* 👮 officers only (Sherry 2026-11-10): "update the map" + "update positions" right here. Shown only when the Worker says this
   Discord login is an officer with the Move / Hive / Map tab; the map link comes from the Worker, never from this public file. */
async function spotOfficer(el) {
  let tk = ""; try { tk = localStorage.getItem("nxs-discord-v1") || ""; } catch (e) {} if (!tk) return;
  const ask = async (refresh) => { try { const r = await fetch(SPOT_API.replace(/\/hive$/, ""), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ positions: 1, token: tk, refresh: refresh ? 1 : 0 }) });
    const j = await r.json(); if (j && j.token) { try { localStorage.setItem("nxs-discord-v1", j.token); tk = j.token; } catch (e) {} } return r.ok && j && j.ok ? j : null; } catch (e) { return null; } };
  const j = await ask(false), box = el.querySelector("#spotOff"); if (!j || !box || !el.isConnected) return;
  box.hidden = false; box.className = "spot-off";
  box.innerHTML = `<div class="muted" style="font-size:12.5px;margin-bottom:4px">${escapeHtml(t(SPOT_TXT.offHint))}</div>
    ${j.mapUrl ? `<a class="btn small" href="${escapeHtml(j.mapUrl)}" target="_blank" rel="noopener">${escapeHtml(t(SPOT_TXT.offMap))}</a>` : ""}
    <button type="button" class="btn small" id="spotPosBtn">${escapeHtml(t(SPOT_TXT.offPos))}</button>`;
  const b = box.querySelector("#spotPosBtn");
  b.onclick = async () => { b.disabled = true; b.textContent = t(SPOT_TXT.offBusy); await ask(true); spotInit(el); };
}
/* 📍 on a 🤗 row: show that member's own spot on the map; no spot → tell them to contact an R4 */
function spotGoBind(el) {
  el.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => {
    const n = spotNorm(b.dataset.go), i = SPOT.spots.findIndex(([m]) => spotNorm(m) === n), msg = b.parentElement.querySelector(".spot-go-msg");
    if (i < 0) { if (msg) { msg.textContent = t(SPOT_TXT.noSpotMsg); msg.hidden = false; } return; }
    spotSel = i; spotDraw(); spotCenter(SPOT.spots[i]);
    const map = document.getElementById("spotMap"); if (map) map.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}
function spotFind(q, scroll) {
  const res = document.getElementById("spotRes"); if (!res || !SPOT) return;
  const k = spotNorm(q); if (!k) { spotSel = -1; res.innerHTML = ""; spotDraw(); return; }
  const S = SPOT.spots, hit = (f) => S.map((r, i) => [r, i]).filter(([r]) => r[0] && !/^nxs$/i.test(r[0]) && f(spotNorm(r[0])));
  let L = hit((n) => n === k); if (!L.length) L = hit((n) => n.startsWith(k)); if (!L.length && k.length >= 2) L = hit((n) => n.includes(k));
  if (L.length === 1) { spotPick(L[0][1], scroll); return; }
  spotSel = -1; spotDraw();
  res.innerHTML = !L.length ? `<div class="spot-msg">${escapeHtml(t(SPOT_TXT.none))}</div>`
    : `<div class="spot-msg">${escapeHtml(t(SPOT_TXT.many).replace("{n}", L.length))}</div><div class="spot-chips">${L.slice(0, 20).map(([r, i]) => `<button type="button" class="spot-chip" data-si="${i}"><bdi>${escapeHtml(r[0])}</bdi></button>`).join("")}</div>`;
  res.querySelectorAll("[data-si]").forEach((b) => b.onclick = () => spotPick(+b.dataset.si, true));
}
function spotPick(i, scroll) {
  const r = SPOT.spots[i], res = document.getElementById("spotRes"); if (!r || !res) return;
  spotSel = i; const xy = `X:${r[1]} Y:${r[2]}`;
  const bts = String(r[3] || "").split("").filter(Boolean).map((n) => `<span class="spot-bt b${n}">🐻 ${escapeHtml(t(SPOT_TXT.bt).replace("{n}", n))}</span>`).join(" ");
  const mw = spotWarn().find((w) => spotNorm(w.n) === spotNorm(r[0])), mc = Array.isArray(SPOT.cities) ? SPOT.cities.find((c) => spotNorm(c[0]) === spotNorm(r[0])) : null;
  const meLine = mw && mw.si >= 0 ? `<div class="spot-me ${mw.victim ? "occ" : "bad"}" dir="auto">${escapeHtml(spotFill(mw.victim ? "meOcc" : mw.tilt ? "meTilt" : "meWander", mw))}</div>` : mc && !mw ? `<div class="spot-me ok">${escapeHtml(t(SPOT_TXT.meOk))}</div>` : "";
  res.innerHTML = meLine + `<div class="spot-card"><div class="spot-who"><bdi>${escapeHtml(r[0])}</bdi></div><div class="spot-xy"><span class="muted">${escapeHtml(t(SPOT_TXT.your))}</span> <b>${xy}</b></div>${bts ? `<div>${bts}</div>` : ""}<button type="button" class="spot-copy" id="spotCopy">${escapeHtml(t(SPOT_TXT.copy))}</button></div>`;
  const c = document.getElementById("spotCopy");
  c.onclick = async () => { try { await navigator.clipboard.writeText(xy); } catch (e) { const ta = document.createElement("textarea"); ta.value = xy; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); } c.textContent = t(SPOT_TXT.copied); setTimeout(() => { c.textContent = t(SPOT_TXT.copy); }, 1500); };
  spotDraw(); if (scroll) spotCenter(mw && mw.victim ? [r[0], Math.round((r[1] + mw.x) / 2), Math.round((r[2] + mw.y) / 2)] : r);
}
const SPOT_K = 17;   // px per tile step on screen
function spotGeo() {
  const S = SPOT, pts = [];
  for (const [, x, y] of S.spots) pts.push([x, y], [x + 2, y + 2]);
  for (const w of spotWarn()) if (w.victim) pts.push([w.x, w.y], [w.x + 2, w.y + 2]);   // castles on someone else's spot are drawn too
  for (const [x, y] of S.traps || []) pts.push([x, y], [x + 3, y + 3]);
  for (const [x, y] of S.hq || []) pts.push([x, y], [x + 3, y + 3]);
  for (const [x, y] of S.banners || []) pts.push([x, y], [x + 1, y + 1]);
  const d = pts.map(([x, y]) => x - y), s = pts.map(([x, y]) => x + y), pad = 3;
  const dMin = Math.min(...d) - pad, dMax = Math.max(...d) + pad, sMin = Math.min(...s) - pad, sMax = Math.max(...s) + pad;
  return { P: (x, y) => [(x - y - dMin) * SPOT_K, (sMax - (x + y)) * SPOT_K], W: (dMax - dMin) * SPOT_K, H: (sMax - sMin) * SPOT_K };
}
function spotDraw() {
  const box = document.getElementById("spotMap"); if (!box || !SPOT) return;
  const { P, W, H } = spotGeo(), poly = (x, y, n) => [[x, y], [x + n, y], [x + n, y + n], [x, y + n]].map(([a, b]) => P(a, b).map((v) => v.toFixed(1)).join(",")).join(" ");
  const c = (x, y, n) => P(x + n / 2, y + n / 2), o = [];
  for (const [x, y] of SPOT.banners || []) o.push(`<polygon points="${poly(x, y, 1)}" class="sb"/>`);
  (SPOT.traps || []).forEach(([x, y], i) => { const [cx, cy] = c(x, y, 3); o.push(`<polygon points="${poly(x, y, 3)}" class="st"/><text x="${cx}" y="${cy + 4}" class="sl">${escapeHtml(t(SPOT_TXT.bt).replace("{n}", i + 1))}</text><text x="${cx}" y="${cy + 17}" class="sc w">${x},${y}</text>`); });
  for (const [x, y] of SPOT.hq || []) { const [cx, cy] = c(x, y, 3); o.push(`<polygon points="${poly(x, y, 3)}" class="sh"/><text x="${cx}" y="${cy + 4}" class="sl">HQ</text><text x="${cx}" y="${cy + 17}" class="sc w">${x},${y}</text>`); }
  const taken = new Set(spotWarn().filter((w) => w.victim).map((w) => spotNorm(w.victim)));   // spots someone else sits on → drawn faded
  /* ✅ who is exactly on their own spot (Sherry 2026-11-10: "the ones who aren't there yet should look lighter") */
  const here = new Set((SPOT.cities || []).filter(([n, x, y]) => SPOT.spots.some(([m, sx, sy]) => m && spotNorm(m) === spotNorm(n) && sx === x && sy === y)).map(([n]) => spotNorm(n)));
  /* 🤗 someone sits on this spot: the spot keeps its owner on top and gets a 2nd red line "🤗 who sits there" (Sherry 2026-11-11:
     the sitter's castle used to cover the owner's name) */
  const occBy = {}; for (const w of spotWarn().filter((w) => w.victim)) (occBy[spotNorm(w.victim)] = occBy[spotNorm(w.victim)] || []).push(w.n);
  const cut = (q) => q.length > 11 ? q.slice(0, 10) + "…" : q;
  SPOT.spots.forEach(([n, x, y, bt], i) => { const [cx, cy0] = c(x, y, 2), nm = n && !/^nxs$/i.test(n) ? n : "", sel = i === spotSel, oc = nm && occBy[spotNorm(nm)], cy = oc ? cy0 - 5 : cy0;
    o.push(`<g class="sp${sel ? " on" : ""}${bt ? " b" + bt : ""}${nm ? "" : " free"}${nm && taken.has(spotNorm(nm)) ? " taken" : ""}${nm && Array.isArray(SPOT.cities) ? (here.has(spotNorm(nm)) ? " here" : " away") : ""}" data-si="${i}"><polygon points="${poly(x, y, 2)}"/><text x="${cx}" y="${cy}" class="sn">${escapeHtml(nm.length > 11 ? nm.slice(0, 10) + "…" : nm || "·")}</text>${oc ? `<text x="${cx}" y="${cy + 11}" class="so">🤗 ${escapeHtml(cut(oc[0]))}${oc.length > 1 ? " +" + (oc.length - 1) : ""}</text>` : ""}<text x="${cx}" y="${cy + (oc ? 21 : 12)}" class="sc">${x},${y}</text><title>${escapeHtml(nm || t(SPOT_TXT.empty))} X:${x} Y:${y}</title></g>`); });
  for (const w of spotWarn().filter((w) => w.victim)) {   /* 😡 castles sitting on someone's spot: red; a dashed line to their own spot */
    const [cx, cy] = c(w.x, w.y, 2);
    if (w.si >= 0) { const [tx, ty] = c(w.sx, w.sy, 2); o.push(`<line x1="${cx}" y1="${cy}" x2="${tx}" y2="${ty}" class="swl"/>`); }
    o.push(`<g class="swc"><polygon points="${poly(w.x, w.y, 2)}"/><title>${escapeHtml(spotFill("naughty", w))}</title></g>`);   // only a red outline: the names are on the spot itself
  }
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${Math.round(W * spotZ)}">${o.join("")}</svg>`; box._w0 = W; spotZoomBind(box);
  box.querySelectorAll("g[data-si]").forEach((g) => g.onclick = () => { const r = SPOT.spots[+g.dataset.si]; if (r && r[0] && !/^nxs$/i.test(r[0])) spotPick(+g.dataset.si, false); else { spotSel = +g.dataset.si; spotDraw(); const res = document.getElementById("spotRes"); if (res && r) res.innerHTML = `<div class="spot-msg">${escapeHtml(t(SPOT_TXT.empty))} · X:${r[1]} Y:${r[2]}</div>`; } });
  if (!box._pan) { box._pan = 1; let d = null, moved = false;   // drag with the mouse
    box.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button !== 0) return; d = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop }; moved = false; });
    box.addEventListener("pointermove", (e) => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!moved && Math.hypot(dx, dy) < 5) return; moved = true; box.scrollLeft = d.l - dx; box.scrollTop = d.t - dy; });
    const end = () => { d = null; }; box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end); box.addEventListener("pointerleave", end);
    box.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true); }
}
function spotCenter(r) {
  const box = document.getElementById("spotMap"); if (!box || !SPOT) return;
  const { P } = spotGeo(); let x, y;
  if (r) { [x, y] = P(r[1] + 1, r[2] + 1); } else { const h = (SPOT.hq || [])[0] || (SPOT.traps || [])[0]; if (!h) return; [x, y] = P(h[0] + 1.5, h[1] + 1.5); }
  x *= spotZ; y *= spotZ;
  const go = () => { box.scrollLeft = x - box.clientWidth / 2; box.scrollTop = y - box.clientHeight / 2; };
  if (box.clientWidth) go(); else requestAnimationFrame(go);
}

/* ===== ✅ Daily checklist: the "☐" items of General Tips, ticked per device, cleared every day at 00:00 UTC ===== */
const DAILY_GUIDE = "general-tips", DAILY_LS = "nxs-daily-v1";
const DAILY_TXT = {
  hint: { en:"✅ Not sure what's left for today? Daily checklist", zh:"✅ 想確定今天還有什麼沒做嗎？每日清單", ko:"✅ 오늘 할 일 다 했나요? 일일 체크리스트", de:"✅ Unsicher, was heute noch fehlt? Tägliche Checkliste", fr:"✅ Il te reste quelque chose aujourd'hui ? Checklist quotidienne", pt:"✅ Falta algo hoje? Checklist diário", es:"✅ ¿Te falta algo hoy? Lista diaria", tr:"✅ Bugün eksik bir şey var mı? Günlük kontrol listesi", id:"✅ Masih ada yang belum hari ini? Checklist harian", ru:"✅ Что ещё не сделано сегодня? Ежедневный список", th:"✅ วันนี้ยังเหลืออะไรอยู่ไหม? เช็กลิสต์ประจำวัน", ar:"✅ هل بقي شيء لليوم؟ قائمة المهام اليومية" },
  reset: { en:"Ticks are saved on this device and cleared at 00:00 UTC.", zh:"勾選只存在這台裝置，每天 UTC 00:00 清空。", ko:"체크는 이 기기에만 저장되며 매일 UTC 00:00에 초기화돼요.", de:"Häkchen bleiben auf diesem Gerät und werden um 00:00 UTC zurückgesetzt.", fr:"Les coches restent sur cet appareil et sont effacées à 00:00 UTC.", pt:"As marcações ficam neste aparelho e são apagadas às 00:00 UTC.", es:"Las marcas se guardan en este dispositivo y se borran a las 00:00 UTC.", tr:"İşaretler bu cihazda kalır ve 00:00 UTC'de sıfırlanır.", id:"Centang disimpan di perangkat ini dan direset pukul 00:00 UTC.", ru:"Отметки хранятся на этом устройстве и сбрасываются в 00:00 UTC.", th:"เครื่องหมายถูกบันทึกในเครื่องนี้และล้างเวลา 00:00 UTC", ar:"تُحفظ العلامات على هذا الجهاز وتُمسح الساعة 00:00 UTC." },
  all: { en:"All done for today 🎉", zh:"今天都完成了 🎉", ko:"오늘 할 일 끝 🎉", de:"Für heute alles erledigt 🎉", fr:"Tout est fait pour aujourd'hui 🎉", pt:"Tudo feito hoje 🎉", es:"Todo listo por hoy 🎉", tr:"Bugünlük hepsi tamam 🎉", id:"Semua beres hari ini 🎉", ru:"На сегодня всё 🎉", th:"วันนี้ทำครบแล้ว 🎉", ar:"أنجزت كل شيء اليوم 🎉" },
};
const utcToday = () => new Date().toISOString().slice(0, 10);
function dailyState() {
  let st = null; try { st = JSON.parse(localStorage.getItem(DAILY_LS)); } catch (e) {}
  return st && st.day === utcToday() ? st : { day: utcToday(), done: {} };
}
/* the "✅ …" heading and the lists under it (up to the next heading); items are numbered across the lists */
function dailySection(s) {
  const from = (s.blocks || []).findIndex((b) => b.type === "h" && /✅/.test(b.text || ""));
  if (from < 0) return null;
  let to = from + 1; while (to < s.blocks.length && s.blocks[to].type !== "h") to++;
  const groups = []; let n = 0;
  for (const b of s.blocks.slice(from + 1, to)) {
    if (b.type === "sub") groups.push({ sub: b.text, items: [] });
    else if (b.type === "list") { if (!groups.length) groups.push({ sub: "", items: [] }); for (const it of b.items) groups[groups.length - 1].items.push({ n: n++, text: String(it).replace(/^☐\s*/, "") }); }
  }
  return n ? { from, to, title: s.blocks[from].text, groups, total: n } : null;
}
function dailyCardHtml(d) {
  const st = dailyState(), done = Object.keys(st.done).filter((k) => +k < d.total).length;
  return `<div class="daily-card" id="dailyCard"><div class="dl-head"><b>${rich(d.title)}</b><span class="dl-count" id="dailyCount">${done} / ${d.total}</span></div>
    <div class="dl-bar"><i id="dailyBar" style="width:${(done / d.total) * 100}%"></i></div>
    <div class="dl-all" id="dailyAll"${done === d.total ? "" : " hidden"}>${escapeHtml(t(DAILY_TXT.all))}</div>` +
    d.groups.map((g) => (g.sub ? `<div class="dl-sub">${rich(g.sub)}</div>` : "") + g.items.map((it) =>
      `<label class="dl-item"><input type="checkbox" data-daily="${it.n}"${st.done[it.n] ? " checked" : ""}><span>${rich(it.text)}</span></label>`).join("")).join("") +
    `<div class="dl-note">${rich(t(DAILY_TXT.reset))}</div></div>`;
}
document.addEventListener("change", (e) => {
  const n = e.target.dataset && e.target.dataset.daily; if (n === undefined) return;
  const st = dailyState(); if (e.target.checked) st.done[n] = 1; else delete st.done[n];
  try { localStorage.setItem(DAILY_LS, JSON.stringify(st)); } catch (err) {}
  const total = document.querySelectorAll("[data-daily]").length, done = document.querySelectorAll("[data-daily]:checked").length;
  const c = document.getElementById("dailyCount"); if (c) c.textContent = `${done} / ${total}`;
  const bar = document.getElementById("dailyBar"); if (bar) bar.style.width = (done / total) * 100 + "%";
  const all = document.getElementById("dailyAll"); if (all) all.hidden = done !== total;
});
/* the page stays open past 00:00 UTC: clear the ticks on screen too */
let dailyDay = utcToday();
/* ✅ ticks changed on another device (synced by js/timers.js when logged in with Discord) → redraw */
window.addEventListener("nxs-synced", () => { if (langChosen) renderAll(); });
setInterval(() => { if (utcToday() !== dailyDay) { dailyDay = utcToday(); if (document.getElementById("dailyCard") || document.getElementById("dailyHint")) renderAll(); } }, 60000);
function dailyHintHtml() {
  const g = GUIDES[DAILY_GUIDE], s = g && (g.sections[currentLang] || g.sections.en), d = s && dailySection(s);
  if (!d) return "";
  const st = dailyState(), done = Object.keys(st.done).filter((k) => +k < d.total).length;
  return `<button type="button" class="kvk-plan-link" id="dailyHint" onclick="switchGuide('${DAILY_GUIDE}');setTimeout(()=>{const c=document.getElementById('dailyCard');if(c)c.scrollIntoView({behavior:'smooth',block:'start'})},60)" dir="auto">${escapeHtml(t(DAILY_TXT.hint))} · ${done}/${d.total} ›</button>`;
}

/* Grouped events (Swordland roles): buttons that jump to your group's part of the guide.
   Labels come from the guide's own headings, so every language works. Link form: #/en/swordland-showdown/role-2 */
const JUMP_TXT = {
  en: "📍 Where were you assigned? Tap to jump there", zh: "📍 你被分到哪裡？點一下直接跳過去", ko: "📍 배정받은 곳을 누르면 바로 이동해요",
  de: "📍 Wo bist du eingeteilt? Tippen, um hinzuspringen", fr: "📍 Où es-tu assigné ? Touche pour y aller", pt: "📍 Onde você foi designado? Toque para ir até lá",
  es: "📍 ¿Dónde te asignaron? Toca para ir allí", tr: "📍 Nereye atandın? Oraya gitmek için dokun", id: "📍 Kamu ditempatkan di mana? Ketuk untuk langsung ke sana",
  ru: "📍 Куда тебя назначили? Нажми, чтобы перейти", th: "📍 คุณได้รับมอบหมายที่ไหน? แตะเพื่อไปที่ส่วนนั้น", ar: "📍 أين تم تعيينك؟ اضغط للانتقال إليه"
};
function jumpCard(doc) {
  const rows = [];
  const clean = (x) => x.replace(/\*\*/g, "").split(/\s[—–]\s|[：:]/)[0].trim();
  const subs = [...doc.querySelectorAll(".sub-h")];
  if (currentGuide === "swordland-showdown") {
    const roles = [["⚔️", 1], ["🛡️", 2], ["🤝", 3]].map(([e, n]) => {
      const fd = doc.querySelector(`details#sec-role-${n} > summary`);   // the roles are folds now: the button opens yours and closes the others
      if (fd) return { id: `role-${n}`, el: fd.parentNode, label: e + " " + clean(fd.textContent.replace(/[0-9]\s*[)）]|⚔️|🛡️|🤝/g, "")) };
      const el = subs.find((h) => h.textContent.includes(e) && new RegExp(`${n}\\s*[)）]`).test(h.textContent));
      return el && { id: `role-${n}`, el, label: e + " " + clean(el.textContent.replace(/[0-9]\s*[)）]|⚔️|🛡️|🤝/g, "")) };
    }).filter(Boolean);
    if (roles.length) rows.push(roles);
  }   // 🔱 Tri-Alliance: no team buttons since 2026-11-28 — the guide keeps only the general parts; each battle's teams are in the officers' plan
  if (!rows.length) return;
  const all = rows.flat();
  all.forEach((x) => { x.el.id = "j-" + x.id; x.el.classList.add("jump-target"); });
  const card = document.createElement("div");
  card.className = "jump-card";
  card.innerHTML = `<div class="jc-title">${escapeHtml(t(JUMP_TXT))}</div>` +
    rows.map((r) => `<div class="jc-row">${r.map((x) => `<button type="button" data-j="${x.id}">${escapeHtml(x.label)}</button>`).join("")}</div>`).join("");
  card.addEventListener("click", (e) => { const b = e.target.closest("button[data-j]"); if (b) goJump(b.dataset.j, true); });
  const kp = doc.querySelector(".key-points") || doc.querySelector(".doc-title");
  kp.after(card);
  if (pendingJump) { const j = pendingJump; pendingJump = ""; setTimeout(() => goJump(j, false), 300); }
}
function goJump(id, setUrl) {
  const el = document.getElementById("j-" + id);
  if (!el) return;
  if (el.tagName === "DETAILS") { document.querySelectorAll('details.fold[id^="j-role-"]').forEach((d) => { d.open = d === el; }); document.querySelectorAll(".tlv [data-role], .tlv-notes [data-role]").forEach((r) => r.classList.toggle("on", r.dataset.role === id)); }
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  el.classList.remove("jump-flash"); void el.offsetWidth; el.classList.add("jump-flash");
  if (setUrl) { try { history.replaceState({ ...(history.state || {}), ix: navCur }, "", `#/${currentLang}/${currentGuide}/${id}`); } catch (e) {} }
}

/* The guide text comes in one file per language (data/content-<lang>.js, made from data/content.js).
   Before drawing, make sure the current language's file is loaded; fetch it first if not. */
function renderAll() {
  if (typeof loadContentLang === "function" && !CONTENT_LOADED[currentLang]) {
    loadContentLang(currentLang).then(renderAllNow, renderAllNow);
    return;
  }
  renderAllNow();
}
function renderAllNow() {
  if (pendingAnn && langChosen && announcements.length) setTimeout(openPendingAnn, 0);   // 🔗 the language was just picked → go to the linked announcement
  document.getElementById("siteTitle").textContent = SITE_TITLE;
  document.getElementById("footerNote").textContent = t(UI.footerNote);
  document.title = `${SITE_TITLE} · ${t(GUIDES[currentGuide].name)}`;
  document.documentElement.lang = HTML_LANG[currentLang] || currentLang;
  const curLang = LANGS.find((l) => l.code === currentLang);
  document.documentElement.dir = (curLang && curLang.dir) || "ltr";
  if (window.kvkRepaint) window.kvkRepaint();
  if (!langChosen) { renderPicker(); return; }
  if (shouldShowEventPopup()) renderEventPopup();
  renderAnnTicker();
  renderColumn();
  renderLangRow();
  renderGuideRow();
  renderDoc();
  /* 🔗 opened from a link (Sherry 2026-11-28: "公告就去那個公告區 攻略就到那個攻略區"): a guide link scrolls to the guide itself
     (announcement links already go to the board — openPendingAnn) */
  if (guideLand && currentGuide !== HOME_GUIDE) { guideLand = false; setTimeout(() => { const d = document.querySelector("#doc .doc-title") || document.getElementById("doc"); if (d) d.scrollIntoView({ block: "start" }); }, 120); }
}

const EVENT_POPUP = {
  key: "all-out",
  message: {
    zh: "**全軍出擊**活動中，請先確認活動注意事項。",
    en: "The **All Out** event is live — please review the event notes first.",
    ko: "**전군 출격** 이벤트 진행 중입니다. 먼저 이벤트 유의사항을 확인해 주세요.",
    de: "Das Event **Aufs Ganze** läuft – bitte zuerst die Event-Hinweise lesen.",
    fr: "L'événement **Tous dehors** est en cours, merci de consulter les consignes d'abord.",
    pt: "O evento **Vai com Tudo** está ativo — confira primeiro as notas do evento.",
    es: "El evento **Ataque Total** está activo — revisa primero las notas del evento.",
    tr: "**Topyekün** etkinliği devam ediyor, lütfen önce etkinlik notlarını inceleyin.",
    id: "Event **Serangan Penuh** sedang berlangsung — mohon baca catatan event terlebih dahulu.",
    ru: "Идёт событие **Полный вперед** — пожалуйста, ознакомьтесь с примечаниями к событию.",
    th: "กิจกรรม **ลุยเลย** กำลังดำเนินอยู่ กรุณาตรวจสอบข้อควรทราบของกิจกรรมก่อน",
    ar: "فعالية **جميع القوات تهاجم** جارية الآن، يُرجى مراجعة ملاحظات الفعالية أولاً."
  },
  confirmLabel: { zh:"確認", en:"Confirm", ko:"확인", de:"Bestätigen", fr:"Confirmer", pt:"Confirmar", es:"Confirmar", tr:"Onayla", id:"Konfirmasi", ru:"Подтвердить", th:"ยืนยัน", ar:"تأكيد" }
};

let popupShown = false;

function shouldShowEventPopup() {
  return EVENT_POPUP && isEventActive(EVENT_POPUP.key) && !popupShown;
}

function renderEventPopup() {
  popupShown = true;
  const overlay = document.createElement("div");
  overlay.className = "popup-overlay"; overlay.dataset.gag = "1";   // 🐦 Little Sparrow's All Out gag belongs to this pop-up only (Sherry 2026-12-25)
  overlay.innerHTML = `
    <div class="popup-box">
      <div class="popup-text">${rich(t(EVENT_POPUP.message))}</div>
      <button class="popup-confirm-btn">${t(EVENT_POPUP.confirmLabel)}</button>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.querySelector(".popup-confirm-btn").addEventListener("click", () => {
    overlay.remove();
    switchGuide(EVENT_POPUP.key);
  });
}

restorePrefs();
if (langChosen) persistPrefs();   // a link with a language (e.g. ← Home from the officer page) becomes the site's language
initTheme();
renderAll();
loadAnnouncements();

window.addEventListener("hashchange", () => {
  readHash();
  persistPrefs();
  renderAll();
  openPendingAnn();
  if (pendingSecret) loadSecret();
});

/* ---- 點圖片放大（公告圖片、指南圖片） ----------------------------- */
(function () {
  const st = document.createElement("style");
  st.textContent = `
    .ann-img,.fig{cursor:zoom-in}
    .img-zoom{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.88);overflow:auto;-webkit-overflow-scrolling:touch;cursor:zoom-out;display:flex;touch-action:pan-x pan-y;overscroll-behavior:contain}
    .img-zoom img{display:block;margin:auto;max-width:none;max-height:none;height:auto;flex:none;cursor:zoom-in;user-select:none;-webkit-user-drag:none}
    .img-zoom-x{position:fixed;top:10px;right:12px;z-index:10000;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.9);font-size:22px;line-height:40px;cursor:pointer}
    .img-zoom-bar{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:10000;display:flex;gap:8px}
    .img-zoom-bar button{width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.9);font-size:22px;line-height:44px;cursor:pointer;padding:0}
  `;
  document.head.appendChild(st);
  /* the big view: pinch (or ctrl + wheel / trackpad pinch) to zoom, drag to move, double-tap to switch between whole picture and close-up, ＋ / − buttons */
  document.addEventListener("click", (e) => {
    const img = e.target.closest && e.target.closest("img.ann-img, img.fig");
    if (!img) return;
    const box = document.createElement("div");
    box.className = "img-zoom";
    const big = document.createElement("img");
    big.src = img.currentSrc || img.src;
    let fitW = window.innerWidth, maxW = 4000;
    const setW = (w, cx = box.clientWidth / 2, cy = box.clientHeight / 2) => {
      w = Math.max(fitW, Math.min(maxW, w));
      const old = big.offsetWidth || w, r = w / old;
      const px = cx + box.scrollLeft - big.offsetLeft, py = cy + box.scrollTop - big.offsetTop;
      big.style.width = w + "px";
      box.scrollLeft = px * r + big.offsetLeft - cx; box.scrollTop = py * r + big.offsetTop - cy;
    };
    big.onload = () => {
      const nw = big.naturalWidth || 1, nh = big.naturalHeight || 1;
      fitW = Math.min(box.clientWidth, box.clientHeight * nw / nh);   // the whole picture on screen
      maxW = Math.max(fitW * 5, nw * 2);
      // small images (e.g. tables) open at 2× so the text can be read; others open across the screen width
      big.style.width = (nw < window.innerWidth * 1.5 ? Math.max(window.innerWidth, nw) * 2 : Math.max(fitW, Math.min(box.clientWidth, nw))) + "px";
    };
    const x = document.createElement("button");
    x.className = "img-zoom-x"; x.type = "button"; x.textContent = "×";
    const bar = document.createElement("div"); bar.className = "img-zoom-bar";
    bar.innerHTML = '<button type="button" data-z="-1">−</button><button type="button" data-z="0">⤢</button><button type="button" data-z="1">＋</button>';
    bar.onclick = (ev) => { const b = ev.target.closest("button"); if (!b) return; const z = +b.dataset.z; setW(z ? big.offsetWidth * (z > 0 ? 1.5 : 1 / 1.5) : fitW); };
    const close = () => { box.remove(); x.remove(); bar.remove(); document.body.style.overflow = ""; };
    x.onclick = close;
    let moved = false;
    box.onclick = (ev) => { if (ev.target === box && !moved) close(); };
    // double-tap / double-click: whole picture ⇄ 2.5× at that spot
    let lastTap = 0;
    big.addEventListener("click", (ev) => {
      if (moved) return;
      const now = Date.now();
      if (now - lastTap < 350) { const r = box.getBoundingClientRect(); setW(big.offsetWidth > fitW * 1.2 ? fitW : fitW * 2.5, ev.clientX - r.left, ev.clientY - r.top); lastTap = 0; }
      else lastTap = now;
    });
    big.addEventListener("dblclick", (ev) => ev.preventDefault());
    // ctrl + wheel (also what a laptop trackpad pinch sends)
    box.addEventListener("wheel", (ev) => { if (!ev.ctrlKey) return; ev.preventDefault(); const r = box.getBoundingClientRect(); setW(big.offsetWidth * Math.exp(-Math.max(-60, Math.min(60, ev.deltaY)) / 150), ev.clientX - r.left, ev.clientY - r.top); }, { passive: false });
    // two-finger pinch
    const pts = new Map(); let pinch = null;
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const mid = () => { const [a, b] = [...pts.values()], r = box.getBoundingClientRect(); return [(a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top]; };
    box.addEventListener("pointerdown", (ev) => { moved = false; pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); if (pts.size === 2) pinch = { d: dist(), w: big.offsetWidth }; });
    box.addEventListener("pointermove", (ev) => {
      if (!pts.has(ev.pointerId)) return;
      const p = pts.get(ev.pointerId); if (Math.hypot(ev.clientX - p.x, ev.clientY - p.y) > 6) moved = true;
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pinch && pts.size === 2) { const [cx, cy] = mid(); setW(pinch.w * dist() / pinch.d, cx, cy); }
    });
    const up = (ev) => { pts.delete(ev.pointerId); if (pts.size < 2) pinch = null; };
    box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
    // mouse: drag to move around
    let drag = null;
    box.addEventListener("mousedown", (ev) => { if (ev.button) return; drag = { x: ev.clientX, y: ev.clientY, l: box.scrollLeft, t: box.scrollTop }; ev.preventDefault(); });
    window.addEventListener("mousemove", (ev) => { if (!drag) return; box.scrollLeft = drag.l - (ev.clientX - drag.x); box.scrollTop = drag.t - (ev.clientY - drag.y); });
    window.addEventListener("mouseup", () => { drag = null; });
    box.appendChild(big);
    document.body.appendChild(box); document.body.appendChild(x); document.body.appendChild(bar);
    document.body.style.overflow = "hidden";
  });
})();

/* ---- 隱藏入口：連點標題 5 次 → 幹部專區（那邊會要求幹部密碼） ---------- */
(function () {
  const title = document.getElementById("siteTitle");
  if (!title) return;
  const go = () => { safeSet("nxs-officer-lang", ["zh", "en", "pt", "ar", "ko"].includes(currentLang) ? currentLang : "en"); location.href = "officer-x7k2p9.html#events"; };
  /* 📋 a browser that has already got in (Discord login or a remembered officer password) gets a one-tap button at the top */
  const ob = document.getElementById("officerBtn");
  // only a Discord login can have got in (the Worker only gives a login to people in the 👥 table); a saved officer password no longer counts
  const isIn = () => { try { return !!localStorage.getItem("nxs-discord-v1"); } catch (e) { return false; } };
  if (ob) { ob.hidden = !isIn(); ob.onclick = go; window.addEventListener("storage", () => { ob.hidden = !isIn(); }); }
  let taps = 0, timer = null;
  title.addEventListener("click", () => {
    taps++;
    clearTimeout(timer);
    timer = setTimeout(() => { taps = 0; }, 2000);
    if (taps >= 5) { taps = 0; go(); }   // officer page languages; others → English
  });
})();

/* ---- KvK 前一天＋KvK 第 1–6 天：右下角出現當天的 KvK 清單，每個人自己勾（存在自己的瀏覽器） ----
   前一天：dayBeforeItems。第 1 天：day1Items。第 2 天：day2Items。第 3 天：day3Items。第 4 天：day4Items。第 5 天：day5Items。第 6 天：day6Items。 */
const KVK_CHECK = {
  howToBook: { en:"How to book ›", zh:"怎麼預約 ›", ko:"예약 방법 ›", de:"So buchst du ›", fr:"Comment réserver ›", pt:"Como reservar ›", es:"Cómo reservar ›", tr:"Nasıl rezerve edilir ›", id:"Cara memesan ›", ru:"Как записаться ›", th:"วิธีจอง ›", ar:"طريقة الحجز ‹" },
  dayBefore: { en:"Day before KvK", zh:"KvK 前一天", ko:"KvK 전날", de:"Tag vor dem KvK", fr:"Veille du KvK", pt:"Véspera do KvK", tr:"KvK'dan önceki gün", id:"Sehari sebelum KvK", ru:"День до KvK", th:"วันก่อน KvK", ar:"اليوم السابق لـ KvK", es:"Día antes del KvK" },
  dayN: { en:"KvK Day {n}", zh:"KvK 第 {n} 天", ko:"KvK {n}일 차", de:"KvK Tag {n}", fr:"KvK Jour {n}", pt:"KvK Dia {n}", tr:"KvK {n}. Gün", id:"KvK Hari ke-{n}", ru:"KvK, день {n}", th:"KvK วันที่ {n}", ar:"KvK اليوم {n}", es:"KvK Día {n}" },
  // game wording: Days 1–5 are shown as "Preparation Phase 1–5" (備戰階段1–5), Day 6 is the Battle Phase
  prepN: { en:"KvK Prep Day {n}", zh:"KvK 備戰階段 {n}", ko:"KvK 준비 단계 {n}", de:"KvK Vorbereitungsphase {n}", fr:"KvK Phase de Préparation {n}", pt:"KvK Fase de Preparação {n}", tr:"KvK Hazırlık Evresi {n}", id:"KvK Fase Persiapan {n}", ru:"KvK, стадия подготовки {n}", th:"KvK ช่วงการเตรียมตัว {n}", ar:"KvK مرحلة التحضير {n}", es:"KvK Fase de Preparación {n}" },
  battle: { en:"KvK Battle Day", zh:"KvK 戰爭階段", ko:"KvK 전쟁 단계", de:"KvK Kampfphase", fr:"KvK Phase de Combat", pt:"KvK Fase de Batalha", tr:"KvK Savaş Evresi", id:"KvK Fase Pertempuran", ru:"KvK, стадия битвы", th:"KvK ช่วงการต่อสู้", ar:"KvK مرحلة المعركة", es:"KvK Fase de batalla" },
  title: { en:"KvK checklist", zh:"KvK 準備清單", ko:"KvK 체크리스트", de:"KvK-Checkliste", fr:"Checklist KvK", pt:"Checklist do KvK", tr:"KvK kontrol listesi", id:"Checklist KvK", ru:"Чек-лист KvK", th:"เช็กลิสต์ KvK", ar:"قائمة تحقق KvK", es:"Lista de KvK" },
  starts: { en:"KvK starts {d}", zh:"KvK 於 {d} 開始", ko:"KvK 시작: {d}", de:"KvK beginnt am {d}", fr:"Le KvK commence le {d}", pt:"O KvK começa em {d}", tr:"KvK başlangıcı: {d}", id:"KvK dimulai {d}", ru:"KvK начинается {d}", th:"KvK เริ่ม {d}", ar:"يبدأ KvK في {d}", es:"El KvK empieza el {d}" },
  live: { en:"KvK is on now", zh:"KvK 進行中", ko:"KvK 진행 중", de:"KvK läuft", fr:"Le KvK est en cours", pt:"O KvK está em andamento", tr:"KvK devam ediyor", id:"KvK sedang berlangsung", ru:"KvK идёт", th:"KvK กำลังดำเนินอยู่", ar:"KvK جارٍ الآن", es:"El KvK está en curso" },
  note: { en:"Only you see your ticks (saved in this browser).", zh:"勾選只有你自己看得到（存在這個瀏覽器裡）。", ko:"체크 내용은 본인만 볼 수 있습니다(이 브라우저에 저장).", de:"Nur du siehst deine Haken (in diesem Browser gespeichert).", fr:"Vous seul voyez vos coches (enregistrées dans ce navigateur).", pt:"Só você vê suas marcações (salvas neste navegador).", tr:"İşaretlerini yalnızca sen görürsün (bu tarayıcıda saklanır).", id:"Centang hanya terlihat olehmu (disimpan di browser ini).", ru:"Отметки видите только вы (сохраняются в этом браузере).", th:"มีแค่คุณที่เห็นการติ๊ก (บันทึกไว้ในเบราว์เซอร์นี้)", ar:"علاماتك تظهر لك فقط (محفوظة في هذا المتصفح).", es:"Solo tú ves tus marcas (guardadas en este navegador)." },
  guide: { en:"Open the KvK guide", zh:"打開 KvK 指南", ko:"KvK 가이드 열기", de:"KvK-Guide öffnen", fr:"Ouvrir le guide KvK", pt:"Abrir o guia do KvK", tr:"KvK rehberini aç", id:"Buka panduan KvK", ru:"Открыть гайд по KvK", th:"เปิดคู่มือ KvK", ar:"افتح دليل KvK", es:"Abrir la guía de KvK" },
  done: { en:"All set — good luck! 💪", zh:"全部完成，祝順利！💪", ko:"모두 완료! 화이팅 💪", de:"Alles erledigt – viel Erfolg! 💪", fr:"Tout est prêt — bonne chance ! 💪", pt:"Tudo pronto — boa sorte! 💪", tr:"Hepsi tamam — bol şans! 💪", id:"Semua siap — semoga sukses! 💪", ru:"Всё готово — удачи! 💪", th:"ครบแล้ว ขอให้โชคดี! 💪", ar:"كل شيء جاهز — بالتوفيق! 💪", es:"¡Todo listo, suerte! 💪" },
  dayBeforeItems: [
    { booking:"pm", en:"Book Chief Minister for KvK Day 1 (00:00 UTC onwards) — especially if you saved a lot of Truegold / construction upgrades", zh:"預約 KvK 第 1 天（UTC 00:00 起）的總理大臣 — 特別是存了很多黃金／建築升級的人", ko:"KvK 1일 차(UTC 00:00부터) 총리대신 예약하기 — 순금·건설 업그레이드를 많이 모아 둔 경우 특히", de:"Höchster Minister für KvK Tag 1 (ab 00:00 UTC) reservieren – besonders, wenn du viel Echtgold / Bau-Upgrades gespart hast", fr:"Réserver Premier Ministre pour le Jour 1 du KvK (dès 00:00 UTC) — surtout si vous avez gardé beaucoup d'Or Véritable / d'améliorations de construction", pt:"Reservar o Primeiro-ministro para o Dia 1 do KvK (a partir de 00:00 UTC) — principalmente se você guardou muito Adamante / melhorias de construção", tr:"KvK 1. Gün (00:00 UTC'den itibaren) için Başbakan rezervasyonu yap — özellikle çok Hasaltın / inşaat yükseltmesi biriktirdiysen", id:"Pesan Perdana Menteri untuk KvK Hari ke-1 (mulai 00:00 UTC) — terutama jika kamu menyimpan banyak Truegold / peningkatan bangunan", ru:"Забронировать Премьер-министра на день 1 KvK (с 00:00 UTC) — особенно если накоплено много аурума / улучшений построек", th:"จองอัครเสนาบดีสำหรับ KvK วันที่ 1 (ตั้งแต่ 00:00 UTC) — โดยเฉพาะถ้าเก็บทรูโกลด์ / การอัปเกรดสิ่งก่อสร้างไว้เยอะ", ar:"احجز منصب رئيس الوزراء لليوم 1 من KvK (من 00:00 UTC) — خاصة إذا ادّخرت الكثير من الذهب الخالص / ترقيات البناء", es:"Reservar Ministro principal para el Día 1 del KvK (desde las 00:00 UTC) — sobre todo si guardaste mucha Adamantina / mejoras de construcción" },
    { en:"08:00 UTC Intel Missions: complete them, but DON'T claim", zh:"UTC 08:00 的情報任務：完成，但「不要」領取", ko:"UTC 08:00 정보 임무: 완료만 하고 수령하지 않기", de:"Geheimdienstmissionen um 08:00 UTC: abschließen, aber NICHT einsammeln", fr:"Missions de Renseignement de 08:00 UTC : les terminer, mais NE PAS récupérer", pt:"Missões de Inteligência das 08:00 UTC: concluir, mas NÃO coletar", tr:"08:00 UTC İstihbarat Görevleri: tamamla ama ödülü ALMA", id:"Misi Intel 08:00 UTC: selesaikan, tapi JANGAN klaim", ru:"Разведывательные миссии 08:00 UTC: выполнить, но НЕ забирать награду", th:"ภารกิจข่าวกรอง 08:00 UTC: ทำให้เสร็จ แต่ \"อย่า\" กดรับ", ar:"مهام الاستخبارات في 08:00 UTC: أكملها لكن لا تستلم المكافأة", es:"Misiones de Inteligencia de las 08:00 UTC: complétalas, pero NO las reclames" },
    { en:"16:00 UTC Intel Missions: skip them entirely", zh:"UTC 16:00 的情報任務：完全跳過不做", ko:"UTC 16:00 정보 임무: 아예 건너뛰기", de:"Geheimdienstmissionen um 16:00 UTC: komplett auslassen", fr:"Missions de Renseignement de 16:00 UTC : les ignorer complètement", pt:"Missões de Inteligência das 16:00 UTC: pular totalmente", tr:"16:00 UTC İstihbarat Görevleri: tamamen atla", id:"Misi Intel 16:00 UTC: lewati sepenuhnya", ru:"Разведывательные миссии 16:00 UTC: полностью пропустить", th:"ภารกิจข่าวกรอง 16:00 UTC: ข้ามไปทั้งหมด", ar:"مهام الاستخبارات في 16:00 UTC: تخطّها تمامًا", es:"Misiones de Inteligencia de las 16:00 UTC: sáltatelas por completo" },
    { en:"Count all your saved items and know which day to use each one", zh:"清點所有存下來的道具，並熟悉哪一天用哪一種", ko:"모아 둔 아이템을 모두 세어 보고, 어느 날 무엇을 쓸지 알아 두기", de:"Alle gesparten Gegenstände zählen und wissen, an welchem Tag was benutzt wird", fr:"Compter tous vos objets mis de côté et savoir quel jour utiliser chacun", pt:"Contar todos os itens guardados e saber em que dia usar cada um", tr:"Biriktirdiğin tüm eşyaları say ve hangisini hangi gün kullanacağını bil", id:"Hitung semua item simpananmu dan ketahui hari untuk memakai masing-masing", ru:"Пересчитайте все сохранённые предметы и знайте, в какой день что использовать", th:"นับไอเทมที่เก็บไว้ทั้งหมด และรู้ว่าวันไหนใช้อะไร", ar:"احسب كل العناصر التي ادّخرتها واعرف في أي يوم تستخدم كلًّا منها", es:"Cuenta todos tus objetos guardados y ten claro qué día usar cada uno" },
  ],
  // Day 1 has its own list (replaces the items taken from the KvK guide table for that day)
  day1Items: [
    { en:"After reset: claim the saved 08:00 UTC Intel rewards (Goldstones)", zh:"換日後：領取前一天留著的 UTC 08:00 情報任務獎勵（金石）", ko:"리셋 후: 남겨 둔 UTC 08:00 정보 임무 보상(금 원석) 수령하기", de:"Nach dem Reset: die gesparten 08:00-UTC-Geheimdienstbelohnungen (Goldsteine) einsammeln", fr:"Après la réinitialisation : récupérer les récompenses de Renseignement de 08:00 UTC gardées (pépites)", pt:"Depois do reset: coletar as recompensas guardadas das Missões de Inteligência das 08:00 UTC (Pedras Douradas)", tr:"Sıfırlamadan sonra: sakladığın 08:00 UTC İstihbarat ödüllerini (Altıntaşı) al", id:"Setelah reset: klaim hadiah Misi Intel 08:00 UTC yang disimpan (Goldstone)", ru:"После сброса: забрать сохранённые награды разведки 08:00 UTC (авантюрин)", th:"หลังรีเซ็ต: กดรับรางวัลภารกิจข่าวกรอง 08:00 UTC ที่เก็บไว้ (หินทอง)", ar:"بعد إعادة الضبط: استلم مكافآت استخبارات 08:00 UTC المحفوظة (أحجار الذهب)", es:"Tras el reinicio: reclama las recompensas guardadas de Inteligencia de las 08:00 UTC (piedras doradas)" },
    { en:"Activate {grayWolf} + {governorOrder}: {doubleTime}, then spend {truegold} on construction", zh:"開啟{grayWolf}＋{governorOrder}：{doubleTime}，再把{truegold}用在建築上", ko:"{grayWolf} + {governorOrder}: {doubleTime}을 켠 뒤 {truegold}을 건설에 사용하기", de:"{grayWolf} + {governorOrder}: {doubleTime} aktivieren, dann {truegold} für Bauten ausgeben", fr:"Activer {grayWolf} + {governorOrder} : {doubleTime}, puis dépenser l'{truegold} en construction", pt:"Ativar {grayWolf} + {governorOrder}: {doubleTime} e depois gastar {truegold} em construção", tr:"{grayWolf} + {governorOrder}: {doubleTime} aç, sonra {truegold} inşaata harca", id:"Aktifkan {grayWolf} + {governorOrder}: {doubleTime}, lalu pakai {truegold} untuk konstruksi", ru:"Включить питомца «{grayWolf}» + «{governorOrder}: {doubleTime}», затем тратить {truegold} на строительство", th:"เปิด{grayWolf} + {governorOrder}: {doubleTime} แล้วใช้{truegold}กับการสร้าง", ar:"فعّل {grayWolf} + {governorOrder}: {doubleTime}، ثم أنفق {truegold} على البناء", es:"Activa {grayWolf} + {governorOrder}: {doubleTime} y luego gasta la {truegold} en construcción" },
    { en:"Chief Minister: time your construction to start with your appointment", zh:"總理大臣：讓建築升級剛好在你的任期開始時開工", ko:"총리대신: 임명 시간이 시작될 때 건설을 시작하도록 맞추기", de:"Höchster Minister: den Bau so timen, dass er mit deiner Ernennung startet", fr:"Premier Ministre : lancez vos constructions au début de votre nomination", pt:"Primeiro-ministro: comece as construções junto com o início da sua nomeação", tr:"Başbakan: inşaatı atamanın başladığı anda başlatacak şekilde ayarla", id:"Perdana Menteri: mulai konstruksi tepat saat masa jabatanmu dimulai", ru:"Премьер-министр: начинайте стройку ровно с началом своего назначения", th:"อัครเสนาบดี: เริ่มการสร้างให้ตรงกับเวลาที่ได้รับแต่งตั้ง", ar:"رئيس الوزراء: ابدأ البناء مع بداية فترة تعيينك", es:"Ministro principal: haz que la construcción empiece justo con tu designación" },
    { en:"Turn on the buffs: {groundWorks} + NXS Builders Guild (check them under {cityBonus})", zh:"開啟增益：{groundWorks}＋NXS Builders Guild（可在「{cityBonus}」確認）", ko:"버프 켜기: {groundWorks} + NXS Builders Guild ('{cityBonus}'에서 확인)", de:"Buffs aktivieren: {groundWorks} + NXS Builders Guild (unter „{cityBonus}“ prüfen)", fr:"Activer les bonus : {groundWorks} + NXS Builders Guild (à vérifier dans « {cityBonus} »)", pt:"Ativar os bônus: {groundWorks} + NXS Builders Guild (confira em \"{cityBonus}\")", tr:"Güçlendirmeleri aç: {groundWorks} + NXS Builders Guild (\"{cityBonus}\" bölümünden kontrol et)", id:"Aktifkan buff: {groundWorks} + NXS Builders Guild (cek di \"{cityBonus}\")", ru:"Включить баффы: «{groundWorks}» + NXS Builders Guild (проверить в «{cityBonus}»)", th:"เปิดบัฟ: {groundWorks} + NXS Builders Guild (ตรวจได้ที่ \"{cityBonus}\")", ar:"فعّل التعزيزات: {groundWorks} + NXS Builders Guild (تحقق منها في \"{cityBonus}\")", es:"Activa los bonos: {groundWorks} + NXS Builders Guild (revísalos en \"{cityBonus}\")" },
    { en:"Complete & claim all {intel}", zh:"完成並領取所有{intel}", ko:"모든 {intel} 완료 및 수령하기", de:"Alle {intel} abschließen und einsammeln", fr:"Terminer et récupérer toutes les {intel}", pt:"Concluir e coletar todas as {intel}", tr:"Tüm {intel} tamamla ve ödülleri al", id:"Selesaikan & klaim semua {intel}", ru:"Выполнить и забрать все {intel}", th:"ทำและกดรับ{intel}ทั้งหมด", ar:"أكمل جميع {intel} واستلم مكافآتها", es:"Completa y reclama todas las {intel}" },
    { en:"Use {governorCharm}s ONLY if we have a chance to catch up — otherwise save them for Day 4. Check with R4 / NAP", zh:"只有在我們還有機會追上時才用{governorCharm}，否則留到第 4 天。先問 R4／NAP", ko:"따라잡을 가능성이 있을 때만 {governorCharm} 사용 — 아니면 4일 차까지 남겨 두기. R4 / NAP에 확인하기", de:"{governorCharm} NUR nutzen, wenn wir noch aufholen können – sonst für Tag 4 aufheben. Bei R4 / NAP nachfragen", fr:"Utiliser les {governorCharm} SEULEMENT si nous avons une chance de rattraper — sinon les garder pour le Jour 4. Vérifier avec les R4 / le NAP", pt:"Usar {governorCharm} SÓ se tivermos chance de alcançar — senão guardar para o Dia 4. Confirme com os R4 / NAP", tr:"{governorCharm}'ı SADECE arayı kapatma şansımız varsa kullan — yoksa 4. güne sakla. R4 / NAP'a sor", id:"Pakai {governorCharm} HANYA jika kita masih bisa mengejar — kalau tidak, simpan untuk Hari ke-4. Tanyakan ke R4 / NAP", ru:"Использовать {governorCharm} ТОЛЬКО если у нас есть шанс догнать — иначе оставить на день 4. Уточните у R4 / NAP", th:"ใช้{governorCharm}เฉพาะเมื่อเรายังมีโอกาสไล่ทัน — ไม่งั้นเก็บไว้วันที่ 4 ถาม R4 / NAP ก่อน", ar:"استخدم {governorCharm} فقط إذا كانت لدينا فرصة للّحاق — وإلا ادّخرها لليوم 4. اسأل R4 / NAP", es:"Usa los {governorCharm} SOLO si tenemos opción de alcanzar; si no, guárdalos para el Día 4. Consulta con los R4 / NAP" },
    { en:"Get ready for Day 2: apply for Chief Minister time slots for Day 2", zh:"準備第 2 天：申請第 2 天的總理大臣時段", ko:"2일 차 준비: 2일 차 총리대신 시간대 신청하기", de:"Vorbereitung auf Tag 2: Zeitfenster als Höchster Minister für Tag 2 beantragen", fr:"Préparer le Jour 2 : demander des créneaux de Premier Ministre pour le Jour 2", pt:"Preparar o Dia 2: pedir horários de Primeiro-ministro para o Dia 2", tr:"2. güne hazırlık: 2. gün için Başbakan zaman dilimlerine başvur", id:"Siapkan Hari ke-2: ajukan slot waktu Perdana Menteri untuk Hari ke-2", ru:"Подготовка ко дню 2: подать заявку на слоты Премьер-министра на день 2", th:"เตรียมวันที่ 2: สมัครช่วงเวลาอัครเสนาบดีของวันที่ 2", ar:"استعد لليوم 2: قدّم على فترات رئيس الوزراء لليوم 2", es:"Prepárate para el Día 2: solicita turnos de Ministro principal para el Día 2" },
    { en:"Before reset: time your last gathering marches ({iron} Lv.8) to come back just after reset (check the march + gathering time shown when sending), so they score Day 2 points", zh:"換日前：抓好最後一批採集隊（{iron} Lv.8）的出發時間，讓它們換日後才回來（看派出時顯示的行軍＋採集時間），算進第 2 天積分", ko:"리셋 전: 마지막 채집 부대({iron} Lv.8)가 리셋 직후 돌아오도록 출발 시간 맞추기 (보낼 때 표시되는 행군 + 채집 시간 확인) — 2일 차 점수가 되도록", de:"Vor dem Reset: die letzten Sammelmärsche ({iron} Lv.8) so losschicken, dass sie kurz nach dem Reset zurückkommen (Marsch- + Sammelzeit beim Senden prüfen) und für Tag 2 zählen", fr:"Avant la réinitialisation : envoyer les dernières marches de collecte ({iron} Lv.8) pour qu'elles reviennent juste après (vérifier le temps de marche + collecte affiché à l'envoi) et comptent pour le Jour 2", pt:"Antes do reset: enviar as últimas marchas de coleta ({iron} Lv.8) para voltarem logo depois do reset (confira o tempo de marcha + coleta mostrado ao enviar) e pontuarem no Dia 2", tr:"Sıfırlamadan önce: son toplama seferlerini ({iron} Lv.8) sıfırlamadan hemen sonra dönecek şekilde gönder (gönderirken görünen yürüyüş + toplama süresine bak); 2. gün puanı versin", id:"Sebelum reset: atur waktu pasukan pengumpul terakhir ({iron} Lv.8) agar kembali tepat setelah reset (cek waktu perjalanan + pengumpulan saat mengirim), supaya masuk poin Hari ke-2", ru:"До сброса: отправить последние отряды на сбор ({iron} Lv.8) так, чтобы они вернулись сразу после сброса (смотрите время марша + сбора при отправке) и принесли очки дня 2", th:"ก่อนรีเซ็ต: กะเวลาส่งทัพเก็บทรัพยากรชุดสุดท้าย ({iron} Lv.8) ให้กลับมาหลังรีเซ็ตพอดี (ดูเวลาเดินทัพ + เวลาเก็บที่แสดงตอนส่ง) จะได้นับคะแนนวันที่ 2", ar:"قبل إعادة الضبط: أرسل آخر مسيرات الجمع ({iron} Lv.8) بحيث تعود بعد إعادة الضبط مباشرة (راجع وقت المسير + الجمع الظاهر عند الإرسال) لتُحتسب في اليوم 2", es:"Antes del reinicio: envía las últimas marchas de recolección ({iron} Lv.8) para que vuelvan justo después (mira el tiempo de marcha + recolección al enviarlas) y sumen en el Día 2" },
    { en:"Get ready for Day 2: activate {bison} right at reset", zh:"準備第 2 天：換日時馬上啟用{bison}", ko:"2일 차 준비: 리셋 직후 {bison} 발동하기", de:"Vorbereitung auf Tag 2: {bison} direkt zum Reset aktivieren", fr:"Préparer le Jour 2 : activer le {bison} dès la réinitialisation", pt:"Prepare-se para o Dia 2: ativar o {bison} logo no reset", tr:"2. güne hazırlık: sıfırlamada hemen {bison}'u etkinleştir", id:"Bersiap untuk Hari ke-2: aktifkan {bison} tepat saat reset", ru:"Подготовка ко дню 2: активировать навык питомца {bison} сразу после сброса", th:"เตรียมวันที่ 2: เปิดใช้{bison}ทันทีตอนรีเซ็ต", ar:"استعد لليوم 2: فعّل {bison} عند إعادة الضبط مباشرة", es:"Prepárate para el Día 2: activa el {bison} justo en el reinicio" },
  ],
  // Day 2 has its own list too
  day2Items: [
    { en:"Chief Minister: time your research to start with your appointment", zh:"總理大臣：讓研究剛好在你的任期開始時開始", ko:"총리대신: 임명 시간이 시작될 때 연구를 시작하도록 맞추기", de:"Höchster Minister: die Forschung so timen, dass sie mit deiner Ernennung startet", fr:"Premier Ministre : lancez vos recherches au début de votre nomination", pt:"Primeiro-ministro: comece as pesquisas junto com o início da sua nomeação", tr:"Başbakan: araştırmayı atamanın başladığı anda başlatacak şekilde ayarla", id:"Perdana Menteri: mulai penelitian tepat saat masa jabatanmu dimulai", ru:"Премьер-министр: начинайте исследования ровно с началом своего назначения", th:"อัครเสนาบดี: เริ่มการวิจัยให้ตรงกับเวลาที่ได้รับแต่งตั้ง", ar:"رئيس الوزراء: ابدأ البحث مع بداية فترة تعيينك", es:"Ministro principal: haz que la investigación empiece justo con tu designación" },
    { en:"Use {research} speedups", zh:"使用{research}加速", ko:"{research} 가속 사용하기", de:"{research}-Beschleunigungen benutzen", fr:"Utiliser les accélérateurs de {research}", pt:"Usar aceleradores de {research}", tr:"{research} hızlandırmalarını kullan", id:"Gunakan speedup {research}", ru:"Использовать ускорения исследований", th:"ใช้เร่งสปีด{research}", ar:"استخدم عناصر تسريع {research}", es:"Usa aceleradores de Investigación" },
    { en:"{heroRoulette}: use {gems}, aim for 120 spins max", zh:"{heroRoulette}：用{gems}抽，最多抽到 120 次", ko:"{heroRoulette}: {gems}로 돌리기, 최대 120회까지", de:"{heroRoulette}: {gems} einsetzen, höchstens 120 Drehungen", fr:"{heroRoulette} : utiliser des {gems}, 120 tours maximum", pt:"{heroRoulette}: usar {gems}, no máximo 120 giros", tr:"{heroRoulette}: {gems} kullan, en fazla 120 çevirme", id:"{heroRoulette}: pakai {gems}, maksimal 120 putaran", ru:"{heroRoulette}: тратить {gems}, не больше 120 вращений", th:"{heroRoulette}: ใช้{gems} หมุนได้สูงสุด 120 ครั้ง", ar:"{heroRoulette}: استخدم {gems}، بحد أقصى 120 دورة", es:"{heroRoulette}: usa {gems}, como máximo 120 tiradas" },
    { en:"Ascend your heroes with {heroShard}s", zh:"用{heroShard}幫英雄升星", ko:"{heroShard}으로 영웅 성급업하기", de:"Helden mit {heroShard}en aufsteigen lassen", fr:"Éveiller vos héros avec des fragments de héros", pt:"Ascender seus heróis com Fragmentos de Herói", tr:"{heroShard} ile kahramanlarını yükselt", id:"Ascend hero dengan {heroShard}", ru:"Повышать героев с помощью фрагментов героев", th:"ยกระดับฮีโร่ด้วย{heroShard}", ar:"ارتقِ بأبطالك باستخدام {heroShard}", es:"Asciende a tus héroes con Fragmentos de Héroe" },
    { en:"Use {masterEmblem} & {manuscript}s", zh:"使用{masterEmblem}和{manuscript}", ko:"{masterEmblem}와 {manuscript} 사용하기", de:"{masterEmblem} & {manuscript}e benutzen", fr:"Utiliser les {masterEmblem} et les manuscrits d'expert", pt:"Usar {masterEmblem} e Manuscritos de Mestre", tr:"{masterEmblem} ve {manuscript} kullan", id:"Gunakan {masterEmblem} & {manuscript}", ru:"Использовать {masterEmblem} и рукописи мастера", th:"ใช้{masterEmblem}และ{manuscript}", ar:"استخدم {masterEmblem} و{manuscript}", es:"Usa {masterEmblem} y Manuscritos del maestro" },
    { en:"Keep gathering all day — use the 600-gem gathering speed boost", zh:"整天持續{gathering}——開啟 600 鑽的採集速度加成", ko:"하루 종일 {gathering} 계속하기 — 600다이아 채집 속도 버프 사용", de:"Den ganzen Tag weiter sammeln — den Sammeltempo-Boost für 600 Edelsteine nutzen", fr:"Continuer la collecte toute la journée — utiliser le bonus de vitesse de collecte à 600 gemmes", pt:"Continuar coletando o dia todo — usar o bônus de velocidade de coleta de 600 gemas", tr:"Gün boyu toplamaya devam et — 600 elmaslık toplama hızı bonusunu kullan", id:"Terus mengumpulkan sepanjang hari — pakai bonus kecepatan mengumpulkan 600 permata", ru:"Весь день продолжать сбор — включить ускорение сбора за 600 алмазов", th:"เก็บทรัพยากรต่อทั้งวัน — ใช้บัฟสปีดการเก็บทรัพยากร 600 เพชร", ar:"واصل الجمع طوال اليوم — استخدم تعزيز سرعة الجمع مقابل 600 جوهرة", es:"Sigue recolectando todo el día — usa el aumento de velocidad de recolección de 600 gemas" },
    { en:"Activate {bison} within 1 hour after reset, so you can use it a second time before the day ends", zh:"換日後 1 小時內啟用{bison}，這樣今天結束前還能再用一次", ko:"리셋 후 1시간 안에 {bison} 발동하기 — 오늘이 끝나기 전에 한 번 더 쓸 수 있도록", de:"{bison} innerhalb von 1 Stunde nach dem Reset aktivieren, damit du ihn vor Tagesende ein zweites Mal nutzen kannst", fr:"Activer le {bison} dans l'heure qui suit la réinitialisation, pour pouvoir l'utiliser une deuxième fois avant la fin de la journée", pt:"Ativar o {bison} até 1 hora depois do reset, para poder usá-lo uma segunda vez antes de o dia acabar", tr:"Sıfırlamadan sonraki 1 saat içinde {bison}'u etkinleştir; böylece gün bitmeden ikinci kez kullanabilirsin", id:"Aktifkan {bison} dalam 1 jam setelah reset, supaya bisa dipakai kedua kalinya sebelum hari berakhir", ru:"Активировать навык питомца {bison} в течение 1 часа после сброса, чтобы успеть использовать его второй раз до конца дня", th:"เปิดใช้{bison}ภายใน 1 ชั่วโมงหลังรีเซ็ต จะได้ใช้ครั้งที่สองก่อนหมดวัน", ar:"فعّل {bison} خلال ساعة واحدة بعد إعادة الضبط، لتتمكن من استخدامه مرة ثانية قبل نهاية اليوم", es:"Activa el {bison} en la primera hora tras el reinicio, para poder usarlo una segunda vez antes de que acabe el día" },
    { en:"Make sure your last gathering marches return before reset", zh:"確認最後一批採集隊在換日前回來", ko:"마지막 채집 부대가 리셋 전에 돌아오도록 하기", de:"Darauf achten, dass die letzten Sammelmärsche vor dem Reset zurück sind", fr:"S'assurer que les dernières marches de collecte reviennent avant la réinitialisation", pt:"Garantir que as últimas marchas de coleta voltem antes do reset", tr:"Son toplama seferlerinin sıfırlamadan önce dönmesini sağla", id:"Pastikan pasukan pengumpul terakhir kembali sebelum reset", ru:"Проследить, чтобы последние отряды сбора вернулись до сброса", th:"ให้ทัพเก็บทรัพยากรชุดสุดท้ายกลับมาก่อนรีเซ็ต", ar:"تأكد من عودة آخر مسيرات الجمع قبل إعادة الضبط", es:"Asegúrate de que tus últimas marchas de recolección vuelvan antes del reinicio" },
    { en:"Get ready for Day 3: skip the 16:00 UTC {intel} and complete them after reset", zh:"準備第 3 天：跳過 UTC 16:00 的{intel}，換日後再完成", ko:"3일 차 준비: UTC 16:00 {intel}은 건너뛰고 리셋 후에 완료하기", de:"Vorbereitung auf Tag 3: die {intel} um 16:00 UTC auslassen und nach dem Reset abschließen", fr:"Préparer le Jour 3 : sauter les {intel} de 16:00 UTC et les terminer après la réinitialisation", pt:"Preparar o Dia 3: pular as {intel} das 16:00 UTC e concluí-las depois do reset", tr:"3. güne hazırlık: 16:00 UTC {intel} atla, sıfırlamadan sonra tamamla", id:"Siapkan Hari ke-3: lewati {intel} 16:00 UTC dan selesaikan setelah reset", ru:"Подготовка ко дню 3: пропустить {intel} в 16:00 UTC и выполнить их после сброса", th:"เตรียมวันที่ 3: ข้าม{intel}รอบ 16:00 UTC แล้วไปทำหลังรีเซ็ต", ar:"استعد لليوم 3: تخطَّ {intel} في 16:00 UTC وأكملها بعد إعادة الضبط", es:"Prepárate para el Día 3: sáltate las {intel} de las 16:00 UTC y complétalas tras el reinicio" },
  ],
  // Day 3 has its own list too
  day3Items: [
    { en:"Advance {pets} with your saved materials, and use {advancedTamingMarks} & {commonTamingMarks}", zh:"用存下來的材料突破{pets}，並使用{advancedTamingMarks}和{commonTamingMarks}", ko:"모아 둔 재료로 {pets} 돌파하고, {advancedTamingMarks}과 {commonTamingMarks} 사용하기", de:"{pets} mit den gesparten Materialien fördern und {advancedTamingMarks} & {commonTamingMarks} benutzen", fr:"Faire avancer les {pets} avec les matériaux gardés, et utiliser les {advancedTamingMarks} et les {commonTamingMarks}", pt:"Avançar os {pets} com os materiais guardados e usar {advancedTamingMarks} e {commonTamingMarks}", tr:"Biriktirdiğin malzemelerle {pets} ilerlet, {advancedTamingMarks} ve {commonTamingMarks} kullan", id:"Tingkatkan kemajuan {pets} dengan bahan simpananmu, dan gunakan {advancedTamingMarks} & {commonTamingMarks}", ru:"Улучшить питомцев накопленными материалами и использовать продвинутые и обычные метки приручения", th:"ใช้วัสดุที่เก็บไว้เพิ่มความก้าวหน้า{pets} และใช้{advancedTamingMarks}กับ{commonTamingMarks}", ar:"طوّر تقدم {pets} بالمواد المدّخرة، واستخدم {advancedTamingMarks} و{commonTamingMarks}", es:"Avanza tus {pets} con los materiales guardados y usa {advancedTamingMarks} y {commonTamingMarks}" },
    { en:"Complete & claim all {intel}", zh:"完成並領取所有{intel}", ko:"모든 {intel} 완료 및 수령하기", de:"Alle {intel} abschließen und einsammeln", fr:"Terminer et récupérer toutes les {intel}", pt:"Concluir e coletar todas as {intel}", tr:"Tüm {intel} tamamla ve ödülleri al", id:"Selesaikan & klaim semua {intel}", ru:"Выполнить и забрать все {intel}", th:"ทำและกดรับ{intel}ทั้งหมด", ar:"أكمل جميع {intel} واستلم مكافآتها", es:"Completa y reclama todas las {intel}" },
    { en:"{heroRoulette}: spin for KvK points — if you did 120 spins yesterday, there are no more chest rewards", zh:"{heroRoulette}：抽來拿 KvK 積分——昨天已經抽滿 120 次的話，今天不會再有寶箱獎勵", ko:"{heroRoulette}: KvK 점수를 위해 돌리기 — 어제 120회를 채웠다면 상자 보상은 더 없음", de:"{heroRoulette}: für KvK-Punkte drehen – wer gestern 120 Drehungen gemacht hat, bekommt keine Truhen mehr", fr:"{heroRoulette} : tourner pour les points KvK — si vous avez fait 120 tours hier, il n'y a plus de coffres", pt:"{heroRoulette}: girar pelos pontos do KvK — se fez 120 giros ontem, não há mais baús", tr:"{heroRoulette}: KvK puanı için çevir — dün 120 çevirme yaptıysan artık sandık ödülü yok", id:"{heroRoulette}: putar untuk poin KvK — kalau kemarin sudah 120 putaran, tidak ada hadiah peti lagi", ru:"{heroRoulette}: крутить ради очков KvK — если вчера сделано 120 вращений, сундуков больше не будет", th:"{heroRoulette}: หมุนเพื่อคะแนน KvK — ถ้าเมื่อวานหมุนครบ 120 ครั้งแล้ว จะไม่มีรางวัลหีบอีก", ar:"{heroRoulette}: أدِر للحصول على نقاط KvK — إذا أكملت 120 دورة أمس فلا توجد صناديق مكافآت أخرى", es:"{heroRoulette}: tira por los puntos de KvK; si ayer hiciste 120 tiradas, ya no hay más cofres" },
    { en:"Use {heroShard}s, {masterEmblem} & {manuscript}s (General Master Emblems give no points)", zh:"使用{heroShard}、{masterEmblem}和{manuscript}（通用大師徽記沒有積分）", ko:"{heroShard}, {masterEmblem}, {manuscript} 사용하기 (공용 거장 배지는 점수 없음)", de:"{heroShard}e, {masterEmblem} & {manuscript}e benutzen (Allgemeine Meister-Embleme geben keine Punkte)", fr:"Utiliser les fragments de héros, les {masterEmblem} et les manuscrits d'expert (les emblèmes d'expert généraux ne donnent pas de points)", pt:"Usar Fragmentos de Herói, {masterEmblem} e Manuscritos de Mestre (Emblemas de Mestre Gerais não dão pontos)", tr:"{heroShard}, {masterEmblem} ve {manuscript} kullan (Genel Usta Amblemleri puan vermez)", id:"Gunakan {heroShard}, {masterEmblem} & {manuscript} (General Master Emblem tidak memberi poin)", ru:"Использовать фрагменты героев, {masterEmblem} и рукописи мастера (общие эмблемы мастера очков не дают)", th:"ใช้{heroShard} {masterEmblem}และ{manuscript} (ตรามาสเตอร์ทั่วไปไม่ได้คะแนน)", ar:"استخدم {heroShard} و{masterEmblem} و{manuscript} (شعارات المتخصص العامة لا تمنح نقاطًا)", es:"Usa Fragmentos de Héroe, {masterEmblem} y Manuscritos del maestro (los Emblemas de Maestro General no dan puntos)" },
    { en:"Get ready for Day 4: apply for Noble Advisor time slots for Day 4", zh:"準備第 4 天：申請第 4 天的參謀長時段", ko:"4일 차 준비: 4일 차 참모장 시간대 신청하기", de:"Vorbereitung auf Tag 4: Zeitfenster als Nobler Berater für Tag 4 beantragen", fr:"Préparer le Jour 4 : demander des créneaux de Noble Conseiller pour le Jour 4", pt:"Preparar o Dia 4: pedir horários de Conselheiro Nobre para o Dia 4", tr:"4. güne hazırlık: 4. gün için Asil Danışman zaman dilimlerine başvur", id:"Siapkan Hari ke-4: ajukan slot waktu Penasihat Kerajaan untuk Hari ke-4", ru:"Подготовка к 4-му дню: подать заявку на время Советника на 4-й день", th:"เตรียมวันที่ 4: สมัครช่วงเวลาขุนนางที่ปรึกษาของวันที่ 4", ar:"استعد لليوم 4: قدّم طلبًا لفترات مستشار نبيل لليوم 4", es:"Prepara el Día 4: solicita turnos de Noble asesor para el Día 4" },
    { en:"Train troops ONE tier below your highest tier today", zh:"今天訓練比你最高階「低一階」的士兵", ko:"오늘은 최고 등급보다 한 단계 낮은 병사를 훈련하기", de:"Heute Truppen EINE Stufe unter deiner höchsten Stufe ausbilden", fr:"Aujourd'hui, entraîner des troupes d'UN niveau en dessous de votre niveau le plus élevé", pt:"Hoje, treinar tropas UM nível abaixo do seu nível mais alto", tr:"Bugün en yüksek kademenin BİR altındaki birlikleri eğit", id:"Hari ini latih pasukan SATU tingkat di bawah tingkat tertinggimu", ru:"Сегодня тренировать войска на ОДИН уровень ниже вашего самого высокого", th:"วันนี้ฝึกทหารที่ต่ำกว่าระดับสูงสุดของคุณ 1 ระดับ", ar:"اليوم درّب قوات أقل بمستوى واحد من أعلى مستوى لديك", es:"Hoy entrena tropas UN nivel por debajo de tu nivel más alto" },
    { en:"Tomorrow (Day 4): promote them to your highest tier during your Noble Advisor appointment", zh:"明天（第 4 天）：在你的參謀長任期內，把他們晉升到最高階", ko:"내일(4일 차): 참모장 임명 시간에 최고 등급으로 승급하기", de:"Morgen (Tag 4): sie während deiner Ernennung als Nobler Berater auf deine höchste Stufe befördern", fr:"Demain (Jour 4) : les promouvoir à votre niveau le plus élevé pendant votre nomination de Noble Conseiller", pt:"Amanhã (Dia 4): promovê-las ao seu nível mais alto durante sua nomeação de Conselheiro Nobre", tr:"Yarın (4. gün): Asil Danışman atamanda onları en yüksek kademeye terfi ettir", id:"Besok (Hari ke-4): promosikan ke tingkat tertinggi saat jabatan Penasihat Kerajaan-mu", ru:"Завтра (4-й день): повысить их до вашего самого высокого уровня во время назначения Советником", th:"พรุ่งนี้ (วันที่ 4): เลื่อนขั้นทหารเหล่านี้เป็นระดับสูงสุดระหว่างช่วงตำแหน่งขุนนางที่ปรึกษาของคุณ", ar:"غدًا (اليوم 4): رقِّها إلى أعلى مستوى خلال فترة تعيينك مستشارًا نبيلًا", es:"Mañana (Día 4): asciéndelas a tu nivel más alto durante tu turno de Noble asesor" },
  ],
  // Day 4 has its own list too
  day4Items: [
    { booking:"adv", en:"During your Noble Advisor appointment, spend 3,000 {gems} to increase Training Capacity", zh:"在你的參謀長任期內，花 3,000 {gems}提高訓練容量", ko:"참모장 임명 시간에 {gems} 3,000개로 훈련 수용량 늘리기", de:"Während deiner Ernennung als Nobler Berater 3.000 {gems} ausgeben, um die Trainingskapazität zu erhöhen", fr:"Pendant votre nomination de Noble Conseiller, dépenser 3 000 {gems} pour augmenter la capacité d'entraînement", pt:"Durante sua nomeação de Conselheiro Nobre, gastar 3.000 {gems} para aumentar a capacidade de treinamento", tr:"Asil Danışman atamanda eğitim kapasitesini artırmak için 3.000 {gems} harca", id:"Saat jabatan Penasihat Kerajaan-mu, habiskan 3.000 {gems} untuk menambah kapasitas pelatihan", ru:"Во время назначения Советником потратить 3 000 алмазов, чтобы увеличить вместимость тренировки", th:"ระหว่างช่วงตำแหน่งขุนนางที่ปรึกษาของคุณ ใช้{gems} 3,000 เพื่อเพิ่มความจุการฝึก", ar:"خلال فترة تعيينك مستشارًا نبيلًا، أنفق 3,000 من {gems} لزيادة سعة التدريب", es:"Durante tu turno de Noble asesor, gasta 3.000 {gems} para aumentar la capacidad de entrenamiento" },
    { en:"Train/promote troops to your highest tier — use {training} speedups", zh:"訓練／晉升士兵到你的最高階——使用{training}加速", ko:"최고 등급으로 병사 훈련/승급하기 — {training} 가속 사용", de:"Truppen auf deiner höchsten Stufe ausbilden/befördern — {training}-Beschleunigungen benutzen", fr:"Entraîner/promouvoir des troupes à votre niveau le plus élevé — utiliser les accélérateurs d'{training}", pt:"Treinar/promover tropas ao seu nível mais alto — usar aceleradores de {training}", tr:"En yüksek kademede asker eğit/terfi ettir — {training} hızlandırmalarını kullan", id:"Latih/promosikan pasukan ke tingkat tertinggimu — gunakan speedup {training}", ru:"Тренировать/повышать войска до самого высокого уровня — использовать ускорения тренировки", th:"ฝึก/เลื่อนขั้นทหารเป็นระดับสูงสุดของคุณ — ใช้ตัวเร่ง{training}", ar:"درّب/رقِّ القوات إلى أعلى مستوى لديك — استخدم مسرّعات {training}", es:"Entrena/asciende tropas a tu nivel más alto — usa aceleradores de {training}" },
    { en:"Use {governorCharm}s", zh:"使用{governorCharm}", ko:"{governorCharm} 사용하기", de:"{governorCharm}e benutzen", fr:"Utiliser les {governorCharm}", pt:"Usar {governorCharm}", tr:"{governorCharm} kullan", id:"Gunakan {governorCharm}", ru:"Использовать {governorCharm}", th:"ใช้{governorCharm}", ar:"استخدم {governorCharm}", es:"Usa los {governorCharm}" },
    { en:"{mithril}, {widget}s & {forgehammer}s also score today, but save them for Day 5 — focus on troops", zh:"{mithril}、{widget}和{forgehammer}今天也有積分，但請留到第 5 天——今天專心練兵", ko:"{mithril}, {widget}, {forgehammer}도 오늘 점수가 되지만 5일 차까지 남겨 두기 — 오늘은 병사에 집중", de:"{mithril}, {widget}e & {forgehammer} zählen heute auch, aber für Tag 5 aufheben — heute auf Truppen konzentrieren", fr:"Le {mithril}, les Composants et les Marteaux de Forge rapportent aussi des points aujourd'hui, mais gardez-les pour le Jour 5 — concentrez-vous sur les troupes", pt:"{mithril}, Ferramentas e Martelos de forja também pontuam hoje, mas guarde-os para o Dia 5 — foque nas tropas", tr:"{mithril}, {widget} ve {forgehammer} bugün de puan verir ama 5. gün için sakla — bugün askerlere odaklan", id:"{mithril}, {widget} & {forgehammer} juga memberi poin hari ini, tapi simpan untuk Hari ke-5 — fokus pada pasukan", ru:"Мифрил, поделки и кузнечные молоты сегодня тоже дают очки, но сохраните их для 5-го дня — сосредоточьтесь на войсках", th:"{mithril} {widget} และ{forgehammer}วันนี้ก็ได้คะแนน แต่เก็บไว้ใช้วันที่ 5 — วันนี้เน้นทหาร", ar:"{mithril} و{widget} و{forgehammer} تمنح نقاطًا اليوم أيضًا، لكن احتفظ بها لليوم 5 — ركّز على القوات", es:"El {mithril}, los Complementos y los Martillos de Forja también puntúan hoy, pero guárdalos para el Día 5 — céntrate en las tropas" },
    { booking:"pm", en:"Get ready for Day 5: apply for Chief Minister time slots for Day 5", zh:"準備第 5 天：申請第 5 天的總理大臣時段", ko:"5일 차 준비: 5일 차 총리대신 시간대 신청하기", de:"Vorbereitung auf Tag 5: Zeitfenster als Höchster Minister für Tag 5 beantragen", fr:"Préparer le Jour 5 : demander des créneaux de Premier Ministre pour le Jour 5", pt:"Preparar o Dia 5: pedir horários de Primeiro-ministro para o Dia 5", tr:"5. güne hazırlık: 5. gün için Başbakan zaman dilimlerine başvur", id:"Siapkan Hari ke-5: ajukan slot waktu Perdana Menteri untuk Hari ke-5", ru:"Подготовка ко дню 5: подать заявку на слоты Премьер-министра на день 5", th:"เตรียมวันที่ 5: สมัครช่วงเวลาอัครเสนาบดีของวันที่ 5", ar:"استعد لليوم 5: قدّم على فترات رئيس الوزراء لليوم 5", es:"Prepárate para el Día 5: solicita turnos de Ministro principal para el Día 5" },
    { en:"Get ready for Day 5: skip the 16:00 UTC {intel} and complete them after reset", zh:"準備第 5 天：跳過 UTC 16:00 的{intel}，換日後再完成", ko:"5일 차 준비: UTC 16:00 {intel}은 건너뛰고 리셋 후에 완료하기", de:"Vorbereitung auf Tag 5: die {intel} um 16:00 UTC auslassen und nach dem Reset abschließen", fr:"Préparer le Jour 5 : sauter les {intel} de 16:00 UTC et les terminer après la réinitialisation", pt:"Preparar o Dia 5: pular as {intel} das 16:00 UTC e concluí-las depois do reset", tr:"5. güne hazırlık: 16:00 UTC {intel} atla, sıfırlamadan sonra tamamla", id:"Siapkan Hari ke-5: lewati {intel} 16:00 UTC dan selesaikan setelah reset", ru:"Подготовка ко дню 5: пропустить {intel} в 16:00 UTC и выполнить их после сброса", th:"เตรียมวันที่ 5: ข้าม{intel}รอบ 16:00 UTC แล้วไปทำหลังรีเซ็ต", ar:"استعد لليوم 5: تخطَّ {intel} في 16:00 UTC وأكملها بعد إعادة الضبط", es:"Prepárate para el Día 5: sáltate las {intel} de las 16:00 UTC y complétalas tras el reinicio" },
    { en:"Day 5 scores {governorGear}, {construction}, {research}, {intel} & {pets} — save plenty for it", zh:"第 5 天計分：{governorGear}、{construction}、{research}、{intel}和{pets}——請多留一些", ko:"5일 차 점수 항목: {governorGear}, {construction}, {research}, {intel}, {pets} — 넉넉히 남겨 두기", de:"Tag 5 zählt {governorGear}, {construction}, {research}, {intel} & {pets} — viel dafür aufheben", fr:"Le Jour 5 compte : {governorGear}, {construction}, {research}, {intel} et {pets} — gardez-en beaucoup", pt:"O Dia 5 pontua: {governorGear}, {construction}, {research}, {intel} e {pets} — guarde bastante", tr:"5. gün puanları: {governorGear}, {construction}, {research}, {intel} ve {pets} — bolca sakla", id:"Hari ke-5 menghitung {governorGear}, {construction}, {research}, {intel} & {pets} — simpan banyak", ru:"5-й день засчитывает: {governorGear}, {construction}, {research}, {intel} и {pets} — сохраните побольше", th:"วันที่ 5 นับคะแนน: {governorGear} {construction} {research} {intel} และ{pets} — เก็บไว้เยอะๆ", ar:"اليوم 5 يحتسب: {governorGear} و{construction} و{research} و{intel} و{pets} — احتفظ بالكثير", es:"El Día 5 puntúa: {governorGear}, {construction}, {research}, {intel} y {pets} — guarda mucho" },
    { en:"Gather resources, and use {bison} twice today: activate it within 1 hour after reset, or before reset only if your troops are already at the gathering site", zh:"採集資源，今天用兩次{bison}：換日後 1 小時內啟用；或在換日前啟用，但只限部隊已經在採集點上的時候", ko:"자원 채집하기, 오늘 {bison} 두 번 쓰기: 리셋 후 1시간 안에 발동하거나, 부대가 이미 채집지에 있을 때만 리셋 전에 발동", de:"Ressourcen sammeln und {bison} heute zweimal nutzen: innerhalb von 1 Stunde nach dem Reset aktivieren, oder vor dem Reset nur, wenn deine Truppen schon auf dem Sammelfeld stehen", fr:"Collecter des ressources et utiliser le {bison} deux fois aujourd'hui : l'activer dans l'heure qui suit la réinitialisation, ou avant la réinitialisation seulement si vos troupes sont déjà sur le site de collecte", pt:"Coletar recursos e usar o {bison} duas vezes hoje: ativar até 1 hora depois do reset, ou antes do reset só se as tropas já estiverem no ponto de coleta", tr:"Kaynak topla ve bugün {bison}'u iki kez kullan: sıfırlamadan sonraki 1 saat içinde etkinleştir, ya da sıfırlamadan önce yalnızca askerlerin zaten toplama noktasındaysa", id:"Kumpulkan sumber daya, dan pakai {bison} dua kali hari ini: aktifkan dalam 1 jam setelah reset, atau sebelum reset hanya jika pasukanmu sudah berada di lokasi pengumpulan", ru:"Собирать ресурсы и дважды за день использовать навык питомца {bison}: активировать в течение 1 часа после сброса или до сброса — только если войска уже стоят на точке сбора", th:"เก็บทรัพยากร และใช้{bison}สองครั้งวันนี้: เปิดใช้ภายใน 1 ชั่วโมงหลังรีเซ็ต หรือก่อนรีเซ็ตเฉพาะเมื่อทัพอยู่ที่จุดเก็บทรัพยากรแล้ว", ar:"اجمع الموارد واستخدم {bison} مرتين اليوم: فعّله خلال ساعة واحدة بعد إعادة الضبط، أو قبل إعادة الضبط فقط إذا كانت قواتك موجودة في موقع الجمع", es:"Recolecta recursos y usa el {bison} dos veces hoy: actívalo en la primera hora tras el reinicio, o antes del reinicio solo si tus tropas ya están en el punto de recolección" },
  ],
  // Day 5 has its own list too
  day5Items: [
    { en:"Upgrade {governorGear} and {heroGear}, use {widget}s, {mithril} & {forgehammer}s", zh:"升級{governorGear}和{heroGear}，使用{widget}、{mithril}和{forgehammer}", ko:"{governorGear}와 {heroGear} 강화, {widget}·{mithril}·{forgehammer} 사용하기", de:"{governorGear} und {heroGear} verbessern, {widget}e, {mithril} & {forgehammer} benutzen", fr:"Améliorer l'{governorGear} et l'{heroGear}, utiliser les Composants, le {mithril} et les Marteaux de Forge", pt:"Melhorar {governorGear} e {heroGear}, usar Ferramentas, {mithril} e Martelos de forja", tr:"{governorGear} ve {heroGear} geliştir; {widget}, {mithril} ve {forgehammer} kullan", id:"Tingkatkan {governorGear} dan {heroGear}, gunakan {widget}, {mithril} & {forgehammer}", ru:"Улучшить снаряжение губернатора и героев, использовать поделки, мифрил и кузнечные молоты", th:"อัปเกรด{governorGear}และ{heroGear} ใช้{widget} {mithril} และ{forgehammer}", ar:"طوّر {governorGear} و{heroGear}، واستخدم {widget} و{mithril} و{forgehammer}", es:"Mejora el {governorGear} y el {heroGear}, usa Complementos, {mithril} y Martillos de Forja" },
    { en:"Chief Minister appointment + {grayWolf} buff + {governorOrder}: {doubleTime}, then spend {truegold} on construction", zh:"總理大臣任期＋{grayWolf}增益＋{governorOrder}：{doubleTime}，再把{truegold}用在建築上", ko:"총리대신 임명 + {grayWolf} 버프 + {governorOrder}: {doubleTime}, 그다음 {truegold}을 건설에 사용하기", de:"Ernennung als Höchster Minister + {grayWolf}-Buff + {governorOrder}: {doubleTime}, dann {truegold} für Bauten ausgeben", fr:"Nomination de Premier Ministre + bonus {grayWolf} + {governorOrder} : {doubleTime}, puis dépenser l'{truegold} en construction", pt:"Nomeação de Primeiro-ministro + bônus {grayWolf} + {governorOrder}: {doubleTime}, depois gastar {truegold} em construção", tr:"Başbakan ataması + {grayWolf} güçlendirmesi + {governorOrder}: {doubleTime}, sonra {truegold}ı inşaata harca", id:"Jabatan Perdana Menteri + buff {grayWolf} + {governorOrder}: {doubleTime}, lalu gunakan {truegold} untuk konstruksi", ru:"Назначение Премьер-министром + бафф {grayWolf} + {governorOrder}: {doubleTime}, затем потратить {truegold} на строительство", th:"ช่วงตำแหน่งอัครเสนาบดี + บัฟ{grayWolf} + {governorOrder}: {doubleTime} แล้วใช้{truegold}กับการสร้าง", ar:"تعيين رئيس الوزراء + تعزيز {grayWolf} + {governorOrder}: {doubleTime}، ثم أنفق {truegold} على البناء", es:"Turno de Ministro principal + bonus de {grayWolf} + {governorOrder}: {doubleTime}, luego gasta la {truegold} en construcción" },
    { en:"Speedups: {construction}, {training}, {research}", zh:"加速：{construction}、{training}、{research}", ko:"가속: {construction}, {training}, {research}", de:"Beschleunigungen: {construction}, {training}, {research}", fr:"Accélérateurs : {construction}, {training}, {research}", pt:"Aceleradores: {construction}, {training}, {research}", tr:"Hızlandırmalar: {construction}, {training}, {research}", id:"Speedup: {construction}, {training}, {research}", ru:"Ускорения: строительство, тренировка, исследование", th:"ตัวเร่ง: {construction} {training} {research}", ar:"المسرّعات: {construction} و{training} و{research}", es:"Aceleradores: {construction}, {training}, {research}" },
    { en:"Complete & claim all {intel}", zh:"完成並領取所有{intel}", ko:"모든 {intel} 완료 및 수령하기", de:"Alle {intel} abschließen und einsammeln", fr:"Terminer et récupérer toutes les {intel}", pt:"Concluir e coletar todas as {intel}", tr:"Tüm {intel} tamamla ve ödülleri al", id:"Selesaikan & klaim semua {intel}", ru:"Выполнить и забрать все {intel}", th:"ทำและกดรับ{intel}ทั้งหมด", ar:"أكمل جميع {intel} واستلم مكافآتها", es:"Completa y reclama todas las {intel}" },
    { en:"Get ready for Battle Day: check Discord & the website for the KvK agreement, where to teleport, and battle tips", zh:"準備戰爭階段：到 Discord 和網站看 KvK 協議、要傳送到哪裡、戰鬥技巧", ko:"전쟁 단계 준비: Discord와 사이트에서 KvK 협약, 이동 위치, 전투 팁 확인하기", de:"Vorbereitung auf den Kampftag: KvK-Abkommen, Teleport-Ziel und Kampftipps auf Discord & der Website nachlesen", fr:"Préparer le jour de combat : consulter Discord et le site pour l'accord KvK, où se téléporter et les conseils de combat", pt:"Preparar o dia de batalha: ver no Discord e no site o acordo do KvK, para onde teleportar e dicas de batalha", tr:"Savaş gününe hazırlık: KvK anlaşması, ışınlanma yeri ve savaş ipuçları için Discord'a ve siteye bak", id:"Siapkan Hari Pertempuran: cek Discord & situs untuk kesepakatan KvK, lokasi teleport, dan tips bertempur", ru:"Подготовка к дню битвы: посмотреть в Discord и на сайте соглашение KvK, куда телепортироваться и советы по бою", th:"เตรียมวันต่อสู้: ดูข้อตกลง KvK จุดเทเลพอร์ต และเคล็ดลับการรบใน Discord และเว็บไซต์", ar:"استعد ليوم المعركة: راجع ديسكورد والموقع لاتفاق KvK ومكان الانتقال ونصائح القتال", es:"Prepara el día de batalla: mira en Discord y la web el acuerdo del KvK, adónde teletransportarse y consejos de combate" },
    { en:"Have two 8-hour {shield}s ready — if you won't be online, and for the attack windows", zh:"準備好兩個 8 小時{shield}——不在線時用，攻擊時段也要用", ko:"8시간 {shield} 2개 준비하기 — 접속하지 않을 때와 공격 시간대에 사용", de:"Zwei 8-Stunden-{shield}e bereithalten – falls du offline bist, und für die Angriffsfenster", fr:"Avoir deux {shield}s de 8 heures prêts — si vous n'êtes pas en ligne, et pour les fenêtres d'attaque", pt:"Ter dois {shield}s de 8 horas prontos — se não for ficar online, e para as janelas de ataque", tr:"İki adet 8 saatlik {shield} hazır olsun — çevrimdışı olacaksan ve saldırı pencereleri için", id:"Siapkan dua {shield} 8 jam — kalau tidak online, dan untuk jendela serangan", ru:"Приготовить два 8-часовых щита — если не будете онлайн и на время окон атак", th:"เตรียม{shield} 8 ชั่วโมงไว้ 2 อัน — ใช้ตอนไม่ได้ออนไลน์ และช่วงเวลาโจมตี", ar:"جهّز درعين لمدة 8 ساعات — إن لم تكن متصلًا، ولفترات الهجوم", es:"Ten dos {shield}s de 8 horas listos: si no vas a estar conectado y para las ventanas de ataque" },
  ],
  day6Items: [
    { en:"Castle Battle 12:00–22:00 UTC — follow the rally calls in alliance chat", zh:"王城爭奪戰 UTC 12:00–22:00 — 跟著聯盟聊天室的集結指示行動", ko:"성 전투 UTC 12:00–22:00 — 연맹 채팅의 집결 지시를 따르기", de:"Schlosskampf 12:00–22:00 UTC – den Rally-Ansagen im Allianz-Chat folgen", fr:"Bataille du château 12:00–22:00 UTC — suivez les appels de ralliement dans le chat d'alliance", pt:"Batalha do Castelo 12:00–22:00 UTC — siga as chamadas de rally no chat da aliança", tr:"Kale Savaşı 12:00–22:00 UTC — ittifak sohbetindeki seferberlik çağrılarını takip et", id:"Pertempuran Kastil 12:00–22:00 UTC — ikuti panggilan reli di chat aliansi", ru:"Битва за замок 12:00–22:00 UTC — следите за призывами к рейдам в чате альянса", th:"ศึกชิงปราสาท 12:00–22:00 UTC — ทำตามคำสั่งระดมพลในแชทพันธมิตร", ar:"معركة القلعة 12:00–22:00 UTC — اتبع نداءات الحشد في دردشة التحالف", es:"Batalla del Castillo 12:00–22:00 UTC — sigue las llamadas de ataque en el chat de la alianza" },
    { en:"Exchange {rescueOrders} in alliance chat before the timer runs out", zh:"在計時結束前，到聯盟聊天室交換{rescueOrders}", ko:"타이머가 끝나기 전에 연맹 채팅에서 {rescueOrders} 교환하기", de:"{rescueOrders} im Allianz-Chat tauschen, bevor der Timer abläuft", fr:"Échangez les {rescueOrders} dans le chat d'alliance avant la fin du compte à rebours", pt:"Troque {rescueOrders} no chat da aliança antes de o tempo acabar", tr:"Süre bitmeden ittifak sohbetinde {rescueOrders} takası yap", id:"Tukar {rescueOrders} di chat aliansi sebelum waktunya habis", ru:"Обменяйтесь «{rescueOrders}» в чате альянса до конца таймера", th:"แลก{rescueOrders}ในแชทพันธมิตรก่อนหมดเวลา", ar:"تبادل {rescueOrders} في دردشة التحالف قبل انتهاء الوقت", es:"Intercambia {rescueOrders} en el chat de la alianza antes de que acabe el tiempo" },
  ],
};

(function () {
  const sched = EVENT_SCHEDULES.kvk;
  if (!sched) return;
  const DAY = 86400000, LAST_DAY = 6;
  const diff = Math.floor((Date.now() - sched.anchor) / DAY);
  if (diff < -1) return;
  const pos = ((diff % sched.periodDays) + sched.periodDays) % sched.periodDays;
  let dayNo, start;                                   // dayNo 0 = day before, 1..6 = KvK day
  if (diff === -1 || pos === sched.periodDays - 1) { dayNo = 0; start = sched.anchor + (diff + 1) * DAY; }
  else if (pos < LAST_DAY) { dayNo = pos + 1; start = sched.anchor + (diff - pos) * DAY; }
  else return;

  // items for today: [{ text(lang map or rendered string) }]
  function todaysItems() {
    const plainItem = (it) => ({ txt: rich(t(it)).replace(/<[^>]+>/g, "").replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"), booking: it.booking });
    if (dayNo === 0) return KVK_CHECK.dayBeforeItems.map(plainItem);
    if (dayNo >= 1 && dayNo <= 5) return KVK_CHECK["day" + dayNo + "Items"].map(plainItem);
    if (dayNo === LAST_DAY) return KVK_CHECK.day6Items.map(plainItem);
    const sec = GUIDES.kvk && (GUIDES.kvk.sections[currentLang] || GUIDES.kvk.sections.en);
    const tbl = sec && sec.blocks.find((b) => b.type === "checklist");
    if (!tbl) return [];
    const col = tbl.days.indexOf(dayNo);
    const plain = (x) => rich(x).replace(/<[^>]+>/g, "").replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();
    const out = [];
    for (const [icon, key] of [["✅", "bestDay"], ["⚠️", "setUp"]]) {
      tbl.rows.filter((r) => r.icons[col] === icon).forEach((r) => out.push({ txt: `${icon} ${term(key)}: ${plain(r.label)}` }));
    }
    return out;
  }
  const n = () => todaysItems().length;
  const KEY = "ks-kvk-check-" + new Date(start).toISOString().slice(0, 10) + "-d" + dayNo;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const store = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const dayTitle = () => dayNo === 0 ? t(KVK_CHECK.dayBefore) : dayNo === LAST_DAY ? t(KVK_CHECK.battle) : t(KVK_CHECK.prepN).replace("{n}", dayNo);
  const st = document.createElement("style");
  st.textContent = `
    .kvk-fab{position:fixed;right:14px;bottom:16px;z-index:900;display:flex;align-items:center;gap:6px;padding:10px 14px;border-radius:999px;border:2px solid var(--accent);background:var(--panel);color:var(--text);font-weight:700;font-size:14px;box-shadow:0 6px 18px var(--shadow);cursor:pointer}
    .kvk-fab .kvk-n{background:var(--accent);color:var(--accent-ink);border-radius:999px;padding:1px 8px;font-size:12px}
    .kvk-fab.todo::after{content:"";position:absolute;top:-3px;right:-3px;width:12px;height:12px;border-radius:50%;background:#e0352b;box-shadow:0 0 0 2px var(--panel);animation:kvkPulse 1.4s infinite}
    @keyframes kvkPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.35)}}
    .kvk-modal{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.55);display:grid;place-items:center;padding:16px}
    /* a long day list scrolls inside the box (2026-11-05: on a phone the bottom was cut off and couldn't be reached) */
    .kvk-box{width:100%;max-width:420px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;box-sizing:border-box;background:var(--panel);border:1px solid var(--rule);border-radius:14px;padding:18px;box-shadow:0 10px 30px var(--shadow)}
    .kvk-box h3{margin:0 0 4px}
    .kvk-box .kvk-sub{color:var(--text-muted);font-size:13px;margin-bottom:12px}
    .kvk-how{display:inline-block;margin-inline-start:6px;padding:1px 8px;border:1px dashed var(--accent);border-radius:999px;color:var(--accent);font-size:.8em;text-decoration:none;white-space:nowrap}
    .kvk-item{display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:10px;background:var(--panel-2);margin-bottom:8px;cursor:pointer;line-height:1.45}
    .kvk-item input{width:20px;height:20px;flex:none;margin-top:1px;accent-color:var(--accent)}
    .kvk-item.on span{text-decoration:line-through;opacity:.65}
    .kvk-row{display:flex;gap:8px;justify-content:space-between;align-items:center;margin-top:12px;flex-wrap:wrap}
    .kvk-row button{padding:8px 12px;border-radius:8px;border:1px solid var(--rule);background:var(--panel);color:var(--text);cursor:pointer;font-size:14px}
    .kvk-row button.go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:700}
  `;
  document.head.appendChild(st);

  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "kvk-fab";
  document.body.appendChild(fab);
  function paintFab() {
    const c = load().length, total = n();
    fab.classList.toggle("todo", c < total);
    fab.innerHTML = `📋 ${escapeHtml(dayTitle())} <span class="kvk-n">${c}/${total}</span>`;
  }
  paintFab();
  window.kvkRepaint = paintFab; // called by renderAll() so the button follows language changes

  fab.onclick = () => {
    const box = document.createElement("div");
    box.className = "kvk-modal";
    const before = Date.now() < start;
    const d = new Date(start).toLocaleDateString(HTML_LANG[currentLang] || "en", { month: "short", day: "numeric", timeZone: "UTC" });
    function paint() {
      const done = load();
      box.innerHTML = `<div class="kvk-box" dir="auto">
        <h3>📋 ${escapeHtml(dayTitle())}</h3>
        <div class="kvk-sub">${escapeHtml(before ? t(KVK_CHECK.starts).replace("{d}", d) : t(KVK_CHECK.live))} · ${escapeHtml(t(KVK_CHECK.note))}</div>
        ${todaysItems().map((it, i) => `<label class="kvk-item${done.includes(i) ? " on" : ""}"><input type="checkbox" data-i="${i}" ${done.includes(i) ? "checked" : ""}><span>${escapeHtml(it.txt)}${it.booking ? ` <a class="kvk-how" href="booking-guide.html?lang=${currentLang}#${it.booking}" target="_blank" rel="noopener">${escapeHtml(t(KVK_CHECK.howToBook))}</a>` : ""}</span></label>`).join("")}
        ${done.length >= n() ? `<div class="kvk-sub" style="margin:4px 0 0">${escapeHtml(t(KVK_CHECK.done))}</div>` : ""}
        <a class="kvk-how" style="display:inline-block;margin-top:8px" href="booking-guide.html?lang=${currentLang}" target="_blank" rel="noopener">${escapeHtml(t(KVK_BOOK_LINK))}</a>
        <div class="kvk-row"><button type="button" class="go" data-a="guide">👑 ${escapeHtml(t(KVK_CHECK.guide))}</button><button type="button" data-a="close">✕</button></div>
      </div>`;
    }
    paint();
    box.addEventListener("change", (e) => {
      const i = Number(e.target.dataset.i); if (Number.isNaN(i)) return;
      const done = new Set(load()); e.target.checked ? done.add(i) : done.delete(i);
      store([...done].sort()); paint(); paintFab();
    });
    box.addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a;
      if (e.target === box || a === "close") box.remove();
      if (a === "guide") { box.remove(); switchGuide("kvk"); window.scrollTo({ top: 0, behavior: "smooth" }); }
    });
    document.body.appendChild(box);
  };
})();
