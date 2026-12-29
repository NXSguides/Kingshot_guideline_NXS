/* NXS officer page — map tab (loaded by officer-x7k2p9.html; registers OFFICER_PAGES.map) */
/* ===== Map tab: Kingdom #2189 buildings (data/kingdom-map.js). Map labels and building names stay in English. ===== */
(function () {
const $ = (id) => document.getElementById(id);
const esc = OFFICER.util.esc;
let lang = OFFICER.lang, G, TY = {}, B = [], BY = {}, SEL = null, Z = 1;
const hidden = new Set();
const T = (k) => { const v = G.ui[k]; return Array.isArray(v) ? v.map((x) => x[lang] || x.en) : (v[lang] || v.en); };
/* Chinese names = the in-game 據點爭奪 screen; every other language uses the English names */
const ZH = () => lang === "en" ? null : G[lang] || null;   // localized building names (zh / pt / ar)
const typeName = (k) => ZH() ? ZH().types[k][0] : TY[k].n;
const buffName = (k) => ZH() ? ZH().types[k][1] : TY[k].b;
const castleName = () => ZH() ? ZH().castle : "King's Castle";
const hqName = (b) => b && b.n === 2 ? (ZH() && ZH().hq2 || "Badland HQ") : ZH() ? ZH().hq : "Plains HQ";   // our two HQs: Plains (1) and Badland (2)
const nm = (b) => b.kind === "outpost" ? typeName(b.t) : b.kind === "castle" ? castleName() : b.kind === "hq" ? hqName(b)
  : ZH() ? ZH()[b.kind].replace("{n}", b.n) : (b.kind === "fortress" ? "Fortress " : "Sanctuary ") + b.n;

/* screen right = X−Y, up = X+Y — same direction as the in-game World map */
const W = 1320, CX = W / 2, CY = 450, KX = .55, KY = .355;
const P = (x, y) => [CX + (x - y) * KX, CY - ((x + y) - 1200) * KY];
const pts = (c) => c.map(([x, y]) => P(x, y).map((v) => v.toFixed(1)).join(",")).join(" ");

function build() {
  G.types.forEach(([k, n, b, c]) => TY[k] = { n, b, c });
  B.push({ id: "k", kind: "castle", name: "King's Castle", x: G.castle[0], y: G.castle[1] });
  (G.hq || []).forEach(([x, y], i) => B.push({ id: "h" + i, kind: "hq", n: i + 1, name: i ? "Badland HQ" : "Plains HQ", x, y }));   // our [NXS] alliance HQ
  G.fortress.forEach(([x, y], i) => B.push({ id: "f" + (i + 1), kind: "fortress", name: "Fortress " + (i + 1), short: "F" + (i + 1), n: i + 1, x, y }));
  G.sanctuary.forEach(([x, y], i) => B.push({ id: "s" + (i + 1), kind: "sanctuary", name: "Sanctuary " + (i + 1), short: "S" + (i + 1), n: i + 1, x, y }));
  G.outposts.forEach(([t, lv, x, y], i) => B.push({ id: "o" + i, kind: "outpost", t, lv, x, y, name: TY[t].n, buff: G.buff[t][lv] }));
  B.forEach((b) => BY[b.id] = b);
}
function drawMap() {
  const s = [];
  s.push(`<polygon points="${pts([[0, 0], [1200, 0], [1200, 1200], [0, 1200]])}" fill="#567d33" stroke="#3a5a20" stroke-width="3"/>`);
  s.push(`<polygon points="${pts([[200, 200], [1000, 200], [1000, 1000], [200, 1000]])}" fill="#628c3b" stroke="rgba(255,255,255,.2)" stroke-width="2" stroke-dasharray="8 8"/>`);
  s.push(`<polygon points="${pts([[320, 320], [880, 320], [880, 880], [320, 880]])}" fill="#6f9a45" stroke="rgba(255,255,255,.2)" stroke-width="2" stroke-dasharray="8 8"/>`);
  /* 🛰️ territory picture: the in-game map stitched from officers' screenshots (2026-10-15), lined up on the 4 Fortresses */
  if (terrOn) s.push(`<image id="km_terr" href="${TERR.src}" xlink:href="${TERR.src}" width="4000" height="2850" preserveAspectRatio="none" transform="matrix(${TERR.m})" opacity=".95"${terrOn ? "" : ' style="display:none"'}/>`);
  for (const b of B) {
    const [X, Y] = P(b.x, b.y);
    const g = `<g class="mk" style="transform-origin:${X}px ${Y}px" data-id="${b.id}" data-t="${b.kind === "outpost" ? b.t : b.kind === "hq" ? "hq" : "ruins"}" tabindex="0" role="button" aria-label="${esc(b.name)} X${b.x} Y${b.y}">`;
    if (b.kind === "outpost") s.push(`${g}<rect x="${X - 12}" y="${Y - 12}" width="24" height="24" rx="6" fill="${TY[b.t].c}" stroke="#fff" stroke-width="2.5"/><text x="${X}" y="${Y + 5}" text-anchor="middle" font-family="Arial" font-size="14" font-weight="700" fill="#fff">${b.lv}</text></g>`);
    else if (b.kind === "sanctuary") s.push(`${g}<circle cx="${X}" cy="${Y}" r="15" fill="#eef2f6" stroke="#2a3340" stroke-width="2.5"/><text x="${X}" y="${Y + 5}" text-anchor="middle" font-family="Arial" font-size="14" font-weight="800" fill="#2a3340">${b.n}</text><text class="lbl" x="${X}" y="${Y - 21}" text-anchor="middle" font-size="13">${b.short}</text></g>`);
    else if (b.kind === "fortress") s.push(`${g}<rect x="${X - 16}" y="${Y - 16}" width="32" height="32" rx="5" transform="rotate(45 ${X} ${Y})" fill="#7a4a24" stroke="#fff" stroke-width="2.5"/><text x="${X}" y="${Y + 5}" text-anchor="middle" font-family="Arial" font-size="15" font-weight="800" fill="#fff">${b.n}</text><text class="lbl" x="${X}" y="${Y - 26}" text-anchor="middle" font-size="14">${b.short}</text></g>`);
    else if (b.kind === "hq") s.push(`${g}<path d="M${X - 15} ${Y - 14}h30v16c0 9-8 14-15 17c-7-3-15-8-15-17z" fill="#2b6cc4" stroke="#fff" stroke-width="2.5"/><text x="${X}" y="${Y + 5}" text-anchor="middle" font-family="Arial" font-size="11" font-weight="800" fill="#fff">HQ</text><text class="lbl km-hqLbl" data-n="${b.n}" x="${X}" y="${Y - 22}" text-anchor="middle" font-size="13">[NXS] ${esc(hqName(b))}</text></g>`);
    else s.push(`${g}<circle cx="${X}" cy="${Y}" r="26" fill="#f2c33d" stroke="#fff" stroke-width="3"/><text x="${X}" y="${Y + 9}" text-anchor="middle" font-size="25">👑</text><text class="lbl" id="km_castleLbl" x="${X}" y="${Y + 46}" text-anchor="middle" font-size="16">King's Castle</text></g>`);
  }
  s.push(`<image id="km_obst" width="${FN}" height="${FN}" preserveAspectRatio="none" transform="matrix(${KX} ${-KY} ${-KX} ${-KY} ${CX} ${CY + 1200 * KY})" style="display:none;image-rendering:pixelated;pointer-events:none"/>`);
  s.push(`<g id="km_zoneG" style="pointer-events:none"></g><g id="km_resG" style="pointer-events:none"></g><g id="km_otG" style="pointer-events:none"></g><g id="km_subG" style="pointer-events:none"></g><g id="km_farmG" style="pointer-events:none"></g><g id="km_acG" style="pointer-events:none"></g><g id="km_exG" style="pointer-events:none"></g><g id="km_ownG" style="pointer-events:none"></g><g id="km_hdlG" style="pointer-events:none"></g><g id="km_planG" style="pointer-events:none"></g><g id="km_flagG" style="pointer-events:none"></g><g id="km_optG" style="pointer-events:none"></g><g id="km_cleanG" style="pointer-events:none"></g><g id="km_sel"></g>`);
  $("km_svg").innerHTML = s.join("") + `<g id="km_topG" style="pointer-events:none"></g>`;   // km_topG = labels that must never be covered (drawn last)
  { const svg = $("km_svg"), top = $("km_topG"); svg.querySelectorAll(".mk").forEach((m) => { if (/^h\d/.test(m.dataset.id || "")) svg.insertBefore(m, top); }); }   // our HQ shield and its name sit above the banners (Sherry 2026-11-14: they were covered)
  $("km_svg").querySelectorAll(".mk").forEach((m) => {
    m.addEventListener("click", (e) => { if (!mkFar(e, m)) select(m.dataset.id, false); });
    m.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(m.dataset.id, false); } });
  });
}
let planOnly = false;
const TERR = { src: "data/territory-2189.webp?v=20",   /* bump ?v= when the picture changes (images are cached first by sw.js) */ m: "0.336526 -0.001286 -0.000211 0.305687 -12.768 21.275", date: "2026-10-15" };
const TT = { zh: ["🛰️ 領地圖", "領地圖：幹部截圖拼成，同色塊 = 同一個聯盟的領地（{d} 截圖）。"],
  en: ["🛰️ Territory", "Territory: stitched from officers' screenshots; same colour = same alliance ({d})."],
  pt: ["🛰️ Território", "Território: montado com capturas dos oficiais; mesma cor = mesma aliança ({d})."],
  ko: ["🛰️ 영토", "영토: 간부 스크린샷을 이어 붙임, 같은 색 = 같은 연맹 ({d})."],
  ar: ["🛰️ الأراضي", "الأراضي: مجمّعة من لقطات الضباط؛ اللون نفسه = التحالف نفسه ({d})."] };
const tt = (i) => (TT[lang] || TT.en)[i].replace("{d}", TERR.date);
let terrOn = false;   // the territory picture is retired (Sherry 2026-11-14: it is old and other alliances aren't kept up to date) — territory now comes from the banners on the map only
function setTerr(on) {
  terrOn = on; try { localStorage.setItem("km-terr", on ? "1" : "0"); } catch (e) {}
  const im = $("km_terr"); if (im) im.style.display = on ? "" : "none";
  $("km_svg").classList.toggle("terr", on); renderLayers();
}
const applyHidden = () => {
  const off = new Set();
  $("km_svg").querySelectorAll(".mk").forEach((m) => { const b = BY[m.dataset.id];
    const o = m.dataset.id !== SEL && (hidden.has(m.dataset.t) || (planOnly && b.kind === "outpost" && !st(b))); m.classList.toggle("off", o); if (o) off.add(m.dataset.id); });
  // the plan rings and ★ tags of a filtered-out building go away with it
  $("km_svg").querySelectorAll(".pl-mk").forEach((r) => r.classList.toggle("off", off.has(r.dataset.id)));
};

/* zoom: 100% wide at 1; phones start zoomed in so the level numbers are readable */
/* ax, ay = the point (inside the map box) that stays put — the mouse when zooming with the wheel, else the middle */
function setZoom(z, keep, ax, ay) {
  const box = $("km_box"), svg = $("km_svg"), old = svg.clientWidth || 1;
  if (ax == null) { ax = box.clientWidth / 2; ay = box.clientHeight / 2; }
  const cx = box.scrollLeft + ax, cy = box.scrollTop + ay;
  Z = Math.max(1, Math.min(24, z)); svg.style.width = (Z * 100) + "%";
  svg.style.setProperty("--mk", Z > 4 ? (4 / Z).toFixed(3) : 1);   // past ×4 the buildings stop growing, so tiles (🚩 banner plan) stay visible
  const k = svg.clientWidth / old;
  if (keep !== false) { box.scrollLeft = cx * k - ax; box.scrollTop = cy * k - ay; }
}
/* computer: mouse wheel (or trackpad pinch) zooms where the mouse is; drag with the mouse to move around */
function mouseControls() {
  const box = $("km_box");
  box.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = box.getBoundingClientRect(), d = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
    setZoom(Z * Math.exp(-d * (e.ctrlKey ? 0.01 : 0.0018)), true, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  let drag = null, moved = false;
  box.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop }; moved = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true; box.classList.add("dragging");
    box.scrollLeft = drag.l - dx; box.scrollTop = drag.t - dy;
  });
  window.addEventListener("pointerup", () => { drag = null; box.classList.remove("dragging"); });
  // a drag that ends on a marker must not also select it
  box.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  touchControls(box);
}
/* phone: one finger scrolls the box (the browser does that); two fingers pinch to zoom around the point between them and move the map */
function touchControls(box) {
  let pinch = null;
  const mid = (t) => { const r = box.getBoundingClientRect(); return { x: (t[0].clientX + t[1].clientX) / 2 - r.left, y: (t[0].clientY + t[1].clientY) / 2 - r.top, d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) }; };
  box.addEventListener("touchstart", (e) => { if (e.touches.length === 2) { const m = mid(e.touches); pinch = { z: Z, d: m.d, x: m.x, y: m.y }; } }, { passive: true });
  box.addEventListener("touchmove", (e) => {
    if (!pinch || e.touches.length !== 2) return;
    e.preventDefault();
    const m = mid(e.touches);
    setZoom(pinch.z * m.d / pinch.d, true, m.x, m.y);           // zoom so the point between the fingers stays put…
    box.scrollLeft -= m.x - pinch.x; box.scrollTop -= m.y - pinch.y;   // …then follow the fingers
    pinch.x = m.x; pinch.y = m.y;
  }, { passive: false });
  const end = (e) => { if (e.touches.length < 2) pinch = null; };
  box.addEventListener("touchend", end); box.addEventListener("touchcancel", end);
}
function centerOn(b, smooth) {
  const box = $("km_box"), [X, Y] = P(b.x, b.y), s = $("km_svg").clientWidth / W;
  box.scrollTo({ left: X * s - box.clientWidth / 2, top: Y * s - box.clientHeight / 2, behavior: smooth ? "smooth" : "auto" });
}

function select(id, fromList) {
  FSEL = null; if (ROUTE && ROUTE.id !== id) { ROUTE = null; drawFlags(); }
  SEL = id; const b = BY[id], [X, Y] = P(b.x, b.y);
  const r = b.kind === "castle" ? 34 : b.kind === "fortress" ? 28 : b.kind === "sanctuary" ? 22 : 20;
  $("km_sel").innerHTML = `<circle class="sel-ring" style="transform-origin:${X}px ${Y}px" cx="${X}" cy="${Y}" r="${r}"/>`
    + (b.kind === "outpost" ? (([x0, y0, x1, y1]) => `<polygon points="${pts([[x0, y0], [x1 + 1, y0], [x1 + 1, y1 + 1], [x0, y1 + 1]])}" fill="none" stroke="#fff" stroke-width=".6" stroke-dasharray="1.5 1" style="pointer-events:none"/>`)(opSq(b)) : "");
  applyHidden(); renderInfo();
  document.querySelectorAll("#pg-map .chip").forEach((c) => c.classList.toggle("on", c.dataset.id === id));
  if (fromList) {
    const top = document.querySelector("#km_block .km-card").getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * .5) window.scrollTo({ top: scrollY + top - 12, behavior: "smooth" });
  }
  centerOn(b, true);
}
const ME = () => OFFICER.can("map", "edit");
/* 🚩 Territory tab (2026-11-14): the same map block is moved between the two pages. 🗺️ Map = look only (no planned banners, no Academy, no resource layers,
   unless the plan is published with PLAN.pub); 🚩 Territory = all banner planning. PE = may change the banner plan (only on the 🚩 page). */
let PMODE = false;
const PE = () => PMODE && OFFICER.can("plan", "edit");
const SHOWP = () => PMODE || !!(PLAN && PLAN.pub);   // read-only officers can look at the plan but not change it
function renderInfo() {
  const b = SEL && BY[SEL];
  if (!b) { $("km_info").innerHTML = `<span class="muted">${esc(T("pick"))}</span>`; return; }
  const sw = b.kind === "outpost" ? `<span class="sw" style="background:${TY[b.t].c}"></span>` : "";
  const what = b.kind === "outpost" ? `Lv.${b.lv} · ${esc(buffName(b.t))} +${b.buff}%` : b.kind === "castle" ? "" : b.kind === "hq" ? "[NXS]" : esc(T("noBuff"));
  $("km_info").innerHTML = `${sw}<b>${esc(nm(b))}</b>${what ? `<span class="muted">${what}</span>` : ""}<span class="co">X:${b.x} Y:${b.y}</span><button type="button" class="btn" id="km_cp">${esc(T("copy"))}</button>` +
    (PLANNABLE(b) && ME() ? `<div class="km-st" style="flex-basis:100%">${(isOp(b) ? [["target", "target"], ["held", "held"], ["vuln", "vuln"], ["", "clear"]] : [["target", "target"], ["held", "heldR"], ["", "clear"]]).map(([v, k]) => `<button type="button" data-v="${v}" class="${(eff(b) === v && v) || (v === "target" && eff(b) === "reach" && handT(b)) ? "on" : ""}">${esc(pt(k))}</button>`).join("")}</div>` : "") +
    (b.kind === "outpost" && (EXB || OTB) ? (() => { const c = contesters(b); return `<div class="km-tm" style="flex-basis:100%">${c.length ? `${esc(ft("cont"))} <b>${c.map((n) => `<span style="color:${n === "NXS" ? "#2b6cc4" : n === fTag() ? "#2e9e4f" : n === SUB_TAG ? "#8d9560" : otCol(n)}">■</span> ${esc(n)}`).join("、")}</b>` : esc(ft("contNone"))}</div>`; })() : "") +
    (isOp(b) && st(b) === "conflict" ? `<div class="km-tm" style="flex-basis:100%;color:#c0473a">⚠️ ${esc(pt("conflictAuto"))}</div>` : "");
  if (isOp(b) && liveOk(LIVE) && LIVE.o[pk(b)]) { const v = LIVE.o[pk(b)], end = (v[2] || 0) * 1000, lt = (k) => (OPL_T[lang] || OPL_T.en)[k];
    const stT = v[0] === "protected" ? pt("toP") : v[0] === "vulnerable" ? pt("toV") : v[0] === "capturing" ? lt("cap") : "";
    $("km_info").insertAdjacentHTML("beforeend", `<div class="km-tm" style="flex-basis:100%">🎮 ${v[1] ? `<b>[${esc(v[1])}]</b> ${esc(v[3] || "")}` : esc(lt("none"))}${stT ? " · " + esc(stT) : ""}${end > Date.now() ? ` · ⏱ <b>${esc(left(end - Date.now()))}</b> <span class="muted">（${esc(swAt(end))}）</span>` : ""}<div class="muted" style="font-size:12px">${esc(lt("read").replace("{t}", String(LIVE.checked || LIVE.at).slice(5, 16).replace("T", " ")))}</div></div>`); }
  const s = eff(b);
  if (isOp(b) && (s === "held" || s === "vuln")) {
    const n = nextSw(b);
    $("km_info").insertAdjacentHTML("beforeend", `<div class="km-tm" style="flex-basis:100%">
      <div>${n ? `⏱ <b>${esc(left(n - Date.now()))}</b> → ${esc(pt(s === "held" ? "toV" : "toP"))} <span class="muted">（${esc(swAt(n))}）</span>` : `<span class="muted">${esc(pt("noT"))}</span>`}</div>
      ${ME() ? `<div class="km-tmin"><span class="muted" style="flex-basis:100%">${esc(pt(s === "held" ? "leftP" : "leftV"))}</span>
        <input id="tm_d" type="number" min="0" max="9" inputmode="numeric">${esc(pt("dd"))}<input id="tm_h" type="number" min="0" max="23" inputmode="numeric">${esc(pt("hh"))}<input id="tm_m" type="number" min="0" max="59" inputmode="numeric">${esc(pt("mm"))}
        <button type="button" class="btn" id="tm_set">${esc(pt("setT"))}</button>${n ? `<button type="button" class="btn" id="tm_clr">${esc(pt("clrT"))}</button>` : ""}</div>` : ""}</div>`);
    if ($("tm_set")) $("tm_set").onclick = () => {
      const v = (id) => Math.max(0, parseInt($(id).value, 10) || 0), ms = ((v("tm_d") * 24 + v("tm_h")) * 60 + v("tm_m")) * 6e4;
      if (!ms) return;
      OW().o[pk(b)] = s; OW().t[pk(b)] = Date.now() + ms; tmSync(b); planMsg = ""; refreshPlan();
    };
    if ($("tm_clr")) $("tm_clr").onclick = () => { OW().o[pk(b)] = s; delete OW().t[pk(b)]; tmSync(b); planMsg = ""; refreshPlan(); };
  }
  else if (isOp(b) && (s === "target" || s === "reach")) {
    const g = tgSw(b);
    if (g || ME()) $("km_info").insertAdjacentHTML("beforeend", `<div class="km-tm" style="flex-basis:100%">
      ${g ? `<div>${g.v ? `<b>${esc(pt("tgNow"))}</b> · ` : ""}⏱ <b>${esc(left(g.n - Date.now()))}</b> → ${esc(pt(g.v ? "toP" : "toV"))} <span class="muted">（${esc(swAt(g.n))}）</span></div>${g.est ? `<div class="muted" style="font-size:12px">${esc(pt("tgEst"))}</div>` : ""}` : ""}
      ${ME() ? `<div class="km-tmin"><span class="muted" style="flex-basis:100%">${esc(pt("tgLeft"))}</span>
        <input id="tm_d" type="number" min="0" max="9" inputmode="numeric">${esc(pt("dd"))}<input id="tm_h" type="number" min="0" max="23" inputmode="numeric">${esc(pt("hh"))}<input id="tm_m" type="number" min="0" max="59" inputmode="numeric">${esc(pt("mm"))}
        <button type="button" class="btn" id="tm_set">${esc(pt("setT"))}</button>${g ? `<button type="button" class="btn" id="tm_clr">${esc(pt("clrT"))}</button>` : ""}</div>` : ""}</div>`);
    if ($("tm_set")) $("tm_set").onclick = () => {
      const v = (id) => Math.max(0, parseInt($(id).value, 10) || 0), ms = ((v("tm_d") * 24 + v("tm_h")) * 60 + v("tm_m")) * 6e4;
      if (!ms) return;
      OW().t[pk(b)] = Date.now() + ms; tmSync(b); planMsg = ""; refreshPlan();
    };
    if ($("tm_clr")) $("tm_clr").onclick = () => { delete OW().t[pk(b)]; tmSync(b); planMsg = ""; refreshPlan(); };
  }
  else if (isOp(b) && ME()) $("km_info").insertAdjacentHTML("beforeend", `<div class="km-tm muted" style="flex-basis:100%">⏱ ${esc(pt("tmHint"))}</div>`);
  if (PRIOABLE(b) && !ME()) {
    const sp = SP(b);
    if (sp.p || sp.r || sp.n) $("km_info").insertAdjacentHTML("beforeend", `<div class="km-pr" style="flex-basis:100%"><div class="km-prh"><b>${esc(pt("prio"))}</b><span>${sp.p ? "★" + sp.p : esc(pt("prioNone"))}</span></div>${sp.r ? `<div class="muted" style="font-size:12.5px">${esc(pt("rewards"))}: ${esc(sp.r)}</div>` : ""}${sp.n ? `<div class="muted" style="font-size:12.5px">${esc(pt("note"))}: ${esc(sp.n)}</div>` : ""}</div>`);
  }
  else if (PRIOABLE(b)) {
    const sp = SP(b), d = hqDist(b), max = B.filter(PRIOABLE).length;
    $("km_info").insertAdjacentHTML("beforeend", `<div class="km-pr" style="flex-basis:100%">
      <div class="km-prh"><b>${esc(pt("prio"))}</b>${d != null ? `<span class="muted">📏 ${esc(pt("dist").replace("{n}", d))}</span>` : ""}</div>
      <div class="km-prn">${Array.from({ length: max }, (_, i) => `<button type="button" data-p="${i + 1}" class="${sp.p === i + 1 ? "on" : ""}">${i + 1}</button>`).join("")}<button type="button" data-p="" class="${sp.p ? "" : "on"}">${esc(pt("prioNone"))}</button></div>
      <label class="km-prf">${esc(pt("rewards"))}<textarea id="sp_r" rows="2" maxlength="300" placeholder="${esc(pt("rewardsPh"))}">${esc(sp.r || "")}</textarea></label>
      <label class="km-prf">${esc(pt("note"))}<input id="sp_n" maxlength="120" placeholder="${esc(pt("notePh"))}" value="${esc(sp.n || "")}"></label>
      ${gmList().includes(b) ? `<div class="km-prf" id="sp_gmL">${esc(pt("gmHere").replace("{d}", new Date(gmDay()).toISOString().slice(5, 10)))}${gmPick(b.id)}</div>` : ""}</div>`);
    gmPickWire();   // same time as in 📋 the plan's 📣 card (Sherry 2026-11-26: she looked for it here, on the Sanctuary itself)
    $("km_info").querySelectorAll(".km-prn button").forEach((x) => x.onclick = () => { setSP(b, "p", x.dataset.p ? +x.dataset.p : ""); refreshPlan(); });
    const save = (id, k) => { const el = $(id); el.onchange = () => { setSP(b, k, el.value.trim()); drawPlan(); renderList(); renderPlan(); }; };
    save("sp_r", "r"); save("sp_n", "n");
  }
  const spR = specialOf(b);
  if (spR) $("km_info").insertAdjacentHTML("beforeend", `<div class="km-tm" style="flex-basis:100%">🎁 ${esc(rt("special"))}: <b>${esc(iName(spR[0]))} ×${spR[1] ?? "?"}</b></div>`);
  $("km_info").querySelectorAll(".km-st button").forEach((x) => x.onclick = () => setStatus(b.id, x.dataset.v));
  if (PMODE) { const cp = $("km_cp"); while (cp.nextSibling) cp.nextSibling.remove(); }
  if (isOp(b) && (eff(b) === "reach" || eff(b) === "target")) $("km_info").insertAdjacentHTML("beforeend", `<div class="km-tm" style="flex-basis:100%">${esc(rc(eff(b) === "reach" ? "reachN" : "tgN"))}</div>`);
  if (PMODE && isOp(b) && PWHO !== "o" && PE()) routeBox(b);   // 🧭 the banners still missing to reach this Outpost   // 🚩 Territory: only what the building is — its status, timer, priority and rewards are set on 🗺️ Map
  $("km_cp").onclick = () => {
    const done = () => { const c = $("km_cp"); if (c) { c.textContent = T("copied"); setTimeout(() => { if ($("km_cp")) $("km_cp").textContent = T("copy"); }, 1500); } };
    try { navigator.clipboard.writeText(`X:${b.x} Y:${b.y}`).then(done, () => {}); } catch (e) {}
  };
}
const chip = (b) => `<button type="button" class="chip${b.id === SEL ? " on" : ""}" data-id="${b.id}">${PRIOABLE(b) && SP(b).p ? `<span class="km-prb sm">${SP(b).p}</span>` : ""}${st(b) ? `<span class="st">${st(b) === "held" ? "✅" : st(b) === "vuln" ? "⚔️" : st(b) === "conflict" ? "⚠️" : "🎯"}</span>` : ""}${b.short ? b.short + " · " : ""}X${b.x} Y${b.y}</button>`;
/* 🎁 Sanctuary Battle rewards (data/kingdom-map.js → rewards): one row per reward, the Fortresses / Sanctuaries that give it as chips,
   so it's easy to see which ones give the same thing. Item / chest names: the language given, else English. */
const RT = {
  zh: { k1: "① 擊敗叛軍後：全體聯盟成員拿「聯盟獎勵」，有參戰打叛軍的人另外拿「參與獎勵」，聯盟還會拿到一份「可分配獎勵」可以發給成員。", k2: "② 佔領成功後：全體聯盟成員拿「控制獎勵」。", k3: "③ 佔領成功後還有一份可以分配的「遺跡獎勵」——每座要塞 / 遺跡真正不同的就是這一份（下面每一行）。①② 的寶箱內容到處都一樣，只有數量不同。要塞和遺跡都是這三種。", title: "🎁 要塞與遺跡獎勵", note: "每座要塞 / 遺跡的「遺跡獎勵」不同（下面每一行）；勝利獎勵和控制獎勵的寶箱內容都一樣，只有數量不同。", same: "{k}的勝利獎勵與控制獎勵", part: "參與獎勵", ally: "聯盟獎勵", alloc: "可分配獎勵", control: "控制獎勵", special: "遺跡獎勵", power: "建議實力", gar: "守衛部隊數量" },
  en: { k1: "① After the rebels are defeated: every alliance member gets the Alliance Rewards, members who fought the rebels also get the Participation Rewards, and the alliance gets Allocatable Rewards to hand out.", k2: "② After a successful occupation: every alliance member gets the Control Rewards.", k3: "③ A successful occupation also gives extra Sanctuary Rewards to hand out — this is what really differs from one Fortress / Sanctuary to the next (one row each below). The chests in ① and ② hold the same items everywhere; only the number differs. Fortresses and Sanctuaries both work this way.", title: "🎁 Fortress & Sanctuary rewards", note: "Each Fortress / Sanctuary gives a different Sanctuary Reward (one row each below). Victory and Control chests hold the same items everywhere; only the number of chests differs.", same: "{k}: Victory & Control Rewards", part: "Participation Rewards", ally: "Alliance Rewards", alloc: "Allocatable Rewards", control: "Control Rewards", special: "Sanctuary Rewards", power: "Recommended Power", gar: "Garrisoned" },
  pt: { k1: "① Depois de derrotar os rebeldes: todos os membros da aliança ganham as Recompensas da Aliança, quem lutou contra os rebeldes ganha também as Recompensas de Participação, e a aliança recebe Recompensas Distribuíveis para entregar.", k2: "② Depois de ocupar com sucesso: todos os membros ganham as Recompensas de Controle.", k3: "③ A ocupação também dá Recompensas do Santuário extras para distribuir — é isso que realmente muda de uma Fortaleza / Santuário para outro (uma linha cada abaixo). Os baús de ① e ② têm os mesmos itens em todos; só muda a quantidade. Fortalezas e Santuários funcionam igual.", title: "🎁 Recompensas de Fortalezas e Santuários", note: "Cada Fortaleza / Santuário dá uma Recompensa do Santuário diferente (uma linha cada abaixo). Os baús de Vitória e de Controle têm os mesmos itens em todos; só muda a quantidade de baús.", same: "{k}: Recompensas de Vitória e de Controle", part: "Recompensas de Participação", ally: "Recompensas da Aliança", alloc: "Recompensas Distribuíveis", control: "Recompensas de Controle", special: "Recompensas do Santuário", power: "Poder Recomendado", gar: "Em guarnição" },
  ar: { k1: "① بعد هزيمة المتمردين: يحصل كل أعضاء التحالف على مكافآت التحالف، ومن قاتل المتمردين يحصل أيضًا على مكافآت المشاركة، ويحصل التحالف على مكافآت قابلة للتخصيص لتوزيعها.", k2: "② بعد الاحتلال بنجاح: يحصل كل الأعضاء على مكافآت التحكم.", k3: "③ الاحتلال يمنح أيضًا مكافآت مأوى إضافية للتوزيع — وهذا ما يختلف فعلًا من حصن / مأوى لآخر (سطر لكل منها أدناه). صناديق ① و② تحتوي العناصر نفسها في كل مكان؛ يختلف العدد فقط. الحصون والمآوي تعمل بالطريقة نفسها.", title: "🎁 مكافآت الحصون والمآوي", note: "كل حصن / مأوى يمنح مكافأة مأوى مختلفة (سطر لكل منها أدناه). صناديق النصر والتحكم تحتوي العناصر نفسها في كل مكان؛ يختلف عدد الصناديق فقط.", same: "{k}: مكافآت النصر والتحكم", part: "مكافآت المشاركة", ally: "مكافآت التحالف", alloc: "مكافآت قابلة للتخصيص", control: "مكافآت التحكم", special: "مكافآت المأوى", power: "القوة الموصى بها", gar: "سعة تدريب القوات" },
  ko: { k1: "① 반란군을 처치하면: 연맹원 전원이 「연맹 보상」, 반란군 전투에 참여한 사람은 「참여 보상」을 추가로 받고, 연맹은 나눠 줄 수 있는 「분배 가능 보상」을 받습니다.", k2: "② 점령에 성공하면: 연맹원 전원이 「점령 보상」을 받습니다.", k3: "③ 점령에 성공하면 나눠 줄 수 있는 「유적 보상」도 추가로 받습니다 — 성채 / 유적마다 실제로 다른 건 이것뿐입니다 (아래 한 줄씩). ①② 상자는 어디나 내용이 같고 수만 다릅니다. 성채와 유적 모두 같습니다.", title: "🎁 성채 · 유적 보상", note: "성채 / 유적마다 「유적 보상」이 다릅니다 (아래 한 줄씩). 승리 보상과 점령 보상 상자는 어디나 내용이 같고 상자 수만 다릅니다.", same: "{k}: 승리 보상 · 점령 보상", part: "참여 보상", ally: "연맹 보상", alloc: "분배 가능 보상", control: "점령 보상", special: "유적 보상", power: "추천 전투력", gar: "수비 부대 수량" },
};
const rt = (k) => (RT[lang] || RT.en)[k] ?? RT.en[k];
const iName = (id) => { const it = G.rewards.items[id]; return it ? it[lang] || it.en : id; };

/* ✏️ the rewards rotate between rounds: officers with ✏️ Map rights update them here (saved on the Worker, /rewards).
   The saved copy replaces the built-in one (data/kingdom-map.js); "Other" adds a reward by name. */
const RWE = {"zh": {"gainT": "🎁 拿到的話可以得到（{ph}）", "gainNote": "照下面「要塞與遺跡獎勵」選的那一期；那邊換期，這裡也跟著換。獎勵由聯盟分配給成員。", "gainSum": "目標全部拿到合計：", "gainNone": "還沒有目標。", "phaseSel": "看第幾期：", "now": "這期", "next": "下期", "srcGame": "✅ 對過遊戲畫面：{who} · {d}", "srcBuilt": "✅ 對過遊戲畫面（{d}）", "srcWiki": "📖 依 Kingshot Wiki 的表預設，還沒對過遊戲畫面。開打前請照遊戲確認，不一樣就按「✏️ 更新獎勵」。", "estNote": "期數是用日期推算的（一週一期，每週六 00:00 UTC 換期）。", "phaseL": "第{s}賽季 {p}/8期", "seasonF": "賽季", "phaseF": "期", "phaseNote": "先填這是第幾賽季、第幾期（遊戲畫面最上面寫的，例如「第3賽季 5/8期」）。每一期的獎品都不同。", "edit": "✏️ 更新獎勵", "title": "✏️ 更新這一輪的要塞與遺跡獎勵", "note": "獎勵每一輪都可能輪換。照遊戲裡「爭奪獎勵」的畫面，替每座要塞 / 遺跡選獎品、填數量。清單裡沒有的選「✍️ 其他」直接打名字。存了以後所有幹部都看得到。", "other": "✍️ 其他…", "otherPh": "獎品名稱（照遊戲裡的寫法）", "qty": "數量", "save": "儲存", "cancel": "取消", "saving": "儲存中…", "saved": "✅ 已存", "err": "存不進去：{e}", "last": "最後更新：{who} · {t}", "builtIn": "網站內建資料（{d}）"}, "en": {"gainT": "🎁 What we'd get ({ph})", "gainNote": "Uses the phase picked in “Fortress & Sanctuary rewards” below; change it there and this follows. The alliance hands these out to members.", "gainSum": "All targets taken:", "gainNone": "No targets yet.", "phaseSel": "Phase:", "now": "this week", "next": "next week", "srcGame": "✅ Checked against the game: {who} · {d}", "srcBuilt": "✅ Checked against the game ({d})", "srcWiki": "📖 Default from the Kingshot Wiki table, not checked against the game yet. Check in game before the battle; if it differs, tap “✏️ Update rewards”.", "estNote": "The phase is worked out from the date (one phase a week, changing Saturday 00:00 UTC).", "phaseL": "Season {s} Phase {p}/8", "seasonF": "Season", "phaseF": "Phase", "phaseNote": "First fill in the season and phase (shown at the top of the game screen, e.g. “Season 3 Phase 5/8”). Every phase has different rewards.", "edit": "✏️ Update rewards", "title": "✏️ Update this round's Fortress & Sanctuary rewards", "note": "The rewards can rotate every round. Following the in-game Battle Rewards screen, pick each Fortress / Sanctuary's reward and amount. Not in the list? Pick “✍️ Other” and type the name. Once saved, every officer sees it.", "other": "✍️ Other…", "otherPh": "Reward name (as written in the game)", "qty": "Amount", "save": "Save", "cancel": "Cancel", "saving": "Saving…", "saved": "✅ Saved", "err": "Couldn't save: {e}", "last": "Last update: {who} · {t}", "builtIn": "Built into the site ({d})"}, "pt": {"gainT": "🎁 O que ganharíamos ({ph})", "gainNote": "Usa a fase escolhida em “Recompensas das Fortalezas e Santuários” abaixo; mude lá e isto acompanha. A aliança distribui aos membros.", "gainSum": "Todos os alvos tomados:", "gainNone": "Ainda sem alvos.", "phaseSel": "Fase:", "now": "esta semana", "next": "próxima semana", "srcGame": "✅ Conferido no jogo: {who} · {d}", "srcBuilt": "✅ Conferido no jogo ({d})", "srcWiki": "📖 Padrão da tabela da Kingshot Wiki, ainda não conferido no jogo. Confira no jogo antes da batalha; se for diferente, toque em “✏️ Atualizar recompensas”.", "estNote": "A fase é calculada pela data (uma fase por semana, muda sábado 00:00 UTC).", "phaseL": "Temporada {s} Fase {p}/8", "seasonF": "Temporada", "phaseF": "Fase", "phaseNote": "Primeiro preencha a temporada e a fase (no topo da tela do jogo, ex.: “Temporada 3 Fase 5/8”). Cada fase tem recompensas diferentes.", "edit": "✏️ Atualizar recompensas", "title": "✏️ Atualizar as recompensas das Fortalezas e Santuários desta rodada", "note": "As recompensas podem mudar a cada rodada. Seguindo a tela Recompensas da Batalha do jogo, escolha a recompensa e a quantidade de cada Fortaleza / Santuário. Não está na lista? Escolha “✍️ Outro” e digite o nome. Depois de salvar, todos os oficiais veem.", "other": "✍️ Outro…", "otherPh": "Nome da recompensa (como está no jogo)", "qty": "Quantidade", "save": "Salvar", "cancel": "Cancelar", "saving": "Salvando…", "saved": "✅ Salvo", "err": "Não foi possível salvar: {e}", "last": "Última atualização: {who} · {t}", "builtIn": "Dados do site ({d})"}, "ar": {"gainT": "🎁 ما سنحصل عليه ({ph})", "gainNote": "يستخدم المرحلة المختارة في «مكافآت الحصون والمآوي» أدناه؛ غيّرها هناك ويتبعها هذا. يوزّعها التحالف على الأعضاء.", "gainSum": "إذا أُخذت كل الأهداف:", "gainNone": "لا أهداف بعد.", "phaseSel": "المرحلة:", "now": "هذا الأسبوع", "next": "الأسبوع القادم", "srcGame": "✅ تمت المطابقة مع اللعبة: {who} · {d}", "srcBuilt": "✅ تمت المطابقة مع اللعبة ({d})", "srcWiki": "📖 افتراضي من جدول Kingshot Wiki، لم تتم مطابقته مع اللعبة بعد. تحقّق في اللعبة قبل المعركة؛ إن اختلف فاضغط «✏️ تحديث المكافآت».", "estNote": "تُحسب المرحلة من التاريخ (مرحلة كل أسبوع، تتغير السبت 00:00 UTC).", "phaseL": "الموسم {s} المرحلة {p}/8", "seasonF": "الموسم", "phaseF": "المرحلة", "phaseNote": "املأ أولًا الموسم والمرحلة (أعلى شاشة اللعبة، مثل «الموسم 3 المرحلة 5/8»). لكل مرحلة مكافآت مختلفة.", "edit": "✏️ تحديث المكافآت", "title": "✏️ تحديث مكافآت الحصون والمآوي لهذه الجولة", "note": "قد تتغير المكافآت في كل جولة. حسب شاشة مكافآت المعركة في اللعبة، اختر مكافأة كل حصن / مأوى وكميتها. إن لم تكن في القائمة فاختر «✍️ أخرى» واكتب الاسم. بعد الحفظ يراها كل الضباط.", "other": "✍️ أخرى…", "otherPh": "اسم المكافأة (كما في اللعبة)", "qty": "الكمية", "save": "حفظ", "cancel": "إلغاء", "saving": "جارٍ الحفظ…", "saved": "✅ تم الحفظ", "err": "تعذّر الحفظ: {e}", "last": "آخر تحديث: {who} · {t}", "builtIn": "بيانات الموقع ({d})"}, "ko": {"gainT": "🎁 차지하면 받는 보상 ({ph})", "gainNote": "아래 「성채·유적 보상」에서 고른 회차 기준이에요. 거기서 바꾸면 여기도 바뀌어요. 보상은 연맹이 멤버에게 나눠 줘요.", "gainSum": "목표 전부 차지 시 합계:", "gainNone": "아직 목표가 없어요.", "phaseSel": "회차:", "now": "이번 주", "next": "다음 주", "srcGame": "✅ 게임 화면 확인: {who} · {d}", "srcBuilt": "✅ 게임 화면 확인 ({d})", "srcWiki": "📖 Kingshot Wiki 표의 기본값이고 아직 게임 화면과 대조하지 않았어요. 전투 전에 게임에서 확인하고, 다르면 「✏️ 보상 업데이트」를 누르세요.", "estNote": "회차는 날짜로 계산해요 (주 1회, 매주 토요일 00:00 UTC에 바뀜).", "phaseL": "제{s}시즌 {p}/8회", "seasonF": "시즌", "phaseF": "회", "phaseNote": "먼저 시즌과 회차를 적어 주세요 (게임 화면 맨 위, 예: 「제3시즌 5/8회」). 회차마다 보상이 달라요.", "edit": "✏️ 보상 업데이트", "title": "✏️ 이번 회차 성채·유적 보상 업데이트", "note": "보상은 회차마다 바뀔 수 있어요. 게임의 「쟁탈 보상」 화면을 보고 성채 / 유적마다 보상과 수량을 고르세요. 목록에 없으면 「✍️ 기타」를 골라 이름을 입력하세요. 저장하면 모든 간부가 봐요.", "other": "✍️ 기타…", "otherPh": "보상 이름 (게임 표기대로)", "qty": "수량", "save": "저장", "cancel": "취소", "saving": "저장 중…", "saved": "✅ 저장됨", "err": "저장하지 못했어요: {e}", "last": "마지막 업데이트: {who} · {t}", "builtIn": "사이트 기본 데이터 ({d})"}};
const rwe = (k, v = {}) => String((RWE[lang] || RWE.en)[k] ?? RWE.en[k]).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
/* 📖 every phase (1–8) of a season has its own special rewards. Default = the Kingshot Wiki table (checked against the game for phases 3 and 5,
   2026-10-15 / 10-30); officers fix a phase with ✏️ Update rewards (saved on the Worker per phase, that copy wins). */
const RW_WIKI = {   // [phase 1 … 8] per building number
  sanctuary: { 1: "JS HB SU TP ES HB SU XP", 2: "TP JS HB XP XP ES HB SU", 3: "SU TP JS HB SU XP ES HB", 4: "HB SU TP CB TP SU XP ES", 5: "JS DB SU EM ES DB SU XP", 6: "TP JS DB SU XP ES DB SU",
    7: "SU TP JS TP SU XP ES DB", 8: "DB SU TP XP TP SU XP ES", 9: "JS DP SU DB ES DP SU XP", 10: "TP JS DP CB XP ES DP SU", 11: "SU TP JS EM SU XP ES DP", 12: "DP SU TP SU TP SU XP ES" },
  fortress: { 1: "SS EX EM JS HS EX EM JS", 2: "CB SS EX CB CB HS EX CB", 3: "EM CB SS EX EM CB CB EX", 4: "EX EM CB SS EX EM SS SS" },
};
const RW_CODE = { JS: "jabel", SS: "saul", HS: "hilde", EX: "enhxp", EM: "expbook", CB: "conqbook", HB: "hp2", SU: "gen1h", TP: "teleport", ES: "epicchest", XP: "heroxp10k", DB: "dmg2", DP: "deploy2" };
/* amounts: the game screens (phases 3 and 5) and the Wiki's icon table (sanctuary books in phase 4 ×600). The Wiki shows the
   sanctuary Jabel Shard as ×420, the game showed ×200 (10-15 and Sparrow's list) — the game wins until a screen says otherwise. */
const RW_QTY = { sanctuary: { gen1h: 400, hp2: 60, dmg2: 60, deploy2: 60, jabel: 200, teleport: 90, epicchest: 300, heroxp10k: 300, conqbook: 600, expbook: 600 }, fortress: { expbook: 600, conqbook: 600, saul: 420, hilde: 420, enhxp: 500, jabel: 420 } };   // fortress Jabel ×420: the Wiki's icon table (Sparrow, 10-30)
/* 2026-12-25 (Season 4 Phase 5, Sherry's screenshot): Fortress No. 1 gives Hilde Shard ×420 where Season 3 gave the Saul Shard — the rest of that phase is unchanged.
   2026-12-29 (Phase 6, her screenshot): Fortress No. 2 the same — Hilde Shard ×420 instead of Saul; the rest matched (Sanctuaries 8 and 11 were covered by a pop-up).
   Only these two cells are known to have changed; the other Saul / Jabel cells stay as they were until a screen shows otherwise. */
const RW_CHECKED = { 1: "2026-11-24", 3: "2026-10-15", 5: "2026-12-25", 6: "2026-12-29", 8: "2026-11-22" };   // phases whose built-in list was read off the game screen
const RW_P1 = Date.UTC(2026, 8, 26), RW_WK = 7 * 864e5;   // Season 3 Phase 1 began Sat 2026-09-26 00:00 UTC (Phase 5 ended 10-31 00:00 UTC)
const rwNow = () => { const w = Math.floor((Date.now() - RW_P1) / RW_WK); return { season: 3 + Math.floor(w / 8), phase: ((w % 8) + 8) % 8 + 1 }; };
let RW_SAVED = {}, RW_PHASE = rwNow().phase;   // RW_SAVED[phase] = { special, season, by, at } from the Worker
async function rwApi(op, extra = {}) {
  const r = await fetch(AUTH_API + "/rewards", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), op, ...extra }) });
  const j = await r.json().catch(() => ({ error: "network" }));
  if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if (!r.ok || j.error) throw new Error(j.error || "HTTP " + r.status);
  return j;
}
const RW_BUILT = {};   // the lists read off the game screens (data/kingdom-map.js holds Phase 5; Phase 3 = the Wiki table, which matched it)
function rwWiki(k, phase) { const o = {}; for (const [n, row] of Object.entries(RW_WIKI[k])) { const id = RW_CODE[row.split(" ")[phase - 1]]; o[n] = [id, RW_QTY[k][id] ?? null]; } return o; }
/* the list for one phase: saved by officers > read off the game > Wiki table */
function rwFor(phase) {
  const sv = RW_SAVED[phase];
  if (sv && sv.special) return { special: sv.special, src: "game", by: sv.by, at: sv.at, season: sv.season };
  if (RW_BUILT[phase]) return { special: RW_BUILT[phase], src: "built", d: RW_CHECKED[phase] };
  return { special: { fortress: rwWiki("fortress", phase), sanctuary: rwWiki("sanctuary", phase) }, src: "wiki" };
}
function rwShow(phase) { RW_PHASE = phase; const r = rwFor(phase); for (const k of ["fortress", "sanctuary"]) G.rewards[k].special = { ...rwWiki(k, phase), ...(r.special[k] || {}) }; }
function rwApply(r) {   // the Worker's copy: { phases: { "5": { special, season, by, at } }, items }
  if (!r || !G.rewards) return;
  Object.assign(G.rewards.items, r.items || {});
  RW_SAVED = r.phases || (r.special ? { [r.phase || 5]: r } : {});   // (the first saves kept one list)
  rwShow(RW_PHASE);
}
function rwInit() {
  if (!G.rewards || RW_BUILT[5]) return;
  RW_BUILT[5] = { fortress: { ...G.rewards.fortress.special }, sanctuary: { ...G.rewards.sanctuary.special } };
  RW_BUILT[3] = { fortress: rwWiki("fortress", 3), sanctuary: rwWiki("sanctuary", 3) };
  rwShow(RW_PHASE);
}
async function loadRewards() { try { const j = await rwApi("get"); if (j.rewards) { rwApply(j.rewards); renderList(); renderInfo(); renderPlan(); } } catch (e) {} }
function rwEdit() {
  const kinds = [["fortress", "◆", (ZH() ? ZH().fortressS : "Fortress")], ["sanctuary", "●", (ZH() ? ZH().sanctuaryS : "Sanctuary")]];
  const ids = Object.keys(G.rewards.items).sort((a, b) => iName(a).localeCompare(iName(b)));
  const opts = (sel) => ids.map((i) => `<option value="${esc(i)}"${i === sel ? " selected" : ""}>${esc(iName(i))}</option>`).join("") + `<option value="__other">${esc(rwe("other"))}</option>`;
  const rows = kinds.map(([k, sym, name]) => B.filter((b) => b.kind === k).sort((a, b) => a.n - b.n).map((b) => { const sp = G.rewards[k].special[b.n] || ["", ""];
    return `<div class="km-rwe" data-k="${k}" data-n="${b.n}"><b>${sym} ${esc(name)} ${b.n}</b><select class="inp">${opts(sp[0])}</select><input class="inp" type="number" min="0" value="${esc(sp[1] ?? "")}" aria-label="${esc(rwe("qty"))}"><input class="inp km-rwo" type="text" placeholder="${esc(rwe("otherPh"))}" maxlength="80" hidden></div>`; }).join("")).join("");
  const ph = { season: (RW_SAVED[RW_PHASE] && RW_SAVED[RW_PHASE].season) || rwNow().season, phase: RW_PHASE };
  const m = document.createElement("div"); m.className = "km-modal";
  m.innerHTML = `<div class="card"><b>${esc(rwe("title"))}</b><div class="muted" style="font-size:12.5px;margin:6px 0 10px">${esc(rwe("note"))}</div>
    <div class="muted" style="font-size:12.5px">${esc(rwe("phaseNote"))}</div><div class="row km-rwph"><label>${esc(rwe("seasonF"))} <input class="inp" type="number" min="1" max="99" data-season="1" value="${esc(ph.season || "")}"></label><label>${esc(rwe("phaseF"))} <input class="inp" type="number" min="1" max="8" data-phase="1" value="${esc(ph.phase || "")}"> / 8</label></div>${rows}
    <div class="row" style="margin-top:10px;align-items:center;gap:8px"><button class="btn primary" data-save="1">${esc(rwe("save"))}</button><button class="btn" data-close="1">${esc(rwe("cancel"))}</button><span class="msg" data-msg="1"></span></div></div>`;
  $("pg-map").appendChild(m);
  m.addEventListener("change", (e) => { const row = e.target.closest(".km-rwe"); if (row && e.target.tagName === "SELECT") { const o = row.querySelector(".km-rwo"); o.hidden = e.target.value !== "__other"; if (!o.hidden) o.focus(); } });
  m.onclick = async (e) => {
    if (e.target === m || e.target.dataset.close) return m.remove();
    if (!e.target.dataset.save) return;
    const special = { fortress: {}, sanctuary: {} }, items = {};
    for (const row of m.querySelectorAll(".km-rwe")) {
      let id = row.querySelector("select").value; const q = Math.max(0, Math.round(+row.querySelector("input[type=number]").value || 0));
      if (id === "__other") { const name = row.querySelector(".km-rwo").value.trim(); if (!name) continue;
        id = Object.keys(G.rewards.items).find((i) => Object.values(G.rewards.items[i]).includes(name)) || "c_" + name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 20) + Math.random().toString(36).slice(2, 6);
        if (!G.rewards.items[id]) items[id] = { en: name, [lang]: name }; }
      special[row.dataset.k][row.dataset.n] = [id, q];
    }
    // the custom names saved before stay with the copy
    const prev = {}; for (const i of Object.keys(G.rewards.items)) if (i.startsWith("c_")) prev[i] = G.rewards.items[i];
    const msg = m.querySelector("[data-msg]"); msg.textContent = rwe("saving"); e.target.disabled = true;
    const season = Math.round(+m.querySelector("[data-season]").value || 0), phase = Math.round(+m.querySelector("[data-phase]").value || 0);
    if (!(phase >= 1 && phase <= 8)) { msg.textContent = rwe("err", { e: rwe("phaseF") + " 1–8" }); e.target.disabled = false; return; }
    try { const j = await rwApi("save", { rewards: { special, items: { ...prev, ...items }, season, phase } }); RW_PHASE = phase; rwApply(j.rewards); renderList(); renderInfo(); renderPlan(); msg.textContent = rwe("saved"); setTimeout(() => m.remove(), 700); }
    catch (x) { msg.textContent = rwe("err", { e: x.message }); e.target.disabled = false; }
  };
}
const RCOL = { gen1h: "#2b6cc4", jabel: "#c0640a", saul: "#c0640a", hilde: "#c0640a", teleport: "#2e7d32", dmg2: "#b3261e", hp2: "#b3261e", deploy2: "#b3261e", expbook: "#7b4bb7", conqbook: "#7b4bb7", enhxp: "#5d6876", epicchest: "#6a3fa0", heroxp10k: "#2b7f9e" };
const rwText = (b) => { const sp = specialOf(b); return sp ? `${iName(sp[0])} ×${sp[1] ?? "?"}` : ""; };
const rwPhaseLabel = () => { const nw = rwNow(); return rwe("phaseL", { s: RW_PHASE >= nw.phase ? nw.season : nw.season + 1, p: RW_PHASE }); };
const specialOf = (b) => G.rewards && G.rewards[b.kind] && G.rewards[b.kind].special[b.n];
function rewardsHtml() {
  if (!G.rewards) return "";
  const kindName = (k) => k === "fortress" ? (ZH() ? ZH().fortressS : "Fortress") : (ZH() ? ZH().sanctuaryS : "Sanctuary");
  const block = (k, sym, col) => {
    const R = G.rewards[k], groups = new Map();
    for (const b of B.filter((x) => x.kind === k)) { const sp = R.special[b.n]; if (!sp) continue; const key = sp.join("|"); if (!groups.has(key)) groups.set(key, { sp, bs: [] }); groups.get(key).bs.push(b); }
    const rows = [...groups.values()].sort((a, b) => b.bs.length - a.bs.length || a.bs[0].n - b.bs[0].n).map(({ sp, bs }) =>
      `<div class="km-lv"><span class="pill km-rwp" style="background:${RCOL[sp[0]] || "#5d6876"}">${esc(iName(sp[0]))} ×${sp[1] ?? "?"}</span><div class="chips">${bs.map(chip).join("")}</div></div>`).join("");
    const chests = R.chests.map(([c, n]) => { const C = G.rewards.chests[c];
      return `<div class="km-rwc"><b>${esc(rt(C.slot))}</b> <span class="muted">📦 ${esc(C.name[lang] || C.name.en)} ×${n}</span><div>${C.items.map(([i, q]) => `${esc(iName(i))} ×${q}`).join(" · ")}</div></div>`; }).join("");
    return `<div class="km-rwk"><div class="hd"><span class="pill" style="background:${col}">${sym} ${esc(kindName(k))}</span><span class="bf">${esc(rt("power"))} ${R.power.toLocaleString("en-US")} · ${esc(rt("gar"))} ${esc(R.garrison)}</span></div>
      <div class="muted km-rws">③ ${esc(rt("special"))}</div>${rows}
      <details class="km-rwd"><summary>①② ${esc(rt("same").replace("{k}", kindName(k)))}</summary>${chests}</details></div>`;
  };
  const nw = rwNow(), r = rwFor(RW_PHASE), seasonOf = (p) => p >= nw.phase ? nw.season : nw.season + 1;   // phases before this one = next season's
  const opt = (p) => `<option value="${p}"${p === RW_PHASE ? " selected" : ""}>${esc(rwe("phaseL", { s: seasonOf(p), p }))}${p === nw.phase ? " · " + esc(rwe("now")) : p === nw.phase % 8 + 1 ? " · " + esc(rwe("next")) : ""}</option>`;
  const src = r.src === "game" ? rwe("srcGame", { who: r.by || "?", d: new Date(r.at).toISOString().slice(0, 10) }) : r.src === "built" ? rwe("srcBuilt", { d: r.d }) : rwe("srcWiki");
  const when = `<label style="font-size:13px">${esc(rwe("phaseSel"))} <select class="inp km-rwsel" data-rwphase="1">${[1, 2, 3, 4, 5, 6, 7, 8].map(opt).join("")}</select></label><div class="muted" style="font-size:12px;margin-top:4px">${esc(src)} ${esc(rwe("estNote"))}</div>`;
  return `<div class="km-c km-rw" style="grid-column:1/-1"><div class="hd"><b>${esc(rt("title"))}</b>${ME() ? `<button type="button" class="btn small" data-rwedit="1">${esc(rwe("edit"))}</button>` : ""}</div><div style="margin:4px 0">${when}</div><div style="margin:2px 0 6px"><a class="btn small" id="km_split" href="sanctuary-split.html?lang=${lang === "zh" ? "zh" : "en"}" target="_blank" rel="noopener">${esc({ zh: "🏛️ 遺跡分配提案（給 NAP 看的頁面）", ko: "🏛️ 유적 분배 제안 (NAP용 페이지)", pt: "🏛️ Proposta de divisão dos Santuários (página para o NAP)", ar: "🏛️ اقتراح تقسيم المآوي (صفحة لـ NAP)" }[lang] || "🏛️ Sanctuary split proposal (page for the NAP)")}</a></div><div class="km-rw3">${["k1", "k2", "k3"].map((k) => `<div>${esc(rt(k))}</div>`).join("")}</div>${block("fortress", "◆", "#7a4a24")}${block("sanctuary", "●", "#5d6876")}</div>`;
}
function renderList() {
  const pr = B.filter((b) => PRIOABLE(b) && SP(b).p).sort((a, b) => SP(a).p - SP(b).p);
  let h = `<div class="km-c km-prc" style="grid-column:1/-1"><div class="hd"><b>${esc(pt("prioList"))}</b></div>` +
    (pr.length ? pr.map((b) => { const sp = SP(b), d = hqDist(b);
      return `<button type="button" class="km-pri" data-id="${b.id}"><span class="km-prb">${sp.p}</span><span class="km-prm"><b>${esc(nm(b))}</b> <span class="muted">X${b.x} Y${b.y}${d != null ? ` · 📏 ${d}` : ""}</span>${sp.r || rwText(b) ? `<span class="km-prr">🎁 ${esc(sp.r || rwText(b))}</span>` : ""}${sp.n ? `<span class="muted">📝 ${esc(sp.n)}</span>` : ""}</span></button>`; }).join("")
      : `<div class="muted" style="font-size:13px">${esc(pt("prioEmpty"))}</div>`) + `</div>` + rewardsHtml() + `<div class="km-c"><div class="hd"><b>${esc(T("ruins"))}</b><span class="bf">${esc(T("noBuff"))}</span></div>
    <div class="km-lv"><span class="pill" style="background:#b8860b">👑 ${esc(castleName())}</span><div class="chips">${chip(BY.k)}</div></div>
    ${B.some((b) => b.kind === "hq") ? `<div class="km-lv"><span class="pill" style="background:#2b6cc4">🛡️ [NXS] HQ</span><div class="chips">${B.filter((b) => b.kind === "hq").map(chip).join("")}</div></div>` : ""}
    <div class="km-lv"><span class="pill" style="background:#7a4a24">◆ ${ZH() ? ZH().fortressS : "Fortress"}</span><div class="chips">${B.filter((b) => b.kind === "fortress").map(chip).join("")}</div></div>
    <div class="km-lv"><span class="pill" style="background:#5d6876">● ${ZH() ? ZH().sanctuaryS : "Sanctuary"}</span><div class="chips">${B.filter((b) => b.kind === "sanctuary").map(chip).join("")}</div></div></div>`;
  for (const [k] of G.types) {
    const t = TY[k], lvs = Object.keys(G.buff[k]).map(Number).sort((a, b) => a - b);
    h += `<div class="km-c"><div class="hd"><span class="sw" style="background:${t.c}"></span><b>${esc(typeName(k))}</b><span class="bf">${esc(buffName(k))}</span></div>` +
      lvs.map((lv) => `<div class="km-lv"><span class="pill" style="background:${t.c}">Lv.${lv} +${G.buff[k][lv]}%</span><div class="chips">${B.filter((b) => b.t === k && b.lv === lv).map(chip).join("")}</div></div>`).join("") + `</div>`;
  }
  $("km_cards").innerHTML = h;
  $("km_cards").querySelectorAll(".chip, .km-pri").forEach((c) => c.onclick = () => select(c.dataset.id, true));
  const rwb = $("km_cards").querySelector("[data-rwedit]"); if (rwb) rwb.onclick = rwEdit;
  const rws = $("km_cards").querySelector("[data-rwphase]"); if (rws) rws.onchange = () => { rwShow(+rws.value); renderList(); renderInfo(); renderPlan(); };
}
/* 🌾 resource nodes on the whole map, one switch per kind (Sherry 2026-11-13: "can I see the nodes, every kind"). Data = data/resources-2189.json (kind + lower corner, 2×2). */
const RES_K = [["b", "🍞", "#e8c15a"], ["w", "🪵", "#7aa35a"], ["q", "🪨", "#c9d3d8"], ["i", "⛏️", "#8d6e63"]], RES_T = { en: ["Resource nodes", "Bread", "Wood", "Stone", "Iron"], zh: ["資源點", "麵包", "木材", "石材", "鐵礦"], pt: ["Nós de recurso", "Pão", "Madeira", "Pedra", "Ferro"], ar: ["عقد الموارد", "خبز", "خشب", "حجر", "حديد"], ko: ["자원", "빵", "목재", "석재", "철광"] };
const resOn = new Set(); let RESD = null, resLoading = false;
function drawRes() {
  const g = $("km_resG"); if (!g) return; if (!resOn.size || !PMODE) { g.innerHTML = ""; return; }
  if (!RESD) { if (!resLoading) { resLoading = true; fetch("data/resources-2189.json?v=2").then((r) => r.json()).then((j) => { RESD = j.r || []; renderFlags(); }).catch(() => { resLoading = false; }); } return; }
  const col = Object.fromEntries(RES_K.map(([k, , c]) => [k, c])); let h = "";
  const fw = PWHO === "f", nx = nxSet(fw ? "f" : "m"), OWNS = fw ? RES_OWNF : RES_OWN;   // white frame / ✕ follow the alliance being looked at
  RESD.forEach(([k, x, y], n) => { if (!resOn.has(k)) return; const ours = OWNS.has(n), off = ours && nx.has(x + "," + y), p4 = pts([[x, y], [x + 2, y], [x + 2, y + 2], [x, y + 2]]);
    h += `<polygon points="${p4}" fill="${col[k]}"${off ? ' fill-opacity=".35"' : ""} stroke="${off ? "#ff5a4d" : ours ? "#fff" : "#1b1b1b"}" stroke-width="${ours ? ".55" : ".25"}"/>`;
    if (off) { const [X, Y] = P(x + 1, y + 1); h += `<text x="${X}" y="${Y + .9}" text-anchor="middle" font-family="Arial" font-size="2.6" font-weight="800" fill="#ff5a4d" stroke="#fff" stroke-width=".35" paint-order="stroke">✕</text>`; } });
  g.innerHTML = h;
}
function renderLayers() {
  const items = [["ruins", T("ruins"), "#7a4a24"], ...G.types.map(([k, , , c]) => [k, typeName(k), c])];
  $("km_layers").innerHTML = `<button type="button" data-k="*" aria-pressed="${hidden.size === 0 && !planOnly}">${esc(T("all"))}</button><button type="button" data-k="plan" aria-pressed="${planOnly}">${esc(pt("planOnly"))}</button>` +
    items.map(([k, n, c]) => `<button type="button" data-k="${k}" aria-pressed="${!hidden.has(k)}"><span class="sw" style="background:${c}"></span>${esc(n)}</button>`).join("") +
    (!PMODE ? "" : `<button type="button" data-k="clean" id="km_cleanB" aria-pressed="${CLEAN}">${esc(CLEAN_T[lang] || CLEAN_T.en)}</button>`) +
    (!PMODE ? "" : `<span class="km-resl" id="km_resl">${esc((RES_T[lang] || RES_T.en)[0])}</span>` + RES_K.map(([k, ic, c], i) => `<button type="button" data-k="res:${k}" aria-pressed="${resOn.has(k)}"><span class="sw" style="background:${c}"></span>${ic} ${esc((RES_T[lang] || RES_T.en)[i + 1])}</button>`).join(""));
  if ($("km_terrNote")) { $("km_terrNote").hidden = !terrOn; $("km_terrNote").textContent = tt(1); }
  $("km_layers").querySelectorAll("button").forEach((btn) => btn.onclick = () => {
    const k = btn.dataset.k;
    if (k.startsWith("res:")) { const r = k.slice(4); if (resOn.has(r)) resOn.delete(r); else resOn.add(r); renderLayers(); drawRes(); return; }
    if (k === "clean") { CLEAN = !CLEAN; renderLayers(); drawClean(); return; }
    if (k === "plan") { planOnly = !planOnly; renderLayers(); applyHidden(); return; }
    if (k === "terr") return setTerr(!terrOn);
    if (k === "*") { hidden.clear(); planOnly = false; }
    else if (hidden.size === 0) items.forEach(([kk]) => { if (kk !== k) hidden.add(kk); });   // first tap on a type = show only that type
    else if (hidden.has(k)) hidden.delete(k); else hidden.add(k);
    if (hidden.size === items.length) hidden.clear();
    renderLayers(); applyHidden();
  });
}
/* ===== Outpost plan: officers mark Outposts as 🎯 target or ✅ ours; saved for all officers in data/outpost-plan-x7k2p9.json
   (encrypted like the other officer files). Buffs add up per type, except the same type + same level (in-game rule). ===== */
const PLAN_PATH = "data/outpost-plan-x7k2p9.json";
const OPL_T = { en: { none: "Nobody holds it", cap: "being captured", read: "From the game · read {t} UTC · the game's holder and clock replace what was typed" },
  zh: { none: "沒有聯盟佔領", cap: "佔領中", read: "來自遊戲 · {t} UTC 讀取 · 佔領者和倒數以遊戲為準，會蓋過手動填的" },
  pt: { none: "Ninguém ocupa", cap: "sendo capturado", read: "Do jogo · lido {t} UTC · o dono e o relógio do jogo substituem o que foi digitado" },
  ar: { none: "لا يحتلها أي تحالف", cap: "قيد الاحتلال", read: "من اللعبة · قُرئت {t} UTC · المحتل والعدّاد من اللعبة يستبدلان ما كُتب يدويًا" },
  ko: { none: "점령한 연맹 없음", cap: "점령 중", read: "게임에서 가져옴 · {t} UTC에 읽음 · 게임의 점령자와 남은 시간이 직접 입력한 값을 대신해요" } };
let PLAN = { o: {}, t: {} }, SAVED = "{}", planMsg = "";
/* Protected/Vulnerable cycle: an officer types the countdown shown in game once; after that the page
   flips ✅ Protected ⇄ ⚔️ Vulnerable by itself (default 72 h Protected → 24 h Vulnerable, editable). */
const CYC = () => ({ p: (PLAN.cyc && PLAN.cyc.p) || 72, v: (PLAN.cyc && PLAN.cyc.v) || 24 });
function cycAt(raw, end, now) {   // → [status now, time of next switch]
  if ((raw !== "held" && raw !== "vuln") || !end) return [raw, 0];
  if (now < end) return [raw, end];
  const P = CYC().p * 36e5, V = CYC().v * 36e5, L = P + V, e = now - end, base = end + Math.floor(e / L) * L, t = e % L;
  const first = raw === "held" ? V : P;   // the phase after the typed one
  return t < first ? [raw === "held" ? "vuln" : "held", base + first] : [raw, base + L];
}
/* 🏰 who holds what is kept per alliance (Sherry 2026-11-17: "whoever takes an Outpost has that buff"): NXS's marks, timers and ⭐ priorities stay
   in PLAN.o / .t / .h / .sp as before; nxs's are in PLAN.farm.op (same file, same shape). The alliance is the one picked in the top bar.
   OR() = read (never creates anything, so looking doesn't make the plan "changed"), OW() = write. The map itself, the rewards, the 72 h / 24 h
   cycle and the banners are the same for both. */
const curW = () => (OFFICER.who && OFFICER.who() === "f" ? "f" : "m"), OP0 = { o: {}, t: {}, h: {}, sp: {} };
const OR = () => (curW() !== "f" ? PLAN : (PLAN.farm && PLAN.farm.op) || OP0);
const OW = () => { if (curW() !== "f") return PLAN; const f = farm(); f.op = f.op || {}; for (const k of ["o", "t", "h", "sp"]) f.op[k] = f.op[k] || {}; return f.op; };
const pk = (b) => b.x + "," + b.y;
const PLANNABLE = (b) => b && (b.kind === "outpost" || b.kind === "fortress" || b.kind === "sanctuary");
/* 🔗 Can take / 🎯 Target (Sherry 2026-11-21):
   - "reach" (🔗 Can take) is worked out, never saved: an Outpost that the alliance's own standing banners / HQs touch (NXS and nxs alike).
   - "target" (🎯) is set by hand and means "we are building banners toward it" — it is what 🚩 Territory plans routes for.
   - When the banners get there, a 🎯 target shows as 🔗 Can take by itself (the saved mark stays "target"; nothing saved is rewritten).
   - ✅ Ours / ⚔️ Vulnerable set by hand always win.
   AUTO_T is rebuilt when the banners change (rebuildOwn), the alliance is switched or NXS's banner list arrives. */
let AUTO_T = null, AUTO_K = "", OWN_V = 0;
const autoT = (b) => { if (!PLAN || !B.length) return false; const w = curW(), k = w + (EXB ? 1 : 0);
  if (!AUTO_T || AUTO_K !== k) { AUTO_T = new Set(); AUTO_K = k; const tag = w === "f" ? fTag() : "NXS"; try { for (const x of B) if (isOp(x) && contesters(x).includes(tag)) AUTO_T.add(pk(x)); } catch (err) {} }
  return AUTO_T.has(pk(b)); };
const handT = (b) => isOp(b) && OR().o[pk(b)] === "target";   // marked 🎯 by hand (also while it shows as 🔗)
/* Fortresses / Sanctuaries: once 🗂️ My workspace holds this week's sign-up on this device, the 🎯 targets ARE the sign-up
   (Sherry 2026-12-17: signed up F2 S9 S12, the map still showed last week's S10 as a target). Shown only — nothing saved is rewritten. */
function ruSU() { try { gmLoad(); return GM_SU; } catch (e) { return []; } }
const raw = (b) => { let v = (PLANNABLE(b) && (isOp(b) || OR().rs === ruinsNow()) && OR().o[pk(b)]) || "";
  if (PLANNABLE(b) && !isOp(b)) { const su = ruSU(); if (su.length) { if (su.includes(b.id)) { if (v !== "held") v = "target"; } else if (v === "target") v = ""; } }
  return isOp(b) && (!v || v === "target") && autoT(b) ? "reach" : v; };
const RC_T = {
  en: { reach: "🔗 Can take", reaches: "🔗 Can take — our banners touch it", reachN: "🔗 Can take: our banners touch this Outpost.", tgN: "🎯 Target: banners are being built toward it. It turns into 🔗 Can take by itself when they get there.",
    tgH: "🎯 Targets to build toward ({n})", tgP: "Outposts marked 🎯 Target on 🗺️ Map that our banners do not touch yet. Tap one to plan the banner route.", tgNone: "No target waiting for banners. Mark an Outpost 🎯 Target (here or on 🗺️ Map) to plan a route to it.",
    need: "{n} more banners", plan: "planned banners reach it", none: "no route", noLand: "no territory yet", set: "🎯 Set as target", unset: "🎯 Remove target" },
  zh: { reach: "🔗 可佔領", reaches: "🔗 可佔領——我們的旗已經接到", reachN: "🔗 可佔領：我們的旗已經接到這個據點。", tgN: "🎯 目標：正在往這裡蓋旗。旗接到之後會自動變成 🔗 可佔領。",
    tgH: "🎯 要蓋過去的目標（{n}）", tgP: "在 🗺️ 地圖頁標成 🎯 目標、但我們的旗還沒接到的據點。點一個就能規劃旗幟路線。", tgNone: "沒有等著蓋旗的目標。把據點標成 🎯 目標（這裡或 🗺️ 地圖頁）就能規劃路線。",
    need: "還差 {n} 面旗", plan: "規劃的旗已經接到", none: "沒有路線", noLand: "還沒有領地", set: "🎯 設為目標", unset: "🎯 取消目標" },
  pt: { reach: "🔗 Pode tomar", reaches: "🔗 Pode tomar — nossos estandartes já tocam nele", reachN: "🔗 Pode tomar: nossos estandartes tocam neste Posto Avançado.", tgN: "🎯 Alvo: estamos construindo estandartes até ele. Vira 🔗 Pode tomar sozinho quando chegarem.",
    tgH: "🎯 Alvos para alcançar ({n})", tgP: "Postos Avançados marcados como 🎯 Alvo no 🗺️ Mapa que nossos estandartes ainda não tocam. Toque num deles para planejar a rota.", tgNone: "Nenhum alvo esperando estandartes. Marque um Posto Avançado como 🎯 Alvo (aqui ou no 🗺️ Mapa) para planejar a rota.",
    need: "faltam {n} estandartes", plan: "os estandartes planejados chegam nele", none: "sem rota", noLand: "ainda sem território", set: "🎯 Marcar como alvo", unset: "🎯 Tirar o alvo" },
  ar: { reach: "🔗 يمكن أخذها", reaches: "🔗 يمكن أخذها — راياتنا تلمسها", reachN: "🔗 يمكن أخذها: راياتنا تلمس هذه المستوطنة.", tgN: "🎯 هدف: نبني الرايات نحوها. تتحول تلقائيًا إلى 🔗 يمكن أخذها عندما تصل الرايات.",
    tgH: "🎯 أهداف نبني نحوها ({n})", tgP: "مستوطنات وُضعت عليها علامة 🎯 هدف في 🗺️ الخريطة ولم تلمسها راياتنا بعد. اضغط على واحدة لتخطيط مسار الرايات.", tgNone: "لا يوجد هدف ينتظر الرايات. ضع علامة 🎯 هدف على مستوطنة (هنا أو في 🗺️ الخريطة) لتخطيط المسار.",
    need: "ينقص {n} راية", plan: "الرايات المخططة تصل إليها", none: "لا يوجد مسار", noLand: "لا توجد أرض بعد", set: "🎯 تعيين كهدف", unset: "🎯 إزالة الهدف" },
  ko: { reach: "🔗 점령 가능", reaches: "🔗 점령 가능 — 우리 깃발이 닿아 있어요", reachN: "🔗 점령 가능: 우리 깃발이 이 거점에 닿아 있어요.", tgN: "🎯 목표: 이 거점 쪽으로 깃발을 짓는 중이에요. 깃발이 닿으면 자동으로 🔗 점령 가능이 돼요.",
    tgH: "🎯 깃발을 이어 갈 목표 ({n})", tgP: "🗺️ 지도에서 🎯 목표로 표시했지만 아직 우리 깃발이 닿지 않은 거점이에요. 누르면 깃발 경로를 계획해요.", tgNone: "깃발을 기다리는 목표가 없어요. 거점을 🎯 목표로 표시하면(여기 또는 🗺️ 지도) 경로를 계획할 수 있어요.",
    need: "깃발 {n}개 더 필요", plan: "계획한 깃발이 닿아요", none: "경로 없음", noLand: "아직 영지 없음", set: "🎯 목표로 설정", unset: "🎯 목표 해제" },
};
const rc = (k) => (RC_T[lang] || RC_T.en)[k];
/* eff = ✅ held / ⚔️ vuln after the timer (an old hand-set "conflict" counts as held) */
/* 🏯 Fortress / Sanctuary: one Sanctuary Battle period = start…start+every days (the battle is its last day). A "held" one that was
   marked before the current period began belongs to the last period → shown as 🎯 target again. PLAN.h[xy] = when it was marked held. */
const sancStart = () => { let e = null; try { e = (OfficerData.cacheGet("events") || []).find((x) => x && x.id === "sanctuary-battle"); } catch (err) {}
  const st = Date.parse(((e && e.start) || "2026-10-06") + "T00:00:00Z"), ev = ((e && e.every > 0 && e.every) || 7) * 864e5;
  return st + Math.floor((Date.now() - st) / ev) * ev; };
/* 🏛️ A new Sanctuary Battle season wipes the slate (Sherry 2026-11-25: "this week a new season starts — every Sanctuary and Fortress should have its
   target cleared"): the 🎯 / ✅ marks on Sanctuaries and Fortresses belong to one season (rs = that season's number, kept beside the marks, per
   alliance). In another season they read as "no mark"; the first new mark of the season throws the old ones away. Outposts are not touched. */
const ruinsNow = () => rwNow().season;
const ruinsFresh = () => { const W = OW(), cur = ruinsNow(); if (W.rs === cur) return; const ops = new Set(B.filter(isOp).map(pk));
  for (const k of Object.keys(W.o || {})) if (!ops.has(k)) delete W.o[k]; for (const k of Object.keys(W.h || {})) if (!ops.has(k)) delete W.h[k]; W.rs = cur; };
const stale = (b) => !isOp(b) && raw(b) === "held" && (((OR().h || {})[pk(b)]) || Date.parse(PLAN.at || "") || 0) < sancStart();
const eff = (b) => { if (stale(b)) return "target"; const r = raw(b) === "conflict" && isOp(b) ? "held" : raw(b); if (r === "reach") return r; return isOp(b) && OR().t[pk(b)] ? cycAt(r, OR().t[pk(b)], Date.now())[0] : r; };
const nextSw = (b) => isOp(b) && OR().t[pk(b)] ? cycAt(raw(b) === "conflict" ? "held" : raw(b), OR().t[pk(b)], Date.now())[1] : 0;
/* 🎯 Target / 🔗 Can take (someone else holds it): the in-game countdown until it turns Vulnerable can be typed too (Sherry 2026-11-24).
   Same .t map. After the typed moment the 72 h / 24 h cycle is only an estimate: it starts again whenever someone takes the Outpost. */
const tgSw = (b) => { const e = isOp(b) && OR().t[pk(b)], s = e ? eff(b) : ""; if (!e || (s !== "target" && s !== "reach")) return null;
  const now = Date.now(), c = cycAt("held", e, now); return { v: c[0] === "vuln", n: c[1], est: now >= e }; };
const anySw = (b) => nextSw(b) || (tgSw(b) || {}).n || 0;
/* 🔁 one clock per Outpost (Sherry 2026-11-26: "NXS and nxs overlap — when I change the time on NXS's Outpost, the other side should show how long
   its target has left; sometimes both have it as a target, but the time is the same"). An Outpost's countdown is a fact about the building, so
   setting or clearing it on one alliance writes it to the other alliance's marks too. What is copied is the moment Protected ends: an alliance
   that has the Outpost as ⚔️ Vulnerable keeps "when Vulnerable ends" (= that moment + the Vulnerable hours). Marks and statuses are not copied. */
const otherW = () => { if (curW() === "f") return PLAN; if (!PLAN.farm) return null; const f = farm(); f.op = f.op || {}; for (const k of ["o", "t", "h", "sp"]) f.op[k] = f.op[k] || {}; return f.op; };
function tmSync(b) { const O = otherW(); if (!O || !isOp(b)) return; const k = pk(b), t0 = OW().t[k]; O.t = O.t || {};
  if (!t0) { delete O.t[k]; return; }
  const V = CYC().v * 36e5, p = OW().o[k] === "vuln" ? t0 - V : t0;
  O.t[k] = (O.o || {})[k] === "vuln" ? p + V : p; }
/* …and the other way round: an Outpost newly marked 🎯 Target takes the clock the other alliance already has for it (a target mark says nothing
   about the clock, so nothing is lost; a hand-set ✅ / ⚔️ still starts without one, as before). */
function tmPull(b) { const O = otherW(); if (!O || !isOp(b)) return; const k = pk(b), t1 = (O.t || {})[k]; if (!t1) return;
  OW().t[k] = (O.o || {})[k] === "vuln" ? t1 - CYC().v * 36e5 : t1; }
/* start of its latest Protected phase (needs a timer) — the later one was taken later */
/* when the next switch happens, as a clock time (Sherry 2026-11-19: "in brackets, what time that is — UTC and local"): "11/21 14:30 UTC · 11/21 22:30 UTC+8" */
const swAt = (n) => { const d = new Date(n), z = (v) => String(v).padStart(2, "0"), off = -d.getTimezoneOffset(), a = Math.abs(off);
  const u = `${z(d.getUTCMonth() + 1)}/${z(d.getUTCDate())} ${z(d.getUTCHours())}:${z(d.getUTCMinutes())} UTC`;
  return off === 0 ? u : `${u} · ${z(d.getMonth() + 1)}/${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())} UTC${off < 0 ? "−" : "+"}${Math.floor(a / 60)}${a % 60 ? ":" + z(a % 60) : ""}`; };
const protStart = (b) => { const n = nextSw(b); if (!n) return null; const P = CYC().p * 36e5, V = CYC().v * 36e5; return eff(b) === "held" ? n - P : n - V - P; };
/* ⚠️ Buff conflict, worked out from the timers: among our Protected Outposts of the same type + level, the one that has
   been Protected the shortest (= more Protected time left when both are Protected) gets no buff. Without timers an
   old hand-set mark still counts. */
function isConflict(b) {
  if (!isOp(b) || eff(b) !== "held") return false;
  const me = protStart(b);
  if (me == null) return raw(b) === "conflict";
  // only other Protected ones count: a Vulnerable Outpost gives no buff, so it can't block this one
  return B.some((o) => o !== b && isOp(o) && o.t === b.t && o.lv === b.lv && eff(o) === "held" && raw(o) !== "conflict" &&
    ((protStart(o) == null) || protStart(o) < me || (protStart(o) === me && o.id < b.id)));
}
const st = (b) => { const e = eff(b); return e === "held" && isConflict(b) ? "conflict" : e; };
const left = (ms) => { const m = Math.max(0, Math.round(ms / 6e4)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
  return (d ? d + (lang === "zh" ? "天" : "d ") : "") + (d || h ? h + (lang === "zh" ? "時" : "h ") : "") + (d ? "" : (m % 60) + (lang === "zh" ? "分" : "m")); };
const snap = () => JSON.stringify({ pub: PLAN.pub ? 1 : 0, o: PLAN.o, t: PLAN.t, h: PLAN.h || {}, rs: PLAN.rs || 0, c: PLAN.cyc || null, sp: PLAN.sp || {}, fl: PLAN.fl || [], ex: PLAN.ex || null, ot: PLAN.ot || null, farm: PLAN.farm || null });
/* ⭐ Sanctuary / Fortress priority: PLAN.sp["x,y"] = { p: 1…, r: "rewards", n: "note" } */
const SP = (b) => (OR().sp && OR().sp[pk(b)]) || {};
const PRIOABLE = (b) => b && (b.kind === "sanctuary" || b.kind === "fortress");
function setSP(b, k, v) {
  if (!ME()) return;
  OW().sp = OW().sp || {}; const cur = { ...SP(b) };
  if (v === "" || v == null) delete cur[k]; else cur[k] = v;
  if (Object.keys(cur).length) OW().sp[pk(b)] = cur; else delete OW().sp[pk(b)];
  planMsg = "";
}
/* Always from the Plains HQ (the first one) — Sherry 2026-12-04: "the Badland HQ cannot be used, everything is from the Plains HQ". */
const hqDist = (b) => { const L = curW() === "f" ? (PLAN.farm && PLAN.farm.hq) || [] : G.hq || [], h = L.find((x) => x[2] !== 2) || L[0];   // each alliance from its own Plains HQ (nxs: its entry not marked Badland)
  return h ? Math.round(Math.hypot(b.x - h[0], b.y - h[1])) : null; };
const prioTxt = (n) => (n >= 1 && n <= 20 ? String.fromCharCode(0x2460 + n - 1) : String(n));
const isOp = (b) => b.kind === "outpost";
const dirty = () => snap() !== SAVED;
/* unsaved changes: ask before the alliance switch reloads the page, and before the tab is closed or reloaded (2026-11-18) */
let PLAN_READ = false;
const unsavedNow = () => { try { return PLAN_READ && (ME() || OFFICER.can("plan", "edit")) && dirty(); } catch (e) { return false; } };
OFFICER.unsaved.push(unsavedNow);
window.addEventListener("beforeunload", (e) => { if (!OFFICER.leaving && unsavedNow()) { e.preventDefault(); e.returnValue = ""; } });
const PT = { ko: {"tgLeft": "게임에서 쟁탈 가능 상태까지 남은 시간:", "tgNow": "⚔️ 지금 쟁탈 가능 상태", "tgEst": "72 / 24시간 주기로 추정한 값이에요. 누가 점령하면 다시 시작되니, 카운트다운을 다시 입력해 고쳐 주세요.", "title": "📋 거점 계획", "hint": "지도나 목록에서 거점을 탭한 뒤 🎯 목표, ✅ 우리 거점(보호 상태), ⚔️ 우리 거점(쟁탈 가능 상태)으로 표시하세요. 우리 거점은 게임 속 카운트다운을 한 번만 입력하면 페이지가 보호 상태 ⇄ 쟁탈 가능 상태를 알아서 전환합니다. 합계는 게임 규칙을 따릅니다: 같은 종류·같은 레벨만 중첩되지 않고, 레벨이나 종류가 다르면 항상 더해집니다.", "target": "🎯 목표", "held": "✅ 우리 거점 · 보호 상태", "vuln": "⚔️ 우리 거점 · 쟁탈 가능 상태", "clear": "✕ 지우기", "type": "거점", "buff": "버프", "now": "현재 (게임과 동일)", "after": "목표 포함", "nowNote": "\"현재\"는 게임의 점령 버프 화면처럼 쟁탈 가능 상태인 거점을 제외합니다. \"목표 포함\"은 우리가 보유한 모든 거점에 목표를 더해 계산합니다.", "conflict": "버프 충돌", "conflictBtn": "⚠️ 우리 거점 · 버프 충돌", "conflicts": "⚠️ 우리 거점 · 버프 충돌 (타이머로 자동 판단, 버프 없음)", "conflictAuto": "버프 충돌: 같은 종류·같은 레벨의 거점을 하나 더 보유하고 있고 그쪽이 더 오래 보호 상태입니다. 버프는 그 거점만 줍니다. (타이머 기준: 보호 시간이 더 많이 남은 쪽이 버프 충돌입니다.)", "heldR": "✅ 우리 거점", "ruinsT": "🏛️ 성채와 유적 (유적 쟁탈)", "ruinsNote": "버프는 없지만 회마다 시즌 포인트를 줍니다: 유적 1, 성채 2. 보유 중인 곳은 자동으로 다시 신청되고, 회마다 직접 추가 신청할 수 있는 건 유적 1곳 + 성채 1곳뿐입니다.", "ptsNow": "현재", "ptsAfter": "목표 포함", "ptsRow": "회당 시즌 포인트", "tooMany": "목표에 유적이나 성채가 1곳보다 많습니다 — 회마다 각각 1곳만 신청할 수 있습니다.", "targets": "🎯 목표", "helds": "✅ 우리 거점 · 보호 상태", "vulns": "⚔️ 우리 거점 · 쟁탈 가능 상태 (현재 버프 없음)", "none": "아직 없음", "save": "💾 계획 저장", "by": "내 이름", "saving": "저장 중…", "saved": "저장했습니다 ✅ 다른 간부는 새로고침하면 볼 수 있습니다.", "unsaved": "저장하지 않은 변경 사항", "last": "마지막 저장: {by} · {at}", "noKey": "저장하려면 간부용 GitHub 키가 필요합니다 (공지 탭에서 설정).", "errAuth": "GitHub 키가 거부되었습니다.", "errBusy": "다른 사람이 동시에 저장했습니다 — 다시 시도하세요.", "errNet": "GitHub에 연결할 수 없습니다 — 다시 시도하세요.", "planOnly": "📋 계획만 보기", "reset": "변경 취소", "prio": "⭐ 우선순위", "prioNone": "—", "rewards": "보상", "rewardsPh": "예: 이곳에서 받는 보상 (게임 내 정보 참고)", "note": "메모", "notePh": "예: 지난주 보유 연맹, 경쟁 정도", "dist": "우리 본부에서 {n}칸", "prioList": "⭐ 유적·성채 우선순위", "prioEmpty": "아직 우선순위가 없습니다 — 지도에서 유적이나 성채를 탭하고 숫자를 고르세요 (1 = 최우선).", "prioSave": "다른 간부가 볼 수 있도록 💾 계획 저장을 꼭 누르세요.", "toV": "⚔️ 쟁탈 가능 상태", "toP": "✅ 보호 상태", "noT": "타이머 없음 — 간부가 직접 바꿀 때만 상태가 바뀝니다.", "tmHint": "타이머 추가: 먼저 ✅ 우리 거점 · 보호 상태 또는 ⚔️ 우리 거점 · 쟁탈 가능 상태를 탭하면 게임 카운트다운 입력칸이 여기에 나타납니다. 🎯 목표 거점은 쟁탈 가능 상태까지 남은 시간을 입력할 수 있어요.", "leftP": "게임 속 보호 상태 남은 시간:", "leftV": "게임 속 쟁탈 가능 상태 남은 시간:", "dd": "일", "hh": "시간", "mm": "분", "setT": "타이머 설정", "clrT": "타이머 삭제", "cyc": "주기:", "cycNote": "타이머가 있으면 페이지가 보호 상태 ⇄ 쟁탈 가능 상태를 알아서 전환합니다. 거점을 잃으면 직접 다시 표시하세요."},
 ar: {"tgLeft": "الوقت المتبقي في اللعبة حتى تصبح مستضعفة:", "tgNow": "⚔️ مستضعفة الآن", "tgEst": "تقدير حسب دورة 72 / 24 ساعة — تبدأ من جديد عندما يأخذها أحد. اكتب العد التنازلي مرة أخرى للتصحيح.", "title": "📋 خطة المستوطنات", "hint": "اضغط على مستوطنة في الخريطة أو في القائمة، ثم ضع عليها 🎯 هدف، ✅ لنا (محمي)، ⚔️ لنا (مستضعف). للمستوطنات التي نملكها، أدخل العد التنازلي من اللعبة مرة واحدة وستتبدل الصفحة بين محمي ⇄ مستضعف تلقائيًا. المجاميع تتبع قاعدة اللعبة: فقط النوع نفسه بالمستوى نفسه لا يتراكم — المستوى المختلف أو النوع المختلف يُضاف دائمًا.", "target": "🎯 هدف", "held": "✅ لنا · محمي", "vuln": "⚔️ لنا · مستضعف", "clear": "✕ مسح", "type": "مستوطنة", "buff": "المكافأة", "now": "الآن (كما في اللعبة)", "after": "مع الأهداف", "nowNote": "\"الآن\" لا يحسب المستوطنات المستضعفة، مثل شاشة إيرادات الاحتلال في اللعبة. \"مع الأهداف\" يحسب كل ما نملكه بالإضافة إلى الأهداف.", "conflict": "تعارض المكافآت", "conflictBtn": "⚠️ لنا · تعارض المكافآت", "conflicts": "⚠️ لنا · تعارض المكافآت (محسوب من المؤقتات، بلا مكافأة)", "conflictAuto": "تعارض المكافآت: نملك مستوطنة أخرى من النوع والمستوى نفسيهما محمية منذ مدة أطول — هي وحدها تعطي المكافأة. (حسب المؤقتات: التي بقي لها وقت حماية أكثر هي المتعارضة.)", "heldR": "✅ لنا", "ruinsT": "🏛️ الحصون والمآوي (معركة المأوى)", "ruinsNote": "بلا مكافآت — تعطي نقاط موسم في كل مرحلة: المأوى 1، الحصن 2. التي نملكها تُسجَّل تلقائيًا من جديد؛ وفي كل مرحلة يمكننا التسجيل يدويًا في مأوى واحد إضافي + حصن واحد إضافي فقط.", "ptsNow": "الآن", "ptsAfter": "مع الأهداف", "ptsRow": "نقاط الموسم لكل مرحلة", "tooMany": "أكثر من مأوى واحد أو حصن واحد كأهداف — يمكن تسجيل واحد فقط من كل نوع في كل مرحلة.", "targets": "🎯 الأهداف", "helds": "✅ لنا · محمي", "vulns": "⚔️ لنا · مستضعف (بلا مكافأة حاليًا)", "none": "لا شيء بعد", "save": "💾 حفظ الخطة", "by": "اسمك", "saving": "جارٍ الحفظ…", "saved": "تم الحفظ ✅ سيراها الضباط الآخرون بعد تحديث الصفحة.", "unsaved": "تغييرات غير محفوظة", "last": "آخر حفظ بواسطة {by} · {at}", "noKey": "الحفظ يحتاج مفتاح GitHub الخاص بالضباط (يُضبط في تبويب النشر).", "errAuth": "تم رفض مفتاح GitHub.", "errBusy": "قام شخص آخر بالحفظ في اللحظة نفسها — حاول مرة أخرى.", "errNet": "تعذر الاتصال بـ GitHub — حاول مرة أخرى.", "planOnly": "📋 الخطة فقط", "reset": "تراجع عن التغييرات", "prio": "⭐ الأولوية", "prioNone": "—", "rewards": "الجوائز", "rewardsPh": "مثلًا: ماذا يعطي هذا (من معلومات اللعبة)", "note": "ملاحظة", "notePh": "مثلًا: من امتلكه الأسبوع الماضي، ومدى شدة المنافسة", "dist": "{n} مربع من مقرنا", "prioList": "⭐ أولوية المآوي والحصون", "prioEmpty": "لم تُحدَّد أولوية بعد — اضغط على مأوى أو حصن في الخريطة واختر رقمًا (1 = الأفضل).", "prioSave": "تذكّر الضغط على 💾 حفظ الخطة ليراها الضباط الآخرون.", "toV": "⚔️ مستضعف", "toP": "✅ محمي", "noT": "بلا مؤقت — تتغير الحالة فقط عندما يغيرها أحد الضباط.", "tmHint": "لإضافة مؤقت: اضغط أولًا على ✅ لنا · محمي أو ⚔️ لنا · مستضعف — ستظهر هنا خانات العد التنازلي من اللعبة. للمستوطنة 🎯 الهدف: اكتب كم بقي حتى تصبح مستضعفة.", "leftP": "وقت الحماية المتبقي في اللعبة:", "leftV": "وقت الاستضعاف المتبقي في اللعبة:", "dd": "ي", "hh": "س", "mm": "د", "setT": "ضبط المؤقت", "clrT": "إزالة المؤقت", "cyc": "الدورة:", "cycNote": "مع المؤقت تتبدل الصفحة بين محمي ⇄ مستضعف تلقائيًا. إذا خسرنا مستوطنة، ضع علامتها من جديد يدويًا."},
 pt: {"tgLeft": "Tempo no jogo até ficar Vulnerável:", "tgNow": "⚔️ Vulnerável agora", "tgEst": "Estimado pelo ciclo de 72 h / 24 h — recomeça quando alguém o toma. Digite a contagem de novo para corrigir.", "title": "📋 Plano dos Postos Avançados", "hint": "Toque num Posto Avançado no mapa ou na lista e marque como 🎯 Alvo, ✅ Nosso (Protegido), ⚔️ Nosso (Vulnerável). Nos nossos, digite uma vez a contagem regressiva do jogo e a página troca Protegido ⇄ Vulnerável sozinha. Os totais seguem a regra do jogo: só o mesmo tipo no mesmo nível não acumula — nível diferente ou tipo diferente sempre somam.", "target": "🎯 Alvo", "held": "✅ Nosso · Protegido", "vuln": "⚔️ Nosso · Vulnerável", "clear": "✕ Limpar", "type": "Posto Avançado", "buff": "Bônus", "now": "Agora (como no jogo)", "after": "Com os alvos", "nowNote": "\"Agora\" deixa de fora os Postos Avançados Vulneráveis, como a tela de bônus de ocupação do jogo. \"Com os alvos\" conta tudo o que temos mais os alvos.", "conflict": "Conflito de bônus", "conflictBtn": "⚠️ Nosso · Conflito de bônus", "conflicts": "⚠️ Nosso · Conflito de bônus (calculado pelos timers, sem bônus)", "conflictAuto": "Conflito de bônus: temos outro do mesmo tipo e nível que está Protegido há mais tempo — só esse dá o bônus. (Pelos timers: o que tem mais tempo de Protegido restante é o conflito.)", "heldR": "✅ Nosso", "ruinsT": "🏛️ Fortalezas e Santuários (Batalha do Santuário)", "ruinsNote": "Sem bônus — dão pontos de temporada a cada fase: Santuário 1, Fortaleza 2. Os que já temos se inscrevem de novo sozinhos; a cada fase só podemos inscrever ativamente mais 1 Santuário + mais 1 Fortaleza.", "ptsNow": "Agora", "ptsAfter": "Com os alvos", "ptsRow": "Pontos de temporada por fase", "tooMany": "Mais de 1 Santuário ou 1 Fortaleza como alvo — só dá para inscrever 1 de cada por fase.", "targets": "🎯 Alvos", "helds": "✅ Nossos · Protegidos", "vulns": "⚔️ Nossos · Vulneráveis (sem bônus agora)", "none": "Nenhum ainda", "save": "💾 Salvar plano", "by": "Seu nome", "saving": "Salvando…", "saved": "Salvo ✅ Os outros oficiais veem depois de atualizar.", "unsaved": "Mudanças não salvas", "last": "Salvo por último por {by} · {at}", "noKey": "Para salvar é preciso a chave do GitHub dos oficiais (configurada na aba Post).", "errAuth": "A chave do GitHub foi recusada.", "errBusy": "Outra pessoa salvou no mesmo momento — tente de novo.", "errNet": "Não foi possível conectar ao GitHub — tente de novo.", "planOnly": "📋 Só o plano", "reset": "Desfazer mudanças", "prio": "⭐ Prioridade", "prioNone": "—", "rewards": "Recompensas", "rewardsPh": "ex.: o que este dá (pelas informações do jogo)", "note": "Observação", "notePh": "ex.: quem ficou com ele na semana passada, quão disputado é", "dist": "{n} casas do nosso QG", "prioList": "⭐ Prioridade de Santuários e Fortalezas", "prioEmpty": "Nenhuma prioridade definida ainda — toque num Santuário ou Fortaleza no mapa e escolha um número (1 = melhor).", "prioSave": "Lembre de tocar em 💾 Salvar plano para os outros oficiais verem.", "toV": "⚔️ Vulnerável", "toP": "✅ Protegido", "noT": "Sem timer — o status só muda quando um oficial muda.", "tmHint": "Para adicionar um timer: primeiro toque em ✅ Nosso · Protegido ou ⚔️ Nosso · Vulnerável — as caixas para a contagem regressiva do jogo aparecem aqui. Num 🎯 Alvo: digite quanto falta para ficar Vulnerável.", "leftP": "Tempo restante como Protegido no jogo:", "leftV": "Tempo restante como Vulnerável no jogo:", "dd": "d", "hh": "h", "mm": "m", "setT": "Definir timer", "clrT": "Remover timer", "cyc": "Ciclo:", "cycNote": "Com um timer a página troca Protegido ⇄ Vulnerável sozinha. Se perdermos um Posto Avançado, marque de novo à mão."},

  en: { title: "📋 Outpost plan", hint: "Tap an Outpost on the map or in the list, then mark it 🎯 Target, ✅ Ours (Protected), ⚔️ Ours (Vulnerable) For ours, type the countdown from the game once and the page switches Protected ⇄ Vulnerable by itself. Totals follow the in-game rule: only the same type at the same level does not stack — a different level or a different type always adds up.",
        target: "🎯 Target", held: "✅ Ours · Protected", vuln: "⚔️ Ours · Vulnerable", clear: "✕ Clear", type: "Outpost", buff: "Buff", now: "Now (as in game)", after: "With targets",
        nowNote: "\"Now\" leaves out Vulnerable Outposts, like the in-game Occupation Buff screen. \"With targets\" counts everything we hold plus the targets.",
        conflict: "Buff conflict", conflictBtn: "⚠️ Ours · Buff conflict", conflicts: "⚠️ Ours · Buff conflict (worked out from the timers, no buff)",
        conflictAuto: "Buff conflict: we hold another one of the same type and level that has been Protected longer — only that one gives the buff. (From the timers: the one with more Protected time left is the conflict.)", heldR: "✅ Ours", ruinsT: "🏛️ Fortresses & Sanctuaries (Sanctuary Battle)",
        ruinsNote: "No buffs — they give season points each phase: Sanctuary 1, Fortress 2. The ones we hold sign up again by themselves; each phase we can actively sign up for only 1 more Sanctuary + 1 more Fortress.",
        ptsNow: "Now", ptsAfter: "With targets", ptsRow: "Season points per phase", tooMany: "More than 1 Sanctuary or 1 Fortress as targets — only 1 of each can be signed up per phase.", targets: "🎯 Targets", helds: "✅ Ours · Protected", vulns: "⚔️ Ours · Vulnerable (no buff right now)", none: "None yet", save: "💾 Save plan", by: "Your name", saving: "Saving…",
        saved: "Saved ✅ Other officers see it after a refresh.", unsaved: "Unsaved changes", last: "Last saved by {by} · {at}",
        noKey: "Saving needs the officer GitHub key (set up on the Post tab).", errAuth: "The GitHub key was refused.", errBusy: "Someone else saved at the same moment — try again.", errNet: "Couldn't reach GitHub — try again.",
        planOnly: "📋 Plan only", reset: "Undo changes",
        prio: "⭐ Priority", prioNone: "—", rewards: "Rewards", rewardsPh: "e.g. what this one gives (from the in-game info)", note: "Note", notePh: "e.g. who held it last week, how contested",
        dist: "{n} tiles from our HQ", prioList: "⭐ Sanctuary & Fortress priority", prioEmpty: "No priority set yet — tap a Sanctuary or Fortress on the map and pick a number (1 = best).",
        prioSave: "Remember to press 💾 Save plan so other officers see it.",
        toV: "⚔️ Vulnerable", toP: "✅ Protected", noT: "No timer — the status only changes when an officer changes it.",
        tmHint: "To add a timer: first tap ✅ Ours · Protected or ⚔️ Ours · Vulnerable — the boxes for the in-game countdown appear here. For a 🎯 Target: type how long until it turns Vulnerable.",
        tgLeft: "Time left in game until it turns Vulnerable:", tgNow: "\u2694\ufe0f Vulnerable now", tgEst: "Estimated from the 72 h / 24 h cycle \u2014 it starts again when someone takes it. Type the countdown again to correct it.",
        leftP: "Protected time left in game:", leftV: "Vulnerable time left in game:", dd: "d", hh: "h", mm: "m", setT: "Set timer", clrT: "Remove timer",
        cyc: "Cycle:", cycNote: "With a timer the page switches Protected ⇄ Vulnerable by itself. If we lose an Outpost, mark it again by hand." },
  zh: { title: "📋 據點規劃", hint: "點地圖或清單上的據點，再標成 🎯 目標、✅ 已佔領（保護狀態）、⚔️ 已佔領（可爭奪狀態）。已佔領的輸入一次遊戲裡的倒數，頁面就會自己切換保護 ⇄ 可爭奪。總計依遊戲規則：只有同類型、同等級不疊加；不同等級或不同類型都會加上去。",
        target: "🎯 目標", held: "✅ 已佔領・保護", vuln: "⚔️ 已佔領・可爭奪", clear: "✕ 清除", type: "據點", buff: "增益", now: "目前（同遊戲）", after: "加上目標",
        nowNote: "「目前」不算可爭奪狀態的據點，和遊戲「佔領增益」畫面一樣；「加上目標」是我們佔領的全部加上目標。",
        conflict: "增益衝突", conflictBtn: "⚠️ 已佔領・增益衝突", conflicts: "⚠️ 已佔領・增益衝突（依計時自動判斷，沒有增益）",
        conflictAuto: "增益衝突：我們還有另一座同類型、同等級、保護比較久的，只有那座有增益。（依計時判斷：保護時間剩比較多的那座就是增益衝突。）", heldR: "✅ 已佔領", ruinsT: "🏛️ 要塞與遺跡（遺跡爭奪）",
        ruinsNote: "沒有增益，但每期給賽季積分：遺跡 1 分、要塞 2 分。已佔領的會自動報名；每期只能再主動報名 1 座遺跡 + 1 座要塞。",
        ptsNow: "目前", ptsAfter: "加上目標", ptsRow: "每期賽季積分", tooMany: "目標裡有超過 1 座遺跡或 1 座要塞 — 每期各只能主動報名 1 座。", targets: "🎯 目標", helds: "✅ 已佔領・保護狀態", vulns: "⚔️ 已佔領・可爭奪狀態（目前沒有增益）", none: "還沒有", save: "💾 儲存規劃", by: "你的名字", saving: "儲存中…",
        saved: "已儲存 ✅ 其他幹部重新整理後就會看到。", unsaved: "有變更還沒儲存", last: "最後由 {by} 儲存 · {at}",
        noKey: "儲存需要幹部的 GitHub 金鑰（在公告分頁設定）。", errAuth: "GitHub 金鑰被拒絕。", errBusy: "剛好有人同時儲存，請再試一次。", errNet: "連不上 GitHub，請再試一次。",
        planOnly: "📋 只看規劃", reset: "復原變更",
        prio: "⭐ 優先順序", prioNone: "—", rewards: "獎勵", rewardsPh: "例如這個遺跡給什麼（遊戲內資訊）", note: "備註", notePh: "例如上週誰佔領、競爭多激烈",
        dist: "距離我們總部 {n} 格", prioList: "⭐ 遺跡與要塞優先順序", prioEmpty: "還沒設定優先順序：在地圖上點一個遺跡或要塞，選數字（1 = 最優先）。",
        prioSave: "記得按「💾 儲存規劃」，其他幹部才看得到。",
        toV: "⚔️ 可爭奪", toP: "✅ 保護", noT: "沒有計時 — 狀態只會在幹部手動改的時候變。",
        tmHint: "要設計時：先點 ✅ 已佔領・保護 或 ⚔️ 已佔領・可爭奪，這裡就會出現輸入遊戲倒數的格子。🎯 目標則是輸入還有多久變成可爭奪狀態。",
        tgLeft: "遊戲裡距離可爭奪狀態還有：", tgNow: "⚔️ 現在可爭奪", tgEst: "依 72 / 24 小時循環推算；有人打下來就會重新計算，請重新輸入倒數修正。",
        leftP: "遊戲裡保護狀態剩下：", leftV: "遊戲裡可爭奪狀態剩下：", dd: "天", hh: "時", mm: "分", setT: "設定計時", clrT: "移除計時",
        cyc: "循環：", cycNote: "設了計時，頁面會自己切換 保護 ⇄ 可爭奪。據點被打掉的話，請手動重新標示。" },
};
const pt = (k) => (PT[lang] || PT.en)[k];
Object.assign(PT.en, {"gmIn": "in {t}", "gmPast": "passed", "gmOther": "Other", "gmHere": "📣 Battle time this phase ({d}, UTC)", "gmT": "📣 Text for the game chat (UTC)", "gmHow": "Pick each target's battle hour (the countdown next to it is what the game shows); the text below is ready to paste in the game.", "gmCopy": "Copy"});
Object.assign(PT.zh, {"gmIn": "倒數 {t}", "gmPast": "已過", "gmOther": "其他", "gmHere": "📣 這一期的爭奪時間（{d}，UTC）", "gmT": "📣 貼到遊戲裡的文字（UTC）", "gmHow": "選每個目標的爭奪時間（旁邊的倒數就是遊戲裡顯示的），下面的文字可以直接複製貼到遊戲裡。", "gmCopy": "複製"});
Object.assign(PT.pt, {"gmIn": "em {t}", "gmPast": "já passou", "gmOther": "Outra", "gmHere": "📣 Hora da batalha nesta fase ({d}, UTC)", "gmT": "📣 Texto para o chat do jogo (UTC)", "gmHow": "Escolha a hora da batalha de cada alvo (a contagem ao lado é a que o jogo mostra); o texto abaixo está pronto para colar no jogo.", "gmCopy": "Copiar"});
Object.assign(PT.ar, {"gmIn": "بعد {t}", "gmPast": "انتهى", "gmOther": "آخر", "gmHere": "📣 وقت المعركة في هذه المرحلة ({d}، UTC)", "gmT": "📣 نص لدردشة اللعبة (UTC)", "gmHow": "اختر ساعة المعركة لكل هدف (العد التنازلي بجانبها هو ما تعرضه اللعبة)؛ النص أدناه جاهز للصق في اللعبة.", "gmCopy": "نسخ"});
Object.assign(PT.ko, {"gmIn": "{t} 후", "gmPast": "지남", "gmOther": "기타", "gmHere": "📣 이번 회 쟁탈 시간 ({d}, UTC)", "gmT": "📣 게임 채팅용 문구 (UTC)", "gmHow": "목표마다 쟁탈 시간을 고르면(옆의 카운트다운이 게임에 나오는 값이에요) 아래 문구를 게임에 바로 붙여 넣을 수 있어요.", "gmCopy": "복사"});
/* 📣 text for the game chat (Sherry 2026-11-25): "I tick this phase's targets, type the time, and get: the time, which Fortress, and in brackets how far
   it is from our HQ — all UTC, simple, to paste in the game." One line per 🎯 Sanctuary / Fortress target, always in English (the game translates),
   earliest first. The times are typed here only for this text: kept on this device, never saved in the plan. */
Object.assign(PT.en, {"gmDay": "Battle day: {d} (UTC)", "gmRmOk": "⏰ Saved as reminders, 10 minutes before each: {l}", "gmRmWait": "⏰ Saving the reminders…", "gmRmErr": "⚠️ The reminders were not saved. Open 📅 Events → ⏱️ and add them there.", "gmRmOff": "⏰ No reminder: no time typed yet, or the time has passed.", "gmHopT": "🧭 From one target to the next", "gmHq": "from HQ", "gmStay": "staying there is closer", "gmHome": "from home is closer", "gmEven": "about the same"});
Object.assign(PT.zh, {"gmDay": "爭奪日：{d}（UTC）", "gmRmOk": "⏰ 已自動存成提醒，各提前 10 分鐘：{l}", "gmRmWait": "⏰ 正在存成提醒…", "gmRmErr": "⚠️ 提醒沒有存成功。請到 📅 活動 → ⏱️ 手動加。", "gmRmOff": "⏰ 沒有提醒：還沒輸入時間，或時間已經過了。", "gmHopT": "🧭 從上一個目標到下一個", "gmHq": "從總部", "gmStay": "留在原地比較近", "gmHome": "從家裡出發比較近", "gmEven": "差不多"});
Object.assign(PT.pt, {"gmDay": "Dia da batalha: {d} (UTC)", "gmRmOk": "⏰ Salvo como lembretes, 10 minutos antes de cada: {l}", "gmRmWait": "⏰ Salvando os lembretes…", "gmRmErr": "⚠️ Os lembretes não foram salvos. Abra 📅 Eventos → ⏱️ e adicione lá.", "gmRmOff": "⏰ Sem lembrete: nenhuma hora digitada ainda, ou a hora já passou.", "gmHopT": "🧭 De um alvo ao seguinte", "gmHq": "do QG", "gmStay": "ficar lá é mais perto", "gmHome": "sair de casa é mais perto", "gmEven": "quase igual"});
Object.assign(PT.ar, {"gmDay": "يوم المعركة: {d} (UTC)", "gmRmOk": "⏰ حُفظت كتذكيرات، قبل كل واحد بـ 10 دقائق: {l}", "gmRmWait": "⏰ جارٍ حفظ التذكيرات…", "gmRmErr": "⚠️ لم تُحفظ التذكيرات. افتح 📅 الفعاليات ← ⏱️ وأضفها هناك.", "gmRmOff": "⏰ لا تذكير: لم يُكتب وقت بعد، أو أن الوقت قد مضى.", "gmHopT": "🧭 من هدف إلى الذي يليه", "gmHq": "من المقر", "gmStay": "البقاء هناك أقرب", "gmHome": "الانطلاق من المدينة أقرب", "gmEven": "متقاربان"});
Object.assign(PT.ko, {"gmDay": "쟁탈일: {d} (UTC)", "gmRmOk": "⏰ 알림으로 저장됨, 각각 10분 전: {l}", "gmRmWait": "⏰ 알림 저장 중…", "gmRmErr": "⚠️ 알림이 저장되지 않았어요. 📅 이벤트 → ⏱️에서 직접 추가하세요.", "gmRmOff": "⏰ 알림 없음: 아직 시간을 입력하지 않았거나 시간이 지났어요.", "gmHopT": "🧭 한 목표에서 다음 목표로", "gmHq": "본부에서", "gmStay": "거기 남는 쪽이 더 가까워요", "gmHome": "집에서 출발하는 쪽이 더 가까워요", "gmEven": "거의 같아요"});
/* The times are for this phase's battle day only (the Friday of the phase week), so they are kept with the week they were typed in and dropped
   when the next phase starts — otherwise last week's times would turn into reminders for this week. */
const gmWeek = () => Math.floor((Date.now() - RW_P1) / RW_WK), gmDay = () => RW_P1 + gmWeek() * RW_WK + 6 * 864e5;   // Sat-based phase week → its Friday, 00:00 UTC
/* Read again every time it is shown (Sherry 2026-12-04: "the 🗂️ sign-up and the map are not connected"): 🗂️ My workspace writes the same store
   after this file has loaded, and it also leaves which Fortresses / Sanctuaries were signed up for (s) — those are listed here too, not only the 🎯 ones. */
/* One store, two alliances (Sherry 2026-12-04: "you mixed NXS and nxs together"): t + s = NXS (t also written by 🗂️ My workspace, s = what it signed
   up for), tf = nxs (typed on this map only). GM_T is the table of the alliance being looked at; the sign-up list counts for NXS only.
   Older data kept nxs times inside t: whatever is not a signed-up one moves to tf once. */
let GM_T = {}, GM_SU = [], GM_ALL = { t: {}, tf: {}, s: [], sx: [] };   // sx = what nxs signed up for (🗂️ My workspace, since 2026-12-15)
const gmLoad = () => { try { const v = JSON.parse(localStorage.getItem("nxs-ruins-times") || "{}") || {}, cur = v.w === gmWeek(), t = cur && v.t && typeof v.t === "object" ? v.t : {}, s = cur && Array.isArray(v.s) ? v.s : [];
  const tf = cur && v.tf && typeof v.tf === "object" ? v.tf : null, main = tf || !s.length ? t : Object.fromEntries(Object.entries(t).filter(([k]) => s.includes(k)));
  GM_ALL = { t: main, tf: tf || (s.length ? Object.fromEntries(Object.entries(t).filter(([k]) => !s.includes(k))) : {}), s, sx: cur && Array.isArray(v.sx) ? v.sx : [] }; } catch (e) {}
  const f = curW() === "f"; GM_T = f ? GM_ALL.tf : GM_ALL.t; GM_SU = f ? GM_ALL.sx : GM_ALL.s; };
const gmList = () => { gmLoad(); return B.filter((x) => !isOp(x) && (st(x) === "target" || GM_SU.includes(x.id))); };
const gmAt = (b) => { const m = /^(\d\d):(\d\d)$/.exec(GM_T[b.id] || ""); return m ? gmDay() + (+m[1] * 60 + +m[2]) * 60000 : 0; };
const gmSorted = (L) => L.filter((b) => GM_T[b.id]).sort((p, q) => (GM_T[p.id] < GM_T[q.id] ? -1 : GM_T[p.id] > GM_T[q.id] ? 1 : 0));
/* ⏰ the times become ⏱️ timed reminders by themselves (Sherry 2026-11-25: "once I type the start time, make it a reminder — not something I have
   to enter again"). The Events tab owns those reminders, so it is loaded and handed the list (OFFICER.timedFrom): ours carry src "map", are
   replaced as a set, and the ones typed by hand on 📅 Events are left alone. One save, a few seconds after the last change. Needs ✏️ on Events. */
let gmRmTimer = 0, gmRmState = "";
const gmRmText = (L) => { const S2 = gmSorted(L).filter((b) => gmAt(b) > Date.now());
  return gmRmState === "wait" ? pt("gmRmWait") : gmRmState === "err" ? pt("gmRmErr") : gmRmState === "ok" ? (S2.length ? pt("gmRmOk").replace("{l}", S2.map((b) => GM_T[b.id] + " " + gmName(b)).join(", ")) : pt("gmRmOff")) : ""; };
function gmRemind(L) {
  if (!OFFICER.can("events", "edit")) return;
  clearTimeout(gmRmTimer); gmRmState = "wait"; if ($("km_gmRm")) $("km_gmRm").textContent = gmRmText(L);
  gmRmTimer = setTimeout(async () => { let r = "error";
    try { await OFFICER.ensure("events"); if (OFFICER.timedFrom) r = await OFFICER.timedFrom(curW() === "f" ? "mapx" : "map", L.filter((b) => gmAt(b)).map((b) => ({ key: b.id, ev: "sanctuary-battle", label: gmName(b) + (curW() === "f" ? " (nxs)" : ""), at: gmAt(b) }))); } catch (e) { r = "error"; }
    gmRmState = r === "error" ? "err" : "ok"; if ($("km_gmRm")) $("km_gmRm").textContent = gmRmText(L); }, 2500);
}
/* 🧭 from one target to the next, in time order (Sherry 2026-11-25: "work out the distance between the Sanctuaries too, in time order — so we know,
   if we teleport there, whether to do the next one from that spot or teleport home first"). Shown on the page only, not in the text for the game. */
const gmHops = (L) => { const S2 = gmSorted(L), out = [];
  for (let i = 1; i < S2.length; i++) { const a = S2[i - 1], b = S2[i], d = Math.round(Math.hypot(a.x - b.x, a.y - b.y)), h = hqDist(b);
    out.push(`${gmName(a)} → ${gmName(b)}: ${d} km (${gmMarch(d)})` + (h != null ? ` · ${pt("gmHq")} ${h} km (${gmMarch(h)}) → ${Math.abs(d - h) <= 5 ? pt("gmEven") : d < h ? pt("gmStay") : pt("gmHome")}` : "")); }
  return out; };
const gmHopHtml = (L) => { const H = gmHops(L); return H.length ? `<div class="pl-sub" style="margin-top:10px">${esc(pt("gmHopT"))}</div>${H.map((x) => `<div class="muted" dir="ltr" style="font-size:13px">${esc(x)}</div>`).join("")}` : ""; };
const gmName = (b) => (b.kind === "fortress" ? "F" : "S") + b.n;   // Sherry 2026-11-25: "S2, F12 is enough"; distance in km, as the game shows it (1 tile = 1 km)
/* March time (measured by Sherry 2026-11-25 on two accounts, March Speed bonus 25% and 10%; Project doc claude/march-time-2026-11-25.md):
   time = 5.07 s × km^0.854 ÷ (1 + bonus) — a curve, short marches take longer per km; bonuses add up. Six marches from 49 to 401 km (gathering out
   and back, a solo beast march, an alliance building) fit within 3%; on a building 集結 and a solo attack take the same time. Beast rallies are
   faster and do not follow it. Not yet measured on a Sanctuary / Fortress itself.
   A range, not one number (Sherry: "work out a range — a bit faster and a bit slower"): slow end = only the bonus every member has (alliance tech 5%
   + the Frontier Lodges marked ✅ Ours), plus 3%; fast end = 5 points more of one's own (the island gives 5 on both accounts).
   Whole minutes: slow end rounded up, fast end rounded down. */
const GM_K = 5.07, GM_P = 0.854, GM_TECH = 5, GM_OWN = 5, GM_SLOW = 1.03;
const gmBonus = () => (GM_TECH + (totals(["held"]).lodge || 0)) / 100;
const gmMarch = (km) => { const base = GM_K * Math.pow(km, GM_P), hi = Math.ceil(base * GM_SLOW / (1 + gmBonus()) / 60), lo = Math.max(1, Math.floor(base / (1 + gmBonus() + GM_OWN / 100) / 60));
  return (lo < hi ? lo + "-" + hi : "~" + hi) + " min"; };
const gmText = (L) => L.map((b, i) => [GM_T[b.id] || "~", i, b]).sort((p, q) => (p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : p[1] - q[1]))
  .map(([t, , b]) => { const d = hqDist(b); return `${t !== "~" ? t + " UTC " : ""}${gmName(b)}${d != null ? ` (${d} km, march ${gmMarch(d)})` : ""}`; }).join("\n");
const gmHtml = (L) => !L.length ? "" : `<div id="km_gm" style="margin-top:10px"><div class="pl-sub">${esc(pt("gmT"))}</div><div class="muted" style="font-size:12px">${esc(pt("gmHow"))} ${esc(pt("gmDay").replace("{d}", new Date(gmDay()).toISOString().slice(5, 10)))}</div>
  ${L.map((b) => `<div style="margin-top:8px"><span>${b.kind === "fortress" ? "◆" : "●"} ${esc(nm(b))}</span>${gmPick(b.id)}</div>`).join("")}
  <pre id="km_gmOut" dir="ltr" style="white-space:pre-wrap;margin:8px 0 6px;padding:8px 10px;border:1px solid var(--rule);border-radius:8px;font:inherit;user-select:all">${esc(gmText(L))}</pre>
  <button type="button" class="btn small" id="km_gmCp">${esc(pt("gmCopy"))}</button>
  <div class="muted" id="km_gmRm" style="font-size:12px;margin-top:6px">${esc(gmRmText(L))}</div><div id="km_gmHop">${gmHopHtml(L)}</div></div>`;
const gmPut = (id, v) => { if (v) GM_T[id] = v; else delete GM_T[id]; try { localStorage.setItem("nxs-ruins-times", JSON.stringify({ w: gmWeek(), t: GM_ALL.t, tf: GM_ALL.tf, s: GM_ALL.s, sx: GM_ALL.sx })); } catch (e) {} };
/* the time typed on the Sanctuary / Fortress itself (its own panel): same store, the 📣 card is redrawn and the reminders follow */
function gmSet(id, v) { gmPut(id, v); const L = gmList();
  document.querySelectorAll(`[data-gmp="${id}"]`).forEach((el) => { el.outerHTML = gmPick(id); }); gmPickWire();
  if ($("km_gmOut")) { $("km_gmOut").textContent = gmText(L); $("km_gmHop").innerHTML = gmHopHtml(L); }
  gmRemind(L); }
/* The game offers fixed battle hours and shows only a countdown (Sherry 2026-11-26: "the five sign-up times are 3, 9, 13, 14, 17 … the game only
   shows how long is left, so say that next to each hour"). One tap picks the hour; tapping it again clears it. The box is for any other time. */
const GM_SLOTS = ["03:00", "09:00", "13:00", "14:00", "17:00"];
const gmLeft = (hm) => { const ms = gmDay() + (+hm.slice(0, 2) * 60 + +hm.slice(3)) * 60000 - Date.now(); if (ms <= 0) return pt("gmPast");
  const m = Math.floor(ms / 60000), d = Math.floor(m / 1440); return pt("gmIn").replace("{t}", (d ? d + pt("dd") + " " : "") + String(Math.floor(m % 1440 / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0")); };
const gmPick = (id) => `<div data-gmp="${id}" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;align-items:center">${GM_SLOTS.map((x) => `<button type="button" data-s="${x}" style="border:1px solid ${GM_T[id] === x ? "#b8860b" : "var(--rule)"};background:${GM_T[id] === x ? "#ffd34d" : "var(--panel-2)"};color:${GM_T[id] === x ? "#3d2a00" : "var(--text)"};border-radius:8px;padding:5px 9px;font:inherit;font-size:13px;cursor:pointer"><b>${x}</b> <span data-hm="${x}" style="opacity:.75;font-size:12px">${esc(gmLeft(x))}</span></button>`).join("")}<label style="display:flex;gap:4px;align-items:center;font-size:12px" class="muted">${esc(pt("gmOther"))}<input type="time" data-gmo value="${esc(GM_T[id] && !GM_SLOTS.includes(GM_T[id]) ? GM_T[id] : "")}" style="max-width:120px"></label></div>`;
function gmPickWire() { document.querySelectorAll("[data-gmp]").forEach((el) => { const id = el.dataset.gmp;
  el.querySelectorAll("[data-s]").forEach((x) => x.onclick = () => gmSet(id, GM_T[id] === x.dataset.s ? "" : x.dataset.s));
  const o = el.querySelector("[data-gmo]"); if (o) o.onchange = () => gmSet(id, o.value); }); }
setInterval(() => document.querySelectorAll("[data-gmp] [data-hm]").forEach((x) => { x.textContent = gmLeft(x.dataset.hm); }), 30000);
function gmWire(L) {
  if (!$("km_gm")) return;
  gmPickWire();
  $("km_gmCp").onclick = () => { try { navigator.clipboard.writeText(gmText(L)).then(() => { $("km_gmCp").textContent = T("copied"); setTimeout(() => { if ($("km_gmCp")) $("km_gmCp").textContent = pt("gmCopy"); }, 1500); }, () => {}); } catch (e) {} };
}
/* total % per type for a set of statuses — one count per (type, level) */
function totals(states) {
  const seen = new Set(), sum = {};
  for (const b of B) if (b.kind === "outpost" && states.includes(st(b)) && !seen.has(b.t + b.lv)) { seen.add(b.t + b.lv); sum[b.t] = (sum[b.t] || 0) + b.buff; }
  return sum;
}
/* 👀 look-only marks from a link: #map?look=387-717~UNI~r,588-327~替代~g (r = red, g = green, b = blue). Never saved. */
function lookHtml() {
  const q = (location.hash.split("?")[1] || ""), v = new URLSearchParams(q).get("look"); if (!v) return "";
  const C = { r: "#ff3b30", g: "#22c55e", b: "#3b82f6", y: "#facc15" };
  return v.split(",").map((e) => { const [xy, label = "", c = "r"] = e.split("~"), m = (xy || "").match(/^(\d+)-(\d+)$/); if (!m) return "";
    const [X, Y] = P(+m[1], +m[2]), col = C[c] || C.r, t = esc(label).slice(0, 24);
    return `<g class="km-look" pointer-events="none"><circle cx="${X}" cy="${Y}" r="26" fill="none" stroke="${col}" stroke-width="6"/><circle cx="${X}" cy="${Y}" r="26" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 4"/>`
      + (t ? `<text x="${X}" y="${Y - 32}" text-anchor="middle" font-family="Arial" font-size="15" font-weight="800" fill="${col}" stroke="#000" stroke-width="3.5" paint-order="stroke">${t}</text>` : "") + `</g>`; }).join("");
}
window.addEventListener("hashchange", () => { if (/^#map/.test(location.hash)) drawPlan(); });
function drawPlan() {
  const g = $("km_planG"); if (!g) return;
  g.innerHTML = B.filter((b) => st(b)).map((b) => { const [X, Y] = P(b.x, b.y), s = st(b), r = b.kind === "fortress" ? 27 : b.kind === "sanctuary" ? 21 : 17;
    const d = `data-id="${b.id}" class="pl-mk" style="transform-origin:${X}px ${Y}px"`;   // same id as the marker → hidden together by the filter
    return s === "held" ? `<circle ${d} cx="${X}" cy="${Y}" r="${r}" fill="none" stroke="#3ddc84" stroke-width="4"/>`
      : s === "vuln" ? `<circle ${d} cx="${X}" cy="${Y}" r="${r}" fill="none" stroke="#ff6b4a" stroke-width="4"/>`
      : s === "conflict" ? `<circle ${d} cx="${X}" cy="${Y}" r="${r}" fill="none" stroke="#f5a623" stroke-width="4" stroke-dasharray="2 3"/>`
      : s === "reach" ? `<circle ${d} cx="${X}" cy="${Y}" r="${r}" fill="none" stroke="#5ac8fa" stroke-width="3.5"/>`
      : `<circle ${d} cx="${X}" cy="${Y}" r="${r}" fill="none" stroke="#ffe14d" stroke-width="3.5" stroke-dasharray="5 4"/>`; }).join("")
    // ⚔️ a 🎯 Target / 🔗 Can take Outpost that is Vulnerable right now (by its countdown): an orange outer ring and a ⚔ tag, so it stands out from the ones still Protected
    + B.filter((b) => { const g2 = tgSw(b); return g2 && g2.v; }).map((b) => { const [X, Y] = P(b.x, b.y);
      return `<g data-id="${b.id}" class="pl-mk" style="transform-origin:${X}px ${Y}px"><circle cx="${X}" cy="${Y}" r="23" fill="none" stroke="#ff6b4a" stroke-width="3"/><circle cx="${X + 17}" cy="${Y - 17}" r="10" fill="#ff6b4a" stroke="#3d1206" stroke-width="2"/><text x="${X + 17}" y="${Y - 12.5}" text-anchor="middle" font-size="12">⚔</text></g>`; }).join("")
    // ⭐ priority badge (gold circle with the number) at the top-right of a Sanctuary / Fortress
    + B.filter((b) => PRIOABLE(b) && SP(b).p).map((b) => { const [X, Y] = P(b.x, b.y), o = b.kind === "fortress" ? 20 : 15;
      const w = SP(b).p >= 10 ? 34 : 27, x0 = X + o + 3;   // gold "★n" tag to the right, clear of the name above
      return `<g data-id="${b.id}" class="pl-mk" style="transform-origin:${X}px ${Y}px"><rect x="${x0}" y="${Y - 10}" width="${w}" height="20" rx="10" fill="#ffd34d" stroke="#5a3d00" stroke-width="2"/><text x="${x0 + w / 2}" y="${Y + 4.5}" text-anchor="middle" font-family="Arial" font-size="12.5" font-weight="800" fill="#3d2a00">★${SP(b).p}</text></g>`; }).join("");
  /* 🏯 signed up in 🗂️ My workspace for the alliance shown (Sherry 2026-12-15: "the map should mark it by itself"): a dashed yellow ring unless already 🎯, and the final time above it */
  gmLoad();
  g.insertAdjacentHTML("beforeend", B.filter((b) => !isOp(b) && (GM_SU.includes(b.id) || GM_T[b.id])).map((b) => { const [X, Y] = P(b.x, b.y), r = (b.kind === "fortress" ? 27 : 21) + 5, tm = GM_T[b.id] || "";
    return `<g data-id="${b.id}" class="pl-mk" style="transform-origin:${X}px ${Y}px">${st(b) === "target" ? "" : `<circle cx="${X}" cy="${Y}" r="${r}" fill="none" stroke="#ffe14d" stroke-width="3" stroke-dasharray="3 3"/>`}${tm ? `<text x="${X}" y="${Y + r + 15}" text-anchor="middle" font-family="Arial" font-size="13" font-weight="800" fill="#ffe14d" stroke="#000" stroke-width="3.5" paint-order="stroke">${tm}</text>` : ""}</g>`; }).join(""));
  g.insertAdjacentHTML("beforeend", lookHtml());   // 👀 on top of everything
}
const refreshPlan = () => { drawPlan(); applyHidden(); renderInfo(); renderList(); renderPlan(); };
/* once a minute: update the countdowns; redraw everything when an Outpost switched state (not while typing) */
let lastSig = "";
const sig = () => B.filter((b) => isOp(b) && OR().t[pk(b)]).map((b) => st(b) + (tgSw(b) && tgSw(b).v ? "v" : "")).join();
setInterval(() => {
  if (!G || !$("km_plan")) return;
  const a = document.activeElement, typing = a && a.tagName === "INPUT" && a.closest("#pg-map, #pg-plan");
  if (sig() !== lastSig && !typing) { lastSig = sig(); refreshPlan(); return; }
  document.querySelectorAll("#pg-map [data-sw]").forEach((e) => e.textContent = left(+e.dataset.sw - Date.now()));
}, 60000);
function setStatus(id, v) {
  if (!ME()) return;
  const b = BY[id]; if (!PLANNABLE(b)) return;
  if (!isOp(b)) ruinsFresh();
  if (v) OW().o[pk(b)] = v; else delete OW().o[pk(b)];
  delete OW().t[pk(b)];   // a hand-set status starts without a timer — type the in-game countdown again
  if (v === "target") tmPull(b);
  if (!isOp(b)) { OW().h = OW().h || {}; if (v === "held") OW().h[pk(b)] = Date.now(); else delete OW().h[pk(b)]; }
  planMsg = ""; drawPlan(); applyHidden(); renderInfo(); renderList(); renderPlan();
}
/* 📍 Outpost reminders: when each of our Outposts (with a countdown) next turns Vulnerable, left in this browser for the ⏰ panel
   (nxs-outpost-times). The ⏰ panel tells whoever an admin ticked 📍 for in 👥 Officers, like the 🛠️ admin reminders. From the SAVED plan. */
function opTimes(P, K) {
  const cy = { p: (P.cyc && P.cyc.p) || 72, v: (P.cyc && P.cyc.v) || 24 }, PP = cy.p * 36e5, V = cy.v * 36e5, L = PP + V, now = Date.now(), out = [];
  for (const [t, lv, x, y] of K.outposts) {
    const k = x + "," + y, end = P.t && P.t[k]; let r = P.o && P.o[k]; if (r === "conflict") r = "held";
    /* 🎯 a hand-marked Target with a countdown is told too (Sherry 2026-11-26: "a special mark for targets that can be contested — and a reminder"):
       its timer is "the holder's protection ends at…", so it runs like a ✅ Protected one and the item carries tg. */
    const tg = r === "target"; if (tg) r = "held";
    if ((r !== "held" && r !== "vuln") || !end) continue;
    let st = r, nx = end;
    if (now >= end) { const e = now - end, base = end + Math.floor(e / L) * L, tt = e % L, first = r === "held" ? V : PP;
      if (tt < first) { st = r === "held" ? "vuln" : "held"; nx = base + first; } else nx = base + L; }
    const names = { en: ((K.types || []).find((a) => a[0] === t) || [])[1] || t };
    for (const l of Object.keys(K)) if (K[l] && K[l].types && K[l].types[t]) names[l] = K[l].types[t][0];
    out.push({ id: `op-${x}-${y}`, at: st === "held" ? nx : nx + PP, t, lv, x, y, names, ...(tg ? { tg: 1 } : {}) });
  }
  return out;
}
async function exportOutposts(P) {
  try {
    if (!P) { if (!(window.OfficerData && OfficerData.ready && OfficerData.ready())) return false; P = await OfficerData.fetchJson(PLAN_PATH); }
    if (!P || !P.o) return !!P;
    if (P !== PLAN) applyLiveTo(P, LIVE || await loadLive());   // 🎮 (the page's own PLAN already has it)
    await loadScripts(["data/kingdom-map.js"]);
    // 🏰 each alliance's own Outposts: an officer set to one alliance on 👥 is reminded of that alliance's only; everyone else of both, whichever alliance the page is switched to, each with its alliance in brackets at the end (Sherry 2026-11-22)
    const sd = OFFICER.side ? OFFICER.side() : "", fo = P.farm && P.farm.op, both = !sd;
    const mine = sd === "f" ? [] : opTimes(P, KINGDOM_MAP).map((x) => (both ? { ...x, al: "NXS" } : x)), theirs = sd === "m" || !fo ? [] : opTimes({ o: fo.o, t: fo.t, cyc: P.cyc }, KINGDOM_MAP).map((x) => ({ ...x, id: x.id + "-f", ...(both ? { al: "nxs" } : {}) }));
    localStorage.setItem("nxs-outpost-times", JSON.stringify({ updated: Date.now(), items: [...mine, ...theirs] }));
    if (window.NXSTimers && NXSTimers.setExt) NXSTimers.setExt("outposts", []);   // the old per-phone 🔔 switch is gone
    window.dispatchEvent(new Event("nxs-admin-todos")); return true;
  } catch (e) { return false; }
}
(function bootOp(n) { setTimeout(async () => { if (!(await exportOutposts()) && n < 30) bootOp(n + 1); }, 4000); })(0);   // on opening the officer page, once logged in
/* 🎁 what each targeted Fortress / Sanctuary would give (the phase picked on the rewards card) */
function gainHtml(L) {
  return `<div class="km-gain"><b>${esc(rwe("gainT", { ph: rwPhaseLabel() }))}</b>
    ${L.length ? `<ul>${L.map((b) => `<li>${b.kind === "fortress" ? "◆" : "●"} ${esc(nm(b))} → <b>${esc(rwText(b) || "—")}</b></li>`).join("")}</ul>` : `<div class="muted">${esc(rwe("gainNone"))}</div>`}
    <div class="muted" style="font-size:12px;margin-top:4px">${esc(rwe("gainNote"))}</div></div>`;
}
function renderPlan() {
  const now = totals(["held"]), after = totals(["held", "vuln", "conflict", "target", "reach"]);
  const fmt = (n) => n ? "+" + n + "%" : "—";
  const rows = G.types.map(([k]) => `<tr><td><span class="sw" style="background:${TY[k].c};display:inline-block;vertical-align:-2px;margin-right:6px"></span>${esc(typeName(k))}</td><td class="muted">${esc(buffName(k))}</td><td class="n">${fmt(now[k])}</td><td class="n${(after[k] || 0) > (now[k] || 0) ? " up" : ""}">${fmt(after[k])}</td></tr>`).join("");
  /* in-game "增益衝突": a second Outpost we hold with the same type + level as another one we hold */
  /* ⚠️ Buff conflict is worked out from the timers (isConflict above) */
  const list = (s) => { const L = B.filter((b) => isOp(b) && st(b) === s).map((b, i) => [anySw(b) || Infinity, i, b]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map((r) => r[2]);   // the one that switches soonest first; no timer → last
    const timed = L.some((b) => anySw(b));   // a list with timers: one Outpost per line, its clock time beside it in small print (outside the button)
    return L.length ? `<div class="chips">${L.map((b) => `<button type="button" class="chip${b.id === SEL ? " on" : ""}" data-id="${b.id}"><span class="sw" style="background:${TY[b.t].c};display:inline-block;width:10px;height:10px;vertical-align:-1px;margin-right:4px"></span>${esc(typeName(b.t))} Lv.${b.lv} · X${b.x} Y${b.y}${anySw(b) ? ` <span class="muted">${tgSw(b) && tgSw(b).v ? "⚔️ " : ""}⏱ <span data-sw="${anySw(b)}">${esc(left(anySw(b) - Date.now()))}</span></span>` : ""}${isConflict(b) ? ` <span style="color:#c0473a">⚠️ ${esc(pt("conflict"))}</span>` : ""}</button>${timed ? `<small class="muted" style="font-size:11.5px;align-self:center">${anySw(b) ? esc(swAt(anySw(b))) : ""}</small><span style="flex-basis:100%;height:0"></span>` : ""}`).join("")}</div>` : `<div class="muted" style="font-size:13px">${esc(pt("none"))}</div>`; };
  const cnt = (s) => B.filter((b) => isOp(b) && st(b) === s).length;
  /* Sanctuary Battle: season points per phase (Sanctuary 1, Fortress 2); one active sign-up of each kind per phase */
  const R = (s) => B.filter((b) => !isOp(b) && st(b) === s);
  const ptsOf = (L) => L.reduce((n, b) => n + (b.kind === "fortress" ? 2 : 1), 0);
  const rHeld = R("held"), rTgt = R("target"), gmL = gmList();
  const tooMany = rTgt.filter((b) => b.kind === "sanctuary").length > 1 || rTgt.filter((b) => b.kind === "fortress").length > 1;
  const rchips = (L) => L.length ? `<div class="chips">${L.map((b) => `<button type="button" class="chip${b.id === SEL ? " on" : ""}" data-id="${b.id}">${b.kind === "fortress" ? "◆" : "●"} ${esc(nm(b))} · X${b.x} Y${b.y}</button>`).join("")}</div>` : `<div class="muted" style="font-size:13px">${esc(pt("none"))}</div>`;
  const ruinsHtml = `<div class="pl-sub" style="margin-top:16px">${esc(pt("ruinsT"))}</div>
    <div class="muted" style="font-size:12px">${esc(pt("ruinsNote"))}</div>
    <table class="pl-tbl"><tr><th></th><th style="text-align:right">${esc(pt("ptsNow"))}</th><th style="text-align:right">${esc(pt("ptsAfter"))}</th></tr>
      <tr><td>${esc(pt("ptsRow"))}</td><td class="n">${ptsOf(rHeld)}</td><td class="n${rTgt.length ? " up" : ""}">${ptsOf(rHeld) + ptsOf(rTgt)}</td></tr></table>
    ${tooMany ? `<div style="color:#c0473a;font-size:12.5px;margin-top:6px">⚠️ ${esc(pt("tooMany"))}</div>` : ""}
    <div class="pl-sub">${esc(pt("targets"))} (${rTgt.length})</div>${rchips(rTgt)}${gmHtml(gmL)}
    <div class="pl-sub">${esc(pt("heldR"))} (${rHeld.length})</div>${rchips(rHeld)}
    ${gainHtml(rTgt)}
    <div id="km_sb" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--rule)"></div>`;
  let by = importBy; if (!by) { try { by = localStorage.getItem("nxs-plan-by") || ""; } catch (e) {} }
  $("km_plan").innerHTML = `<h3 style="margin-bottom:2px">${esc(pt("title"))}</h3><div class="muted" style="font-size:12.5px">${esc(pt("hint"))}</div>
    <div class="pl-sub">${esc(T("rulesT"))}</div><ul class="km-rules">${T("rules").map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
    ${PLAN.by ? `<div class="muted" style="font-size:12px;margin-top:10px">${esc(pt("last").replace("{by}", PLAN.by).replace("{at}", new Date(PLAN.at).toLocaleString(LOCALE(lang), { dateStyle: "medium", timeStyle: "short" })))}</div>` : ""}
    <table class="pl-tbl"><tr><th>${esc(pt("type"))}</th><th>${esc(pt("buff"))}</th><th style="text-align:right">${esc(pt("now"))}</th><th style="text-align:right">${esc(pt("after"))}</th></tr>${rows}</table>
    <div class="muted" style="font-size:12px;margin-top:6px">${esc(pt("nowNote"))}</div>
    <div class="pl-sub">${esc(rc("reaches"))} (${cnt("reach")})</div>${list("reach")}
    <div class="pl-sub">${esc(pt("targets"))} (${cnt("target")})</div>${list("target")}
    <div class="pl-sub">${esc(pt("helds"))} (${cnt("held")})</div>${list("held")}
    <div class="pl-sub">${esc(pt("vulns"))} (${cnt("vuln")})</div>${list("vuln")}
    <div class="pl-cyc muted">${esc(pt("cyc"))} ${ME() ? `<input id="cy_p" type="number" min="1" max="240" value="${CYC().p}">` : `<b>${CYC().p}</b>`} h ✅ → ${ME() ? `<input id="cy_v" type="number" min="1" max="240" value="${CYC().v}">` : `<b>${CYC().v}</b>`} h ⚔️ <span style="display:block;font-size:12px">${esc(pt("cycNote"))}</span></div>
    ${cnt("conflict") ? `<div class="pl-sub">${esc(pt("conflicts"))} (${cnt("conflict")})</div>${list("conflict")}` : ""}
    ${ruinsHtml}
    ${ME() ? `<div class="pl-save"><input id="pl_by" maxlength="30" placeholder="${esc(pt("by"))}" value="${esc(by)}"><button class="btn primary" id="pl_save" type="button"${dirty() ? "" : " disabled"}>${esc(pt("save"))}</button>${dirty() ? `<button class="btn" id="pl_reset" type="button">${esc(pt("reset"))}</button>` : ""}
      <span class="muted" style="font-size:12.5px">${esc(planMsg || (dirty() ? pt("unsaved") : ""))}</span></div>` : ""}`;
  // 💾 the same Save right under the map, so a change made on the map isn't forgotten
  const sb = $("km_saveBar");
  if (sb) { const show = (ME() || (PMODE && OFFICER.can("plan", "edit"))) && (dirty() || planMsg);
    sb.hidden = !show;
    if (show) { sb.innerHTML = `${dirty() ? `<button class="btn primary" id="pl_save2" type="button">${esc(pt("save"))}</button>` : ""}<span class="muted" style="font-size:12.5px">${esc(planMsg || pt("unsaved"))}</span>`;
      if ($("pl_save2")) $("pl_save2").onclick = savePlan; } }
  gmWire(gmL);
  renderSB();   // the Sanctuary Battle sign-up drawing sits under the Fortress/Sanctuary part of the plan
  $("km_plan").querySelectorAll(".chip").forEach((c) => c.onclick = () => select(c.dataset.id, true));
  if ($("pl_save")) $("pl_save").onclick = savePlan;
  for (const [id, k] of [["cy_p", "p"], ["cy_v", "v"]]) if ($(id)) $(id).onchange = () => { const n = parseInt($(id).value, 10); if (n > 0) { PLAN.cyc = { ...CYC(), [k]: n }; planMsg = ""; refreshPlan(); } };
  lastSig = sig();
  renderFlags();
  if ($("pl_reset")) $("pl_reset").onclick = () => { const S = JSON.parse(SAVED); PLAN.o = S.o; PLAN.t = S.t; PLAN.h = S.h || {}; if (S.rs) PLAN.rs = S.rs; else delete PLAN.rs; if (S.c) PLAN.cyc = S.c; else delete PLAN.cyc; PLAN.sp = S.sp || {}; PLAN.fl = S.fl || []; if (PLAN.farm) { if (S.farm && S.farm.op) PLAN.farm.op = S.farm.op; else delete PLAN.farm.op; } if (S.ex) PLAN.ex = S.ex; else delete PLAN.ex; if (S.ot) PLAN.ot = S.ot; else delete PLAN.ot; drawOt(); rebuildOwn(); drawEx(); planMsg = ""; drawFlags(); renderFlags(); drawPlan(); applyHidden(); renderInfo(); renderList(); renderPlan(); };
}
const gh = (method, path, body, token = OFFICER.token) => OFFICER.gh(method, path, body, token);   // shared (js/officer/core.js)
const u8b64 = (str) => { const u = new TextEncoder().encode(str); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const b64u8 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
const AL_REN = { NBD: "NRD" };   // old tag → new tag (2026-11-15)
/* 🎮 LIVE OUTPOSTS (Sherry 2026-12-07: "Outposts can update!"): a Cloudflare Worker cron (every 10 min since 2026-12-08) (KV, /outposts-live) and a GitHub job (data/outposts-live.json, backup) read, from the
   game, who holds each of the 74 Outposts and when its Protected / Vulnerable time ends. The page puts that into the plan it has in memory:
   - an Outpost our alliance holds (NXS, or the second alliance's tag) becomes ✅ Ours · Protected / ⚔️ Ours · Vulnerable with the game's own clock;
   - one we had marked ✅ / ⚔️ but somebody else holds now loses that mark (a 🎯 Target mark stays);
   - every other Outpost gets the holder's clock, so a 🎯 Target / 🔗 Can take shows when it turns Vulnerable.
   The game wins over what was typed by hand. A file older than 3 hours is not used (the job stopped → the typed values stay). Nothing here marks the
   plan as "changed": the same file gives every officer the same picture. Fortresses and Sanctuaries are not in it. */
let LIVE = null;
const liveOk = (L) => !!(L && L.o && Date.now() - Date.parse(L.checked || L.at || 0) < 3 * 36e5);
/* two sources, the newer one wins: the Worker (Cloudflare cron, every 10 min) and the repo file (GitHub job, backup) */
async function loadLive() {
  const one = async (u) => { try { const r = await fetch(u, { cache: "no-store" }); const j = r.ok ? await r.json() : null; return j && j.o ? j : null; } catch (e) { return null; } };
  const [w, f] = await Promise.all([one("https://nxs-ai.tapegirljoke.workers.dev/outposts-live"), one("data/outposts-live.json?t=" + Date.now())]);
  const t = (j) => (j ? Date.parse(j.checked || j.at || 0) || 0 : -1);
  const b = t(w) >= t(f) ? w : f; if (b) LIVE = b; return LIVE; }
function applyLiveTo(P, L) {
  if (!P || !liveOk(L)) return false;
  const V = ((P.cyc && P.cyc.v) || 24) * 36e5;
  const one = (W, tag) => { W.o = W.o || {}; W.t = W.t || {};
    for (const [k, v] of Object.entries(L.o)) { const st = v[0], mine = v[1] === tag, end = (v[2] || 0) * 1000;
      if (st === "unknown") continue;
      if (mine && (st === "protected" || st === "vulnerable" || st === "capturing")) { W.o[k] = st === "protected" ? "held" : "vuln"; if (end && st !== "capturing") W.t[k] = end; else delete W.t[k]; continue; }
      if (W.o[k] === "held" || W.o[k] === "vuln" || W.o[k] === "conflict") { delete W.o[k]; if (W.h) delete W.h[k]; }
      if (st === "protected" && end) W.t[k] = end; else if (st === "vulnerable" && end) W.t[k] = end - V; else delete W.t[k];
    } };
  one(P, "NXS");
  if (P.farm) { P.farm.op = P.farm.op || {}; one(P.farm.op, P.farm.tag || "nxs"); }
  return true;
}
/* while the page is open: read the file again every 10 minutes; unsaved hand edits are kept as "unsaved", nothing else is */
async function liveTick() { const was = dirty(); await loadLive(); if (!applyLiveTo(PLAN, LIVE)) return; if (!was) SAVED = snap(); AUTO_T = null; try { exportOutposts(PLAN); refreshPlan(); } catch (e) {} }
async function loadPlan() {
  let d = null;
  if (OFFICER.token) { try { const f = await gh("GET", PLAN_PATH); d = f ? await OfficerData.open(JSON.parse(b64u8(f.content))) : null; } catch (e) {} }
  if (!d) { try { d = await OfficerData.fetchJson(PLAN_PATH); } catch (e) {} }
  PLAN = d && d.o ? d : { o: {}, t: {} }; if (!PLAN.t) PLAN.t = {};
  farmSplit(); AUTO_T = null;
  if (PLAN.ot) for (const k of ["add", "hq"]) for (const r of PLAN.ot[k] || []) if (AL_REN[r[0]]) r[0] = AL_REN[r[0]]; if (PLAN.ot && PLAN.ot.off) PLAN.ot.off = PLAN.ot.off.map((k) => { const i = String(k).indexOf(":"), n = String(k).slice(0, i); return AL_REN[n] ? AL_REN[n] + String(k).slice(i) : k; });   // an alliance that renamed itself: saved corrections follow the new tag (written back at the next save)
  await loadLive(); applyLiveTo(PLAN, LIVE);   // 🎮 the game's own Outpost holders and clocks
  SAVED = snap(); PLAN_READ = true;
  if (!loadPlan.tick) loadPlan.tick = setInterval(liveTick, 10 * 6e4);
}
/* A link like officer-x7k2p9.html#map?held=666-138,486-138&target=327-666&by=Sparrow pre-marks Outposts
   (not saved yet — the officer checks the map and presses 💾 Save plan). Coordinates that are not Outposts are ignored. */
let importBy = "";
function importFromLink() {
  if (!ME()) return;
  const q = (location.hash.split("?")[1] || ""); if (!q) return;
  const prm = new URLSearchParams(q), coords = new Set(B.filter(PLANNABLE).map(pk));
  let n = 0;
  for (const k of ["held", "vuln", "conflict", "target"]) for (const c of (prm.get(k) || "").split(",")) {
    const xy = c.trim().replace("-", ","); if (coords.has(xy)) { OW().o[xy] = k; delete OW().t[xy]; n++; }
  }
  /* t=x-y@unixSeconds — when the status given for that Outpost ends (screenshot time + in-game countdown) */
  for (const c of (prm.get("t") || "").split(",")) {
    const m = c.trim().match(/^(\d+)-(\d+)@(\d{9,11})$/), xy = m && m[1] + "," + m[2];
    if (m && (OW().o[xy] === "held" || OW().o[xy] === "vuln")) { OW().t[xy] = +m[3] * 1000; n++; }
  }
  importBy = (prm.get("by") || "").slice(0, 30);
  if (!n) return 0;
  planMsg = (lang === "zh" ? "從連結帶入 {n} 個標記，確認後按「儲存規劃」。" : lang === "pt" ? "{n} marcações vieram do link — confira e toque em Salvar plano." : lang === "ar" ? "تمت إضافة {n} علامة من الرابط — راجعها ثم اضغط حفظ الخطة." : lang === "ko" ? "링크에서 표시 {n}개를 가져왔습니다. 확인 후 [계획 저장]을 누르세요." : "{n} marks added from the link — check them, then press Save plan.").replace("{n}", n);
  try { history.replaceState(null, "", location.pathname + location.search + "#map"); } catch (e) {}
  return n;
}
async function savePlan() {
  if (!ME() && !(PMODE && OFFICER.can("plan", "edit"))) return;
  if (!OFFICER.token) { planMsg = pt("noKey"); renderPlan(); return; }
  const by = ($("pl_by").value || "").trim(); try { localStorage.setItem("nxs-plan-by", by); } catch (e) {}
  planMsg = pt("saving"); renderPlan(); for (const id of ["pl_save", "pl_save2"]) if ($(id)) $(id).disabled = true;
  for (const b of B) if (PLANNABLE(b) && !isOp(b) && raw(b) === "held" && !(OW().h || {})[pk(b)]) { OW().h = OW().h || {}; OW().h[pk(b)] = Date.parse(PLAN.at || "") || 0; }   // keep the old date, or saving would make last period's ones current again
  const next = { ...(PLAN.pub ? { pub: 1 } : {}), o: PLAN.o, t: PLAN.t, ...(PLAN.h && Object.keys(PLAN.h).length ? { h: PLAN.h } : {}), ...(PLAN.rs ? { rs: PLAN.rs } : {}), ...(PLAN.cyc ? { cyc: PLAN.cyc } : {}), ...(PLAN.sp && Object.keys(PLAN.sp).length ? { sp: PLAN.sp } : {}), ...(PLAN.fl && PLAN.fl.length ? { fl: PLAN.fl } : {}), ...(PLAN.ex && ((PLAN.ex.off || []).length || (PLAN.ex.add || []).length || (PLAN.ex.rm || []).length || (PLAN.ex.nx || []).length) ? { ex: PLAN.ex } : {}), ...(PLAN.ot && ((PLAN.ot.off || []).length || (PLAN.ot.add || []).length) ? { ot: PLAN.ot } : {}), ...(farmAny() ? { farm: PLAN.farm } : {}), by: by || "?", at: new Date().toISOString() };
  try {
    for (let attempt = 0; ; attempt++) {
      const f = await gh("GET", PLAN_PATH);
      try { await gh("PUT", PLAN_PATH, { message: `Outpost plan (${next.by})`, content: u8b64(JSON.stringify(await OfficerData.seal(next), null, 1) + "\n"), sha: f ? f.sha : undefined, branch: "main" }); break; }
      catch (e) { if (e.message !== "busy" || attempt) throw e; }
    }
    PLAN = next; SAVED = snap(); planMsg = pt("saved"); exportOutposts(PLAN);
  } catch (e) { planMsg = pt(e.message === "auth" ? "errAuth" : e.message === "busy" ? "errBusy" : "errNet"); }
  renderPlan();
}

/* Sanctuary Battle sign-ups, drawn as two example timelines (same content as the picture sent to officers) */
const SB = { ko: {"t": "🏛️ 유적 쟁탈 — 신청이 쌓이는 방식", "sub": "1시즌 = 8회 (주 1회) · 회당 점령 시즌 포인트: 유적 1 · 성채 2", "act": "직접 신청 (회마다 유적 1곳 + 성채 1곳만)", "auto": "자동 신청 (지난 회에 점령 · 무료)", "fort": "성채", "keep": "차지한 곳 유지", "keepTag": "시즌마다 교대", "rot": "매회 교대", "rotTag": "느리고 손해", "ph": "{n}회", "san": "유적", "gave": "양보함", "pts": "{n}점", "keepNote": "유지한 유적은 모두 무료 자동 신청이 되어 총수가 계속 늘어납니다. 시즌이 끝나면 어차피 모두 다시 신청하니 → 그때 다른 연맹과 유적을 바꾸면 누구도 한 회를 손해 보지 않습니다.", "rotNote": "교대할 때마다 우리는 자동 신청을 취소하고, 상대 연맹은 그 회의 유일한 직접 신청을 써서 가져가야 합니다. 아무도 유적을 쌓지 못해 양쪽 모두 매회 시즌 포인트를 잃습니다."},
 ar: {"t": "🏛️ معركة المأوى — كيف تتراكم التسجيلات", "sub": "موسم واحد = 8 مراحل (مرحلة كل أسبوع) · نقاط الموسم لكل مرحلة سيطرة: المأوى 1 · الحصن 2", "act": "تسجيل يدوي (مأوى واحد + حصن واحد فقط لكل مرحلة)", "auto": "الاشتراك التلقائي (ما سيطرنا عليه في المرحلة السابقة · مجاني)", "fort": "الحصن", "keep": "احتفظ بما نربحه", "keepTag": "التبديل كل موسم", "rot": "التبديل كل مرحلة", "rotTag": "بطيء ومكلف", "ph": "المرحلة {n}", "san": "المأوى", "gave": "تم التنازل عنه", "pts": "{n} نقطة", "keepNote": "كل مأوى نحتفظ به يصبح تسجيلًا تلقائيًا مجانيًا، فيستمر مجموعنا في الازدياد. في نهاية الموسم يعيد الجميع التسجيل على أي حال ← تبادلوا المآوي مع التحالفات الأخرى حينها؛ لا يخسر أحد مرحلة.", "rotNote": "في كل تبديل: نلغي الاشتراك التلقائي، وعلى التحالف الآخر أن يستخدم تسجيله اليدوي الوحيد في تلك المرحلة لأخذه. لا أحد يُراكم المآوي، فيخسر الطرفان نقاط الموسم في كل مرحلة."},
 pt: {"t": "🏛️ Batalha do Santuário — como as inscrições acumulam", "sub": "1 temporada = 8 fases (uma por semana) · Pontos de temporada por fase controlada: Santuário 1 · Fortaleza 2", "act": "Inscrição ativa (só 1 Santuário + 1 Fortaleza por fase)", "auto": "Inscrição automática (controlado na fase anterior · grátis)", "fort": "Fortaleza", "keep": "Manter o que ganhamos", "keepTag": "trocar por temporada", "rot": "Trocar a cada fase", "rotTag": "lento e caro", "ph": "Fase {n}", "san": "Santuário", "gave": "cedido", "pts": "{n} pts", "keepNote": "Cada Santuário que mantemos vira uma inscrição automática grátis, então nosso total continua crescendo. No fim da temporada todos se inscrevem de novo de qualquer jeito → troque Santuários com outras alianças nessa hora; não custa uma fase a ninguém.", "rotNote": "A cada troca: cancelamos nossa inscrição automática, e a outra aliança precisa gastar sua única inscrição ativa daquela fase para pegá-lo. Ninguém acumula Santuários, então os dois lados perdem pontos de temporada a cada fase."},

  en: { t: "🏛️ Sanctuary Battle — how sign-ups stack", sub: "1 season = 8 phases (one per week) · Season points per phase controlled: Sanctuary 1 · Fortress 2",
        act: "Active sign-up (only 1 Sanctuary + 1 Fortress per phase)", auto: "Auto-sign-up (controlled last phase · free)", fort: "Fortress",
        keep: "Keep what we win", keepTag: "rotate per season", rot: "Rotate every phase", rotTag: "slow & costly",
        ph: "Phase {n}", san: "Sanctuary", gave: "given away", pts: "{n} pts",
        keepNote: "Every Sanctuary we keep becomes a free auto-sign-up, so our total keeps growing. At the end of the season everyone signs up again anyway → swap Sanctuaries with other alliances then; it costs nobody a phase.",
        rotNote: "Each swap: we cancel our auto-sign-up, and the other alliance must spend their only active sign-up that phase to take it. Nobody stacks Sanctuaries, so both sides lose season points every phase." },
  zh: { t: "🏛️ 遺跡爭奪：報名怎麼累積", sub: "1 賽季 = 8 期（每週一期）· 每控制一期的賽季積分：遺跡 1 分、要塞 2 分",
        act: "主動報名（每期只能 1 座遺跡 + 1 座要塞）", auto: "自動報名（上一期控制的・免費）", fort: "要塞",
        keep: "保住打下的", keepTag: "換季時再輪換", rot: "每期輪換", rotTag: "又慢又虧",
        ph: "第 {n} 期", san: "遺跡", gave: "讓出", pts: "{n} 分",
        keepNote: "每保住一座遺跡，下一期就變成免費的自動報名，總數會一直往上加。賽季結束時大家本來就要重新報名 → 那時再和其他聯盟交換遺跡，誰都不會少一期。",
        rotNote: "每換一次：我們要取消自動報名，對方也得花掉當期唯一的主動報名來接手。沒有人能累積遺跡，兩邊每期都少拿賽季積分。" },
};
function renderSB() {
  const t = SB[lang] || SB.en, f = (s, n) => s.replace("{n}", n);
  const c = (cls, txt) => `<span class="sb-c sb-${cls}">${esc(txt)}</span>`;
  const row = (n, chips, pts, low) => `<div class="sb-row"><span class="sb-ph">${esc(f(t.ph, n))}</span><div class="sb-chips">${chips.join("")}</div><span class="sb-pts${low ? " low" : ""}">${esc(f(t.pts, pts))}</span></div>`;
  const keep = [row(1, [c("act", t.san + " A"), c("fort", t.fort)], 3),
    row(2, [c("auto", "A"), c("act", t.san + " B"), c("fort", t.fort)], 4),
    row(3, [c("auto", "A"), c("auto", "B"), c("act", t.san + " C"), c("fort", t.fort)], 5)];
  const rot = [row(1, [c("act", t.san + " A"), c("fort", t.fort)], 3),
    row(2, [c("gone", "A → " + t.gave), c("act", t.san + " B"), c("fort", t.fort)], 3, true),
    row(3, [c("gone", "B → " + t.gave), c("act", t.san + " C"), c("fort", t.fort)], 3, true)];
  $("km_sb").innerHTML = `<div class="pl-sub" style="margin:0 0 2px">${esc(t.t)}</div><div class="muted" style="font-size:12.5px">${esc(t.sub)}</div>
    <div class="sb-legend"><span><i class="sb-act"></i>${esc(t.act)}</span><span><i class="sb-auto"></i>${esc(t.auto)}</span><span><i class="sb-fort"></i>${esc(t.fort)}</span></div>
    <div class="sb-h">${esc(t.keep)} <span class="sb-tag sb-good">${esc(t.keepTag)}</span></div>${keep.join("")}<div class="sb-note">${esc(t.keepNote)}</div>
    <div class="sb-h">${esc(t.rot)} <span class="sb-tag sb-bad">${esc(t.rotTag)}</span></div>${rot.join("")}<div class="sb-note red">${esc(t.rotNote)}</div>`;
}
/* 📍 MightPulse's live map of every city in #2189 (their site, shown inside ours; opened only when asked, so the tab stays fast) */
const MP_URL = "https://mightpulse.com/map?kid=2189";
const MP = { zh: { t: "📍 城市地圖（MightPulse）", s: "王國裡每座城堡的位置、聯盟、護盾狀態，資料來自 MightPulse；位置是他們上次掃描時的，可能是幾週前。", show: "在這裡顯示地圖", hide: "收起地圖", open: "在 MightPulse 開啟 ↗", note: "如果下面是空白或顯示拒絕連線，代表 MightPulse 不允許嵌入，請改用「在 MightPulse 開啟」。" },
  en: { t: "📍 City map (MightPulse)", s: "Every city in the kingdom with its alliance and shield status, from MightPulse — positions are from their last scan and can be weeks old.", show: "Show the map here", hide: "Hide the map", open: "Open on MightPulse ↗", note: "If the box below stays blank or says it refused to connect, MightPulse doesn't allow embedding — use “Open on MightPulse”." },
  pt: { t: "📍 Mapa de cidades (MightPulse)", s: "Todas as cidades do reino com aliança e escudo, do MightPulse — as posições são da última varredura deles e podem ter semanas.", show: "Mostrar o mapa aqui", hide: "Esconder o mapa", open: "Abrir no MightPulse ↗", note: "Se a caixa abaixo ficar em branco ou recusar a conexão, o MightPulse não permite incorporar — use “Abrir no MightPulse”." },
  ko: { t: "📍 도시 지도 (MightPulse)", s: "왕국의 모든 성 위치, 연맹, 보호막 상태 — MightPulse 데이터. 위치는 마지막 스캔 기준이라 몇 주 전일 수 있어요.", show: "여기에 지도 보기", hide: "지도 접기", open: "MightPulse에서 열기 ↗", note: "아래가 비어 있거나 연결이 거부되면 MightPulse가 삽입을 허용하지 않는 것이니 “MightPulse에서 열기”를 사용하세요." },
  ar: { t: "📍 خريطة المدن (MightPulse)", s: "كل مدن المملكة مع التحالف وحالة الدرع، من MightPulse — المواقع من آخر مسح لديهم وقد تكون قديمة بأسابيع.", show: "اعرض الخريطة هنا", hide: "إخفاء الخريطة", open: "افتح في MightPulse ↗", note: "إن بقي المربع أدناه فارغًا أو رفض الاتصال فإن MightPulse لا يسمح بالتضمين — استخدم «افتح في MightPulse»." } };
let mpOpen = false;
function renderMp() {
  const box = $("km_mp"); if (!box) return;
  const t = MP[lang] || MP.en;
  box.innerHTML = `<h3>${t.t}</h3><div class="muted" style="font-size:13px">${t.s}</div>
    <div class="row" style="margin-top:8px"><button type="button" class="btn" id="km_mpTog">${mpOpen ? t.hide : t.show}</button><a class="btn" href="${MP_URL}" target="_blank" rel="noopener">${t.open}</a></div>
    ${mpOpen ? `<div class="muted" style="font-size:12px;margin-top:6px">${t.note}</div><iframe src="${MP_URL}" title="MightPulse map" loading="lazy" referrerpolicy="no-referrer"></iframe>` : ""}`;
  $("km_mpTog").onclick = () => { mpOpen = !mpOpen; renderMp(); };
}
/* 🚩 Banner plan: an Alliance Banner claims the 7×7 tiles around it (confirmed in game 2026-10-16: the build preview of a banner at
   X:531 Y:919). Who owns which tile comes from data/territory-2189-grid.png — one pixel per tile (red channel: 0 free · 1 ours · 2 another
   alliance), read from the officers' screenshots (same date as the 🛰️ picture), so it can be 1–2 tiles off. Built first = owned: tiles another
   alliance already holds stay theirs; the banners are counted in list order. Saved with the plan (PLAN.fl = [[x, y], …]). */
const FT = { zh: { t: "🚩 插旗規劃", hint: "每面聯盟旗幟佔 7×7 格（旗子在正中間），領地要跟現有、連到總部的領地接壤，可以一面接一面延伸。先蓋的優先：別人已經佔的格子不會算給我們，所以照清單順序計算。地圖上藍格 = 這面旗子新增的領地，紅格 = 已經是別人的。",
    on: "🚩 點地圖放旗：開", off: "🚩 點地圖放旗：關", tapHint: "放大地圖後點一格就會放一面旗子；之後可以在下面改座標。", add: "＋ 加入",
    row: "+{n} 格", lost: "{n} 格已經是nxs／別的聯盟的（先蓋的先得）", notConn: "⚠️ 沒接到我們的領地（失效旗幟：沒有領地加成，也不能讓後面的旗子接上）", onOther: "❌ 旗子位置在nxs／別的聯盟的領地內", total: "共 {f} 面旗 · 新增 {n} 格",
    empty: "還沒有規劃旗子。", obst: "⛰️ 障礙物／禁建區", ot: "🏴 其他聯盟", putKind: "點地圖放的是：", cont: "🏁 有爭奪權（領地碰到這個據點）：", contNone: "🏁 目前沒有聯盟的領地碰到這個據點，沒人有爭奪權。", hqP: "【平原】總部", hqB: "【荒野】總部", conv: "上面全部 {n} 面改成：", conv1: "改成：", otHint: "現在點地圖空的地方，就會放一面 🏴 {n}（點到已經有的旗子＝選它來改）。改完記得按 💾 儲存規劃。", ourPlan: "🚩 我們的規劃旗", ex: "🏳️ 現有旗子", exNote: "🏳️ 現有旗子 {n} 面（深藍 = 在遊戲裡確認過的 {c} 面，淺藍 = 從領地圖推算，可能差幾格）。", dl: "⬇️ 下載旗子座標（CSV）", dl2: "⬇️ 下載其他聯盟旗子（CSV）", onMt: "❌ 旗子位置是山", onLake: "❌ 旗子位置是湖", onNode: "❌ 旗子位置是資源點（蓋不了）", inZone: "❌ 在禁建區（{n}）", del: "移除", up: "上移", save: "改完記得按上面的「💾 儲存規劃」，其他幹部才看得到。",
    note: "領地資料來自 {d} 的截圖，可能差 1～2 格，別人的領地之後也會變；實際插旗前請在遊戲裡確認。", loading: "讀取領地資料中…",
    selP: "🚩 規劃旗 #{n}", rmMark: "📌 想拆", rmUn: "↩️ 不拆了", rmTag: "📌 想拆", rmList: "📌 想拆的旗（{n}）", rmHint: "還沒拆、先記著的旗。旗幟檢查會當成它們已經不在。", selE: "🏳️ 聯盟旗幟", conf: "遊戲裡確認過", est: "推算位置", built: "✅ 已蓋好", gone: "🗑️ 已拆除", fix: "修正座標", editNote: "改完要按「💾 儲存規劃」才會存起來。", tapSel: "點地圖上的旗子可以修改或刪除。" },
  ko: { t: "🚩 깃발 계획", hint: "연맹 깃발 하나는 7×7칸을 차지해요(깃발이 한가운데). 영지는 본부까지 이어진 기존 연맹 영지와 맞닿아야 하고, 깃발을 하나씩 이어서 넓힐 수 있어요. 먼저 세운 쪽이 우선: 다른 연맹이 이미 가진 칸은 우리 것이 되지 않으니 목록 순서대로 계산해요. 지도에서 파란 칸 = 이 깃발로 새로 생기는 영지, 빨간 칸 = 이미 다른 연맹 것.",
    on: "🚩 지도를 눌러 배치: 켜짐", off: "🚩 지도를 눌러 배치: 꺼짐", tapHint: "지도를 확대한 뒤 칸을 누르면 깃발이 놓여요. 좌표는 아래에서 고칠 수 있어요.", add: "+ 추가",
    row: "+{n}칸", lost: "{n}칸은 이미 nxs / 다른 연맹 것 (먼저 세운 쪽이 가짐)", notConn: "⚠️ 우리 영지와 이어지지 않음 (무효 깃발: 영지 보너스 없음, 뒤의 깃발도 이걸로 이어질 수 없음)", onOther: "❌ 깃발 자리가 nxs / 다른 연맹 영지 안", total: "깃발 {f}개 · +{n}칸",
    empty: "아직 계획한 깃발이 없어요.", obst: "⛰️ 장애물 / 금지 구역", ot: "🏴 다른 연맹", putKind: "지도에 놓을 것:", cont: "🏁 쟁탈 가능 (영지가 이 거점에 닿음):", contNone: "🏁 이 거점에 닿은 연맹 영지가 없어 쟁탈 가능한 연맹이 없어요.", hqP: "[평원] 본부", hqB: "[황야] 본부", conv: "위의 {n}개 모두 바꾸기:", conv1: "바꾸기:", otHint: "이제 지도의 빈 곳을 누르면 🏴 {n} 깃발이 놓여요 (있는 깃발을 누르면 그 깃발을 선택). 끝나면 💾 계획 저장.", ourPlan: "🚩 우리 계획 깃발", ex: "🏳️ 우리 깃발", exNote: "🏳️ 세워진 깃발 {n}개 (진한 파랑 = 게임에서 확인한 {c}개, 연한 파랑 = 영지 그림에서 추정, 몇 칸 차이 날 수 있음).", dl: "⬇️ 깃발 좌표 다운로드 (CSV)", dl2: "⬇️ 다른 연맹 깃발 다운로드 (CSV)", onMt: "❌ 깃발 자리가 산", onLake: "❌ 깃발 자리가 호수", onNode: "❌ 깃발 자리가 자원 (세울 수 없음)", inZone: "❌ 금지 구역 안 ({n})", del: "삭제", up: "위로", save: "다른 간부도 보려면 위의 「💾 계획 저장」을 눌러 주세요.",
    note: "영지 정보는 {d} 스크린샷 기준이라 1~2칸 차이 날 수 있고, 다른 연맹 영지도 바뀌어요. 실제로 세우기 전에 게임에서 확인하세요.", loading: "영지 정보 불러오는 중…",
    selP: "🚩 계획한 깃발 #{n}", rmMark: "📌 철거 예정", rmUn: "↩️ 철거 안 함", rmTag: "📌 철거 예정", rmList: "📌 철거할 깃발 ({n})", rmHint: "아직 철거하지 않고 적어 둔 깃발이에요. 깃발 점검은 이미 없는 것으로 계산해요.", selE: "🏳️ 연맹 깃발", conf: "게임에서 확인", est: "추정 위치", built: "✅ 세웠어요", gone: "🗑️ 철거됨", fix: "좌표 고치기", editNote: "바꾼 뒤 「💾 계획 저장」을 눌러야 저장돼요.", tapSel: "깃발을 누르면 고치거나 삭제할 수 있어요." },
  pt: { t: "🚩 Plano de Estandartes", hint: "Cada Estandarte da Aliança ocupa 7×7 casas (o estandarte no meio). O território precisa encostar no Território já ligado ao QG, então os estandartes vão em corrente, um depois do outro. Quem constrói primeiro fica com a casa: casas que outra aliança já tem continuam dela, por isso a lista conta na ordem. No mapa, azul = território novo desse estandarte, vermelho = já é de outra aliança.",
    on: "🚩 Tocar no mapa para pôr: LIGADO", off: "🚩 Tocar no mapa para pôr: DESLIGADO", tapHint: "Amplie o mapa e toque numa casa para pôr um estandarte; ajuste as coordenadas abaixo.", add: "+ Adicionar",
    row: "+{n} casas", lost: "{n} casas já são da nxs / de outra aliança (quem constrói primeiro fica)", notConn: "⚠️ Não está ligado ao nosso território (inativo: sem bônus de território, e os próximos não se ligam por ele)", onOther: "❌ A casa do estandarte está em terra da nxs / de outra aliança", total: "{f} estandartes · +{n} casas",
    empty: "Nenhum estandarte planejado ainda.", obst: "⛰️ Obstáculos / Área Proibida", ot: "🏴 Outras alianças", putKind: "Tocar no mapa coloca:", cont: "🏁 Podem disputar (território encosta neste Posto):", contNone: "🏁 Nenhum território encosta neste Posto; ninguém pode disputá-lo.", hqP: "QG das [Planícies]", hqB: "QG da [Terra Maligna]", conv: "Mudar todos os {n} acima para:", conv1: "Mudar para:", otHint: "Agora toque num lugar vazio do mapa para colocar um 🏴 {n} (tocar num estandarte existente o seleciona). Depois toque em 💾 Salvar plano.", ourPlan: "🚩 Nosso estandarte planejado", ex: "🏳️ Nossos estandartes", exNote: "🏳️ {n} estandartes de pé (escuro = conferido no jogo: {c}, claro = estimado pela imagem do território, pode errar umas casas).", dl: "⬇️ Baixar coordenadas dos estandartes (CSV)", dl2: "⬇️ Baixar estandartes de outras alianças (CSV)", onMt: "❌ A casa do estandarte é montanha", onLake: "❌ A casa do estandarte é lago", onNode: "❌ A casa do estandarte é um nó de recurso (não dá para construir)", inZone: "❌ Numa Área Proibida ({n})", del: "Remover", up: "Subir", save: "Toque em 💾 Salvar plano acima para os outros oficiais verem.",
    note: "Território lido de capturas de {d}; pode errar 1–2 casas e as outras alianças mudam — confira no jogo antes de construir.", loading: "Carregando o território…",
    selP: "🚩 Estandarte planejado #{n}", rmMark: "📌 Quero derrubar", rmUn: "↩️ Não derrubar", rmTag: "📌 a derrubar", rmList: "📌 Estandartes a derrubar ({n})", rmHint: "Ainda de pé, anotados para derrubar. A checagem de estandartes conta como se já não existissem.", selE: "🏳️ Estandarte da Aliança", conf: "conferido no jogo", est: "posição estimada", built: "✅ Construído", gone: "🗑️ Demolido", fix: "Corrigir coordenadas", editNote: "Depois de mudar, toque em 💾 Salvar plano.", tapSel: "Toque num estandarte para editar ou remover." },
  ar: { t: "🚩 خطة اللافتات", hint: "كل لافتة تحالف تأخذ 7×7 مربعات (اللافتة في الوسط). يجب أن يلامس إقليمها إقليمًا متصلًا بالمقر، فتمتد اللافتات واحدة بعد الأخرى. من يبني أولًا يملك: المربعات التي يملكها تحالف آخر تبقى له، لذلك تُحسب القائمة بالترتيب. على الخريطة: الأزرق = إقليم جديد من هذه اللافتة، الأحمر = لتحالف آخر.",
    on: "🚩 الضغط على الخريطة للوضع: يعمل", off: "🚩 الضغط على الخريطة للوضع: متوقف", tapHint: "كبّر الخريطة واضغط على مربع لوضع لافتة؛ عدّل الإحداثيات بالأسفل.", add: "+ إضافة",
    row: "+{n} مربع", lost: "{n} مربع صار لـ nxs / لتحالف آخر (الأسبق بناءً يملك)", notConn: "⚠️ غير متصلة بإقليمنا (غير فعالة: لا مكافأة إقليم، ولا تتصل بها اللافتات التالية)", onOther: "❌ مربع اللافتة داخل أرض nxs / تحالف آخر", total: "{f} لافتة · +{n} مربع",
    empty: "لا توجد لافتات مخططة بعد.", obst: "⛰️ عوائق / المنطقة المحظورة", ot: "🏴 تحالفات أخرى", putKind: "الضغط على الخريطة يضع:", cont: "🏁 يمكنهم المنافسة (إقليمهم يلامس هذه المستوطنة):", contNone: "🏁 لا يوجد إقليم يلامس هذه المستوطنة؛ لا أحد يمكنه المنافسة عليها.", hqP: "مقر [السهول]", hqB: "مقر [أرض الشر]", conv: "تحويل كل الـ {n} أعلاه إلى:", conv1: "تحويل إلى:", otHint: "اضغط الآن على مكان فارغ في الخريطة لوضع 🏴 {n} (الضغط على لافتة موجودة يحددها). ثم اضغط 💾 حفظ الخطة.", ourPlan: "🚩 لافتتنا المخططة", ex: "🏳️ لافتاتنا", exNote: "🏳️ {n} لافتة قائمة (الداكن = تم التحقق في اللعبة: {c}، الفاتح = تقدير من صورة الإقليم وقد يخطئ ببضعة مربعات).", dl: "⬇️ تنزيل إحداثيات اللافتات (CSV)", dl2: "⬇️ تنزيل لافتات التحالفات الأخرى (CSV)", onMt: "❌ مربع اللافتة جبل", onLake: "❌ مربع اللافتة بحيرة", onNode: "❌ مربع اللافتة عقدة موارد (لا يمكن البناء)", inZone: "❌ داخل المنطقة المحظورة ({n})", del: "حذف", up: "للأعلى", save: "اضغط 💾 حفظ الخطة بالأعلى ليراها الضباط الآخرون.",
    note: "الإقليم مأخوذ من لقطات {d}؛ قد يخطئ بمربع أو اثنين والتحالفات الأخرى تتغير — تحقق في اللعبة قبل البناء.", loading: "جارٍ تحميل الإقليم…",
    selP: "🚩 لافتة مخططة #{n}", rmMark: "📌 أريد إزالتها", rmUn: "↩️ لا تُزال", rmTag: "📌 للإزالة", rmList: "📌 رايات للإزالة ({n})", rmHint: "ما زالت قائمة ومسجَّلة للإزالة. فحص الرايات يحسبها كأنها غير موجودة.", selE: "🏳️ لافتة التحالف", conf: "تم التحقق في اللعبة", est: "موقع تقديري", built: "✅ تم البناء", gone: "🗑️ أُزيلت", fix: "تصحيح الإحداثيات", editNote: "بعد التغيير اضغط 💾 حفظ الخطة.", tapSel: "اضغط على لافتة لتعديلها أو حذفها." },

  en: { t: "🚩 Banner plan", hint: "Each Alliance Banner claims 7×7 tiles (banner in the middle); its territory must border territory already linked to the HQ, so banners chain one after another. Built first = owned: tiles another alliance already holds stay theirs, so the list is counted in order. On the map, blue tiles = new territory from that banner, red = already someone else's.",
    on: "🚩 Tap map to place: ON", off: "🚩 Tap map to place: OFF", tapHint: "Zoom in and tap a tile to drop a banner; fine-tune the coordinates below.", add: "+ Add",
    row: "+{n} tiles", lost: "{n} tiles already belong to nxs / another alliance (first built keeps them)", notConn: "⚠️ Not connected to our territory (inactive: no Territory Bonus, and later banners can't connect through it)", onOther: "❌ Banner tile is inside nxs's / another alliance's territory", total: "{f} banners · +{n} tiles",
    empty: "No banners planned yet.", obst: "⛰️ Obstacles / no-build", ot: "🏴 Other alliances", putKind: "Tapping the map places:", cont: "🏁 Can contest (territory touches this Outpost):", contNone: "🏁 No alliance territory touches this Outpost, so nobody can contest it.", hqP: "[Plains] HQ", hqB: "[Badland] HQ", conv: "Change all {n} above to:", conv1: "Change to:", otHint: "Now tap an empty spot on the map to place a 🏴 {n} (tapping an existing banner selects it). Then press 💾 Save plan.", ourPlan: "🚩 Our planned banner", ex: "🏳️ Our banners", exNote: "🏳️ {n} banners standing (dark = checked in game: {c}, light = estimated from the territory picture, can be a few tiles off).", dl: "⬇️ Download banner coordinates (CSV)", dl2: "⬇️ Download other alliances' banners (CSV)", onMt: "❌ Banner tile is a mountain", onLake: "❌ Banner tile is a lake", onNode: "❌ Banner tile is a resource node (can't build there)", inZone: "❌ In a no-build zone ({n})", del: "Remove", up: "Move up", save: "Press 💾 Save plan above so the other officers see it.",
    note: "Territory read from screenshots taken {d}; it can be 1–2 tiles off and other alliances move — check in game before building.", loading: "Loading territory data…",
    selP: "🚩 Planned banner #{n}", rmMark: "📌 To take down", rmUn: "↩️ Keep it", rmTag: "📌 to take down", rmList: "📌 Banners to take down ({n})", rmHint: "Still standing, noted to come down. The banner check counts them as already gone.", selE: "🏳️ Alliance Banner", conf: "checked in game", est: "estimated position", built: "✅ Built", gone: "🗑️ Demolished", fix: "Fix coordinates", editNote: "Press 💾 Save plan to keep the change.", tapSel: "Tap a banner on the map to edit or remove it." } };
const ft = (k) => (FT[lang] || FT.en)[k];
const FN = 1200, FR = 3;   // kingdom size · banner reach (7×7 = 3 tiles each side)
let EXB = null, exOn = (() => { try { return localStorage.getItem("km-exb") !== "0"; } catch (e) { return true; } })();   // 🏳️ our banners already standing (data/banners-2189.json)
/* edits officers make to the standing banners (saved with the plan): PLAN.ex = { off: ["x,y" demolished / moved away], add: [[x, y] built / corrected] } */
/* noMove: leave out the banners ticked as built in 🚚 Move steps (that tab tells its own ticks from Map's) */
const exList = (noMove) => { const e = PLAN.ex || {}, off = new Set(e.off || []);
  const out = (EXB ? EXB.b.filter(([x, y]) => !off.has(x + "," + y)) : []).concat((e.add || []).map(([x, y]) => [x, y, 1]));
  if (noMove || !window.MemberMap || !MemberMap.ticked) return out;
  const have = new Set(out.map(([x, y]) => x + "," + y));
  return out.concat(MemberMap.ticked().filter(([x, y]) => !have.has(x + "," + y) && !off.has(x + "," + y)).map(([x, y]) => [x, y, 1])); };
/* 📌 standing banners an officer wants to take down later (Sherry 2026-11-13: "I can't do it in one go and I'm afraid I'll forget"): PLAN.ex.rm = ["x,y"], saved with the plan */
const rmSet = () => new Set((PLAN.ex && PLAN.ex.rm) || []);
/* 🌾 resource nodes an officer switched off: in our territory on paper, in fact another alliance's (overlap) — PLAN.ex.nx = ["x,y"] of the node, saved with the plan (Sherry 2026-11-14) */
const nxSet = (w) => new Set(w === "f" ? ((PLAN.farm || {}).nx || []) : ((PLAN.ex && PLAN.ex.nx) || []));   // nodes switched off: NXS's list, or nxs's with "f"
let RES_OWNF = new Set();   // the same for nxs
let RES_OWN = new Set();   // nodes inside our territory now (index into RESD), switched off or not
const rmClean = () => { if (!PLAN.ex || !PLAN.ex.rm) return; const have = new Set(exList().map(([x, y]) => x + "," + y)); PLAN.ex.rm = PLAN.ex.rm.filter((k) => have.has(k)); if (!PLAN.ex.rm.length) delete PLAN.ex.rm; };   // a banner that is gone or moved is no longer on the list
let OV = null;   // GRID with the officers' banner edits applied
/* Who owns each tile (Sherry 2026-11-14): in game the first banner keeps its whole square; a later banner that overlaps it gets only the tiles
   still free. So tiles are handed out in order: what stands now (PLAN.farm.ord.now says whose standing land came first, NXS or the branch),
   then the planned banners (ord.plan says who builds first), each list in its own order. OWN_A = now, OWN_B = after both plans:
   0 nobody · 1 NXS · 2 the branch · 3 another alliance (only while that layer is switched on). */
let OWN_A = null, OWN_B = null;
function ownBuild() {
  if (!OWN_A) { OWN_A = new Uint8Array(FN * FN); OWN_B = new Uint8Array(FN * FN); } OWN_A.fill(0); OWN_B.fill(0);
  const f = PLAN.farm || {}, ord = {}, rm = rmSet(), frm = new Set(f.rm || []);   // no alliance-wide order (Sherry 2026-11-14): each banner has its own layer; same layer → NXS keeps the tile
  const claim = (O, x0, y0, x1, y1, who) => { for (let y = Math.max(0, y0); y <= Math.min(FN - 1, y1); y++) for (let t = y * FN + Math.max(0, x0), e = y * FN + Math.min(FN - 1, x1); t <= e; t++) if (!O[t]) O[t] = who; };
  const sq = (O, x, y, who) => claim(O, x - FR, y - FR, x + FR, y + FR, who), hq = (O, x, y, who) => claim(O, x - 6, y - 6, x + 8, y + 8, who);
  if (otOn) for (const O of [OWN_A, OWN_B]) { for (const [, x, y] of otList()) sq(O, x, y, 3); for (const [, x, y] of otHq()) hq(O, x, y, 3); }
  // layers: standing things first, then planned banners; inside each, an Academy item marked ⬆ goes before NXS, ⬇ after, the rest follow the card's default
  // every banner of either alliance can carry its own layer: keys "hq:" "b:" "fl:" = the Academy's, "e:" = an NXS standing banner, "p:" = an NXS planned one
  const lv = f.lv || {}; for (const key of Object.keys(lv)) { const [k, c] = key.split(":"), L = k === "e" ? exList() : k === "p" ? PLAN.fl || [] : f[k] || []; if (!L.some(([x, y]) => x + "," + y === c)) delete lv[key]; }
  const rank = (k, x, y, def) => { const v = lv[k + ":" + x + "," + y], ac = k !== "e" && k !== "p"; return (v === 1 ? 0 : v === -1 ? 2 : 1) + (ac ? (def === "f" ? -.25 : .25) : 0); };   // same layer → the card's default decides
  for (const O of [OWN_A, OWN_B]) { const after = O === OWN_B, L = [];
    for (const [x, y] of G.hq || []) L.push([1, hq, x, y, 1]);
    for (const [x, y] of exList()) if (!after || !rm.has(x + "," + y)) L.push([rank("e", x, y), sq, x, y, 1]);
    for (const [x, y] of f.hq || []) L.push([rank("hq", x, y, ord.now), hq, x, y, 2]);
    for (const [x, y] of fbAll()) if (!after || !frm.has(x + "," + y)) L.push([rank("b", x, y, ord.now), sq, x, y, 2]);
    { const slv = (sub() || {}).lv || {}, sr = (k, x, y) => { const v = slv[k + ":" + x + "," + y]; return (v === 1 ? 0 : v === -1 ? 2 : 1) + .3; };   // 🌾 nXs (farm): where it overlapped NXS it keeps the layer it was given before
      for (const [x, y] of subL("hq")) L.push([sr("hq", x, y), hq, x, y, 3]); for (const [x, y] of subL("b")) L.push([sr("b", x, y), sq, x, y, 3]); }
    L.sort((p, q) => p[0] - q[0]); for (const [, fn, x, y, who] of L) fn(O, x, y, who); }
  /* "after": only planned banners that would really stand and be active — connected, and not on an obstacle, a resource node, a no-build zone
     or another alliance's territory (2026-11-18: a cut-off banner used to be counted into the resource table) */
  { const L = [], ok1 = bannerCheck(PLAN.fl || [], 1), ok2 = bannerCheck(f.fl || [], 2);
    (PLAN.fl || []).forEach(([x, y], n) => { if (!farmFlagBad(ok1[n])) L.push([rank("p", x, y), x, y, 1]); }); (f.fl || []).forEach(([x, y], n) => { if (!farmFlagBad(ok2[n])) L.push([rank("fl", x, y, ord.plan), x, y, 2]); });
    L.sort((p, q) => p[0] - q[0]); for (const [, x, y, who] of L) sq(OWN_B, x, y, who); }
}
const farmLv = (k, x, y) => ((PLAN.farm || {}).lv || {})[k + ":" + x + "," + y] || 0;
/* OV = what the 🚩 planner reads: 0 free · 1 ours · 2 not ours (the branch, or another alliance while its layer is on). When the branch builds first,
   its planned banners are already "not ours" for our planned ones. */
function rebuildOwn() {
  AUTO_T = null; OWN_V++; ownBuild(); OV = new Uint8Array(FN * FN); for (let t = 0; t < FN * FN; t++) { const o = OWN_A[t]; OV[t] = o === 1 ? 1 : o ? 2 : 0; }
  const f = PLAN.farm || {}; for (const [x, y] of f.fl || []) if (farmLv("fl", x, y) === 1) for (let j = Math.max(0, y - FR); j <= Math.min(FN - 1, y + FR); j++) for (let i = Math.max(0, x - FR); i <= Math.min(FN - 1, x + FR); i++) if (!OV[j * FN + i]) OV[j * FN + i] = 2;
}
/* 🏴 other alliances' banners (data/banners-others-2189.json — since 2026-12-07 read from the live kingdom map, exact): own layer, never mixed with ours */
let OTB = null, otOn = (() => { try { return localStorage.getItem("km-otb2") === "1"; } catch (e) { return false; } })();
async function loadOt() { try { OTB = await fetch("data/banners-others-2189.json?v=9").then((r) => r.json()); } catch (e) { OTB = null; } rebuildOwn(); drawOt(); renderFlags(); memRefresh(); }
/* officers' fixes (saved with the plan): PLAN.ot = { off: ["UNI:x,y" gone / moved away], add: [["UNI", x, y] built / corrected] } */
const otCol = (n) => (OTB && OTB.a[n] && OTB.a[n].c) || "#999";
const OT_HIDE = true;   // Sherry 2026-12-07: other alliances' banners are not shown at all (file and officers' hand-added ones); the saved entries stay in the plan
const otList = () => { if (OT_HIDE || !OTB) return []; const o = PLAN.ot || {}, off = new Set(o.off || []), out = [];
  const add = new Set((o.add || []).map(([n, x, y]) => `${n}:${x},${y}`));   // an officer's own entry wins over the same banner in the file
  for (const [n, a] of Object.entries(OTB.a)) for (const [x, y, c] of a.b) if (!off.has(`${n}:${x},${y}`) && !add.has(`${n}:${x},${y}`)) out.push([n, x, y, c ? 1 : 0]);   // c = 1: read from the live map (2026-12-07), not an estimate
  for (const [n, x, y] of o.add || []) out.push([n, x, y, 1]); return out; };
const otEd = () => (PLAN.ot = PLAN.ot || { off: [], add: [] }, PLAN.ot.off = PLAN.ot.off || [], PLAN.ot.add = PLAN.ot.add || [], PLAN.ot.hq = PLAN.ot.hq || [], PLAN.ot);
/* other alliances' [Plains] HQ: PLAN.ot.hq = [["UNI", x, y]] — X, Y = the 3×3 building's corner like ours; it claims 15×15 (6 tiles around) */
const hqLbl = (t) => ft(t === 2 ? "hqB" : "hqP");
const otHq = () => (OT_HIDE ? [] : (PLAN.ot && PLAN.ot.hq) || []);
/* ⚔️ Outpost contest: an Outpost takes 15×15 tiles (its X, Y − 6 … + 8, e.g. X 1068 → 1062–1076). An alliance can contest it
   when any of its territory is inside that square or right next to it (an edge or a corner). Ours = our banners + HQs;
   other alliances = their 🏴 banners (7×7) + 🏯 HQs (15×15). */
const opSq = (b) => [b.x - 6, b.y - 6, b.x + 8, b.y + 8];
const ovl = (a0, a1, b0, b1) => a0 <= b1 && b0 <= a1;
const rTouch = ([x0, y0, x1, y1], [p0, q0, p1, q1]) => ovl(p0, p1, x0 - 1, x1 + 1) && ovl(q0, q1, y0 - 1, y1 + 1);   // inside the square, sharing an edge with it, or meeting it at a corner (Sherry 2026-11-18: a corner is connected)
function contesters(b) {
  const sq = opSq(b), out = [], [x0, y0, x1, y1] = sq;
  // ours: only our real banners (7×7) and HQs (15×15) — the territory picture is a few tiles off at the edges, so it is not used here
  if (EXB && (exList().some(([x, y]) => rTouch(sq, [x - FR, y - FR, x + FR, y + FR])) || (G.hq || []).some(([x, y]) => rTouch(sq, [x - 6, y - 6, x + 8, y + 8])))) out.push("NXS");
  { const f = PLAN && PLAN.farm;   // nxs: its standing banners and HQs (2026-11-18 — it was missing from this line)
    if (f && (fbAll().some(([x, y]) => rTouch(sq, [x - FR, y - FR, x + FR, y + FR])) || (f.hq || []).some(([x, y]) => rTouch(sq, [x - 6, y - 6, x + 8, y + 8])))) out.push(fTag()); }
  if (subL("b").some(([x, y]) => rTouch(sq, [x - FR, y - FR, x + FR, y + FR])) || subL("hq").some(([x, y]) => rTouch(sq, [x - 6, y - 6, x + 8, y + 8]))) out.push(SUB_TAG);   // 🌾 the farm
  if (OTB) { const seen = new Set();
    for (const [n, x, y] of otList()) if (!seen.has(n) && rTouch(sq, [x - FR, y - FR, x + FR, y + FR])) seen.add(n);
    for (const [n, x, y] of otHq()) if (!seen.has(n) && rTouch(sq, [x - 6, y - 6, x + 8, y + 8])) seen.add(n);
    out.push(...seen); }
  return out;
}
const otDrop = (n, x, y) => { const o = otEd(), j = o.add.findIndex(([m, a, b]) => m === n && a === x && b === y); if (j >= 0) o.add.splice(j, 1); else if (!o.off.includes(`${n}:${x},${y}`)) o.off.push(`${n}:${x},${y}`); };
let otKind = "";   // 🚩 tap-to-place puts: "" = our planned banner, or an alliance name
function drawOt() {
  const g = $("km_otG"); if (!g) return;
  g.innerHTML = otOn && OTB ? otList().map(([n, x, y]) => `<polygon points="${pts([[x - FR, y - FR], [x + FR + 1, y - FR], [x + FR + 1, y + FR + 1], [x - FR, y + FR + 1]])}" fill="${otCol(n)}" fill-opacity=".55" stroke="#000" stroke-opacity=".6" stroke-width=".35"/>`).join("")
    + otHq().map(([n, x, y]) => { const [X, Y] = P(x + 1.5, y + 1.5); return `<polygon points="${pts([[x - 6, y - 6], [x + 9, y - 6], [x + 9, y + 9], [x - 6, y + 9]])}" fill="${otCol(n)}" fill-opacity=".55" stroke="#000" stroke-opacity=".6" stroke-width=".35"/><polygon points="${pts([[x, y], [x + 3, y], [x + 3, y + 3], [x, y + 3]])}" fill="#1b1b1b" fill-opacity=".75" stroke="#fff" stroke-width=".4"/><text x="${X}" y="${Y + 1}" text-anchor="middle" font-family="Arial" font-size="3" font-weight="800" fill="#fff">HQ</text>`; }).join("") : "";
}
async function loadEx() { try { EXB = await fetch("data/banners-2189.json?v=20").then((r) => r.json()); } catch (e) { EXB = null; } rebuildOwn(); drawEx(); drawFlags(); renderFlags(); memRefresh(); try { refreshPlan(); } catch (e) {} try { renderLv(); } catch (e) {} }   // 🎯 the Outposts our banners touch are targets: redraw the marks once the banner list is here
function drawEx() {
  const g = $("km_exG"); if (!g) return;
  // our two HQs claim 15×15 too (3×3 building from its X, Y + 6 tiles around)
  const hq = exOn ? (G.hq || []).map(([x, y]) => `<polygon points="${pts([[x - 6, y - 6], [x + 9, y - 6], [x + 9, y + 9], [x - 6, y + 9]])}" fill="rgba(30,120,255,.42)" stroke="#9fd0ff" stroke-width=".5"/>`).join("") : "";
  g.innerHTML = hq + (exOn && EXB ? exList().map(([x, y, c]) => `<polygon points="${pts([[x - FR, y - FR], [x + FR + 1, y - FR], [x + FR + 1, y + FR + 1], [x - FR, y + FR + 1]])}" fill="rgba(30,120,255,.42)" stroke="#9fd0ff" stroke-width=".35"/><polygon points="${tilePts(x, y)}" fill="${c ? "#0b3d91" : "#2a6fd6"}" stroke="#fff" stroke-width=".35"/>`).join("") : "")
    + (() => { const rm = rmSet(); if (!rm.size || !SHOWP()) return ""; return exList().filter(([x, y]) => rm.has(x + "," + y)).map(([x, y]) => { const [X, Y] = P(x + .5, y + .5); return `<polygon points="${pts([[x - FR, y - FR], [x + FR + 1, y - FR], [x + FR + 1, y + FR + 1], [x - FR, y + FR + 1]])}" fill="rgba(230,50,50,.18)" stroke="#ff5a4d" stroke-width=".7" stroke-dasharray="1.6 1"/><text x="${X}" y="${Y + 1.4}" text-anchor="middle" font-family="Arial" font-size="4" font-weight="800" fill="#ff5a4d" stroke="#fff" stroke-width=".5" paint-order="stroke">✕</text>`; }).join(""); })();
}
let GRID = null, OBST = null, ZONE = null, ZNAME = [], flagMode = false;
let obstOn = (() => { try { return localStorage.getItem("km-obst") === "1"; } catch (e) { return false; } })();
/* 🚫 no-build zones (same for every kingdom): a square around each building — Fortress / Sanctuary 60 tiles, Outpost 15 tiles —
   and the ring around the King's Castle. Buildings are anchored at their X, Y and take 6×6 (Fortress, Sanctuary) or 3×3 (Outpost) tiles. */
function buildZones() {
  ZONE = new Uint16Array(FN * FN); ZNAME = [""]; ZRECT = [[586, 586, 613, 613, null]];
  const mark = (x1, y1, x2, y2, name) => { ZNAME.push(name); const n = ZNAME.length - 1;
    for (let x = Math.max(0, x1); x <= Math.min(FN - 1, x2); x++) for (let y = Math.max(0, y1); y <= Math.min(FN - 1, y2); y++) if (!ZONE[y * FN + x]) ZONE[y * FN + x] = n; };
  mark(586, 586, 613, 613, castleName());
  for (const b of B) {
    if (b.kind !== "fortress" && b.kind !== "sanctuary" && b.kind !== "outpost") continue;
    const sz = b.kind === "outpost" ? 3 : 6, fz = b.kind === "outpost" ? 15 : 60;
    const x1 = Math.round(b.x + sz / 2 - fz / 2), r1 = Math.round((FN - b.y - sz) + sz / 2 - fz / 2);   // rows run the other way: row = 1199 − Y
    mark(x1, FN - 1 - (r1 + fz - 1), x1 + fz - 1, FN - 1 - r1, nm(b));
    ZRECT.push([x1, FN - 1 - (r1 + fz - 1), x1 + fz - 1, FN - 1 - r1, [b.x, b.y, sz]]);
  }
}
/* 🚩 Territory: the ground each Outpost / Fortress / Sanctuary takes — the building itself (3×3 or 6×6, solid) and the square around it where
   no banner can stand (15×15 or 60×60, dashed); the King's Castle ring too. Not drawn on 🗺️ Map. */
let ZRECT = [];
function drawZones() { const g = $("km_zoneG"); if (!g) return; if (!PMODE) { g.innerHTML = ""; return; }
  const sq = (x0, y0, x1, y1) => pts([[x0, y0], [x1 + 1, y0], [x1 + 1, y1 + 1], [x0, y1 + 1]]);
  g.innerHTML = ZRECT.map(([x0, y0, x1, y1, b]) => `<polygon points="${sq(x0, y0, x1, y1)}" fill="rgba(255,176,32,.10)" stroke="#ffb020" stroke-width=".6" stroke-dasharray="2 1.4"/>` + (b ? `<polygon points="${sq(b[0], b[1], b[0] + b[2] - 1, b[1] + b[2] - 1)}" fill="rgba(60,30,10,.55)" stroke="#fff" stroke-width=".4"/>` : "")).join(""); }
let NODE_T = null;   // tiles under a resource node (2×2 each) — nothing can be built there (Sherry 2026-11-14)
const nodeAt = (x, y) => { if (!RESD) return false; if (!NODE_T) { NODE_T = new Set(); for (const [, nx, ny] of RESD) for (let j = ny; j < ny + 2; j++) for (let i = nx; i < nx + 2; i++) NODE_T.add(j * FN + i); } return NODE_T.has(y * FN + x); };
/* why a building can't stand there: w×w tiles from (x, y) — "mt" mountain, "lake", "node" resource node, "" fine */
const blockOf = (x, y, w) => { let r = ""; for (let j = y; j < y + w; j++) for (let i = x; i < x + w; i++) { const o = obstAt(i, j); if (o === 1) return "mt"; if (o === 2) r = r || "lake"; else if (nodeAt(i, j)) r = r || "node"; } return r; };
const obstAt = (x, y) => OBST && x >= 0 && y >= 0 && x < FN && y < FN ? OBST[y * FN + x] : 0;   // 1 mountain · 2 lake
const zoneAt = (x, y) => ZONE && x >= 0 && y >= 0 && x < FN && y < FN ? ZONE[y * FN + x] : 0;
/* ⛰️ map layer: mountains, lakes and no-build zones as one picture, one pixel per tile */
function drawObst() {
  const im = $("km_obst"); if (!im || !OBST) return;
  if (!im.getAttribute("href")) {
    const c = document.createElement("canvas"); c.width = FN; c.height = FN; const x = c.getContext("2d"), d = x.createImageData(FN, FN);
    for (let i = 0; i < FN * FN; i++) { const o = OBST[i], z = ZONE[i], k = i * 4;
      if (o === 1) { d.data[k] = 120; d.data[k + 1] = 120; d.data[k + 2] = 132; d.data[k + 3] = 235; }
      else if (o === 2) { d.data[k] = 40; d.data[k + 1] = 110; d.data[k + 2] = 200; d.data[k + 3] = 235; }
      else if (z) { d.data[k] = 220; d.data[k + 1] = 40; d.data[k + 2] = 40; d.data[k + 3] = 60; } }
    x.putImageData(d, 0, 0); const u = c.toDataURL(); im.setAttribute("href", u); im.setAttributeNS("http://www.w3.org/1999/xlink", "href", u);
  }
  im.style.display = obstOn ? "" : "none";
}
function loadGrid() {
  const im = new Image();
  im.onload = () => { try { const c = document.createElement("canvas"); c.width = FN; c.height = FN; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, FN, FN).data; GRID = new Uint8Array(FN * FN); OBST = new Uint8Array(FN * FN);
    for (let i = 0; i < FN * FN; i++) { GRID[i] = d[i * 4]; OBST[i] = d[i * 4 + 1]; } } catch (e) {} buildZones(); drawZones(); rebuildOwn(); drawObst(); drawFlags(); renderFlags(); memRefresh(); };
  im.src = "data/territory-2189-grid.png?v=20";
}
const own = (x, y) => (x < 0 || y < 0 || x >= FN || y >= FN) ? 2 : OV ? OV[y * FN + x] : GRID ? GRID[y * FN + x] : 0;   // 0 free · 1 ours · 2 another alliance
/* 🚩 one banner check for both alliances (2026-11-18 — there used to be one per alliance, and the nxs one fell behind). who: 1 NXS · 2 nxs.
   Land = what stands now (OWN_A) + the other alliance's planned banners marked ⬆ "built first". A banner is connected when its 7×7 overlaps,
   borders or meets at a corner (Sherry 2026-11-18: a corner is enough) territory of ours that stands today, or a planned banner that is itself
   connected. (Standing territory is not tested for reaching an HQ: in the banner file alone ~120 of 273 standing banners do not, so that would
   only punish gaps in the data.) The order the banners were tapped does not matter: the list is gone through until nothing new connects. */
function bannerCheck(list, who) {
  if (!OWN_A) ownBuild();
  const f = PLAN.farm || {}, first = new Set(), oth = who === 1 ? 2 : 1, mine = new Set();
  for (const [x, y] of (who === 1 ? f.fl : PLAN.fl) || []) if (farmLv(who === 1 ? "fl" : "p", x, y) === 1) for (let j = y - FR; j <= y + FR; j++) for (let i = x - FR; i <= x + FR; i++) first.add(i * FN + j);
  const at = (x, y) => { if (x < 0 || y < 0 || x >= FN || y >= FN) return 9; return OWN_A[y * FN + x] || (first.has(x * FN + y) ? oth : 0); };
  const ours = (x, y) => (x >= 0 && y >= 0 && x < FN && y < FN && OWN_A[y * FN + x] === who) || mine.has(x * FN + y);
  const out = list.map(([fx, fy]) => { const o = at(fx, fy); return { x: fx, y: fy, fresh: [], lost: [], conn: false, onOther: !!o && o !== who, ob: obstAt(fx, fy), node: nodeAt(fx, fy), zone: ZNAME[zoneAt(fx, fy)] || "" }; });
  const touches = (c) => { for (let x = c.x - FR - 1; x <= c.x + FR + 1; x++) for (let y = c.y - FR - 1; y <= c.y + FR + 1; y++) if (ours(x, y)) return true; return false; };
  for (let grew = true; grew;) { grew = false;
    for (const c of out) { if (c.conn || !touches(c)) continue; c.conn = true; grew = true;
      for (let x = c.x - FR; x <= c.x + FR; x++) for (let y = c.y - FR; y <= c.y + FR; y++) { const v = at(x, y); if (ours(x, y) || v === who) continue; if (v) { c.lost.push([x, y]); continue; } c.fresh.push([x, y]); mine.add(x * FN + y); } } }
  for (const c of out) if (!c.conn) for (let x = c.x - FR; x <= c.x + FR; x++) for (let y = c.y - FR; y <= c.y + FR; y++) { const v = at(x, y); if (v === who || mine.has(x * FN + y)) continue; (v ? c.lost : c.fresh).push([x, y]); }
  return out;
}
const flagCalc = () => bannerCheck(PLAN.fl || [], 1);
const tilePts = (x, y) => pts([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]]);
/* 🧭 Banner route to an Outpost (Sherry 2026-11-18: "the best plan to reach an Outpost, counting the banners already on the way").
   The fewest new banners from our connected territory (HQs, standing banners, planned banners that are connected) to a spot whose 7×7 touches the
   Outpost's 15×15. Banners stand only on free or own tiles: not on mountains / lakes, no-build zones, resource nodes, another alliance's territory
   or a tile that already has a banner. Between routes of the same length, the one covering more resource nodes we do not hold yet wins.
   The result is a preview (ROUTE) — nothing is added to the plan until the officer accepts it. */
const RO_T = {
  en: { go: "🧭 Plan the banners to here ({a})", have: "{a}'s territory already touches this Outpost — no banner needed.", none: "No route found: the way is closed by obstacles, no-build zones or other alliances' territory.", noLand: "{a} has no territory on the map yet.",
    need: "{n} new banners reach this Outpost.", sum: "Banners: {s} standing + {p} planned + {n} = {t} (limit {l})", over: "⚠️ Over the limit of {l}.", add: "➕ Add to the plan", no: "Cancel", note: "Shown on the map in purple, in build order. Banners already standing or planned on the way are used, so only the missing ones are counted." },
  zh: { go: "🧭 規劃到這裡的旗（{a}）", have: "{a} 的領地已經碰到這個據點——不用再插旗。", none: "找不到路線：被障礙物、禁建區或別的聯盟領地擋住了。", noLand: "地圖上還沒有 {a} 的領地。",
    need: "再插 {n} 面旗就能接到這個據點。", sum: "旗數：已蓋 {s} + 已規劃 {p} + 這條 {n} = {t}（上限 {l}）", over: "⚠️ 超過上限 {l}。", add: "➕ 加入規劃", no: "取消", note: "地圖上用紫色標出，數字是建造順序。路上已經蓋好或已規劃的旗會直接用，所以只算還缺的。" },
  pt: { go: "🧭 Planejar os estandartes até aqui ({a})", have: "O território da {a} já toca este Posto Avançado — nenhum estandarte necessário.", none: "Nenhuma rota: o caminho está fechado por obstáculos, zonas sem construção ou território de outras alianças.", noLand: "A {a} ainda não tem território no mapa.",
    need: "{n} estandartes novos chegam a este Posto Avançado.", sum: "Estandartes: {s} de pé + {p} planejados + {n} = {t} (limite {l})", over: "⚠️ Acima do limite de {l}.", add: "➕ Adicionar ao plano", no: "Cancelar", note: "No mapa em roxo, na ordem de construção. Estandartes já de pé ou planejados no caminho são usados; só os que faltam são contados." },
  ar: { go: "🧭 خطّط الرايات إلى هنا ({a})", have: "إقليم {a} يلامس هذه المستوطنة بالفعل — لا حاجة لراية.", none: "لا يوجد طريق: الطريق مغلق بعوائق أو مناطق منع البناء أو إقليم تحالفات أخرى.", noLand: "لا يوجد إقليم لـ {a} على الخريطة بعد.",
    need: "{n} رايات جديدة تصل إلى هذه المستوطنة.", sum: "الرايات: {s} قائمة + {p} مخططة + {n} = {t} (الحد {l})", over: "⚠️ فوق الحد {l}.", add: "➕ أضف إلى الخطة", no: "إلغاء", note: "تظهر على الخريطة بالبنفسجي بترتيب البناء. الرايات القائمة أو المخططة على الطريق تُستخدم، فلا يُحسب إلا الناقص." },
  ko: { go: "🧭 여기까지 깃발 계획 ({a})", have: "{a} 영지가 이미 이 거점에 닿아 있어요 — 깃발이 필요 없어요.", none: "경로 없음: 장애물, 건설 금지 구역, 다른 연맹 영지에 막혀 있어요.", noLand: "지도에 아직 {a} 영지가 없어요.",
    need: "새 깃발 {n}개면 이 거점에 닿아요.", sum: "깃발: 세워짐 {s} + 계획 {p} + 이번 {n} = {t} (한도 {l})", over: "⚠️ 한도 {l} 초과.", add: "➕ 계획에 추가", no: "취소", note: "지도에 보라색으로, 건설 순서대로 표시돼요. 길 위에 이미 세워졌거나 계획된 깃발은 그대로 쓰고, 모자란 것만 세요." } };
const rox = (k, v = {}) => String((RO_T[lang] || RO_T.en)[k]).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
const RO_LIMIT = 285;
let ROUTE = null;   // { id, who, state: "ok" | "have" | "none" | "noLand", list: [[x, y]] }
function routeTo(b, who) {
  if (!OWN_A) ownBuild();
  const f = PLAN.farm || {}, land = [], taken = new Set();
  const good = (list, w) => { const c = bannerCheck(list, w); return list.filter((_, i) => !farmFlagBad(c[i])); };
  const stand = who === 1 ? exList() : fbAll(), plan = who === 1 ? PLAN.fl || [] : f.fl || [];
  for (const [x, y] of who === 1 ? G.hq || [] : f.hq || []) land.push([x - 6, y - 6, x + 8, y + 8]);
  for (const [x, y] of stand) land.push([x - FR, y - FR, x + FR, y + FR]);
  for (const [x, y] of good(plan, who)) land.push([x - FR, y - FR, x + FR, y + FR]);
  for (const L of [exList(), fbAll(), PLAN.fl || [], f.fl || []]) for (const [x, y] of L) taken.add(x * FN + y);
  const goal = opSq(b), res = { id: b.id, who, list: [], nS: stand.length, nP: plan.length };
  if (!land.length) return { ...res, state: "noLand" };
  if (land.some((r) => rTouch(goal, r))) return { ...res, state: "have" };
  let best = Infinity; for (const r of land) best = Math.min(best, Math.max(goal[0] - r[2], r[0] - goal[2], goal[1] - r[3], r[1] - goal[3]));
  const M = Math.min(900, best + 40), bx0 = Math.max(0, goal[0] - M), bx1 = Math.min(FN - 1, goal[2] + M), by0 = Math.max(0, goal[1] - M), by1 = Math.min(FN - 1, goal[3] + M);
  const H = by1 - by0 + 1, N = (bx1 - bx0 + 1) * H, idx = (x, y) => (x - bx0) * H + (y - by0);
  const ok = new Uint8Array(N), start = new Uint8Array(N), end = new Uint8Array(N), lvl = new Int16Array(N).fill(-1), prev = new Int32Array(N).fill(-1), sum = new Int16Array(N), sc = new Int8Array(N).fill(-1);
  const fill = (arr, x0, y0, x1, y1) => { for (let x = Math.max(bx0, x0); x <= Math.min(bx1, x1); x++) for (let y = Math.max(by0, y0); y <= Math.min(by1, y1); y++) arr[idx(x, y)] = 1; };
  for (const r of land) fill(start, r[0] - FR - 1, r[1] - FR - 1, r[2] + FR + 1, r[3] + FR + 1);   // a banner here touches that territory (an edge or a corner)
  fill(end, goal[0] - FR - 1, goal[1] - FR - 1, goal[2] + FR + 1, goal[3] + FR + 1);
  for (let x = bx0; x <= bx1; x++) for (let y = by0; y <= by1; y++) { const o = OWN_A[y * FN + x]; if ((!o || o === who) && !obstAt(x, y) && !zoneAt(x, y) && !nodeAt(x, y) && !taken.has(x * FN + y)) ok[idx(x, y)] = 1; }
  /* resource nodes a banner here would newly cover (all four tiles inside its 7×7, and not ours yet) */
  const NT = new Set((RESD || []).map(([, x, y]) => x * FN + y));
  const score = (i) => { if (sc[i] >= 0) return sc[i]; const x = bx0 + Math.floor(i / H), y = by0 + (i % H); let n = 0;
    for (let nx = x - FR; nx <= x + FR - 1; nx++) for (let ny = y - FR; ny <= y + FR - 1; ny++) { if (!NT.has(nx * FN + ny)) continue; let c = 0; for (let j = ny; j < ny + 2; j++) for (let k = nx; k < nx + 2; k++) if (OWN_A[j * FN + k] === who) c++; if (c < 3) n++; }
    return (sc[i] = n); };
  let q = [], L = 0;
  for (let i = 0; i < N; i++) if (ok[i] && start[i]) { lvl[i] = 0; sum[i] = score(i); q.push(i); }
  while (q.length && L < 300) {
    let hit = -1; for (const i of q) if (end[i] && (hit < 0 || sum[i] > sum[hit])) hit = i;
    if (hit >= 0) { const path = []; for (let i = hit; i >= 0; i = prev[i]) path.push([bx0 + Math.floor(i / H), by0 + (i % H)]); return { ...res, state: "ok", list: path.reverse() }; }
    const nq = [];
    for (const i of q) { const x = bx0 + Math.floor(i / H), y = by0 + (i % H);
      for (let dx = -7; dx <= 7; dx++) { const nx = x + dx; if (nx < bx0 || nx > bx1) continue;
        for (let dy = -7; dy <= 7; dy++) { const ny = y + dy; if ((!dx && !dy) || ny < by0 || ny > by1) continue; const j = idx(nx, ny); if (!ok[j]) continue;
          if (lvl[j] < 0) { lvl[j] = L + 1; prev[j] = i; sum[j] = sum[i] + score(j); nq.push(j); }
          else if (lvl[j] === L + 1 && sum[i] + score(j) > sum[j]) { sum[j] = sum[i] + score(j); prev[j] = i; } } } }
    q = nq; L++;
  }
  return { ...res, state: "none" };
}
function routeBox(b) {
  const who = PWHO === "f" ? 2 : 1, a = who === 2 ? fTag() : "NXS", r = ROUTE && ROUTE.id === b.id && ROUTE.who === who ? ROUTE : null;
  let h = `<div class="km-tm" id="km_route" style="flex-basis:100%"><button type="button" class="btn small" id="km_rt">${esc(rox("go", { a }))}</button> ${eff(b) === "held" || eff(b) === "vuln" || eff(b) === "conflict" ? "" : `<button type="button" class="btn small" id="km_tgb">${esc(rc(handT(b) ? "unset" : "set"))}</button>`}`;
  if (r) { const n = r.list.length, t = r.nS + r.nP + n;
    h += r.state !== "ok" ? `<div style="margin-top:6px">${esc(rox(r.state, { a }))}</div>`
      : `<div style="margin-top:6px"><b>${esc(rox("need", { n }))}</b></div><div class="muted" style="font-size:12.5px">${esc(rox("sum", { s: r.nS, p: r.nP, n, t, l: RO_LIMIT }))}${t > RO_LIMIT ? ` <b style="color:#c0473a">${esc(rox("over", { l: RO_LIMIT }))}</b>` : ""}</div>
        <div class="row" style="gap:6px;margin-top:6px;justify-content:flex-start"><button type="button" class="btn small primary" id="km_rtok">${esc(rox("add"))}</button><button type="button" class="btn small" id="km_rtno">${esc(rox("no"))}</button></div>
        <div class="muted" style="font-size:12px;margin-top:4px">${esc(rox("note"))}</div>`; }
  $("km_info").insertAdjacentHTML("beforeend", h + "</div>");
  $("km_rt").onclick = () => { ROUTE = routeTo(b, who); drawFlags(); renderInfo(); };
  if ($("km_tgb")) $("km_tgb").onclick = () => { if (!PE()) return; const was = handT(b); if (was) delete OW().o[pk(b)]; else OW().o[pk(b)] = "target"; delete OW().t[pk(b)]; if (!was) tmPull(b); planMsg = ""; refreshPlan(); };
  if ($("km_rtno")) $("km_rtno").onclick = () => { ROUTE = null; drawFlags(); renderInfo(); };
  if ($("km_rtok")) $("km_rtok").onclick = () => { const L = r.list.map(([x, y]) => [x, y]); if (who === 2) farm().fl.push(...L); else { PLAN.fl = PLAN.fl || []; PLAN.fl.push(...L); }
    ROUTE = null; flagsChanged(); try { drawFarm(); renderFarm(); } catch (e) {} renderInfo(); };
}
const routeSvg = () => !ROUTE || ROUTE.state !== "ok" ? "" : ROUTE.list.map(([x, y], i) => { const [X, Y] = P(x + .5, y + .5);
  return `<g class="km-rt"><polygon points="${pts([[x - FR, y - FR], [x + FR + 1, y - FR], [x + FR + 1, y + FR + 1], [x - FR, y + FR + 1]])}" fill="rgba(150,90,220,.3)" stroke="#8a4fd8" stroke-width=".6" stroke-dasharray="1.5 1"/><polygon points="${tilePts(x, y)}" fill="#8a4fd8" stroke="#fff" stroke-width=".25"/><text x="${X}" y="${Y - 1.6}" text-anchor="middle" font-family="Arial" font-size="2.6" font-weight="800" fill="#fff" stroke="#5b2aa8" stroke-width=".5" paint-order="stroke">${i + 1}</text></g>`; }).join("");
function drawFlags() {
  const g = $("km_flagG"); if (!g) return; if (!SHOWP()) { g.innerHTML = ""; return; }
  g.innerHTML = routeSvg() + flagCalc().map((f, i) => {
    const [X, Y] = P(f.x + .5, f.y + .5);
    return `<g>${f.fresh.map(([x, y]) => `<polygon points="${tilePts(x, y)}" fill="rgba(60,150,255,.55)"/>`).join("")}${f.lost.map(([x, y]) => `<polygon points="${tilePts(x, y)}" fill="rgba(230,50,50,.6)"/>`).join("")}`
      + `<polygon points="${pts([[f.x - FR, f.y - FR], [f.x + FR + 1, f.y - FR], [f.x + FR + 1, f.y + FR + 1], [f.x - FR, f.y + FR + 1]])}" fill="none" stroke="${f.conn && !f.onOther && !f.ob && !f.node && !f.zone ? "#fff" : "#ffb020"}" stroke-width=".5"/>`
      + `<polygon points="${tilePts(f.x, f.y)}" fill="#0b3d91" stroke="#fff" stroke-width=".25"/><text x="${X}" y="${Y - 1.6}" text-anchor="middle" font-family="Arial" font-size="2.6" font-weight="800" fill="#fff" stroke="#0b3d91" stroke-width=".5" paint-order="stroke">${i + 1}</text></g>`;
  }).join("");
}
/* 🌾 what the current plan does to our resource nodes (Sherry 2026-11-13): now = our HQs + every standing banner; after = the same without the
   📌 banners noted to come down and with the 🚩 planned banners. A node is ours with ≥ 3 of its 4 tiles in our territory (others' territory never counts). */
function planDelta() {
  if (!RESD) { if (!resLoading) { resLoading = true; fetch("data/resources-2189.json?v=2").then((r) => r.json()).then((j) => { RESD = j.r || []; renderFlags(); }).catch(() => { resLoading = false; }); } return null; }
  if (!EXB) return null;
  if (!OWN_A) ownBuild(); const rm = rmSet();
  const a = { b: 0, w: 0, q: 0, i: 0 }, b = { b: 0, w: 0, q: 0, i: 0 }, nx = nxSet(), own = new Set(), off = [];
  RESD.forEach(([k, x, y], n) => { let ca = 0, cb = 0; for (let j = y; j < y + 2; j++) for (let i = x; i < x + 2; i++) { const t = j * FN + i; if (OWN_A[t] === 1) ca++; if (OWN_B[t] === 1) cb++; }
    if (ca >= 3) own.add(n); if (nx.has(x + "," + y)) { if (ca >= 3) off.push([k, x, y]); return; } if (ca >= 3) a[k]++; if (cb >= 3) b[k]++; });
  RES_OWN = own;
  const n0 = exList().length;
  return { a, b, off, nUp: (PLAN.fl || []).length, nDown: rm.size, n0, n1: n0 - rm.size + (PLAN.fl || []).length };
}
const PD_T = { en: ["🌾 What this plan does to our resource nodes", "Now", "After", "Change", "per hour", "{u} to build, {d} to take down", "Total", "Banners: {a} → {b}", "Resource nodes per banner: {a} → {b}", "Each extra banner brings {x} resource nodes.", "{k} fewer banners, {r} more resource nodes.", "Same number of banners, {r} more resource nodes.", "{r} fewer resource nodes.", "For scale: one banner on its own holds 1 node at most (only 25 spots in the whole kingdom give 2). More than 1 per banner means the new banner finishes nodes our territory already half covers."], zh: ["🌾 這個規劃對資源點的影響", "現在", "規劃後", "增減", "每小時", "要蓋 {u} 面、要拆 {d} 面", "合計", "旗數：{a} → {b}", "每面旗拿到的資源點：{a} → {b}", "這次每多一面旗，多拿 {x} 個資源點。", "少 {k} 面旗，多 {r} 個資源點。", "旗數不變，多 {r} 個資源點。", "資源點少 {r} 個。", "參考：一面旗單獨最多只能拿 1 個資源點（整個王國只有 25 個位置能一面拿 2 個）。每面超過 1 個，代表新旗補滿了我們領地原本只蓋到一半的資源點。"],
  pt: ["🌾 O que este plano faz com os nossos nós de recurso", "Agora", "Depois", "Diferença", "por hora", "{u} a construir, {d} a derrubar", "Total", "Estandartes: {a} → {b}", "Nós de recurso por estandarte: {a} → {b}", "Cada estandarte a mais traz {x} nós de recurso.", "{k} estandartes a menos, {r} nós de recurso a mais.", "Mesmo número de estandartes, {r} nós de recurso a mais.", "{r} nós de recurso a menos.", "Referência: um estandarte sozinho segura no máximo 1 nó (só 25 lugares no reino inteiro dão 2). Mais de 1 por estandarte significa que o novo completa nós que o nosso território já cobria pela metade."], ar: ["🌾 أثر هذه الخطة على عقد مواردنا", "الآن", "بعدها", "الفرق", "في الساعة", "{u} للبناء، {d} للإزالة", "المجموع", "الرايات: {a} → {b}", "عقد الموارد لكل راية: {a} → {b}", "كل راية إضافية تجلب {x} عقدة موارد.", "رايات أقل بـ{k} وعقد موارد أكثر بـ{r}.", "العدد نفسه من الرايات وعقد موارد أكثر بـ{r}.", "عقد موارد أقل بـ{r}.", "للمقارنة: الراية وحدها تمسك عقدة واحدة على الأكثر (25 موضعًا فقط في المملكة كلها تعطي 2). أكثر من 1 لكل راية يعني أن الراية الجديدة تُكمل عقدًا كانت أرضنا تغطي نصفها."], ko: ["🌾 이 계획이 우리 자원에 주는 영향", "지금", "계획 후", "증감", "시간당", "세울 깃발 {u}개, 철거할 깃발 {d}개", "합계", "깃발 수: {a} → {b}", "깃발 하나당 자원: {a} → {b}", "깃발 하나를 더 세울 때마다 자원 {x}개를 더 얻어요.", "깃발 {k}개 줄고 자원 {r}개 늘어요.", "깃발 수는 그대로, 자원 {r}개 늘어요.", "자원이 {r}개 줄어요.", "참고: 깃발 하나만으로는 자원을 최대 1개 잡아요 (왕국 전체에서 2개를 잡는 자리는 25곳뿐). 깃발당 1개를 넘으면 새 깃발이 우리 영지가 반만 덮던 자원을 채운다는 뜻이에요."] };
const RN_T = { en: ["🌾 Our resource nodes now", "Nodes", "Per hour", "Total", "To check against the Alliance Warehouse in game. Turn on a resource layer above and tap one of our nodes on the map to switch it off when it is really another alliance's (overlap); tap again to switch it back on.", "Switched off ({n}) — tap to switch back on"],
  zh: ["🌾 我們現在的資源點", "數量", "每小時", "合計", "可以跟遊戲裡聯盟倉庫的數字對照。打開上面的資源點圖層，在地圖上點我們的資源點，就能把其實是別的聯盟的（重疊）關掉；再點一次打開。", "已關掉（{n}）——點一下重新打開"],
  pt: ["🌾 Os nossos nós de recurso agora", "Nós", "Por hora", "Total", "Para conferir com o Armazém da Aliança no jogo. Ligue uma camada de recursos acima e toque num nó nosso no mapa para desligá-lo quando na verdade é de outra aliança (sobreposição); toque de novo para religar.", "Desligados ({n}) — toque para religar"],
  ar: ["🌾 عقد مواردنا الآن", "العقد", "في الساعة", "المجموع", "للمقارنة مع مستودع التحالف في اللعبة. فعّل طبقة موارد أعلاه واضغط على إحدى عقدنا على الخريطة لإيقافها إن كانت في الحقيقة لتحالف آخر (تداخل)؛ اضغط مرة أخرى لإعادتها.", "موقوفة ({n}) — اضغط لإعادتها"],
  ko: ["🌾 지금 우리 자원", "개수", "시간당", "합계", "게임의 연맹 창고 숫자와 비교해 보세요. 위에서 자원 레이어를 켜고 지도에서 우리 자원을 누르면, 실제로는 다른 연맹 것(겹침)인 자원을 끌 수 있어요. 다시 누르면 켜져요.", "끈 자원 ({n}) — 누르면 다시 켜져요"] };
function resNowHtml(d, plain) {
  if (!d) return ""; const t = RN_T[lang] || RN_T.en, nf = (n) => n.toLocaleString("en-US");
  const rows = RES_K.map(([k, ic], i) => [ic + " " + (RES_T[lang] || RES_T.en)[i + 1], d.a[k]]); rows.push([t[3], rows.reduce((x, r) => x + r[1], 0)]);
  return `<div id="km_rn" class="km-pd"><b>${esc(t[0])}</b><div style="overflow-x:auto;margin-top:6px"><table><thead><tr><th></th><th>${esc(t[1])}</th><th>${esc(t[2])}</th></tr></thead><tbody>${rows.map((r, i) => `<tr${i === rows.length - 1 ? ' class="tot"' : ""}><td>${esc(r[0])}</td><td>${r[1]}</td><td>${nf(r[1] * 3600)}</td></tr>`).join("")}</tbody></table></div>
    ${plain ? "" : `<div class="muted" style="font-size:12px;margin-top:6px">${esc(t[4])}</div>`}
    ${d.off.length ? `<div style="margin-top:8px"><b style="font-size:13px">${esc(t[5].replace("{n}", d.off.length))}</b><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${d.off.map(([k, x, y]) => `<button type="button" class="btn small" data-nxon="${x},${y}">${(RES_K.find((r) => r[0] === k) || [])[1] || ""} ${x},${y}</button>`).join("")}</div></div>` : ""}</div>`;
}
function nodeToggle(x, y) { const e = PMODE && PWHO === "f" ? farm() : (PLAN.ex = PLAN.ex || { off: [], add: [] }), k = x + "," + y; e.nx = e.nx || []; const j = e.nx.indexOf(k); if (j >= 0) e.nx.splice(j, 1); else e.nx.push(k); if (!e.nx.length) delete e.nx; flagsChanged(); }
function planDeltaHtml(d) {
  if (!d || (!d.nUp && !d.nDown)) return ""; const t = PD_T[lang] || PD_T.en, sg = (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toLocaleString("en-US");
  const rows = RES_K.map(([k, ic], i) => [ic + " " + (RES_T[lang] || RES_T.en)[i + 1], d.a[k], d.b[k]]); rows.push([t[6], rows.reduce((x, r) => x + r[1], 0), rows.reduce((x, r) => x + r[2], 0)]);
  return `<div id="km_pd" class="km-pd"><b>${esc(t[0])}</b><div class="muted" style="font-size:12px;margin:2px 0 6px">${esc(t[5].replace("{u}", d.nUp).replace("{d}", d.nDown))}</div>
    <div style="overflow-x:auto"><table><thead><tr><th></th><th>${esc(t[1])}</th><th>${esc(t[2])}</th><th>${esc(t[3])}</th><th>${esc(t[4])}</th></tr></thead><tbody>${rows.map((r, i) => { const df = r[2] - r[1]; return `<tr${i === rows.length - 1 ? ' class="tot"' : ""}><td>${esc(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td><td class="${df > 0 ? "up" : df < 0 ? "dn" : ""}">${sg(df)}</td><td class="${df > 0 ? "up" : df < 0 ? "dn" : ""}">${sg(df * 3600)}</td></tr>`; }).join("")}</tbody></table></div>
    ${(() => { const A = rows[rows.length - 1][1], Bn = rows[rows.length - 1][2], dn = Bn - A, db = d.n1 - d.n0, f2 = (v) => (Math.round(v * 100) / 100).toString();
      const line = dn < 0 ? t[12].replace("{r}", -dn) : db > 0 ? t[9].replace("{x}", f2(dn / db)) : db < 0 ? t[10].replace("{k}", -db).replace("{r}", dn) : t[11].replace("{r}", dn);
      return `<div class="muted" style="font-size:12.5px;margin-top:8px;line-height:1.6">${esc(t[7].replace("{a}", d.n0).replace("{b}", d.n1))}<br>${esc(t[8].replace("{a}", f2(A / Math.max(1, d.n0))).replace("{b}", f2(Bn / Math.max(1, d.n1))))}</div>
        <div style="margin-top:6px"><b>${esc(line)}</b></div><div class="muted" style="font-size:12px;margin-top:4px">${esc(t[13])}</div>`; })()}</div>`;
}
/* 🌾 the farm — our second alliance (Sherry 2026-11-14): its HQ, banners, Bear Traps and members' city spots on the same map, with its own plan
   (banners to build / to take down, where a Bear Trap should move). PLAN.farm = { tag, hq, b, fl, rm, bt, btp, c } — saved with the (encrypted) plan.
   Its land is never NXS land and the other way round. */
const FK = ["hq", "b", "fl", "bt", "btp", "c"], FK_ICON = { hq: "🏯", b: "🏳️", fl: "🚩", bt: "🐻", btp: "🐻", c: "🏠" };
/* 🌾 nXs is our farm since 2026-11-21 (Sherry): the second alliance is now nxs and starts empty. Everything saved for nXs until then
   (PLAN.farm without g: 2) is kept whole in PLAN.farm.sub. Its HQs and standing banners are still drawn and still hold their tiles, and can be
   added / removed by hand, but nothing is planned for it. It sits inside PLAN.farm so that older copies of the page keep it when they save. */
function farmSplit() {
  let f = PLAN.farm; if (!f) return;
  if (f.g !== 2 && f.g !== 3) PLAN.farm = f = { g: 2, sub: f };
  /* Sherry 2026-11-22: "nxs's hive plan is to be reused for nxs" — the plan parts of the old nXs set (banners to build, Bear Traps, planned Bear Traps,
     city spots) are copied over to nxs once (g: 2 → 3), next to whatever was already entered for nxs. nXs's standing HQs and banners stay the farm's. */
  if (f.g === 2) { const u = f.sub || {};
    for (const k of ["fl", "bt", "btp", "c"]) { const have = new Set((f[k] || []).map(([x, y]) => x + "," + y)), add = (u[k] || []).filter(([x, y]) => !have.has(x + "," + y));
      if (add.length) f[k] = (f[k] || []).concat(add.map((a) => a.slice())); }
    f.g = 3; }
}
const SUB_TAG = "nXs", sub = () => (PLAN.farm && PLAN.farm.sub) || null, subL = (k) => { const u = sub(); return (u && u[k]) || []; };
const subAny = () => subL("hq").length + subL("b").length > 0;
const subEd = () => { const f = farm(); f.sub = f.sub || {}; f.sub.hq = f.sub.hq || []; f.sub.b = f.sub.b || []; return f.sub; };
let SUB_SEL = null;
const SUB_T = {
  en: { opH: "Outposts {t} is connected to ({n})", opK: "🔵 NXS is connected too · 🟢 nxs is connected too", opK2: "🔵 NXS is connected too · 🌾 nXs is connected too · ⏳ only after the planned banners are built", opNone: "{t} is not connected to any Outpost.", h: "🌾 nXs (our farm)", p: "Its banners and HQs stay on the map and keep their tiles. Nothing is planned for it.", n: "{b} banners · {h} HQ", b: "🏳️ Banner", add: "Add", del: "🗑 Remove", sel: "Selected:", tap: "Tap one of its banners on the map to select it." },
  zh: { opH: "{t} 相連的據點（{n}）", opK: "🔵 NXS 也相連 · 🟢 nxs 也相連", opK2: "🔵 NXS 也相連 · 🌾 nXs 也相連 · ⏳ 要蓋的旗蓋好後才相連", opNone: "{t} 沒有相連的據點。", h: "🌾 nXs（我們的農場）", p: "它的旗幟和總部留在地圖上，照樣佔格子；不替它做規劃。", n: "{b} 面旗幟 · {h} 個總部", b: "🏳️ 旗幟", add: "新增", del: "🗑 移除", sel: "選到的：", tap: "在地圖上點它的旗幟就能選取。" },
  pt: { opH: "Postos avançados ligados à {t} ({n})", opK: "🔵 a NXS também está ligada · 🟢 a nxs também", opK2: "🔵 a NXS também está ligada · 🌾 a nXs também · ⏳ só depois de construir os estandartes planejados", opNone: "A {t} não está ligada a nenhum posto avançado.", h: "🌾 nXs (nossa fazenda)", p: "Os estandartes e as sedes dela ficam no mapa e continuam ocupando as casas. Nada é planejado para ela.", n: "{b} estandartes · {h} sede(s)", b: "🏳️ Estandarte", add: "Adicionar", del: "🗑 Remover", sel: "Selecionado:", tap: "Toque num estandarte dela no mapa para selecionar." },
  ar: { opH: "المستوطنات المتصلة بـ {t} ({n})", opK: "🔵 NXS متصل أيضًا · 🟢 nxs متصل أيضًا", opK2: "🔵 NXS متصل أيضًا · 🌾 nXs متصل أيضًا · ⏳ فقط بعد بناء الرايات المخططة", opNone: "{t} غير متصل بأي مستوطنة.", h: "🌾 nXs (مزرعتنا)", p: "راياتها ومقراتها تبقى على الخريطة وتحتفظ بمربعاتها. لا يُخطَّط لها شيء.", n: "{b} راية · {h} مقر", b: "🏳️ راية", add: "إضافة", del: "🗑 إزالة", sel: "المحدد:", tap: "اضغط على إحدى راياتها في الخريطة لتحديدها." },
  ko: { opH: "{t}와 연결된 거점 ({n})", opK: "🔵 NXS도 연결됨 · 🟢 nxs도 연결됨", opK2: "🔵 NXS도 연결됨 · 🌾 nXs도 연결됨 · ⏳ 계획한 깃발을 지은 뒤에만 연결됨", opNone: "{t}와 연결된 거점이 없어.", h: "🌾 nXs (우리 농장)", p: "깃발과 본부는 지도에 그대로 남아 칸을 차지해. 계획은 세우지 않아.", n: "깃발 {b}개 · 본부 {h}개", b: "🏳️ 깃발", add: "추가", del: "🗑 제거", sel: "선택됨:", tap: "지도에서 깃발을 누르면 선택돼." },
};
const sbt = (k) => (SUB_T[lang] || SUB_T.en)[k];
function drawSub() {
  const g = $("km_subG"); if (!g) return; if (!subAny()) { g.innerHTML = ""; return; }
  const sq = (x0, y0, x1, y1) => pts([[x0, y0], [x1 + 1, y0], [x1 + 1, y1 + 1], [x0, y1 + 1]]), sel = (k, i) => SUB_SEL && SUB_SEL.k === k && SUB_SEL.i === i ? ' stroke="#ffe24a" stroke-width="1"' : ' stroke="#fff" stroke-width=".3"';
  let h = "";
  subL("hq").forEach(([x, y], i) => { const [X, Y] = P(x + 1.5, y + 1.5); h += `<polygon points="${sq(x - 6, y - 6, x + 8, y + 8)}" fill="rgba(150,160,110,.3)" stroke="#c9cf9a" stroke-width=".5" stroke-dasharray="2 1.2"/><polygon points="${sq(x, y, x + 2, y + 2)}" fill="#6d7446"${sel("hq", i)}/><text x="${X}" y="${Y + 1.1}" text-anchor="middle" font-family="Arial" font-size="3.2" font-weight="800" fill="#fff" stroke="#123" stroke-width=".4" paint-order="stroke">[${SUB_TAG}]</text>`; });
  subL("b").forEach(([x, y], i) => { h += `<polygon points="${sq(x - FR, y - FR, x + FR, y + FR)}" fill="rgba(150,160,110,.3)" stroke="#c9cf9a" stroke-width=".35" stroke-dasharray="2 1.2"/><polygon points="${tilePts(x, y)}" fill="#6d7446"${sel("b", i)}/>`; });
  g.innerHTML = h;
}
/* 🎯 Targets on 🚩 Territory (Sherry 2026-11-21: "sync the targets to the banner plan — the point is to plan the route"):
   the Outposts marked 🎯 by hand that the alliance's banners do not touch yet, each with what the route planner says (banners still missing).
   Tap one → it is selected on the map and its route is worked out, ready for "➕ Add to the plan". Route summaries are cached per banner change. */
let TG_C = { v: -1, m: {} };
function tgRoute(b, who) { if (TG_C.v !== OWN_V) TG_C = { v: OWN_V, m: {} }; const k = who + ":" + b.id; if (!TG_C.m[k]) { try { TG_C.m[k] = routeTo(b, who); } catch (e) { TG_C.m[k] = { state: "none", list: [] }; } } return TG_C.m[k]; }
function renderTg() {
  const el = $("km_tg"); if (!el) return; if (!PMODE || PWHO === "o" || !PLAN || !B.length) { el.innerHTML = ""; return; }
  const who = PWHO === "f" ? 2 : 1, L = B.filter((b) => handT(b) && !autoT(b));
  el.innerHTML = `<div class="km-pd" style="border-color:#ffe14d"><b>${esc(rc("tgH").replace("{n}", L.length))}</b><div class="muted" style="font-size:12.5px;margin-top:3px">${esc(rc(L.length ? "tgP" : "tgNone"))}</div>`
    + (L.length ? `<div style="display:grid;gap:6px;margin-top:8px">${L.map((b) => { const r = tgRoute(b, who), t = r.state === "ok" ? rc("need").replace("{n}", r.list.length) : r.state === "have" ? rc("plan") : rc(r.state === "noLand" ? "noLand" : "none");
        return `<button type="button" class="btn small" data-tg="${b.id}" style="text-align:left;justify-content:flex-start"><span class="sw" style="background:${TY[b.t].c};display:inline-block;width:10px;height:10px;margin-right:6px"></span>${esc(typeName(b.t))} Lv.${b.lv} · X${b.x} Y${b.y} — <b>${esc(t)}</b></button>`; }).join("")}</div>` : "") + `</div>`;
  el.querySelectorAll("[data-tg]").forEach((x) => x.onclick = () => { const b = BY[x.dataset.tg]; if (!b) return; select(b.id, true); if (PE()) { ROUTE = routeTo(b, who); drawFlags(); renderInfo(); } });
}
function renderSub() {
  try { renderTg(); } catch (e) {}
  const el = $("km_sub"); if (!el) return; const ed = PE(); if ((!ed && !subAny()) || (PMODE && PWHO === "o")) { el.innerHTML = ""; return; }
  const it = SUB_SEL && subL(SUB_SEL.k)[SUB_SEL.i];
  el.innerHTML = `<div class="km-pd" style="border-color:#8d9560"><b>${esc(sbt("h"))}</b> <span class="muted" style="font-size:12.5px">${esc(sbt("n").replace("{b}", subL("b").length).replace("{h}", subL("hq").length))}</span><div class="muted" style="font-size:12.5px;margin-top:3px">${esc(sbt("p"))}</div>`
    + (it ? `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px"><span>${esc(sbt("sel"))} <b>${esc(SUB_SEL.k === "hq" ? "🏯 " + ft(it[2] === 2 ? "hqB" : "hqP") : sbt("b"))}</b> <span class="xy">X:${it[0]} Y:${it[1]}</span></span>${ed ? `<button type="button" class="btn small" id="sb_del">${esc(sbt("del"))}</button>` : ""}</div>` : subAny() ? `<div class="muted" style="font-size:12px;margin-top:6px">${esc(sbt("tap"))}</div>` : "")
    + (subAny() ? opLinksHtml(SUB_TAG) : "")
    + (ed ? `<div class="row km-fl-add" style="gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px"><select class="btn" id="sb_kind" style="height:36px">${["b", "hq", "hqb"].map((k) => `<option value="${k}">${esc(k === "b" ? sbt("b") : "🏯 " + ft(k === "hqb" ? "hqB" : "hqP"))}</option>`).join("")}</select><label>X <input id="sb_x" type="number" min="0" max="1199" inputmode="numeric"></label><label>Y <input id="sb_y" type="number" min="0" max="1199" inputmode="numeric"></label><button type="button" class="btn primary" id="sb_add">➕ ${esc(sbt("add"))}</button></div>` : "") + `</div>`;
  el.querySelectorAll("[data-sgo]").forEach((x) => x.onclick = () => { const b = B[+x.dataset.sgo]; if (b) centerOn(b, true); });
  if ($("sb_del")) $("sb_del").onclick = () => { if (!PE() || !SUB_SEL) return; const u = subEd(); u[SUB_SEL.k].splice(SUB_SEL.i, 1); SUB_SEL = null; flagsChanged(); };
  if ($("sb_add")) $("sb_add").onclick = () => { if (!PE()) return; const x = parseInt($("sb_x").value, 10), y = parseInt($("sb_y").value, 10), k = $("sb_kind").value; if (!(x >= 0 && y >= 0 && x < FN && y < FN)) return;
    const u = subEd(), L = k === "b" ? "b" : "hq"; let i = u[L].findIndex(([a, b]) => a === x && b === y); if (i < 0) { u[L].push(k === "hqb" ? [x, y, 2] : [x, y]); i = u[L].length - 1; } SUB_SEL = { k: L, i }; centerOn({ x, y }, true); flagsChanged(); };
}
const farm = () => (PLAN.farm = PLAN.farm || { g: 3 }, FK.forEach((k) => { PLAN.farm[k] = PLAN.farm[k] || []; }), PLAN.farm.rm = PLAN.farm.rm || [], PLAN.farm);
/* 🐝 nxs plan banners ticked as built in nxs's move steps count as standing nxs banners — the mirror of what exList() does for NXS */
const fTick = () => { const f = PLAN.farm || {}, have = new Set((f.b || []).map(([x, y]) => x + "," + y)); try { return window.MemberMap && MemberMap.tickedF ? MemberMap.tickedF().filter(([x, y]) => !have.has(x + "," + y)) : []; } catch (e) { return []; } };
const fbAll = () => ((PLAN.farm || {}).b || []).concat(fTick());
/* 🐝 nxs plan banners that are listed as STANDING here although nxs's move steps don't have them ticked as built (Sherry 2026-11-17: the HQ plan's
   banners were being counted as if they stood) */
const fbPlanOdd = () => { try { const p = window.MemberMap && MemberMap.planF ? MemberMap.planF() : null; if (!p) return []; const have = new Set(((PLAN.farm || {}).b || []).map(([x, y]) => x + "," + y)); return p.b.filter(([x, y]) => have.has(x + "," + y) && !p.st.has(x + "," + y)); } catch (e) { return []; } };
const farmAny = () => { const f = PLAN.farm; return !!f && (!!f.sub || FK.some((k) => (f[k] || []).length) || !!f.tag || !!f.ord || !!(f.op && ["o", "t", "h", "sp"].some((k) => Object.keys(f.op[k] || {}).length))); };
const FKU = ["hq", "hqb", "b", "fl", "bt", "btp", "c"], fList = (k) => (k === "hqb" ? "hq" : k), fMake = (k, x, y) => (k === "hqb" ? [x, y, 2] : [x, y]);   // the farm has a Plains HQ and a Badland HQ, like NXS
const fk = (k) => (k === "hq" ? "🏯 " + ft("hqP") : k === "hqb" ? "🏯 " + ft("hqB") : fmt("k")[k]);   // HQ names = the game's own (same as NXS)
const fName = (k, it) => fk(k === "hq" && it && it[2] === 2 ? "hqb" : k);
const fTag = () => (PLAN.farm && PLAN.farm.tag) || "nxs";   // the branch's name: "nxs" unless an officer types another
let farmKind = "", FARM_SEL = null, CV_M = null, CV_F = null;
const FM_T = {
  en: { lvHm: "Layer where it overlaps nxs:", lvH: "Layer where it overlaps NXS:", lvUp: "⬆ On top (built first)", lvDef: "Normal", lvDn: "⬇ Underneath (built later)", blkH: "❌ Can't be built where they are ({n})", blk: { mt: "on a mountain", lake: "on a lake", node: "on a resource node" }, ordH: "Overlap — first built keeps the tile", ordNow: "Land standing now that overlaps belongs to", ordPlan: "Planned banners are built first by", m: "NXS", f: "nxs", ovl: "Overlap after the plans: {a} tiles go to NXS (strong blue), {b} to nxs (strong green).", h: "🏫 nxs", p: "Our nxs — a second alliance of ours on the same map: its HQ, banners, Bear Traps and city spots, and its own plan. Its land never counts as NXS land.", tag: "Name", put: "Tapping the map places:", off: "— nothing —", k: { hq: "🏯 Plains HQ", hqb: "🏯 Badland HQ", b: "🏳️ Banner (standing)", fl: "🚩 Banner to build", bt: "🐻 Bear Trap (now)", btp: "🐻 Bear Trap (planned)", c: "🏠 City spot" }, hint: "Tap the map to place it, or type its coordinates below. Tapping something of nxs selects it.", typ: "Or type:", add: "➕ Add", fix: "Fix", cnt: "HQ {hq} · banners {b} (to take down {rm}) · to build {fl} · Bear Traps {bt} · planned {btp} · city spots {c}", del: "Remove", rm: "📌 To take down", rmU: "↩️ Keep it", built: "✅ Built", moved: "✅ Moved here", in: "inside nxs's territory", out: "not inside nxs's territory", after: "after the plan", res: "🌾 nxs's resource nodes", cols: ["Now", "After", "Change", "per hour"], tot: "Total", lg: "On the map (green): frame = banner, dashed = to build, red ✕ = to take down, 🐻 = Bear Trap (dashed = planned), small square = city spot.", none: "Nothing placed yet." },
  zh: { lvHm: "和nxs重疊時的圖層：", lvH: "和NXS重疊時的圖層：", lvUp: "⬆ 上層（先蓋）", lvDef: "一般", lvDn: "⬇ 下層（後蓋）", blkH: "❌ 放不了的位置（{n}）", blk: { mt: "在山上", lake: "在湖上", node: "壓到資源點" }, ordH: "重疊的格子——先蓋的先得", ordNow: "現在已經重疊的領地算", ordPlan: "規劃的旗誰先蓋", m: "NXS", f: "nxs", ovl: "規劃後重疊的格子：{a} 格算NXS（深藍）、{b} 格算nxs（深綠）。", h: "🏫 nxs", p: "nxs——同一張地圖上的第二個聯盟：它的總部、旗、熊陷阱、城位，以及它自己的規劃。nxs 的領地不會算成 NXS 的。", tag: "名稱", put: "點地圖放的是：", off: "— 不放 —", k: { hq: "🏯 平原總部", hqb: "🏯 荒野總部", b: "🏳️ 旗（已蓋好）", fl: "🚩 要蓋的旗", bt: "🐻 熊陷阱（現在）", btp: "🐻 熊陷阱（規劃）", c: "🏠 城位" }, hint: "點地圖就會放上去，或在下面直接輸入座標。點到nxs已有的東西會選取它。", typ: "或輸入座標：", add: "➕ 加入", fix: "修正", cnt: "總部 {hq} · 旗 {b}（想拆 {rm}）· 要蓋 {fl} · 熊陷阱 {bt} · 規劃 {btp} · 城位 {c}", del: "移除", rm: "📌 想拆", rmU: "↩️ 不拆了", built: "✅ 已蓋好", moved: "✅ 已搬到這裡", in: "在nxs領地內", out: "不在nxs領地內", after: "規劃後", res: "🌾 nxs的資源點", cols: ["現在", "規劃後", "增減", "每小時"], tot: "合計", lg: "地圖上（綠色）：框＝旗，虛線＝要蓋，紅 ✕＝想拆，🐻＝熊陷阱（虛線＝規劃），小方塊＝城位。", none: "還沒放任何東西。" },
  pt: { lvHm: "Camada onde se sobrepõe à nxs:", lvH: "Camada onde se sobrepõe à NXS:", lvUp: "⬆ Por cima (construído primeiro)", lvDef: "Normal", lvDn: "⬇ Por baixo (construído depois)", blkH: "❌ Não dá para construir onde estão ({n})", blk: { mt: "numa montanha", lake: "num lago", node: "num nó de recurso" }, ordH: "Sobreposição — quem constrói primeiro fica com a casa", ordNow: "A terra de pé agora que se sobrepõe é de", ordPlan: "Os estandartes planejados são construídos primeiro por", m: "NXS", f: "a nxs", ovl: "Sobreposição depois dos planos: {a} casas ficam com a NXS (azul forte), {b} com a nxs (verde forte).", h: "🏫 nxs", p: "A nossa nxs — uma segunda aliança nossa no mesmo mapa: QG, estandartes, Armadilhas de Urso e lugares de cidade, com plano próprio. A terra dela nunca conta como terra da NXS.", tag: "Nome", put: "Tocar no mapa coloca:", off: "— nada —", k: { hq: "🏯 QG das Planícies", hqb: "🏯 QG das Terras Áridas", b: "🏳️ Estandarte (de pé)", fl: "🚩 Estandarte a construir", bt: "🐻 Armadilha de Urso (agora)", btp: "🐻 Armadilha de Urso (planejada)", c: "🏠 Lugar de cidade" }, hint: "Toque no mapa para colocar, ou digite as coordenadas abaixo. Tocar em algo da nxs seleciona.", typ: "Ou digite:", add: "➕ Adicionar", fix: "Corrigir", cnt: "QG {hq} · estandartes {b} (a derrubar {rm}) · a construir {fl} · Armadilhas {bt} · planejadas {btp} · cidades {c}", del: "Remover", rm: "📌 Quero derrubar", rmU: "↩️ Não derrubar", built: "✅ Construído", moved: "✅ Movida para cá", in: "dentro do território da nxs", out: "fora do território da nxs", after: "depois do plano", res: "🌾 Nós de recurso da nxs", cols: ["Agora", "Depois", "Diferença", "por hora"], tot: "Total", lg: "No mapa (verde): moldura = estandarte, tracejado = a construir, ✕ vermelho = a derrubar, 🐻 = Armadilha de Urso (tracejado = planejada), quadradinho = lugar de cidade.", none: "Nada colocado ainda." },
  ar: { lvHm: "الطبقة عند التداخل مع nxs:", lvH: "الطبقة عند التداخل مع NXS:", lvUp: "⬆ في الأعلى (بُني أولاً)", lvDef: "عادي", lvDn: "⬇ في الأسفل (بُني لاحقاً)", blkH: "❌ لا يمكن البناء في مواضعها ({n})", blk: { mt: "على جبل", lake: "على بحيرة", node: "على عقدة موارد" }, ordH: "التداخل — الأسبق بناءً يملك المربع", ordNow: "الأرض القائمة الآن المتداخلة تُحسب لـ", ordPlan: "الرايات المخططة يبنيها أولًا", m: "NXS", f: "nxs", ovl: "التداخل بعد الخطط: {a} مربعًا لـNXS (أزرق قوي)، {b} لـ nxs (أخضر قوي).", h: "🏫 nxs", p: "أكاديميتنا — تحالف ثانٍ لنا على الخريطة نفسها: مقره وراياته وفخاخ الدب وأماكن المدن، مع خطته الخاصة. أرضه لا تُحسب أبدًا أرضًا لـNXS.", tag: "الاسم", put: "الضغط على الخريطة يضع:", off: "— لا شيء —", k: { hq: "🏯 مقر السهول", hqb: "🏯 مقر الأراضي القاحلة", b: "🏳️ راية (قائمة)", fl: "🚩 راية للبناء", bt: "🐻 فخ الدب (الآن)", btp: "🐻 فخ الدب (مخطط)", c: "🏠 مكان مدينة" }, hint: "اضغط على الخريطة لوضعه أو اكتب إحداثياته أدناه. الضغط على شيء لـ nxs يحدده.", typ: "أو اكتب:", add: "➕ إضافة", fix: "تصحيح", cnt: "المقر {hq} · الرايات {b} (للإزالة {rm}) · للبناء {fl} · فخاخ الدب {bt} · مخططة {btp} · أماكن المدن {c}", del: "إزالة", rm: "📌 أريد إزالتها", rmU: "↩️ لا تُزال", built: "✅ بُنيت", moved: "✅ نُقل إلى هنا", in: "داخل أرض nxs", out: "خارج أرض nxs", after: "بعد الخطة", res: "🌾 عقد موارد nxs", cols: ["الآن", "بعدها", "الفرق", "في الساعة"], tot: "المجموع", lg: "على الخريطة (أخضر): إطار = راية، متقطع = للبناء، ✕ أحمر = للإزالة، 🐻 = فخ الدب (متقطع = مخطط)، مربع صغير = مكان مدينة.", none: "لم يوضع شيء بعد." },
  ko: { lvHm: "nxs와 겹칠 때의 레이어:", lvH: "NXS와 겹칠 때의 레이어:", lvUp: "⬆ 위 (먼저 세움)", lvDef: "보통", lvDn: "⬇ 아래 (나중에 세움)", blkH: "❌ 지금 자리에 세울 수 없음 ({n})", blk: { mt: "산 위", lake: "호수 위", node: "자원 위" }, ordH: "겹치는 칸 — 먼저 세운 쪽이 가져요", ordNow: "지금 겹쳐 있는 영지는", ordPlan: "계획한 깃발을 먼저 세우는 쪽", m: "NXS", f: "nxs", ovl: "계획 후 겹치는 칸: NXS {a}칸 (진한 파랑), nxs {b}칸 (진한 초록).", h: "🏫 nxs", p: "우리 nxs — 같은 지도 위의 두 번째 연맹: 본부, 깃발, 곰 함정, 성 자리와 자체 계획이에요. nxs 영지는 NXS 영지로 세지 않아요.", tag: "이름", put: "지도에 놓을 것:", off: "— 없음 —", k: { hq: "🏯 평원 본부", hqb: "🏯 황무지 본부", b: "🏳️ 깃발 (세워짐)", fl: "🚩 세울 깃발", bt: "🐻 곰 함정 (현재)", btp: "🐻 곰 함정 (계획)", c: "🏠 성 자리" }, hint: "지도를 누르거나 아래에 좌표를 입력하세요. nxs 것을 누르면 선택돼요.", typ: "또는 입력:", add: "➕ 추가", fix: "수정", cnt: "본부 {hq} · 깃발 {b} (철거 예정 {rm}) · 세울 깃발 {fl} · 곰 함정 {bt} · 계획 {btp} · 성 자리 {c}", del: "삭제", rm: "📌 철거 예정", rmU: "↩️ 철거 안 함", built: "✅ 세움", moved: "✅ 여기로 옮김", in: "nxs 영지 안", out: "nxs 영지 밖", after: "계획 후", res: "🌾 nxs의 자원", cols: ["지금", "계획 후", "증감", "시간당"], tot: "합계", lg: "지도 (초록): 테두리 = 깃발, 점선 = 세울 깃발, 빨간 ✕ = 철거 예정, 🐻 = 곰 함정 (점선 = 계획), 작은 네모 = 성 자리.", none: "아직 놓은 것이 없어요." } };
const fmt = (k) => (FM_T[lang] || FM_T.en)[k];
/* what a tile hits: HQ building 3×3 and Bear Trap 3×3 from their lower corner, city 2×2, banner = its centre tile ±1 */
function farmHit(tx, ty, wide) {
  const f = PLAN.farm; if (!f) return null; const box = (l, w, k) => { const i = (l || []).findIndex(([x, y]) => tx >= x && tx <= x + w - 1 && ty >= y && ty <= y + w - 1); return i >= 0 ? { k, i } : null; };
  const ban = (l, k) => { const i = (l || []).findIndex(([x, y]) => Math.abs(tx - x) <= 1 && Math.abs(ty - y) <= 1); return i >= 0 ? { k, i } : null; };
  const exact = box(f.c, 2, "c") || box(f.bt, 3, "bt") || box(f.btp, 3, "btp") || box(f.hq, 3, "hq") || ban(f.fl, "fl") || ban(f.b, "b");
  if (exact || !wide) return exact;
  /* not placing anything: the whole square counts, nearest one wins — a 3×3 building is only a few pixels on a phone (2026-11-14: "I can't tap the HQ any more") */
  let best = null, bd = 1e9; const near = (l, k, x0, x1, cx) => (l || []).forEach(([x, y], i) => { if (tx >= x - x0 && tx <= x + x1 && ty >= y - x0 && ty <= y + x1) { const d = Math.hypot(tx - (x + cx), ty - (y + cx)); if (d < bd) { bd = d; best = { k, i }; } } });
  near(f.fl, "fl", 2, 2, .5); near(f.b, "b", 2, 2, .5); near(f.hq, "hq", 2, 4, 1.5); near(f.bt, "bt", 1, 3, 1.5); near(f.btp, "btp", 1, 3, 1.5); near(f.c, "c", 1, 2, 1);   // only the middle counts (2 tiles of slack for a finger; Sherry 2026-11-14: the whole square grabbed the wrong thing)
  return best;
}
function farmTap(tx, ty) {
  const hit = farmHit(tx, ty); if (hit) { FARM_SEL = hit; drawFarm(); renderFarm(); return true; }
  if (tx < 1 || ty < 1 || tx >= FN - 1 || ty >= FN - 1) return false; const f = farm(), k = farmKind;
  const L = fList(k), pos = L === "hq" || k === "bt" || k === "btp" ? fMake(k, tx - 1, ty - 1) : [tx, ty];   // 3×3 things: the tapped tile is their middle
  f[L].push(pos); FARM_SEL = { k: L, i: f[L].length - 1 }; flagsChanged(); return true;
}
function farmCalc() {
  if (!OWN_A) ownBuild(); const a = { b: 0, w: 0, q: 0, i: 0 }, b = { b: 0, w: 0, q: 0, i: 0 };
  const nx = nxSet("f"), own = new Set(), off = [];
  if (RESD) RESD.forEach(([k, x, y], n) => { let ca = 0, cb = 0; for (let j = y; j < y + 2; j++) for (let i = x; i < x + 2; i++) { const t = j * FN + i; if (OWN_A[t] === 2) ca++; if (OWN_B[t] === 2) cb++; }
    if (ca >= 3) own.add(n); if (nx.has(x + "," + y)) { if (ca >= 3) off.push([k, x, y]); return; } if (ca >= 3) a[k]++; if (cb >= 3) b[k]++; });
  RES_OWNF = own;
  const inT = (A, [x, y]) => { for (let j = y; j <= y + 2; j++) for (let i = x; i <= x + 2; i++) if (A[j * FN + i] !== 2) return false; return true; };
  const f = PLAN.farm || {}; return { a, b, off, bt: (f.bt || []).map((p) => inT(OWN_A, p)), btp: (f.btp || []).map((p) => inT(OWN_B, p)) };
}
/* tiles both alliances cover after the plans, coloured by who gets them (first come, first served): strong blue = NXS, strong green = the branch */
/* 🧼 Territory only (Sherry 2026-11-24: "the frames are too thick and the text is in the way — I can't tell whether the territory is right"):
   one flat colour per tile for who holds it now (OWN_A, layers included) over a plain background that covers everything else — no frames,
   no names, no cities, no resource nodes. Banners are a small darker tile, HQs a darker 3×3, planned banners a hairline dashed square,
   Bear Traps a hairline brown square; the banner picked for its layer gets a thin yellow ring. Tapping works as before. */
let CLEAN = false;
const CLEAN_T = { en: "🧼 Territory only", zh: "🧼 只看領地", pt: "🧼 Só território", ar: "🧼 الأرض فقط", ko: "🧼 영지만" };
function drawClean() {
  const g = $("km_cleanG"), top = $("km_topG"); if (!g) return;
  if (!CLEAN || !PMODE || !G || !PLAN) { g.innerHTML = ""; if (top) top.style.display = ""; $("km_svg").classList.remove("clean"); return; }
  if (top) top.style.display = "none"; $("km_svg").classList.add("clean"); if (!OWN_A) ownBuild();
  const COL = { 1: "#3b82f6", 2: "#22c55e", 3: "#8b8f98" }, f = PLAN.farm || {}, run = { 1: [], 2: [], 3: [] };
  for (let y = 0; y < FN; y++) { let a = -1, who = 0; const o = y * FN;
    for (let x = 0; x <= FN; x++) { const w = x < FN ? OWN_A[o + x] : 0; if (w !== who) { if (who) run[who].push(pts([[a, y], [x, y], [x, y + 1], [a, y + 1]])); a = x; who = w; } } }
  const sq = (x0, y0, n) => pts([[x0, y0], [x0 + n, y0], [x0 + n, y0 + n], [x0, y0 + n]]);
  let h = `<polygon points="${sq(0, 0, FN)}" fill="#23262d"/>`;
  for (const w of [3, 1, 2]) if (run[w].length) h += `<g fill="${COL[w]}" stroke="${COL[w]}" stroke-width=".08">${run[w].map((p) => `<polygon points="${p}"/>`).join("")}</g>`;
  const tile = (L, col) => L.length ? `<g fill="${col}">${L.map(([x, y]) => `<polygon points="${sq(x, y, 1)}"/>`).join("")}</g>` : "";
  const box = (L, n, col) => L.length ? `<g fill="${col}">${L.map(([x, y]) => `<polygon points="${sq(x, y, n)}"/>`).join("")}</g>` : "";
  const dash = (L, col) => L.length ? `<g fill="none" stroke="${col}" stroke-width=".22" stroke-dasharray="1 .8">${L.map(([x, y]) => `<polygon points="${sq(x - FR, y - FR, 2 * FR + 1)}"/><polygon points="${sq(x, y, 1)}"/>`).join("")}</g>` : "";
  h += tile(exList(), "#0b2a6b") + tile(fbAll(), "#0a4a22") + tile(subL("b"), "#4a4d55") + box(G.hq || [], 3, "#0b2a6b") + box(f.hq || [], 3, "#0a4a22") + box(subL("hq"), 3, "#4a4d55");
  h += dash(PLAN.fl || [], "#bcd4ff") + dash(f.fl || [], "#bff3cf");
  { const bt = (f.bt || []).map(([x, y]) => [x, y]); try { if (window.MemberMap && MemberMap.traps) for (const t0 of MemberMap.traps()) bt.push(t0); } catch (e) {}
    if (bt.length) h += `<g fill="none" stroke="#e3a34a" stroke-width=".3">${bt.map(([x, y]) => `<polygon points="${sq(x, y, 3)}"/>`).join("")}</g>`; }
  { let p = null; if (FARM_SEL && (f[FARM_SEL.k] || [])[FARM_SEL.i]) p = f[FARM_SEL.k][FARM_SEL.i]; else if (FSEL) p = FSEL.k === "p" ? (PLAN.fl || [])[FSEL.i] : FSEL.x != null ? [FSEL.x, FSEL.y] : null;
    if (p) h += `<polygon points="${sq(p[0] - .35, p[1] - .35, 1.7)}" fill="none" stroke="#ffe24a" stroke-width=".35"/>`; }
  g.innerHTML = h;
}
function drawOwn() {
  const g = $("km_ownG"); if (!g) return; const f = PLAN.farm || {}; if (!farmAny() || !OWN_B || !SHOWP()) { g.innerHTML = ""; return; }
  if (!CV_M) { CV_M = new Uint8Array(FN * FN); CV_F = new Uint8Array(FN * FN); } CV_M.fill(0); CV_F.fill(0);
  const fill = (A, x0, y0, x1, y1) => { for (let y = Math.max(0, y0); y <= Math.min(FN - 1, y1); y++) A.fill(1, y * FN + Math.max(0, x0), y * FN + Math.min(FN - 1, x1) + 1); };
  const rm = rmSet(), frm = new Set(f.rm || []), fr = [];
  for (const [x, y] of G.hq || []) fill(CV_M, x - 6, y - 6, x + 8, y + 8); for (const [x, y] of exList()) if (!rm.has(x + "," + y)) fill(CV_M, x - FR, y - FR, x + FR, y + FR); for (const [x, y] of PLAN.fl || []) fill(CV_M, x - FR, y - FR, x + FR, y + FR);
  for (const [x, y] of f.hq || []) fr.push([x - 6, y - 6, x + 8, y + 8]); for (const [x, y] of f.b || []) if (!frm.has(x + "," + y)) fr.push([x - FR, y - FR, x + FR, y + FR]); for (const [x, y] of f.fl || []) fr.push([x - FR, y - FR, x + FR, y + FR]);
  let h = "", n1 = 0, n2 = 0;
  for (const [x0, y0, x1, y1] of fr) for (let y = Math.max(0, y0); y <= Math.min(FN - 1, y1); y++) { let run = -1, who = 0;
    for (let x = Math.max(0, x0); x <= Math.min(FN - 1, x1) + 1; x++) { const t = y * FN + x, w = x <= Math.min(FN - 1, x1) && CV_M[t] && !CV_F[t] && (OWN_B[t] === 1 || OWN_B[t] === 2) ? OWN_B[t] : 0;
      if (w !== who) { if (who) { h += `<polygon points="${pts([[run, y], [x, y], [x, y + 1], [run, y + 1]])}" fill="${who === 1 ? "#1565ff" : "#12a150"}" fill-opacity=".9"/>`; if (who === 1) n1 += x - run; else n2 += x - run; } run = x; who = w; }
      if (w) CV_F[t] = 1; } }   // CV_F doubles as "already drawn"
  g.innerHTML = h; OWN_B.contested = [n1, n2];
}
const FW = { hq: 3, b: 1, fl: 1, bt: 3, btp: 3, c: 2 };   // tiles each Academy thing stands on
/* 🚩 nxs's planned banners get the SAME check as NXS's (flagCalc) — Sherry 2026-11-17: "nxs's banner plan is not checked as strictly as NXS's".
   Per banner, in list order: tiles it adds, tiles already someone else's, connected to nxs's territory (edge or corner; a cut-off banner is inactive
   and later ones can't lean on it), banner tile inside NXS's / another alliance's land, on a mountain / lake / resource node, in a no-build zone.
   Land = what stands now (OWN_A: 1 NXS · 2 nxs · 3 others) + NXS's planned banners marked ⬆ "built first" — the mirror of what NXS's check sees. */
function farmFlagCalc() { return bannerCheck((PLAN.farm || {}).fl || [], 2); }
const farmFlagBad = (c) => !c.conn || c.onOther || c.ob || c.node || c.zone;
function farmBlocked() { const f = PLAN.farm || {}, out = []; for (const k of FK) (f[k] || []).forEach((it, i) => { const r = blockOf(it[0], it[1], FW[k]); if (r) out.push({ k, i, x: it[0], y: it[1], r }); }); return out; }
/* 🗺️ Map with "show this plan on the Map" off: only what already stands — nxs's HQs, banners (also the plan banners ticked as built) and Bear Traps. */
function farmStand() {
  const g = $("km_farmG"), f = PLAN && PLAN.farm; if (!g || !f) return;
  const sq = (x0, y0, x1, y1) => pts([[x0, y0], [x1 + 1, y0], [x1 + 1, y1 + 1], [x0, y1 + 1]]); let h = "";
  const txt = (x, y, t, sz) => { const [X, Y] = P(x, y); return `<text x="${X}" y="${Y + sz * .35}" text-anchor="middle" font-family="Arial" font-size="${sz}" font-weight="800" fill="#fff" stroke="#123" stroke-width=".4" paint-order="stroke">${esc(t)}</text>`; };
  (f.hq || []).forEach(([x, y, n]) => { h += `<polygon points="${sq(x - 6, y - 6, x + 8, y + 8)}" fill="rgba(60,190,90,.35)" stroke="#9be7a8" stroke-width=".5"/><polygon points="${sq(x, y, x + 2, y + 2)}" fill="#1f7a3a" stroke="#fff" stroke-width=".4"/>` + txt(x + 1.5, y + 1.5, "[" + fTag().replace(/[\[\]]/g, "").trim() + "] " + hqName({ n: n === 2 ? 2 : 1 }), 3.2); });
  for (const [x, y] of fbAll()) h += `<polygon points="${sq(x - FR, y - FR, x + FR, y + FR)}" fill="rgba(60,190,90,.38)" stroke="#9be7a8" stroke-width=".35"/><polygon points="${tilePts(x, y)}" fill="#1f7a3a" stroke="#fff" stroke-width=".3"/>`;
  (f.bt || []).forEach(([x, y]) => { h += `<polygon points="${sq(x, y, x + 2, y + 2)}" fill="#8d5a2b" stroke="#fff" stroke-width=".4"/>` + txt(x + 1.5, y + 1.5, "🐻", 3); });
  g.innerHTML = h;
}
/* 🔗 Outposts an alliance is connected to: touched by its standing banners / HQs; for nxs also ⏳ = only after its planned banners are built. */
function opLinks(tag) {
  const f = PLAN.farm || {}, fl = tag === SUB_TAG ? [] : f.fl || [], L = [];
  B.forEach((b, i) => { if (!isOp(b)) return; const c = contesters(b), sq = opSq(b), now = c.includes(tag), later = !now && fl.some(([x, y]) => rTouch(sq, [x - FR, y - FR, x + FR, y + FR])); if (now || later) L.push([b, i, c, later]); });
  return L;
}
function opLinksHtml(tag) {
  const L = opLinks(tag), isSub = tag === SUB_TAG, oth = isSub ? fTag() : SUB_TAG;
  return `<div style="margin-top:10px"><b style="font-size:13px">${esc(sbt("opH").replace("{t}", tag).replace("{n}", L.length))}</b>` + (L.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${L.map(([b, i, c, later]) => `<button type="button" class="btn small" data-sgo="${i}"${later ? ' style="border-style:dashed"' : ""}>${later ? "⏳ " : ""}${esc(nm(b))} Lv.${b.lv}${c.includes("NXS") ? " 🔵" : ""}${c.includes(oth) ? (isSub ? " 🟢" : " 🌾") : ""}</button>`).join("")}</div><div class="muted" style="font-size:12px;margin-top:4px">${esc(sbt(isSub ? "opK" : "opK2"))}</div>` : `<div class="muted" style="font-size:12.5px;margin-top:4px">${esc(sbt("opNone").replace("{t}", tag))}</div>`) + `</div>`;
}
function drawFarm() {
  try { drawClean(); } catch (e) {}
  const clr = () => { for (const id of ["km_farmG", "km_hdlG", "km_topG"]) if ($(id)) $(id).innerHTML = ""; };
  drawOwn(); if (!SHOWP()) { clr(); farmStand(); return; }
  const g = $("km_farmG"); if (!g) return; const f = PLAN.farm; if (!f || !farmAny()) { clr(); return; }
  const rm = new Set(f.rm || []), sq = (x0, y0, x1, y1) => pts([[x0, y0], [x1 + 1, y0], [x1 + 1, y1 + 1], [x0, y1 + 1]]), sel = (k, i) => FARM_SEL && FARM_SEL.k === k && FARM_SEL.i === i ? ' stroke="#ffe24a" stroke-width="1"' : "";
  const txt = (x, y, t, sz, col) => { const [X, Y] = P(x, y); return `<text x="${X}" y="${Y + sz * .35}" text-anchor="middle" font-family="Arial" font-size="${sz}" font-weight="800" fill="${col || "#fff"}" stroke="#123" stroke-width=".4" paint-order="stroke">${esc(t)}</text>`; };
  let h = "";
  (f.hq || []).forEach(([x, y], i) => { h += `<polygon points="${sq(x - 6, y - 6, x + 8, y + 8)}" fill="rgba(60,190,90,.35)" stroke="#9be7a8" stroke-width=".5"/><polygon points="${sq(x, y, x + 2, y + 2)}" fill="#1f7a3a" stroke="#fff" stroke-width=".4"${sel("hq", i)}/>` + txt(x + 1.5, y + 1.5, "[" + fTag().replace(/[\[\]]/g, "").trim() + "] " + hqName({ n: f.hq[i][2] === 2 ? 2 : 1 }), 3.2); });
  (f.b || []).forEach(([x, y], i) => { const off = rm.has(x + "," + y); h += `<polygon points="${sq(x - FR, y - FR, x + FR, y + FR)}" fill="${off ? "rgba(230,50,50,.18)" : "rgba(60,190,90,.38)"}" stroke="${off ? "#ff5a4d" : "#9be7a8"}" stroke-width="${off ? ".7" : ".35"}"${off ? ' stroke-dasharray="1.6 1"' : ""}/><polygon points="${tilePts(x, y)}" fill="#1f7a3a" stroke="#fff" stroke-width=".3"${sel("b", i)}/>` + (off ? txt(x + .5, y + .5, "✕", 4, "#ff5a4d") : ""); });
  for (const [x, y] of fTick()) h += `<polygon points="${sq(x - FR, y - FR, x + FR, y + FR)}" fill="rgba(60,190,90,.38)" stroke="#9be7a8" stroke-width=".35"/><polygon points="${tilePts(x, y)}" fill="#1f7a3a" stroke="#fff" stroke-width=".3"/>`;
  { const chk = (f.fl || []).length ? farmFlagCalc() : [];
    (f.fl || []).forEach(([x, y], i) => { const bad = chk[i] && farmFlagBad(chk[i]); h += `<polygon points="${sq(x - FR, y - FR, x + FR, y + FR)}" fill="rgba(60,190,90,.15)" stroke="${bad ? "#ffb020" : "#3fae5a"}" stroke-width="${bad ? ".9" : ".6"}" stroke-dasharray="1.4 .9"${sel("fl", i)}/>` + txt(x + .5, y + .5, String(i + 1), 3, bad ? "#ffb020" : "#d9ffe0"); }); }
  (f.bt || []).forEach(([x, y], i) => { h += `<polygon points="${sq(x, y, x + 2, y + 2)}" fill="#8d5a2b" stroke="#fff" stroke-width=".4"${sel("bt", i)}/>` + txt(x + 1.5, y + 1.5, "🐻", 3); });
  (f.btp || []).forEach(([x, y], i) => { h += `<polygon points="${sq(x, y, x + 2, y + 2)}" fill="rgba(141,90,43,.35)" stroke="#ffcf8a" stroke-width=".6" stroke-dasharray="1.2 .8"${sel("btp", i)}/>` + txt(x + 1.5, y + 1.5, "🐻", 3); });
  (f.c || []).forEach(([x, y], i) => { h += `<polygon points="${sq(x, y, x + 1, y + 1)}" fill="#d6f5dc" stroke="#1f7a3a" stroke-width=".3"${sel("c", i)}/>`; });
  for (const k of ["hq", "b", "fl"]) for (const [x, y] of f[k] || []) { const v = farmLv(k, x, y); if (v) h += txt(x + (k === "hq" ? 1.5 : .5), y + (k === "hq" ? 4.5 : 2.2), v === 1 ? "⬆" : "⬇", 2.6, "#ffe24a"); }
  for (const [k, L] of [["e", exOn ? exList() : []], ["p", PLAN.fl || []]]) for (const [x, y] of L) { const v = farmLv(k, x, y); if (v) h += txt(x + .5, y + 2.2, v === 1 ? "⬆" : "⬇", 2.6, "#ffe24a"); }
  for (const b of farmBlocked()) { const w = FW[b.k]; h += `<polygon points="${sq(b.x, b.y, b.x + w - 1, b.y + w - 1)}" fill="rgba(255,40,40,.55)" stroke="#ff2d2d" stroke-width=".9"/>` + txt(b.x + w / 2, b.y + w / 2, "✕", 3.4, "#fff"); }   // on a mountain / lake / resource node: can't be built
  /* layers, bottom to top: both alliances' territory → the overlapped tiles in the keeper's colour (hides what lies under) → the middle of every item of
     the alliance being planned (so it can still be seen and tapped where it lost the tile) → all labels */
  const TX = /<text[^>]*>[^<]*<\/text>/g, mid = (x0, y0, x1, y1, c) => `<polygon points="${sq(x0, y0, x1, y1)}" fill="${c}" stroke="#fff" stroke-width=".35"/>`; let hd = "";
  if (PMODE && PWHO === "f") { for (const [x, y] of f.hq || []) hd += mid(x, y, x + 2, y + 2, "#1f7a3a"); for (const k of ["b", "fl"]) for (const [x, y] of f[k] || []) hd += mid(x, y, x, y, "#1f7a3a");
    for (const [x, y] of f.bt || []) hd += mid(x, y, x + 2, y + 2, "#8d5a2b"); for (const [x, y] of f.btp || []) hd += mid(x, y, x + 2, y + 2, "#b98a5a"); for (const [x, y] of f.c || []) hd += mid(x, y, x + 1, y + 1, "#d6f5dc"); }
  else if (PMODE && exOn) { const fr = (f.hq || []).map(([x, y]) => [x - 6, y - 6, x + 8, y + 8]).concat((f.b || []).concat(f.fl || []).map(([x, y]) => [x - FR, y - FR, x + FR, y + FR]));
    for (const [x, y, c] of exList()) if (fr.some((r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3])) hd += mid(x, y, x, y, c ? "#0b3d91" : "#2a6fd6"); }
  if ($("km_hdlG")) $("km_hdlG").innerHTML = hd;
  if ($("km_topG")) $("km_topG").innerHTML = (h.match(TX) || []).join("");
  h = h.replace(TX, "");
  // the same yellow ring NXS banners get when tapped (Sherry 2026-11-15: an nxs item showed no sign of being selected)
  { const ring = $("km_sel"), it = FARM_SEL && (f[FARM_SEL.k] || [])[FARM_SEL.i];
    if (it && ring) { const w = FW[FARM_SEL.k] || 1, [X, Y] = P(it[0] + w / 2, it[1] + w / 2); ring.innerHTML = `<circle class="sel-ring" data-f="1" style="transform-origin:${X}px ${Y}px" cx="${X}" cy="${Y}" r="${w > 1 ? 8 : 6}"/>`; }
    else if (ring && ring.querySelector("[data-f]")) ring.innerHTML = ""; }
  g.innerHTML = h;
}
function renderFarm() {
  const el = $("km_farm"); if (!el) return; const ed = PE(), f = PLAN.farm || {}, any = farmAny(); if (!ed && !any) { el.innerHTML = ""; if ($("kp_sel")) $("kp_sel").innerHTML = ""; if ($("kp_resF")) $("kp_resF").innerHTML = ""; return; }
  const n = (k) => (f[k] || []).length, sg = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toLocaleString("en-US");
  let hs = "", hr = ""; const put = () => { if ($("kp_sel")) $("kp_sel").innerHTML = hs; if ($("kp_resF")) $("kp_resF").innerHTML = hr; };
  let h = `<div class="card km-flags" style="margin-top:14px"><h3 style="margin-bottom:2px">${esc(fmt("h"))}</h3><div class="muted" style="font-size:12.5px">${esc(fmt("p"))}</div>`;
  if (ed) h += `<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap;align-items:center"><label style="font-size:13px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap">${esc(fmt("tag"))} <input class="inp" id="fm_tag" maxlength="12" value="${esc(fTag())}" style="width:110px;height:36px;box-sizing:border-box"></label></div>`;
  if (!any) { el.innerHTML = h + `<div class="muted" style="font-size:12.5px;margin-top:8px">${esc(fmt("none"))}</div></div>`; put(); bindFarm(); return; }
  const c = farmCalc();
  if (FARM_SEL && (f[FARM_SEL.k] || [])[FARM_SEL.i]) { const [x, y] = f[FARM_SEL.k][FARM_SEL.i], k = FARM_SEL.k, off = k === "b" && (f.rm || []).includes(x + "," + y);
    hs += `<div class="km-pd" id="fm_sel" style="margin-top:8px"><b>${esc(fName(k, f[k][FARM_SEL.i]))}</b> · X:${x} Y:${y}${(() => { const r = blockOf(x, y, FW[k]); return r ? ` · <b style="color:#ff6b5e">❌ ${esc(fmt("blk")[r])}</b>` : ""; })()}${k === "bt" ? " · " + esc(fmt(c.bt[FARM_SEL.i] ? "in" : "out")) : k === "btp" ? " · " + esc(fmt(c.btp[FARM_SEL.i] ? "in" : "out")) + " (" + esc(fmt("after")) + ")" : ""}
      ${ed ? `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px"><span>X</span><input class="inp" id="fm_sx" type="number" inputmode="numeric" value="${x}" style="width:76px;height:36px;box-sizing:border-box"><span>Y</span><input class="inp" id="fm_sy" type="number" inputmode="numeric" value="${y}" style="width:76px;height:36px;box-sizing:border-box"><button type="button" class="btn small" id="fm_fix" style="height:36px">${esc(fmt("fix"))}</button></div>` : ""}
      ${ed ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${k === "b" ? `<button type="button" class="btn small" data-fa="rm">${esc(fmt(off ? "rmU" : "rm"))}</button>` : ""}${k === "fl" ? `<button type="button" class="btn small" data-fa="built">${esc(fmt("built"))}</button>` : ""}${k === "btp" ? `<button type="button" class="btn small" data-fa="moved">${esc(fmt("moved"))}</button>` : ""}<button type="button" class="btn small" data-fa="del">${esc(fmt("del"))}</button></div>` : ""}
      ${k === "hq" || k === "b" || k === "fl" ? (() => { const v = farmLv(k, x, y), bt = (n, t) => `<button type="button" class="btn small${v === n ? " primary" : ""}" data-flv="${n}" style="height:34px">${esc(fmt(t))}</button>`;
        return `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px;font-size:13px"><span>${esc(fmt("lvH"))}</span>${ed ? bt(1, "lvUp") + bt(0, "lvDef") + bt(-1, "lvDn") : `<b>${esc(fmt(v === 1 ? "lvUp" : v === -1 ? "lvDn" : "lvDef"))}</b>`}</div>`; })() : ""}</div>`; }
  { const bl = farmBlocked(); if (bl.length) h += `<div class="km-pd" style="border-color:#ff5a4d"><b style="color:#ff6b5e">${esc(fmt("blkH").replace("{n}", bl.length))}</b><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${bl.map((b) => `<button type="button" class="btn small" data-fgo="${b.k},${b.i}">${FK_ICON[b.k]} ${b.x},${b.y} · ${esc(fmt("blk")[b.r])}</button>`).join("")}</div></div>`; }
  { const odd = fbPlanOdd(); if (odd.length) { const HP = { en: ["🐝 {n} banners of the Hive move plan are listed here as STANDING, but the move steps don't have them ticked as built.", "If they are not built yet, the territory, the resource nodes and the banner check count them as if they stood. Take them off this list; once one is built, tick it in 🐝 Hive → move steps and it counts again.", "Take all {n} off the standing list"], zh: ["🐝 蜂巢搬家計畫裡有 {n} 面旗，在這裡被列成「已經蓋好」，但搬家步驟還沒勾已蓋。", "如果還沒蓋，領地、資源點和旗幟檢查都會把它們當成已經存在。把它們移出這份清單就好；蓋好之後到 🐝 蜂巢的搬家步驟勾起來，就會重新算進來。", "把這 {n} 面移出「已蓋好」"], pt: ["🐝 {n} estandartes do plano de mudança da Colmeia estão aqui como JÁ CONSTRUÍDOS, mas os passos da mudança não os têm marcados.", "Se ainda não foram construídos, o território, os nós de recurso e a verificação contam como se existissem. Tire-os desta lista; quando um for construído, marque-o em 🐝 Colmeia → passos da mudança e ele volta a contar.", "Tirar os {n} da lista de construídos"], ar: ["🐝 {n} راية من خطة نقل الخلية مدرجة هنا على أنها قائمة، لكن خطوات النقل لم تُعلَّم فيها كمبنية.", "إن لم تُبنَ بعد، فالإقليم ونقاط الموارد وفحص الرايات تحسبها كأنها قائمة. أزلها من هذه القائمة؛ وبعد بناء إحداها علّمها في 🐝 الخلية ← خطوات النقل فتُحسب من جديد.", "إزالة الـ {n} من قائمة القائمة"], ko: ["🐝 하이브 이사 계획의 깃발 {n}개가 여기에는 '세워짐'으로 들어가 있는데, 이사 단계에는 완료 체크가 없어요.", "아직 안 세웠다면 영지, 자원 지점, 깃발 점검이 이미 있는 것으로 계산해요. 이 목록에서 빼 주세요. 세운 뒤 🐝 하이브 → 이사 단계에서 체크하면 다시 계산돼요.", "{n}개를 '세워짐' 목록에서 빼기"] }, hp = HP[lang] || HP.en;
    h += `<div class="km-pd" id="fm_hp" style="border-color:#ffb020"><b style="color:#c98a00">${esc(hp[0].replace("{n}", odd.length))}</b><div class="muted" style="font-size:12.5px;margin-top:4px">${esc(hp[1])}</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${odd.map(([x, y]) => `<button type="button" class="btn small" data-fgo="b,${f.b.findIndex(([a, b]) => a === x && b === y)}">🏳️ ${x},${y}</button>`).join("")}</div>${ed ? `<button type="button" class="btn small primary" id="fm_hpdo" style="margin-top:8px">${esc(hp[2].replace("{n}", odd.length))}</button>` : ""}</div>`; } }
  if (n("fl")) { const fc = farmFlagCalc(), tot = fc.reduce((a, c) => a + c.fresh.length, 0), sw = (t) => t.replace(/nxs/g, "NXS"), FH = { en: "🚩 Planned banners — check", zh: "🚩 規劃的旗子：檢查", pt: "🚩 Estandartes planejados — verificação", ar: "🚩 الرايات المخططة — فحص", ko: "🚩 계획한 깃발 — 점검" };
    h += `<div id="fm_chk" style="margin-top:10px"><b>${esc(FH[lang] || FH.en)}</b><div class="km-fl-list">${fc.map((c, i) => `<div class="km-fl"><b>#${i + 1}</b><button type="button" class="btn small" data-fgo="fl,${i}">X:${c.x} Y:${c.y}</button><span class="km-fl-n">${esc(ft("row").replace("{n}", c.fresh.length))}</span>`
      + (c.lost.length ? `<span class="km-fl-w">${esc(sw(ft("lost")).replace("{n}", c.lost.length))}</span>` : "")
      + (c.onOther ? `<span class="km-fl-w">${esc(sw(ft("onOther")))}</span>` : !c.conn ? `<span class="km-fl-w">${esc(ft("notConn"))}</span>` : "")
      + (c.ob ? `<span class="km-fl-w">${esc(ft(c.ob === 1 ? "onMt" : "onLake"))}</span>` : c.node ? `<span class="km-fl-w">${esc(ft("onNode"))}</span>` : "")
      + (c.zone ? `<span class="km-fl-w">${esc(ft("inZone").replace("{n}", c.zone))}</span>` : "") + `</div>`).join("")}</div><div style="margin-top:8px;font-weight:700">${esc(ft("total").replace("{f}", fc.length).replace("{n}", tot))}</div></div>`; }
  h += `<div class="muted" style="font-size:12.5px;margin-top:8px">${esc(fmt("cnt").replace("{hq}", n("hq")).replace("{b}", n("b")).replace("{rm}", (f.rm || []).length).replace("{fl}", n("fl")).replace("{bt}", n("bt")).replace("{btp}", n("btp")).replace("{c}", n("c")))}</div>`;
  const trap = (l, ok, k) => l.map(([x, y], i) => `<span class="mm-chip" style="display:inline-block;margin:2px 4px 2px 0">${FK_ICON[k]} ${x},${y} · ${ok[i] ? "✓ " + esc(fmt("in")) : "✗ " + esc(fmt("out"))}</span>`).join("");
  if (n("bt") || n("btp")) h += `<div style="margin-top:6px;font-size:12.5px">${n("bt") ? `<div>${esc(fmt("k").bt)}: ${trap(f.bt, c.bt, "bt")}</div>` : ""}${n("btp") ? `<div>${esc(fmt("k").btp)} (${esc(fmt("after"))}): ${trap(f.btp, c.btp, "btp")}</div>` : ""}</div>`;
  if (RESD) { const rows = RES_K.map(([k, ic], i) => [ic + " " + (RES_T[lang] || RES_T.en)[i + 1], c.a[k], c.b[k]]); rows.push([fmt("tot"), rows.reduce((x, r) => x + r[1], 0), rows.reduce((x, r) => x + r[2], 0)]); const cs = fmt("cols");
    if (0) hr += `<div class="km-pd"><b>${esc(fmt("res"))}</b><div style="overflow-x:auto;margin-top:6px"><table><thead><tr><th></th><th>${esc(cs[0])}</th><th>${esc(cs[1])}</th><th>${esc(cs[2])}</th><th>${esc(cs[3])}</th></tr></thead><tbody>${rows.map((r, i) => { const df = r[2] - r[1]; return `<tr${i === rows.length - 1 ? ' class="tot"' : ""}><td>${esc(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td><td class="${df > 0 ? "up" : df < 0 ? "dn" : ""}">${sg(df)}</td><td>${(r[2] * 3600).toLocaleString("en-US")}</td></tr>`; }).join("")}</tbody></table></div></div>`; }
  el.innerHTML = h + opLinksHtml(fTag()) + `<div class="muted" style="font-size:12px;margin-top:8px">${esc(fmt("lg"))}</div></div>`; put(); bindFarm();
  el.querySelectorAll("[data-sgo]").forEach((x) => x.onclick = () => { const b = B[+x.dataset.sgo]; if (b) centerOn(b, true); });
}
/* 🗂️ Layer list (Sherry 2026-11-24: "too many things in the way, I can hardly set the layers on the map"): every banner / HQ of NXS and nxs whose
   territory overlaps the other alliance's, one row each with the three layer buttons — no tapping on the map needed. Same keys as the map's own
   layer buttons (f.lv: "e:" NXS standing, "p:" NXS planned, "hq:" / "b:" / "fl:" nxs). Each row also says who holds the shared tiles now. */
const LV_T = {
  en: ["🗂️ Layers — everything that overlaps the other alliance ({n})", "Set the layer here instead of tapping the map. ⬆ built first keeps the shared tiles, ⬇ built later gives them up. The line under each one says who holds the shared tiles with the layers as set now.", "standing", "planned", "shared tiles now:", "nobody else's", "No banner or HQ of NXS and nxs overlaps."],
  zh: ["🗂️ 圖層清單——所有和另一個聯盟重疊的旗和總部（{n}）", "直接在這裡設圖層，不用點地圖。⬆ 先蓋的保留重疊的格子，⬇ 後蓋的讓出去。每一項下面那行是照現在的圖層，重疊的格子算誰的。", "已蓋", "規劃中", "重疊的格子現在：", "沒有重疊到", "NXS 和 nxs 沒有重疊的旗或總部。"],
  pt: ["🗂️ Camadas — tudo o que se sobrepõe à outra aliança ({n})", "Defina a camada aqui, sem tocar no mapa. ⬆ construído primeiro fica com as casas em comum, ⬇ construído depois abre mão delas. A linha abaixo de cada um diz quem fica com as casas em comum com as camadas de agora.", "de pé", "planejado", "casas em comum agora:", "nenhuma", "Nenhum estandarte ou QG da NXS e da nxs se sobrepõe."],
  ar: ["🗂️ الطبقات — كل ما يتداخل مع التحالف الآخر ({n})", "اضبط الطبقة هنا بدل الضغط على الخريطة. ⬆ ما بُني أولاً يحتفظ بالمربعات المشتركة، ⬇ ما بُني لاحقاً يتركها. السطر تحت كل عنصر يبيّن من يملك المربعات المشتركة بالطبقات الحالية.", "قائمة", "مخططة", "المربعات المشتركة الآن:", "لا شيء", "لا توجد راية أو مقر لـ NXS و nxs متداخلان."],
  ko: ["🗂️ 레이어 — 다른 연맹과 겹치는 모든 것 ({n})", "지도를 누르지 않고 여기서 레이어를 정해요. ⬆ 먼저 세운 쪽이 겹치는 칸을 갖고, ⬇ 나중에 세운 쪽은 내줘요. 각 항목 아래 줄은 지금 레이어대로 겹치는 칸이 누구 것인지예요.", "세워짐", "계획", "겹치는 칸 지금:", "없음", "NXS와 nxs의 깃발이나 본부가 겹치지 않아요."],
};
function lvItems() {
  const f = PLAN.farm || {}, bq = (x, y) => [x - FR, y - FR, x + FR, y + FR], hq = (x, y) => [x - 6, y - 6, x + 8, y + 8], hit = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
  const M = [], F = [];
  for (const [x, y] of G.hq || []) M.push({ w: 1, k: "", x, y, r: hq(x, y), hq: 1 });
  for (const [x, y] of exList()) M.push({ w: 1, k: "e", x, y, r: bq(x, y) });
  for (const [x, y] of PLAN.fl || []) M.push({ w: 1, k: "p", x, y, r: bq(x, y), pl: 1 });
  for (const [x, y] of f.hq || []) F.push({ w: 2, k: "hq", x, y, r: hq(x, y), hq: 1 });
  for (const [x, y] of f.b || []) F.push({ w: 2, k: "b", x, y, r: bq(x, y) });
  for (const [x, y] of f.fl || []) F.push({ w: 2, k: "fl", x, y, r: bq(x, y), pl: 1 });
  const out = [];
  for (const [A, Bz] of [[M, F], [F, M]]) for (const a of A) { const ov = Bz.filter((b) => hit(a.r, b.r)); if (!ov.length || !a.k) continue;
    /* shared tiles of this one, and who holds them (OWN_B: standing + planned, with the layers) */
    let n = 0, mine = 0; if (!OWN_A) ownBuild();
    for (let y = Math.max(0, a.r[1]); y <= Math.min(FN - 1, a.r[3]); y++) for (let x = Math.max(0, a.r[0]); x <= Math.min(FN - 1, a.r[2]); x++) { if (!ov.some((b) => x >= b.r[0] && x <= b.r[2] && y >= b.r[1] && y <= b.r[3])) continue; n++; if (OWN_B[y * FN + x] === a.w) mine++; }
    out.push({ ...a, n, mine }); }
  return out.sort((p, q) => p.y - q.y || p.x - q.x || p.w - q.w);
}
function lvListHtml(ed) {
  let L = []; try { L = lvItems(); } catch (e) { return ""; }
  const T = LV_T[lang] || LV_T.en, f = PLAN.farm || {}; if (!L.length) return farmAny() ? `<details class="km-pd" id="fm_lv"><summary><b>${esc(T[0].replace("{n}", 0))}</b></summary><div class="muted" style="font-size:12.5px;margin-top:4px">${esc(T[6])}</div></details>` : "";
  const row = (a) => { const key = a.k + ":" + a.x + "," + a.y, v = (f.lv || {})[key] || 0, col = a.w === 1 ? "#2b6cc4" : "#2e9e4f", nm = a.w === 1 ? "NXS" : fTag(), ot = a.w === 1 ? fTag() : "NXS";
    const bt = (n, t) => `<button type="button" class="btn small${v === n ? " primary" : ""}" data-lvk="${esc(key)}" data-lvv="${n}" style="height:34px">${esc(fmt(t))}</button>`;
    return `<div style="padding:7px 0;border-top:1px solid var(--line, #0002)"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><b style="color:${col};min-width:150px">${esc(nm)} ${a.hq ? "🏯" : "🏳️"} X:${a.x} Y:${a.y}</b><span class="muted" style="font-size:12px">${esc(a.pl ? T[3] : T[2])}</span>${ed ? bt(1, "lvUp") + bt(0, "lvDef") + bt(-1, "lvDn") : `<b>${esc(fmt(v === 1 ? "lvUp" : v === -1 ? "lvDn" : "lvDef"))}</b>`}</div>
      <div class="muted" style="font-size:12px;margin-top:2px">${esc(T[4])} ${esc(nm)} ${a.mine} · ${esc(ot)} ${a.n - a.mine}</div></div>`; };
  return `<details class="km-pd" id="fm_lv"${LV_OPEN ? " open" : ""}><summary style="cursor:pointer"><b>${esc(T[0].replace("{n}", L.length))}</b></summary><div class="muted" style="font-size:12.5px;margin-top:4px">${esc(T[1])}</div>${L.map(row).join("")}</details>`;
}
let LV_OPEN = false;
/* its own box under the cards, for NXS and for nxs alike (the nxs card itself only shows while nxs is picked) */
function renderLv() {
  const el = $("km_lv"); if (!el) return; if (!PMODE || PWHO === "o" || !G || !PLAN) { el.innerHTML = ""; return; }
  el.innerHTML = lvListHtml(PE());
  if ($("fm_lv")) $("fm_lv").ontoggle = () => { LV_OPEN = $("fm_lv").open; };
  el.querySelectorAll("[data-lvk]").forEach((b) => b.onclick = () => { if (!PE()) return; const f = farm(), key = b.dataset.lvk, v = +b.dataset.lvv; f.lv = f.lv || {}; if (v) f.lv[key] = v; else delete f.lv[key]; if (!Object.keys(f.lv).length) delete f.lv; LV_OPEN = true; flagsChanged(); });
}
function farmAddAt(x, y) { if (!PE() || !farmKind) return; const f = farm(), L = fList(farmKind); const i = f[L].findIndex(([a, b]) => a === x && b === y); if (i >= 0) FARM_SEL = { k: L, i }; else { f[L].push(fMake(farmKind, x, y)); FARM_SEL = { k: L, i: f[L].length - 1 }; } centerOn({ x, y }, true); flagsChanged(); }
function bindFarm() {
  const el = $("km_farm"); if (!el) return; const QA = (q) => [...el.querySelectorAll(q), ...($("kp_sel") ? $("kp_sel").querySelectorAll(q) : [])];
  if ($("fm_tag")) $("fm_tag").onchange = () => { const v = $("fm_tag").value.trim(); farm().tag = v; if (!v || v === "nxs") delete PLAN.farm.tag; flagsChanged(); };
  if ($("fm_kind")) $("fm_kind").onchange = () => { farmKind = $("fm_kind").value; if (farmKind && flagMode) { flagMode = false; renderFlags(); } $("km_svg").classList.toggle("flag-mode", !!farmKind); renderFarm(); };
  const xy = (a, b) => { const x = Math.round(+($(a) || {}).value), y = Math.round(+($(b) || {}).value); return ($(a) || {}).value !== "" && ($(b) || {}).value !== "" && x >= 0 && y >= 0 && x < FN && y < FN ? [x, y] : null; };
  if ($("fm_add")) { const go = () => { if (!PE() || !farmKind) return; const p = xy("fm_x", "fm_y"); if (!p) return; const f = farm(), L = fList(farmKind); if (f[L].some(([x, y]) => x === p[0] && y === p[1])) { FARM_SEL = { k: L, i: f[L].findIndex(([x, y]) => x === p[0] && y === p[1]) }; } else { f[L].push(fMake(farmKind, p[0], p[1])); FARM_SEL = { k: L, i: f[L].length - 1 }; } centerOn({ x: p[0], y: p[1] }, true); flagsChanged(); const nx = $("fm_x"); if (nx) nx.focus(); };
    $("fm_add").onclick = go; for (const id of ["fm_x", "fm_y"]) $(id).onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); if (id === "fm_x") $("fm_y").focus(); else go(); } }; }
  if ($("fm_fix")) { const fix = () => { if (!PE() || !FARM_SEL) return; const p = xy("fm_sx", "fm_sy"), f = farm(), it = f[FARM_SEL.k][FARM_SEL.i]; if (!p || !it || (p[0] === it[0] && p[1] === it[1])) return; if (FARM_SEL.k === "b") { const j = f.rm.indexOf(it[0] + "," + it[1]); if (j >= 0) f.rm[j] = p[0] + "," + p[1]; } f[FARM_SEL.k][FARM_SEL.i] = it[2] ? [p[0], p[1], it[2]] : p; centerOn({ x: p[0], y: p[1] }, true); flagsChanged(); };
    $("fm_fix").onclick = fix;   // the map follows as soon as a number is changed (no need to press the button); the field being typed in next keeps the cursor
    for (const id of ["fm_sx", "fm_sy"]) { $(id).onchange = () => setTimeout(() => { const a = document.activeElement && document.activeElement.id; fix(); if (a && a !== id && $(a)) $(a).focus(); }, 0); $(id).onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); fix(); } }; } }
  QA("[data-flv]").forEach((b) => b.onclick = () => { if (!PE() || !FARM_SEL) return; const f = farm(), it = f[FARM_SEL.k][FARM_SEL.i]; if (!it) return; const key = FARM_SEL.k + ":" + it[0] + "," + it[1], v = +b.dataset.flv; f.lv = f.lv || {}; if (v) f.lv[key] = v; else delete f.lv[key]; if (!Object.keys(f.lv).length) delete f.lv; flagsChanged(); });
  if ($("fm_hpdo")) $("fm_hpdo").onclick = () => { if (!PE()) return; const f = farm(), odd = new Set(fbPlanOdd().map(([x, y]) => x + "," + y)); if (!odd.size) return; f.b = f.b.filter(([x, y]) => !odd.has(x + "," + y)); f.rm = (f.rm || []).filter((k) => !odd.has(k)); for (const k of Object.keys(f.lv || {})) if (k.startsWith("b:") && odd.has(k.slice(2))) delete f.lv[k]; FARM_SEL = null; flagsChanged(); };
  QA("[data-fgo]").forEach((b) => b.onclick = () => { const [k, i] = b.dataset.fgo.split(","), it = (PLAN.farm[k] || [])[+i]; if (!it) return; FARM_SEL = { k, i: +i }; centerOn({ x: it[0], y: it[1] }, true); drawFarm(); renderFarm(); });
  QA("[data-fa]").forEach((b) => b.onclick = () => { if (!PE() || !FARM_SEL) return; const f = farm(), k = FARM_SEL.k, i = FARM_SEL.i, it = f[k][i]; if (!it) return; const a = b.dataset.fa, key = it[0] + "," + it[1];
    if (a === "rm") { const j = f.rm.indexOf(key); if (j >= 0) f.rm.splice(j, 1); else f.rm.push(key); }
    else if (a === "built") { f.fl.splice(i, 1); f.b.push(it); FARM_SEL = { k: "b", i: f.b.length - 1 }; }
    else if (a === "moved") { f.btp.splice(i, 1); f.bt.push(it); FARM_SEL = { k: "bt", i: f.bt.length - 1 }; }
    else if (a === "del") { f[k].splice(i, 1); if (k === "b") { const j = f.rm.indexOf(key); if (j >= 0) f.rm.splice(j, 1); } FARM_SEL = null; }
    flagsChanged(); });
}
/* 🧰 the tool row right above the map on 🚩 Territory: ONE "tapping the map places" choice for NXS, the Academy and other alliances, typed coordinates, and the layer switches */
const TL_T = { en: ["Tapping the map places:", "— nothing (just look / select)", "NXS banner to build", "Tap the tile on the map, or type the coordinates and press Add.", "🌾 Resource nodes", "Add", "Other alliances"],
  zh: ["點地圖要放：", "— 不放（只看／選取）", "NXS要蓋的旗", "點地圖上那一格，或輸入座標後按加入。", "🌾 資源點", "加入", "其他聯盟"],
  pt: ["Tocar no mapa coloca:", "— nada (só ver / selecionar)", "Estandarte da NXS a construir", "Toque na casa no mapa, ou digite as coordenadas e toque em Adicionar.", "🌾 Nós de recurso", "Adicionar", "Outras alianças"],
  ar: ["الضغط على الخريطة يضع:", "— لا شيء (عرض / تحديد فقط)", "لافتة NXS للبناء", "اضغط على المربع في الخريطة، أو اكتب الإحداثيات ثم اضغط إضافة.", "🌾 عقد الموارد", "إضافة", "تحالفات أخرى"],
  ko: ["지도를 누르면 놓는 것:", "— 없음 (보기 / 선택만)", "NXS가 세울 깃발", "지도에서 칸을 누르거나 좌표를 입력하고 추가를 누르세요.", "🌾 자원", "추가", "다른 연맹"] };
const tl = (i) => (TL_T[lang] || TL_T.en)[i];
let PWHO = (() => { try { const v = localStorage.getItem("kp-who"); return v === "f" || v === "o" ? v : "m"; } catch (e) { return "m"; } })();   // m = NXS · f = nxs · o = other alliances (corrections only)
const sideOf = () => (OFFICER.side ? OFFICER.side() : "");   // 🏰 an officer set to one alliance on 👥 stays on it
function setWho(w) { const sd = sideOf(); if (sd && w !== "o" && w !== sd) return; if (PWHO === w) return; PWHO = w; try { if (w === "o") localStorage.setItem("kp-who", w); else if (OFFICER.setWho) OFFICER.setWho(w); } catch (e) {} farmKind = ""; flagMode = false; otKind = ""; if ($("km_svg")) $("km_svg").classList.remove("flag-mode"); renderFlags(); if (window.MemberMap && MemberMap.whoChanged) MemberMap.whoChanged(); }   // renderFlags → drawFarm: the handles follow the alliance picked
const WHO_T = { en: ["Planning / looking at:", "What to place:"], zh: ["現在規劃／查看：", "要放什麼："], pt: ["Planejando / vendo:", "O que colocar:"], ar: ["التخطيط / العرض لـ:", "ماذا تضع:"], ko: ["계획 / 보기 대상:", "놓을 것:"] };
const farmDelta = () => { if (!RESD) return null; const c = farmCalc(), f = PLAN.farm || {}, n = (k) => (f[k] || []).length; return { a: c.a, b: c.b, off: c.off, nUp: n("fl"), nDown: n("rm"), n0: fbAll().length, n1: fbAll().length - n("rm") + n("fl") }; };
const MC_T = { en: "🏠 Members & Bear Traps", zh: "🏠 成員的城和熊陷阱", pt: "🏠 Membros e Armadilhas", ar: "🏠 الأعضاء وفخاخ الدب", ko: "🏠 연맹원과 곰 덫" };
const MC_H = { en: "Hive plan", zh: "蜂巢規劃", pt: "plano da Colmeia", ar: "خطة الخلية", ko: "하이브 계획" };
function renderTools() {
  const el = $("kp_tools"); if (!el) return; const ed = PE(), sd = sideOf();
  if (sd && PWHO !== "o" && PWHO !== sd) setWho(sd);
  const cur = farmKind ? "f:" + farmKind : flagMode ? (otKind ? "o:" + otKind : "p") : "", typed = cur === "p" || cur.startsWith("f:"), wt = WHO_T[lang] || WHO_T.en;
  const opt = (v, t) => `<option value="${esc(v)}"${cur === v ? " selected" : ""}>${esc(t)}</option>`, al = OTB ? Object.keys(OTB.a) : [];
  const tg = (id, on, t) => `<button type="button" class="btn tg${on ? " primary" : ""}" id="${id}">${esc(t)}</button>`, wb = (w, t) => `<button type="button" class="btn${PWHO === w ? " primary" : ""}" data-who="${w}" style="min-width:64px;font-weight:800">${esc(t)}</button>`;
  const opts = PWHO === "m" ? opt("p", "🚩 " + fk("fl").replace(/^\S+\s*/, "")) : PWHO === "f" ? FKU.map((k) => opt("f:" + k, fk(k))).join("") : al.map((n) => opt("o:" + n, "🏴 " + n)).join("") + al.map((n) => opt("o:h:" + n, "🏯 " + n + " " + ft("hqP"))).join("") + al.map((n) => opt("o:b:" + n, "🏯 " + n + " " + ft("hqB"))).join("");
  const WN = { en: "Planning now:", zh: "現在規劃的是：", pt: "Planejando agora:", ar: "التخطيط الآن لـ:", ko: "지금 계획 중:" };   // 🏰 same strip as on 🐝 Hive
  el.dataset.who = PWHO;
  el.innerHTML = (PWHO === "o" ? "" : `<div class="who-now who-${PWHO}">🏰 ${esc(WN[lang] || WN.en)} <b>${PWHO === "f" ? esc(fTag().replace(/[\[\]]/g, "").trim()) : "NXS"}</b></div>`) + (ed && al.length ? `<div class="row km-fl-add" style="gap:6px;flex-wrap:wrap;align-items:center">${wb("o", "🏴 " + tl(6))}</div>` : "")
    + (ed ? `<div class="row km-fl-add" style="margin-top:8px;gap:6px;flex-wrap:wrap;align-items:center"><b style="font-size:13px">${esc(wt[1])}</b><select class="btn${cur ? " primary" : ""}" id="kp_put" style="height:36px;max-width:100%">${opt("", tl(1))}${opts}</select>`
      + (typed ? `<label>X <input id="kp_x" type="number" min="0" max="1199" inputmode="numeric"></label><label>Y <input id="kp_y" type="number" min="0" max="1199" inputmode="numeric"></label><button type="button" class="btn primary" id="kp_add">➕ ${esc(tl(5))}</button>` : "") + `</div>`
      + (cur ? `<div class="muted" style="font-size:12px;margin-top:4px;color:var(--accent,#ffb020);font-weight:700">${esc(tl(3))}</div>` : "") : "")
    + `<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap;align-items:center">${tg("fl_obst", obstOn, ft("obst"))}${tg("fl_ex", exOn, ft("ex"))}${OT_HIDE ? "" : tg("fl_ot", otOn, ft("ot"))}${tg("fl_mc", mcOn, MC_T[lang] || MC_T.en)}${!OT_HIDE && otOn && OTB ? `<span class="muted" style="font-size:12px">${Object.entries(OTB.a).map(([n, a]) => `<span style="color:${a.c}">■</span> ${esc(n)}`).join(" · ")}</span>` : ""}</div>`;
  el.querySelectorAll("[data-who]").forEach((b) => b.onclick = () => setWho(PWHO === "o" ? OFFICER.who() : "o"));   // 🏴 on / off; NXS | nxs is the top-bar switch
  // each alliance's own cards: only the one being planned / looked at
  { const sh = (id, on) => { const e = $(id); if (e) e.hidden = !on; }; sh("km_flags", PWHO === "m"); sh("km_opt", PWHO !== "o"); sh("km_farm", PWHO === "f"); try { renderLv(); } catch (e) {} sh("kp_roster", PWHO === "f"); sh("kp_resCard", PWHO !== "o"); }
  $("fl_mc").onclick = () => { mcOn = !mcOn; try { localStorage.setItem("kp-mc", mcOn ? "1" : "0"); } catch (err) {} drawAc(); renderTools(); };
  $("fl_obst").onclick = () => { obstOn = !obstOn; try { localStorage.setItem("km-obst", obstOn ? "1" : "0"); } catch (err) {} drawObst(); renderFlags(); };
  $("fl_ex").onclick = () => { exOn = !exOn; try { localStorage.setItem("km-exb", exOn ? "1" : "0"); } catch (err) {} drawEx(); renderFlags(); };
  if ($("fl_ot")) $("fl_ot").onclick = () => { otOn = !otOn; try { localStorage.setItem("km-otb2", otOn ? "1" : "0"); } catch (err) {} rebuildOwn(); drawOt(); drawFlags(); renderFlags(); memRefresh(); };
  if ($("kp_put")) $("kp_put").onchange = () => { if (!PE()) return; const v = $("kp_put").value; farmKind = v.startsWith("f:") ? v.slice(2) : ""; otKind = v.startsWith("o:") ? v.slice(2) : ""; flagMode = v === "p" || !!otKind;
    if (otKind && !otOn) { otOn = true; try { localStorage.setItem("km-otb2", "1"); } catch (err) {} rebuildOwn(); drawOt(); }
    $("km_svg").classList.toggle("flag-mode", flagMode || !!farmKind); renderFlags(); };
  if ($("kp_add")) { const go = () => { if (!PE()) return; const x = parseInt($("kp_x").value, 10), y = parseInt($("kp_y").value, 10); if (!(x >= 0 && y >= 0 && x < FN && y < FN)) return; if (farmKind) farmAddAt(x, y); else { addFlag(x, y); centerOn({ x, y }, true); } const nx = $("kp_x"); if (nx) { nx.value = ""; $("kp_y").value = ""; nx.focus(); } };
    $("kp_add").onclick = go; for (const id of ["kp_x", "kp_y"]) $(id).onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); if (id === "kp_x") $("kp_y").focus(); else go(); } }; }
}
function renderFlags() {
  const el = $("km_flags"); if (!el) return;
  const fl = flagCalc(), ed = PE(), tot = fl.reduce((a, f) => a + f.fresh.length, 0);
  el.innerHTML = `<h3 style="margin-bottom:2px">${esc(ft("t"))}</h3><div class="muted" style="font-size:12.5px">${esc(ft("hint"))}</div>`
    + (GRID ? "" : `<div class="muted" style="font-size:12px;margin-top:6px">${esc(ft("loading"))}</div>`)
    + (() => { const rm = [...rmSet()]; return rm.length ? `<div id="km_rml" style="margin-top:10px"><b>${esc(ft("rmList").replace("{n}", rm.length))}</b><div class="muted" style="font-size:12px;margin:2px 0 6px">${esc(ft("rmHint"))}</div><div style="display:flex;flex-wrap:wrap;gap:6px">${rm.map((k) => `<button type="button" class="btn small" data-rmgo="${k}">X:${k.replace(",", " Y:")}</button>`).join("")}</div></div>` : ""; })()
    + (fl.length ? `<div class="km-fl-list">${fl.map((f, i) => `<div class="km-fl" data-i="${i}"><b>#${i + 1}</b>`
        + (ed ? `<label>X <input type="number" data-fx="${i}" value="${f.x}" min="0" max="1199" inputmode="numeric"></label><label>Y <input type="number" data-fy="${i}" value="${f.y}" min="0" max="1199" inputmode="numeric"></label>` : `<span class="co">X:${f.x} Y:${f.y}</span>`)
        + `<button type="button" class="btn small" data-fcp="${i}">${esc(T("copy"))}</button>`
        + `<span class="km-fl-n">${esc(ft("row").replace("{n}", f.fresh.length))}</span>`
        + (f.lost.length ? `<span class="km-fl-w">${esc(ft("lost").replace("{n}", f.lost.length))}</span>` : "")
        + (f.onOther ? `<span class="km-fl-w">${esc(ft("onOther"))}</span>` : !f.conn ? `<span class="km-fl-w">${esc(ft("notConn"))}</span>` : "")
        + (f.ob ? `<span class="km-fl-w">${esc(ft(f.ob === 1 ? "onMt" : "onLake"))}</span>` : f.node ? `<span class="km-fl-w">${esc(ft("onNode"))}</span>` : "")
        + (f.zone ? `<span class="km-fl-w">${esc(ft("inZone").replace("{n}", f.zone))}</span>` : "")
        + (ed ? `<span class="km-fl-act">${i ? `<button type="button" class="btn small" data-fup="${i}" title="${esc(ft("up"))}">↑</button>` : ""}<button type="button" class="btn small" data-fdel="${i}">${esc(ft("del"))}</button></span>` : "")
        + `</div>`).join("")}</div><div style="margin-top:8px;font-weight:700">${esc(ft("total").replace("{f}", fl.length).replace("{n}", tot))}</div>`
        + (ed && OTB ? `<div class="row" style="margin-top:6px;gap:6px;align-items:center"><span class="muted" style="font-size:12.5px">${esc(ft("conv").replace("{n}", fl.length))}</span><select class="btn" id="fl_conv"><option value="">—</option>${Object.keys(OTB.a).map((n) => `<option value="${esc(n)}">🏴 ${esc(n)}</option>`).join("")}</select></div>` : "")
      : `<div class="muted" style="margin-top:8px">${esc(ft("empty"))}</div>`)
    + (ed && dirty() ? `<div class="muted" style="font-size:12px;margin-top:6px">${esc(ft("save"))}</div>` : "")
    + (EXB ? `<div class="muted" style="font-size:12px;margin-top:6px">${esc(ft("exNote").replace("{n}", exList().length).replace("{c}", exList().filter((b) => b[2]).length))} ${esc(ft("tapSel"))}</div>` : "")
    + (EXB ? `<button type="button" class="btn small" id="fl_dl" style="margin-top:6px">${esc(ft("dl"))}</button>` : "")
    + (OTB ? ` <button type="button" class="btn small" id="fl_dl2" style="margin-top:6px">${esc(ft("dl2"))}</button>` : "")
    ;
  if ($("kp_res")) { const fw = PWHO === "f", d = fw ? farmDelta() : planDelta(); if ($("kp_resT")) $("kp_resT").textContent = tl(4) + " · " + (fw ? fTag() : "NXS"); $("kp_res").innerHTML = resNowHtml(d) + planDeltaHtml(d); $("kp_res").querySelectorAll("[data-nxon]").forEach((b) => b.onclick = () => { if (!PE()) return; const [x, y] = b.dataset.nxon.split(",").map(Number); nodeToggle(x, y); }); }
  renderTools();
  if ($("fl_dl")) $("fl_dl").onclick = dlBanners;
  if ($("fl_dl2")) $("fl_dl2").onclick = dlOthers;
  drawRes();   // ours / switched-off marks follow the territory
  drawFarm(); renderFarm(); drawSub(); renderSub();   // nxs and 🌾 the farm follow every change too
  try { drawPlan(); } catch (e) {}   // 🎯 the marks follow the banners (not renderPlan: it calls this function)
}
/* ⬇️ every banner as the map shows it now (file + officers' edits), in Kingshot Mapper CSV (type,X,Y,label,#color,seq):
   NXS = checked in game, NXS? = estimated from the territory picture, plan = 🚩 planned, not built yet */
function dlBanners() {
  const rows = [], add = (t, x, y, l, c) => rows.push([t, x, y, l, c, rows.length + 1].join(","));
  (G.hq || []).forEach(([x, y]) => add("hq", x, y, "NXS", "#8e44ad"));
  exList().forEach(([x, y, c]) => add("banner", x, y, c ? "NXS" : "NXS?", c ? "#4a6fa5" : "#9fb8d8"));
  (PLAN.fl || []).forEach(([x, y]) => add("banner", x, y, "plan", "#e3a34a"));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.join("\n") + "\n"], { type: "text/csv" }));
  a.download = `nxs-banners-${new Date().toISOString().slice(0, 10)}.csv`; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
/* ⬇️ other alliances' banners as the map shows them (file estimates + officers' fixes), same CSV; label = alliance tag */
function dlOthers() {
  const rows = [], add = (t, x, y, l, c) => rows.push([t, x, y, l, c, rows.length + 1].join(","));
  const o = PLAN.ot || {};
  (o.hq || []).forEach((h) => { if (Array.isArray(h) && h.length >= 3) add("hq", h[1], h[2], h[0], otCol(h[0])); });
  otList().forEach(([n, x, y]) => add("banner", x, y, n, otCol(n)));
  saveCsv(rows, "other-alliances-banners");
}
function saveCsv(rows, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.join("\n") + "\n"], { type: "text/csv" }));
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function flagsChanged() { planMsg = ""; ROUTE = null; renderPub(); rmClean(); rebuildOwn(); drawEx(); drawOt(); drawFlags(); renderFlags(); renderPlan(); if (FSEL) flagInfo(); memRefresh(); try { renderLv(); } catch (e) {} try { drawClean(); } catch (e) {} }
/* 🎯 tapped banner (planned or standing): shown in the info box under the map, where it can be moved, marked built / demolished or removed */
let FSEL = null;
const near = (list, x, y) => { let best = -1, bd = 3; list.forEach(([a, b], i) => { const d = Math.max(Math.abs(a - x), Math.abs(b - y)); if (d < bd) { bd = d; best = i; } }); return best; };
function selectFlagAt(x, y) {
  let i = SHOWP() ? near(PLAN.fl || [], x, y) : -1;
  if (i >= 0) { FSEL = { k: "p", i }; flagInfo(); return true; }
  const ex = exOn ? exList() : []; i = near(ex, x, y);
  if (i >= 0) { FSEL = { k: "e", x: ex[i][0], y: ex[i][1], c: ex[i][2] }; flagInfo(); return true; }
  if (otOn) { const h = otHq().find(([, a, b]) => Math.max(Math.abs(a + 1 - x), Math.abs(b + 1 - y)) <= 2); if (h) { FSEL = { k: "oh", n: h[0], x: h[1], y: h[2], t: h[3] || 1 }; flagInfo(); return true; } }
  const ot = otOn ? otList() : []; i = near(ot.map(([, a, b]) => [a, b]), x, y);
  if (i >= 0) { FSEL = { k: "o", n: ot[i][0], x: ot[i][1], y: ot[i][2], c: ot[i][3] }; flagInfo(); return true; }
  return false;
}
function flagInfo() {
  try { drawClean(); } catch (e) {}
  const el = $("km_info"), ed = PE(); if (!el || !FSEL) return;
  let x, y, head, sub = "";
  if (FSEL.k === "p") { const f = (PLAN.fl || [])[FSEL.i]; if (!f) { FSEL = null; renderInfo(); return; } [x, y] = f; head = ft("selP").replace("{n}", FSEL.i + 1); }
  else if (FSEL.k === "oh") { x = FSEL.x; y = FSEL.y; head = "🏯 " + FSEL.n + " " + hqLbl(FSEL.t); }
  else if (FSEL.k === "o") { x = FSEL.x; y = FSEL.y; head = "🏴 " + FSEL.n; sub = ft(FSEL.c ? "conf" : "est"); }
  else { x = FSEL.x; y = FSEL.y; head = ft("selE"); sub = ft(FSEL.c ? "conf" : "est") + (rmSet().has(x + "," + y) ? " · " + ft("rmTag") : ""); }
  el.innerHTML = `<b>${esc(head)}</b>${sub ? `<span class="muted">${esc(sub)}</span>` : ""}<span class="co">X:${x} Y:${y}</span><button type="button" class="btn" id="fs_cp">${esc(T("copy"))}</button>`
    + (ed ? `<div class="km-fl-add" style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span class="muted">${esc(ft("fix"))}</span><label>X <input id="fs_x" type="number" min="0" max="1199" value="${x}" inputmode="numeric"></label><label>Y <input id="fs_y" type="number" min="0" max="1199" value="${y}" inputmode="numeric"></label>`
        + (FSEL.k === "oh" ? `<select class="btn" id="fs_al">${Object.keys(OTB.a).map((n) => `<option${n === FSEL.n ? " selected" : ""}>${esc(n)}</option>`).join("")}</select><button type="button" class="btn" id="fs_ohdel">${esc(ft("del"))}</button>`
          : FSEL.k === "o" ? `<select class="btn" id="fs_al">${Object.keys(OTB.a).map((n) => `<option${n === FSEL.n ? " selected" : ""}>${esc(n)}</option>`).join("")}</select><button type="button" class="btn" id="fs_ogone">${esc(ft("gone"))}</button>` : FSEL.k === "p" ? `<button type="button" class="btn" id="fs_built">${esc(ft("built"))}</button><button type="button" class="btn" id="fs_del">${esc(ft("del"))}</button>${OTB ? `<span class="muted">${esc(ft("conv1"))}</span><select class="btn" id="fs_conv"><option value="">—</option>${Object.keys(OTB.a).map((n) => `<option value="${esc(n)}">🏴 ${esc(n)}</option>`).join("")}</select>` : ""}` : `<button type="button" class="btn" id="fs_gone">${esc(ft("gone"))}</button><button type="button" class="btn" id="fs_rm">${esc(ft(rmSet().has(x + "," + y) ? "rmUn" : "rmMark"))}</button>`)
        + `</div>` + ((FSEL.k === "p" || FSEL.k === "e") && farmAny() ? (() => { const v = farmLv(FSEL.k, x, y), bt = (n, t) => `<button type="button" class="btn${v === n ? " primary" : ""}" data-mlv="${n}">${esc(fmt(t))}</button>`; return `<div class="km-fl-add" style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span class="muted">${esc(fmt("lvHm"))}</span>${bt(1, "lvUp")}${bt(0, "lvDef")}${bt(-1, "lvDn")}</div>`; })() : "")
        + `<div class="muted" style="flex-basis:100%;font-size:12px">${esc(ft("editNote"))}</div>` : "");
  const [X, Y] = P(x + (FSEL.k === "oh" ? 1.5 : .5), y + (FSEL.k === "oh" ? 1.5 : .5)); $("km_sel").innerHTML = `<circle class="sel-ring" style="transform-origin:${X}px ${Y}px" cx="${X}" cy="${Y}" r="6"/>`;
  $("fs_cp").onclick = () => { try { navigator.clipboard.writeText(`X:${x} Y:${y}`).then(() => { $("fs_cp").textContent = T("copied"); }, () => {}); } catch (e) {} };
  if (!ed) return;
  const ex = () => (PLAN.ex = PLAN.ex || { off: [], add: [] }, PLAN.ex.off = PLAN.ex.off || [], PLAN.ex.add = PLAN.ex.add || [], PLAN.ex);
  /* a banner can come from more than one place at once (hand-added AND ticked as built in 🚚 Move steps, or also in the base list):
     taking it out of "add" alone left it standing, so a moved banner showed twice (Sherry 2026-12-07) */
  const dropEx = (a, b) => { const e = ex(), k = a + "," + b; e.add = e.add.filter(([p, q]) => !(p === a && q === b)); if (exList().some(([p, q]) => p === a && q === b) && !e.off.includes(k)) e.off.push(k); };
  const move = () => { const nx = parseInt($("fs_x").value, 10), ny = parseInt($("fs_y").value, 10); if (!(nx >= 0 && ny >= 0 && nx < FN && ny < FN) || (nx === x && ny === y)) return;
    if (FSEL.k === "oh") { const h = otHq().find(([m, a, b]) => m === FSEL.n && a === x && b === y); if (h) { h[1] = nx; h[2] = ny; } FSEL = { ...FSEL, x: nx, y: ny }; flagsChanged(); return; }
    if (FSEL.k === "o") { otDrop(FSEL.n, x, y); otEd().add.push([FSEL.n, nx, ny]); FSEL = { ...FSEL, x: nx, y: ny, c: 1 }; flagsChanged(); return; }
    if (FSEL.k === "p") PLAN.fl[FSEL.i] = [nx, ny]; else { dropEx(x, y); ex().add.push([nx, ny]); FSEL = { k: "e", x: nx, y: ny, c: 1 }; } flagsChanged(); };
  $("fs_x").onchange = move; $("fs_y").onchange = move;
  el.querySelectorAll("[data-mlv]").forEach((b) => b.onclick = () => { const f = farm(), key = FSEL.k + ":" + x + "," + y, v = +b.dataset.mlv; f.lv = f.lv || {}; if (v) f.lv[key] = v; else delete f.lv[key]; if (!Object.keys(f.lv).length) delete f.lv; flagsChanged(); flagInfo(); });
  if ($("fs_del")) $("fs_del").onclick = () => { PLAN.fl.splice(FSEL.i, 1); FSEL = null; flagsChanged(); renderInfo(); $("km_sel").innerHTML = ""; };
  if ($("fs_built")) $("fs_built").onclick = () => { PLAN.fl.splice(FSEL.i, 1); ex().add.push([x, y]); FSEL = { k: "e", x, y, c: 1 }; flagsChanged(); };
  if ($("fs_ogone")) $("fs_ogone").onclick = () => { otDrop(FSEL.n, x, y); FSEL = null; flagsChanged(); renderInfo(); $("km_sel").innerHTML = ""; };
  if ($("fs_ohdel")) $("fs_ohdel").onclick = () => { const o = otEd(), j = o.hq.findIndex(([m, a, b]) => m === FSEL.n && a === x && b === y); if (j >= 0) o.hq.splice(j, 1); FSEL = null; flagsChanged(); renderInfo(); $("km_sel").innerHTML = ""; };
  if ($("fs_al") && FSEL.k === "oh") $("fs_al").onchange = () => { const n = $("fs_al").value, h = otHq().find(([m, a, b]) => m === FSEL.n && a === x && b === y); if (h) h[0] = n; FSEL = { ...FSEL, n }; flagsChanged(); };
  else if ($("fs_al")) $("fs_al").onchange = () => { const n = $("fs_al").value; otDrop(FSEL.n, x, y); otEd().add.push([n, x, y]); FSEL = { ...FSEL, n, c: 1 }; flagsChanged(); };
  if ($("fs_conv")) $("fs_conv").onchange = () => { const n = $("fs_conv").value; if (!n) return; PLAN.fl.splice(FSEL.i, 1); otEd().add.push([n, x, y]); FSEL = { k: "o", n, x, y, c: 1 }; if (!otOn) { otOn = true; try { localStorage.setItem("km-otb2", "1"); } catch (err) {} } flagsChanged(); };
  if ($("fs_rm")) $("fs_rm").onclick = () => { const e = ex(), k = x + "," + y; e.rm = e.rm || []; const j = e.rm.indexOf(k); if (j >= 0) e.rm.splice(j, 1); else e.rm.push(k); flagsChanged(); flagInfo(); };
  if ($("fs_gone")) $("fs_gone").onclick = () => { dropEx(x, y); FSEL = null; flagsChanged(); renderInfo(); $("km_sel").innerHTML = ""; };
}
/* screen tap → map tile */
/* What a tap selects (Sherry 2026-11-14 "I can't select the banner I want"): every selectable thing is a candidate — NXS planned and standing banners,
   other alliances' banners / HQs, nxs's things — and the NEAREST to the finger wins, not a fixed order. Distance is in tiles to the banner tile or to
   the building's footprint; the reach is about a fingertip (14 px) but never under 2 or over 5 tiles. Same distance → the alliance being planned. */
let CITY_SEL = null;
function pickAt(tx, ty, e) {
  const m = $("km_svg").getScreenCTM(), reach = Math.max(2, Math.min(5, Math.ceil(14 / ((m ? m.a : 1) * KX))));
  const d1 = (x, y) => Math.max(Math.abs(x - tx), Math.abs(y - ty)), db = (x, y, w) => Math.max(tx < x ? x - tx : tx > x + w - 1 ? tx - x - w + 1 : 0, ty < y ? y - ty : ty > y + w - 1 ? ty - y - w + 1 : 0);
  const fw = PMODE && PWHO === "f", C = [];
  if (SHOWP()) (PLAN.fl || []).forEach(([x, y], i) => C.push([d1(x, y), fw ? 1 : 0, () => { FSEL = { k: "p", i }; }, "m"]));
  if (exOn) for (const [x, y, c] of exList()) C.push([d1(x, y), fw ? 1.1 : .1, () => { FSEL = { k: "e", x, y, c }; }, "m"]);
  if (otOn) { for (const h of otHq()) C.push([db(h[1], h[2], 3), 2, () => { FSEL = { k: "oh", n: h[0], x: h[1], y: h[2], t: h[3] || 1 }; }, "o"]);
    for (const o of otList()) C.push([d1(o[1], o[2]), 2.1, () => { FSEL = { k: "o", n: o[0], x: o[1], y: o[2], c: o[3] }; }, "o"]); }
  if (!flagMode && SHOWP() && PMODE) for (const k of ["hq", "b"]) subL(k).forEach(([x, y], i) => C.push([k === "hq" ? db(x, y, 3) : d1(x, y), 2.5, () => { SUB_SEL = { k, i }; }, "s"]));
  if (!flagMode && SHOWP() && PLAN.farm) for (const k of FK) (PLAN.farm[k] || []).forEach(([x, y], i) => C.push([FW[k] > 1 ? db(x, y, FW[k]) : d1(x, y), fw ? 0 : 1, () => { FARM_SEL = { k, i }; }, "f"]));
  if (PMODE && mcOn && !flagMode) { for (const [n, x, y] of mcList()) C.push([db(x, y, 2), 3, () => { CITY_SEL = ["NXS", "🏠 " + n, x, y]; }, "c"]); const hp = hvPlan(), ht = MC_H[lang] || MC_H.en;
    btList().forEach(([x, y], i) => C.push([db(x, y, 3), 3, () => { CITY_SEL = ["NXS", "🐻 " + (i + 1), x, y]; }, "c"]));
    if (hp) { for (const [n, x, y] of hp.c) C.push([db(x, y, 2), 3.2, () => { CITY_SEL = ["NXS · " + ht, "🏠 " + (n || "—"), x, y]; }, "c"]); hp.bt.forEach(([x, y], i) => C.push([db(x, y, 3), 3.2, () => { CITY_SEL = ["NXS · " + ht, "🐻 " + (i + 1), x, y]; }, "c"])); hp.hq.forEach(([x, y]) => C.push([db(x, y, 3), 3.2, () => { CITY_SEL = ["NXS · " + ht, "🏯 HQ", x, y]; }, "c"])); } for (const [n, x, y] of acList()) C.push([db(x, y, 2), 3.1, () => { CITY_SEL = [fTag(), "🏠 " + n, x, y]; }, "c"]); }
  return C.filter((c) => c[0] <= reach).sort((p, q) => p[0] - q[0] || p[1] - q[1])[0] || null;
}
function tileAt(e) {
  const m = $("km_svg").getScreenCTM(); if (!m) return [-1, -1];
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  const a = (p.x - CX) / KX, s2 = (CY - p.y) / KY + 1200;   // a = x − y, s2 = x + y
  return [Math.floor((a + s2) / 2), Math.floor((s2 - a) / 2)];
}
/* 🚩 tap mode on: a building icon is drawn much bigger than the building, so a tap on the icon but away from the building itself places a banner instead of opening the building */
function mkFar(e, mk) {
  if (!flagMode || !PE()) return false;
  const b = BY[mk.dataset.id]; if (!b) return false;
  const [tx, ty] = tileAt(e), r = b.kind === "castle" ? 6 : b.kind === "fortress" ? 3 : 2;
  return Math.max(Math.abs(tx - b.x), Math.abs(ty - b.y)) > r;
}
function addFlag(x, y) {
  if (!PE() || !(x >= 0 && x < FN && y >= 0 && y < FN)) return;
  PLAN.fl = PLAN.fl || []; PLAN.fl.push([x, y]); flagsChanged();
}
function flagEvents() {
  const el = $("km_flags");
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "fl_ot") { otOn = !otOn; try { localStorage.setItem("km-otb2", otOn ? "1" : "0"); } catch (err) {} rebuildOwn(); drawOt(); drawFlags(); renderFlags(); memRefresh(); return; }
    if (b.id === "fl_ex") { exOn = !exOn; try { localStorage.setItem("km-exb", exOn ? "1" : "0"); } catch (err) {} drawEx(); renderFlags(); return; }
    if (b.id === "fl_obst") { obstOn = !obstOn; try { localStorage.setItem("km-obst", obstOn ? "1" : "0"); } catch (err) {} drawObst(); renderFlags(); return; }
    if (b.dataset.nxon) { if (PE()) { const [x, y] = b.dataset.nxon.split(",").map(Number); nodeToggle(x, y); } return; }
    if (b.dataset.rmgo) { const [x, y] = b.dataset.rmgo.split(",").map(Number); centerOn({ x, y }, true); selectFlagAt(x, y); return; }   // 📌 jump to a banner noted to come down
    if (b.dataset.fcp != null) { const f = PLAN.fl[+b.dataset.fcp]; try { navigator.clipboard.writeText(`X:${f[0]} Y:${f[1]}`).then(() => { b.textContent = T("copied"); setTimeout(() => b.textContent = T("copy"), 1500); }, () => {}); } catch (err) {} return; }
    if (!PE()) return;
    if (b.id === "fl_mode") { flagMode = !flagMode; if (flagMode) farmKind = ""; $("km_svg").classList.toggle("flag-mode", flagMode); renderFlags(); return; }
    if (b.id === "fl_add") { const x = parseInt($("fl_x").value, 10), y = parseInt($("fl_y").value, 10); if (x >= 0 && y >= 0) addFlag(x, y); return; }
    if (b.dataset.fdel != null) { PLAN.fl.splice(+b.dataset.fdel, 1); flagsChanged(); return; }
    if (b.dataset.fup != null) { const i = +b.dataset.fup; [PLAN.fl[i - 1], PLAN.fl[i]] = [PLAN.fl[i], PLAN.fl[i - 1]]; flagsChanged(); }
  });
  el.addEventListener("change", (e) => {
    if (!PE()) return;
    if (e.target.id === "fl_conv") { const n = e.target.value; if (!n) return; (PLAN.fl || []).forEach(([x, y]) => otEd().add.push([n, x, y])); PLAN.fl = []; FSEL = null; if (!otOn) { otOn = true; try { localStorage.setItem("km-otb2", "1"); } catch (err) {} } flagsChanged(); renderInfo(); $("km_sel").innerHTML = ""; return; }
    if (e.target.id === "fl_kind") { otKind = e.target.value; if (otKind) { flagMode = true; $("km_svg").classList.add("flag-mode"); if (!otOn) { otOn = true; try { localStorage.setItem("km-otb2", "1"); } catch (err) {} drawOt(); } } renderFlags(); return; }
    const t = e.target, i = t.dataset.fx ?? t.dataset.fy; if (i == null) return;
    const v = parseInt(t.value, 10); if (!(v >= 0 && v < FN)) { renderFlags(); return; }
    PLAN.fl[+i][t.dataset.fx != null ? 0 : 1] = v; flagsChanged();
  });
  /* tap on the map (not on a building) while 🚩 is on → a banner on that tile */
  $("km_svg").addEventListener("click", (e) => {
    const mk = e.target.closest(".mk"); if (mk && !mkFar(e, mk)) { FSEL = null; return; }
    const [tx, ty] = tileAt(e);
    if (PMODE && resOn.size && RESD && PE()) { const n = RESD.findIndex(([k, x, y], i) => resOn.has(k) && (PWHO === "f" ? RES_OWNF : RES_OWN).has(i) && tx >= x && tx <= x + 1 && ty >= y && ty <= y + 1); if (n >= 0) { nodeToggle(RESD[n][1], RESD[n][2]); return; } }   // 🌾 a node of ours, its layer on → switch it off / on
    if (farmKind && PE() && farmTap(tx, ty)) return;   // 🌾 farm: select what is there, or place the chosen thing
    { const hit = pickAt(tx, ty, e); if (hit) { FSEL = null; FARM_SEL = null; SUB_SEL = null; hit[2]();
        if (hit[3] === "s") { $("km_sel").innerHTML = ""; renderInfo(); drawFarm(); renderFarm(); drawSub(); renderSub(); return; }   // the nearest thing to the finger, whichever alliance it belongs to
        if (hit[3] === "c") { const [w, n, x, y] = CITY_SEL; { const [X, Y] = P(x + 1, y + 1); $("km_sel").innerHTML = `<circle class="sel-ring" style="transform-origin:${X}px ${Y}px" cx="${X}" cy="${Y}" r="6"/>`; } $("km_info").innerHTML = `<div class="km-fl-sel"><div><b>${esc(n)}</b> <span class="muted">${esc(w)}</span><span class="xy">X:${x} Y:${y}</span></div></div>`; drawFarm(); renderFarm(); return; }
        if (hit[3] === "f") { renderInfo(); if (PMODE) setWho("f"); drawFarm(); renderFarm(); }
        else { flagInfo(); if (PMODE && (FSEL.k === "p" || FSEL.k === "e")) setWho("m"); drawFarm(); renderFarm(); }
        return; } }
    if (flagMode && PE() && /^[hb]:/.test(otKind) && OTB && OTB.a[otKind.slice(2)] && tx >= 1 && ty >= 1 && tx < FN - 1 && ty < FN - 1) { const n = otKind.slice(2), t = otKind[0] === "b" ? 2 : 1; otEd().hq.push(t === 2 ? [n, tx - 1, ty - 1, 2] : [n, tx - 1, ty - 1]); FSEL = { k: "oh", n, x: tx - 1, y: ty - 1, t }; if (!otOn) otOn = true; flagsChanged(); return; }
    if (flagMode && PE() && otKind && OTB && OTB.a[otKind] && tx >= 0 && ty >= 0 && tx < FN && ty < FN) { otEd().add.push([otKind, tx, ty]); FSEL = { k: "o", n: otKind, x: tx, y: ty, c: 1 }; flagsChanged(); return; }
    if (flagMode && PE()) { addFlag(tx, ty); FSEL = { k: "p", i: PLAN.fl.length - 1 }; flagInfo(); }
  });
}
function applyTexts() {
  renderMp(); renderFlags(); renderPub(); renderAc();
  if (!G) return;
  renderPlan();
  $("km_title").textContent = "🗺️ " + T("title"); $("km_intro").textContent = T("intro");
  $("km_orient").textContent = T("orient"); $("km_listT").textContent = T("ruins") + " · " + T("outposts");
  if ($("km_castleLbl")) $("km_castleLbl").textContent = castleName();
  document.querySelectorAll("#km_block .km-hqLbl").forEach((e) => e.textContent = "[NXS] " + hqName({ n: +e.dataset.n }));
  renderLayers(); renderList(); renderInfo();
}
let first = true, ready = false;   // ready = the saved plan has loaded (a link imported before that would be overwritten)
const KP_T = { en: ["🚩 Territory", "Banner planning for NXS and nxs: plan, take down, check, reshuffle, resource nodes. The 🗺️ Map page only shows this plan when it is published below.", "📡 Show this plan on the 🗺️ Map page", "Off: the 🗺️ Map shows only what stands now. On: planned banners, banners to take down and nxs also show there (look only). Saved with the plan."],
  zh: ["🚩 領地規劃", "NXS和nxs的旗幟規劃都在這裡：規劃、想拆、檢查、大洗牌、資源點。只有在下面開啟公開時，🗺️ 地圖頁才會顯示這份規劃。", "📡 把這份規劃顯示在 🗺️ 地圖頁", "關：🗺️ 地圖只顯示現在已經有的。開：規劃的旗、想拆的旗和nxs也會顯示在地圖頁（只能看）。和規劃一起儲存。"],
  pt: ["🚩 Território", "Planejamento de estandartes da NXS e da nxs: planejar, derrubar, verificar, reorganizar, nós de recurso. A página 🗺️ Mapa só mostra este plano quando ele é publicado abaixo.", "📡 Mostrar este plano na página 🗺️ Mapa", "Desligado: o 🗺️ Mapa mostra só o que existe agora. Ligado: os estandartes planejados, os que vão ser derrubados e a nxs também aparecem lá (só para ver). Salvo com o plano."],
  ar: ["🚩 الأراضي", "تخطيط لافتات NXS وnxs: التخطيط، الإزالة، الفحص، إعادة الترتيب، عقد الموارد. صفحة 🗺️ الخريطة تعرض هذه الخطة فقط عند نشرها بالأسفل.", "📡 عرض هذه الخطة في صفحة 🗺️ الخريطة", "إيقاف: 🗺️ الخريطة تعرض الموجود الآن فقط. تشغيل: اللافتات المخططة والمراد إزالتها وnxs تظهر هناك أيضاً (للعرض فقط). يُحفظ مع الخطة."],
  ko: ["🚩 영지 계획", "NXS와 nxs의 깃발 계획: 계획, 철거, 점검, 재배치, 자원. 아래에서 공개했을 때만 🗺️ 지도 페이지에 이 계획이 보여요.", "📡 이 계획을 🗺️ 지도 페이지에 표시", "끔: 🗺️ 지도는 지금 있는 것만 보여요. 켬: 계획한 깃발, 철거할 깃발, nxs도 지도에 보여요(보기 전용). 계획과 함께 저장돼요."] };
const kpt = (i) => (KP_T[lang] || KP_T.en)[i];
/* 🏫 Academy roster — reference only (data/n2-roster-x7k2p9.json, encrypted; written by scripts/update-roster.js). Never mixed with the NXS roster. */
const AC_PATH = "data/n2-roster-x7k2p9.json"; let AC = null, acTried = false, acSort = "power";
const AC_T = { en: ["🏫 nxs roster (reference)", "members", "updated", "Name", "Rank", "Power", "TC", "City", "No nxs roster yet — it is fetched with the daily roster update.", "📍 Show their cities on the map"],
  zh: ["🏫 nxs名單（參考）", "人", "更新", "名字", "階級", "戰力", "主城", "城位", "還沒有nxs名單——會跟每天的名冊更新一起抓。", "📍 在地圖上顯示他們的城"],
  pt: ["🏫 Lista da nxs (referência)", "membros", "atualizado", "Nome", "Posto", "Poder", "CC", "Cidade", "Ainda não há lista da nxs — ela vem com a atualização diária da lista.", "📍 Mostrar as cidades deles no mapa"],
  ar: ["🏫 قائمة nxs (للمرجع)", "عضواً", "تحديث", "الاسم", "الرتبة", "القوة", "المركز", "المدينة", "لا توجد قائمة لـ nxs بعد — تُجلب مع التحديث اليومي للقائمة.", "📍 عرض مدنهم على الخريطة"],
  ko: ["🏫 nxs 명단 (참고)", "명", "업데이트", "이름", "등급", "전투력", "본부", "도시", "아직 nxs 명단이 없어요 — 매일 명단 업데이트와 함께 가져와요.", "📍 지도에 도시 표시"] };
const act = (i) => (AC_T[lang] || AC_T.en)[i];
let acOn = (() => { try { return localStorage.getItem("kp-ac") === "1"; } catch (e) { return false; } })();
async function acLoad() { if (acTried || !OFFICER.can("plan", "view")) return; acTried = true; try { AC = await OfficerData.fetchJson(AC_PATH); } catch (e) { AC = null; } renderAc(); drawAc(); }
/* 🏠 members' cities on the 🚩 Territory map: NXS from the 🐝 member positions (white), nxs from its roster (light green). One switch for both. */
let mcOn = (() => { try { return localStorage.getItem("kp-mc") !== "0"; } catch (e) { return true; } })();
const mcList = () => (window.MemberMap && MemberMap.cities ? MemberMap.cities() : []).filter((m) => m[1] != null && m[2] != null);
const acList = () => (AC && AC.members ? AC.members : []).filter((m) => m.x != null && m.y != null).map((m) => [m.name, m.x, m.y]);
const MMf = (k) => (window.MemberMap && MemberMap[k] ? MemberMap[k]() : null);
const btList = () => MMf("traps") || [], hvPlan = () => MMf("hivePlan");   // NXS Bear Traps now · the 🐝 Hive move plan (planned city spots with names, planned Bear Traps, planned HQ)
function drawAc() { const g = $("km_acG"); if (!g) return; if (!PMODE || !mcOn) { g.innerHTML = ""; return; }
  const sq = (x, y, w, f, st, dash) => `<polygon points="${pts([[x, y], [x + w, y], [x + w, y + w], [x, y + w]])}" fill="${f}" stroke="${st}" stroke-width="${dash ? ".45" : ".3"}"${dash ? ' stroke-dasharray="1 .7"' : ""}/>`, hp = hvPlan();
  g.innerHTML = mcList().map(([, x, y]) => sq(x, y, 2, "#ffffff", "#1b4fa8")).join("") + btList().map(([x, y]) => sq(x, y, 3, "#8d5a2b", "#fff")).join("")
    + (hp ? hp.c.map(([, x, y]) => sq(x, y, 2, "rgba(255,226,74,.28)", "#ffe24a", 1)).join("") + hp.bt.map(([x, y]) => sq(x, y, 3, "rgba(141,90,43,.3)", "#ffcf8a", 1)).join("") + hp.hq.map(([x, y]) => sq(x, y, 3, "rgba(43,108,196,.3)", "#9cc4ff", 1)).join("") : "")
    + acList().map(([, x, y]) => sq(x, y, 2, "#7CFC98", "#0b3d1c")).join(""); }
function renderAc() {
  const el = $("kp_roster"); if (!el) return; if (!OFFICER.can("plan", "view")) { el.innerHTML = ""; return; }
  if (!AC || !(AC.members || []).length) { el.innerHTML = acTried ? `<details class="card" style="margin-top:14px"><summary style="cursor:pointer;font-weight:700">${esc(act(0))}</summary><div class="muted" style="margin-top:8px">${esc(act(8))}</div></details>` : ""; return; }
  const num = (v) => v == null ? "—" : Number(v).toLocaleString("en-US"), ms = [...AC.members].sort((a, b) => acSort === "name" ? String(a.name).localeCompare(String(b.name)) : (b[acSort] || 0) - (a[acSort] || 0));
  const th = (k, i, r) => `<th${r ? ' style="text-align:right"' : ""}><button type="button" class="linkish" data-acs="${k}" style="background:none;border:0;color:inherit;font:inherit;font-weight:700;cursor:pointer;padding:0">${esc(act(i))}${acSort === k ? " ▾" : ""}</button></th>`;
  el.innerHTML = `<details class="card" id="kp_ac" style="margin-top:14px"${el.querySelector("details[open]") ? " open" : ""}><summary style="cursor:pointer;font-weight:700">${esc(act(0))} · ${ms.length} ${esc(act(1))}</summary>
    <div class="muted" style="font-size:12.5px;margin:6px 0">${esc(act(2))} ${esc(String(AC.updated || "").slice(0, 10))}</div>
    <div style="overflow-x:auto"><table class="km-act" style="border-collapse:collapse;white-space:nowrap;font-size:13px;width:100%"><thead><tr>${th("name", 3)}<th>${esc(act(4))}</th>${th("power", 5, 1)}${th("tc", 6, 1)}<th>${esc(act(7))}</th></tr></thead><tbody>${ms.map((m) => `<tr><td>${esc(m.name || "")}</td><td>${esc(m.rank || "")}</td><td style="text-align:right">${num(m.power)}</td><td style="text-align:right">${m.tc == null ? "—" : m.tc}</td><td>${m.x != null && m.y != null ? `<button type="button" class="btn small" data-acgo="${m.x},${m.y}">X:${m.x} Y:${m.y}</button>` : "—"}</td></tr>`).join("")}</tbody></table></div></details>`;
  el.querySelectorAll("[data-acs]").forEach((b) => b.onclick = () => { acSort = b.dataset.acs; renderAc(); });
  el.querySelectorAll("[data-acgo]").forEach((b) => b.onclick = () => { const [x, y] = b.dataset.acgo.split(",").map(Number); if (!mcOn) { mcOn = true; try { localStorage.setItem("kp-mc", "1"); } catch (e) {} renderTools(); } drawAc(); centerOn({ x, y }, true); });
}
function renderPub() {
  if ($("kp_title")) { $("kp_title").textContent = kpt(0); $("kp_intro").textContent = kpt(1); }
  const el = $("kp_pub"); if (!el || !PLAN) return; const ed = OFFICER.can("plan", "edit");
  el.innerHTML = `<label class="km-pd" style="display:flex;gap:10px;align-items:flex-start;margin:0 0 10px;cursor:pointer"><input type="checkbox" id="kp_pubC" style="width:20px;height:20px;flex:none;margin-top:2px"${PLAN.pub ? " checked" : ""}${ed ? "" : " disabled"}><span><b>${esc(kpt(2))}</b><br><span class="muted" style="font-size:12.5px">${esc(kpt(3))}</span></span></label>`;
  if ($("kp_pubC")) $("kp_pubC").onchange = () => { if (!ed) return; if ($("kp_pubC").checked) PLAN.pub = 1; else delete PLAN.pub; flagsChanged(); };
}
/* move the map block to the page being shown and redraw for that page */
function setMode(p) {
  const slot = $(p ? "kp_slot" : "km_slot"), blk = $("km_block"), box = $("km_box");
  if (slot && blk && blk.parentNode !== slot) { const l = box.scrollLeft, t = box.scrollTop; slot.appendChild(blk); box.scrollLeft = l; box.scrollTop = t; }
  { const tb = $("kp_tools"), card = blk && blk.querySelector(".km-card"); if (tb && card) { if (p) blk.insertBefore(tb, card); else $("kp_slot").parentNode.insertBefore(tb, $("kp_slot")); } }   // the tool row sits right on top of the map (under the layer chips)
  if (PMODE === p) return; PMODE = p; if (!ready) return;
  if (!p) { CLEAN = false; try { drawClean(); } catch (e) {} flagMode = false; farmKind = ""; otKind = ""; $("km_svg").classList.remove("flag-mode"); } FSEL = null; FARM_SEL = null; if ($("km_sel")) $("km_sel").innerHTML = ""; renderInfo();
  renderLayers(); drawEx(); drawFlags(); drawRes(); drawAc(); drawZones();   // drawAc: members, Bear Traps, the Hive plan
  renderFlags(); renderPlan(); memRefresh(); if (!p && KM_SHARED.optDraw) KM_SHARED.optDraw({});   // (2026-11-18: these four stood behind the comment above since 2026-11-14 and never ran)
}
function onShow() {
  if (ready && importFromLink()) { drawPlan(); applyHidden(); applyTexts(); }   // link opened while the page was already open
  if (!first || !ready) return; first = false;
  const box = $("km_box");
  if (box.clientWidth < 700) setZoom(700 / box.clientWidth, false);
  box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; box.scrollTop = (box.scrollHeight - box.clientHeight) / 2;
}
async function init() {
  await loadScripts(["data/kingdom-map.js"]);
  G = KINGDOM_MAP; build(); await loadPlan(); KM_SHARED.ok = 1; exportOutposts(PLAN); importFromLink(); drawMap(); $("km_svg").classList.toggle("terr", terrOn); drawPlan(); drawFlags(); flagEvents(); applyTexts(); rwInit(); renderList(); renderPlan(); ready = true; loadGrid(); loadEx(); loadOt(); loadRewards();
  if (window.MemberMap) MemberMap.init(G);   // 👥 member positions (js/officer/members.js)
  $("km_in").onclick = () => setZoom(Z * 1.5); $("km_out").onclick = () => setZoom(Z / 1.5);
  mouseControls();
}
/* 👥 the member map (js/officer/members.js) draws the same banners and obstacles as this map, with the officers' edits */
window.KM_SHARED = {
  check: (list, who) => bannerCheck(list, who), hqs: () => (G.hq || []).map(([x, y]) => [x, y]),   // the shared 🚩 banner check (also used by tests)
  cityDraw: () => drawAc(),
  /* 🗂️ My workspace's "final times" text: " (72 km, march 2-3 min)" for one Fortress / Sanctuary, from that alliance's own Plains HQ. The march time
     counts the Hunting Lodges of the alliance the map is on, so it is given only for that alliance; the other one gets the km alone. "" = not known yet */
  /* works before the 🗺️ Map tab was ever opened (2026-12-25, Sherry: "the distance is gone" — it only came once the Map had been opened): the positions are read
     from the map data itself, and prep() loads the plan (nxs's HQ, the Hunting Lodges for the march time) once */
  prep: async () => { if (!KM_SHARED.ok) { try { await loadScripts(["data/kingdom-map.js"]); await loadPlan(); } catch (e) {} KM_SHARED.ok = 1; } },
  gmDist: (id, nxs) => { try { const M = G || (typeof KINGDOM_MAP !== "undefined" ? KINGDOM_MAP : null), m = /^([FS])(\d+)$/i.exec(String(id)), p = M && m && (m[1].toUpperCase() === "F" ? M.fortress : M.sanctuary)[+m[2] - 1]; if (!p || !PLAN) return "";
    const b = { x: p[0], y: p[1] }, L = nxs ? (PLAN.farm && PLAN.farm.hq) || [] : M.hq || [], h = L.find((x) => x[2] !== 2) || L[0]; if (!h) return "";
    const d = Math.round(Math.hypot(b.x - h[0], b.y - h[1])); return ` (${d} km${(curW() === "f") === !!nxs ? ", march " + gmMarch(d) : ""})`; } catch (e) { return ""; } },
  ownAt: (x, y) => { if (!OWN_A) { if (!G || !PLAN) return 0; ownBuild(); } return x >= 0 && y >= 0 && x < FN && y < FN ? OWN_A[y * FN + x] : 0; },   // 🐝 Hive: who really holds a tile now (first built keeps it): 0 nobody · 1 NXS · 2 nxs · 3 someone else
  whoName: () => (PMODE && PWHO === "f" ? fTag() : "NXS"),
  ctx: "m", who: () => (PMODE && PWHO === "f" ? "f" : "m"),   // 🌾 banner check for nxs: who = the alliance picked on 🚩 Territory; ctx = "f" only while that check runs
  farmB: () => ((PLAN.farm || {}).b || []).map(([x, y]) => [x, y, 1]),   // nxs's standing banners as listed on 🚩 Territory (without its 🚚 Move ticks)
  farmPL: () => { const f = PLAN.farm || {}; return { hq: (f.hq || []).map(([x, y]) => [x, y]), c: (f.c || []).map(([x, y]) => [0, x, y]), bt: (f.bt || []).map(([x, y]) => [x, y]), b: [] }; },
  banners: () => KM_SHARED.ctx === "f" ? ((PLAN.farm || {}).b || []).map(([x, y]) => [x, y, 1]) : exList(true),   // (nxs: without its 🚚 Move ticks, like NXS's)                  // [x, y, 1 = checked in game / 0 = estimated] (without 🚚 Move ticks)
  moveChanged: () => { rebuildOwn(); drawEx(); drawFlags(); renderFlags(); try { drawFarm(); renderFarm(); } catch (e) {} },   // + the nxs card: its plan banners ticked / listed as standing
  /* 🚚 Move's HQ step ticked: our HQ is the plan's new HQ (G.hq[0] already changed by members.js) — move the marker + territory */
  hqMoved: () => { const h = G && G.hq && G.hq[0], b = BY.h0; if (!h || !b) return;
    const m = $("km_svg") && $("km_svg").querySelector('.mk[data-id="h0"]');
    if (m) { if (m.dataset.x0 == null) { m.dataset.x0 = b.x; m.dataset.y0 = b.y; }
      let w = m.parentNode; if (!(w.getAttribute && w.getAttribute("class") === "hqmv")) { w = document.createElementNS("http://www.w3.org/2000/svg", "g"); w.setAttribute("class", "hqmv"); m.parentNode.insertBefore(w, m); w.appendChild(m); }
      const a = P(+m.dataset.x0, +m.dataset.y0), c = P(h[0], h[1]); w.setAttribute("transform", `translate(${(c[0] - a[0]).toFixed(1)},${(c[1] - a[1]).toFixed(1)})`); }
    b.x = h[0]; b.y = h[1]; rebuildOwn(); drawEx(); renderList(); },   // 🚚 Move steps ticked / unticked a banner
  planned: () => KM_SHARED.ctx === "f" ? (PLAN.farm || {}).fl || [] : (PLAN && PLAN.fl) || [],      // 🚩 planned banners [x, y]
  others: () => (otOn ? otList().map(([n, x, y]) => [n, x, y, otCol(n)]) : []).concat(KM_SHARED.ctx === "f" ? exList().concat(PLAN.fl || []).map(([x, y]) => ["NXS", x, y, "#2b6cc4"]) : fbAll().map(([x, y]) => [fTag(), x, y, "#3fae5a"])).concat(subL("b").map(([x, y]) => ["🌾 " + SUB_TAG, x, y, "#8d9560"])),
  othersHq: () => (otOn ? otHq().map(([n, x, y]) => [n, x, y, otCol(n)]) : []).concat(KM_SHARED.ctx === "f" ? (G.hq || []).map(([x, y]) => ["NXS", x, y, "#2b6cc4"]) : ((PLAN.farm || {}).hq || []).map(([x, y]) => [fTag(), x, y, "#3fae5a"])).concat(subL("hq").map(([x, y]) => ["🌾 " + SUB_TAG, x, y, "#8d9560"])),   // other alliances' HQs (15×15)
  obst: (x, y) => obstAt(x, y),                // 1 mountain · 2 lake · 0 free
  outposts: () => B.filter(isOp).map((b) => ({ n: nm(b) + (b.lv ? " Lv." + b.lv : ""), x: b.x, y: b.y, sq: opSq(b), st: eff(b) })),   // 🌾 banner check (members.js): which Outposts our territory touches
  noBuild: () => B.filter(PLANNABLE).map(opSq),
  bigZones: () => B.filter((b) => b.kind === "fortress" || b.kind === "sanctuary").map((b) => ({ n: nm(b), x: b.x, y: b.y, sq: [b.x - 27, b.y - 27, b.x + 32, b.y + 32], st: "", big: 1 })),   // 60×60 no-build zone: a banner chain that reaches it is kept   // no banners inside an Outpost / Fortress / Sanctuary zone
  zone: (x, y) => ZNAME[zoneAt(x, y)] || "",
  nodesOff: () => [...nxSet(KM_SHARED.ctx)],
  toRemove: () => (KM_SHARED.ctx === "f" ? (PLAN.farm || {}).rm || [] : [...rmSet()]).map((k) => k.split(",").map(Number)),
  markRemove: (l) => { if (!PE()) return 0; if (KM_SHARED.who() === "f") { const f = farm(), have = new Set(f.b.map(([x, y]) => x + "," + y)); let n = 0; for (const [x, y] of l) { const k = x + "," + y; if (have.has(k) && !f.rm.includes(k)) { f.rm.push(k); n++; } } flagsChanged(); return n; } const e = (PLAN.ex = PLAN.ex || { off: [], add: [] }); e.rm = e.rm || []; const have = new Set(exList().map(([x, y]) => x + "," + y)); let n = 0; for (const [x, y] of l) { const k = x + "," + y; if (have.has(k) && !e.rm.includes(k)) { e.rm.push(k); n++; } } flagsChanged(); return n; },
  /* 🌾 banner check on this map (members.js): red frame = standing banner that isn't needed, orange number = suggested spot */
  optDraw: (o) => { const g = $("km_optG"); if (!g) return; if (!PMODE) { g.innerHTML = ""; return; } const sq = (x, y) => pts([[x - FR, y - FR], [x + FR + 1, y - FR], [x + FR + 1, y + FR + 1], [x - FR, y + FR + 1]]);
    g.innerHTML = !o ? "" : (o.overlap || []).map(([x, y]) => `<polygon points="${sq(x, y)}" fill="none" stroke="#e8e8e8" stroke-width=".55" stroke-dasharray="1 1"/>`).join("") + (o.swaps || []).map((w) => `<polygon points="${sq(w.from[0], w.from[1])}" fill="rgba(255,210,40,.25)" stroke="#ffd22e" stroke-width=".6" stroke-dasharray="1.2 .8"/>`).join("") + (o.lines || []).map((l) => l.b.map(([x, y]) => `<polygon points="${sq(x, y)}" fill="rgba(170,90,255,.28)" stroke="#a45cff" stroke-width=".6"/>`).join("")).join("") + (o.moves || []).map(([ax, ay, bx, by]) => { const [X0, Y0] = P(ax + .5, ay + .5), [X1, Y1] = P(bx + .5, by + .5); return `<polygon points="${sq(bx, by)}" fill="rgba(60,160,255,.25)" stroke="#3aa0ff" stroke-width=".5"/><line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y1}" stroke="#3aa0ff" stroke-width=".7"/><circle cx="${X1}" cy="${Y1}" r=".9" fill="#3aa0ff"/>`; }).join("") + o.waste.map(([x, y]) => `<polygon points="${sq(x, y)}" fill="rgba(230,50,50,.25)" stroke="#e03131" stroke-width=".6"/>`).join("")
      + o.add.map(([x, y, , , , , no], i) => { const [X, Y] = P(x + .5, y + .5); if (no) i = no - 1; return `<polygon points="${sq(x, y)}" fill="rgba(255,150,30,.3)" stroke="#ff8c1a" stroke-width=".5"/><text x="${X}" y="${Y + 1}" text-anchor="middle" font-family="Arial" font-size="2.8" font-weight="800" fill="#fff" stroke="#b35400" stroke-width=".5" paint-order="stroke">${i + 1}</text>`; }).join(""); },
  addPlanned: (l) => { if (!PE()) return; if (KM_SHARED.who() === "f") { const f = farm(), have = new Set(f.fl.map(([x, y]) => x + "," + y)); for (const [x, y] of l) if (!have.has(x + "," + y)) f.fl.push([x, y]); flagsChanged(); return; } PLAN.fl = PLAN.fl || []; const have = new Set(PLAN.fl.map(([x, y]) => x + "," + y)); for (const [x, y] of l) if (!have.has(x + "," + y)) PLAN.fl.push([x, y]); flagsChanged(); },
};
const memRefresh = () => { if (window.MemberMap && MemberMap.refresh) MemberMap.refresh(); };
function setLang(l) { lang = l; applyTexts(); if (window.MemberMap) MemberMap.setLang(l); }
let initP = null; const init1 = () => initP || (initP = init());
OFFICER_PAGES.map = { init: init1, onShow: () => { setMode(false); onShow(); }, applyTexts, setLang };
window.addEventListener("nxs-who", () => { try { setWho(OFFICER.who()); } catch (e) {} try { if (ready) refreshPlan(); } catch (e) {} });   // 🏰 the top-bar switch (also leaves 🏴 other alliances)
OFFICER_PAGES.plan = { init: init1, onShow: () => { try { const w = OFFICER.who(); if (PWHO !== "o" && w !== PWHO) setWho(w); } catch (e) {} setMode(true); onShow(); acLoad(); }, applyTexts, setLang: () => {} };
})();
