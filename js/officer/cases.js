/* NXS officer page — 📁 Member cases (registers OFFICER_PAGES.cases). Sherry 2026-12-25.
   A shared table of member incidents (a rule broken, a warning, behaviour): every officer sees it, sees who handles it, and finds the history
   when it happens again. Its own tab next to 💬 Board, with the board's permission (read the board = read the cases, post = add / update),
   kept apart from the board so discussions do not bury cases. Everything is on the Worker (/cases): never in the repo, never given to the AI.
   Facts only — no score, no rating of people. Nothing is overwritten: every change adds a line to the case's log. No names in this file. */
(function () {
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const T = {
  en: { tab: "📁 Member cases", title: "📁 Member cases", sub: "Incidents with members: who it is about, what happened, who handles it, and what came of it. Seen by officers only.",
    load: "Loading…", err: "Error: {e}", retry: "Try again", none: "No cases yet.", noMatch: "No case matches.",
    sCases: "Cases", sOpen: "Not closed", sWarn: "Warnings sent",
    add: "➕ New case", fAll: "Every status", fAllH: "Every handler", fNoH: "Nobody yet", fQ: "Search a player or ID…",
    cols: ["Case", "Player", "Category", "Count", "Handled by", "Status", "Warning", "What happened", "Reported by", "Logged"],
    st: { open: "Open", wait: "Awaiting reply", closed: "Closed" }, wSent: "Sent", wNot: "Not sent",
    cat: { tg: "Truegold before KvK Prep", rule: "Another alliance rule", behav: "Behaviour", other: "Other" }, catX: "Another category…", catXp: "Category name",
    nth: "Warning {n}", guide: "Reminder only", review: "—",
    nH: "New case", nWho: "Player", nPick: "Type a name or ID, then pick", nId: "Player ID", nName: "Name", nAl: "Alliance", nCat: "Category", nWhat: "What happened", nG: "Reminder only (no warning is meant)",
    nPics: "🖼️ Screenshots", nSave: "Save the case", nSaveDup: "Add it as a new case anyway", cancel: "Cancel", need: "A player name and what happened are needed.", badId: "The player ID is 5 to 12 digits.", saved: "✓ Saved", trPaste: "✍️ Paste translations", trCopy: "📋 Copy for Claude ({n})", trAll: "Copy every text (to redo translations)", trHint: "Paste the whole NXS-CASES-TR block from Claude here", trUse: "✅ Use these translations", trBad: "Wrong format: paste the whole block that starts with NXS-CASES-TR.", trDone: "✓ {n} texts updated", trNone: "Everything is translated.", copied: "✓ Copied", saving: "Saving…",
    dupH: "⚠️ This player already has a case that is not closed:", dupBy: "handled by {h}", dupNo: "nobody handles it yet", dupOpen: "Open it",
    dWhat: "What happened", dOrig: "Show the original", dTr: "Show the translation", dEdit: "✏️ Edit", dSaveText: "Save the text",
    dSt: "Status", dH: "Handled by", dMe: "🙋 I'll handle it", dCat: "Category", dG: "Reminder only", dW: "Warning sent", dWd: "Date", dWc: "Channel (in-game chat, Discord…)", dSave: "💾 Save",
    dLog: "History", dNote: "Add an update (a reply from the player, what was decided…)", dAdd: "Add the update", dPics: "🖼️",
    dHist: "Other cases of this player", dDel: "🗑 Delete", dDelQ: "Delete this case? Press again.", close: "Close",
    ev: { st: "Status: {a} → {b}", g: "Reminder only: {b}", cat: "Category: {a} → {b}", warn1: "Warning sent ({b})", warn0: "Warning: not sent", h: "Handled by: {a} → {b}", what: "The description was changed. Before: {a}", who: "Player: {a} → {b}" },
    yes: "yes", no: "no", nobody: "nobody", view_only: "You can read the cases but not change them.", tooBig: "That picture is too large.", maxPics: "At most 4 pictures at a time." },
  zh: { tab: "📁 成員案件", title: "📁 成員案件", sub: "成員事件的紀錄：是誰、發生什麼、誰在處理、結果如何。只有幹部看得到。",
    load: "載入中…", err: "錯誤：{e}", retry: "再試一次", none: "還沒有案件。", noMatch: "沒有符合的案件。",
    sCases: "案件", sOpen: "未結案", sWarn: "已發警告",
    add: "➕ 新增案件", fAll: "所有狀態", fAllH: "所有處理人", fNoH: "還沒有人處理", fQ: "搜尋玩家或 ID…",
    cols: ["案件", "玩家", "類別", "次數", "處理人", "狀態", "警告", "發生了什麼", "記錄人", "記錄日期"],
    st: { open: "處理中", wait: "等待回覆", closed: "結案" }, wSent: "已發", wNot: "未發",
    cat: { tg: "KvK 準備前升級黃金", rule: "其他聯盟規定", behav: "行為", other: "其他" }, catX: "其他類別…", catXp: "類別名稱",
    nth: "第 {n} 次警告", guide: "只是提醒", review: "—",
    nH: "新增案件", nWho: "玩家", nPick: "輸入名字或 ID 再選", nId: "玩家 ID", nName: "名字", nAl: "聯盟", nCat: "類別", nWhat: "發生了什麼", nG: "只是提醒（不算警告）",
    nPics: "🖼️ 截圖", nSave: "儲存案件", nSaveDup: "還是新增一筆", cancel: "取消", need: "需要玩家名字和發生了什麼。", badId: "玩家 ID 是 5 到 12 位數字。", saved: "✓ 已儲存", trPaste: "✍️ 貼上翻譯", trCopy: "📋 複製給 Claude（{n}）", trAll: "全部文字都複製（重翻）", trHint: "把 Claude 給的 NXS-CASES-TR 那一整段貼在這裡", trUse: "✅ 使用這些翻譯", trBad: "格式不對：請貼上以 NXS-CASES-TR 開頭的整段。", trDone: "✓ 更新了 {n} 段文字", trNone: "全部都翻譯好了。", copied: "✓ 已複製", saving: "儲存中…",
    dupH: "⚠️ 這個玩家已經有未結案的案件：", dupBy: "處理人：{h}", dupNo: "還沒有人處理", dupOpen: "打開",
    dWhat: "發生了什麼", dOrig: "看原文", dTr: "看翻譯", dEdit: "✏️ 修改", dSaveText: "儲存文字",
    dSt: "狀態", dH: "處理人", dMe: "🙋 我來處理", dCat: "類別", dG: "只是提醒", dW: "已發警告", dWd: "日期", dWc: "管道（遊戲內聊天、Discord…）", dSave: "💾 儲存",
    dLog: "紀錄", dNote: "新增後續（玩家的回覆、決定了什麼…）", dAdd: "新增後續", dPics: "🖼️",
    dHist: "這個玩家的其他案件", dDel: "🗑 刪除", dDelQ: "刪除這個案件？再按一次。", close: "收起",
    ev: { st: "狀態：{a} → {b}", g: "只是提醒：{b}", cat: "類別：{a} → {b}", warn1: "已發警告（{b}）", warn0: "警告：未發", h: "處理人：{a} → {b}", what: "說明改過了。原本：{a}", who: "玩家：{a} → {b}" },
    yes: "是", no: "否", nobody: "沒有人", view_only: "你可以看案件，但不能修改。", tooBig: "這張圖片太大了。", maxPics: "一次最多 4 張圖片。" },
  pt: { tab: "📁 Casos de membros", title: "📁 Casos de membros", sub: "Ocorrências com membros: quem, o que aconteceu, quem está cuidando e no que deu. Só os oficiais veem.",
    load: "Carregando…", err: "Erro: {e}", retry: "Tentar de novo", none: "Nenhum caso ainda.", noMatch: "Nenhum caso encontrado.",
    sCases: "Casos", sOpen: "Não fechados", sWarn: "Avisos enviados",
    add: "➕ Novo caso", fAll: "Todos os status", fAllH: "Todos os responsáveis", fNoH: "Ninguém ainda", fQ: "Buscar jogador ou ID…",
    cols: ["Caso", "Jogador", "Categoria", "Contagem", "Responsável", "Status", "Aviso", "O que aconteceu", "Registrado por", "Data"],
    st: { open: "Aberto", wait: "Aguardando resposta", closed: "Fechado" }, wSent: "Enviado", wNot: "Não enviado",
    cat: { tg: "Ouro Verdadeiro antes da preparação do KvK", rule: "Outra regra da aliança", behav: "Comportamento", other: "Outro" }, catX: "Outra categoria…", catXp: "Nome da categoria",
    nth: "Aviso {n}", guide: "Só um lembrete", review: "—",
    nH: "Novo caso", nWho: "Jogador", nPick: "Digite um nome ou ID e escolha", nId: "ID do jogador", nName: "Nome", nAl: "Aliança", nCat: "Categoria", nWhat: "O que aconteceu", nG: "Só um lembrete (não é um aviso)",
    nPics: "🖼️ Prints", nSave: "Salvar o caso", nSaveDup: "Adicionar como novo caso mesmo assim", cancel: "Cancelar", need: "É preciso o nome do jogador e o que aconteceu.", badId: "O ID do jogador tem de 5 a 12 dígitos.", saved: "✓ Salvo", trPaste: "✍️ Colar traduções", trCopy: "📋 Copiar para o Claude ({n})", trAll: "Copiar todos os textos (refazer traduções)", trHint: "Cole aqui o bloco NXS-CASES-TR inteiro do Claude", trUse: "✅ Usar estas traduções", trBad: "Formato errado: cole o bloco inteiro que começa com NXS-CASES-TR.", trDone: "✓ {n} textos atualizados", trNone: "Tudo está traduzido.", copied: "✓ Copiado", saving: "Salvando…",
    dupH: "⚠️ Este jogador já tem um caso que não foi fechado:", dupBy: "responsável: {h}", dupNo: "ninguém cuida ainda", dupOpen: "Abrir",
    dWhat: "O que aconteceu", dOrig: "Ver o original", dTr: "Ver a tradução", dEdit: "✏️ Editar", dSaveText: "Salvar o texto",
    dSt: "Status", dH: "Responsável", dMe: "🙋 Eu cuido disso", dCat: "Categoria", dG: "Só um lembrete", dW: "Aviso enviado", dWd: "Data", dWc: "Canal (chat do jogo, Discord…)", dSave: "💾 Salvar",
    dLog: "Histórico", dNote: "Adicionar uma atualização (resposta do jogador, o que foi decidido…)", dAdd: "Adicionar", dPics: "🖼️",
    dHist: "Outros casos deste jogador", dDel: "🗑 Excluir", dDelQ: "Excluir este caso? Toque de novo.", close: "Fechar",
    ev: { st: "Status: {a} → {b}", g: "Só um lembrete: {b}", cat: "Categoria: {a} → {b}", warn1: "Aviso enviado ({b})", warn0: "Aviso: não enviado", h: "Responsável: {a} → {b}", what: "A descrição foi alterada. Antes: {a}", who: "Jogador: {a} → {b}" },
    yes: "sim", no: "não", nobody: "ninguém", view_only: "Você pode ler os casos, mas não alterar.", tooBig: "Essa imagem é grande demais.", maxPics: "No máximo 4 imagens por vez." },
  ar: { tab: "📁 حالات الأعضاء", title: "📁 حالات الأعضاء", sub: "وقائع تخصّ الأعضاء: مَن، ماذا حدث، مَن يتابعها، وما النتيجة. يراها المسؤولون فقط.",
    load: "جارٍ التحميل…", err: "خطأ: {e}", retry: "حاول مرة أخرى", none: "لا توجد حالات بعد.", noMatch: "لا توجد حالة مطابقة.",
    sCases: "الحالات", sOpen: "غير مغلقة", sWarn: "تحذيرات أُرسلت",
    add: "➕ حالة جديدة", fAll: "كل الحالات", fAllH: "كل المتابعين", fNoH: "لا أحد بعد", fQ: "ابحث عن لاعب أو معرّف…",
    cols: ["الحالة", "اللاعب", "الفئة", "العدد", "المتابِع", "الوضع", "التحذير", "ماذا حدث", "سجّلها", "التاريخ"],
    st: { open: "مفتوحة", wait: "بانتظار الرد", closed: "مغلقة" }, wSent: "أُرسل", wNot: "لم يُرسل",
    cat: { tg: "الذهب الحقيقي قبل تحضير KvK", rule: "قاعدة أخرى للتحالف", behav: "السلوك", other: "أخرى" }, catX: "فئة أخرى…", catXp: "اسم الفئة",
    nth: "التحذير {n}", guide: "تذكير فقط", review: "—",
    nH: "حالة جديدة", nWho: "اللاعب", nPick: "اكتب اسمًا أو معرّفًا ثم اختر", nId: "معرّف اللاعب", nName: "الاسم", nAl: "التحالف", nCat: "الفئة", nWhat: "ماذا حدث", nG: "تذكير فقط (ليس تحذيرًا)",
    nPics: "🖼️ لقطات الشاشة", nSave: "حفظ الحالة", nSaveDup: "أضفها كحالة جديدة على أي حال", cancel: "إلغاء", need: "مطلوب اسم اللاعب وما حدث.", badId: "معرّف اللاعب من 5 إلى 12 رقمًا.", saved: "✓ تم الحفظ", trPaste: "✍️ لصق الترجمات", trCopy: "📋 نسخ لـ Claude ({n})", trAll: "انسخ كل النصوص (لإعادة الترجمة)", trHint: "الصق هنا كتلة NXS-CASES-TR كاملة من Claude", trUse: "✅ استخدام هذه الترجمات", trBad: "الصيغة خاطئة: الصق الكتلة الكاملة التي تبدأ بـ NXS-CASES-TR.", trDone: "✓ تم تحديث {n} نصًا", trNone: "كل شيء مترجم.", copied: "✓ تم النسخ", saving: "جارٍ الحفظ…",
    dupH: "⚠️ لهذا اللاعب حالة لم تُغلق بعد:", dupBy: "يتابعها {h}", dupNo: "لا أحد يتابعها بعد", dupOpen: "افتحها",
    dWhat: "ماذا حدث", dOrig: "عرض الأصل", dTr: "عرض الترجمة", dEdit: "✏️ تعديل", dSaveText: "حفظ النص",
    dSt: "الوضع", dH: "المتابِع", dMe: "🙋 سأتابعها أنا", dCat: "الفئة", dG: "تذكير فقط", dW: "أُرسل التحذير", dWd: "التاريخ", dWc: "القناة (دردشة اللعبة، Discord…)", dSave: "💾 حفظ",
    dLog: "السجل", dNote: "أضف تحديثًا (رد اللاعب، ما تقرّر…)", dAdd: "إضافة التحديث", dPics: "🖼️",
    dHist: "حالات أخرى لهذا اللاعب", dDel: "🗑 حذف", dDelQ: "حذف هذه الحالة؟ اضغط مرة أخرى.", close: "إغلاق",
    ev: { st: "الوضع: {a} ← {b}", g: "تذكير فقط: {b}", cat: "الفئة: {a} ← {b}", warn1: "أُرسل التحذير ({b})", warn0: "التحذير: لم يُرسل", h: "المتابِع: {a} ← {b}", what: "تم تغيير الوصف. سابقًا: {a}", who: "اللاعب: {a} ← {b}" },
    yes: "نعم", no: "لا", nobody: "لا أحد", view_only: "يمكنك قراءة الحالات دون تعديلها.", tooBig: "هذه الصورة كبيرة جدًا.", maxPics: "4 صور على الأكثر في المرة." },
  ko: { tab: "📁 멤버 사건", title: "📁 멤버 사건", sub: "멤버 관련 사건 기록: 누구인지, 무슨 일이 있었는지, 누가 처리하는지, 결과가 어땠는지. 간부만 볼 수 있어요.",
    load: "불러오는 중…", err: "오류: {e}", retry: "다시 시도", none: "아직 사건이 없어요.", noMatch: "맞는 사건이 없어요.",
    sCases: "사건", sOpen: "미종결", sWarn: "보낸 경고",
    add: "➕ 새 사건", fAll: "모든 상태", fAllH: "모든 담당자", fNoH: "아직 담당자 없음", fQ: "플레이어 또는 ID 검색…",
    cols: ["사건", "플레이어", "분류", "횟수", "담당자", "상태", "경고", "무슨 일이 있었나", "기록한 사람", "기록일"],
    st: { open: "처리 중", wait: "답변 대기", closed: "종결" }, wSent: "보냄", wNot: "안 보냄",
    cat: { tg: "KvK 준비 전 트루골드 업그레이드", rule: "다른 연맹 규칙", behav: "행동", other: "기타" }, catX: "다른 분류…", catXp: "분류 이름",
    nth: "경고 {n}회", guide: "안내만", review: "—",
    nH: "새 사건", nWho: "플레이어", nPick: "이름이나 ID를 입력하고 선택", nId: "플레이어 ID", nName: "이름", nAl: "연맹", nCat: "분류", nWhat: "무슨 일이 있었나", nG: "안내만 (경고 아님)",
    nPics: "🖼️ 스크린샷", nSave: "사건 저장", nSaveDup: "그래도 새 사건으로 추가", cancel: "취소", need: "플레이어 이름과 내용이 필요해요.", badId: "플레이어 ID는 5~12자리 숫자예요.", saved: "✓ 저장됨", trPaste: "✍️ 번역 붙여넣기", trCopy: "📋 Claude에게 줄 원문 복사 ({n})", trAll: "모든 글 복사 (번역 다시 하기)", trHint: "Claude가 준 NXS-CASES-TR 블록 전체를 여기에 붙여 넣어", trUse: "✅ 이 번역 사용", trBad: "형식이 달라요: NXS-CASES-TR로 시작하는 블록 전체를 붙여넣으세요.", trDone: "✓ 글 {n}개 업데이트", trNone: "모두 번역됐어요.", copied: "✓ 복사됨", saving: "저장 중…",
    dupH: "⚠️ 이 플레이어는 아직 종결되지 않은 사건이 있어요:", dupBy: "담당: {h}", dupNo: "아직 담당자 없음", dupOpen: "열기",
    dWhat: "무슨 일이 있었나", dOrig: "원문 보기", dTr: "번역 보기", dEdit: "✏️ 수정", dSaveText: "글 저장",
    dSt: "상태", dH: "담당자", dMe: "🙋 제가 처리할게요", dCat: "분류", dG: "안내만", dW: "경고 보냄", dWd: "날짜", dWc: "채널 (게임 채팅, Discord…)", dSave: "💾 저장",
    dLog: "기록", dNote: "후속 내용 추가 (플레이어의 답변, 결정된 내용…)", dAdd: "추가", dPics: "🖼️",
    dHist: "이 플레이어의 다른 사건", dDel: "🗑 삭제", dDelQ: "이 사건을 삭제할까요? 한 번 더 누르세요.", close: "닫기",
    ev: { st: "상태: {a} → {b}", g: "안내만: {b}", cat: "분류: {a} → {b}", warn1: "경고 보냄 ({b})", warn0: "경고: 안 보냄", h: "담당자: {a} → {b}", what: "설명이 수정됐어요. 이전: {a}", who: "플레이어: {a} → {b}" },
    yes: "예", no: "아니요", nobody: "없음", view_only: "사건을 볼 수만 있고 수정할 수 없어요.", tooBig: "사진이 너무 커요.", maxPics: "한 번에 사진 4장까지예요." },
};
let lang = "en", CASES = [], LOADED = false, ERR = "", MAY = false, ADMIN = false, OPEN = 0, FORM = false, BUSY = false, MSG = "", PL = null, EDITING = false, DELQ = 0;
const F = { st: "", h: "", q: "" }, IMG = {}, ORIG = new Set();
const NEW0 = () => ({ pid: "", name: "", al: "", cat: "tg", catx: "", g: false, what: "", imgs: [], q: "" });
let NEW = NEW0(), NOTE = { text: "", imgs: [] };
let SAVED = 0, TRP = false, TRALL = false, TRMSG = "";
const OWNER = () => !!(OFFICER.user && String(OFFICER.user.id) === String(OFFICER.OWNER) && !OFFICER.previewAs);
/* ✍️ texts for Claude (Sparrow only):  NXS-CASES {"c3":"…","c3.0":"…"}  →  comes back as  NXS-CASES-TR {"zh":{"c3":"…"},"en":{…},"ko":{…},"pt":{…},"ar":{…}}
   "c<case>" = the description, "c<case>.<i>" = that line of the history. Without "all": only the texts not in all five languages yet. */
function trItems(all) {
  const o = {}, need = (x) => x && x.orig && (all || !OFFICER_LANGS.every((l) => x[l]));
  for (const c of CASES) { if (need(c.what)) o["c" + c.n] = c.what.orig; (c.log || []).forEach((l, i) => { if (need(l.t)) o["c" + c.n + "." + i] = l.t.orig; }); }
  return o;
}
const trCopyText = () => "NXS-CASES\nTranslate every text into zh (Traditional Chinese), en, ko, pt, ar with the official game terms. Answer with one block: NXS-CASES-TR {\"zh\":{\"<key>\":\"…\"},\"en\":{…},\"ko\":{…},\"pt\":{…},\"ar\":{…}}\n" + JSON.stringify(trItems(TRALL), null, 1);
function trHtml() {
  if (!OWNER() || !CASES.length) return "";
  const n = Object.keys(trItems(TRALL)).length;
  return `<div style="margin-top:10px"><a href="#" id="mc_trp">${esc(t("trPaste"))}</a></div>${TRP ? `<div style="margin-top:8px">
    <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><button type="button" class="btn" id="mc_trcopy"${n ? "" : " disabled"}>${esc(t("trCopy", { n: String(n) }))}</button><label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="mc_trall"${TRALL ? " checked" : ""}> ${esc(t("trAll"))}</label></div>
    <textarea class="inp" id="mc_trtext" rows="4" placeholder="${esc(t("trHint"))}" style="margin-top:8px;resize:vertical"></textarea>
    <div class="row" style="gap:8px;margin-top:6px"><button type="button" class="btn primary" id="mc_truse">${esc(t("trUse"))}</button><button type="button" class="btn" id="mc_trp2">${esc(t("cancel"))}</button></div>
    <div class="msg">${esc(TRMSG || (n ? "" : t("trNone")))}</div></div>` : ""}`;
}
async function trUse() {
  const el = $("mc_trtext"), raw = (el ? el.value : "").trim().replace(/^```\w*\s*|\s*```$/g, "").trim().replace(/^NXS-CASES-TR\s*/, ""); let j = null; try { j = JSON.parse(raw); } catch (e) {}
  if (!j || typeof j !== "object" || !OFFICER_LANGS.some((l) => j[l] && typeof j[l] === "object")) { TRMSG = t("trBad"); return render(); }
  const items = {}; for (const l of OFFICER_LANGS) for (const [k, v] of Object.entries(j[l] || {})) if (typeof v === "string" && v.trim()) (items[k] = items[k] || {})[l] = v.trim();
  try { const r = await api("txset", { items }); if (Array.isArray(r.cases)) CASES = r.cases; TRMSG = t("trDone", { n: String(r.done || 0) }); if (el) el.value = ""; } catch (e) { TRMSG = t("err", { e: e.message }); }
  render();
}
const t = (k, v = {}) => { let s = (T[lang] || T.en)[k]; if (s == null) s = T.en[k]; return typeof s === "string" ? Object.entries(v).reduce((a, [x, y]) => a.replaceAll("{" + x + "}", y), s) : s; };
const code = (c) => "NXS-" + String(c.n).padStart(3, "0");
const day = (ms) => new Date(ms).toISOString().slice(0, 10);
const when = (ms) => new Date(ms).toISOString().slice(0, 16).replace("T", " ") + " UTC";
const tx = (x, key) => { if (!x) return ""; if (ORIG.has(key)) return x.orig; return x[lang] || ((lang === "pt" || lang === "ar") && x.en) || x.orig; };
const catName = (k) => (t("cat")[k] || k);
/* which warning of this player a case is: counted over the cases whose warning was sent, oldest first; a reminder is not a warning */
function nth(c) {
  if (c.g) return t("guide"); if (!(c.warn && c.warn.sent)) return t("review");
  const same = CASES.filter((x) => !x.g && x.warn && x.warn.sent && (c.pid ? x.pid === c.pid : !x.pid && x.name === c.name)).sort((a, b) => a.at - b.at);
  return t("nth", { n: same.findIndex((x) => x.n === c.n) + 1 });
}
const sameWho = (a, pid, name) => (pid ? a.pid === pid : !a.pid && a.name === name);
const officers = () => Object.entries((OFFICER.perms && OFFICER.perms.users) || {}).map(([id, u]) => [id, u.name || id]).sort((a, b) => a[1].localeCompare(b[1]));
async function api(op, extra = {}) {
  const r = await fetch(AUTH_API + "/cases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), op, ...extra }), cache: "no-store" });
  const j = await r.json().catch(() => ({ error: "network" }));
  if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if (!r.ok || j.error) throw new Error(j.error === "view_only" ? t("view_only") : j.error || "HTTP " + r.status);
  return j;
}
async function load() {
  ERR = ""; if (!LOADED) render();
  try { const j = await api("list"); CASES = Array.isArray(j.cases) ? j.cases : []; MAY = !!j.edit; ADMIN = !!j.admin; LOADED = true; }
  catch (e) { ERR = e.message; }
  render();
}
function put(c) { const i = CASES.findIndex((x) => x.n === c.n); if (i < 0) CASES.push(c); else CASES[i] = c; }
/* pictures are made small on the phone first (longest side ≤ 1600 px) */
function shrink(file) {
  return new Promise((ok, no) => { const fr = new FileReader(); fr.onerror = no; fr.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => {
    let side = 1600, q = .82;
    for (let k = 0; k < 6; k++) {
      const sc = Math.min(1, side / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * sc); c.height = Math.round(im.naturalHeight * sc);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      let out = c.toDataURL("image/webp", q); if (!out.startsWith("data:image/webp")) out = c.toDataURL("image/jpeg", q);
      if (out.length < 850000) return ok(out);
      side *= .8; q -= .08;
    }
    no(new Error(t("tooBig"))); }; im.src = fr.result; }; fr.readAsDataURL(file); });
}
async function takePics(box, files) {
  for (const f of files) { if (box.imgs.length >= 4) { MSG = t("maxPics"); break; } try { box.imgs.push(await shrink(f)); } catch (e) { MSG = e.message || t("tooBig"); } }
  render();
}
async function players() {   // our two rosters, for the picker (anyone else: type the ID and name)
  if (PL) return PL; PL = [];
  for (const [f, tag] of [["data/roster-x7k2p9.json", "NXS"], ["data/n2-roster-x7k2p9.json", "nxs"]]) {
    try { const d = await OfficerData.fetchJson(f); for (const m of (d && d.members) || []) if (m && m.id) PL.push({ id: String(m.id), name: String(m.name || ""), al: tag }); } catch (e) {}
  }
  return PL;
}
async function showPics(n, ids) { for (const i of ids || []) { const k = n + ":" + i; if (IMG[k]) continue; IMG[k] = "…"; api("img", { n, i }).then((j) => { IMG[k] = j.img || ""; render(); }).catch(() => { IMG[k] = ""; }); } }
const picsHtml = (n, ids) => (ids && ids.length ? `<div class="mc-pics">${ids.map((i) => { const d = IMG[n + ":" + i]; return d && d !== "…" ? `<img src="${esc(d)}" alt="" data-zoom>` : `<span class="ph">🖼️</span>`; }).join("")}</div>` : "");
const thumbs = (box, key) => (box.imgs.length ? `<div class="mc-pics">${box.imgs.map((d, i) => `<span style="position:relative"><img src="${esc(d)}" alt="" style="max-height:84px"><button type="button" class="btn small" data-unpic="${key}:${i}" style="position:absolute;top:2px;inset-inline-end:2px">✕</button></span>`).join("")}</div>` : "");
function evText(e) {
  const [k, a, b] = e, E = t("ev"), f = (s, v) => Object.entries(v).reduce((x, [p, q]) => x.replaceAll("{" + p + "}", q), s);
  if (k === "st") return f(E.st, { a: t("st")[a] || a, b: t("st")[b] || b });
  if (k === "g") return f(E.g, { b: b ? t("yes") : t("no") });
  if (k === "cat") return f(E.cat, { a: catName(a), b: catName(b) });
  if (k === "warn") return b && b.sent ? f(E.warn1, { b: [b.at, b.ch].filter(Boolean).join(" · ") }) : E.warn0;
  if (k === "h") return f(E.h, { a: a || t("nobody"), b: b || t("nobody") });
  if (k === "what") return f(E.what, { a });
  if (k === "who") return f(E.who, { a, b });
  return "";
}
const dups = () => ((NEW.pid || NEW.name.trim()) ? CASES.filter((c) => c.st !== "closed" && sameWho(c, NEW.pid, NEW.name.trim())) : []);
const dupHtml = (dup) => (dup.length ? `<div class="mc-dup">${esc(t("dupH"))}${dup.map((c) => `<div style="margin-top:6px"><b>${code(c)}</b> · ${esc(t("st")[c.st])} · ${esc(c.h ? t("dupBy", { h: c.h.name }) : t("dupNo"))} <button type="button" class="btn small" data-open="${c.n}">${esc(t("dupOpen"))}</button></div>`).join("")}</div>` : "");
function hitsHtml() {
  const q = NEW.q.trim().toLowerCase(), hits = q.length >= 2 && PL ? PL.filter((p) => p.name.toLowerCase().includes(q) || p.id.includes(q)).slice(0, 8) : [];
  return hits.length ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${hits.map((p) => `<button type="button" class="btn small" data-pick="${esc(p.id)}">${esc(p.name)} · ${esc(p.id)} · ${esc(p.al)}</button>`).join("")}</div>` : "";
}
/* typing in the form only redraws these two small parts, so the box being typed in is never replaced */
function formParts() {
  const d = dups(); if ($("mc_hits")) $("mc_hits").innerHTML = hitsHtml(); if ($("mc_dupBox")) $("mc_dupBox").innerHTML = dupHtml(d);
  const b = $("mc_save"); if (b && !BUSY) b.textContent = d.length ? t("nSaveDup") : t("nSave");
}
function formHtml() {
  const dup = dups(), cats = Object.keys(T.en.cat);
  return `<div class="card mc-edit" id="mc_form"><h3 style="margin:0 0 8px">${esc(t("nH"))}</h3>
    <div class="mc-grid"><label style="grid-column:1/-1">${esc(t("nWho"))}<input class="inp" id="mc_q" value="${esc(NEW.q)}" placeholder="${esc(t("nPick"))}" autocomplete="off"></label></div>
    <div id="mc_hits">${hitsHtml()}</div>
    <div class="mc-grid"><label>${esc(t("nName"))}<input class="inp" id="mc_name" maxlength="60" value="${esc(NEW.name)}"></label>
      <label>${esc(t("nId"))}<input class="inp" id="mc_pid" inputmode="numeric" maxlength="12" value="${esc(NEW.pid)}"></label>
      <label>${esc(t("nAl"))}<input class="inp" id="mc_al" maxlength="12" value="${esc(NEW.al)}"></label>
      <label>${esc(t("nCat"))}<select class="inp" id="mc_cat">${cats.map((k) => `<option value="${k}"${NEW.cat === k ? " selected" : ""}>${esc(catName(k))}</option>`).join("")}<option value="+"${NEW.cat === "+" ? " selected" : ""}>${esc(t("catX"))}</option></select></label>
      ${NEW.cat === "+" ? `<label>${esc(t("catXp"))}<input class="inp" id="mc_catx" maxlength="40" value="${esc(NEW.catx)}"></label>` : ""}</div>
    <div id="mc_dupBox">${dupHtml(dup)}</div>
    <label style="display:grid;gap:4px;font-size:12.5px;color:var(--text-muted)">${esc(t("nWhat"))}<textarea class="inp" id="mc_what" rows="4" maxlength="3000" style="resize:vertical">${esc(NEW.what)}</textarea></label>
    <label style="display:flex;gap:6px;align-items:center;margin-top:8px;font-size:14px"><input type="checkbox" id="mc_g"${NEW.g ? " checked" : ""}> ${esc(t("nG"))}</label>
    <div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn small" data-addpic="new">${esc(t("nPics"))}</button><input type="file" accept="image/*" multiple hidden data-file="new"></div>
    ${thumbs(NEW, "new")}
    <div class="row" style="gap:8px;margin-top:10px"><button type="button" class="btn primary" id="mc_save"${BUSY ? " disabled" : ""}>${esc(BUSY ? t("saving") : dup.length ? t("nSaveDup") : t("nSave"))}</button><button type="button" class="btn" id="mc_cancel">${esc(t("cancel"))}</button></div>
    <div class="msg">${esc(MSG)}</div></div>`;
}
function detailHtml(c) {
  const key = "c" + c.n, shown = tx(c.what, key), hasTr = c.what && shown !== c.what.orig || ORIG.has(key);
  const own = ADMIN || (c.by && OFFICER.user && c.by.id === OFFICER.user.id), others = CASES.filter((x) => x.n !== c.n && sameWho(x, c.pid, c.name)).sort((a, b) => b.at - a.at);
  const cats = Object.keys(T.en.cat), custom = !cats.includes(c.cat), offs = officers();
  const log = (c.log || []).map((l, i) => { const k = key + ":" + i, body = l.t ? tx(l.t, k) : "";
    return l.ev ? `<div class="mc-line mc-ev"><div class="who">${esc(l.by && l.by.name || "")} · ${when(l.at)}</div><div>${l.ev.map((e) => esc(evText(e))).join("<br>")}</div></div>`
      : `<div class="mc-line"><div class="who">${esc(l.by && l.by.name || "")} · ${when(l.at)}${l.t && (body !== l.t.orig || ORIG.has(k)) ? ` · <a href="#" class="mc-orig" data-orig="${k}">${esc(ORIG.has(k) ? t("dTr") : t("dOrig"))}</a>` : ""}</div><div class="mc-text">${esc(body)}</div>${picsHtml(c.n, l.pics)}</div>`; }).join("");
  return `<div class="card mc-detail" id="mc_detail">
    <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${code(c)} · ${esc(c.name)}${c.pid ? " · " + esc(c.pid) : ""}${c.al ? " · [" + esc(c.al) + "]" : ""}</b><button type="button" class="btn small" data-open="${c.n}">${esc(t("close"))}</button></div>
    <div class="muted" style="margin:8px 0 2px">${esc(t("dWhat"))}${hasTr ? ` · <a href="#" class="mc-orig" data-orig="${key}">${esc(ORIG.has(key) ? t("dTr") : t("dOrig"))}</a>` : ""}${own && MAY && !EDITING ? ` · <a href="#" class="mc-edit" id="mc_edit">${esc(t("dEdit"))}</a>` : ""}</div>
    ${EDITING ? `<textarea class="inp" id="mc_etext" rows="4" maxlength="3000" style="resize:vertical">${esc(c.what.orig)}</textarea><div class="row" style="gap:8px;margin-top:6px"><button type="button" class="btn primary small" id="mc_esave">${esc(t("dSaveText"))}</button><button type="button" class="btn small" id="mc_ecancel">${esc(t("cancel"))}</button></div>` : `<div class="mc-text">${esc(shown)}</div>`}
    ${picsHtml(c.n, c.pics)}
    <div class="mc-grid mc-edit">
      <label>${esc(t("dSt"))}<select class="inp" id="mc_dst">${Object.keys(T.en.st).map((k) => `<option value="${k}"${c.st === k ? " selected" : ""}>${esc(t("st")[k])}</option>`).join("")}</select></label>
      <label>${esc(t("dH"))}<select class="inp" id="mc_dh"><option value="">${esc(t("fNoH"))}</option>${offs.map(([id, n]) => `<option value="${esc(id)}"${c.h && c.h.id === id ? " selected" : ""}>${esc(n)}</option>`).join("")}${c.h && !offs.some(([id]) => id === c.h.id) ? `<option value="${esc(c.h.id)}" selected>${esc(c.h.name)}</option>` : ""}</select></label>
      <label>${esc(t("dCat"))}<select class="inp" id="mc_dcat">${cats.map((k) => `<option value="${k}"${c.cat === k ? " selected" : ""}>${esc(catName(k))}</option>`).join("")}${custom ? `<option value="${esc(c.cat)}" selected>${esc(c.cat)}</option>` : ""}</select></label>
      <label style="display:flex;gap:6px;align-items:center;font-size:14px;color:var(--text)"><input type="checkbox" id="mc_dg"${c.g ? " checked" : ""}> ${esc(t("dG"))}</label>
      <label style="display:flex;gap:6px;align-items:center;font-size:14px;color:var(--text)"><input type="checkbox" id="mc_dw"${c.warn && c.warn.sent ? " checked" : ""}> ${esc(t("dW"))}</label>
      <label>${esc(t("dWd"))}<input class="inp" type="date" id="mc_dwd" value="${esc(c.warn && c.warn.at || "")}"></label>
      <label>${esc(t("dWc"))}<input class="inp" id="mc_dwc" maxlength="40" value="${esc(c.warn && c.warn.ch || "")}"></label>
    </div>
    <div class="row mc-edit" style="gap:8px;flex-wrap:wrap">${!(c.h && OFFICER.user && c.h.id === OFFICER.user.id) ? `<button type="button" class="btn" id="mc_me">${esc(t("dMe"))}</button>` : ""}${ADMIN ? `<button type="button" class="btn" id="mc_del">${esc(DELQ === c.n ? t("dDelQ") : t("dDel"))}</button>` : ""}</div>
    <div class="msg">${esc(MSG || (BUSY ? t("saving") : Date.now() - SAVED < 4000 ? t("saved") : ""))}</div>
    <div class="muted" style="margin-top:12px">${esc(t("dLog"))} · ${esc(c.by && c.by.name || "")} · ${when(c.at)}</div>
    <div class="mc-log">${log}</div>
    <div class="mc-edit"><textarea class="inp" id="mc_note" rows="2" maxlength="3000" placeholder="${esc(t("dNote"))}" style="resize:vertical">${esc(NOTE.text)}</textarea>
      ${thumbs(NOTE, "note")}
      <div class="row" style="gap:8px;margin-top:6px"><button type="button" class="btn primary small" id="mc_nadd"${BUSY ? " disabled" : ""}>${esc(t("dAdd"))}</button><button type="button" class="btn small" data-addpic="note">${esc(t("dPics"))}</button><input type="file" accept="image/*" multiple hidden data-file="note"></div></div>
    ${others.length ? `<div class="muted" style="margin-top:12px">${esc(t("dHist"))}</div><div class="mc-log">${others.map((x) => `<div class="mc-line"><a href="#" data-open="${x.n}"><b>${code(x)}</b></a> · ${day(x.at)} · ${esc(catName(x.cat))} · ${esc(nth(x))} · <span class="mc-pill ${x.st}">${esc(t("st")[x.st])}</span></div>`).join("")}</div>` : ""}
  </div>`;
}
function render() {
  const app = $("mc_app"); if (!app) return;
  const pg = $("pg-cases"); if (pg) pg.classList.toggle("view-only", LOADED && !MAY);
  if (ERR) { app.innerHTML = `<div class="card"><div class="msg">${esc(t("err", { e: ERR }))}</div><button type="button" class="btn" id="mc_retry" style="margin-top:8px">${esc(t("retry"))}</button></div>`; $("mc_retry").onclick = load; return; }
  if (!LOADED) { app.innerHTML = `<div class="card muted">${esc(t("load"))}</div>`; return; }
  const q = F.q.trim().toLowerCase();
  const rows = CASES.filter((c) => (!F.st || c.st === F.st) && (!F.h || (F.h === "-" ? !c.h : c.h && c.h.id === F.h)) && (!q || c.name.toLowerCase().includes(q) || (c.pid || "").includes(q) || code(c).toLowerCase().includes(q)))
    .sort((a, b) => (a.st === "closed") - (b.st === "closed") || b.at - a.at);
  const hs = new Map(); for (const c of CASES) if (c.h) hs.set(c.h.id, c.h.name);
  const C = t("cols"), keep = document.activeElement && document.activeElement.id, pos = keep && document.activeElement.selectionStart;
  const trKeep = $("mc_trtext") ? $("mc_trtext").value : "";
  app.innerHTML = `<div class="mc-stats"><span class="mc-stat">${esc(t("sCases"))}<b>${CASES.length}</b></span><span class="mc-stat">${esc(t("sOpen"))}<b>${CASES.filter((c) => c.st !== "closed").length}</b></span><span class="mc-stat">${esc(t("sWarn"))}<b>${CASES.filter((c) => c.warn && c.warn.sent).length}</b></span></div>
    <div class="row mc-edit" style="margin:4px 0 10px"><button type="button" class="btn primary" id="mc_new"${FORM ? " hidden" : ""}>${esc(t("add"))}</button></div>
    ${FORM ? formHtml() : ""}
    ${(() => { const oc = OPEN && CASES.find((c) => c.n === OPEN); return oc ? detailHtml(oc) : ""; })()}
    <div class="card" id="mc_tblCard"><div class="mc-filters" id="mc_filters">
      <select class="inp" id="mc_fst"><option value="">${esc(t("fAll"))}</option>${Object.keys(T.en.st).map((k) => `<option value="${k}"${F.st === k ? " selected" : ""}>${esc(t("st")[k])}</option>`).join("")}</select>
      <select class="inp" id="mc_fh"><option value="">${esc(t("fAllH"))}</option><option value="-"${F.h === "-" ? " selected" : ""}>${esc(t("fNoH"))}</option>${[...hs].map(([id, n]) => `<option value="${esc(id)}"${F.h === id ? " selected" : ""}>${esc(n)}</option>`).join("")}</select>
      <input class="inp" id="mc_fq" value="${esc(F.q)}" placeholder="${esc(t("fQ"))}"></div>
      ${!CASES.length ? `<div class="muted">${esc(t("none"))}</div>` : !rows.length ? `<div class="muted">${esc(t("noMatch"))}</div>` : `<div class="mc-wrap"><table class="mc-t" id="mc_tbl"><thead><tr>${C.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((c) => `
        <tr class="mc-row${c.st === "closed" ? " mc-closed" : ""}${OPEN === c.n ? " on" : ""}" data-open="${c.n}"><td><b>${code(c)}</b></td><td>${esc(c.name)}${c.pid ? `<div class="muted" style="font-size:12px">${esc(c.pid)}</div>` : ""}</td><td>${esc(catName(c.cat))}</td><td>${esc(nth(c))}</td><td>${esc(c.h ? c.h.name : "—")}</td>
          <td><span class="mc-pill ${c.st}">${esc(t("st")[c.st])}</span></td><td>${c.warn && c.warn.sent ? `<span class="mc-pill sent">${esc(t("wSent"))}</span><div class="muted" style="font-size:12px">${esc(c.warn.at || "")}</div>` : esc(t("wNot"))}</td>
          <td><div class="mc-what">${esc(tx(c.what, "c" + c.n))}</div></td><td>${esc(c.by && c.by.name || "")}</td><td style="white-space:nowrap">${day(c.at)}</td></tr>`).join("")}</tbody></table></div>`}
      ${trHtml()}
    </div>`;
  if (trKeep && $("mc_trtext")) $("mc_trtext").value = trKeep;
  if (keep && $(keep)) { const el = $(keep); el.focus(); try { if (pos != null && el.setSelectionRange) el.setSelectionRange(pos, pos); } catch (e) {} }
  const oc = OPEN && CASES.find((c) => c.n === OPEN); if (oc) showPics(oc.n, [...(oc.pics || []), ...(oc.log || []).flatMap((l) => l.pics || [])]);
}
/* the fields of an open case save by themselves when one is changed (Sherry 2026-12-25) */
function saveFields() {
  const c = CASES.find((x) => x.n === OPEN); if (!c || !$("mc_dst")) return;
  const sent = $("mc_dw").checked;
  const set = { st: $("mc_dst").value, h: $("mc_dh").value, cat: $("mc_dcat").value, g: $("mc_dg").checked, warn: sent ? { sent: true, at: $("mc_dwd").value, ch: $("mc_dwc").value } : null };
  run(async () => { const j = await api("upd", { n: c.n, set }); if (j.case) put(j.case); MSG = ""; SAVED = Date.now(); });
}
async function run(fn) { if (BUSY) return; BUSY = true; MSG = ""; render(); try { await fn(); } catch (e) { MSG = t("err", { e: e.message }); } BUSY = false; render(); }
function bind() {
  const app = $("mc_app");
  app.addEventListener("input", (e) => { const el = e.target, id = el.id;
    if (id === "mc_q") { NEW.q = el.value; players().then(() => { if (NEW.q === el.value) formParts(); }); }
    else if (id === "mc_name") { NEW.name = el.value; formParts(); } else if (id === "mc_pid") { NEW.pid = el.value.replace(/\D/g, ""); formParts(); } else if (id === "mc_al") NEW.al = el.value;
    else if (id === "mc_catx") NEW.catx = el.value; else if (id === "mc_what") NEW.what = el.value; else if (id === "mc_note") NOTE.text = el.value;
    else if (id === "mc_fq") { F.q = el.value; render(); } });
  app.addEventListener("change", (e) => { const el = e.target, id = el.id;
    if (id === "mc_cat") { NEW.cat = el.value; render(); } else if (id === "mc_g") NEW.g = el.checked;
    else if (id === "mc_trall") { TRALL = el.checked; render(); }
    else if (id === "mc_fst") { F.st = el.value; render(); } else if (id === "mc_fh") { F.h = el.value; render(); }
    else if (["mc_dst", "mc_dh", "mc_dcat", "mc_dg", "mc_dw", "mc_dwd", "mc_dwc"].includes(id)) saveFields();
    else if (el.dataset && el.dataset.file) { const box = el.dataset.file === "new" ? NEW : NOTE; takePics(box, [...el.files]); el.value = ""; } });
  app.addEventListener("click", (e) => {
    const el = e.target.closest("button, a, tr.mc-row, img[data-zoom]"); if (!el) return;
    if (el.matches("img[data-zoom]")) { const big = el.style.maxHeight === "none"; el.style.maxHeight = big ? "" : "none"; el.style.maxWidth = big ? "" : "100%"; return; }
    if (el.tagName === "A" && el.getAttribute("href") === "#") e.preventDefault();
    const d = el.dataset;
    if (d.orig) { ORIG.has(d.orig) ? ORIG.delete(d.orig) : ORIG.add(d.orig); return render(); }
    if (d.pick) { const p = (PL || []).find((x) => x.id === d.pick); if (p) { NEW.pid = p.id; NEW.name = p.name; NEW.al = p.al; NEW.q = ""; } return render(); }
    if (d.addpic) { const f = app.querySelector(`input[data-file="${d.addpic}"]`); if (f) f.click(); return; }
    if (d.unpic) { const [k, i] = d.unpic.split(":"); (k === "new" ? NEW : NOTE).imgs.splice(+i, 1); return render(); }
    if (d.open) { const n = +d.open; OPEN = OPEN === n && el.tagName !== "A" ? 0 : n; NOTE = { text: "", imgs: [] }; MSG = ""; EDITING = false; DELQ = 0; if (el.closest("#mc_form")) { FORM = false; } render(); const dc = $("mc_detail"); if (dc && dc.scrollIntoView) dc.scrollIntoView({ block: "start", behavior: "smooth" }); return; }
    const c = CASES.find((x) => x.n === OPEN);
    switch (el.id) {
      case "mc_trp": case "mc_trp2": TRP = !TRP; TRMSG = ""; return render();
      case "mc_trcopy": { const txt = trCopyText(); (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { TRMSG = t("copied"); render(); }).catch(() => { const el = $("mc_trtext"); if (el) { el.value = txt; el.select(); } }); return; }
      case "mc_truse": return void trUse();
      case "mc_new": FORM = true; MSG = ""; players(); return render();
      case "mc_cancel": FORM = false; NEW = NEW0(); MSG = ""; return render();
      case "mc_save": {
        const cat = NEW.cat === "+" ? NEW.catx.trim() : NEW.cat;
        if (!NEW.name.trim() || !NEW.what.trim()) { MSG = t("need"); return render(); }
        if (NEW.pid && !/^\d{5,12}$/.test(NEW.pid)) { MSG = t("badId"); return render(); }
        return run(async () => { const j = await api("add", { pid: NEW.pid, name: NEW.name.trim(), al: NEW.al.trim(), cat, g: NEW.g, what: NEW.what.trim(), imgs: NEW.imgs }); if (j.case) { put(j.case); OPEN = j.case.n; } FORM = false; NEW = NEW0(); });
      }
      case "mc_me": if (!c) return; return run(async () => { const j = await api("upd", { n: c.n, set: { h: "me" } }); if (j.case) put(j.case); });
      case "mc_nadd": if (!c) return; if (!NOTE.text.trim() && !NOTE.imgs.length) return; return run(async () => { const j = await api("note", { n: c.n, text: NOTE.text.trim(), imgs: NOTE.imgs }); if (j.case) put(j.case); NOTE = { text: "", imgs: [] }; });
      case "mc_edit": EDITING = true; return render();
      case "mc_ecancel": EDITING = false; return render();
      case "mc_esave": if (!c) return; { const v = $("mc_etext").value.trim(); if (!v) return; return run(async () => { const j = await api("upd", { n: c.n, set: { what: v } }); if (j.case) put(j.case); EDITING = false; }); }
      case "mc_del": if (!c) return; if (DELQ !== c.n) { DELQ = c.n; return render(); } return run(async () => { await api("del", { n: c.n }); CASES = CASES.filter((x) => x.n !== c.n); OPEN = 0; DELQ = 0; });
    }
  });
  $("mc_reload").onclick = load;
}
function applyTexts() {
  const a = $("casesTab"); if (a) a.textContent = t("tab");
  if ($("mc_title")) $("mc_title").textContent = t("title"); if ($("mc_sub")) $("mc_sub").textContent = t("sub");
}
function init() { lang = OFFICER.lang || "en"; applyTexts(); bind(); return load(); }
function setLang(l) { lang = l; applyTexts(); if ($("mc_app") && $("mc_app").innerHTML) render(); }
OFFICER_PAGES.cases = { init, applyTexts, setLang, onShow: () => { if (LOADED && !FORM && !OPEN && !BUSY) load(); } };
document.addEventListener("DOMContentLoaded", () => { try { lang = (typeof OFFICER !== "undefined" && OFFICER.lang) || lang; applyTexts(); } catch (e) {} });
})();
