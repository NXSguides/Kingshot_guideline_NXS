/* NXS officer page — 🗳️ Polls on the 💬 board (Sherry 2026-12-31: polls in Discord, linked to the board — "poll running" and "poll results").
   A card at the top of the board's topic list. The same polls as the Discord bot's: a vote here shows in Discord and the other way round.
   Officers only (who reads the board may vote, who may post may open one). Named or anonymous is chosen when a poll is opened; an anonymous
   poll only ever shows counts. Everything is on the Worker (/polls): never in the repo, never given to the AI. No names in this file. */
(function () {
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const T = {
  en: { h: "🗳️ Polls", none: "No poll is running.", add: "➕ New poll", q: "Question", opts: "Options, one per line (2 to 10)", named: "Named (everyone sees who voted what)", anon: "anonymous", namedS: "named",
    multi: "Several choices allowed", multiS: "several choices", oneS: "one choice", hours: "Closes by itself after", h0: "never (closed by hand)", hH: "{n} hours", hD: "{n} days",
    post: "Also post it in Discord", noPost: "Also post it in Discord — not set up yet: an admin runs /poll here in the Discord channel", save: "Open the poll", cancel: "Cancel", need: "A question and at least two options are needed.",
    voted: "{a} of {b} officers voted", ends: "closes in {t}", noEnd: "open until closed", by: "by {n}", close: "Close the poll", closeQ: "Close it? Press again.", del: "🗑", delQ: "Delete this poll? Press again.",
    missing: "Not voted yet:", done: "Finished polls ({n})", closed: "closed {d}", yours: "your vote", disc: "also in Discord", view: "You can vote; opening a poll needs the edit right on 💬 Board.",
    posted: "✓ Posted in Discord.", notPosted: "The poll is open here, but it could not be posted in Discord ({w}).", err: "Error: {e}", shut: "This poll is closed.", d: "d", hh: "h", m: "min" },
  zh: { h: "🗳️ 投票", none: "目前沒有進行中的投票。", add: "➕ 開新投票", q: "問題", opts: "選項，一行一個（2 到 10 個）", named: "記名（大家看得到誰投了哪一個）", anon: "不記名", namedS: "記名",
    multi: "可以選好幾個", multiS: "可複選", oneS: "單選", hours: "自動截止", h0: "不自動截止（手動關閉）", hH: "{n} 小時後", hD: "{n} 天後",
    post: "同時貼到 Discord", noPost: "同時貼到 Discord — 還沒設定：請管理員在 Discord 的那個頻道打 /poll here", save: "開始投票", cancel: "取消", need: "需要一個問題和至少兩個選項。",
    voted: "{b} 位幹部中 {a} 位已投", ends: "{t}後截止", noEnd: "開到手動關閉為止", by: "{n} 發起", close: "關閉投票", closeQ: "要關閉嗎？再按一次。", del: "🗑", delQ: "刪除這個投票？再按一次。",
    missing: "還沒投：", done: "已結束的投票（{n}）", closed: "{d} 結束", yours: "你的選擇", disc: "Discord 上也有", view: "你可以投票；開新投票需要 💬 留言板的編輯權限。",
    posted: "✓ 已貼到 Discord。", notPosted: "投票已經在這裡開始，但沒有貼到 Discord（{w}）。", err: "錯誤：{e}", shut: "這個投票已經結束。", d: "天", hh: "小時", m: "分鐘" },
  pt: { h: "🗳️ Votações", none: "Nenhuma votação em andamento.", add: "➕ Nova votação", q: "Pergunta", opts: "Opções, uma por linha (2 a 10)", named: "Nominal (todos veem quem votou em quê)", anon: "anônima", namedS: "nominal",
    multi: "Permitir várias escolhas", multiS: "várias escolhas", oneS: "uma escolha", hours: "Fecha sozinha depois de", h0: "nunca (fechada à mão)", hH: "{n} horas", hD: "{n} dias",
    post: "Publicar também no Discord", noPost: "Publicar também no Discord — ainda não configurado: um admin usa /poll here no canal do Discord", save: "Abrir a votação", cancel: "Cancelar", need: "É preciso uma pergunta e pelo menos duas opções.",
    voted: "{a} de {b} oficiais votaram", ends: "fecha em {t}", noEnd: "aberta até ser fechada", by: "por {n}", close: "Fechar a votação", closeQ: "Fechar? Aperte de novo.", del: "🗑", delQ: "Apagar esta votação? Aperte de novo.",
    missing: "Ainda não votaram:", done: "Votações encerradas ({n})", closed: "fechada em {d}", yours: "seu voto", disc: "também no Discord", view: "Você pode votar; abrir uma votação precisa do direito de edição no 💬 Quadro.",
    posted: "✓ Publicada no Discord.", notPosted: "A votação está aberta aqui, mas não foi publicada no Discord ({w}).", err: "Erro: {e}", shut: "Esta votação está fechada.", d: "d", hh: "h", m: "min" },
  ar: { h: "🗳️ التصويتات", none: "لا يوجد تصويت جارٍ.", add: "➕ تصويت جديد", q: "السؤال", opts: "الخيارات، خيار في كل سطر (2 إلى 10)", named: "بالأسماء (الجميع يرى من صوّت لماذا)", anon: "بدون أسماء", namedS: "بالأسماء",
    multi: "السماح بعدة اختيارات", multiS: "عدة اختيارات", oneS: "اختيار واحد", hours: "يُغلق تلقائياً بعد", h0: "أبداً (يُغلق يدوياً)", hH: "{n} ساعة", hD: "{n} أيام",
    post: "انشره أيضاً في Discord", noPost: "انشره أيضاً في Discord — غير مُعدّ بعد: يكتب أحد المشرفين /poll here في قناة Discord", save: "افتح التصويت", cancel: "إلغاء", need: "مطلوب سؤال وخياران على الأقل.",
    voted: "صوّت {a} من {b} ضابطاً", ends: "يُغلق بعد {t}", noEnd: "مفتوح حتى يُغلق", by: "من {n}", close: "أغلق التصويت", closeQ: "إغلاق؟ اضغط مرة أخرى.", del: "🗑", delQ: "حذف هذا التصويت؟ اضغط مرة أخرى.",
    missing: "لم يصوّتوا بعد:", done: "تصويتات منتهية ({n})", closed: "أُغلق في {d}", yours: "صوتك", disc: "موجود في Discord أيضاً", view: "يمكنك التصويت؛ فتح تصويت يحتاج صلاحية التعديل في 💬 اللوحة.",
    posted: "✓ نُشر في Discord.", notPosted: "التصويت مفتوح هنا، لكن تعذّر نشره في Discord ({w}).", err: "خطأ: {e}", shut: "هذا التصويت مغلق.", d: "ي", hh: "س", m: "د" },
  ko: { h: "🗳️ 투표", none: "진행 중인 투표가 없어요.", add: "➕ 새 투표", q: "질문", opts: "선택지, 한 줄에 하나 (2~10개)", named: "기명 (누가 무엇에 투표했는지 모두 볼 수 있음)", anon: "무기명", namedS: "기명",
    multi: "여러 개 선택 가능", multiS: "복수 선택", oneS: "하나만 선택", hours: "자동 마감", h0: "없음 (직접 닫기)", hH: "{n}시간 후", hD: "{n}일 후",
    post: "Discord에도 올리기", noPost: "Discord에도 올리기 — 아직 설정 안 됨: 관리자가 Discord 채널에서 /poll here 를 입력해요", save: "투표 시작", cancel: "취소", need: "질문과 선택지 두 개 이상이 필요해요.",
    voted: "임원 {b}명 중 {a}명 투표", ends: "{t} 후 마감", noEnd: "닫을 때까지 열림", by: "{n} 작성", close: "투표 닫기", closeQ: "닫을까요? 한 번 더 눌러요.", del: "🗑", delQ: "이 투표를 삭제할까요? 한 번 더 눌러요.",
    missing: "아직 투표 안 함:", done: "끝난 투표 ({n})", closed: "{d} 마감", yours: "내 선택", disc: "Discord에도 있음", view: "투표는 할 수 있어요; 새 투표를 열려면 💬 게시판 편집 권한이 필요해요.",
    posted: "✓ Discord에 올렸어요.", notPosted: "투표는 여기서 열렸지만 Discord에는 올리지 못했어요 ({w}).", err: "오류: {e}", shut: "이 투표는 마감됐어요.", d: "일", hh: "시간", m: "분" },
};
let lang = "en", POLLS = [], MAY = false, ADMIN = false, CANPOST = false, LOADED = false, FORM = false, BUSY = false, MSG = "", ASK = "", DRAFT = { q: "", opts: "", named: true, multi: false, hours: 0, post: true };
const t = (k, v = {}) => Object.entries(v).reduce((a, [x, y]) => a.replaceAll("{" + x + "}", y), String((T[lang] || T.en)[k] ?? T.en[k]));
async function api(op, extra = {}) {
  const r = await fetch(AUTH_API + "/polls", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), op, ...extra }), cache: "no-store" });
  const j = await r.json().catch(() => ({ error: "network" }));
  if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if (!r.ok || j.error) throw new Error(j.error === "closed" ? t("shut") : j.error || "HTTP " + r.status);
  POLLS = j.polls || []; MAY = !!j.edit; ADMIN = !!j.admin; CANPOST = !!j.canPost; LOADED = true;
  return j;
}
const left = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return m >= 2880 ? Math.round(m / 1440) + " " + t("d") : m >= 120 ? Math.round(m / 60) + " " + t("hh") : m + " " + t("m"); };
const mine = (p) => (OFFICER.me && OFFICER.me() && p.by && p.by.id === OFFICER.me().id) || ADMIN;
function one(p) {
  const max = Math.max(1, ...p.counts), meta = [t("by", { n: (p.by && p.by.name) || "?" }), p.named ? t("namedS") : t("anon"), p.multi ? t("multiS") : t("oneS"), p.live ? (p.end ? t("ends", { t: left(p.end - Date.now()) }) : t("noEnd")) : t("closed", { d: new Date(p.closedAt || p.end || p.at).toISOString().slice(0, 10) }), ...(p.disc ? [t("disc")] : [])];
  return `<div class="pl-one${p.live ? "" : " pl-done"}" data-poll="${p.n}"><div class="pl-q">${esc(p.q)}</div><div class="muted pl-meta">${esc(meta.join(" · "))}</div>
    ${p.opts.map((o, i) => { const on = p.mine.includes(i); return `<${p.live ? "button type=\"button\"" : "div"} class="pl-opt${on ? " on" : ""}" ${p.live ? `data-vote="${i}" data-n="${p.n}"` : ""}${on ? ` title="${esc(t("yours"))}"` : ""}><span class="pl-bar" style="width:${Math.round((p.counts[i] / max) * 100)}%"></span><span class="pl-t">${on ? "✓ " : ""}${esc(o)}</span><b class="pl-c">${p.counts[i]}</b>${p.named && p.who[i].length ? `<span class="pl-who">${esc(p.who[i].join(", "))}</span>` : ""}</${p.live ? "button" : "div"}>`; }).join("")}
    <div class="muted pl-meta">${esc(t("voted", { a: String(p.voted), b: String(p.of) }))}${p.named && p.live && p.missing.length ? ` · ${esc(t("missing"))} ${esc(p.missing.join(", "))}` : ""}</div>
    ${mine(p) ? `<div class="row" style="gap:6px;margin-top:6px">${p.live ? `<button type="button" class="btn small" data-close="${p.n}">${esc(ASK === "c" + p.n ? t("closeQ") : t("close"))}</button>` : `<button type="button" class="btn small" data-del="${p.n}" title="${esc(t("delQ"))}">${esc(ASK === "d" + p.n ? t("delQ") : t("del"))}</button>`}</div>` : ""}</div>`;
}
function render() {
  const box = $("bd_polls"); if (!box) return; box.hidden = !LOADED;
  const live = POLLS.filter((p) => p.live).sort((a, b) => b.at - a.at), done = POLLS.filter((p) => !p.live).sort((a, b) => (b.closedAt || b.end || b.at) - (a.closedAt || a.end || a.at)).slice(0, 30);
  const hrs = [0, 12, 24, 48, 72, 168];
  box.innerHTML = `<div class="row" style="justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">${esc(t("h"))}${live.length ? ` <span class="muted" style="font-weight:400">${live.length}</span>` : ""}</h3>${MAY && !FORM ? `<button type="button" class="btn small" id="pl_new">${esc(t("add"))}</button>` : ""}</div>
    ${MSG ? `<div class="msg" style="margin-top:6px">${esc(MSG)}</div>` : ""}
    ${FORM ? `<div class="pl-form"><input class="inp" id="pl_q" maxlength="200" placeholder="${esc(t("q"))}" value="${esc(DRAFT.q)}"><textarea class="inp" id="pl_opts" rows="4" maxlength="900" placeholder="${esc(t("opts"))}" style="margin-top:6px;resize:vertical">${esc(DRAFT.opts)}</textarea>
      <label class="pl-ck"><input type="checkbox" id="pl_named"${DRAFT.named ? " checked" : ""}> ${esc(t("named"))}</label><label class="pl-ck"><input type="checkbox" id="pl_multi"${DRAFT.multi ? " checked" : ""}> ${esc(t("multi"))}</label>
      <label class="pl-ck">${esc(t("hours"))} <select class="inp" id="pl_hours" style="width:auto">${hrs.map((h) => `<option value="${h}"${h === DRAFT.hours ? " selected" : ""}>${esc(!h ? t("h0") : h < 48 ? t("hH", { n: String(h) }) : t("hD", { n: String(h / 24) }))}</option>`).join("")}</select></label>
      <label class="pl-ck${CANPOST ? "" : " muted"}"><input type="checkbox" id="pl_post"${CANPOST && DRAFT.post ? " checked" : ""}${CANPOST ? "" : " disabled"}> ${esc(t(CANPOST ? "post" : "noPost"))}</label>
      <div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn primary" id="pl_save"${BUSY ? " disabled" : ""}>${esc(t("save"))}</button><button type="button" class="btn" id="pl_cancel">${esc(t("cancel"))}</button></div></div>` : ""}
    ${live.length ? live.map(one).join("") : FORM ? "" : `<div class="muted" style="margin-top:6px">${esc(t("none"))}${LOADED && !MAY ? " " + esc(t("view")) : ""}</div>`}
    ${done.length ? `<details class="pl-old"${box.querySelector(".pl-old[open]") ? " open" : ""}><summary>${esc(t("done", { n: String(done.length) }))}</summary>${done.map(one).join("")}</details>` : ""}`;
}
const keep = () => { if ($("pl_q")) DRAFT = { q: $("pl_q").value, opts: $("pl_opts").value, named: $("pl_named").checked, multi: $("pl_multi").checked, hours: +$("pl_hours").value || 0, post: $("pl_post").checked || (!CANPOST && DRAFT.post) }; };
async function run(fn) { if (BUSY) return; BUSY = true; MSG = ""; try { await fn(); } catch (e) { MSG = t("err", { e: e.message }); } BUSY = false; render(); }
async function load() { if (!OFFICER.me || !OFFICER.me() || FORM || BUSY) return; try { await api("list"); MSG = ""; } catch (e) { if (!LOADED) return; } render(); }
function click(e) {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "pl_new") { FORM = true; MSG = ""; render(); const q = $("pl_q"); if (q) q.focus(); return; }
  if (b.id === "pl_cancel") { FORM = false; render(); return; }
  if (b.id === "pl_save") { keep(); const opts = DRAFT.opts.split(/\n/).map((x) => x.trim()).filter(Boolean); if (!DRAFT.q.trim() || opts.length < 2) { MSG = t("need"); return render(); }
    return run(async () => { const j = await api("add", { q: DRAFT.q, opts, named: DRAFT.named, multi: DRAFT.multi, hours: DRAFT.hours, post: CANPOST && DRAFT.post }); FORM = false; DRAFT = { ...DRAFT, q: "", opts: "" }; if (j.posted === true) MSG = t("posted"); else if (j.posted === false) MSG = t("notPosted", { w: j.why || "?" }); }); }
  if (b.dataset.vote != null) return run(() => api("vote", { n: +b.dataset.n, i: +b.dataset.vote }));
  if (b.dataset.close) { if (ASK !== "c" + b.dataset.close) { ASK = "c" + b.dataset.close; return render(); } ASK = ""; return run(() => api("close", { n: +b.dataset.close })); }
  if (b.dataset.del) { if (ASK !== "d" + b.dataset.del) { ASK = "d" + b.dataset.del; return render(); } ASK = ""; return run(() => api("del", { n: +b.dataset.del })); }
}
function setup() { const box = $("bd_polls"); if (!box || box.dataset.on) return; box.dataset.on = "1"; box.addEventListener("click", click); box.addEventListener("input", keep); const r = $("bd_reload"); if (r) r.addEventListener("click", () => setTimeout(load, 300)); }
/* rides on the board page: loads with it, follows its language */
const B = OFFICER_PAGES.board; if (!B) return;
const wrap = (k, after) => { const old = B[k]; B[k] = function () { const r = old ? old.apply(this, arguments) : undefined; try { after.apply(null, arguments); } catch (e) {} return r; }; };
wrap("init", () => { lang = OFFICER.lang || lang; setup(); setTimeout(load, 600); });
wrap("onShow", () => { setup(); load(); });
wrap("setLang", (l) => { lang = l; if (LOADED) render(); });
wrap("applyTexts", () => { lang = OFFICER.lang || lang; });
})();
