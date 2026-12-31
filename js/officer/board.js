/* NXS officer page — board tab (loaded by officer-x7k2p9.html; registers OFFICER_PAGES.board) */
/* ============ 💬 Board — topics and replies for planning together (officers logged in with Discord only).
   🌐 A message is posted at once with only the original. "Translate for everyone" (remembered per device) translates it into
   all board languages in the background; otherwise a reader taps "Translate to …" and that one language is kept for everyone.
   Messages from before this change keep all their translations; the original is always one tap away. 🔨 Set as decision marks the one message that is the outcome of a topic; 📌 Pin keeps up to 5 messages at the top of a topic and 📌 Pin topic keeps a topic at the top of the list (2026-12-10). Data lives in the Worker, not on GitHub. ============ */
(function () {
const ROOT = document.getElementById("pg-board");
const $ = (id) => document.getElementById(id);
const BD = { ko: {"mkFirst": "⬆️ 주제 설명으로 지정", "mkFirstAsk": "이 메시지를 주제 설명으로 바꿀까? 지금 설명은 일반 메시지가 돼.", "chkTrHint": "Claude가 준 NXS-LIST-TR 블록 전체를 여기에 붙여 넣어", "chkT": "☑️ 정해야 할 것", "chkHint": "이 주제에서 정해야 할 것을 한 줄에 하나씩. 정해지면 체크해.", "chkPh": "정해야 할 것 추가", "chkAdd": "➕ 추가", "chkBy": "{name} 체크 · {t}", "chkNote": "✍️ 결론", "chkNotePh": "무엇으로 정했는지 (선택)", "chkDel": "삭제", "chkDelAsk": "한 번 더 누르면 삭제", "chkMax": "이 주제에는 더 추가할 수 없어.", "edOld": "✏️ 이 메시지는 번역된 뒤에 수정됐어. 아래는 예전 번역이야.", "rxToast": "{name}님이 내 메시지에 {emo}: {txt}", "rxNewT": "😀 내 메시지에 새 반응", "rxNewOk": "확인", "rxSp": "😀 내 메시지에 새 반응 {n}개.", "rxSpGo": "게시판 열기", "up": "위로", "down": "아래로", "rxAdd": "반응 추가", "rxMax": "이 메시지에는 이미 서로 다른 이모지가 20개 있어요.", "act": "🟢 진행 중", "actOn": "🟢 진행 중으로 표시", "actOff": "진행 중 해제", "subs": "🗂️ 하위 주제", "newSub": "➕ 새 하위 주제", "subOf": "하위 주제 (상위: {t})", "nSubs": "하위 주제 {n}개", "moveTo": "…아래로 이동", "moveTop": "— 최상위 —", "backTo": "← {t}", "moveBad": "거기로 옮길 수 없어요 (하위 주제는 한 단계만).", "bkT": "🗄️ 삭제됨 (400일 보관)", "bkNote": "삭제한 주제와 메시지는 여기에 400일 동안 남아요. 서버는 게시판 전체도 매일 한 번 복사해 둬요 (30일).", "bkNone": "삭제된 것이 없어요.", "bkTopic": "주제 · 메시지 {n}개", "bkPost": "메시지", "bkPut": "↩︎ 복원", "bkAsk": "한 번 더 누르면 복원", "bkNoTopic": "그 주제도 삭제됐어요 — 주제를 복원하세요.", "bkDel": "{t} 삭제", "pinTopic": "📌 주제를 맨 위에 고정", "unpinTopic": "📌 주제 고정 해제", "pinned": "📌 고정됨", "pinPost": "📌 고정", "unpinPost": "고정 해제", "pinMax": "한 주제에 최대 5개까지 고정할 수 있어요 — 먼저 하나를 해제하세요.", "trPaste": "✍️ 번역 붙여넣기", "trCopy": "📋 Claude에게 줄 원문 복사", "trHint": "Claude가 준 NXS-TR 블록 전체를 여기에 붙여넣기", "trBad": "형식이 달라요: NXS-TR로 시작하는 블록 전체를 붙여넣으세요.", "trUse": "✅ 이 번역 사용", "reTr": "🔁 다시 번역", "txAll": "🌐 모두에게 번역", "trBtn": "🌐 {l}(으)로 번역", "trIng": "번역 중…", "pend": "🌐 번역 중이에요. 끝나면 자동으로 바뀌어요.", "trFail": "지금은 번역할 수 없어요. 잠시 후 다시 시도하세요.", "viewOnly": "👁️ 보기 전용: 게시판을 읽을 수만 있고 글이나 답글은 쓸 수 없어요. 나를 @하거나 나에게 맡긴 글은 노란색으로 표시되고, 내 할 일은 맨 위에 나와요.", "forMeTask": "나에게 맡김", "forMeAt": "나를 언급", "pwOnly": "간부 비밀번호로 들어와서 모든 글을 볼 수 있어요. 글을 쓰려면 먼저 Discord로 로그인해 주세요 — 그래야 누가 쓴 글인지 알 수 있어요.", "oneGo": "💡 메시지를 하나 보낼 때마다 서버 요청이 한 번 쓰여요(\"🌐 모두에게 번역\"을 체크하면 번역도 해요). 할 말이 많으면 여러 번 나눠 보내지 말고 다 쓴 뒤 한 번에 보내 주세요.", "title": "💬 게시판", "sub": "함께 계획을 세우는 곳입니다. 글은 원문 그대로 올라가요. 올릴 때 \"🌐 모두에게 번역\"을 체크하면 번역되고, 체크하지 않으면 읽는 사람이 글 아래의 \"🌐 …로 번역\"을 누를 수 있어요. 번역에는 게임 공식 용어를 써요. 모든 간부가 볼 수 있고, 글쓰기는 Discord 로그인이 필요해요.", "login": "게시판은 Discord 로그인이 필요합니다 (누가 무엇을 썼는지 알 수 있도록).", "loginBtn": "🔑 Discord로 로그인", "newBtn": "+ 새 주제", "newTitle": "주제 (예: 어느 유적에 신청할지)", "newText": "의견을 적어 주세요…", "post": "게시", "cancel": "취소", "reply": "답글", "replyPh": "답글…", "back": "← 전체 주제", "empty": "아직 주제가 없습니다. “+ 새 주제”를 눌러 시작하세요.", "replies": "메시지 {n}개", "by": "{name} 님이 시작", "last": "최근 업데이트 {t}", "decided": "🔨 결정됨", "decision": "🔨 결정", "decBy": "{name} 님이 결정 · {t}", "setDec": "🔨 결정으로 지정", "clearDec": "결정 해제", "orig": "원문 보기", "hideOrig": "원문 숨기기", "origLang": "원문 ({l})", "edit": "✏️ 수정", "del": "🗑️ 삭제", "save": "저장", "edited": "(수정됨)", "delAsk": "한 번 더 누르면 삭제됩니다", "delTopic": "첫 메시지를 삭제하면 주제 전체가 삭제됩니다 — 한 번 더 누르세요", "sending": "보내는 중…", "saving": "저장 중…", "noTr": "⚠️ 이 글은 번역되지 않아 원문을 표시합니다 (수정 후 저장하면 다시 번역됩니다).", "err": "문제가 발생했습니다: {e}", "dbLimit": "⚠️ 서버의 무료 일일 한도를 다 썼습니다. UTC 00:00에 초기화됩니다.", "dbErr": "⚠️ 지금은 서버를 사용할 수 없습니다. 잠시 후 다시 시도해 주세요.", "gone": "이 주제는 삭제되었습니다.", "needBoth": "주제와 메시지를 모두 작성하세요.", "loading": "불러오는 중…", "assign": "📋 담당자 지정", "taskTo": "📋 담당:", "done": "✅ 완료", "undone": "↩︎ 미완료로", "doneBy": "{name} 님 완료", "myTasks": "📋 내 할 일 ({n})", "noUsers": "아직 게시판을 사용한 다른 간부가 없습니다.", "inTopic": "“{t}”에서"},
 ar: {"mkFirst": "⬆️ اجعلها وصف الموضوع", "mkFirstAsk": "هل تجعل هذه الرسالة وصف الموضوع؟ الوصف الحالي يصبح رسالة عادية.", "chkTrHint": "الصق هنا كتلة NXS-LIST-TR كاملة من Claude", "chkT": "☑️ بانتظار القرار", "chkHint": "ما يجب أن يحسمه هذا الموضوع، كل بند في سطر. ضع علامة عند حسمه.", "chkPh": "أضف بنداً يحتاج قراراً", "chkAdd": "➕ إضافة", "chkBy": "علّمه {name} · {t}", "chkNote": "✍️ النتيجة", "chkNotePh": "ما الذي تقرر (اختياري)", "chkDel": "إزالة", "chkDelAsk": "اضغط مرة أخرى للإزالة", "chkMax": "وصل هذا الموضوع إلى الحد الأقصى من البنود.", "edOld": "✏️ عُدّلت هذه الرسالة بعد ترجمتها. الترجمة أدناه هي القديمة.", "rxToast": "{name} تفاعل {emo} مع رسالتك: {txt}", "rxNewT": "😀 تفاعلات جديدة على رسائلك", "rxNewOk": "تم", "rxSp": "😀 {n} تفاعلات جديدة على رسائلك.", "rxSpGo": "افتح اللوحة", "up": "تحريك لأعلى", "down": "تحريك لأسفل", "rxAdd": "إضافة تفاعل", "rxMax": "في هذه الرسالة 20 رمزًا مختلفًا بالفعل.", "act": "🟢 قيد النقاش", "actOn": "🟢 وضع علامة قيد النقاش", "actOff": "إزالة علامة قيد النقاش", "subs": "🗂️ المواضيع الفرعية", "newSub": "➕ موضوع فرعي جديد", "subOf": "موضوع فرعي ضمن: {t}", "nSubs": "{n} مواضيع فرعية", "moveTo": "نقل إلى داخل…", "moveTop": "— المستوى الرئيسي —", "backTo": "← {t}", "moveBad": "لا يمكن نقله إلى هناك (مستوى واحد فقط من المواضيع الفرعية).", "bkT": "🗄️ المحذوفات (تُحفظ 400 يوم)", "bkNote": "المواضيع والرسائل المحذوفة تبقى هنا 400 يوم. ويحفظ الخادم أيضًا نسخة من اللوحة كلها كل يوم (30 يومًا).", "bkNone": "لا شيء محذوف.", "bkTopic": "موضوع · {n} رسالة", "bkPost": "رسالة", "bkPut": "↩︎ استعادة", "bkAsk": "اضغط مرة أخرى للاستعادة", "bkNoTopic": "موضوعها حُذف أيضًا — استعد الموضوع.", "bkDel": "حُذف {t}", "pinTopic": "📌 تثبيت الموضوع في الأعلى", "unpinTopic": "📌 إلغاء تثبيت الموضوع", "pinned": "📌 المثبّتة", "pinPost": "📌 تثبيت", "unpinPost": "إلغاء التثبيت", "pinMax": "حتى 5 رسائل مثبّتة في الموضوع — ألغِ تثبيت واحدة أولًا.", "trPaste": "✍️ لصق الترجمات", "trCopy": "📋 نسخ الأصل لـ Claude", "trHint": "الصق هنا كتلة NXS-TR كاملة من Claude", "trBad": "الصيغة خاطئة: الصق الكتلة الكاملة التي تبدأ بـ NXS-TR.", "trUse": "✅ استخدام هذه الترجمات", "reTr": "🔁 ترجم مرة أخرى", "txAll": "🌐 ترجمة للجميع", "trBtn": "🌐 ترجمة إلى {l}", "trIng": "جارٍ الترجمة…", "pend": "🌐 قيد الترجمة — سيتغير تلقائيًا عند الانتهاء.", "trFail": "تعذّرت الترجمة الآن — حاول بعد قليل.", "viewOnly": "👁️ للعرض فقط: يمكنك قراءة اللوحة دون النشر أو الرد. الرسائل التي تذكرك (@) أو تكلّفك بمهمة مميّزة باللون الأصفر، ومهامك تظهر في الأعلى.", "forMeTask": "مُسندة إليك", "forMeAt": "تذكرك", "pwOnly": "دخلت بكلمة مرور الضباط، لذا يمكنك قراءة كل شيء. للكتابة سجّل الدخول عبر Discord أولًا — حتى يعرف الجميع من قال ماذا.", "oneGo": "💡 كل رسالة ترسلها تستهلك طلبًا واحدًا من الخادم (ومعه الترجمة عند تفعيل \"🌐 ترجمة للجميع\"). إن كان لديك الكثير لتقوله فاكتبه كله وأرسله مرة واحدة بدل عدة أجزاء.", "title": "💬 لوحة النقاش", "sub": "للتخطيط معًا. تُنشر الرسالة بلغتها الأصلية. فعّل \"🌐 ترجمة للجميع\" عند النشر لتُترجم؛ وإلا يستطيع القارئ الضغط على \"🌐 ترجمة إلى …\" تحتها. تستخدم الترجمات مصطلحات اللعبة نفسها. يمكن لكل الضباط القراءة؛ والكتابة تحتاج تسجيل الدخول عبر Discord.", "login": "لوحة النقاش تحتاج تسجيل الدخول عبر Discord (ليعرف الجميع من كتب ماذا).", "loginBtn": "🔑 الدخول عبر Discord", "newBtn": "+ موضوع جديد", "newTitle": "الموضوع (مثلًا: أي مأوى نسجل فيه)", "newText": "اكتب أفكارك…", "post": "نشر", "cancel": "إلغاء", "reply": "رد", "replyPh": "اكتب ردًا…", "back": "← كل المواضيع", "empty": "لا توجد مواضيع بعد. اضغط “+ موضوع جديد” للبدء.", "replies": "{n} رسالة", "by": "بدأه {name}", "last": "آخر تحديث {t}", "decided": "🔨 تقرر", "decision": "🔨 القرار", "decBy": "قرره {name} · {t}", "setDec": "🔨 اعتماده كقرار", "clearDec": "إلغاء القرار", "orig": "عرض الأصل", "hideOrig": "إخفاء الأصل", "origLang": "الأصل ({l})", "edit": "✏️ تعديل", "del": "🗑️ حذف", "save": "حفظ", "edited": "(معدّل)", "delAsk": "اضغط مرة أخرى للحذف", "delTopic": "حذف الرسالة الأولى يحذف الموضوع بأكمله — اضغط مرة أخرى", "sending": "جارٍ النشر…", "saving": "جارٍ الحفظ…", "noTr": "⚠️ لم تُترجم هذه الرسالة، لذا يظهر الأصل (التعديل والحفظ يعيدان ترجمتها).", "err": "حدث خطأ: {e}", "dbLimit": "⚠️ نفدت الحصة اليومية المجانية للخادم. تُعاد عند 00:00 UTC.", "dbErr": "⚠️ الخادم غير متاح الآن. حاول مرة أخرى لاحقًا.", "gone": "تم حذف هذا الموضوع.", "needBoth": "اكتب موضوعًا ورسالة.", "loading": "جارٍ التحميل…", "assign": "📋 إسناد إلى", "taskTo": "📋 مهمة لـ", "done": "✅ تم", "undone": "↩︎ لم يتم", "doneBy": "أنجزها {name}", "myTasks": "📋 مهام لك ({n})", "noUsers": "لم يستخدم أي ضابط آخر لوحة النقاش بعد.", "inTopic": "في “{t}”"},

  zh: {"chkTrHint": "把 Claude 給的 NXS-LIST-TR 那一整段貼在這裡", "chkT": "☑️ 待決定事項", "chkHint": "這個主題要定下來的事，一行一項。決定了就打勾。", "chkPh": "新增一項要決定的事", "chkAdd": "➕ 新增", "chkBy": "{name} 勾選 · {t}", "chkNote": "✍️ 結論", "chkNotePh": "決定了什麼（可不填）", "chkDel": "移除", "chkDelAsk": "再按一次移除", "chkMax": "這個主題的項目已經到上限了。", edOld: "✏️ 這則留言在翻譯之後被編輯過，下面是舊的翻譯。", trPaste: "✍️ 貼上翻譯", trCopy: "📋 複製原文給 Claude", trHint: "把 Claude 給的 NXS-TR 那一整段貼在這裡", trBad: "格式不對：要貼 NXS-TR 開頭的那一整段。", trUse: "✅ 換上翻譯", reTr: "🔁 重新翻譯", txAll: "🌐 翻譯給所有人", trBtn: "🌐 翻成{l}", trIng: "翻譯中…", pend: "🌐 翻譯中，翻好會自動換上。", trFail: "現在翻不了，等一下再試。", viewOnly: "👁️ 你只能看留言，不能發文或回覆。有人 @ 你或指派任務給你的留言會用黃框標出來，上方也會列出你的任務。", forMeTask: "指派給你", forMeAt: "提到你", pwOnly: "你現在是用幹部密碼進來的，可以看所有留言；要留言請先用 Discord 登入，這樣大家才知道是誰說的。", oneGo: "💡 每送出一則留言就會用掉一次伺服器請求（勾了「🌐 翻譯給所有人」還要再翻譯），話比較多的時候請全部打完再一次送出，不要分好幾段傳。", title: "💬 留言板", sub: "幹部一起規劃用。留言先以原文發出。發文時勾「🌐 翻譯給所有人」就會翻譯；沒勾的話，讀的人可以在留言下面按「🌐 翻成…」。翻譯會使用遊戲裡的正式名稱。所有幹部都看得到；留言需要用 Discord 登入。",
    login: "留言板要用 Discord 登入才能使用（這樣大家才知道是誰留言）。", loginBtn: "🔑 用 Discord 登入",
    newBtn: "＋ 新主題", newTitle: "主題（例如：這期遺跡要報哪裡）", newText: "寫下你的想法…", post: "送出", cancel: "取消", reply: "回覆", replyPh: "回覆…",
    back: "← 所有主題", empty: "還沒有主題。按「＋ 新主題」開始討論。", replies: "{n} 則留言", by: "{name} 開的", last: "最後更新 {t}",
    mkFirst: "⬆️ 設為主題說明", mkFirstAsk: "把這則留言變成這個主題的說明嗎？現在的說明會變成一般留言。",
    pinTopic: "📌 把主題釘選到最上面", unpinTopic: "📌 取消釘選主題", pinned: "📌 釘選", pinPost: "📌 釘選", unpinPost: "取消釘選", pinMax: "一個主題最多釘選 5 則——先取消一則。",
    bkT: "🗄️ 已刪除（保留 400 天）", bkNote: "刪掉的主題和留言會在這裡保留 400 天。伺服器另外每天會存一份整個留言板（保留 30 天）。", bkNone: "沒有刪除的東西。", bkTopic: "主題 · {n} 則留言", bkPost: "留言", bkPut: "↩︎ 還原", bkAsk: "再按一次確認還原", bkNoTopic: "它的主題也被刪了——請還原那個主題。", bkDel: "{t} 刪除",
    subs: "🗂️ 小主題", newSub: "➕ 新增小主題", subOf: "小主題，屬於：{t}", nSubs: "{n} 個小主題", moveTo: "移到…底下", moveTop: "— 最上層 —", backTo: "← {t}", moveBad: "不能移到那裡（小主題只有一層）。",
    act: "🟢 進行中", actOn: "🟢 標為進行中", actOff: "取消進行中",
    rxAdd: "加表情", rxMax: "這則留言已經有 20 種表情了。",
    up: "往上移", down: "往下移",
    rxNewT: "😀 你的留言有新的表情", rxNewOk: "知道了", rxSp: "😀 你的留言有 {n} 個新表情。", rxSpGo: "打開留言板",
    rxToast: "{name} 對你的留言按了 {emo}：{txt}",
    decided: "🔨 已定案", decision: "🔨 定案", decBy: "{name} 在 {t} 定案", setDec: "🔨 設為定案", clearDec: "取消定案",
    orig: "看原文", hideOrig: "收起原文", origLang: "原文（{l}）", edit: "✏️ 編輯", del: "🗑️ 刪除", save: "儲存", edited: "（已編輯）",
    delAsk: "再按一次確定刪除", delTopic: "刪掉第一則會刪掉整個主題，再按一次確定", sending: "送出中…", saving: "儲存中…",
    noTr: "⚠️ 這則沒翻譯成功，先顯示原文（翻譯服務暫時忙碌，有人打開這串時會自動再翻一次，幾分鐘後再看看）。", err: "出了點問題：{e}", dbLimit: "⚠️ 伺服器今天的免費額度用完了，UTC 00:00 重置。", dbErr: "⚠️ 伺服器暫時無法使用，請稍後再試。", gone: "這個主題已經被刪除了。",
    needBoth: "主題和內容都要寫。", loading: "載入中…",
    assign: "📋 指派給", taskTo: "📋 指派給", done: "✅ 完成", undone: "↩︎ 取消完成", doneBy: "{name} 已完成", myTasks: "📋 指派給你的事（{n}）", noUsers: "還沒有其他幹部用過留言板。", inTopic: "在「{t}」" },
  en: {"chkTrHint": "Paste the whole NXS-LIST-TR block from Claude here", "chkT": "☑️ To decide", "chkHint": "What this topic has to settle, one line each. Tick a line when it is decided.", "chkPh": "Add something to decide", "chkAdd": "➕ Add", "chkBy": "ticked by {name} · {t}", "chkNote": "✍️ Result", "chkNotePh": "What was decided (optional)", "chkDel": "Remove", "chkDelAsk": "Tap again to remove", "chkMax": "This topic already has the most lines it can hold.", edOld: "✏️ This message was edited after it was translated. The translation below is the old one.", trPaste: "✍️ Paste translations", trCopy: "📋 Copy the original for Claude", trHint: "Paste the whole NXS-TR block from Claude here", trBad: "Wrong format: paste the whole block that starts with NXS-TR.", trUse: "✅ Use these translations", reTr: "🔁 Translate again", txAll: "🌐 Translate for everyone", trBtn: "🌐 Translate to {l}", trIng: "Translating…", pend: "🌐 Being translated — it switches by itself when done.", trFail: "Couldn't translate right now — try again in a minute.", viewOnly: "👁️ View only: you can read the board but not post or reply. Posts that @ you or assign you a task are marked in yellow, and your tasks are listed at the top.", forMeTask: "Assigned to you", forMeAt: "Mentions you", pwOnly: "You opened this page with the officer password, so you can read everything. To post, log in with Discord first — that way everyone knows who said what.", oneGo: "💡 Every message you send is one server request (plus the translation when \"🌐 Translate for everyone\" is ticked). If you have a lot to say, write it all and send it once instead of in several pieces.", title: "💬 Board", sub: "For planning together. A message is posted in its original language. Tick \"🌐 Translate for everyone\" when posting and it is translated; otherwise a reader can tap \"🌐 Translate to …\" under it. Translations use the game's own terms. Every officer can read it; posting needs a Discord login.",
    login: "The board needs a Discord login (so everyone knows who wrote what).", loginBtn: "🔑 Log in with Discord",
    newBtn: "+ New topic", newTitle: "Topic (e.g. which Sanctuary to sign up for)", newText: "Write your thoughts…", post: "Post", cancel: "Cancel", reply: "Reply", replyPh: "Reply…",
    back: "← All topics", empty: "No topics yet. Tap “+ New topic” to start.", replies: "{n} messages", by: "started by {name}", last: "last update {t}",
    mkFirst: "⬆️ Make this the description", mkFirstAsk: "Make this message the topic's description? The current description becomes a normal message.",
    pinTopic: "📌 Pin topic to top", unpinTopic: "📌 Unpin topic", pinned: "📌 Pinned", pinPost: "📌 Pin", unpinPost: "Unpin", pinMax: "Up to 5 pinned messages in a topic — unpin one first.",
    bkT: "🗄️ Deleted (kept 400 days)", bkNote: "Deleted topics and messages stay here for 400 days. The server also keeps a copy of the whole board every day (30 days).", bkNone: "Nothing deleted.", bkTopic: "Topic · {n} messages", bkPost: "Message", bkPut: "↩︎ Restore", bkAsk: "Tap again to restore", bkNoTopic: "Its topic was deleted too — restore the topic instead.", bkDel: "deleted {t}",
    subs: "🗂️ Sub-topics", newSub: "➕ New sub-topic", subOf: "Sub-topic of: {t}", nSubs: "{n} sub-topics", moveTo: "Move under…", moveTop: "— top level —", backTo: "← {t}", moveBad: "Can't move it there (only one level of sub-topics).",
    act: "🟢 In progress", actOn: "🟢 Mark as in progress", actOff: "Remove “in progress”",
    rxAdd: "Add a reaction", rxMax: "This message already has 20 different emoji.",
    up: "Move up", down: "Move down",
    rxNewT: "😀 New reactions on your messages", rxNewOk: "Got it", rxSp: "😀 {n} new reactions on your messages.", rxSpGo: "Open the Board",
    rxToast: "{name} reacted {emo} to your message: {txt}",
    decided: "🔨 Decided", decision: "🔨 Decision", decBy: "decided by {name} · {t}", setDec: "🔨 Set as decision", clearDec: "Clear decision",
    orig: "Show original", hideOrig: "Hide original", origLang: "Original ({l})", edit: "✏️ Edit", del: "🗑️ Delete", save: "Save", edited: "(edited)",
    delAsk: "Tap again to delete", delTopic: "Deleting the first message deletes the whole topic — tap again", sending: "Posting…", saving: "Saving…",
    noTr: "⚠️ This one wasn't translated, so the original is shown (the translator was busy — it tries again by itself when someone opens this thread; check back in a few minutes).", err: "Something went wrong: {e}", dbLimit: "⚠️ The server's free daily allowance is used up. It resets at 00:00 UTC.", dbErr: "⚠️ The server isn't available right now. Please try again later.", gone: "This topic was deleted.",
    needBoth: "Write a topic and a message.", loading: "Loading…",
    assign: "📋 Assign to", taskTo: "📋 Task for", done: "✅ Done", undone: "↩︎ Not done", doneBy: "{name} done", myTasks: "📋 Tasks for you ({n})", noUsers: "No other officer has used the board yet.", inTopic: "in “{t}”" },
  pt: {"chkTrHint": "Cole aqui o bloco NXS-LIST-TR inteiro do Claude", "chkT": "☑️ A decidir", "chkHint": "O que este tópico precisa resolver, um por linha. Marque a linha quando estiver decidido.", "chkPh": "Adicionar algo a decidir", "chkAdd": "➕ Adicionar", "chkBy": "marcado por {name} · {t}", "chkNote": "✍️ Resultado", "chkNotePh": "O que foi decidido (opcional)", "chkDel": "Remover", "chkDelAsk": "Toque de novo para remover", "chkMax": "Este tópico já tem o máximo de linhas.", edOld: "✏️ Esta mensagem foi editada depois de traduzida. A tradução abaixo é a antiga.", trPaste: "✍️ Colar traduções", trCopy: "📋 Copiar o original para o Claude", trHint: "Cole aqui o bloco NXS-TR inteiro do Claude", trBad: "Formato errado: cole o bloco inteiro que começa com NXS-TR.", trUse: "✅ Usar estas traduções", reTr: "🔁 Traduzir de novo", txAll: "🌐 Traduzir para todos", trBtn: "🌐 Traduzir para {l}", trIng: "Traduzindo…", pend: "🌐 Sendo traduzido — muda sozinho quando terminar.", trFail: "Não deu para traduzir agora — tente de novo daqui a pouco.", viewOnly: "👁️ Só leitura: você pode ler o mural, mas não publicar nem responder. Mensagens que te marcam (@) ou te atribuem uma tarefa ficam destacadas em amarelo, e suas tarefas aparecem no topo.", forMeTask: "Atribuída a você", forMeAt: "Menciona você", pwOnly: "Você entrou com a senha dos oficiais, então pode ler tudo. Para escrever, entre com o Discord primeiro — assim todos sabem quem disse o quê.", oneGo: "💡 Cada mensagem enviada é um pedido ao servidor (mais a tradução quando \"🌐 Traduzir para todos\" está marcado). Se tiver muito a dizer, escreva tudo e envie de uma vez, não em várias partes.", title: "💬 Mural", sub: "Para planejar juntos. A mensagem é publicada no idioma original. Marque \"🌐 Traduzir para todos\" ao publicar e ela é traduzida; senão, quem lê pode tocar em \"🌐 Traduzir para …\" embaixo dela. As traduções usam os nomes oficiais do jogo. Todos os oficiais podem ler; para escrever é preciso entrar com o Discord.",
    login: "O mural precisa do login com o Discord (assim todos sabem quem escreveu).", loginBtn: "🔑 Entrar com o Discord",
    newBtn: "+ Novo tópico", newTitle: "Tópico (ex.: em qual Santuário vamos nos inscrever)", newText: "Escreva sua ideia…", post: "Enviar", cancel: "Cancelar", reply: "Responder", replyPh: "Responder…",
    back: "← Todos os tópicos", empty: "Nenhum tópico ainda. Toque em “+ Novo tópico” para começar.", replies: "{n} mensagens", by: "aberto por {name}", last: "atualizado {t}",
    mkFirst: "⬆️ Usar como descrição", mkFirstAsk: "Usar esta mensagem como a descrição do tópico? A descrição atual vira uma mensagem normal.",
    pinTopic: "📌 Fixar tópico no topo", unpinTopic: "📌 Desafixar tópico", pinned: "📌 Fixadas", pinPost: "📌 Fixar", unpinPost: "Desafixar", pinMax: "Até 5 mensagens fixadas por tópico — desafixe uma primeiro.",
    bkT: "🗄️ Apagados (guardados 400 dias)", bkNote: "Tópicos e mensagens apagados ficam aqui por 400 dias. O servidor também guarda uma cópia do quadro inteiro todo dia (30 dias).", bkNone: "Nada apagado.", bkTopic: "Tópico · {n} mensagens", bkPost: "Mensagem", bkPut: "↩︎ Restaurar", bkAsk: "Toque de novo para restaurar", bkNoTopic: "O tópico dela também foi apagado — restaure o tópico.", bkDel: "apagado {t}",
    subs: "🗂️ Subtópicos", newSub: "➕ Novo subtópico", subOf: "Subtópico de: {t}", nSubs: "{n} subtópicos", moveTo: "Mover para dentro de…", moveTop: "— nível principal —", backTo: "← {t}", moveBad: "Não dá para mover para lá (só um nível de subtópicos).",
    act: "🟢 Em andamento", actOn: "🟢 Marcar como em andamento", actOff: "Tirar “em andamento”",
    rxAdd: "Reagir", rxMax: "Esta mensagem já tem 20 emojis diferentes.",
    up: "Subir", down: "Descer",
    rxNewT: "😀 Novas reações nas suas mensagens", rxNewOk: "Entendi", rxSp: "😀 {n} novas reações nas suas mensagens.", rxSpGo: "Abrir o Quadro",
    rxToast: "{name} reagiu {emo} à sua mensagem: {txt}",
    decided: "🔨 Decidido", decision: "🔨 Decisão", decBy: "decidido por {name} · {t}", setDec: "🔨 Marcar como decisão", clearDec: "Tirar decisão",
    orig: "Ver original", hideOrig: "Esconder original", origLang: "Original ({l})", edit: "✏️ Editar", del: "🗑️ Apagar", save: "Salvar", edited: "(editado)",
    delAsk: "Toque de novo para apagar", delTopic: "Apagar a primeira mensagem apaga o tópico inteiro — toque de novo", sending: "Enviando…", saving: "Salvando…",
    noTr: "⚠️ Esta não foi traduzida, então aparece o original (o tradutor estava ocupado — ele tenta de novo sozinho quando alguém abre este tópico; volte em alguns minutos).", err: "Algo deu errado: {e}", dbLimit: "⚠️ A cota diária gratuita do servidor acabou. Ela reinicia às 00:00 UTC.", dbErr: "⚠️ O servidor não está disponível agora. Tente de novo mais tarde.", gone: "Este tópico foi apagado.",
    needBoth: "Escreva o tópico e a mensagem.", loading: "Carregando…",
    assign: "📋 Atribuir a", taskTo: "📋 Tarefa para", done: "✅ Feito", undone: "↩︎ Desfazer", doneBy: "{name} concluiu", myTasks: "📋 Tarefas para você ({n})", noUsers: "Nenhum outro oficial usou o mural ainda.", inTopic: "em “{t}”" },
};
const LANG_LABEL = { zh: "中文", en: "English", pt: "Português", ko: "한국어", de: "Deutsch", fr: "Français", es: "Español", tr: "Türkçe", id: "Bahasa Indonesia", ru: "Русский", th: "ไทย", ar: "العربية", ja: "日本語" };
let ments = [];
let mayDel = false;   // 🗑 this officer may delete other people's messages (👥 table; told by the server with the list)
let lang = OFFICER.lang, topics = [], cur = null, timer = null, openOrig = new Set(), armed = null, editing = null, trBusy = new Set(), pendT = 0, pasting = null;
/* 🌐 "Translate for everyone" on this device (default off) */
const TXALL_LS = "nxs-board-txall";
const txAll = () => { try { return localStorage.getItem(TXALL_LS) === "1"; } catch (e) { return false; } };
/* 🔴 unread: the last time each topic was opened on this device (localStorage); a topic changed after that gets a dot,
   and the 💬 Board tab gets one when any topic does. Push notifications already add the red badge on the app icon. */
const SEEN_LS = "nxs-board-seen";
const seen = (() => { try { return JSON.parse(localStorage.getItem(SEEN_LS)) || {}; } catch (e) { return {}; } })();
const saveSeen = () => { try { localStorage.setItem(SEEN_LS, JSON.stringify(seen)); } catch (e) {} };
const unread = (x) => x.last > (seen[x.id] || 0) && x.lastBy !== VID();
function markSeen(id, at) { seen[id] = Math.max(seen[id] || 0, at || Date.now()); saveSeen(); tabDot(); }
function tabDot(n) {
  const a = document.getElementById("boardTab"); if (!a) return;
  if (n == null) n = topics.filter(unread).length;
  a.classList.toggle("dot", n > 0);
}
/* 👁️ whose eyes: the officer an admin is previewing as (👥 tab), else me. Previewing never edits, deletes or ticks anything. */
const VID = () => OFFICER.previewAs || (OFFICER.me() && OFFICER.me().id) || null;
const PV = () => !!OFFICER.previewAs;
const t = (k, v = {}) => String((BD[lang] || BD.en)[k] ?? BD.en[k] ?? k).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
const esc = OFFICER.util.esc;
const linkify = (h) => h.replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`).replace(mentionRe(), (m, a, n) => `${a}<span class="bd-mention${isMe(n) ? " me" : ""}">@${n}</span>`);
/* your own name stands out from the other mentions (Sherry 2026-12-02: "otherwise it gets lost among the other names") */
const isMe = (n) => { try { if (n === "all") return true;   /* @all includes the reader */
  const u = OFFICER.me && OFFICER.me(); if (!u) return false; const p = ((OFFICER.perms && OFFICER.perms.users) || {})[u.id];   /* the Discord name, or the name the 👥 table shows for this person */
  return [u.name, p && p.name].filter(Boolean).some((x) => esc(x) === n); } catch (e) { return false; } };
/* only real names (and @all) are highlighted — Chinese has no space after a name, so "@all 大家…" must not swallow the sentence */
function mentionRe() {
  const names = new Set(["all"]);
  try { for (const u of users || []) names.add(u.name); } catch (e) {}
  for (const u of Object.values((OFFICER.perms && OFFICER.perms.users) || {})) names.add(u.name);
  if (OFFICER.me && OFFICER.me()) names.add(OFFICER.me().name);
  try { if (cur) for (const p of cur.posts) names.add(p.by.name); } catch (e) {}
  const list = [...names].filter(Boolean).map((n) => esc(n).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).sort((a, b) => b.length - a.length);
  return new RegExp(`(^|[^A-Za-z0-9_])@(${list.join("|")})(?![A-Za-z0-9_])`, "gi");
}
const pick = (o) => (o && (o[lang] || o.orig)) || "";
const when = (ms) => { const d = new Date(ms), p = (n) => String(n).padStart(2, "0");
  return `${lang === "pt" || lang === "ar" ? d.getUTCDate() + "/" + (d.getUTCMonth() + 1) : (d.getUTCMonth() + 1) + "/" + d.getUTCDate()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())} UTC`; };
const token = () => { try { return localStorage.getItem(DISCORD_LS); } catch (e) { return null; } };
const topicId = () => { const m = location.hash.match(/^#board\?t=([\w-]+)/); return m ? m[1] : null; };
const postParam = () => { const m = location.hash.match(/[?&]p=([\w-]+)/); return m ? m[1] : null; };
/* stamp = when the board last changed (from the Worker); polls send it back as "since" and get a tiny "unchanged"
   answer when nothing happened — that answer costs the Worker almost nothing and leaves its database asleep */
let stamp = 0, firstCall = true, users = [], tasks = [], lastErr = null;   // lastErr: the failure shown instead of the list / topic (redrawn in the new language on a switch)
/* what the two compose boxes carry besides text: @mentioned ids and 📋 assignees */
const compose = { new: { m: new Set(), to: new Set(), img: [] }, reply: { m: new Set(), to: new Set(), img: [] }, edit: { m: new Set(), to: new Set(), img: [] } };   // edit.img: "id:<id>" = a picture already posted, data URL = new
/* 🖼️ pictures: shrunk on the phone (longest side ≤ 1600 px, WebP/JPEG) so each one stays well under the server's limit; at most 4 per message */
const IMG_MAX = () => (OFFICER.isAdmin && OFFICER.isAdmin() ? 50 : 4);   // 🖼️ pictures per message: admins 50, others 4
function shrink(file) {
  return new Promise((ok, no) => { const fr = new FileReader(); fr.onerror = no; fr.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => {
    let w = im.naturalWidth, h = im.naturalHeight, side = 1600, q = .82, out = "";
    for (let k = 0; k < 6; k++) {
      const sc = Math.min(1, side / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * sc); c.height = Math.round(h * sc);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      out = c.toDataURL("image/webp", q); if (!out.startsWith("data:image/webp")) out = c.toDataURL("image/jpeg", q);
      if (out.length < 850000) return ok(out);
      side *= .8; q -= .08;
    }
    no(new Error("too_big")); }; im.src = fr.result; }; fr.readAsDataURL(file); });
}
async function addImgs(box, files) {
  const c = compose[box];
  const ns = [];
  for (const f of [...files].filter((f) => /^image\//.test(f.type))) { if (c.img.length >= IMG_MAX()) break; try { c.img.push(await shrink(f)); ns.push(c.img.length); } catch (e) {} }
  if (ns.length) putMark(box, ns);
  imgsRender(box);
}
/* where a picture goes: a [[imgN]] marker at the cursor (like announcements); move it in the text to move the picture */
const TA = (box) => box === "edit" ? ROOT.querySelector("[data-edtext]") : $(box === "new" ? "bd_newText" : "bd_replyText");
function putMark(box, ns) {   // pictures picked together go on one line = shown side by side
  const ta = TA(box); if (!ta) return;
  const v = ta.value, a = ta.selectionStart ?? v.length, b = ta.selectionEnd ?? a, mk = ns.map((n) => `[[img${n}]]`).join(" ");
  const pre = v.slice(0, a), post = v.slice(b), ins = (pre && !pre.endsWith("\n") ? "\n" : "") + mk + (post.startsWith("\n") ? "" : "\n");
  ta.value = pre + ins + post; const at = (pre + ins).length; try { ta.setSelectionRange(at, at); } catch (e) {}
  ta.dispatchEvent(new Event("input", { bubbles: true }));
}
function dropMark(box, n) {   // picture n removed: take its marker out, later numbers move down by one
  const ta = TA(box); if (!ta) return;
  ta.value = ta.value.replace(new RegExp(`\\[\\[img${n}\\]\\] ?`, "g"), "").replace(/^\n/, "").replace(/\n{3,}/g, "\n\n").replace(/\[\[img(\d+)\]\]/g, (m, k) => +k > n ? `[[img${+k - 1}]]` : m);
  ta.dispatchEvent(new Event("input", { bubbles: true }));
}
function imgsRender(box) {
  const host = ROOT.querySelector(`[data-imgs="${box}"]`); if (!host) return;
  host.innerHTML = compose[box].img.map((u, i) => `<div class="bd-thumb">${u.startsWith("id:") ? `<img data-bimg="${esc(u.slice(3))}" alt="">` : `<img src="${u}" alt="">`}<button type="button" data-unimg="${i}" aria-label="remove">✕</button></div>`).join("");
  host.querySelectorAll("img[data-bimg]").forEach(loadPic);
}
// ✏️ edit box: add pictures (button or paste)
ROOT.addEventListener("click", (e) => { const b = e.target.closest("[data-eimg]"); if (b) { const f = b.parentElement.querySelector("[data-efile]"); if (f) f.click(); } });
ROOT.addEventListener("change", (e) => { const f = e.target.closest("[data-efile]"); if (f) { addImgs("edit", f.files).then(() => { f.value = ""; }); } });
ROOT.addEventListener("paste", (e) => { if (!e.target.matches || !e.target.matches("[data-edtext]")) return; const f = [...(e.clipboardData && e.clipboardData.files || [])]; if (f.length) { e.preventDefault(); addImgs("edit", f); } });
ROOT.addEventListener("click", (e) => {
  const x = e.target.closest("[data-unimg]"); if (x) { const box = x.closest("[data-imgs]").dataset.imgs; compose[box].img.splice(+x.dataset.unimg, 1); dropMark(box, +x.dataset.unimg + 1); imgsRender(box); return; }
  const pic = e.target.closest(".bd-pics img"); if (pic && pic.src) { const lb = document.createElement("div"); lb.id = "bdLight"; lb.innerHTML = `<img src="${pic.src}" alt="">`; lb.onclick = () => lb.remove(); document.body.appendChild(lb); }
});
// paste a screenshot straight into the text box
for (const [id, box] of [["bd_newText", "new"], ["bd_replyText", "reply"]]) $(id).addEventListener("paste", (e) => { const f = [...(e.clipboardData && e.clipboardData.files || [])]; if (f.length) { e.preventDefault(); addImgs(box, f); } });
const IMG_CACHE = new Map();
async function loadPic(el) {
  const id = el.dataset.bimg; if (!id) return;
  if (!IMG_CACHE.has(id)) IMG_CACHE.set(id, api("img", { id }).then((j) => j.data).catch(() => ""));
  const d = await IMG_CACHE.get(id); if (d) el.src = d;
}
const picTag = (id) => `<img data-bimg="${esc(id)}" alt="🖼️" loading="lazy">`;
/* the text with each [[imgN]] marker replaced by that picture; pictures without a marker (or whose marker got lost) go underneath */
function bodyHtml(p) {
  const ids = (p.meta && p.meta.img) || [], used = new Set();
  let h = linkify(esc(pick(p.txt))).replace(/\n?(?:\[\[img\d+\]\][ \t]*)+\n?/g, (m) => {
    const got = [...m.matchAll(/\[\[img(\d+)\]\]/g)].map((x) => ids[+x[1] - 1]).filter((id) => id && !used.has(id) && used.add(id));
    if (!got.length) return m.includes("\n") ? "\n" : "";
    return `</div><div class="bd-pics${got.length > 1 ? " row" : ""}">${got.map(picTag).join("")}</div><div class="bd-text">`; });
  const rest = ids.filter((id) => !used.has(id));
  return `<div class="bd-text">${h}</div>${rest.length ? `<div class="bd-pics">${rest.map(picTag).join("")}</div>` : ""}`.replace(/<div class="bd-text"><\/div>/g, "");
}
const userName = (id) => { const u = ((OFFICER.perms && OFFICER.perms.users) || {})[id] || users.find((x) => x.id === id) || (OFFICER.me() && OFFICER.me().id === id ? OFFICER.me() : null) || (cur && cur.posts.map((p) => p.by).find((b) => b.id === id)) || ((OFFICER.perms && OFFICER.perms.users) || {})[id]; return u ? u.name : "?"; };
/* (pw-… = old shared-password logins, switched off — never listed) */
/* people to pick from: everyone who used the board + the 👥 officer table (names there are set by admins) */
const others = () => { const pu = (OFFICER.perms && OFFICER.perms.users) || {}, m = new Map(users.map((u) => [u.id, pu[u.id] && pu[u.id].name ? { ...u, name: pu[u.id].name } : u]));   // the 👥 table's name wins (a rename there shows here at once)
  for (const [id, u] of Object.entries(pu)) if (!m.has(id)) m.set(id, { id, name: u.name, avatar: "" }); return [...m.values()].filter((u) => !/^pw-/.test(u.id) && (!OFFICER.me() || u.id !== OFFICER.me().id)).sort((a, b) => a.name.localeCompare(b.name)); };
async function api(op, extra = {}) {
  const r = await fetch(AUTH_API + "/board", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), lang, op, ...(OFFICER.previewAs ? { as: OFFICER.previewAs } : {}), ...(firstCall ? { first: true } : {}), ...(op === "list" ? { rxSince: rxSeen() } : {}), ...extra }) });
  const j = await r.json().catch(() => ({ error: "network" }));
  if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if (!r.ok || j.error) throw Object.assign(new Error((j.error || "HTTP " + r.status) + (j.detail ? " — " + [].concat(j.detail).join("; ").slice(0, 200) : "")), { code: j.error });
  firstCall = false; if (j.stamp) stamp = j.stamp;
  return j;
}
function applyTexts() {
  $("bd_title").textContent = t("title"); $("bd_sub").textContent = t("sub");
  $("bd_login").innerHTML = `<p style="margin:0 0 10px">${esc(t("login"))}</p><a class="btn" style="background:#5865F2;border-color:#5865F2;color:#fff;font-weight:700" href="${esc(discordStart())}">${esc(t("loginBtn"))}</a>`;
  $("bd_newBtn").textContent = t("newBtn"); $("bd_newTitle").placeholder = t("newTitle"); $("bd_newText").placeholder = t("newText");
  $("bd_newPost").textContent = t("post"); $("bd_newCancel").textContent = t("cancel"); $("bd_back").textContent = t("back");
  $("bd_replyText").placeholder = t("replyPh"); $("bd_replyPost").textContent = t("reply");
  // 🔑 opened with the officer password only: the board can be read, writing needs Discord (so everyone knows who wrote what)
  const pwOnly = false;   // the officer password alone no longer opens the page
  const viewOnly = !OFFICER.can("board", "edit");
  $("pg-board").classList.toggle("view-only", viewOnly);
  if (viewOnly) $("bd_pwNote").hidden = true;   // no "view only" note: the write buttons are just not there
  $("pg-board").classList.toggle("pw-only", pwOnly);
  if (!viewOnly) $("bd_pwNote").hidden = !pwOnly;
  if (pwOnly) $("bd_pwNote").innerHTML = `<span>${esc(t("pwOnly"))}</span><a class="btn" style="background:#5865F2;border-color:#5865F2;color:#fff;font-weight:700" href="${esc(discordStart())}">${esc(t("loginBtn"))}</a>`;
  $("bd_tip").textContent = t("oneGo");
  ROOT.querySelectorAll("[data-txall]").forEach((cb) => { cb.checked = txAll(); cb.nextElementSibling.textContent = t("txAll"); });
  chipsRender("new"); chipsRender("reply");
}
/* 😀 new reactions on MY messages (2026-12-10, Sherry: no push, nothing to click — when the person comes to the page a small note pops up,
   "Nia reacted 👍 to your message: …", stays two seconds and goes away; tapping it opens that message). The server sends those newer than "seen" (kept on this device);
   each is shown once, one after the other (at most 6 in a row, the newest ones), and is then counted as seen. */
const RXSEEN_LS = "nxs-board-rxseen";
const rxSeen = () => { try { return +localStorage.getItem(RXSEEN_LS) || 0; } catch (e) { return 0; } };
let rxBusy = false;
async function rxGot(list) {
  const fresh = (list || []).filter((x) => x.at > rxSeen()).sort((a, b) => a.at - b.at).slice(-6); if (!fresh.length || PV() || rxBusy || document.hidden) return;
  rxBusy = true; try { localStorage.setItem(RXSEEN_LS, String(Math.max(...(list || []).map((x) => x.at)))); } catch (e) {}
  let box = document.getElementById("bd_toast"); if (!box) { box = document.createElement("a"); box.id = "bd_toast"; box.setAttribute("role", "status"); document.body.appendChild(box); }   // a link: tapping it goes to the message; left alone it just goes away
  for (const x of fresh) { box.textContent = t("rxToast", { name: userName(x.uid), emo: x.emo, txt: x.txt }); box.href = `#board?t=${x.tid}&p=${x.pid}`; box.classList.add("on"); await new Promise((r) => setTimeout(r, 2000)); box.classList.remove("on"); await new Promise((r) => setTimeout(r, 350)); }
  rxBusy = false;
}
/* ↕️ ▲ ▼ (2026-12-10): one place up / down among the pinned topics (list) or among the sub-topics of a group (big topic) */
const ordBtns = (id, first, last) => `<span class="bd-ord"><button type="button" data-ord="${esc(id)}" data-dir="-1" title="${esc(t("up"))}" aria-label="${esc(t("up"))}"${first ? " disabled" : ""}>▲</button><button type="button" data-ord="${esc(id)}" data-dir="1" title="${esc(t("down"))}" aria-label="${esc(t("down"))}"${last ? " disabled" : ""}>▼</button></span>`;
async function ordDo(b) { try { b.disabled = true; const j = await api("order", { id: b.dataset.ord, dir: +b.dataset.dir }); if (j.topic && cur && cur.id === j.topic.id) { cur = j.topic; renderTopic(); } stamp = 0; await loadList(true); if (!topicId()) renderList(); }
  catch (e) { b.disabled = false; const m = $("bd_replyMsg"); if (m) m.textContent = errText(e); } }
function renderList() {
  $("pg-board").classList.remove("can-reply");
  tabDot();
  if (lastErr) { $("bd_tasks").hidden = true;  $("bd_list").innerHTML = `<div class="card msg warn">${esc(errText(lastErr))}</div>`; return; }
  const tk = $("bd_tasks"); tk.hidden = !tasks.length;
  if (tasks.length) tk.innerHTML = `<h3>${esc(t("myTasks", { n: tasks.length }))}</h3>` + tasks.map((x) => `<a href="#board?t=${esc(x.tid)}&p=${esc(x.id)}">${linkify(esc(pick(x.txt))).slice(0, 400)}<div class="muted">${esc(x.by.name)} · ${esc(when(x.at))} · ${esc(t("inTopic", { t: pick(x.title) }))}</div></a>`).join("");
  const mt = new Set(ments.map((x) => x.tid)), tt = new Set(tasks.map((x) => x.tid));   // topics that @ this person / give them a task
  /* 🗂️ sub-topics (2026-12-10): the list shows big topics only; a big topic is unread / "for me" / moves up when one of its sub-topics is */
  const ids = new Set(topics.map((x) => x.id)), kids = (x) => topics.filter((y) => y.par === x.id), fam = (x) => [x, ...kids(x)];
  const un = (x) => fam(x).some(unread), lastOf = (x) => Math.max(...fam(x).map((y) => y.last || 0)), has = (set, x) => fam(x).some((y) => set.has(y.id));
  const ordOf = (x) => x.pin && x.ord != null ? x.ord : Infinity;   // the hand-set order counts among the pinned topics only
  const tops = topics.filter((x) => !x.par || !ids.has(x.par)).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || ((ordOf(a) - ordOf(b)) || 0) || lastOf(b) - lastOf(a));
  const pinned = tops.filter((x) => x.pin);
  $("bd_list").innerHTML = tops.length ? tops.map((x) => `<a class="card bd-topic${x.pin ? " is-pin" : ""}${un(x) ? " unread" : ""}${has(mt, x) || has(tt, x) ? " forme" : ""}" href="#board?t=${esc(x.id)}">
      <h3>${un(x) ? '<span class="bd-dot"></span>' : ""}${has(mt, x) ? '<span class="bd-forme-tag" style="margin:0 6px 0 0">📣 @</span>' : ""}${has(tt, x) ? '<span class="bd-forme-tag" style="margin:0 6px 0 0">📋</span>' : ""}${x.pin && pinned.length > 1 ? ordBtns(x.id, pinned[0] === x, pinned[pinned.length - 1] === x) : ""}${x.pin ? "📌 " : ""}${esc(pick(x.title))}${fam(x).some((y) => y.act) ? `<span class="bd-badge bd-act">${esc(t("act"))}</span>` : ""}${x.dec ? `<span class="bd-badge">${esc(t("decided"))}</span>` : ""}</h3>
      <div class="muted">${esc(t("by", { name: x.by.name }))} · ${esc(t("replies", { n: x.n }))}${kids(x).length ? " · 🗂️ " + esc(t("nSubs", { n: kids(x).length })) : ""}${(() => { const c = fam(x).reduce((p, y) => y.ck ? [p[0] + y.ck[0], p[1] + y.ck[1]] : p, [0, 0]); return c[1] ? " · " + ckTxt(c) : ""; })()} · ${esc(t("last", { t: when(lastOf(x)) }))}</div></a>`).join("")
    : `<div class="card muted">${esc(t("empty"))}</div>`;
  /* 🗄️ admins: what was deleted (kept 400 days on the server), with Restore */
  if (OFFICER.isAdmin && OFFICER.isAdmin() && !PV()) { $("bd_list").insertAdjacentHTML("beforeend", `<details class="card bd-bk" id="bd_bk"><summary><b>${esc(t("bkT"))}</b></summary><div class="muted" style="font-size:12.5px;margin:6px 0">${esc(t("bkNote"))}</div><div id="bd_bkBody">…</div></details>`);
    $("bd_bk").ontoggle = () => { if ($("bd_bk").open) loadBk(); }; }
}
async function loadBk() {
  const box = $("bd_bkBody"); if (!box) return;
  try { const l = (await api("bk")).list || [];
    box.innerHTML = l.length ? l.map((e) => `<div class="bd-pin"><div style="flex:1;min-width:0"><b>${esc(e.topic != null ? e.topic : e.text)}</b><div class="muted" style="font-size:12px">${esc(e.topic != null ? t("bkTopic", { n: e.n }) : t("bkPost"))}${e.by ? " · " + esc(e.by) : ""} · ${esc(t("bkDel", { t: when(e.at) }))}${e.del ? " · 🗑 " + esc(e.del) : ""}</div>${e.topic != null && e.text ? `<div class="muted" style="font-size:12.5px">${esc(e.text)}</div>` : ""}</div><button class="btn" data-bkput="${esc(e.day)}">${esc(t("bkPut"))}</button></div>`).join("") : `<div class="muted">${esc(t("bkNone"))}</div>`;
    box.querySelectorAll("[data-bkput]").forEach((b) => b.onclick = async () => { if (b.dataset.ok !== "1") { b.dataset.ok = "1"; b.textContent = t("bkAsk"); return; }
      b.disabled = true; try { await api("bkput", { day: b.dataset.bkput }); await loadList(); const d = $("bd_bk"); if (d) { d.open = true; loadBk(); } } catch (e) { b.disabled = false; b.dataset.ok = ""; b.textContent = e.code === "no_topic" ? t("bkNoTopic") : errText(e); } });
  } catch (e) { box.textContent = errText(e); }
}
const av = (u) => u.avatar ? `<img src="${esc(u.avatar)}" alt="">` : `<span class="bd-av">${esc((u.name || "?").slice(0, 1))}</span>`;
/* 😀 reactions (2026-12-10): chips under a message ("👍 3", mine highlighted, tap = add mine / take it off) and a 😀＋ button that opens the panel */
const RX_SET = "👍 👎 ❤️ 😂 😮 😢 😡 🎉 🙏 👀 ✅ ❌ 💯 🔥 ⭐ 💪 👏 🤝 🙌 🫡 🤔 😅 😭 😍 🥳 😎 🤯 😴 🤣 😊 😉 😬 🙄 😱 🥲 🫠 🤗 🤭 🫣 😤 💀 👋 ✌️ 🤞 👌 🤙 🫶 💔 💖 ✨ ⚡ 💥 🎯 🏆 🥇 🚀 ⏳ ⏰ 📌 📣 🛡️ ⚔️ 🏹 🐻 🐺 🐎 👑 💎 💰 🍀 ☕ 🍻 🎁 ❓ ❗ ➕ ➖ 🟢 🟡 🔴".split(" ");
let rxOpen = null;   // the message whose emoji panel is open
function rxHtml(p) {
  const me = VID(), rx = p.rx || {};
  return `<div class="bd-rx">${Object.entries(rx).map(([e, ids]) => `<button type="button" class="bd-rxc${ids.includes(me) ? " on" : ""}" data-rx="${esc(p.id)}" data-emo="${esc(e)}" data-on="${ids.includes(me) ? "0" : "1"}" title="${esc(ids.map(userName).join(", "))}">${esc(e)} <span>${ids.length}</span></button>`).join("")}<button type="button" class="bd-rxc bd-rxadd" data-rxadd="${esc(p.id)}" title="${esc(t("rxAdd"))}" aria-label="${esc(t("rxAdd"))}">😀＋</button></div>${rxOpen === p.id ? `<div class="bd-rxpanel">${RX_SET.map((e) => `<button type="button" data-rx="${esc(p.id)}" data-emo="${e}" data-on="${(rx[e] || []).includes(me) ? "0" : "1"}">${e}</button>`).join("")}</div>` : ""}`;
}
function postHtml(p, i) {
  const me = !PV() && OFFICER.me() && p.by.id === OFFICER.me().id, isDec = cur.dec === p.id, isPin = (cur.pins || []).includes(p.id), src = p.txt.src, owner = me && String(p.by.id) === String(OFFICER.OWNER);   // ✍️ pasted translations: Sparrow's own posts only
  const translated = !!p.txt[lang] && p.txt[lang] !== p.txt.orig, showOrig = openOrig.has(p.id);
  const needTr = !p.txt[lang] && !!src && src !== lang, pending = needTr && p.txt.pend && !p.txt.err;   // 🌐 not in my language yet
  const dbg = `src=${src || "?"} · ${OFFICER_LANGS.map((l) => l + (p.txt[l] ? (p.txt[l] === p.txt.orig ? "=orig" : " ✓") : " ✗")).join(" · ")}`;
  const sameLang = src === lang || (!translated && !p.txt.en && !p.txt.zh && !p.txt.pt);
  const body = editing === p.id
    ? `${i === 0 ? `<input class="inp" data-edtitle value="${esc(cur.title.orig)}" maxlength="120" style="margin:8px 0 6px">` : ""}<textarea class="inp" data-edtext rows="4" maxlength="4000" style="margin-top:8px;resize:vertical">${esc(p.txt.orig)}</textarea>
       <div class="bd-tools" data-box="edit"><button type="button" class="btn" data-eimg>🖼️</button><input type="file" accept="image/*" multiple hidden data-efile></div><div class="bd-imgs" data-imgs="edit"></div>
       <div class="bd-acts"><button class="btn primary" data-save="${esc(p.id)}">${esc(t("save"))}</button><button class="btn" data-cancel>${esc(t("cancel"))}</button><label class="bd-txall" style="display:inline-flex;align-items:center;gap:4px;font-size:13px"><input type="checkbox" data-edtx${txAll() ? " checked" : ""}><span>${esc(t("txAll"))}</span></label></div>`
    : `${bodyHtml(p)}${taskHtml(p)}
       ${p.txt.old && !needTr && !!src && src !== lang && p.txt[lang] ? `<div class="bd-warn" data-edold>${esc(t("edOld"))} <button class="bd-link" data-retx="${esc(p.id)}">${esc(t("reTr"))}</button></div>` : ""}
       ${needTr && p.txt.err ? `<div class="bd-warn">${esc(t("noTr"))}<br><span class="muted">${esc(dbg)} · ${esc(p.txt.err)}</span></div>` : ""}
       ${pending ? `<div class="muted" style="font-size:13px;margin-top:6px">${esc(t("pend"))}</div>` : ""}
       ${pending || (needTr && p.txt.err) || (me && OFFICER_LANGS.some((l) => l !== src && p.txt[l])) ? `<button class="bd-link" data-retx="${esc(p.id)}">${esc(t("reTr"))}</button>` : ""}
       ${owner ? `<button class="bd-link" data-paste="${esc(p.id)}">${esc(t("trPaste"))}</button>` : ""}
       ${owner && pasting === p.id ? `<div style="margin-top:8px"><button type="button" class="btn" data-trcopy="${esc(p.id)}">${esc(t("trCopy"))}</button>
         <textarea class="inp" data-trtext rows="4" placeholder="${esc(t("trHint"))}" style="margin-top:8px;resize:vertical"></textarea>
         <div class="bd-acts"><button class="btn primary" data-truse="${esc(p.id)}">${esc(t("trUse"))}</button><button class="btn" data-trcancel>${esc(t("cancel"))}</button></div></div>` : ""}
       ${needTr && !pending ? `<button class="bd-link" data-tr="${esc(p.id)}"${trBusy.has(p.id) ? " disabled" : ""}>${esc(trBusy.has(p.id) ? t("trIng") : t("trBtn", { l: LANG_LABEL[lang] || lang }))}</button>` : ""}
       ${!sameLang && translated ? `<button class="bd-link" data-orig="${esc(p.id)}">${esc(showOrig ? t("hideOrig") : t("orig"))}</button>` : ""}
       ${showOrig && !sameLang ? `<div class="bd-orig"><div class="muted" style="font-size:12px">${esc(t("origLang", { l: LANG_LABEL[src] || src || "?" }))}</div>${linkify(esc(p.txt.orig))}</div>` : ""}
       ${rxHtml(p)}
       <div class="bd-acts">
         <button class="btn" data-dec="${esc(isDec ? "" : p.id)}">${esc(isDec ? t("clearDec") : t("setDec"))}</button>
         <button class="btn" data-pin="${esc(p.id)}" data-on="${isPin ? "0" : "1"}">${esc(isPin ? t("unpinPost") : t("pinPost"))}</button>
         ${i > 0 ? `<button class="btn" data-mkfirst="${esc(p.id)}">${esc(t("mkFirst"))}</button>` : ""}
         ${me ? `<button class="btn" data-edit="${esc(p.id)}">${esc(t("edit"))}</button>` : ""}${me || mayDel ? `<button class="btn" data-del="${esc(p.id)}">${esc(armed === p.id ? (i === 0 ? t("delTopic") : t("delAsk")) : t("del"))}</button>` : ""}
       </div>`;
  const myId = VID(), mt = p.meta || {}, toMe = (mt.to || []).includes(myId), atMe = (mt.m || []).includes(myId);
  return `<div class="card bd-post${isDec ? " is-dec" : ""}${isPin ? " is-pin" : ""}${toMe || atMe ? " bd-forme" : ""}" id="bdp-${esc(p.id)}">${isDec ? `<div class="bd-dechead"><b>${esc(t("decision"))}</b> <span class="muted">· ${esc(t("decBy", { name: cur.dby ? cur.dby.name : "?", t: when(cur.dat) }))}</span></div>` : ""}
    <div class="bd-head">${av(p.by)}<b>${esc(p.by.name)}</b><span class="muted">${esc(when(p.at))}${p.ed ? " " + esc(t("edited")) : ""}</span>${toMe ? `<span class="bd-forme-tag">📋 ${esc(t("forMeTask"))}</span>` : atMe ? `<span class="bd-forme-tag">@ ${esc(t("forMeAt"))}</span>` : ""}</div>${body}</div>`;
}
function taskHtml(p) {
  const m = p.meta; if (!m || !(m.to || []).length) return "";
  const me = VID(), done = m.done || {}, mine = m.to.includes(me);
  return `<div class="bd-task"><span>${esc(t("taskTo"))}</span>${m.to.map((id) => `<span class="bd-chip task${done[id] ? " done" : ""}">${esc(userName(id))}${done[id] ? " ✅" : ""}</span>`).join("")}
    ${me && !PV() ? `<button class="btn" data-done="${esc(p.id)}" data-on="${done[me] ? 0 : 1}">${esc(done[me] ? t("undone") : t("done"))}</button>` : ""}
    ${Object.keys(done).filter((id) => !m.to.includes(id)).map((id) => `<span class="muted">${esc(t("doneBy", { name: userName(id) }))}</span>`).join("")}</div>`;
}
function renderTopic() { renderTopic0(); if (editing) imgsRender("edit"); }   // the edit box shows its pictures
function renderTopic0() {
  $("bd_tTitle").innerHTML = esc(pick(cur.title)) + (cur.act ? ` <span class="bd-badge bd-act">${esc(t("act"))}</span>` : "");
  const bk = $("bd_back"); bk.href = cur.par ? "#board?t=" + cur.par : "#board"; bk.textContent = cur.par && cur.parTitle ? t("backTo", { t: pick(cur.parTitle) }) : t("back");
  $("bd_tMeta").textContent = `${t("by", { name: cur.by.name })} · ${when(cur.at)}`;
  const d = cur.dec && cur.posts.find((p) => p.id === cur.dec);
  /* 🔨 the decision is not repeated in a card of its own (Sherry 2026-12-10): the message itself gets the 🔨 look (frame + "🔨 Decision · set by …" on top),
     and one small line under the title jumps to it */
  $("bd_decision").innerHTML = "";
  /* 📌 pins (2026-12-10): a button to keep this topic at the top of the list, and the pinned messages (what is being worked on now) */
  const pins = (cur.pins || []).map((id) => cur.posts.find((p) => p.id === id)).filter(Boolean);
  $("bd_decision").innerHTML += `<div class="bd-acts bd-pinbar"><button class="btn${cur.act ? " on" : ""}" id="bd_tact" data-tact="${cur.act ? "0" : "1"}">${esc(t(cur.act ? "actOff" : "actOn"))}</button> <button class="btn${cur.pin ? " on" : ""}" id="bd_tpin" data-tpin="${cur.pin ? "0" : "1"}">${esc(t(cur.pin ? "unpinTopic" : "pinTopic"))}</button></div>`;
  /* 📌 pinned messages: small lines right under the title (Sherry 2026-12-10: not a big card) — one line each, tap to jump, ✕ to unpin */
  $("bd_pinline").innerHTML = (d ? `<div class="bd-pinl" id="bd_decline"><div class="bd-pin"><a href="#board?t=${esc(cur.id)}&p=${esc(d.id)}" data-jump="${esc(d.id)}">${esc(t("decision"))}: ${esc(pick(d.txt)).replace(/\s+/g, " ").slice(0, 200)}</a></div></div>` : "") + (!pins.length ? "" : `<div id="bd_pins" class="bd-pinl">${pins.map((p) => `<div class="bd-pin"><a href="#board?t=${esc(cur.id)}&p=${esc(p.id)}" data-jump="${esc(p.id)}">📌 ${esc(pick(p.txt)).replace(/\s+/g, " ").slice(0, 200)} <span class="muted">· ${esc(p.by.name)}</span></a><button class="bd-link" data-pin="${esc(p.id)}" data-on="0" title="${esc(t("unpinPost"))}" aria-label="${esc(t("unpinPost"))}">✕</button></div>`).join("")}</div>`);
  /* 🗂️ sub-topics of this big topic (open ones first, 🔨 decided last) + new sub-topic; and "Move under…" for a topic without sub-topics */
  const subs = cur.subs || []; const y_ck = (x) => { const y = subs.find((z) => z.id === x.id); return y && y.ck ? " · " + ckTxt(y.ck) : ""; };
  if (!cur.par) $("bd_decision").innerHTML += `<div class="card bd-subs" id="bd_subs"><h3>${esc(t("subs"))}</h3>${subs.map((y) => ({ ...(topics.find((z) => z.id === y.id) || y), act: y.act, dec: y.dec })).map((x, k, A) => { const g = (z) => (z.act ? 0 : z.dec ? 2 : 1); return `<a class="bd-sub${unread(x) ? " unread" : ""}" href="#board?t=${esc(x.id)}">${A.length > 1 ? ordBtns(x.id, !A[k - 1] || g(A[k - 1]) !== g(x), !A[k + 1] || g(A[k + 1]) !== g(x)) : ""}${unread(x) ? '<span class="bd-dot"></span>' : ""}${x.dec ? "🔨 " : ""}<b>${esc(pick(x.title))}</b>${x.act ? ` <span class="bd-badge bd-act">${esc(t("act"))}</span>` : ""} <span class="muted">· ${esc(t("replies", { n: x.n }))}${y_ck(x)} · ${esc(when(x.last))}</span></a>`; }).join("")}
      <div class="bd-acts" style="margin-top:8px"><button class="btn" id="bd_newSub">${esc(t("newSub"))}</button></div></div>`;
  if (!subs.length) { const big = topics.filter((x) => !x.par && x.id !== cur.id);
    if (cur.par || big.length) $("bd_tpin").insertAdjacentHTML("afterend", ` <select class="inp" id="bd_move" style="width:auto;max-width:60%"><option value="-">${esc(t("moveTo"))}</option>${cur.par ? `<option value="">${esc(t("moveTop"))}</option>` : ""}${big.filter((x) => x.id !== cur.par).map((x) => `<option value="${esc(x.id)}">${esc(pick(x.title)).slice(0, 60)}</option>`).join("")}</select>`); }
  /* 📝 the opening message is the topic's description: right under the title, above the decision / pins / sub-topics; the replies follow below (2026-12-10) */
  $("bd_first").innerHTML = cur.posts.length ? postHtml(cur.posts[0], 0) : "";
  chkRender();
  /* 📌 pinned messages come first among the replies — under the description, never above it — in the order they were pinned; the rest stay in time order (Sherry 2026-12-25) */
  { const rest = cur.posts.slice(1), pinIds = (cur.pins || []).filter((id) => rest.some((p) => p.id === id)), top = pinIds.map((id) => rest.find((p) => p.id === id));
    $("bd_posts").innerHTML = [...top, ...rest.filter((p) => !pinIds.includes(p.id))].map((p, i) => postHtml(p, i + 1)).join(""); }
  // 🌐 a background translation is running → look again soon (not only every 45 s)
  clearTimeout(pendT);
  if (cur.posts.some((p) => p.txt.pend && !p.txt.err && p.txt.src !== lang && !p.txt[lang])) { const id = cur.id; pendT = setTimeout(() => { if (cur && cur.id === id && !editing) loadTopic(id, true); }, 8000); }
  $("bd_topicView").querySelectorAll("img[data-bimg]").forEach(loadPic);
  // 💬 switch (👥 tab): view-only officers may answer where they were @'d or assigned
  const me = VID(), cfg = (OFFICER.perms && OFFICER.perms.cfg) || {};
  $("pg-board").classList.toggle("can-reply", !!(cfg.mReply && me && cur.posts.some((p) => p.meta && ((p.meta.m || []).includes(me) || (p.meta.to || []).includes(me)))));
}
async function loadList(quiet) {
  if (!quiet) $("bd_list").innerHTML = `<div class="muted">${esc(t("loading"))}</div>`;
  try { const j = await api("list", quiet ? { since: stamp } : {}); if (j.unchanged) return; mayDel = !!j.mayDel; topics = j.topics; users = j.users || users; tasks = j.tasks || []; ments = j.ments || []; rxGot(j.rx); lastErr = null; renderList(); }
  catch (e) { if (!quiet) { lastErr = e; renderList(); } if (e.code === "logged_out") showLogin(); }
}
async function loadTopic(id, quiet) {
  if (!quiet) { $("bd_posts").innerHTML = `<div class="muted">${esc(t("loading"))}</div>`; $("bd_tTitle").textContent = ""; $("bd_decision").innerHTML = ""; $("bd_first").innerHTML = ""; $("bd_pinline").innerHTML = ""; }
  try { const j = await api("get", { id, ...(quiet ? { since: stamp } : {}) }); if (j.unchanged) return; cur = j.topic; lastErr = null; if (editing && !quiet) editing = null; if (!editing) renderTopic(); markSeen(cur.id, cur.last); const tp = topics.find((x) => x.id === cur.id); if (tp) tp.last = cur.last;
    const pp = postParam(); if (!quiet && pp && $("bdp-" + pp)) $("bdp-" + pp).scrollIntoView({ behavior: "smooth", block: "center" }); }
  catch (e) { if (e.code === "gone") { $("bd_first").innerHTML = ""; $("bd_decision").innerHTML = ""; $("bd_pinline").innerHTML = ""; $("bd_posts").innerHTML = `<div class="card">${esc(t("gone"))}</div>`; cur = null; } else if (!quiet) { lastErr = e; $("bd_posts").innerHTML = `<div class="card msg warn">${esc(errText(e))}</div>`; } }
}
function showLogin() { $("bd_login").hidden = false; $("bd_app").hidden = true; }
// 👁️ preview on / off (👥 tab): load again with the other person's tasks and @s
window.addEventListener("nxs-perms", () => { stamp = 0; tasks = []; ments = []; if (!ROOT.hidden && ROOT.offsetParent !== null) route(); });
function route() {
  if (!token() && !OFFICER.pw) return showLogin();
  $("bd_login").hidden = true; $("bd_app").hidden = false;
  const id = topicId();
  $("bd_listView").hidden = !!id; $("bd_topicView").hidden = !id;
  armed = null; editing = null;
  if (id) { if (!cur || cur.id !== id) { cur = null; openOrig = new Set(); } loadTopic(id); if (!topics.length) loadList(true); } else loadList();
  draftLoad(); if (!id) newParShow();
}
/* new messages from the others show up by themselves (every 45 s while this tab is open and visible; a poll that finds nothing new is almost free) */
function poll() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (ROOT.hidden || document.hidden || (!token() && !OFFICER.pw)) return;
    const id = topicId();
    if (id) { if (!editing && !$("bd_replyText").value) loadTopic(id, true); } else loadList(true);
  }, 45000);
}
/* ---- compose tools: "@" inserts a name into the text (and remembers who), "📋 Assign to" picks who has to do it ---- */
function chipsRender(box) {
  const host = ROOT.querySelector(`.bd-tools[data-box="${box}"]`), c = compose[box];
  host.querySelector("[data-assign]").textContent = t("assign");
  host.querySelector(".bd-chips").innerHTML = [...c.to].map((id) => `<span class="bd-chip task">📋 ${esc(userName(id))}<button type="button" data-unto="${esc(id)}" aria-label="remove">✕</button></span>`).join("");
}
function pickerOpen(host, kind) {
  pickerClose();
  const box = host.dataset.box, list = others();
  const el = document.createElement("div"); el.className = "bd-pick";
  const allBtn = kind === "at" && list.length ? `<button type="button" data-u="*"><span class="bd-av">📣</span><span>@all · ${esc(({ zh: "所有人", ko: "모두", pt: "todos", ar: "الجميع" })[lang] || "everyone")}</span></button>` : "";
  el.innerHTML = allBtn + (list.length ? list.map((u) => `<button type="button" data-u="${esc(u.id)}"${kind === "to" && compose[box].to.has(u.id) ? ' class="on"' : ""}>${av(u)}<span>${esc(u.name)}</span>${kind === "to" && compose[box].to.has(u.id) ? " ✓" : ""}</button>`).join("") : `<div class="muted" style="padding:6px 10px;font-size:13px">${esc(t("noUsers"))}</div>`);
  el.onclick = (e) => {
    const b = e.target.closest("[data-u]"); if (!b) return;
    const id = b.dataset.u, c = compose[box];
    if (kind === "at" && id === "*") {   // 📣 @all: everyone on the 👥 list gets it as a mention
      const ta = box === "new" ? $("bd_newText") : $("bd_replyText"), s = ta.selectionStart ?? ta.value.length, v = ta.value;
      const ins = (s && !/\s$/.test(v.slice(0, s)) ? " " : "") + "@all ";
      ta.value = v.slice(0, s) + ins + v.slice(s); ta.focus(); ta.selectionStart = ta.selectionEnd = s + ins.length; pickerClose(); return;
    }
    if (kind === "at") {
      const ta = box === "new" ? $("bd_newText") : $("bd_replyText"), s = ta.selectionStart ?? ta.value.length, v = ta.value;
      const ins = (s && !/\s$/.test(v.slice(0, s)) ? " " : "") + "@" + userName(id) + " ";
      ta.value = v.slice(0, s) + ins + v.slice(s); ta.focus(); ta.selectionStart = ta.selectionEnd = s + ins.length;
      c.m.add(id); pickerClose();
    } else { c.to.has(id) ? c.to.delete(id) : c.to.add(id); chipsRender(box); pickerOpen(host, "to"); }
  };
  host.appendChild(el);
}
function pickerClose() { ROOT.querySelectorAll(".bd-pick").forEach((e) => e.remove()); }
document.addEventListener("click", (e) => { if (!e.target.closest(".bd-tools")) pickerClose(); });
ROOT.querySelectorAll(".bd-tools").forEach((host) => {
  host.querySelector("[data-at]").onclick = () => pickerOpen(host, "at");
  host.querySelector("[data-assign]").onclick = () => pickerOpen(host, "to");
  const fi = host.querySelector("[data-file]"); host.querySelector("[data-img]").onclick = () => fi.click();
  fi.onchange = () => { addImgs(host.dataset.box, fi.files); fi.value = ""; };
  host.addEventListener("click", (e) => { const b = e.target.closest("[data-unto]"); if (b) { compose[host.dataset.box].to.delete(b.dataset.unto); chipsRender(host.dataset.box); } });
});
/* ids of the people whose @name is still in the text when it is sent */
const mentionsIn = (box, text) => /(^|[^A-Za-z0-9_])@all(?![A-Za-z0-9_])/i.test(text) ? others().map((u) => u.id)   // 📣 @all → everyone
  : [...compose[box].m].filter((id) => text.includes("@" + userName(id)));
const composeReset = (box) => { compose[box].m.clear(); compose[box].to.clear(); compose[box].img = []; chipsRender(box); imgsRender(box); };
/* drafts: what is typed in the two boxes is kept on this device until it is sent, so a failed send or a reload loses nothing */
const DRAFT_LS = "nxs-board-draft";
const draftLoad = () => { try { const d = JSON.parse(localStorage.getItem(DRAFT_LS)) || {}; if (d.title) $("bd_newTitle").value = d.title; if (d.text) { $("bd_newText").value = d.text; $("bd_newForm").hidden = false; } if (d.reply && d.replyFor === topicId()) $("bd_replyText").value = d.reply; } catch (e) {} };
const draftSave = () => { try { localStorage.setItem(DRAFT_LS, JSON.stringify({ title: $("bd_newTitle").value, text: $("bd_newText").value, reply: $("bd_replyText").value, replyFor: topicId() })); } catch (e) {} };
for (const id of ["bd_newTitle", "bd_newText", "bd_replyText"]) $(id).addEventListener("input", draftSave);
ROOT.querySelectorAll("[data-txall]").forEach((cb) => cb.onchange = () => { try { localStorage.setItem(TXALL_LS, cb.checked ? "1" : "0"); } catch (e) {} ROOT.querySelectorAll("[data-txall]").forEach((x) => x.checked = cb.checked); });
$("bd_reload").onclick = () => route();
$("bd_newBtn").onclick = () => { newPar = null; newParShow(); $("bd_newForm").hidden = false; $("bd_newTitle").focus(); };
$("bd_newCancel").onclick = () => { newPar = null; newParShow(); $("bd_newForm").hidden = true; $("bd_newMsg").textContent = ""; };
$("bd_newPost").onclick = async () => {
  const title = $("bd_newTitle").value.trim(), text = $("bd_newText").value.trim(), m = $("bd_newMsg");
  if (!title || !text) { m.textContent = t("needBoth"); return; }
  $("bd_newPost").disabled = true; m.textContent = t("sending");
  try {
    const j = await api("new", { title, text, ...(newPar ? { par: newPar.id } : {}), tx: txAll(), mentions: mentionsIn("new", text), to: [...compose.new.to], images: compose.new.img }); composeReset("new");
    $("bd_newTitle").value = ""; $("bd_newText").value = ""; $("bd_newForm").hidden = true; m.textContent = ""; delete m.dataset.err; draftSave(); newPar = null; newParShow();
    if (!j.translated) $("bd_replyMsg").textContent = t("noTr") + " " + (j.topic.posts[0].txt.err || "");
    cur = j.topic; markSeen(cur.id, cur.last); location.hash = "#board?t=" + j.topic.id;
  } catch (e) { m.textContent = errText(e); m.dataset.err = JSON.stringify({ code: e.code, message: e.message }); }
  $("bd_newPost").disabled = false;
};
$("bd_replyPost").onclick = async () => {
  const text = $("bd_replyText").value.trim(), m = $("bd_replyMsg");
  if ((!text && !compose.reply.img.length) || !cur) return;
  $("bd_replyPost").disabled = true; m.textContent = t("sending");
  try {
    const j = await api("reply", { id: cur.id, text, tx: txAll(), mentions: mentionsIn("reply", text), to: [...compose.reply.to], images: compose.reply.img }); composeReset("reply"); cur = j.topic; markSeen(cur.id, cur.last); $("bd_replyText").value = ""; draftSave(); renderTopic();
    delete m.dataset.err; m.textContent = j.translated ? "" : t("noTr") + " " + (cur.posts[cur.posts.length - 1].txt.err || "");
    const last = cur.posts[cur.posts.length - 1]; if (last) $("bdp-" + last.id).scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (e) { m.textContent = errText(e); m.dataset.err = JSON.stringify({ code: e.code, message: e.message }); }
  $("bd_replyPost").disabled = false;
};
/* 📌 the pin-topic button, "Unpin" and tap-to-jump in the pinned card (they sit above the messages) */
async function pinDo(b) { const d = b.dataset;
  try { b.disabled = true;
    if (d.tact !== undefined) { cur = (await api("active", { id: cur.id, on: d.tact === "1" })).topic; const tp = topics.find((x) => x.id === cur.id); if (tp) tp.act = cur.act; }
    else if (d.tpin !== undefined) cur = (await api("pintopic", { id: cur.id, on: d.tpin === "1" })).topic;
    else if (d.mkfirst) { if (!window.confirm(t("mkFirstAsk"))) { b.disabled = false; return; } cur = (await api("first", { post: d.mkfirst })).topic; }
    else cur = (await api("pinpost", { post: d.pin, on: d.on === "1" })).topic;
    renderTopic();
  } catch (e) { b.disabled = false; $("bd_replyMsg").textContent = e.code === "pin_max" ? t("pinMax") : errText(e); } }
/* ☑️ THINGS TO DECIDE (2026-12-10): a list of questions under the topic's description, one tick each — anyone who may post adds, ticks, notes a result, removes */
let chkArm = null, chkNoteOn = null, chkEditOn = null, chkTrBusy = false, chkPaste = false;
const ckTxt = (ck) => ck && ck[1] ? `☑️ ${ck[0]}/${ck[1]}` : "";
const chkOwner = () => !PV() && OFFICER.me() && String(OFFICER.me().id) === String(OFFICER.OWNER);   // ✍️ pasted translations of the list: Sparrow only (like her own posts)
/* 📋 the list for Claude:  NXS-LIST / TITLE: … / "<id> | line" and "<id>.r | result"  →  comes back as  NXS-LIST-TR {"src":"en","zh":{"<id>":"…","<id>.r":"…"},"ko":{…}} */
const chkCopyText = () => "NXS-LIST\nTITLE: " + cur.title.orig + "\n" + (cur.chk || []).map((c) => c.id + " | " + c.t + (c.note ? "\n" + c.id + ".r | " + c.note : "")).join("\n");
function chkRender() {
  const box = $("bd_chk"); if (!box || !cur) return;
  const L = cur.chk || [], done = L.filter((c) => c.d).length;
  const keep = (sel) => { const e = box.querySelector(sel); return e ? { v: e.value, f: document.activeElement === e } : null; }, kAdd = keep("#bd_chkNew"), kNote = keep("[data-cknote-in]"), kEd = keep("[data-ckedit-in]"), kTr = keep("[data-cktrtext]");   // a refresh while typing keeps what was typed
  box.innerHTML = `<div class="card bd-chk"><h3>${esc(t("chkT"))}${L.length ? ` <span class="muted">${done}/${L.length}</span>` : ""}</h3>
    ${L.length ? "" : `<div class="muted" style="font-size:13px">${esc(t("chkHint"))}</div>`}
    ${L.map((c) => `<div class="bd-ck${c.d ? " on" : ""}" data-ck="${esc(c.id)}"><label><input type="checkbox" data-cktick${c.d ? " checked" : ""}><span class="bd-ckt">${esc((c.tr && c.tr[lang]) || c.t)}</span></label>
      ${chkEditOn === c.id ? `<form class="bd-ckform" data-ckedit-form><input class="inp" data-ckedit-in maxlength="200" value="${esc(c.t)}"><button class="btn primary" type="submit">${esc(t("save"))}</button></form>` : ""}
      ${c.d && c.note && chkNoteOn !== c.id ? `<div class="bd-cknote">→ ${esc((c.ntr && c.ntr[lang]) || c.note)}</div>` : ""}
      ${chkNoteOn === c.id ? `<form class="bd-ckform" data-cknote-form><input class="inp" data-cknote-in maxlength="200" placeholder="${esc(t("chkNotePh"))}" value="${esc(c.note || "")}"><button class="btn primary" type="submit">${esc(t("save"))}</button></form>` : ""}
      <div class="bd-ckmeta muted">${c.d ? esc(t("chkBy", { name: userName(c.dby), t: when(c.d) })) : ""}<span class="bd-ckctl">${c.d && chkNoteOn !== c.id ? `<button class="bd-link" data-cknote>${esc(t("chkNote"))}</button>` : ""}${chkEditOn !== c.id ? `<button class="bd-link" data-ckedit title="${esc(t("edit"))}" aria-label="${esc(t("edit"))}">✏️</button>` : ""}<button class="bd-link" data-ckdel title="${esc(t("chkDel"))}" aria-label="${esc(t("chkDel"))}">${chkArm === c.id ? esc(t("chkDelAsk")) : "✕"}</button></span></div></div>`).join("")}
    ${L.some((c) => ((c.src || "en") !== lang && !(c.tr && c.tr[lang])) || (c.note && (c.nsrc || "en") !== lang && !(c.ntr && c.ntr[lang]))) ? `<div style="margin-top:6px"><button class="bd-link" data-cktr${chkTrBusy ? " disabled" : ""}>${esc(chkTrBusy ? t("trIng") : t("trBtn", { l: LANG_LABEL[lang] || lang }))}</button></div>` : ""}
    ${chkOwner() && L.length ? `<div style="margin-top:6px"><button class="bd-link" data-ckpaste>${esc(t("trPaste"))}</button></div>${chkPaste ? `<div style="margin-top:8px"><button type="button" class="btn" data-ckcopy>${esc(t("trCopy"))}</button>
      <textarea class="inp" data-cktrtext rows="4" placeholder="${esc(t("chkTrHint"))}" style="margin-top:8px;resize:vertical"></textarea>
      <div class="bd-acts"><button class="btn primary" data-ckuse>${esc(t("trUse"))}</button><button class="btn" data-ckpcancel>${esc(t("cancel"))}</button></div></div>` : ""}` : ""}
    <form class="bd-ckform bd-ckctl" id="bd_chkAdd"><input class="inp" id="bd_chkNew" maxlength="200" placeholder="${esc(t("chkPh"))}"><button class="btn" type="submit">${esc(t("chkAdd"))}</button></form><div class="msg" id="bd_chkMsg"></div></div>`;
  const back = (sel, k) => { const e = box.querySelector(sel); if (e && k) { e.value = k.v; if (k.f) e.focus(); } };
  back("#bd_chkNew", kAdd); back("[data-cknote-in]", kNote); back("[data-cktrtext]", kTr); back("[data-ckedit-in]", kEd);
}
async function chkDo(o) {
  if (!cur) return;
  try { cur = (await api("chk", { id: cur.id, ...o })).topic; stamp = 0; renderTopic(); }
  catch (e) { const m = $("bd_chkMsg"); if (m) m.textContent = e.code === "chk_max" ? t("chkMax") : errText(e); }
}
$("bd_chk").addEventListener("change", (ev) => { const cb = ev.target.closest("[data-cktick]"); if (!cb) return; const id = cb.closest("[data-ck]").dataset.ck; cb.disabled = true; chkArm = null; chkDo({ do: "tick", item: id, on: cb.checked }); });
$("bd_chk").addEventListener("click", (ev) => {
  const b = ev.target.closest("button"); if (!b) return; const row = b.closest("[data-ck]"), id = row && row.dataset.ck;
  if (b.dataset.cktr !== undefined) { if (chkTrBusy || !cur) return; chkTrBusy = true; chkRender();   // 🌐 all lines into my language, kept for everyone
    return api("chktr", { id: cur.id, to: lang }).then((j) => { cur = j.topic; }).catch((e) => { setTimeout(() => { const m = $("bd_chkMsg"); if (m) m.textContent = e.code === "tr_failed" ? t("trFail") : errText(e); }, 0); }).finally(() => { chkTrBusy = false; chkRender(); }); }
  if (b.dataset.ckpaste !== undefined) { chkPaste = !chkPaste; return chkRender(); }
  if (b.dataset.ckpcancel !== undefined) { chkPaste = false; return chkRender(); }
  if (b.dataset.ckcopy !== undefined) { const txt = chkCopyText(); return navigator.clipboard.writeText(txt).then(() => { b.textContent = "✓"; }).catch(() => { const ta = $("bd_chk").querySelector("[data-cktrtext]"); ta.value = txt; ta.select(); }); }
  if (b.dataset.ckuse !== undefined) {   // ✍️ {"src": "en", "zh": {"<id>": "…", "<id>.r": "…"}, "ko": {…}}
    const raw = $("bd_chk").querySelector("[data-cktrtext]").value.trim().replace(/^NXS-LIST-TR\s*/, ""); let j = null; try { j = JSON.parse(raw); } catch (e) {}
    const m = $("bd_chkMsg"); if (!j || typeof j !== "object" || !OFFICER_LANGS.some((l) => j[l] && typeof j[l] === "object")) { if (m) m.textContent = t("trBad").replace("NXS-TR", "NXS-LIST-TR"); return; }
    b.disabled = true; const tr = {}; for (const l of OFFICER_LANGS) if (j[l] && typeof j[l] === "object") tr[l] = j[l];
    return api("chkset", { id: cur.id, src: j.src, tr }).then((r) => { chkPaste = false; cur = r.topic; chkRender(); }).catch((e) => { b.disabled = false; if (m) m.textContent = errText(e); }); }
  if (b.dataset.ckedit !== undefined) { chkEditOn = id; chkArm = null; chkRender(); const i = $("bd_chk").querySelector("[data-ckedit-in]"); if (i) { i.value = (cur.chk.find((c) => c.id === id) || {}).t || ""; i.focus(); } return; }   // ✏️ the original words, not the translation
  if (b.dataset.cknote !== undefined) { chkNoteOn = id; chkArm = null; chkRender(); const i = $("bd_chk").querySelector("[data-cknote-in]"); if (i) i.focus(); return; }
  if (b.dataset.ckdel !== undefined) { if (chkArm !== id) { chkArm = id; return chkRender(); } chkArm = null; b.disabled = true; return chkDo({ do: "del", item: id }); }
});
$("bd_chk").addEventListener("submit", (ev) => {
  ev.preventDefault(); const f = ev.target;
  if (f.id === "bd_chkAdd") { const i = $("bd_chkNew"), text = i.value.trim(); if (!text) return; i.value = ""; return chkDo({ do: "add", text }); }
  if (f.dataset.ckeditForm !== undefined) { const id = f.closest("[data-ck]").dataset.ck, text = f.querySelector("[data-ckedit-in]").value.trim(); if (!text) return; chkEditOn = null; return chkDo({ do: "edit", item: id, text }); }
  if (f.dataset.cknoteForm !== undefined) { const id = f.closest("[data-ck]").dataset.ck, note = f.querySelector("[data-cknote-in]").value.trim(); chkNoteOn = null; return chkDo({ do: "note", item: id, note }); }
});
const topClick = (ev) => {
  const ob = ev.target.closest("[data-ord]"); if (ob) { ev.preventDefault(); return ordDo(ob); }
  const j = ev.target.closest("[data-jump]"); if (j && !ev.target.closest("a[href^=http]")) { ev.preventDefault(); const el = $("bdp-" + j.dataset.jump); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  const b = ev.target.closest("button"); if (b && cur && (b.dataset.tpin !== undefined || b.dataset.tact !== undefined || b.dataset.pin || b.dataset.mkfirst)) return pinDo(b);
  if (b && b.id === "bd_newSub" && cur) { newPar = { id: cur.id, title: pick(cur.title) }; location.hash = "#board"; }   // the new-topic form opens, marked as a sub-topic of this one
};
$("bd_decision").addEventListener("click", topClick); $("bd_pinline").addEventListener("click", topClick);
$("bd_list").addEventListener("click", (ev) => { const ob = ev.target.closest("[data-ord]"); if (ob) { ev.preventDefault(); ordDo(ob); } });   // ▲ ▼ sit inside the topic's link
$("bd_decision").addEventListener("change", async (ev) => { const sel = ev.target.closest("#bd_move"); if (!sel || !cur || sel.value === "-") return;
  try { sel.disabled = true; cur = (await api("move", { id: cur.id, par: sel.value })).topic; stamp = 0; await loadList(true); renderTopic(); }
  catch (e) { sel.disabled = false; sel.value = "-"; $("bd_replyMsg").textContent = e.code === "move_bad" ? t("moveBad") : errText(e); } });
/* 🗂️ the new-topic form as "sub-topic of …": a line above the title, cleared by Cancel or after posting */
let newPar = null;
function newParShow() { let el = $("bd_newPar"); if (!el) { el = document.createElement("div"); el.id = "bd_newPar"; el.className = "muted"; el.style.cssText = "font-size:13px;margin-bottom:6px"; $("bd_newTitle").before(el); }
  el.hidden = !newPar; el.textContent = newPar ? "🗂️ " + t("subOf", { t: newPar.title }) : ""; if (newPar) { $("bd_newForm").hidden = false; $("bd_newTitle").focus(); } }
const postsClick = async (ev) => {
  const b = ev.target.closest("button"); if (!b || !cur) return;
  const d = b.dataset;
  if (d.paste) { pasting = pasting === d.paste ? null : d.paste; return renderTopic(); }
  if ("trcancel" in d) { pasting = null; return renderTopic(); }
  if (d.trcopy) {   // the original, for Claude to translate
    const p = cur.posts.find((x) => x.id === d.trcopy); if (!p) return;
    const first = cur.posts[0].id === p.id, txt = "NXS-POST" + (first ? "\nTITLE: " + cur.title.orig : "") + "\nTEXT:\n" + p.txt.orig;
    try { await navigator.clipboard.writeText(txt); b.textContent = "✓"; } catch (e) { const ta = b.parentNode.querySelector("[data-trtext]"); ta.value = txt; ta.select(); }
    return;
  }
  if (d.truse) {   // ✍️ translations written outside (no AI call): {"src", "text": {lang: …}, "title": {lang: …}}
    const raw = b.closest("div").parentNode.querySelector("[data-trtext]").value.trim().replace(/^NXS-TR\s*/, ""); let j = null;
    try { j = JSON.parse(raw); } catch (e) {}
    if (!j || typeof j.text !== "object") return alertMsg({ message: t("trBad") });
    b.disabled = true;
    try { const r = await api("txset", { post: d.truse, src: j.src, tr: j.text, tt: j.title || null }); pasting = null; if (r.topic) cur = r.topic; renderTopic(); } catch (e) { b.disabled = false; alertMsg(e); }
    return;
  }
  if (d.retx) {   // 🔁 stuck on "translating", or it failed → start the translation again now (the text is not touched)
    b.disabled = true;
    try { const j = await api("retx", { post: d.retx }); if (j.topic) { cur = j.topic; renderTopic(); } } catch (e) { b.disabled = false; alertMsg(e); }
    return;
  }
  if (d.tr) {   // 🌐 this post into my language (kept for everyone who reads this language)
    trBusy.add(d.tr); renderTopic();
    try { cur = (await api("tr", { post: d.tr, to: lang })).topic; } catch (e) { $("bd_replyMsg").textContent = e.code === "tr_failed" ? t("trFail") : errText(e); }
    trBusy.delete(d.tr); return renderTopic();
  }
  if (d.orig) { openOrig.has(d.orig) ? openOrig.delete(d.orig) : openOrig.add(d.orig); return renderTopic(); }
  if (d.edit) { editing = d.edit; armed = null; const ep = cur.posts.find((x) => x.id === d.edit); compose.edit.img = (((ep && ep.meta) || {}).img || []).map((id) => "id:" + id); return renderTopic(); }
  if ("cancel" in d) { editing = null; return renderTopic(); }
  try {
    if (d.rxadd) { rxOpen = rxOpen === d.rxadd ? null : d.rxadd; return renderTopic(); }
    if (d.rx) { try { rxOpen = null; cur = (await api("react", { post: d.rx, emo: d.emo, on: d.on === "1" })).topic; } catch (e) { $("bd_replyMsg").textContent = e.code === "rx_max" ? t("rxMax") : errText(e); } return renderTopic(); }
    if (d.pin || d.mkfirst) return pinDo(b);
    if (d.dec !== undefined) { b.disabled = true; cur = (await api("decide", { id: cur.id, post: d.dec || null })).topic; return renderTopic(); }
    if (d.done) { b.disabled = true; cur = (await api("done", { post: d.done, on: d.on === "1" })).topic; return renderTopic(); }
    if (d.del) {
      if (armed !== d.del) { armed = d.del; return renderTopic(); }
      b.disabled = true; const j = await api("del", { post: d.del }); armed = null;
      if (j.gone) { cur = null; location.hash = "#board"; return; }
      cur = j.topic; return renderTopic();
    }
    if (d.save) {
      const card = $("bdp-" + d.save), text = card.querySelector("[data-edtext]").value.trim(), ti = card.querySelector("[data-edtitle]");
      if (!text) return;
      b.disabled = true; b.textContent = t("saving");
      const etx = card.querySelector("[data-edtx]");   // 🌐 the edit box has its own tick: translate again or leave the translations alone
      cur = (await api("edit", { post: d.save, text, tx: etx ? etx.checked : txAll(), txc: 1, imgs: compose.edit.img, ...(ti ? { title: ti.value.trim() || cur.title.orig } : {}) })).topic; editing = null; return renderTopic();
    }
  } catch (e) { b.disabled = false; alertMsg(e); }
};
$("bd_posts").addEventListener("click", postsClick); $("bd_first").addEventListener("click", postsClick);   // the description (opening message) has the same buttons as the replies
const errText = (e) => e.code === "view_only" ? t("viewOnly") : e.code === "login_to_post" ? t("pwOnly") : e.code === "db_limit" || /limit|exceed|quota|allow/i.test(e.message) ? t("dbLimit") : e.code === "db" ? t("dbErr") : t("err", { e: e.message });
function alertMsg(e) { $("bd_replyMsg").textContent = errText(e); }
function init() { applyTexts(); poll(); }
/* the tab's dot is kept fresh even while another tab is open (once a minute) */
async function dotCheck() { if (document.hidden || (!token() && !OFFICER.pw) || !OFFICER.me() || !ROOT.hidden) return; try { const j = await api("list", { since: stamp }); if (j.unchanged) return; topics = j.topics; users = j.users || users; rxGot(j.rx); tabDot(); } catch (e) {} }
setInterval(dotCheck, 3 * 60000); setTimeout(dotCheck, 3000);
function onShow() { route(); draftLoad(); }
function setLang(l) {
  lang = l; applyTexts();
  if (ROOT.hidden) return;
  if (topicId()) { if (lastErr && !cur) $("bd_posts").innerHTML = `<div class="card msg warn">${esc(errText(lastErr))}</div>`; else if (cur) renderTopic(); }
  else renderList();
  // messages under the compose boxes are redrawn too
  for (const id of ["bd_newMsg", "bd_replyMsg"]) { const m = $(id); if (m.dataset.err) m.textContent = errText(JSON.parse(m.dataset.err)); }
}
OFFICER_PAGES.board = { init, onShow, applyTexts, setLang };
})();
