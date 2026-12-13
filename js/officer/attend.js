/* NXS officer page — 📋 attendance tab (loaded by officer-x7k2p9.html; registers OFFICER_PAGES.attend)
   One sheet per event type (Swordland, Tri-Alliance…). Each record on a sheet = one date + ONE list (usually imported from one
   shared plan of the 📊 Ranking tab): who confirmed (with substitutes marked), and after the battle who showed up.
   Kept on the Worker (Discord login). Names are matched against the roster like the ranking tab's paste box. */
(function () {
const ROOT = document.getElementById("pg-attend");
const $ = (id) => ROOT.querySelector("#" + CSS.escape(id)) || document.getElementById(id);
const esc = OFFICER.util.esc;
OFFICER.whoLoaded.attend = OFFICER.who();
const W_BODY = OFFICER.wBody();
const ROSTER_URL = OFFICER.rosterUrl();   // 🏰 the alliance picked in the top bar (a change reloads the page)
const T = {
  zh: { goneT: "🚪 報名後離開", goneNote: "被勾進名單、活動前就離開聯盟的人。照玩家 ID 記，改名或之後回來都認得。有回覆 ✅（或 🟡）的人，沒到會照常算一次缺席。", goneEv: "活動", goneRep: "報名回覆", goneNow: "現在在", goneBack: "已回來", goneTip: "已離開聯盟", regSec: "① 報名確認：誰回覆了", regHint: "報名回覆（✅ 確認 · ❌ 不能來 · ⏳ 還沒回）和 🟡 放心成員都在排名分頁勾人的地方設定，按「🔄 依計畫更新名單」帶進來。點名字切換「替補」，× 移除。", regCount: "✅ 確認 {y} · 🟡 放心沒回 {s} → 可報名 {r} 人 · ⏳ 沒回 {w} · ❌ 不能來 {n}", copyWait: "📋 複製沒回覆的人", copyReg: "📋 複製報名名單", safeOn: "🟡 放心成員（點一下取消）", safeOff: "設成放心成員（不用等回覆就報名）", noWait: "大家都回覆了。", planDeleted: "（計畫已刪除，名單保留）", planGoneKeep: "這份名單的計畫已經刪除了，名單照原樣保留，不會再變動。", planSec: "📋 共用計畫（來自排名分頁）", planNote: "每個活動先在排名分頁建一個共用計畫、勾人（可標替補），這裡就會出現它的出席名單。", planOther: "計畫標題的日期（{p}）跟這份名單（{l}）不一樣，所以沒有更新，免得蓋掉舊名單。請回上一頁，在計畫卡按「建立出席名單」開新的一份。", bkT: "🗄️ 備份（管理員）", bkNote: "伺服器每天備份一次所有名單（留 60 天），刪掉的名單也會留一份。這裡列出被刪掉或跟現在不一樣的名單，可以還原。", bkGone: "已刪除", bkDiff: "跟現在不同", bkPut: "還原", bkNone: "沒有被刪掉或改過的名單。", bkAsk: "還原這份？現在的版本也會先備份。", blT: "🚫 出席黑名單", blNote: "所有活動一起算，沒到 2 次以上的人（同一天的 Legion 1、2 算一次；請假、替補、還沒點名的名單不算）。📊 名單上這些人也會標 🚫。", blNone: "目前沒有人沒到 2 次以上。", makeList: "建立出席名單", noPlans: "還沒有共用計畫。先到排名分頁建立計畫並勾人。", reload: "🔄 依計畫更新名單", reloaded: "名單已依計畫更新（出席勾選保留）。", planGone: "這份名單的計畫已被刪除。", title: "📋 出席", sub: "每種活動一張表（聖劍、三盟…），表裡每個日期一份名單：說會來的人（可標替補），打完後勾誰真的到了。缺席會累計：第 2 次橘、第 3 次紅；⭐ 是戰力前 20。", login: "要先用 Discord 登入才能看出席名單。", loginBtn: "用 Discord 登入",
    newBtn: "＋ 補舊名單", oldNote: "📜 舊名單：只記錄當時排了誰（網頁開始存名單以前、或沒點名的場次）。沒有出席勾選，所以不算缺席、也不算進出席率。第一行貼「10/4 SS Legion 2」這種標題，會自動填日期和隊伍，下面再貼名字。", sheet: "活動表", sheetPh: "活動名稱（例如 聖劍爭奪、三盟爭霸）", date: "日期", plan: "從排名分頁的共用計畫匯入", planNone: "（不匯入，手動加人）", planHint: "一份名單只放一個計畫。兩個軍團就分別建兩份。", create: "建立名單",
    confirmed: "① 說會來的人", paste: "貼上名單（一行一個，或用逗號分隔）", shot: "📷 或上傳投票者截圖", match: "比對成員表", ocrWait: "辨識中…", matched: "比對到 {n} 人", miss: "找不到（請手動加）：{list}", addMember: "手動加入成員…", subHint: "點名字切換「替補」，點 × 移除。替補沒到不算缺席。",
    present: "② 打完後：誰有到", presentNote: "點名字切換：✓ 有到 · X 沒到 · 🛌 請假（不算缺席）", allPresent: "全部有到", allN: "（所有活動共 {n} 次）", keysLine: "Keys: X = 沒到 · 黃 = 第 1 次缺席 · 橘 = 第 2 次 · 紅 = 第 3 次以上（所有活動一起算）· 🛌 = 請假 · 替 = 替補 · ⭐ = 戰力前 20（次數自動累計）",
    save: "儲存", saved: "已儲存。", del: "刪除這份名單", delAsk: "確定刪除這份名單？", back: "‹ 全部活動表", empty: "還沒有名單。按「＋ 新名單」開始。",
    rate: "出席率", rateNote: "正選有到 ÷ 正選人數（請假不算、替補不算）。同一天的 Legion 1 和 2 算同一場（一個人只能參加一個）。", missN: "缺席", events: "場次", name: "成員", noData: "成員表載不進來，無法比對名字。",
    copy: "複製給 Discord", copied: "已複製", nobody: "還沒有人。", sub2: "替補", err: "出了點問題：{e}", dbLimit: "⚠️ 伺服器今天的免費額度用完了，UTC 00:00 重置。" },
  en: { goneT: "🚪 Registered, then left", goneNote: "People who were ticked for an event and left the alliance before it. Kept by player ID, so a new name or coming back later doesn't hide them. Those who had confirmed (✅ or 🟡) get a miss like anyone who doesn't show up.", goneEv: "Event", goneRep: "Reply", goneNow: "Now in", goneBack: "back", goneTip: "Left the alliance", regSec: "① Registration: who replied", regHint: "Replies (✅ confirmed · ❌ can't come · ⏳ no reply) and 🟡 safe players are set on the Ranking tab, next to the ticked names; 🔄 Update from the plan brings them in. Tap a name for “sub”, × removes.", regCount: "✅ {y} confirmed · 🟡 {s} safe, no reply → {r} can be registered · ⏳ {w} no reply · ❌ {n} can't", copyWait: "📋 Copy not-replied names", copyReg: "📋 Copy registration list", safeOn: "🟡 Safe player (tap to remove)", safeOff: "Mark as safe player (registered without waiting)", noWait: "Everyone has replied.", planDeleted: "(plan deleted, list kept)", planGoneKeep: "The plan behind this list was deleted; the list is kept exactly as it is.", planSec: "📋 Shared plans (from the Ranking tab)", planNote: "For each event, make a shared plan on the Ranking tab and tick people (subs can be marked); its attendance list appears here.", planOther: "The plan's title date ({p}) is not this list's day ({l}), so nothing was updated, to keep the old list. Go back and press Create attendance list on the plan card for a new one.", bkT: "🗄️ Backup (admins)", bkNote: "The server copies every list once a day (kept 60 days) and keeps a copy of every deleted list. Lists that were deleted or differ from now are listed here and can be put back.", bkGone: "deleted", bkDiff: "differs from now", bkPut: "Restore", bkNone: "No deleted or changed lists.", bkAsk: "Restore this one? The current version is backed up first.", blT: "🚫 No-show blacklist", blNote: "Everyone who missed 2 or more battles, all events together (Legion 1 and 2 of the same day count once; excused, subs and lists not marked yet don't count). They are marked 🚫 on 📊 Roster too.", blNone: "Nobody has missed 2 or more yet.", makeList: "Create attendance list", noPlans: "No shared plans yet. Make one on the Ranking tab and tick people.", reload: "🔄 Update from the plan", reloaded: "List updated from the plan (attendance marks kept).", planGone: "The plan behind this list was deleted.", title: "📋 Attendance", sub: "One sheet per event (Swordland, Tri-Alliance…); each date on a sheet is one list: who confirmed (subs can be marked), and after the battle who showed up. Misses add up: 2nd orange, 3rd red; ⭐ = top 20 by power.", login: "Log in with Discord to see attendance lists.", loginBtn: "Log in with Discord",
    newBtn: "＋ Add an old list", oldNote: "📜 Old list: only who was put in (battles before this page kept lists, or never marked). No attendance marks, so it never counts as a miss or in the attendance rate. Paste a title like “10/4 SS Legion 2” on the first line to fill in the date and Legion, then the names below.", sheet: "Event sheet", sheetPh: "Event (e.g. Swordland Showdown, Tri-Alliance Clash)", date: "Date", plan: "Import from a shared plan on the Ranking tab", planNone: "(no import, add people by hand)", planHint: "One list holds one plan. For two legions make two lists.", create: "Create list",
    confirmed: "① Confirmed (said yes)", paste: "Paste names (one per line or comma-separated)", shot: "📷 or upload voter screenshots", match: "Match roster", ocrWait: "Reading…", matched: "Matched {n}", miss: "Not found (add by hand): {list}", addMember: "Add a member by hand…", subHint: "Tap a name to toggle “sub”, × removes. A sub who doesn't show isn't a miss.",
    present: "② After the battle: who showed up", presentNote: "Tap a name to cycle: ✓ showed up · X no-show · 🛌 excused (not counted)", allPresent: "All showed up", allN: "({n} across all events)", keysLine: "Keys: X = missed · yellow = 1st miss · orange = 2nd · red = 3rd+ (all events counted together) · 🛌 = excused · sub = substitute · ⭐ = top 20 (counted automatically)",
    save: "Save", saved: "Saved.", del: "Delete this list", delAsk: "Delete this list?", back: "‹ All sheets", empty: "No lists yet. Tap “＋ New list” to start.",
    rate: "Attendance", rateNote: "Starters who showed up ÷ starters (excused and subs not counted). Legion 1 and 2 of the same day count as one event (a player can only be in one).", missN: "Missed", events: "Events", name: "Member", noData: "The roster didn't load, so names can't be matched.",
    copy: "Copy for Discord", copied: "Copied", nobody: "Nobody yet.", sub2: "sub", err: "Something went wrong: {e}", dbLimit: "⚠️ The server's free daily allowance is used up; it resets at 00:00 UTC." },
  pt: { goneT: "🚪 Inscreveu-se e saiu", goneNote: "Quem foi marcado para um evento e saiu da aliança antes dele. Fica pelo ID do jogador: mudar de nome ou voltar depois não esconde. Quem tinha confirmado (✅ ou 🟡) leva falta como qualquer um que não aparece.", goneEv: "Evento", goneRep: "Resposta", goneNow: "Agora em", goneBack: "voltou", goneTip: "Saiu da aliança", regSec: "① Inscrição: quem respondeu", regHint: "As respostas (✅ confirmou · ❌ não pode · ⏳ sem resposta) e 🟡 jogadores de confiança são marcados na aba Ranking, ao lado dos nomes marcados; 🔄 Atualizar pelo plano traz para cá. Toque no nome para “reserva”, × remove.", regCount: "✅ {y} confirmados · 🟡 {s} de confiança sem resposta → {r} podem ser inscritos · ⏳ {w} sem resposta · ❌ {n} não podem", copyWait: "📋 Copiar quem não respondeu", copyReg: "📋 Copiar lista de inscrição", safeOn: "🟡 Jogador de confiança (toque para tirar)", safeOff: "Marcar como de confiança (inscrito sem esperar)", noWait: "Todos responderam.", planDeleted: "(plano excluído, lista mantida)", planGoneKeep: "O plano desta lista foi excluído; a lista fica exatamente como está.", planSec: "📋 Planos compartilhados (da aba Ranking)", planNote: "Para cada evento, crie um plano compartilhado na aba Ranking e marque as pessoas (reservas podem ser marcados); a lista de presença aparece aqui.", planOther: "A data no título do plano ({p}) não é o dia desta lista ({l}), então nada foi atualizado, para manter a lista antiga. Volte e toque em Criar lista de presença no cartão do plano para uma nova.", bkT: "🗄️ Backup (admins)", bkNote: "O servidor copia todas as listas uma vez por dia (60 dias) e guarda uma cópia de cada lista excluída. Listas excluídas ou diferentes de agora aparecem aqui e podem ser restauradas.", bkGone: "excluída", bkDiff: "diferente de agora", bkPut: "Restaurar", bkNone: "Nenhuma lista excluída ou alterada.", bkAsk: "Restaurar esta? A versão atual é copiada antes.", blT: "🚫 Lista negra de faltas", blNote: "Quem faltou 2 ou mais batalhas, todos os eventos juntos (Legion 1 e 2 do mesmo dia contam uma vez; justificados, reservas e listas ainda não marcadas não contam). Também aparecem com 🚫 no 📊 Roster.", blNone: "Ninguém faltou 2 ou mais vezes ainda.", makeList: "Criar lista de presença", noPlans: "Ainda não há planos compartilhados. Crie um na aba Ranking e marque as pessoas.", reload: "🔄 Atualizar pelo plano", reloaded: "Lista atualizada pelo plano (marcações de presença mantidas).", planGone: "O plano desta lista foi excluído.", title: "📋 Presença", sub: "Uma planilha por evento (Confronto entre Espadas, Tri-Aliança…); cada data é uma lista: quem confirmou (reservas podem ser marcados) e, depois da batalha, quem apareceu. Faltas acumulam: 2ª laranja, 3ª vermelha; ⭐ = top 20 em poder.", login: "Entre com o Discord para ver as listas.", loginBtn: "Entrar com Discord",
    newBtn: "＋ Adicionar lista antiga", oldNote: "📜 Lista antiga: só quem foi escalado (batalhas antes de esta página guardar listas, ou nunca marcadas). Sem marcação de presença, então nunca conta como falta nem na taxa de presença. Cole um título como “10/4 SS Legion 2” na primeira linha para preencher a data e a Legion, e os nomes abaixo.", sheet: "Planilha do evento", sheetPh: "Evento (ex.: Confronto entre Espadas, Confronto Tri-Aliança)", date: "Data", plan: "Importar de um plano compartilhado da aba Ranking", planNone: "(sem importar, adicionar à mão)", planHint: "Uma lista guarda um plano. Para duas legiões, faça duas listas.", create: "Criar lista",
    confirmed: "① Confirmados", paste: "Cole os nomes (um por linha ou separados por vírgula)", shot: "📷 ou envie capturas dos votantes", match: "Comparar com a lista", ocrWait: "Lendo…", matched: "{n} encontrados", miss: "Não encontrados (adicione à mão): {list}", addMember: "Adicionar membro à mão…", subHint: "Toque no nome para marcar “reserva”, × remove. Reserva que não aparece não conta como falta.",
    present: "② Depois da batalha: quem apareceu", presentNote: "Toque no nome para alternar: ✓ apareceu · X faltou · 🛌 justificado (não conta)", allPresent: "Todos apareceram", allN: "({n} em todos os eventos)", keysLine: "Legenda: X = faltou · amarelo = 1ª falta · laranja = 2ª · vermelho = 3ª ou mais (todos os eventos juntos) · 🛌 = justificado · res = reserva · ⭐ = top 20 (contado automaticamente)",
    save: "Salvar", saved: "Salvo.", del: "Excluir esta lista", delAsk: "Excluir esta lista?", back: "‹ Todas as planilhas", empty: "Ainda não há listas. Toque em “＋ Nova lista”.",
    rate: "Presença", rateNote: "Titulares que apareceram ÷ titulares (justificados e reservas não contam). Legion 1 e 2 do mesmo dia contam como um evento (cada jogador só pode estar em uma).", missN: "Faltas", events: "Eventos", name: "Membro", noData: "A lista de membros não carregou; não dá para comparar nomes.",
    copy: "Copiar para o Discord", copied: "Copiado", nobody: "Ninguém ainda.", sub2: "res", err: "Algo deu errado: {e}", dbLimit: "⚠️ A cota gratuita diária do servidor acabou; volta às 00:00 UTC." },
  ar: { goneT: "🚪 سجّل ثم غادر", goneNote: "من تم اختيارهم لفعالية ثم غادروا التحالف قبلها. يُحفظون برقم اللاعب، فتغيير الاسم أو العودة لاحقًا لا يخفيهم. من أكّد حضوره (✅ أو 🟡) يُحسب عليه غياب كأي شخص لم يحضر.", goneEv: "الفعالية", goneRep: "الرد", goneNow: "الآن في", goneBack: "عاد", goneTip: "غادر التحالف", regSec: "① التسجيل: من ردّ", regHint: "تُحدَّد الردود (✅ أكّد · ❌ لا يستطيع · ⏳ لم يرد) و🟡 اللاعبون الموثوقون في تبويب الترتيب بجانب الأسماء المحددة؛ و🔄 تحديث من الخطة يجلبها هنا. اضغط على الاسم لـ«بديل»، × للحذف.", regCount: "✅ {y} أكّدوا · 🟡 {s} موثوقون لم يردّوا ← يمكن تسجيل {r} · ⏳ {w} لم يردّوا · ❌ {n} لا يستطيعون", copyWait: "📋 نسخ من لم يرد", copyReg: "📋 نسخ قائمة التسجيل", safeOn: "🟡 لاعب موثوق (اضغط للإلغاء)", safeOff: "تعيين كلاعب موثوق (يُسجَّل دون انتظار)", noWait: "ردّ الجميع.", planDeleted: "(حُذفت الخطة، القائمة محفوظة)", planGoneKeep: "حُذفت الخطة الخاصة بهذه القائمة؛ تبقى القائمة كما هي تمامًا.", planSec: "📋 الخطط المشتركة (من تبويب الترتيب)", planNote: "لكل فعالية أنشئ خطة مشتركة في تبويب الترتيب وحدّد الأشخاص (يمكن تمييز البدلاء)؛ تظهر قائمة الحضور هنا.", planOther: "تاريخ عنوان الخطة ({p}) ليس يوم هذه القائمة ({l})، فلم يُحدَّث شيء حفاظًا على القائمة القديمة. ارجع واضغط إنشاء قائمة حضور في بطاقة الخطة لقائمة جديدة.", bkT: "🗄️ نسخة احتياطية (للمشرفين)", bkNote: "ينسخ الخادم كل القوائم مرة يوميًا (60 يومًا) ويحتفظ بنسخة من كل قائمة محذوفة. القوائم المحذوفة أو المختلفة عن الآن تظهر هنا ويمكن استعادتها.", bkGone: "محذوفة", bkDiff: "مختلفة عن الآن", bkPut: "استعادة", bkNone: "لا توجد قوائم محذوفة أو متغيرة.", bkAsk: "استعادة هذه؟ تُنسخ النسخة الحالية أولًا.", blT: "🚫 القائمة السوداء للغياب", blNote: "كل من غاب عن معركتين أو أكثر، كل الفعاليات معًا (Legion 1 و2 في اليوم نفسه مرة واحدة؛ المعذورون والبدلاء والقوائم غير المؤشَّرة لا تُحسب). يظهرون بعلامة 🚫 في 📊 القائمة أيضًا.", blNone: "لا أحد غاب مرتين أو أكثر حتى الآن.", makeList: "إنشاء قائمة حضور", noPlans: "لا توجد خطط مشتركة بعد. أنشئ واحدة في تبويب الترتيب وحدّد الأشخاص.", reload: "🔄 تحديث من الخطة", reloaded: "تم تحديث القائمة من الخطة (علامات الحضور محفوظة).", planGone: "حُذفت الخطة الخاصة بهذه القائمة.", title: "📋 الحضور", sub: "جدول لكل فعالية (أرض السيوف، التحالف الثلاثي…)؛ كل تاريخ في الجدول قائمة واحدة: من أكّد (يمكن تمييز البدلاء)، وبعد المعركة من حضر. الغيابات تتراكم: الثاني برتقالي، الثالث أحمر؛ ⭐ = أقوى 20.", login: "سجّل الدخول عبر Discord لرؤية القوائم.", loginBtn: "تسجيل الدخول عبر Discord",
    newBtn: "＋ إضافة قائمة قديمة", oldNote: "📜 قائمة قديمة: فقط من تم وضعهم (معارك قبل أن تحفظ هذه الصفحة القوائم، أو لم تُؤشَّر). لا توجد علامات حضور، فلا تُحسب غيابًا ولا في نسبة الحضور. الصق عنوانًا مثل «10/4 SS Legion 2» في السطر الأول لملء التاريخ والـLegion، ثم الأسماء تحته.", sheet: "جدول الفعالية", sheetPh: "الفعالية (مثل مواجهة أرض السيوف، صراع التحالف الثلاثي)", date: "التاريخ", plan: "استيراد من خطة مشتركة في تبويب الترتيب", planNone: "(بدون استيراد، إضافة يدوية)", planHint: "القائمة الواحدة تحمل خطة واحدة. لكتيبتين أنشئ قائمتين.", create: "إنشاء القائمة",
    confirmed: "① المؤكدون", paste: "الصق الأسماء (اسم في كل سطر أو مفصولة بفواصل)", shot: "📷 أو ارفع لقطات المصوّتين", match: "مطابقة مع القائمة", ocrWait: "جارٍ القراءة…", matched: "تمت مطابقة {n}", miss: "غير موجود (أضفه يدويًا): {list}", addMember: "إضافة عضو يدويًا…", subHint: "اضغط على الاسم لتبديل «بديل»، × للحذف. غياب البديل لا يُحتسب.",
    present: "② بعد المعركة: من حضر", presentNote: "اضغط على الاسم للتبديل: ✓ حضر · X غاب · 🛌 معذور (لا يُحتسب)", allPresent: "حضر الجميع", allN: "({n} في كل الفعاليات)", keysLine: "المفتاح: X = غاب · أصفر = الغياب الأول · برتقالي = الثاني · أحمر = الثالث فأكثر (كل الفعاليات معًا) · 🛌 = معذور · بديل · ⭐ = أقوى 20 (يُحسب تلقائيًا)",
    save: "حفظ", saved: "تم الحفظ.", del: "حذف هذه القائمة", delAsk: "حذف هذه القائمة؟", back: "‹ كل الجداول", empty: "لا توجد قوائم بعد. اضغط «＋ قائمة جديدة».",
    rate: "الحضور", rateNote: "الأساسيون الحاضرون ÷ الأساسيون (المعذورون والبدلاء لا يُحسبون). Legion 1 و2 في اليوم نفسه حدث واحد (اللاعب يشارك في واحد فقط).", missN: "غياب", events: "الفعاليات", name: "العضو", noData: "لم تُحمَّل قائمة الأعضاء، فلا يمكن مطابقة الأسماء.",
    copy: "نسخ إلى Discord", copied: "تم النسخ", nobody: "لا أحد بعد.", sub2: "بديل", err: "حدث خطأ: {e}", dbLimit: "⚠️ نفدت حصة الخادم المجانية لليوم، وتتجدد عند 00:00 UTC." },
  ko: { goneT: "🚪 신청 후 탈퇴", goneNote: "이벤트 명단에 체크된 뒤 시작 전에 연맹을 나간 사람. 플레이어 ID로 기록해서 이름을 바꾸거나 나중에 돌아와도 알아볼 수 있어요. 확정(✅ 또는 🟡)했던 사람은 불참 1회로 똑같이 셉니다.", goneEv: "이벤트", goneRep: "답변", goneNow: "지금 있는 곳", goneBack: "복귀", goneTip: "연맹 탈퇴", regSec: "① 등록: 누가 답했나", regHint: "응답(✅ 확정 · ❌ 못 옴 · ⏳ 미응답)과 🟡 믿을 수 있는 멤버는 순위 탭의 체크한 이름 옆에서 정해요. 🔄 계획대로 명단 갱신으로 가져와요. 이름을 누르면 “후보”, ×는 제거.", regCount: "✅ 확정 {y} · 🟡 믿을 만한 미응답 {s} → 등록 가능 {r}명 · ⏳ 미응답 {w} · ❌ 못 옴 {n}", copyWait: "📋 미응답자 복사", copyReg: "📋 등록 명단 복사", safeOn: "🟡 믿을 수 있는 멤버 (누르면 해제)", safeOff: "믿을 수 있는 멤버로 표시 (기다리지 않고 등록)", noWait: "모두 답했어요.", planDeleted: "(계획 삭제됨, 명단 유지)", planGoneKeep: "이 명단의 계획은 삭제되었어요. 명단은 지금 그대로 유지돼요.", planSec: "📋 공유 계획 (순위 탭)", planNote: "이벤트마다 순위 탭에서 공유 계획을 만들고 사람을 체크하면(후보 표시 가능) 여기에 출석 명단이 생깁니다.", planOther: "계획 제목의 날짜({p})가 이 명단의 날({l})과 달라서, 옛 명단을 지키려고 갱신하지 않았어요. 돌아가서 계획 카드의 출석 명단 만들기를 눌러 새로 만드세요.", bkT: "🗄️ 백업 (관리자)", bkNote: "서버가 매일 한 번 모든 명단을 복사하고(60일 보관) 삭제된 명단도 한 부 남겨요. 삭제됐거나 지금과 다른 명단이 여기 나오고 복원할 수 있어요.", bkGone: "삭제됨", bkDiff: "지금과 다름", bkPut: "복원", bkNone: "삭제되거나 바뀐 명단이 없어요.", bkAsk: "이걸 복원할까요? 지금 버전은 먼저 백업돼요.", blT: "🚫 불참 블랙리스트", blNote: "모든 이벤트를 합쳐 2번 이상 안 나온 사람 (같은 날 Legion 1·2는 한 번, 양해·후보·아직 체크 안 한 명단은 제외). 📊 명단에도 🚫로 표시돼요.", blNone: "아직 2번 이상 안 나온 사람이 없어요.", makeList: "출석 명단 만들기", noPlans: "아직 공유 계획이 없어요. 순위 탭에서 계획을 만들고 사람을 체크하세요.", reload: "🔄 계획대로 명단 갱신", reloaded: "계획대로 명단을 갱신했어요 (출석 표시는 유지).", planGone: "이 명단의 계획이 삭제되었어요.", title: "📋 출석", sub: "이벤트마다 시트 하나(성검, 삼대 연맹전…); 시트의 각 날짜가 명단 하나: 온다고 한 사람(후보 표시 가능), 전투 후 실제로 온 사람. 불참은 누적: 2번째 주황, 3번째 빨강; ⭐ = 전투력 상위 20.", login: "출석 명단을 보려면 Discord로 로그인하세요.", loginBtn: "Discord로 로그인",
    newBtn: "＋ 옛 명단 추가", oldNote: "📜 옛 명단: 그때 누가 배치됐는지만 기록 (이 페이지가 명단을 저장하기 전 전투, 또는 체크 안 한 전투). 출석 체크가 없어서 불참이나 출석률에 들어가지 않아요. 첫 줄에 “10/4 SS Legion 2” 같은 제목을 붙이면 날짜와 Legion이 채워지고, 그 아래에 이름을 붙이세요.", sheet: "이벤트 시트", sheetPh: "이벤트 (예: 성검 쟁탈, 삼대 연맹전)", date: "날짜", plan: "순위 탭의 공유 계획에서 가져오기", planNone: "(가져오지 않고 직접 추가)", planHint: "명단 하나에 계획 하나. 군단이 둘이면 명단을 둘 만드세요.", create: "명단 만들기",
    confirmed: "① 온다고 한 사람", paste: "명단 붙여넣기 (한 줄에 하나 또는 쉼표로 구분)", shot: "📷 또는 투표자 스크린샷 업로드", match: "명단과 대조", ocrWait: "읽는 중…", matched: "{n}명 일치", miss: "못 찾음 (직접 추가): {list}", addMember: "직접 추가…", subHint: "이름을 누르면 “후보” 전환, ×는 제거. 후보의 불참은 세지 않아요.",
    present: "② 전투 후: 누가 왔나", presentNote: "이름을 눌러 전환: ✓ 옴 · X 불참 · 🛌 양해 (세지 않음)", allPresent: "전원 참석", allN: "(모든 이벤트 합계 {n})", keysLine: "Keys: X = 불참 · 노랑 = 1번째 · 주황 = 2번째 · 빨강 = 3번째 이상 (모든 이벤트 합산) · 🛌 = 양해 · 후보 · ⭐ = 상위 20 (자동 집계)",
    save: "저장", saved: "저장됨.", del: "이 명단 삭제", delAsk: "이 명단을 삭제할까요?", back: "‹ 전체 시트", empty: "아직 명단이 없어요. “＋ 새 명단”을 누르세요.",
    rate: "출석률", rateNote: "참석한 주전 ÷ 주전 인원 (양해·후보 제외). 같은 날 Legion 1과 2는 한 번으로 쳐요 (한 사람은 하나만 참가 가능).", missN: "불참", events: "횟수", name: "멤버", noData: "멤버 명단을 불러오지 못해 이름을 대조할 수 없어요.",
    copy: "Discord용 복사", copied: "복사됨", nobody: "아직 아무도 없어요.", sub2: "후보", err: "문제가 생겼어요: {e}", dbLimit: "⚠️ 서버의 오늘 무료 할당량을 다 썼어요. UTC 00:00에 초기화돼요." },
};
let lang = OFFICER.lang;
const t = (k, v = {}) => String((T[lang] && T[lang][k]) ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
const token = () => { try { return localStorage.getItem(DISCORD_LS); } catch (e) { return null; } };
const core = (s) => String(s || "").normalize("NFKC").toLowerCase().replace(/nexus/g, "").replace(/[^\p{L}\p{N}]/gu, "");
let roster = null, plans = {}, events = [], cur = null, lastErr = null, busy = false;
const canEdit = () => OFFICER.can("attend", "edit");
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const S = (x) => String(x);

async function api(op, extra = {}) {
  const r = await fetch(AUTH_API + "/attend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), ...W_BODY, op, ...extra }) });
  const j = await r.json().catch(() => ({ error: "network" }));
  if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if (!r.ok || j.error) throw Object.assign(new Error(j.error || "HTTP " + r.status), { code: j.error, detail: j.detail });
  return j;
}
const errText = (e) => (e.code === "db_limit" || /limit|exceed|quota|allow/i.test(String(e.message))) ? t("dbLimit") : t("err", { e: e.message + (e.detail ? " — " + [].concat(e.detail).join("; ").slice(0, 160) : "") });

function matchNames(names) {
  const hit = [], miss = [];
  for (const nm of names) {
    const c = core(nm); if (!c) continue;
    let m = roster.members.filter((x) => core(x.name) === c);
    if (!m.length && c.length >= 3) m = roster.members.filter((x) => core(x.name).includes(c) || c.includes(core(x.name)));
    if (m.length === 1) hit.push({ id: S(m[0].id), name: m[0].name }); else miss.push(nm + (m.length > 1 ? " (?)" : ""));
  }
  return { hit, miss };
}
/* 🟡 safe players: registered without waiting for their reply (Nia's yellow). One list for all events, kept on the Worker. */
let SAFE = new Set();
/* registration step (lists made 2026-10-30 – 2026-12-12 have reg: 1; new lists reg: 0 again since we stopped asking who will come, Sherry 2026-12-13): rep "y" confirmed · "n" can't come · none = no reply yet.
   Who counts (is registered, and can miss): confirmed, or safe and not "can't". Older lists: everyone on them had confirmed. */
const isSafe = (m) => m.safe || SAFE.has(S(m.id));
const inList = (ev, m) => !ev.reg || m.rep === "y" || ((ev === cur ? isSafe(m) : !!m.safe) && m.rep !== "n");   // saved lists keep the 🟡 they were saved with
const regOf = (ev) => { const c = slot(ev).confirmed, sf = (m) => ev === cur ? isSafe(m) : !!m.safe;
  const y = c.filter((m) => m.rep === "y").length, n = c.filter((m) => m.rep === "n").length, s = c.filter((m) => !m.rep && sf(m)).length; return { y, n, s, w: c.filter((m) => !m.rep && !sf(m)).length, r: y + s }; };
const top20 = () => { if (!roster) return new Set(); return new Set([...roster.members].filter((m) => m.power > 0).sort((a, b) => b.power - a.power).slice(0, 20).map((m) => S(m.id))); };
let TOP = new Set();
const star = (id) => TOP.has(S(id)) ? "⭐ " : "";
/* one list per record: ev.slots[0] */
const slot = (ev) => ev.slots[0];
const statusOf = (sl, id) => { id = S(id); return sl.present.map(S).includes(id) ? "ok" : sl.excused.map(S).includes(id) ? "ex" : "no"; };
/* starters only (subs don't count as misses): id → { name, miss } */
const missesOf = (ev) => { const out = new Map(); if (ev.old) return out; const sl = slot(ev); for (const m of sl.confirmed) { if (m.sub || !inList(ev, m)) continue; const st = statusOf(sl, m.id); if (st !== "ex") out.set(S(m.id), { name: m.name, miss: st === "no" }); } return out; };
const rateOf = (ev) => { const m = [...missesOf(ev).values()]; const n = m.length, ok = m.filter((x) => !x.miss).length; return { n, ok, pct: n ? Math.round(ok / n * 100) : null }; };
/* 📋 two fixed sheets (Sherry 2026-12-08): Swordland Showdown (SS) and Tri-Alliance Clash (TAC). Saved under the English name, shown in the viewer's
   language (old lists typed in any language, "Tri Alliance Clash" etc. land on the same sheet). Which one: "SS" / "TAC" in the list title first
   (the Ranking plan's name, e.g. "11/28 TAC Legion 1"), else the saved sheet. Anything else stays its own sheet. */
const KINDS = ["Swordland Showdown", "Tri-Alliance Clash"];
const kname = (k) => { const n = typeof EVENT_NAMES !== "undefined" && EVENT_NAMES[k]; return (n && (n[lang] || n.en)) || k; };
const kcore = (x) => String(x || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const kindByName = (n) => { const c = kcore(n); if (!c) return ""; for (const k of KINDS) { const all = typeof EVENT_NAMES !== "undefined" && EVENT_NAMES[k] ? Object.values(EVENT_NAMES[k]) : []; if ([k, ...all].some((x) => kcore(x) === c)) return k; } return c === "ss" ? KINDS[0] : c === "tac" ? KINDS[1] : ""; };
const kindByTitle = (n) => { n = String(n || ""); return /\bTAC\b|tri[\s-]*alliance|三盟/i.test(n) ? KINDS[1] : /\bSS\b|swordland|聖劍|圣剑/i.test(n) ? KINDS[0] : ""; };
const kindOf = (ev) => kindByTitle(slot(ev).name) || kindByName(ev.sheet || ev.title);
const ssName = () => kname(KINDS[0]);
const sheetOf = (ev) => { const k = kindOf(ev); return k ? kname(k) : (ev.sheet || ev.title || "").trim(); };
/* misses counted over ALL event sheets together (Swordland, Tri-Alliance… — Sherry, 2026-11-01: two misses on different lists are already a warning),
   this record and every saved one up to its date */
function missCounts(ev) {
  const cnt = new Map(), list = [ev, ...events.filter((e) => e.id !== ev.id && dayOf(e) <= dayOf(ev))];
  for (const [, evs] of byDay(list)) for (const [id, v] of dayMisses(evs)) if (v.miss) cnt.set(id, (cnt.get(id) || 0) + 1);
  return cnt;
}
/* 📅 one battle day (Sherry 2026-12-08): a player can only play in one Legion, so Legion 1 + Legion 2 of the same day are one event.
   The day comes from the date in the list's title ("12/6 Legion 1"), else the list's date; the Legion from "Legion 1" / "L2" / "軍團 1" in the title. */
const dayOf = (ev) => { const nm = `${slot(ev).name || ""} ${ev.sheet || ev.title || ""}`, m = nm.match(/(?:^|[^\d])(\d{1,2})[\/.](\d{1,2})(?!\d)/), d = ev.date || "";
  if (!m) return d; const y = +(d.slice(0, 4) || new Date().getUTCFullYear()); return `${y}-${String(+m[1]).padStart(2, "0")}-${String(+m[2]).padStart(2, "0")}`; };
/* the m/d in a plan's name as a day (null when it has none); a plan reused for a later battle (renamed to the new date) must get a new list, not overwrite the old one (2026-12-08: 11/1 Legion 1 went missing) */
const planDay = (p) => { const m = String((p && p.name) || "").match(/(?:^|[^\d])(\d{1,2})[\/.](\d{1,2})(?!\d)/); if (!m) return null; const now = new Date(), d = new Date(Date.UTC(now.getUTCFullYear(), +m[1] - 1, +m[2])); if (d.getTime() > now.getTime() + 200 * 864e5) d.setUTCFullYear(d.getUTCFullYear() - 1); return d.toISOString().slice(0, 10); };
const legOf = (ev) => { const nm = slot(ev).name || "", m = nm.match(/(?:legion|軍團|军团|legião|군단|الفيلق)\s*(\d)|\bL\s*(\d)\b/i); return m ? "Legion " + (m[1] || m[2]) : nm; };
const byDay = (list) => { const g = new Map(); for (const e of list) { const k = sheetOf(e) + "|" + dayOf(e); if (!g.has(k)) g.set(k, []); g.get(k).push(e); } for (const [, l] of g) l.sort((a, b) => legOf(a).localeCompare(legOf(b))); return g; };
/* starters of one day over its Legions: showed up in any of them = present; missed (and never showed up) = miss; only excused = left out */
const dayMisses = (evs) => { const out = new Map(); for (const e of evs) for (const [id, v] of missesOf(e)) { const o = out.get(id); if (!o) out.set(id, { ...v, leg: legOf(e) }); else if (o.miss && !v.miss) out.set(id, { ...v, leg: legOf(e) }); } return out; };
/* 🚫 no-show blacklist (Sherry 2026-12-08): misses per battle day over every saved list of every event, all time; lists nobody has been marked on yet don't count.
   Shared with 📊 Roster (OFFICER.attMisses) so both show the same numbers. */
const normEv = (e) => { const sl = (e.slots || [])[0] || {}; return { ...e, reg: e.reg ? 1 : 0, sheet: e.sheet || e.title || "", slots: [{ name: sl.name || "", confirmed: (sl.confirmed || []).map((m) => ({ ...m, id: S(m.id) })), present: (sl.present || []).map(S), excused: (sl.excused || []).map(S) }] }; };
function attMisses(list) {
  const out = new Map(), marked = list.filter((e) => slot(e).present.length || slot(e).excused.length);
  for (const [, evs] of byDay(marked)) for (const [id, v] of dayMisses(evs)) if (v.miss) { const r = out.get(id) || { name: v.name, n: 0, days: [] }; r.n++; r.name = v.name; r.days.push(`${dayOf(evs[0])} ${kindOf(evs[0]) === KINDS[1] ? "TAC" : kindOf(evs[0]) === KINDS[0] ? "SS" : sheetOf(evs[0])}`); out.set(id, r); }
  for (const r of out.values()) r.days.sort();
  return out;
}
OFFICER.attMisses = (raw) => attMisses((raw || []).map(normEv));
const dayRate = (evs) => { const m = [...dayMisses(evs).values()]; const n = m.length, ok = m.filter((x) => !x.miss).length; return { n, ok, pct: n ? Math.round(ok / n * 100) : null }; };
const nth = (n) => n === 1 ? "1st" : n === 2 ? "2nd" : n === 3 ? "3rd" : n + "th";

/* ---------- views ---------- */
function applyTexts() {
  document.documentElement.lang = HTML_LANG(lang);
  $("at_title").textContent = t("title"); $("at_sub").textContent = t("sub");
  $("at_login").innerHTML = `<p style="margin:0 0 10px">${esc(t("login"))}</p><a class="btn" style="background:#5865F2;border-color:#5865F2;color:#fff;font-weight:700" href="${esc(discordStart())}">${esc(t("loginBtn"))}</a>`;
  $("at_newBtn").textContent = t("newBtn"); $("at_back").textContent = t("back");
  $("at_newBtn").onclick = () => { cur = { id: rid(), plan: "", reg: 0, old: 1, title: KINDS[0], sheet: KINDS[0], date: "", slots: [{ name: "", confirmed: [], present: [], excused: [] }] }; render(); };   // 📜 old list (Sherry 2026-12-13): who was put in before the page kept lists; no attendance marks
  render();
}
function render() {
  const logged = !!((OFFICER.user && token()) || OFFICER.pw);
  $("at_login").hidden = logged; $("at_app").hidden = !logged;
  if (!logged) return;
  $("at_list").hidden = !!cur; $("at_edit").hidden = !cur; $("at_newBtn").hidden = !!cur || !canEdit();
  if (cur) renderEdit(); else renderList();
}
/* 🚪 Registered, then left: everyone marked left on a saved list — one row per player ID (a new name or a return doesn't hide them) */
function goneHtml() {
  const rows = new Map(), here = new Set(((roster && roster.members) || []).map((m) => S(m.id)));
  for (const ev of [...events].sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.at - a.at)) for (const m of slot(ev).confirmed) { if (!m.left) continue;
    const r = rows.get(S(m.id)) || { name: m.name, evs: [] }; r.evs.push({ ev, m }); rows.set(S(m.id), r); }
  if (!rows.size) return "";
  const repTxt = (ev, m) => (!ev.reg ? "✅" : m.rep === "y" ? "✅" : m.rep === "n" ? "❌" : m.safe ? "🟡" : "⏳") + (m.sub ? ` <small class="muted">${esc(t("sub2"))}</small>` : "");
  return `<div class="card at-sheet at-gone"><h3 style="margin:0 0 4px">${esc(t("goneT"))} · ${rows.size}</h3><div class="muted" style="font-size:12.5px;margin-bottom:6px">${esc(t("goneNote"))}</div>
    <table class="at-sum"><thead><tr><th>${esc(t("name"))}</th><th>ID</th><th>${esc(t("goneEv"))}</th><th>${esc(t("goneRep"))}</th><th>${esc(t("goneNow"))}</th></tr></thead><tbody>${[...rows.entries()].map(([id, r]) =>
      `<tr><td><bdi>${esc(r.name)}</bdi></td><td class="muted">${esc(id)}</td><td>${r.evs.map((x) => `${esc(sheetOf(x.ev))} ${esc(x.ev.date || "")}${slot(x.ev).name ? ` <span class="muted"><bdi>${esc(slot(x.ev).name)}</bdi></span>` : ""}`).join("<br>")}</td><td>${r.evs.map((x) => repTxt(x.ev, x.m)).join("<br>")}</td><td>${here.has(id) ? esc(t("goneBack")) : esc(GONE.now.get(id) || "—")}</td></tr>`).join("")}</tbody></table></div>`;
}
function blackHtml() {
  const bl = [...attMisses(events)].filter(([, r]) => r.n >= 2).sort((a, b) => b[1].n - a[1].n || a[1].name.localeCompare(b[1].name));
  return `<div class="card at-sheet at-black"><h3 style="margin:0 0 4px">${esc(t("blT"))}${bl.length ? " · " + bl.length : ""}</h3><div class="muted" style="font-size:12.5px;margin-bottom:6px">${esc(t("blNote"))}</div>${bl.length ? `<table class="at-sum"><thead><tr><th>${esc(t("name"))}</th><th>${esc(t("missN"))}</th><th>${esc(t("date"))}</th></tr></thead><tbody>${bl.map(([id, r]) => `<tr class="${r.n >= 3 ? "red" : "orange"}"><td>${star(id)}<bdi>${esc(r.name)}</bdi></td><td><b>${r.n}</b></td><td class="muted">${r.days.map(esc).join("<br>")}</td></tr>`).join("")}</tbody></table>` : `<div class="muted">${esc(t("blNone"))}</div>`}</div>`;
}
function renderList() {
  const err = lastErr ? `<div class="msg warn">${esc(errText(lastErr))}</div>` : "";
  let h = err + plansHtml() + blackHtml();
  if (!events.length) { $("at_list").innerHTML = h; wirePlans(); return; }
  const sheets = new Map();
  for (const ev of events) { const k = sheetOf(ev); if (!sheets.has(k)) sheets.set(k, []); sheets.get(k).push(ev); }
  // misses of each member over every sheet, one battle day = one event (each sheet's recent 8 days), so the colours count all events together
  const allMiss = new Map();
  for (const [, l] of sheets) [...byDay(l).values()].sort((a, b) => dayOf(b[0]).localeCompare(dayOf(a[0]))).slice(0, 8)
    .forEach((evs) => { for (const [id, v] of dayMisses(evs)) if (v.miss) allMiss.set(id, (allMiss.get(id) || 0) + 1); });
  for (const [name, list] of sheets) {
    const days = [...byDay(list).values()].sort((a, b) => dayOf(b[0]).localeCompare(dayOf(a[0])) || b[0].at - a[0].at);
    // per-member misses on this sheet (recent 8 days), for the summary. The marks read left → right = oldest → newest (Sherry 2026-11-17: time goes from left to right)
    const recent = days.slice(0, 8), rows = new Map();
    recent.forEach((evs, i) => { for (const [id, v] of dayMisses(evs)) { const r = rows.get(id) || { name: v.name, n: 0, miss: 0, seq: [] }; r.n++; if (v.miss) r.miss++; r.seq[i] = v.miss ? "X" : "✓"; r.name = v.name; rows.set(id, r); } });
    const bad = [...rows.entries()].filter(([, r]) => r.miss > 0).sort((a, b) => b[1].miss - a[1].miss || (TOP.has(b[0]) - TOP.has(a[0])) || a[1].name.localeCompare(b[1].name));
    const tot = (id, r) => Math.max(r.miss, allMiss.get(id) || 0), cls = (id, r) => tot(id, r) >= 3 ? "red" : tot(id, r) === 2 ? "orange" : "";
    h += `<div class="card at-sheet"><h3 style="margin:0 0 6px" dir="auto">${esc(name || "—")}</h3>
      <table class="at-sum"><thead><tr><th>${esc(t("date"))}</th><th>${esc(t("rate"))}</th><th></th></tr></thead><tbody>${days.map((evs) => { const r = dayRate(evs);
        return `<tr><td>${esc(dayOf(evs[0]))}</td><td><b>${r.pct == null ? "—" : r.pct + "%"}</b> <span class="muted">${r.ok}/${r.n}</span></td><td>${evs.map((ev) => { const q = rateOf(ev); return `<button type="button" class="btn small at-ev" data-id="${esc(ev.id)}"><bdi>${esc(legOf(ev) || "—")}</bdi> <span class="muted">${ev.old ? "📜 " + slot(ev).confirmed.length : q.ok + "/" + q.n}</span> ›</button>`; }).join(" ")}</td></tr>`; }).join("")}</tbody></table>
      <div class="muted" style="font-size:12px;margin-top:4px">${esc(t("rateNote"))}</div>` +
      (bad.length ? `<table class="at-sum" style="margin-top:10px"><thead><tr><th>${esc(t("name"))}</th><th>${esc(t("missN"))}</th><th>${esc(t("events"))}</th><th></th></tr></thead><tbody>${bad.map(([id, r]) => `<tr class="${cls(id, r)}"><td>${star(id)}<bdi>${esc(r.name)}</bdi></td><td><b>${r.miss}</b>${tot(id, r) > r.miss ? ` <span class="muted">${esc(t("allN", { n: tot(id, r) }))}</span>` : ""}</td><td>${r.n}</td><td class="seq">${recent.map((_, i) => r.seq[recent.length - 1 - i] || "·").join(" ")}</td></tr>`).join("")}</tbody></table>` : "") + `</div>`;
  }
  h += goneHtml();
  if (OFFICER.isAdmin && OFFICER.isAdmin()) h += `<details class="card at-bk" id="at_bk"><summary><b>${esc(t("bkT"))}</b></summary><div class="muted" style="font-size:12.5px;margin:6px 0">${esc(t("bkNote"))}</div><div id="at_bkBody">…</div></details>`;
  $("at_list").innerHTML = h;
  if ($("at_bk")) $("at_bk").ontoggle = () => { if ($("at_bk").open) loadBk(); };
  $("at_list").querySelectorAll(".at-ev").forEach((b) => b.onclick = () => { cur = JSON.parse(JSON.stringify(events.find((e) => e.id === b.dataset.id))); render(); });
  wirePlans();
}
/* 🗄️ backup (admins, 2026-12-08): lists the server copied that are deleted or differ from now; Restore puts one back */
async function loadBk() {
  const box = $("at_bkBody"); if (!box) return; box.textContent = "…";
  try { const r = await api("bk"); const l = r.events || [];
    box.innerHTML = l.length ? `<table class="at-sum"><tbody>${l.map((e) => `<tr><td>${esc(sheetOf(e))} ${esc(dayOf(e))} <span class="muted"><bdi>${esc(slot(e).name || "")}</bdi></span></td><td class="muted">${esc(t(e.gone ? "bkGone" : "bkDiff"))} · ${esc(String(e.bk).replace(/^del:/, "").slice(0, 16).replace("T", " "))}</td><td style="text-align:end"><button type="button" class="btn small at-bkput" data-day="${esc(e.bk)}" data-id="${esc(e.id)}">${esc(t("bkPut"))}</button></td></tr>`).join("")}</tbody></table>` : `<div class="muted">${esc(t("bkNone"))}</div>`;
    box.querySelectorAll(".at-bkput").forEach((b) => b.onclick = async () => { if (b.dataset.ok !== "1") { b.dataset.ok = "1"; b.textContent = t("bkAsk"); return; }
      b.disabled = true; try { await api("bkput", { day: b.dataset.day, id: b.dataset.id }); await load(); } catch (e) { box.textContent = errText(e); } }); }
  catch (e) { box.textContent = errText(e); }
}
/* 📋 one shared plan (Ranking tab) = one event: its attendance list is made from here */
const planList = () => Object.entries(plans).filter(([, p]) => (p.picked || []).length).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
function plansHtml() {
  const pl = planList();
  const rows = pl.map(([id, p]) => { const n = (p.picked || []).length, k = (p.subs || []).length, ev = events.filter((e) => e.plan === id).sort((a, b) => (b.date || "").localeCompare(a.date || ""))[0];
    return `<tr><td><b><bdi>${esc(p.name || id)}</bdi></b> <span class="muted">${n - k}${k ? " +" + k + " " + esc(t("sub2")) : ""}</span></td><td style="text-align:end">${ev && canEdit() && planDay(p) && planDay(p) !== dayOf(ev) ? `<button type="button" class="btn small at-make" data-plan="${esc(id)}">${esc(t("makeList"))} · ${esc(planDay(p))}</button> ` : ""}${ev ? `<button type="button" class="btn small at-open" data-id="${esc(ev.id)}">${esc(ev.date || "")}${ev.reg ? (() => { const r = regOf(ev); return ` · ✅ ${r.y}${r.s ? " + 🟡 " + r.s : ""}${r.w ? " · ⏳ " + r.w : ""}`; })() : ""} ›</button>` : canEdit() ? `<button type="button" class="btn small at-make" data-plan="${esc(id)}">${esc(t("makeList"))}</button>` : ""}</td></tr>`; }).join("");
  // a plan deleted on the Ranking tab just disappears from this card (Sherry 2026-11-15); the lists made from it stay in their event table below
  const goneRows = "";
  return `<div class="card"><h3 style="margin:0 0 4px">${esc(t("planSec"))}</h3><div class="muted" style="font-size:12.5px;margin-bottom:6px">${esc(t("planNote"))}</div>${pl.length || goneRows ? `<table class="at-sum"><tbody>${rows}${goneRows}</tbody></table>` : `<div class="muted">${esc(t("noPlans"))}</div>`}</div>`;
}
function wirePlans() {
  $("at_list").querySelectorAll(".at-make").forEach((b) => b.onclick = () => createFromPlan(b.dataset.plan));
  $("at_list").querySelectorAll(".at-open").forEach((b) => b.onclick = () => { cur = JSON.parse(JSON.stringify(events.find((e) => e.id === b.dataset.id))); render(); });
}
/* the plan's ticked people → confirmed list (subs flagged). Date guessed from "10/18" in the plan name. */
/* 🚪 someone ticked on the plan who is no longer on the roster stays on the list, marked left: 1 (Sherry 2026-11-17: they used to drop off silently).
   Name: the one this list already had, else the last one in the member history. */
function planPeople(p, old) {
  const byId = new Map(((roster && roster.members) || []).map((m) => [S(m.id), m])), subs = new Set((p.subs || []).map(S));
  const rp = p.rep || {};   // ✅ / ❌ replies are set on the Ranking tab (its ✅ Registration line)
  if (!byId.size) return [];   // no roster: nobody can be told apart
  return (p.picked || []).map((id) => { const k = S(id), m = byId.get(k), o = old && old.get(k);
    const nm = m ? m.name : (o && o.name) || GONE.names.get(k) || "ID " + k;
    return { id: k, name: nm, ...(m ? {} : { left: 1 }), ...(subs.has(k) ? { sub: 1 } : {}), ...(rp[id] === "y" || rp[id] === "n" ? { rep: rp[id] } : {}) }; });
}
let GONE = { names: new Map(), now: new Map() };
const door = (m) => (m.left ? "🚪 " : "");
function createFromPlan(pid) {
  const p = plans[pid]; if (!p) return;
  const now = new Date(); let date = now.toISOString().slice(0, 10);
  const m = String(p.name || "").match(/(\d{1,2})[\/.](\d{1,2})/);
  if (m) { const d = new Date(Date.UTC(now.getUTCFullYear(), +m[1] - 1, +m[2])); if (d.getTime() < now.getTime() - 200 * 864e5) d.setUTCFullYear(d.getUTCFullYear() + 1); date = d.toISOString().slice(0, 10); }
  const k = kindByTitle(p.name) || KINDS[0];
  cur = { id: rid(), plan: pid, reg: 0, title: k, sheet: k, date, slots: [{ name: p.name || "", confirmed: planPeople(p), present: [], excused: [] }] };
  render();
}
function reloadFromPlan() {
  const p = plans[cur.plan], sl = slot(cur); const msg = $("at_msg");
  if (!p) { if (msg) msg.textContent = t("planGone"); return; }
  { const pd = planDay(p); if (pd && pd !== dayOf(cur)) { if (msg) msg.textContent = t("planOther", { p: pd, l: dayOf(cur) }); return; } }
  const old = new Map(sl.confirmed.map((m) => [S(m.id), m]));
  const fresh = planPeople(p, old), keep = new Set(fresh.map((m) => m.id));
  sl.confirmed = fresh.map((m) => { const o = old.get(m.id); let x = o && o.safe ? { ...m, safe: 1 } : m; if (cur.reg && !x.rep && o && o.rep) x = { ...x, rep: o.rep }; return x; });   // replies came from the plan; 🟡 stays. Plans no longer carry replies (2026-12-13), so an older list keeps the replies it has
  if (p.name) sl.name = p.name;   // a renamed plan renames the list too
  sl.present = sl.present.filter((x) => keep.has(S(x))); sl.excused = sl.excused.filter((x) => keep.has(S(x)));
  renderEdit(); $("at_msg").textContent = t("reloaded");
}
function renderEdit() {
  const ro = !canEdit(), sl = slot(cur), cnt = missCounts(cur);
  const reg = !!cur.reg, rg = regOf(cur);
  const repBtn = (m) => reg ? `<button type="button" class="chip-r" disabled>${m.rep === "y" ? "✅" : m.rep === "n" ? "❌" : "⏳"}</button>` : "";
  const safeBtn = (m) => reg ? `<button type="button" class="chip-s${isSafe(m) ? " on" : ""}" title="${esc(t(isSafe(m) ? "safeOn" : "safeOff"))}" disabled>🟡</button>` : "";
  const chips = sl.confirmed.length ? sl.confirmed.map((m) => `<span class="chip${m.sub ? " is-sub" : ""}${reg && !inList(cur, m) ? " out" : ""}${reg && m.rep ? " r-" + m.rep : ""}">${repBtn(m)}<button type="button" class="chip-n" data-sub="${esc(m.id)}" ${ro ? "disabled" : ""}${m.left ? ` title="${esc(t("goneTip"))}"` : ""}>${door(m)}${star(m.id)}<bdi>${esc(m.name)}</bdi>${m.sub ? ` <small>${esc(t("sub2"))}</small>` : ""}</button>${safeBtn(m)}${ro ? "" : `<button type="button" class="chip-x" data-del="${esc(m.id)}">×</button>`}</span>`).join("") : `<span class="muted">${esc(t("nobody"))}</span>`;
  const plist = sl.confirmed.filter((m) => inList(cur, m)).map((m) => { const st = statusOf(sl, m.id), n = st === "no" && !m.sub ? (cnt.get(S(m.id)) || 1) : 0;
    return `<button type="button" class="at-p ${st}${m.sub ? " issub" : ""}${n >= 3 ? " m3" : n === 2 ? " m2" : ""}" data-tog="${esc(m.id)}" ${ro ? "disabled" : ""}>${st === "ok" ? "✓" : st === "ex" ? "🛌" : "X"} ${door(m)}${star(m.id)}<bdi>${esc(m.name)}</bdi>${m.sub ? ` <small>${esc(t("sub2"))}</small>` : ""}${n >= 2 ? ` <small>(${nth(n)})</small>` : ""}</button>`; }).join("");
  const r = rateOf(cur);
  let h = `<div class="card"><div class="row"><select class="inp" id="at_evSheet" ${ro ? "disabled" : ""} style="flex:1;min-width:160px">${(() => { const k = kindOf(cur), own = k ? "" : (cur.sheet || cur.title || "").trim(); return KINDS.map((x) => `<option value="${esc(x)}"${x === k ? " selected" : ""}>${esc(kname(x))}</option>`).join("") + (own ? `<option value="${esc(own)}" selected>${esc(own)}</option>` : ""); })()}</select><input class="inp" id="at_evDate" type="date" value="${esc(cur.date || "")}" ${ro ? "disabled" : ""}><input class="inp" id="at_evSlot" placeholder="Legion 1" value="${esc(sl.name || "")}" ${ro ? "disabled" : ""} style="width:110px">${!ro && cur.plan && plans[cur.plan] ? `<button type="button" class="btn" id="at_reload">${esc(t("reload"))}</button>` : ""}</div>${cur.plan && !plans[cur.plan] && Object.keys(plans).length ? `<div class="muted" style="font-size:12.5px;margin-top:6px">${esc(t("planGoneKeep"))}</div>` : ""}</div>
    <div class="card"><h4>${reg ? esc(t("regSec")) : esc(t("confirmed")) + " · " + sl.confirmed.length}</h4><div class="muted" style="font-size:12.5px;margin-bottom:6px">${esc(t(reg ? "regHint" : "subHint"))}</div>
      ${reg ? `<div class="at-reg"><b>${esc(t("regCount", rg))}</b></div><div class="row" style="margin:6px 0;gap:6px"><button type="button" class="btn small" id="at_cpWait">${esc(t("copyWait"))}</button><button type="button" class="btn small" id="at_cpReg">${esc(t("copyReg"))}</button><span class="msg" id="at_rmsg"></span></div>` : ""}<div class="chips">${chips}</div>
      ${ro ? "" : `<textarea class="inp" id="at_paste" rows="2" placeholder="${esc(t("paste"))}" style="width:100%;margin-top:8px"></textarea>
      <div class="row" style="margin-top:6px;align-items:center"><button type="button" class="btn" id="at_match">${esc(t("match"))}</button><label class="btn" style="cursor:pointer">${esc(t("shot"))}<input type="file" accept="image/*" multiple id="at_shot" hidden></label>
      <select class="inp" id="at_add" style="max-width:200px"><option value="">${esc(t("addMember"))}</option>${roster ? roster.members.filter((m) => !sl.confirmed.some((c) => S(c.id) === S(m.id))).sort((a, b) => a.name.localeCompare(b.name)).map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join("") : ""}</select></div>
      <div class="msg" id="at_pmsg"></div>`}</div>
    ${cur.old ? `<div class="card"><div class="muted" style="font-size:12.5px">${esc(t("oldNote"))}</div></div>` : ""}<div class="card"${cur.old ? " hidden" : ""}><h4>${esc(t("present"))} · ${esc(t("rate"))} ${r.pct == null ? "—" : r.pct + "%"} <span class="muted">(${r.ok}/${r.n})</span></h4>
      <div class="muted" style="font-size:12.5px;margin-bottom:6px">${esc(t("presentNote"))}<br><b>${esc(t("keysLine"))}</b></div>
      ${ro || !sl.confirmed.length ? "" : `<button type="button" class="btn small" id="at_all" style="margin-bottom:6px">${esc(t("allPresent"))}</button>`}<div class="at-plist">${plist}</div></div>
    <div class="row" style="margin-top:4px;align-items:center">${ro ? "" : `<button type="button" class="btn primary" id="at_save">${esc(t("save"))}</button>`}<button type="button" class="btn" id="at_copy">${esc(t("copy"))}</button>${ro || !events.some((e) => e.id === cur.id) ? "" : `<button type="button" class="btn danger" id="at_del">${esc(t("del"))}</button>`}<span class="msg" id="at_msg"></span></div>`;
  if (!roster) h = `<div class="msg warn">${esc(t("noData"))}</div>` + h;
  const box = $("at_edit_body"); box.innerHTML = h;
  wireCopy();
  if (ro) return;
  $("at_evSheet").onchange = (e) => { cur.sheet = cur.title = e.target.value; const k = kindByTitle(slot(cur).name); if (k && k !== e.target.value) slot(cur).name = slot(cur).name.replace(/\bTAC\b|\bSS\b/i, e.target.value === KINDS[1] ? "TAC" : "SS"); renderEdit(); };
  $("at_evDate").oninput = (e) => { cur.date = e.target.value; };
  $("at_evSlot").oninput = (e) => { sl.name = e.target.value; };
  box.querySelectorAll("[data-sub]").forEach((el) => el.onclick = () => { const m = sl.confirmed.find((x) => S(x.id) === el.dataset.sub); if (m) { if (m.sub) delete m.sub; else m.sub = 1; } renderEdit(); });
  box.querySelectorAll("[data-del]").forEach((el) => el.onclick = () => { const id = el.dataset.del; sl.confirmed = sl.confirmed.filter((m) => S(m.id) !== id); sl.present = sl.present.filter((x) => S(x) !== id); sl.excused = sl.excused.filter((x) => S(x) !== id); renderEdit(); });
  $("at_match").onclick = () => { let v = $("at_paste").value;
    if (cur.old) { const ln = v.split("\n")[0].trim(), m = ln.match(/^(\d{1,2})[\/.](\d{1,2})\b/);   // 📜 first line "10/4 SS Legion 2" = date, event, Legion
      if (m) { sl.name = ln.slice(0, 40); const now = new Date(), d = new Date(Date.UTC(now.getUTCFullYear(), +m[1] - 1, +m[2])); if (d.getTime() > now.getTime() + 200 * 864e5) d.setUTCFullYear(d.getUTCFullYear() - 1); cur.date = d.toISOString().slice(0, 10); const k = kindByTitle(ln); if (k) cur.sheet = cur.title = k; v = v.split("\n").slice(1).join("\n"); } }
    addNames(v.split(/[\n,，]+/).map((s) => s.replace(/^[\s\-•*\d.)]+/, "").trim()).filter(Boolean)); };
  $("at_shot").onchange = () => ocr([...$("at_shot").files]);
  $("at_add").onchange = () => { const m = roster && roster.members.find((x) => S(x.id) === $("at_add").value); if (m) addMembers([{ id: S(m.id), name: m.name }]); };
  box.querySelectorAll("[data-tog]").forEach((el) => el.onclick = () => { const id = el.dataset.tog, st = statusOf(sl, id);
    sl.present = sl.present.filter((x) => S(x) !== id); sl.excused = sl.excused.filter((x) => S(x) !== id);
    if (st === "no") sl.present.push(id); else if (st === "ok") sl.excused.push(id);   // no → ok → excused → no
    renderEdit(); });
  if ($("at_all")) $("at_all").onclick = () => { sl.present = sl.confirmed.map((m) => S(m.id)); sl.excused = []; renderEdit(); };
  $("at_save").onclick = save;
  if ($("at_reload")) $("at_reload").onclick = reloadFromPlan;
  if ($("at_del")) $("at_del").onclick = async () => { if (!confirm(t("delAsk"))) return; try { await api("del", { id: cur.id }); events = events.filter((e) => e.id !== cur.id); cur = null; render(); } catch (e) { $("at_msg").textContent = errText(e); } };
}
const copyOut = (txt, el) => navigator.clipboard.writeText(txt).then(() => { if (el) el.textContent = t("copied"); });
function wireReg() {
  if (!cur.reg || !$("at_cpWait")) return;
  const sl = slot(cur), head = `${sheetOf(cur)} ${cur.date || ""}${sl.name ? " — " + sl.name : ""}`;
  $("at_cpWait").onclick = () => { const w = sl.confirmed.filter((m) => !m.rep && !isSafe(m));
    if (!w.length) { $("at_rmsg").textContent = t("noWait"); return; }
    copyOut([`${head} · not replied yet (${w.length}):`, ...w.map((m) => "- " + m.name)].join("\n"), $("at_rmsg")); };
  $("at_cpReg").onclick = () => { const r = regOf(cur), l = sl.confirmed.filter((m) => inList(cur, m));
    copyOut([`${head} · registration: ${r.r} (✅ ${r.y} confirmed + 🟡 ${r.s} safe)`, ...l.map((m) => `- ${m.name}${m.rep === "y" ? "" : " 🟡"}${m.sub ? " (sub)" : ""}`)].join("\n"), $("at_rmsg")); };
}
/* 📋 Copy for Discord (Sherry 2026-12-08): only who didn't show up, for the whole battle day (every Legion of it), grouped by Legion */
function wireCopy() { wireReg(); $("at_copy").onclick = () => {
  const evs = [cur, ...events.filter((e) => e.id !== cur.id && sheetOf(e) === sheetOf(cur) && dayOf(e) === dayOf(cur))].sort((a, b) => legOf(a).localeCompare(legOf(b)));
  const cnt = missCounts(cur), dm = dayMisses(evs), miss = [...dm.entries()].filter(([, v]) => v.miss), r = dayRate(evs);
  const lines = [`${sheetOf(cur)} ${dayOf(cur)} · didn't show up: ${miss.length} of ${r.n}`];
  if (!miss.length) lines.push("Everyone showed up.");
  for (const ev of evs) { const l = miss.filter(([, v]) => v.leg === legOf(ev)); if (!l.length) continue;
    if (evs.length > 1) lines.push("", legOf(ev) || "—");
    for (const [id, v] of l) { const n = cnt.get(id) || 0; lines.push(`- ${v.name}${n >= 2 ? ` (${nth(n)} miss)` : ""}`); } }
  navigator.clipboard.writeText(lines.join("\n")).then(() => { $("at_msg").textContent = t("copied"); }); }; }
function addMembers(list) { const sl = slot(cur); for (const m of list) { const id = S(m.id); if (!sl.confirmed.some((c) => S(c.id) === id)) sl.confirmed.push({ id, name: m.name }); } renderEdit(); }
function addNames(names) {
  if (!roster) return;
  const { hit, miss } = matchNames(names);
  addMembers(hit);
  const el = $("at_pmsg");
  if (el) el.innerHTML = esc(t("matched", { n: hit.length })) + (miss.length ? `<br><span class="warn">${esc(t("miss", { list: miss.join(", ") }))}</span>` : "");
}
async function ocr(files) {
  if (!files.length || busy) return; busy = true;
  const el = $("at_pmsg"); if (el) el.textContent = t("ocrWait");
  try { const images = await Promise.all(files.slice(0, 6).map(shrink)); const r = await api("ocr", { images }); addNames(r.names); }
  catch (e) { if (el) el.textContent = errText(e); }
  busy = false;
}
function shrink(file) { return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.85)); }; img.onerror = rej; img.src = URL.createObjectURL(file); }); }
async function save() {
  const msg = $("at_msg"); msg.textContent = "…";
  for (const m of slot(cur).confirmed) { if (SAFE.has(S(m.id))) m.safe = 1; else delete m.safe; }
  // 🚪 not on the roster any more and didn't show up → marked as left (only on a list of the last 7 days: an old list saved again must not turn old no-shows into leavers)
  { const here = new Set(((roster && roster.members) || []).map((m) => S(m.id))), sl = slot(cur), recent = (cur.date || "") >= new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
    if (here.size && recent) for (const m of sl.confirmed) if (!here.has(S(m.id)) && statusOf(sl, m.id) === "no") m.left = 1; }   // 🟡 as it was for this list (past lists keep their count)
  try { await api("save", { ev: cur }); const i = events.findIndex((e) => e.id === cur.id); const copy = JSON.parse(JSON.stringify(cur)); if (i < 0) events.unshift(copy); else events[i] = copy; msg.textContent = t("saved"); }
  catch (e) { msg.textContent = errText(e); }
}
async function load() {
  lastErr = null;
  try { const r = await api("list"); SAFE = new Set((r.safe || []).map(S)); events = r.events.map((e) => { const sl = (e.slots || [])[0] || {}; return { ...e, plan: e.plan || "", reg: e.reg ? 1 : 0, sheet: e.sheet || e.title || "", slots: [{ name: sl.name || "", confirmed: (sl.confirmed || []).map((m) => ({ ...m, id: S(m.id) })), present: (sl.present || []).map(S), excused: (sl.excused || []).map(S) }] }; }); }
  catch (e) { lastErr = e; }
  render();
}
function init() {
  freshPlans();
  $("at_back").onclick = () => { cur = null; render(); };
  OFFICER.gone.load().then((g) => { GONE = g; if (!cur) render(); }).catch(() => {});
  OfficerData.fetchJsonFast(ROSTER_URL, (d) => { roster = d; TOP = top20(); render(); }).then((d) => { if (d) roster = d; TOP = top20(); render(); }).catch(() => {});
  applyTexts();
}
/* the Ranking tab's shared plans live on the Worker (/plans): read them from there (the old GitHub copy is no longer updated) */
async function freshPlans() {
  try { const r = OFFICER_PAGES.ranking; const p = r && r.freshPlans ? await r.freshPlans() : null; if (p && Object.keys(p).length) { plans = p; render(); return; } } catch (e) {}
  try {
    const r = await fetch(AUTH_API + "/plans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), ...W_BODY, op: "list" }) });
    const j = await r.json(); if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
    if (j.plans) { plans = j.plans; render(); }
  } catch (e) {}
}
function onShow() {
  if ((OFFICER.user && token()) || OFFICER.pw) load(); else render();
  freshPlans();   // plans edited on the Ranking tab just now
}
function setLang(l) { lang = l; applyTexts(); }
OFFICER_PAGES.attend = { init, onShow, applyTexts, setLang };
})();
