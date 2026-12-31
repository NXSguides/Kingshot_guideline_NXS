/* NXS officer page — ranking tab (loaded by officer-x7k2p9.html; registers OFFICER_PAGES.ranking) */
(function () {
const ROOT = document.getElementById('pg-ranking');
const DATA_URL = OFFICER.rosterUrl();   // 🏰 the alliance picked in the top bar when this page starts (a change reloads the page): its roster, its settings on this device, its plans
const T = { ko: {"fixedNote": "Milk의 순위표대로 팀을 나눠요 (확인된 사람만). 두 방식 모두 같아요.", "fixedRest": "나머지 전원", "rrN": "↻ 순위대로 번갈아", "autoN": "↺ 자동 (인원수에 맞춰)", "autoNote": "1·2·3팀은 순위대로 번갈아 (1위 → 2팀, 2위 → 1팀, 3위 → 3팀, 4위 → 2팀 …) 팀마다 정원이 찰 때까지 나눠요, 그래서 팀마다 강약이 섞여요; 4팀 = 남은 사람 (대략 하위 5분의 1). 숫자를 바꾸면 그 팀 인원이 고정, ↺ 자동으로 되돌려요.", "colSp": "부대 전투력 (추정)", "colTroops": "병종 (보·기·궁)", "colHeroes": "영웅", "colMigrant": "이주 점수", "spSrc": "근거: 이주 점수", "fbNote": "~ = 이주 점수 없음, 전투력/신비한 시련/도시 센터로 추정", "subTag": "후보", "title": "NXS 멤버 순위", "home": "홈", "weights": "① 순위 방식", "power": "총 전투력", "mystic": "신비한 시련", "spShort": "성검 군단 화면의 부대 전투력 순서예요. ~ 표시는 덜 정확해요.", "spHow": "어떻게 계산하나요", "weightNote": "성검 쟁탈 군단 화면의 부대 전투력. 연맹원 98명 전원을 MightPulse와 대조한 결과 게임의 「이전 점수(Migrant Score)」가 거의 정확히 부대 전투력 × 317이라서, 여기서는 부대 전투력 ≈ 이전 점수 ÷ 323을 씁니다 (평균 오차 1.7%, 상위 20명 전원, 상위 40명 중 39명 일치). 이전 점수가 없는 사람(~ 표시)은 2.70 × 전투력(M) + 0.5 × 신비한 시련 + 8.7 × 도시 레벨 − 296 (오차 약 6.5%). 정확한 값은 게임의 군단 화면이 기준.", "pick": "② 참가자와 순위", "all": "전체 선택", "none": "선택 해제", "paste": "신청 명단을 붙여넣어 한 번에 체크", "pasteNote": "한 줄에 이름 하나(또는 쉼표로 구분). ♛ 같은 장식과 Nexus 태그는 생략해도 되고, 대소문자는 상관없습니다. (?)는 여러 명이 일치한다는 뜻이니 직접 체크하세요.", "pasteGo": "이 플레이어들 체크", "pasteOk": "{n}명을 체크했습니다.", "pasteMiss": "찾을 수 없음: {list}", "search": "이름 검색…", "colName": "이름", "colRank": "등급", "colTc": "TC", "colActive": "마지막 접속", "rest": "나머지 전원", "events": "③ 이벤트 조 편성", "eventsNote": "위 순위(가중 점수가 높은 순)에 따라 조를 나눕니다.", "n": "{n}명", "result": "③ 순위", "copy": "📋 명단 복사…", "copied": "복사했어요!", "colScore": "부대 전투력(추정)", "scoreNote": "추정 부대 전투력, 공식은 ① 참고. ~ = 이주 점수 없음, 보조 공식이라 덜 정확. 후보도 함께 순위에 나오고 표시되지만 ③ 조 편성과 ④ 전투 배치표에는 들어가지 않아요.", "empty": "아직 체크한 사람이 없습니다.", "selected": "{n} / {t}명 선택", "subN": "(후보 {k}명 포함)", "sub": "후보", "colMain": "주전", "subHint": "왼쪽 체크＝주전, 오른쪽 체크＝후보: 후보는 순위에서 빠지고 출석 탭에 후보로 들어갑니다.", "updated": "데이터 업데이트: {t} ({ago})", "members": "멤버 {n}명", "noData": "아직 데이터가 없습니다. GitHub → Actions → “Update Roster (MightPulse)” → Run workflow를 실행한 뒤 이 페이지를 새로고침하세요.", "ago": {"now": "방금", "m": "{n}분 전", "h": "{n}시간 전", "d": "{n}일 전"}, "onlyTicked": "체크한 사람만", "topN": "상위만 사용 (조 편성·전투표)", "topNAll": "전체", "modeSp": "부대 전투력 추정 (Squad Power fit)", "modeW": "비중 (항목 직접 선택)", "wNote": "계산에 넣을 항목을 체크하고 비중을 적으세요. 합이 100%가 아니어도 자동으로 비율 환산됩니다.", "colScoreW": "점수", "scoreNoteW": "점수: 체크한 항목마다 체크된 인원 중 최고값 = 100으로 환산한 뒤 비중대로 합산. 값이 없으면 0 (? 표시). 후보도 함께 순위에 나오고 표시되지만 ③ 조 편성과 ④ 전투 배치표에는 들어가지 않아요."},
 ar: {"fixedNote": "تتبع الفرق جدول Milk حسب الترتيب (المؤكدون فقط). نفسه في الطريقتين.", "fixedRest": "كل الباقين", "rrN": "↻ بالتناوب حسب الترتيب", "autoN": "↺ تلقائي (حسب العدد)", "autoNote": "الفرق 1 و2 و3 تتناوب حسب الترتيب (الأول ← الفريق 2، الثاني ← الفريق 1، الثالث ← الفريق 3، الرابع ← الفريق 2 …) حتى يمتلئ كل فريق، فيحصل كل فريق على أقوياء وأضعف؛ الفريق 4 = الباقون (نحو الخُمس الأضعف). تغيير رقم يثبّت حجم ذلك الفريق، و↺ تلقائي يعيده.", "colSp": "قوة الفرقة (تقديري)", "colTroops": "القوات (مشاة · فرسان · رماة)", "colHeroes": "الأبطال", "colMigrant": "نقاط الهجرة", "spSrc": "الأساس: نقاط الهجرة", "fbNote": "~ = لا توجد نقاط هجرة، تقدير من القوة / الاختبارات الغامضة / مركز المدينة", "subTag": "بديل", "title": "ترتيب أعضاء NXS", "home": "الرئيسية", "weights": "① طريقة الترتيب", "power": "إجمالي القوة", "mystic": "الاختبارات الغامضة", "spShort": "مرتّب حسب قوة الفرقة في شاشة الفيلق في أرض السيف. المعلَّمون بـ ~ أقل دقة.", "spHow": "كيف يُحسب هذا", "weightNote": "قوة الفرقة في شاشة الكتيبة في مواجهة أرض السيوف. بمقارنة كل الأعضاء الـ98 مع MightPulse تبيّن أن «نقاط الهجرة» في اللعبة تساوي تقريبًا قوة الفرقة × 317، لذا نستخدم: قوة الفرقة ≈ نقاط الهجرة ÷ 323 (متوسط الخطأ 1.7%، أقوى 20 كلهم صحيحون، 39 من أقوى 40). من لا نقاط هجرة له (علامة ~) يُستخدم له 2.70 × القوة(M) + 0.5 × الاختبارات الغامضة + 8.7 × مستوى المدينة − 296 (خطأ نحو 6.5%). الرقم الحقيقي في شاشة الكتيبة داخل اللعبة.", "pick": "② المشاركون والترتيب", "all": "تحديد الكل", "none": "مسح", "paste": "الصق قائمة تسجيل لتحديدهم دفعة واحدة", "pasteNote": "اسم واحد في كل سطر (أو مفصولة بفواصل). يمكن حذف الزخارف مثل ♛ ووسم Nexus؛ حالة الأحرف لا تهم. (?) تعني أن عدة لاعبين مطابقون — حدّد الصحيح يدويًا.", "pasteGo": "حدّد هؤلاء اللاعبين", "pasteOk": "تم تحديد {n} لاعبين.", "pasteMiss": "غير موجود: {list}", "search": "ابحث عن اسم…", "colName": "الاسم", "colRank": "الرتبة", "colTc": "مركز البلدة", "colActive": "آخر ظهور", "rest": "كل الباقين", "events": "③ مجموعات الفعالية", "eventsNote": "تتبع المجموعات الترتيب أعلاه (الأعلى نقاطًا موزونة أولًا).", "n": "{n}", "result": "③ الترتيب", "copy": "📋 نسخ القائمة…", "copied": "تم النسخ!", "colScore": "قوة الفرقة (تقدير)", "scoreNote": "قوة الفرقة التقديرية، المعادلة في ①. ~ = لا توجد نقاط هجرة، معادلة احتياطية أقل دقة. البدلاء يظهرون في الترتيب مع علامة، لكن لا يدخلون مجموعات ③ ولا جدول المعركة ④.", "empty": "لم يُحدَّد أحد بعد.", "selected": "تم تحديد {n} / {t}", "subN": "(منهم {k} بدلاء)", "sub": "بديل", "colMain": "أساسي", "subHint": "المربع الأيسر = أساسي، الأيمن = بديل: البدلاء لا يدخلون الترتيب ويُستوردون كبدلاء في تبويب الحضور.", "updated": "تحديث البيانات: {t} ({ago})", "members": "{n} عضو", "noData": "لا توجد بيانات بعد. اذهب إلى GitHub ← Actions ← “Update Roster (MightPulse)” ← Run workflow، ثم أعد تحميل هذه الصفحة.", "ago": {"now": "الآن", "m": "قبل {n} دقيقة", "h": "قبل {n} ساعة", "d": "قبل {n} يوم"}, "onlyTicked": "المحددون فقط", "topN": "استخدم الأوائل فقط (المجموعات والجدول)", "topNAll": "الكل", "modeSp": "تقدير قوة الفرقة (Squad Power fit)", "modeW": "الأوزان (اختر القيم)", "wNote": "حدّد القيم التي تُحتسب وأعطِ كلًّا منها وزنًا؛ لا يلزم أن يكون المجموع 100%، تُحوَّل تلقائيًا.", "colScoreW": "النقاط", "scoreNoteW": "النقاط: كل قيمة محددة تُقاس بحيث الأعلى بين المحددين = 100، ثم تُجمع حسب الأوزان. القيمة المفقودة = 0 (علامة ?). البدلاء يظهرون في الترتيب مع علامة، لكن لا يدخلون مجموعات ③ ولا جدول المعركة ④."},
 pt: {"fixedNote": "Os times seguem a tabela da Milk pelo ranking (só confirmados). Igual nas duas opções.", "fixedRest": "todos os outros", "rrN": "↻ pelo ranking, em turnos", "autoN": "↺ Automático (pelo número de pessoas)", "autoNote": "Os Times 1, 2 e 3 se alternam pelo ranking (1º → Time 2, 2º → Time 1, 3º → Time 3, 4º → Time 2 …) até cada time ficar cheio, então cada um tem fortes e mais fracos; Time 4 = quem sobrar (mais ou menos o quinto mais fraco). Mudar um número fixa o tamanho; ↺ Automático volta.", "colSp": "Poder do esquadrão (est.)", "colTroops": "Tropas (inf · cav · arq)", "colHeroes": "Heróis", "colMigrant": "Pontuação de migração", "spSrc": "Base: pontuação de migração", "fbNote": "~ = sem pontuação de migração, estimado por Poder / Prova Mística / CC", "subTag": "res", "title": "Ranking da lista NXS", "home": "Início", "weights": "① Método de ranking", "power": "Poder total", "mystic": "Prova Mística", "spShort": "Ordenado pelo Poder do Esquadrão da tela Legião da Terra da Espada. Os marcados com ~ são menos precisos.", "spHow": "Como isso é calculado", "weightNote": "O Poder do Esquadrão da tela da Legião do Confronto entre Espadas. Comparando os 98 membros com o MightPulse, a Pontuação de Migração do jogo é quase exatamente Poder do Esquadrão × 317, então usamos SP ≈ Pontuação de Migração ÷ 323 (erro médio 1,7%, 20/20 do top 20, 39/40 do top 40). Quem não tem Pontuação de Migração (marcado ~) usa 2,70 × Poder(M) + 0,5 × Prova Mística + 8,7 × CC − 296, erro de ~6,5%. O número real está na tela da Legião no jogo.", "pick": "② Participantes e ranking", "all": "Marcar todos", "none": "Limpar", "paste": "Colar uma lista de inscritos para marcar de uma vez", "pasteNote": "Um nome por linha (ou separados por vírgula). Enfeites como ♛ e a tag Nexus podem ficar de fora; maiúsculas não importam. (?) significa que vários jogadores combinam — marque esse à mão.", "pasteGo": "Marcar esses jogadores", "pasteOk": "{n} jogadores marcados.", "pasteMiss": "Não encontrado: {list}", "search": "Buscar um nome…", "colName": "Nome", "colRank": "Cargo", "colTc": "CC", "colActive": "Último acesso", "rest": "todos os restantes", "events": "③ Grupos do evento", "eventsNote": "Os grupos seguem o ranking acima (maior pontuação ponderada primeiro).", "n": "{n}", "result": "③ Ranking", "copy": "📋 Copiar lista…", "copied": "Copiado!", "colScore": "Poder do Esquadrão (est.)", "scoreNote": "Poder do esquadrão estimado, fórmula em ①. ~ = sem pontuação de migração, fórmula reserva, menos precisa. Reservas entram no ranking marcados, mas ficam fora dos grupos ③ e da tabela de batalha ④.", "empty": "Ninguém marcado ainda.", "selected": "{n} / {t} marcados", "subN": "(incl. {k} reservas)", "sub": "res", "colMain": "titular", "subHint": "Caixa da esquerda = titular, da direita = reserva: reservas ficam fora do ranking e entram como reserva na aba Presença.", "updated": "Dados atualizados: {t} ({ago})", "members": "{n} membros", "noData": "Ainda não há dados. Vá ao GitHub → Actions → “Update Roster (MightPulse)” → Run workflow e depois recarregue esta página.", "ago": {"now": "agora mesmo", "m": "há {n} min", "h": "há {n} h", "d": "há {n} d"}, "onlyTicked": "Só os marcados", "topN": "Usar só os primeiros (grupos e tabela)", "topNAll": "todos", "modeSp": "Estimativa de Poder do Esquadrão (Squad Power fit)", "modeW": "Pesos (escolha os valores)", "wNote": "Marque os valores que contam e dê um peso a cada; não precisam somar 100%, são ajustados automaticamente.", "colScoreW": "Pontuação", "scoreNoteW": "Pontuação: cada valor marcado é escalado para que o maior entre os marcados = 100, depois combinado pelos pesos. Valor ausente = 0 (marcado ?). Reservas entram no ranking marcados, mas ficam fora dos grupos ③ e da tabela de batalha ④."},

  zh: {
    fixedNote: "照 Milk 的名次表分隊（只算確認的人），兩種排法都一樣。", fixedRest: "其他所有人",
    rrN: "↻ 依排名輪流分", autoN: "↺ 自動（依人數）", autoNote: "1、2、3 隊依排名輪流分（第 1 名 → 2 隊、第 2 名 → 1 隊、第 3 名 → 3 隊、第 4 名 → 2 隊…），分到每隊人數滿為止，每隊都有強有弱；4 隊＝剩下的人（大約最弱的五分之一）。改數字就固定那隊人數，按 ↺ 自動 回到依人數分。",
    colSp: "部隊戰力（估）", colTroops: "兵種（步·騎·弓）", colHeroes: "英雄", colMigrant: "遷城分數", spSrc: "依據：遷城分數", fbNote: "~ = 沒有遷城分數，改用戰力／秘境／主城估", subTag: "替補",
    title: "NXS 成員排序", home: "回主頁", weights: "① 排序方式", power: "總戰力", mystic: "秘境試煉",
    modeSp: "部隊戰力估算（Squad Power fit）", modeW: "占比（自己選要看哪幾項）", wNote: "勾選要算進去的項目並填占比，加起來不用剛好 100%，會自動按比例換算。", colScoreW: "分數", scoreNoteW: "分數算法：勾選的每一項各自以「這次勾選的人裡面最高的那個 = 100」換算，再依占比加總。沒有數字的人那一項以 0 計，標 ?。替補一起排序並標出來，但不放進 ③ 分組和 ④ 戰鬥表。",
    spShort: "依聖劍 Legion 畫面上的部隊戰力排。標 ~ 的人比較不準。", spHow: "這是怎麼算的", weightNote: "聖劍爭奪 Legion 畫面上的部隊戰力。用全聯盟 98 人的實際數字對過 MightPulse 的資料後發現：遊戲的「遷城分數」幾乎就是部隊戰力 × 317，所以這裡用 部隊戰力 ≈ 遷城分數 ÷ 323（平均誤差 1.7%，前 20 名全中、前 40 名中 39 個）。沒有遷城分數的人（標 ~）改用 2.70 × 總戰力(M) + 0.5 × 秘境分數 + 8.7 × 主城等級 − 296，誤差約 6.5%。正確數字以遊戲裡的 Legion 畫面為準。",
    onlyTicked: "只顯示勾選的人", topN: "只取前幾名（分組和戰鬥表用）", topNAll: "全部",
    pick: "② 勾選參戰的人和排名", all: "全選", none: "全部取消",
    paste: "貼上報名名單一次勾選", pasteNote: "一行一個名字（或用逗號分隔）。名字前後的符號和 Nexus 標記可以省略，大小寫沒關係。標 (?) 的表示有好幾個人符合，請手動勾選。",
    pasteGo: "勾選這些人", pasteOk: "已勾選 {n} 人。", pasteMiss: "找不到：{list}",
    search: "搜尋名字…", colName: "名字", colRank: "階級", colTc: "主城", colActive: "上次上線",
    rest: "剩下的人", events: "③ 活動分組", eventsNote: "依上面的排序結果（加權分數高到低）分組。", n: "{n} 人",
    result: "③ 排序結果", copy: "📋 複製名單…", copied: "已複製！", colScore: "部隊戰力（估）",
    scoreNote: "估計部隊戰力，公式見 ①。~ = 沒有遷城分數，用備用公式，比較不準。替補一起排序並標出來，但不放進 ③ 分組和 ④ 戰鬥表。",
    empty: "還沒勾選任何人。", selected: "已選 {n} / {t} 人", subN: "（含替補 {k}）", sub: "替補", colMain: "正式", subHint: "左邊勾＝正式，右邊勾＝替補：替補不進排序，出席分頁會標成替補。",
    updated: "資料更新：{t}（{ago}）", members: "{n} 名成員",
    noData: "還沒有資料。請到 GitHub → Actions → 「Update Roster (MightPulse)」→ Run workflow，跑完後重新整理這頁。",
    ago: { now: "剛剛", m: "{n} 分鐘前", h: "{n} 小時前", d: "{n} 天前" },
  },
  en: {
    fixedNote: "Teams follow Milk's table by ranking (everyone ticked except ❌). Same for both layouts.", fixedRest: "everyone else",
    rrN: "↻ by rank, in turn", autoN: "↺ Auto (by headcount)", autoNote: "Teams 1, 2 and 3 take turns by rank (#1 → Team 2, #2 → Team 1, #3 → Team 3, #4 → Team 2 …) until each team is full, so each gets strong and weaker players; Team 4 = everyone left (about the weakest fifth). Typing a number fixes that team's size; ↺ Auto goes back.",
    colSp: "Squad Power (est.)", colTroops: "Troops (inf · cav · arc)", colHeroes: "Heroes", colMigrant: "Migrant Score", spSrc: "Based on: Migrant Score", fbNote: "~ = no Migrant Score, estimated from Power / Mystic / TC", subTag: "sub",
    title: "NXS Roster Ranking", home: "Home", weights: "① Ranking method", power: "Total Power", mystic: "Mystic Trial",
    modeSp: "Squad Power fit", modeW: "Weights (pick the stats)", wNote: "Tick the stats to count and give each a weight; they don't have to add up to 100%, they're scaled to it.", colScoreW: "Score", scoreNoteW: "Score: each ticked stat is scaled so the highest among the ticked players = 100, then combined by the weights. A missing value counts as 0 (marked ?). Subs are ranked and marked, but left out of ③ groups and the ④ battle table.",
    spShort: "Sorted by the Squad Power on the Swordland Legion screen. Members marked ~ are less accurate.", spHow: "How is this worked out", weightNote: "The Squad Power shown on the Swordland Legion screens. Checking all 98 members against MightPulse showed the game's Migrant Score is almost exactly Squad Power × 317, so this uses SP ≈ Migrant Score ÷ 323 (mean error 1.7%, 20/20 of the top 20, 39/40 of the top 40). Members with no Migrant Score (marked ~) fall back to 2.70 × Power(M) + 0.5 × Mystic Trial + 8.7 × TC − 296, about 6.5% error. The in-game Legion screen is the real number.",
    onlyTicked: "Only ticked", topN: "Use only the top (groups & battle table)", topNAll: "all",
    pick: "② Participants & ranking", all: "Select all", none: "Clear",
    paste: "Paste a sign-up list to tick at once", pasteNote: "One name per line (or comma-separated). Decorations like ♛ and the Nexus tag can be left out; case doesn't matter. (?) means several players match — tick that one by hand.",
    pasteGo: "Tick these players", pasteOk: "Ticked {n} players.", pasteMiss: "Not found: {list}",
    search: "Search a name…", colName: "Name", colRank: "Rank", colTc: "TC", colActive: "Last online",
    rest: "everyone left", events: "③ Event groups", eventsNote: "Groups follow the ranking above (highest weighted score first).", n: "{n}",
    result: "③ Ranking", copy: "📋 Copy list…", copied: "Copied!", colScore: "Squad Power (est.)",
    scoreNote: "Estimated Squad Power, formula in ①. ~ = no Migrant Score, fallback formula, less accurate. Subs are ranked and marked, but left out of ③ groups and the ④ battle table.",
    empty: "Nobody ticked yet.", selected: "{n} / {t} selected", subN: "(incl. {k} subs)", sub: "sub", colMain: "main", subHint: "Left box = starter, right box = substitute: subs are not ranked and are imported as subs by the Attendance tab.",
    updated: "Data updated: {t} ({ago})", members: "{n} members",
    noData: "No data yet. Go to GitHub → Actions → “Update Roster (MightPulse)” → Run workflow, then reload this page.",
    ago: { now: "just now", m: "{n} min ago", h: "{n} h ago", d: "{n} d ago" },
  },
};
/* ---- Event presets: add a new event by copying one entry. count: null = everyone left ---- */
const tTop = (n) => n - Math.round(n / 5);   // 🔱 people in Teams A–C by default (D ≈ the weakest fifth)
const PRESETS = [
  { id: "swordland", emoji: "⚔️", name: { en: "Swordland Showdown", zh: "聖劍爭奪" }, img: "figures/SS_map.webp",   // map shown next to the groups
    groups: [
      { name: { en: "Attackers", zh: "攻擊者" }, count: 4 },
      { name: { en: "Defenders", zh: "防守者" }, count: 6 },
      { name: { en: "Joiners", zh: "加入者" }, count: null },
    ] },
  /* 🔱 Tri-Alliance Clash (三盟爭霸): its own groups, the Swordland battle table is hidden while it is open; "Copy result" adds each power */
  { id: "tri", emoji: "🔱", power: true, img: "figures/tri.webp", name: { en: "Tri-Alliance Clash", zh: "三盟爭霸", pt: "Confronto Tri-Aliança", ar: "صراع التحالف الثلاثي", ko: "삼대 연맹전" },
    /* the alliance's TAC plan (Armada, 2026-10-31 v2): Teams A, B, C take turns by rank (1 → B, 2 → A, 3 → C, 4 → B …) so each gets strong and weaker players,
       until each is full; D = everyone left. Default sizes: D ≈ the weakest fifth, the rest split B ≥ A ≥ C. Every size can be typed. */
    /* Milk's team division (2026-11-01, both layouts): rank → team; everyone after #16 (and anyone not in the table) = Team D.
       Her table had #6 in both A and C — A it is (A 5, B 6, C 5, D 4 = 20). */
    fixed: [[1, 3, 6, 8, 11], [2, 4, 7, 9, 12, 14], [5, 10, 13, 15, 16]],
    groups: [
      { name: { en: "Team 1 – Attack", zh: "1 隊 – 進攻", pt: "Time 1 – Ataque", ar: "الفريق 1 – الهجوم", ko: "1팀 – 공격" }, count: null },
      { name: { en: "Team 2 – Enemy Territory Hold", zh: "2 隊 – 守住敵方領地", pt: "Time 2 – Segurar território inimigo", ar: "الفريق 2 – السيطرة على أرض العدو", ko: "2팀 – 적 영토 유지" }, count: null },
      { name: { en: "Team 3 – Home Defence", zh: "3 隊 – 守家", pt: "Time 3 – Defesa da base", ar: "الفريق 3 – الدفاع عن الديار", ko: "3팀 – 본진 수비" }, count: null },
      { name: { en: "Team 4 – Support", zh: "4 隊 – 支援", pt: "Time 4 – Apoio", ar: "الفريق 4 – الدعم", ko: "4팀 – 지원" }, count: null },
    ] },
];
OFFICER.whoLoaded.ranking = OFFICER.who();
const W_BODY = OFFICER.wBody();   // fixed when the page starts, so the roster on screen and the plans asked for are always the same alliance
const LS = OFFICER.wKey("nxs-roster-v2");
const store = (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })();
const saveLocal = () => { try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) {} };   // this device's view settings only (not part of a shared plan)
/* "🔒 Only on this device" keeps its OWN copy (store.local), updated on every change while it is on screen. It is never taken
   from what another plan left on screen (that mixed a shared plan's list into the device list — 2026-10-30). localShown = the screen
   really shows the device list right now. */
let localShown = !store.planId;
const save = () => { try { if (!planId && localShown && !planApplying) store.local = planSnapshot(); } catch (e) {}   // (before the plan code has loaded: nothing to do)
  try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) {} histNote(); planTouched(); };

/* one language for all officer tabs (set from the main site when you enter, and by the language button on any tab) */
let lang = OFFICER.lang;
/* how the roster is sorted is one setting for both alliances on this device (Sherry 2026-12-25: nxs was not in R order while NXS was) */
const VIEW_LS = "nxs-roster-view-v1";
const view = (() => { try { return JSON.parse(localStorage.getItem(VIEW_LS)) || null; } catch (e) { return null; } })()
  || (() => { try { const m = JSON.parse(localStorage.getItem("nxs-roster-v2")) || {}; return "byRank" in m ? { byRank: m.byRank, sortKey: m.sortKey, sortDir: m.sortDir } : {}; } catch (e) { return {}; } })();   // first time: what the device already uses on NXS
const saveView = () => { try { localStorage.setItem(VIEW_LS, JSON.stringify({ byRank: store.byRank, sortKey, sortDir })); } catch (e) {} };
if ("byRank" in view) store.byRank = view.byRank;
let data = null, sortKey = view.sortKey || store.sortKey || "rank", sortDir = view.sortDir || store.sortDir || -1;
let picked = new Set(store.picked || []);
let subs = new Set(store.subs || []);   // 備取 substitutes: ticked, but on the bench (not ranked, imported as "sub" by the 📋 Attendance tab)
let rep = (store.rep && typeof store.rep === "object") ? { ...store.rep } : {};   // ✅ registration replies (see RG below)
let SAFE = new Set((store.safe || []).map(String));   // 🟡 safe players
let wPower = store.wPower ?? 40;
/* ① weights mode: which stats count and how much (old plans only had power / mystic → wPower) */
const STATS = ["power", "mystic", "tc", "migrant"];
const wtsFrom = (o, wp) => { const w = {}; if (o && typeof o === "object") for (const k of STATS) if (+o[k] > 0) w[k] = Math.min(100, Math.round(+o[k])); if (!Object.keys(w).length) { const p = wp ?? 40; if (p > 0) w.power = p; if (100 - p > 0) w.mystic = 100 - p; } return w; };
let wts = wtsFrom(store.wts, store.wPower);

const $ = (id) => ROOT.querySelector("#" + CSS.escape(id)) || document["getElementById"](id);
const tr = (k, vars = {}) => String(k.split(".").reduce((o, x) => o && o[x], T[lang]) ?? k.split(".").reduce((o, x) => o && o[x], T.en) ?? k).replace(/\{(\w+)\}/g, (m, v) => vars[v] ?? m);
const esc = OFFICER.util.esc;
const big = (n) => n == null ? "?" : n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n);
const toMs = (v) => v == null ? null : (typeof v === "number" ? (v < 1e12 ? v * 1000 : v) : Date.parse(v));
function ago(v) {
  const ms = toMs(v); if (!ms) return "?";
  const s = (Date.now() - ms) / 1000;
  if (s < 60) return tr("ago.now");
  if (s < 3600) return tr("ago.m", { n: Math.floor(s / 60) });
  if (s < 86400) return tr("ago.h", { n: Math.floor(s / 3600) });
  return tr("ago.d", { n: Math.floor(s / 86400) });
}
/* R1–R5: the number the source gives (rankN, saved since 2026-12-25) comes first — an alliance can rename its ranks (nxs did), and a label without a digit used to count as 0, so that roster was not in R order */
const rankNum = (m) => { if (m.rankN >= 1 && m.rankN <= 5) return +m.rankN; const r = String(m.rank || ""); if (/leader|r5/i.test(r)) return 5; const n = r.match(/\d/); return n ? Number(n[0]) : 0; };
const rankLabel = (m) => rankNum(m) ? "R" + rankNum(m) : (m.rank || "?");
const norm = (s) => String(s || "").trim().toLowerCase();
// name without decorations (♛, superscript "Nexus" tag, spaces, symbols) — for matching pasted names
const core = (s) => String(s || "").normalize("NFKC").toLowerCase().replace(/nexus/g, "").replace(/[^\p{L}\p{N}]/gu, "");

function applyTexts() {
  document.documentElement.lang = HTML_LANG(lang);
  ROOT.querySelectorAll("[data-t]").forEach((el) => { el.textContent = tr(el.dataset.t); });
  if (OFFICER.who() === "f") { const h = ROOT.querySelector('h1[data-t="title"]'); if (h) h.textContent = h.textContent.replace("NXS", "nxs"); }   // 🏰 the title names the alliance this page was opened for
  expWire();
  $("rk_q").placeholder = tr("search"); if ($("rk_byRankL")) $("rk_byRankL").textContent = rg("byRank"); $("rk_topN").value = topN || ""; $("rk_topN").placeholder = tr("topNAll");
  $("rk_mode").innerHTML = `<option value="sp">${esc(tr("modeSp"))}</option><option value="w">${esc(tr("modeW"))}</option>`; $("rk_mode").value = mode;
  $("rk_wRow").hidden = mode !== "w"; $("rk_spNote").hidden = mode === "w"; $("rk_wNote").hidden = mode !== "w";
  ROOT.querySelectorAll("[data-t=colScore]").forEach((el) => { el.textContent = tr(mode === "w" ? "colScoreW" : "colScore"); });
  ROOT.querySelector("[data-t=scoreNote]").textContent = tr(mode === "w" ? "scoreNoteW" : "scoreNote");
  if (data) $("rk_meta").textContent = `${data.alliance?.tag ? "[" + data.alliance.tag + "] " : ""}${tr("members", { n: data.members.length })} · ${tr("updated", { t: new Date(data.updated).toLocaleString(LOCALE(lang)), ago: ago(data.updated) })}`;
  $("rk_noData").textContent = tr("noData");
}

/* the Squad Power column is our own estimate for Swordland Showdown → shown only while the plan's event is Swordland (Sherry 2026-11-11) */
const spOn = () => { try { return !!TB && TB.ev === "swordland"; } catch (e) { return false; } };
function renderList() {
  guests();
  const q = norm($("rk_q").value), only = $("rk_onlyTicked").checked, byRank = $("rk_byRank").checked;
  // 🏆 the ranking (was its own card ③ until 2026-10-30): ticked starters numbered by score; "Sort by ranking" puts them in that order, everyone else after them
  const rk = ranking(true, true, false), pos = new Map(rk.map((m, i) => [m.id, i])), num = new Map(), scoreOf = new Map(rk.map((m) => [m.id, m.score])); { let n = 0; for (const m of rk) if (!m.isSub) num.set(m.id, ++n); }
  $("rk_thScore").hidden = mode !== "w";
  const rows = data.members
    .filter((m) => !only || picked.has(m.id))
    .filter((m) => !q || norm(m.name).includes(q) || core(m.name).includes(core(q)))
    .sort((a, b) => {
      if (byRank) return (pos.has(a.id) ? pos.get(a.id) : 1e9) - (pos.has(b.id) ? pos.get(b.id) : 1e9) || (b.power || 0) - (a.power || 0);
      if (sortKey === "rank") return sortDir * (rankNum(a) - rankNum(b)) || (b.power || 0) - (a.power || 0);
      let x = sortKey === "sp" || sortKey === "migrant" ? statOf(a, sortKey) : a[sortKey], y = sortKey === "sp" || sortKey === "migrant" ? statOf(b, sortKey) : b[sortKey];
      if (typeof x === "string" || typeof y === "string") return sortDir * String(x ?? "").localeCompare(String(y ?? ""));
      return sortDir * ((x ?? -1) - (y ?? -1));
    });
  let lastRank = null;
  $("rk_list").innerHTML = rows.map((m) => {
    let head = "";
    if (!byRank && sortKey === "rank" && rankNum(m) !== lastRank) {
      lastRank = rankNum(m);
      const grp = rows.filter((x) => rankNum(x) === lastRank);
      const on = grp.filter((x) => picked.has(x.id)).length;
      head = `<tr class="grp" data-r="${lastRank}"><td class="ck main"><input type="checkbox" tabindex="-1" ${on === grp.length ? "checked" : ""}></td><td class="ck"></td><td colspan="20"><b>${esc(rankLabel(m))}</b> <span class="muted">· ${on} / ${grp.length}</span></td></tr>`;
    }
    return head + `
    <tr class="member${btCls(m)}${picked.has(m.id) ? " on" : ""}${subs.has(m.id) ? " is-sub" : ""}${topN > 0 && num.get(m.id) > topN ? " rk-cut" : ""}" data-id="${m.id}">
      <td class="ck main"><input type="checkbox" ${picked.has(m.id) && !subs.has(m.id) ? "checked" : ""} tabindex="-1" aria-label="${esc(tr("colMain"))}"></td>
      <td class="ck"><input type="checkbox" class="ck-sub" ${subs.has(m.id) ? "checked" : ""} tabindex="-1" aria-label="${esc(tr("sub"))}"></td>
      <td class="num rk-no">${num.has(m.id) ? num.get(m.id) : ""}</td>
      <td class="name">${btBoxes(m)}${regBtns(m)}<span class="nm" data-card="${m.id}"><bdi>${esc(m.name)}</bdi></span>${m.away ? ` <small class="muted" style="white-space:nowrap">→ ${esc(m.away)}</small>` : ""}${isTank(m.id) ? ' <span class="rk-tk" title="Tank">🔥</span>' : ""}${xjOf(m.id).map((J) => ` <span class="rk-tk" title="${J.term}">${J.ic}</span>`).join("")}${missTag(m)}</td>${mode === "w" ? `<td class="num">${scoreOf.has(m.id) ? scoreOf.get(m.id).toFixed(1) : ""}</td>` : ""}
      <td>${esc(rankLabel(m))}</td>
      <td class="num">${tcText(m.tc)}</td>
      <td class="num">${big(m.power)}</td>
      <td class="num">${big(m.mystic)}</td>
      ${spOn() ? `<td class="num">${fmtStat(m, "sp")}</td>` : ""}
      <td class="num">${migrantOf(m) ? big(migrantOf(m)) : '<span class="muted">—</span>'}</td>
      <td style="white-space:nowrap">${esc(OFFICER.troopText(m))}</td>
      <td style="white-space:nowrap">${esc(OFFICER.heroText(m))}</td>
    </tr>`;
  }).join("");
  const k = [...picked].filter((id) => subs.has(id)).length;
  $("pickCount").textContent = tr("selected", { n: picked.size - goneIds().length, t: data.members.length }) + (k ? " " + tr("subN", { k }) : "");
  renderReg(); renderBt();
  ROOT.querySelectorAll("th[data-sort]").forEach((th) => {
    if (th.dataset.sort === "sp") th.hidden = !spOn();
    th.textContent = tr(th.dataset.t) + (th.dataset.sort === sortKey ? (sortDir < 0 ? " ▼" : " ▲") : "");
  });
  renderWeights();
  $("rk_thMain").textContent = tr("colMain"); $("rk_thSub").textContent = tr("sub"); $("rk_thSub").title = tr("subHint"); $("rk_thTroops").textContent = tr("colTroops"); $("rk_thHeroes").textContent = tr("colHeroes");
}


/* ✅ registration (Nia's SS & TAC Registration Tracker, 2026-10-30): each ticked person's reply — rep[id] = "y" confirmed / "n" can't come / none = no reply yet.
   Saved with the plan (a shared plan shares it). 🟡 SAFE = safe players, registered without waiting for a reply: one list for every plan (and the 📋 Attendance tab), kept on the Worker. */
const RG = {"en": {"bl": "No-show blacklist: missed {n}× (📋 Attendance)", "blS": "Blacklist", "gone": "🚪 Left the alliance ({n})", "goneNote": "Still on this plan, so the 📋 Attendance list keeps them as \"registered, then left\". × takes one off.", "miss": "No-show {n}× (📋 Attendance)", "byRank": "Sort by ranking", "note": "✅ Registration: tap ⏳ next to a ticked name to cycle ✅ confirmed → ❌ can't come → ⏳ no reply. 🟡 = safe player, registered without waiting (remembered for every plan). Replies are for reference only: everyone ticked is ranked and goes into ③ and ④, except ❌ can't come.", "count": "✅ {y} confirmed · 🟡 {s} safe, no reply · ⏳ {w} no reply · ❌ {n} can't → {r} ranked", "copyWait": "📋 Copy not-replied names", "copyReg": "📋 Copy registration list", "safeOn": "🟡 Safe player (tap to remove)", "safeOff": "Mark as safe player (registered without waiting)", "rep": "Reply: ⏳ no reply → ✅ confirmed → ❌ can't come", "copied": "Copied", "noWait": "Everyone has replied."}, "zh": {"bl": "出席黑名單：缺席 {n} 次（📋 出席）", "blS": "黑名單", "gone": "🚪 已離開聯盟（{n}）", "goneNote": "還留在這個方案裡，📋 出席名單會把他們記成「報名後離開」。按 × 移除。", "miss": "缺席 {n} 次（📋 出席）", "byRank": "依排名排序", "note": "✅ 報名確認：點勾選名字旁的 ⏳ 會循環 ✅ 確認會來 → ❌ 不能來 → ⏳ 還沒回。🟡 = 放心成員，不用等回覆就先報名（每個計畫都會記得）。回覆只當參考：有勾的人都會排名、進 ③ 分組和 ④ 分工表，只有 ❌ 不能來的不會。", "count": "✅ 確認 {y} · 🟡 放心沒回 {s} · ⏳ 沒回 {w} · ❌ 不能來 {n} → 排入 {r} 人", "copyWait": "📋 複製沒回覆的人", "copyReg": "📋 複製報名名單", "safeOn": "🟡 放心成員（點一下取消）", "safeOff": "設成放心成員（不用等回覆就報名）", "rep": "回覆：⏳ 還沒回 → ✅ 確認 → ❌ 不能來", "copied": "已複製", "noWait": "大家都回覆了。"}, "pt": {"bl": "Lista negra de faltas: faltou {n}× (📋 Presença)", "blS": "Lista negra", "gone": "🚪 Saíram da aliança ({n})", "goneNote": "Continuam neste plano, então a lista de 📋 Presença os mantém como \"inscreveu-se e saiu\". × remove.", "miss": "Faltou {n}× (📋 Presença)", "byRank": "Ordenar pelo ranking", "note": "✅ Inscrição: toque em ⏳ ao lado de um nome marcado para alternar ✅ confirmou → ❌ não pode → ⏳ sem resposta. 🟡 = jogador de confiança, inscrito sem esperar (lembrado em todos os planos). A resposta é só referência: todos os marcados entram no ranking, em ③ e ④, menos ❌ não pode.", "count": "✅ {y} confirmados · 🟡 {s} de confiança sem resposta · ⏳ {w} sem resposta · ❌ {n} não podem → {r} no ranking", "copyWait": "📋 Copiar quem não respondeu", "copyReg": "📋 Copiar lista de inscrição", "safeOn": "🟡 Jogador de confiança (toque para tirar)", "safeOff": "Marcar como de confiança (inscrito sem esperar)", "rep": "Resposta: ⏳ sem resposta → ✅ confirmou → ❌ não pode", "copied": "Copiado", "noWait": "Todos responderam."}, "ar": {"bl": "القائمة السوداء للغياب: غاب {n} مرة (📋 الحضور)", "blS": "قائمة سوداء", "gone": "🚪 غادروا التحالف ({n})", "goneNote": "ما زالوا في هذه الخطة، فتبقيهم قائمة 📋 الحضور ضمن «سجّل ثم غادر». × للإزالة.", "miss": "غاب {n} مرة (📋 الحضور)", "byRank": "الفرز حسب الترتيب", "note": "✅ التسجيل: اضغط ⏳ بجانب اسم محدد للتبديل ✅ أكّد → ❌ لا يستطيع → ⏳ لم يرد. 🟡 = لاعب موثوق يُسجَّل دون انتظار (يُتذكَّر في كل الخطط). الرد للاطلاع فقط: كل المحددين يُرتَّبون ويدخلون ③ و④، ما عدا ❌ لا يستطيع.", "count": "✅ {y} أكّدوا · 🟡 {s} موثوقون لم يردّوا · ⏳ {w} لم يردّوا · ❌ {n} لا يستطيعون ← {r} في الترتيب", "copyWait": "📋 نسخ من لم يرد", "copyReg": "📋 نسخ قائمة التسجيل", "safeOn": "🟡 لاعب موثوق (اضغط للإلغاء)", "safeOff": "تعيين كلاعب موثوق (يُسجَّل دون انتظار)", "rep": "الرد: ⏳ لم يرد ← ✅ أكّد ← ❌ لا يستطيع", "copied": "تم النسخ", "noWait": "ردّ الجميع."}, "ko": {"bl": "불참 블랙리스트: {n}번 불참 (📋 출석)", "blS": "블랙리스트", "gone": "🚪 연맹 탈퇴 ({n})", "goneNote": "이 계획에 남아 있어서 📋 출석 명단에 \"신청 후 탈퇴\"로 기록돼요. × 로 뺄 수 있어요.", "miss": "불참 {n}번 (📋 출석)", "byRank": "순위대로 정렬", "note": "✅ 등록: 체크한 이름 옆 ⏳를 누르면 ✅ 확정 → ❌ 못 옴 → ⏳ 미응답 순으로 바뀌어요. 🟡 = 믿을 수 있는 멤버, 기다리지 않고 등록 (모든 계획에서 기억돼요). 응답은 참고용이에요: 체크한 사람은 모두 순위에 들고 ③·④에 들어가요. ❌ 못 옴만 빠져요.", "count": "✅ 확정 {y} · 🟡 믿을 만한 미응답 {s} · ⏳ 미응답 {w} · ❌ 못 옴 {n} → 순위에 {r}명", "copyWait": "📋 미응답자 복사", "copyReg": "📋 등록 명단 복사", "safeOn": "🟡 믿을 수 있는 멤버 (누르면 해제)", "safeOff": "믿을 수 있는 멤버로 표시 (기다리지 않고 등록)", "rep": "응답: ⏳ 미응답 → ✅ 확정 → ❌ 못 옴", "copied": "복사됨", "noWait": "모두 답했어요."}};
const rg = (k, v = {}) => String((RG[lang] || RG.en)[k] ?? RG.en[k]).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
const isSafe = (id) => SAFE.has(String(id));
/* "confirmed" = everyone ticked who is NOT ❌ can't come (Sherry 2026-11-28: the reply is for reference only — waiting for ✅ misled people).
   Before: only ✅ or 🟡 were ranked and placed (2026-11-01). ❌ still gets no rank, no ③ group, no ④ place. */
/* 2026-12-13 (Sherry): we no longer ask who will come — the ⏳ / ✅ / ❌ replies and 🟡 safe buttons are gone. Everyone ticked is ranked and placed;
   old ❌ marks in saved plans are ignored and cleared on the next save. */
const confirmed = () => true;
/* 🚪 ticked, but no longer on the roster: kept in the plan (and on the 📋 Attendance list made from it), never ranked, grouped or placed */
let RIDS = null, GONE_N = null;
/* 🔁 People move between NXS and nxs (Sherry 2026-12-25): someone ticked on a plan stays on THAT plan's list after they change alliance —
   their row is taken from the other alliance's roster and marked "→ tag". Plans that did not tick them do not show them. Only someone who
   is in neither roster is listed as "left" above the table. */
const OTHER_TAG = OFFICER.who() === "f" ? "NXS" : "nxs", OTHER_URL = OFFICER.who() === "f" ? "data/roster-x7k2p9.json" : "data/n2-roster-x7k2p9.json";
let OTHER = null, GUEST_KEY = null;
function guests() {
  if (!data || !OTHER) return;
  if (!data._base) data = { ...data, _base: data.members };   // a copy: the roster object itself may be shared with other tabs
  const key = [data, picked, picked.size, OTHER];
  if (GUEST_KEY && key.every((x, i) => x === GUEST_KEY[i])) return;
  GUEST_KEY = key;
  const own = new Set(data._base.map((m) => String(m.id))), add = [];
  for (const id of picked) { const k = String(id); if (!own.has(k) && OTHER.has(k)) add.push({ ...OTHER.get(k), id, away: OTHER_TAG }); }
  data.members = add.length ? data._base.concat(add) : data._base; RIDS = null;
}
async function guestsLoad() {
  try { const d = await OfficerData.fetchJson(OTHER_URL); OTHER = new Map(((d && d.members) || []).map((m) => [String(m.id), m])); } catch (e) { return; }
  guests(); if (data && data.members !== data._base) { renderAll(); try { tbRender(); } catch (e) {} }
}
const inRoster = (id) => { if (!data) return true; guests(); if (!RIDS || RIDS.d !== data) RIDS = { d: data, s: new Set(data.members.map((m) => String(m.id))) }; return RIDS.s.has(String(id)); };
const goneIds = () => [...picked].filter((id) => !inRoster(id));
function goneHtml() {
  const g = goneIds(); if (!g.length) return "";
  if (!GONE_N) { GONE_N = { names: new Map(), now: new Map() }; OFFICER.gone.load().then((x) => { GONE_N = x; renderReg(); }).catch(() => {}); }
  const ed = OFFICER.can("ranking", "edit");
  return `<div class="rk-gone"><b>${esc(rg("gone", { n: g.length }))}</b> <span class="muted">${esc(rg("goneNote"))}</span><div class="chips" style="margin-top:4px">${g.map((id) => { const k = String(id), r = rep[id];
    return `<span class="chip"><bdi>${esc(GONE_N.names.get(k) || "ID " + k)}</bdi>${GONE_N.now.get(k) ? ` <small class="muted">→ ${esc(GONE_N.now.get(k))}</small>` : ""}${ed ? ` <button type="button" class="rk-gx" data-gone="${esc(k)}" aria-label="×">×</button>` : ""}</span>`; }).join("")}</div></div>`;
}
function regOf() {
  let y = 0, n = 0, s = 0, w = 0;
  for (const id of picked) { if (!inRoster(id)) continue; const r = rep[id]; if (r === "y") y++; else if (r === "n") n++; else if (isSafe(id)) s++; else w++; }
  return { y, n, s, w, r: y + s + w };
}
const regBtns = () => "";
const safeBtn = (m) => !picked.has(m.id) ? "" : `<button type="button" class="rk-rb sf${isSafe(m.id) ? " on" : ""}" data-safe="1" title="${esc(rg(isSafe(m.id) ? "safeOn" : "safeOff"))}" aria-label="${esc(rg(isSafe(m.id) ? "safeOn" : "safeOff"))}">🟡</button>`;
function renderReg() {
  const el = $("rk_reg"); if (!el || !data) return;
  const g = goneHtml(); el.hidden = !g;   // only the 🚪 left-the-alliance line now (the registration line was removed 2026-12-13)
  el.innerHTML = g;
  el.querySelectorAll("[data-gone]").forEach((b) => b.onclick = () => { for (const id of [...picked]) if (String(id) === b.dataset.gone) { picked.delete(id); subs.delete(id); delete rep[id]; } persist(); renderList(); });
}
async function setSafe(id, on) {
  if (on) SAFE.add(String(id)); else SAFE.delete(String(id));
  store.safe = [...SAFE]; save(); renderList();
  if (!loggedIn()) return;
  try { const j = await papi("safe", { id: String(id), on }); if (j.safe) { SAFE = new Set(j.safe.map(String)); store.safe = [...SAFE]; } } catch (e) {}
}
/* 🐻 BT1 / BT2 (Nia, 2026-11-05): which Bear Trap each member is in. One list for everyone (kept on the Worker, not part of a plan).
   Hidden until "🐻 BT groups" is turned on (per device), so the roster stays as it was for Swordland work. Marks: OFFICER.BT (core.js) */
const BTX = {
  en: { btn: "🐻 BT groups", note: "Tick the left box for Bear Trap 1, the right box for Bear Trap 2. Everyone sees the same marks (not part of a plan).", t1: "🐻 BT1", t2: "🐻 BT2", none: "nobody yet", copy: "📋 Copy", copied: "Copied!", k1: "BT1", k2: "BT2", both: "{n} in both" },
  zh: { btn: "🐻 BT 分組", note: "左邊的框 = 熊陷阱 1，右邊 = 熊陷阱 2。所有幹部看到的都一樣（不跟著計畫）。", t1: "🐻 BT1", t2: "🐻 BT2", none: "還沒有人", copy: "📋 複製", copied: "已複製！", k1: "BT1", k2: "BT2", both: "{n} 人兩個都勾" },
  pt: { btn: "🐻 Grupos BT", note: "Caixa da esquerda = Armadilha de Urso 1, da direita = Armadilha de Urso 2. Todos veem as mesmas marcas (não faz parte de um plano).", t1: "🐻 BT1", t2: "🐻 BT2", none: "ninguém ainda", copy: "📋 Copiar", copied: "Copiado!", k1: "BT1", k2: "BT2", both: "{n} nos dois" },
  ar: { btn: "🐻 مجموعات BT", note: "المربع الأيسر = فخ الدب 1، والأيمن = فخ الدب 2. الجميع يرى نفس العلامات (ليست جزءًا من خطة).", t1: "🐻 BT1", t2: "🐻 BT2", none: "لا أحد بعد", copy: "📋 نسخ", copied: "تم النسخ!", k1: "BT1", k2: "BT2", both: "{n} في الاثنين" },
  ko: { btn: "🐻 BT 그룹", note: "왼쪽 칸 = 곰 함정 1, 오른쪽 칸 = 곰 함정 2. 모두 같은 표시를 봐요 (계획과 별개).", t1: "🐻 BT1", t2: "🐻 BT2", none: "아직 없음", copy: "📋 복사", copied: "복사됨!", k1: "BT1", k2: "BT2", both: "{n}명은 둘 다" } };
const bx = (k, v = {}) => String((BTX[lang] || BTX.en)[k] ?? BTX.en[k]).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
let btOn = false;   // 🐻 BT groups taken off 📊 Roster (Sherry, 2026-11-11) — BT1 / BT2 are ticked in 🚚 Move only
//   // the marks themselves: OFFICER.BT (core.js), shared with 🐝 Hive
const btHas = (id, k) => OFFICER.BT.has(id, k);
const btBoxes = (m) => !btOn ? "" : `<span class="rk-btk"><input type="checkbox" class="b1" data-bt="1" aria-label="BT1" title="BT1"${btHas(m.id, "1") ? " checked" : ""}><input type="checkbox" class="b2" data-bt="2" aria-label="BT2" title="BT2"${btHas(m.id, "2") ? " checked" : ""}></span>`;
const btCls = (m) => !btOn ? "" : btHas(m.id, "1") && btHas(m.id, "2") ? " bt-12" : btHas(m.id, "1") ? " bt-1" : btHas(m.id, "2") ? " bt-2" : "";
function btNames(k) { return ((data && data.members) || []).filter((m) => btHas(m.id, k)).sort((a, b) => (b.power || 0) - (a.power || 0)).map((m) => m.name); }
function renderBt() {
  const b = $("rk_btBtn"); if (b) { b.textContent = bx("btn"); b.classList.toggle("on", btOn); b.setAttribute("aria-pressed", btOn ? "true" : "false"); }
  const el = $("rk_bt"); if (!el) return; el.hidden = !btOn; if (!btOn) { el.innerHTML = ""; return; }
  const one = (k) => { const L = btNames(k); return `<div class="rk-btl b${k}"><div class="row" style="align-items:center;gap:6px;justify-content:space-between"><b>${esc(bx("t" + k))} (${L.length})</b><button type="button" class="btn small" data-btcopy="${k}">${esc(bx("copy"))}</button></div><div class="rk-btn">${L.length ? L.map((x) => `<bdi>${esc(x)}</bdi>`).join(" · ") : `<span class="muted"><bdi>${esc(bx("none"))}</bdi></span>`}</div></div>`; };
  const both = ((data && data.members) || []).filter((m) => btHas(m.id, "1") && btHas(m.id, "2")).length;
  el.innerHTML = `<div class="muted" style="font-size:12.5px;margin-bottom:6px">${esc(bx("note"))}</div><div class="rk-btg">${one("1")}${one("2")}</div>${both ? `<div class="muted" style="font-size:12.5px;margin-top:4px">⚠️ ${esc(bx("both", { n: both }))}</div>` : ""}`;
  el.querySelectorAll("[data-btcopy]").forEach((x) => x.onclick = async () => { const k = x.dataset.btcopy, L = btNames(k), text = `${bx("t" + k)} (${L.length})\n` + L.join("\n");
    try { await navigator.clipboard.writeText(text); } catch (e) { const ta = document.createElement("textarea"); ta.value = text; el.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    x.textContent = bx("copied"); setTimeout(() => { x.textContent = bx("copy"); }, 1500); });
}
async function setBt(id, k, on) { await OFFICER.BT.set(id, k, on); }
window.addEventListener("nxs-bt", () => { if (data && $("rk_list")) renderList(); });
/* TC column: MightPulse gives the Town Center level; 35 = TG1, 40 = TG2 … (5 steps per TG level) */
const tcText = OFFICER.tcText;
const SP_FIT = OFFICER.SP_FIT, migrantOf = OFFICER.migrantOf, squadPower = OFFICER.squadPower, spIsFallback = OFFICER.spIsFallback;   // formula: core.js
const statOf = (m, k) => k === "migrant" ? (migrantOf(m) || null) : k === "sp" ? squadPower(m) : m[k];
const statLabel = (k) => tr({ power: "power", mystic: "mystic", tc: "colTc", migrant: "colMigrant", sp: "colSp" }[k]);
const fmtStat = (m, k) => { const v = statOf(m, k); if (v == null || v === 0 && k !== "tc") return '<span class="warn">?</span>'; return k === "tc" ? String(v) : k === "sp" ? (spIsFallback(m) ? "~" : "") + Math.round(v) : big(v); };
let topN = store.topN || 0;   // ③ show only the first N of the ranking (0 = all)
let mode = store.mode || "sp";   // "sp" = Squad Power fit · "w" = the old power/mystic weights (still there to compare)
/* all = ignore "show top N"; withSubs = also the substitutes (shown in ③, marked) — ③ groups and ④ table use starters only */
function ranking(all, withSubs, anyReply) {   // 🔥 Tanks stay in the ranking and on their buildings: Tank is an extra job on top of their place (Armada 2026-12-13)
    // anyReply: also ⏳ / ❌ (only 📋 Copy list uses it — "not replied yet" must list them)
  guests();
  const everyone = data.members.filter((m) => picked.has(m.id)), sel = everyone.filter((m) => (withSubs || !subs.has(m.id)) && (anyReply || confirmed(m.id)));   // everyone ticked but ❌ is ranked and placed (Sherry 2026-11-28)
  const ks = Object.keys(wts).filter((k) => wts[k] > 0), tot = ks.reduce((a, k) => a + wts[k], 0) || 1;
  // the top of each stat = 100, counted over starters AND subs, so the scores in ③ and ③ are the same numbers
  const max = Object.fromEntries(ks.map((k) => [k, Math.max(1, ...everyone.map((m) => +statOf(m, k) || 0))]));
  const score = (m) => mode === "w" ? 100 * ks.reduce((a, k) => a + wts[k] / tot * (+statOf(m, k) || 0) / max[k], 0) : squadPower(m);
  const r = sel.map((m) => ({ ...m, score: score(m), isSub: subs.has(m.id), isTank: isTank(m.id) })).sort((a, b) => b.score - a.score);
  return !all && topN > 0 ? r.slice(0, topN) : r;
}

function renderResult() {   // ③ groups and ④ table follow the ranking; the ranking itself is the ② list now
  setTimeout(renderPresets, 0);
  setTimeout(() => { if (typeof tbRender === "function") tbRender(); }, 0);
  if (data) renderList();
}

let activePreset = null;
// group sizes the user typed, remembered per event (falls back to the preset's default)
/* a group size is a number, null (= everyone left) or a function of how many starters are ticked (🔱: a quarter each for A–C) */
function groupCount(pr, gi) {
  const v = store.counts?.[pr.id]?.[gi], c = pr.groups[gi].count;
  return v != null ? v : typeof c === "function" ? c(data ? ranking(true).length : 0) : c;
}
function presetGroups(pr) {
  const r = ranking(true); let i = 0;
  if (pr.fixed) {   // 🔱 rank → team from the table; the last group = everyone else
    const last = pr.groups.length - 1, lists = pr.groups.map(() => []);
    r.forEach((m, i) => { const gi = pr.fixed.findIndex((l) => l.includes(i + 1)); lists[gi < 0 ? last : gi].push(m); });
    const rk = new Map(r.map((m, i) => [String(m.id), i]));
    togApply(lists.map((arr, gi) => ({ g: gi, k: "t", arr })), (id) => rk.has(String(id)) ? rk.get(String(id)) : 999);
    lists.forEach((l) => l.sort((x, y) => rk.get(String(x.id)) - rk.get(String(y.id))));
    return pr.groups.map((g, gi) => ({ g, list: lists[gi] }));
  }
  if (pr.rr) {   // 🔱: the teams in pr.rr take turns by rank until each is full (its size); the last group = everyone left
    const last = pr.groups.length - 1, cap = pr.rr.map((gi) => Math.max(0, groupCount(pr, gi) || 0)), lists = pr.groups.map(() => []);
    let k = 0, j = 0;
    for (; k < r.length && cap.some((c, x) => lists[pr.rr[x]].length < c); k++) {
      while (lists[pr.rr[j % pr.rr.length]].length >= cap[j % pr.rr.length]) j++;
      lists[pr.rr[j % pr.rr.length]].push(r[k]); j++;
    }
    lists[last] = r.slice(k);
    const rk = new Map(r.map((m, i) => [String(m.id), i]));
    togApply(lists.map((arr, gi) => ({ g: gi, k: "t", arr })), (id) => rk.has(String(id)) ? rk.get(String(id)) : 999);   // 🔗 keep-together lists end up in one team
    lists.forEach((l) => l.sort((x, y) => rk.get(String(x.id)) - rk.get(String(y.id))));
    return pr.groups.map((g, gi) => ({ g, list: lists[gi] }));
  }
  return pr.groups.map((g, gi) => {
    const c = g.count == null ? null : groupCount(pr, gi);
    const take = c == null ? r.slice(i) : r.slice(i, i + c); i += take.length; return { g, list: take };
  });
}
function renderCounts() {
  const pr = PRESETS.find((x) => x.id === activePreset);
  if (!pr) { $("presetCounts").innerHTML = ""; return; }
  if (pr.fixed) { $("presetCounts").innerHTML = `<div class="muted" style="font-size:12.5px;width:100%">${esc(tr("fixedNote"))}<br>${pr.groups.map((g, gi) => `<b>${esc(g.name[lang] || ptOf(g.name.en))}</b>: ${pr.fixed[gi] ? pr.fixed[gi].map((n) => "#" + n).join(", ") : esc(tr("fixedRest"))}`).join(" · ")}</div>`; return; }
  $("presetCounts").innerHTML = pr.groups.map((g, gi) => g.count == null
    ? `<span class="muted">${esc(g.name[lang] || ptOf(g.name.en))}: ${tr("rest")}</span>`
    : `<label class="w">${esc(g.name[lang] || ptOf(g.name.en))}<input type="number" min="0" max="99" step="1" data-gi="${gi}" value="${groupCount(pr, gi)}"></label>`).join("")
    + (pr.groups.some((g) => typeof g.count === "function") ? ` <button type="button" class="btn small" id="presetAuto"${store.counts && store.counts[pr.id] && Object.keys(store.counts[pr.id]).length ? "" : " disabled"}>${esc(tr("autoN"))}</button><div class="muted" style="font-size:12.5px;width:100%">${esc(tr("autoNote"))}</div>` : "");
  if ($("presetAuto")) $("presetAuto").onclick = () => { if (store.counts) delete store.counts[pr.id]; save(); renderPresets(); };
}
function renderPresets() {
  if (TB && TB_EV[TB.ev]) activePreset = TB.ev;   // the plan's event decides ③
  planEvBar();
  $("presetBtns").innerHTML = PRESETS.map((pr) =>
    `<button class="btn${activePreset === pr.id ? " on" : ""}" data-p="${pr.id}">${pr.emoji} ${esc(pr.name[lang] || ptOf(pr.name.en))}</button>`).join("");
  const pr = PRESETS.find((x) => x.id === activePreset);
  $("presetCopy").hidden = !pr;
  if (typeof tbFollow === "function") tbFollow(pr);   // ④ follows the event picked here (an empty table switches by itself)
  if (!document.activeElement || !document.activeElement.closest("#presetCounts")) renderCounts();
  if (!pr) { $("presetOut").innerHTML = ""; return; }
  /* 🔱 TAC: one map for both versions since 2026-11-28 (Sherry: "直接用這個就好") — the labelled A / B / C map from cafe.naver.com/kingshot1, watermark kept.
     The older maps (figures/tri-v1.webp, figures/tri.webp, figures/tri-v3.webp) stay in the repo; tri-v4 (2026-12-26, from Sherry) is the same map without the watermark and the bear. */
  const img = pr.id === "tri" ? "figures/tri-v4.webp" : pr.img;
  const pic = pr.id === "tri" ? tacPic() : pr.id === "swordland" ? `<div class="grp-img" style="position:static"><a href="${img}" target="_blank" rel="noopener"><img src="${img}" alt="${esc(pr.name[lang] || pr.name.en)}" loading="lazy"></a><div id="ssRes"></div></div>`   // ⚔️ battle results under the map
    : img ? `<a class="grp-img" href="${img}" target="_blank" rel="noopener"><img src="${img}" alt="${esc(pr.name[lang] || pr.name.en)}" loading="lazy"></a>` : "";
  if (!picked.size) { $("presetOut").innerHTML = `<p class="empty">${tr("empty")}</p>` + pic; if (pr.id === "tri") tacDraw(); if (pr.id === "swordland") srDraw(); return; }
  $("presetOut").innerHTML = `<div class="grp-wrap"><div class="grp-out">` + presetGroups(pr).map(({ g, list }) => `
    <h3>${esc(g.name[lang] || ptOf(g.name.en))} <span class="muted">(${tr("n", { n: list.length })})</span></h3>
    ${list.length ? `<ol>${list.map((m) => `<li><bdi>${esc(m.name)}</bdi> <span class="muted">· ${m.score.toFixed(mode === "w" ? 1 : 0)}</span></li>`).join("")}</ol>` : `<div class="muted">—</div>`}`).join("") + `</div>${pic}</div>`;
  if (pr.id === "tri") tacDraw();
  if (pr.id === "swordland") srDraw();
}
/* 🔱 TAC corner labels (2026-11-28, ELR via Sherry: "people don't know their directions"): officers pick our corner from the game's
   Tri-Alliance Clash screen and the map gets US on our corner and CLOCKWISE / COUNTER-CLOCKWISE on the two enemies, black & white
   (the corner colours never change: blue top left, red top right, purple bottom). Kept with the plan (TB.side), so a shared plan shares it. */
const TAC_SPOT = { tl: [300, 90], tr: [1600, 85], b: [370, 1255] };   // label centres on figures/tri-v4.webp (1800 px wide)
const TAC_CCW = { b: "tr", tr: "tl", tl: "b" }, TAC_CW = { b: "tl", tl: "tr", tr: "b" };   // counter-clockwise on this map: bottom, top right, top left
const TAC_T = {
  en: { side: "Our corner this time (see the game's Tri-Alliance Clash screen):", tl: "Blue · top left", tr: "Red · top right", b: "Purple · bottom", none: "Not set", dl: "⬇️ Download map", push: "📢 Put this map in the published announcement" },
  zh: { side: "這次我們在哪一角（看遊戲裡三盟爭霸的畫面）：", tl: "藍 · 左上", tr: "紅 · 右上", b: "紫 · 下面", none: "不標", dl: "⬇️ 下載地圖", push: "📢 把這張地圖換到已發布的公告" },
  pt: { side: "Nosso canto desta vez (veja a tela do Confronto Tri-Aliança no jogo):", tl: "Azul · em cima à esquerda", tr: "Vermelho · em cima à direita", b: "Roxo · embaixo", none: "Sem marcar", dl: "⬇️ Baixar mapa", push: "📢 Colocar este mapa no anúncio publicado" },
  ar: { side: "زاويتنا هذه المرة (انظر شاشة صراع التحالف الثلاثي في اللعبة):", tl: "أزرق · أعلى اليسار", tr: "أحمر · أعلى اليمين", b: "بنفسجي · الأسفل", none: "بدون", dl: "⬇️ تنزيل الخريطة", push: "📢 ضع هذه الخريطة في الإعلان المنشور" },
  ko: { side: "이번 우리 위치 (게임의 삼대 연맹전 화면 참고):", tl: "파랑 · 왼쪽 위", tr: "빨강 · 오른쪽 위", b: "보라 · 아래", none: "표시 안 함", dl: "⬇️ 지도 받기", push: "📢 이 지도를 올라간 공지에 넣기" },
};
const tacT = (k) => (TAC_T[lang] || TAC_T.en)[k];
function tacPic() {
  const side = TAC_SPOT[TB.side] ? TB.side : "";
  const btn = (k) => `<button type="button" class="btn small${side === k ? " on" : ""}" data-tacside="${k}">${esc(tacT(k || "none"))}</button>`;
  return `<div class="grp-img" id="rk_tacMap"><div class="row" id="rk_tacSide" style="gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px"><span class="muted" style="font-size:12.5px">${esc(tacT("side"))}</span>${["tl", "tr", "b", ""].map(btn).join("")}</div>`
    + `<canvas style="display:block;width:100%;height:auto;border-radius:10px;border:1px solid var(--rule)"></canvas>`
    + `<button type="button" class="btn small" data-tacdl="1" style="margin-top:6px">${esc(tacT("dl"))}</button> <button type="button" class="btn small" data-tacpush="1" style="margin-top:6px">${esc(tacT("push"))}</button></div>`;
}
let tacImg = null;
function tacPill(x, cx, cy, lines, fill, ink, fs) {
  x.font = `800 ${fs}px Arial, Helvetica, sans-serif`;
  const w = Math.max(...lines.map((t) => x.measureText(t).width)) + fs * 1.3, lh = fs * 1.08, h = lines.length * lh + fs * 0.7, X = cx - w / 2, Y = cy - h / 2;
  const box = (a, b, c, d, r) => { x.beginPath(); if (x.roundRect) x.roundRect(a, b, c, d, r); else x.rect(a, b, c, d); };
  x.save(); x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 18; x.shadowOffsetY = 6; box(X, Y, w, h, 20); x.fillStyle = fill; x.fill(); x.restore();
  x.lineWidth = 6; x.strokeStyle = ink; box(X + 3, Y + 3, w - 6, h - 6, 17); x.stroke();
  x.fillStyle = ink; x.textAlign = "center"; x.textBaseline = "middle";
  lines.forEach((t, i) => x.fillText(t, cx, cy + (i - (lines.length - 1) / 2) * lh + 2));
}
function tacPaint(c) {
    c.width = tacImg.naturalWidth; c.height = tacImg.naturalHeight;
    const x = c.getContext("2d"), us = TB.side; x.drawImage(tacImg, 0, 0);
    if (!TAC_SPOT[us]) return;
    tacPill(x, ...TAC_SPOT[us], ["US"], "#111111", "#ffffff", 64);
    tacPill(x, ...TAC_SPOT[TAC_CCW[us]], ["\u21BA COUNTER-", "CLOCKWISE"], "#ffffff", "#111111", 44);
    tacPill(x, ...TAC_SPOT[TAC_CW[us]], ["\u21BB CLOCKWISE"], "#ffffff", "#111111", 44);
}
const tacReady = () => new Promise((ok, no) => {
  if (!tacImg) { tacImg = new Image(); tacImg.src = "figures/tri-v4.webp"; }
  if (tacImg.complete && tacImg.naturalWidth) return ok();
  tacImg.addEventListener("load", ok, { once: true }); tacImg.addEventListener("error", no, { once: true });
});
function tacDraw() {
  if (!document.querySelector("#rk_tacMap canvas")) return;
  tacReady().then(() => { const c = document.querySelector("#rk_tacMap canvas"); if (c) tacPaint(c); }).catch(() => {});   // the canvas on screen now (a re-render may have replaced it)
}
/* the map for 📢 Post: with our corner set, the labelled picture (uploaded with the announcement); without, the plain map already on the site */
async function tacPostMap() {
  if (!TAC_SPOT[TB.side]) return "figures/tri-v4.webp";
  try { await tacReady(); const c = document.createElement("canvas"); tacPaint(c); return c.toDataURL("image/jpeg", 0.88); } catch (e) { return "figures/tri-v4.webp"; }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("#rk_tacMap [data-tacside], #rk_tacMap [data-tacdl], #rk_tacMap [data-tacpush]"); if (!b) return;
  // 📢 only the map of an announcement that is already up (Sherry 2026-12-26): the picture goes to 📢 Post, which has the upload and the list
  if (b.dataset.tacpush) { tacPostMap().then((map) => { try { sessionStorage.setItem("nxs-carry-mapswap", map); } catch (err) {} location.hash = "#post"; }); return; }
  if (b.dataset.tacdl) {
    const c = document.querySelector("#rk_tacMap canvas"); if (!c || !c.width) return;
    const a = document.createElement("a"); a.download = `tac-map${TB.side ? "-" + TB.side : ""}.png`; a.href = c.toDataURL("image/png"); document.body.appendChild(a); a.click(); a.remove(); return;
  }
  TB.side = b.dataset.tacside || ""; tbSave(); renderPresets();
});
function renderAll() { applyTexts(); renderResult(); }
function persist() { for (const k of Object.keys(rep)) delete rep[k]; store.rep = {}; store.wts = wts; store.picked = [...picked]; store.subs = [...picked].filter((id) => subs.has(id)); store.wPower = wPower; store.topN = topN; store.mode = mode; store.sortKey = sortKey; store.sortDir = sortDir; store.lang = lang; save(); }

function renderWeights() {
  if (!$("rk_wRow") || (document.activeElement && document.activeElement.closest && document.activeElement.closest("#rk_wRow"))) return;
  $("rk_wRow").innerHTML = STATS.map((k) => `<label class="w"><input type="checkbox" data-wk="${k}" ${wts[k] > 0 ? "checked" : ""}> ${esc(statLabel(k))}<input type="number" data-wv="${k}" min="0" max="100" step="5" value="${wts[k] > 0 ? wts[k] : ""}" ${wts[k] > 0 ? "" : "disabled"} style="width:62px"> %</label>`).join("");
}
function setWeights(w) {
  wts = wtsFrom(w);
  wPower = Math.round((wts.power || 0) / (Object.values(wts).reduce((a, b) => a + b, 0) || 1) * 100);   // kept for older copies of the page
  renderWeights(); persist(); renderResult();
}

/* ⬇️ Export member data (admins only; Sherry 2026-11-28): one JSON file with everything the stats source gives for NXS and nxs,
   saved to THIS device only — it is for working out rally strength outside the site (fit against the Bear screenshots).
   Nothing is uploaded. Last-login / online fields are dropped (we do not keep those anywhere). */
const EXP = { en: { btn: "⬇️ Export member data", ok: "Saved {n} members to this device.", err: "Could not read the member data." },
  zh: { btn: "⬇️ 匯出成員資料", ok: "已把 {n} 位成員存到這台裝置。", err: "讀不到成員資料。" },
  pt: { btn: "⬇️ Exportar dados dos membros", ok: "{n} membros salvos neste aparelho.", err: "Não foi possível ler os dados dos membros." },
  ar: { btn: "⬇️ تصدير بيانات الأعضاء", ok: "تم حفظ {n} عضوًا على هذا الجهاز.", err: "تعذرت قراءة بيانات الأعضاء." },
  ko: { btn: "⬇️ 연맹원 데이터 내보내기", ok: "연맹원 {n}명을 이 기기에 저장했어요.", err: "연맹원 데이터를 읽지 못했어요." } };
const ex = (k) => (EXP[lang] || EXP.en)[k];
function expClean(v) {
  if (Array.isArray(v)) return v.map(expClean);
  if (v && typeof v === "object") { const o = {}; for (const [k, x] of Object.entries(v)) if (!/last_?(login|online|active|seen)|online|is_?active/i.test(k)) o[k] = expClean(x); return o; }
  return v;
}
async function expRun() {
  const msg = $("rk_expMsg"); msg.textContent = "…";
  try {
    const out = { made: new Date().toISOString(), alliances: {} }; let n = 0;
    for (const [tag, url] of [["NXS", "data/roster-x7k2p9.json"], ["nxs", "data/n2-roster-x7k2p9.json"]]) {
      let d = null; try { d = await OfficerData.fetchJson(url); } catch (e) {}
      if (!d || !d.members) continue;
      out.alliances[tag] = expClean({ ...d, members: d.members }); n += d.members.length;
    }
    if (!n) throw 0;
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: "application/json" }));
    a.download = `nxs-members-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    msg.textContent = ex("ok").replace("{n}", n);
  } catch (e) { msg.textContent = ex("err"); }
}
function expWire() { const b = $("rk_exp"); if (!b) return; b.hidden = !(OFFICER.isAdmin && OFFICER.isAdmin()); b.textContent = ex("btn"); b.onclick = expRun; }
async function init() {
  applyTexts();
  try {
    // the copy remembered in this tab shows at once; a newer one replaces it when it arrives
    data = await OfficerData.fetchJsonFast(DATA_URL, (d) => { data = d; renderAll(); });
    if (!data) throw 0;
  } catch (e) { $("rk_noData").hidden = false; return; }
  // 🚪 picks of players who left the alliance are NOT dropped any more (Sherry 2026-11-17: someone who registers and then leaves must stay
  // visible) — they are listed above the table (goneIds below) until an officer removes them
  $("rk_app").hidden = false;
  setWeights(wts);
  renderAll(); histReset();
  plansInit(); missLoad(); guestsLoad();
}
/* ❗ no-shows from the 📋 Attendance tab (Sherry 2026-11-15): every list's starters who didn't show up (excused and subs not counted, the same rule as
   that tab), over all events; a list nobody has been ticked on yet isn't counted */
let MISS = new Map();
async function missLoad() {
  try {
    const r = await fetch(AUTH_API + "/attend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), ...W_BODY, op: "list" }), cache: "no-store" });
    const j = await r.json(); if (!j || !j.ok) return;
    const m = new Map();
    if (OFFICER.attMisses) { for (const [id, r] of OFFICER.attMisses(j.events || [])) m.set(id, r.n); }   // same count as 📋 Attendance: one per battle day (Legion 1 + 2), all events
    else for (const e of j.events || []) { const sl = (e.slots || [])[0]; if (!sl) continue;
      const pres = new Set((sl.present || []).map(String)), ex = new Set((sl.excused || []).map(String)); if (!pres.size && !ex.size) continue;
      for (const c of sl.confirmed || []) { if (c.sub) continue; if (e.reg && !(c.rep === "y" || (c.safe && c.rep !== "n"))) continue;
        const id = String(c.id); if (!ex.has(id) && !pres.has(id)) m.set(id, (m.get(id) || 0) + 1); } }
    MISS = m; renderList();
  } catch (e) {}
}
const missTag = (m) => { const n = MISS.get(String(m.id)); return !n ? "" : n >= 2 ? `<span class="rk-miss m3" title="${esc(rg("bl", { n }))}">🚫 ${esc(rg("blS"))} X${n}</span>` : `<span class="rk-miss m1" title="${esc(rg("miss", { n }))}">X${n}</span>`; };   // 🚫 2+ no-shows = no-show blacklist (Sherry 2026-12-08)

function setLang(l) { lang = l; persist(); if (data) { renderAll(); try { planRenderBar(); } catch (e) {} } else applyTexts(); };   // 📋 the plan card too (Sherry 2026-11-17: it stayed in the old language)
$("rk_q").oninput = renderList;
$("rk_onlyTicked").onchange = renderList;
$("rk_byRank").checked = store.byRank !== false;   // the ranking is the default view (it replaced the ③ card)
$("rk_byRank").onchange = (e) => { store.byRank = e.target.checked; saveLocal(); saveView(); renderList(); };
$("rk_wRow").addEventListener("change", (e) => {
  const k = e.target.dataset.wk; if (!k) return;
  const w = { ...wts }; if (e.target.checked) w[k] = w[k] || 20; else delete w[k];
  if (!Object.keys(w).length) { e.target.checked = true; return; }   // at least one stat
  setWeights(w);
});
$("rk_wRow").addEventListener("input", (e) => { const k = e.target.dataset.wv; if (!k) return; const v = Math.max(0, Math.min(100, Math.round(+e.target.value || 0))); if (!v) return; wts = { ...wts, [k]: v }; wPower = wts.power || 0; persist(); renderResult(); });
$("rk_mode").onchange = (e) => { mode = e.target.value; persist(); applyTexts(); renderResult(); };
$("rk_topN").oninput = (e) => { topN = Math.max(0, Math.round(Number(e.target.value) || 0)); persist(); renderResult(); };
$("rk_list").onclick = (e) => {
  const g = e.target.closest("tr.grp");
  if (g) {
    const r = Number(g.dataset.r), q = norm($("rk_q").value);
    const grp = data.members.filter((m) => rankNum(m) === r && (!q || norm(m.name).includes(q)));
    const all = grp.every((m) => picked.has(m.id));
    grp.forEach((m) => all ? picked.delete(m.id) : picked.add(m.id));
    persist(); renderResult(); return;
  }
  const row = e.target.closest("tr.member"); if (!row) return;
  const id = Number(row.dataset.id) || row.dataset.id;
  if (e.target.closest("[data-rep]")) { const r = rep[id]; if (!r) rep[id] = "y"; else if (r === "y") rep[id] = "n"; else delete rep[id]; persist(); renderList(); return; }   // ⏳ → ✅ → ❌ → ⏳
  if (e.target.closest("[data-safe]")) { setSafe(id, !isSafe(id)); return; }
  { const b = e.target.closest("[data-bt]"); if (b) { setBt(id, b.dataset.bt, !btHas(id, b.dataset.bt)); return; } }
  if (e.target.closest(".rk-btk")) return;
  if (e.target.closest("td.ck:not(.main)")) {   // right box = 替補 substitute: ticked, but on the bench
    if (subs.has(id)) { subs.delete(id); picked.delete(id); } else { subs.add(id); picked.add(id); }
  } else if (picked.has(id) && !subs.has(id)) { picked.delete(id); }   // left box / the row = starter
  else { picked.add(id); subs.delete(id); }
  persist(); renderResult();
};
if ($("rk_btBtn")) $("rk_btBtn").onclick = () => { btOn = !btOn; store.btOn = btOn; saveLocal(); renderList(); };
$("allBtn").onclick = () => { data.members.forEach((m) => picked.add(m.id)); persist(); renderResult(); };
$("noneBtn").onclick = () => { picked.clear(); subs.clear(); persist(); renderResult(); };
ROOT.querySelectorAll("th[data-sort]").forEach((th) => th.onclick = () => {
  const k = th.dataset.sort;
  if (sortKey === k) sortDir = -sortDir; else { sortKey = k; sortDir = k === "name" ? 1 : -1; }
  $("rk_byRank").checked = false; store.byRank = false; saveLocal(); saveView();
  persist(); renderList();
});
$("pasteBtn").onclick = () => {
  const names = $("pasteBox").value.split(/[\n,，]+/).map((s) => s.replace(/^[\s\-•*\d.)]+/, "").trim()).filter(Boolean);
  const miss = []; let n = 0;
  names.forEach((nm) => {
    const c = core(nm);
    let hit = data.members.filter((m) => core(m.name) === c);
    if (!hit.length && c.length >= 3) hit = data.members.filter((m) => core(m.name).includes(c));
    if (hit.length === 1) { picked.add(hit[0].id); n++; } else miss.push(nm + (hit.length > 1 ? " (?)" : ""));
  });
  $("pasteMsg").innerHTML = esc(tr("pasteOk", { n })) + (miss.length ? `<br><span class="warn">${esc(tr("pasteMiss", { list: miss.join(", ") }))}</span>` : "");
  persist(); renderResult();
};
/* 📋 Copy list: pick who, which columns and the format (text / table for Sheets / aligned Discord table). Choices remembered on this device. */
const CP = {"zh": {"title": "📋 複製名單", "who": "要複製誰", "whoAll": "勾選的人（照排名）", "whoTop": "只有前 {n} 名", "whoReg": "會排入的人（沒有 ❌）", "whoWait": "還沒回覆的人", "withSubs": "包含替補", "fields": "要複製的資訊", "fNo": "名次", "fRep": "回覆", "fmt": "格式", "fmtText": "文字（一行一人）", "fmtTsv": "表格（貼到 Google 試算表 / Excel）", "fmtDiscord": "Discord 表格（對齊）", "preview": "預覽", "copy": "複製", "copied": "已複製！", "close": "關閉", "none": "沒有符合的人。"}, "en": {"title": "📋 Copy list", "who": "Who", "whoAll": "Ticked people (in ranking order)", "whoTop": "Only the top {n}", "whoReg": "Everyone ranked (no ❌)", "whoWait": "Not replied yet", "withSubs": "Include subs", "fields": "What to copy", "fNo": "Place", "fRep": "Reply", "fmt": "Format", "fmtText": "Text (one person per line)", "fmtTsv": "Table (paste into Google Sheets / Excel)", "fmtDiscord": "Discord table (aligned)", "preview": "Preview", "copy": "Copy", "copied": "Copied!", "close": "Close", "none": "Nobody matches."}, "pt": {"title": "📋 Copiar lista", "who": "Quem", "whoAll": "Marcados (na ordem do ranking)", "whoTop": "Só os {n} primeiros", "whoReg": "Todos no ranking (sem ❌)", "whoWait": "Ainda sem resposta", "withSubs": "Incluir reservas", "fields": "O que copiar", "fNo": "Posição", "fRep": "Resposta", "fmt": "Formato", "fmtText": "Texto (uma pessoa por linha)", "fmtTsv": "Tabela (colar no Google Planilhas / Excel)", "fmtDiscord": "Tabela para Discord (alinhada)", "preview": "Prévia", "copy": "Copiar", "copied": "Copiado!", "close": "Fechar", "none": "Ninguém corresponde."}, "ar": {"title": "📋 نسخ القائمة", "who": "من", "whoAll": "المحددون (بترتيب الترتيب)", "whoTop": "أول {n} فقط", "whoReg": "كل من في الترتيب (بلا ❌)", "whoWait": "لم يردّوا بعد", "withSubs": "تضمين البدلاء", "fields": "ما الذي يُنسخ", "fNo": "المركز", "fRep": "الرد", "fmt": "التنسيق", "fmtText": "نص (شخص في كل سطر)", "fmtTsv": "جدول (للصق في Google Sheets / Excel)", "fmtDiscord": "جدول Discord (محاذى)", "preview": "معاينة", "copy": "نسخ", "copied": "تم النسخ!", "close": "إغلاق", "none": "لا أحد يطابق."}, "ko": {"title": "📋 명단 복사", "who": "누구", "whoAll": "체크한 사람 (순위대로)", "whoTop": "상위 {n}명만", "whoReg": "순위에 든 사람 (❌ 제외)", "whoWait": "아직 미응답", "withSubs": "후보 포함", "fields": "복사할 정보", "fNo": "순위", "fRep": "응답", "fmt": "형식", "fmtText": "텍스트 (한 줄에 한 명)", "fmtTsv": "표 (Google 스프레드시트 / Excel에 붙여넣기)", "fmtDiscord": "Discord 표 (정렬)", "preview": "미리보기", "copy": "복사", "copied": "복사됨!", "close": "닫기", "none": "해당하는 사람이 없어요."}};
const cp = (k, v = {}) => String((CP[lang] || CP.en)[k] ?? CP.en[k]).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
const CP_FIELDS = ["no", "name", "id", "rank", "tc", "power", "mystic", "sp", "migrant", "troops", "heroes", "score", "sub"];
function cpLabel(f) { return { no: cp("fNo"), name: tr("colName"), id: "ID", rep: cp("fRep"), rank: tr("colRank"), tc: tr("colTc"), power: tr("power"), mystic: tr("mystic"), sp: tr("colSp"), migrant: tr("colMigrant"), troops: tr("colTroops"), heroes: tr("colHeroes"), score: tr(mode === "w" ? "colScoreW" : "colScore"), sub: tr("sub") }[f]; }
const cpFields = () => CP_FIELDS.filter((f) => f !== "sp" || (mode === "w" && spOn()));   // Squad Power mode: the score IS the Squad Power
function cpRows(o) {
  /* everyone ticked: the confirmed in ranking order with their place, then ⏳ / ❌ (no place) — before, an all-⏳ list copied nothing (Sherry 2026-11-02) */
  const r = ranking(true, true, true, true), ok = (m) => confirmed(m.id); let n = 0;
  const rows = [...r.filter(ok), ...r.filter((m) => !ok(m))].map((m) => ({ m, no: m.isSub || !ok(m) ? "" : ++n }));
  return rows.filter(({ m, no }) => (o.subs || !m.isSub) && (o.who !== "top" || !topN || (no && no <= topN))
    && (o.who !== "reg" || rep[m.id] === "y" || (isSafe(m.id) && rep[m.id] !== "n")) && (o.who !== "wait" || (!rep[m.id] && !isSafe(m.id))));
}
function cpCell(f, m, no) {
  if (f === "no") return no ? String(no) : "";
  if (f === "name") return m.name;
  if (f === "id") return String(m.id);
  if (f === "rep") return (rep[m.id] === "y" ? "✅" : rep[m.id] === "n" ? "❌" : "⏳") + (isSafe(m.id) ? "🟡" : "");
  if (f === "rank") return rankLabel(m);
  if (f === "tc") return m.tc == null ? "" : tcText(m.tc);
  if (f === "power" || f === "mystic") return m[f] ? big(m[f]) : "";
  if (f === "sp") { const v = squadPower(m); return v ? (spIsFallback(m) ? "~" : "") + Math.round(v) : ""; }
  if (f === "migrant") return migrantOf(m) ? big(migrantOf(m)) : "";
  if (f === "troops") return OFFICER.troopText(m);
  if (f === "heroes") return OFFICER.heroText(m);
  if (f === "score") return m.score != null ? m.score.toFixed(mode === "w" ? 1 : 0) : "";
  if (f === "sub") return m.isSub ? tr("subTag") : m.isTank ? "Tank" : "";
  return "";
}
function cpText(o) {
  const rows = cpRows(o), fs = cpFields().filter((f) => o.f.includes(f));
  if (o.fmt === "discord" && fs.includes("rep")) fs.push(fs.splice(fs.indexOf("rep"), 1)[0]);   // emoji widths differ between fonts: keep them in the last column so the rest stays lined up
  if (!rows.length || !fs.length) return "";
  const cells = rows.map(({ m, no }) => fs.map((f) => cpCell(f, m, no)));
  if (o.fmt === "tsv") return [fs.map(cpLabel), ...cells].map((r) => r.map((c) => String(c).replace(/[\t\n]/g, " ")).join("\t")).join("\n");
  if (o.fmt === "discord") {   // a code block keeps the columns lined up in Discord (CJK / emoji count as 2)
    const wd = (x) => [...String(x)].reduce((a, ch) => a + (/[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]|\p{Extended_Pictographic}/u.test(ch) ? 2 : 1), 0);
    const all = [fs.map(cpLabel), ...cells], w = fs.map((_, i) => Math.max(...all.map((r) => wd(r[i]))));
    const line = (r) => r.map((c, i) => String(c) + " ".repeat(Math.max(0, w[i] - wd(c)))).join("  ").trimEnd();
    return "```\n" + [line(all[0]), ...cells.map(line)].join("\n") + "\n```";
  }
  return cells.map((r) => { const v = fs.map((f, i) => [f, r[i]]).filter(([, c]) => c !== "");
    const no = v.find(([f]) => f === "no"), rest = v.filter(([f]) => f !== "no").map(([f, c]) => f === "id" ? "ID " + c : f === "sub" ? "(" + c + ")" : c);
    return (no ? no[1] + ". " : "- ") + rest.join(" · "); }).join("\n");
}
$("rk_copyBtn").onclick = () => {
  const o = Object.assign({ who: "all", subs: true, f: ["no", "name", "id", "score", "sub"], fmt: "text" }, store.copyOpt || {});
  if (o.who === "reg" || o.who === "wait") o.who = "all"; o.f = o.f.filter((f) => f !== "rep");   // reply filters / column removed 2026-12-13
  const m = document.createElement("div"); m.className = "tb-modal";
  const rad = (name, v, label) => `<label><input type="radio" name="${name}" value="${v}"${o[name] === v ? " checked" : ""}> ${esc(label)}</label>`;
  m.innerHTML = `<div class="card" style="width:min(640px,96vw);max-height:90vh;overflow:auto"><b>${esc(cp("title"))}</b>
    <div class="muted" style="margin-top:8px">${esc(cp("who"))}</div><div class="rk-cpo">${rad("who", "all", cp("whoAll"))}${topN > 0 ? rad("who", "top", cp("whoTop", { n: topN })) : ""}<label><input type="checkbox" data-subs="1"${o.subs ? " checked" : ""}> ${esc(cp("withSubs"))}</label></div>
    <div class="muted">${esc(cp("fields"))}</div><div class="rk-cpo">${cpFields().map((f) => `<label><input type="checkbox" data-f="${f}"${o.f.includes(f) ? " checked" : ""}> ${esc(cpLabel(f))}</label>`).join("")}</div>
    <div class="muted">${esc(cp("fmt"))}</div><div class="rk-cpo">${rad("fmt", "text", cp("fmtText"))}${rad("fmt", "tsv", cp("fmtTsv"))}${rad("fmt", "discord", cp("fmtDiscord"))}</div>
    <div class="muted">${esc(cp("preview"))}</div><textarea readonly data-prev="1" style="width:100%;min-height:180px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;white-space:pre;overflow:auto"></textarea>
    <div class="row" style="margin-top:8px;align-items:center"><button class="btn primary" data-go="1">${esc(cp("copy"))}</button><button class="btn" data-close="1">${esc(cp("close"))}</button><span class="msg" data-msg="1"></span></div></div>`;
  ROOT.appendChild(m);
  const prev = m.querySelector("[data-prev]");
  const upd = () => { const t = cpText(o); prev.value = t || cp("none"); store.copyOpt = o; saveLocal(); };
  m.addEventListener("change", (e) => { const t = e.target;
    if (t.name === "who" || t.name === "fmt") o[t.name] = t.value;
    else if (t.dataset.subs) o.subs = t.checked;
    else if (t.dataset.f) { const s = new Set(o.f); if (t.checked) s.add(t.dataset.f); else s.delete(t.dataset.f); o.f = CP_FIELDS.filter((f) => s.has(f)); }
    upd(); });
  m.onclick = async (e) => {
    if (e.target === m || e.target.dataset.close) return m.remove();
    if (!e.target.dataset.go) return;
    const t = cpText(o); if (!t) { m.querySelector("[data-msg]").textContent = cp("none"); return; }
    try { await navigator.clipboard.writeText(t); } catch (x) { prev.select(); document.execCommand("copy"); }
    m.querySelector("[data-msg]").textContent = cp("copied");
  };
  upd();
};

$("presetBtns").onclick = (e) => {
  const b = e.target.closest("[data-p]"); if (!b) return;
  if (TB_EV[b.dataset.p]) return setEvent(b.dataset.p);   // ③ and ④ follow the plan's event
  activePreset = activePreset === b.dataset.p ? null : b.dataset.p; renderPresets();
};
/* 🎯 the plan's event (Sherry, 2026-10-31: "pick it once at the start, everything below follows"): kept with the plan (TB.ev);
   ③ groups and ④ battle table follow it. Switching a plan whose table is filled asks first (↩️ Undo brings it back). */
function setEvent(ev) {
  if (ev !== TB.ev) { if (TB.groups.length && !window.confirm(tt("confirmEv").replace("{ev}", EVN(ev)))) return; tbSetEv(ev); tbSave(); }
  activePreset = ev; renderPresets(); planRenderBar(); renderList(); tbRender();   // ④ shows the picked event at once (it stayed on "pick the event" until a reload, found 2026-12-27)
}
function planEvBar() {
  const el = $("planEv"); if (!el) return;
  el.innerHTML = `<b>${esc(tt("evPick"))}</b>${Object.keys(TB_EV).map((k) => `<button type="button" class="btn small${TB.ev === k ? " on" : ""}" data-ev="${k}">${esc(EVN(k))}</button>`).join("")}${TB.ev ? "" : `<span class="muted" style="font-size:12.5px">${esc(tt("evPickNote"))}</span>`}`;
  el.onclick = (e) => { const b = e.target.closest("[data-ev]"); if (b) setEvent(b.dataset.ev); };
}
$("presetCounts").oninput = (e) => {
  const inp = e.target.closest("input[data-gi]"); if (!inp) return;
  const v = Math.max(0, Math.min(99, Math.round(Number(inp.value) || 0)));
  store.counts = store.counts || {};
  store.counts[activePreset] = store.counts[activePreset] || {};
  store.counts[activePreset][inp.dataset.gi] = v;
  save(); renderPresets();
};
$("presetCopy").onclick = async () => {
  const pr = PRESETS.find((x) => x.id === activePreset); if (!pr) return;
  const text = `**${pr.emoji} ${pr.name[lang] || ptOf(pr.name.en)}**\n` + presetGroups(pr).map(({ g, list }) =>
    `\n**${g.name[lang] || ptOf(g.name.en)} (${list.length})**\n` + (list.map((m, i) => `${i + 1}. ${m.name}${pr.power && +m.power ? ": " + Number(m.power).toLocaleString("en-US") : ""}`).join("\n") || "—")).join("\n");
  try { await navigator.clipboard.writeText(text); } catch (e) {
    const ta = document.createElement("textarea"); ta.value = text; ROOT.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
  }
  const b = $("presetCopy"); b.textContent = tr("copied"); setTimeout(() => (b.textContent = tr("copy")), 1500);
};



/* ===== ④ Battle table builder (saved only in this browser) ===== */
const TB_LS = OFFICER.wKey("nxs-table-v1");
const TB_COLORS = ["#dcc3d6", "#b9cfdc", "#ead2c0", "#cfdcc4", "#e9e0bf", "#cdc8e0", "#d6d3cf", "#bfd8cf"];   // soft pastels — readable on the light and the dark page   // muted pastels (Nia: "pastels / muted colours")
/* tables saved with the old bright colours switch to the matching muted one */
const TB_OLD = { "#b59592": 0, "#8b9db0": 1, "#c09c80": 2, "#94a893": 3, "#b8a68c": 4, "#a093a8": 5, "#7f9c99": 6, "#a8a196": 7, "#f5ebe0": 0, "#d5bdaf": 1, "#edede9": 2, "#c9b7a6": 3, "#e3d5ca": 4, "#b9a394": 5, "#ece4db": 6, "#d6ccc2": 7, "#e6a3d9": 0, "#8fd0ec": 1, "#f6c3a2": 2, "#d6ecc4": 3, "#f6e58d": 4, "#c9c3f0": 5, "#d9d9d9": 6, "#b8e0d2": 7 };
const tbMuted = (t) => { for (const g of (t && t.groups) || []) { const i = TB_OLD[String(g.color || "").toLowerCase()]; if (i != null) g.color = TB_COLORS[i]; } return t; };
const TT = { ko: {"xlsxIn": "📥 Excel 다시 읽기","xlsxBad": "이 페이지에서 받은 🔱 삼대 연맹전 Excel 파일이 아니야 (단계 줄과 팀 칸이 그대로여야 해).","xlsxAsk": "지금 표를 이 파일 내용으로 바꿀까? (↩️ 되돌리기로 돌아올 수 있어)","scT": "🔭 정찰·조율","scHelp": "정찰과 조율을 맡을 사람을 골라. 탱크처럼 추가 임무라서 순위와 표의 원래 임무는 그대로야. 모든 출력에 아래 내용과 함께 나와 (비우면 이름만).","scPh": "정찰·조율이 할 일 (비우면 이름만)", "unc": "🔁 후보 — 자동 배치 안 됨, 부족하면 직접 끌어 넣기", "ssNote": "체크한 사람을 순위대로 배치해요(더 강한 공격수 #3은 적 쪽 성소로). 🔁 후보는 배치되지 않아요: 직접 끌어 넣으세요. 수도원 1–4는 항상 1페이즈 팀을 따라가고. 2페이즈: #1 + #2와 #5 + #6이 Sword Shrine, #3 + #7이 Mercenary Camp (Bell Tower 참여자와), #4 + #8이 Hall of Reformation (Royal Stables 참여자와). 잔류: #9–#12가 건물마다 한 명, 참여자는 그 건물의 1페이즈 참여자와 같아요.", "followDef": "지금은 {b}와 같은 사람들","unlink": "✏️ 여기서 조정","relink": "↩︎ 다시 {b}와 같게","follow": "{b}와 같은 사람들 (거기서 바꾸기)", "roHint": "여기서 초안을 만들거나 바꿔도 남지 않아요: 계획을 만든 사람에게 편집자로 추가해 달라고 하거나, 🔒 이 기기에만을 골라 직접 만들어요.", "triV1": "버전 1 — 군단 1 (다리)", "triV2": "버전 2 — 군단 2", "ssVer": "버전:", "ssV2": "버전 2 — Armada (메모에 이름)", "ssV1": "버전 1 — 군단 1 (11/1)", "ncWarn": "이 표에 못 온다고 한 사람(❌)이 {n}명 있어요", "ncDel": "모두 빼기", "nsT": "🧩 긴 메모를 표에 나눠 넣기", "nsHelp": "메모 전체를 붙여 넣어. 각 문장은 언급된 곳으로 가: 건물, 표에 있는 사람(그 사람이 있는 모든 줄의 메모) 또는 페이즈; he / his / they만 있는 문장은 앞 문장을 따라가고, 나머지는 📌 중요 알림으로 가. 확인하고 위치를 빼거나 더한 뒤 표에 넣어.", "nsGo": "분류", "nsApply": "표에 넣기", "nsCancel": "취소", "nsRem": "📌 중요 알림", "nsAdd": "+ 위치", "nsNone": "문장을 찾지 못했어.", "secNote": "페이즈 메모", "nsWhole": "페이즈 전체", "rlT": "👤 특수 임무", "rlHelp": "거의 모든 건물에 들어가는 사람용: 모든 줄에 같은 메모를 쓰지 않고 표 아래에 한 줄로 따로 적어. 모든 출력에 나와.", "rlName": "이름", "rlAdd": "+ 사람 추가", "nsCheck": "아직 표에 안 들어갔어. 각 문장이 갈 위치를 확인하고(× 빼기, + 위치 더하기) 맨 아래 \"표에 넣기\"를 눌러.", "nsDone": "건물 메모 {n}곳, 특수 임무 {p}개, 중요 알림 {r}개에 넣었어. 위로 올리면 표에서 볼 수 있어.", "tkT": "🔥 탱크", "tkHelp": "초안을 만들기 전에 탱크를 골라: 순위에서 빠지고 공격조·수비·지원은 나머지 사람으로 채워져. 탱크는 건물에 묶이지 않고 맵을 돌아다니는 한 그룹이고, 모든 출력에 아래 설명과 함께 나와.", "tkExp": "설명(이름 아래에 표시)", "tkPh": "탱크가 알아야 할 내용 (비우면 이름만)", "togT": "🔗 같이 배치", "togNote": "같은 줄의 사람들은 초안을 만들 때 같은 건물(🔱 같은 팀)에 들어가요 — 그중 랭킹이 가장 높은 사람이 있는 곳으로, 거기서 랭킹이 가장 비슷한 사람과 맞바꿔서 인원은 그대로. 집결 대장은 자기 건물에 남아요.", "togNew": "+ 줄 추가", "togAdd": "+ 사람 추가…", "evPick": "이벤트:", "evPickNote": "이벤트를 한 번 고르면 ③ 그룹과 ④ 전투 배치표가 따라가요.", "teamsL": "팀 (열)", "evFor": "이 표는:","evNone": "이 표가 어느 이벤트용인지 고르세요 (또는 ③에서 선택) — 그 이벤트의 단계, 건물, 알림, 초안으로 바뀌어요.","evOther": "이 표는 {ev}용인데 ③에서는 {cur}을(를) 골랐어요.","evSwitch": "{cur}(으)로 바꾸기 (새 빈 표)","confirmEv": "새 빈 {ev} 표를 만들까요? 지금 표는 바뀌어요 (↩️ 되돌리기로 복구 가능).","triDraft": "🔱 삼대 연맹전 계획 초안 (4단계 모두)","triNote": "③의 1–4팀을 사용해요 (Milk의 순위표대로, 4는 나머지). 버튼 옆에서 방식을 골라요. 리더 없음 — 팀원은 맨 위 단계에만 한 번 적고, 아래 단계는 임무만. 3팀은 3단계에 집을 지켜요.","syncTri": "📋 연맹 계획표처럼 단계마다 한 줄, 팀마다 한 열이에요. 각 칸 = 한 팀: 건물, 팀, 임무; +로 칸 추가. 모두 바꿀 수 있고, 단계와 팀 이름은 표 설정에서 바꿔요.", "ssDraft": "⚔️ 성검 규칙 초안 (3단계 모두)", "title": "④ 전투 배치표", "note": "목록에서 사람을 고른 뒤 칸을 눌러 배치하세요(컴퓨터에서는 드래그도 가능). ×를 누르면 제거됩니다.", "setup": "표 설정", "stages": "단계", "targets": "목표", "tlabels": "목표 뒤 괄호 설명", "cols": "열 이름", "sep": "(쉼표로 구분)", "shortNames": "짧은 이름 (亗, Nexus 같은 장식 제거)", "draft": "순위로 초안 자동 작성", "draftNote": "③의 Attackers / Defenders 인원수를 사용합니다.", "clear": "표 비우기", "addGroup": "+ 조", "addRow": "+ 행", "delGroup": "조 삭제", "dupRow": "행 복사", "delRow": "행 삭제", "pool": "인원 — 점수 기준 추천 역할 (이름을 누른 뒤 칸을 누르세요)", "poolEmpty": "먼저 ②에서 참가자를 체크하세요.", "addText": "+ 텍스트", "sync": "📋 단계(Phase 1, Phase 2, Stay behind…)마다 건물 표가 하나씩, 한 줄 = 건물 하나. 같은 사람이 여러 단계에 나올 수 있어요. 단계 이름은 「표 설정」에서 바꿔요.", "imp": "📥 텍스트 붙여넣기 → 표", "impNote": "Discord에 쓴 배치 글을 그대로 붙여넣으세요 (① ROYAL STABLES / * ⚔️ Attacker: Papa …). 이름은 명단과 자동으로 맞춰지고, 못 찾은 이름은 글자로 들어가요.", "impGo": "표로 바꾸기", "impBad": "알아볼 수 있는 건물이 없어요.", "impDraft": "📝 초안 넣기 (점수 순으로 사람 배치)", "rem": "📌 알림 (그림과 글 맨 아래에 붙어요)", "game": "🎮 게임 채팅용", "undo": "↩️ 되돌리기", "xlsx": "📊 Excel 다운로드", "gameNote": "게임 채팅은 한 번에 한 메시지씩 — 순서대로 하나씩 복사해서 붙여넣으세요.", "addB": "+ 건물", "moveTo": "단계:", "stay": "남음", "textPrompt": "추가할 텍스트 (예: Stays behind)", "image": "🖼️ 이미지 만들기", "text": "📋 텍스트 복사", "toPost": "📢 새 공지에 사용","toSwap": "📋 올라가 있는 공지의 표 바꾸기", "saveHint": "휴대폰: 이미지를 길게 눌러 저장하세요.", "download": "다운로드", "close": "닫기", "confirmClear": "표 전체를 비울까요?", "confirmDraft": "현재 표를 새 초안으로 바꿀까요?", "copied": "복사했어요!", "group": "조", "picked": "선택됨:"},
 ar: {"xlsxIn": "📥 قراءة Excel من جديد","xlsxBad": "هذا ليس ملف Excel لجدول 🔱 Tri-Alliance Clash من هذه الصفحة (يجب أن تبقى صفوف المراحل وأعمدة الفرق كما هي).","xlsxAsk": "هل تستبدل الجدول الحالي بمحتوى هذا الملف؟ (↩️ تراجع يعيد الجدول القديم)","scT": "🔭 الاستطلاع والتنسيق","scHelp": "اختر من يتولى الاستطلاع والتنسيق. مثل الدبابات هي مهمة إضافية: يبقون في ترتيبهم وفي مهمتهم في الجدول. تظهر في كل المخرجات مع ما تكتبه أدناه (فارغ = الأسماء فقط).","scPh": "ما يفعله مسؤول الاستطلاع والتنسيق (فارغ = الأسماء فقط)", "unc": "🔁 احتياط — لا يوضعون تلقائياً، اسحبهم يدوياً عند النقص", "ssNote": "يضع المحدَّدين حسب الترتيب (المهاجم #3 الأقوى إلى الحرم القريب من العدو). 🔁 الاحتياط لا يوضعون: اسحبهم يدوياً. الدير 1–4 يتبع دائماً فريقه في المرحلة 1. المرحلة 2: #1 + #2 مع #5 + #6 إلى Sword Shrine، و#3 + #7 إلى Mercenary Camp (مع منضمّي Bell Tower)، و#4 + #8 إلى Hall of Reformation (مع منضمّي Royal Stables). البقاء: #9–#12 واحد لكل مبنى، والمنضمون هم منضمو المبنى نفسه في المرحلة 1.", "followDef": "حالياً نفس أشخاص {b}","unlink": "✏️ عدّل هنا","relink": "↩︎ مثل {b} من جديد","follow": "نفس أشخاص {b} (غيّرهم هناك)", "roHint": "المسودات والتغييرات هنا لن تبقى: اطلب من منشئ الخطة إضافتك كمحرر، أو اختر 🔒 على هذا الجهاز فقط لتصنع خطتك.", "triV1": "النسخة 1 — الفيلق 1 (الجسور)", "triV2": "النسخة 2 — الفيلق 2", "ssVer": "النسخة:", "ssV2": "النسخة 2 — Armada (ملاحظات بالأسماء)", "ssV1": "النسخة 1 — الفيلق 1 (1/11)", "ncWarn": "{n} أشخاص في هذا الجدول قالوا إنهم لا يستطيعون (❌)", "ncDel": "أزلهم", "nsT": "🧩 توزيع ملاحظة طويلة على الجدول", "nsHelp": "الصق الملاحظة كاملة. كل جملة تذهب إلى ما تذكره: مبنى، أو شخص في الجدول (ملاحظة كل صف يظهر فيه)، أو مرحلة؛ الجملة التي فيها he / his / they فقط تتبع الجملة السابقة؛ والباقي يذهب إلى 📌 التذكيرات. راجع، احذف أو أضف أماكن، ثم ضعها في الجدول.", "nsGo": "توزيع", "nsApply": "ضعها في الجدول", "nsCancel": "إلغاء", "nsRem": "📌 التذكيرات", "nsAdd": "+ مكان", "nsNone": "لم يتم العثور على جمل.", "secNote": "ملاحظة المرحلة", "nsWhole": "المرحلة كلها", "rlT": "👤 مهام خاصة", "rlHelp": "لمن يظهر في كل المباني تقريباً: سطر واحد تحت الجداول بدل تكرار الملاحظة في كل صف. يظهر في كل المخرجات.", "rlName": "الاسم", "rlAdd": "+ إضافة شخص", "nsCheck": "لم تُضف إلى الجدول بعد. راجع مكان كل جملة (× للحذف، + مكان للإضافة)، ثم اضغط \"ضعها في الجدول\" في الأسفل.", "nsDone": "أُضيفت إلى {n} ملاحظات مبانٍ و{p} مهام خاصة و{r} تذكيرات. مرّر للأعلى لتراها في الجدول.", "tkT": "🔥 الدبابات", "tkHelp": "اختر الدبابات قبل إنشاء المسودة: تُستبعد من الترتيب، فيُملأ المهاجمون والمدافعون والمنضمون من الباقين. هم مجموعة واحدة تتجول في الخريطة وليست على مبنى، وتظهر في كل المخرجات مع الشرح أدناه.", "tkExp": "الشرح (يظهر تحت أسمائهم)", "tkPh": "ما يجب أن تعرفه الدبابات (فارغ = الأسماء فقط)", "togT": "🔗 معًا", "togNote": "من في القائمة نفسها يذهبون إلى المبنى نفسه (🔱 الفريق نفسه) عند إنشاء المسودة — حيث يوجد صاحب أعلى ترتيب بينهم، بالتبادل مع لاعب بترتيب قريب هناك، فلا تتغير الأحجام. قادة الحشد يبقون في مبانيهم.", "togNew": "+ قائمة", "togAdd": "+ أضف لاعبًا…", "evPick": "الحدث:", "evPickNote": "اختر الحدث مرة واحدة — مجموعات ③ وجدول ④ يتبعانه.", "teamsL": "الفرق (الأعمدة)", "evFor": "الجدول لـ:","evNone": "اختر الحدث الذي يخصّه هذا الجدول (أو اختره في ③) — فيأخذ مراحل ذلك الحدث ومبانيه وتذكيراته ومسودته.","evOther": "هذا الجدول معدّ لـ {ev}، لكن ③ يعرض {cur}.","evSwitch": "التبديل إلى {cur} (جدول جديد فارغ)","confirmEv": "بدء جدول {ev} جديد فارغ؟ يُستبدل الحالي (↩️ تراجع يعيده).","triDraft": "🔱 مسودة خطة صراع التحالف الثلاثي (4 مراحل)","triNote": "يستخدم الفرق 1–4 من ③ (حسب جدول Milk، و4 الباقون). اختر الطريقة بجانب الزر. بلا قادة — لاعبو كل فريق مكتوبون مرة واحدة في المرحلة العليا، والمراحل تحتها تعرض المهمة فقط. الفريق 3 يبقى للدفاع في المرحلة 3.","syncTri": "📋 بنفس شكل جدول خطة التحالف: صف لكل مرحلة وعمود لكل فريق. كل خانة = فريق: المبنى، الفريق، المهمة؛ + يضيف خانة. كل شيء قابل للتعديل؛ غيّر أسماء المراحل والفرق في إعداد الجدول.", "ssDraft": "⚔️ مسودة قواعد أرض السيوف (المراحل الثلاث)", "title": "④ جدول المعركة", "note": "اختر أشخاصًا من القائمة، ثم انقر على خانة لوضعهم فيها (على الكمبيوتر يمكنك السحب أيضًا). انقر × للإزالة.", "setup": "إعداد الجدول", "stages": "المراحل", "targets": "الأهداف", "tlabels": "ملاحظة الهدف (بين قوسين)", "cols": "الأعمدة", "sep": "(افصل بفواصل)", "shortNames": "أسماء مختصرة (بدون زخارف مثل 亗 وNexus)", "draft": "املأ مسودة أولى من الترتيب", "draftNote": "يستخدم أعداد المهاجمين / المدافعين من ③.", "clear": "مسح الجدول", "addGroup": "+ مجموعة", "addRow": "+ صف", "delGroup": "حذف المجموعة", "dupRow": "نسخ الصف", "delRow": "حذف الصف", "pool": "الأشخاص — أدوار مقترحة حسب النقاط (انقر على واحد، ثم على خانة)", "poolEmpty": "حدّد المشاركين في ② أولًا.", "addText": "+ نص", "sync": "📋 لكل مرحلة (Phase 1، Phase 2، Stay behind…) جدول مبانٍ خاص، وكل صف = مبنى. يمكن أن يظهر الشخص نفسه في عدة مراحل. تُغيَّر أسماء المراحل في «إعداد الجدول».", "imp": "📥 لصق نص ← جدول", "impNote": "الصق نص التوزيع كما كتبته في Discord (① ROYAL STABLES / * ⚔️ Attacker: Papa …). تُطابق الأسماء مع القائمة تلقائيًا، وما لا يُعثر عليه يُضاف كنص.", "impGo": "حوّل إلى جدول", "impBad": "لم يُعثر على أي مبنى.", "impDraft": "📝 أدخل مسودة (الأشخاص حسب الترتيب)", "rem": "📌 تذكيرات (تُضاف أسفل الصورة والنص)", "game": "🎮 لدردشة اللعبة", "undo": "↩️ تراجع", "xlsx": "📊 تنزيل Excel", "gameNote": "دردشة اللعبة ترسل رسالة واحدة في كل مرة — انسخ كل مربع والصقه بالترتيب.", "addB": "+ مبنى", "moveTo": "المرحلة:", "stay": "يبقى", "textPrompt": "النص المراد إضافته (مثلًا: يبقى في الخلف)", "image": "🖼️ إنشاء صورة", "text": "📋 نسخ النص", "toPost": "📢 استخدام في إعلان جديد","toSwap": "📋 تحديث جدول الإعلان المنشور", "saveHint": "الهاتف: اضغط مطولًا على الصورة لحفظها.", "download": "تنزيل", "close": "إغلاق", "confirmClear": "مسح الجدول بالكامل؟", "confirmDraft": "استبدال الجدول بمسودة جديدة؟", "copied": "تم النسخ!", "group": "مجموعة", "picked": "المحدد:"},
 pt: {"xlsxIn": "📥 Ler o Excel de volta","xlsxBad": "Este não é um Excel da tabela 🔱 Tri-Alliance Clash desta página (as linhas das fases e as colunas das equipes precisam continuar iguais).","xlsxAsk": "Trocar a tabela atual pelo conteúdo deste arquivo? (↩️ Desfazer traz a antiga de volta)","scT": "🔭 Batedor e Coordenador","scHelp": "Escolha quem faz o reconhecimento e a coordenação. Como os Tanques, é uma tarefa extra: mantêm a posição no ranking e a tarefa na tabela. Aparecem em todas as saídas com o que você escrever abaixo (vazio = só os nomes).","scPh": "O que o Batedor e Coordenador faz (vazio = só os nomes)", "unc": "🔁 Reservas — nunca no rascunho, coloque à mão se faltar gente", "ssNote": "Coloca os marcados por ranking (o atacante #3, o mais forte, vai ao Santuário perto do inimigo). 🔁 reservas nunca são colocados: arraste à mão. Abadia 1–4 sempre copia o time da Fase 1. Fase 2: #1 + #2 com #5 + #6 tomam o Sword Shrine, #3 + #7 o Mercenary Camp (participantes da Bell Tower), #4 + #8 o Hall of Reformation (participantes dos Royal Stables). Ficar para trás: #9–#12, um por prédio, com os participantes da Fase 1 desse prédio.", "followDef": "Por enquanto as mesmas pessoas de {b}","unlink": "✏️ Ajustar aqui","relink": "↩︎ Igual a {b} de novo","follow": "Mesmas pessoas de {b} (mude lá)", "roHint": "Rascunhos e mudanças aqui não ficam: peça ao criador do plano para adicionar você como editor, ou escolha 🔒 Só neste aparelho para fazer o seu.", "triV1": "Versão 1 — Legião 1 (pontes)", "triV2": "Versão 2 — Legião 2", "ssVer": "Versão:", "ssV2": "Versão 2 — Armada (notas com nomes)", "ssV1": "Versão 1 — Legião 1 (1/11)", "ncWarn": "{n} pessoas nesta tabela disseram que não podem (❌)", "ncDel": "Remover", "nsT": "🧩 Distribuir uma nota longa na tabela", "nsHelp": "Cole a nota inteira. Cada frase vai para o que ela cita: um prédio, uma pessoa da tabela (a nota de cada linha onde ela está) ou uma fase; frases só com he / his / they seguem a anterior; o resto vai para 📌 lembretes. Confira, tire ou adicione lugares e coloque na tabela.", "nsGo": "Distribuir", "nsApply": "Colocar na tabela", "nsCancel": "Cancelar", "nsRem": "📌 Lembretes", "nsAdd": "+ lugar", "nsNone": "Nenhuma frase encontrada.", "secNote": "Nota da fase", "nsWhole": "fase inteira", "rlT": "👤 Funções especiais", "rlHelp": "Para quem está em (quase) todos os prédios: uma linha abaixo das tabelas em vez da mesma nota em cada linha. Aparece em todas as saídas.", "rlName": "Nome", "rlAdd": "+ adicionar pessoa", "nsCheck": "Ainda não está na tabela. Confira onde cada frase vai (× tira, + lugar adiciona) e toque em \"Colocar na tabela\" no fim.", "nsDone": "Adicionado a {n} notas de prédios, {p} funções especiais e {r} lembretes. Role para cima para ver na tabela.", "tkT": "🔥 Tanques", "tkHelp": "Escolha os Tanques antes de fazer o rascunho: eles saem do ranking, então Atacantes, Defensores e Reforços são preenchidos com os demais. São um grupo que circula pelo mapa, não ficam numa construção, e aparecem em todas as saídas com a explicação abaixo.", "tkExp": "Explicação (mostrada sob os nomes)", "tkPh": "O que os Tanques precisam saber (vazio = só os nomes)", "togT": "🔗 Manter juntos", "togNote": "Quem está na mesma lista vai para o mesmo prédio (🔱 mesmo time) ao gerar um rascunho — onde está o de melhor ranking, trocando com alguém de ranking próximo lá, então os tamanhos não mudam. Líderes de rally ficam no próprio prédio.", "togNew": "+ Lista", "togAdd": "+ Adicionar jogador…", "evPick": "Evento:", "evPickNote": "Escolha o evento uma vez — os grupos ③ e a tabela ④ seguem.", "teamsL": "Times (colunas)", "evFor": "Tabela para:","evNone": "Escolha o evento desta tabela (ou escolha em ③) — ela passa a ter as fases, prédios, lembretes e rascunho desse evento.","evOther": "Esta tabela é de {ev}, mas ③ mostra {cur}.","evSwitch": "Trocar para {cur} (tabela nova vazia)","confirmEv": "Começar uma tabela vazia de {ev}? A atual é substituída (↩️ Desfazer traz de volta).","triDraft": "🔱 Rascunho do plano TAC (4 fases)","triNote": "Usa os Times 1–4 de ③ (tabela da Milk pelo ranking; 4 = o resto). Escolha a opção ao lado do botão. Sem líderes — os jogadores de cada time aparecem uma vez, na fase de cima; as fases abaixo mostram só a tarefa. O Time 3 fica em casa na Fase 3.","syncTri": "📋 No formato da planilha da aliança: uma linha por fase, uma coluna por time. Cada caixa = um time: prédio, Time, Tarefa; + adiciona outra. Tudo pode ser mudado; renomeie fases e times em Configurar tabela.", "ssDraft": "⚔️ Rascunho pelas regras do Confronto entre Espadas (3 fases)", "title": "④ Tabela de batalha", "note": "Escolha pessoas na lista e toque numa caixa para colocá-las lá (no computador também dá para arrastar). Toque em × para remover.", "setup": "Configurar tabela", "stages": "Etapas", "targets": "Alvos", "tlabels": "Notas do alvo (entre parênteses)", "cols": "Colunas", "sep": "(separe com vírgulas)", "shortNames": "Nomes curtos (sem enfeites como 亗 e Nexus)", "draft": "Montar um rascunho pelo ranking", "draftNote": "Usa os números de Attackers / Defenders do ③.", "clear": "Limpar tabela", "addGroup": "+ Grupo", "addRow": "+ Linha", "delGroup": "Excluir grupo", "dupRow": "Copiar linha", "delRow": "Excluir linha", "pool": "Pessoas — funções sugeridas pela pontuação (toque numa, depois numa caixa)", "poolEmpty": "Marque os participantes no ② primeiro.", "addText": "+ texto", "sync": "📋 Cada fase (Phase 1, Phase 2, Stay behind…) tem sua própria tabela de prédios, uma linha = um prédio. A mesma pessoa pode aparecer em fases diferentes. Os nomes das fases mudam em «Configurar tabela».", "imp": "📥 Colar texto → tabela", "impNote": "Cole o texto das funções como escreveu no Discord (① ROYAL STABLES / * ⚔️ Attacker: Papa …). Os nomes são ligados à lista sozinhos; os não encontrados entram como texto.", "impGo": "Transformar em tabela", "impBad": "Nenhum prédio encontrado.", "impDraft": "📝 Inserir rascunho (pessoas pela classificação)", "rem": "📌 Lembretes (vão no fim da imagem e do texto)", "game": "🎮 Para o chat do jogo", "undo": "↩️ Desfazer", "xlsx": "📊 Baixar Excel", "gameNote": "O chat do jogo envia uma mensagem por vez — copie cada caixa e cole na ordem.", "addB": "+ Prédio", "moveTo": "Fase:", "stay": "fica", "textPrompt": "Texto para adicionar (ex.: Stays behind)", "image": "🖼️ Gerar imagem", "text": "📋 Copiar texto", "toPost": "📢 Usar num novo anúncio","toSwap": "📋 Atualizar a tabela do anúncio publicado", "saveHint": "No celular: toque e segure a imagem para salvar.", "download": "Baixar", "close": "Fechar", "confirmClear": "Limpar a tabela inteira?", "confirmDraft": "Trocar a tabela por um novo rascunho?", "copied": "Copiado!", "group": "Grupo", "picked": "Selecionado:"},

  en: {
    roHint: "Drafts and changes here won't stick: ask the plan's creator to add you as an editor, or pick 🔒 Only on this device to make your own.",
    triV1: "Version 1 — Legion 1 (bridges)", triV2: "Version 2 — Legion 2",
    unc: "🔁 Subs — never drafted, place by hand if you're short", ssNote: "Places the ticked people by rank (Attacker #3 — the stronger one — goes to the Sanctum near the enemy). 🔁 subs are never placed: drag them in by hand. Abbey 1–4 always copy their Phase 1 team. Phase 2: #1 + #2 with #5 + #6 take the Sword Shrine, #3 + #7 the Mercenary Camp (Bell Tower joiners), #4 + #8 the Hall of Reformation (Royal Stables joiners). Stay behind: #9–#12, one a building, with that building's Phase 1 joiners.", followDef: "Same people as {b} for now", unlink: "✏️ Adjust here", relink: "↩︎ Same as {b} again", follow: "Same people as {b} (change them there)",
    ssVer: "Version:", ssV2: "Version 2 — Armada (notes with names)", ssV1: "Version 1 — Legion 1 (Nov 1)",
    ncWarn: "{n} people in this table said they can't come (❌)", ncDel: "Remove them",
    nsT: "🧩 Sort a long note into the table", nsHelp: "Paste the whole note. Each sentence goes to the rows it names: a building, a person in the table (the Note of every row they are in) or a phase; he / his / they follows the sentence before; the rest goes to 📌 reminders. Check, remove or add places, then put it into the table.", nsGo: "Sort", nsApply: "Put into the table", nsCancel: "Cancel", nsRem: "📌 Reminders", nsAdd: "+ place", nsNone: "No sentences found.", secNote: "Phase note", nsWhole: "whole phase", rlT: "👤 Special roles", rlHelp: "For someone who is in (nearly) every building: one line under the tables instead of the same note in every row. Shown in every output.", rlName: "Name", rlAdd: "+ add a person", nsCheck: "Not in the table yet. Check where each sentence goes (× removes a place, + place adds one), then press \"Put into the table\" at the bottom.", nsDone: "Added to {n} building notes, {p} special roles and {r} reminders. Scroll up to see them in the table.", scT: "🔭 Scout & Coordinator", scHelp: "Pick who scouts and coordinates. Like the Tanks it is an extra job: they keep their place in the ranking and their job in the table. Shown in every output with what you write below (empty = only their names).", scPh: "What the Scout & Coordinator does (empty = only their names)", tkT: "🔥 Tanks", tkHelp: "Pick the Tanks here. They keep their place in the ranking and their job in the table; Tank is an extra job on top: one group that roams the map together. They appear in every output with what you write below (empty = only their names).", tkExp: "Explanation (shown under their names)", tkPh: "What the Tanks need to know (empty = only their names)", togT: "🔗 Keep together", togNote: "People in one list go to the same building (🔱 same team) when a draft is made — where the best-ranked of them is, swapping with someone of a close rank there, so sizes stay the same. Rally leaders keep their own building.", togNew: "+ List", togAdd: "+ Add a player…",
    evPick: "Event:", evPickNote: "Pick the event once — ③ groups and ④ battle table follow it.", teamsL: "Teams (columns)", evFor: "Table for:", evNone: "Pick the event this table is for (or pick it in ③) — it sets up that event's stages, buildings, reminders and draft.", evOther: "This table is set up for {ev}, but ③ shows {cur}.", evSwitch: "Switch to {cur} (new empty table)", confirmEv: "Start a new empty {ev} table? The current one is replaced (↩️ Undo brings it back).", triDraft: "🔱 TAC plan draft (all 4 stages)", triNote: "Uses Teams 1–4 from ③ (Milk's table by ranking; 4 = the rest). Pick the layout next to the button. No leaders — each team's players are listed once, in the top stage; the stages below show its task. Team 3 stays home in Stage 3.", syncTri: "📋 Laid out like the alliance's plan sheet: one row per stage, one column per team. Each box = one team: building, Team, Task; + adds another. Everything can be changed; rename stages and teams in Table setup.",
    title: "④ Battle table", note: "Pick people from the list, then tap a box to put them there (on a computer you can also drag). Tap × to remove.",
    ssDraft: "⚔️ Swordland rules draft (all 3 phases)", setup: "Table setup", stages: "Stages", targets: "Targets", tlabels: "Target notes (shown in brackets)", cols: "Columns", sep: "(separate with commas)",
    shortNames: "Short names (drop decorations like 亗 and Nexus)",
    draft: "Fill a first draft from the ranking", draftNote: "Uses the Attackers / Defenders numbers from ③.",
    clear: "Clear table", addGroup: "+ Group", addRow: "+ Row", delGroup: "Delete group", dupRow: "Copy row", delRow: "Delete row",
    pool: "People — suggested roles by score (tap one, then tap a box)", poolEmpty: "Tick participants in ② first.",
    xlsxIn: "📥 Read Excel back", xlsxBad: "This is not an Excel file of the 🔱 Tri-Alliance Clash table from this page (the stage rows and team columns must stay as they are).", xlsxAsk: "Replace the table with what is in this file? (↩️ Undo brings the old one back)",
    addText: "+ text", sync: "📋 Each phase (Phase 1, Phase 2, Stay behind…) has its own table of buildings, one row = one building. The same person can be in several phases. Rename the phases in Table setup.", imp: "📥 Paste text → table", impNote: "Paste the assignment post as you wrote it for Discord (① ROYAL STABLES / * ⚔️ Attacker: Papa …). Names are matched to the roster automatically; any not found go in as text.", impGo: "Turn into table", impBad: "No buildings found in that text.", impDraft: "📝 Insert a draft (people by ranking)", rem: "📌 Reminders (added at the bottom of the picture and the text)", game: "🎮 For in-game chat", undo: "↩️ Undo", xlsx: "📊 Download Excel", gameNote: "Game chat sends one message at a time — copy each box and paste them in order.", gameOver: "⚠️ over the game's 512 characters — shorten it or split it", addB: "+ Building", moveTo: "Phase:", stay: "stay", textPrompt: "Text to add (e.g. Stays behind)",
    image: "🖼️ Make image", text: "📋 Copy text", toPost: "📢 Use in a new announcement", toSwap: "📋 Update the published announcement",
    saveHint: "Phone: press and hold the picture to save it.", download: "Download", close: "Close",
    confirmClear: "Clear the whole table?", confirmDraft: "Replace the table with a new draft?", copied: "Copied!",
    group: "Group", picked: "Selected:",
  },
  zh: {
    roHint: "在這裡按草稿或修改都不會留下來：請計畫的建立者把你加進可以編輯的人，或選「🔒 只在這台裝置」自己排。",
    triV1: "Version 1（Legion 1，走橋）", triV2: "Version 2（Legion 2）",
    unc: "🔁 替補 — 不會自動排入，人不夠時手動拖", ssNote: "照排名放勾選的人（攻擊手 #3 比較強，放靠敵方的聖所）。🔁 替補不會排進去，要的話手動拖。修道院 1–4 一律跟著第一階段的隊伍。第二階段：#1 + #2 和 #5 + #6 打聖劍祭壇，#3 + #7 去 Mercenary Camp（帶鐘塔的加入者），#4 + #8 去 Hall of Reformation（帶皇家馬廄的加入者）。留守：#9–#12 一棟一個，加入者跟第一階段同一棟的一樣。", followDef: "目前跟 {b} 同一批人", unlink: "✏️ 在這裡調整", relink: "↩︎ 改回跟 {b} 一樣", follow: "跟 {b} 同一批人（到那邊改）",
    ssVer: "版本：", ssV2: "Version 2（Armada，備註帶名字）", ssV1: "Version 1（Legion 1，11/1）",
    ncWarn: "這張表裡有 {n} 個人說不能來（❌）", ncDel: "全部移除",
    nsT: "🧩 把長筆記分到表格裡", nsHelp: "把整段筆記貼進來。每一句會放到它提到的地方：建築、表上的人（他出現的每一列的備註）或階段；只有 he／his／they 的句子跟著上一句；其他放進 📌 重要提醒。確認、刪掉或加上位置後，再放進表格。", nsGo: "分類", nsApply: "放進表格", nsCancel: "取消", nsRem: "📌 重要提醒", nsAdd: "＋ 位置", nsNone: "沒有找到句子。", secNote: "階段備註", nsWhole: "整個階段", rlT: "👤 特殊任務", rlHelp: "給幾乎每一棟建築都有出現的人：在表格下面單獨寫一條，不用每一列的備註都重複。每種輸出都會列出來。", rlName: "名字", rlAdd: "＋ 加一個人", nsCheck: "還沒放進表格。先確認每一句要放的位置（× 拿掉、＋ 位置 加上），再按最下面的「放進表格」。", nsDone: "已加進 {n} 個建築備註、{p} 個特殊任務、{r} 條重要提醒，往上捲就能在表格裡看到。", scT: "🔭 偵察兼協調", scHelp: "在這裡選負責偵察和協調的人。跟坦克一樣是額外加的任務：他們照樣排名、保留表格裡原本的任務。每種輸出都會列出他們和下面寫的內容（空白就只列名字）。", scPh: "偵察兼協調要做的事（空白＝只列名字）", tkT: "🔥 坦克", tkHelp: "在這裡選坦克。他們照樣排名、照樣在表格裡有原本的任務；坦克是額外加的任務：一組一起在地圖上到處跑的人。每種輸出都會列出他們和下面寫的內容（空白就只列名字）。", tkExp: "說明（顯示在名字下方）", tkPh: "坦克需要知道的事（空白＝只列名字）", togT: "🔗 排在一起", togNote: "同一串的人，自動草稿會排進同一個建築（🔱 同一隊）——排名最高的那個人在哪，其他人就跟過去，和那邊排名最接近的人交換，人數不變。集結隊長不會被換走。", togNew: "+ 新增一串", togAdd: "+ 加人…",
    evPick: "活動：", evPickNote: "先選好活動——下面的 ③ 分組和 ④ 戰鬥分工表都會自動跟著換。", teamsL: "隊伍（欄位）", evFor: "這張表是：", evNone: "先選這張表是哪個活動的（或在 ③ 點活動）——會換成那個活動的階段、建築、提醒和草稿。", evOther: "這張表是 {ev} 的，但 ③ 選的是 {cur}。", evSwitch: "換成 {cur}（新的空白表）", confirmEv: "要開一張新的空白 {ev} 表嗎？目前的表會被取代（可以按 ↩️ 復原）。", triDraft: "🔱 三盟計畫草稿（4 個階段一次排好）", triNote: "使用 ③ 的 1–4 隊（照 Milk 的名次表，4 是其他人）。按鈕旁邊可以選排法。沒有隊長——每隊的人只列在最上面的階段，下面各階段只寫任務。3 隊在階段 3 留守。", syncTri: "📋 排版跟聯盟的計畫表一樣：每個階段一橫列，每隊一直欄。每一格 = 一隊：建築、隊員、任務；按 + 可以再加一格。全部都可以改；階段和隊伍名稱在「表格設定」裡改。",
    title: "④ 戰鬥分工表", note: "先點上方的名字，再點要放的格子（電腦上也可以直接拖曳）。點 × 移除。",
    ssDraft: "⚔️ 聖劍規則草稿（3 個階段一次排好）", setup: "表格設定", stages: "階段", targets: "目標", tlabels: "目標後面的括號說明", cols: "欄位名稱", sep: "（用逗號分隔）",
    shortNames: "簡短名字（去掉亗、Nexus 這些裝飾）",
    draft: "依排序自動排一份草稿", draftNote: "使用 ③ 裡 Attackers／Defenders 的人數。",
    clear: "清空表格", addGroup: "+ 新增組", addRow: "+ 新增列", delGroup: "刪除這組", dupRow: "複製這列", delRow: "刪除這列",
    pool: "人員 — 依分數建議的角色（先點名字，再點格子）", poolEmpty: "請先在 ② 勾選參戰的人。",
    xlsxIn: "📥 讀回 Excel", xlsxBad: "這不是從這一頁下載的 🔱 三盟爭霸表格 Excel（階段那幾列和隊伍那幾欄要保持原樣）。", xlsxAsk: "要用這個檔案的內容取代現在的表格嗎？（↩️ 復原可以回到原本的）",
    addText: "+ 文字", sync: "📋 每個階段（Phase 1、Phase 2、Stay behind…）各一張建築表，一列＝一個建築。同一個人可以出現在不同階段。階段名稱在「表格設定」裡改。", imp: "📥 貼上文字轉成表格", impNote: "把寫給 Discord 的分配文字整段貼進來（① ROYAL STABLES／* ⚔️ Attacker: Papa …）。名字會自動對到名單，對不到的會變成文字格。", impGo: "轉成表格", impBad: "這段文字裡找不到建築。", impDraft: "📝 放入草稿（依排序自動填人）", rem: "📌 提醒事項（會加在圖片和文字的最下面）", game: "🎮 複製到遊戲聊天", undo: "↩️ 復原", xlsx: "📊 下載 Excel", gameNote: "遊戲聊天一次只能貼一則：照順序一則一則複製、貼上。", gameOver: "⚠️ 超過遊戲的 512 字元——要縮短或拆成兩則", addB: "+ 新增建築", moveTo: "階段：", stay: "留守", textPrompt: "要加入的文字（例如 Stays behind）",
    image: "🖼️ 產生圖片", text: "📋 複製文字", toPost: "📢 拿去發公告", toSwap: "📋 更新已發布的公告",
    saveHint: "手機：長按圖片即可儲存。", download: "下載", close: "關閉",
    confirmClear: "確定清空整張表？", confirmDraft: "用新的草稿取代目前的表格？", copied: "已複製！",
    group: "組", picked: "已選：",
  },
};
const tt = (k) => (TT[lang] && TT[lang][k]) || TT.en[k];
const COL_KEYS = ["att", "stage", "target", "def", "join", "note"];
const PEOPLE_COLS = ["att", "def", "join"];
/* ④ is set up per event (Sherry, 2026-10-31: "the battle table should follow the plan, not start as Swordland"):
   TB.ev = "swordland" | "tri" | "" (not chosen yet). Each event has its own stages, buildings, columns, reminders and draft. */
const TB_EV = {
  swordland: () => tbDefault(),
  tri: () => ({ stages: "Stage 0 — Preparations 0:00–3:00, Stage 1 — Seize & Conquer 3:00–20:00, Stage 2 — Garrisons open 20:00–40:00, Stage 3 — Temple of Tides 40:00–60:00",
    targets: "18, 19, 21, 24, 27, 28, 29, 30, 31, Temple", short: true,
    tlabels: "Team 1 – Attack, Team 2 – Enemy Territory Hold, Team 3 – Home Defence, Team 4 – Support, Home Garrison, Enemy Garrison, Temple of Tides",
    rem: "Rules\n• R4s: set map labels before the battle begins.\n• Teams 1 and 2 go counter-clockwise; Team 3 clockwise (19, 28, 30); Team 4 takes the internal hubs 31, 27.\n• Team 1: be back at 21 before the Garrison stage opens.\n• Team 2 follows Team 1 and holds what it captured — no recaptures.\n• Temple of Tides: 4 enters first, 2 second, 1 last — the strongest Team 1 player enters last.\n• Team 3 stays home to defend our territory and Garrison 24.",
    teams: "Team 1 — Attack, Team 2 — Enemy Territory Hold, Team 3 — Home Defence, Team 4 — Support",
    cols: { att: "Lead", stage: "Stage", target: "Building", def: "Team", join: "Back-up", note: "Task" },
    show: { att: false, stage: true, target: true, def: true, join: false, note: true }, groups: [] }),   // 🔱 no leaders — teams and their tasks only (Sherry 10/31)
};
const EVN = (ev) => { const pr = PRESETS.find((x) => x.id === ev); return pr ? `${pr.emoji} ${pr.name[lang] || ptOf(pr.name.en)}` : ev; };
function tbSetEv(ev) { const d = TB_EV[ev](); for (const k of ["stages", "targets", "tlabels", "rem", "cols", "show", "short", "teams"]) if (d[k] !== undefined) TB[k] = d[k]; TB.groups = []; TB.ev = ev; }
/* ③ picked an event: an empty table becomes that event's table; a filled one of another event only shows a note (switching asks first) */
function tbFollow(pr) {
  if (!pr || !TB_EV[pr.id] || TB.ev === pr.id) { tbRender(); return; }
  if (!TB.groups.length) { tbSetEv(pr.id); tbSave(); }
  tbRender();
}
function tbDefault() {
  return {
    stages: "Phase 1, Phase 2 — after 15 mins, Stay behind", targets: "1, 2, 3, 4, 5, 6, 7", short: true,
    rem: "• Rally leaders: use the 2K gem buffs if possible (attack, lethality, defence, health, deployment).\n• Keep at least 2 players on buildings 1, 2 and 4.\n• If 3 or 7 is hit, focus on recapturing. Never trade a core building for kills.\n• Reinforce immediately when called. Join your assigned pair — don't wander.\n• Reinforcement - must reinforce TC where help is needed.\n• Garrison leaders: do not abandon buildings, appoint a strong garrison captain before leaving.\nJoiners\n• The building changes color when captured. Look around and be sure to collect the loot, highest points first.\n• Send any unused weak march to gather at the Undercellars when they open.\n• Don't leave troops at home unless below TC 30. Keep all marches busy.",   // 📌 reminders at the bottom (from the old Legion 1 post)
    tlabels: "Royal Stables, Bell Tower, Sanctum — near enemy, Sanctum — near home, Abbeys (4 total), Mercenary Camp, Hall of Reformation, Sword Shrine — heavy guard",
    cols: { att: "Attacker", stage: "Stage", target: "Building", def: "Defenders", join: "Joiners", note: "Note" },
    show: { att: true, stage: true, target: true, def: true, join: true, note: true },
    groups: [],
  };
}
let TB = tbMuted((() => { try { return Object.assign(tbDefault(), JSON.parse(localStorage.getItem(TB_LS)) || {}); } catch (e) { return tbDefault(); } })());
const tbSave = () => { tbFollow(TB); try { localStorage.setItem(TB_LS, JSON.stringify(TB)); } catch (e) {} histNote(); planTouched(); };
let tbPick = null;
let tbMsg = "";   // one line under the draft button, shown once (e.g. nobody ticked in ②)
const tbKeep = () => {};   // (the ↩️ undo below records every change by itself)
let tbUid = Date.now();
const newRow = (stage = "") => ({ id: ++tbUid, att: [], stage, target: "", def: [], join: [], note: "", pt: {}, tg: [] });
/* 📋 sections: TB.stages = the phases ("Phase 1, Phase 2, Stay behind"), each its own table of buildings.
   A group = one building row: { color, sec, rows: [{ target, tl, att, def, join, note }] } (rows stays an array so older copies still read it). */
const chipKey = (x) => x.kind === "p" ? "p:" + x.id : "t:" + x.text;
const stList = () => { const l = listOf(TB.stages); return l.length ? l : ["Phase 1"]; };
/* older saved tables → today's shape. Also run on a copy (planNorm), so the shared-plan save can tell "changed here" from "just tidied up" */
function tbSync(T = TB) {
  const nSt = (() => { const l = listOf(T.stages); return l.length ? l.length : 1; });
  if (T.ev == null) T.ev = (T.groups && T.groups.length) ? "swordland" : "";
  if (T.ev === "tri" && !T.teams) T.teams = TB_EV.tri().teams;   // tables from before were all Swordland's; an empty one waits for an event
  if (T.ev === "swordland" && /^\s*(Stage 1\s*,\s*Stage 2|Phase 1\s*,\s*Phase 2\s*,\s*Stay behind)\s*$/.test(T.stages || "")) T.stages = tbDefault().stages;   // the old default → the phases
  if (T.ev === "swordland" && T.cols.target === "Target") T.cols.target = "Building";
  if (T.tlabels === "Royal Stables, Bell Tower, Sanctum near enemy, Sanctum near home, Abbey, Mercenary Camp, Hall of Reformation, Centre") T.tlabels = tbDefault().tlabels;
  if (T.cols.att === "Attackers") T.cols.att = "Attacker";
  T.groups.forEach((g) => {
    if (!g.rows || !g.rows.length) g.rows = [{ ...newRow(), id: 1 }];
    g.rows.forEach((r) => { if (!r.target && r.tg && r.tg[0]) { r.target = r.tg[0].t || ""; r.tl = r.tl || r.tg[0].tl || ""; }
      const m = !r.tl && String(r.target || "").match(/^(.*?)\s*[(（](.+)[)）]\s*$/); if (m) { r.target = m[1]; r.tl = m[2]; } });   // "1 (Royal Stables)" → 1 + note
    if (g.rows.length > 1) {   // older "stage rows" → the first row's building, everyone in it
      const b = g.rows[0]; PEOPLE_COLS.forEach((k) => { const seen = new Set(), all = [];
        g.rows.forEach((r) => (r[k] || []).forEach((x) => { const key = chipKey(x); if (!seen.has(key)) { seen.add(key); all.push(x); } })); b[k] = all; });
      g.rows = [b]; }
    if (!(g.sec >= 0)) g.sec = 0;
    if (T.ev === "tri" && !(g.team >= 0)) { const m = String((g.rows[0] && g.rows[0].tl) || "").match(/team\s*([a-d])/i); g.team = m ? "abcd".indexOf(m[1].toLowerCase()) : 0; }   // 🔱 which team column
    if (g.sec >= nSt()) g.sec = nSt() - 1;
  });
  if (T.ev === "swordland" && typeof T.rem === "string") T.rem = T.rem.replace("• Keep scanning the entire map: when a building flips sides, grab the scattered loot before the enemy does.", "• The building changes color when captured. Look around and be sure to collect the loot, highest points first.").replace("• The building changes color when captured—look around and be sure to collect the loot, highest points first.", "• The building changes color when captured. Look around and be sure to collect the loot, highest points first.");   // 📌 loot reminder reworded (Sherry 2026-11-29)
  tbFollow(T);
}
/* ⚔️ Abbey 1–4 follow their Phase 1 team (Sherry 2026-11-15: "whatever changes we make in Phase 1 has to apply to all Abbeys"):
   Abbey 1 = Sanctum near home, 2 = Royal Stables, 3 = Sanctum near enemy, 4 = Bell Tower. g.follow = that team's g.key; the names are copied, never edited here */
/* 🛡️ Stay behind defenders follow their building's Phase 1 defenders (ELR / Sherry 2026-11-29: "stay behind 沒有被更新到"): g.defFollow = that team's
   g.key; plans made before this get the link from the building name. Royal Stables / Bell Tower: defenders only; the two Sanctums: defenders and joiners (tbLinkCols). */
const tbNormB = (x) => String(x || "").toLowerCase().replace(/[^a-z\p{L}0-9]+/gu, "");
/* the Sanctum teams stay behind whole (defenders + joiners, as in the 11/29 plan); Royal Stables / Bell Tower only leave their defenders (their joiners go to Phase 2) */
/* a Stay behind cell can be set free (Sherry 2026-12-26: "預設一樣之後可以去微調"): g.free[k] = that column keeps its own people from then on, until it is linked again */
const tbLinkAll = (g) => g.lk ? g.lk : g.defFollow === "enemy" || g.defFollow === "home" ? ["def", "join"] : ["def"];   // g.lk: drafts since 2026-12-27 link the joiners only
const tbLinkCols = (g) => tbLinkAll(g).filter((k) => !(g.free && g.free[k]));
function tbDefSrc(T, g) { return g.defFollow ? (T.groups || []).find((x) => x.key === g.defFollow && !x.follow) : null; }
function tbFollow(T = TB) {
  (T.groups || []).forEach((g) => { if (g.sec !== 2 || g.follow || g.defFollow !== undefined || !g.rows[0]) return;
    const src = (T.groups || []).find((x) => x.sec === 0 && x.key && !x.follow && x.rows[0] && tbNormB(x.rows[0].tl) === tbNormB(g.rows[0].tl));
    if (src) g.defFollow = src.key; });
  (T.groups || []).forEach((g) => { const src = tbDefSrc(T, g); if (src && g.rows[0] && src.rows[0]) tbLinkCols(g).forEach((k) => { g.rows[0][k] = src.rows[0][k].map((x) => ({ ...x })); }); });
  (T.groups || []).forEach((g) => { if (!g.follow) return;
    const src = T.groups.find((x) => x.key === g.follow && !x.follow), r = g.rows[0]; if (!r) return;
    PEOPLE_COLS.forEach((k) => { r[k] = src ? src.rows[0][k].map((x) => ({ ...x })) : []; });
    if (src) g.color = src.color; });
}
const gPut = (gi, k, chip) => TB.groups[gi].rows.forEach((r) => { if (!r[k].some((x) => chipKey(x) === chipKey(chip))) r[k].push({ ...chip }); });
const gDel = (gi, k, chip) => TB.groups[gi].rows.forEach((r) => { const j = r[k].findIndex((x) => chipKey(x) === chipKey(chip)); if (j >= 0) r[k].splice(j, 1); });

const memberById = (id) => (data && data.members.find((m) => String(m.id) === String(id))) || null;
function shortName(n) {
  const s = String(n || "").normalize("NFKC").replace(/nexus/gi, "").replace(/[亗卍〆『』「」【】〖〗★☆♛♚♕✿❀•·︎]/g, "").replace(/[^\p{L}\p{N} ._\-'’]/gu, "").replace(/\s+/g, " ").trim();
  return s || String(n || "");
}
/* 🧩 Sort a long note into the table (Sherry 2026-12-13: officers write one long note; it should land in the right rows, then they fine-tune).
   Keyword rules, no AI, sentence by sentence:
   - a building name (Stables, Bell, Sanctum (+ near enemy / near home), Shrine, Merc / Camp, Hall / Reformation, Abbey / abby) → that building's Note;
     a building or person in the first three words is the subject and decides alone
   - a person's name who is in the table → the Note of every row they are in (a role note sits next to where the person appears)
   - "phase 1" / "phase 2" / "stay behind" (the phase names) → keeps the above to that phase; with no building or person, every row of that phase
   - only he / his / they / it … → same places as the sentence before
   - nothing → 📌 reminders
   One sentence can go to several places. The result is shown first; places can be removed or added, then "Put into the table" appends it. */
let nsText = "", nsRes = null, nsDone = "";
const NS_KINDS = [["stables", /stables?\b/i], ["bell", /\bbell/i], ["sanctum", /sanct/i], ["shrine", /shrine/i], ["merc", /\bmerc|\bcamp\b/i], ["hall", /\bhall\b|reform/i], ["abbey", /\babb(e|y|ie)/i]];
const nsKind = (txt) => { for (const [k, re] of NS_KINDS) if (re.test(txt)) return k; return ""; };
const nsSide = (txt) => /enemy/i.test(txt) ? "enemy" : /home/i.test(txt) ? "home" : "";
const nsEsc = (x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function nsSort(text) {
  const sents = String(text || "").replace(/\r/g, "").split(/\n+|(?<=[.!?])\s+(?=\S)/).map((x) => x.trim().replace(/^[•*\-]\s*/, "")).filter((x) => /\p{L}/u.test(x));
  const st = stList().map((n, i) => { const num = (String(n).match(/\d+/) || [])[0]; return { i, re: num ? new RegExp(`\\b(phase|stage|p)\\s*${num}\\b`, "i") : /stay\s*behind|stay\b/i, full: String(n).toLowerCase() }; });
  const rows = TB.groups.map((g, gi) => { const r = g.rows[0] || {}; const names = new Set();
    PEOPLE_COLS.forEach((k) => (r[k] || []).forEach((x) => { const n = x.kind === "p" ? chipLabel(x) : x.text; if (n && String(n).trim().length >= 2) names.add(String(n).trim()); }));
    return { gi, sec: g.sec, kind: nsKind(r.tl || ""), side: nsSide(r.tl || ""), num: String(r.target || "").trim(), names: [...names] }; });
  let prev = null;
  return sents.map((sn) => {
    const low = sn.toLowerCase(), secs = st.filter((x) => x.re.test(sn) || (x.full.length > 3 && low.includes(x.full))).map((x) => x.i);
    const kinds = NS_KINDS.filter(([, re]) => re.test(sn)).map(([k]) => k), side = nsSide(sn);
    const nums = [...sn.matchAll(/(?:building|bldg|#|no\.?)\s*(\d)\b/gi)].map((m) => m[1]);
    const nameRe = (n) => new RegExp(`(^|[^\\p{L}\\p{N}])${nsEsc(n)}($|[^\\p{L}\\p{N}])`, "iu");
    // the subject: a building or person named in the first three words decides alone ("Sanctum teams … send to Bell Tower" → only the Sanctums)
    const words = (i) => sn.slice(0, i).split(/\s+/).filter(Boolean).length;
    const marks = [...NS_KINDS.map(([k, re]) => ({ k, i: sn.search(re) })), ...[...new Set(rows.flatMap((r) => r.names))].map((n) => { const m = sn.match(nameRe(n)); return { n, i: m ? m.index + m[1].length : -1 }; })].filter((x) => x.i >= 0).sort((x, y) => x.i - y.i);
    const subj = marks.length && words(marks[0].i) <= 2 ? marks[0] : null;
    let hit = rows.filter((r) => subj ? (subj.k ? r.kind === subj.k && !(r.kind === "sanctum" && side && r.side && r.side !== side) : r.names.includes(subj.n))
      : (r.kind && kinds.includes(r.kind) && !(r.kind === "sanctum" && side && r.side && r.side !== side)) || (r.num && nums.includes(r.num)) || r.names.some((n) => nameRe(n).test(sn)));
    if (secs.length) hit = hit.length ? hit.filter((r) => secs.includes(r.sec)) : rows.filter((r) => secs.includes(r.sec));
    // a person in 3 or more rows → 👤 Special roles instead of every row (Sherry 2026-12-13); a sentence naming only a phase → 📌 reminders
    const many = (n) => rows.filter((r) => r.names.includes(n)).length >= 3;
    const who = subj ? (subj.n ? [subj.n] : []) : [...new Set(rows.flatMap((r) => r.names))].filter((n) => nameRe(n).test(sn));
    const roleOf = who.filter(many);
    if (roleOf.length) hit = hit.filter((r) => !r.names.some((n) => roleOf.includes(n)) || (r.kind && kinds.includes(r.kind) && !subj));
    const phaseOnly = secs.length && !kinds.length && !who.length && !nums.length;
    if (phaseOnly) hit = [];
    let t = [...roleOf.map((n) => "role:" + n), ...hit.map((r) => "g" + r.gi), ...(phaseOnly ? secs.map((i) => "sec:" + i) : [])];
    if (!t.length && prev && !secs.length && /\b(he|his|him|she|her|they|them|their|this|that|it|its)\b/i.test(sn)) t = [...prev];
    if (!t.length) t = ["rem"];
    prev = t;
    return { s: sn, t: new Set(t) };
  });
}
function nsApply() {
  const rem = [];
  (nsRes || []).forEach(({ s: sn, t }) => t.forEach((k) => {
    if (k === "rem") { rem.push("• " + sn); return; }
    if (k.startsWith("sec:")) { const i = +k.slice(4); if (!Array.isArray(TB.secNotes)) TB.secNotes = []; const cur = String(TB.secNotes[i] || "").trim(); if (!cur.includes(sn)) TB.secNotes[i] = cur ? cur + " " + sn : sn; return; }
    if (k.startsWith("role:")) { const n = k.slice(5); if (!Array.isArray(TB.roles)) TB.roles = []; let e = TB.roles.find((x) => String(x.n || "").trim().toLowerCase() === n.toLowerCase());
      if (!e) { e = { n, t: "" }; TB.roles.push(e); } if (!String(e.t || "").includes(sn)) e.t = e.t ? String(e.t).trim() + " " + sn : sn; return; }
    const g = TB.groups[+k.slice(1)], r = g && g.rows[0]; if (!r) return;
    if (!String(r.note || "").includes(sn)) r.note = r.note ? r.note.trim() + "\n" + sn : sn;   // on its own line: older notes may not end with a full stop
  }));
  if (rem.length) TB.rem = (String(TB.rem || "").trim() ? String(TB.rem).trim() + "\n" : "") + rem.join("\n");
  const notes = new Set(), roles = new Set(); (nsRes || []).forEach((x) => x.t.forEach((k) => { if (k.startsWith("role:")) roles.add(k); else if (k !== "rem") notes.add(k); }));   // phase notes count as notes
  if (notes.size) TB.show.note = true;
  return { notes: notes.size, rem: rem.length, roles: roles.size };
}
function nsHtml() {
  if (!TB.groups.length) return "";
  const lab = (k) => k === "rem" ? tt("nsRem") : k.startsWith("role:") ? "👤 " + k.slice(5) : k.startsWith("sec:") ? `${stList()[+k.slice(4)] || "?"} · ${tt("nsWhole")}` : (() => { const g = TB.groups[+k.slice(1)]; return g ? `${stList()[g.sec] || ""} · ${bName(g.rows[0]) || "?"}` : "?"; })();
  const cnt = {}; TB.groups.forEach((g) => [...new Set(PEOPLE_COLS.flatMap((k) => ((g.rows[0] || {})[k] || []).map((x) => x.kind === "p" ? chipLabel(x) : x.text)))].forEach((n) => { if (n) cnt[n] = (cnt[n] || 0) + 1; }));
  const roleKeys = [...new Set([...rlList().map((r) => r.n), ...Object.keys(cnt).filter((n) => cnt[n] >= 3)])].map((n) => "role:" + n);
  const all = ["rem", ...roleKeys, ...stList().map((n, i) => "sec:" + i), ...TB.groups.map((g, gi) => "g" + gi)];
  return `<details class="tb-ns" style="margin-top:14px" open><summary><b>${esc(tt("nsT"))}</b></summary>
    <div class="muted" style="font-size:12px;margin:4px 0">${esc(tt("nsHelp"))}</div>
    <textarea data-nstext="1" style="display:block;width:100%;box-sizing:border-box;min-height:90px;font:inherit;font-size:13px">${esc(nsText)}</textarea>
    <div class="row" style="margin:6px 0"><button class="btn small" data-act="nsGo">${esc(tt("nsGo"))}</button></div>
    ${nsDone ? `<div style="margin:6px 0;font-size:13px;padding:6px 10px;border:1px solid #3c9a5f;border-radius:8px">✅ ${esc(nsDone)}</div>` : ""}
    ${nsRes && nsRes.length ? `<div class="muted" style="font-size:12px;margin:6px 0">${esc(tt("nsCheck"))}</div>` : ""}
    ${nsRes ? (nsRes.length ? `<div class="tb-nsres">${nsRes.map((x, i) => `<div style="border-top:1px solid var(--rule);padding:6px 0"><div style="font-size:13px">${esc(x.s)}</div>
      <div style="margin-top:4px">${[...x.t].map((k) => `<span class="tb-tc">${esc(lab(k))}<b data-act="nsTog" data-i="${i}" data-k="${k}">×</b></span>`).join("")}
      <select class="inp" data-nsadd="${i}" style="font-size:13px;display:block;width:100%;max-width:100%;box-sizing:border-box;margin-top:4px;padding:4px 8px"><option value="">${esc(tt("nsAdd"))}</option>${all.filter((k) => !x.t.has(k)).map((k) => `<option value="${k}">${esc(lab(k))}</option>`).join("")}</select></div></div>`).join("")}</div>
      <div class="row" style="margin:6px 0"><button class="btn primary small" data-act="nsApply">${esc(tt("nsApply"))}</button> <button class="btn small" data-act="nsCancel">${esc(tt("nsCancel"))}</button></div>` : `<div class="muted">${esc(tt("nsNone"))}</div>`) : ""}
  </details>`;
}
/* 👤 Special roles (Sherry 2026-12-13): someone who is in (nearly) every building — e.g. a defender who runs to every incoming rally — gets one line
   under the tables instead of the same sentence in every row. TB.roles = [{ n: name, t: what they do }]; shown in the picture, texts, Excel and announcement. */
const rlList = () => (Array.isArray(TB.roles) ? TB.roles : []).filter((r) => r && String(r.n || "").trim() && String(r.t || "").trim()).map((r) => ({ n: String(r.n).trim(), t: String(r.t).trim() }));
function rlHtml() {
  const L = Array.isArray(TB.roles) ? TB.roles : [];
  const names = [...new Set(TB.groups.flatMap((g) => PEOPLE_COLS.flatMap((k) => ((g.rows[0] || {})[k] || []).map((x) => x.kind === "p" ? chipLabel(x) : x.text))).filter(Boolean))];
  return `<div class="tb-rl" style="margin-top:14px"><b>${esc(tt("rlT"))}</b><div class="muted" style="font-size:12px;margin:2px 0 6px">${esc(tt("rlHelp"))}</div>
    <datalist id="tbRlNames">${names.map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
    ${L.map((r, i) => `<div style="border:1px solid var(--rule);border-radius:8px;padding:6px 8px;margin:6px 0"><div class="row" style="gap:6px;align-items:center"><input class="inp" list="tbRlNames" data-rl="${i}" data-rlf="n" value="${esc(r.n || "")}" placeholder="${esc(tt("rlName"))}" style="flex:1;min-width:0"><button class="btn small" data-act="rlDel" data-i="${i}">🗑</button></div>
      <textarea data-rl="${i}" data-rlf="t" style="display:block;width:100%;box-sizing:border-box;min-height:52px;margin-top:4px;font:inherit;font-size:13px">${esc(r.t || "")}</textarea></div>`).join("")}
    <button class="btn small" data-act="rlAdd">${esc(tt("rlAdd"))}</button></div>`;
}
/* 🔥 Tanks (Armada 2026-12-12, Swordland only): picked by hand BEFORE the draft, in TB.tanks (so plans, undo and versions keep them).
   They are taken out of the ranking, so Attackers / Defenders / Joiners are filled from everyone else; they are one group that roams the map, not on a building. */
function tkOn() { try { return !!TB && TB.ev !== "tri"; } catch (e) { return false; } }
function tkIds() { try { return tkOn() && Array.isArray(TB.tanks) ? TB.tanks : []; } catch (e) { return []; } }
function isTank(id) { return tkIds().some((x) => String(x) === String(id)); }
function tkNames() { return tkIds().map((id) => { const m = data && data.members.find((x) => String(x.id) === String(id)); return m ? chipLabel({ kind: "p", id: m.id }) : null; }).filter(Boolean); }
function tkNote() { return String(TB.tankNote || "").trim(); }   // empty until the officer writes it (Armada 2026-12-13: "just leave it blank and give me an option to fill it")
function tkHtml() {
  if (!tkOn()) return "";
  const ids = tkIds(), pool = ranking(true, false, true);
  const nm = (id) => { const m = data.members.find((x) => String(x.id) === String(id)); return m ? chipLabel({ kind: "p", id: m.id }) : String(id); };
  return `<div class="tb-tog tb-tk"><b>${esc(tt("tkT"))}</b><div class="muted" style="font-size:12px;margin-top:2px">${esc(tt("tkHelp"))}</div>
    <div class="tb-togrow">${ids.map((id) => `<span class="tb-tc">${esc(nm(id))}<b data-act="tkRm" data-id="${esc(String(id))}">×</b></span>`).join("")}
      <select data-tkadd="1"><option value="">${esc(tt("togAdd"))}</option>${pool.map((m) => `<option value="${esc(String(m.id))}">${esc(chipLabel({ kind: "p", id: m.id }))}</option>`).join("")}</select></div>
    <label class="f" style="display:block;margin-top:6px"><span class="muted" style="font-size:12px">${esc(tt("tkExp"))}</span><textarea data-set="tankNote" placeholder="${esc(tt("tkPh"))}" style="display:block;width:100%;box-sizing:border-box;min-height:52px;margin-top:2px;font:inherit;font-size:13px">${esc(tkNote())}</textarea></label></div>`;
}
/* 🔭 Scout & Coordinator (Sherry 2026-12-24: a job Armada's Swordland plan names on its own needs a place in the table).
   Same as 🔥 Tanks: Swordland only, picked by hand, an EXTRA job (they keep their place in the ranking and their building), with a note under the names. */
const XJ = [{ j: "sc", k: "scouts", n: "scoutNote", ic: "🔭", up: "SCOUT & COORDINATOR", term: "Scout & Coordinator" }];   // 🪙 Mercenary Officer taken out 2026-12-26 (Sherry: it is not a job anyone does — it comes with holding the building)
function xjIds(J) { try { return tkOn() && Array.isArray(TB[J.k]) ? TB[J.k] : []; } catch (e) { return []; } }
function xjNames(J) { return xjIds(J).map((id) => { const m = data && data.members.find((x) => String(x.id) === String(id)); return m ? chipLabel({ kind: "p", id: m.id }) : null; }).filter(Boolean); }
function xjNote(J) { return String(TB[J.n] || "").trim(); }
function xjOf(id) { return XJ.filter((J) => xjIds(J).some((x) => String(x) === String(id))); }
function xjHtml() {
  if (!tkOn()) return "";
  const pool = ranking(true, false, true);
  const nm = (id) => { const m = data.members.find((x) => String(x.id) === String(id)); return m ? chipLabel({ kind: "p", id: m.id }) : String(id); };
  return XJ.map((J) => `<div class="tb-tog tb-xj tb-xj-${J.j}"><b>${esc(tt(J.j + "T"))}</b><div class="muted" style="font-size:12px;margin-top:2px">${esc(tt(J.j + "Help"))}</div>
    <div class="tb-togrow">${xjIds(J).map((id) => `<span class="tb-tc">${esc(nm(id))}<b data-act="xjRm" data-j="${J.j}" data-id="${esc(String(id))}">×</b></span>`).join("")}
      <select data-xjadd="${J.j}"><option value="">${esc(tt("togAdd"))}</option>${pool.map((m) => `<option value="${esc(String(m.id))}">${esc(chipLabel({ kind: "p", id: m.id }))}</option>`).join("")}</select></div>
    <label class="f" style="display:block;margin-top:6px"><span class="muted" style="font-size:12px">${esc(tt("tkExp"))}</span><textarea data-set="${J.n}" placeholder="${esc(tt(J.j + "Ph"))}" style="display:block;width:100%;box-sizing:border-box;min-height:52px;margin-top:2px;font:inherit;font-size:13px">${esc(xjNote(J))}</textarea></label></div>`).join("");
}
function chipLabel(c) {
  if (c.kind === "t") return c.text;
  const m = memberById(c.id);
  const n = m ? m.name : "?";
  return TB.short ? shortName(n) : n;
}
const listOf = (s) => String(s || "").split(/[,，]/).map((x) => x.trim()).filter(Boolean);

/* how many places each person has in the WHOLE table: every phase and every building, copied ones (Abbeys, Stay behind) too (Armada 2026-12-13: "how many times did we use a player throughout the whole roster"). tbUseBy = the same per phase, for the chip's tooltip */
let tbUseBy = {};
function tbCounts() {
  const c = {}; tbUseBy = {};
  TB.groups.forEach((g) => g.rows.slice(0, 1).forEach((r) => PEOPLE_COLS.forEach((k) => (r[k] || []).forEach((x) => { if (x.kind !== "p") return; c[x.id] = (c[x.id] || 0) + 1; const b = tbUseBy[x.id] = tbUseBy[x.id] || {}; b[g.sec || 0] = (b[g.sec || 0] || 0) + 1; }))));   // rows of a group = the same people
  return c;
}
const tbUseTip = (id) => { const b = tbUseBy[id]; if (!b) return ""; const st = stList(); return Object.keys(b).sort((x, y) => x - y).map((si) => `${st[si] || "#" + (+si + 1)} ×${b[si]}`).join(" · "); };

function tbRender() {
  const host = $("tbCard"); if (!host || !data) return;
  const tgW = [window.scrollX, window.scrollY], tgO = $("tbg"), tgG = tgO ? [tgO.scrollLeft, tgO.scrollTop] : null, tgF = !!tgO && document.activeElement === tgO;   // a redraw must not move the page or the grid
  tbSync();
  const counts = tbCounts();
  const pool = ranking(), inPool = new Set(pool.map((m) => String(m.id)));
  // ⏳ not confirmed yet + 🔁 subs: never in a draft, but can be placed by hand when people are short (Sherry 2026-11-15); ❌ can't come: never listed
  const subPool = ranking(true, true, true).filter((m) => !inPool.has(String(m.id)) && subs.has(m.id));
  const swPreset = PRESETS.find((x) => x.id === (TB.ev === "tri" ? "tri" : "swordland"));   // suggested roles: the table's own event (🔱 Teams A–D)
  const roleGroups = presetGroups(swPreset);   // suggested Attackers / Defenders / Joiners by score
  const stageOpts = listOf(TB.stages), targetOpts = listOf(TB.targets);
  const cell = (g, gi, r, ri, k) => {
    const dsrc = tbLinkCols(g).includes(k) ? tbDefSrc(TB, g) : null;
    if (dsrc) return `<div class="tb-rocell"><span class="tb-lab">${{ att: "⚔️", def: "🛡️", join: "👥" }[k] || ""} ${esc(TB.cols[k])}:</span>${r[k].map((x) => `<span class="tb-chip${x.kind === "t" ? " txt" : ""}">${x.kind === "p" && !confirmed(x.id) ? "⏳ " : ""}${esc(chipLabel(x))}</span>`).join("")} <span class="muted tb-follow" style="display:inline">🔗 ${esc(tt("followDef").replace("{b}", bName(dsrc.rows[0]) || "?"))}</span> <span class="tb-add" data-unlink="1" data-g="${gi}" data-k="${k}">${esc(tt("unlink"))}</span></div>`;
    const fsrc = g.free && g.free[k] && tbLinkAll(g).includes(k) ? tbDefSrc(TB, g) : null;   // set free: its own people, with a way back
    const nc = (x) => x.kind === "p" && !confirmed(x.id);
    const chips = r[k].map((x, xi) => `<span class="tb-chip${x.kind === "t" ? " txt" : ""}${x.kind === "p" && subs.has(x.id) ? " is-sub" : ""}${nc(x) ? " not-conf" : ""}"${x.kind === "p" && subs.has(x.id) ? ` title="${esc(tr("sub"))}"` : ""} draggable="true" data-g="${gi}" data-r="${ri}" data-k="${k}" data-x="${xi}">${nc(x) ? (rep[x.id] === "n" ? "❌ " : "⏳ ") : ""}${esc(chipLabel(x))}${x.kind === "p" && subs.has(x.id) ? ` <b class="tb-subtag">${esc(tr("sub"))}</b>` : ""}<b class="tb-x" data-del="1">×</b></span>`).join("");
    return `<div class="tb-cell" data-g="${gi}" data-r="${ri}" data-k="${k}"><span class="tb-lab">${{ att: "⚔️", def: "🛡️", join: "👥" }[k] || ""} ${esc(TB.cols[k])}:</span>${chips}<span class="tb-add" data-g="${gi}" data-r="${ri}" data-k="${k}" data-addtext="1">${esc(tt("addText"))}</span>${fsrc ? `<span class="tb-add" data-relink="1" data-g="${gi}" data-k="${k}">${esc(tt("relink").replace("{b}", bName(fsrc.rows[0]) || "?"))}</span>` : ""}</div>`;
  };
  const cur = PRESETS.find((x) => x.id === activePreset);
  const evBar = `<div class="row tb-ev" style="margin:0 0 8px;gap:6px;align-items:center"><span class="muted">${esc(tt("evFor"))}</span>${Object.keys(TB_EV).map((k) => `<button class="btn small${TB.ev === k ? " on" : ""}" data-act="ev" data-ev="${k}">${esc(EVN(k))}</button>`).join("")}</div>`;
  if (!TB.ev) { host.innerHTML = `<h2>${esc(tt("title"))}</h2>${evBar}<div class="muted msg">${esc(tt("evNone"))}</div>`; return; }
  const other = cur && TB_EV[cur.id] && cur.id !== TB.ev ? `<div class="mv-warn tb-evwarn" style="margin:0 0 10px">${esc(tt("evOther").replace("{ev}", EVN(TB.ev)).replace("{cur}", EVN(cur.id)))} <button class="btn small" data-act="ev" data-ev="${cur.id}">${esc(tt("evSwitch").replace("{cur}", EVN(cur.id)))}</button></div>` : "";
  const tri = TB.ev === "tri";
  host.innerHTML = `
    <h2>${esc(tt("title"))} · ${esc(EVN(TB.ev))}</h2>${evBar}${other}
    ${(typeof planId !== "undefined" && planId && plans[planId] && !planCanEdit(plans[planId])) ? `<div class="mv-warn" style="margin:0 0 10px;font-weight:700">${esc(pl("edNo"))} ${esc(tt("roHint"))}</div>` : ""}
    <div class="muted msg" style="margin:0 0 4px">${esc(tt("note"))}</div><div class="muted msg" style="margin:0 0 10px">${esc(tt(tri ? "syncTri" : "sync"))}</div>
    <details class="tb-setup"><summary>${esc(tt("setup"))}</summary>
      <label class="f">${esc(tt("stages"))} <span class="muted">${esc(tt("sep"))}</span><input type="text" data-set="stages" value="${esc(TB.stages)}"></label>
      <label class="f">${esc(tt("targets"))} <span class="muted">${esc(tt("sep"))}</span><input type="text" data-set="targets" value="${esc(TB.targets)}"></label>
      <label class="f">${esc(tt("tlabels"))} <span class="muted">${esc(tt("sep"))}</span><input type="text" data-set="tlabels" value="${esc(TB.tlabels || "")}"></label>
      ${TB.ev === "tri" ? `<label class="f">${esc(tt("teamsL"))} <span class="muted">${esc(tt("sep"))}</span><input type="text" data-set="teams" value="${esc(TB.teams || "")}"></label>` : ""}
      <div class="f">${esc(tt("cols"))}</div>
      <div class="tb-cols">${COL_KEYS.filter((k) => k !== "stage").map((k) => `<label><input type="checkbox" data-show="${k}" ${TB.show[k] ? "checked" : ""}><input type="text" data-col="${k}" value="${esc(TB.cols[k])}"></label>`).join("")}</div>
      <label class="row" style="margin-top:8px"><input type="checkbox" data-set="short" ${TB.short ? "checked" : ""}> ${esc(tt("shortNames"))}</label>
    </details>
    ${tkHtml()}
    ${xjHtml()}
    ${togHtml()}
    <div class="row" style="margin:10px 0">
      ${tri ? `<button class="btn" data-act="triDraft">${esc(tt("triDraft"))}</button> <label class="tb-ver">${esc(tt("ssVer"))} <select data-trivver="1"><option value="1"${TB.triVer === "2" ? "" : " selected"}>${esc(tt("triV1"))}</option><option value="2"${TB.triVer === "2" ? " selected" : ""}>${esc(tt("triV2"))}</option></select></label>` : `<button class="btn" data-act="ssDraft">${esc(tt("ssDraft"))}</button>`}
    </div>
    ${tbMsg ? `<div class="mv-warn tb-msg" style="margin:0 0 8px;font-weight:700">⚠️ ${esc(tbMsg)}</div>` : ""}
    <div class="muted" style="font-size:12px;margin:-4px 0 8px">${esc(tt(tri ? "triNote" : "ssNote"))}</div>
    ${(() => { const bad = [...new Set(TB.groups.flatMap((g) => PEOPLE_COLS.flatMap((k) => g.rows[0][k])).filter((x) => x.kind === "p" && !confirmed(x.id)).map((x) => String(x.id)))];
      return bad.length ? `<div class="mv-warn tb-ncwarn" style="margin:0 0 10px">⚠️ ${esc(tt("ncWarn").replace("{n}", bad.length))}: ${esc(bad.map((id) => chipLabel({ kind: "p", id: Number(id) || id })).join(", "))} <button class="btn small" data-act="ncDel">${esc(tt("ncDel"))}</button></div>` : ""; })()}
    <div class="tb-stickwrap"><div class="tb-sticky"><div class="tb-pool-h">${esc(tt("pool"))}${tbPick ? ` · <b>${esc(tt("picked"))} ${esc(chipLabel(tbPick))}</b>` : ""}</div>
    <div class="tb-counts">${swPreset.groups.map((g, gi) => g.count == null ? "" : `<label>${esc(g.name[lang] || ptOf(g.name.en))} <input type="number" min="0" max="99" data-rolecount="${gi}" value="${groupCount(swPreset, gi)}"></label>`).join("")}</div>
    <div class="tb-pool">${pool.length ? roleGroups.map(({ g, list }, ri) => list.length ? `<div class="tb-role r${ri}"><div class="tb-role-h">${esc(g.name[lang] || ptOf(g.name.en))} <span>(${list.length})</span></div>${list.map((m) => `<span class="tb-chip pool r${ri}${tbPick && tbPick.kind === "p" && String(tbPick.id) === String(m.id) ? " on" : ""}" draggable="true" data-pid="${m.id}">${esc(TB.short ? shortName(m.name) : m.name)}${counts[m.id] ? `<i title="${esc(tbUseTip(m.id))}">${counts[m.id]}</i>` : ""}</span>`).join("")}</div>` : "").join("") : `<span class="muted">${esc(tt("poolEmpty"))}</span>`}${subPool.length ? `<div class="tb-role rsub"><div class="tb-role-h">${esc(tt("unc"))} <span>(${subPool.length})</span></div>${subPool.map((m) => `<span class="tb-chip pool rsub${tbPick && tbPick.kind === "p" && String(tbPick.id) === String(m.id) ? " on" : ""}" draggable="true" data-pid="${m.id}">${confirmed(m.id) ? "" : "⏳ "}${esc(TB.short ? shortName(m.name) : m.name)}${subs.has(m.id) ? ` <b class="tb-subtag">${esc(tr("sub"))}</b>` : ""}${counts[m.id] ? `<i title="${esc(tbUseTip(m.id))}">${counts[m.id]}</i>` : ""}</span>`).join("")}</div>` : ""}</div></div>
    <div class="row tb-edit" style="margin:8px 0 4px"><button class="btn small" data-act="clear">${esc(tt("clear"))}</button> <button class="btn small" data-act="undo" ${hist.length ? "" : "disabled"}>${esc(tt("undo"))}</button><span class="cb-vw">${[[0, "vC"], [1, "vT"]].map(([v, k]) => `<button type="button" class="btn small${!!tbSheet === !!v ? " on" : ""}" data-act="sheet" data-v="${v}">${esc(tgT(k))}</button>`).join("")}</span></div>
    ${tbSheet ? tgHtml() : tri ? tbTriGrid(cell) : `<div class="tb-tbl" style="--tbcols:${[TB.show.target ? "clamp(230px,19vw,300px)" : "44px", ...PEOPLE_COLS.filter((k) => TB.show[k]).map((k) => `minmax(0,${{ att: ".8fr", def: "1fr", join: "1.5fr" }[k]})`), ...(TB.show.note ? ["minmax(0,1.3fr)"] : []), "150px"].join(" ")}">${stList().map((sn, si) => `<h3 class="tb-sec">${esc(sn)}</h3><label class="tb-cell tb-notel tb-secnote" style="display:flex;margin:0 0 8px"><span class="tb-lab">📝 ${esc(tt("secNote"))}:</span><input class="tb-note" data-secnote="${si}" value="${esc((Array.isArray(TB.secNotes) ? TB.secNotes : [])[si] || "")}"></label><div class="tb-thead"><span>${TB.show.target ? esc(TB.cols.target) : ""}</span>${PEOPLE_COLS.filter((k) => TB.show[k]).map((k) => `<span>${{ att: "⚔️", def: "🛡️", join: "👥" }[k] || ""} ${esc(TB.cols[k])}</span>`).join("")}${TB.show.note ? `<span>📝 ${esc(TB.cols.note)}</span>` : ""}<span></span></div>${TB.groups.map((g, gi) => g.sec !== si ? "" : `
      <div class="tb-group" style="border-color:${g.color};background:color-mix(in srgb, ${g.color} 22%, var(--panel))">
        ${g.rows.slice(0, 1).map((r, ri) => `
        <div class="tb-ghead">
          ${TB.show.target ? `<input class="tb-num" list="tbTargets" data-g="${gi}" data-r="${ri}" data-field="target" value="${esc(r.target || "")}" placeholder="#" title="${esc(TB.cols.target)}"><input class="tb-name" list="tbTLabels" data-g="${gi}" data-r="${ri}" data-field="tl" value="${esc(r.tl || "")}" placeholder="${esc(TB.cols.target)}">` : ""}
          <button class="btn small" data-act="delGroup" data-g="${gi}" title="${esc(tt("delGroup"))}">🗑</button>
        </div>
        ${g.follow ? `<div class="muted tb-follow">🔗 ${esc(tt("follow").replace("{b}", (() => { const src = TB.groups.find((x) => x.key === g.follow && !x.follow); return src ? bName(src.rows[0]) || "?" : "?"; })()))}</div>${PEOPLE_COLS.filter((k) => TB.show[k]).map((k) => `<div class="tb-rocell"><span class="tb-lab">${{ att: "⚔️", def: "🛡️", join: "👥" }[k] || ""} ${esc(TB.cols[k])}:</span>${r[k].map((x) => `<span class="tb-chip${x.kind === "t" ? " txt" : ""}">${x.kind === "p" && !confirmed(x.id) ? "⏳ " : ""}${esc(chipLabel(x))}</span>`).join("")}</div>`).join("")}`
          : PEOPLE_COLS.filter((k) => TB.show[k]).map((k) => cell(g, gi, r, ri, k)).join("")}
        ${TB.show.note ? `<label class="tb-cell tb-notel"><span class="tb-lab">📝 ${esc(TB.cols.note)}:</span><textarea class="tb-note" rows="${Math.min(10, Math.max(1, String(r.note || "").split("\n").length))}" data-g="${gi}" data-r="${ri}" data-field="note">${esc(r.note || "")}</textarea></label>` : ""}
        <div class="tb-swatches">${TB_COLORS.map((c) => `<span class="tb-sw${c === g.color ? " on" : ""}" style="background:${c}" data-color="${c}" data-g="${gi}"></span>`).join("")}
          ${stList().length > 1 ? `<label class="muted" style="margin-left:auto;font-size:12px">${esc(tt("moveTo"))} <select class="tb-secsel" data-gsec="${gi}">${stList().map((n, i) => `<option value="${i}"${i === g.sec ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>` : ""}</div>`).join("")}
      </div>`).join("")}
    <div class="row" style="margin:6px 0 4px"><button class="btn small" data-act="addGroup" data-sec="${si}">${esc(tt("addB"))}</button></div>`).join("")}</div>`}
    </div>
    ${nsHtml()}
    ${rlHtml()}
    <label class="f" style="display:block;margin-top:14px"><b>${esc(tt("rem"))}</b><textarea data-set="rem" style="display:block;width:100%;box-sizing:border-box;min-height:150px;margin-top:4px;font:inherit;font-size:13px">${esc(TB.rem || "")}</textarea></label>
    <div class="row" style="margin-top:14px">
      <button class="btn primary" data-act="image">${esc(tt("image"))}</button>
      <button class="btn" data-act="text">${esc(tt("text"))}</button>
      <button class="btn" data-act="game">${esc(tt("game"))}</button>
      <button class="btn" data-act="xlsx">${esc(tt("xlsx"))}</button>
      ${tri && !(typeof planId !== "undefined" && planId && plans[planId] && !planCanEdit(plans[planId])) ? `<button class="btn" data-act="xlsxIn">${esc(tt("xlsxIn"))}</button>` : ""}
    </div>
    <datalist id="tbStages">${stageOpts.map((s) => `<option value="${esc(s)}">`).join("")}</datalist>
    <datalist id="tbTLabels">${listOf(TB.tlabels).map((s) => `<option value="${esc(s)}">`).join("")}</datalist>
    <datalist id="tbTargets">${targetOpts.map((s) => `<option value="${esc(s)}">`).join("")}</datalist>`;
  tbMsg = "";
  tgAfter(tgW, tgG, tgF);
}

/* ===== 📊 ④ as a spreadsheet (Sherry 2026-12-31, after the same for 🏰 Castle Battle groups: "try the same thing on the roster"). The same table, drawn as
   a grid for the events with one row per building (not 🔱 Tri-Alliance Clash, which has its own team grid and Excel read-back): a band per phase, then one
   row per building — #, building, attacker, defenders, joiners, note — and a + row that adds a building when typed in. Click a cell and type; several names
   in one cell are separated by commas; arrows / Tab / Enter; a range with the mouse or Shift; copy / cut / paste as tab-separated text (to and from Excel or
   Google Sheets); Delete; Ctrl+Z = the page's own ↩️ undo. A click on a people cell opens the people list next to it: search, click a name to add it, click
   again to take it out. Cells copied from another row show 🔗 (a Stay behind cell can be unlinked in the cell; Abbeys cannot). Colours and "move to phase" stay in 🗂️ Cards.
   🔱 Tri-Alliance Clash: its own layout in the same grid — see tgTri below. ===== */
const TGT = {
  en: { vC: "🗂️ Cards", vT: "📊 Table", rkT: "Place in the ② ranking", hintTri: "🔱 One row per stage, one column per team — the same sheet as the Excel file. Click a cell and type or paste: first the building line, then people lines like “{p}: name, name”, then the task; an empty line starts a second block. Enter saves, Alt+Enter is a new line. Copy and paste work with Excel and Google Sheets, also whole blocks of cells. A click on a cell opens the people list (it adds to “{p}”). Colours and moving a block to another stage stay in 🗂️ Cards.", hint: "Works like a spreadsheet: click a cell and type; several names in one cell are separated by commas. Arrow keys, Tab and Enter move; Ctrl+C / X / V copy, cut and paste, also to and from Excel or Google Sheets; Delete empties; Ctrl+Z undoes. A click on a people cell opens the people list: search, click a name to add it, click again to take it out. Typing in a + row adds a building. Colours and moving a building to another phase are in 🗂️ Cards.", q: "Search a name…", none: "No one found", lock: "Copied from this building's Phase 1 row. Click 🔗 ✕ in the cell to unlink it and change it here", lockF: "Abbeys always copy their Phase 1 team: change it on that row", unl: "Unlink: this cell keeps its own people from now on", rel: "Link again: copy the Phase 1 row again" },
  zh: { vC: "🗂️ 卡片", vT: "📊 表格", rkT: "在 ② 排名裡的名次", hintTri: "🔱 一列一個階段、一欄一隊，跟 Excel 檔是同一張表。點一格直接打字或貼上：先寫建築那一行，再寫人員行，像「{p}: 名字, 名字」，最後寫任務；空一行就是第二個區塊。Enter 儲存，Alt+Enter 在格子裡換行。可以跟 Excel、Google 試算表互相複製貼上，一次貼好幾格也行。點一格會跳出人員選單（加到「{p}」那一行）。顏色、把區塊移到別的階段，仍在 🗂️ 卡片 裡做。", hint: "跟試算表一樣用：點一格直接打字；同一格有好幾個名字時用逗號分開。方向鍵、Tab、Enter 移動；Ctrl+C／X／V 複製、剪下、貼上，也可以跟 Excel 或 Google 試算表互相貼；Delete 清空；Ctrl+Z 復原。點放人的格子會跳出人員選單：可以搜尋，點名字加進去，再點一次拿掉。在「+」那一列打字會新增一個建築。顏色和把建築移到別的階段在 🗂️ 卡片 裡改。", q: "搜尋名字…", none: "找不到", lock: "這格是從這棟建築第一階段那一列複製來的。按格子裡的 🔗 ✕ 就解除連結，可以在這裡改", lockF: "修道院一律跟著第一階段的隊伍：到那一列改", unl: "解除連結：這格之後自己記人", rel: "重新連結：再跟著第一階段那一列" },
  pt: { vC: "🗂️ Cartões", vT: "📊 Tabela", rkT: "Posição no ranking ②", hintTri: "🔱 Uma linha por fase, uma coluna por equipe — a mesma planilha do arquivo Excel. Clique numa célula e digite ou cole: primeiro a linha do edifício, depois linhas de pessoas como “{p}: nome, nome”, depois a tarefa; uma linha vazia começa um segundo bloco. Enter salva, Alt+Enter faz uma nova linha. Copiar e colar funcionam com o Excel e o Google Sheets, também blocos inteiros de células. Um clique numa célula abre a lista de pessoas (ela adiciona em “{p}”). Cores e mover um bloco para outra fase continuam em 🗂️ Cartões.", hint: "Funciona como uma planilha: clique em uma célula e digite; vários nomes na mesma célula são separados por vírgulas. Setas, Tab e Enter movem; Ctrl+C / X / V copiam, recortam e colam, também de e para o Excel ou o Google Sheets; Delete esvazia; Ctrl+Z desfaz. Um clique numa célula de pessoas abre a lista de pessoas: pesquise, clique num nome para adicionar, clique de novo para tirar. Digitar numa linha + adiciona um edifício. Cores e mover um edifício para outra fase ficam em 🗂️ Cartões.", q: "Buscar um nome…", none: "Ninguém encontrado", lock: "Copiado da linha da Fase 1 deste edifício. Clique em 🔗 ✕ na célula para desvincular e mudar aqui", lockF: "As Abadias sempre copiam a equipe da Fase 1: mude naquela linha", unl: "Desvincular: esta célula guarda as próprias pessoas a partir de agora", rel: "Vincular de novo: copiar outra vez a linha da Fase 1" },
  ar: { vC: "🗂️ بطاقات", vT: "📊 جدول", rkT: "الترتيب في قائمة ②", hintTri: "🔱 صف لكل مرحلة وعمود لكل فريق — نفس ورقة ملف Excel. اضغط خلية واكتب أو الصق: أولاً سطر المبنى، ثم أسطر الأشخاص مثل «{p}: اسم, اسم»، ثم المهمة؛ السطر الفارغ يبدأ قسماً ثانياً. Enter يحفظ وAlt+Enter سطر جديد. النسخ واللصق يعملان مع Excel وGoogle Sheets، ولعدة خلايا معاً. الضغط على خلية يفتح قائمة الأشخاص (تضيف إلى «{p}»). الألوان ونقل قسم إلى مرحلة أخرى يبقيان في 🗂️ بطاقات.", hint: "يعمل مثل جدول البيانات: اضغط خلية واكتب؛ الأسماء المتعددة في خلية واحدة تُفصل بفواصل. الأسهم وTab وEnter للتنقل؛ Ctrl+C / X / V للنسخ والقص واللصق، ومن وإلى Excel أو Google Sheets أيضًا؛ Delete للتفريغ؛ Ctrl+Z للتراجع. الضغط على خلية أشخاص يفتح قائمة الأشخاص: ابحث، اضغط اسمًا لإضافته، واضغط مرة أخرى لإزالته. الكتابة في صف + تضيف مبنى. الألوان ونقل مبنى إلى مرحلة أخرى في 🗂️ بطاقات.", q: "ابحث عن اسم…", none: "لا أحد", lock: "منسوخة من صف المرحلة 1 لهذا المبنى. اضغط 🔗 ✕ داخل الخلية لفصلها وتغييرها هنا", lockF: "الأديرة تنسخ دائماً فريق المرحلة 1: غيّرها في ذلك الصف", unl: "فصل: هذه الخلية تحتفظ بأشخاصها من الآن", rel: "ربط من جديد: نسخ صف المرحلة 1 مرة أخرى" },
  ko: { vC: "🗂️ 카드", vT: "📊 표", rkT: "② 순위에서의 등수", hintTri: "🔱 단계마다 한 줄, 팀마다 한 열 — Excel 파일과 같은 표예요. 칸을 누르고 입력하거나 붙여넣어요: 먼저 건물 줄, 그다음 “{p}: 이름, 이름” 같은 사람 줄, 마지막에 임무; 빈 줄은 두 번째 블록의 시작이에요. Enter는 저장, Alt+Enter는 칸 안에서 줄바꿈. Excel, Google 스프레드시트와 복사·붙여넣기가 되고 여러 칸을 한 번에 붙여도 돼요. 칸을 누르면 사람 목록이 열려요(“{p}” 줄에 추가). 색과 블록을 다른 단계로 옮기기는 🗂️ 카드에서 해요.", hint: "스프레드시트처럼 사용해요: 칸을 누르고 바로 입력; 한 칸에 이름이 여러 개면 쉼표로 구분. 방향키, Tab, Enter로 이동; Ctrl+C / X / V로 복사, 잘라내기, 붙여넣기 — Excel이나 Google 스프레드시트와도 가능; Delete로 비우기; Ctrl+Z로 되돌리기. 사람 칸을 누르면 사람 목록이 열려요: 검색하고, 이름을 누르면 추가, 다시 누르면 빼기. + 줄에 입력하면 건물이 추가돼요. 색과 건물을 다른 단계로 옮기는 것은 🗂️ 카드에서.", q: "이름 검색…", none: "없음", lock: "이 건물의 1단계 줄에서 복사된 칸이에요. 칸 안의 🔗 ✕ 를 누르면 연결이 풀리고 여기서 바꿀 수 있어요", lockF: "수도원은 항상 1단계 팀을 따라가요: 그 줄에서 바꿔요", unl: "연결 풀기: 이제 이 칸은 자기 사람을 따로 가져요", rel: "다시 연결: 1단계 줄을 다시 따라가요" },
};
const tgT = (k) => String((TGT[lang] || TGT.en)[k] || TGT.en[k]).replaceAll("{p}", (typeof TB !== "undefined" && TB && TB.cols && tgPCol() && TB.cols[tgPCol()]) || "Team");
let tbSheet = (() => { try { const v = localStorage.getItem("nxs-tb-sheet"); return v != null ? v === "1" : window.innerWidth >= 900; } catch (e) { return false; } })();
const TG = { r: 1, c: 0, r2: 1, c2: 0, edit: null, end: null, drag: false, focus: false, pick: false, q: "" };
const tgOn = () => tbSheet && !!TB.ev;
/* 🔱 Tri-Alliance Clash in table mode (Sherry 2026-12-31): the alliance's sheet itself — one row per stage, one column per team. A cell is that
   team's text for that stage, written as in the Excel file: building line, "Team: a, b" people lines, then the task; an empty line starts a
   second block. Typed or pasted text is read back with the Excel reader's rules (tbTriCellIn). */
const tgTri = () => TB.ev === "tri";
const tgTriCell = (si, ti) => TB.groups.filter((g) => g.sec === si && (g.team || 0) === ti);
const tgPCol = () => (TB.show.def ? "def" : PEOPLE_COLS.find((k) => TB.show[k])) || null;   // where the people list puts a name: "Team" (the draft keeps everyone there)
function tgTriParts(si, ti) { const teams = teamList(), P = [];
  tgTriCell(si, ti).forEach((x, k) => { const r = x.rows[0]; if (k) P.push({ t: "", b: false });
    const lab = sameTeam(r.tl, teams[ti]) ? "" : r.tl || "", head = [String(r.target || "").trim(), lab].filter(Boolean).filter(sameOnce).join(" · ");
    if (TB.show.target && head) P.push({ t: head, b: true });
    PEOPLE_COLS.filter((c) => TB.show[c] && r[c].length).forEach((c) => P.push({ t: `${TB.cols[c]}: ${r[c].map(chipLabel).join(", ")}`, b: false, p: c }));
    if (TB.show.note && (r.note || "").trim()) P.push({ t: r.note.trim().replace(/\n\s*\n+/g, "\n"), b: false }); });
  return P; }
function tgTriSet(si, ti, v) { const teams = teamList(), was = tgTriCell(si, ti);
  const known = new Map(); TB.groups.forEach((g) => g.rows.forEach((r) => PEOPLE_COLS.forEach((k) => (r[k] || []).forEach((c) => { if (!known.has(chipLabel(c))) known.set(chipLabel(c), c); }))));
  const chip = (n) => { const c = known.get(n); return c ? { ...c } : tgChips(n)[0] || { kind: "t", text: n.slice(0, 60) }; };
  const labOf = PEOPLE_COLS.map((k) => [k, String(TB.cols[k] || "").trim().toLowerCase()]).filter(([, l]) => l);
  const P = String(v ?? "").replace(/\r/g, "").split("\n").map((t) => ({ t: t.trim(), b: null })), made = tbTriCellIn(P, was, si, ti, teams, chip, labOf);
  const at = was.length ? TB.groups.indexOf(was[0]) : TB.groups.length; TB.groups = TB.groups.filter((g) => !was.includes(g)); TB.groups.splice(Math.min(at, TB.groups.length), 0, ...made); }
const tgCan = () => !(typeof planId !== "undefined" && planId && plans[planId] && !planCanEdit(plans[planId]));
const tgCols = () => tgTri() ? teamList().map((t, ti) => ti) : [...(TB.show.target ? ["target", "tl"] : []), ...PEOPLE_COLS.filter((k) => TB.show[k]), ...(TB.show.note ? ["note"] : [])];
function tgRows() { if (tgTri()) return stList().map((name, si) => ({ t: "st", si, name })); const R = []; stList().forEach((name, si) => { R.push({ t: "sec", si, name }); TB.groups.forEach((g, gi) => { if (g.sec === si) R.push({ t: "g", si, gi }); }); R.push({ t: "new", si }); }); return R; }
const tgIsP = (k) => PEOPLE_COLS.includes(k);
const tgLocked = (g, k) => tgIsP(k) && (!!g.follow || (tbLinkCols(g).includes(k) && !!tbDefSrc(TB, g)));
const tgPk = (k) => tgTri() ? !!tgPCol() : tgIsP(k);   // does this column take people from the list
const tgVal = (row, k) => { if (row && row.t === "st") return tgTriParts(row.si, k).map((x) => x.t).join("\n"); if (!row || row.t !== "g") return ""; const r = TB.groups[row.gi].rows[0]; return tgIsP(k) ? r[k].map(chipLabel).join(", ") : String(r[k] || ""); };
const tgNorm = (x) => String(x || "").normalize("NFKC").toLowerCase().replace(/[\s\u200b-\u200f\u3000]+/g, "");
function tgPeople() { const pool = ranking(), inP = new Set(pool.map((m) => String(m.id))); return pool.concat(ranking(true, true, true).filter((m) => !inP.has(String(m.id)) && subs.has(m.id))); }
/* text of a people cell → chips: a name that matches exactly one person of the list is that person, anything else stays as text */
function tgChips(txt) { const ppl = tgPeople(), out = [], seen = new Set();
  String(txt || "").split(/[,，;；\n\r\t]+/).map((x) => x.trim()).filter(Boolean).forEach((raw) => { const n = tgNorm(raw);
    let hit = ppl.filter((m) => tgNorm(m.name) === n || tgNorm(shortName(m.name)) === n); if (!hit.length && n.length >= 3) hit = ppl.filter((m) => tgNorm(m.name).includes(n));
    const chip = hit.length === 1 ? { kind: "p", id: hit[0].id } : { kind: "t", text: raw.slice(0, 60) }, key = chipKey(chip); if (!seen.has(key)) { seen.add(key); out.push(chip); } });
  return out; }
const tgNewG = (si) => { TB.groups.push({ color: TB_COLORS[TB.groups.length % TB_COLORS.length], sec: si, rows: [newRow()] }); return TB.groups[TB.groups.length - 1]; };
/* write cells: [{ row, k, v }] (row = an entry of tgRows(); a "new" row makes its building once per row.n) — one save, one undo step */
function tgWrite(ch) {
  if (!tgCan()) return; const made = new Map(); let did = false;
  for (const { row, k, v } of ch) { let g = null;
    if (row.t === "st") { if (String(v ?? "").trim() !== tgVal(row, k).trim()) { tgTriSet(row.si, k, v); did = true; } continue; }
    if (row.t === "g") g = TB.groups[row.gi];
    else if (row.t === "new") { if (!String(v ?? "").trim()) continue; const key = row.si + ":" + (row.n || 0); if (!made.has(key)) made.set(key, tgNewG(row.si)); g = made.get(key); }
    if (!g || tgLocked(g, k)) continue; const r = g.rows[0];
    if (tgIsP(k)) r[k] = tgChips(v); else if (k === "note") r.note = String(v ?? "").replace(/\r/g, ""); else r[k] = String(v ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 60);
    did = true; }
  TG.focus = true; if (did) tbSave(); tbRender();
}
function tgTriHtml() {
  const teams = teamList(), rows = tgRows();
  const cell = (si, ti) => { const G = tgTriCell(si, ti), teamsL = teamList(); return G.map((g) => { const r = g.rows[0], lab = sameTeam(r.tl, teamsL[ti]) ? "" : r.tl || "", head = [String(r.target || "").trim(), lab].filter(Boolean).filter(sameOnce).join(" · ");
    return `<div class="tbg-blk" style="--tbg:${esc(g.color || "transparent")}">${TB.show.target && head ? `<b>${esc(head)}</b>` : ""}${PEOPLE_COLS.filter((c) => TB.show[c] && r[c].length).map((c) => `<div><span class="muted">${esc(TB.cols[c])}:</span> ${r[c].map((x) => `<bdi${x.kind === "t" ? ' class="cbs-free"' : ""}>${esc(chipLabel(x))}</bdi>`).join(", ")}</div>`).join("")}${TB.show.note && (r.note || "").trim() ? `<div class="tbg-task">${esc(r.note.trim())}</div>` : ""}</div>`; }).join(""); };
  return `<div class="muted msg" style="margin:0 0 6px">${esc(tgT("hintTri"))}</div><div class="cbs-wrap tbg tbg-triw" id="tbg" tabindex="0"><table class="cbs tbg-tri"><thead><tr><th>${esc(TB.cols.stage)}</th>${teams.map((t) => `<th>${esc(t)}</th>`).join("")}</tr></thead><tbody>${rows.map((row, ri) => `<tr><th class="tbg-st">${esc(row.name)}</th>${teams.map((t, ci) => `<td data-r="${ri}" data-c="${ci}">${cell(row.si, ci)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function tgHtml() {
  if (tgTri()) return tgTriHtml();
  const cols = tgCols(), rows = tgRows(), ed = tgCan(), lab = (k) => ({ target: "#", tl: TB.cols.target, att: "⚔️ " + TB.cols.att, def: "🛡️ " + TB.cols.def, join: "👥 " + TB.cols.join, note: "📝 " + TB.cols.note })[k]; let n = 0;
  const cell = (g, k, gi) => { const r = g.rows[0]; if (k === "note") return r.note ? `<div class="tbg-clip" title="${esc(r.note)}">${esc(r.note)}</div>` : ""; if (!tgIsP(k)) return esc(String(r[k] || ""));
    const lk = tgLocked(g, k), un = lk && !g.follow && tgCan(), re = !lk && !g.follow && tgCan() && g.free && g.free[k] && tbLinkAll(g).includes(k) && tbDefSrc(TB, g);   // 🛡️ Stay behind: unlink / link again right in the cell (Sherry 2026-12-31: the link in 🗂️ Cards was not findable)
    return (un ? `<span class="tbg-ul" data-unlink="1" data-g="${gi}" data-k="${k}" title="${esc(tgT("unl"))}">🔗 ✕</span> ` : lk ? "🔗 " : "") + (re ? `<span class="tbg-ul" data-relink="1" data-g="${gi}" data-k="${k}" title="${esc(tgT("rel"))}">↩ 🔗</span> ` : "") + r[k].map((x) => `<bdi${x.kind === "t" ? ' class="cbs-free"' : ""}>${esc(chipLabel(x))}</bdi>`).join(", "); };
  return `<div class="muted msg" style="margin:0 0 6px">${esc(tgT("hint"))}</div><div class="cbs-wrap tbg" id="tbg" tabindex="0"><table class="cbs"><thead><tr><th></th>${cols.map((k) => `<th class="tbg-${k}">${esc(lab(k))}</th>`).join("")}<th></th></tr></thead><tbody>${rows.map((row, ri) => {
    if (row.t === "sec") { n = 0; return `<tr class="cbs-sec"><th></th><td colspan="${cols.length + 1}" class="tbg-band">${esc(row.name)}</td></tr>`; }
    const g = row.t === "g" ? TB.groups[row.gi] : null;
    return `<tr${g ? ` style="--tbg:${esc(g.color || "transparent")}"` : ' class="tbg-new"'}><th>${g ? ++n : "+"}</th>${cols.map((k, ci) => { const lock = g && tgLocked(g, k); return `<td data-r="${ri}" data-c="${ci}" class="tbg-${k}${lock ? " tbg-lock" : ""}"${lock ? ` title="${esc(tgT(g.follow ? "lockF" : "lock"))}"` : ""}>${g ? cell(g, k, row.gi) : ""}</td>`; }).join("")}<td class="tbg-act">${g && ed ? `<button class="btn small" data-act="delGroup" data-g="${row.gi}" title="${esc(tt("delGroup"))}">🗑</button>` : ""}</td></tr>`; }).join("")}</tbody></table></div>`;
}
const tgTd = (r, c) => { const w = $("tbg"); return w && w.querySelector(`td[data-r="${r}"][data-c="${c}"]`); };
const tgBox = () => [Math.min(TG.r, TG.r2), Math.max(TG.r, TG.r2), Math.min(TG.c, TG.c2), Math.max(TG.c, TG.c2)];
function tgMark() { const w = $("tbg"); if (!w) return; const [r0, r1, c0, c1] = tgBox();
  w.querySelectorAll("td[data-r]").forEach((td) => { const r = +td.dataset.r, c = +td.dataset.c; td.classList.toggle("sel", r >= r0 && r <= r1 && c >= c0 && c <= c1); td.classList.toggle("cur", r === TG.r && c === TG.c); }); }
function tgGo(r, c, keep, dir) {
  const rows = tgRows(), nC = tgCols().length, d = dir || 1; r = Math.max(0, Math.min(rows.length - 1, r)); c = Math.max(0, Math.min(nC - 1, c));
  while (rows[r] && rows[r].t === "sec") r += d;   // the phase bands are not cells
  if (!rows[r]) { r -= d; while (rows[r] && rows[r].t === "sec") r -= d; } if (!rows[r]) return;
  if (keep) { TG.r2 = r; TG.c2 = c; } else { TG.r = TG.r2 = r; TG.c = TG.c2 = c; } tgMark(); const td = tgTd(r, c); if (td && td.scrollIntoView) td.scrollIntoView({ block: "nearest", inline: "nearest" }); setTimeout(tgPick, 0);
}
/* after every redraw of ④: the page and the grid stay where they were, the selection and the people list come back */
function tgAfter(keepW, keepG, had) {
  const w = $("tbg");
  if (w) { const rows = tgRows(); if (!rows[TG.r] || rows[TG.r].t === "sec") TG.r = TG.r2 = tgTri() ? 0 : 1; const nC = tgCols().length; if (TG.c >= nC) TG.c = TG.c2 = Math.max(0, nC - 1);
    if (keepG) { w.scrollLeft = keepG[0]; w.scrollTop = keepG[1]; } tgMark(); if (TG.focus || had) w.focus({ preventScroll: true }); }   // had: the grid was being used with the keyboard before the redraw (↩️ Ctrl+Z redraws more than once)
  TG.focus = false; if (keepW && (window.scrollX !== keepW[0] || window.scrollY !== keepW[1])) window.scrollTo(keepW[0], keepW[1]); tgPick();
}
function tgEdit(first) {
  if (!tgCan() || TG.edit) return; const row = tgRows()[TG.r], k = tgCols()[TG.c], td = tgTd(TG.r, TG.c); if (!td || !row || row.t === "sec") return;
  if (row.t === "g" && tgLocked(TB.groups[row.gi], k)) return;
  const old = tgVal(row, k), r0 = TG.r, c0 = TG.c; td.innerHTML = `<textarea class="cbs-in tbg-in" rows="1" autocomplete="off" dir="auto"></textarea>`; const inp = td.firstChild; inp.value = first != null ? first : old; TG.edit = inp;
  const fit = () => { inp.style.height = "auto"; inp.style.height = Math.max(22, inp.scrollHeight) + "px"; }, last = () => inp.value.split(/[,，;；\n]/).pop().trim();
  fit(); inp.focus({ preventScroll: true }); if (first == null) inp.select(); else inp.setSelectionRange(inp.value.length, inp.value.length);
  const pk = !tgTri() && tgIsP(k);   // 🔱 cells are free text: typing there is not a search
  if (pk) { TG.pick = true; TG.q = first != null ? last() : ""; tgPick(); } else if (tgTri()) { TG.pick = false; tgPick(); }
  inp.addEventListener("input", () => { fit(); if (pk) { TG.q = last(); tgPick(); } });
  let done = false; const end = (save, dr, dc) => { if (done) return; done = true; TG.edit = null; TG.end = null; TG.q = ""; const v = inp.value;
    if (save && v.trim() !== old.trim()) tgWrite([{ row, k, v }]); else { TG.focus = true; tbRender(); }
    if (dr || dc) tgGo(r0 + (dr || 0), c0 + (dc || 0), false, dr < 0 ? -1 : 1); };
  inp.addEventListener("keydown", (e) => { if (e.isComposing) return;
    if (e.key === "Enter" && e.altKey) { e.preventDefault(); inp.setRangeText("\n", inp.selectionStart, inp.selectionEnd, "end"); fit(); }   // Alt+Enter = a new line inside the cell, as in Excel
    else if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); end(true, 1, 0); } else if (e.key === "Tab") { e.preventDefault(); end(true, 0, e.shiftKey ? -1 : 1); } else if (e.key === "Escape") { e.preventDefault(); end(false); }
    e.stopPropagation(); });
  inp.addEventListener("blur", () => end(true)); TG.end = end;
}
/* 👤 add / take out one person in the selected people cell (from the people list, or a click on a name in the people box above the table) */
function tgToggle(id) {
  if (!tgOn() || !tgCan()) return false; let row = tgRows()[TG.r]; const k = tgCols()[TG.c], m = memberById(id); if (!row || row.t === "sec" || !tgPk(k) || !m) return false;
  if (row.t === "st") {   // 🔱 the person goes into (or out of) the first block of that team and stage, under "Team"
    if (TG.edit && TG.end) { TG.edit.value = tgVal(row, k); TG.end(false); }
    const pc = tgPCol(); let g = tgTriCell(row.si, k)[0]; if (!g) { g = { color: TB_COLORS[k % TB_COLORS.length], sec: row.si, team: k, rows: [newRow()] }; g.rows[0].tl = teamList()[k] || ""; TB.groups.push(g); }
    const chip = { kind: "p", id: m.id }, r = g.rows[0], j = r[pc].findIndex((x) => chipKey(x) === chipKey(chip)); if (j >= 0) r[pc].splice(j, 1); else r[pc].push(chip);
    const pkb = $("tbg_pick"); TG.focus = !(pkb && document.activeElement === pkb.querySelector(".cbs-pk-q")); tbSave(); tbRender(); return true; }
  if (TG.edit && TG.end) { TG.edit.value = tgVal(row, k); TG.end(false); row = tgRows()[TG.r]; }   // what was being typed was only the search
  const g = row.t === "new" ? tgNewG(row.si) : TB.groups[row.gi]; if (!g || tgLocked(g, k)) return false;
  const chip = { kind: "p", id: m.id }, r = g.rows[0], j = r[k].findIndex((x) => chipKey(x) === chipKey(chip)); if (j >= 0) r[k].splice(j, 1); else r[k].push(chip);
  const pk = $("tbg_pick"); TG.focus = !(pk && document.activeElement === pk.querySelector(".cbs-pk-q")); tbSave(); tbRender(); return true;
}
function tgPick() {
  let box = $("tbg_pick"); const row = tgOn() ? tgRows()[TG.r] : null, k = tgCols()[TG.c];
  const ok = TG.pick && tgCan() && row && row.t !== "sec" && tgPk(k) && TG.r === TG.r2 && TG.c === TG.c2 && !(row.t === "g" && tgLocked(TB.groups[row.gi], k)), td = ok ? tgTd(TG.r, TG.c) : null;
  if (!td || !td.offsetParent) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement("div"); box.id = "tbg_pick"; box.className = "cbs-pick"; box.innerHTML = `<div class="cbs-pk-h"><input class="cbs-pk-q" autocomplete="off" dir="auto"><button type="button" class="cbs-pk-x" aria-label="✕">✕</button></div><div class="cbs-pk-l"></div>`; document.body.appendChild(box);
    box.addEventListener("mousedown", (e) => { if (!e.target.closest(".cbs-pk-q")) e.preventDefault(); });   // keeps the cell being typed in open
    box.addEventListener("input", (e) => { if (e.target.classList.contains("cbs-pk-q")) { TG.q = e.target.value; tgPickList(box); } });
    box.addEventListener("keydown", (e) => { if (e.key === "Escape") { TG.pick = false; tgPick(); const w = $("tbg"); if (w) w.focus({ preventScroll: true }); } else if (e.key === "Enter" && e.target.classList.contains("cbs-pk-q")) { const b = box.querySelector("[data-pk]"); if (b) b.click(); } e.stopPropagation(); });
    box.addEventListener("click", (e) => { if (e.target.closest(".cbs-pk-x")) { TG.pick = false; return tgPick(); } const b = e.target.closest("[data-pk]"); if (!b) return;
      const q = box.querySelector(".cbs-pk-q"), had = document.activeElement === q; TG.q = ""; if (had) q.value = ""; tgToggle(b.dataset.pk); }); }
  const q = box.querySelector(".cbs-pk-q"); q.placeholder = tgT("q"); if (document.activeElement !== q) q.value = TG.edit ? "" : TG.q; q.hidden = !!TG.edit;
  tgPickList(box);
  const R = td.getBoundingClientRect(), w = 250, h = Math.min(340, innerHeight - 16), rtl = document.dir === "rtl";
  let x = rtl ? R.left - w - 6 : R.right + 6; if (x + w > innerWidth - 6) x = R.left - w - 6; if (x < 6) x = Math.max(6, Math.min(innerWidth - w - 6, R.left));
  let y = Math.max(8, Math.min(innerHeight - h - 8, R.top)); if (x < R.right && x + w > R.left) y = R.bottom + 4 + h > innerHeight ? Math.max(8, R.top - h - 4) : R.bottom + 4;
  box.style.left = x + "px"; box.style.top = y + "px"; box.style.maxHeight = h + "px";
}
function tgPickList(box) {
  const row = tgRows()[TG.r], k = tgCols()[TG.c], inCell = new Set(row && row.t === "st" && tgPCol() ? ((tgTriCell(row.si, k)[0] || { rows: [{}] }).rows[0][tgPCol()] || []).filter((x) => x.kind === "p").map((x) => String(x.id)) : row && row.t === "g" && tgIsP(k) ? TB.groups[row.gi].rows[0][k].filter((x) => x.kind === "p").map((x) => String(x.id)) : []), counts = tbCounts(), nq = tgNorm(TG.q);
  const rk = new Map(ranking().map((m, i) => [String(m.id), i + 1]));   // 🏅 the place in the ② ranking, shown behind the name (Sherry 2026-12-31: the list is in ranking order, but the place itself was not visible — like TG5 behind a name in 🏰 Castle Battle groups); a search keeps the real place
  const all = tgPeople().filter((m) => !nq || tgNorm(m.name).includes(nq)).slice(0, 300);
  box.querySelector(".cbs-pk-l").innerHTML = all.map((m) => { const on = inCell.has(String(m.id)); return `<button type="button" data-pk="${esc(m.id)}"${on ? ' class="on"' : ""}><bdi>${on ? "✓ " : ""}${esc(TB.short ? shortName(m.name) : m.name)}</bdi>${rk.has(String(m.id)) ? ` <span class="cbs-lv cbs-rk" title="${esc(tgT("rkT"))}">#${rk.get(String(m.id))}</span>` : ""}${subs.has(m.id) ? ` <span class="cbs-lv">${esc(tr("sub"))}</span>` : ""}${counts[m.id] ? `<span class="cbs-pk-w" title="${esc(tbUseTip(m.id))}">×${counts[m.id]}</span>` : ""}</button>`; }).join("") || `<div class="muted" style="padding:8px">${esc(tgT("none"))}</div>`;
}
const tgTsv = (v) => /[\t\n"]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
function tgParse(txt) { const rows = [[]]; let cur = "", q = false; txt = String(txt || "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < txt.length; i++) { const ch = txt[i];
    if (q) { if (ch === '"') { if (txt[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"' && cur === "") q = true; else if (ch === "\t") { rows[rows.length - 1].push(cur); cur = ""; } else if (ch === "\n") { rows[rows.length - 1].push(cur); cur = ""; rows.push([]); } else cur += ch; }
  rows[rows.length - 1].push(cur); if (rows.length > 1 && rows[rows.length - 1].every((x) => x === "")) rows.pop(); return rows; }
function tgEvents(el) {
  const inGrid = (e) => e.target.closest && e.target.closest("#tbg"), cellOf = (e) => e.target.closest && e.target.closest("#tbg td[data-r]");
  const clearSel = () => { const [r0, r1, c0, c1] = tgBox(), rows = tgRows(), cols = tgCols(), ch = []; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (rows[r] && (rows[r].t === "g" || rows[r].t === "st") && tgVal(rows[r], cols[c])) ch.push({ row: rows[r], k: cols[c], v: "" }); if (ch.length) tgWrite(ch); };
  el.addEventListener("mousedown", (e) => { const td = cellOf(e); if (!td || TG.edit) return; e.preventDefault(); $("tbg").focus({ preventScroll: true }); TG.drag = true; tgGo(+td.dataset.r, +td.dataset.c, e.shiftKey); TG.pick = !e.shiftKey; TG.q = ""; tgPick(); });
  el.addEventListener("mouseover", (e) => { if (!TG.drag) return; const td = cellOf(e); if (td) { tgGo(+td.dataset.r, +td.dataset.c, true); tgPick(); } });
  document.addEventListener("mouseup", () => { TG.drag = false; });
  document.addEventListener("mousedown", (e) => { if (!TG.pick || (e.target.closest && e.target.closest("#tbg td[data-r],#tbg_pick,#tbCard .tb-chip.pool"))) return; TG.pick = false; tgPick(); });
  addEventListener("scroll", () => { if (TG.pick) tgPick(); }, true); addEventListener("resize", () => { if (TG.pick) tgPick(); });
  el.addEventListener("dblclick", (e) => { if (cellOf(e)) tgEdit(); });
  el.addEventListener("keydown", (e) => { if (!inGrid(e) || TG.edit || e.isComposing) return; const k = e.key, mod = e.ctrlKey || e.metaKey;
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, document.dir === "rtl" ? 1 : -1], ArrowRight: [0, document.dir === "rtl" ? -1 : 1] }[k];
    if (mv) { e.preventDefault(); const br = e.shiftKey ? TG.r2 : TG.r, bc = e.shiftKey ? TG.c2 : TG.c; return tgGo(br + mv[0], bc + mv[1], e.shiftKey, mv[0] < 0 ? -1 : 1); }
    if (k === "Tab") { e.preventDefault(); return tgGo(TG.r, TG.c + (e.shiftKey ? -1 : 1)); }
    if (k === "Enter") { e.preventDefault(); return tgGo(TG.r + (e.shiftKey ? -1 : 1), TG.c, false, e.shiftKey ? -1 : 1); }
    if (k === "F2") { e.preventDefault(); return tgEdit(); }
    if (mod && (k === "z" || k === "Z")) { e.preventDefault(); TG.focus = true; return histUndo(); }
    if (k === "Delete" || k === "Backspace") { e.preventDefault(); return clearSel(); }
    if (k === "Process") return tgEdit("");   // an input method (Chinese, Korean…) is starting: open the cell so the text lands in it
    if (!mod && !e.altKey && k.length === 1) { e.preventDefault(); return tgEdit(k); } });
  const copyOut = (e) => { if (!inGrid(e) || TG.edit) return false; const [r0, r1, c0, c1] = tgBox(), rows = tgRows(), cols = tgCols(), L = [];
    for (let r = r0; r <= r1; r++) { const line = []; for (let c = c0; c <= c1; c++) line.push(tgTsv(rows[r].t === "sec" ? (c === c0 ? rows[r].name : "") : tgVal(rows[r], cols[c]))); L.push(line.join("\t")); }
    e.clipboardData.setData("text/plain", L.join("\n")); e.preventDefault(); return true; };
  el.addEventListener("copy", copyOut);
  el.addEventListener("cut", (e) => { if (copyOut(e) && tgCan()) clearSel(); });
  /* paste a block: it starts at the selected cell; rows that run past the last building of the phase become new buildings of that phase */
  el.addEventListener("paste", (e) => { if (!inGrid(e) || TG.edit || !tgCan()) return; e.preventDefault(); const block = tgParse(e.clipboardData.getData("text/plain")), [r0, , c0] = tgBox(), rows = tgRows(), cols = tgCols(), ch = [];
    let r = r0, n = 0; block.slice(0, 200).forEach((line) => { const row = rows[r]; if (!row || row.t === "sec") return;
      const tgt = row.t === "new" ? { t: "new", si: row.si, n: n++ } : row; line.forEach((v, j) => { if (cols[c0 + j]) ch.push({ row: tgt, k: cols[c0 + j], v }); });
      if (row.t !== "new") r++; });
    if (ch.length) tgWrite(ch); });
}

/* 🔱 the Tri-Alliance table looks like the alliance's plan sheet: one row per stage, one column per team (TB.teams).
   A cell holds that team's rows for that stage (a team can have more than one, e.g. Team D – Path I and Path II). */
const teamList = () => { const l = listOf(TB.teams); return l.length ? l : listOf(TB_EV.tri().teams); };
const sameTeam = (a, b) => String(a || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") === String(b || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
/* 📊 the Excel file of the 🔱 table: the same sheet as on the page and in the picture (Sherry 2026-12-25) —
   dark title bar, blue header, one row per stage, one column per team, light-blue stage column, reminders below */
async function tbTriExcel() {
  tbSync();
  const teams = teamList(), st = stList(), n = teams.length + 1, wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Tri-Alliance Clash", { views: [{ showGridLines: false }] });
  const F = { name: "Arial", size: 11 }, fill = (c) => ({ type: "pattern", pattern: "solid", fgColor: { argb: "FF" + c } }), stW = 26, tW = 46;
  const edge = { style: "thin", color: { argb: "FFFFFFFF" } }, box = { top: edge, left: edge, bottom: edge, right: edge };
  ws.columns = [{ width: stW }, ...teams.map(() => ({ width: tW }))];
  const lines = (txt, w) => String(txt || "").split(/\r?\n/).reduce((a, x) => a + Math.max(1, Math.ceil(x.length / (w * 1.05))), 0);
  const band = (text, size) => { const r = ws.addRow([text]); ws.mergeCells(r.number, 1, r.number, n); r.height = size > 13 ? 30 : 24;
    r.getCell(1).font = { ...F, bold: true, size, color: { argb: "FFFFFFFF" } }; r.getCell(1).fill = fill("1B2A41"); r.getCell(1).alignment = { vertical: "middle", indent: 1 }; };
  const pn = tbPlanName();
  band("TRI ALLIANCE CLASH" + (pn ? "  ·  " + pn : ""), 14);
  ws.addRow([]).height = 8;
  const h = ws.addRow([String(TB.cols.stage || "Stage").toUpperCase(), ...teams.map((t) => t.toUpperCase())]); h.height = 26;
  h.eachCell((c) => { c.font = { ...F, bold: true, color: { argb: "FFFFFFFF" } }; c.fill = fill("2C5175"); c.alignment = { vertical: "middle", wrapText: true, indent: 1 }; });
  /* a cell = its groups, each: heading in bold (building + label if it isn't just the team name), Lead, Team, Back-up, Task */
  const cellParts = (si, ti) => { const P = [];
    TB.groups.filter((x) => x.sec === si && (x.team || 0) === ti).forEach((x, k) => { const r = x.rows[0]; if (k) P.push({ t: "", b: false });
      const lab = sameTeam(r.tl, teams[ti]) ? "" : r.tl || "", head = [String(r.target || "").trim(), lab].filter(Boolean).filter(sameOnce).join(" · ");
      if (TB.show.target && head) P.push({ t: head, b: true });
      PEOPLE_COLS.filter((c) => TB.show[c] && r[c].length).forEach((c) => P.push({ t: `${TB.cols[c]}: ${r[c].map(chipLabel).join(", ")}`, b: false }));
      if (TB.show.note && (r.note || "").trim()) P.push({ t: r.note.trim(), b: false }); });
    return P; };
  st.forEach((sn, si) => { const r = ws.addRow([]), stT = sn.replace(/\s+—\s+/g, "\n"); let most = lines(stT, stW);
    const c0 = r.getCell(1); c0.value = stT; c0.font = { ...F, bold: true }; c0.fill = fill("DCE6F1"); c0.border = box; c0.alignment = { wrapText: true, vertical: "top", indent: 1 };
    teams.forEach((t, ti) => { const P = cellParts(si, ti), c = r.getCell(ti + 2);
      c.value = P.length ? { richText: P.map((x, i) => ({ text: x.t + (i < P.length - 1 ? "\n" : ""), font: { ...F, bold: x.b } })) } : "";
      c.font = { ...F }; c.fill = fill(si % 2 ? "FFFFFF" : "EEF2F8"); c.border = box; c.alignment = { wrapText: true, vertical: "top", indent: 1 };
      most = Math.max(most, P.reduce((a, x) => a + lines(x.t, tW), 0)); });
    r.height = Math.max(2, most) * 15.5 + 8; });
  const rem = String(TB.rem || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  if (rem.length) { ws.addRow([]).height = 8; band("📌 IMPORTANT REMINDERS", 12);
    rem.forEach((x) => { const sub = !/^[•*\-]/.test(x), txt = sub ? x : "• " + x.replace(/^[•*\-]\s*/, ""), r = ws.addRow([txt]); ws.mergeCells(r.number, 1, r.number, n);
      r.getCell(1).font = { ...F, bold: sub }; r.getCell(1).fill = fill("F6F8FB"); r.getCell(1).alignment = { wrapText: true, vertical: "top", indent: 1 };
      r.height = lines(txt, stW + tW * teams.length) * 15.5 + 3; }); }
  ws.pageSetup = { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
  const blob = new Blob([await wb.xlsx.writeBuffer()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = tbFile("xlsx"); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
/* 📥 read the 🔱 Excel back (Sherry 2026-12-25: "要讀回去 格式不會變 我們只會調細節"): the file made by tbTriExcel, edited in Excel, replaces the table.
   Rows = stages (column A), columns = teams in the same order. A cell = its groups (an empty line between two): the bold first line is the
   building (+ " · " label), "Team: a, b" lines are people, the rest is the task. A group that was already there keeps its colour, links and hidden
   fields; a name is matched to the chip it was, then to the roster, and stays plain text when nobody matches (never guessed). */
function tbTriExcelIn(btn) {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".xlsx";
  inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return;
    const old = btn.textContent; btn.textContent = "…";
    try {
      await loadScripts(["js/vendor/exceljs-4.4.0.min.js"]);
      const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await f.arrayBuffer());
      const got = tbTriExcelParse(wb.worksheets[0]);
      if (!got) { tbMsg = tt("xlsxBad"); tbRender(); return; }
      if (TB.groups.length && !window.confirm(tt("xlsxAsk"))) { btn.textContent = old; return; }
      tbSync(); TB.stages = got.stages.join(", "); TB.groups = got.groups; if (got.rem != null) TB.rem = got.rem;
      tbSave(); tbRender();
    } catch (e) { tbMsg = tt("xlsxBad"); tbRender(); }
  };
  inp.click();
}
/* one cell of the 🔱 table from its lines ([{ t, b: bold | null }]) → its groups; used by the Excel reader and by 📊 table mode. An empty line
   separates two groups; the first line is the heading when it is bold, or (plain text) when it is not a people line and either more lines follow
   or it is the heading the cell already had. Fields that are switched off keep what they held. */
function tbTriCellIn(P, was, si, ti, teams, chip, labOf) {
  const blocks = [[]], out = [];
  P.forEach((x) => { if (!x.t) { if (blocks[blocks.length - 1].length) blocks.push([]); } else blocks[blocks.length - 1].push(x); });
  blocks.filter((b) => b.length).forEach((b, bi) => { const o = was[bi], or = o && o.rows[0];
    const g = o ? { ...o, sec: si, team: ti } : { color: TB_COLORS[ti % TB_COLORS.length], sec: si, team: ti };
    const r = or ? { ...or } : newRow(); PEOPLE_COLS.forEach((k) => { if (!or || TB.show[k]) r[k] = []; else r[k] = (or[k] || []).slice(); });
    const isP = (x) => labOf.find(([k, l]) => TB.show[k] && x.t.toLowerCase().startsWith(l + ":"));
    let lines = b.slice();
    const h = lines[0], oldLab = or && !sameTeam(or.tl, teams[ti]) ? or.tl || "" : "", oldHead = or ? [String(or.target || "").trim(), oldLab].filter(Boolean).filter(sameOnce).join(" · ") : "";
    const head = TB.show.target && h && !isP(h) && (h.b === true || (h.b == null && (lines.length > 1 ? h.t.length <= 60 && !/[.!?]$/.test(h.t) : !!oldHead && h.t === oldHead)));
    if (head) { lines = lines.slice(1); const hp = h.t.split(/\s+·\s+/);
      if (hp.length > 1) { r.target = hp[0]; r.tl = hp.slice(1).join(" · "); }
      else if (or && !String(or.target || "").trim() && oldLab) { r.target = ""; r.tl = hp[0]; }
      else { r.target = hp[0]; r.tl = or && !oldLab ? or.tl || "" : ""; }
    } else if (TB.show.target) { r.target = ""; if (!or || !sameTeam(or.tl, teams[ti])) r.tl = ""; }
    const note = [];
    lines.forEach((x) => { const pk = isP(x);
      if (pk) x.t.slice(pk[1].length + 1).split(/,|，|、/).map((n) => n.trim()).filter(Boolean).forEach((n) => { const c = chip(n); if (!r[pk[0]].some((y) => chipKey(y) === chipKey(c))) r[pk[0]].push(c); });
      else note.push(x.t); });
    if (TB.show.note || !or) r.note = note.join("\n"); g.rows = [r]; out.push(g); });
  return out;
}
function tbTriExcelParse(ws) {
  if (!ws) return null;
  const parts = (c) => { const v = c && c.value;   // → [{ t: line, b: bold }]
    const runs = v && v.richText ? v.richText.map((r) => ({ t: String(r.text || ""), b: !!(r.font && r.font.bold) })) : [{ t: v == null ? "" : String(typeof v === "object" && v.text != null ? v.text : v), b: null }];
    const out = []; let cur = { t: "", b: null };
    for (const r of runs) r.t.split(/\r?\n/).forEach((seg, i) => { if (i) { out.push(cur); cur = { t: "", b: null }; } if (seg) { cur.t += seg; if (cur.b == null) cur.b = r.b; } });
    out.push(cur); return out.map((x) => ({ t: x.t.trim(), b: x.b })); };
  const text = (c) => parts(c).map((x) => x.t).join("\n").trim();
  const teams = teamList(), nT = teams.length, stageHead = String(TB.cols.stage || "Stage").toUpperCase();
  let hr = 0; for (let i = 1; i <= Math.min(ws.rowCount, 12); i++) if (text(ws.getRow(i).getCell(1)).toUpperCase() === stageHead) { hr = i; break; }
  if (!hr || !/^TRI ALLIANCE CLASH/i.test(text(ws.getRow(1).getCell(1)))) return null;
  for (let t = 0; t < nT; t++) if (!text(ws.getRow(hr).getCell(t + 2))) return null;
  if (text(ws.getRow(hr).getCell(nT + 2))) return null;   // another number of teams than the table has
  /* the chips the table has now, by the name they show — so a person stays the same person */
  const known = new Map(); TB.groups.forEach((g) => g.rows.forEach((r) => PEOPLE_COLS.forEach((k) => (r[k] || []).forEach((c) => { if (!known.has(chipLabel(c))) known.set(chipLabel(c), c); }))));
  const chip = (n) => { const c = known.get(n); if (c) return { ...c }; const m = data && findMember(n); return m && chipLabel({ kind: "p", id: m.id }) === n ? { kind: "p", id: m.id } : { kind: "t", text: n }; };
  const labOf = PEOPLE_COLS.map((k) => [k, String(TB.cols[k] || "").trim().toLowerCase()]).filter(([, l]) => l);
  const curSt = stList(), stages = [], groups = []; let rem = null, i = hr + 1;
  for (; i <= ws.rowCount; i++) { const a = text(ws.getRow(i).getCell(1));
    if (/IMPORTANT REMINDERS/i.test(a)) break;
    if (!a) continue;
    const name = a.split(/\n/).map((x) => x.trim()).filter(Boolean).join(" — "), si = stages.length;
    stages.push(curSt.find((x) => x.toLowerCase() === name.toLowerCase()) || name.replace(/,/g, " "));
    const oldSi = curSt.findIndex((x) => x.toLowerCase() === name.toLowerCase());
    for (let ti = 0; ti < nT; ti++) groups.push(...tbTriCellIn(parts(ws.getRow(i).getCell(ti + 2)), TB.groups.filter((g) => g.sec === (oldSi < 0 ? si : oldSi) && (g.team || 0) === ti), si, ti, teams, chip, labOf)); }
  if (!stages.length) return null;
  if (i <= ws.rowCount) { const L = []; for (i++; i <= ws.rowCount; i++) { const a = text(ws.getRow(i).getCell(1)); if (a) L.push(...a.split(/\n/).map((x) => x.trim()).filter(Boolean)); } rem = L.join("\n"); }
  return { stages, groups, rem };
}
function tbTriGrid(cell) {
  const teams = teamList();
  const one = (g, gi) => { const r = g.rows[0], ri = 0;
    return `<div class="tb-group tg-g" style="border-color:${g.color};background:color-mix(in srgb, ${g.color} 22%, var(--panel))">
      <div class="tb-ghead">${TB.show.target ? `<input class="tb-name" list="tbTargets" data-g="${gi}" data-r="${ri}" data-field="target" value="${esc(r.target || "")}" placeholder="${esc(TB.cols.target)}" title="${esc(TB.cols.target)}">` : ""}<button class="btn small" data-act="delGroup" data-g="${gi}" title="${esc(tt("delGroup"))}">🗑</button></div>
      <input class="tb-name tg-tl" list="tbTLabels" data-g="${gi}" data-r="${ri}" data-field="tl" value="${esc(r.tl || "")}" placeholder="${esc(teams[g.team] || "")}">
      ${PEOPLE_COLS.filter((k) => TB.show[k]).map((k) => cell(g, gi, r, ri, k)).join("")}
      ${TB.show.note ? `<textarea class="tb-note tg-task" rows="4" data-g="${gi}" data-r="${ri}" data-field="note" placeholder="📝 ${esc(TB.cols.note)}">${esc(r.note || "")}</textarea>` : ""}
      ${stList().length > 1 ? `<label class="muted tg-mv">${esc(tt("moveTo"))} <select class="tb-secsel" data-gsec="${gi}">${stList().map((n, i) => `<option value="${i}"${i === g.sec ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>` : ""}</div>`; };
  return `<div class="tg-wrap"><table class="tg"><thead><tr><th class="tg-st">${esc(TB.cols.stage)}</th>${teams.map((t) => `<th>${esc(t)}</th>`).join("")}</tr></thead><tbody>
    ${stList().map((sn, si) => `<tr><th class="tg-st">${esc(sn)}</th>${teams.map((t, ti) => `<td>${TB.groups.map((g, gi) => g.sec === si && (g.team || 0) === ti ? one(g, gi) : "").join("")}
      <button class="btn small tg-add" data-act="addGroup" data-sec="${si}" data-team="${ti}" title="${esc(tt("addB"))}">+</button></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
/* 🖼️ the picture of the 🔱 table: the same sheet (dark title bar, blue header, light-blue stage column) */
function tbTriCanvas() {
  tbSync();
  const teams = teamList(), st = stList(), S = 2, pad = 10, lineH = 21;
  const F = (w, px = 15) => `${w ? "bold " : ""}${px}px "Noto Sans TC","Noto Sans KR","Noto Sans",Arial,sans-serif`;
  const stW = 210, tW = 360, W = stW + tW * teams.length + 1;
  const cv = document.createElement("canvas"), g = cv.getContext("2d");
  const wrap = (text, w, f) => { g.font = f; const out = [];
    for (const para of String(text).split(/\n/)) { let line = "";
      for (const word of para.split(/(\s+)/).filter((x) => x.trim())) {
        const tryL = line ? line + " " + word : word;
        if (g.measureText(tryL).width <= w) { line = tryL; continue; }
        if (line) out.push(line);
        if (g.measureText(word).width <= w) { line = word; continue; }
        line = ""; for (const ch of word) { if (g.measureText(line + ch).width > w && line) { out.push(line); line = ch; } else line += ch; } }
      out.push(line); }
    return out; };
  /* a cell = its rows, each: heading (building + label if it isn't just the team name), Lead, Team, Back-up, Task */
  const cellLines = (si, ti) => { const L = [];
    TB.groups.filter((x) => x.sec === si && (x.team || 0) === ti).forEach((x, k) => { const r = x.rows[0]; if (k) L.push({ t: "", b: 0 });
      const lab = sameTeam(r.tl, teams[ti]) ? "" : r.tl || "", head = [String(r.target || "").trim(), lab].filter(Boolean).filter(sameOnce).join(" · ");
      if (TB.show.target && head) wrap(head, tW - pad * 2, F(1)).forEach((t) => L.push({ t, b: 1 }));
      PEOPLE_COLS.filter((c) => TB.show[c] && r[c].length).forEach((c) => wrap(`${TB.cols[c]}: ${r[c].map(chipLabel).join(", ")}`, tW - pad * 2, F(0)).forEach((t) => L.push({ t, b: 0 })));
      if (TB.show.note && (r.note || "").trim()) wrap(r.note.trim(), tW - pad * 2, F(0)).forEach((t) => L.push({ t, b: 0 })); });
    return L; };
  const rows = st.map((sn, si) => { const stL = wrap(sn.replace(/\s+—\s+/g, "\n"), stW - pad * 2, F(1)), cells = teams.map((t, ti) => cellLines(si, ti));
    return { stL, cells, h: Math.max(stL.length, ...cells.map((c) => c.length), 2) * lineH + pad * 2 }; });
  const headL = teams.map((t) => wrap(t.toUpperCase(), tW - pad * 2, F(1))), headH = Math.max(...headL.map((l) => l.length), 1) * lineH + pad * 2;
  const titleH = 56, gap = 14, remL = String(TB.rem || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean).flatMap((x) => { const sub = !/^[•*\-]/.test(x);
    return wrap(sub ? x : "• " + x.replace(/^[•*\-]\s*/, ""), W - pad * 4, F(sub)).map((l) => ({ l, sub })); });
  const remH = remL.length ? gap + 40 + remL.length * lineH + pad * 2 : 0;
  const H = titleH + gap + headH + rows.reduce((a, r) => a + r.h, 0) + remH + 2;
  cv.width = W * S; cv.height = H * S; g.scale(S, S); g.textBaseline = "top";
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#1b2a41"; g.fillRect(0, 0, W, titleH); g.fillStyle = "#fff"; g.font = F(1, 19);
  const pn = typeof tbPlanName === "function" ? tbPlanName() : ""; g.fillText("TRI ALLIANCE CLASH" + (pn ? "  ·  " + pn : ""), pad + 2, 18);
  let y = titleH + gap, x = 0;
  g.fillStyle = "#2c5175"; g.fillRect(0, y, W, headH); g.fillStyle = "#fff"; g.font = F(1);
  g.fillText(String(TB.cols.stage || "Stage").toUpperCase(), pad, y + pad + 2); x = stW;
  headL.forEach((l) => { l.forEach((t, i) => g.fillText(t, x + pad, y + pad + 2 + i * lineH)); x += tW; });
  y += headH;
  rows.forEach((r, ri) => {
    g.fillStyle = "#dce6f1"; g.fillRect(0, y, stW, r.h); g.fillStyle = ri % 2 ? "#ffffff" : "#eef2f8"; g.fillRect(stW, y, W - stW, r.h);
    g.fillStyle = "#111"; g.font = F(1); r.stL.forEach((t, i) => g.fillText(t, pad, y + pad + 2 + i * lineH));
    x = stW; r.cells.forEach((c) => { c.forEach((ln, i) => { g.font = F(ln.b); g.fillStyle = "#111"; g.fillText(ln.t, x + pad, y + pad + 2 + i * lineH); }); x += tW; });
    y += r.h; });
  if (remL.length) { y += gap; g.fillStyle = "#1b2a41"; g.fillRect(0, y, W, 40); g.fillStyle = "#fff"; g.font = F(1, 17); g.fillText("📌 IMPORTANT REMINDERS", pad + 2, y + 10); y += 40;
    g.fillStyle = "#f6f8fb"; g.fillRect(0, y, W, remL.length * lineH + pad * 2);
    remL.forEach(({ l, sub }, i) => { g.font = F(sub); g.fillStyle = "#111"; g.fillText(l, pad * 2, y + pad + 2 + i * lineH); }); }
  return cv.toDataURL("image/png");
}

/* ----- editing ----- */
/* 🔗 Keep together (Sherry, 2026-11-01): TB.tog = lists of member ids that should be in the same group (Swordland: same building, 🔱: same team).
   The drafts move everyone in a list to where its best-ranked member is, swapping with the person of the closest rank there in the same role,
   so group sizes stay the same. Rally leaders (⚔️ att) keep their own building. Subs and people not ticked are ignored. */
const togLists = () => (Array.isArray(TB.tog) ? TB.tog : []).map((l) => (l || []).filter((id) => picked.has(id) && !subs.has(id) && confirmed(id))).filter((l) => l.length > 1);
function togApply(units, rankOf) {   // units: [{ g: group key, k: role, arr: [items with .id] }] — changed in place
  const lists = togLists(), inTog = new Set(lists.flat().map(String)), same = (x, id) => x && x.kind !== "t" && String(x.id) === String(id);
  for (const l of lists) {
    const where = (id) => units.filter((u) => u.arr.some((x) => same(x, id)));
    const present = l.filter((id) => where(id).length).sort((a, b) => rankOf(a) - rankOf(b));
    if (present.length < 2) continue;
    const home = new Set(where(present[0]).map((u) => u.g));
    for (const id of present.slice(1)) {
      if (where(id).some((u) => home.has(u.g))) continue;
      for (const u of where(id)) {
        if (u.k === "att") continue;
        const i = u.arr.findIndex((x) => same(x, id)), me = u.arr[i], cand = units.filter((v) => home.has(v.g) && v.k === u.k);
        let best = null;
        for (const v of cand) v.arr.forEach((x, j) => { if (x.kind === "t" || inTog.has(String(x.id))) return; const d = Math.abs(rankOf(x.id) - rankOf(id)); if (!best || d < best.d) best = { v, j, d }; });
        if (best) { u.arr[i] = best.v.arr[best.j]; best.v.arr[best.j] = me; }
        else if (cand.length) { u.arr.splice(i, 1); cand[0].arr.push(me); }
      }
    }
  }
}
function tbTog() {   // ④ drafts: every phase on its own
  const r = ranking(true), rk = new Map(r.map((m, i) => [String(m.id), i])), rankOf = (id) => rk.has(String(id)) ? rk.get(String(id)) : 999;
  for (const s of new Set(TB.groups.map((g) => g.sec || 0))) togApply(TB.groups.flatMap((g, gi) => (g.sec || 0) !== s ? [] : PEOPLE_COLS.map((k) => ({ g: gi, k, arr: g.rows[0][k] }))), rankOf);
}
function togHtml() {
  const pool = ranking(true), L = Array.isArray(TB.tog) ? TB.tog : [];
  const nm = (id) => { const m = data.members.find((x) => String(x.id) === String(id)); return m ? chipLabel({ kind: "p", id: m.id }) : String(id); };
  return `<div class="tb-tog"><b>${esc(tt("togT"))}</b><div class="muted" style="font-size:12px;margin-top:2px">${esc(tt("togNote"))}</div>
    ${L.map((l, i) => `<div class="tb-togrow">${l.map((id) => `<span class="tb-tc${picked.has(id) && !subs.has(id) ? "" : " off"}">${esc(nm(id))}<b data-act="togRm" data-togi="${i}" data-id="${esc(String(id))}">×</b></span>`).join("")}
      <select data-togadd="${i}"><option value="">${esc(tt("togAdd"))}</option>${pool.filter((m) => !l.some((id) => String(id) === String(m.id))).map((m) => `<option value="${esc(String(m.id))}">${esc(chipLabel({ kind: "p", id: m.id }))}</option>`).join("")}</select>
      <button class="btn small" data-act="togDel" data-togi="${i}" title="${esc(tt("delGroup"))}">🗑</button></div>`).join("")}
    <button class="btn small" data-act="togNew">${esc(tt("togNew"))}</button></div>`;
}
function tbPut(gi, ri, k, chip) { if (TB.groups[gi] && (TB.groups[gi].follow || (tbLinkCols(TB.groups[gi]).includes(k) && tbDefSrc(TB, TB.groups[gi])))) return; gPut(gi, k, chip); }   // the whole colour group (every stage row) gets them
function tbDraft() {
  const pr = PRESETS.find((x) => x.id === "swordland");
  const A = groupCount(pr, 0), D = groupCount(pr, 1);
  const r = ranking(); if (!r.length) return;
  const nG = Math.max(1, Math.min(A, r.length));
  const stage = listOf(TB.stages)[0] || "";
  TB.groups = Array.from({ length: nG }, (_, i) => ({ color: TB_COLORS[i % TB_COLORS.length], sec: 0, rows: [newRow(stage)] }));
  r.forEach((m, i) => {
    const chip = { kind: "p", id: m.id };
    if (i < nG) TB.groups[i].rows[0].att.push(chip);
    else if (i < nG + D) TB.groups[(i - nG) % nG].rows[0].def.push(chip);
    else TB.groups[(i - nG - D) % nG].rows[0].join.push(chip);
  });
  tbTog();
}

/* ⚔️ Swordland rules draft (Armada's rules table): ranks from ② (subs left out).
   Phase 1: attackers #1–4 on ①②③③, defenders #5–12 in pairs, joiners #13+ alternate over the 4 buildings.
   Phase 2 (Sherry 2026-12-27, the 12/27 Legion 1 plan): the four attackers and the four strongest defenders move up — Sword Shrine #1 + #2 attack, #5 + #6 defend, everyone joins;
   Mercenary Camp #3 + #7 with the Bell Tower joiners, Hall of Reformation #4 + #8 with the Royal Stables joiners (same area: those joiners are listed in Stay behind too).
   Stay behind: the other four Phase 1 defenders, one a building — #9 Sanctum near enemy, #10 near home, #11 Royal Stables, #12 Bell Tower — placed by the draft, edited freely;
   the joiners of all four buildings are their Phase 1 joiners (g.lk = ["join"], tbFollow). With fewer than 12 people Phase 2 is filled first and Stay behind stays short. */
function tbRulesDraft() {
  const r = ranking(); if (!r.length) return;
  const st = listOf(TB.stages); if (st.length < 3) TB.stages = tbDefault().stages;
  const P = (n) => (r[n - 1] ? [{ kind: "p", id: r[n - 1].id }] : []), Ps = (...ns) => ns.flatMap(P);
  const G = (sec, c, target, tl, att, def, note = "") => { const row = newRow(""); Object.assign(row, { target, tl, att, def, note }); return { color: TB_COLORS[c], sec, rows: [row] }; };
  const s1 = G(0, 0, "1", "Royal Stables", P(1), Ps(5, 7)), s2 = G(0, 1, "2", "Bell Tower", P(2), Ps(6, 8)),
    s3 = G(0, 2, "3", "Sanctum — near enemy", P(3), Ps(9, 11)), s4 = G(0, 3, "3", "Sanctum — near home", P(4), Ps(10, 12)),
    AB = (n, follow) => Object.assign(G(0, 4, "4-" + n, "Abbey " + n, [], [], "Do not teleport. Attackers & defenders: send your second march to the closest Abbey. Joiners: teleport as needed to gather loot from building flips."), { follow });
  const sw = G(1, 5, "7", "Sword Shrine — heavy guard", P(1), Ps(2, 3, 4)),
    mc = G(1, 7, "5", "Mercenary Camp", P(2), P(4), "Attacker & defender: secondary march. Bell Tower team, help out with your secondary march!"),
    hr = G(1, 6, "6", "Hall of Reformation", P(1), P(3), "Attacker & defender: secondary march. Royal Stables team, help out with your secondary march!");
  const b1 = G(2, 0, "1", "Royal Stables", [], Ps(5, 7)), b2 = G(2, 1, "2", "Bell Tower", [], Ps(6, 8)),
    b3 = G(2, 2, "3", "Sanctum — near enemy", [], Ps(9, 11)), b4 = G(2, 3, "3", "Sanctum — near home", [], Ps(10, 12)),
    b5 = G(2, 4, "4", "Abbeys", [], [], "Defenders keep their secondary march at the closest Abbey (no teleport).");
  // joiners: everyone after #12, alternating by power (1-2-3-4-4-3-2-1 …) so each building gets a fair mix
  const snake = (groups) => r.slice(12).forEach((m, i) => { const k = i % (2 * groups.length), gi = k < groups.length ? k : 2 * groups.length - 1 - k; groups[gi].rows[0].join.push({ kind: "p", id: m.id }); });
  if (!TB.rem || /^Rules\n• Defenders stay in place unless relieved/.test(TB.rem) || TB.rem === tbDefault().rem.replace("• Reinforcement - must reinforce TC where help is needed.\n", "").replace(" unless below TC 30", "") || TB.rem === tbDefault().rem.replace("focus on recapturing", "everyone rotates back")) TB.rem = tbDefault().rem;   // older defaults → today's   // 📌 Milk's reminders (2026-11-01, both versions) replace the old default
  s1.key = "stables"; s2.key = "bell"; s3.key = "enemy"; s4.key = "home";
  b1.defFollow = "stables"; b2.defFollow = "bell"; b3.defFollow = "enemy"; b4.defFollow = "home";
  [b1, b2, b3, b4].forEach((g) => { g.lk = ["join"]; });   // Stay behind joiners = that building's Phase 1 joiners (tbFollow); the defenders are placed below
  const abbeys = [AB(1, "home"), AB(2, "stables"), AB(3, "enemy"), AB(4, "bell")];   // filled from their team by tbFollow
  {   // Milk's "11/01 SS Legion 1" sheet (Version 2 = Armada's notes with names: dropped 2026-11-15)
    const T = (text) => [{ kind: "t", text }];
    const N1 = "1. Teleport and launch a solo attack.\n2. Start a rally if needed.\n3. Defenders stay behind and hold positions. Do NOT move.\n4. Joiners must join every rally, collect loot, and gather at under cellars (when they open).\n\n- IMPORTANT: If your TC is below 30, do NOT teleport near the enemy. Stay in the safe zone and speed up your march to join rallies.\n- Keep all marches busy\n- If being attacked: teleport before attack lands, send all troops to camp outside";
    // Phase 1: the stronger Sanctum team goes to the enemy side (Sherry 2026-11-15 — by attacker: #3 near enemy, #4 near home); Phase 2: Shrine #1 + #2 attack, #3 + #4 defend
    s3.rows[0].att = P(3); s4.rows[0].att = P(4);
    // Phase 1 defender pairs: Bell Tower #10 + #8, Sanctum near enemy #6 + #12 (with #3), near home #9 + #11
    s2.rows[0].def = Ps(10, 8); s3.rows[0].def = Ps(6, 12); s4.rows[0].def = Ps(9, 11);
    b3.rows[0].def = P(9); b4.rows[0].def = P(10); b1.rows[0].def = P(11); b2.rows[0].def = P(12);   // Stay behind: the four who do not move up
    [s1, s2, s3, s4].forEach((g) => { g.rows[0].note = N1; });
    const N3 = "Once secured:\n- Attackers: group as a team and target where help is needed\n- Defenders: Hold. DO NOT LEAVE";
    Object.assign(sw.rows[0], { att: Ps(1, 2), def: Ps(5, 6), join: T("All"), note: "1. Double rally as needed to capture.\n2. Once secured:\n- Attackers: group as a team and target where help is needed\n- Defenders: Hold. DO NOT LEAVE" });
    Object.assign(mc.rows[0], { att: P(3), def: P(7), note: N3 }); Object.assign(hr.rows[0], { att: P(4), def: P(8), note: N3 });
    [b1, b2, b3, b4].forEach((g) => { g.rows[0].note = "Once secured:\n- Defenders: Hold. DO NOT LEAVE\n- Attackers: group as a team and target where help is needed"; });
    b5.rows[0].note = "Defender continue keeping your second march at the closest Abbey (no teleport).";
  }
  snake([s1, s2, s3, s4]); snake([hr, mc, b3, b4]);   // Phase 2 joiners by area: Royal Stables team → Hall, Bell Tower team → Camp; the Sanctum teams stay (Stay behind joiners: tbFollow)
  TB.groups = [s1, s2, s3, s4, ...abbeys, sw, mc, hr, b1, b2, b3, b4, b5];
  if (!tkIds().length) TB.tanks = r.slice(0, 4).map((m) => m.id);   // 🔥 Tanks = the four attackers (Sherry 2026-12-27), unless some were picked by hand before the draft
  tbTog(); tbFollow();
}

/* 🔱 TAC plan draft (the alliance's plan v2, Armada 2026-10-31): Teams A–D from ③ (A/B/C take turns by rank, D = the weakest), one row per team and stage:
   no leaders — each team's players only in the top stage (strongest first), the stages below show the task. Team C (Home Defence) stays home in Stage 3; Temple order D first,
   B second, A last (weakest first, strongest last). */
function tbTriDraft() {
  const [A, B, C, D] = presetGroups(PRESETS.find((x) => x.id === "tri")).map((x) => x.list); if (!A) return;
  const ch = (l) => l.map((m) => ({ kind: "p", id: m.id }));
  const G = (sec, c, l, target, tl, note) => { const row = newRow(""); Object.assign(row, { target, tl, att: [], def: sec === 0 ? ch(l) : [], note }); return { color: TB_COLORS[c], sec, team: c, rows: [row] }; };   // members only in the top stage (same people all game — Sherry 2026-11-01)
  TB.show.att = false;   // no leaders in TAC
  const tA = "Team 1 – Attack", tB = "Team 2 – Enemy Territory Hold", tC = "Team 3 – Home Defence", tD = "Team 4 – Support";
  const R1 = "Rules\n• R4s: set map labels before the battle begins.\n• Team 1 attacks the alliance to the right (counter-clockwise) over Bridge 27: 28 → 30 → 29 → 26 → 23, taking their hubs (leave some players to defend captured hubs).\n• Team 2 goes over Bridge 18: 19 → 13 → 9 → 21 and HOLDS.\n• Team 3 splits its strongest players over the internal hubs 19, 28, 30, 31 and guards all internal Transit hubs (19, 28, 30, 31, 27, 18); Team 4 supports them on 31, 27.\n• Temple of Tides: 4 enters first, 2 second, 1 last — the strongest Team 1 player enters last.\n• Team 3 stays home to defend our territory and Garrison 24.";
  if (TB.triVer !== "2") {   // 🔀 layout 1 (Milk 2026-11-01, used mostly by Legion 1): the bridge routes, with its own map
    if (!TB.rem || TB.rem === TB_EV.tri().rem) TB.rem = R1;
    TB.groups = [
      G(0, 0, A, "", tA, "Route: attack the alliance located to the right (counter-clockwise). R4s: set map labels before the battle begins."),
      G(0, 1, B, "", tB, "Route: counter-clockwise. R4s: set map labels before the battle begins."),
      G(0, 2, C, "19, 28, 30, 31", tC, "Split the strongest players to take different paths to the internal hubs 19 : 28 : 30 : 31."),
      G(0, 3, D, "31, 27", tD, "Internal hubs & buildings: 31, 27."),
      G(1, 0, A, "28 → 30 → 29 → 26 → 23", tA, "Route: Bridge 27: 28 → 30 → 29 → 26 → 23. Push towards the counter-clockwise alliance, occupying their hubs. Keep advancing into enemy territory (remember to leave some players defending captured hubs)."),
      G(1, 1, B, "19 → 13 → 9 → 21", tB, "Route: Bridge 18: 19 → 13 → 9 → 21 HOLD. Use extra marches to capture weaker enemy buildings. Prevent recaptures."),
      G(1, 2, C, "19, 28, 30, 31", tC, "Capture 19, 28, 30, 31. Guard ALL internal Transit hubs: 19, 28, 30, 31, 27, 18. Block river crossings and hold the frontline. If no threats from the enemy, cross over at 19, 28, 30, 31 and HOLD."),
      G(1, 3, D, "31, 27", tD, "Support Team 3 to capture 31, 27. Capture the remaining internal buildings."),
      G(2, 0, A, "Central buildings", tA, "Capture the central buildings."),
      G(2, 1, B, "Enemy Garrison", "Enemy Garrison", "Take over the enemy Garrison. HOLD captured buildings and key hubs; free Team 1 to advance."),
      G(2, 2, C, "24", "Home Garrison", "Capture and defend home Garrison 24. Continue protecting the boundary hubs."),
      G(2, 3, D, "24", "Home Garrison", "Reinforce home Garrison 24. Protect internal territory. Support Team 3."),
      G(3, 3, D, "Temple", tD, "① ENTER FIRST."),
      G(3, 1, B, "Temple", tB, "② ENTER SECOND."),
      G(3, 0, A, "Temple", tA, "③ ENTER LAST — weakest first, the strongest Team 1 player enters last."),
      G(3, 2, C, "24", tC, "Stay behind to defend our territory and Garrison 24 — don't enter the Temple."),
    ];
    return;
  }
  if (TB.rem === R1) TB.rem = TB_EV.tri().rem;   // layout 2: its own rules again
  TB.groups = [
    G(0, 0, A, "19 → 21 → 24 → 29", tA, "Route: counter-clockwise 19 → 21 → 24 → 29. R4s: set map labels before the battle begins."),
    G(0, 1, B, "", tB, "Route: counter-clockwise. R4s: set map labels before the battle begins."),
    G(0, 2, C, "19, 28, 30", tC, "Clockwise: 19, 28, 30."),
    G(0, 3, D, "31, 27", tD, "Internal hubs & buildings: 31, 27."),
    G(1, 0, A, "19 → 21", tA, "Push towards the counter-clockwise alliance in most cases, as their Garrison is closer. Keep advancing into enemy territory, but come back to 21 before the Garrison stage opens. Team 2 takes over the buildings behind you."),
    G(1, 1, B, "", tB, "Follow Team 1. Secure captured buildings. Use extra marches to capture weaker enemy buildings. Prevent recaptures."),
    G(1, 2, C, "19, 28, 30", tC, "Capture 19, 28, 30. Secure internal Transit Hubs 19, 28, 30, 31, 27, 18. Block river crossings and hold the frontline. If no threats from the enemy, cross over at 19, 28, 30."),
    G(1, 3, D, "31, 27", tD, "Capture 31, 27, then the remaining internal buildings."),
    G(2, 0, A, "24 → 29", "Enemy Garrison", "Capture enemy Garrison 24 and hand it off to Team 2. Push toward 29 to block the central transfer."),
    G(2, 1, B, "24", "Enemy Garrison", "Take over the enemy Garrison. Hold captured buildings and key hubs; free Team 1 to advance."),
    G(2, 2, C, "24", "Home Garrison", "Capture and defend home Garrison 24. Keep protecting the boundary hubs."),
    G(2, 3, D, "24", "Home Garrison", "Reinforce home Garrison 24. Protect internal territory. Support Team 3."),
    G(3, 3, D, "Temple", tD, "① ENTER FIRST."),
    G(3, 1, B, "Temple", tB, "② ENTER SECOND."),
    G(3, 0, A, "Temple", tA, "③ ENTER LAST — weakest first, the strongest Team 1 player enters last."),
    G(3, 2, C, "24", tC, "Stay behind to defend our territory and Garrison 24 — don't enter the Temple."),
  ];
}

function tbClick(e) {
  const t = e.target;
  // remove chip
  if (t.dataset.del) { const c = t.closest(".tb-chip"), x = TB.groups[c.dataset.g].rows[c.dataset.r][c.dataset.k][c.dataset.x]; if (x) gDel(c.dataset.g, c.dataset.k, x); tbSave(); tbRender(); return; }
  if (t.dataset.pt !== undefined) return;   // the person's own target box
  // pick from pool
  const pc = t.closest(".tb-chip.pool");
  if (pc && tgOn() && tgToggle(pc.dataset.pid)) return;   // 📊 table mode: a name from the people box goes into (or out of) the selected cell
  if (pc) { const id = pc.dataset.pid; tbPick = tbPick && tbPick.kind === "p" && String(tbPick.id) === String(id) ? null : { kind: "p", id: Number(id) || id }; tbRender(); return; }
  // 🛡️ Stay behind: set a copied cell free / link it again
  if (t.dataset.unlink || t.dataset.relink) { const g = TB.groups[t.dataset.g]; if (!g) return;
    g.free = { ...(g.free || {}) }; if (t.dataset.unlink) g.free[t.dataset.k] = 1; else delete g.free[t.dataset.k];
    tbSave(); tbRender(); return; }
  // add free text
  if (t.dataset.addtext) {
    const v = window.prompt(tt("textPrompt")); if (v && v.trim()) { tbPut(t.dataset.g, t.dataset.r, t.dataset.k, { kind: "t", text: v.trim() }); tbSave(); tbRender(); }
    return;
  }
  // put picked into a cell
  const cl = t.closest(".tb-cell");
  if (cl && tbPick) { tbPut(cl.dataset.g, cl.dataset.r, cl.dataset.k, tbPick); tbSave(); tbRender(); return; }
  // colour
  if (t.dataset.color) { TB.groups[t.dataset.g].color = t.dataset.color; tbSave(); tbRender(); return; }
  const a = t.closest("[data-act]"); if (!a) return;
  const gi = a.dataset.g, ri = a.dataset.r, act = a.dataset.act;
  if (act === "sheet") { tbSheet = a.dataset.v === "1"; try { localStorage.setItem("nxs-tb-sheet", tbSheet ? "1" : "0"); } catch (x) {} TG.pick = false; return tbRender(); }
  if (act === "addGroup") TB.groups.push({ color: TB_COLORS[(a.dataset.team != null ? +a.dataset.team : TB.groups.length) % TB_COLORS.length], sec: +a.dataset.sec || 0, ...(a.dataset.team != null ? { team: +a.dataset.team } : {}), rows: [newRow()] });
  if (act === "undo") return histUndo();
  if (act === "ncDel") TB.groups.forEach((g) => g.rows.forEach((r) => PEOPLE_COLS.forEach((k) => { r[k] = r[k].filter((x) => !(x.kind === "p" && !confirmed(x.id))); })));   // ⏳ / ❌ out of the table
  if (act === "rlAdd") { if (!Array.isArray(TB.roles)) TB.roles = []; TB.roles.push({ n: "", t: "" }); tbSave(); return tbRender(); }
  if (act === "rlDel") { if (Array.isArray(TB.roles)) TB.roles.splice(+a.dataset.i, 1); tbSave(); return tbRender(); }
  if (act === "nsGo") { const ta = document.querySelector("#tbCard [data-nstext]"); if (ta) nsText = ta.value; nsRes = nsSort(nsText); nsDone = ""; return tbRender(); }
  if (act === "nsTog") { const x = nsRes && nsRes[+a.dataset.i]; if (x) { x.t.delete(a.dataset.k); if (!x.t.size) nsRes.splice(+a.dataset.i, 1); } return tbRender(); }
  if (act === "nsCancel") { nsRes = null; return tbRender(); }
  if (act === "nsApply") { const n = nsApply(); nsRes = null; nsText = ""; nsDone = tt("nsDone").replace("{n}", n.notes).replace("{r}", n.rem).replace("{p}", n.roles); tbSave(); return tbRender(); }
  if (act === "xjRm") { const J = XJ.find((x) => x.j === a.dataset.j); if (J) TB[J.k] = xjIds(J).filter((id) => String(id) !== a.dataset.id); tbSave(); return renderResult(); }
  if (act === "tkRm") { TB.tanks = tkIds().filter((id) => String(id) !== a.dataset.id); tbSave(); return renderResult(); }
  if (act === "togNew") { TB.tog = Array.isArray(TB.tog) ? TB.tog : []; TB.tog.push([]); }
  if (act === "togDel") TB.tog.splice(+a.dataset.togi, 1);
  if (act === "togRm") { const l = TB.tog[+a.dataset.togi]; if (l) TB.tog[+a.dataset.togi] = l.filter((id) => String(id) !== a.dataset.id); }
  if (act === "delGroup") { tbKeep(); TB.groups.splice(gi, 1); }
  if (act === "addRow") { const rows = TB.groups[gi].rows, last = rows[rows.length - 1], st = listOf(TB.stages), nx = last ? st[st.indexOf(last.stage) + 1] : st[0];
    const r = newRow(nx ?? (last ? last.stage : st[0] || "")); if (last) PEOPLE_COLS.forEach((k) => { r[k] = last[k].map((x) => ({ ...x })); }); rows.push(r); }   // same people, next stage
  if (act === "delRow") TB.groups[gi].rows.splice(ri, 1);
  if (act === "dupRow") { const r = JSON.parse(JSON.stringify(TB.groups[gi].rows[ri])); r.id = ++tbUid; TB.groups[gi].rows.splice(Number(ri) + 1, 0, r); }
  /* "are you sure" is a second tap on the same button, not a browser pop-up: a browser (or app) that blocks pop-ups answered "no" by itself
     and the button did nothing. A draft with nobody ticked in ② says so instead of doing nothing (Sherry 2026-12-17: "I press it and nothing happens"). */
  const sure = (key) => { if (a.dataset.sure) return true; a.dataset.sure = "1"; a.dataset.was = a.textContent; a.textContent = "⚠️ " + tt(key); a.classList.add("on");
    setTimeout(() => { if (a.isConnected && a.dataset.sure) { delete a.dataset.sure; a.textContent = a.dataset.was; a.classList.remove("on"); } }, 5000); return false; };
  if (act === "draft" || act === "ssDraft" || act === "triDraft") { if (!ranking().length) { tbMsg = tt("poolEmpty"); return tbRender(); } if (TB.groups.length && !sure("confirmDraft")) return; }
  if (act === "clear") { if (!sure("confirmClear")) return; tbKeep(); TB.groups = []; }
  if (act === "draft") { tbKeep(); tbDraft(); }
  if (act === "ssDraft") { tbKeep(); tbRulesDraft(); }
  if (act === "triDraft") { tbTriDraft(); }
  if (act === "ev") return setEvent(a.dataset.ev);
  if (act === "image") return tbImage();
  if (act === "import") return tbImportBox();
  if (act === "game") return tbGameBox();
  if (act === "xlsx") return tbExcel(a);
  if (act === "xlsxIn") return tbTriExcelIn(a);
  if (act === "text") return tbCopyText(a);
  tbSave(); tbRender();
}
function tbInput(e) {
  const t = e.target;
  if (t.dataset.rolecount !== undefined) {
    const v = Math.max(0, Math.min(99, Math.round(Number(t.value) || 0)));
    const ev = TB.ev === "tri" ? "tri" : "swordland";
    store.counts = store.counts || {}; store.counts[ev] = store.counts[ev] || {};
    store.counts[ev][t.dataset.rolecount] = v; save(); renderPresets(); return;
  }
  if (t.dataset.trivver !== undefined) { TB.triVer = t.value; tbSave(); renderPresets(); return; }   // 🔱 used by the next TAC draft (③ shows the same map for both)
  if (t.dataset.ssver !== undefined) { TB.ssVer = t.value; tbSave(); return; }   // used by the next ⚔️ Swordland draft
  if (t.dataset.togadd !== undefined) { const l = TB.tog && TB.tog[+t.dataset.togadd], m = t.value && data.members.find((x) => String(x.id) === t.value); if (l && m && !l.some((id) => String(id) === String(m.id))) l.push(m.id); tbSave(); tbRender(); if (TB.ev === "tri") renderPresets(); return; }
  if (t.dataset.nstext !== undefined) { nsText = t.value; return; }
  if (t.dataset.secnote !== undefined) { if (!Array.isArray(TB.secNotes)) TB.secNotes = []; TB.secNotes[+t.dataset.secnote] = t.value; tbSave(); return; }   // 📝 a note for a whole phase (Sherry 2026-12-13)
  if (t.dataset.rl !== undefined) { const e = Array.isArray(TB.roles) && TB.roles[+t.dataset.rl]; if (e) { e[t.dataset.rlf] = t.value; tbSave(); } return; }
  if (t.dataset.nsadd !== undefined) { const x = nsRes && nsRes[+t.dataset.nsadd]; if (x && t.value) { if (t.value !== "rem") x.t.delete("rem"); x.t.add(t.value); } return tbRender(); }
  if (t.dataset.xjadd !== undefined) { const J = XJ.find((x) => x.j === t.dataset.xjadd), m = t.value && data.members.find((x) => String(x.id) === t.value);
    if (J && m && !xjOf(m.id).includes(J)) TB[J.k] = [...xjIds(J), m.id];   // an extra job, like a Tank: they keep their building
    tbSave(); renderResult(); return; }
  if (t.dataset.tkadd !== undefined) { const m = t.value && data.members.find((x) => String(x.id) === t.value);
    if (m && !isTank(m.id)) TB.tanks = [...tkIds(), m.id];   // a Tank keeps their building: Tank is an extra job (Armada 2026-12-13)
    tbSave(); renderResult(); return; }
  if (t.dataset.gsec !== undefined) { TB.groups[t.dataset.gsec].sec = +t.value; tbSave(); tbRender(); return; }
  if (t.dataset.tg !== undefined) { const r = TB.groups[t.dataset.g].rows[t.dataset.r], ro = t.dataset.role || "tg"; r[ro] = r[ro] || []; const i = +t.dataset.tg; r[ro][i] = r[ro][i] || { t: "", tl: "" }; r[ro][i][t.dataset.tk] = t.value;
    if (ro === "tg" && i === 0) { r.target = r.tg[0].t; r.tl = r.tg[0].tl; } tbSave(); return; }
  if (t.dataset.pt !== undefined) { const r = TB.groups[t.dataset.g].rows[t.dataset.r]; r.pt = r.pt || {}; if (t.value.trim()) r.pt[t.dataset.pt] = t.value.trim(); else delete r.pt[t.dataset.pt]; tbSave(); return; }
  if (t.dataset.field) { TB.groups[t.dataset.g].rows[t.dataset.r][t.dataset.field] = t.value; tbSave(); return; }
  if (t.dataset.set === "short") { TB.short = t.checked; tbSave(); tbRender(); return; }
  if (t.dataset.set) { TB[t.dataset.set] = t.value; tbSave(); return; }
  if (t.dataset.col) { TB.cols[t.dataset.col] = t.value; tbSave(); return; }
  if (t.dataset.show) { TB.show[t.dataset.show] = t.checked; tbSave(); tbRender(); return; }
}
/* 📥 the assignment post (the Discord text) → the table. Sections: "PHASE 1 …", "PHASE 2 …", "STAY BEHIND …"; buildings: "① ROYAL STABLES" or "#5 …";
   people: "* ⚔️ Attacker: Papa", "Defenders: Meow, Perci", "Joiners: …"; other bullets → a name (Stay behind lists) or the building's note. Stops at "IMPORTANT REMINDERS". */
const nkey = (x) => shortName(x).toLowerCase().replace(/[δΔ]/g, "a").replace(/\s+/g, "");
function findMember(raw) {
  const k = nkey(raw); if (!k) return null;
  const pool = [...ranking(true, true, false), ...data.members.filter((m) => !picked.has(m.id))];
  const words = (m) => shortName(m.name).toLowerCase().replace(/[δΔ]/g, "a").split(/\s+/);
  return pool.find((m) => nkey(m.name) === k) || (k.length >= 3 && pool.find((m) => nkey(m.name).startsWith(k)))
    || pool.find((m) => words(m).includes(k)) || (k.length >= 4 && pool.find((m) => nkey(m.name).includes(k))) || null;
}
const tcase = (x) => /[a-z]/.test(x) ? x : x.toLowerCase().replace(/(^|[\s(—-])([a-z]+)/g, (m, a, w) => a + (a && /^(of|and|the|near|to|a|an|in|at)$/.test(w) ? w : w[0].toUpperCase() + w.slice(1)));   // ALL CAPS → Title Case (of / near … stay small)
function tbParse(text) {
  const secs = [], groups = []; let sec = -1, g = null;
  const cur = stList(), secName = (l) => { const m = l.match(/phase\s*(\d+)/i); if (m) return cur.find((x) => new RegExp("^phase\\s*" + m[1] + "\\b", "i").test(x)) || "Phase " + m[1];
    if (/stay\s*behind/i.test(l)) return cur.find((x) => /stay/i.test(x)) || "Stay behind"; return null; };
  let rem = null;
  const chips = (str) => str.split(/,|&|\band\b|、|，/i).map((x) => x.trim()).filter(Boolean).map((n) => { const m = findMember(n); return m ? { kind: "p", id: m.id } : { kind: "t", text: n }; });
  for (let raw of String(text).split(/\r?\n/)) {
    const l = raw.trim(); if (!l || /^[━─—=_-]{3,}$/.test(l)) continue;
    if (rem) { rem.push(l.replace(/^[*•\-]\s*/, "• ")); continue; }
    if (/reminders?/i.test(l) && /📌|important/i.test(l)) { rem = []; continue; }
    const sn = secName(l);
    if (sn && !/attacker|defender|joiner/i.test(l)) { sec = secs.indexOf(sn); if (sec < 0) { secs.push(sn); sec = secs.length - 1; } g = null; continue; }
    const b = l.match(/^([①②③④⑤⑥⑦⑧⑨])\s*(.*)$/) || l.match(/^#\s*(\d+)\s*[-–—.:]?\s*(.*)$/);
    if (b) { if (sec < 0) { secs.push("Phase 1"); sec = 0; } const t = /\d/.test(b[1]) ? b[1] : String("①②③④⑤⑥⑦⑧⑨".indexOf(b[1]) + 1);
      g = { color: TB_COLORS[(+t - 1 + TB_COLORS.length) % TB_COLORS.length], sec, rows: [{ ...newRow(), target: t, tl: tcase(b[2].trim()) }] }; groups.push(g); continue; }
    if (!g) continue;
    const body = l.replace(/^[*•·\-–]\s*/, "").replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "");
    const r = g.rows[0], role = body.match(/^(attackers?|defenders?|joiners?)\s*[:：]\s*(.*)$/i);
    if (role) { const k = /^a/i.test(role[1]) ? "att" : /^d/i.test(role[1]) ? "def" : "join"; chips(role[2]).forEach((c) => { if (!r[k].some((x) => chipKey(x) === chipKey(c))) r[k].push(c); }); continue; }
    const m = /stay/i.test(secs[g.sec] || "") && !/[.!?]/.test(body) && body.split(/\s+/).length <= 3 ? findMember(body) : null;
    if (m) { r.def.push({ kind: "p", id: m.id }); continue; }
    r.note = (r.note ? r.note + " " : "") + body.replace(/^\*+\s*/, "");
  }
  return { secs, groups, rem };
}
/* 📝 a starting draft in the post format: Phase 1 buildings filled from the ranking (attackers → defenders → joiners, like ✨),
   Phase 2 and Stay behind left to fill in */
function tbDraftText() {
  const pr = PRESETS.find((x) => x.id === "swordland"), D = groupCount(pr, 1), r = ranking();
  const B = [["①", "ROYAL STABLES"], ["②", "BELL TOWER"], ["③", "SANCTUM — NEAR ENEMY"], ["③", "SANCTUM — NEAR HOME"]];
  const nm = (m) => shortName(m.name), at = B.map(() => []), df = B.map(() => []), jn = B.map(() => []);
  r.forEach((m, i) => { if (i < B.length) at[i].push(nm(m)); else if (i < B.length + D) df[(i - B.length) % B.length].push(nm(m)); else jn[(i - B.length - D) % B.length].push(nm(m)); });
  const L = ["🏰 PHASE 1 — INITIAL BUILDINGS", ""];
  B.forEach(([n, t], i) => L.push(`${n} ${t}`, `* ⚔️ Attacker: ${at[i].join(", ")}`, `* 🛡️ Defenders: ${df[i].join(", ")}`, `* 👥 Joiners: ${jn[i].join(", ")}`, ""));
  L.push("④ ABBEYS (4 TOTAL)", "* Those near buildings 1, 2 and 3 send your second march to an Abbey (without teleporting).", "", "━━━━━━━━━━━━━━━━━━", "",
    `⚔️ ${(stList()[1] || "Phase 2").toUpperCase()}`, "");
  [["⑦", "SWORD SHRINE — HEAVY GUARD"], ["⑤", "MERCENARY CAMP"], ["⑥", "HALL OF REFORMATION"]].forEach(([n, t]) => L.push(`${n} ${t}`, "* ⚔️ Attacker: ", "* 🛡️ Defenders: ", "* 👥 Joiners: ", ""));
  L.push("━━━━━━━━━━━━━━━━━━", "", "🛡️ STAY BEHIND — DEFENSE", "", "① Royal Stables", "* ", "", "② Bell Tower", "* ", "", "④ Abbeys", "* ");
  return L.join("\n");
}
function tbImportBox() {
  const m = document.createElement("div");
  m.className = "tb-modal";
  m.innerHTML = `<div class="card" style="width:min(640px,96vw)"><b>${esc(tt("imp"))}</b><div class="muted" style="margin:6px 0;font-size:12.5px">${esc(tt("impNote"))}</div>
    <textarea style="width:100%;box-sizing:border-box;min-height:260px;font:inherit;font-size:13px" data-imptext="1"></textarea><div class="msg" data-impmsg="1"></div>
    <div class="row" style="margin-top:8px"><button class="btn primary" data-impgo="1">${esc(tt("impGo"))}</button><button class="btn" data-impdraft="1">${esc(tt("impDraft"))}</button><button class="btn" data-close="1">${esc(tt("close"))}</button></div></div>`;
  m.onclick = (e) => {
    if (e.target === m || e.target.dataset.close) { m.remove(); return; }
    if (e.target.dataset.impdraft) { const ta = m.querySelector("[data-imptext]"); if (!ta.value.trim() || window.confirm(tt("confirmDraft"))) ta.value = tbDraftText(); ta.focus(); return; }
    if (!e.target.dataset.impgo) return;
    const { secs, groups, rem } = tbParse(m.querySelector("[data-imptext]").value);
    if (!groups.length) { m.querySelector("[data-impmsg]").textContent = tt("impBad"); return; }
    if (TB.groups.length && !window.confirm(tt("confirmDraft"))) return;
    tbKeep(); TB.stages = secs.join(", "); TB.groups = groups; if (rem && rem.length) TB.rem = rem.join("\n"); TB.show.note = TB.show.note || groups.some((x) => x.rows[0].note);
    m.remove(); tbSave(); tbRender();
  };
  ROOT.appendChild(m); m.querySelector("textarea").focus();
}
/* drag & drop (computer) */
let tbDrag = null;
function tbDragStart(e) {
  const c = e.target.closest(".tb-chip"); if (!c) return;
  tbDrag = c.dataset.pid ? { chip: { kind: "p", id: Number(c.dataset.pid) || c.dataset.pid } }
    : { chip: TB.groups[c.dataset.g].rows[c.dataset.r][c.dataset.k][c.dataset.x], from: [c.dataset.g, c.dataset.r, c.dataset.k, c.dataset.x] };
  e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", "x"); } catch (err) {}
}
function tbDrop(e) {
  const cl = e.target.closest(".tb-cell"); if (!cl || !tbDrag) return;
  e.preventDefault();
  if (TB.groups[cl.dataset.g] && (TB.groups[cl.dataset.g].follow || (tbLinkCols(TB.groups[cl.dataset.g]).includes(cl.dataset.k) && tbDefSrc(TB, TB.groups[cl.dataset.g])))) { tbDrag = null; return; }   // a row that copies another team's names takes no drop — and the name must not vanish from where it was (2026-11-18)
  if (tbDrag.from) { const [g, , k] = tbDrag.from; gDel(g, k, tbDrag.chip); }
  tbPut(cl.dataset.g, cl.dataset.r, cl.dataset.k, tbDrag.chip);
  tbDrag = null; tbSave(); tbRender();
}

/* ----- output ----- */
const CIRC = "⓪①②③④⑤⑥⑦⑧⑨";
const bName = (r) => { const t = String(r.target || "").trim(), n = /^[0-9]$/.test(t) ? CIRC[+t] : t ? "#" + t : ""; return [n, r.tl || ""].filter(Boolean).join(" "); };
function tbSections() {
  tbSync();
  const people = PEOPLE_COLS.filter((k) => TB.show[k]), note = TB.show.note && TB.groups.some((g) => (g.rows[0].note || "").trim());
  const keys = [...(TB.show.target ? ["b"] : []), ...people, ...(note ? ["note"] : [])];
  const head = keys.map((k) => k === "b" ? TB.cols.target : TB.cols[k]);
  const secs = stList().map((name, si) => ({ name, si, snote: String((Array.isArray(TB.secNotes) ? TB.secNotes : [])[si] || "").trim(), rows: TB.groups.filter((g) => g.sec === si).map((g) => { const r = g.rows[0];
    return { color: g.color, r, cells: keys.map((k) => k === "b" ? bName(r) : PEOPLE_COLS.includes(k) ? r[k].map(chipLabel).join(", ") : (r[k] || "")) }; }) })).filter((x) => x.rows.length);
  const maxW = keys.map((k) => ({ b: 260, att: 200, def: 300, join: 300, note: 320 }[k] || 220));
  return { keys, head, secs, maxW };
}
function tbCopyText(btn) {
  const { secs } = tbSections(), L = [];
  secs.forEach((sec, i) => {
    if (i) L.push("", "━━━━━━━━━━━━━━━━━━", "");
    L.push(`${/stay|留守/i.test(sec.name) ? "🛡️" : i ? "⚔️" : "🏰"} ${sec.name.toUpperCase()}`);
    if (sec.snote) L.push(`📝 ${sec.snote}`);
    sec.rows.forEach(({ r }) => { L.push("", bName(r).toUpperCase() || "—");
      [["att", "⚔️"], ["def", "🛡️"], ["join", "👥"]].forEach(([k, ic]) => { if (TB.show[k] && r[k].length) L.push(`* ${ic} ${TB.cols[k]}: ${r[k].map(chipLabel).join(", ")}`); });
      if (TB.show.note && (r.note || "").trim()) L.push(`* ${r.note.trim()}`); });
  });
  if (rlList().length) L.push("", "━━━━━━━━━━━━━━━━━━", "", "👤 SPECIAL ROLES", "", ...rlList().map((r) => `* ${r.n}: ${r.t}`));
  const tk = tkNames(); if (tk.length) L.push("", "━━━━━━━━━━━━━━━━━━", "", "🔥 TANKS", "", `* ${tk.join(", ")}`, ...(tkNote() ? [`* ${tkNote()}`] : []));
  XJ.forEach((J) => { const nm = xjNames(J); if (nm.length) L.push("", "━━━━━━━━━━━━━━━━━━", "", `${J.ic} ${J.up}`, "", `* ${nm.join(", ")}`, ...(xjNote(J) ? [`* ${xjNote(J)}`] : [])); });
  const rem = String(TB.rem || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  if (rem.length) L.push("", "━━━━━━━━━━━━━━━━━━", "", "📌 IMPORTANT REMINDERS", "", ...rem.map((x) => /^[•*\-]/.test(x) ? "* " + x.replace(/^[•*\-]\s*/, "") : x));
  const text = L.join("\n");
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).catch(() => {
    const ta = document.createElement("textarea"); ta.value = text; ROOT.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
  });
  const old = btn.textContent; btn.textContent = tt("copied"); setTimeout(() => (btn.textContent = old), 1500);
}
/* 🎮 the in-game chat version: one message per building (#1 ROYAL STABLES / Attacker: … ), the chat map first, Stay behind in one message */
/* ⚔️ one short "roles" message for the game chat (Armada's format, Sherry 2026-11-01):
   SWORDLAND <plan> ROLES  🔪=Attacker D=defender / PHASE 1 / ① Stables: 🔪PAPA. D: Meow, PERCIVAL | adan, Gianna … / PHASE 2 (15m) / ⑤ Shrine: … / ❗All P1 defenders stay! 2nd march abbey */
const CIRC2 = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳";
const SHORTB = [[/stable/i, "Stables"], [/bell/i, "Bell"], [/sanctum.*enemy/i, "Enemy Sanctum"], [/sanctum.*home/i, "Home Sanctum"], [/shrine/i, "Shrine"], [/merc|camp/i, "Merc"], [/hall|reform/i, "Hall"], [/abbe?y/i, "Abbey"]];
/* game chat (Milk 2026-11-01): no emoji (the game doesn't show them) — A = attacker, D = defenders; one message per phase,
   and a phase that is still too long is split over several messages (the game limits message length) */
const GAME_MAX = 500;   // the game refuses a message over 512 characters (Sherry, 2026-11-01)
function tbRolesMsgs() {
  const { secs } = tbSections(); if (!secs.length) return [];
  const nm = (r, k) => (TB.show[k] ? r[k] : []).map(chipLabel);
  const bShort = (r) => { const s = String(r.tl || "").trim(); const ab = s.match(/abbe?y\s*(\d)/i); if (ab) return "Abbey " + ab[1]; const hit = SHORTB.find(([re]) => re.test(s)); return hit ? hit[1] : s.replace(/\s*—.*$/, "") || (r.target ? "#" + r.target : "?"); };
  const plan = (typeof planId !== "undefined" && planId && plans[planId] && plans[planId].name) ? String(plans[planId].name).toUpperCase() : "";
  const title = `${/\bSS\b|SWORD/i.test(plan) ? plan : ("SWORDLAND " + plan).trim()} ROLES (A = Attacker, D = Defenders)`;
  const blocks = [];   // [header, lines]
  let n = 0; const p1def = new Set(), stayDef = new Set(), stayJoin = [];
  let abbey = false;
  secs.forEach((sec, si) => {
    if (/stay/i.test(sec.name)) { sec.rows.forEach(({ r }) => { nm(r, "def").forEach((x) => stayDef.add(x)); if (nm(r, "join").length) stayJoin.push(bShort(r)); }); return; }
    const head = sec.name.toUpperCase().replace(/\s*[—-]\s*AFTER\s*(\d+)\s*MIN(UTE)?S?/, " ($1m)"), lines = [];
    sec.rows.forEach(({ r }) => {
      const att = nm(r, "att"), def = nm(r, "def"), join = nm(r, "join");
      if (/abbe?y/i.test(r.tl || "")) { abbey = true; return; }
      if (!att.length && !def.length && !join.length) return;
      if (si === 0) def.forEach((x) => p1def.add(x));
      const bn = /^\d+$/.test(String(r.target || "").trim()) ? +r.target : 0; n++;   // the building's own number (⑦ Shrine, ⑤ Merc, ⑥ Hall — Milk 2026-11-01), not 1-2-3 in order
      lines.push(`${bn ? CIRC2[bn - 1] || bn + "." : CIRC2[n - 1] || n + "."} ${bShort(r)}: ${att.length ? "A " + att.join(", ") + ". " : ""}${def.length ? "D " + def.join(", ") : ""}${join.length ? " | " + join.join(", ") : ""}`.replace(/\.\s*$/, ""));
    });
    if (lines.length) blocks.push([head, lines]);
  });
  const stay = [];
  if (p1def.size && [...p1def].every((x) => stayDef.has(x))) stay.push("All P1 defenders stay!");
  else if (stayDef.size) stay.push("Stay: " + [...stayDef].join(", ") + ".");
  if (stayJoin.length) stay.push(`${stayJoin.join(" & ")} joiners stay too.`);
  if (abbey) stay.push("2nd march abbey.");
  // as few messages as fit (≤ GAME_MAX); a phase moves to the next message whole if it fits there, and only a phase too long for
  // one message is split (its header repeated with "(cont.)")
  const out = []; let cur = [title];
  const len = (a) => a.join("\n").length, flush = () => { if (cur.length) out.push(cur.join("\n").trim()); cur = []; };
  const add = (lines, head) => {
    const block = cur.length ? ["", ...lines] : lines;
    if (len([...cur, ...block]) <= GAME_MAX) { cur.push(...block); return; }
    if (cur.length && len(lines) <= GAME_MAX) { flush(); cur.push(...lines); return; }
    for (const l of lines) { if (cur.length && len([...cur, l]) > GAME_MAX) { flush(); if (head && l !== head) cur.push(head + " (cont.)"); } cur.push(l); }
  };
  blocks.forEach(([head, lines]) => add([head, ...lines], head));
  if (tkNames().length) add(["TANKS (roam together): " + tkNames().join(", ")], null);
  XJ.forEach((J) => { if (xjNames(J).length) add([`${J.up}: ${xjNames(J).join(", ")}`], null); });
  if (stay.length) add(["STAY BEHIND: " + stay.join(" ")], null);
  flush();
  return out;
}
function tbGameMsgs() {
  const { secs } = tbSections(), out = [];
  if (TB.ev !== "tri") out.push(...tbRolesMsgs());
  const map = ((OFFICER_PAGES.events && OFFICER_PAGES.events.ingame && OFFICER_PAGES.events.ingame("swordland-showdown")) || []).find((x) => /map/i.test(x.title || "")) ;
  if (map && map.text) out.push(map.text);
  const head = (r) => { const t = String(r.target || "").trim(); return ((t ? "#" + t + " " : "") + String(r.tl || "").replace(/\s*—\s*(.+)$/, " ($1)")).toUpperCase().trim(); };
  const lab = (k, n) => { const c = TB.cols[k] || k; return n === 1 ? c.replace(/s$/i, "") : c; };
  secs.forEach((sec, si) => {
    const names = (r) => PEOPLE_COLS.flatMap((k) => TB.show[k] ? r[k].map(chipLabel) : []);
    if (/stay/i.test(sec.name)) {   // one message: === STAY BEHIND === then each building and its names
      out.push([`=== ${sec.name.toUpperCase()} ===`, ...(sec.snote ? [sec.snote] : []), ...sec.rows.flatMap(({ r }) => ["", head(r), names(r).join(", "), (r.note || "").trim()].filter((x, i) => i < 2 || x))].join("\n"));
      return; }
    sec.rows.forEach(({ r }, ri) => {
      const L = []; if (si && !ri) L.push(`=== ${sec.name.toUpperCase()} ===`, ...(sec.snote ? [sec.snote] : []), ""); else if (!ri && sec.snote) L.push(sec.snote, "");
      L.push(head(r)); PEOPLE_COLS.forEach((k) => { if (TB.show[k] && r[k].length) L.push(`${lab(k, r[k].length)}: ${r[k].map(chipLabel).join(", ")}`); });
      if ((r.note || "").trim()) L.push(r.note.trim());
      out.push(L.join("\n")); });
  });
  rlList().forEach((r) => out.push(`=== ${r.n} ===\n${r.t}`));
  if (tkNames().length) out.push(["=== TANKS ===", tkNames().join(", "), tkNote()].filter(Boolean).join("\n"));
  XJ.forEach((J) => { if (xjNames(J).length) out.push([`=== ${J.up} ===`, xjNames(J).join(", "), xjNote(J)].filter(Boolean).join("\n")); });
  const rem = String(TB.rem || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  if (rem.length) out.push(["📌 IMPORTANT REMINDERS", ...rem].join("\n"));
  return out;
}
/* 🔢 each message's length against the game's limit (2026-11-18: only the roles summary was kept under it — a building's message, the Stay-behind
   list, the reminders or the map text could be longer and the game refuses those). Counted in characters as typed (an emoji = 1). */
const GAME_LIMIT = 512;
const glen = (t) => { const n = [...String(t)].length, over = n > GAME_LIMIT; return `<div class="tb-glen${over ? " over" : ""}" style="font-size:12px;margin:-4px 0 10px 2.2em;${over ? "color:#b45309;font-weight:700" : "color:var(--muted,#888)"}">${n} / ${GAME_LIMIT}${over ? " " + esc(tt("gameOver")) : ""}</div>`; };
function tbGameBox() {
  const msgs = tbGameMsgs(), m = document.createElement("div");
  m.className = "tb-modal";
  m.innerHTML = `<div class="card" style="width:min(560px,96vw)"><b>${esc(tt("game"))}</b><div class="muted" style="margin:6px 0 10px;font-size:12.5px">${esc(tt("gameNote"))}</div>
    ${msgs.map((t, i) => `<div style="display:flex;gap:8px;align-items:flex-start;margin-bottom:8px"><b style="min-width:1.6em">${i + 1}.</b><pre style="flex:1;margin:0;white-space:pre-wrap;font:inherit;font-size:13px;background:var(--panel-2,var(--panel));border:1px solid var(--rule);border-radius:8px;padding:8px">${esc(t)}</pre><button class="btn small" data-gcopy="${i}">📋</button></div>${glen(t)}`).join("")}
    <div class="row"><button class="btn" data-close="1">${esc(tt("close"))}</button></div></div>`;
  m.onclick = (e) => {
    if (e.target === m || e.target.dataset.close) { m.remove(); return; }
    const b = e.target.closest("[data-gcopy]"); if (!b) return;
    const text = msgs[+b.dataset.gcopy];
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).catch(() => { const ta = document.createElement("textarea"); ta.value = text; m.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); });
    b.textContent = "✓"; b.closest("div").style.opacity = ".55";
  };
  ROOT.appendChild(m);
}
/* file names carry the plan's name (Legion 1 / Legion 2…) and the time, so a phone never opens an older download of another plan */
const tbFile = (ext) => { const p = typeof planId !== "undefined" && planId && plans[planId], n = String((p && p.name) || "battle").replace(/[\\/:*?"<>|]+/g, "").trim() || "battle";
  const d = new Date(), t = `${d.getUTCMonth() + 1}-${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2, "0")}${String(d.getUTCMinutes()).padStart(2, "0")} UTC`; return `${n} - battle assignments ${t}.${ext}`; };
const tbPlanName = () => { const p = typeof planId !== "undefined" && planId && plans[planId]; return (p && p.name) || ""; };
/* 📊 the same tables as an Excel file (ExcelJS is in js/vendor, loaded only when this is tapped) */
async function tbExcel(btn) {
  const old = btn.textContent; btn.textContent = "…";
  try {
    await loadScripts(["js/vendor/exceljs-4.4.0.min.js"]);
    if (TB.ev === "tri") { await tbTriExcel(); btn.textContent = "✓"; setTimeout(() => (btn.textContent = old), 1500); return; }
    const { keys, head, secs } = tbSections(), wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Battle Assignments", { views: [{ showGridLines: false }] });
    const n = head.length, F = { name: "Arial" }, line = { style: "thin", color: { argb: "FF9A9A9A" } }, box = { top: line, left: line, bottom: line, right: line };
    const argb = (c) => "FF" + String(c || "#ffffff").replace("#", "").toUpperCase().padEnd(6, "F").slice(0, 6);
    ws.columns = keys.map((k) => ({ width: { b: 34, att: 16, def: 26, join: 26, note: 60 }[k] || 24 }));
    const band = (text) => { const r = ws.addRow([text]); ws.mergeCells(r.number, 1, r.number, n); r.getCell(1).font = { ...F, bold: true, size: 12, color: { argb: "FFFFFFFF" } }; r.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2B2B2B" } }; };
    if (tbPlanName()) { const t = ws.addRow([tbPlanName()]); ws.mergeCells(t.number, 1, t.number, n); t.getCell(1).font = { ...F, bold: true, size: 14 }; ws.addRow([]); }   // which plan this is
    secs.forEach((sec, si) => {
      if (si) ws.addRow([]);
      band(sec.name.toUpperCase());
      if (sec.snote) { const r = ws.addRow([sec.snote]); ws.mergeCells(r.number, 1, r.number, n); r.getCell(1).font = { ...F, italic: true }; r.getCell(1).alignment = { wrapText: true, vertical: "top" }; r.height = Math.max(1, Math.ceil(sec.snote.length / 110)) * 15 + 5; }
      const h = ws.addRow(head); h.eachCell((c) => { c.font = { ...F, bold: true }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF2F2F2" } }; c.border = box; });
      // rows tall enough for their text (some apps don't grow wrapped rows by themselves — Milk 2026-11-01); the same note on rows next to each other = one merged cell
      const ni = keys.indexOf("note"), lines = (txt, k) => { const per = Math.max(8, Math.floor(ws.columns[k].width * 1.1)); return String(txt || "").split(/\r?\n/).reduce((a, p) => a + Math.max(1, Math.ceil(p.length / per)), 0); };
      const rows = sec.rows.map((row) => { const r = ws.addRow(row.cells);
        for (let i = 1; i <= n; i++) { const c = r.getCell(i); c.font = { ...F, bold: i === 1 && TB.show.target }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(row.color) } }; c.border = box; c.alignment = { wrapText: true, vertical: "top" }; }
        r.height = Math.max(...row.cells.map((c, i) => i === ni ? 1 : lines(c, i))) * 15 + 5; return r; });
      if (ni >= 0) for (let i = 0; i < sec.rows.length;) {
        let j = i + 1; const txt = String(sec.rows[i].cells[ni] || "").trim();
        while (txt && j < sec.rows.length && String(sec.rows[j].cells[ni] || "").trim() === txt) j++;
        const need = lines(txt, ni) * 15 + 5, have = rows.slice(i, j).reduce((a, r) => a + r.height, 0);
        if (need > have) rows.slice(i, j).forEach((r) => { r.height += Math.ceil((need - have) / (j - i)); });
        if (j - i > 1) ws.mergeCells(rows[i].number, ni + 1, rows[j - 1].number, ni + 1);
        i = j;
      }
    });
    if (rlList().length) { ws.addRow([]); band("👤 SPECIAL ROLES");
      rlList().forEach(({ n: who, t: x }) => { const r = ws.addRow([`${who}: ${x}`]); ws.mergeCells(r.number, 1, r.number, n); r.getCell(1).font = { ...F }; r.getCell(1).alignment = { wrapText: true, vertical: "top" }; r.height = Math.max(1, Math.ceil((who.length + x.length) / 110)) * 15 + 5; }); }
    if (tkNames().length) { ws.addRow([]); band("🔥 TANKS");
      [[tkNames().join(", "), true], [tkNote(), false]].filter(([x]) => x).forEach(([x, b]) => { const r = ws.addRow([x]); ws.mergeCells(r.number, 1, r.number, n); r.getCell(1).font = { ...F, bold: b }; r.getCell(1).alignment = { wrapText: true, vertical: "top" }; r.height = Math.max(1, Math.ceil(x.length / 110)) * 15 + 5; }); }
    XJ.forEach((J) => { if (!xjNames(J).length) return; ws.addRow([]); band(`${J.ic} ${J.up}`);
      [[xjNames(J).join(", "), true], [xjNote(J), false]].filter(([x]) => x).forEach(([x, b]) => { const r = ws.addRow([x]); ws.mergeCells(r.number, 1, r.number, n); r.getCell(1).font = { ...F, bold: b }; r.getCell(1).alignment = { wrapText: true, vertical: "top" }; r.height = Math.max(1, Math.ceil(x.length / 110)) * 15 + 5; }); });
    const rem = String(TB.rem || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    if (rem.length) { ws.addRow([]); band("📌 IMPORTANT REMINDERS");
      rem.forEach((x) => { const r = ws.addRow([x]); ws.mergeCells(r.number, 1, r.number, n); r.getCell(1).font = { ...F, bold: !/^[•*\-]/.test(x) }; }); }
    const blob = new Blob([await wb.xlsx.writeBuffer()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = tbFile("xlsx"); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    btn.textContent = "✓";
  } catch (e) { btn.textContent = "⚠️"; }
  setTimeout(() => (btn.textContent = old), 1500);
}
function tbImage() {
  if (TB.ev === "tri") return tbShowImg(tbTriCanvas());
  const { keys, head, secs, maxW } = tbSections();
  const all = secs.flatMap((x) => x.rows);
  const S = 2, pad = 8, lineH = 20, font = '15px "Noto Sans TC","Noto Sans KR","Noto Sans",Arial,sans-serif', bold = 'bold ' + font, big = 'bold 17px "Noto Sans TC","Noto Sans",Arial,sans-serif';
  const cv = document.createElement("canvas"), g = cv.getContext("2d");
  const widths = head.map((h, i) => {
    g.font = bold; let w = g.measureText(h).width;
    g.font = i === 0 && TB.show.target ? bold : font; all.forEach((r) => { w = Math.max(w, Math.min(g.measureText(r.cells[i]).width, maxW[i] || 300)); });
    return Math.ceil(Math.min(w, maxW[i] || 300) + pad * 2);
  });
  const wrap = (text, w, f = font) => {   // keeps the note's own line breaks
    g.font = f; const out = [];
    for (const par of String(text).split(/\r?\n/)) {
      let line = "";
      for (const word of par.split(/[ \t]+/).filter(Boolean)) {
        const tryL = line ? line + " " + word : word;
        if (g.measureText(tryL).width <= w || !line) line = tryL; else { out.push(line); line = word; }
      }
      out.push(line);
    }
    while (out.length > 1 && out[out.length - 1] === "") out.pop();
    return out.length ? out : [""];
  };
  const ni = keys.indexOf("note");
  secs.forEach((sec) => {
    sec.rows.forEach((r) => { r.lines = r.cells.map((c, i) => wrap(c, widths[i] - pad * 2, i === 0 && TB.show.target ? bold : font));
      r.h = Math.max(...r.lines.map((l, i) => i === ni ? 1 : l.length)) * lineH + pad * 2; r.span = 1; r.skip = false; });
    // 📝 the same note on rows next to each other = one merged cell (like the sheets the R4s make); the rows grow to fit it
    if (ni >= 0) for (let i = 0; i < sec.rows.length;) {
      let j = i + 1; const txt = String(sec.rows[i].cells[ni] || "").trim();
      while (txt && j < sec.rows.length && String(sec.rows[j].cells[ni] || "").trim() === txt) { sec.rows[j].skip = true; j++; }
      sec.rows[i].span = j - i;
      const need = sec.rows[i].lines[ni].length * lineH + pad * 2, have = sec.rows.slice(i, j).reduce((a, r) => a + r.h, 0);
      if (need > have) sec.rows.slice(i, j).forEach((r) => { r.h += Math.ceil((need - have) / (j - i)); });   // spread over the merged rows
      i = j;
    }
  });
  const titleH = 34, headH = lineH + pad * 2, gap = 12, W = widths.reduce((a, b) => a + b, 0) + 1, W0 = () => W;
  const pname = typeof tbPlanName === "function" ? tbPlanName() : "", topH = pname ? 44 : 0;   // the plan's name on top, like the R4s' sheets
  const remL = String(TB.rem || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean).flatMap((x) => { const sub = !/^[•*\-]/.test(x);
    return wrap(sub ? x : "• " + x.replace(/^[•*\-]\s*/, ""), W0() - pad * 4, sub ? bold : font).map((l, i) => ({ l: i && !sub ? "   " + l : l, sub })); });
  const remH = remL.length ? gap + titleH + pad * 2 + remL.length * lineH : 0;
  const tkL = tkNames().length ? [...wrap(tkNames().join(", "), W0() - pad * 4, bold).map((l) => ({ l, sub: true })), ...(tkNote() ? wrap(tkNote(), W0() - pad * 4, font).map((l) => ({ l, sub: false })) : [])] : [];
  const tkH = tkL.length ? gap + titleH + pad * 2 + tkL.length * lineH : 0;
  const xjB = XJ.map((J) => { const nm = xjNames(J); if (!nm.length) return null; return { t: `${J.ic} ${J.up}`, L: [...wrap(nm.join(", "), W0() - pad * 4, bold).map((l) => ({ l, sub: true })), ...(xjNote(J) ? wrap(xjNote(J), W0() - pad * 4, font).map((l) => ({ l, sub: false })) : [])] }; }).filter(Boolean);
  const xjH = xjB.reduce((a, b) => a + gap + titleH + pad * 2 + b.L.length * lineH, 0);
  const rlL = rlList().flatMap((r) => [...wrap(r.n, W0() - pad * 4, bold).map((l) => ({ l, sub: true })), ...wrap(r.t, W0() - pad * 4, font).map((l) => ({ l, sub: false }))]);
  const rlH = rlL.length ? gap + titleH + pad * 2 + rlL.length * lineH : 0;
  secs.forEach((sec) => { sec.snL = sec.snote ? wrap(sec.snote, W0() - pad * 4, font) : []; });
  const H = topH + secs.reduce((a, sec) => a + titleH + (sec.snL.length ? sec.snL.length * lineH + pad * 2 : 0) + headH + sec.rows.reduce((b, r) => b + r.h, 0), 0) + gap * (secs.length - 1) + rlH + tkH + xjH + remH + 1;
  cv.width = W * S; cv.height = H * S; g.scale(S, S);
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.strokeStyle = "#9a9a9a"; g.lineWidth = 1; g.textBaseline = "top";
  let y = 0.5;
  if (pname) { g.font = 'bold 22px "Noto Sans TC","Noto Sans",Arial,sans-serif'; g.fillStyle = "#111"; g.fillText(pname, pad, 10); y += topH; }
  secs.forEach((sec, si) => {
    if (si) y += gap;
    g.fillStyle = "#2b2b2b"; g.fillRect(0.5, y, W - 1, titleH); g.font = big; g.fillStyle = "#fff"; g.fillText(sec.name.toUpperCase(), pad + 2, y + 8); y += titleH;
    if (sec.snL.length) { const hh = sec.snL.length * lineH + pad * 2; g.fillStyle = "#fafafa"; g.fillRect(0.5, y, W - 1, hh); g.strokeRect(0.5, y, W - 1, hh); g.font = font; g.fillStyle = "#111"; sec.snL.forEach((l, i) => g.fillText(l, pad * 2, y + pad + 2 + i * lineH)); y += hh; }   // 📝 phase note
    let x = 0.5;
    head.forEach((h, i) => { g.fillStyle = "#f2f2f2"; g.fillRect(x, y, widths[i], headH); g.strokeRect(x, y, widths[i], headH); g.font = bold; g.fillStyle = "#000"; g.fillText(h, x + pad, y + pad + 2); x += widths[i]; });
    y += headH;
    sec.rows.forEach((r, ri) => { x = 0.5;
      r.cells.forEach((c, i) => {
        if (i === ni && r.skip) { x += widths[i]; return; }   // part of the merged note above
        const h = i === ni && r.span > 1 ? sec.rows.slice(ri, ri + r.span).reduce((a, q) => a + q.h, 0) : r.h;
        g.fillStyle = r.color; g.fillRect(x, y, widths[i], h); g.strokeRect(x, y, widths[i], h);
        g.font = i === 0 && head.length && TB.show.target ? bold : font; g.fillStyle = "#111";
        r.lines[i].forEach((l, li) => g.fillText(l, x + pad, y + pad + 2 + li * lineH)); x += widths[i]; });
      y += r.h; });
  });
  if (rlL.length) {   // 👤 special roles under the tables
    y += gap; g.fillStyle = "#2b2b2b"; g.fillRect(0.5, y, W - 1, titleH); g.font = big; g.fillStyle = "#fff"; g.fillText("👤 SPECIAL ROLES", pad + 2, y + 8); y += titleH;
    g.fillStyle = "#fafafa"; g.fillRect(0.5, y, W - 1, rlL.length * lineH + pad * 2); g.strokeRect(0.5, y, W - 1, rlL.length * lineH + pad * 2);
    rlL.forEach(({ l, sub }, i) => { g.font = sub ? bold : font; g.fillStyle = "#111"; g.fillText(l, pad * 2, y + pad + 2 + i * lineH); });
    y += rlL.length * lineH + pad * 2;
  }
  if (tkL.length) {   // 🔥 Tanks: one roaming group under the tables
    y += gap; g.fillStyle = "#2b2b2b"; g.fillRect(0.5, y, W - 1, titleH); g.font = big; g.fillStyle = "#fff"; g.fillText("🔥 TANKS", pad + 2, y + 8); y += titleH;
    g.fillStyle = "#fafafa"; g.fillRect(0.5, y, W - 1, tkL.length * lineH + pad * 2); g.strokeRect(0.5, y, W - 1, tkL.length * lineH + pad * 2);
    tkL.forEach(({ l, sub }, i) => { g.font = sub ? bold : font; g.fillStyle = "#111"; g.fillText(l, pad * 2, y + pad + 2 + i * lineH); });
    y += tkL.length * lineH + pad * 2;
  }
  xjB.forEach((b) => {   // 🔭 Scout & Coordinator under the Tanks
    y += gap; g.fillStyle = "#2b2b2b"; g.fillRect(0.5, y, W - 1, titleH); g.font = big; g.fillStyle = "#fff"; g.fillText(b.t, pad + 2, y + 8); y += titleH;
    g.fillStyle = "#fafafa"; g.fillRect(0.5, y, W - 1, b.L.length * lineH + pad * 2); g.strokeRect(0.5, y, W - 1, b.L.length * lineH + pad * 2);
    b.L.forEach(({ l, sub }, i) => { g.font = sub ? bold : font; g.fillStyle = "#111"; g.fillText(l, pad * 2, y + pad + 2 + i * lineH); });
    y += b.L.length * lineH + pad * 2;
  });
  if (remL.length) {   // 📌 reminders under the tables
    y += gap; g.fillStyle = "#2b2b2b"; g.fillRect(0.5, y, W - 1, titleH); g.font = big; g.fillStyle = "#fff"; g.fillText("📌 IMPORTANT REMINDERS", pad + 2, y + 8); y += titleH;
    g.fillStyle = "#fafafa"; g.fillRect(0.5, y, W - 1, remL.length * lineH + pad * 2); g.strokeRect(0.5, y, W - 1, remL.length * lineH + pad * 2);
    remL.forEach(({ l, sub }, i) => { g.font = sub ? bold : font; g.fillStyle = "#111"; g.fillText(l, pad * 2, y + pad + 2 + i * lineH); });
  }
  tbShowImg(cv.toDataURL("image/png"));
}
/* ⚔️🔱 the table as data for an announcement (Sherry 2026-11-01): the site shows it in each reader's language (js/battle-table.js + data/battle-terms.js).
   Only what the picture shows: short names, buildings, notes, reminders. */
/* 🔱 a row whose building and label say the same thing (Sherry 2026-12-26: the picture said "Enemy Garrison · Enemy Garrison") shows it once */
const sameOnce = (x, i, arr) => !i || String(x).trim().toLowerCase() !== String(arr[0]).trim().toLowerCase();
function tbExport() {
  tbSync();
  const ch = (l) => (l || []).map((c) => c.kind === "t" ? { t: c.text } : chipLabel(c));
  return { v: 1, ev: TB.ev === "tri" ? "tri" : "swordland", name: (typeof tbPlanName === "function" && tbPlanName()) || "", cols: { ...TB.cols }, show: { ...TB.show },
    stages: stList(), teams: TB.ev === "tri" ? teamList() : [], rem: TB.rem || "", ...(tkNames().length ? { tanks: tkNames(), tankNote: tkNote() } : {}), ...(XJ.some((J) => xjNames(J).length) ? { jobs: XJ.filter((J) => xjNames(J).length).map((J) => ({ k: J.j, names: xjNames(J), note: xjNote(J) })) } : {}), ...(rlList().length ? { roles: rlList() } : {}), ...((Array.isArray(TB.secNotes) && TB.secNotes.some((x) => String(x || "").trim())) ? { secNotes: stList().map((n, i) => String(TB.secNotes[i] || "").trim()) } : {}),
    groups: tbAbbeyMap(TB.groups.map((g) => { const r = g.rows[0] || {}; return { sec: g.sec || 0, team: g.team || 0, color: g.color, target: String(r.target || "").trim(), tl: r.tl || "", att: ch(r.att), def: ch(r.def), join: ch(r.join), note: r.note || "" }; }), TB.groups) };
}
/* 🗺️ Abbey rows that leave the choice open ("4.2/4.4 pick one", no #): on the announcement's map the stronger team goes to the Abbey nearer the enemy
   (Sherry 2026-12-13: "第一個的那兩個人誰比較強 強的在敵方"). Strength = place in the ranking of the row's first Attacker. Only the map uses it (mapAt); the table text stays. */
const ABBEY_ENEMY = ["3", "4", "2", "1"];   // 4.3 is next to the enemy's safe zone, then 4.4; 4.2 and 4.1 are on our side
function tbAbbeyMap(out, src) {
  if (TB.ev === "tri") return out;
  let pos = null; try { pos = new Map(ranking(true, true, true).map((m, i) => [String(m.id), i])); } catch (e) { return out; }
  const sets = {};
  out.forEach((g, i) => { if (g.sec || g.target || !/abbey/i.test(g.tl)) return; const ns = [...new Set([...g.tl.matchAll(/4\s*[-.]\s*([1-4])/g)].map((m) => m[1]))]; if (ns.length < 2) return; (sets[ns.sort().join()] = sets[ns.sort().join()] || []).push(i); });
  Object.entries(sets).forEach(([k, idx]) => {
    const opts = k.split(",").sort((a, b) => ABBEY_ENEMY.indexOf(a) - ABBEY_ENEMY.indexOf(b));
    const first = (i) => { const c = ((src[i].rows[0] || {}).att || []).find((x) => x.kind === "p"); return c && pos.has(String(c.id)) ? pos.get(String(c.id)) : 1e9; };
    idx.slice().sort((a, b) => first(a) - first(b)).forEach((i, n) => { if (opts[n]) out[i].mapAt = "a4" + opts[n]; });
  });
  return out;
}
function tbShowImg(url) {
  const m = document.createElement("div");
  m.className = "tb-modal";
  m.innerHTML = `<div class="card"><img src="${url}" style="max-width:100%;display:block;border-radius:6px">
    <div class="muted" style="margin:8px 0">${esc(tt("saveHint"))}</div>
    <div class="row"><a class="btn" download="${esc(tbFile("png"))}" href="${url}">${esc(tt("download"))}</a>
    <button class="btn primary" data-topost="1">${esc(tt("toPost"))}</button>
    <button class="btn" data-toswap="1">${esc(tt("toSwap"))}</button>
    <button class="btn" data-close="1">${esc(tt("close"))}</button></div></div>`;
  m.onclick = (e) => {
    if (e.target === m || e.target.dataset.close) m.remove();
    /* 📋 the same picture and table go INTO the announcement that is already up (📢 Post asks which one): nothing new is published */
    if (e.target.dataset.toswap) { try { const n = String((typeof tbPlanName === "function" && tbPlanName()) || ""), lg = (n.match(/(?:legion|軍團|军团)\s*([1-9])/i) || [])[1];
        sessionStorage.setItem("nxs-carry-tabswap", JSON.stringify({ img: url, table: tbExport(), ev: TB.ev === "tri" ? "tac" : "ss", lg: lg ? +lg : 0, name: n })); } catch (err) {} location.hash = "#post"; return; }
    if (e.target.dataset.topost) { const pr = PRESETS.find((x) => x.id === activePreset) || PRESETS.find((x) => x.id === "swordland");
      // 🔱 the table's own event decides the map: TAC = the labelled corner map (or the plain A / B / C map), not the old figures/tri.webp
      const mapP = TB.ev === "tri" ? tacPostMap() : Promise.resolve(pr && pr.img);
      mapP.then((map) => { try { sessionStorage.setItem("nxs-carry-img", url); sessionStorage.setItem("nxs-carry-table", JSON.stringify(tbExport())); sessionStorage.setItem("nxs-carry-title", (() => { const n = String((typeof tbPlanName === "function" && tbPlanName()) || "").trim(), tri = TB.ev === "tri";   /* the title 📢 Post starts with: the plan's name, with the event in front when the name does not say it — Post reads the event and the Legion from it */
          return (tri ? /tri[-\s]?alliance|\bTAC\b|三盟/i : /swordland|\bSS\b|聖劍|圣剑/i).test(n) ? n : ((tri ? "Tri-Alliance Clash" : "Swordland Showdown") + (n ? " " + n : "")); })()); if (map) sessionStorage.setItem("nxs-carry-map", map); } catch (err) {} location.hash = "#post"; }); }
  };
  ROOT.appendChild(m);
}

(function tbInit() {
  const host = $("tbCard");
  host.addEventListener("click", tbClick); tgEvents(host);
  host.addEventListener("input", (e) => { if (e.target.type !== "checkbox") tbInput(e); });
  host.addEventListener("change", (e) => { if (e.target.type === "checkbox") tbInput(e); else if (e.target.dataset.set || e.target.dataset.col || e.target.dataset.rolecount !== undefined) tbRender(); });
  host.addEventListener("dragstart", tbDragStart);
  host.addEventListener("dragover", (e) => { if (e.target.closest(".tb-cell")) e.preventDefault(); });
  host.addEventListener("drop", tbDrop);
  /* 📱 phones: press and hold a name (~¼ s), then drag it onto a line */
  let tp = null, ghost = null, skipClick = false;
  const endTouch = () => { clearTimeout(tp && tp.timer); if (ghost) ghost.remove(); ghost = null; host.querySelectorAll(".tb-cell.over").forEach((x) => x.classList.remove("over")); tp = null; };
  host.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return; const c = e.target.closest(".tb-chip"); if (!c || e.target.dataset.del) return;
    tp = { c, x: e.clientX, y: e.clientY, on: false, timer: setTimeout(() => { if (!tp) return; tp.on = true;
      ghost = c.cloneNode(true); ghost.style.cssText = "position:fixed;z-index:880;pointer-events:none;opacity:.9;box-shadow:0 4px 14px rgba(0,0,0,.3);left:" + (tp.x - 30) + "px;top:" + (tp.y - 40) + "px"; document.body.appendChild(ghost);
      try { navigator.vibrate && navigator.vibrate(15); } catch (err) {} }, 260) };
  });
  host.addEventListener("pointermove", (e) => {
    if (!tp) return;
    if (!tp.on) { if (Math.hypot(e.clientX - tp.x, e.clientY - tp.y) > 8) endTouch(); return; }
    ghost.style.left = (e.clientX - 30) + "px"; ghost.style.top = (e.clientY - 40) + "px";
    host.querySelectorAll(".tb-cell.over").forEach((x) => x.classList.remove("over"));
    const el = document.elementFromPoint(e.clientX, e.clientY), cl = el && el.closest(".tb-cell[data-k]"); if (cl) cl.classList.add("over");
  });
  host.addEventListener("touchmove", (e) => { if (tp && tp.on) e.preventDefault(); }, { passive: false });   // no scrolling while dragging a name
  const dropTouch = (e) => {
    if (!tp) return; if (!tp.on) { endTouch(); return; }
    const c = tp.c, el = document.elementFromPoint(e.clientX, e.clientY), cl = el && el.closest(".tb-cell[data-k]");
    if (cl) { const chip = c.dataset.pid ? { kind: "p", id: Number(c.dataset.pid) || c.dataset.pid } : TB.groups[c.dataset.g].rows[c.dataset.r][c.dataset.k][c.dataset.x];
      if (chip) { if (!c.dataset.pid) gDel(c.dataset.g, c.dataset.k, chip); tbPut(cl.dataset.g, cl.dataset.r, cl.dataset.k, chip); tbPick = null; tbSave(); } }
    skipClick = true; setTimeout(() => (skipClick = false), 400); endTouch(); tbRender();
  };
  host.addEventListener("pointerup", dropTouch); host.addEventListener("pointercancel", (e) => { if (tp && tp.on) dropTouch(e); else endTouch(); });
  host.addEventListener("contextmenu", (e) => { if (e.target.closest(".tb-chip")) e.preventDefault(); });
  host.addEventListener("click", (e) => { if (skipClick) { e.stopPropagation(); e.preventDefault(); } }, true);
})();


/* ===== 🔄 Shared plans: a named plan (e.g. "Legion 1") that every officer sees — ticks, weights, group sizes and the battle table.
   Saved on the Worker (/plans); open plans check for others' changes every 10 s.
   "Only on this device" works as before. ===== */
const PL = { ko: {"saveNow": "💾 지금 저장", "edWho": "편집 가능:", "edAll": "모든 간부가 편집 가능", "edSome": "내가 고른 사람만", "edLimited": "이 사람들만 편집 가능:", "edNote": "👑 만든 사람과 관리자는 항상 편집할 수 있어요.", "edNo": "👁️ 보기만 가능: 만든 사람이 편집할 사람을 제한했어요.", "noName": "이름 없음", "gone": "다른 사람이 이 계획을 삭제했어요. 체크한 사람은 이 기기에 남아 있어요.", "title": "📋 계획", "local": "🔒 이 기기에만", "newP": "+ 새 공유 계획", "ren": "이름 변경", "del": "삭제", "name": "공유 계획 이름 (예: 군단 1)", "copyQ": "지금 체크된 인원으로 시작할까요? (취소 = 빈 상태로 시작)", "delQ": "공유 계획 “{n}”을(를) 모두에게서 삭제할까요?", "localNote": "여기서 변경한 내용은 이 기기에만 남습니다.", "shared": "🔄 공유됨 — 모든 간부가 같은 체크와 표를 봅니다.", "last": "마지막 변경: {who} · {t}", "saving": "⏳ 저장 중…", "saved": "✅ 저장됨 · {t}", "err": "⚠️ 아직 저장되지 않았어요 — 이 기기에 보관 중이고 계속 다시 시도해요. 페이지를 닫지 마세요.", "noKey": "공유 계획을 보려면 Discord로 로그인하세요.", "loading": "공유 계획 불러오는 중…"},
 ar: {"saveNow": "💾 احفظ الآن", "edWho": "من يمكنه التعديل:", "edAll": "كل الضباط يمكنهم التعديل", "edSome": "فقط من أختارهم", "edLimited": "فقط هؤلاء يمكنهم التعديل:", "edNote": "👑 المُنشئ والمشرفون يمكنهم التعديل دائمًا.", "edNo": "👁️ عرض فقط: حدّد المُنشئ من يمكنه تغيير هذه الخطة.", "noName": "بلا اسم", "gone": "حذف شخص آخر هذه الخطة؛ اختياراتك محفوظة على هذا الجهاز.", "title": "📋 الخطة", "local": "🔒 على هذا الجهاز فقط", "newP": "+ خطة مشتركة جديدة", "ren": "إعادة تسمية", "del": "حذف", "name": "اسم الخطة المشتركة (مثل الكتيبة 1)", "copyQ": "البدء بالأشخاص المحددين الآن؟ (إلغاء = البدء فارغة)", "delQ": "حذف الخطة المشتركة “{n}” للجميع؟", "localNote": "التغييرات هنا تبقى على هذا الجهاز فقط.", "shared": "🔄 مشتركة — يرى كل المسؤولين نفس العلامات والجدول.", "last": "آخر تغيير: {who} · {t}", "saving": "⏳ جارٍ الحفظ…", "saved": "✅ تم الحفظ · {t}", "err": "⚠️ لم يُحفظ بعد — محفوظ على هذا الجهاز ونعيد المحاولة. لا تغلق الصفحة.", "noKey": "سجّل الدخول عبر Discord لرؤية الخطط المشتركة.", "loading": "جارٍ تحميل الخطط المشتركة…"},
 pt: {"saveNow": "💾 Salvar agora", "edWho": "Quem pode editar:", "edAll": "Todos os oficiais podem editar", "edSome": "Só quem eu escolher", "edLimited": "Só estes podem editar:", "edNote": "👑 O criador e os admins sempre podem editar.", "edNo": "👁️ Só leitura: o criador limitou quem pode mudar este plano.", "noName": "sem nome", "gone": "Este plano foi excluído por outra pessoa; suas marcações ficaram neste aparelho.", "title": "📋 Plano", "local": "🔒 Só neste aparelho", "newP": "+ Novo plano compartilhado", "ren": "Renomear", "del": "Excluir", "name": "Nome do plano compartilhado (ex.: Legião 1)", "copyQ": "Começar com as pessoas marcadas agora? (Cancelar = começar vazio)", "delQ": "Excluir o plano compartilhado “{n}” para todos?", "localNote": "As mudanças aqui ficam só neste aparelho.", "shared": "🔄 Compartilhado — todos os oficiais veem as mesmas marcações e a mesma tabela.", "last": "Última mudança: {who} · {t}", "saving": "⏳ Salvando…", "saved": "✅ Salvo · {t}", "err": "⚠️ Ainda não salvo — guardado neste aparelho, tentando de novo. Não feche a página.", "noKey": "Entre com o Discord para ver os planos compartilhados.", "loading": "Carregando planos compartilhados…"},

  en: { edWho: "Who can edit:", edAll: "Every officer can edit", edSome: "Only people I pick", edLimited: "Only these can edit:", edNote: "👑 The creator and admins can always edit.", edNo: "👁️ View only: the creator limited who can change this plan.", noName: "no name", gone: "This plan was deleted by someone else; your ticks are kept on this device.", title: "📋 Plan", local: "🔒 Only on this device", newP: "+ New shared plan", ren: "Rename", del: "Delete",
        name: "Name of the shared plan (e.g. Legion 1)", copyQ: "Start it with the people ticked now? (Cancel = start empty)",
        delQ: "Delete the shared plan “{n}” for everyone?", localNote: "Changes here stay on this device only.",
        saveNow: "💾 Save now", shared: "🔄 Shared — every officer sees the same ticks and table.", last: "Last change: {who} · {t}", saving: "⏳ Saving…", saved: "✅ Saved · {t}",
        err: "⚠️ Not saved yet — kept on this device, trying again. Don't close the page.", noKey: "Log in with Discord to see the shared plans.", loading: "Loading shared plans…" },
  zh: { edWho: "誰可以編輯：", edAll: "所有幹部都可以編輯", edSome: "只有我選的人", edLimited: "只有這些人可以編輯：", edNote: "👑 建立者和管理員一定可以編輯。", edNo: "👁️ 這個計畫你只能看，不能改（建立者限定了編輯的人）。", noName: "沒有名字", gone: "這個計畫已經被別人刪掉了，你勾的人留在這台裝置上。", title: "📋 方案", local: "🔒 只在這台裝置", newP: "+ 新增共用方案", ren: "改名", del: "刪除",
        name: "共用方案的名字（例如 Legion 1）", copyQ: "要用現在勾選的人開始嗎？（取消 = 從空白開始）",
        delQ: "確定要為所有人刪除共用方案「{n}」？", localNote: "這裡的變更只存在這台裝置。",
        saveNow: "💾 立即儲存", shared: "🔄 共用中 — 所有幹部看到的勾選和表格都一樣。", last: "最後修改：{who} · {t}", saving: "⏳ 儲存中…", saved: "✅ 已存 · {t}",
        err: "⚠️ 還沒存上去 — 已先留在這台裝置，正在自動重試。先不要關掉頁面。", noKey: "用 Discord 登入才看得到共用方案。", loading: "正在讀取共用方案…" },
};
const pl = (k, v = {}) => String((PL[lang] || PL.en)[k] ?? PL.en[k]).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
/* storage: the Worker (/plans — one Durable Object), since 2026-10-30. Not a GitHub file any more, so a site update can't collide with a save.
   A save sends only what changed on THIS device since it last saw the plan (ticks added / removed, the settings and battle-table parts it touched);
   the Worker applies saves one after the other, so two officers saving at once don't overwrite each other, and an old tab can't wipe what it didn't touch.
   A save that hasn't reached the Worker yet is kept on this device (PEND_LS) and sent again — also after a reload. */
const PEND_LS = OFFICER.wKey("nxs-plan-pend-v1");
const loggedIn = () => { try { return !!localStorage.getItem(DISCORD_LS); } catch (e) { return false; } };
async function papi(op, extra = {}) {
  let r;
  try { r = await fetch(AUTH_API + "/plans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), ...W_BODY, op, ...extra }), cache: "no-store" }); }
  catch (e) { throw new Error("net"); }
  const j = await r.json().catch(() => ({ error: "net" }));
  if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if (!r.ok || j.error) { const c = j.error || ""; throw new Error(c === "ed_no" || c === "gone" ? c : c === "view_only" ? "view" : (r.status === 401 || r.status === 403) ? "auth" : "net"); }
  return j;
}
let planWant = "";
let plans = {}, planStamp = 0, planId = store.planId || "", planBaseSnap = null, planBaseV = 0, planDirty = false, planBusy = false, planTimer = null, planErr = "", planOkAt = 0, planApplying = false, planTries = 0;
const planWho = () => (OFFICER.user && OFFICER.user.name) || "?";
async function planFetch(force) {
  const j = await papi("list", force || !planStamp ? {} : { since: planStamp });
  if (j.unchanged) return false;
  planStamp = j.stamp || Date.now(); plans = j.plans || {};
  if (Array.isArray(j.safe)) { SAFE = new Set(j.safe.map(String)); store.safe = [...SAFE]; }
  if (j.bt && typeof j.bt === "object") OFFICER.BT.put(j.bt);
  return true;
}
const planLabel = (p) => { const n = String((p && p.name) || "").trim(); return n && n !== "?" ? n : `(${pl("noName")}${p && p.by ? " · " + p.by : ""})`; };
function planSnapshot() { return { picked: [...picked], subs: [...picked].filter((id) => subs.has(id)), rep: {}, wPower, wts: { ...wts }, counts: JSON.parse(JSON.stringify(store.counts || {})), tb: JSON.parse(JSON.stringify(TB)) }; }
const PJ = (v) => JSON.stringify(v === undefined ? null : v);
const psort = (a) => [...new Set(a || [])].sort((x, y) => String(x).localeCompare(String(y)));
/* a plan in one fixed shape (same as the screen gives), so "did this change here?" compares like with like */
function planNorm(p) {
  p = p || {}; const ids = psort(p.picked), on = new Set(ids);
  const rp = {}; for (const id of ids) { const v = p.rep && p.rep[id]; if (v === "y" || v === "n") rp[id] = v; }
  return { picked: ids, subs: psort(p.subs).filter((x) => on.has(x)), rep: rp, wts: wtsFrom(p.wts, p.wPower), counts: JSON.parse(PJ(p.counts || {})), tb: (() => { const t = tbMuted(Object.assign(tbDefault(), JSON.parse(PJ(p.tb || {})))); if (!Array.isArray(t.groups)) t.groups = []; tbSync(t); return t; })() };
}
const planMine = () => planNorm(planSnapshot());
const planSame = (a, b) => PJ(a) === PJ(b);
/* what changed here since `base` (the plan as this device last got it from the Worker) */
function planPatch(mine, base) {
  const pt = {}, bs = new Set(base.picked), ms = new Set(mine.picked);
  const add = mine.picked.filter((x) => !bs.has(x)), del = base.picked.filter((x) => !ms.has(x));
  if (add.length) pt.add = add; if (del.length) pt.del = del;
  const f = {};
  if (PJ(mine.wts) !== PJ(base.wts)) { f.wts = mine.wts; f.wPower = wPower; }
  if (PJ(mine.counts) !== PJ(base.counts)) f.counts = mine.counts;
  if (PJ(mine.subs) !== PJ(base.subs)) f.subs = mine.subs;
  if (Object.keys(f).length) pt.f = f;
  const rp = {}; for (const k of new Set([...Object.keys(mine.rep), ...Object.keys(base.rep)])) if (mine.rep[k] !== base.rep[k]) rp[k] = mine.rep[k] || null;
  if (Object.keys(rp).length) pt.rep = rp;
  const tb = {};
  for (const k of new Set([...Object.keys(mine.tb), ...Object.keys(base.tb)])) if (PJ(mine.tb[k]) !== PJ(base.tb[k])) tb[k] = k in mine.tb ? mine.tb[k] : null;
  if (Object.keys(tb).length) pt.tb = tb;
  return pt;
}
/* ↩️ undo: every change on this tab (ticks, subs, weights, group sizes, battle table) is remembered — the state just before it, up to 30 steps.
   Quick changes in a row (typing a number) count as one step. Cleared when another plan comes on screen. */
const hist = []; let histLast = null, histAt = 0, histBusy = false;
function histSnap() { try { return JSON.stringify(planSnapshot()); } catch (e) { return null; } }
function histShow() { const b = $("planUndo"); if (b) { b.disabled = !hist.length; b.textContent = tt("undo"); } ROOT.querySelectorAll('[data-act="undo"]').forEach((x) => { x.disabled = !hist.length; }); }
function histReset() { hist.length = 0; histLast = histSnap(); histShow(); }
function histNote() {
  if (histBusy || planApplying) return;
  const now = histSnap(); if (!now || now === histLast) return;
  if (histLast && (!hist.length || Date.now() - histAt > 700)) { hist.push(histLast); if (hist.length > 30) hist.shift(); }
  histLast = now; histAt = Date.now(); histShow();
}
function histUndo() {
  const s = hist.pop(); if (!s) return histShow();
  const o = JSON.parse(s);
  histBusy = true;
  picked = new Set(o.picked || []); subs = new Set(o.subs || []); rep = { ...(o.rep || {}) }; store.counts = o.counts || {};
  TB = Object.assign(tbDefault(), o.tb || {}); tbPick = null;
  setWeights(wtsFrom(o.wts, o.wPower)); persist(); tbSave();
  renderAll(); tbRender(); renderPresets && renderPresets();
  histBusy = false; histLast = s; histAt = 0; histShow();
}
/* put a plan (normalized) on screen */
function planShow(n) {
  planApplying = true;
  picked = new Set(n.picked); subs = new Set(n.subs); rep = { ...(n.rep || {}) }; store.counts = JSON.parse(PJ(n.counts || {})); TB = JSON.parse(PJ(n.tb)); tbPick = null;   // copies: the screen must never share objects with planBaseSnap (else edits look unchanged and are never saved — 2026-11-01)
  setWeights(n.wts); persist();
  renderAll(); tbRender(); renderPresets && renderPresets();
  planApplying = false;
}
/* a newer copy came from the Worker: show it, but keep what this device changed and hasn't saved yet (those parts win) */
function planRebase(p) {
  if (!p || (p._v && p._v < planBaseV)) return;   // an older answer arriving late
  const srv = planNorm(p), base = planBaseSnap, mine = planMine();
  let out = srv;
  if (base && !planSame(mine, base)) {
    out = JSON.parse(PJ(srv));
    const ids = new Set(srv.picked), bs = new Set(base.picked), ms = new Set(mine.picked);
    for (const x of mine.picked) if (!bs.has(x)) ids.add(x);
    for (const x of base.picked) if (!ms.has(x)) ids.delete(x);
    out.picked = psort([...ids]);
    for (const k of ["wts", "counts", "subs"]) if (PJ(mine[k]) !== PJ(base[k])) out[k] = mine[k];
    for (const k of new Set([...Object.keys(mine.rep), ...Object.keys(base.rep)])) if (mine.rep[k] !== base.rep[k]) { if (mine.rep[k]) out.rep[k] = mine.rep[k]; else delete out.rep[k]; }
    for (const k of new Set([...Object.keys(mine.tb), ...Object.keys(base.tb)])) if (PJ(mine.tb[k]) !== PJ(base.tb[k])) { if (k in mine.tb) out.tb[k] = mine.tb[k]; else delete out.tb[k]; }
    const on = new Set(out.picked); out.subs = out.subs.filter((x) => on.has(x));
    for (const k of Object.keys(out.rep)) if (!on.has(Number(k) || k)) delete out.rep[k];
    out.rep = Object.fromEntries(Object.entries(out.rep).sort((a, b) => a[0].localeCompare(b[0])));
  }
  planBaseSnap = srv; planBaseV = p._v || planBaseV;
  if (!planSame(out, mine)) { planShow(out); histLast = histSnap(); }
  planDirty = !planSame(planMine(), srv);
}
/* first time a plan comes on screen (or another plan is picked) */
function planApply(p) {
  planBaseSnap = null; planBaseV = 0; planDirty = false;
  const n = planNorm(p); planShow(n); planBaseSnap = n; planBaseV = p._v || 0;
  histReset();   // ↩️ undo never carries one plan into another
}
const fmtT = (t) => new Date(t).toISOString().slice(5, 16).replace("-", "/").replace("T", " ") + " UTC";
function planRenderBar() {
  $("planTitle").textContent = pl("title");
  $("planNew").textContent = pl("newP"); $("planRen").textContent = pl("ren"); $("planDel").textContent = pl("del");
  const ids = Object.keys(plans).sort((a, b) => (plans[a].name || "").localeCompare(plans[b].name || ""));
  $("planSel").innerHTML = `<option value="">${esc(pl("local"))}</option>` + ids.map((id) => `<option value="${esc(id)}">🔄 ${esc(planLabel(plans[id]))}</option>`).join("");
  if (planId && !plans[planId] && !planBusy && planStamp) planId = "";   // (not before the plans have arrived: a refresh must come back to the same plan)
  $("planSel").value = planId; histShow();
  const p = planId && plans[planId], can = !!p && planCanEdit(p);
  $("planRen").hidden = $("planDel").hidden = !can;
  $("planNew").hidden = !loggedIn();
  $("planVer").hidden = !p; $("planVer").textContent = pv("btn");
  if ($("planSaveNow")) { $("planSaveNow").hidden = !can; $("planSaveNow").textContent = pl("saveNow"); $("planSaveNow").disabled = planBusy; }
  if ($("planRec")) { $("planRec").hidden = !(OFFICER.isAdmin && OFFICER.isAdmin()); $("planRec").textContent = rc("btn"); }
  if ($("planEd") && !(document.activeElement && document.activeElement.closest && document.activeElement.closest("#planEd"))) $("planEd").innerHTML = loggedIn() ? planEditorsHtml() : "";
  // 💾 save state, always in view: ✅ saved · ⏳ saving · ⚠️ not saved yet (kept on this device, retrying)
  const st = $("planSave");
  if (st) {
    const s = !p ? "" : planErr ? "warn" : planBusy || planDirty ? "busy" : planOkAt ? "ok" : "";
    st.className = "pl-save" + (s ? " " + s : ""); st.hidden = !s;
    st.textContent = s === "warn" ? planErr : s === "busy" ? pl("saving") : s === "ok" ? pl("saved", { t: fmtT(planOkAt) }) : "";
  }
  $("planStatus").textContent = !loggedIn() ? pl("noKey") : !p ? pl("localNote")
    : [pl("shared"), can ? "" : pl("edNo"), p.by ? pl("last", { who: p.by, t: fmtT(p.at) }) : ""].filter(Boolean).join(" · ");
}
/* ✏️ who may change a shared plan: "everyone" (default) or the plan's creator + chosen officers (+ admins).
   Kept in the plan itself: owner = { id, name } of whoever made it (or first restricted it), editors = [Discord ids] when restricted.
   The Worker checks it on every save. */
const myId = () => (OFFICER.user && OFFICER.user.id) || "";
const planCanEdit = (p) => { if (!OFFICER.can("ranking", "edit")) return false; if (!p || !p.editors) return true;
  const me = myId(); return !!me && (OFFICER.isAdmin() || (p.owner && p.owner.id === me) || p.editors.includes(me)); };
const planCanSetEditors = (p) => !!p && !!myId() && OFFICER.can("ranking", "edit") && (OFFICER.isAdmin() || !p.owner || p.owner.id === myId());
function planEditorsHtml() {
  const p = planId && plans[planId]; if (!p) return "";
  const can = planCanSetEditors(p), users = (OFFICER.perms && OFFICER.perms.users) || {};
  const ids = Object.keys(users).filter((id) => !(p.owner && p.owner.id === id));
  const who = p.editors ? [p.owner && p.owner.name, ...p.editors.map((id) => (users[id] && users[id].name) || id)].filter(Boolean).join(", ") : "";
  if (!can) return `<div class="muted" style="font-size:12.5px;margin-top:6px">✏️ ${esc(p.editors ? pl("edLimited") + " " + who : pl("edAll"))}</div>`;
  return `<div class="pl-ed" style="margin-top:8px"><label class="muted" style="font-size:13px">✏️ ${esc(pl("edWho"))} <select class="inp" id="planEdMode" style="display:inline-block;width:auto;min-height:32px;padding:2px 8px">
      <option value="all"${p.editors ? "" : " selected"}>${esc(pl("edAll"))}</option><option value="some"${p.editors ? " selected" : ""}>${esc(pl("edSome"))}</option></select></label>
    ${p.editors ? `<div class="pl-edl">${p.owner ? `<span class="pl-edc on">👑 ${esc(p.owner.name || "?")}</span>` : ""}${ids.map((id) => `<label class="pl-edc${p.editors.includes(id) ? " on" : ""}"><input type="checkbox" data-ed="${esc(id)}"${p.editors.includes(id) ? " checked" : ""}> ${esc(users[id].name || id)}${users[id].admin ? " ⭐" : ""}</label>`).join("")}</div><div class="muted" style="font-size:12px">${esc(pl("edNote"))}</div>` : ""}</div>`;
}
/* a one-off change (name, who may edit): sent at once, on its own */
async function planMeta(patch) {
  const id = planId; if (!id) return;
  try { const j = await papi("save", { id, patch }); plans[id] = j.plan; if (planId === id) planRebase(j.plan); planErr = ""; }
  catch (e) { planErr = planErrText(e); }
  planRenderBar();
}
function planSetEditors(editors) {
  const p = plans[planId]; if (!p || !planCanSetEditors(p)) return;
  planMeta({ ed: { editors: editors || null, owner: p.owner || (myId() ? { id: myId(), name: planWho() } : null) } });
}
function planTouched() {
  if (!planId || planApplying) return;
  if (!planCanEdit(plans[planId])) {   // view only: put the plan back as it is and say why
    planApply(plans[planId]); $("planStatus").textContent = pl("edNo"); return;
  }
  planDirty = true; planRenderBar(); clearTimeout(planTimer); planTimer = setTimeout(planSave, 1000);
}
const planErrText = (e) => e.message === "auth" ? pl("noKey") : e.message === "view" || e.message === "ed_no" ? pl("edNo") : pl("err");
/* this device's unsaved change, kept until the Worker has it */
const pend = { all() { try { return JSON.parse(localStorage.getItem(PEND_LS)) || {}; } catch (e) { return {}; } },
  set(id, v) { const a = pend.all(); if (v) a[id] = v; else delete a[id]; try { localStorage.setItem(PEND_LS, JSON.stringify(a)); } catch (e) {} } };
async function planSave() {
  clearTimeout(planTimer);
  if (!planId || planBusy) return;
  const id = planId, base = planBaseSnap, mine = planMine();
  if (!base || planSame(mine, base)) { planDirty = false; pend.set(id, null); planRenderBar(); return; }
  const patch = planPatch(mine, base);
  pend.set(id, { patch, at: Date.now() });
  planBusy = true; planRenderBar();
  try {
    const j = await papi("save", { id, patch });
    planTries = 0; planErr = ""; planOkAt = Date.now(); plans[id] = j.plan;
    if (planId === id) planRebase(j.plan);
    if (!planDirty || planId !== id) pend.set(id, null);
  } catch (e) {
    const m = e.message;
    if (m === "gone") {   // deleted by someone else: keep the ticks on this device instead
      pend.set(id, null); delete plans[id]; planBusy = false; planId = ""; localShown = false; planSwitch(""); planErr = ""; $("planStatus").textContent = pl("gone"); return;   // its versions stay on the server (🗂️ Recover plans)
    }
    if (m === "ed_no" || m === "view") { pend.set(id, null); planBusy = false; planErr = ""; try { await planFetch(true); } catch (x) {} if (plans[id] && planId === id) planApply(plans[id]); planRenderBar(); $("planStatus").textContent = pl("edNo"); return; }
    planErr = planErrText(e);
    if (m !== "auth") { planTries++; planTimer = setTimeout(planSave, Math.min(30000, 2000 * planTries)); }
  }
  planBusy = false; planRenderBar();
  if (planDirty && !planErr) planTimer = setTimeout(planSave, 600);
}
/* changes saved on this device that never reached the Worker (closed tab, no signal): send them now */
async function planFlushPending() {
  for (const [id, v] of Object.entries(pend.all())) {
    if (!v || !v.patch) { pend.set(id, null); continue; }
    try { const j = await papi("save", { id, patch: v.patch }); plans[id] = j.plan; pend.set(id, null); }
    catch (e) { if (["gone", "ed_no", "view"].includes(e.message)) pend.set(id, null); }
  }
}
async function planPoll() {
  if (!loggedIn() || document.visibilityState !== "visible" || ROOT.hidden || planBusy) return;
  try {
    if (!(await planFetch())) return;
    if (planWant && !planId && plans[planWant]) { const w = planWant; planSwitch(w); return; }   // 🔄 a refresh comes back to the plan it was on (Sherry 2026-11-15)
    if (planId && plans[planId]) planRebase(plans[planId]);
    if (data) renderList();   // 🟡 safe list may have changed too
    planRenderBar();
    if (planDirty && !planErr) { clearTimeout(planTimer); planTimer = setTimeout(planSave, 600); }
  } catch (e) {}
}
/* put the device list on screen (an empty list if this device has none yet) */
function localApply() {
  const l = store.local || { picked: [], subs: [], rep: {}, counts: {}, tb: null, wts: wts, wPower };
  planApplying = true; picked = new Set(l.picked || []); subs = new Set((l.subs || []).filter((x) => picked.has(x))); rep = { ...(l.rep || {}) }; store.counts = l.counts || {}; TB = Object.assign(tbDefault(), l.tb || {}); setWeights(wtsFrom(l.wts, l.wPower)); renderAll(); tbRender(); planApplying = false;
  localShown = true;
}
function planSwitch(id) {
  if (!planId && localShown) store.local = planSnapshot();   // leaving "only this device": keep it to come back to
  planWant = ""; planId = id; store.planId = id; planDirty = false; planBaseSnap = null; planBaseV = 0; planErr = ""; planOkAt = 0; planTries = 0;
  if (id && plans[id]) { localShown = false; planApply(plans[id]); }
  else localApply();
  planApplying = true; save(); planApplying = false; histReset(); planRenderBar();
}
async function plansInit() {
  if (!loggedIn()) { if (planId || !localShown) { planId = ""; localApply(); } planRenderBar(); return; }
  $("planStatus").textContent = pl("loading");
  try { await planFlushPending(); await planFetch(true); } catch (e) {}
  if (!planStamp) { await new Promise((r) => setTimeout(r, 1500)); try { await planFetch(true); } catch (e) {} }   // the first try can come too early after a refresh (sign-in still starting)
  if (planId && plans[planId]) { localShown = false; planApply(plans[planId]); }
  else if (planId && !planStamp) { planWant = planId; planId = ""; localApply(); }   // plans didn't load: show this device for now, open the plan as soon as they come
  else if (planId || !localShown) { planId = ""; localApply(); }   // the shared plan isn't there: show the device list, never the plan's leftovers
  planRenderBar();
  setInterval(planPoll, 10000);
  document.addEventListener("visibilitychange", planPoll);
  window.addEventListener("beforeunload", (e) => { if (planId && (planDirty || planBusy || planErr)) { planSave(); e.preventDefault(); e.returnValue = ""; } });
}
/* 🕘 version history: the Worker keeps the last 1000 saves of each plan. Pick one to put this plan back the way it was then
   (it comes in as a normal change: saved for everyone, and ↩️ undo takes it back).
   📱 also offers the battle table last edited on THIS device (kept in this browser), in case a table never reached the shared plan. */
const PV = {
  zh: { btn: "🕘 版本紀錄", title: "🕘 {n} 的版本紀錄", note: "每次存檔都會留下來。選一個時間點，把這個計畫換回那時的樣子（之後可以按 ↩️ 復原）。時間為 UTC。", loading: "讀取中…", none: "找不到這個計畫的舊版本。", err: "讀不到版本紀錄。", use: "換回這版", now: "目前", ppl: "{n} 人", sub: "替補 {n}", bld: "建築 {n}", diff: "和現在比：+{a} −{r}", same: "和現在一樣", ask: "把這個計畫換回 {t} 的版本？", done: "✓ 已換回 {t} 的版本（按 ↩️ 復原可取消）", more: "顯示更早的", close: "關閉", dev: "📱 這台裝置最後編輯的作戰表", devNote: "存在這台裝置的瀏覽器裡，只有作戰表（勾選的人不變）。", devAsk: "把這台裝置最後編輯的作戰表放進這個計畫？" },
  en: { btn: "🕘 Versions", title: "🕘 Versions of {n}", note: "Every save is kept. Pick a time to put this plan back the way it was then (↩️ Undo takes it back). Times in UTC.", loading: "Loading…", none: "No older versions of this plan found.", err: "Couldn't load the history.", use: "Use this one", now: "now", ppl: "{n} people", sub: "{n} subs", bld: "{n} buildings", diff: "vs now: +{a} −{r}", same: "same as now", ask: "Put this plan back to the {t} version?", done: "✓ Back to the {t} version (↩️ Undo to cancel)", more: "Show older", close: "Close", dev: "📱 Battle table last edited on this device", devNote: "Kept in this device's browser. Battle table only (the ticked people stay as they are).", devAsk: "Put the battle table last edited on this device into this plan?" },
  ko: { btn: "🕘 버전 기록", title: "🕘 {n} 버전 기록", note: "저장할 때마다 기록이 남아요. 시점을 고르면 이 계획을 그때 상태로 되돌려요 (↩️ 되돌리기로 취소 가능). 시간은 UTC.", loading: "불러오는 중…", none: "이 계획의 이전 버전이 없어요.", err: "기록을 불러오지 못했어요.", use: "이 버전으로", now: "현재", ppl: "{n}명", sub: "후보 {n}", bld: "건물 {n}", diff: "현재와 비교: +{a} −{r}", same: "현재와 같음", ask: "이 계획을 {t} 버전으로 되돌릴까요?", done: "✓ {t} 버전으로 되돌렸어요 (↩️ 되돌리기로 취소)", more: "더 이전 보기", close: "닫기", dev: "📱 이 기기에서 마지막으로 편집한 전투 배치표", devNote: "이 기기의 브라우저에 저장돼 있어요. 배치표만 바뀌어요 (체크한 사람은 그대로).", devAsk: "이 기기에서 마지막으로 편집한 배치표를 이 계획에 넣을까요?" },
  pt: { btn: "🕘 Versões", title: "🕘 Versões de {n}", note: "Cada salvamento fica guardado. Escolha um horário para voltar este plano àquela versão (↩️ Desfazer volta atrás). Horários em UTC.", loading: "Carregando…", none: "Nenhuma versão anterior deste plano.", err: "Não foi possível carregar o histórico.", use: "Usar esta", now: "agora", ppl: "{n} pessoas", sub: "{n} reservas", bld: "{n} construções", diff: "vs agora: +{a} −{r}", same: "igual a agora", ask: "Voltar este plano para a versão de {t}?", done: "✓ Voltou para a versão de {t} (↩️ Desfazer para cancelar)", more: "Mostrar mais antigas", close: "Fechar", dev: "📱 Tabela de batalha editada por último neste aparelho", devNote: "Guardada no navegador deste aparelho. Só a tabela de batalha (as pessoas marcadas continuam iguais).", devAsk: "Colocar neste plano a tabela de batalha editada por último neste aparelho?" },
  ar: { btn: "🕘 الإصدارات", title: "🕘 إصدارات {n}", note: "يُحفظ كل حفظ. اختر وقتًا لإرجاع هذه الخطة كما كانت حينها (↩️ تراجع يلغي ذلك). الأوقات بتوقيت UTC.", loading: "جارٍ التحميل…", none: "لا توجد إصدارات أقدم لهذه الخطة.", err: "تعذّر تحميل السجل.", use: "استخدم هذا", now: "الآن", ppl: "{n} أشخاص", sub: "{n} بدلاء", bld: "{n} مبانٍ", diff: "مقارنة بالآن: +{a} −{r}", same: "مثل الآن", ask: "إرجاع هذه الخطة إلى إصدار {t}؟", done: "✓ تم الإرجاع إلى إصدار {t} (↩️ تراجع للإلغاء)", more: "عرض الأقدم", close: "إغلاق", dev: "📱 جدول المعركة الذي عُدّل أخيرًا على هذا الجهاز", devNote: "محفوظ في متصفح هذا الجهاز. جدول المعركة فقط (الأشخاص المحددون يبقون كما هم).", devAsk: "وضع جدول المعركة الذي عُدّل أخيرًا على هذا الجهاز في هذه الخطة؟" },
};
const pv = (k, v = {}) => String((PV[lang] || PV.en)[k] ?? PV.en[k]).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
const pvKey = (p) => PJ(planNorm(p));
const tbRows = (t) => ((t && t.groups) || []).reduce((n, g) => n + (g.rows || []).length, 0);
async function planVersions() {
  const id = planId, cur = plans[id]; if (!id || !cur) return;
  const can = planCanEdit(cur);
  const m = document.createElement("div"); m.className = "tb-modal";
  m.innerHTML = `<div class="card" style="width:min(640px,96vw);max-height:90vh;overflow:auto"><b>${esc(pv("title", { n: planLabel(cur) }))}</b>
    <div class="muted" style="margin:6px 0;font-size:12.5px">${esc(pv("note"))}</div><div data-pvdev="1"></div><div data-pvlist="1" class="muted">${esc(pv("loading"))}</div>
    <div class="row" style="margin-top:8px"><button class="btn" data-pvmore="1" hidden>${esc(pv("more"))}</button><button class="btn" data-close="1">${esc(pv("close"))}</button></div></div>`;
  ROOT.appendChild(m);
  const list = m.querySelector("[data-pvlist]"), moreBtn = m.querySelector("[data-pvmore]");
  // 📱 the battle table this device last edited (any plan), if it isn't the one on screen
  let dev = null; try { dev = JSON.parse(localStorage.getItem(TB_LS)); } catch (e) {}
  if (can && dev && tbRows(dev) && PJ(tbMuted(Object.assign(tbDefault(), dev)).groups) !== PJ(TB.groups))
    m.querySelector("[data-pvdev]").innerHTML = `<div class="row" style="justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--rule)"><div><b>${esc(pv("dev"))}</b><div class="muted" style="font-size:12.5px">${esc(pv("bld", { n: tbRows(dev) }))} · ${esc(pv("devNote"))}</div></div><button class="btn small" data-pvdevuse="1">${esc(pv("use"))}</button></div>`;
  const seen = new Set([pvKey(planSnapshot()), pvKey(cur)]), vers = []; let before = 0, done = false;
  const nowSet = new Set(picked);
  const show = () => {
    if (!vers.length) { list.innerHTML = done ? esc(pv("none")) : esc(pv("loading")); return; }
    list.className = ""; list.innerHTML = vers.map((v, i) => { const p = v.p, ids = new Set(p.picked || []);
      const a = [...ids].filter((x) => !nowSet.has(x)).length, r = [...nowSet].filter((x) => !ids.has(x)).length;
      return `<div class="row" style="justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--rule)"><div><b>${esc(v.t)}</b>${v.by ? ` · ${esc(v.by)}` : ""}<div class="muted" style="font-size:12.5px">${esc(pv("ppl", { n: ids.size }))}${(p.subs || []).length ? " · " + esc(pv("sub", { n: p.subs.length })) : ""} · ${esc(pv("bld", { n: tbRows(p.tb) }))} · ${esc(a || r ? pv("diff", { a, r }) : pv("same"))}</div></div>${can ? `<button class="btn small" data-pvuse="${i}">${esc(pv("use"))}</button>` : ""}</div>`; }).join("");
  };
  const load = async () => {
    moreBtn.hidden = true;
    try {
      const j = await papi("hist", { id, before });
      const vs = j.vers || []; if (vs.length < 30) done = true;
      for (const v of vs) { before = v.v; if (!v.plan) continue; const k = pvKey(v.plan); if (seen.has(k)) continue; seen.add(k); vers.push({ p: v.plan, t: fmtT(v.at), by: v.by === "import" ? "" : v.by }); }
      if (!m.isConnected) return;
      if (!vers.length && !done) return load();
    } catch (e) { list.textContent = pv("err"); return; }
    show(); moreBtn.hidden = done;
  };
  // the chosen version goes on screen; the normal save then sends what differs from the plan now (so it's saved for everyone)
  const use = (n, msg) => { histNote(); histBusy = true; planShow(n); tbSave(); histBusy = false; histLast = histSnap(); m.remove(); planTouched(); $("planStatus").textContent = msg; };
  m.onclick = (e) => {
    if (e.target === m || e.target.dataset.close) { m.remove(); return; }
    if (e.target.dataset.pvmore) return load();
    if (planId !== id) { m.remove(); return; }
    if (e.target.dataset.pvdevuse) { if (!window.confirm(pv("devAsk"))) return; const n = planMine(); n.tb = tbMuted(Object.assign(tbDefault(), dev)); return use(n, "✓ " + pv("dev")); }
    const i = e.target.dataset.pvuse; if (i == null) return;
    const v = vers[+i]; if (!v || !window.confirm(pv("ask", { t: v.t }))) return;
    use(planNorm(v.p), pv("done", { t: v.t }));
  };
  load();
}
/* 🗂️ recover plans (admins): every plan the Worker has history for — deleted ones too — and every saved version of it.
   Restore writes the chosen version back as the newest one (for everyone); nothing is thrown away, so another version can be restored later. */
const REC = {"zh": {"btn": "🗂️ 找回計畫", "title": "🗂️ 找回計畫（只有管理員）", "note": "伺服器上每個計畫（包括已刪除的）每一次存檔都在這裡。點一個計畫看它的每一版，選一版按「還原」，那一版就會變成現在的樣子，所有幹部都會看到（之後還能再還原別版）。時間為 UTC。", "dl": "🗑️ 已刪除", "vers": "{n} 版", "ppl": "名單 {n} 人", "rep": "回覆 {n}", "tb": "對戰表 {n} 行", "gone": "（刪除）", "use": "還原", "ask": "把「{n}」還原成 {t} 那一版？", "done": "✅ 已還原成 {t} 那一版", "back": "← 所有計畫", "close": "關閉", "loading": "讀取中…", "err": "讀取失敗，再試一次。", "old": "📜 舊的 GitHub 存檔（10/30 以前的計畫）", "oldNote": "10/30 以前，計畫存在 GitHub 的檔案裡，每次存檔都留在 GitHub 的紀錄中。選一次存檔，會列出那時檔案裡所有計畫；按「匯入」會變成一個新的共用計畫（名字後面加 ↩）。", "more": "更多", "imp": "匯入", "impAsk": "把 {t} 那時的「{n}」匯入成新的共用計畫？", "impDone": "✅ 已匯入「{n}」"}, "en": {"btn": "🗂️ Recover plans", "title": "🗂️ Recover plans (admins only)", "note": "Every save of every plan on the server, deleted plans too. Tap a plan to see each version; Restore puts that version back as the current one for all officers (you can restore another one later). Times in UTC.", "dl": "🗑️ deleted", "vers": "{n} versions", "ppl": "{n} ticked", "rep": "{n} replies", "tb": "table {n} rows", "gone": "(deleted)", "use": "Restore", "ask": "Put “{n}” back to the version of {t}?", "done": "✅ Restored the version of {t}", "back": "← All plans", "close": "Close", "loading": "Loading…", "err": "Couldn't load — try again.", "old": "📜 Old GitHub saves (plans before 10/30)", "oldNote": "Before 10/30 plans were saved in a GitHub file, and every save is still in GitHub's history. Pick a save to see every plan in the file at that time; Import makes it a new shared plan (name + ↩).", "more": "More", "imp": "Import", "impAsk": "Import “{n}” as it was at {t} as a new shared plan?", "impDone": "✅ Imported “{n}”"}, "pt": {"btn": "🗂️ Recuperar planos", "title": "🗂️ Recuperar planos (só admins)", "note": "Cada salvamento de cada plano no servidor, até os apagados. Toque num plano para ver cada versão; Restaurar põe aquela versão de volta como a atual para todos (dá para restaurar outra depois). Horários em UTC.", "dl": "🗑️ apagado", "vers": "{n} versões", "ppl": "{n} marcados", "rep": "{n} respostas", "tb": "tabela {n} linhas", "gone": "(apagado)", "use": "Restaurar", "ask": "Voltar “{n}” para a versão de {t}?", "done": "✅ Versão de {t} restaurada", "back": "← Todos os planos", "close": "Fechar", "loading": "Carregando…", "err": "Não carregou — tente de novo.", "old": "📜 Salvamentos antigos no GitHub (planos antes de 10/30)", "oldNote": "Antes de 10/30 os planos ficavam num arquivo do GitHub, e cada salvamento continua no histórico. Escolha um salvamento para ver todos os planos daquele momento; Importar cria um novo plano compartilhado (nome + ↩).", "more": "Mais", "imp": "Importar", "impAsk": "Importar “{n}” como estava em {t} como novo plano compartilhado?", "impDone": "✅ “{n}” importado"}, "ar": {"btn": "🗂️ استعادة الخطط", "title": "🗂️ استعادة الخطط (للمشرفين فقط)", "note": "كل حفظ لكل خطة على الخادم، حتى المحذوفة. اضغط خطة لترى كل نسخة؛ «استعادة» تجعل تلك النسخة هي الحالية لكل الضباط (يمكن استعادة غيرها لاحقًا). الأوقات بتوقيت UTC.", "dl": "🗑️ محذوفة", "vers": "{n} نسخ", "ppl": "{n} محددون", "rep": "{n} ردود", "tb": "الجدول {n} صفوف", "gone": "(محذوفة)", "use": "استعادة", "ask": "إرجاع «{n}» إلى نسخة {t}؟", "done": "✅ استُعيدت نسخة {t}", "back": "← كل الخطط", "close": "إغلاق", "loading": "جارٍ التحميل…", "err": "تعذّر التحميل — حاول مجددًا.", "old": "📜 حفظ GitHub القديم (الخطط قبل 10/30)", "oldNote": "قبل 10/30 كانت الخطط تُحفظ في ملف على GitHub، وكل حفظ ما زال في سجله. اختر حفظًا لترى كل الخطط في الملف حينها؛ «استيراد» يجعلها خطة مشتركة جديدة (الاسم + ↩).", "more": "المزيد", "imp": "استيراد", "impAsk": "استيراد «{n}» كما كانت في {t} كخطة مشتركة جديدة؟", "impDone": "✅ استُوردت «{n}»"}, "ko": {"btn": "🗂️ 계획 복구", "title": "🗂️ 계획 복구 (관리자만)", "note": "서버에 있는 모든 계획의 모든 저장 기록이에요. 삭제된 계획도 있어요. 계획을 누르면 버전마다 보여요. 복원을 누르면 그 버전이 모든 간부에게 현재 상태가 돼요 (나중에 다른 버전으로 다시 복원 가능). 시간은 UTC.", "dl": "🗑️ 삭제됨", "vers": "{n}개 버전", "ppl": "{n}명 체크", "rep": "응답 {n}", "tb": "표 {n}줄", "gone": "(삭제)", "use": "복원", "ask": "“{n}”을 {t} 버전으로 되돌릴까요?", "done": "✅ {t} 버전으로 복원했어요", "back": "← 모든 계획", "close": "닫기", "loading": "불러오는 중…", "err": "불러오지 못했어요 — 다시 해 보세요.", "old": "📜 예전 GitHub 저장 (10/30 이전 계획)", "oldNote": "10/30 이전에는 계획이 GitHub 파일에 저장됐고, 모든 저장이 GitHub 기록에 남아 있어요. 저장 하나를 고르면 그때 파일의 모든 계획이 보여요. 가져오기를 누르면 새 공유 계획이 돼요 (이름 + ↩).", "more": "더 보기", "imp": "가져오기", "impAsk": "{t} 때의 “{n}”을 새 공유 계획으로 가져올까요?", "impDone": "✅ “{n}” 가져옴"}};
const rc = (k, v = {}) => String((REC[lang] || REC.en)[k] ?? REC.en[k]).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
async function planRecover() {
  const m = document.createElement("div"); m.className = "tb-modal";
  m.innerHTML = `<div class="card" style="width:min(680px,96vw);max-height:90vh;overflow:auto"><b>${esc(rc("title"))}</b>
    <div class="muted" style="margin:6px 0;font-size:12.5px">${esc(rc("note"))}</div><div data-rlist="1" class="muted">${esc(rc("loading"))}</div>
    <div class="row" style="margin-top:8px"><button class="btn" data-close="1">${esc(rc("close"))}</button></div></div>`;
  ROOT.appendChild(m);
  const list = m.querySelector("[data-rlist]"); let ids = [], cur = null, vers = [];
  const showIds = () => { cur = null; list.className = "";
    list.innerHTML = ids.sort((a, b) => b.at - a.at).map((x) => `<button type="button" class="btn" data-rid="${esc(x.id)}" style="display:flex;width:100%;justify-content:space-between;gap:8px;margin:4px 0;text-align:start">
      <span><b><bdi>${esc(x.name || x.id)}</bdi></b>${x.deleted ? ` <span class="muted">${esc(rc("dl"))}</span>` : ""}</span><span class="muted" style="font-size:12.5px">${esc(rc("vers", { n: x.n }))} · ${esc(fmtT(x.at))}</span></button>`).join(""); };
  const showVers = () => { list.innerHTML = `<button type="button" class="btn small" data-rback="1">${esc(rc("back"))}</button> <b><bdi>${esc(cur.name || cur.id)}</bdi></b>` + vers.map((v, i) =>
    `<div class="row" style="justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid var(--rule)"><div><b>${esc(fmtT(v.at))}</b> · v${v.v}${v.by ? ` · ${esc(v.by)}` : ""}
      <div class="muted" style="font-size:12.5px">${v.gone ? esc(rc("gone")) : `${esc(rc("ppl", { n: v.picked }))} · ${esc(rc("rep", { n: v.rep }))} · ${esc(rc("tb", { n: v.tb }))}`}</div></div>
      ${v.gone ? "" : `<button type="button" class="btn small" data-ruse="${i}">${esc(rc("use"))}</button>`}</div>`).join(""); };
  try { ids = (await papi("all")).ids || []; showIds(); } catch (e) { list.textContent = rc("err"); }
  /* 📜 the old GitHub file (plans were saved there until 10/30): every save is a commit — read one, decrypt it here, import a plan */
  const oldBox = document.createElement("div"); oldBox.style.marginTop = "12px";
  oldBox.innerHTML = `<button type="button" class="btn" data-oold="1">${esc(rc("old"))}</button><div class="muted" style="font-size:12.5px;margin-top:4px">${esc(rc("oldNote"))}</div><div data-olist="1"></div>`;
  list.after(oldBox);
  const olist = oldBox.querySelector("[data-olist]"), R = OFFICER.repo, FILE = "data/ranking-plans-x7k2p9.json";
  let commits = [], page = 0, oplans = null, ocommit = null;
  const gh = (u) => fetch(u, { headers: Object.assign({ Accept: "application/vnd.github+json" }, OFFICER.token ? { Authorization: `Bearer ${OFFICER.token}` } : {}), cache: "no-store" }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const showCommits = () => { oplans = null; olist.innerHTML = commits.map((c, i) => `<button type="button" class="btn small" data-oc="${i}" style="display:flex;width:100%;justify-content:space-between;gap:8px;margin:3px 0;text-align:start"><span><bdi>${esc(c.msg)}</bdi></span><span class="muted">${esc(fmtT(c.at))}</span></button>`).join("")
    + `<button type="button" class="btn small" data-omore="1">${esc(rc("more"))}</button>`; };
  const loadCommits = async () => { page++; const j = await gh(`https://api.github.com/repos/${R.owner}/${R.name}/commits?path=${FILE}&per_page=100&page=${page}`);
    commits.push(...j.map((c) => ({ sha: c.sha, at: Date.parse(c.commit.author.date), msg: (c.commit.message || "").split("\n")[0].replace(/^Ranking plan:\s*/, "") }))); showCommits(); };
  const showPlans = () => { olist.innerHTML = `<button type="button" class="btn small" data-oback="1">${esc(rc("back"))}</button> <b>${esc(fmtT(ocommit.at))}</b>` + Object.entries(oplans).map(([id, p]) => {
    const tbRows = p && p.tb && Array.isArray(p.tb.groups) ? p.tb.groups.reduce((n, g) => n + ((g && g.rows) || []).length, 0) : 0;
    return `<div class="row" style="justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid var(--rule)"><div><b><bdi>${esc((p && p.name) || id)}</bdi></b>
      <div class="muted" style="font-size:12.5px">${esc(rc("ppl", { n: ((p && p.picked) || []).length }))} · ${esc(rc("rep", { n: Object.keys((p && p.rep) || {}).length }))} · ${esc(rc("tb", { n: tbRows }))}${p && (p.by || p.at) ? ` · ✍️ ${esc(p.by || "?")}${p.at ? " " + esc(fmtT(p.at)) : ""}` : ""}</div></div>
      <button type="button" class="btn small" data-oimp="${esc(id)}">${esc(rc("imp"))}</button></div>`; }).join(""); };
  oldBox.onclick = async (e) => {
    const el = e.target.closest("[data-oold],[data-omore],[data-oc],[data-oback],[data-oimp]"); if (!el) return; e.stopPropagation();
    try {
      if (el.dataset.oold) { olist.textContent = rc("loading"); commits = []; page = 0; await loadCommits(); return; }
      if (el.dataset.omore) { await loadCommits(); return; }
      if (el.dataset.oback) { showCommits(); return; }
      if (el.dataset.oc != null) { ocommit = commits[+el.dataset.oc]; olist.textContent = rc("loading");
        const r = await fetch(`https://raw.githubusercontent.com/${R.owner}/${R.name}/${ocommit.sha}/${FILE}`, { cache: "no-store" }); if (!r.ok) throw new Error(r.status);
        const d = await OfficerData.open(await r.json()); oplans = (d && d.plans) || {}; showPlans(); return; }
      if (el.dataset.oimp) { const src = oplans[el.dataset.oimp]; if (!src) return; const name = ((src.name || "plan") + " ↩").slice(0, 40);
        if (!window.confirm(rc("impAsk", { n: src.name || "", t: fmtT(ocommit.at) }))) return;
        let id; do id = "p" + Math.random().toString(36).slice(2, 9); while (plans[id]);
        const full = { ...src, name, ...(myId() ? { owner: { id: myId(), name: planWho() } } : {}) }; delete full.editors; delete full._v;
        const j = await papi("save", { id, patch: { full } }); plans[id] = j.plan; m.remove(); planSwitch(id); $("planStatus").textContent = rc("impDone", { n: name }); }
    } catch (err) { olist.textContent = rc("err") + " (" + (err && err.message) + ")"; }
  };
  m.onclick = async (e) => {
    const el = e.target.closest("[data-rid],[data-rback],[data-ruse],[data-close]") || e.target;
    if (e.target === m || el.dataset.close) { m.remove(); return; }
    if (el.dataset.rback) return showIds();
    if (el.dataset.rid) { cur = ids.find((x) => x.id === el.dataset.rid); list.innerHTML = esc(rc("loading"));
      try { vers = (await papi("vers", { id: cur.id })).vers || []; showVers(); } catch (err) { list.textContent = rc("err"); } return; }
    if (el.dataset.ruse != null) { const v = vers[+el.dataset.ruse]; if (!v || !window.confirm(rc("ask", { n: cur.name || cur.id, t: fmtT(v.at) }))) return;
      try { const j = await papi("restore", { id: cur.id, v: v.v }); plans[cur.id] = j.plan; m.remove(); planSwitch(cur.id); $("planStatus").textContent = rc("done", { t: fmtT(v.at) }); }
      catch (err) { window.alert(rc("err")); } }
  };
}
$("planRec").onclick = () => planRecover();
$("planVer").onclick = () => planVersions();
$("planUndo").onclick = () => histUndo();
/* 💾 Save now (Sherry, 2026-11-01): writes exactly what is on this screen to the shared plan — ticks, settings and the whole battle table — over whatever is there */
async function planSaveNow() {
  const id = planId, p = id && plans[id]; if (!p || !planCanEdit(p)) return;
  clearTimeout(planTimer);
  for (let i = 0; planBusy && i < 50; i++) await new Promise((r) => setTimeout(r, 100));
  planBusy = true; planRenderBar();
  try {
    const j = await papi("save", { id, patch: { full: planSnapshot() } });
    plans[id] = j.plan; planBaseSnap = planNorm(j.plan); planBaseV = j.plan._v || planBaseV; pend.set(id, null);
    planDirty = !planSame(planMine(), planBaseSnap); planErr = ""; planOkAt = Date.now(); planTries = 0;
  } catch (e) { planErr = planErrText(e); }
  planBusy = false; planRenderBar();
}
if ($("planSaveNow")) $("planSaveNow").onclick = () => planSaveNow();
$("planSel").onchange = async (e) => { const to = e.target.value;
  if (planDirty && planId) { clearTimeout(planTimer); e.target.disabled = true; try { for (let i = 0; i < 40 && planBusy; i++) await new Promise((r) => setTimeout(r, 250)); if (planDirty) await planSave(); } catch (err) {} e.target.disabled = false; }
  planSwitch(to); };
$("planEd").addEventListener("change", (e) => {
  const p = plans[planId]; if (!p) return;
  if (e.target.id === "planEdMode") return planSetEditors(e.target.value === "some" ? (p.editors || []) : null);
  const id = e.target.dataset.ed; if (!id) return;
  const ed = new Set(p.editors || []); if (e.target.checked) ed.add(id); else ed.delete(id);
  planSetEditors([...ed]);
});
$("planNew").onclick = async () => {
  const name = (window.prompt(pl("name")) || "").trim(); if (!name) return;
  const start = picked.size && window.confirm(pl("copyQ"));
  let id; do id = "p" + Math.random().toString(36).slice(2, 9); while (plans[id]);
  const snap = planSnapshot();
  const full = { ...(myId() ? { owner: { id: myId(), name: planWho() } } : {}), name: name.slice(0, 40), picked: start ? snap.picked : [], subs: start ? snap.subs : [], rep: start ? snap.rep : {}, wPower: snap.wPower, wts: snap.wts, counts: snap.counts, tb: start ? snap.tb : tbDefault() };
  $("planNew").disabled = true;
  try { const j = await papi("save", { id, patch: { full } }); plans[id] = j.plan; planSwitch(id); planOkAt = Date.now(); planRenderBar(); }
  catch (e) { planErr = planErrText(e); planRenderBar(); window.alert(planErr); }
  $("planNew").disabled = false;
};
$("planRen").onclick = () => {
  const p = plans[planId]; if (!p) return;
  const name = (window.prompt(pl("name"), p.name) || "").trim(); if (!name) return;
  planMeta({ name: name.slice(0, 40) });
};
$("planDel").onclick = async () => {
  const p = plans[planId]; if (!p || !window.confirm(pl("delQ", { n: planLabel(p) }))) return;
  const id = planId;
  try { await papi("del", { id }); delete plans[id]; pend.set(id, null); planSwitch(""); }
  catch (e) { planErr = planErrText(e); planRenderBar(); }
};
/* 📋 Attendance tab: the newest shared plans, straight from the Worker */
async function freshPlans() {
  if (loggedIn()) { try { await planFetch(); } catch (e) {} }
  return plans;
}
OFFICER.cardFrom((id) => { const m = data && (data.members || []).find((x) => String(x.id) === String(id)); return m ? { ...m, alliance: m.allianceNow || (data.alliance && data.alliance.tag) || "" } : null; });   // 🪪 member card
/* ⚔️ Battle results under the Swordland map (2026-12-14, Armada: "I want us to have this file when we are done with battle… together with the map";
   "the last one can be visible automatically", "pull any file we want", "a statistic… where are we weak at like loot and hold time from swordshrine").
   One saved result = the in-game result screen of one battle (both sides' total and five rows) + the screenshot, per Legion, stored on the Worker (/ssres).
   📊 = our share (ours ÷ both) of every row, averaged over the saved battles — the lowest rows are where we are weakest. */
/* row names = the game's own result screen (Sherry 2026-12-14): zh / en as on the screen; ko / pt / ar from the terms table (Control Rewards, Swordshrine, Victory, Defense failure rows) */
const SR_T = {
  en: { t: "⚔️ Battle results", none: "No results saved yet.", add: "➕ Add a result", pick: "Battle", win: "Victory", loss: "Failed", us: "Us", them: "Them", share: "Our share", total: "Total score", control: "Control Rewards", gather: "Gathering Rewards", loot: "Loot Rewards", ko: "KO Rewards", shrine: "Swordshrine control duration", stats: "Every battle’s numbers", statsNote: "Each cell: ✅ / ❌ = we had more / less, then ours / theirs.", vOne: "🔍 One battle", vSum: "📊 All battles", sumNote: "How many of the {n} saved battles the opponent had more in each row. ⚠️ = more than half — where we keep falling behind.", lostCol: "Lost", avg: "Average", low: "Lowest", same: "Earlier vs this opponent:", shot: "Result screenshot", reading: "Reading the screenshot…", readOk: "Read — please check the numbers.", readErr: "Couldn't read it — fill in by hand.", date: "Date (UTC)", leg: "Legion", opp: "Opponent", k: "Kingdom #", tag: "Tag", name: "Name", res: "Result", note: "Note", save: "💾 Save", cancel: "Cancel", edit: "✏️ Edit", del: "🗑 Delete", delQ: "Delete this result? Tap again to confirm.", saved: "Saved.", err: "Error: {e}", load: "Loading…", sec: "hh:mm:ss" },
  zh: { t: "⚔️ 戰績", none: "還沒有存任何戰績。", add: "➕ 加一場", pick: "場次", win: "勝利", loss: "失敗", us: "我們", them: "對方", share: "我們佔", total: "總分", control: "控制建築獲得", gather: "採集獲得", loot: "拾取獲得", ko: "擊殺敵軍獲得", shrine: "控制聖劍祭壇時間", stats: "每一場的數字", statsNote: "每一格：✅／❌＝我們比對方多／少，後面是「我們／對方」。", vOne: "🔍 單一場次", vSum: "📊 統整", sumNote: "存下來的 {n} 場裡，每一項有幾場是對方比我們多。⚠️＝超過一半，代表一直輸在這裡。", lostCol: "輸的場數", avg: "平均", low: "最低", same: "以前對上這個對手：", shot: "結算截圖", reading: "讀取截圖中…", readOk: "讀好了，請核對數字。", readErr: "讀不出來，請手動填。", date: "日期（UTC）", leg: "軍團", opp: "對手", k: "王國 #", tag: "縮寫", name: "名稱", res: "結果", note: "備註", save: "💾 儲存", cancel: "取消", edit: "✏️ 修改", del: "🗑 刪除", delQ: "要刪除這場嗎？再按一次確認。", saved: "已儲存。", err: "錯誤：{e}", load: "讀取中…", sec: "時:分:秒" },
  pt: { t: "⚔️ Resultados", none: "Nenhum resultado salvo ainda.", add: "➕ Adicionar resultado", pick: "Batalha", win: "Vitória", loss: "Derrota", us: "Nós", them: "Eles", share: "Nossa parte", total: "Pontuação total", control: "Recompensas de Controle", gather: "Recompensas de Coleta", loot: "Recompensas de Saque", ko: "Recompensas de Abates", shrine: "Tempo de controle do Templo da Espada", stats: "Números de cada batalha", statsNote: "Cada célula: ✅ / ❌ = tivemos mais / menos, depois nosso / deles.", vOne: "🔍 Uma batalha", vSum: "📊 Todas", sumNote: "Em quantas das {n} batalhas salvas o adversário teve mais em cada linha. ⚠️ = mais da metade — onde sempre ficamos atrás.", lostCol: "Perdemos", avg: "Média", low: "Menor", same: "Antes contra este adversário:", shot: "Print do resultado", reading: "Lendo o print…", readOk: "Lido — confira os números.", readErr: "Não deu para ler — preencha à mão.", date: "Data (UTC)", leg: "Legião", opp: "Adversário", k: "Reino #", tag: "Tag", name: "Nome", res: "Resultado", note: "Nota", save: "💾 Salvar", cancel: "Cancelar", edit: "✏️ Editar", del: "🗑 Apagar", delQ: "Apagar este resultado? Toque de novo para confirmar.", saved: "Salvo.", err: "Erro: {e}", load: "Carregando…", sec: "hh:mm:ss" },
  ar: { t: "⚔️ نتائج المعارك", none: "لا توجد نتائج محفوظة بعد.", add: "➕ إضافة نتيجة", pick: "المعركة", win: "النصر", loss: "الهزيمة", us: "نحن", them: "هم", share: "حصتنا", total: "المجموع", control: "مكافآت التحكم", gather: "مكافآت الجمع", loot: "مكافآت الغنائم", ko: "مكافآت القتل", shrine: "مدة السيطرة على ضريح السيوف", stats: "أرقام كل معركة", statsNote: "كل خانة: ✅ / ❌ = كان لنا أكثر / أقل، ثم ما لنا / ما لهم.", vOne: "🔍 معركة واحدة", vSum: "📊 الكل", sumNote: "في كم معركة من {n} المحفوظة كان للخصم أكثر في كل سطر. ⚠️ = أكثر من النصف — حيث نتأخر دائمًا.", lostCol: "خسرنا", avg: "المتوسط", low: "الأدنى", same: "سابقًا ضد هذا الخصم:", shot: "لقطة النتيجة", reading: "جارٍ قراءة اللقطة…", readOk: "تمت القراءة — راجع الأرقام.", readErr: "تعذرت القراءة — املأ يدويًا.", date: "التاريخ (UTC)", leg: "الفيلق", opp: "الخصم", k: "المملكة #", tag: "الوسم", name: "الاسم", res: "النتيجة", note: "ملاحظة", save: "💾 حفظ", cancel: "إلغاء", edit: "✏️ تعديل", del: "🗑 حذف", delQ: "حذف هذه النتيجة؟ اضغط مرة أخرى للتأكيد.", saved: "تم الحفظ.", err: "خطأ: {e}", load: "جارٍ التحميل…", sec: "ساعة:دقيقة:ثانية" },
  ko: { t: "⚔️ 전투 결과", none: "아직 저장된 결과가 없어요.", add: "➕ 결과 추가", pick: "전투", win: "승리", loss: "실패", us: "우리", them: "상대", share: "우리 비율", total: "총점", control: "점령 보상", gather: "채집 보상", loot: "전리품 보상", ko: "처치 보상", shrine: "성검 제단 점령 시간", stats: "전투별 숫자", statsNote: "각 칸: ✅ / ❌ = 우리가 더 많음 / 적음, 그 뒤는 우리 / 상대.", vOne: "🔍 한 전투", vSum: "📊 종합", sumNote: "저장된 {n}전 중 항목마다 상대가 더 많았던 전투 수. ⚠️ = 절반 넘게 — 계속 밀리는 곳.", lostCol: "진 횟수", avg: "평균", low: "최저", same: "이 상대와 예전 전투:", shot: "결과 스크린샷", reading: "스크린샷 읽는 중…", readOk: "읽었어요 — 숫자를 확인해 주세요.", readErr: "읽지 못했어요 — 직접 입력해 주세요.", date: "날짜 (UTC)", leg: "군단", opp: "상대", k: "왕국 #", tag: "태그", name: "이름", res: "결과", note: "메모", save: "💾 저장", cancel: "취소", edit: "✏️ 수정", del: "🗑 삭제", delQ: "이 결과를 삭제할까요? 한 번 더 누르면 삭제돼요.", saved: "저장했어요.", err: "오류: {e}", load: "불러오는 중…", sec: "시:분:초" },
};
const srt = (k, v = {}) => String((SR_T[lang] || SR_T.en)[k] || SR_T.en[k]).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
const SR_ROWS = ["total", "control", "gather", "loot", "ko", "shrine"];
const SR = { list: null, sel: "", imgs: {}, form: null, delArm: "", msg: "", view: "one" };   // view: "one" = a single battle, "sum" = 📊 all battles together (Sherry 2026-12-14: two views, not one long card)
async function srApi(op, extra = {}) {
  const r = await fetch(AUTH_API + "/ssres", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), ...W_BODY, op, ...extra }), cache: "no-store" });
  const j = await r.json().catch(() => ({ error: "network" }));
  if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if (!r.ok || j.error) throw new Error(j.error || "HTTP " + r.status);
  return j;
}
const srHms = (s) => { s = +s || 0; return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((x) => String(x).padStart(2, "0")).join(":"); };
const srSec = (v) => { const p = String(v || "").trim().split(":").map((x) => +x || 0); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : +p[0] || 0; };
const srVal = (k, v) => (k === "shrine" ? srHms(v) : Number(v || 0).toLocaleString("en-US"));
const srShare = (a, b) => (a + b > 0 ? a / (a + b) : null);
const srPct = (x) => (x == null ? "—" : Math.round(x * 100) + "%");
const srLabel = (r) => `${r.date.slice(5).replace("-", "/")} · L${r.leg} · ${r.opp.tag ? "[" + r.opp.tag + "] " : ""}${r.opp.k ? "#" + r.opp.k : ""} · ${r.win ? srt("win") : srt("loss")}`;
function srDraw() {
  const box = $("ssRes"); if (!box) return;
  if (SR.form && $("srDate")) srFormRead();   // the page redraws ② now and then: keep what is being typed
  if (SR.list == null) { box.innerHTML = `<div class="muted" style="margin-top:10px">${esc(srt("load"))}</div>`; srApi("list").then((j) => { SR.list = j.list || []; srDraw(); }).catch((e) => { box.innerHTML = `<div class="muted" style="margin-top:10px">${esc(srt("err", { e: e.message }))}</div>`; }); return; }
  const ed = OFFICER.can("ranking", "edit"), L = SR.list;
  if (!SR.sel || !L.find((r) => r.id === SR.sel)) SR.sel = L[0] ? L[0].id : "";
  const cur = L.find((r) => r.id === SR.sel);
  let h = `<div class="card" style="margin-top:12px;padding:10px 12px"><h4 style="margin:0 0 8px">${esc(srt("t"))}</h4>`;
  if (SR.form) h += srFormHtml();
  else {
    if (!L.length) h += `<div class="muted">${esc(srt("none"))}</div>`;
    else {
      const sum = SR.view === "sum" && L.length > 1;
      if (L.length > 1) h += `<div class="row" style="gap:6px;margin-bottom:8px"><button type="button" class="btn small${sum ? "" : " on"}" data-srview="one">${esc(srt("vOne"))}</button><button type="button" class="btn small${sum ? " on" : ""}" data-srview="sum">${esc(srt("vSum"))}</button></div>`;
      if (!sum) {
      h += `<select class="inp" id="srSel" style="display:block;width:100%;box-sizing:border-box;margin-bottom:8px">${L.map((r) => `<option value="${esc(r.id)}"${r.id === SR.sel ? " selected" : ""}>${esc(srLabel(r))}</option>`).join("")}</select>`;
      if (cur) {
        h += `<div style="font-size:13px;margin-bottom:6px"><b>${esc(cur.win ? "🏆 " + srt("win") : "❌ " + srt("loss"))}</b> · ${esc(srt("opp"))}: <bdi>${esc([cur.opp.k && "#" + cur.opp.k, cur.opp.tag && "[" + cur.opp.tag + "]" + (cur.opp.name || "")].filter(Boolean).join(" "))}</bdi>${cur.note ? `<div class="muted" style="white-space:pre-wrap">${esc(cur.note)}</div>` : ""}</div>`;
        h += `<div class="tbl-wrap"><table><thead><tr><th></th><th class="num">${esc(srt("us"))}</th><th class="num">${esc(srt("them"))}</th><th class="num">${esc(srt("share"))}</th></tr></thead><tbody>${SR_ROWS.map((k) => `<tr><td>${esc(srt(k))}</td><td class="num">${esc(srVal(k, cur.us[k]))}</td><td class="num">${esc(srVal(k, cur.them[k]))}</td><td class="num"><b>${srPct(srShare(+cur.us[k], +cur.them[k]))}</b></td></tr>`).join("")}</tbody></table></div>`;
        const same = cur.opp.k ? L.filter((r) => r.id !== cur.id && r.opp.k === cur.opp.k) : [];
        if (same.length) h += `<div style="font-size:12.5px;margin-top:6px">${esc(srt("same"))} ${same.map((r) => `<button type="button" class="btn small" data-srgo="${esc(r.id)}">${esc(srLabel(r))}</button>`).join(" ")}</div>`;
        if (cur.img) h += `<div id="srImg" style="margin-top:8px">${SR.imgs[cur.id] ? `<a href="${SR.imgs[cur.id]}" target="_blank" rel="noopener"><img src="${SR.imgs[cur.id]}" alt="${esc(srt("shot"))}" style="max-height:420px;width:auto;max-width:100%"></a>` : `<span class="muted">${esc(srt("load"))}</span>`}</div>`;
        if (ed) h += `<div class="row" style="gap:6px;margin-top:8px"><button type="button" class="btn small" data-sract="edit">${esc(srt("edit"))}</button><button type="button" class="btn small" data-sract="del">${esc(SR.delArm === cur.id ? srt("delQ") : srt("del"))}</button></div>`;
      }
      } else {   // 📊 all battles together: per row, in how many battles the opponent had more; the numbers of every battle folded below
        const sh = (k, v) => (k === "shrine" ? srHms(v) : +v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : +v >= 1e3 ? Math.round(v / 1e3) + "K" : String(+v || 0));
        const lost = (k) => L.filter((r) => +r.them[k] > +r.us[k]).length;
        h += `<div class="muted" style="font-size:12px;margin-bottom:4px">${esc(srt("sumNote", { n: L.length }))}</div><div class="tbl-wrap"><table><thead><tr><th></th><th class="num">${esc(srt("lostCol"))}</th></tr></thead><tbody>${SR_ROWS.map((k) => { const n = lost(k), bad = k !== "total" && n * 2 > L.length;
          return `<tr${bad ? ' style="color:var(--bad,#e57373)"' : ""}><td>${bad ? "⚠️ " : ""}${esc(srt(k))}</td><td class="num"><b>${n} / ${L.length}</b></td></tr>`; }).join("")}</tbody></table></div>`;
        h += `<details style="margin-top:10px"><summary>${esc(srt("stats", { n: L.length }))}</summary><div class="muted" style="font-size:12px;margin:4px 0">${esc(srt("statsNote"))}</div><div class="tbl-wrap"><table><thead><tr><th></th>${L.map((r) => `<th class="num" style="white-space:nowrap">${esc(r.date.slice(5).replace("-", "/"))} L${esc(r.leg)}<br><span class="muted">${esc(r.opp.tag ? "[" + r.opp.tag + "]" : "#" + r.opp.k)}</span></th>`).join("")}</tr></thead><tbody>${SR_ROWS.map((k) => `<tr><td>${esc(srt(k))}</td>${L.map((r) => { const w = +r.us[k] > +r.them[k], t = +r.us[k] === +r.them[k]; return `<td class="num" style="white-space:nowrap">${t ? "=" : w ? "✅" : "❌"} ${esc(sh(k, r.us[k]))} / ${esc(sh(k, r.them[k]))}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div></details>`;
      }
    }
    if (ed) h += `<div style="margin-top:10px"><button type="button" class="btn" data-sract="add">${esc(srt("add"))}</button></div>`;
  }
  if (SR.msg) h += `<div class="muted" style="margin-top:6px">${esc(SR.msg)}</div>`;
  box.innerHTML = h + `</div>`;
  if (cur && cur.img && !SR.imgs[cur.id] && !SR.form) srApi("img", { id: cur.id }).then((j) => { if (j.img) { SR.imgs[cur.id] = j.img; if (SR.sel === cur.id) srDraw(); } }).catch(() => {});
  const sel = $("srSel"); if (sel) sel.onchange = () => { SR.sel = sel.value; SR.delArm = ""; SR.msg = ""; srDraw(); };
  box.querySelectorAll("[data-srgo]").forEach((b) => b.onclick = () => { SR.sel = b.dataset.srgo; srDraw(); });
  box.querySelectorAll("[data-srview]").forEach((b) => b.onclick = () => { SR.view = b.dataset.srview; srDraw(); });
  box.querySelectorAll("[data-sract]").forEach((b) => b.onclick = () => srAct(b.dataset.sract, cur));
  if (SR.form) srFormWire();
}
const srBlank = () => ({ id: "", date: new Date().toISOString().slice(0, 10), leg: "1", opp: { k: "", tag: "", name: "" }, win: 0, us: {}, them: {}, note: "", img: "" });
async function srAct(a, cur) {
  SR.msg = "";
  if (a === "add") { SR.form = srBlank(); return srDraw(); }
  if (a === "edit" && cur) { SR.form = JSON.parse(JSON.stringify(cur)); SR.form.img = ""; return srDraw(); }
  if (a === "del" && cur) {
    if (SR.delArm !== cur.id) { SR.delArm = cur.id; return srDraw(); }
    try { const j = await srApi("del", { id: cur.id }); SR.list = j.list || []; SR.delArm = ""; SR.sel = ""; } catch (e) { SR.msg = srt("err", { e: e.message }); }
    return srDraw();
  }
}
function srFormHtml() {
  const f = SR.form, inp = (id, v, ph = "", ty = "text") => `<input class="inp" id="${id}" type="${ty}" value="${esc(v ?? "")}" placeholder="${esc(ph)}" style="width:100%;box-sizing:border-box">`;
  const nv = (s, k) => (s[k] == null || s[k] === "" ? "" : k === "shrine" ? srHms(s[k]) : String(s[k]));
  return `<div style="display:grid;gap:8px">
    <label>${esc(srt("shot"))} <input type="file" id="srFile" accept="image/*"></label><div class="muted" id="srRead"></div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><label>${esc(srt("date"))} ${inp("srDate", f.date, "", "date")}</label>
      <label>${esc(srt("leg"))} <select class="inp" id="srLeg"><option value="1"${f.leg === "1" ? " selected" : ""}>L1</option><option value="2"${f.leg === "2" ? " selected" : ""}>L2</option></select></label>
      <label>${esc(srt("res"))} <select class="inp" id="srWin"><option value="1"${f.win ? " selected" : ""}>${esc(srt("win"))}</option><option value="0"${!f.win ? " selected" : ""}>${esc(srt("loss"))}</option></select></label></div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><b>${esc(srt("opp"))}</b> <label>${esc(srt("k"))} ${inp("srOk", f.opp.k)}</label><label>${esc(srt("tag"))} ${inp("srOt", f.opp.tag)}</label><label>${esc(srt("name"))} ${inp("srOn", f.opp.name)}</label></div>
    <div class="tbl-wrap"><table><thead><tr><th></th><th>${esc(srt("us"))}</th><th>${esc(srt("them"))}</th></tr></thead><tbody>${SR_ROWS.map((k) => `<tr><td>${esc(srt(k))}</td><td>${inp("srU_" + k, nv(f.us, k), k === "shrine" ? srt("sec") : "")}</td><td>${inp("srT_" + k, nv(f.them, k), k === "shrine" ? srt("sec") : "")}</td></tr>`).join("")}</tbody></table></div>
    <label>${esc(srt("note"))} <textarea class="inp" id="srNote" rows="2" style="width:100%;box-sizing:border-box">${esc(f.note || "")}</textarea></label>
    <div class="row" style="gap:6px"><button type="button" class="btn" id="srSave">${esc(srt("save"))}</button><button type="button" class="btn" id="srCancel">${esc(srt("cancel"))}</button></div></div>`;
}
function srShrink(file) { return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const k = Math.min(1, 1100 / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); res(c.toDataURL("image/jpeg", 0.72)); }; img.onerror = rej; img.src = URL.createObjectURL(file); }); }
function srFormRead() {   // what is typed now → SR.form (so a redraw keeps it)
  const f = SR.form, v = (id) => ($(id) ? $(id).value : "");
  f.date = v("srDate") || f.date; f.leg = v("srLeg") || "1"; f.win = v("srWin") === "1" ? 1 : 0; f.opp = { k: v("srOk"), tag: v("srOt"), name: v("srOn") }; f.note = v("srNote");
  SR_ROWS.forEach((k) => { const a = v("srU_" + k), b = v("srT_" + k); f.us[k] = k === "shrine" ? (a ? srSec(a) : "") : a.replace(/[^\d]/g, ""); f.them[k] = k === "shrine" ? (b ? srSec(b) : "") : b.replace(/[^\d]/g, ""); });
}
function srFormWire() {
  $("srCancel").onclick = () => { SR.form = null; srDraw(); };
  $("srFile").onchange = async () => {
    const file = $("srFile").files[0]; if (!file) return; srFormRead();
    const out = $("srRead"); out.textContent = srt("reading");
    try {
      SR.form.img = await srShrink(file);
      const j = await srApi("read", { img: SR.form.img }); const d = j.read || {}, L = d.left || {}, R = d.right || {};
      const ours = /NXS/i.test(L.tag || "") || String(L.kingdom || "") === "2189" || !(/NXS/i.test(R.tag || "")), A = ours ? L : R, B = ours ? R : L;
      SR.form.win = (ours ? !!d.win : !d.win) ? 1 : 0;
      SR.form.opp = { k: String(B.kingdom || "").replace(/\D/g, ""), tag: String(B.tag || "").replace(/[[\]]/g, ""), name: String(B.name || "") };
      SR_ROWS.forEach((k) => { SR.form.us[k] = k === "shrine" ? srSec(A.shrine) : +A[k] || 0; SR.form.them[k] = k === "shrine" ? srSec(B.shrine) : +B[k] || 0; });
      srDraw(); if ($("srRead")) $("srRead").textContent = srt("readOk");
    } catch (e) { srDraw(); if ($("srRead")) $("srRead").textContent = srt("readErr"); }
  };
  $("srSave").onclick = async () => {
    srFormRead(); const f = SR.form, b = $("srSave"); b.disabled = true;
    try { const j = await srApi("save", { item: { id: f.id, date: f.date, leg: f.leg, win: f.win, opp: f.opp, us: f.us, them: f.them, note: f.note }, img: f.img || "" });
      SR.list = j.list || []; SR.sel = j.id; if (f.img) SR.imgs[j.id] = f.img; SR.form = null; SR.msg = srt("saved"); }
    catch (e) { b.disabled = false; SR.msg = srt("err", { e: e.message }); }
    srDraw();
  };
}
OFFICER_PAGES.ranking = { init, applyTexts, setLang, freshPlans };


})();
