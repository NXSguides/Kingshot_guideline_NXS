/* NXS officer page — 👁 Observed players: a folded card at the top of 🕵️ Watchlist (loaded after js/officer/watch.js). Sherry 2027-01-01: "網站也加一下".
   Players of OTHER alliances the officers keep an eye on, with what they did. The same list as the Discord bot's /watch: everything is on the Worker
   (/obs, kv "obs") — never in the repo, never given to the AI. Who may: the 👥 "watch" column (view = read, edit = change). No names in this file.
   The profile link comes ready-made from the Worker: this file builds no link to the data site. */
(function () {
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const T = {
  en: { title: "👁 Observed players", sub: "Players of other alliances we keep an eye on, and what they did. The same list as /watch in Discord.", n: "{n} watched", load: "Loading…", err: "Error: {e}", retry: "Try again",
    search: "Search a name, an earlier name or an ID…", all: "Also the ones we stopped watching", none: "Nobody is on the list yet.", noMatch: "Nobody matches.",
    add: "➕ Add a player", fId: "Player ID, or the profile link", fName: "Name (the look-up fills it in if left empty)", fWhy: "What did this player do? (may stay empty)", save: "Save", cancel: "Cancel", busy: "Working…",
    id: "ID", kid: "Kingdom", al: "Alliance", tc: "Town Center", pw: "Power", lk: "looked up {d}", was: "Earlier names", why: "Why", noWhy: "not written", from: "From", by: "Added by {n} on {d}", profile: "Profile ↗", noProfile: "Profile link: after a look-up (🔄)",
    notes: "📝 What happened since ({n})", stopped: "no longer watched", note: "➕ Add what happened", noteP: "What did this player do?", edit: "✏️ Edit", eNames: "Earlier names (one per line)", refresh: "🔄 Look up again", stop: "⚪ Stop watching", again: "👁 Watch again",
    del: "🗑 Remove", delQ: "Press again: everything written about this player goes", dup: "Already on the list.", added: "Added.", saved: "Saved.", found1: "Looked up.", found0: "Nothing was found for this ID.", foundN: "The look-up is not possible right now. Try 🔄 later.",
    e_bad_id: "Give the player ID (5 to 12 digits) or the profile link.", e_not_found: "Nothing was found behind that profile link.", e_no_lookup: "The look-up is not possible right now. Add the player with the player ID instead.", e_full: "The list is full (300).", e_view_only: "You can read this list but not change it (👥 table).", e_no_access: "This needs access to 🕵️ Watchlist (👥 table).", e_gone: "That player is not on the list any more." },
  zh: { title: "👁 觀察的其他玩家", sub: "我們在留意的其他聯盟玩家，以及他們做過什麼。跟 Discord 的 /watch 是同一份名單。", n: "觀察中 {n} 人", load: "載入中…", err: "錯誤：{e}", retry: "再試一次",
    search: "搜尋名字、以前的名字或 ID…", all: "也顯示已停止觀察的", none: "名單上還沒有人。", noMatch: "沒有符合的人。",
    add: "➕ 新增玩家", fId: "玩家 ID，或資料頁連結", fName: "名字（留空的話查詢後會自動填）", fWhy: "這個玩家做了什麼？（可以不填）", save: "儲存", cancel: "取消", busy: "處理中…",
    id: "ID", kid: "王國", al: "聯盟", tc: "主城", pw: "實力", lk: "{d} 查詢", was: "以前的名字", why: "原因", noWhy: "沒有寫", from: "來源", by: "{n} 於 {d} 加入", profile: "資料頁 ↗", noProfile: "資料頁連結：查詢後才有（🔄）",
    notes: "📝 之後發生的事（{n}）", stopped: "已停止觀察", note: "➕ 記一筆發生的事", noteP: "這個玩家做了什麼？", edit: "✏️ 編輯", eNames: "以前的名字（一行一個）", refresh: "🔄 重新查詢", stop: "⚪ 停止觀察", again: "👁 重新觀察",
    del: "🗑 移除", delQ: "再按一次：關於這個玩家寫的所有內容都會刪掉", dup: "已經在名單上了。", added: "已新增。", saved: "已儲存。", found1: "已查詢。", found0: "這個 ID 查不到資料。", foundN: "現在沒辦法查詢，晚點再按 🔄。",
    e_bad_id: "請填玩家 ID（5 到 12 位數）或資料頁連結。", e_not_found: "那個資料頁連結查不到玩家。", e_no_lookup: "現在沒辦法查詢，請改用玩家 ID 新增。", e_full: "名單已滿（300 人）。", e_view_only: "你可以看這份名單，但不能修改（👥 權限表）。", e_no_access: "需要 🕵️ 觀察名單的權限（👥 權限表）。", e_gone: "這個玩家已經不在名單上了。" },
  pt: { title: "👁 Jogadores observados", sub: "Jogadores de outras alianças que acompanhamos, e o que fizeram. A mesma lista do /watch no Discord.", n: "{n} observados", load: "Carregando…", err: "Erro: {e}", retry: "Tentar de novo",
    search: "Buscar um nome, um nome antigo ou um ID…", all: "Também os que deixamos de observar", none: "Ainda não há ninguém na lista.", noMatch: "Ninguém corresponde.",
    add: "➕ Adicionar jogador", fId: "ID do jogador, ou o link do perfil", fName: "Nome (a consulta preenche se ficar vazio)", fWhy: "O que esse jogador fez? (pode ficar vazio)", save: "Salvar", cancel: "Cancelar", busy: "Processando…",
    id: "ID", kid: "Reino", al: "Aliança", tc: "Centro da Cidade", pw: "Poder", lk: "consultado em {d}", was: "Nomes anteriores", why: "Motivo", noWhy: "não escrito", from: "Origem", by: "Adicionado por {n} em {d}", profile: "Perfil ↗", noProfile: "Link do perfil: depois de uma consulta (🔄)",
    notes: "📝 O que aconteceu depois ({n})", stopped: "não é mais observado", note: "➕ Registrar o que aconteceu", noteP: "O que esse jogador fez?", edit: "✏️ Editar", eNames: "Nomes anteriores (um por linha)", refresh: "🔄 Consultar de novo", stop: "⚪ Parar de observar", again: "👁 Observar de novo",
    del: "🗑 Remover", delQ: "Pressione de novo: tudo o que foi escrito sobre este jogador será apagado", dup: "Já está na lista.", added: "Adicionado.", saved: "Salvo.", found1: "Consultado.", found0: "Nada foi encontrado para este ID.", foundN: "A consulta não é possível agora. Tente 🔄 mais tarde.",
    e_bad_id: "Informe o ID do jogador (5 a 12 dígitos) ou o link do perfil.", e_not_found: "Nada foi encontrado nesse link de perfil.", e_no_lookup: "A consulta não é possível agora. Adicione o jogador pelo ID.", e_full: "A lista está cheia (300).", e_view_only: "Você pode ler esta lista, mas não alterá-la (tabela 👥).", e_no_access: "É preciso acesso a 🕵️ Vigilância (tabela 👥).", e_gone: "Esse jogador não está mais na lista." },
  ar: { title: "👁 لاعبون تحت المراقبة", sub: "لاعبون من تحالفات أخرى نتابعهم، وما فعلوه. نفس قائمة ‎/watch في ديسكورد.", n: "{n} تحت المراقبة", load: "جارٍ التحميل…", err: "خطأ: {e}", retry: "حاول مجدداً",
    search: "ابحث عن اسم أو اسم سابق أو معرّف…", all: "أظهر أيضاً من أوقفنا مراقبتهم", none: "لا أحد في القائمة بعد.", noMatch: "لا أحد يطابق.",
    add: "➕ إضافة لاعب", fId: "معرّف اللاعب، أو رابط الملف", fName: "الاسم (يملؤه البحث إن تُرك فارغاً)", fWhy: "ماذا فعل هذا اللاعب؟ (يمكن تركه فارغاً)", save: "حفظ", cancel: "إلغاء", busy: "جارٍ العمل…",
    id: "المعرّف", kid: "المملكة", al: "التحالف", tc: "مركز المدينة", pw: "القوة", lk: "بُحث عنه في {d}", was: "أسماء سابقة", why: "السبب", noWhy: "لم يُكتب", from: "المصدر", by: "أضافه {n} في {d}", profile: "الملف ↗", noProfile: "رابط الملف: بعد البحث (🔄)",
    notes: "📝 ما حدث بعد ذلك ({n})", stopped: "لم يعد تحت المراقبة", note: "➕ سجّل ما حدث", noteP: "ماذا فعل هذا اللاعب؟", edit: "✏️ تعديل", eNames: "أسماء سابقة (اسم في كل سطر)", refresh: "🔄 ابحث مجدداً", stop: "⚪ أوقف المراقبة", again: "👁 راقب مجدداً",
    del: "🗑 إزالة", delQ: "اضغط مرة أخرى: كل ما كُتب عن هذا اللاعب سيُحذف", dup: "موجود في القائمة بالفعل.", added: "تمت الإضافة.", saved: "تم الحفظ.", found1: "تم البحث.", found0: "لم يُعثر على شيء لهذا المعرّف.", foundN: "البحث غير ممكن الآن. جرّب 🔄 لاحقاً.",
    e_bad_id: "اكتب معرّف اللاعب (5 إلى 12 رقماً) أو رابط الملف.", e_not_found: "لم يُعثر على لاعب خلف هذا الرابط.", e_no_lookup: "البحث غير ممكن الآن. أضف اللاعب بمعرّفه.", e_full: "القائمة ممتلئة (300).", e_view_only: "يمكنك قراءة هذه القائمة دون تعديلها (جدول 👥).", e_no_access: "يلزم الوصول إلى 🕵️ المراقبة (جدول 👥).", e_gone: "هذا اللاعب لم يعد في القائمة." },
  ko: { title: "👁 관찰 중인 다른 플레이어", sub: "우리가 지켜보는 다른 연맹 플레이어와 그들이 한 일. Discord의 /watch와 같은 명단이에요.", n: "관찰 중 {n}명", load: "불러오는 중…", err: "오류: {e}", retry: "다시 시도",
    search: "이름, 이전 이름 또는 ID 검색…", all: "관찰을 멈춘 플레이어도 표시", none: "아직 명단에 아무도 없어요.", noMatch: "일치하는 사람이 없어요.",
    add: "➕ 플레이어 추가", fId: "플레이어 ID 또는 프로필 링크", fName: "이름 (비워 두면 조회 후 채워져요)", fWhy: "이 플레이어가 무엇을 했나요? (비워도 돼요)", save: "저장", cancel: "취소", busy: "처리 중…",
    id: "ID", kid: "왕국", al: "연맹", tc: "도시 센터", pw: "전투력", lk: "{d} 조회", was: "이전 이름", why: "이유", noWhy: "적지 않음", from: "출처", by: "{n} 님이 {d}에 추가", profile: "프로필 ↗", noProfile: "프로필 링크: 조회 후 (🔄)",
    notes: "📝 그 뒤에 있었던 일 ({n})", stopped: "관찰 중지됨", note: "➕ 있었던 일 기록", noteP: "이 플레이어가 무엇을 했나요?", edit: "✏️ 수정", eNames: "이전 이름 (한 줄에 하나)", refresh: "🔄 다시 조회", stop: "⚪ 관찰 중지", again: "👁 다시 관찰",
    del: "🗑 삭제", delQ: "한 번 더 누르면 이 플레이어에 대해 적은 내용이 모두 지워져요", dup: "이미 명단에 있어요.", added: "추가했어요.", saved: "저장했어요.", found1: "조회했어요.", found0: "이 ID로 찾은 것이 없어요.", foundN: "지금은 조회할 수 없어요. 나중에 🔄 를 눌러 보세요.",
    e_bad_id: "플레이어 ID(5~12자리) 또는 프로필 링크를 입력하세요.", e_not_found: "그 프로필 링크에서 플레이어를 찾지 못했어요.", e_no_lookup: "지금은 조회할 수 없어요. 플레이어 ID로 추가하세요.", e_full: "명단이 가득 찼어요 (300명).", e_view_only: "이 명단을 볼 수는 있지만 바꿀 수는 없어요 (👥 표).", e_no_access: "🕵️ 관찰 명단 권한이 필요해요 (👥 표).", e_gone: "이 플레이어는 더 이상 명단에 없어요." },
};
let lang = "en", LIST = [], MAY = false, LOADED = false, ERR = "", Q = "", ALL = false, OPEN = "", FORM = false, BUSY = false, MSG = "", MODE = "", DELQ = "";
const t = (k, v = {}) => String((T[lang] && T[lang][k]) ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
const day = (ms) => (ms ? new Date(ms).toISOString().slice(0, 10) : ""), pw = (n) => (n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : String(n));
const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, "");
async function api(op, extra = {}) {
  const r = await fetch(AUTH_API + "/obs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), op, ...extra }), cache: "no-store" });
  const j = await r.json().catch(() => ({ error: "network" }));
  if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if (!r.ok || j.error) throw new Error(T.en["e_" + j.error] ? t("e_" + j.error) : j.error || "HTTP " + r.status);
  return j;
}
const take = (j) => { LIST = Array.isArray(j.list) ? j.list : LIST; MAY = !!j.edit; LOADED = true; };
async function load() { ERR = ""; try { take(await api("list")); } catch (e) { ERR = e.message; } render(); }
async function run(fn, done) { if (BUSY) return; BUSY = true; MSG = t("busy"); render(); try { const j = await fn(); take(j); MSG = done ? done(j) : t("saved"); } catch (e) { MSG = "⚠️ " + e.message; } BUSY = false; render(); }
const foundMsg = (j) => (j.dup ? t("dup") : (j.added ? t("added") + " " : "") + (j.found > 0 ? t("found1") : j.found < 0 ? t("foundN") : j.found === 0 ? t("found0") : ""));
function rowHtml(e) {
  const open = OPEN === e.id, head = `<div class="ob-row" data-ob="${esc(e.id)}" style="cursor:pointer;padding:7px 0;border-top:1px solid var(--rule)"><b>${e.on === 0 ? "⚪" : "👁"} ${esc(e.name || "—")}</b> <span class="muted">· ${esc(e.id)}${e.kid ? " · #" + esc(e.kid) : ""}${e.al ? " [" + esc(e.al) + "]" : ""}${(e.names || []).length ? " · " + esc(t("was")) + ": " + esc(e.names.join(", ")) : ""}${(e.notes || []).length ? " · 📝" + e.notes.length : ""}</span>${e.why && !open ? `<div class="muted" style="font-size:12.5px">${esc(String(e.why).slice(0, 140))}</div>` : ""}</div>`;
  if (!open) return head;
  const line = (k, v) => (v ? `<div><span class="muted">${esc(k)}:</span> ${v}</div>` : ""), btn = (k, lab, cls) => `<button type="button" class="btn small${cls ? " " + cls : ""}" data-oba="${k}"${BUSY ? " disabled" : ""}>${esc(lab)}</button>`;
  let h = head + `<div class="sub" style="margin:2px 0 10px;padding:10px">` + (e.on === 0 ? `<div class="muted">⚪ ${esc(t("stopped"))}</div>` : "")
    + line(t("tc"), e.tc != null ? esc(e.tc) : "") + line(t("pw"), e.pw != null ? esc(pw(e.pw)) + (e.lk ? ` <span class="muted">(${esc(t("lk", { d: day(e.lk) }))})</span>` : "") : "")
    + line(t("why"), esc(e.why || t("noWhy")).replace(/\n/g, "<br>")) + (e.src && /^https:\/\/discord\.com\//.test(e.src) ? line(t("from"), `<a href="${esc(e.src)}" target="_blank" rel="noopener">Discord ↗</a>`) : "")
    + `<div>${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${esc(t("profile"))}</a>` : `<span class="muted">${esc(t("noProfile"))}</span>`}</div>`
    + `<div class="muted" style="font-size:12.5px">${esc(t("by", { n: (e.by && e.by.name) || "?", d: day(e.at) }))}</div>`;
  if ((e.notes || []).length) h += `<div style="margin-top:8px"><b>${esc(t("notes", { n: e.notes.length }))}</b>${e.notes.slice().reverse().map((n) => `<div style="font-size:13.5px;margin-top:3px"><span class="muted">${esc(day(n[0]))}</span> <b>${esc(n[1])}</b>: ${esc(n[2])}</div>`).join("")}</div>`;
  if (MAY) {
    if (MODE === "note") h += `<textarea id="ob_nt" placeholder="${esc(t("noteP"))}" maxlength="500" style="margin-top:8px"></textarea><div class="row" style="margin-top:6px"><button type="button" class="btn small primary" data-oba="noteSave">${esc(t("save"))}</button><button type="button" class="btn small" data-oba="x">${esc(t("cancel"))}</button></div>`;
    else if (MODE === "edit") h += `<input class="inp" id="ob_en" maxlength="40" value="${esc(e.name || "")}" style="margin-top:8px"><textarea id="ob_ens" placeholder="${esc(t("eNames"))}" maxlength="400" style="margin-top:6px">${esc((e.names || []).join("\n"))}</textarea><textarea id="ob_ew" placeholder="${esc(t("fWhy"))}" maxlength="500" style="margin-top:6px">${esc(e.why || "")}</textarea><div class="row" style="margin-top:6px"><button type="button" class="btn small primary" data-oba="editSave">${esc(t("save"))}</button><button type="button" class="btn small" data-oba="x">${esc(t("cancel"))}</button></div>`;
    else h += `<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px">${btn("note", t("note"), "primary")}${btn("edit", t("edit"))}${btn("refresh", t("refresh"))}${btn("toggle", e.on === 0 ? t("again") : t("stop"))}${btn("del", DELQ === e.id ? t("delQ") : t("del"))}</div>`;
  }
  return h + `</div>`;
}
function render() {
  const box = $("ob_app"); if (!box) return;
  if ($("ob_title")) $("ob_title").textContent = t("title"); if ($("ob_n")) $("ob_n").textContent = LOADED ? t("n", { n: LIST.filter((e) => e.on !== 0).length }) : "";
  if (!LOADED) { box.innerHTML = ERR ? `<div class="msg warn">${esc(t("err", { e: ERR }))}</div><button type="button" class="btn small" id="ob_retry">${esc(t("retry"))}</button>` : `<div class="muted">${esc(t("load"))}</div>`; if ($("ob_retry")) $("ob_retry").onclick = load; return; }
  const q = norm(Q), rows = LIST.filter((e) => (ALL || e.on !== 0) && (!q || norm(e.name).includes(q) || String(e.id).startsWith(q) || (e.names || []).some((n) => norm(n).includes(q)))).sort((a, b) => b.at - a.at);
  const keep = document.activeElement && document.activeElement.id === "ob_q" ? document.activeElement.selectionStart : null;
  box.innerHTML = `<div class="muted" style="font-size:13px;margin-bottom:8px">${esc(t("sub"))}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><input class="inp" id="ob_q" placeholder="${esc(t("search"))}" value="${esc(Q)}" style="flex:1;min-width:180px"><label class="muted" style="font-size:13px"><input type="checkbox" id="ob_all"${ALL ? " checked" : ""}> ${esc(t("all"))}</label>${MAY && !FORM ? `<button type="button" class="btn small primary" id="ob_add">${esc(t("add"))}</button>` : ""}</div>
    ${FORM ? `<div class="sub" style="margin-top:8px;padding:10px"><input class="inp" id="ob_fid" placeholder="${esc(t("fId"))}" maxlength="120"><input class="inp" id="ob_fname" placeholder="${esc(t("fName"))}" maxlength="40" style="margin-top:6px"><textarea id="ob_fwhy" placeholder="${esc(t("fWhy"))}" maxlength="500" style="margin-top:6px"></textarea><div class="row" style="margin-top:6px"><button type="button" class="btn small primary" id="ob_fsave"${BUSY ? " disabled" : ""}>${esc(t("save"))}</button><button type="button" class="btn small" id="ob_fx">${esc(t("cancel"))}</button></div></div>` : ""}
    ${MSG ? `<div class="msg" style="margin-top:8px">${esc(MSG)}</div>` : ""}
    <div id="ob_rows" style="margin-top:8px">${rows.length ? rows.map(rowHtml).join("") : `<div class="muted">${esc(LIST.length ? t("noMatch") : t("none"))}</div>`}</div>`;
  const qi = $("ob_q"); qi.oninput = () => { Q = qi.value; render(); }; if (keep != null) { qi.focus(); try { qi.setSelectionRange(keep, keep); } catch (e) {} }
  $("ob_all").onchange = () => { ALL = $("ob_all").checked; render(); };
  if ($("ob_add")) $("ob_add").onclick = () => { FORM = true; MSG = ""; render(); };
  if ($("ob_fx")) $("ob_fx").onclick = () => { FORM = false; render(); };
  if ($("ob_fsave")) $("ob_fsave").onclick = () => { const player = $("ob_fid").value.trim(), name = $("ob_fname").value.trim(), why = $("ob_fwhy").value.trim(); if (!player) return; FORM = false; run(() => api("add", { player, name, why }), (j) => { OPEN = j.added || j.dup || OPEN; return foundMsg(j); }); };
  box.querySelectorAll("[data-ob]").forEach((el) => (el.onclick = () => { OPEN = OPEN === el.dataset.ob ? "" : el.dataset.ob; MODE = ""; DELQ = ""; MSG = ""; render(); }));
  box.querySelectorAll("[data-oba]").forEach((el) => (el.onclick = () => { const a = el.dataset.oba, id = OPEN;
    if (a === "x") { MODE = ""; return render(); }
    if (a === "note" || a === "edit") { MODE = a; DELQ = ""; return render(); }
    if (a === "noteSave") { const text = $("ob_nt").value.trim(); if (!text) return; MODE = ""; return run(() => api("note", { id, text })); }
    if (a === "editSave") { const name = $("ob_en").value.trim(), names = $("ob_ens").value.split(/\n/).map((x) => x.trim()).filter(Boolean), why = $("ob_ew").value.trim(); MODE = ""; return run(() => api("edit", { id, name, names, why })); }
    if (a === "refresh") return run(() => api("refresh", { id }), foundMsg);
    if (a === "toggle") return run(() => api("toggle", { id }));
    if (a === "del") { if (DELQ !== id) { DELQ = id; return render(); } DELQ = ""; OPEN = ""; return run(() => api("del", { id })); }
  }));
}
function mount() {
  const pg = $("pg-watch"); if (!pg || $("wa_obs")) return;
  const d = document.createElement("details"); d.className = "card"; d.id = "wa_obs";
  d.innerHTML = `<summary style="cursor:pointer"><b id="ob_title"></b> <span class="muted" id="ob_n"></span></summary><div id="ob_app" style="margin-top:10px"></div>`;
  const top = pg.querySelector(".top"); if (top && top.nextSibling) pg.insertBefore(d, top.nextSibling); else pg.appendChild(d);
  d.addEventListener("toggle", () => { if (d.open && !LOADED) load(); });
}
/* the card lives on the 🕵️ Watchlist tab: mounted with it, and it follows its language */
const W = typeof OFFICER_PAGES !== "undefined" && OFFICER_PAGES.watch;
if (W) {
  const init0 = W.init, lang0 = W.setLang, show0 = W.onShow;
  W.init = function () { lang = OFFICER.lang || "en"; mount(); render(); load(); return init0.apply(this, arguments); };
  W.setLang = function (l) { lang = l; render(); return lang0 ? lang0.apply(this, arguments) : undefined; };
  W.onShow = function () { if (LOADED && !BUSY && !FORM && !MODE) load(); return show0 ? show0.apply(this, arguments) : undefined; };
}
})();
