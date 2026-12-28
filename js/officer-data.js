/* ===== Officer data encryption (used by the Roster / Watch / Post tabs) =====
   The officer data files (roster, watch, records, notes) are encrypted (AES-GCM) with one random
   DATA KEY. data/data-key.json holds that key, locked with the officer password — the same way
   data/post-key.json locks the GitHub key. So: officer password → data key → readable data.
   Files that are not encrypted yet (before setup) are read as they are. */
window.OfficerData = (() => {
  const KEY_FILE = "data/data-key.json";
  let key = null;

  const dec = (b64) => Uint8Array.from(atob(String(b64).replace(/\s/g, "")), (c) => c.charCodeAt(0));
  const enc = (bytes) => { let s = ""; const u = new Uint8Array(bytes); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };

  /* password → AES key (PBKDF2, 310k rounds ≈ 0.3–1 s on a phone). The result is remembered so the
     4 officer tabs don't each redo it: in memory always, and in sessionStorage (this browser tab only,
     gone when the tab closes) when the password itself is already saved in localStorage ("remember me"). */
  const keyMem = {};
  const remembered = () => { try { return !!(JSON.parse(localStorage.getItem("nxs-post-v1")) || {}).pw; } catch (e) { return false; } };
  async function pbkdf(pw, salt, iter, usages) {
    const saltBytes = typeof salt === "string" ? dec(salt) : salt;
    const idRaw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pw + "|" + enc(saltBytes) + "|" + iter));
    const id = "nxs-kc:" + enc(idRaw).slice(0, 22);
    if (!keyMem[id]) keyMem[id] = (async () => {     // one derivation even when two callers ask at the same time
      let bits = null;
      if (remembered()) { try { const v = sessionStorage.getItem(id); if (v) bits = dec(v); } catch (e) {} }
      if (!bits) {
        const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
        bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: saltBytes, iterations: iter, hash: "SHA-256" }, base, 256));
        if (remembered()) { try { sessionStorage.setItem(id, enc(bits)); } catch (e) {} }
      }
      return bits;
    })().catch((e) => { delete keyMem[id]; throw e; });
    const bits = await keyMem[id];
    return crypto.subtle.importKey("raw", bits, "AES-GCM", false, usages || ["encrypt", "decrypt"]);
  }
  const pwKey = (pw, salt, iter) => pbkdf(pw, salt, iter, ["encrypt", "decrypt"]);

  /* ---- per-tab memory (sessionStorage: this browser tab only, gone when it closes) ----
     Used only when the officer password is saved in this browser ("remember me"), so the
     4 officer tabs don't each download and decrypt the same things again. */
  const ss = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const ssSet = (k, v) => { if (!remembered()) return; try { sessionStorage.setItem(k, v); } catch (e) {} };

  /* key files (data-key.json, post-key.json): remembered per tab; fresh = true re-downloads
     (used after setup, and when a remembered copy no longer opens with the password) */
  async function keyBlob(file, fresh) {
    const k = "nxs-kb:" + file;
    if (!fresh) { const v = ss(k); if (v) { try { return JSON.parse(v); } catch (e) {} } }
    try {
      const r = await fetch(file + "?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return null;
      const b = await r.json(); ssSet(k, JSON.stringify(b)); return b;
    } catch (e) { return null; }
  }
  const PK_FILE = "data/post-key.json";
  // start both key files early, so they download while the page is still starting up
  let preDk = keyBlob(KEY_FILE), prePk = keyBlob(PK_FILE);
  const fetchKeyFile = () => keyBlob(KEY_FILE, true);          // always fresh (setup flows)
  const dataKeyBlob = () => keyBlob(KEY_FILE);                  // remembered per tab (AI chat's officer check)
  function postKey(fresh) {
    if (!fresh && prePk) { const p = prePk; prePk = null; return p; }
    return keyBlob(PK_FILE, fresh);
  }

  /* decrypted data files (roster, watch …): the remembered copy is returned at once and the
     newest is fetched behind it; onFresh(data) is called when the newest differs. */
  async function fetchJsonFast(url, onFresh) {
    const k = "nxs-dj:" + url, v = ss(k);
    const net = fetchJson(url).then((d) => { if (d != null) ssSet(k, JSON.stringify(d)); return d; });
    if (v) {
      let cached; try { cached = JSON.parse(v); } catch (e) {}
      if (cached !== undefined) {
        net.then((d) => { if (d != null && onFresh && JSON.stringify(d) !== v) onFresh(d); }).catch(() => {});
        return cached;
      }
    }
    return net;
  }
  const cacheGet = (name) => { const v = ss("nxs-dj:" + name); try { return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  const cacheSet = (name, obj) => ssSet("nxs-dj:" + name, JSON.stringify(obj));
  async function unwrap(blob, pw) {
    try {
      const k = await pwKey(pw, dec(blob.salt), blob.iter);
      return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: dec(blob.iv) }, k, dec(blob.data)));
    } catch (e) { return null; }
  }
  async function wrap(raw, pw) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iter = 310000;
    const k = await pwKey(pw, salt, iter);
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, raw);
    return { v: 1, iter, salt: enc(salt), iv: enc(iv), data: enc(data) };
  }

  /* unlock with the officer password; returns true when the data key is ready */
  async function unlock(pw) {
    if (!pw) return false;
    let blob = preDk ? await preDk : await keyBlob(KEY_FILE);
    preDk = null;
    let raw = blob && await unwrap(blob, pw);
    if (!raw) { blob = await keyBlob(KEY_FILE, true); raw = blob && await unwrap(blob, pw); }   // remembered copy outdated? → fresh
    if (!raw) return false;
    key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
    try { window.__nxsOfficerPw = pw; window.dispatchEvent(new Event("nxs-officer")); } catch (e) {}   // lets the AI chat unlock too
    return true;
  }

  /* 👁️ view-only officers: the Worker hands the data key itself (no password), and an admin page reads it out once to give it to the Worker */
  let rawB64 = null;
  async function unlockRaw(b64) { if (!b64) return false; key = await crypto.subtle.importKey("raw", dec(b64), "AES-GCM", false, ["decrypt"]); rawB64 = b64; return true; }
  async function rawKey() { if (rawB64) return rawB64; try { const blob = await keyBlob(KEY_FILE); const raw = blob && window.__nxsOfficerPw && await unwrap(blob, window.__nxsOfficerPw); return raw ? (rawB64 = enc(raw)) : null; } catch (e) { return null; } }

  /* gz: 1 = gzipped before encryption (the big files download 5–8× faster that way) */
  const canZip = typeof CompressionStream !== "undefined" && typeof DecompressionStream !== "undefined";
  const pipe = (bytes, stream) => new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer();
  async function open(obj) {
    if (!obj || !obj.enc) return obj;                 // not encrypted (yet)
    if (!key) throw new Error("locked");
    let pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: dec(obj.iv) }, key, dec(obj.data));
    if (obj.gz) pt = await pipe(pt, new DecompressionStream("gzip"));
    return JSON.parse(new TextDecoder().decode(pt));
  }
  async function seal(obj) {
    if (!key) return obj;                             // encryption not set up → keep as plain JSON
    const iv = crypto.getRandomValues(new Uint8Array(12));
    let pt = new TextEncoder().encode(JSON.stringify(obj));
    if (canZip) pt = await pipe(pt, new CompressionStream("gzip"));
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, pt);
    return { enc: 1, ...(canZip ? { gz: 1 } : {}), iv: enc(iv), data: enc(data) };
  }
  async function fetchJson(url) {
    const r = await fetch(url + "?t=" + Date.now(), { cache: "no-store" });
    if (!r.ok) return null;
    return open(await r.json());
  }

  return { KEY_FILE, unlock, unlockRaw, rawKey, open, seal, fetchJson, fetchJsonFast, cacheGet, cacheSet, fetchKeyFile, dataKeyBlob, postKey, unwrap, wrap, enc, pbkdf, ready: () => !!key };
})();

/* ===== Tab names at the top of the officer pages follow the page language (English / 中文 / Português) ===== */
(function () {
  const NAMES = {
    en: { cases: "📁 Member cases", cb: "🏰 Castle groups", ws: "🗂️ My workspace", move: "🐝 Hive", hunt: "🎯 Blacklist", research: "🔬 Research", attack: "🧾 Battle data", tr: "🧳 Transfer", growth: "🧭 Growth", hr: "🦸 Heroes", bearplan: "🐻 Bear analysis", vv: "🪓 Viking report", rg: "⚔️ Rally & Garrison", tb: "🦣 Terror rallies", ls: "🩹 Battle losses", ma: "🎓 Masters", gn: "📺 Guide notes", hx: "🧬 Heroes by gen", ms: "🧳 Migrant Score", bh: "🐻 Bear Hunt report", iv: "💎 Investment", ranking: "📊 Roster", post: "📢 Post", watch: "🕵️ Watchlist", events: "📅 Events", scout: "🔭 Scout", views: "📈 Views", map: "🗺️ Map", plan: "🚩 Territory", bt: "🐻 Bear calc", board: "💬 Board", attend: "📋 Attendance", perms: "👥 Officers" },
    zh: { cases: "📁 成員案件", cb: "🏰 城堡戰分組", ws: "🗂️ 我的工作區", move: "🐝 蜂巢", hunt: "🎯 黑名單", research: "🔬 研究報告", attack: "🧾 作戰資料", tr: "🧳 移民名單", growth: "🧭 發展方向", hr: "🦸 英雄", bearplan: "🐻 熊獵實測", vv: "🪓 維京研究", rg: "⚔️ 集結與駐防", tb: "🦣 巨獸集結", ls: "🩹 戰鬥與損兵", ma: "🎓 大師", gn: "📺 攻略補充", hx: "🧬 英雄跨代比較", ms: "🧳 遷城分數", bh: "🐻 狩獵巨熊研究", iv: "💎 投資效率", ranking: "📊 名冊", post: "📢 發布公告", watch: "🕵️ 觀察名單", events: "📅 活動排程", scout: "🔭 偵察", views: "📈 網站瀏覽", map: "🗺️ 王國地圖", plan: "🚩 領地規劃", bt: "🐻 巨熊編組", board: "💬 留言板", attend: "📋 出席", perms: "👥 幹部權限" },
    ko: { cases: "📁 멤버 사건", cb: "🏰 성 전투 조", ws: "🗂️ 내 작업 공간", move: "🐝 하이브", hunt: "🎯 블랙리스트", research: "🔬 연구 보고서", attack: "🧾 전투 데이터", tr: "🧳 이민 명단", growth: "🧭 육성", hr: "🦸 영웅", bearplan: "🐻 곰 사냥 분석", vv: "🪓 바이킹 연구", rg: "⚔️ 집결과 방어", tb: "🦣 괴수 집결", ls: "🩹 전투와 손실", ma: "🎓 거장", gn: "📺 공략 보충", hx: "🧬 세대별 영웅", ms: "🧳 이주 점수", bh: "🐻 자이언트 베어 사냥 연구", iv: "💎 투자 효율", ranking: "📊 명단", post: "📢 공지", watch: "🕵️ 감시 목록", events: "📅 이벤트", scout: "🔭 정찰", views: "📈 방문", map: "🗺️ 지도", plan: "🚩 영지 계획", bt: "🐻 곰 사냥 편성", board: "💬 게시판", attend: "📋 출석", perms: "👥 간부 권한" },
    ar: { cases: "📁 حالات الأعضاء", cb: "🏰 مجموعات القلعة", ws: "🗂️ مساحتي", move: "🐝 الخلية", hunt: "🎯 القائمة السوداء", research: "🔬 تقارير البحث", attack: "🧾 بيانات المعركة", tr: "🧳 قائمة النقل", growth: "🧭 التطوير", hr: "🦸 الأبطال", bearplan: "🐻 تحليل الدب", vv: "🪓 دراسة الفايكنغ", rg: "⚔️ الحشد والحامية", tb: "🦣 حشود الوحوش العملاقة", ls: "🩹 خسائر المعارك", ma: "🎓 المتخصصون", gn: "📺 ملاحظات الأدلة", hx: "🧬 الأبطال عبر الأجيال", ms: "🧳 نقاط الهجرة", bh: "🐻 دراسة صيد الدببة", iv: "💎 كفاءة الاستثمار", ranking: "📊 قائمة الأعضاء", post: "📢 الإعلانات", watch: "🕵️ قائمة المراقبة", events: "📅 الفعاليات", scout: "🔭 الاستطلاع", views: "📈 الزيارات", map: "🗺️ الخريطة", plan: "🚩 الأراضي", bt: "🐻 حاسبة الدب", board: "💬 لوحة النقاش", attend: "📋 الحضور", perms: "👥 الضباط" },
    pt: { cases: "📁 Casos de membros", cb: "🏰 Grupos do Castelo", ws: "🗂️ Meu espaço", move: "🐝 Colmeia", hunt: "🎯 Lista negra", research: "🔬 Pesquisas", attack: "🧾 Dados de batalha", tr: "🧳 Transferência", growth: "🧭 Crescimento", hr: "🦸 Heróis", bearplan: "🐻 Análise do Urso", vv: "🪓 Estudo Viking", rg: "⚔️ Rally e Guarnição", tb: "🦣 Rallies de Terror", ls: "🩹 Perdas em batalha", ma: "🎓 Mestres", gn: "📺 Notas de guias", hx: "🧬 Heróis por geração", ms: "🧳 Pontuação de Migração", bh: "🐻 Estudo da Caça ao Urso", iv: "💎 Eficiência de Investimento", ranking: "📊 Lista de membros", post: "📢 Anúncios", watch: "🕵️ Lista de vigilância", events: "📅 Eventos", scout: "🔭 Reconhecimento", views: "📈 Visitas", map: "🗺️ Mapa", plan: "🚩 Território", bt: "🐻 Calc. do Urso", board: "💬 Mural", attend: "📋 Presença", perms: "👥 Oficiais" },
  };
  function apply() {
    const l = document.documentElement.lang || "";
    const n = NAMES[l.slice(0, 2)] || NAMES.en;
    document.querySelectorAll(".tabs a[data-tab]").forEach((a) => { if (n[a.dataset.tab]) a.textContent = n[a.dataset.tab]; });
    document.querySelectorAll(".tabs a[data-group]").forEach((a) => { if (n[a.dataset.group]) a.textContent = n[a.dataset.group]; });
  }
  // each page sets <html lang> when it shows its texts (and again when the language button is used)
  new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply); else apply();
})();
