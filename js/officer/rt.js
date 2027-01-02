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
  en: { mt: "Minute timer", mtOpen: "🔁 Minute timer", every: "Every (s)", hold: "Hold (s)", start: "Start", stop: "Stop / reset", next: "next in", holding: "hold", opa: "See-through", pop: "Keep on top of other windows (computer)", popV: "Small floating picture (Safari on a Mac: it only shows the countdown — press Start first; nothing in it can be pressed)", snd: "Sound", drag: "Drag to move",
    t: "Rally timing", d2: "Double rally", d3: "Triple rally", c1: "Counter-rally", c2: "Counter double rally",
    rally: "Rally time (min)", who: "Rally captain", march: "March (s)", after: "Lands after (s)", aHintD: "Lands after: 0 = lands first. Type 1 for a rally that should land 1 second later.",
    aHintC: "Lands after: how many seconds after their rally ours should land.", eM: "Their march (s)",
    first: "starts the rally first", when: "starts when {a}'s rally countdown shows", same: "starts together with {a}", theirs: "starts when their rally countdown shows",
    cant: "Cannot be done: started together with theirs it lands {n} s after them.", land0: "All land in the same second.", landN: "{a} lands {n} s later.",
    need: "Fill in every march time.", needE: "Fill in their march time and ours.", note: "Same rally time for everyone. The countdown is the one shown on the rally in the game.",
    copy: "Copy for the game chat", copied: "Copied", keep: "Names and times stay on this device.", close: "Close", tip: "Rally timing", bk: "Saved march times", bkAll: "All targets", bkU: "Ours", bkE: "Theirs", bkC: "Counter-rally", bkRowsOn: "☰ One name per line", bkRowsOff: "▦ Fold into chips", bkRowsHint: "Write each time and press Enter — it is saved at once, under the target: {a}.", bkN: "Name", bkG: "Target (Castle, North Turret…)", bkAdd: "＋ Add", bkSave: "💾 Save the rows below under this target", bkEdit: "✏️ Remove…", bkDone: "Done", bkNone: "Nothing saved yet. Add a name, a target and the march time — after that one tap fills a row.", bkHint: "Tap one of ours to fill the next row. Tap one of theirs for their march time (the window turns to a counter-rally). A name without a time (＋): tap it to write the time. To add names only, leave the time empty — several with commas.", bkDelHint: "Tap a time to remove it.", bkBad: "A name and a march time are needed (42 or 1:05).", bkBadRows: "No row with a name and a march time to save.", eN: "Their captain", bkShared: "shared by all officers", bkLocal: "on this device only", bkMove: "⬆️ Move this device's {n} into the shared list", bkErr: "It could not be saved for everyone", bkClear: "🧹 Clear everything", bkClearT: "🧹 Clear everyone for {a}", bkClearQ: "Really clear? Press again" },
  zh: { mt: "每分鐘計時器", mtOpen: "🔁 每分鐘計時器", every: "每幾秒", hold: "停留（秒）", start: "開始", stop: "停止／歸零", next: "下一次", holding: "停留", opa: "透明度", pop: "固定在其他視窗上面（電腦）", popV: "小浮動畫面（Mac 的 Safari：只會顯示倒數，先按開始；裡面不能按任何東西）", snd: "聲音", drag: "拖曳移動",
    t: "集結時間計算", d2: "雙集結", d3: "三集結", c1: "反集結", c2: "反雙集結",
    rally: "集結時間（分鐘）", who: "隊長", march: "行軍（秒）", after: "晚幾秒打到", aHintD: "晚幾秒打到：0 = 最先打到。要晚 1 秒打到的那一團填 1。",
    aHintC: "晚幾秒打到：我們要比對方的集結晚幾秒打到。", eM: "對方行軍（秒）",
    first: "先開集結", when: "在 {a} 的集結倒數到這個時間時開集結", same: "跟 {a} 同時開集結", theirs: "在對方的集結倒數到這個時間時開集結",
    cant: "做不到：就算跟對方同時開，也會比對方晚 {n} 秒打到。", land0: "全部同一秒打到。", landN: "{a} 晚 {n} 秒打到。",
    need: "請把每個人的行軍時間都填上。", needE: "請填對方和我們的行軍時間。", note: "大家的集結時間要一樣。倒數就是遊戲裡集結上顯示的那個倒數。",
    copy: "複製給遊戲聊天", copied: "已複製", keep: "名字和時間只留在這台裝置上。", close: "關閉", tip: "集結時間計算", bk: "記住的行軍時間", bkAll: "全部目標", bkU: "我方", bkE: "對方", bkC: "反集結", bkRowsOn: "☰ 一行一個名字", bkRowsOff: "▦ 收成小標籤", bkRowsHint: "在每一行填時間後按 Enter，馬上存；存到目標：{a}。", bkN: "名字", bkG: "目標（王城、北砲台…）", bkAdd: "＋ 加入", bkSave: "💾 把下面幾列存到這個目標", bkEdit: "✏️ 刪除…", bkDone: "完成", bkNone: "還沒有記錄。加入名字、目標和行軍時間，之後點一下就能填入一列。", bkHint: "點我方的人會填入下一列。點對方的人會變成對方的行軍時間（視窗會切成反集結）。 還沒有時間的名字（＋）：點它就能補時間。只想先加名字，時間留空就好，多個用逗號分開。", bkDelHint: "點一個時間就刪掉它。", bkBad: "需要名字和行軍時間（42 或 1:05）。", bkBadRows: "下面沒有同時有名字和行軍時間的列可以存。", eN: "對方隊長", bkShared: "幹部共用", bkLocal: "只在這台裝置", bkMove: "⬆️ 把這台裝置的 {n} 人搬到共用名單", bkErr: "沒有存到共用名單", bkClear: "🧹 全部清空", bkClearT: "🧹 清空「{a}」的所有人", bkClearQ: "確定清空？再按一次" },
  pt: { mt: "Timer de minuto", mtOpen: "🔁 Timer de minuto", every: "A cada (s)", hold: "Segurar (s)", start: "Iniciar", stop: "Parar / zerar", next: "próximo em", holding: "segurar", opa: "Transparência", pop: "Manter por cima das outras janelas (computador)", popV: "Imagem flutuante pequena (Safari no Mac: só mostra a contagem — aperte Iniciar antes; nada nela pode ser tocado)", snd: "Som", drag: "Arraste para mover",
    t: "Tempo dos rallies", d2: "Rally duplo", d3: "Rally triplo", c1: "Contra-rally", c2: "Contra-rally duplo",
    rally: "Tempo de rally (min)", who: "Capitão do Rally", march: "Marcha (s)", after: "Chega depois (s)", aHintD: "Chega depois: 0 = chega primeiro. Digite 1 no rally que deve chegar 1 segundo depois.",
    aHintC: "Chega depois: quantos segundos depois do rally deles o nosso deve chegar.", eM: "Marcha deles (s)",
    first: "abre o rally primeiro", when: "abre quando a contagem do rally de {a} mostrar", same: "abre junto com {a}", theirs: "abre quando a contagem do rally deles mostrar",
    cant: "Não dá: mesmo abrindo junto com o deles, chega {n} s depois.", land0: "Todos chegam no mesmo segundo.", landN: "{a} chega {n} s depois.",
    need: "Preencha todos os tempos de marcha.", needE: "Preencha a marcha deles e a nossa.", note: "O mesmo tempo de rally para todos. A contagem é a que aparece no rally dentro do jogo.",
    copy: "Copiar para o chat do jogo", copied: "Copiado", keep: "Nomes e tempos ficam só neste aparelho.", close: "Fechar", tip: "Tempo dos rallies", bk: "Tempos de marcha guardados", bkAll: "Todos os alvos", bkU: "Nossos", bkE: "Deles", bkC: "Contra-rally", bkRowsOn: "☰ Um nome por linha", bkRowsOff: "▦ Recolher em etiquetas", bkRowsHint: "Escreva cada tempo e aperte Enter — salva na hora, no alvo: {a}.", bkN: "Nome", bkG: "Alvo (Castelo, Torre Norte…)", bkAdd: "＋ Adicionar", bkSave: "💾 Guardar as linhas abaixo neste alvo", bkEdit: "✏️ Remover…", bkDone: "Pronto", bkNone: "Nada guardado ainda. Adicione um nome, um alvo e o tempo de marcha — depois um toque preenche uma linha.", bkHint: "Toque num dos nossos para preencher a próxima linha. Toque num deles para o tempo de marcha deles (a janela muda para contra-rally). Nome sem tempo (＋): toque para escrever o tempo. Para adicionar só nomes, deixe o tempo vazio — vários com vírgulas.", bkDelHint: "Toque num tempo para removê-lo.", bkBad: "É preciso um nome e um tempo de marcha (42 ou 1:05).", bkBadRows: "Nenhuma linha com nome e tempo de marcha para guardar.", eN: "Capitão deles", bkShared: "partilhado por todos os oficiais", bkLocal: "só neste aparelho", bkMove: "⬆️ Mover os {n} deste aparelho para a lista partilhada", bkErr: "Não foi possível guardar para todos", bkClear: "🧹 Apagar tudo", bkClearT: "🧹 Apagar todos de {a}", bkClearQ: "Apagar mesmo? Aperte de novo" },
  ar: { mt: "مؤقّت الدقيقة", mtOpen: "🔁 مؤقّت الدقيقة", every: "كل (ث)", hold: "انتظار (ث)", start: "ابدأ", stop: "إيقاف / تصفير", next: "التالي بعد", holding: "انتظار", opa: "الشفافية", pop: "إبقاؤه فوق النوافذ الأخرى (الكمبيوتر)", popV: "صورة صغيرة عائمة (Safari على Mac: تعرض العدّ فقط — اضغط ابدأ أولاً؛ لا يمكن الضغط على شيء داخلها)", snd: "الصوت", drag: "اسحب للتحريك",
    t: "توقيت الحشود", d2: "حشد مزدوج", d3: "حشد ثلاثي", c1: "حشد مضاد", c2: "حشد مضاد مزدوج",
    rally: "مدة الحشد (دقيقة)", who: "قائد الحشد", march: "الزحف (ث)", after: "يصل بعد (ث)", aHintD: "يصل بعد: 0 = يصل أولًا. اكتب 1 للحشد الذي يجب أن يصل بعد ثانية واحدة.",
    aHintC: "يصل بعد: بكم ثانية يجب أن يصل حشدنا بعد حشدهم.", eM: "زحفهم (ث)",
    first: "يبدأ الحشد أولًا", when: "يبدأ عندما يُظهر عدّاد حشد {a}", same: "يبدأ مع {a} في اللحظة نفسها", theirs: "يبدأ عندما يُظهر عدّاد حشدهم",
    cant: "غير ممكن: حتى لو بدأ مع حشدهم سيصل بعدهم بـ {n} ث.", land0: "الجميع يصل في الثانية نفسها.", landN: "{a} يصل بعد {n} ث.",
    need: "أدخل كل أوقات الزحف.", needE: "أدخل زحفهم وزحفنا.", note: "مدة الحشد نفسها للجميع. العدّاد هو الظاهر على الحشد داخل اللعبة.",
    copy: "نسخ لدردشة اللعبة", copied: "تم النسخ", keep: "الأسماء والأوقات تبقى على هذا الجهاز فقط.", close: "إغلاق", tip: "توقيت الحشود", bk: "أوقات المسير المحفوظة", bkAll: "كل الأهداف", bkU: "لنا", bkE: "لهم", bkC: "الحشد المضاد", bkRowsOn: "☰ اسم في كل سطر", bkRowsOff: "▦ طيّ إلى بطاقات", bkRowsHint: "اكتب كل وقت واضغط Enter — يُحفظ فورًا، للهدف: {a}.", bkN: "الاسم", bkG: "الهدف (القلعة، البرج الشمالي…)", bkAdd: "＋ إضافة", bkSave: "💾 احفظ الصفوف أدناه تحت هذا الهدف", bkEdit: "✏️ حذف…", bkDone: "تم", bkNone: "لا شيء محفوظ بعد. أضف اسماً وهدفاً ووقت المسير — بعدها ضغطة واحدة تملأ صفاً.", bkHint: "اضغط أحد لاعبينا لملء الصف التالي. اضغط أحد لاعبيهم ليصبح وقت مسيرهم (تتحول النافذة إلى حشد مضاد). اسم بلا وقت (＋): اضغط عليه لكتابة الوقت. لإضافة أسماء فقط اترك الوقت فارغًا — عدة أسماء بفواصل.", bkDelHint: "اضغط وقتاً لحذفه.", bkBad: "مطلوب اسم ووقت مسير (42 أو 1:05).", bkBadRows: "لا يوجد صف فيه اسم ووقت مسير للحفظ.", eN: "قائدهم", bkShared: "مشتركة بين جميع الضباط", bkLocal: "على هذا الجهاز فقط", bkMove: "⬆️ انقل {n} من هذا الجهاز إلى القائمة المشتركة", bkErr: "تعذّر الحفظ للجميع", bkClear: "🧹 مسح الكل", bkClearT: "🧹 مسح الجميع في {a}", bkClearQ: "مسح فعلاً؟ اضغط مرة أخرى" },
  ko: { mt: "1분 타이머", mtOpen: "🔁 1분 타이머", every: "주기 (초)", hold: "대기 (초)", start: "시작", stop: "정지 / 초기화", next: "다음까지", holding: "대기", opa: "투명도", pop: "다른 창 위에 고정 (컴퓨터)", popV: "작은 떠 있는 화면 (Mac의 Safari: 카운트다운만 보여요 — 먼저 시작을 누르세요; 안에서는 아무것도 누를 수 없어요)", snd: "소리", drag: "끌어서 이동",
    t: "집결 시간 계산", d2: "2중 집결", d3: "3중 집결", c1: "반격 집결", c2: "2중 반격 집결",
    rally: "집결 시간 (분)", who: "대장", march: "행군 (초)", after: "늦게 도착 (초)", aHintD: "늦게 도착: 0 = 가장 먼저 도착. 1초 늦게 도착할 집결에는 1을 입력하세요.",
    aHintC: "늦게 도착: 상대 집결보다 몇 초 뒤에 도착할지.", eM: "상대 행군 (초)",
    first: "먼저 집결을 엽니다", when: "{a}의 집결 카운트다운이 이 시간일 때 엽니다", same: "{a}와 동시에 엽니다", theirs: "상대 집결 카운트다운이 이 시간일 때 엽니다",
    cant: "불가능: 상대와 동시에 열어도 {n}초 늦게 도착합니다.", land0: "모두 같은 초에 도착합니다.", landN: "{a}: {n}초 늦게 도착.",
    need: "행군 시간을 모두 입력하세요.", needE: "상대와 우리의 행군 시간을 입력하세요.", note: "모두 같은 집결 시간이어야 합니다. 카운트다운은 게임 집결 화면에 보이는 것입니다.",
    copy: "게임 채팅용 복사", copied: "복사됨", keep: "이름과 시간은 이 기기에만 저장됩니다.", close: "닫기", tip: "집결 시간 계산", bk: "저장한 행군 시간", bkAll: "모든 목표", bkU: "우리", bkE: "상대", bkC: "카운터 집결", bkRowsOn: "☰ 한 줄에 한 명", bkRowsOff: "▦ 칩으로 접기", bkRowsHint: "시간을 적고 Enter — 바로 저장돼요. 목표: {a}.", bkN: "이름", bkG: "목표 (성, 북쪽 포탑…)", bkAdd: "＋ 추가", bkSave: "💾 아래 줄을 이 목표로 저장", bkEdit: "✏️ 삭제…", bkDone: "완료", bkNone: "아직 저장된 것이 없어요. 이름, 목표, 행군 시간을 추가하면 한 번 눌러 줄을 채울 수 있어요.", bkHint: "우리 사람을 누르면 다음 줄이 채워져요. 상대를 누르면 상대 행군 시간이 돼요(창이 반격 집결로 바뀌어요). 시간이 없는 이름(＋): 누르면 시간을 적을 수 있어요. 이름만 추가하려면 시간을 비워 두세요 — 여러 명은 쉼표로.", bkDelHint: "시간을 누르면 삭제돼요.", bkBad: "이름과 행군 시간이 필요해요 (42 또는 1:05).", bkBadRows: "이름과 행군 시간이 있는 줄이 없어요.", eN: "상대 집결장", bkShared: "모든 임원 공유", bkLocal: "이 기기에만", bkMove: "⬆️ 이 기기의 {n}명을 공유 목록으로 옮기기", bkErr: "모두를 위한 저장에 실패했어요", bkClear: "🧹 모두 지우기", bkClearT: "🧹 {a}의 모든 사람 지우기", bkClearQ: "정말 지울까요? 한 번 더 눌러요" } };
const t = (k, v) => { let s = (T[lang] || T.en)[k] ?? T.en[k]; for (const a in (v || {})) s = s.replace("{" + a + "}", v[a]); return s; };
const MODES = { d2: 2, d3: 3, c1: 1, c2: 2 }, KEY = "nxs-rt-v2";
let S = { mode: "d2", rally: 5, rows: [], eM: "", eN: "", book: [], bt: "", bkOpen: 1, fill: 0 };
/* 📒 saved march times (Sherry 2026-12-31: "the rally timer has to remember who is how many seconds, ours and the opponent's, so we can quickly pick
   who goes with whom" — one person can have several targets; kept on this device only). S.book = [{ n: name, e: 1 for theirs, t: [[target, "42"]] }].
   Pick a target, then tap a name: one of ours fills the next row, one of theirs becomes "their march" (and the window turns to a counter-rally). */
const bkSd = (e) => (e === 2 ? 2 : e ? 1 : 0);   // 0 ours · 1 theirs · 2 our counter-rally captains (2027-01-02: three lists; a name may be there before its time)
let BK = { n: "", g: "", s: "", e: 0 }, bkEdit = false, bkMsg = "", bkAsk = false;
/* 2027-01-01 (Sherry: "make it shared", so the Discord bot can call the times up too): the list lives on the Worker (/rtbook, kv "rt-book") for every
   officer on the 👥 table — SH holds it once it has been read. Without a login or a connection the window keeps working with the device's own
   list (S.book), and "⬆️" moves what a device still holds into the shared one. */
let SH = null, shBusy = false;
const bkList = () => (SH || (Array.isArray(S.book) ? S.book : []));
async function shApi(op, extra) {
  if (typeof AUTH_API === "undefined" || typeof OFFICER === "undefined" || !OFFICER.me || !OFFICER.me()) throw new Error("login");
  const r = await fetch(AUTH_API + "/rtbook", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), op, ...(extra || {}) }), cache: "no-store" });
  const j = await r.json().catch(() => ({ error: "network" })); if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if (!r.ok || j.error) throw new Error(j.error || "HTTP " + r.status); SH = Array.isArray(j.list) ? j.list : []; return j;
}
// while a time is being typed in the one-name-per-line list the window is not redrawn (the cursor would jump out of the field)
const bkTyping = () => { const a = document.activeElement; return !!(dlg && a && dlg.contains(a) && a.dataset && a.dataset.r != null); };
function shLoad() { if (shBusy) return; shBusy = true; shApi("get").then(() => { shBusy = false; if (dlg && dlg.open && !bkTyping()) draw(); }, () => { shBusy = false; }); }
function shDo(op, extra) { shApi(op, extra).then(() => { bkMsg = ""; if (dlg && dlg.open && !bkTyping()) draw(); }, (e) => { bkMsg = t("bkErr") + " (" + e.message + ")"; SH = null; shLoad(); if (dlg && dlg.open) draw(); }); }
const bkSame = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
function bkPut(name, enemy, target, sec) {   // one time for one person and target; the same target again replaces it
  name = String(name || "").trim().slice(0, 30); target = String(target || "").trim().slice(0, 24); sec = String(sec || "").trim(); if (!name || isNaN(secs(sec))) return false;
  if (!SH && !Array.isArray(S.book)) S.book = []; const B = bkList(); const sd = bkSd(enemy); let p = B.find((x) => bkSame(x.n, name) && bkSd(x.e) === sd); if (!p) { if (B.length >= 150) return false; p = { n: name, e: sd, t: [] }; B.push(p); }
  const i = p.t.findIndex((x) => bkSame(x[0], target)); if (i >= 0) p.t[i] = [target, sec]; else { if (p.t.length >= 12) return false; p.t.push([target, sec]); }
  if (SH) shDo("put", { n: name, e: sd, g: target, s: sec });   // shown at once, saved for everyone behind it
  return true;
}
function bkNames(text, side) {   // names first, times later ("Uigu, BOO, Laylay"): how many were new
  if (!SH && !Array.isArray(S.book)) S.book = []; const B = bkList(), sd = bkSd(side), add = [];
  for (const raw of String(text || "").split(/[,;\n，、]+/)) { const n = raw.trim().slice(0, 30); if (!n || B.length >= 150 || B.some((x) => bkSame(x.n, n) && bkSd(x.e) === sd)) continue; B.push({ n, e: sd, t: [] }); add.push(n); }
  if (SH && add.length) shDo("names", { e: sd, names: add });
  return add.length;
}
const bkTargets = () => { const out = []; for (const p of bkList()) for (const x of p.t || []) if (x[0] && !out.some((y) => bkSame(y, x[0]))) out.push(x[0]); return out; };
function bkHtml() {
  const book = bkList(), mine = SH && Array.isArray(S.book) ? S.book.length : 0, tg = bkTargets(), cur = tg.find((x) => bkSame(x, S.bt)) || "";
  const chips = (enemy) => { const L = []; book.forEach((p, pi) => { if (bkSd(p.e) !== enemy) return;
      if (!(p.t || []).length) { L.push(`<button type="button" class="rt-chip${enemy === 1 ? " en" : ""}" style="opacity:.7;border-style:dashed" data-a="${bkEdit ? "bdel" : "bname"}" data-p="${pi}" data-t="-1"><b dir="auto">${esc(p.n)}</b> <i>${bkEdit ? "✕" : "＋"}</i></button>`); return; }
      (p.t || []).forEach((x, ti) => { if (cur && !bkSame(x[0], cur)) return; const s = secs(x[1]);
      L.push(`<button type="button" class="rt-chip${enemy === 1 ? " en" : ""}" data-a="${bkEdit ? "bdel" : "buse"}" data-p="${pi}" data-t="${ti}"><b dir="auto">${esc(p.n)}</b>${cur || !x[0] ? "" : ` <span dir="auto">${esc(x[0])}</span>`} <i dir="ltr">${isNaN(s) ? esc(x[1]) : dur(s)}</i>${bkEdit ? " ✕" : ""}</button>`); }); }); return L.join(""); };
  /* ☰ one name per line (Sherry 2027-01-02: "讓他一行一行列出來 要收的時候再收起來 這樣我比較好輸入時間"): every name with its own time field for the target
     picked above (or typed in the add row); Enter saves and goes to the next line. ▦ folds the list back into chips. On unless folded. */
  const rowsOn = S.bkRows !== 0, tgt = cur || String(BK.g || "").trim().slice(0, 24);
  const lines = (side) => book.map((p, pi) => { if (bkSd(p.e) !== side) return ""; let ti = (p.t || []).findIndex((x) => bkSame(x[0], tgt)); if (ti < 0 && !tgt && (p.t || []).length === 1) ti = 0; const x = ti >= 0 ? p.t[ti] : null, use = x && !bkEdit;
    return `<div class="rt-bkr"><button type="button" class="rt-chip${side === 1 ? " en" : ""}" data-a="${bkEdit ? "bdel" : use ? "buse" : "bname"}" data-p="${pi}" data-t="${bkEdit ? -1 : ti}"><b dir="auto">${esc(p.n)}</b>${bkEdit ? " ✕" : ""}</button><input data-r="${side}" data-n="${esc(p.n)}" ${x ? `data-g="${esc(x[0])}"` : ""} value="${esc(x ? x[1] : "")}" placeholder="42" inputmode="numeric" autocomplete="off" dir="ltr">${(p.t || []).length > 1 || (x && x[0] && !tgt) ? `<span dir="auto">${esc((p.t || []).filter((y) => y !== x).map((y) => (y[0] ? y[0] + " " : "") + y[1]).join(" · ") || x[0])}</span>` : "<span></span>"}</div>`; }).join("");
  const u = rowsOn ? lines(0) : chips(0), c = rowsOn ? lines(2) : chips(2), e = rowsOn ? lines(1) : chips(1), wrap = rowsOn ? "rt-bkl rt-bkc" : "rt-bkl";
  return `<div class="rt-bk"><button type="button" class="rt-bkh" data-a="bk">${S.bkOpen ? "▾" : "▸"} 📒 ${esc(t("bk"))}${book.length ? ` <span>(${book.length})</span>` : ""} <span>· ${esc(t(SH ? "bkShared" : "bkLocal"))}</span></button>${!S.bkOpen ? "" : `
    ${tg.length ? `<div class="rt-bkt"><button type="button" class="btn small${cur ? "" : " on"}" data-a="bt" data-v="">${esc(t("bkAll"))}</button>${tg.map((x) => `<button type="button" class="btn small${bkSame(x, cur) ? " on" : ""}" data-a="bt" data-v="${esc(x)}" dir="auto">${esc(x)}</button>`).join("")}</div>` : ""}
    ${book.length ? `${u ? `<div class="${wrap}"><span>${esc(t("bkU"))}</span>${u}</div>` : ""}${c ? `<div class="${wrap}"><span>${esc(t("bkC"))}</span>${c}</div>` : ""}${e ? `<div class="${wrap}"><span>${esc(t("bkE"))}</span>${e}</div>` : ""}<div class="rt-note" style="margin:4px 0 0">${esc(bkEdit ? t("bkDelHint") : rowsOn ? t("bkRowsHint", { a: tgt || "—" }) : t("bkHint"))}</div>` : `<div class="rt-note" style="margin:4px 0 0">${esc(t("bkNone"))}</div>`}
    <div class="rt-bka"><input data-b="n" value="${esc(BK.n)}" placeholder="${esc(t("bkN"))}" autocomplete="off" dir="auto"><input data-b="g" value="${esc(BK.g)}" placeholder="${esc(t("bkG"))}" autocomplete="off" dir="auto" list="rtBkT"><input data-b="s" value="${esc(BK.s)}" placeholder="42" inputmode="numeric" autocomplete="off"><datalist id="rtBkT">${tg.map((x) => `<option value="${esc(x)}">`).join("")}</datalist>
      <button type="button" class="btn small${BK.e ? " on" : ""}" data-a="bside">${esc(t(BK.e === 2 ? "bkC" : BK.e ? "bkE" : "bkU"))}</button><button type="button" class="btn small" data-a="badd">${esc(t("bkAdd"))}</button></div>
    <div class="rt-bka">${mine ? `<button type="button" class="btn small" data-a="bmove">${esc(t("bkMove", { n: mine }))}</button>` : ""}${book.length ? `<button type="button" class="btn small" data-a="brows">${esc(t(rowsOn ? "bkRowsOff" : "bkRowsOn"))}</button>` : ""}<button type="button" class="btn small" data-a="bsave">${esc(t("bkSave"))}</button>${book.length ? `<button type="button" class="btn small${bkEdit ? " on" : ""}" data-a="bedit">${esc(t(bkEdit ? "bkDone" : "bkEdit"))}</button>` : ""}${bkEdit && book.length ? `<button type="button" class="btn small" data-a="bclear">${esc(t(bkAsk ? "bkClearQ" : cur ? "bkClearT" : "bkClear", { a: cur }))}</button>` : ""}</div>${bkMsg ? `<div class="rt-err" style="margin-top:4px">${esc(bkMsg)}</div>` : ""}`}</div>`;
}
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
const CSS = `#rtDlg .rt-bk{margin:8px 0;padding:6px 8px;border:1px dashed var(--line,rgba(127,127,127,.45));border-radius:10px}#rtDlg .rt-bkh{border:0;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer;padding:2px 0}#rtDlg .rt-bkh span{font-weight:400;opacity:.7}
#rtDlg .rt-bkt,#rtDlg .rt-bkl,#rtDlg .rt-bka{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px}#rtDlg .rt-bkl>span{font-size:12px;opacity:.75;min-width:38px}
#rtDlg .rt-chip{border:1px solid var(--line,rgba(127,127,127,.45));background:transparent;color:inherit;font:inherit;font-size:13px;border-radius:999px;padding:4px 10px;cursor:pointer}#rtDlg .rt-chip:hover{border-color:var(--accent,#b3541e)}#rtDlg .rt-chip.en{border-style:dashed}#rtDlg .rt-chip i{font-style:normal;font-variant-numeric:tabular-nums;opacity:.85}#rtDlg .rt-chip span{opacity:.7;font-size:12px}
#rtDlg .rt-bka input{font:inherit;font-size:15px;height:32px;padding:0 6px;border:1px solid var(--line,rgba(127,127,127,.45));border-radius:8px;background:transparent;color:inherit;min-width:0;flex:1 1 90px}#rtDlg .rt-bka input[data-b="s"]{flex:0 0 64px}#rtDlg .rt-bkc{display:block}#rtDlg .rt-bkc>span{display:block;margin-bottom:2px}#rtDlg .rt-bkr{display:grid;grid-template-columns:minmax(0,1fr) 72px minmax(0,1fr);gap:6px;align-items:center;margin:3px 0}#rtDlg .rt-bkr .rt-chip{justify-self:start;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#rtDlg .rt-bkr input{font:inherit;font-size:15px;height:30px;padding:0 6px;border:1px solid var(--line,rgba(127,127,127,.45));border-radius:8px;background:transparent;color:inherit;min-width:0;width:100%;box-sizing:border-box}#rtDlg .rt-bkr>span{font-size:12px;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#rtDlg{position:fixed;margin:0;z-index:2147482000;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.35);width:min(94vw,520px);max-height:92vh;padding:14px;border:1px solid var(--line,rgba(127,127,127,.35));border-radius:14px;background:var(--panel,#fff);background:color-mix(in srgb,var(--panel,#fff) calc(var(--rt-a,100)*1%),transparent);color:inherit;box-sizing:border-box}
#rtDlg.pip{position:static;width:auto;max-height:none;min-height:100vh;border:0;border-radius:0;box-shadow:none;background:var(--panel,#fff)}#rtDlg.pip .rt-opa{display:none}#rtDlg.pip .rt-h{cursor:default}
#rtDlg h2{margin:0;font-size:18px}#rtDlg .rt-opa{display:flex;flex-direction:row;align-items:center;gap:8px;font-size:12.5px;margin-top:8px}#rtDlg .rt-opa input{flex:1;height:24px;padding:0;border:0}#rtDlg .rt-h{cursor:move;user-select:none;-webkit-user-select:none;touch-action:none;display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}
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
  /* the window is not modal (2026-12-31: "he still cannot drag it"): drag it by its top row, the page behind stays usable; position and see-through are kept on the device */
  let dr = null;
  dlg.addEventListener("pointerdown", (e) => { const h = e.target.closest(".rt-h"); if (!h || rpip || e.target.closest("button,input")) return; dr = { x: e.clientX - S.x, y: e.clientY - S.y }; dlg.setPointerCapture(e.pointerId); });
  dlg.addEventListener("pointermove", (e) => { if (!dr) return; S.x = e.clientX - dr.x; S.y = e.clientY - dr.y; place(); });
  const up = () => { if (dr) { dr = null; save(); } }; dlg.addEventListener("pointerup", up); dlg.addEventListener("pointercancel", up);
  addEventListener("resize", () => { if (dlg.open) place(); });
  dlg.addEventListener("change", (e) => { const el = e.target; if (!el.dataset || el.dataset.r == null) return; const v = el.value.trim(); if (!v) return;
    const g = el.dataset.g != null ? el.dataset.g : bkTargets().find((x) => bkSame(x, S.bt)) || String(BK.g || "").trim();   // a time that is there keeps its target; a new one goes under the target picked or typed above (read now: it may have been typed after the list was drawn)
    if (bkPut(el.dataset.n, +el.dataset.r, g, v)) { el.style.borderColor = ""; save(); } else el.style.borderColor = "#e5484d"; });
  dlg.addEventListener("keydown", (e) => { const el = e.target; if (e.key !== "Enter" || !el.dataset || el.dataset.r == null) return; e.preventDefault(); const all = [...dlg.querySelectorAll("input[data-r]")], nx = all[all.indexOf(el) + 1]; if (nx) { nx.focus(); nx.select(); } else el.blur(); });
  dlg.addEventListener("focusout", (e) => { const el = e.target; if (el.dataset && el.dataset.r != null) setTimeout(() => { if (dlg.open && !bkTyping()) draw(); }, 150); });   // left the list: show what was saved (chips, targets)
  dlg.addEventListener("input", (e) => { const el = e.target, k = el.dataset.k, i = el.dataset.i;
    if (el.dataset.r != null) { el.style.borderColor = ""; return; }   // ☰ a time in the one-name-per-line list: saved when the field is left or on Enter
    if (el.dataset.b) { BK[el.dataset.b] = el.value; return; }   // 📒 the add row: nothing is saved until ＋
    if (k === "opa") { S.opa = el.value; save(); return place(); }
    if (i != null) { rows(); S.rows[+i][k] = el.value; } else if (k) S[k] = el.value;
    save(); out(); });
  dlg.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
    if (a === "close") { if (rpip) { const p = rpip; rpip = null; try { p.close(); } catch (er) {} dlg.classList.remove("pip"); document.body.appendChild(dlg); } return dlg.close(); }
    if (a === "pip") return "documentPictureInPicture" in window ? rpop() : VP.start(paintR, 420, 70 + rows().length * 50);
    if (a === "mt") { if (innerWidth < 700) dlg.close(); return MT.open(); }
    if (a === "mode") { S.mode = b.dataset.v; save(); return draw(); }
    if (/^b/.test(a) && a !== "badd" && a !== "bsave") bkMsg = "";
    if (a !== "bclear") bkAsk = false;
    if (a === "bclear") {   // 🧹 all of the target shown (or everything): press twice
      if (!bkAsk) { bkAsk = true; return draw(); } bkAsk = false; const B = bkList(), tg = bkTargets().find((x) => bkSame(x, S.bt)) || "";
      for (let i = B.length - 1; i >= 0; i--) { B[i].t = tg ? B[i].t.filter((x) => !bkSame(x[0], tg)) : []; if (!B[i].t.length) B.splice(i, 1); }
      if (SH) shDo("clear", { g: tg }); S.bt = ""; bkEdit = false; save(); return draw(); }
    if (a === "bk") { S.bkOpen = S.bkOpen ? 0 : 1; save(); return draw(); }
    if (a === "bt") { S.bt = b.dataset.v; save(); return draw(); }
    if (a === "brows") { S.bkRows = S.bkRows === 0 ? 1 : 0; save(); return draw(); }
    if (a === "bside") { BK.e = BK.e === 0 ? 2 : BK.e === 2 ? 1 : 0; return draw(); }   // Ours → Counter-rally → Theirs
    if (a === "bedit") { bkEdit = !bkEdit; bkMsg = ""; return draw(); }
    if (a === "badd" && !String(BK.s || "").trim() && String(BK.n || "").trim()) { bkNames(BK.n, BK.e); bkMsg = ""; BK = { ...BK, n: "" }; save(); draw(); const f = dlg.querySelector('[data-b="n"]'); if (f) f.focus(); return; }   // no time given: the names go on the list, times later
    if (a === "badd") { if (!bkPut(BK.n, BK.e, BK.g, BK.s)) { bkMsg = t("bkBad"); return draw(); } bkMsg = ""; if (BK.g) S.bt = BK.g; BK = { ...BK, n: "", s: "" }; save(); draw(); const f = dlg.querySelector('[data-b="n"]'); if (f) f.focus(); return; }
    if (a === "bsave") { let n = 0; rows().forEach((r) => { if ((r.n || "").trim() && bkPut(r.n, 0, BK.g, r.m)) n++; }); if (counter() && (S.eN || "").trim() && bkPut(S.eN, 1, BK.g, S.eM)) n++; bkMsg = n ? "" : t("bkBadRows"); if (n && BK.g) S.bt = BK.g; save(); return draw(); }
    if (a === "bmove") { const L = S.book; S.book = []; save(); shApi("import", { list: L }).then(() => draw(), (e) => { S.book = L; save(); bkMsg = t("bkErr") + " (" + e.message + ")"; draw(); }); return; }
    // ✕ with no time picked (a name's own line, or a name without a time): the whole person goes
    if (a === "bdel") { const B = bkList(), p = B[+b.dataset.p]; if (p) { const x = p.t[+b.dataset.t]; if (x) p.t.splice(+b.dataset.t, 1); else p.t = []; if (!p.t.length) B.splice(+b.dataset.p, 1); if (SH) shDo("del", x ? { n: p.n, e: bkSd(p.e), g: x[0] } : { n: p.n, e: bkSd(p.e) }); } if (!B.length) bkEdit = false; save(); return draw(); }
    // A tapped name goes to the captains below — also one that has no time yet (Sherry 2027-01-02: "那些人沒辦法直接被移到隊長那邊嗎"): its row then waits for the time, with the cursor in it.
    if (a === "buse" || a === "bname") { const p = bkList()[+b.dataset.p], x = p && p.t[+b.dataset.t], m = x ? x[1] : ""; if (!p) return; let sel;
      if (bkSd(p.e) === 1) { S.eM = m; S.eN = p.n; if (!counter()) S.mode = MODES[S.mode] > 2 || S.mode === "d2" ? "c2" : "c1"; sel = '[data-k="eM"]'; }   // one of theirs: their march, and the sum becomes a counter-rally
      else { const R = rows(); let i = R.findIndex((r) => bkSame(r.n, p.n)); if (i < 0) i = R.findIndex((r) => !String(r.n || "").trim() && !String(r.m || "").trim()); if (i < 0) i = R.findIndex((r) => !String(r.m || "").trim()); if (i < 0) i = (+S.fill || 0) % R.length; S.rows[i].n = p.n; S.rows[i].m = m; S.fill = i + 1; sel = '[data-k="m"][data-i="' + i + '"]'; }
      save(); draw(); if (!m) { const f = dlg.querySelector(sel); if (f) f.focus(); } return; }
    if (a === "copy") { const p = plan(); if (p.err) return; const txt = copyText(p), ok = () => { b.textContent = "✅ " + t("copied"); setTimeout(() => { b.textContent = "📋 " + t("copy"); }, 1500); };
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(ok, () => { const ta = document.createElement("textarea"); ta.value = txt; dlg.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (er) {} ta.remove(); }); }
  });
}
function draw() {
  const c = counter(), inp = (k, v, ph, i, mode) => `<input data-k="${k}"${i != null ? ` data-i="${i}"` : ""} value="${esc(v ?? "")}" placeholder="${esc(ph || "")}" inputmode="${mode || "text"}" autocomplete="off" dir="auto">`;
  dlg.innerHTML = `<style>${CSS}</style><div class="rt-h"><h2>⏱️ ${esc(t("t"))}</h2><span style="display:flex;gap:6px"><button type="button" class="btn small" data-a="mt">${esc(t("mtOpen"))}</button>${"documentPictureInPicture" in window || VP.can() ? `<button type="button" class="btn" data-a="pip" title="${esc(t(VP.can() ? "popV" : "pop"))}" aria-label="${esc(t(VP.can() ? "popV" : "pop"))}">⧉</button>` : ""}<button type="button" class="btn" data-a="close" aria-label="${esc(t("close"))}">✕</button></span></div>
    <div class="rt-modes">${Object.keys(MODES).map((m) => `<button type="button" class="btn${S.mode === m ? " on" : ""}" data-a="mode" data-v="${m}">${esc(t(m))}</button>`).join("")}</div>
    <div class="rt-f"><label>${esc(t("rally"))}${inp("rally", S.rally, "5", null, "numeric")}</label>${c ? `<label>${esc(t("eM"))}${inp("eM", S.eM, "40", null, "numeric")}</label><label>${esc(t("eN"))}${inp("eN", S.eN, "", null)}</label>` : ""}</div>
    ${bkHtml()}
    <div class="rt-grid"><span class="rt-lbl">${esc(t("who"))}</span><span class="rt-lbl">${esc(t("march"))}</span><span class="rt-lbl">${esc(t("after"))}</span>${rows().map((r, i) => inp("n", r.n, String.fromCharCode(65 + i), i) + inp("m", r.m, "42", i, "numeric") + inp("d", r.d, c ? "2" : "0", i, "numeric")).join("")}</div>
    <div class="rt-note">${esc(t(c ? "aHintC" : "aHintD"))}</div>
    <div class="rt-out" id="rtOut"></div>
    <div class="rt-f" style="margin:10px 0 0"><button type="button" class="btn" data-a="copy" id="rtCopy">📋 ${esc(t("copy"))}</button></div>
    <div class="rt-note" style="margin:8px 0 0">${esc(t("note"))} ${esc(t("keep"))}</div>
    <label class="rt-opa">${esc(t("opa"))}<input type="range" min="20" max="100" step="5" data-k="opa" value="${esc(S.opa == null ? 100 : S.opa)}"></label>`;
  out(); if (dlg.open) place();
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
function place() {
  if (!dlg || rpip) return; const w = dlg.offsetWidth || 320, h = dlg.offsetHeight || 300;
  S.x = Math.max(4, Math.min(innerWidth - w - 4, S.x == null ? (innerWidth - w) / 2 : +S.x)); S.y = Math.max(4, Math.min(Math.max(4, innerHeight - h - 4), S.y == null ? Math.max(4, (innerHeight - h) / 2) : +S.y));
  dlg.style.left = S.x + "px"; dlg.style.top = S.y + "px"; const o = +S.opa; dlg.style.setProperty("--rt-a", Math.max(20, Math.min(100, isNaN(o) || !o ? 100 : o)));
}
/* ⧉ its own window that can leave the browser and stays above other windows (Chrome / Edge on a computer); the page cannot make that window see-through */
let rpip = null;
async function rpop() {
  if (rpip) { rpip.close(); return; }
  try { rpip = await window.documentPictureInPicture.requestWindow({ width: 440, height: 600 }); } catch (e) { rpip = null; return; }
  rpip.document.documentElement.setAttribute("style", document.documentElement.getAttribute("style") || ""); rpip.document.documentElement.className = document.documentElement.className;
  [...document.querySelectorAll("style,link[rel=stylesheet]")].forEach((st) => { if (st.closest("#rtDlg,#mtBox")) return; const c = st.cloneNode(true); if (st.href) c.href = st.href; rpip.document.head.appendChild(c); });
  rpip.document.body.style.margin = "0"; dlg.classList.add("pip"); dlg.style.left = dlg.style.top = ""; rpip.document.body.appendChild(dlg); if (!dlg.open) dlg.show();
  rpip.addEventListener("pagehide", () => { if (!rpip) return; rpip = null; dlg.classList.remove("pip"); document.body.appendChild(dlg); if (!dlg.open) dlg.show(); place(); });
}
function open() { build(); draw(); if (!dlg.open) dlg.show(); place(); shLoad(); }

/* ===== 🔁 Minute timer (asked for on 2026-12-31 for Eternity's Reach, where one skill can be used again every 60 seconds: "a 1 minute recurring
   timer with a field for how many seconds we want to hold until next sequence, 1 button for start and stop/reset, a separate thing we can detach
   and move around the screen, a way to control opacity"). A small panel that floats over the officer page: drag it by its top bar, make it
   see-through with the slider, one button starts and stops (stopping resets). A round = "every" seconds counting down, then "hold" seconds, then
   the next round by itself. A short beep and a flash at each change. On a computer (Chrome / Edge) ⧉ puts it in its own little window that stays
   on top of other windows; a web page cannot float over the game on a phone, and it cannot press anything in the game. Settings stay on the device. ===== */
/* 📺 ⧉ on Safari on a Mac — Armada works on a Mac or a tablet and had no ⧉ button (Sherry 2026-12-31). A page gets a window of its
   own (Document Picture-in-Picture) only in Chrome / Edge on a computer. Everywhere else the one thing that may float above other windows and
   apps is a VIDEO in picture-in-picture — so the countdown is painted on a canvas four times a second and that canvas is played as a video.
   It shows only: nothing in it can be pressed (start the timer first), and the system decides its size and corner. Whether it keeps running
   while another app is in front is up to the system. */
const VP = (() => {
  let cur = null;
  /* not on iPhone / iPad (Sherry tried it on her iPhone, 2026-12-31, from the Home Screen icon and from Safari, with and without the sound track):
     the picture goes away as soon as the app is left — iOS stops the page, and a painted picture has nothing left to play. So there the button
     is not shown at all; this stays for Safari on a Mac, where the browser keeps running behind other windows. */
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const can = () => { if ("documentPictureInPicture" in window || ios) return false; try { const v = document.createElement("video"); return !!HTMLCanvasElement.prototype.captureStream && (!!document.pictureInPictureEnabled || (typeof v.webkitSupportsPresentationMode === "function" && v.webkitSupportsPresentationMode("picture-in-picture"))); } catch (e) { return false; } };
  function stop(only) { if (!cur || (typeof only === "function" && cur.paint !== only)) return; const c = cur; cur = null; clearInterval(c.iv); try { c.stream.getTracks().forEach((x) => x.stop()); } catch (e) {} try { if (c.ac) c.ac.close(); } catch (e) {} c.v.remove(); }
  async function start(paint, w, h) {
    if (cur) { const same = cur.paint === paint; try { if (document.pictureInPictureElement) await document.exitPictureInPicture(); else if (cur.v.webkitSetPresentationMode) cur.v.webkitSetPresentationMode("inline"); } catch (e) {} stop(); if (same) return false; }
    const cv = document.createElement("canvas"); cv.width = w * 2; cv.height = h * 2; const g = cv.getContext("2d"); g.scale(2, 2);
    const cs = getComputedStyle(document.documentElement), col = { bg: cs.getPropertyValue("--panel").trim() || "#fffaf0", fg: cs.getPropertyValue("--ink").trim() || cs.getPropertyValue("--text").trim() || "#2a2118" };
    const tick = () => { try { paint(g, w, h, col); } catch (e) {} }; tick();
    const stream = cv.captureStream(10), v = document.createElement("video"); v.playsInline = true; v.setAttribute("playsinline", ""); v.autoplay = true;
    /* a silent sound track, and the video NOT muted (Sherry's iPhone, 2026-12-31: the picture went away as soon as she left the app): iOS treats a
       muted video without sound as decoration and stops it in the background; one with a sound track counts as something playing */
    let ac = null; try { ac = new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g0 = ac.createGain(), dst = ac.createMediaStreamDestination(); g0.gain.value = 0.0001; o.connect(g0); g0.connect(dst); o.start(); dst.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr)); } catch (e) { ac = null; v.muted = true; }
    v.srcObject = stream;
    v.style.cssText = "position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none"; document.body.appendChild(v);
    cur = { v, stream, paint, ac, iv: setInterval(tick, 250) };
    v.addEventListener("leavepictureinpicture", () => stop()); v.addEventListener("webkitpresentationmodechanged", () => { if (v.webkitPresentationMode === "inline") stop(); });
    try { await v.play(); if (v.requestPictureInPicture) await v.requestPictureInPicture(); else v.webkitSetPresentationMode("picture-in-picture"); } catch (e) { stop(); return false; }
    return true;
  }
  return { can, start, stop };
})();
const fitText = (g, txt, max) => { txt = String(txt); if (g.measureText(txt).width <= max) return txt; while (txt.length > 1 && g.measureText(txt + "…").width > max) txt = txt.slice(0, -1); return txt + "…"; };
function paintR(g, w, h, col) {   // the rally plan as a picture: who starts when
  const p = plan(), F = (px, b) => `${b ? "700 " : ""}${px}px system-ui,-apple-system,"Segoe UI",sans-serif`;
  g.fillStyle = col.bg; g.fillRect(0, 0, w, h); g.fillStyle = col.fg; g.textBaseline = "middle"; g.textAlign = "left"; g.font = F(17, 1); g.fillText("⏱️ " + t(S.mode), 14, 22);
  if (p.err) { g.font = F(15); g.fillText(fitText(g, p.err, w - 28), 14, 60); return; }
  p.list.forEach((r, i) => { const y = 62 + i * 50, txt = r.kind === "first" ? t("first") : r.kind === "same" ? t("same", { a: r.ref }) : r.kind === "when" ? t("when", { a: r.ref }) : r.kind === "theirs" ? t("theirs") : t("cant", { n: r.late });
    g.textAlign = "right"; g.font = F(30, 1); const big = r.cd != null ? dur(r.cd) : ""; g.fillStyle = r.kind === "cant" ? "#c0392b" : col.fg; if (big) g.fillText(big, w - 14, y);
    const room = w - 28 - (big ? g.measureText(big).width + 12 : 0); g.textAlign = "left"; g.font = F(17, 1); g.fillText(fitText(g, (i + 1) + ". " + r.n, room), 14, y - 10); g.font = F(13); g.fillText(fitText(g, txt, room), 14, y + 11); });
}
const MT = (() => {
  const K = "nxs-mt-v1"; let M = { every: 60, hold: 0, opa: 100, snd: 1, x: null, y: null }, el = null, t0 = 0, iv = 0, last = "", pip = null, ac = null, flashAt = 0;
  try { Object.assign(M, JSON.parse(localStorage.getItem(K) || "{}")); } catch (e) {}
  const keep = () => { try { localStorage.setItem(K, JSON.stringify(M)); } catch (e) {} };
  const CSSM = `#mtBox{position:fixed;z-index:2147483000;width:216px;box-sizing:border-box;padding:0 10px 10px;border:1px solid var(--line,rgba(127,127,127,.45));border-radius:12px;background:var(--panel,#fff);background:color-mix(in srgb,var(--panel,#fff) calc(var(--rt-a,100)*1%),transparent);color:var(--ink,inherit);box-shadow:0 6px 24px rgba(0,0,0,.3);font-size:13px;touch-action:none}
#mtBox.pip{position:static;width:auto;border:0;border-radius:0;box-shadow:none;background:var(--panel,#fff);min-height:100vh}#mtBox.pip .mt-o{display:none}
#mtBox .mt-bar{display:flex;align-items:center;gap:6px;height:34px;cursor:move;user-select:none;-webkit-user-select:none;font-weight:700}#mtBox .mt-bar span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mtBox .mt-bar button{border:0;background:transparent;color:inherit;font:inherit;font-size:16px;width:28px;height:28px;cursor:pointer;border-radius:6px}#mtBox .mt-bar button:hover{background:rgba(127,127,127,.2)}
#mtBox .mt-t{font-size:54px;font-weight:800;line-height:1;text-align:center;font-variant-numeric:tabular-nums;padding:4px 0 0}#mtBox .mt-p{text-align:center;font-size:12.5px;opacity:.8;min-height:17px;margin-bottom:6px}
#mtBox.hold .mt-t{color:#2f8a4e}#mtBox.flash{background:rgba(232,196,76,.55)}
#mtBox .mt-go{width:100%;height:42px;border-radius:10px;border:1px solid var(--accent,#b3541e);background:var(--accent,#b3541e);color:#fff;font:inherit;font-weight:700;font-size:15px;cursor:pointer}#mtBox .mt-go.on{background:transparent;color:inherit}
#mtBox .mt-f{display:grid;grid-template-columns:1fr 1fr;gap:6px 8px;margin-top:8px}#mtBox label{display:flex;flex-direction:column;gap:2px;font-size:11.5px;opacity:.9}
#mtBox input[type=text]{font:inherit;font-size:16px;height:34px;padding:0 6px;border:1px solid var(--line,rgba(127,127,127,.45));border-radius:8px;background:transparent;color:inherit;width:100%;box-sizing:border-box;min-width:0}
#mtBox .mt-o{grid-column:1/-1;flex-direction:row;align-items:center;gap:8px}#mtBox .mt-o input{flex:1;min-width:0}`;
  const num = (v, d, lo, hi) => { const n = Math.round(+v); return isNaN(n) ? d : Math.max(lo, Math.min(hi, n)); };
  function beep(hi) { if (!M.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hi ? 1175 : 784; g.gain.value = 0.15; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.18); } catch (e) {} if (navigator.vibrate) try { navigator.vibrate(hi ? [120, 60, 120] : 120); } catch (e) {} }
  function show() {
    if (!el) return; const q = (c) => el.querySelector(c), ev = num(M.every, 60, 5, 3600), ho = num(M.hold, 0, 0, 3600);
    q(".mt-go").textContent = t0 ? t("stop") : t("start"); q(".mt-go").classList.toggle("on", !!t0);
    if (!t0) { q(".mt-t").textContent = ev; q(".mt-p").textContent = ho ? `+ ${t("holding")} ${ho}` : ""; el.classList.remove("hold"); last = ""; return; }
    const x = ((Date.now() - t0) / 1000) % (ev + ho), inHold = x >= ev, left = Math.ceil(inHold ? ev + ho - x : ev - x), n = Math.floor((Date.now() - t0) / 1000 / (ev + ho)) + 1, ph = (inHold ? "h" : "c") + n;
    q(".mt-t").textContent = left; q(".mt-p").textContent = `${inHold ? t("holding") : t("next")} · #${n}`; el.classList.toggle("hold", inHold);
    if (last && ph !== last) { beep(inHold || !ho); flashAt = Date.now(); el.classList.add("flash"); setTimeout(() => el && el.classList.remove("flash"), 450); }   // the round is over (→ hold, or → next round when there is no hold): high beep; hold over: low beep
    last = ph;
  }
  function paintM(g, w, h, col) {   // the same numbers as show(), as a picture for ⧉ on Safari
    const ev = num(M.every, 60, 5, 3600), ho = num(M.hold, 0, 0, 3600), F = (px, b) => `${b ? "800 " : ""}${px}px system-ui,-apple-system,"Segoe UI",sans-serif`; let big = ev, sub = ho ? `+ ${t("holding")} ${ho}` : "", hold = false;
    if (t0) { const x = ((Date.now() - t0) / 1000) % (ev + ho); hold = x >= ev; big = Math.ceil(hold ? ev + ho - x : ev - x); sub = `${hold ? t("holding") : t("next")} · #${Math.floor((Date.now() - t0) / 1000 / (ev + ho)) + 1}`; }
    g.fillStyle = Date.now() - flashAt < 450 ? "#e8c44c" : col.bg; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = col.fg; g.font = F(15, 1); g.fillText("🔁 " + t("mt"), w / 2, 20); g.fillStyle = hold ? "#2f8a4e" : col.fg; g.font = F(104, 1); g.fillText(String(big), w / 2, h / 2 + 6); g.fillStyle = col.fg; g.font = F(17); g.fillText(sub, w / 2, h - 22);
  }
  function place() { if (!el || pip) return; const w = el.offsetWidth || 216, h = el.offsetHeight || 230; M.x = Math.max(4, Math.min(innerWidth - w - 4, M.x == null ? innerWidth - w - 14 : M.x)); M.y = Math.max(4, Math.min(innerHeight - h - 4, M.y == null ? 76 : M.y)); el.style.left = M.x + "px"; el.style.top = M.y + "px"; el.style.setProperty("--rt-a", num(M.opa, 100, 20, 100)); }
  function make() {
    el = document.createElement("div"); el.id = "mtBox"; const vp = VP.can(), canPip = "documentPictureInPicture" in window || vp;
    el.innerHTML = `<style>${CSSM}</style><div class="mt-bar" title="${esc(t("drag"))}"><span>🔁 ${esc(t("mt"))}</span>${canPip ? `<button type="button" data-m="pip" title="${esc(t(vp ? "popV" : "pop"))}" aria-label="${esc(t(vp ? "popV" : "pop"))}">⧉</button>` : ""}<button type="button" data-m="snd" title="${esc(t("snd"))}" aria-label="${esc(t("snd"))}">${M.snd ? "🔔" : "🔕"}</button><button type="button" data-m="x" aria-label="${esc(t("close"))}">✕</button></div>
      <div class="mt-t" dir="ltr"></div><div class="mt-p" dir="auto"></div><button type="button" class="mt-go" data-m="go"></button>
      <div class="mt-f"><label>${esc(t("every"))}<input type="text" inputmode="numeric" data-mk="every" value="${esc(M.every)}"></label><label>${esc(t("hold"))}<input type="text" inputmode="numeric" data-mk="hold" value="${esc(M.hold)}"></label>
      <label class="mt-o">${esc(t("opa"))}<input type="range" min="20" max="100" step="5" data-mk="opa" value="${esc(M.opa)}"></label></div>`;
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (!b) return; const m = b.dataset.m;
      if (m === "go") { if (t0) { t0 = 0; } else { t0 = Date.now(); last = ""; beep(false); } return show(); }
      if (m === "snd") { M.snd = M.snd ? 0 : 1; b.textContent = M.snd ? "🔔" : "🔕"; return keep(); }
      if (m === "x") return close();
      if (m === "pip") return "documentPictureInPicture" in window ? pop() : VP.start(paintM, 300, 190); });
    el.addEventListener("input", (e) => { const k = e.target.dataset.mk; if (!k) return; M[k] = e.target.value; keep(); if (k === "opa") place(); else if (!t0) show(); });
    const bar = el.querySelector(".mt-bar"); let d = null;
    bar.addEventListener("pointerdown", (e) => { if (pip || e.target.closest("button")) return; d = { x: e.clientX - M.x, y: e.clientY - M.y }; bar.setPointerCapture(e.pointerId); });
    bar.addEventListener("pointermove", (e) => { if (!d) return; M.x = e.clientX - d.x; M.y = e.clientY - d.y; place(); });
    const up = () => { if (d) { d = null; keep(); } }; bar.addEventListener("pointerup", up); bar.addEventListener("pointercancel", up);
  }
  async function pop() {   // its own small window that stays above other windows (Chrome / Edge on a computer)
    if (pip) { pip.close(); return; }
    try { pip = await window.documentPictureInPicture.requestWindow({ width: 236, height: 250 }); } catch (e) { pip = null; return; }
    pip.document.documentElement.setAttribute("style", document.documentElement.getAttribute("style") || ""); pip.document.documentElement.className = document.documentElement.className;
    [...document.querySelectorAll("style")].slice(0, 3).forEach((st) => { if (!st.closest("#mtBox")) pip.document.head.appendChild(st.cloneNode(true)); });
    pip.document.body.style.margin = "0"; el.classList.add("pip"); el.style.left = el.style.top = ""; pip.document.body.appendChild(el);
    pip.addEventListener("pagehide", () => { pip = null; if (!el) return; el.classList.remove("pip"); document.body.appendChild(el); place(); });
  }
  function close() { VP.stop(paintM); clearInterval(iv); iv = 0; t0 = 0; if (pip) { const p = pip; pip = null; try { p.close(); } catch (e) {} } if (el) el.remove(); el = null; }
  function openM() { if (el) return; make(); document.body.appendChild(el); place(); show(); iv = setInterval(show, 200); }
  window.addEventListener("resize", place);
  return { open: openM, close, redraw() { if (!el) return; const run = t0, p = pip; if (p) return; el.remove(); el = null; clearInterval(iv); make(); document.body.appendChild(el); t0 = run; place(); show(); iv = setInterval(show, 200); } };
})();
function mount() {
  const b = $("rtBtn"); if (!b || b.dataset.on) return; b.dataset.on = "1"; b.title = t("tip"); b.setAttribute("aria-label", t("tip")); b.addEventListener("click", open);
}
window.RALLYTIME = { open, setLang(l) { lang = l; const b = $("rtBtn"); if (b) { b.title = t("tip"); b.setAttribute("aria-label", t("tip")); } if (dlg && dlg.open) draw(); MT.redraw(); }, timer: MT.open, _plan: plan, _S: S };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
