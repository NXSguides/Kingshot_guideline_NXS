/* NXS officer page — 🗂️ My workspace (registers OFFICER_PAGES.ws). Sherry 2026-11-22, replanned 2026-11-23.
   A private page per officer (everyone on the 👥 table since 2026-12-02), built around what that person is responsible for:
     🎯 My events    — the events they own (who owns what is kept on the Worker by Discord id), running now or starting within 2 days,
                       with that event's officer to-dos; nothing to type.
     📨 From Sparrow — things Sparrow sent them: tick, or answer if it is a question. On Sparrow's own page this card is "For <person>".
     📣 Kingdom timeline to announce (before the 3rd KvK from now).
     📝 Notes.
   Sparrow's own page has more: today's repeating items, ongoing work, questions to look up, her own list, and her "📤 For Claude" part.
   Stored on the Worker (/ws), apart from every other officer data. Only the person opens their page; Sparrow can also open another
   person's page, read-only. Nothing from it goes to the site AI or to Little Sparrow. No names in this file. */
(function () {
const $ = (id) => document.getElementById(id);
const esc = OFFICER.util.esc;
const DAY = 86400000;
let lang = OFFICER.lang || "en";
const MYEV2 = () => [...new Set([...MYEV, ...((D && D.xev) || [])])];   // ➕ the events this person also follows (their own choice, 2026-12-15)
let TDED = "", TDMSG = "";   // ✏️ the event whose to-dos are being edited here (2026-12-15)
let D = null, MINE = null, VIEW = "", OTHERS = [], PEOPLE = [], OUT = {}, OWNERS = {}, INBOX = [], MYEV = [], MYPARTS = {}, MYDUTY = [], MYCO = {}, SHARED = [], TEAM = [], SHED = null, EDIT = null, ENEV = null, PICK = false, TO = "", BUSY = false, ERR = "", COLSUB = [];
const T = {
  en: { dotT: "Something here is not done yet", csT: "🐦 Column submissions", csNone: "Nothing sent in yet.", csDel: "Remove", csAnon: "no name", stripAB: "🗂️ Today: {a} to-dos, {b} messages from Sparrow → open My workspace", stripA: "🗂️ Today: {a} to-dos → open My workspace", stripB: "🗂️ {b} messages from Sparrow → open My workspace", tdH: "✅ To-dos", igEd: "📋 In-game guides ({n})", igAdd: "+ Add a guide", igNone: "No in-game guides yet.", xevT: "➕ Also remind me about", xevSub: "Events you don't run but want to follow: their to-dos show here too, and your 🛠️ reminders include them.", xevTag: "following", tdSpan: "{n} days in a row", tdAllT: "📋 All event to-dos", tdAllSub: "Every to-do on every event, with who is responsible. Tidy the old ones here; after that each owner keeps their own in 🎯 My events.", tdAllNone: "no one", tdAllEmpty: "No to-dos on any event.", tdB: "{n} d before", tdS: "start day", tdA: "start +{n} d", sbHot: "⚔️ Battle day: tap the final time of each one below — the message, the ⏰ reminders, the day timeline and the 🗺️ map follow.", title: "🗂️ My workspace", lead: "Only you can see this page. The site AI and Little Sparrow never read it.", leadO: "Sparrow can also open it (read only) to check that it works.",
    seeing: "Whose page", mine: "Mine", ro: "👁️ You are looking at {n}'s page. You can't change it.", utc: "UTC",
    tdEd: "✏️ Edit to-dos & guides", tdAdd: "+ To-do", tdSave: "💾 Save", tdErr: "Could not save — try again (needs the officer GitHub key).", tdNone: "No to-dos yet.", ev: "🎯 My events", evNone: "None of your events is running today or starts in the next 2 days.", evLater: "Later", evOther: "Also on today:", evPick: "✏️ Choose my events", evPickFor: "Tick the events this person is responsible for.", evNoPick: "No events chosen yet.",
    respT: "📌 My responsibilities", respEv: "🎯 Events",
    duty: "📌 Standing duties", partPh: "their part of it (optional)", dutyPh: "Standing duties that are not an event — one per line",
    day: "Day {a} of {b}", starts: "starts in {n} d · {d}", ours: "our times", today: "Today", tomorrow: "Tomorrow",
    bearOn: "{b} is on the registration deadline day ({d}, our times {t}).", bearBefore: "{b} is the day before the registration deadline ({d}, our times {t}); none on the deadline day itself.",
    myTime: "your time", nDay: "Day {n}", nDayF: "Which days of the event (optional; 1 = first day, 0 = the day before; several: 1, 3)", nAl: "For which alliance", nLn: "One copy button per line (a poll: the question on one line, each option on its own line)", evn: "🗒️ Event notes & copy texts", evnSub: "Notes and texts to copy, kept per event: a mass message, a poll text, a reminder.", evnPick: "Pick an event", evnPh: "Write a note, or paste the text you will send…", evnAdd: "Add", evnNone: "Nothing for this event yet.", box: "📨 From Sparrow", boxNone: "Nothing right now.", ansPh: "Your answer…", send: "Send", isQ: "It is a question (they can answer here)", boxFor: "📨 For", boxPh: "What do you want to tell or ask them?", copyMsg: "📋 Copy as a message", pvNo: "👁️ Everyone's workspace is their own. Exit preview to see yours.", copied: "Copied ✓", shT: "👥 Shared with me", shTo: "👥 Share with", shV: "👁️ can see", shE: "✏️ can edit", shSee: "Only to see and copy — the sign-up stays yours.", shSb: "🏯 Sanctuary Battle sign-up", sbT: "🏯 Sanctuary Battle sign-up", sbPick: "Tap what we signed up for, then the hours of each (UTC). A new one starts with the hours of the last one.", sbFin: "Friday: tap the final time of each", sbSu: "Sign-up message", sbFi: "Final-times message", sbClr: "🧹 Clear", sbNone: "Nothing picked yet.", sbRm: "⏰ Reminders are set from the final times. The final time can be any of the five hours: the faded ones are hours we did not sign up for.", sel: "Select the text and copy it.", nEv: "Show under an event (optional)", nCp: "📋 Text to copy (a copy button shows next to it)", cpBtn: "📋 Copy", nEvNotes: "📝 Notes", noPeople: "No other admin yet.", answered: "answered", seen: "done", waiting: "waiting",
    ann: "📣 Coming on the kingdom timeline", annSub: "Everything that arrives before the 3rd KvK from now ({d}).", annNone: "Nothing new before then.", inDays: "in {n} days",
    peek: "🔮 Sneak peek", peekSub: "Official previews of coming events, from the Kingshot Wiki. Checked three times a day. Tick one once you have read it.", peekNew: "new", peekNone: "No preview in the last 30 days.", peekLast: "Last one:", todayC: "Today", none: "Nothing for today.", late: "late", rep: "+ Repeating item", daily: "🔁 Every day", event: "📅 With an event", once: "📝 My own", q: "❓ To look up", proj: "🚧 Ongoing", notes: "📝 My notes",
    addPh: "Add… (Enter)", save: "💾 Save", cancel: "Cancel", del: "🗑", edit: "✏️", kind: "Kind", text: "What", note: "Note / next step", evF: "Event", dayN: "Day of the event (1 = first day, 0 = the day before)", at: "Time (UTC, optional)", date: "Date (optional)", ans: "Answer", found: "Found",
    needText: "Write what it is first.", needEv: "Pick an event.", saved: "Saved ✓", saving: "Saving…", conflict: "This page was changed on another device. It has been reloaded — do the change again.", fail: "Could not save. Try again.", loadFail: "Could not load the page." },
  zh: { dotT: "這裡還有事情沒做完", csT: "🐦 專欄投稿", csNone: "還沒有人投稿。", csDel: "刪除", csAnon: "未留名", stripAB: "🗂️ 今天你有 {a} 件待辦、{b} 則 Sparrow 的訊息 → 打開我的工作區", stripA: "🗂️ 今天你有 {a} 件待辦 → 打開我的工作區", stripB: "🗂️ 你有 {b} 則 Sparrow 的訊息 → 打開我的工作區", tdH: "✅ 待辦", igEd: "📋 小攻略（{n}）", igAdd: "+ 新增小攻略", igNone: "還沒有小攻略。", xevT: "➕ 也要提醒我的活動", xevSub: "不是你負責、但想跟著的活動：它們的待辦也會出現在這裡，🛠️ 提醒也會算進去。", xevTag: "跟著", tdSpan: "連續 {n} 天", tdAllT: "📋 全部待辦總覽", tdAllSub: "每個活動的每條待辦，和誰負責。舊的可以在這裡整理掉；之後各負責人在 🎯 我負責的活動裡自己維護。", tdAllNone: "沒人負責", tdAllEmpty: "所有活動都沒有待辦。", tdB: "開始前 {n} 天", tdS: "開始當天", tdA: "開始後 {n} 天", sbHot: "⚔️ 今天是戰鬥日：在下面點每個的最終時間——訊息、⏰ 提醒、當日時間表和 🗺️ 地圖都會跟著更新。", title: "🗂️ 我的工作區", lead: "這一頁只有你自己看得到。網站 AI 和小麻雀都不會讀這裡的內容。", leadO: "Sparrow 也能打開（只能看），用來確認有沒有問題。",
    seeing: "看誰的", mine: "我的", ro: "👁️ 你正在看 {n} 的頁面，不能修改。", utc: "UTC",
    tdEd: "✏️ 編輯待辦和小攻略", tdAdd: "＋ 待辦", tdSave: "💾 儲存", tdErr: "沒有存成功，請再試一次（需要幹部的 GitHub 金鑰）。", tdNone: "還沒有待辦。", ev: "🎯 我負責的活動", evNone: "今天和未來 2 天沒有你負責的活動。", evLater: "之後", evOther: "今天還有：", evPick: "✏️ 選擇我負責的活動", evPickFor: "勾選這個人負責的活動。", evNoPick: "還沒選活動。",
    respT: "📌 我的職責", respEv: "🎯 活動",
    duty: "📌 固定職責", partPh: "負責的部分（可不填）", dutyPh: "不屬於活動的固定職責，一行一項",
    day: "第 {a} 天／共 {b} 天", starts: "{n} 天後開始 · {d}", ours: "我們的時間", today: "今天", tomorrow: "明天",
    bearOn: "{b}在報名截止當天（{d}，我們的時間 {t}）。", bearBefore: "{b}在報名截止前一天（{d}，我們的時間 {t}）；截止當天沒有熊。",
    myTime: "你的時間", nDay: "第 {n} 天", nDayF: "活動的第幾天（可不填；1＝第一天，0＝前一天；多天用逗號：1, 3）", nAl: "要貼到哪個聯盟", nLn: "每一行各一個複製按鈕（投票用：主題一行、選項各一行）", evn: "🗒️ 活動筆記與複製區", evnSub: "每個活動各放各的筆記和要複製的文字：群發訊息、投票文字、提醒。", evnPick: "選一個活動", evnPh: "寫筆記，或貼上之後要傳的文字…", evnAdd: "新增", evnNone: "這個活動還沒有東西。", box: "📨 Sparrow 給我的事", boxNone: "目前沒有。", ansPh: "你的回答…", send: "送出", isQ: "這是一個問題（對方可以在這裡回答）", boxFor: "📨 給", boxPh: "想告訴他或問他什麼？", copyMsg: "📋 複製成訊息", pvNo: "👁️ 每個人的工作區都不一樣。離開預覽就會看到你自己的。", copied: "已複製 ✓", shT: "👥 分享給我的", shTo: "👥 分享給", shV: "👁️ 只能看", shE: "✏️ 可以改", shSee: "對方只能看和複製，報名還是只有你能改。", shSb: "🏯 遺跡爭奪報名", sbT: "🏯 遺跡爭奪報名", sbPick: "點我們報名的遺跡和要塞，再點每一座報名的時段（UTC）。新點的會先帶入上一座的時段。", sbFin: "星期五：點每一座的確定時間", sbSu: "報名訊息", sbFi: "確定時間訊息", sbClr: "🧹 清空", sbNone: "還沒選。", sbRm: "⏰ 提醒會照確定時間自動設定。確定時間可以是五個時段的任何一個：顏色淡的是我們沒報名的時段。", sel: "請選取文字後複製。", nEv: "放在哪個活動下面（可不選）", nCp: "📋 要複製的文字（旁邊會有複製按鈕）", cpBtn: "📋 複製", nEvNotes: "📝 筆記", noPeople: "還沒有其他管理員。", answered: "已回答", seen: "已完成", waiting: "等待中",
    ann: "📣 王國時間表上即將開放的內容", annSub: "從現在算起第 3 次 KvK（{d}）之前會開放的所有內容。", annNone: "那之前沒有新內容。", inDays: "{n} 天後",
    peek: "🔮 活動搶先看", peekSub: "官方的活動預告，來源是 Kingshot Wiki，每天檢查三次。看過就打勾。", peekNew: "新", peekNone: "最近 30 天沒有新的預告。", peekLast: "上一篇：", todayC: "今天要做的", none: "今天沒有項目。", late: "逾期", rep: "＋ 重複的項目", daily: "🔁 每天", event: "📅 跟著活動", once: "📝 我自己的事", q: "❓ 待查問題", proj: "🚧 進行中的事", notes: "📝 我的筆記",
    addPh: "新增…（Enter）", save: "💾 儲存", cancel: "取消", del: "🗑", edit: "✏️", kind: "種類", text: "內容", note: "備註／下一步", evF: "活動", dayN: "活動的第幾天（1＝第一天，0＝前一天）", at: "時間（UTC，可不填）", date: "日期（可不填）", ans: "答案", found: "已查到",
    needText: "請先寫內容。", needEv: "請選一個活動。", saved: "已儲存 ✓", saving: "儲存中…", conflict: "這一頁在另一台裝置上改過，已重新載入，請再改一次。", fail: "儲存失敗，請再試一次。", loadFail: "讀取失敗。" },
  pt: { dotT: "Ainda há algo por fazer aqui", csT: "🐦 Envios para a coluna", csNone: "Nada enviado ainda.", csDel: "Remover", csAnon: "sem nome", stripAB: "🗂️ Hoje: {a} tarefas, {b} mensagens da Sparrow → abrir Meu espaço", stripA: "🗂️ Hoje: {a} tarefas → abrir Meu espaço", stripB: "🗂️ {b} mensagens da Sparrow → abrir Meu espaço", tdH: "✅ Tarefas", igEd: "📋 Guias do jogo ({n})", igAdd: "+ Adicionar guia", igNone: "Ainda sem guias.", xevT: "➕ Também me lembrar de", xevSub: "Eventos que você não comanda mas quer acompanhar: as tarefas deles aparecem aqui e entram nos seus lembretes 🛠️.", xevTag: "acompanhando", tdSpan: "{n} dias seguidos", tdAllT: "📋 Todas as tarefas dos eventos", tdAllSub: "Todas as tarefas de cada evento e quem é o responsável. Arrume as antigas aqui; depois cada responsável cuida das suas em 🎯 Meus eventos.", tdAllNone: "ninguém", tdAllEmpty: "Nenhum evento tem tarefas.", tdB: "{n} d antes", tdS: "dia do início", tdA: "início +{n} d", sbHot: "⚔️ Dia da batalha: toque no horário final de cada um abaixo — a mensagem, os ⏰ lembretes, a linha do tempo do dia e o 🗺️ mapa acompanham.", title: "🗂️ Meu espaço", lead: "Só você vê esta página. A IA do site e o Pardalzinho nunca leem o que está aqui.", leadO: "Sparrow também pode abrir (só leitura) para ver se funciona.",
    seeing: "Página de", mine: "Minha", ro: "👁️ Você está vendo a página de {n}. Não dá para mudar.", utc: "UTC",
    tdEd: "✏️ Editar tarefas e guias", tdAdd: "+ Tarefa", tdSave: "💾 Salvar", tdErr: "Não foi possível salvar — tente de novo (precisa da chave do GitHub dos oficiais).", tdNone: "Ainda não há tarefas.", ev: "🎯 Meus eventos", evNone: "Nenhum evento seu está ativo hoje nem começa nos próximos 2 dias.", evLater: "Depois", evOther: "Hoje também:", evPick: "✏️ Escolher meus eventos", evPickFor: "Marque os eventos pelos quais esta pessoa é responsável.", evNoPick: "Nenhum evento escolhido ainda.",
    respT: "📌 Minhas responsabilidades", respEv: "🎯 Eventos",
    duty: "📌 Funções fixas", partPh: "a parte dela (opcional)", dutyPh: "Funções fixas que não são um evento — uma por linha",
    day: "Dia {a} de {b}", starts: "começa em {n} d · {d}", ours: "nossos horários", today: "Hoje", tomorrow: "Amanhã",
    bearOn: "{b} cai no dia do prazo de inscrição ({d}, nossos horários {t}).", bearBefore: "{b} é no dia antes do prazo de inscrição ({d}, nossos horários {t}); não há urso no dia do prazo.",
    myTime: "seu horário", nDay: "Dia {n}", nDayF: "Quais dias do evento (opcional; 1 = primeiro dia, 0 = dia anterior; vários: 1, 3)", nAl: "Para qual aliança", nLn: "Um botão de copiar por linha (enquete: a pergunta em uma linha, cada opção na sua)", evn: "🗒️ Notas e textos por evento", evnSub: "Notas e textos para copiar, guardados por evento: mensagem em massa, texto de enquete, lembrete.", evnPick: "Escolha um evento", evnPh: "Escreva uma nota ou cole o texto que vai enviar…", evnAdd: "Adicionar", evnNone: "Ainda não há nada para este evento.", box: "📨 De Sparrow", boxNone: "Nada no momento.", ansPh: "Sua resposta…", send: "Enviar", isQ: "É uma pergunta (a pessoa responde aqui)", boxFor: "📨 Para", boxPh: "O que você quer dizer ou perguntar?", copyMsg: "📋 Copiar como mensagem", pvNo: "👁️ Cada pessoa tem o seu próprio espaço. Saia da pré-visualização para ver o seu.", copied: "Copiado ✓", shT: "👥 Compartilhado comigo", shTo: "👥 Compartilhar com", shV: "👁️ pode ver", shE: "✏️ pode editar", shSee: "Só para ver e copiar — a inscrição continua sendo sua.", shSb: "🏯 Inscrição na Batalha do Santuário", sbT: "🏯 Inscrição na Batalha do Santuário", sbPick: "Toque no que inscrevemos e depois nos horários de cada um (UTC). Um novo começa com os horários do anterior.", sbFin: "Sexta-feira: toque no horário final de cada um", sbSu: "Mensagem de inscrição", sbFi: "Mensagem dos horários finais", sbClr: "🧹 Limpar", sbNone: "Nada escolhido ainda.", sbRm: "⏰ Os lembretes são criados a partir dos horários finais. O horário final pode ser qualquer um dos cinco: os apagados são os que não escolhemos na inscrição.", sel: "Selecione o texto e copie.", nEv: "Mostrar em um evento (opcional)", nCp: "📋 Texto para copiar (aparece um botão de copiar)", cpBtn: "📋 Copiar", nEvNotes: "📝 Notas", noPeople: "Ainda não há outro admin.", answered: "respondido", seen: "feito", waiting: "aguardando",
    ann: "📣 Chegando na linha do tempo do reino", annSub: "Tudo o que chega antes do 3º KvK a partir de agora ({d}).", annNone: "Nada novo até lá.", inDays: "em {n} dias",
    peek: "🔮 Prévia de eventos", peekSub: "Prévias oficiais dos próximos eventos, da Kingshot Wiki. Verificado três vezes por dia. Marque quando tiver lido.", peekNew: "novo", peekNone: "Nenhuma prévia nos últimos 30 dias.", peekLast: "A última:", todayC: "Hoje", none: "Nada para hoje.", late: "atrasado", rep: "+ Item que se repete", daily: "🔁 Todo dia", event: "📅 Com um evento", once: "📝 Minhas coisas", q: "❓ Para pesquisar", proj: "🚧 Em andamento", notes: "📝 Minhas notas",
    addPh: "Adicionar… (Enter)", save: "💾 Salvar", cancel: "Cancelar", del: "🗑", edit: "✏️", kind: "Tipo", text: "O quê", note: "Nota / próximo passo", evF: "Evento", dayN: "Dia do evento (1 = primeiro dia, 0 = dia anterior)", at: "Hora (UTC, opcional)", date: "Data (opcional)", ans: "Resposta", found: "Encontrado",
    needText: "Escreva o que é primeiro.", needEv: "Escolha um evento.", saved: "Salvo ✓", saving: "Salvando…", conflict: "Esta página foi mudada em outro aparelho. Ela foi recarregada — faça a mudança de novo.", fail: "Não deu para salvar. Tente de novo.", loadFail: "Não deu para carregar a página." },
  ar: { dotT: "هنا شيء لم يُنجز بعد", csT: "🐦 مشاركات العمود", csNone: "لم يُرسل شيء بعد.", csDel: "حذف", csAnon: "بلا اسم", stripAB: "🗂️ اليوم: {a} مهام، {b} رسائل من Sparrow ← افتح مساحتي", stripA: "🗂️ اليوم: {a} مهام ← افتح مساحتي", stripB: "🗂️ {b} رسائل من Sparrow ← افتح مساحتي", tdH: "✅ المهام", igEd: "📋 أدلة اللعبة ({n})", igAdd: "+ إضافة دليل", igNone: "لا توجد أدلة بعد.", xevT: "➕ ذكّرني أيضًا بـ", xevSub: "فعاليات لست مسؤولًا عنها لكن تريد متابعتها: تظهر مهامها هنا أيضًا وتدخل في تذكيرات 🛠️.", xevTag: "متابَعة", tdSpan: "{n} أيام متتالية", tdAllT: "📋 كل مهام الفعاليات", tdAllSub: "كل مهمة في كل فعالية ومن المسؤول عنها. رتّب القديمة هنا؛ بعد ذلك يحافظ كل مسؤول على مهامه في 🎯 فعالياتي.", tdAllNone: "لا أحد", tdAllEmpty: "لا توجد مهام في أي فعالية.", tdB: "قبل {n} أيام", tdS: "يوم البداية", tdA: "بعد البداية بـ {n} أيام", sbHot: "⚔️ يوم المعركة: اضغط على الوقت النهائي لكل واحد بالأسفل — الرسالة وتذكيرات ⏰ وجدول اليوم و🗺️ الخريطة تتبعه.", title: "🗂️ مساحتي", lead: "أنت فقط ترى هذه الصفحة. ذكاء الموقع والعصفور الصغير لا يقرآن ما فيها أبدًا.", leadO: "يستطيع Sparrow فتحها أيضًا (للعرض فقط) للتأكد من أنها تعمل.",
    seeing: "صفحة مَن", mine: "صفحتي", ro: "👁️ أنت تشاهد صفحة {n}. لا يمكنك تعديلها.", utc: "UTC",
    tdEd: "✏️ تعديل المهام والأدلة", tdAdd: "+ مهمة", tdSave: "💾 حفظ", tdErr: "تعذّر الحفظ — حاول مرة أخرى (يتطلب مفتاح GitHub للمسؤولين).", tdNone: "لا توجد مهام بعد.", ev: "🎯 أحداثي", evNone: "لا يوجد حدث من أحداثك اليوم ولا يبدأ خلال اليومين القادمين.", evLater: "لاحقًا", evOther: "اليوم أيضًا:", evPick: "✏️ اختيار أحداثي", evPickFor: "ضع علامة على الأحداث التي يتولاها هذا الشخص.", evNoPick: "لم تُختر أحداث بعد.",
    respT: "📌 مسؤولياتي", respEv: "🎯 الفعاليات",
    duty: "📌 مهام ثابتة", partPh: "الجزء الخاص به (اختياري)", dutyPh: "المهام الثابتة التي ليست حدثًا — واحدة في كل سطر",
    day: "اليوم {a} من {b}", starts: "يبدأ بعد {n} يوم · {d}", ours: "أوقاتنا", today: "اليوم", tomorrow: "غدًا",
    bearOn: "{b} في يوم انتهاء التسجيل ({d}، أوقاتنا {t}).", bearBefore: "{b} في اليوم السابق لانتهاء التسجيل ({d}، أوقاتنا {t})؛ لا دب في يوم الانتهاء.",
    myTime: "وقتك", nDay: "اليوم {n}", nDayF: "أي أيام من الحدث (اختياري؛ 1 = اليوم الأول، 0 = اليوم السابق؛ عدة أيام: 1, 3)", nAl: "لأي تحالف", nLn: "زر نسخ لكل سطر (تصويت: السؤال في سطر وكل خيار في سطر)", evn: "🗒️ ملاحظات ونصوص لكل حدث", evnSub: "ملاحظات ونصوص للنسخ، محفوظة لكل حدث: رسالة جماعية، نص تصويت، تذكير.", evnPick: "اختر حدثًا", evnPh: "اكتب ملاحظة، أو الصق النص الذي سترسله…", evnAdd: "إضافة", evnNone: "لا شيء لهذا الحدث بعد.", box: "📨 من Sparrow", boxNone: "لا شيء الآن.", ansPh: "إجابتك…", send: "إرسال", isQ: "هذا سؤال (يمكنه الإجابة هنا)", boxFor: "📨 إلى", boxPh: "ماذا تريد أن تخبره أو تسأله؟", copyMsg: "📋 نسخ كرسالة", pvNo: "👁️ لكل شخص مساحته الخاصة. أنهِ المعاينة لترى مساحتك.", copied: "تم النسخ ✓", shT: "👥 تمت مشاركته معي", shTo: "👥 مشاركة مع", shV: "👁️ يرى فقط", shE: "✏️ يمكنه التعديل", shSee: "للعرض والنسخ فقط — التسجيل يبقى لك.", shSb: "🏯 تسجيل معركة المأوى", sbT: "🏯 تسجيل معركة المأوى", sbPick: "اضغط على ما سجّلنا فيه ثم على ساعات كل واحد (UTC). الجديد يبدأ بساعات السابق.", sbFin: "الجمعة: اضغط على الوقت النهائي لكل واحد", sbSu: "رسالة التسجيل", sbFi: "رسالة الأوقات النهائية", sbClr: "🧹 مسح", sbNone: "لم يُختر شيء بعد.", sbRm: "⏰ تُضبط التذكيرات حسب الأوقات النهائية. الوقت النهائي يمكن أن يكون أيًّا من الساعات الخمس: الباهتة هي التي لم نسجّل عليها.", sel: "حدّد النص وانسخه.", nEv: "إظهارها تحت فعالية (اختياري)", nCp: "📋 نص للنسخ (يظهر زر نسخ بجانبه)", cpBtn: "📋 نسخ", nEvNotes: "📝 ملاحظات", noPeople: "لا يوجد مشرف آخر بعد.", answered: "تمت الإجابة", seen: "تم", waiting: "بانتظار",
    ann: "📣 قادم في الجدول الزمني للمملكة", annSub: "كل ما يصل قبل ثالث KvK من الآن ({d}).", annNone: "لا جديد قبل ذلك.", inDays: "بعد {n} يوم",
    peek: "🔮 معاينة الفعاليات", peekSub: "المعاينات الرسمية للفعاليات القادمة، من Kingshot Wiki. يتم التحقق ثلاث مرات يوميًا. ضع علامة بعد قراءتها.", peekNew: "جديد", peekNone: "لا توجد معاينة في آخر 30 يومًا.", peekLast: "آخر واحدة:", todayC: "اليوم", none: "لا شيء لليوم.", late: "متأخر", rep: "+ بند متكرر", daily: "🔁 كل يوم", event: "📅 مع حدث", once: "📝 أموري", q: "❓ للبحث عنه", proj: "🚧 قيد العمل", notes: "📝 ملاحظاتي",
    addPh: "أضف… (Enter)", save: "💾 حفظ", cancel: "إلغاء", del: "🗑", edit: "✏️", kind: "النوع", text: "ماذا", note: "ملاحظة / الخطوة التالية", evF: "الحدث", dayN: "يوم الحدث (1 = اليوم الأول، 0 = اليوم السابق)", at: "الوقت (UTC، اختياري)", date: "التاريخ (اختياري)", ans: "الإجابة", found: "وُجدت",
    needText: "اكتب ما هو أولًا.", needEv: "اختر حدثًا.", saved: "تم الحفظ ✓", saving: "جارٍ الحفظ…", conflict: "تم تعديل هذه الصفحة من جهاز آخر. أُعيد تحميلها — أعد التعديل.", fail: "تعذّر الحفظ. حاول مرة أخرى.", loadFail: "تعذّر تحميل الصفحة." },
  ko: { dotT: "아직 끝나지 않은 일이 있어요", csT: "🐦 칼럼 투고", csNone: "아직 보낸 것이 없어요.", csDel: "삭제", csAnon: "이름 없음", stripAB: "🗂️ 오늘 할 일 {a}개, Sparrow 메시지 {b}개 → 내 작업 공간 열기", stripA: "🗂️ 오늘 할 일 {a}개 → 내 작업 공간 열기", stripB: "🗂️ Sparrow 메시지 {b}개 → 내 작업 공간 열기", tdH: "✅ 할 일", igEd: "📋 게임 내 공략 ({n})", igAdd: "+ 공략 추가", igNone: "아직 공략이 없어요.", xevT: "➕ 이것도 알려 줘", xevSub: "담당은 아니지만 따라가고 싶은 이벤트: 그 할 일도 여기 나오고 🛠️ 알림에도 들어가요.", xevTag: "팔로우", tdSpan: "{n}일 연속", tdAllT: "📋 모든 이벤트 할 일", tdAllSub: "모든 이벤트의 모든 할 일과 담당자. 오래된 것은 여기서 정리하고, 그다음부터는 각 담당자가 🎯 내 이벤트에서 직접 관리합니다.", tdAllNone: "담당자 없음", tdAllEmpty: "어떤 이벤트에도 할 일이 없습니다.", tdB: "{n}일 전", tdS: "시작일", tdA: "시작 후 {n}일", sbHot: "⚔️ 전투일: 아래에서 각각의 최종 시간을 탭하세요 — 메시지, ⏰ 알림, 하루 일정표, 🗺️ 지도가 따라 바뀝니다.", title: "🗂️ 내 작업 공간", lead: "이 페이지는 본인만 볼 수 있어요. 사이트 AI와 작은 참새는 여기 내용을 읽지 않아요.", leadO: "Sparrow도 열어 볼 수 있어요(보기 전용). 문제가 없는지 확인하려는 거예요.",
    seeing: "누구 페이지", mine: "내 것", ro: "👁️ {n}의 페이지를 보고 있어요. 수정할 수 없어요.", utc: "UTC",
    tdEd: "✏️ 할 일·공략 수정", tdAdd: "+ 할 일", tdSave: "💾 저장", tdErr: "저장하지 못했어요 — 다시 시도하세요 (간부 GitHub 키가 필요해요).", tdNone: "아직 할 일이 없어요.", ev: "🎯 내 담당 이벤트", evNone: "오늘과 앞으로 2일 동안 담당 이벤트가 없어요.", evLater: "이후", evOther: "오늘 다른 이벤트:", evPick: "✏️ 내 담당 이벤트 고르기", evPickFor: "이 사람이 담당하는 이벤트에 체크하세요.", evNoPick: "아직 고른 이벤트가 없어요.",
    respT: "📌 내 담당 업무", respEv: "🎯 이벤트",
    duty: "📌 고정 담당", partPh: "맡은 부분 (선택)", dutyPh: "이벤트가 아닌 고정 담당 — 한 줄에 하나",
    day: "{b}일 중 {a}일차", starts: "{n}일 후 시작 · {d}", ours: "우리 시간", today: "오늘", tomorrow: "내일",
    bearOn: "{b}: 등록 마감일에 있어요 ({d}, 우리 시간 {t}).", bearBefore: "{b}: 등록 마감 전날에 있어요 ({d}, 우리 시간 {t}). 마감일에는 없어요.",
    myTime: "내 시간", nDay: "{n}일째", nDayF: "이벤트 며칠째 (선택; 1 = 첫날, 0 = 전날; 여러 날: 1, 3)", nAl: "어느 연맹용", nLn: "줄마다 복사 버튼 하나 (투표: 질문 한 줄, 선택지마다 한 줄)", evn: "🗒️ 이벤트 메모와 복사용 글", evnSub: "이벤트마다 따로 두는 메모와 복사할 글: 단체 메시지, 투표 글, 알림.", evnPick: "이벤트 선택", evnPh: "메모를 쓰거나 보낼 글을 붙여넣으세요…", evnAdd: "추가", evnNone: "이 이벤트에는 아직 아무것도 없어요.", box: "📨 Sparrow가 보낸 것", boxNone: "지금은 없어요.", ansPh: "답변…", send: "보내기", isQ: "질문이에요 (상대가 여기서 답할 수 있어요)", boxFor: "📨 받는 사람", boxPh: "무엇을 알리거나 묻고 싶나요?", copyMsg: "📋 메시지로 복사", pvNo: "👁️ 작업 공간은 사람마다 달라요. 미리보기를 끝내면 내 공간이 보여요.", copied: "복사됨 ✓", shT: "👥 나에게 공유됨", shTo: "👥 공유 대상", shV: "👁️ 보기만", shE: "✏️ 수정 가능", shSee: "보기와 복사만 가능해요. 신청은 계속 본인만 수정해요.", shSb: "🏯 유적 쟁탈 신청", sbT: "🏯 유적 쟁탈 신청", sbPick: "신청한 유적과 성채를 누르고, 각각 신청한 시간(UTC)을 눌러요. 새로 누른 곳은 바로 앞의 시간으로 시작해요.", sbFin: "금요일: 각각의 확정 시간을 눌러요", sbSu: "신청 메시지", sbFi: "확정 시간 메시지", sbClr: "🧹 비우기", sbNone: "아직 고른 것이 없어요.", sbRm: "⏰ 알림은 확정 시간에 맞춰 설정돼요. 확정 시간은 다섯 시간대 중 어느 것이든 될 수 있어요: 흐린 것은 우리가 신청하지 않은 시간이에요.", sel: "텍스트를 선택해 복사하세요.", nEv: "어느 이벤트 아래에 둘지 (선택)", nCp: "📋 복사할 텍스트 (옆에 복사 버튼이 생겨요)", cpBtn: "📋 복사", nEvNotes: "📝 메모", noPeople: "아직 다른 관리자가 없어요.", answered: "답변함", seen: "완료", waiting: "대기 중",
    ann: "📣 왕국 타임라인에 곧 열리는 것", annSub: "지금부터 3번째 KvK({d}) 전에 열리는 모든 것.", annNone: "그 전에 새로 열리는 것이 없어요.", inDays: "{n}일 후",
    peek: "🔮 이벤트 미리보기", peekSub: "다가오는 이벤트의 공식 예고예요 (Kingshot Wiki). 하루 세 번 확인해요. 읽었으면 체크하세요.", peekNew: "새 글", peekNone: "최근 30일 동안 새 예고가 없어요.", peekLast: "지난 글:", todayC: "오늘 할 일", none: "오늘 항목이 없어요.", late: "지남", rep: "+ 반복 항목", daily: "🔁 매일", event: "📅 이벤트와 함께", once: "📝 내 일", q: "❓ 알아볼 것", proj: "🚧 진행 중", notes: "📝 내 메모",
    addPh: "추가… (Enter)", save: "💾 저장", cancel: "취소", del: "🗑", edit: "✏️", kind: "종류", text: "내용", note: "메모 / 다음 단계", evF: "이벤트", dayN: "이벤트 며칠째 (1 = 첫날, 0 = 전날)", at: "시간 (UTC, 선택)", date: "날짜 (선택)", ans: "답", found: "찾음",
    needText: "내용을 먼저 적어 주세요.", needEv: "이벤트를 고르세요.", saved: "저장됨 ✓", saving: "저장 중…", conflict: "다른 기기에서 이 페이지가 바뀌었어요. 다시 불러왔으니 한 번 더 고쳐 주세요.", fail: "저장하지 못했어요. 다시 해 보세요.", loadFail: "페이지를 불러오지 못했어요." } };
const t = (k) => (T[lang] || T.en)[k] ?? T.en[k];
const KINDS = ["daily", "event", "once", "proj", "q"];
const utcDay = (x) => Math.floor(x / DAY) * DAY, iso = (x) => new Date(x).toISOString().slice(0, 10), md = (x) => iso(x).slice(5);
const EV = () => OFFICER_PAGES.events || {};
const norm = (d) => { const o = d && typeof d === "object" ? d : {}; for (const it of Array.isArray(o.items) ? o.items : []) if (it && it.k === "once" && it.ev === "undefined") delete it.ev;   // left by the Worker for a few hours on 2026-12-02
  return { xev: Array.isArray(o.xev) ? o.xev.map(String) : [], v: 1, rev: +o.rev || 0, items: Array.isArray(o.items) ? o.items : [], done: o.done && typeof o.done === "object" ? o.done : {}, ann: o.ann && typeof o.ann === "object" ? o.ann : {}, targets: Array.isArray(o.targets) ? o.targets : [], sb: o.sb && typeof o.sb === "object" ? { w: +o.sb.w || 0, s: o.sb.s && typeof o.sb.s === "object" ? o.sb.s : {}, f: o.sb.f && typeof o.sb.f === "object" ? o.sb.f : {}, xs: o.sb.xs && typeof o.sb.xs === "object" ? o.sb.xs : {}, xf: o.sb.xf && typeof o.sb.xf === "object" ? o.sb.xf : {}, sh: Array.isArray(o.sb.sh) ? o.sb.sh : [] } : { w: 0, s: {}, f: {}, xs: {}, xf: {}, sh: [] } }; };
const isOwner = () => !!(OFFICER.user && OFFICER.user.id === OFFICER.OWNER);
const FULL = () => isOwner() && !VIEW;   // Sparrow's own page has the extra cards
const RO = () => !!VIEW;
/* 👁️ Sparrow previewing someone (👥 Preview as): the tab shows that person's own page, read only, as they see it (2026-12-02) */
const PV = () => (OFFICER.previewAs && isOwner() ? String(OFFICER.previewAs) : "");

async function api(op, extra = {}) {
  const r = await fetch(AUTH_API + "/ws", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), op, ...extra }) });
  const j = await r.json().catch(() => ({ error: "network" }));
  if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if ((!r.ok || j.error) && j.error !== "conflict") throw new Error(j.error || "HTTP " + r.status);
  return j;
}
async function load(uid) {
  const j = await api("get", uid ? { uid } : {});
  if (!uid) { MINE = norm(j.ws); OTHERS = Array.isArray(j.others) ? j.others : []; PEOPLE = Array.isArray(j.people) ? j.people : []; OUT = j.out && typeof j.out === "object" ? j.out : {}; OWNERS = j.owners && typeof j.owners === "object" ? j.owners : {}; COLSUB = Array.isArray(j.colsub) ? j.colsub : []; if (!TO || !PEOPLE.some((p) => p.id === TO)) TO = PEOPLE.length ? PEOPLE[0].id : ""; }
  D = uid ? norm(j.ws) : MINE; VIEW = uid || ""; MYEV = Array.isArray(j.mine) ? j.mine : []; MYPARTS = j.parts && typeof j.parts === "object" ? j.parts : {}; MYDUTY = Array.isArray(j.duties) ? j.duties : []; MYCO = j.co && typeof j.co === "object" ? j.co : {}; SHARED = Array.isArray(j.shared) ? j.shared : []; if (!uid) TEAM = Array.isArray(j.team) ? j.team : []; INBOX = Array.isArray(j.inbox) ? j.inbox : [];
  if (!uid) { sbLocal(); xevLocal(); sbFollow(); }
  return D;
}
/* keep only the ticks that can still matter (daily and event ticks older than 45 days go; 🔮 "peek|date" ticks are not items and stay) */
function prune(d) { const lim = iso(Date.now() - 45 * DAY), ids = new Set(d.items.map((x) => x.id)); for (const k of Object.keys(d.done)) { const [id, day] = k.split("|"); if ((id !== "peek" && !ids.has(id)) || day < lim) delete d.done[k]; } }
async function save() {
  if (RO() || !MINE) return false;
  prune(MINE); BUSY = true; ERR = ""; status(t("saving"));
  try {
    const j = await api("save", { ws: MINE, rev: MINE.rev });
    if (j.error === "conflict") { MINE = norm(j.ws); D = MINE; ERR = t("conflict"); render(); return false; }
    MINE.rev = j.rev; status(t("saved"), "okmsg"); return true;
  } catch (e) { ERR = t("fail"); status(ERR, "warn"); return false; }
  finally { BUSY = false; }
}
function status(txt, cls) { const el = $("ws_msg"); if (el) { el.className = "msg " + (cls || ""); el.textContent = txt; } }
async function call(op, extra) { status(t("saving")); try { const j = await api(op, extra); status(t("saved"), "okmsg"); return j; } catch (e) { ERR = t("fail"); status(ERR, "warn"); return null; } }

/* ---- the shared calendar ---- */
const runsOf = (from, to) => { try { return EV().runs ? EV().runs(from, to) : []; } catch (e) { return []; } };
const evList = () => { try { return EV().list() || []; } catch (e) { return []; } };
const evName = (k) => { try { return EV().evName ? EV().evName(k) : k; } catch (e) { return k; } };
const evEn = (k) => { const e = evList().find((x) => x.id === k); return e ? e.en || k : k; };
const timesOf = (k) => { try { const tm = ((EV().times && EV().times()) || {})[k]; return Array.isArray(tm) ? tm.filter(Boolean) : []; } catch (e) { return []; } };
const todoTxt = (x, en) => String((!en && x[lang]) || x.en || x.zh || "").replace(/\*\*/g, "").trim();
/* the officer to-dos of one run that fall on one day */
/* a duty line with "UTC" and a time range (a shift: "UTC shift 08:00–12:00") also shows the range in the reader's own time (Sherry 2026-12-03) */
function dutyLocal(x) {
  const m = /UTC/i.test(x) && String(x).match(/\b([01]?\d|2[0-4]):([0-5]\d)\s*[–—~-]\s*([01]?\d|2[0-4]):([0-5]\d)\b/); if (!m) return "";
  const loc = (h, mi) => { const d = new Date(); d.setUTCHours(+h % 24, +mi, 0, 0); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const a = loc(m[1], m[2]), b = loc(m[3], m[4]); if (a === String(+m[1] % 24).padStart(2, "0") + ":" + m[2] && !new Date().getTimezoneOffset()) return "";   // already UTC
  return ` <span class="muted">(${esc(t("myTime"))} ${a}–${b})</span>`;
}
/* 📝 the days of its event a note is for (0 = first day); several are allowed, e.g. days 1 and 3 — an older note has one in `due` */
const daysOf = (it) => !it || !it.ev || it.k === "event" ? [] : Array.isArray(it.days) ? it.days.map(Number).filter(isFinite) : it.due != null && isFinite(+it.due) ? [Number(it.due)] : [];
const daysIn = (v) => [...new Set(String(v || "").split(/[^\d-]+/).filter((x) => x !== "" && x !== "-" && isFinite(+x)).map((x) => Math.max(-7, Math.min(30, Math.round(+x) - 1))))].sort((a, b) => a - b).slice(0, 10);
const tdSpanW = (x) => { const n = Math.round(+x.span || 1); return n >= 2 && n <= 7 ? n : 1; };   // 📆 several days in a row: each day its own to-do (id "-d2"…, as on the 📅 Events tab)
const tdDaysW = (x) => [...new Set([Math.round(+x.due || 0), ...(Array.isArray(x.also) ? x.also : []).map((n) => Math.round(+n)).filter(isFinite)])].sort((a, b) => a - b);   // 📅 the same to-do on separate days ("-x<d>" ids, as on 📅 Events)
/* 📋 the in-game guides a to-do points at (td.ig, by title): their text and copy button come with the to-do (Sherry 2026-12-17: they showed on the old 📅 Events to-do cards and were lost when to-dos moved here) */
const tdIg = (e, x) => (Array.isArray(x.ig) ? x.ig : x.ig ? [x.ig] : []).map((n) => String(n || "").trim().toLowerCase()).filter(Boolean).map((n) => ((e && e.ingame) || []).findIndex((g) => String(g.title || "").trim().toLowerCase() === n)).filter((i) => i >= 0).map((i) => ({ k: e.id, i, title: e.ingame[i].title || "", text: e.ingame[i].text || "" }));
const todosOn = (r, day, en) => { const e = evList().find((x) => x.id === r.k), n = Math.round((day - r.st) / DAY); return ((e && e.todo) || []).flatMap((x, i) => tdDaysW(x).map((d) => ({ x, i, d, j: n - d }))).filter(({ x, j }) => j >= 0 && j < tdSpanW(x)).map(({ x, i, d, j }) => ({ at: x.at || "", txt: todoTxt(x, en), ig: tdIg(e, x), id: `${r.k}-${iso(r.st)}-${i}${d !== Math.round(+x.due || 0) ? "-x" + d : ""}${j ? "-d" + (j + 1) : ""}` })).filter((x) => x.txt && forMe(r.k, x.txt)).sort((a, b) => (a.at || "99") < (b.at || "99") ? -1 : 1); };
/* a to-do that names one part of an event (BT1 / BT2 / BT3, lane L1 / L2) is for the person whose part of that event names it:
   someone with "BT2" in their Bear Hunt part does not get the BT1 and BT3 lines. A part that names none of them → everything shows. (Sherry 2026-12-03) */
const PARTS_RE = /\b(BT[1-3]|L[12])\b/g;
function forMe(k, txt) {
  const want = String(txt).match(PARTS_RE), mine = String(MYPARTS[k] || "").match(PARTS_RE);
  if (!want || !mine) return true;
  return ["BT", "L"].every((f) => { const w = want.filter((x) => x.startsWith(f)), m = mine.filter((x) => x.startsWith(f)); return !w.length || !m.length || w.some((x) => m.includes(x)); });
}
/* runs of the given events that are on now or start within 2 days */
function near(ids) { const today = utcDay(Date.now()); return runsOf(today - 40 * DAY, today + 3 * DAY).filter((r) => ids.includes(r.k) && r.en > today && r.st <= today + 2 * DAY).sort((a, b) => a.st - b.st); }
/* Alliance Championship: registration closes on the run's last day — is Bear Hunt on that day, or only the day before? (Sherry 2026-11-23) */
function bearLine(r, en) {
  if (r.k !== "alliance-championship") return "";
  const last = r.st + DAY, bears = runsOf(r.st - DAY, r.st + 2 * DAY).filter((x) => x.k === "bear-hunt").map((x) => x.st), tm = timesOf("bear-hunt").join(", ") || "—";
  const T2 = en ? T.en : (T[lang] || T.en), on = bears.includes(last), before = bears.includes(last - DAY);
  const bn = en ? evEn("bear-hunt") : evName("bear-hunt");
  return (on ? T2.bearOn.replace("{d}", md(last)) : before ? T2.bearBefore.replace("{d}", md(last - DAY)) : "").replace("{b}", bn).replace("{t}", tm);
}
/* 📣 timeline: everything that arrives before the 3rd KvK from now (the R5's rule, 2026-11-22) */
function announce() {
  const today = utcDay(Date.now());
  let bd = 6; try { bd = Number(((EV().times() || {}).days || {}).kvk) || 6; } catch (e) {}   // KvK battle day: day 6 of the run (Saturday) unless 📅 Events says otherwise
  const kv = runsOf(today, today + 120 * DAY).filter((r) => r.k === "kvk").map((r) => r.st + (bd - 1) * DAY).filter((x) => x >= today);
  const lim = kv[2] || 0; let ms = []; try { ms = EV().milestones ? EV().milestones() : []; } catch (e) {}
  return { lim, list: lim ? ms.filter((m) => m.t >= today && m.t < lim) : [] };
}
/* own repeating / dated items that fall on one UTC day: { it, key (tick key), at, late } */
function dueOn(d, day) {
  const out = [], rs = runsOf(day - 45 * DAY, day + 10 * DAY);
  for (const it of d.items) {
    if (it.k === "daily") out.push({ it, key: it.id + "|" + iso(day), at: it.at || "" });
    else if (it.k === "event") { for (const r of rs) if (r.k === it.ev && r.st + (Number(it.due) || 0) * DAY === day) out.push({ it, key: it.id + "|" + iso(r.st), at: it.at || "" }); }
    else if (it.k === "once" && daysOf(it).length) { for (const r of rs) if (r.k === it.ev && daysOf(it).some((n) => r.st + n * DAY === day)) out.push({ it, key: it.id + "|" + iso(day), at: it.at || "" }); }   // a note for day N of an event: comes back on that day of every run
    else if (it.k === "once" && it.date && !it.done && it.date <= iso(day)) out.push({ it, at: it.at || "", late: it.date < iso(day) });
  }
  return out.sort((a, b) => (a.at || "99") < (b.at || "99") ? -1 : (a.at || "99") > (b.at || "99") ? 1 : 0);
}
const isDone = (d, x) => x.key ? !!d.done[x.key] : !!x.it.done;
/* ✅ an officer to-do from 📅 Events: the same tick as on that tab (the person's own, kept on their devices) — 2026-12-02 */
const evDone = (id) => { try { return !!(EV().done && EV().done(id)); } catch (e) { return false; } };
/* a ticked to-do folds its copy text away (Sherry 2026-12-17: "如果已經勾起來了 能不能把底下收起來"); untick to see it again */
const evTask = (x, label) => { const on = evDone(x.id), tx = `${x.at ? `⏰ <b>${esc(x.at)}</b> ` : ""}${label ? `<span class="muted">${esc(label)} · </span>` : ""}${esc(x.txt)}`;
  const row = RO() ? `<div class="ws-evt">${x.at ? "" : "· "}${tx}</div>` : `<label class="ws-row ws-evt${on ? " done" : ""}" style="border:0;padding:2px 0"><input type="checkbox" data-evd="${esc(x.id)}"${on ? " checked" : ""}><span class="ws-tx">${tx}</span></label>`;
  const ig = (on && !RO() ? [] : x.ig || []).map((g) => `${g.title ? `<div class="muted" style="font-size:12.5px;margin-top:4px">📋 ${esc(g.title)}</div>` : ""}${(OFFICER.igParts ? OFFICER.igParts(g.text) : [g.text]).map((tx, p, P) => `<div class="ws-cpl"><div class="ws-cp">${esc(tx)}</div><button type="button" class="btn small" data-igc="${esc(g.k)}:${g.i}:${p}">${esc(t("cpBtn"))}${P.length > 1 ? ` ${p + 1}/${P.length}` : ""}</button></div>`).join("")}`).join("");
  return ig ? `<div style="flex:1;min-width:0">${row}${ig}</div>` : row; };

/* ---- cards ---- */
/* 👥 the other officers on the same event and their part of it (Sherry 2026-12-02: "it should show who is responsible for which part") */
const coHtml = (k) => { const L = MYCO[k] || []; return L.length ? `<details class="ws-co"><summary>👥 ${esc(L.map((x) => x.name).join(" · "))}</summary>${L.map((x) => `<div><b>${esc(x.name)}</b>${x.part ? `: ${esc(x.part)}` : ""}</div>`).join("")}</details>` : ""; };
/* ✏️ an event's officer to-dos, edited here (Sherry 2026-12-15: the 📅 Events tab is an overview; to-dos are kept and edited in the workspace) */
const TDE = () => { try { return EV().todoEd || null; } catch (e) { return null; } };
const tdCan = () => !RO() && !!TDE() && TDE().can();
/* w = where the editor sits ("" = 🎯 My events, "all:" = 📋 All event to-dos): one event can be on both cards, and only one editor may be open —
   two boxes with the same buttons saved the wrong one, so removals on 📋 were lost (Sherry 2026-12-15: "it won't let me delete") */
const tdId = () => TDED.replace(/^all:/, "");
const tdBtn = (k, w = "") => (tdCan() && TDED !== w + k ? `<button type="button" class="btn small" data-tded="${esc(w + k)}">${esc(t("tdEd"))}</button>` : "");
const tdBox = (k, w = "") => (TDED === w + k && tdCan() ? `<h4 class="ws-edh">${esc(t("tdH"))}</h4><div class="ws-tdbox" data-tdbox="${esc(k)}">${TDE().html(k) || `<div class="muted">${esc(t("tdNone"))}</div>`}</div>
  <button type="button" class="btn small" id="ws_tdAdd" style="margin-top:6px">${esc(t("tdAdd"))}</button>
  ${igCan() ? `<h4 class="ws-edh">${esc(t("igEd").replace("{n}", IGE().count(k)))}</h4><div class="ws-tdbox" data-igbox="${esc(k)}">${IGE().html(k) || `<div class="muted">${esc(t("igNone"))}</div>`}</div>
  <button type="button" class="btn small" id="ws_igAdd" style="margin-top:6px">${esc(t("igAdd"))}</button>` : ""}
  <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" class="btn primary small" id="ws_tdSave">${esc(t("tdSave"))}</button><button type="button" class="btn small" id="ws_tdCancel">${esc(t("cancel"))}</button><span class="msg">${esc(TDMSG)}</span></div>` : "");
const IGE = () => { try { return EV().igEd || null; } catch (e) { return null; } };
const igCan = () => !RO() && !!IGE() && IGE().can();
/* 📌 the first card on everyone's page (Sherry 2026-12-25: "要在一開始就讓大家清楚明瞭自己的職責 而不是藏在下面"): what this person is responsible for —
   the standing duties and every event of theirs with their part of it — from the officers' responsibility table (the same data as "✏️ Choose my events") */
/* 🌐 the responsibility lines read in the reader's language (Sherry 2026-12-25: her Chinese page showed everyone's English lines). The lines are stored in
   English (the officers' responsibility table); the ones below are shown as [zh, pt, ar, ko]; a UTC shift line keeps its times and names; anything else
   (someone's own wording) is shown as written. No names here. */
const RESP_TR = {"r5 decisions (whitelist, reward allocation, kicks)": ["R5 決策（白名單、獎勵分配、踢人）", "Decisões de R5 (lista branca, distribuição de recompensas, expulsões)", "قرارات R5 (القائمة البيضاء، توزيع المكافآت، الطرد)", "R5 결정 (화이트리스트, 보상 배분, 추방)"], "nap": ["NAP", "NAP", "NAP", "NAP"], "combat strategy": ["作戰策略", "Estratégia de combate", "استراتيجية القتال", "전투 전략"], "alliance operations": ["聯盟營運", "Operações da aliança", "إدارة شؤون التحالف", "연맹 운영"], "all event scheduling & registration": ["所有活動的排程與報名", "Agendamento e inscrição de todos os eventos", "جدولة وتسجيل جميع الفعاليات", "모든 이벤트 일정 및 신청"], "daily event schedule (backup)": ["每日活動行程（備援）", "Agenda diária de eventos (reserva)", "جدول الفعاليات اليومي (احتياط)", "일일 이벤트 일정 (백업)"], "daily event schedule / tips in ac & notices": ["每日活動行程／聯盟頻道與公告的提示", "Agenda diária de eventos / dicas no chat da aliança e nos avisos", "جدول الفعاليات اليومي / النصائح في دردشة التحالف والإشعارات", "일일 이벤트 일정 / 연맹 채팅·공지의 팁"], "new event / feature research": ["新活動／新功能研究", "Pesquisa de novos eventos / recursos", "بحث الفعاليات / الميزات الجديدة", "신규 이벤트 / 기능 연구"], "transfer recruitment": ["移民招募", "Recrutamento de transferência", "استقطاب المنتقلين", "이전 모집"], "hr": ["人事", "RH", "الموارد البشرية", "HR (인사)"], "weekly newsletter": ["每週通訊", "Boletim semanal", "النشرة الأسبوعية", "주간 뉴스레터"], "website, guides, analysis": ["網站、攻略、分析", "Site, guias, análises", "الموقع، الأدلة، التحليل", "웹사이트, 공략, 분석"], "outposts": ["據點", "Postos Avançados", "المستوطنات", "거점"], "internal affairs (alliance / nap rule enforcement, communication / questions)": ["內部事務（聯盟／NAP 規則的執行、溝通／提問）", "Assuntos internos (cumprimento das regras da aliança / NAP, comunicação / dúvidas)", "الشؤون الداخلية (تطبيق قواعد التحالف / NAP، التواصل / الأسئلة)", "내부 업무 (연맹 / NAP 규칙 관리, 소통 / 질문)"], "academy: academy team": ["學院：學院團隊", "Academia: equipe da Academia", "الأكاديمية: فريق الأكاديمية", "아카데미: 아카데미 팀"], "academy: nxs outposts": ["學院：nxs 據點", "Academia: Postos Avançados da nxs", "الأكاديمية: مستوطنات nxs", "아카데미: nxs 거점"], "academy: nxs sanctuary": ["學院：nxs 遺跡", "Academia: Santuário da nxs", "الأكاديمية: مأوى nxs", "아카데미: nxs 유적"], "academy: member welcoming": ["學院：成員歡迎", "Academia: boas-vindas aos membros", "الأكاديمية: الترحيب بالأعضاء", "아카데미: 멤버 환영"], "academy: event scheduling (viking, cesares, swordland showdown & tri-alliance clash)": ["學院：活動排程（維京、切薩雷、聖劍爭奪與三盟爭霸）", "Academia: agendamento de eventos (Viking, Césares, Confronto entre Espadas e Confronto Tri-Aliança)", "الأكاديمية: جدولة الفعاليات (الفايكنغ، سيزاريس، مواجهة أرض السيوف وصراع التحالف الثلاثي)", "아카데미: 이벤트 일정 (바이킹, 체사레, 성검 쟁탈, 삼대 연맹전)"], "battle strategy, coordination": ["作戰策略、協調", "Estratégia de batalha, coordenação", "استراتيجية المعركة، التنسيق", "전투 전략, 조율"], "l1 & l2 strategy, l1 commander": ["L1、L2 策略，L1 指揮", "Estratégia de L1 e L2, comandante de L1", "استراتيجية L1 و L2، قائد L1", "L1·L2 전략, L1 지휘"], "reward allocation": ["獎勵分配", "Distribuição das recompensas", "توزيع المكافآت", "보상 배분"], "bt1 rules": ["BT1 規則", "Regras do BT1", "قواعد BT1", "BT1 규칙"], "bt2 rules": ["BT2 規則", "Regras do BT2", "قواعد BT2", "BT2 규칙"], "bt3 rules": ["BT3 規則", "Regras do BT3", "قواعد BT3", "BT3 규칙"], "mission refresh & policing": ["刷新任務與督導", "Atualizar missões e fiscalizar", "تحديث المهام والمتابعة", "미션 새로고침 및 관리"], "kvk prep · battle coordination": ["KvK 備戰 · 作戰協調", "Preparação do KvK · coordenação de batalha", "تحضير KvK · تنسيق المعركة", "KvK 준비 · 전투 조율"], "kvk prep · battle strategy": ["KvK 備戰 · 作戰策略", "Preparação do KvK · estratégia de batalha", "تحضير KvK · استراتيجية المعركة", "KvK 준비 · 전투 전략"], "kvk prep": ["KvK 備戰", "Preparação do KvK", "تحضير KvK", "KvK 준비"], "battle coordination": ["作戰協調", "Coordenação de batalha", "تنسيق المعركة", "전투 조율"], "battle strategy": ["作戰策略", "Estratégia de batalha", "استراتيجية المعركة", "전투 전략"], "labelling": ["標記", "Marcações", "العلامات", "표식"], "strategy": ["策略", "Estratégia", "الاستراتيجية", "전략"], "l3 prep & commander": ["L3 準備與指揮", "Preparação e comandante de L3", "تحضير وقيادة L3", "L3 준비 및 지휘"], "l2 commander": ["L2 指揮", "Comandante de L2", "قائد L2", "L2 지휘"], "labels, ac guide": ["標記、聯盟頻道攻略", "Marcações, guia no chat da aliança", "العلامات، الدليل في دردشة التحالف", "표식, 연맹 채팅 공략"], "overall strategy, bt1 and bt3 rule enforcement": ["整體策略，BT1 和 BT3 規則的執行", "Estratégia geral, cumprimento das regras do BT1 e BT3", "الاستراتيجية العامة، تطبيق قواعد BT1 و BT3", "전체 전략, BT1·BT3 규칙 관리"], "strategy, bt1 and bt2 rules": ["策略，BT1 和 BT2 規則", "Estratégia, regras do BT1 e BT2", "الاستراتيجية، قواعد BT1 و BT2", "전략, BT1·BT2 규칙"], "sign-up and division": ["報名與分配", "Inscrição e divisão", "التسجيل والتوزيع", "신청 및 배분"], "prep: confirm matchmaking and the prep schedule; prep strategy; mission / points tracking; instructions for members": ["準備：確認配對和準備期時程；準備策略；任務／積分追蹤；給成員的說明", "Preparação: confirmar o pareamento e o calendário da preparação; estratégia de preparação; acompanhamento de missões / pontos; instruções para os membros", "التحضير: تأكيد المطابقة وجدول التحضير؛ استراتيجية التحضير؛ متابعة المهام / النقاط؛ تعليمات للأعضاء", "준비: 매칭과 준비 기간 일정 확인; 준비 전략; 미션 / 점수 추적; 멤버 안내"], "bt2 management: share guides and reminders (recall troops); update the announcement; manage and monitor": ["BT2 管理：分享攻略和提醒（收兵）；更新公告；管理和監看", "Gestão do BT2: compartilhar guias e lembretes (recolher tropas); atualizar o anúncio; gerir e acompanhar", "إدارة BT2: مشاركة الأدلة والتذكيرات (سحب القوات)؛ تحديث الإعلان؛ الإدارة والمتابعة", "BT2 관리: 공략과 알림 공유 (병력 회수); 공지 업데이트; 관리 및 모니터링"], "mission refresh & policing: reach out to members who picked a wrong mission": ["刷新任務、盯任務：有人選錯任務要去提醒", "Atualizar missões e fiscalizar: avisar os membros que escolheram a missão errada", "تحديث المهام والمتابعة: تنبيه الأعضاء الذين اختاروا مهمة خاطئة", "미션 새로고침 및 관리: 잘못된 미션을 고른 멤버에게 알리기"]};
const RESP_SHIFT = { zh: ["UTC 值班", "（和 {n}）"], pt: ["Turno UTC", " (com {n})"], ar: ["مناوبة UTC", " (مع {n})"], ko: ["UTC 근무", " ({n}와 함께)"] };
function trResp(x) {
  const s = String(x || "").trim(), i = ["zh", "pt", "ar", "ko"].indexOf(lang); if (i < 0 || !s) return s;
  const hit = RESP_TR[s.toLowerCase()]; if (hit) return hit[i];
  const m = s.match(/^UTC shift (\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2})(?:\s*\(with ([^)]*)\))?$/i);
  if (m) return RESP_SHIFT[lang][0] + " " + m[1] + (m[2] ? RESP_SHIFT[lang][1].replace("{n}", m[2]) : "");
  return s;
}
function respCard() {
  if (!MYEV.length && !MYDUTY.length) return "";
  let h = `<div class="card" id="ws_resp"><h2>${esc(t("respT"))}</h2>`;
  if (MYDUTY.length) h += `<div id="ws_duty"><h3>${esc(t("duty"))}</h3>${MYDUTY.map((x) => `<div class="ws-du">· ${esc(trResp(x))}${dutyLocal(x)}</div>`).join("")}</div>`;
  if (MYEV.length) h += `<h3>${esc(t("respEv"))}</h3>${MYEV.map((k) => `<div class="ws-du">· <b>${esc(evName(k))}</b>${MYPARTS[k] ? `: ${esc(trResp(MYPARTS[k]))}` : ""}</div>`).join("")}`;
  return h + `</div>`;
}
function evCard() {
  const today = utcDay(Date.now()), rs = near(MYEV2()), canPick = !RO() || isOwner();
  let h = `<div class="card" id="ws_mine"><h2>${esc(t("ev"))}</h2>`;
  if (PICK) {
    h += `<div class="muted ws-sub">${esc(t("evPickFor"))}</div><div class="ws-pick">${evList().filter((e) => e.start && e.every > 0).map((e) => `<div class="ws-pr"><label><input type="checkbox" data-pk="${esc(e.id)}"${MYEV.includes(e.id) ? " checked" : ""}> ${esc(evName(e.id))}</label><input class="inp" data-pp="${esc(e.id)}" placeholder="${esc(t("partPh"))}" value="${esc(MYPARTS[e.id] || "")}"${MYEV.includes(e.id) ? "" : " hidden"}></div>`).join("")}</div>
      <h3>${esc(t("duty"))}</h3><textarea class="inp" id="ws_pkDuty" rows="4" style="width:100%;box-sizing:border-box;font-size:16px" placeholder="${esc(t("dutyPh"))}">${esc(MYDUTY.join("\n"))}</textarea>
      <div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn primary" id="ws_pkSave">${esc(t("save"))}</button><button type="button" class="btn" id="ws_pkCancel">${esc(t("cancel"))}</button></div></div>`;
    return h;
  }
  for (const r of rs) {
    const n = Math.round((today - r.st) / DAY) + 1, tm = timesOf(r.k), bl = bearLine(r);
    h += `<div class="ws-ev"><div class="ws-evh"><b>${esc(evName(r.k))}</b>${MYEV.includes(r.k) ? "" : ` <span class="ws-who">${esc(t("xevTag"))}</span>`} <span class="muted">${esc(r.st <= today ? t("day").replace("{a}", n).replace("{b}", r.days) : t("starts").replace("{n}", Math.round((r.st - today) / DAY)).replace("{d}", md(r.st)))}${tm.length ? " · " + esc(t("ours")) + " " + esc(tm.join(", ")) : ""}</span></div>${MYPARTS[r.k] ? `<div class="ws-part">${esc(trResp(MYPARTS[r.k]))}</div>` : ""}${coHtml(r.k)}`;
    // 📝 a note with a day of the event shows on that day only (under Today / Tomorrow), not in the list below
    const evNotes = (D ? D.items : []).filter((x) => x.k === "once" && x.ev === r.k && !x.done), evShared = SHARED.flatMap((g) => g.items.filter((x) => x.ev === r.k && !x.done).map((x) => ({ g, x })));
    const noteRow = (x) => `<div class="ws-evn">${noteTx(x)}${x.note ? `<small>${esc(x.note)}</small>` : ""}</div>`, shRow = ({ g, x }) => `<div class="ws-evn">${shTx(g, x)} <span class="ws-who">${esc(g.name)}</span>${x.note ? `<small>${esc(x.note)}</small>` : ""}</div>`;
    for (let i = 0; i <= 1; i++) { const dn = Math.round((today + i * DAY - r.st) / DAY), td = todosOn(r, today + i * DAY), dayN = evNotes.filter((x) => daysOf(x).includes(dn)), dayS = evShared.filter(({ x }) => daysOf({ ...x, k: "once" }).includes(dn));
      if (!td.length && !dayN.length && !dayS.length) continue;
      h += `<div class="ws-evd"><span class="ws-k">${esc(i ? t("tomorrow") : t("today"))}</span>${td.map((x) => evTask(x)).join("")}${dayN.map(noteRow).join("")}${dayS.map(shRow).join("")}</div>`; }
    if (bl) h += `<div class="ws-evd">${esc(bl)}</div>`;
    const nt = evNotes.filter((x) => !daysOf(x).length), sn = evShared.filter(({ x }) => !daysOf({ ...x, k: "once" }).length);
    if (nt.length + sn.length) h += `<div class="ws-evd"><span class="ws-k">${esc(t("nEvNotes"))}</span>${nt.map(noteRow).join("")}${sn.map(shRow).join("")}</div>`;
    h += tdBox(r.k) + (tdBtn(r.k) ? `<div class="row" style="margin-top:4px;gap:6px;flex-wrap:wrap">${tdBtn(r.k)}</div>` : "") + `</div>`;
  }
  if (!rs.length) h += `<div class="muted">${esc(MYEV2().length ? t("evNone") : t("evNoPick"))}</div>`;
  /* the person's other events: when each one comes next, with their part of it */
  const seen = new Set(rs.map((r) => r.k)), later = [];
  for (const r of runsOf(today, today + 70 * DAY).sort((a, b) => a.st - b.st)) if (MYEV2().includes(r.k) && !seen.has(r.k) && r.st > today) { seen.add(r.k); later.push(r); }
  if (later.length) h += `<h3>${esc(t("evLater"))}</h3>` + later.map((r) => `<div class="ws-du"><b>${esc(md(r.st))}</b> ${esc(evName(r.k))} ${tdBtn(r.k)} ${MYPARTS[r.k] ? `<div class="ws-part">${esc(trResp(MYPARTS[r.k]))}</div>` : ""}${coHtml(r.k)}${tdBox(r.k)}</div>`).join("");
  const other = runsOf(today, today + DAY).filter((r) => r.st <= today && r.en > today && !MYEV2().includes(r.k));
  if (other.length) h += `<div class="muted ws-other">${esc(t("evOther"))} ${esc([...new Set(other.map((r) => evName(r.k)))].join(" · "))}</div>`;
  if (canPick) h += `<div class="row" style="margin-top:8px"><button type="button" class="btn small" id="ws_pk">${esc(t("evPick"))}</button></div>`;
  if (!RO()) { const xev = (D && D.xev) || [], evs = evList().filter((e) => e.start && e.every > 0 && !MYEV.includes(e.id));
    if (evs.length) h += `<details class="ws-co" id="ws_xev" style="margin-top:10px"${xev.length ? "" : ""}><summary>${esc(t("xevT"))}${xev.length ? ` (${xev.length})` : ""}</summary><div class="muted ws-sub">${esc(t("xevSub"))}</div><div class="ws-pick">${evs.map((e) => `<label style="display:inline-flex;gap:4px;margin:2px 10px 2px 0"><input type="checkbox" data-xev="${esc(e.id)}"${xev.includes(e.id) ? " checked" : ""}> ${esc(evName(e.id))}</label>`).join("")}</div></details>`; }
  return h + `</div>`;
}
/* the person's side: what Sparrow sent them */
function inboxCard() {
  const rows = INBOX.map((m) => `<div class="ws-m${m.done ? " done" : ""}"><label class="ws-row">${RO() ? `<span>${m.done ? "✅" : "⬜"}</span>` : `<input type="checkbox" data-mdone="${esc(m.id)}"${m.done ? " checked" : ""}>`}<span class="ws-tx">${m.q ? "❓ " : ""}${esc(m.text)}</span></label>${m.q ? (RO() ? (m.ans ? `<div class="ws-ans">${esc(m.ans)}</div>` : "") : `<textarea class="inp ws-a" rows="2" data-mans="${esc(m.id)}" placeholder="${esc(t("ansPh"))}">${esc(m.ans || "")}</textarea>`) : ""}</div>`).join("");
  return `<div class="card" id="ws_box"><h2>${esc(t("box"))}</h2>${rows || `<div class="muted">${esc(t("boxNone"))}</div>`}</div>`;
}
/* Sparrow's side: what she sends to one person, with what came back */
/* 🐦 what visitors sent from the box under the column (Worker /colsub): Sparrow's own page only; 🗑 removes one after reading */
function colsubCard() {
  const rows = COLSUB.slice().reverse().map((m) => `<div class="ws-it"><div class="ws-tx" style="white-space:pre-wrap;overflow-wrap:anywhere" dir="auto">${esc(m.text)} <span class="ws-who">${esc(m.name || t("csAnon"))}${m.lang ? " · " + esc(m.lang) : ""} · ${esc(new Date(m.at).toISOString().slice(0, 10))}</span></div><button type="button" class="btn" data-csd="${esc(m.id)}" aria-label="${esc(t("csDel"))}" title="${esc(t("csDel"))}">🗑</button></div>`).join("");
  return `<div class="card" id="ws_colsub"><h2>${esc(t("csT"))}${COLSUB.length ? " (" + COLSUB.length + ")" : ""}</h2>${rows || `<div class="muted">${esc(t("csNone"))}</div>`}</div>`;
}
function outboxCard() {
  if (!PEOPLE.length) return `<div class="card" id="ws_box"><h2>${esc(t("boxFor"))}</h2><div class="muted">${esc(t("noPeople"))}</div></div>`;
  const list = OUT[TO] || [];
  const rows = list.map((m) => `<div class="ws-it${m.done ? " done" : ""}"><div class="ws-tx">${m.q ? "❓ " : ""}${esc(m.text)} <span class="ws-who">${esc(m.q && m.ans ? t("answered") : m.done ? t("seen") : t("waiting"))}</span>${m.ans ? `<div class="ws-ans">${esc(m.ans)}</div>` : ""}</div><span class="ws-bt"><button type="button" class="btn small" data-unsend="${esc(m.id)}">${t("del")}</button></span></div>`).join("");
  return `<div class="card" id="ws_box"><h2>${esc(t("boxFor"))}</h2><select class="inp" id="ws_to" style="font-size:16px;width:100%;box-sizing:border-box;margin-bottom:8px">${PEOPLE.map((p) => `<option value="${esc(p.id)}"${p.id === TO ? " selected" : ""}>${esc(p.name)}</option>`).join("")}</select>
    ${rows}
    <textarea class="inp" id="ws_send" rows="2" style="width:100%;box-sizing:border-box;margin-top:8px;font-size:16px" placeholder="${esc(t("boxPh"))}"></textarea>
    <div class="row" style="gap:8px;align-items:center;margin-top:6px;flex-wrap:wrap"><label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="ws_sendQ"> ${esc(t("isQ"))}</label><button type="button" class="btn primary" id="ws_sendBtn">${esc(t("send"))}</button></div>
    <div class="row" style="gap:8px;align-items:center;margin-top:10px"><button type="button" class="btn" id="ws_copy">${esc(t("copyMsg"))}</button><span class="msg" id="ws_cmsg"></span></div>
    <textarea class="inp" id="ws_cout" rows="8" readonly hidden style="width:100%;box-sizing:border-box;margin-top:8px;font-size:12.5px"></textarea></div>`;
}
/* our set times of one run that fall on one day (📅 Events: a day per time, one day for all, or a one-day event; many slots over many days → not listed) */
const sessOn = (r, day) => { let E = {}; try { E = (EV().times && EV().times()) || {}; } catch (e) {}
  const T = Array.isArray(E[r.k]) ? E[r.k] : [], td = (E.timeDays || {})[r.k], fd = Number((E.days || {})[r.k]) || 0;
  if (Array.isArray(td)) return T.filter((x, i) => x && r.st + ((Number(td[i]) || 1) - 1) * DAY === day);
  return (fd > 0 || r.days === 1) && r.st + ((fd || 1) - 1) * DAY === day ? T.filter(Boolean) : []; };
/* an English message for sending outside the site: what is left today (until 00:00 UTC), what is open for that person, and what tomorrow brings */
function msgText(uid, evIds) {
  const now = Date.now(), today = utcDay(now), tom = today + DAY, hm = new Date(now).toISOString().slice(11, 16);
  const all = runsOf(today - 40 * DAY, today + 3 * DAY).filter((r) => r.en > today && r.st <= today + 2 * DAY).sort((a, b) => a.st - b.st);
  const part = (day, from) => { const timed = [], rest = [];
    for (const r of all) { const mine = evIds.includes(r.k), nm = evEn(r.k), inRun = day >= r.st && day < r.en;
      if (inRun) for (const x of sessOn(r, day)) if (x > from) timed.push([x, `${x} ${nm}`]);
      if (r.st === day && day > today) rest.push(`${nm} starts${r.days > 1 ? ` (${r.days} days)` : ""}`);
      if (inRun && r.days > 1 && r.en - DAY === day) rest.push(`${nm}: last day (ends 00:00)`);
      if (mine) for (const x of todosOn(r, day, true)) { if (x.at && x.at > from) timed.push([x.at, `${x.at} ${nm}: ${x.txt}`]); else if (!x.at) rest.push(`${nm}: ${x.txt}`); }
      if (mine && day === today) { const bl = bearLine(r, true); if (bl) rest.push(bl.replace(/^🐻\s*/, "")); } }
    return [...timed.sort((a, b) => a[0] < b[0] ? -1 : 1).map((x) => x[1]), ...rest].map((x) => "- " + x); };
  const L = [`${iso(today)} · now ${hm} UTC (all times UTC)`, "", "Rest of today (until 00:00):"];
  const a = part(today, hm); L.push(...(a.length ? a : ["- Nothing left on the calendar."]));
  const open = (OUT[uid] || []).filter((m) => !m.done && !(m.q && m.ans));
  if (open.some((m) => !m.q)) { L.push("", "For you:"); for (const m of open.filter((m) => !m.q)) L.push("- " + m.text); }
  if (open.some((m) => m.q)) { L.push("", "Questions:"); for (const m of open.filter((m) => m.q)) L.push("- " + m.text); }
  const b = part(tom, "");
  let ms = []; try { ms = EV().milestones ? EV().milestones() : []; } catch (e) {}
  for (const m of ms) if (utcDay(m.t) === tom) b.push("- Kingdom timeline: " + m.l.join(" · "));
  L.push("", `Tomorrow (${md(tom)}):`, ...(b.length ? b : ["- Nothing new on the calendar."]));
  return L.join("\n");
}
/* 🔮 official event previews (everyone's page since 2026-12-02; each person ticks their own): data/sneak-peek.json is kept by a workflow — titles, dates and links only. A tick = read. */
let PEEK = null;
const PEEK_FROM = Date.UTC(2026, 10, 24);   // the card started on 2026-11-24: posts from before that day are shown as already read
async function loadPeek() { try { const j = await (await fetch("data/sneak-peek.json?t=" + Math.floor(Date.now() / 3600000), { cache: "no-store" })).json(); PEEK = Array.isArray(j.items) ? j.items : []; } catch (e) { PEEK = []; } }
function peekCard(d) {
  if (!PEEK) return "";
  const now = Date.now(), ok = (u) => /^https:\/\/kingshotwiki\.com\//.test(String(u || "")), lk = (u, n) => ok(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>` : "";
  const links = (x) => [lk(x.tw, "繁中"), lk(x.en, "EN"), lk(x.ko, "한국어")].filter(Boolean).join(" · ");
  const recent = PEEK.filter((x) => now - Date.parse(x.date) < 30 * DAY);
  const rows = recent.map((x) => { const k = "peek|" + String(x.date).slice(0, 10), on = !!d.done[k] || Date.parse(x.date) < PEEK_FROM;
    return `<label class="ws-row${on ? " done" : ""}">${RO() ? `<span>${on ? "✅" : "⬜"}</span>` : `<input type="checkbox" data-peek="${esc(k)}"${on ? " checked" : ""}>`}<span class="ws-tx"><b>${esc(String(x.date).slice(0, 10))}</b>${on ? "" : ` <span class="ws-tag">${esc(t("peekNew"))}</span>`} ${esc(x.title)}<br><span class="muted">${links(x)}</span></span></label>`; }).join("");
  const last = !recent.length && PEEK[0] ? `<div class="muted">${esc(t("peekNone"))} ${esc(t("peekLast"))} ${esc(String(PEEK[0].date).slice(0, 10))} ${esc(PEEK[0].title)} · ${links(PEEK[0])}</div>` : "";
  return `<div class="card" id="ws_peek"><h2>${esc(t("peek"))}</h2><div class="muted ws-sub">${esc(t("peekSub"))}</div>${rows || last || `<div class="muted">${esc(t("peekNone"))}</div>`}</div>`;
}
function annCard(d) {
  const a = announce(), today = utcDay(Date.now()); if (!a.lim) return "";
  /* no tick (Sherry 2026-12-28: "時間軸那個其實不用打勾"): a list to read; ticks saved before stay in the store, unused */
  const rows = a.list.map((m) => { const k = iso(m.t);
    return `<div class="ws-row"><span class="ws-tx"><b>${esc(k)}</b> <span class="muted">${esc(t("inDays").replace("{n}", Math.round((m.t - today) / DAY)))}</span><small>${esc(m.l.join(" · "))}</small></span></div>`; }).join("");
  return `<div class="card" id="ws_ann"><h2>${esc(t("ann"))}</h2><div class="muted ws-sub">${esc(t("annSub").replace("{d}", iso(a.lim)))}</div>${rows || `<div class="muted">${esc(t("annNone"))}</div>`}</div>`;
}
/* a to-do set for the day(s) BEFORE an event starts belongs to Today too (Sherry 2026-12-17: All Out's "announce the rules" the day before was only on the timeline) */
function todayCard(d) {
  const today = utcDay(Date.now()), due = dueOn(d, today);
  const cal = runsOf(today - 40 * DAY, today + 15 * DAY).filter((r) => MYEV2().includes(r.k) && r.en > today).flatMap((r) => todosOn(r, today).map((x) => ({ cal: x, r, at: x.at })));
  const all = [...due, ...cal].sort((a, b) => (a.at || "99") < (b.at || "99") ? -1 : (a.at || "99") > (b.at || "99") ? 1 : 0);
  const row = (x) => { const it = x.it, on = isDone(d, x);
    return `<div class="ws-it${on ? " done" : ""}"><label class="ws-row" style="flex:1;border:0;padding:0"><input type="checkbox" data-tick="${esc(x.key || "")}" data-id="${esc(it.id)}"${on ? " checked" : ""}${RO() ? " disabled" : ""}><span class="ws-tx">${x.at ? `<b>${esc(x.at)}</b> ` : ""}${it.k === "once" ? (on && it.cp ? alTag(it) + esc(cpLines(it)[0] || "") : noteTx(it)) : esc(it.text)}${it.k === "event" || (it.k === "once" && it.ev) ? ` <span class="muted">· ${esc(evName(it.ev))}</span>` : ""}${x.late ? ` <span class="ws-late">${esc(t("late"))} ${esc(it.date.slice(5))}</span>` : ""}${it.note ? `<small>${esc(it.note)}</small>` : ""}</span></label><span class="ws-bt">${RO() ? "" : `<button type="button" class="btn small" data-edit="${esc(it.id)}">${t("edit")}</button>`}</span></div>`; };
  return `<div class="card" id="ws_today"><h2>${esc(t("todayC"))} · ${esc(md(today))} <span class="muted" style="font-weight:400">(${esc(t("utc"))})</span></h2>${all.length ? all.map((x) => (x.cal ? `<div class="ws-it">${evTask(x.cal, "📅 " + evName(x.r.k))}</div>` : row(x))).join("") : `<div class="muted">${esc(t("none"))}</div>`}
    ${FULL() ? `<div class="row" style="margin-top:8px"><button type="button" class="btn small" id="ws_rep">${esc(t("rep"))}</button></div>` : ""}</div>`;
}
/* one simple list of a kind: tick, quick add, edit, delete */
/* 🏯 Sanctuary Battle sign-up (Sherry 2026-12-02): she taps what we signed up for and the hours of each, and copies a short message;
   on Friday she taps each one's final time → second message, the same store as the Map's own picker (nxs-ruins-times) and the same ⏰ reminders.
   4 Fortresses + 12 Sanctuaries and the five battle hours are the game's (the same as js/officer/map.js: GM_SLOTS, RW_P1). */
const SB_ALL = [...Array.from({ length: 4 }, (_, i) => "F" + (i + 1)), ...Array.from({ length: 12 }, (_, i) => "S" + (i + 1))], SB_SLOTS = ["03:00", "09:00", "13:00", "14:00", "17:00"];
const SB_P1 = Date.UTC(2026, 8, 26), SB_WK = 7 * DAY, sbWeek = () => Math.floor((Date.now() - SB_P1) / SB_WK), sbFri = () => SB_P1 + sbWeek() * SB_WK + 6 * DAY;
const sbOrd = (a, b) => SB_ALL.indexOf(a) - SB_ALL.indexOf(b);
/* 🏯 two alliances (Sherry 2026-12-15: "I may also handle nxs, so let me pick which alliance, and sync that alliance's map"): NXS = s / f, nxs = xs / xf */
let SBA = (() => { try { return localStorage.getItem("nxs-ws-sba") === "x" ? "x" : "m"; } catch (e) { return "m"; } })();
const sbS = (d, a = SBA) => (a === "x" ? d.sb.xs || {} : d.sb.s || {});
const sbFinal = (d, a = SBA) => (d.sb.w === sbWeek() ? (a === "x" ? d.sb.xf || {} : d.sb.f || {}) : {});   // final times belong to one week; the sign-ups carry over as a start
const sbHot = () => { const x = Date.now() - (SB_P1 + sbWeek() * SB_WK); return x >= 3 * DAY && x < 7 * DAY; };   // Tue sign-up … Fri battle: the card goes to the top
const sbBattle = () => utcDay(Date.now()) === sbFri();
function sbTexts(d0, a = SBA) {
  const d = { sb: { w: +d0.sb.w || 0, s: d0.sb.s || {}, f: d0.sb.f || {}, xs: d0.sb.xs || {}, xf: d0.sb.xf || {} } }, S0 = sbS(d, a), tag = a === "x" ? "nxs " : "";
  const ks = Object.keys(S0).filter((k) => SB_ALL.includes(k)).sort(sbOrd), g = new Map();
  for (const k of ks) { const h = [...(S0[k] || [])].sort().join(", "); if (!h) continue; if (!g.has(h)) g.set(h, []); g.get(h).push(k); }
  const su = g.size ? [tag + "Sanctuary Battle sign-up", ...[...g].flatMap(([h, list]) => [list.join(" "), h + " UTC"]), "Final times: Friday."].join("\n") : "";
  const f = sbFinal(d, a), t = new Map();
  for (const k of ks) if (f[k]) { if (!t.has(f[k])) t.set(f[k], []); t.get(f[k]).push(k); }
  const fi = t.size ? [tag + "Sanctuary Battle: final times (UTC)", ...[...t].sort((a2, b) => (a2[0] < b[0] ? -1 : 1)).flatMap(([h, list]) => { /* with the distance from our HQ, one building per line, as the 🗺️ Map's text has it (Sherry 2026-12-18: "where did the distance go"); without the map data: the short form */
      const dist = (k) => { try { return (window.KM_SHARED && KM_SHARED.gmDist && KM_SHARED.gmDist(k, a === "x")) || ""; } catch (e) { return ""; } };
      return list.some(dist) ? list.map((k) => h + " " + k + dist(k)) : [h + " " + list.join(" ")]; })].join("\n") : "";
  return { su, fi, ks };
}
/* 🏯 the Discord bot's /sanctuary works on the same data (2027-01-01). Two things only this page can do for it:
   the distances come from the map's plan, so they are sent to the Worker when they change (the bot's text then has them);
   and final times set in Discord become the ⏰ reminders of 📅 Events when this page is next opened. */
function sbGeoPush() {
  try { if (VIEW || !MINE || !MYEV.includes("sanctuary-battle") || !window.KM_SHARED || !KM_SHARED.ok || !KM_SHARED.gmDist) return;
    const geo = { m: {}, x: {} }; for (const k of SB_ALL) { const m = KM_SHARED.gmDist(k, false), x = KM_SHARED.gmDist(k, true); if (m) geo.m[k] = m; if (x) geo.x[k] = x; }
    const sig = JSON.stringify(geo); if (!Object.keys(geo.m).length || localStorage.getItem("nxs-sbgeo") === sig) return;
    api("sbgeo", { geo }).then(() => { try { localStorage.setItem("nxs-sbgeo", sig); } catch (e) {} }, () => {}); } catch (e) {}
}
function sbFollow() {
  try { if (!MINE || !MINE.sb || MINE.sb.w !== sbWeek() || !MYEV.includes("sanctuary-battle")) return;
    const has = ["m", "x"].filter((a) => Object.keys(sbFinal(MINE, a)).length); if (!has.length) return;   // nothing set: the reminders typed on the map stay as they are
    setTimeout(async () => { try { await OFFICER.ensure("events"); for (const a of has) await sbSync(a); } catch (e) {} }, 3000); } catch (e) {}
}
function sbCard(d) {
  if (!MYEV.includes("sanctuary-battle")) return "";
  sbGeoPush();
  // the distances in the final-times text need the map's plan: loaded once, then the card is drawn again
  if (window.KM_SHARED && KM_SHARED.prep && !KM_SHARED.ok && !sbCard.asked) { sbCard.asked = 1; KM_SHARED.prep().then(() => { try { render(); } catch (e) {} }); }
  const { su, fi, ks } = sbTexts(d), ro = RO(), f = sbFinal(d), S0 = sbS(d);
  const bt = (on, attr, tx) => `<button type="button" ${attr} class="ws-sbb${on ? " on" : ""}">${tx}</button>`;
  const out = (txt, k, lbl) => txt ? `<div class="ws-sub muted" style="margin-top:10px">${esc(lbl)}</div><div class="ws-cp" dir="ltr">${esc(txt)}</div><button type="button" class="btn small" data-sbcp="${k}">${esc(t("cpBtn"))}</button>` : "";
  let h = `<div class="card" id="ws_sb"><h2>${esc(t("sbT"))}</h2><div class="ws-sbr" style="margin-bottom:6px">${[["m", "NXS"], ["x", "nxs"]].map(([a, n]) => bt(SBA === a, `data-sba="${a}"`, n)).join("")}</div>`;
  if (!ro && sbBattle() && su) h += `<div class="msg warn" style="margin:6px 0">${esc(t("sbHot"))}</div>`;
  if (!ro) {
    h += `<div class="muted ws-sub">${esc(t("sbPick"))}</div><div class="ws-sbr">${SB_ALL.map((k) => bt(!!S0[k], `data-sbb="${k}"`, k)).join("")}</div>`;
    h += ks.map((k) => `<div class="ws-sbr"><b class="ws-sbn">${k}</b>${SB_SLOTS.map((x) => bt((S0[k] || []).includes(x), `data-sbh="${k}|${x}"`, x)).join("")}</div>`).join("");
  }
  h += out(su, "su", t("sbSu")) || (ro ? `<div class="muted">—</div>` : `<div class="muted">${esc(t("sbNone"))}</div>`);
  if (!ro && su) h += `<h3>${esc(t("sbFin"))}</h3>` + ks.filter((k) => (S0[k] || []).length).map((k) => `<div class="ws-sbr"><b class="ws-sbn">${k}</b>${SB_SLOTS.map((x) => bt(f[k] === x, `data-sbf="${k}|${x}"${S0[k].includes(x) ? "" : ' style="opacity:.55;border-style:dashed"'}`, x)).join("")}</div>`).join("") + `<div class="muted" style="font-size:12px">${esc(t("sbRm"))}</div>`;
  h += out(fi, "fi", t("sbFi"));
  if (!ro && ks.length) h += `<div class="row" style="margin-top:10px"><button type="button" class="btn small" data-sbclr="1">${esc(t("sbClr"))}</button></div>`;
  if (!ro && TEAM.length) h += `<details class="ws-sh"${d.sb.sh.length ? " open" : ""}><summary>${esc(t("shTo"))}${d.sb.sh.length ? ` (${d.sb.sh.length})` : ""}</summary><div class="muted" style="font-size:12px">${esc(t("shSee"))}</div>${TEAM.map((p) => `<label class="ws-shr" style="justify-content:flex-start"><input type="checkbox" data-sbsh="${esc(p.id)}"${d.sb.sh.includes(p.id) ? " checked" : ""}><span>${esc(p.name)}</span></label>`).join("")}</details>`;
  return h + `</div>`;
}
/* the final times also go where the Map's picker keeps them (so 🗺️ shows the same) and become the ⏰ reminders of 📅 Events */
/* the 🗺️ Map reads this store: final times (t) and which ones were signed up for this week (s). Written on every change and when the page loads,
   so the map follows on any device she opens the workspace on. Only her own page writes it. */
function sbLocal() {
  if (!MINE || !MINE.sb || MINE.sb.w !== sbWeek()) return;
  const low = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.toLowerCase(), v])), su = (a) => Object.keys(sbS(MINE, a)).filter((k) => SB_ALL.includes(k) && (sbS(MINE, a)[k] || []).length).map((k) => k.toLowerCase());
  /* t / s = NXS, tf / sx = nxs. nxs's times typed on the map stay as they are while nxs has no sign-up here */
  try { let o = {}; try { o = JSON.parse(localStorage.getItem("nxs-ruins-times") || "{}") || {}; } catch (e) {}
    const cur = o.w === sbWeek(), os = cur && Array.isArray(o.s) ? o.s : [], oldTf = cur && o.tf && typeof o.tf === "object" ? o.tf : cur && o.t && os.length ? Object.fromEntries(Object.entries(o.t).filter(([k]) => !os.includes(k))) : {};
    const sx = su("x"), tf = sx.length ? low(sbFinal(MINE, "x")) : oldTf;
    localStorage.setItem("nxs-ruins-times", JSON.stringify({ w: sbWeek(), t: low(sbFinal(MINE, "m")), tf, s: su("m"), sx })); } catch (e) {}
}
async function sbSync(a = SBA) {
  const f = sbFinal(MINE, a); sbLocal();
  try { if (OFFICER.timedFrom) await OFFICER.timedFrom(a === "x" ? "mapx" : "map", Object.entries(f).map(([k, v]) => ({ key: k.toLowerCase(), ev: "sanctuary-battle", label: k + (a === "x" ? " (nxs)" : ""), at: sbFri() + (+v.slice(0, 2) * 60 + +v.slice(3)) * 60000 }))); } catch (e) {}
}
/* 👥 sharing (Sherry 2026-12-02): a note goes to chosen officers (👁️ see / ✏️ edit); the Sanctuary Battle sign-up only to see and copy.
   What others shared with this person comes with the page (SHARED = [{ from, name, items, sb }]). */
const shTx = (g, x) => (AL[x.al] ? `<span class="ws-tag" style="text-transform:none">${AL[x.al]}</span> ` : "") + (x.cp ? (x.ln ? String(x.text).split("\n").map((l) => l.trim()).filter(Boolean).map((l, i) => `<div class="ws-cpl"><div class="ws-cp">${esc(l)}</div><button type="button" class="btn small" data-scp="${esc(g.from)}|${esc(x.id)}" data-ln="${i}">${esc(t("cpBtn"))}</button></div>`).join("")
  : `<div class="ws-cp">${esc(x.text)}</div><button type="button" class="btn small" data-scp="${esc(g.from)}|${esc(x.id)}">${esc(t("cpBtn"))}</button>`) : esc(x.text));
const shPick = (cur, attr) => TEAM.length ? `<details class="ws-sh"${Object.keys(cur).length ? " open" : ""}><summary>${esc(t("shTo"))}${Object.keys(cur).length ? ` (${Object.keys(cur).length})` : ""}</summary>${TEAM.map((p) => `<label class="ws-shr"><span>${esc(p.name)}</span><select class="inp" ${attr}="${esc(p.id)}"><option value="">—</option><option value="v"${cur[p.id] === "v" ? " selected" : ""}>${esc(t("shV"))}</option><option value="e"${cur[p.id] === "e" ? " selected" : ""}>${esc(t("shE"))}</option></select></label>`).join("")}</details>` : "";
function sharedCard() {
  if (!SHARED.length) return "";
  const ro = RO();
  return `<div class="card" id="ws_shared"><h2>${esc(t("shT"))}</h2>${SHARED.map((g) => { const x2 = g.sb ? sbTexts({ sb: g.sb }, "m") : null, x3 = g.sb ? sbTexts({ sb: g.sb }, "x") : null;
    const msg = (txt, k) => txt ? `<div class="ws-cp" dir="ltr">${esc(txt)}</div><button type="button" class="btn small" data-ssb="${esc(g.from)}|${k}">${esc(t("cpBtn"))}</button>` : "";
    return `<div class="ws-shg"><h3>${esc(g.name)}</h3>${x2 && (x2.su || x2.fi) ? `<div class="ws-evd"><span class="ws-k">${esc(t("shSb"))}</span>${msg(x2.su, "su")}${msg(x2.fi, "fi")}</div>` : ""}${x3 && (x3.su || x3.fi) ? `<div class="ws-evd"><span class="ws-k">${esc(t("shSb"))} · nxs</span>${msg(x3.su, "xsu")}${msg(x3.fi, "xfi")}</div>` : ""}
      ${g.items.map((x) => SHED && SHED.from === g.from && SHED.id === x.id
        ? `<div class="ws-it" style="display:block"><textarea class="inp" id="ws_shText" rows="${x.cp ? 6 : 2}" style="width:100%;box-sizing:border-box;font-size:16px">${esc(x.text)}</textarea><div class="row" style="gap:8px;margin-top:6px"><button type="button" class="btn primary small" id="ws_shSave">${esc(t("save"))}</button><button type="button" class="btn small" id="ws_shCancel">${esc(t("cancel"))}</button></div></div>`
        : `<div class="ws-it${x.done ? " done" : ""}"><div class="ws-tx" style="flex:1">${shTx(g, x)}${x.ev ? ` <span class="ws-tag">${esc(evName(x.ev))}</span>` : ""}${x.note ? `<small>${esc(x.note)}</small>` : ""}</div>${x.edit && !ro ? `<span class="ws-bt"><button type="button" class="btn small" data-shed="${esc(g.from)}|${esc(x.id)}">${t("edit")}</button></span>` : ""}</div>`).join("")}</div>`; }).join("")}</div>`;
}
/* 📝 a note's text: plain, or (📋 text to copy) kept as typed with a copy button (2026-12-02) */
const dayTag = (it) => { const d = daysOf({ ...it, k: "once" }); return d.length ? `<span class="ws-tag" style="text-transform:none">${esc(t("nDay").replace("{n}", d.map((n) => n + 1).join(", ")))}</span> ` : ""; };
const AL = { N: "NXS", x: "nxs" }, alTag = (it) => dayTag(it) + (AL[it.al] ? `<span class="ws-tag" style="text-transform:none">${AL[it.al]}</span> ` : "");   // 📌 which day of the event, and which alliance the text is for
const cpLines = (it) => String(it.text).split("\n").map((l) => l.trim()).filter(Boolean);
const noteTx = (it) => alTag(it) + (it.cp ? (it.ln ? cpLines(it).map((l, i) => `<div class="ws-cpl"><div class="ws-cp">${esc(l)}</div><button type="button" class="btn small" data-cp="${esc(it.id)}" data-ln="${i}">${esc(t("cpBtn"))}</button></div>`).join("")
  : `<div class="ws-cp">${esc(it.text)}</div><button type="button" class="btn small" data-cp="${esc(it.id)}">${esc(t("cpBtn"))}</button>`) : esc(it.text));
const noteEv = (it) => (it.k === "once" && it.ev ? ` <span class="ws-tag">${esc(evName(it.ev))}</span>` : "") + (it.sh && Object.keys(it.sh).length ? ` <span class="ws-who">👥 ${Object.keys(it.sh).length}</span>` : "");
/* 🗒️ notes and copy texts per event (any event, not only the person's own): the same items as 📝, sorted by event */
function evnCard(d) {
  const ro = RO(), all = d.items.filter((x) => x.k === "once" && x.ev), cnt = {}; all.forEach((x) => { cnt[x.ev] = (cnt[x.ev] || 0) + 1; });
  const evs = evList().filter((e) => e.start && e.every > 0 || cnt[e.id]);
  if (ENEV == null || !evs.some((e) => e.id === ENEV)) ENEV = (evs.find((e) => cnt[e.id]) || evs.find((e) => MYEV.includes(e.id)) || evs[0] || {}).id || "";
  /* in order (Sherry 2026-12-15): notes for every day first, then by the first day they are for, then NXS before nxs; same place → the order they were written */
  const first = (x) => { const n = daysOf({ ...x, k: "once" }); return n.length ? Math.min(...n) : -99; }, alN = (x) => ({ N: 0, x: 1 })[x.al] ?? 2;
  const list = all.map((x, i) => ({ x, i })).filter(({ x }) => x.ev === ENEV).sort((a, b) => first(a.x) - first(b.x) || alN(a.x) - alN(b.x) || a.i - b.i).map(({ x }) => x);
  const row = (it) => `<div class="ws-it"><span class="ws-tx" style="flex:1">${noteTx(it)}${it.note ? `<small>${esc(it.note)}</small>` : ""}</span>${ro ? "" : `<span class="ws-bt"><button type="button" class="btn small" data-edit="${esc(it.id)}">${t("edit")}</button><button type="button" class="btn small" data-del="${esc(it.id)}">${t("del")}</button></span>`}</div>`;
  return `<div class="card" id="ws_evn"><h2>${esc(t("evn"))}</h2><div class="muted ws-sub">${esc(t("evnSub"))}</div>
    <select class="inp" id="ws_enEv" aria-label="${esc(t("evnPick"))}" style="width:100%;box-sizing:border-box;font-size:16px;margin:8px 0">${evs.map((e) => `<option value="${esc(e.id)}"${e.id === ENEV ? " selected" : ""}>${esc(evName(e.id))}${cnt[e.id] ? " (" + cnt[e.id] + ")" : ""}</option>`).join("")}</select>
    ${list.length ? list.map(row).join("") : `<div class="muted">${esc(t("evnNone"))}</div>`}
    ${ro || !ENEV ? "" : `<textarea class="inp" id="ws_enText" rows="3" style="width:100%;box-sizing:border-box;font-size:16px;margin-top:8px" placeholder="${esc(t("evnPh"))}"></textarea>
    <div class="row" style="gap:10px;margin-top:6px;align-items:center;flex-wrap:wrap"><label style="display:flex;gap:6px;align-items:center;flex:1;min-width:0"><input type="checkbox" id="ws_enCp" checked><span>${esc(t("nCp"))}</span></label></div>
    <label style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" id="ws_enLn"><span>${esc(t("nLn"))}</span></label>
    <div class="row" style="gap:10px;margin-top:8px;align-items:center;flex-wrap:wrap"><label style="display:flex;gap:6px;align-items:center;flex:1;min-width:0"><span>${esc(t("nAl"))}</span><select class="inp" id="ws_enAl" style="font-size:16px"><option value="">—</option><option value="N">NXS</option><option value="x">nxs</option></select></label></div>
    <div class="row" style="gap:10px;margin-top:8px;align-items:center;flex-wrap:wrap"><label style="display:flex;gap:6px;align-items:center;flex:1;min-width:0"><span>${esc(t("nDayF"))}</span><input class="inp" id="ws_enDay" type="text" inputmode="text" autocomplete="off" autocapitalize="off" placeholder="1, 3" style="width:90px;font-size:16px"></label><button type="button" class="btn primary" id="ws_enAdd">${esc(t("evnAdd"))}</button></div>`}</div>`;
}
function listCard(d, k, id, title, fold, noEv) {   // noEv: leave out the 📝 event notes (Sparrow's page shows them on their own card)
  const list = d.items.filter((x) => x.k === k && !(k === "once" && x.date) && !(noEv && x.ev)), ro = RO();
  const row = (it) => `<div class="ws-it${it.done ? " done" : ""}"><label class="ws-row" style="flex:1;border:0;padding:0">${ro ? `<span>${it.done ? "✅" : "⬜"}</span>` : `<input type="checkbox" data-tick="" data-id="${esc(it.id)}"${it.done ? " checked" : ""}>`}<span class="ws-tx">${noteTx(it)}${noteEv(it)}${it.note ? `<small>${esc(it.note)}</small>` : ""}${k === "q" && ro && it.ans ? `<div class="ws-ans">${esc(it.ans)}</div>` : ""}</span></label>${ro ? "" : `<span class="ws-bt"><button type="button" class="btn small" data-edit="${esc(it.id)}">${t("edit")}</button><button type="button" class="btn small" data-del="${esc(it.id)}">${t("del")}</button></span>`}</div>${k === "q" && !ro ? `<textarea class="inp ws-a" rows="2" data-qans="${esc(it.id)}" placeholder="${esc(t("ans"))}">${esc(it.ans || "")}</textarea>` : ""}`;
  const body = `${list.filter((x) => !x.done).map(row).join("")}${list.filter((x) => x.done).map(row).join("")}${ro ? (list.length ? "" : `<div class="muted">—</div>`) : `<input class="inp ws-add" data-add="${k}" placeholder="${esc(t("addPh"))}" enterkeyhint="done">`}`;
  return fold ? `<details class="card" id="${id}"${list.some((x) => !x.done) ? " open" : ""}><summary><b>${esc(title)}</b></summary>${body}</details>` : `<div class="card" id="${id}"><h2>${esc(title)}</h2>${body}</div>`;
}
function formHtml() {
  const it = EDIT, evs = evList().filter((e) => e.start && e.every > 0);
  const f = (lbl, inner) => `<label class="ws-f"><span>${esc(lbl)}</span>${inner}</label>`;
  return `<div class="card ws-form" id="ws_form">
    ${f(t("kind"), `<select class="inp" id="wf_k">${KINDS.map((k) => `<option value="${k}"${it.k === k ? " selected" : ""}>${esc(t(k))}</option>`).join("")}</select>`)}
    ${f(t("text"), `<textarea class="inp" id="wf_text" rows="${it.cp ? 6 : 2}">${esc(it.text || "")}</textarea>`)}
    <div data-for="event">${f(t("evF"), `<select class="inp" id="wf_ev"><option value=""></option>${evs.map((e) => `<option value="${esc(e.id)}"${it.ev === e.id ? " selected" : ""}>${esc(evName(e.id))}</option>`).join("")}</select>`)}
      ${f(t("dayN"), `<input class="inp" id="wf_due" type="number" min="-6" max="30" style="width:90px" value="${(Number(it.due) || 0) + 1}">`)}</div>
    <div data-for="once"><div id="wf_dateW">${f(t("date"), `<input class="inp" id="wf_date" type="date" value="${esc(it.date || "")}">`)}</div>
      ${f(t("nEv"), `<select class="inp" id="wf_nev"><option value=""></option>${evs.map((e) => `<option value="${esc(e.id)}"${it.k === "once" && it.ev === e.id ? " selected" : ""}>${esc(evName(e.id))}</option>`).join("")}</select>`)}
      <div id="wf_dnW">${f(t("nDayF"), `<input class="inp" id="wf_ndue" type="text" inputmode="text" autocomplete="off" autocapitalize="off" placeholder="1, 3" style="width:120px;font-size:16px" value="${esc(daysOf(it).map((n) => n + 1).join(", "))}">`)}</div>
      <label class="ws-f" style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" id="wf_cp"${it.cp ? " checked" : ""}><span>${esc(t("nCp"))}</span></label>
      <label class="ws-f" style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" id="wf_ln"${it.ln ? " checked" : ""}><span>${esc(t("nLn"))}</span></label>
      ${f(t("nAl"), `<select class="inp" id="wf_al"><option value="">—</option><option value="N"${it.al === "N" ? " selected" : ""}>NXS</option><option value="x"${it.al === "x" ? " selected" : ""}>nxs</option></select>`)}
      ${shPick(it.sh || {}, "data-wfsh")}</div>
    <div data-for="daily event once">${f(t("at"), `<input class="inp" id="wf_at" placeholder="23:00" style="width:90px" value="${esc(it.at || "")}">`)}</div>
    <div data-for="q">${f(t("ans"), `<textarea class="inp" id="wf_ans" rows="2">${esc(it.ans || "")}</textarea>`)}</div>
    ${f(t("note"), `<textarea class="inp" id="wf_note" rows="2">${esc(it.note || "")}</textarea>`)}
    <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="wf_save">${esc(t("save"))}</button><button type="button" class="btn" id="wf_cancel">${esc(t("cancel"))}</button>${it.id ? `<button type="button" class="btn" data-del="${esc(it.id)}">${t("del")}</button>` : ""}<span class="msg" id="wf_msg"></span></div></div>`;
}
/* 📋 every event's to-dos in one list, Sparrow's page only (Sherry 2026-12-15: "I don't know how many to-dos there are or which steps changed") */
function tdAllCard() {
  let L = []; try { L = EV().list() || []; } catch (e) {}
  const nameOf = (id) => (id === (OFFICER.user || {}).id ? (OFFICER.user || {}).name : (([...PEOPLE, ...OTHERS].find((o) => o.id === id) || {}).name || id));
  const who = (k) => { const ids = Object.keys(OWNERS).filter((u) => (OWNERS[u] || []).includes(k)); if (MYEV.includes(k) && OFFICER.user && !ids.includes(OFFICER.user.id)) ids.unshift(OFFICER.user.id); return ids.map(nameOf); };
  const tx = (x) => x[lang] || x.en || x.zh || OFFICER_LANGS.map((l) => x[l]).find(Boolean) || "";
  const due = (n) => (n < 0 ? t("tdB").replace("{n}", -n) : n === 0 ? t("tdS") : t("tdA").replace("{n}", n));
  const evs = L.filter((e) => (e.todo || []).length);
  let h = `<div class="card" id="ws_tdall"><h2>${esc(t("tdAllT"))} (${evs.reduce((n, e) => n + e.todo.length, 0)})</h2><div class="muted ws-sub">${esc(t("tdAllSub"))}</div>`;
  if (!evs.length) return h + `<div class="muted">${esc(t("tdAllEmpty"))}</div></div>`;
  for (const e of evs) { const w = who(e.id);
    h += `<div class="ws-ev"><div class="ws-evh"><b>${esc(evName(e.id))}</b> <span class="muted">· ${esc(w.length ? w.join(", ") : t("tdAllNone"))}</span></div>`
      + (TDED === "all:" + e.id ? "" : [...e.todo].sort((a, b) => (+a.due || 0) - (+b.due || 0)).map((x) => `<div class="ws-evt">· <span class="muted">${esc(tdDaysW(x).map(due).join("、"))}${tdSpanW(x) > 1 ? " · " + esc(t("tdSpan").replace("{n}", tdSpanW(x))) : ""}</span> ${esc(tx(x))}</div>`).join(""))
      + tdBox(e.id, "all:") + `<div class="row" style="margin-top:4px;gap:6px;flex-wrap:wrap">${tdBtn(e.id, "all:")}</div></div>`; }
  return h + `</div>`;
}
/* ➕ followed events for the 🛠️ reminders on this device (timers.js reads it, like the 👥 table's assignments) */
function xevLocal() { if (VIEW || !MINE) return; try { localStorage.setItem("nxs-ws-xev", JSON.stringify(MINE.xev || [])); } catch (e) {} }
/* 🔴 what is waiting for me today (2026-12-15, Sherry: "make My workspace easier to see"): today's to-dos not ticked yet (my own notes + my events' and followed events'
   officer to-dos) + messages from Sparrow not ticked yet. Shown as a number on the 🗂️ tab and as a strip at the top of 📅 Events; nothing when it is 0.
   Only counts, never the content. Always from my own page (not a page Sparrow is looking at). */
function wsBadge() {
  if (!MINE || VIEW || OFFICER.previewAs) return;
  let a = 0, b = 0;
  try { const today = utcDay(Date.now());
    a += dueOn(MINE, today).filter((x) => !isDone(MINE, x)).length;
    const myev = [...new Set([...MYEV, ...(MINE.xev || [])])];
    a += runsOf(today - 40 * DAY, today + 15 * DAY).filter((r) => myev.includes(r.k) && r.en > today).flatMap((r) => todosOn(r, today)).filter((x) => !(EV().done && EV().done(x.id))).length;
    b = (INBOX || []).filter((m) => !m.done).length; } catch (e) {}
  const tab = document.getElementById("wsTab"); if (tab) { if (a + b) tab.dataset.n = a + b; else delete tab.dataset.n; }
  const st = document.getElementById("wsStrip"); if (st) { st.hidden = !(a + b); st.textContent = a && b ? t("stripAB").replace("{a}", a).replace("{b}", b) : a ? t("stripA").replace("{a}", a) : t("stripB").replace("{b}", b); }
}
OFFICER.wsBadge = wsBadge;
/* 🔴 which cards hold something not done yet (a dot on the card's title; counts nothing, shows no content). The same rules as the cards themselves:
   Today = today's to-dos not ticked (My events shows the same to-dos, so no dot there — Sherry 2026-12-28: "只留今天的就好"); From Sparrow = messages not ticked;
   Sneak peek = previews not read; notes / projects / questions = items not ticked; column submissions = any waiting. */
const WSOPEN = { ws_resp: 1 };   // this visit only: which cards are open
function dots(d) {
  const o = {}, today = utcDay(Date.now());
  try { const cal = runsOf(today - 40 * DAY, today + 15 * DAY).filter((r) => MYEV2().includes(r.k) && r.en > today).flatMap((r) => todosOn(r, today));
    if (dueOn(d, today).some((x) => !isDone(d, x)) || cal.some((x) => !evDone(x.id))) o.ws_today = 1; } catch (e) {}
  try { if (!FULL() && INBOX.some((m) => !m.done)) o.ws_box = 1; } catch (e) {}
  try { const now = Date.now(); if ((PEEK || []).some((x) => now - Date.parse(x.date) < 30 * DAY && Date.parse(x.date) >= PEEK_FROM && !d.done["peek|" + String(x.date).slice(0, 10)])) o.ws_peek = 1; } catch (e) {}
  try { const open = (k, noEv) => d.items.some((x) => x.k === k && !(k === "once" && x.date) && !(noEv && x.ev) && !x.done);
    if (open("once", FULL())) o.ws_all = 1; if (open("proj", true)) o.ws_proj = 1; if (open("q", true)) o.ws_q = 1; } catch (e) {}
  try { if (FULL() && COLSUB.length) o.ws_colsub = 1; } catch (e) {}
  return o;
}
setInterval(wsBadge, 5 * 60000);
function render() {
  try { wsBadge(); } catch (e) {}
  const root = $("ws_root"); if (!root) return;
  if (OFFICER.previewAs && !isOwner()) { root.innerHTML = `<div class="card muted">${esc(t("pvNo"))}</div>`; return; }   // another admin previewing someone: never their own page dressed as the other person's (2026-12-02)
  if (!D) { root.innerHTML = `<div class="card muted">${esc(ERR || "…")}</div>`; return; }
  const d = D;
  let h = `<div class="muted ws-sub">${esc(t("lead"))}${isOwner() ? "" : " " + esc(t("leadO"))}</div>`;
  if (isOwner() && !PV() && OTHERS.length + PEOPLE.length) { const ppl = [...PEOPLE, ...OTHERS.filter((o) => !PEOPLE.some((p) => p.id === o.id))];
    h += `<div class="row" style="gap:8px;align-items:center;margin:8px 0"><span>${esc(t("seeing"))}</span><select class="inp" id="ws_view"><option value="">${esc(t("mine"))}</option>${ppl.map((o) => `<option value="${esc(o.id)}"${VIEW === o.id ? " selected" : ""}>${esc(o.name || o.id)}</option>`).join("")}</select></div>`; }
  if (RO()) h += `<div class="card msg">${esc(t("ro").replace("{n}", ([...PEOPLE, ...OTHERS].find((o) => o.id === VIEW) || {}).name || ((OFFICER.perms.users || {})[VIEW] || {}).name || VIEW))}</div>`;
  h += `<div class="msg ${ERR ? "warn" : ""}" id="ws_msg">${esc(ERR)}</div>`;
  if (EDIT) h += formHtml();
  else if (FULL()) h += respCard() + todayCard(d) + (sbHot() ? sbCard(d) : "") + evCard() + evnCard(d) + (sbHot() ? "" : sbCard(d)) + tdAllCard() + sharedCard() + peekCard(d) + outboxCard() + colsubCard() + ["proj", "q", "once"].map((k) => (d.items.some((x) => x.k === k && !(k === "once" && (x.date || x.ev))) ? listCard(d, k, { proj: "ws_proj", q: "ws_q", once: "ws_all" }[k], t(k), false, true) : "")).join("") + annCard(d);   // 🚧 / ❓ / 📝 only when they hold something (Sherry 2026-12-15: "these three aren't really needed")
  else h += respCard() + todayCard(d) + evCard() + evnCard(d) + sharedCard() + inboxCard() + peekCard(d) + annCard(d) + listCard(d, "once", "ws_all", t("notes"));
  root.innerHTML = h; ERR = "";
  /* ▾ every card folds: tap its title. Opening the page shows every card folded except 📌 My responsibilities; what is opened stays open until the page is left
     (Armada via Sherry 2026-12-28: "everything folded first, a red dot where something is not done"; before: all open, folded ones remembered per device). */
  { const dot = dots(d);
    root.querySelectorAll("div.card[id]").forEach((c) => { const h2 = c.querySelector(":scope > h2"); if (!h2 || c.id === "ws_form") return;
      const shut = !WSOPEN[c.id];
      h2.classList.add("ws-fh"); h2.setAttribute("role", "button"); h2.setAttribute("aria-expanded", shut ? "false" : "true"); if (shut) c.classList.add("ws-fold");
      if (dot[c.id]) { const sp = document.createElement("span"); sp.className = "ws-rd"; sp.title = t("dotT"); sp.setAttribute("role", "img"); sp.setAttribute("aria-label", t("dotT")); h2.appendChild(sp); }
      h2.onclick = (e) => { if (e.target.closest("button, a, input, select")) return; const off = c.classList.toggle("ws-fold"); if (off) delete WSOPEN[c.id]; else WSOPEN[c.id] = 1; h2.setAttribute("aria-expanded", off ? "false" : "true"); }; }); }
  wire(d);
}
function formShow() { const k = $("wf_k") && $("wf_k").value; document.querySelectorAll("#ws_form [data-for]").forEach((el) => { el.hidden = !el.dataset.for.split(" ").includes(k); });
  const ev = !!($("wf_nev") && $("wf_nev").value); if ($("wf_dateW")) $("wf_dateW").hidden = ev; if ($("wf_dnW")) $("wf_dnW").hidden = !ev; }   // a note under an event is timed by the day of the event, not by a date
const newId = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const cleanAt = (v) => { const m = /^(\d{1,2}):?(\d{2})$/.exec(String(v || "").trim().replace(/[：.．]/g, ":")); return m && +m[1] < 24 && +m[2] < 60 ? m[1].padStart(2, "0") + ":" + m[2] : ""; };
function wire(d) {
  const root = $("ws_root"), on = (sel, ev, fn) => root.querySelectorAll(sel).forEach((el) => { el[ev] = () => fn(el); });
  on("[data-csd]", "onclick", async (el) => { try { const j = await api("colsubdel", { id: el.dataset.csd }); COLSUB = Array.isArray(j.colsub) ? j.colsub : COLSUB.filter((x) => x.id !== el.dataset.csd); } catch (e) { ERR = t("loadFail"); } render(); });
  const v = $("ws_view"); if (v) v.onchange = async () => { EDIT = null; PICK = false; try { await load(v.value); } catch (e) { ERR = t("loadFail"); D = MINE; VIEW = ""; } render(); };
  /* 🎯 choose the events (Sparrow can do it for the person she is looking at) */
  if ($("ws_pk")) $("ws_pk").onclick = () => { PICK = true; render(); };
  if ($("ws_pkCancel")) $("ws_pkCancel").onclick = () => { PICK = false; render(); };
  root.querySelectorAll("input[data-pk]").forEach((el) => { el.onchange = () => { const p = root.querySelector(`input[data-pp="${el.dataset.pk}"]`); if (p) p.hidden = !el.checked; }; });
  if ($("ws_pkSave")) $("ws_pkSave").onclick = async () => { const ev = [...root.querySelectorAll("input[data-pk]:checked")].map((el) => el.dataset.pk), parts = {};
    for (const k of ev) { const p = root.querySelector(`input[data-pp="${k}"]`); if (p && p.value.trim()) parts[k] = p.value.trim(); }
    const duties = $("ws_pkDuty").value.split("\n").map((x) => x.trim()).filter(Boolean);
    const j = await call("owners", { ...(VIEW ? { uid: VIEW } : {}), ev, parts, duties }); if (j) { MYEV = j.mine || ev; MYPARTS = j.parts || parts; MYDUTY = j.duties || duties; if (VIEW) OWNERS[VIEW] = MYEV; PICK = false; } render(); };
  const cpTo = async (b, txt) => { const old = b.textContent;
    try { await navigator.clipboard.writeText(txt); b.textContent = t("copied"); } catch (e) { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); b.textContent = t("sel"); }
    setTimeout(() => { b.textContent = old; }, 1800); };
  on("[data-scp]", "onclick", (b) => { const [from, id] = b.dataset.scp.split("|"), g = SHARED.find((x) => x.from === from), x = g && g.items.find((y) => y.id === id); if (x) cpTo(b, b.dataset.ln != null ? String(x.text).split("\n").map((l) => l.trim()).filter(Boolean)[+b.dataset.ln] || "" : x.text); });
  on("[data-ssb]", "onclick", (b) => { const [from, k] = b.dataset.ssb.split("|"), g = SHARED.find((x) => x.from === from); if (g && g.sb) { const x = sbTexts({ sb: g.sb }, k[0] === "x" ? "x" : "m"), kk = k.replace(/^x/, ""); cpTo(b, kk === "su" ? x.su : x.fi); } });
  if (!RO()) {
    on("[data-shed]", "onclick", (b) => { const [from, id] = b.dataset.shed.split("|"); SHED = { from, id }; render(); });
    if ($("ws_shCancel")) $("ws_shCancel").onclick = () => { SHED = null; render(); };
    if ($("ws_shSave")) $("ws_shSave").onclick = async () => { const text = $("ws_shText").value.trim(); if (!text) return; const j = await call("shedit", { from: SHED.from, id: SHED.id, text }); if (j) { SHARED = Array.isArray(j.shared) ? j.shared : SHARED; SHED = null; } render(); };
    on("input[data-sbsh]", "onchange", async (el) => { const s = new Set(MINE.sb.sh || []); if (el.checked) s.add(el.dataset.sbsh); else s.delete(el.dataset.sbsh); MINE.sb.sh = [...s]; await save(); });
  }
  on("[data-sbcp]", "onclick", async (b) => { const x = sbTexts(D), txt = b.dataset.sbcp === "su" ? x.su : x.fi, old = b.textContent;
    try { await navigator.clipboard.writeText(txt); b.textContent = t("copied"); } catch (e) { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); b.textContent = t("sel"); }
    setTimeout(() => { b.textContent = old; }, 1800); });
  if (!RO() && MINE) {
    const sbTouch = () => { if (MINE.sb.w !== sbWeek()) { MINE.sb.w = sbWeek(); MINE.sb.f = {}; MINE.sb.xf = {}; } MINE.sb.xs = MINE.sb.xs || {}; MINE.sb.xf = MINE.sb.xf || {}; };
    const SS = () => (SBA === "x" ? MINE.sb.xs : MINE.sb.s), FF = () => (SBA === "x" ? MINE.sb.xf : MINE.sb.f);
    on("[data-sba]", "onclick", (b) => { SBA = b.dataset.sba === "x" ? "x" : "m"; try { localStorage.setItem("nxs-ws-sba", SBA); } catch (e) {} render(); });
    on("[data-sbb]", "onclick", async (b) => { const k = b.dataset.sbb; sbTouch(); const s = SS(), f = FF();
      if (s[k]) { delete s[k]; delete f[k]; } else { s[k] = [...(s[MINE.sbLast] || s[Object.keys(s).pop()] || [])]; MINE.sbLast = k; }
      render(); await save(); sbLocal(); if (!s[k]) sbSync(); });
    on("[data-sbh]", "onclick", async (b) => { const [k, x] = b.dataset.sbh.split("|"); sbTouch(); const s = SS(), f = FF(); if (!s[k]) return; MINE.sbLast = k;
      // the final time need not be one we signed up for (Sherry 2026-12-25): taking a sign-up hour off keeps the final time
      s[k] = s[k].includes(x) ? s[k].filter((y) => y !== x) : [...s[k], x].sort(); const drop = false;
      render(); await save(); sbLocal(); if (drop) sbSync(); });
    on("[data-sbf]", "onclick", async (b) => { const [k, x] = b.dataset.sbf.split("|"); sbTouch(); const f = FF(); if (f[k] === x) delete f[k]; else f[k] = x; render(); await save(); sbSync(); });
    on("[data-sbclr]", "onclick", async (b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "🧹 ?"; return; } sbTouch(); if (SBA === "x") { MINE.sb.xs = {}; MINE.sb.xf = {}; } else { MINE.sb.s = {}; MINE.sb.f = {}; } render(); await save(); sbSync(); });
  }
  on("[data-tded]", "onclick", (b) => { TDED = b.dataset.tded; TDMSG = ""; render(); });
  on("[data-xev]", "onchange", async (el) => { if (RO() || !MINE) return; const s0 = new Set(MINE.xev || []); if (el.checked) s0.add(el.dataset.xev); else s0.delete(el.dataset.xev); MINE.xev = [...s0];
    xevLocal(); render(); const d = $("ws_xev"); if (d) d.open = true; await save(); });
  { const box = document.querySelector("[data-tdbox]"), ig = document.querySelector("[data-igbox]");
    if (box && TDE()) { TDE().wire(box);
      const sync = () => { if (ig && EV().bothSync) EV().bothSync(box, ig); };
      if (ig && IGE()) { IGE().wire(ig); ig.addEventListener("input", (ev) => { if (ev.target.matches('[data-k="title"]')) sync(); }); new MutationObserver(sync).observe(ig, { childList: true }); }
      if ($("ws_tdAdd")) $("ws_tdAdd").onclick = () => { const m = box.querySelector(".muted"); if (m) m.remove(); box.insertAdjacentHTML("beforeend", TDE().row(tdId())); sync(); };
      if ($("ws_igAdd") && ig) $("ws_igAdd").onclick = () => { const m = ig.querySelector(".muted"); if (m) m.remove(); ig.insertAdjacentHTML("beforeend", IGE().row()); };
      if ($("ws_tdCancel")) $("ws_tdCancel").onclick = () => { TDED = ""; TDMSG = ""; render(); };
      if ($("ws_tdSave")) $("ws_tdSave").onclick = async (ev) => { ev.target.disabled = true; const ok = ig && EV().saveBoth ? await EV().saveBoth(tdId(), box, ig) : await TDE().save(tdId(), box); if (ok) { TDED = ""; TDMSG = ""; } else TDMSG = t("tdErr"); render(); }; } }
  on("[data-igc]", "onclick", async (b) => { const [k, i] = b.dataset.igc.split(":"), e = evList().find((x) => x.id === k), g = e && e.ingame && e.ingame[+i]; if (!g) return; const old = b.textContent;
    try { await navigator.clipboard.writeText((b.previousElementSibling && b.previousElementSibling.textContent) || g.text || ""); b.textContent = t("copied"); } catch (er) { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); b.textContent = t("sel"); }
    setTimeout(() => { b.textContent = old; }, 1500); });
  on("input[data-evd]", "onchange", (el) => { try { EV().setDone && EV().setDone(el.dataset.evd, el.checked); } catch (e) {} render(); });
  on("[data-cp]", "onclick", async (b) => { const it = D.items.find((x) => x.id === b.dataset.cp); if (!it) return; const old = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.ln != null ? cpLines(it)[+b.dataset.ln] || "" : it.text); b.textContent = t("copied"); } catch (e) { const r = document.createRange(), box = b.previousElementSibling; r.selectNodeContents(box); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); b.textContent = t("sel"); }
    setTimeout(() => { b.textContent = old; }, 1800); });
  if (RO()) return;
  /* 📨 the person's side */
  on("input[data-mdone]", "onchange", async (el) => { const j = await call("reply", { id: el.dataset.mdone, done: el.checked }); if (j) INBOX = j.items; render(); });
  on("textarea[data-mans]", "onchange", async (el) => { const j = await call("reply", { id: el.dataset.mans, ans: el.value }); if (j) INBOX = j.items; });
  /* 📨 Sparrow's side */
  if ($("ws_to")) $("ws_to").onchange = () => { TO = $("ws_to").value; render(); };
  if ($("ws_sendBtn")) $("ws_sendBtn").onclick = async () => { const text = $("ws_send").value.trim(); if (!text) return; const j = await call("send", { to: TO, text, q: $("ws_sendQ").checked }); if (j) OUT[TO] = j.items; render(); };
  on("[data-unsend]", "onclick", async (b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "🗑 ?"; return; } const j = await call("unsend", { to: TO, id: b.dataset.unsend }); if (j) OUT[TO] = j.items; render(); });
  if ($("ws_copy")) $("ws_copy").onclick = async () => { const txt = msgText(TO, OWNERS[TO] || []), out = $("ws_cout"); out.value = txt; out.hidden = false;
    try { await navigator.clipboard.writeText(txt); $("ws_cmsg").textContent = t("copied"); } catch (e) { out.focus(); out.select(); $("ws_cmsg").textContent = t("sel"); } };
  /* own items */
  on("input[data-tick]", "onchange", async (el) => { const key = el.dataset.tick, it = MINE.items.find((x) => x.id === el.dataset.id);
    if (key) { if (el.checked) MINE.done[key] = 1; else delete MINE.done[key]; } else if (it) { if (el.checked) it.done = true; else delete it.done; }
    await save(); render(); });
  on("input[data-peek]", "onchange", async (el) => { if (el.checked) MINE.done[el.dataset.peek] = 1; else delete MINE.done[el.dataset.peek]; await save(); render(); });
  on("textarea[data-qans]", "onchange", async (el) => { const it = MINE.items.find((x) => x.id === el.dataset.qans); if (!it) return; const a = el.value.trim(); if (a) it.ans = a; else delete it.ans; await save(); });
  root.querySelectorAll("input[data-add]").forEach((el) => { el.onkeydown = async (e) => { if (e.key !== "Enter" || e.isComposing) return; const text = el.value.trim(); if (!text) return; MINE.items.push({ id: newId(), k: el.dataset.add, text }); await save(); render(); const again = root.querySelector(`input[data-add="${el.dataset.add}"]`); if (again) again.focus(); }; });
  { const sel = root.querySelector("#ws_enEv"), add = root.querySelector("#ws_enAdd");
    if (sel) sel.onchange = () => { ENEV = sel.value; render(); };
    if (add) add.onclick = async () => { const ta = root.querySelector("#ws_enText"), text = ta.value.trim(); if (!text || !ENEV) return; const it = { id: newId(), k: "once", text, ev: ENEV }; if (root.querySelector("#ws_enCp").checked) { it.cp = true; if (root.querySelector("#ws_enLn").checked) it.ln = true; } const al = root.querySelector("#ws_enAl").value; if (AL[al]) it.al = al; const dn = daysIn(root.querySelector("#ws_enDay").value); if (dn.length) it.days = dn; MINE.items.push(it); await save(); render(); }; }
  on("[data-edit]", "onclick", (b) => { const it = MINE.items.find((x) => x.id === b.dataset.edit); if (it) { EDIT = { ...it }; render(); } });
  on("[data-del]", "onclick", async (b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "🗑 ?"; return; } MINE.items = MINE.items.filter((x) => x.id !== b.dataset.del); EDIT = null; await save(); render(); });
  if ($("ws_rep")) $("ws_rep").onclick = () => { EDIT = { id: "", k: "daily", text: "" }; render(); };
  if ($("ws_form")) {
    formShow(); $("wf_k").onchange = formShow; if ($("wf_nev")) $("wf_nev").onchange = formShow;
    $("wf_cancel").onclick = () => { EDIT = null; render(); };
    $("wf_save").onclick = async () => {
      const k = $("wf_k").value, it = { id: EDIT.id || newId(), k, text: $("wf_text").value.trim() }, bad = (m) => { $("wf_msg").className = "msg warn"; $("wf_msg").textContent = m; };
      if (!it.text) return bad(t("needText"));
      const note = $("wf_note").value.trim(); if (note) it.note = note; if (EDIT.who) it.who = EDIT.who;
      if (k === "daily" || k === "event" || k === "once") { const at = cleanAt($("wf_at").value); if (at) it.at = at; }
      if (k === "event") { it.ev = $("wf_ev").value; it.due = Math.round(+$("wf_due").value || 1) - 1; if (!it.ev) return bad(t("needEv")); }
      if (k === "once" && $("wf_nev").value) { it.ev = $("wf_nev").value; const dn = daysIn($("wf_ndue").value); if (dn.length) it.days = dn; }
      else if (k === "once" && $("wf_date").value) it.date = $("wf_date").value;
      if (k === "once" && $("wf_cp").checked) { it.cp = true; if ($("wf_ln").checked) it.ln = true; }
      if (k === "once" && AL[$("wf_al").value]) it.al = $("wf_al").value;
      if (k === "once") { const sh = {}; document.querySelectorAll("#ws_form [data-wfsh]").forEach((el) => { if (el.value) sh[el.dataset.wfsh] = el.value; }); if (Object.keys(sh).length) it.sh = sh; else if (!TEAM.length && EDIT.sh) it.sh = EDIT.sh; }
      if (k === "q") { const ans = $("wf_ans").value.trim(); if (ans) it.ans = ans; }
      if (EDIT.done && k !== "daily" && k !== "event") it.done = true;
      const i = MINE.items.findIndex((x) => x.id === it.id); if (i >= 0) MINE.items[i] = it; else MINE.items.push(it);
      EDIT = null; await save(); render();
    };
  }
}

/* ---- 📤 For Claude / 📥 NXS-PATCH (Events tab, Sparrow's card): her own items as text, and edits coming back ---- */
/* not async: copying to the clipboard must happen right in the click (the Events tab starts this page when Sparrow's card is drawn) */
function forClaude() {
  if (!MINE) return "";
  const d = MINE, L = ["\n\n===== Sparrow personal (private workspace; not shared with officers) ====="];
  for (const it of d.items) {
    const when = it.k === "daily" ? "every day" : it.k === "event" ? `with [${it.ev}] day ${(Number(it.due) || 0) + 1}` : it.k === "once" ? "own list" + (it.date ? " " + it.date : "") : it.k === "proj" ? "ongoing" : "question";
    L.push(`${it.done ? "✅" : it.k === "q" ? "❓" : "⬜"} (${it.id}) ${when}${it.at ? " " + it.at : ""}: ${it.text}${it.note ? " — note: " + it.note : ""}${it.k === "q" ? " — answer: " + (it.ans || "(none yet)") : ""}`);
  }
  if (!d.items.length) L.push("(no items yet)");
  for (const p of PEOPLE) { const list = OUT[p.id] || []; if (!list.length) continue; L.push(`\nSent to ${p.name} (shown on their workspace):`); for (const m of list) L.push(`${m.done ? "✅" : "⬜"} ${m.q ? "question: " : ""}${m.text}${m.ans ? " — their answer: " + m.ans : ""}`); }
  L.push("\nPersonal data (JSON) — for NXS-PATCH \"personal\": { \"set\": [items; an item with a known id replaces it, without id it is added], \"delete\": [ids] }. \"owners\": { \"me\" or \"<discord id>\": { \"parts\": { \"<event id>\": \"that person's part of the event (may be empty)\" }, \"duties\": [\"standing duty\", …] } } sets who is responsible for which events (replaces that person's whole list). k = daily | event | once (her own list) | proj (ongoing work) | q (question); event items need ev (event id) and due (0 = first day, -1 = the day before); at = HH:MM UTC; date = YYYY-MM-DD; note = note or next step; q items may carry ans; once / proj / q may carry done.\n" + JSON.stringify(d.items));
  return L.join("\n");
}
/* check a "personal" patch: returns { html, apply } or throws */
async function patch(p) {
  if (!MINE) await load("");
  if (!p || typeof p !== "object") throw new Error("personal: not an object");
  const bad = Object.keys(p).filter((k) => !["set", "delete", "owners"].includes(k)); if (bad.length) throw new Error("personal: unknown key " + bad.join(", "));
  /* "owners": { "me" | "<discord id>": { "parts": { "<event id>": "their part" }, "duties": [...] } } — who is responsible for what (ids only, never names) */
  const own = [], known = new Set(evList().map((e) => e.id));
  if (p.owners !== undefined) { if (!p.owners || typeof p.owners !== "object" || Array.isArray(p.owners)) throw new Error("personal.owners must be an object");
    for (const [who, v] of Object.entries(p.owners)) { if (who !== "me" && !/^\d{15,21}$/.test(who)) throw new Error("personal.owners: use \"me\" or a Discord id, not " + who);
      const parts = (v && v.parts && typeof v.parts === "object" && v.parts) || {}, miss = Object.keys(parts).filter((k) => !known.has(k)); if (miss.length) throw new Error("personal.owners: no event " + miss.join(", "));
      own.push({ who, ev: Object.keys(parts), parts, duties: Array.isArray(v && v.duties) ? v.duties.map(String) : [] }); } }
  for (const k of ["set", "delete"]) if (p[k] !== undefined && !Array.isArray(p[k])) throw new Error(`personal.${k} must be a list`);
  const next = MINE.items.map((x) => ({ ...x })), parts = [], s = (v) => String(v == null ? "" : v).replace(/\r/g, "").trim();
  for (const id of p.delete || []) { const i = next.findIndex((x) => x.id === String(id)); if (i < 0) throw new Error("personal.delete: no item " + id); parts.push(`<div class="del">− ${esc(next[i].text)}</div>`); next.splice(i, 1); }
  for (const x of p.set || []) {
    const k = s(x && x.k); if (!KINDS.includes(k)) throw new Error("personal.set: k must be daily, event, once, proj or q");
    const it = { id: s(x.id) || newId(), k, text: s(x.text) }; if (!it.text) throw new Error("personal.set: an item has no text");
    if (!/^[\w-]{1,24}$/.test(it.id)) throw new Error("personal.set: bad id " + it.id);
    if (s(x.who)) it.who = s(x.who); if (s(x.note)) it.note = s(x.note);
    if (k !== "q" && k !== "proj" && cleanAt(x.at)) it.at = cleanAt(x.at);
    if (k === "event") { it.ev = s(x.ev); it.due = Math.round(+x.due || 0); if (!evList().some((e) => e.id === it.ev)) throw new Error("personal.set: no event " + it.ev); }
    if (k === "once" && /^\d{4}-\d{2}-\d{2}$/.test(s(x.date))) it.date = s(x.date);
    if (k === "q" && s(x.ans)) it.ans = s(x.ans);
    if ((k === "q" || k === "once" || k === "proj") && x.done) it.done = true;
    const i = next.findIndex((y) => y.id === it.id);
    if (i >= 0 && JSON.stringify(next[i]) === JSON.stringify(it)) continue;
    parts.push(`<div class="add">${i >= 0 ? "✏️" : "+"} ${esc(t(k))}: ${esc(it.text)}${it.ans ? " — " + esc(it.ans) : ""}</div>`);
    if (i >= 0) next[i] = it; else next.push(it);
  }
  for (const o of own) { const nm = o.who === "me" ? t("mine") : (PEOPLE.find((x) => x.id === o.who) || {}).name || o.who;
    parts.push(`<div class="add">🎯 ${esc(nm)}: ${esc(o.ev.map(evName).join(" · "))}${o.duties.length ? `<br>📌 ${esc(o.duties.join(" · "))}` : ""}</div>`); }
  const changed = parts.length - own.length > 0;
  return { html: parts.length ? `<div class="ev">🗂️ ${esc(t("title").replace(/^\S+\s/, ""))}</div>${parts.join("")}` : "",
    apply: async () => { let ok = true;
      for (const o of own) { const j = await call("owners", { ...(o.who === "me" ? {} : { uid: o.who }), ev: o.ev, parts: Object.fromEntries(Object.entries(o.parts).map(([k, v]) => [k, String(v || "")])), duties: o.duties }); if (!j) ok = false; }
      if (changed) { MINE.items = next; ok = (await save()) && ok; }
      try { await load(VIEW); } catch (e) {}
      render(); return ok; } };
}
OFFICER.ws = { forClaude, patch };

function applyTexts() { if ($("ws_title")) { $("ws_title").textContent = t("title"); $("ws_intro").textContent = ""; } }
async function init() {
  applyTexts(); render();
  try { await OFFICER.ensure("events"); } catch (e) {}
  if (OFFICER.previewAs && !isOwner()) return;
  try { await load(PV()); } catch (e) { ERR = t("loadFail"); }
  render();
  if (!(OFFICER.previewAs && !isOwner())) { await loadPeek(); if (D && !EDIT && !PICK && !BUSY) render(); }
}
function setLang(l) { lang = l; applyTexts(); render(); wsBadge(); }
OFFICER_PAGES.ws = { init, applyTexts, setLang, onShow: () => { if (D && !EDIT && !PICK && !BUSY) render(); } };
})();
