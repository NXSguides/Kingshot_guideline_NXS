/* NXS officer page — 🗓️ KvK position sign-up (its own tab #kvk since 2026-12-27; before that a folded card in 📅 Events; Sherry 2026-12-24).
   Players fill a public page served by the Worker (…workers.dev/kvk, English, no link to this site): name, player ID, alliance, Day 1 building
   yes / no, General Speedups per day, online half-hours (UTC) and screenshots (speedup totals, Truegold). Everything stays on the Worker
   (/kvkadm, login); never in the repo, never given to the AI. Here: open / close, the list with the screenshots, the numbers read from them
   (typed in or imported from a list Claude made), a zip of all screenshots, and the 30-minute schedule:
   Day 1 Chief Minister (Construction + Truegold, only people with a building to upgrade), Day 2 Chief Minister (Research), Day 4 Noble Advisor
   (Training). Rank = what they will spend that day (Sherry: it rewards those who saved more); each person gets 1 slot first, extra slots only
   when one slot can't hold it. No names in this file. */
(function () {
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PUB = "https://2189kvk-signup.pages.dev";   // the Pages front (kvk-pages/_worker.js → Worker /kvk via a service binding); AUTH_API + "/kvk" still works too
const T = {
  en: { tab: "🗓️ KvK sign-up", t: "🗓️ KvK position sign-up", intro: "Players fill a separate page (English, no link to this site). Everything stays on our server.", link: "Sign-up page", copy: "📋 Copy link", copied: "Copied",
    open: "Open", closed: "Closed", until: "Closes at (UTC)", days: "KvK prep dates shown on the page", saveCfg: "💾 Save", reload: "↻ Reload", zip: "⬇️ Screenshots not read yet ({n}) (zip)", zipAll: "All (zip)", zipping: "Packing {n} / {t}…",
    clear: "🧹 Delete everything", clearQ: "Delete every sign-up and screenshot? Press again to confirm.", n: "{n} signed up", none: "No sign-ups yet.",
    cols: ["Name", "ID", "Alliance", "Day 1 building", "General per day (1 / 2 / 4)", "Read from the screenshots (days · Truegold)", "Online (½ h) 1 / 2 / 4", "≈ KvK points", ""],
    gt: "General", c: "Constr.", r: "Research", tr: "Training", tg: "Truegold", yes: "Yes", no: "No", shots: "🖼 {n}", noPics: "⚠️ screenshots did not arrive — ask them to send again", save: "💾", del: "🗑", delQ: "Delete? Press again.", again: "sent {n}×",
    rankH: "🏆 Savings ranking", rankCols: ["#", "Name", "ID", "Alliance", "≈ KvK points", "Speedups", "Truegold", "Other items"], xlN1: "Savings ranking: the estimated KvK preparation points each player would get by using everything in their backpack. Numbers are read from each player's screenshots.", xlN2: "Counted: every speedup 30 per minute \u00b7 Truegold 2,000 and Truegold Dust 1,000 (Town Center 30 or more only) \u00b7 Tempered Truegold 30,000 (TG8 or more only) \u00b7 Mithril 40,000 \u00b7 Widget 8,000 \u00b7 Forgehammer 4,000 \u00b7 Master Emblem 6,000 \u00b7 Master's Manuscript 60 \u00b7 Mythic / Epic / Rare shard 3,040 / 1,220 / 350 \u00b7 Advanced / Common Taming Mark 15,000 / 1,150.", xlN3: "Not counted: Governor Charm, Governor Gear and pet advancement materials (the game gives those points per score gained, not per item).", xlTot: "Estimated total KvK points", rankDl: "⬇️ Download Excel (schedule + savings ranking)", shS: "Schedule", shR: "Savings ranking", rankCsv: ["Rank", "Name", "ID", "Alliance", "Town Center", "General (days)", "Construction (days)", "Research (days)", "Training (days)", "Truegold", "Speedup points", "Truegold points", "Other item points", "Total KvK points"], ptsSp: "speedups {a}", ptsTg: "Truegold {a}", xH: "➕ Other items", ptsOt: "other items {a}", ptsNote: "≈ KvK points, from the numbers typed in: every speedup 30 a minute; Truegold 2,000 and Truegold Dust 1,000 only from Town Center 30; Tempered Truegold 30,000 only from TG8; Mithril 40,000, Widget 8,000, Forgehammer 4,000, Master Emblem 6,000, Manuscript 60, Mythic / Epic / Rare shard 3,040 / 1,220 / 350, Advanced / Common Taming Mark 15,000 / 1,150. Not counted: Governor Charm, Governor Gear and pet advancement materials (paid per score gained, not per item).", xN: ["Learning Speedup (days)", "Tempered Truegold", "Truegold Dust", "Mithril", "Widgets", "Forgehammers", "Master Emblems", "Master's Manuscripts", "Mythic shards", "Epic shards", "Rare shards", "Advanced Taming Marks", "Common Taming Marks"], tcLow: "Town Center below 30: Truegold is not counted", tcNo: "Town Center not found yet: Truegold is not counted", tcRe: "↻ Town Center levels", over: "⚠️ plans more General than the screenshot shows", unread: "not read yet",
    impH: "📥 Import numbers", impNote: "Paste a list: one line per player — ID, General, Construction, Research, Training (days), Truegold. Or the JSON Claude gives.", imp: "Import", impOk: "{n} updated",
    planH: "📋 Schedule and savings ranking", minD: "At least {x} days to be ranked", per: "One slot holds up to {x} days (0 = no limit)", cap: "At most {x} slots a person", run: "Make the schedule and the ranking", dl: "⬇️ Download Excel (schedule + savings ranking)", dlCols: ["Day","Position","Time (UTC)","Name","Player ID","Alliance"],
    dayT: ["Day 1 · Chief Minister · Construction", "Day 2 · Chief Minister · Research", "Day 4 · Noble Advisor · Training"],
    score1: "{d} days + {tg} Truegold", scoreD: "{d} days", got: "Slots", miss: "No free slot in their online times", skip: "Not ranked", free: "open",
    whyB: "no building to upgrade", whyV: "screenshots not read yet", whyH: "no online time", whyD: "nothing to use on this day", list: "Appointment list (UTC)", err: "Error: {e}", load: "Loading…", saved: "Saved." },
  zh: { tab: "🗓️ KvK 報名", t: "🗓️ KvK 職位報名", intro: "玩家在另一個頁面填寫（英文，沒有連到本站）。資料只存在我們的伺服器。", link: "報名頁", copy: "📋 複製連結", copied: "已複製",
    open: "開放", closed: "關閉", until: "截止時間（UTC）", days: "頁面上顯示的 KvK 備戰日期", saveCfg: "💾 儲存", reload: "↻ 重新載入", zip: "⬇️ 還沒讀的截圖（{n} 人）（zip）", zipAll: "全部（zip）", zipping: "打包中 {n} / {t}…",
    clear: "🧹 全部刪除", clearQ: "刪除所有報名和截圖？再按一次確認。", n: "{n} 人報名", none: "還沒有人報名。",
    cols: ["名字", "ID", "聯盟", "第 1 天有建築要升", "通用加速分配（第 1 / 2 / 4 天）", "截圖讀到的（天數 · 黃金）", "上線（半小時數）1 / 2 / 4", "≈ KvK 積分", ""],
    gt: "通用", c: "建造", r: "研究", tr: "訓練", tg: "黃金", yes: "有", no: "沒有", shots: "🖼 {n}", noPics: "⚠️ 截圖沒有傳到，請他重新送一次", save: "💾", del: "🗑", delQ: "刪除？再按一次。", again: "送了 {n} 次",
    rankH: "🏆 資源儲蓄排行", rankCols: ["#", "名字", "ID", "聯盟", "≈ KvK 積分", "加速", "黃金", "其他道具"], rankDl: "⬇️ 下載 Excel（班表＋儲蓄排行）", shS: "班表", shR: "儲蓄排行", rankCsv: ["名次", "名字", "ID", "聯盟", "城鎮中心", "通用（天）", "建造（天）", "研究（天）", "訓練（天）", "黃金", "加速積分", "黃金積分", "其他道具積分", "KvK 積分合計"], ptsSp: "加速 {a}", ptsTg: "黃金 {a}", xH: "➕ 其他道具", ptsOt: "其他道具 {a}", ptsNote: "≈ KvK 積分，用輸入的數字算：所有加速每分鐘 30；黃金 2,000、黃金粉 1,000，城鎮中心 30 以上才算；回火黃金 30,000，TG8 以上才算；秘銀 40,000、零件 8,000、鍛造錘 4,000、大師徽記 6,000、大師手稿 60、傳說／史詩／稀有碎片 3,040／1,220／350、高級／普通馴化印記 15,000／1,150。沒算：領主寶石、領主裝備、寵物突破的材料（遊戲是照評分增加給分，不是照道具數量）。", xN: ["學習加速（天）", "回火黃金", "黃金粉", "秘銀", "專屬裝備零件", "鍛造錘", "大師徽記", "大師手稿", "傳說碎片", "史詩碎片", "稀有碎片", "高級馴化印記", "普通馴化印記"], tcLow: "城鎮中心未滿 30：黃金不計入", tcNo: "還沒查到城鎮中心等級：黃金不計入", tcRe: "↻ 城鎮中心等級", over: "⚠️ 分配的通用加速比截圖多", unread: "還沒讀",
    impH: "📥 匯入數字", impNote: "貼上清單：每行一人——ID、通用、建造、研究、訓練（天）、黃金。也可以貼 Claude 給的 JSON。", imp: "匯入", impOk: "更新了 {n} 人",
    planH: "📋 排班與儲蓄排行", minD: "至少 {x} 天才排", per: "一個時段最多用掉 {x} 天（0 = 不限）", cap: "每人最多 {x} 個時段", run: "排班＋排行", dl: "⬇️ 下載 Excel（班表＋儲蓄排行）", dlCols: ["天","職位","時間（UTC）","名字","玩家 ID","聯盟"],
    dayT: ["第 1 天 · 總理大臣 · 建造", "第 2 天 · 總理大臣 · 研究", "第 4 天 · 參謀長 · 訓練"],
    score1: "{d} 天 + 黃金 {tg}", scoreD: "{d} 天", got: "時段", miss: "上線時段都被排滿", skip: "不排", free: "開放",
    whyB: "沒有建築要升", whyV: "截圖還沒讀", whyH: "沒填上線時間", whyD: "這一天沒有可用的加速", list: "任命清單（UTC）", err: "錯誤：{e}", load: "載入中…", saved: "已儲存。" },
  pt: { tab: "🗓️ Inscrição KvK", t: "🗓️ Inscrição para cargos do KvK", intro: "Os jogadores preenchem uma página separada (em inglês, sem link para este site). Tudo fica no nosso servidor.", link: "Página de inscrição", copy: "📋 Copiar link", copied: "Copiado",
    open: "Aberta", closed: "Fechada", until: "Fecha em (UTC)", days: "Datas da preparação do KvK mostradas na página", saveCfg: "💾 Salvar", reload: "↻ Recarregar", zip: "⬇️ Prints ainda não lidos ({n}) (zip)", zipAll: "Todos (zip)", zipping: "Empacotando {n} / {t}…",
    clear: "🧹 Apagar tudo", clearQ: "Apagar todas as inscrições e prints? Toque de novo para confirmar.", n: "{n} inscritos", none: "Nenhuma inscrição ainda.",
    cols: ["Nome", "ID", "Aliança", "Construção no Dia 1", "Geral por dia (1 / 2 / 4)", "Lido dos prints (dias · Adamante)", "Online (½ h) 1 / 2 / 4", "≈ Pontos de KvK", ""],
    gt: "Geral", c: "Constr.", r: "Pesquisa", tr: "Treino", tg: "Adamante", yes: "Sim", no: "Não", shots: "🖼 {n}", noPics: "⚠️ as capturas não chegaram — peça para enviar de novo", save: "💾", del: "🗑", delQ: "Apagar? Toque de novo.", again: "enviou {n}×",
    rankH: "🏆 Ranking de reservas", rankCols: ["#", "Nome", "ID", "Aliança", "≈ Pontos de KvK", "Acelerações", "Adamante", "Outros itens"], rankDl: "⬇️ Baixar Excel (escala + ranking de reservas)", shS: "Escala", shR: "Ranking de reservas", rankCsv: ["Posição", "Nome", "ID", "Aliança", "Centro da Cidade", "Geral (dias)", "Construção (dias)", "Pesquisa (dias)", "Treino (dias)", "Adamante", "Pontos de aceleração", "Pontos de Adamante", "Pontos de outros itens", "Total de pontos de KvK"], ptsSp: "acelerações {a}", ptsTg: "Adamante {a}", xH: "➕ Outros itens", ptsOt: "outros itens {a}", ptsNote: "≈ Pontos de KvK, pelos números digitados: toda aceleração 30 por minuto; Adamante 2.000 e Pó de Adamante 1.000 só a partir do Centro da Cidade 30; Adamante Temperado 30.000 só a partir de TG8; Mithril 40.000, Widget 8.000, Martelo de Forja 4.000, Emblema de Mestre 6.000, Manuscrito 60, fragmento Mítico / Épico / Raro 3.040 / 1.220 / 350, Marca de Domesticação Avançada / Comum 15.000 / 1.150. Não entram: materiais de Amuleto, Equipamento do Governador e avanço de pet (o jogo paga por pontuação ganha, não por item).", xN: ["Acelerador de Aprendizado (dias)", "Adamante Temperado", "Pó de Adamante", "Mithril", "Widgets", "Martelos de Forja", "Emblemas de Mestre", "Manuscritos de Mestre", "Fragmentos Míticos", "Fragmentos Épicos", "Fragmentos Raros", "Marcas de Domesticação Avançadas", "Marcas de Domesticação Comuns"], tcLow: "Centro da Cidade abaixo de 30: o Adamante não conta", tcNo: "Centro da Cidade ainda não encontrado: o Adamante não conta", tcRe: "↻ Níveis do Centro da Cidade", over: "⚠️ planeja mais Geral do que o print mostra", unread: "ainda não lido",
    impH: "📥 Importar números", impNote: "Cole uma lista: uma linha por jogador — ID, Geral, Construção, Pesquisa, Treino (dias), Adamante. Ou o JSON que o Claude der.", imp: "Importar", impOk: "{n} atualizados",
    planH: "📋 Escala e ranking de reservas", minD: "Pelo menos {x} dias para entrar", per: "Um horário comporta até {x} dias (0 = sem limite)", cap: "No máximo {x} horários por pessoa", run: "Montar a escala e o ranking", dl: "⬇️ Baixar Excel (escala + ranking de reservas)", dlCols: ["Dia","Cargo","Horário (UTC)","Nome","ID","Aliança"],
    dayT: ["Dia 1 · Chief Minister · Construção", "Dia 2 · Chief Minister · Pesquisa", "Dia 4 · Noble Advisor · Treino"],
    score1: "{d} dias + {tg} Adamante", scoreD: "{d} dias", got: "Horários", miss: "Sem horário livre quando está online", skip: "Fora da escala", free: "livre",
    whyB: "nada para construir", whyV: "prints ainda não lidos", whyH: "sem horário online", whyD: "nada para usar neste dia", list: "Lista de nomeação (UTC)", err: "Erro: {e}", load: "Carregando…", saved: "Salvo." },
  ar: { tab: "🗓️ تسجيل KvK", t: "🗓️ التسجيل لمناصب KvK", intro: "يملأ اللاعبون صفحة منفصلة (بالإنجليزية، بلا رابط إلى هذا الموقع). كل شيء يبقى على خادمنا.", link: "صفحة التسجيل", copy: "📋 نسخ الرابط", copied: "تم النسخ",
    open: "مفتوح", closed: "مغلق", until: "يغلق في (UTC)", days: "تواريخ تحضير KvK الظاهرة في الصفحة", saveCfg: "💾 حفظ", reload: "↻ إعادة تحميل", zip: "⬇️ اللقطات غير المقروءة ({n}) (zip)", zipAll: "الكل (zip)", zipping: "جارٍ التجميع {n} / {t}…",
    clear: "🧹 حذف الكل", clearQ: "حذف كل التسجيلات واللقطات؟ اضغط مرة أخرى للتأكيد.", n: "{n} مسجلين", none: "لا تسجيلات بعد.",
    cols: ["الاسم", "المعرّف", "التحالف", "مبنى لليوم 1", "العام لكل يوم (1 / 2 / 4)", "المقروء من اللقطات (أيام · ذهب خالص)", "متصل (½ س) 1 / 2 / 4", "≈ نقاط KvK", ""],
    gt: "عام", c: "بناء", r: "بحث", tr: "تدريب", tg: "الذهب الخالص", yes: "نعم", no: "لا", shots: "🖼 {n}", noPics: "⚠️ لم تصل لقطات الشاشة — اطلب منه الإرسال مجدداً", save: "💾", del: "🗑", delQ: "حذف؟ اضغط مرة أخرى.", again: "أرسل {n} مرة",
    rankH: "🏆 ترتيب المدّخرات", rankCols: ["#", "الاسم", "المعرّف", "التحالف", "≈ نقاط KvK", "التسريعات", "الذهب الخالص", "عناصر أخرى"], rankDl: "⬇️ تنزيل Excel (الجدول + ترتيب المدّخرات)", shS: "الجدول", shR: "ترتيب المدّخرات", rankCsv: ["الترتيب", "الاسم", "المعرّف", "التحالف", "مركز المدينة", "عام (أيام)", "بناء (أيام)", "بحث (أيام)", "تدريب (أيام)", "الذهب الخالص", "نقاط التسريع", "نقاط الذهب الخالص", "نقاط العناصر الأخرى", "مجموع نقاط KvK"], ptsSp: "التسريعات {a}", ptsTg: "الذهب الخالص {a}", xH: "➕ عناصر أخرى", ptsOt: "عناصر أخرى {a}", ptsNote: "≈ نقاط KvK من الأرقام المُدخلة: كل تسريع 30 للدقيقة؛ الذهب الخالص 2,000 وغبار الذهب الخالص 1,000 فقط من مركز المدينة 30؛ الذهب الخالص المقسّى 30,000 فقط من TG8؛ ميثريل 40,000، قطعة عتاد حصري 8,000، مطرقة الحدادة 4,000، شعار المتخصص 6,000، مخطوطة 60، شظية خيالية / ملحمية / نادرة 3,040 / 1,220 / 350، علامة ترويض متقدمة / شائعة 15,000 / 1,150. غير محسوب: مواد تمائم الحاكم وعتاد الحاكم وترقية الحيوانات (اللعبة تمنح النقاط حسب زيادة التقييم لا حسب العدد).", xN: ["مسرعات التعلم (أيام)", "الذهب الخالص المقسّى", "غبار الذهب الخالص", "ميثريل", "قطع العتاد الحصري", "مطارق الحدادة", "شعارات المتخصص", "مخطوطات المتخصص", "شظايا خيالية", "شظايا ملحمية", "شظايا نادرة", "علامات ترويض متقدمة", "علامات ترويض شائعة"], tcLow: "مركز المدينة أقل من 30: الذهب الخالص لا يُحتسب", tcNo: "لم يُعثر على مستوى مركز المدينة بعد: الذهب الخالص لا يُحتسب", tcRe: "↻ مستويات مركز المدينة", over: "⚠️ يخطط لعام أكثر مما في اللقطة", unread: "لم يُقرأ بعد",
    impH: "📥 استيراد الأرقام", impNote: "الصق قائمة: سطر لكل لاعب — المعرّف، عام، بناء، بحث، تدريب (أيام)، الذهب الخالص. أو JSON الذي يعطيه Claude.", imp: "استيراد", impOk: "تم تحديث {n}",
    planH: "📋 الجدول وترتيب المدّخرات", minD: "على الأقل {x} أيام للترتيب", per: "الخانة الواحدة تتسع حتى {x} أيام (0 = بلا حد)", cap: "على الأكثر {x} خانات للشخص", run: "إعداد الجدول والترتيب", dl: "⬇️ تنزيل Excel (الجدول + ترتيب المدّخرات)", dlCols: ["اليوم","المنصب","الوقت (UTC)","الاسم","المعرّف","التحالف"],
    dayT: ["اليوم 1 · Chief Minister · البناء", "اليوم 2 · Chief Minister · البحث", "اليوم 4 · Noble Advisor · التدريب"],
    score1: "{d} أيام + {tg} ذهب خالص", scoreD: "{d} أيام", got: "الخانات", miss: "لا خانة فارغة في أوقات اتصاله", skip: "خارج الترتيب", free: "مفتوح",
    whyB: "لا مبنى للترقية", whyV: "اللقطات لم تُقرأ بعد", whyH: "بلا وقت اتصال", whyD: "لا شيء لاستخدامه في هذا اليوم", list: "قائمة التعيين (UTC)", err: "خطأ: {e}", load: "جارٍ التحميل…", saved: "تم الحفظ." },
  ko: { tab: "🗓️ KvK 신청", t: "🗓️ KvK 관직 신청", intro: "플레이어는 별도 페이지(영어, 이 사이트 링크 없음)에서 신청해. 모든 자료는 우리 서버에만 있어.", link: "신청 페이지", copy: "📋 링크 복사", copied: "복사했어",
    open: "열림", closed: "닫힘", until: "마감 (UTC)", days: "페이지에 표시할 KvK 준비 날짜", saveCfg: "💾 저장", reload: "↻ 새로고침", zip: "⬇️ 아직 안 읽은 스크린샷 ({n}) (zip)", zipAll: "전부 (zip)", zipping: "묶는 중 {n} / {t}…",
    clear: "🧹 전부 삭제", clearQ: "신청과 스크린샷을 전부 삭제할까? 한 번 더 누르면 삭제돼.", n: "{n}명 신청", none: "아직 신청이 없어.",
    cols: ["이름", "ID", "연맹", "1일차 건물", "공용 가속 배분 (1 / 2 / 4일차)", "스크린샷에서 읽은 값 (일 · 순금)", "접속 (30분) 1 / 2 / 4", "≈ KvK 점수", ""],
    gt: "공용", c: "건설", r: "연구", tr: "훈련", tg: "순금", yes: "있음", no: "없음", shots: "🖼 {n}", noPics: "⚠️ 스크린샷이 도착하지 않았어요 — 다시 보내 달라고 하세요", save: "💾", del: "🗑", delQ: "삭제? 한 번 더.", again: "{n}번 보냄",
    rankH: "🏆 자원 저축 순위", rankCols: ["#", "이름", "ID", "연맹", "≈ KvK 점수", "가속", "순금", "다른 아이템"], rankDl: "⬇️ Excel 받기 (배치표 + 저축 순위)", shS: "배치표", shR: "저축 순위", rankCsv: ["순위", "이름", "ID", "연맹", "도시센터", "공용 (일)", "건설 (일)", "연구 (일)", "훈련 (일)", "순금", "가속 점수", "순금 점수", "다른 아이템 점수", "KvK 점수 합계"], ptsSp: "가속 {a}", ptsTg: "순금 {a}", xH: "➕ 다른 아이템", ptsOt: "다른 아이템 {a}", ptsNote: "≈ KvK 점수, 입력한 숫자로 계산: 모든 가속 분당 30; 순금 2,000과 순금 가루 1,000은 도시센터 30부터; 강화 순금 30,000은 TG8부터; 미스릴 40,000, 부속품 8,000, 제작 망치 4,000, 거장 배지 6,000, 원고 60, 레전드 / 에픽 / 레어 파편 3,040 / 1,220 / 350, 고급 / 일반 훈련 기록 15,000 / 1,150. 계산 안 함: 영주 보석, 영주 장비, 펫 돌파 재료 (게임이 아이템 수가 아니라 평점 증가로 점수를 줌).", xN: ["학습 가속 (일)", "강화 순금", "순금 가루", "미스릴", "전용 장비 부속품", "제작 망치", "거장 배지", "거장의 원고", "레전드 파편", "에픽 파편", "레어 파편", "고급 훈련 기록", "일반 훈련 기록"], tcLow: "도시센터 30 미만: 순금은 계산하지 않음", tcNo: "도시센터 레벨을 아직 찾지 못함: 순금은 계산하지 않음", tcRe: "↻ 도시센터 레벨", over: "⚠️ 스크린샷보다 공용 가속을 많이 배분함", unread: "아직 안 읽음",
    impH: "📥 숫자 가져오기", impNote: "목록 붙여넣기: 한 줄에 한 명 — ID, 공용, 건설, 연구, 훈련(일), 순금. Claude가 준 JSON도 돼.", imp: "가져오기", impOk: "{n}명 업데이트",
    planH: "📋 배치와 저축 순위", minD: "최소 {x}일 이상만 배치", per: "한 칸에 최대 {x}일 (0 = 제한 없음)", cap: "1인 최대 {x}칸", run: "배치와 순위 만들기", dl: "⬇️ Excel 받기 (배치표 + 저축 순위)", dlCols: ["일차","관직","시간 (UTC)","이름","ID","연맹"],
    dayT: ["1일차 · 총리대신 · 건설", "2일차 · 총리대신 · 연구", "4일차 · 참모장 · 훈련"],
    score1: "{d}일 + 순금 {tg}", scoreD: "{d}일", got: "칸", miss: "접속 시간에 빈 칸 없음", skip: "배치 안 함", free: "비어 있음",
    whyB: "올릴 건물 없음", whyV: "스크린샷 아직 안 읽음", whyH: "접속 시간 없음", whyD: "이 날 쓸 가속 없음", list: "임명 목록 (UTC)", err: "오류: {e}", load: "불러오는 중…", saved: "저장했어." },
};
let lang = OFFICER.lang || "en";
const t = (k, v = {}) => { const s = (T[lang] || T.en)[k] ?? T.en[k]; return typeof s === "string" ? s.replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "") : s; };
const S = { list: null, cfg: {}, msg: "", delArm: "", clearArm: false, shots: {}, plan: null, day: 0, xOpen: {} };
const DAYS = [{ d: 1, k: "c" }, { d: 2, k: "r" }, { d: 4, k: "t" }];
const nf = (n) => (+n || 0).toLocaleString("en-US", { maximumFractionDigits: 1 });
const hm = (i) => `${String(i >> 1).padStart(2, "0")}:${i % 2 ? "30" : "00"}`;
const mayEdit = () => !OFFICER.can || OFFICER.can("kvk", "edit");
async function api(op, extra = {}) {
  const r = await fetch(AUTH_API + "/kvkadm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), op, ...extra }), cache: "no-store" });
  const j = await r.json().catch(() => ({ error: "network" }));
  if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if (!r.ok || j.error) throw new Error(j.error || "HTTP " + r.status);
  return j;
}
async function load() { S.msg = t("load"); draw(); try { const j = await api("list"); S.list = j.list || []; S.cfg = j.cfg || {}; S.msg = ""; tcLoad(); } catch (e) { S.msg = t("err", { e: e.message }); } draw(); }
/* 🏰 Town Center level by player ID (the Worker looks it up, 40 players a call, kept 6 hours). Truegold only counts for the Day 1 order from Town Center 30 (Sherry 2026-12-25). */
const tcLabel = (lv) => (lv == null ? "" : +lv >= 35 ? "TG" + Math.floor((+lv - 30) / 5) + ((+lv - 30) % 5 ? "-" + ((+lv - 30) % 5) : "") : +lv > 30 ? "TC30-" + (+lv - 30) : "TC" + lv);
const tgOk = (e) => +e.tc >= 30;
/* what the site already has comes first (Sherry 2026-12-25: "use what we have stored first, that is faster"): our two rosters, and — only when someone is
   not in them — the newest player-tracking file (every tracked player of the kingdom). The Worker asks MightPulse only for the players not found here. */
async function tcKnown() {
  const want = new Set(S.list.filter((e) => e.tc == null).map((e) => String(e.pid))), known = {};
  if (!want.size) return known;
  for (const f of ["data/roster-x7k2p9.json", "data/n2-roster-x7k2p9.json"]) {
    try { const d = await OfficerData.fetchJson(f); for (const m of (d && d.members) || []) if (want.has(String(m.id)) && m.tc != null) { known[m.id] = +m.tc; want.delete(String(m.id)); } } catch (e) {}
  }
  for (const back of [0, 1]) {
    if (!want.size) break;
    try { const d = await OfficerData.fetchJson("data/track/" + new Date(Date.now() - back * 86400000).toISOString().slice(0, 10) + "-x7k2p9.json");
      for (const id of [...want]) { const sn = d && d.players && d.players[id]; let lv = null; for (const x of sn || []) { const p = x.parts && x.parts.player; if (p && p.town_center_level != null) lv = +p.town_center_level; }
        if (lv != null) { known[id] = lv; want.delete(id); } }
    } catch (e) {}
  }
  return known;
}
async function tcLoad(force) {
  if (!mayEdit()) return;
  if (!force) { try { const known = await tcKnown(); if (Object.keys(known).length) { const j = await api("tc", { known }); if (j.list) { S.list = j.list; draw(); } if (!(j.left > 0) && !S.list.some((e) => e.tc == null)) return; } } catch (e) {} }
  for (let i = 0; i < 12; i++) { let j; try { j = await api("tc", force ? { force: 1 } : {}); } catch (e) { return; } if (j.list) { S.list = j.list; draw(); } if (!(j.left > 0)) break; }
  // someone still without a level (a player MightPulse had never seen is being looked up in the game): asked once more two minutes later
  if (!force && !tcLoad.again && S.list.some((e) => e.tc == null)) { tcLoad.again = 1; setTimeout(() => { tcLoad(); }, 125000); }
}
/* what each person spends on a day: Day 1 = (Construction + General for Day 1) days + Truegold, Day 2 = Research + General, Day 4 = Training + General */
function spend(e, D, i) { const v = e.v; if (!v) return null; return (+v[D.k] || 0) + (+(e.g && e.g[i]) || 0); }
function plan() {
  const cap = 1, out = [];   // whoever has more goes first, no minimum, and one slot per person per day (Sherry 2026-12-25)
  DAYS.forEach((D, di) => {
    const cands = [], skip = [];
    for (const e of S.list) {
      const av = (e.h && e.h[D.d]) || [];
      if (D.d === 1 && !e.b1) { skip.push([e, t("whyB")]); continue; }
      if (!e.v) { skip.push([e, t("whyV")]); continue; }
      if (!av.length) { skip.push([e, t("whyH")]); continue; }
      const days = spend(e, D, di);
      // Day 1: both in KvK points (speedup 30 / min, Truegold 2,000); Truegold only from Town Center 30
      const score = D.d === 1 ? days * 1440 * 30 + (tgOk(e) ? (+e.v.tg || 0) * 2000 : 0) : days;
      if (!(score > 0)) { skip.push([e, t("whyD")]); continue; }
      const need = 1;
      cands.push({ e, av, days, score, need, got: [] });
    }
    cands.sort((a, b) => b.score - a.score);
    const dem = Array(48).fill(0); cands.forEach((p) => p.av.forEach((i) => dem[i]++));
    const slot = Array(48).fill(null), miss = [];
    for (let round = 1; round <= cap; round++) for (const p of cands) {
      if (p.need < round || p.got.length !== round - 1) continue;
      // the earlier the better (Sherry 2026-12-25): in rank order, each person gets the earliest slot of their own online times that is still free
      let best = -1; for (const i of [...p.av].sort((x, y) => x - y)) if (!slot[i]) { best = i; break; }
      if (best < 0) { if (round === 1) miss.push(p); continue; }
      slot[best] = p; p.got.push(best);
    }
    out.push({ D, cands, skip, slot, miss });
  });
  return out;
}
/* ≈ KvK points of what was read from the screenshots (Sherry 2026-12-25: "also list roughly how many KvK points everyone's backpack is worth"):
   every speedup 30 a minute, Truegold 2,000 — and Truegold only from Town Center 30. Nothing else from the backpack is entered, so nothing else is counted. */
const XK = ["l", "ttg", "dust", "mi", "wi", "fh", "em", "ms", "sm", "se", "sr", "ta", "tm"];   // the other items with KvK points; the Worker keeps the same list (KVK_XK)
const PV = { mi: 40000, wi: 8000, fh: 4000, em: 6000, ms: 60, sm: 3040, se: 1220, sr: 350, ta: 15000, tm: 1150 };   // Kingdom of Power points per item
/* sp = every speedup (General, Construction, Research, Training, Learning) at 30 a minute; tg = Truegold 2,000 + Truegold Dust 1,000 (Town Center 30 or more only)
   + Tempered Truegold 30,000 (TG8 = level 70 or more only); ot = the other items. Charm / Governor Gear / pet materials are paid per score gained, so they are not counted. */
function pts(e) {
  const v = e.v; if (!v) return null; const n = (k) => +v[k] || 0;
  const sp = (n("gt") + n("c") + n("r") + n("t") + n("l")) * 1440 * 30;
  const tg = (tgOk(e) ? n("tg") * 2000 + n("dust") * 1000 : 0) + (+e.tc >= 70 ? n("ttg") * 30000 : 0);
  const ot = Object.entries(PV).reduce((a, [k, p]) => a + n(k) * p, 0);
  return { sp, tg, ot, all: sp + tg + ot };
}
const big = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + "M" : Math.round(n).toLocaleString("en-US"));
/* 🏆 who has saved the most (Sherry 2026-12-25: the two things we give out are the schedule and this ranking): by ≈ KvK points, most first */
const allyOf = (e) => (e.ally === "Other" ? e.ally2 || "Other" : e.ally);
const ranked = () => (S.list || []).map((e) => ({ e, p: pts(e) })).filter((x) => x.p).sort((a, b2) => b2.p.all - a.p.all);
function rankHtml() {
  if (!S.plan) return "";   // one button makes both, and one button downloads both (Sherry 2026-12-25)
  const R = ranked(); if (!R.length) return "";
  return `<h3 style="margin:16px 0 6px">${esc(t("rankH"))}</h3><div class="muted" style="font-size:12px;margin-bottom:6px">${esc(t("ptsNote"))}</div><div style="overflow-x:auto"><table class="tbl" id="kvRank"><thead><tr>${t("rankCols").map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${R.map((x, i) =>
    `<tr><td>${i + 1}</td><td>${esc(x.e.name)}</td><td>${esc(x.e.pid)}</td><td>${esc(allyOf(x.e))}</td><td><b>${big(x.p.all)}</b></td><td>${big(x.p.sp)}</td><td>${big(x.p.tg)}</td><td>${big(x.p.ot)}</td></tr>`).join("")}</tbody></table></div>
    <div style="margin-top:10px"><button class="btn primary" id="kvDl">${esc(t("dl"))}</button></div>`;
}
/* one Excel file with two sheets — the schedule (every slot of the three days, open ones too) and the savings ranking (Sherry 2026-12-25: "put them together").
   An .xlsx is a zip of small XML files; zipBlob below makes the zip, so no library is needed. Numbers are written as numbers, the rest as text. */
function xlsxDown(sheets, name) {
  const x = (v) => String(v ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  // a cell is a value, or { v, s } with a style: 1 header, 2 a taken slot, 3 an open slot / plain boxed text, 4 a whole number with separators, 5 the time column, 6 days (one decimal… as typed)
  const cell = (c) => { const o = c && typeof c === "object" ? c : { v: c }, st = o.s ? ` s="${o.s}"` : "";
    return typeof o.v === "number" && isFinite(o.v) ? `<c${st}><v>${o.v}</v></c>` : `<c${st} t="inlineStr"><is><t xml:space="preserve">${x(o.v)}</t></is></c>`; };
  const sheet = (sh) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane xSplit="${sh.fx || 0}" ySplit="${(sh.hr || 0) + 1}" topLeftCell="${String.fromCharCode(65 + (sh.fx || 0))}${(sh.hr || 0) + 2}" activePane="${sh.fx ? "bottomRight" : "bottomLeft"}" state="frozen"/></sheetView></sheetViews><cols>${(sh.widths || []).map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${sh.rows.map((r, i) => `<row${i === (sh.hr || 0) ? ' ht="30" customHeight="1"' : i < (sh.hr || 0) ? "" : sh.ht ? ` ht="${sh.ht}" customHeight="1"` : ""}>${r.map(cell).join("")}</row>`).join("")}</sheetData></worksheet>`;
  const bd = `<border><left style="thin"><color rgb="FFB9AE9C"/></left><right style="thin"><color rgb="FFB9AE9C"/></right><top style="thin"><color rgb="FFB9AE9C"/></top><bottom style="thin"><color rgb="FFB9AE9C"/></bottom><diagonal/></border>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0"/></numFmts>
<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF3D3329"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFBE3B5"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${bd}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="164" fontId="2" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/></cellXfs></styleSheet>`;
  const enc = new TextEncoder(), f = (n, t2) => ({ name: n, data: enc.encode(t2) });
  const files = [
    f("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`),
    f("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    f("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((sh, i) => `<sheet name="${x(sh.name).replace(/"/g, "&quot;").slice(0, 31)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`),
    f("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`),
    f("xl/styles.xml", styles),
    ...sheets.map((sh, i) => f(`xl/worksheets/sheet${i + 1}.xml`, sheet(sh)))];
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([zipBlob(files)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
/* sheet 1, made to be read at a glance (Sherry 2026-12-25: the long list "does not look good"): one row per half hour, one column per day, a taken slot
   coloured with "name [alliance] · ID", open slots left empty; the header row and the time column stay in place while scrolling.
   sheet 2: the savings ranking, the total coloured, numbers with separators. */
function xlsxBoth() {
  if (!S.plan) S.plan = plan();
  const E = (k) => T.en[k];   // the file is always in English, whatever language the page is in (Sherry 2026-12-25)
  const H = (v) => ({ v, s: 1 });
  const sch = [[H(E("dlCols")[2]), ...S.plan.map((P, di) => H(E("dayT")[di]))]];
  for (let i = 0; i < 48; i++) sch.push([{ v: `${hm(i)}–${hm(i + 1 === 48 ? 0 : i + 1)}`, s: 5 }, ...S.plan.map((P) => { const p = P.slot[i]; return p ? { v: `${p.e.name} [${allyOf(p.e)}] · ${p.e.pid}`, s: 2 } : { v: "", s: 3 }; })]);
  const n4 = (v) => ({ v: Math.round(v), s: 4 }), tx = (v) => ({ v, s: 3 }), d1 = (v) => ({ v: +v || 0, s: 3 });
  // the ranking: three lines on top say what is counted; the estimated total comes right after the name (Sherry 2026-12-25: "people must know what this ranking counts")
  const C = E("rankCsv"), head = [C[0], C[1], E("xlTot"), C[10], C[11], C[12], C[2], C[3], C[4], C[5], C[6], C[7], C[8], C[9], ...E("xN")].map(H);
  const rk = [[E("xlN1")], [E("xlN2")], [E("xlN3")], head, ...ranked().map((r, i) => { const v = r.e.v; return [{ v: i + 1, s: 5 }, { v: r.e.name, s: 2 }, { v: Math.round(r.p.all), s: 6 }, n4(r.p.sp), n4(r.p.tg), n4(r.p.ot), tx(String(r.e.pid)), tx(allyOf(r.e)), tx(r.e.tc != null ? tcLabel(r.e.tc) : ""), d1(v.gt), d1(v.c), d1(v.r), d1(v.t), n4(+v.tg || 0), ...XK.map((k) => (k === "l" ? d1(v[k]) : n4(+v[k] || 0)))]; })];
  xlsxDown([{ name: E("shS"), rows: sch, widths: [14, 38, 38, 38], fx: 1, ht: 20 }, { name: E("shR"), rows: rk, widths: [7, 22, 16, 14, 14, 14, 13, 10, 11, ...Array(18).fill(14)], fx: 3, hr: 3 }], `kvk-${new Date().toISOString().slice(0, 10)}.xlsx`);
  draw();
}
function rowHtml(e) {
  const ed = mayEdit(), v = e.v || {}, g = e.g || [0, 0, 0], h = e.h || {};
  const gsum = (+g[0] || 0) + (+g[1] || 0) + (+g[2] || 0), over = e.v && gsum > (+v.gt || 0) + 0.05;
  const inp = (k, w) => ed ? `<input class="inp kv-n" data-pid="${esc(e.pid)}" data-k="${k}" value="${e.v ? esc(v[k]) : ""}" inputmode="decimal" style="width:${w}px" title="${esc(t(k === "t" ? "tr" : k))}">` : `<span>${e.v ? nf(v[k]) : "—"}</span>`;
  const shotN = [...Array(e.n || 0).keys()].filter((i) => (e.up || 0) & (1 << i)).length;
  return `<tr data-pid="${esc(e.pid)}"><td>${esc(e.name)}${e.times > 1 ? `<div class="muted" style="font-size:11px">${esc(t("again", { n: e.times }))}</div>` : ""}${(e.up || 0) & 1 && (e.up || 0) & 2 || Date.now() - (e.at || 0) < 18e4 ? "" : `<div style="font-size:11px;color:var(--bad, #c0392b);font-weight:600">${esc(t("noPics"))}</div>`}</td><td>${esc(e.pid)}${e.tc != null ? `<div class="muted" style="font-size:11px">${esc(tcLabel(e.tc))}</div>` : ""}</td><td>${esc(e.ally === "Other" ? e.ally2 || "Other" : e.ally)}</td>
    <td>${e.b1 ? t("yes") : t("no")}</td><td>${g.map(nf).join(" / ")}</td>
    <td><div class="row" style="gap:4px;flex-wrap:wrap;align-items:center">${inp("gt", 48)}${inp("c", 48)}${inp("r", 48)}${inp("t", 48)}${inp("tg", 64)}${ed ? `<button class="btn small" data-kvsave="${esc(e.pid)}">${t("save")}</button>` : ""}</div>
      <div class="muted" style="font-size:11px">${esc([t("gt"), t("c"), t("r"), t("tr"), t("tg")].join(" · "))}${e.v ? "" : " — " + esc(t("unread"))}</div>${ed || XK.some((k) => +v[k] > 0) ? `<details style="margin-top:4px"${S.xOpen[e.pid] ? " open" : ""} data-kvx="${esc(e.pid)}"><summary style="font-size:12px;cursor:pointer">${esc(t("xH"))}${XK.filter((k) => +v[k] > 0).length ? " (" + XK.filter((k) => +v[k] > 0).length + ")" : ""}</summary><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px;margin-top:4px">${XK.map((k, i) => `<label style="display:grid;font-size:11px;color:var(--text-muted)">${esc(t("xN")[i])}${ed ? `<input class="inp kv-n" data-pid="${esc(e.pid)}" data-k="${k}" value="${+v[k] > 0 ? esc(v[k]) : ""}" inputmode="decimal">` : `<span style="color:var(--text)">${nf(v[k])}</span>`}</label>`).join("")}</div></details>` : ""}${over ? `<div class="msg warn" style="font-size:12px">${esc(t("over"))}</div>` : ""}${e.v && +v.tg > 0 && !tgOk(e) ? `<div class="msg warn" style="font-size:12px">${esc(t(e.tc == null ? "tcNo" : "tcLow"))}</div>` : ""}</td>
    <td>${[1, 2, 4].map((d) => (h[d] || []).length).join(" / ")}</td>
    <td>${(() => { const p = pts(e); return p ? `<b>${big(p.all)}</b><div class="muted" style="font-size:11px;white-space:nowrap">${esc(t("ptsSp", { a: big(p.sp) }))}<br>${esc(t("ptsTg", { a: big(p.tg) }))}<br>${esc(t("ptsOt", { a: big(p.ot) }))}</div>` : "—"; })()}</td>
    <td><button class="btn small" data-kvshots="${esc(e.pid)}">${esc(t("shots", { n: shotN }))}</button>${ed ? ` <button class="btn small" data-kvdel="${esc(e.pid)}">${S.delArm === e.pid ? esc(t("delQ")) : t("del")}</button>` : ""}</td></tr>
    ${S.shots[e.pid] ? `<tr><td colspan="9"><div class="row" style="gap:6px;flex-wrap:wrap">${S.shots[e.pid].map((u) => (u ? `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="" style="max-height:220px;border-radius:6px"></a>` : "")).join("")}</div></td></tr>` : ""}`;
}
function planHtml() {
  if (!S.plan) return "";
  const P = S.plan[S.day], list = P.slot.map((p, i) => (p ? `${hm(i)} ${p.e.name} (${p.e.pid})` : null)).filter(Boolean).join("\n");
  return `<div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">${S.plan.map((x, i) => `<button class="btn small${i === S.day ? " primary" : ""}" data-kvday="${i}">${esc(t("dayT")[i])}</button>`).join("")}</div>
    <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>#</th><th>${esc(t("cols")[0])}</th><th>${esc(t("cols")[2])}</th><th></th><th>${esc(t("got"))}</th></tr></thead><tbody>
    ${P.cands.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.e.name)}</td><td>${esc(p.e.ally === "Other" ? p.e.ally2 || "Other" : p.e.ally)}</td><td>${esc(P.D.d === 1 ? t("score1", { d: nf(p.days), tg: nf(p.e.v.tg) }) : t("scoreD", { d: nf(p.days) }))}</td><td>${p.got.length ? p.got.slice().sort((a, b) => a - b).map(hm).join(", ") : `<span class="msg warn">—</span>`}</td></tr>`).join("")}</tbody></table></div>
    ${P.miss.length ? `<div class="msg warn">${esc(t("miss"))}: ${P.miss.map((p) => esc(p.e.name)).join(", ")}</div>` : ""}
    ${P.skip.length ? `<div class="muted" style="font-size:12.5px">${esc(t("skip"))}: ${P.skip.map(([e, w]) => `${esc(e.name)} (${esc(w)})`).join(", ")}</div>` : ""}
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:4px;margin-top:8px">${P.slot.map((p, i) => `<div style="border:1px solid var(--line,#ddd);border-radius:6px;padding:3px 6px;font-size:12px${p ? ";background:var(--accbg,rgba(80,140,200,.12))" : ";opacity:.6"}"><b>${hm(i)}</b> ${p ? esc(p.e.name) : esc(t("free"))}</div>`).join("")}</div>
    <h4 style="margin:10px 0 4px">${esc(t("list"))}</h4><textarea class="inp" readonly style="width:100%;min-height:140px;box-sizing:border-box">${esc(list)}</textarea>`;
}
function draw() {
  const box = $("kvkBody"); if (!box) return;
  const ed = mayEdit(), c = S.cfg || {}, L = S.list;
  const untilVal = c.until ? new Date(c.until).toISOString().slice(0, 16) : "";
  box.innerHTML = `<div class="muted" style="font-size:12.5px;margin:4px 0 8px">${esc(t("intro"))}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><b>${esc(t("link"))}:</b><code style="word-break:break-all">${esc(PUB)}</code><button class="btn small" id="kvCopy">${esc(t("copy"))}</button>
      <span class="${c.live ? "" : "muted"}">● ${esc(c.live ? t("open") : t("closed"))}</span></div>
    ${ed ? `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end;margin-top:8px">
      <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="kvOpen"${c.open ? " checked" : ""}> ${esc(t("open"))}</label>
      <label>${esc(t("until"))}<br><input class="inp" type="datetime-local" id="kvUntil" value="${esc(untilVal)}"></label>
      <label>${esc(t("days"))}<br><input class="inp" id="kvDays" maxlength="40" value="${esc(c.days || "")}"></label>
      <button class="btn primary small" id="kvCfg">${esc(t("saveCfg"))}</button></div>` : ""}
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn small" id="kvReload">${esc(t("reload"))}</button><button class="btn small" id="kvZip"${L && L.some((e) => !e.v) ? "" : " disabled"}>${esc(t("zip", { n: String((L || []).filter((e) => !e.v).length) }))}</button><button class="btn small" id="kvZipAll"${L && L.length ? "" : " disabled"}>${esc(t("zipAll"))}</button>
      ${ed && OFFICER.isAdmin && OFFICER.isAdmin() ? `<button class="btn small" id="kvClear">${esc(S.clearArm ? t("clearQ") : t("clear"))}</button>` : ""}</div>
    <div class="msg" id="kvMsg">${esc(S.msg)}</div>
    ${L ? (L.length ? `<div class="muted" style="margin:6px 0">${esc(t("n", { n: L.length }))}</div><div style="overflow-x:auto"><table class="tbl"><thead><tr>${t("cols").map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${L.map(rowHtml).join("")}</tbody></table></div>` : `<p class="muted">${esc(t("none"))}</p>`) : ""}
    ${L && L.length ? `<div class="muted" style="font-size:12px;margin-top:6px">${esc(t("ptsNote"))}</div>` : ""}
    ${ed && L && L.length ? `<div class="row" style="margin-top:8px"><button class="btn small" id="kvTc">${esc(t("tcRe"))}</button></div>` : ""}
    ${ed && L && L.length ? `<details style="margin-top:10px"><summary>${esc(t("impH"))}</summary><div class="muted" style="font-size:12.5px;margin:4px 0">${esc(t("impNote"))}</div><textarea class="inp" id="kvImp" style="width:100%;min-height:90px;box-sizing:border-box"></textarea><button class="btn small" id="kvImpGo">${esc(t("imp"))}</button></details>` : ""}
    ${L && L.length ? `<h3 style="margin:14px 0 6px">${esc(t("planH"))}</h3><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center;font-size:13px">
      <button class="btn primary small" id="kvRun">${esc(t("run"))}</button></div>${planHtml()}${rankHtml()}` : ""}`;
}
/* a plain .zip (stored, no compression — JPEGs don't shrink) of every screenshot plus list.json (names / IDs / answers), made in the browser */
const CRC = (() => { const tb = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; tb[n] = c >>> 0; } return (u) => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = tb[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
function zipBlob(files) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const le = (n, b) => { const a = new Uint8Array(b); for (let i = 0; i < b; i++) a[i] = (n >>> (8 * i)) & 255; return a; };
  for (const f of files) {
    const name = enc.encode(f.name), crc = CRC(f.data), sz = f.data.length;
    const head = [le(0x04034b50, 4), le(20, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 2), le(crc, 4), le(sz, 4), le(sz, 4), le(name.length, 2), le(0, 2), name];
    parts.push(...head, f.data);
    cen.push(le(0x02014b50, 4), le(20, 2), le(20, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 2), le(crc, 4), le(sz, 4), le(sz, 4), le(name.length, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(off, 4), name);
    off += head.reduce((s, a) => s + a.length, 0) + sz;
  }
  const csz = cen.reduce((s, a) => s + a.length, 0);
  return new Blob([...parts, ...cen, le(0x06054b50, 4), le(0, 2), le(0, 2), le(files.length, 2), le(files.length, 2), le(csz, 4), le(off, 4), le(0, 2)], { type: "application/zip" });
}
const durl2bytes = (u) => { const b = atob(u.split(",")[1] || ""); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
/* by default only the people whose numbers are not in yet (Sherry 2026-12-25: the same screenshots should not be fetched again and again); someone who sends the form again
   has their numbers cleared by the Worker, so they come back into this download by themselves. all = everyone. */
async function doZip(all) {
  const L = (S.list || []).filter((e) => all || !e.v), jobs = []; L.forEach((e) => { for (let i = 0; i < (e.n || 0); i++) if ((e.up || 0) & (1 << i)) jobs.push([e, i]); });
  const files = [{ name: "list.json", data: new TextEncoder().encode(JSON.stringify(L.map((e) => ({ pid: e.pid, name: e.name, ally: e.ally === "Other" ? e.ally2 || "Other" : e.ally, b1: e.b1, g: e.g, h: e.h, n: e.n, note: e.note || "", v: e.v || null })), null, 1)) }];
  let n = 0;
  for (const [e, i] of jobs) { n++; const m = $("kvMsg"); if (m) m.textContent = t("zipping", { n, t: jobs.length });
    try { const j = await api("img", { pid: e.pid, i }); if (j.img) files.push({ name: `${e.pid}_${i + 1}.jpg`, data: durl2bytes(j.img) }); } catch (x) {} }
  const a = document.createElement("a"); a.href = URL.createObjectURL(zipBlob(files)); a.download = `kvk-signup-${new Date().toISOString().slice(0, 10)}.zip`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  S.msg = ""; draw();
}
function parseImport(txt) {
  const s = String(txt || "").trim(); if (!s) return [];
  // JSON: [{ pid, gt, c, r, t, tg, and any of the other items (l, ttg, dust, mi, wi, fh, em, ms, sm, se, sr, ta, tm) }]
  try { const j = JSON.parse(s); const arr = Array.isArray(j) ? j : j.items || []; return arr.map((x) => ({ pid: String(x.pid || x.id || ""), v: x.v || Object.fromEntries(["gt", "c", "r", "t", "tg", ...XK].map((k) => [k, x[k]])) })); } catch (e) {}
  return s.split(/\r?\n/).map((l) => l.split(/[\t,;]+|\s{2,}/).map((x) => x.trim())).filter((a) => a.length >= 6 && /\d/.test(a[0])).map((a) => ({ pid: a[0].replace(/\D/g, ""), v: { gt: a[1], c: a[2], r: a[3], t: a[4], tg: a[5] } }));
}
document.addEventListener("toggle", (ev) => { const d = ev.target; if (d && d.dataset && d.dataset.kvx) S.xOpen[d.dataset.kvx] = d.open; }, true);
document.addEventListener("click", async (ev) => {
  const b = ev.target.closest("#kvkCard button"); if (!b) return;
  const id = b.id, run = async (fn) => { try { await fn(); } catch (e) { S.msg = t("err", { e: e.message }); } draw(); };
  if (id === "kvReload") return load();
  if (id === "kvCopy") { try { await navigator.clipboard.writeText(PUB); b.textContent = t("copied"); } catch (e) {} return; }
  if (id === "kvCfg") return run(async () => { const u = $("kvUntil").value; const j = await api("cfg", { open: $("kvOpen").checked, until: u ? Date.parse(u + ":00Z") : 0, days: $("kvDays").value }); S.cfg = j.cfg; S.msg = t("saved"); });
  if (id === "kvZip") { b.disabled = true; return doZip(); }
  if (id === "kvZipAll") { b.disabled = true; return doZip(true); }
  if (id === "kvClear") { if (!S.clearArm) { S.clearArm = true; return draw(); } S.clearArm = false; return run(async () => { const j = await api("clear"); S.list = j.list; S.plan = null; }); }
  if (id === "kvTc") return void tcLoad(true);
  if (id === "kvImpGo") return run(async () => { const items = parseImport($("kvImp").value); const j = await api("vals", { items }); S.list = j.list; S.msg = t("impOk", { n: j.n }); });
  if (id === "kvRun") { S.plan = plan(); return draw(); }
  if (id === "kvDl" || id === "kvDlR") return xlsxBoth();
  if (b.dataset.kvday != null) { S.day = +b.dataset.kvday; return draw(); }
  if (b.dataset.kvsave) { const pid = b.dataset.kvsave, v = {}; document.querySelectorAll(`#kvkCard .kv-n[data-pid="${CSS.escape(pid)}"]`).forEach((x) => { v[x.dataset.k] = x.value; });
    return run(async () => { const j = await api("vals", { items: [{ pid, v }] }); S.list = j.list; S.msg = t("saved"); }); }
  if (b.dataset.kvdel) { const pid = b.dataset.kvdel; if (S.delArm !== pid) { S.delArm = pid; return draw(); } S.delArm = ""; return run(async () => { const j = await api("del", { pid }); S.list = j.list; }); }
  if (b.dataset.kvshots) { const pid = b.dataset.kvshots; if (S.shots[pid]) { delete S.shots[pid]; return draw(); }
    const e = (S.list || []).find((x) => x.pid === pid); if (!e) return;
    return run(async () => { const out = []; for (let i = 0; i < (e.n || 0); i++) if ((e.up || 0) & (1 << i)) { const j = await api("img", { pid, i }); out.push(j.img || ""); } S.shots[pid] = out; }); }
});
/* its own tab since 2026-12-27 (Sherry: "放得太下面了我好難找 直接分出一個頁面") — it was a folded card at the bottom of 📅 Events */
function applyTexts() { const a = $("kvkTab"); if (a) a.textContent = t("tab"); if ($("kv_title")) $("kv_title").textContent = t("t"); }
OFFICER_PAGES.kvk = { init() { applyTexts(); load(); }, applyTexts, setLang(l) { lang = l; applyTexts(); draw(); }, onShow() { if (S.list) load(); } };
document.addEventListener("DOMContentLoaded", () => { try { lang = (typeof OFFICER !== "undefined" && OFFICER.lang) || lang; applyTexts(); } catch (e) {} });
})();
