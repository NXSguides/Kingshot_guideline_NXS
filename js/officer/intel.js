/* NXS officer page — 🎯 KvK opponent intel (Sherry, 2026-11-01: "all the opponent data, in ⚔️ Battle → KvK, at the top").
   Drawn by js/officer/attack.js at the top of ⚔️ KvK: window.KvkIntel.html(snap) / .bind(rerender).
   Data: the 🔭 Scout file (data/scout-x7k2p9.json, scripts/scout-kingdom.js) — per kingdom: kingdom overview, 10 boards (top 100),
   the strongest alliances with a short member list, and the top players' own records (castle, shield, heroes);
   + our side from the newest daily MightPulse snapshot (data/mp-history/, the same file ⚔️ uses). Read only. */
(function () {
const $ = (id) => document.getElementById(id);
const esc = OFFICER.util.esc;
const HOME = 2189;
const T = {
  en: { g: {"t": "📈 Since the first fetch", "wait": "Reading the daily records…", "one": "Only one day is saved for this kingdom so far — the change shows from the second day on.", "src": "First record: {a} · latest: {b}. Each number = the top 100 of that board added up.", "them": "Them #{k}", "us": "Us #{k}", "h": ["Board", "Total change", "At the start"], "g7": "Power gained in the 7 days before the first record: them {b} · us {a}", "act": "Players in the top 100 whose power grew 1% or more: them {b} of {bn} · us {a} of {an}", "rT": "How to read it", "r": ["Buildings, research, troops up → speedups and Truegold were used. Heroes, gear, charms, pets, masters up → those materials were used.", "Little growth here and little in the 7 days before → they have not used much. Whether they still hold it cannot be seen: no backpack is visible.", "Big growth in the 7 days before, little now → they probably used a lot before preparation began.", "Intel, gathering and Truegold use on some days give points with little or no power, so points and power do not match exactly.", "More event points than us in these weeks → they put more into events before KvK. All Out points come from fighting, not from materials."], "eT": "📅 Other events in the last 35 days", "eN": "Points of the top 100 added up, final boards. Compare the two kingdoms within one event — points mean different things in different events.", "eH": ["Event", "Start", "Them", "Us", "Them vs us"], "eD": "day {n}", "eV": {"officer_project": "Officer Project", "armament_competition": "Armament Competition", "all_out": "All Out", "strongest_governor": "Strongest Governor"}, "mT": "Their players who grew most", "mH": ["Player", "Power", "Mostly from"], "mNone": "No change yet.", "p": ["Power", "Buildings", "Research", "Troops", "Heroes", "Hero gear", "Governor gear", "Charms", "Pets", "Masters", "Kills"]},
    title: "🎯 KvK opponent intel", pick: "Opponent:", none: "No other kingdom scouted yet. Use 🔭 Scout below: type their kingdom number → Fetch now.",
    old: "This kingdom was scouted before the intel parts existed — press 🔄 Fetch again in 🔭 Scout below (2–3 min) to fill everything in.",
    data: "Data: {t}", kT: "🏰 Kingdom side by side", kH: ["", "Us #{a}", "Them #{b}", "They vs us"],
    k: { power: "Total power", avg_power: "Average power", player_count: "Players", alliance_count: "Alliances",
      hero_power: "Heroes", troop_power: "Troops", hero_equip: "Hero gear", governor_gear_power: "Governor gear", governor_charm_power: "Governor charms", pet_power: "Pets",
      master_power: "Masters", research_power: "Research", kills: "Kills", power_gain_7d: "Power gained (7 days)", tc_pushers_7d: "TC upgrades (7 days)", age_days: "Kingdom age (days)" },
    ahead: "us ahead", behind: "them ahead",
    dT: "📋 Their main fighters in detail", dNote: "Millions; the small number = their kingdom rank on that board.",
    dH: ["Player", "Hero gear", "Gov gear", "Charms", "Master", "Troops", "Best hero", "Pets"],
    hT: "🦸 Their main fighters' heroes", hNote: "Level · ★ stars · ⚙️ exclusive gear (Widget) level. From each player's own record (the top players of 🔭 Scout).",
    hCommon: "Most used:", hNone: "No hero data yet — press 🔄 Fetch in 🔭 Scout.",
    aT: "🛡️ Their alliances", aH: ["Alliance", "Power", "Members", "TC max / avg"], aLead: "R4 / R5:",
    pT: "📍 Castles and shields", pNote: "From MightPulse — positions and shields only change after someone presses “Update Map” on the MightPulse map.",
    pH: ["Player", "X:Y", "Shield until"], noShield: "—" },
  zh: { g: {"t": "📈 從第一次抓到現在", "wait": "正在讀每天的紀錄…", "one": "這個王國目前只存了一天，要到第二天才看得到變化。", "src": "第一次紀錄：{a} · 最新：{b}。每個數字 = 那個排行榜前 100 名加總。", "them": "對方 #{k}", "us": "我們 #{k}", "h": ["排行榜", "總變化", "一開始"], "g7": "第一次紀錄之前 7 天的戰力成長：對方 {b} · 我們 {a}", "act": "前 100 名裡戰力成長 1% 以上的人：對方 {b}／{bn} 人 · 我們 {a}／{an} 人", "rT": "怎麼看", "r": ["建築、研究、部隊上升 → 用了加速和黃金。英雄、裝備、寶石、寵物、大師上升 → 用了那一項的材料。", "現在成長少、之前 7 天也少 → 他們還沒用多少。手上有沒有存貨看不到，因為背包看不到。", "之前 7 天成長多、現在少 → 可能在備戰開始前就用掉不少。", "情報、採集和某些日子用的黃金有分數，但戰力幾乎不變，所以分數和戰力不會完全對得上。", "這幾週活動分數比我們高 → 他們在 KvK 前花在活動上的比較多。全軍出擊的分數來自打仗，不是材料。"], "eT": "📅 最近 35 天的其他活動", "eN": "前 100 名的分數加總，都是最後結果。只能在同一個活動裡比兩個王國，不同活動的分數意思不一樣。", "eH": ["活動", "開始", "對方", "我們", "對方比我們"], "eD": "第 {n} 天", "eV": {"officer_project": "士官計畫", "armament_competition": "軍備競演", "all_out": "全軍出擊", "strongest_governor": "至高領主"}, "mT": "對方成長最多的玩家", "mH": ["玩家", "戰力", "主要來自"], "mNone": "還沒有變化。", "p": ["戰力", "建築", "研究", "部隊", "英雄", "英雄裝備", "領主裝備", "寶石", "寵物", "大師", "擊殺"]},
    title: "🎯 KvK 對手情報", pick: "對手：", none: "還沒有偵察其他王國。用下面的 🔭 偵察：輸入對方王國編號 → 立即抓取。",
    old: "這個王國是在情報功能出來之前偵察的——在下面 🔭 偵察按一次 🔄 重新抓取（2–3 分鐘），就會補齊全部資料。",
    data: "資料：{t}", kT: "🏰 王國對照", kH: ["", "我們 #{a}", "對方 #{b}", "對方比我們"],
    k: { power: "總戰力", avg_power: "平均戰力", player_count: "人數", alliance_count: "聯盟數",
      hero_power: "英雄", troop_power: "部隊", hero_equip: "英雄裝備", governor_gear_power: "領主裝備", governor_charm_power: "領主寶石", pet_power: "寵物",
      master_power: "大師", research_power: "研究", kills: "擊殺", power_gain_7d: "7 天戰力成長", tc_pushers_7d: "7 天升城鎮中心人數", age_days: "開服天數" },
    ahead: "我們領先", behind: "對方領先",
    dT: "📋 對方主力明細", dNote: "單位百萬；小數字 = 他在自己王國那個排行榜的名次。",
    dH: ["玩家", "英雄裝備", "領主裝備", "寶石", "大師", "部隊", "單一英雄", "寵物"],
    hT: "🦸 對方主力的英雄", hNote: "等級 · ★ 星級 · ⚙️ 專屬裝備（零件）等級。來自每個人自己的資料（🔭 偵察抓的前段玩家）。",
    hCommon: "最常帶：", hNone: "還沒有英雄資料——在 🔭 偵察按 🔄 重新抓取。",
    aT: "🛡️ 對方聯盟", aH: ["聯盟", "戰力", "人數", "城鎮中心 最高／平均"], aLead: "R4／R5：",
    pT: "📍 城堡位置和護盾", pNote: "來自 MightPulse——要有人在 MightPulse 地圖按「Update Map」，位置和護盾才會更新。",
    pH: ["玩家", "X:Y", "護盾到"], noShield: "—" },
  pt: { g: {"t": "📈 Desde a primeira busca", "wait": "Lendo os registros diários…", "one": "Só há um dia salvo deste reino — a mudança aparece a partir do segundo dia.", "src": "Primeiro registro: {a} · mais recente: {b}. Cada número = a soma do top 100 daquele ranking.", "them": "Eles #{k}", "us": "Nós #{k}", "h": ["Ranking", "Mudança total", "No início"], "g7": "Poder ganho nos 7 dias antes do primeiro registro: eles {b} · nós {a}", "act": "Jogadores do top 100 que cresceram 1% ou mais em poder: eles {b} de {bn} · nós {a} de {an}", "rT": "Como ler", "r": ["Construções, pesquisa, tropas subindo → usaram acelerações e Adamante. Heróis, equipamento, amuletos, mascotes, mestres subindo → usaram esses materiais.", "Pouco crescimento agora e pouco nos 7 dias antes → não usaram muito. Se ainda guardam, não dá para ver: a mochila não aparece.", "Muito crescimento nos 7 dias antes e pouco agora → provavelmente usaram bastante antes da preparação.", "Inteligência, coleta e o uso de Adamante em alguns dias dão pontos com pouco ou nenhum poder, então pontos e poder não batem exatamente.", "Mais pontos de evento que nós nessas semanas → eles gastaram mais em eventos antes do KvK. Os pontos do Vai com Tudo vêm de lutas, não de materiais."], "eT": "📅 Outros eventos nos últimos 35 dias", "eN": "Pontos do top 100 somados, resultados finais. Compare os dois reinos dentro do mesmo evento — os pontos têm sentidos diferentes em cada evento.", "eH": ["Evento", "Início", "Eles", "Nós", "Eles vs nós"], "eD": "dia {n}", "eV": {"officer_project": "Projeto de Oficial", "armament_competition": "Competição de Armamentos", "all_out": "Vai com Tudo", "strongest_governor": "O Governador mais Forte"}, "mT": "Os jogadores deles que mais cresceram", "mH": ["Jogador", "Poder", "Vem principalmente de"], "mNone": "Nenhuma mudança ainda.", "p": ["Poder", "Construções", "Pesquisa", "Tropas", "Heróis", "Equip. de heróis", "Equip. do governador", "Amuletos", "Mascotes", "Mestres", "Abates"]},
    title: "🎯 Informações do adversário (KvK)", pick: "Adversário:", none: "Nenhum outro reino espiado ainda. Use 🔭 Espiar abaixo: número do reino → Buscar agora.",
    old: "Este reino foi espiado antes destas informações existirem — aperte 🔄 Buscar de novo em 🔭 Espiar abaixo (2–3 min) para preencher tudo.",
    data: "Dados: {t}", kT: "🏰 Reinos lado a lado", kH: ["", "Nós #{a}", "Eles #{b}", "Eles vs nós"],
    k: { power: "Poder total", avg_power: "Poder médio", player_count: "Jogadores", alliance_count: "Alianças",
      hero_power: "Heróis", troop_power: "Tropas", hero_equip: "Equip. de heróis", governor_gear_power: "Equip. do governador", governor_charm_power: "Amuletos do governador", pet_power: "Mascotes",
      master_power: "Mestres", research_power: "Pesquisa", kills: "Abates", power_gain_7d: "Poder ganho (7 dias)", tc_pushers_7d: "Upgrades de CC (7 dias)", age_days: "Idade do reino (dias)" },
    ahead: "nós na frente", behind: "eles na frente",
    dT: "📋 Os lutadores principais deles", dNote: "Milhões; o número pequeno = a posição no reino deles nesse ranking.",
    dH: ["Jogador", "Equip. heróis", "Equip. gov.", "Amuletos", "Mestre", "Tropas", "Melhor herói", "Mascotes"],
    hT: "🦸 Heróis dos lutadores principais", hNote: "Nível · ★ estrelas · ⚙️ nível da Ferramenta. Do registro de cada jogador (os primeiros do 🔭 Espiar).",
    hCommon: "Mais usados:", hNone: "Ainda sem heróis — aperte 🔄 Buscar no 🔭 Espiar.",
    aT: "🛡️ Alianças deles", aH: ["Aliança", "Poder", "Membros", "CC máx / média"], aLead: "R4 / R5:",
    pT: "📍 Castelos e escudos", pNote: "Do MightPulse — posições e escudos só mudam depois que alguém aperta “Update Map” no mapa do MightPulse.",
    pH: ["Jogador", "X:Y", "Escudo até"], noShield: "—" },
  ar: { g: {"t": "📈 منذ أول جلب", "wait": "جارٍ قراءة السجلات اليومية…", "one": "يوجد يوم واحد محفوظ فقط لهذه المملكة — يظهر التغيير من اليوم الثاني.", "src": "أول سجل: {a} · الأحدث: {b}. كل رقم = مجموع أفضل 100 في تلك القائمة.", "them": "هم #{k}", "us": "نحن #{k}", "h": ["القائمة", "التغيير الكلي", "في البداية"], "g7": "القوة المكتسبة في 7 أيام قبل أول سجل: هم {b} · نحن {a}", "act": "لاعبون في أفضل 100 زادت قوتهم 1% أو أكثر: هم {b} من {bn} · نحن {a} من {an}", "rT": "كيف تقرأها", "r": ["ارتفاع المباني والأبحاث والقوات ← استُخدمت التسريعات والذهب الخالص. ارتفاع الأبطال والمعدات والتمائم والحيوانات والأساتذة ← استُخدمت تلك المواد.", "نمو قليل الآن وقليل في الأيام السبعة قبلها ← لم يستخدموا الكثير. لا يمكن معرفة إن كانوا ما زالوا يحتفظون بها لأن الحقيبة غير مرئية.", "نمو كبير في الأيام السبعة قبلها وقليل الآن ← ربما استخدموا الكثير قبل بدء التحضير.", "الاستخبارات والجمع واستخدام الذهب الخالص في بعض الأيام تعطي نقاطًا بلا قوة تقريبًا، لذلك لا تتطابق النقاط والقوة تمامًا.", "نقاط فعاليات أكثر منا في هذه الأسابيع ← أنفقوا أكثر على الفعاليات قبل KvK. نقاط «جميع القوات تهاجم» تأتي من القتال لا من المواد."], "eT": "📅 الفعاليات الأخرى في آخر 35 يومًا", "eN": "مجموع نقاط أفضل 100، نتائج نهائية. قارن المملكتين داخل الفعالية نفسها — معنى النقاط يختلف من فعالية لأخرى.", "eH": ["الفعالية", "البداية", "هم", "نحن", "هم مقارنة بنا"], "eD": "اليوم {n}", "eV": {"officer_project": "مسؤول المشروع", "armament_competition": "مسابقة التسلح", "all_out": "جميع القوات تهاجم", "strongest_governor": "الحاكم الأقوى"}, "mT": "أكثر لاعبيهم نموًا", "mH": ["اللاعب", "القوة", "أساسًا من"], "mNone": "لا تغيير بعد.", "p": ["القوة", "المباني", "الأبحاث", "القوات", "الأبطال", "معدات الأبطال", "معدات الحاكم", "التمائم", "الحيوانات", "الأساتذة", "القتلى"]},
    title: "🎯 معلومات الخصم (KvK)", pick: "الخصم:", none: "لم تُستطلع مملكة أخرى بعد. استخدم 🔭 الاستطلاع بالأسفل: رقم المملكة ← اجلب الآن.",
    old: "استُطلعت هذه المملكة قبل وجود هذه المعلومات — اضغط 🔄 اجلب مجددًا في 🔭 الاستطلاع بالأسفل (2–3 دقائق) لملء كل شيء.",
    data: "البيانات: {t}", kT: "🏰 المملكتان جنبًا إلى جنب", kH: ["", "نحن #{a}", "هم #{b}", "هم مقارنة بنا"],
    k: { power: "القوة الكلية", avg_power: "متوسط القوة", player_count: "اللاعبون", alliance_count: "التحالفات",
      hero_power: "الأبطال", troop_power: "القوات", hero_equip: "معدات الأبطال", governor_gear_power: "معدات الحاكم", governor_charm_power: "تمائم الحاكم", pet_power: "الحيوانات",
      master_power: "الأساتذة", research_power: "الأبحاث", kills: "القتلى", power_gain_7d: "القوة المكتسبة (7 أيام)", tc_pushers_7d: "ترقيات مركز المدينة (7 أيام)", age_days: "عمر المملكة (أيام)" },
    ahead: "نحن متقدمون", behind: "هم متقدمون",
    dT: "📋 مقاتلوهم الرئيسيون بالتفصيل", dNote: "بالملايين؛ الرقم الصغير = ترتيبه في مملكته في تلك القائمة.",
    dH: ["اللاعب", "معدات الأبطال", "معدات الحاكم", "التمائم", "الأستاذ", "القوات", "أفضل بطل", "الحيوانات"],
    hT: "🦸 أبطال مقاتليهم الرئيسيين", hNote: "المستوى · ★ النجوم · ⚙️ مستوى الأداة. من سجل كل لاعب (أوائل 🔭 الاستطلاع).",
    hCommon: "الأكثر استخدامًا:", hNone: "لا توجد بيانات أبطال بعد — اضغط 🔄 اجلب في 🔭 الاستطلاع.",
    aT: "🛡️ تحالفاتهم", aH: ["التحالف", "القوة", "الأعضاء", "مركز المدينة أعلى / متوسط"], aLead: "R4 / R5:",
    pT: "📍 القلاع والدروع", pNote: "من MightPulse — المواقع والدروع لا تتغير إلا بعد أن يضغط أحد «Update Map» على خريطة MightPulse.",
    pH: ["اللاعب", "X:Y", "الدرع حتى"], noShield: "—" },
  ko: { g: {"t": "📈 첫 수집 이후 변화", "wait": "매일 기록을 읽는 중…", "one": "이 왕국은 아직 하루치만 저장되어 있어요. 변화는 둘째 날부터 보여요.", "src": "첫 기록: {a} · 최신: {b}. 각 숫자 = 해당 순위 상위 100명의 합.", "them": "상대 #{k}", "us": "우리 #{k}", "h": ["순위", "총 변화", "시작 시점"], "g7": "첫 기록 이전 7일간 전투력 증가: 상대 {b} · 우리 {a}", "act": "상위 100명 중 전투력이 1% 이상 오른 사람: 상대 {bn}명 중 {b}명 · 우리 {an}명 중 {a}명", "rT": "보는 법", "r": ["건물·연구·부대 상승 → 가속과 순금을 썼어요. 영웅·장비·보석·펫·마스터 상승 → 해당 재료를 썼어요.", "지금 증가도 적고 이전 7일도 적음 → 아직 많이 쓰지 않았어요. 아직 갖고 있는지는 알 수 없어요. 가방은 보이지 않아요.", "이전 7일은 많고 지금은 적음 → 준비 단계 전에 이미 많이 썼을 가능성이 있어요.", "정보, 채집, 일부 날의 순금 사용은 전투력이 거의 오르지 않아도 점수가 돼서, 점수와 전투력이 정확히 맞지는 않아요.", "이 기간 이벤트 점수가 우리보다 높음 → KvK 전에 이벤트에 더 많이 썼어요. 전군 출격 점수는 재료가 아니라 전투에서 나와요."], "eT": "📅 최근 35일의 다른 이벤트", "eN": "상위 100명의 점수 합계, 최종 결과. 같은 이벤트 안에서만 두 왕국을 비교하세요. 이벤트마다 점수의 의미가 달라요.", "eH": ["이벤트", "시작", "상대", "우리", "상대 vs 우리"], "eD": "{n}일차", "eV": {"officer_project": "사관의 계획", "armament_competition": "군비 경쟁", "all_out": "전군 출격", "strongest_governor": "지고의 영주"}, "mT": "가장 많이 성장한 상대 플레이어", "mH": ["플레이어", "전투력", "주로"], "mNone": "아직 변화가 없어요.", "p": ["전투력", "건물", "연구", "부대", "영웅", "영웅 장비", "영주 장비", "보석", "펫", "마스터", "처치"]},
    title: "🎯 KvK 상대 정보", pick: "상대:", none: "아직 다른 왕국을 정찰하지 않았어요. 아래 🔭 정찰에서 왕국 번호 → 지금 가져오기.",
    old: "이 왕국은 정보 기능이 생기기 전에 정찰했어요 — 아래 🔭 정찰에서 🔄 다시 가져오기를 누르면 (2–3분) 전부 채워져요.",
    data: "데이터: {t}", kT: "🏰 왕국 비교", kH: ["", "우리 #{a}", "상대 #{b}", "상대 대비"],
    k: { power: "총 전투력", avg_power: "평균 전투력", player_count: "인원", alliance_count: "연맹 수",
      hero_power: "영웅", troop_power: "병력", hero_equip: "영웅 장비", governor_gear_power: "영주 장비", governor_charm_power: "영주 매력", pet_power: "펫",
      master_power: "마스터", research_power: "연구", kills: "처치", power_gain_7d: "7일 전투력 증가", tc_pushers_7d: "7일 도시센터 업그레이드", age_days: "왕국 나이 (일)" },
    ahead: "우리가 앞섬", behind: "상대가 앞섬",
    dT: "📋 상대 주력 상세", dNote: "단위 백만; 작은 숫자 = 그 랭킹의 자기 왕국 순위.",
    dH: ["플레이어", "영웅 장비", "영주 장비", "매력", "마스터", "병력", "최고 영웅", "펫"],
    hT: "🦸 상대 주력의 영웅", hNote: "레벨 · ★ 별 · ⚙️ 전용 장비(부속품) 레벨. 각자 기록에서 (🔭 정찰의 상위 플레이어).",
    hCommon: "가장 많이 씀:", hNone: "아직 영웅 데이터 없음 — 🔭 정찰에서 🔄 가져오기.",
    aT: "🛡️ 상대 연맹", aH: ["연맹", "전투력", "인원", "도시센터 최고 / 평균"], aLead: "R4 / R5:",
    pT: "📍 성 위치와 보호막", pNote: "MightPulse 기준 — 누가 MightPulse 지도에서 “Update Map”을 눌러야 위치와 보호막이 바뀌어요.",
    pH: ["플레이어", "X:Y", "보호막 종료"], noShield: "—" },
};
let lang = OFFICER.lang || "en";
const t = (k) => (T[lang] || T.en)[k] ?? T.en[k];
const fill = (s, v) => Object.entries(v || {}).reduce((x, [a, b]) => x.split("{" + a + "}").join(b), s);
const LOC = () => ({ zh: "zh-TW", ko: "ko-KR", ar: "ar", pt: "pt-BR" }[lang] || "en-GB");
const when = (v) => { if (v == null || v === "") return "—"; const ms = typeof v === "number" ? (v < 1e12 ? v * 1000 : v) : Date.parse(v); return Number.isFinite(ms) ? new Date(ms).toLocaleString(LOC(), { dateStyle: "short", timeStyle: "short" }) : "—"; };
const big = (n) => n == null ? "—" : Math.abs(n) >= 1e9 ? (n / 1e9).toFixed(2) + "B" : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1) + "M" : Math.abs(n) >= 1e4 ? Math.round(n / 1e3) + "k" : String(Math.round(n));
const M = (n) => n == null ? "—" : (n / 1e6).toFixed(1);
/* hero names → our picture (figures/heroes/hero_<id>.webp) and the official Chinese name */
const HZH = { amadeus: "阿瑪迪斯", amane: "雨音", chenko: "琴科", diana: "狄安娜", edwin: "艾德溫", eric: "艾瑞克", fahd: "法赫德", forrest: "福斯特", gordon: "戈登", helga: "赫爾加",
  hilde: "希爾德", howard: "霍華德", jabel: "潔貝爾", jaeger: "耶格爾", marlin: "馬林", olive: "奧麗芙", petra: "小佩拉", quinn: "奎恩", saul: "薩洛", seth: "史密斯", yeonwoo: "妍羽",
  zoe: "佐伊", alcar: "阿爾卡", longfei: "龍飛", margot: "瑪爾戈", rosa: "羅莎", thrud: "斯露德", vivian: "薇薇安", triton: "崔頓", sophia: "索菲亞", yang: "楊", charles: "查爾斯",
  ava: "艾瓦", weewoo: "Wee & Woo", liz: "麗茲", diego: "迪亞哥", luna: "露娜" };
const HAVE = new Set(Object.keys(HZH));
const hid = (n) => String(n || "").toLowerCase().replace(/[^a-z]/g, "");
const hname = (n) => lang === "zh" && HZH[hid(n)] ? HZH[hid(n)] : String(n || "");

let SC = null, loading = null, pick = (() => { try { return localStorage.getItem("nxs-intel-kid") || ""; } catch (e) { return ""; } })();
const OPEN = new Set(["in_g", "in_k", "in_m"]);
function load(after) {
  if (SC || loading) return;
  loading = (async () => { try { SC = await OfficerData.fetchJson("data/scout-x7k2p9.json"); } catch (e) { SC = { kingdoms: {} }; } loading = null; after && after(); })();
}
const kids = () => Object.keys((SC && SC.kingdoms) || {}).map(Number).filter((k) => k && k !== HOME).sort((a, b) => b - a);

/* players of one kingdom from the snapshot boards (and the scout boards): id → { name, al, rank: {board: n}, b: {board: score} } */
function boardPlayers(snap, kid, scBoards) {
  const P = {};
  const put = (board, rank, id, name, al, score) => { if (id == null) return; const k = String(id); const p = P[k] = P[k] || { id: k, name, al, b: {}, rank: {} }; p.b[board] = score; p.rank[board] = rank; if (!p.name) p.name = name; };
  for (const [key, bd] of Object.entries((snap && snap.boards) || {})) { const [k, board] = key.split(":"); if (+k !== kid) continue;
    for (const r of bd.rows || []) put(board, r.rank, r.governor_id, r.nick_name, r.alliance_abbr || "", r.score); }
  for (const [board, rows] of Object.entries(scBoards || {})) for (const [rank, id, name, al, score] of rows) put(board, rank, id, name, al, score);
  return P;
}
/* their players, largest Power first (those not on the Power board follow, by Hero Gear) — an order for reading, not a rating (2026-12-09: no "Strength") */
const ranked = (P) => Object.values(P).sort((a, b) => (b.b.personal_power || 0) - (a.b.personal_power || 0) || (b.b.hero_equip || 0) - (a.b.hero_equip || 0));

/* 📈 the way from the first saved day to now (Sherry 2026-12-29: "是因為資源都已經花掉了還是他們在存東西"): every daily file that holds this kingdom, newest back to the first.
   Per board the top 100 added up, for both kingdoms; read in the browser only. A backpack is not in the source, so the card says what was used, never what is left. */
const GB = ["personal_power", "building_power", "research_power", "troop_power", "hero_no_equip", "hero_equip", "gov_gear", "gov_charm", "pet_power", "master_power", "kills"];
let GR = null, grFor = 0, grBusy = false, EV = null;   // EV = data/scores-x7k2p9.json (ranked events of both kingdoms)
async function loadGrowth(kid) {
  if (grBusy || grFor === kid) return;
  grBusy = true; const days = []; let miss = 0;
  for (let i = 0; i < 21; i++) {
    const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); let x = null;
    try { x = await OfficerData.fetchJson(`data/mp-history/${d}-x7k2p9.json`); } catch (e) {}
    if (!x || !x.boards) { if (++miss > 2) break; continue; }
    if (!x.boards[kid + ":personal_power"]) break;
    const side = (k) => Object.fromEntries(GB.map((b) => [b, x.boards[k + ":" + b]]).filter(([, v]) => v && (v.rows || []).length));
    days.unshift({ d, at: x.boards[kid + ":personal_power"].captured_at || x.made, them: side(kid), us: side(HOME), g7: [(x.kingdoms[HOME] || {}).power_gain_7d, (x.kingdoms[kid] || {}).power_gain_7d] });
  }
  try { EV = await OfficerData.fetchJson("data/scores-x7k2p9.json"); } catch (e) { EV = null; }
  GR = days; grFor = kid; grBusy = false; window.KvkIntel.rerender && window.KvkIntel.rerender();
}
const signed = (n) => n == null ? "—" : (n > 0 ? "+" : "") + big(n), pct = (d, a) => a ? ` (${d > 0 ? "+" : ""}${(d / a * 100).toFixed(1)}%)` : "";
/* 📅 the ranked events of the last 35 days, both kingdoms side by side: same event, same start day, top 100 added up (Strongest Governor also per day) */
function eventsHtml(kid) {
  const g = t("g"), O = EV && EV.opp && +EV.opp.kid === kid ? EV.opp.events || [] : []; if (!O.length) return "";
  const from = Date.now() / 1000 - 35 * 86400, sum = (e, k) => { const b = e && (e.boards || []).find((x) => x.key === k); return b && (b.rows || []).length ? b.rows.reduce((n, r) => n + (+r[1] || 0), 0) : null; };
  const rows = O.filter((e) => e.begin >= from).sort((a, b) => b.begin - a.begin).flatMap((e) => { const m = ((EV && EV.events) || []).find((x) => x.slug === e.slug && Math.abs(x.begin - e.begin) < 43200);
    return (e.boards || []).filter((b) => b.key === "overall" || /^stage_\d+$/.test(b.key)).map((b) => { const x = sum(e, b.key), u = sum(m, b.key), n = b.key.slice(6), d = u ? (x - u) / u * 100 : null, sub = b.key !== "overall";
      return x == null ? "" : `<tr><th${sub ? ' class="muted" style="padding-inline-start:18px;font-weight:400"' : ""}>${esc(sub ? fill(g.eD, { n }) : g.eV[e.slug] || e.name || e.slug)}</th><td>${sub ? "" : new Date(e.begin * 1000).toISOString().slice(5, 10).replace("-", "/")}</td><td>${big(x)}</td><td>${big(u)}</td><td>${d == null ? "—" : (d > 0 ? "+" : "") + d.toFixed(0) + "%"}</td></tr>`; }); }).join("");
  return rows ? `<h4 style="margin:12px 0 4px">${esc(g.eT)}</h4><div class="muted" style="font-size:12px;margin-bottom:4px">${esc(g.eN)}</div><div class="ak-tw"><table class="ak-t in-t"><thead><tr>${g.eH.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>` : "";
}
function growthHtml(kid) {
  const g = t("g");
  if (grFor !== kid) { loadGrowth(kid); return `<div class="muted">${esc(g.wait)}</div>`; }
  if (!GR || GR.length < 2) return `<div class="muted">${esc(g.one)}</div>` + eventsHtml(kid);
  const A = GR[0], Z = GR[GR.length - 1], sum = (x, b) => x[b] ? x[b].rows.reduce((n, r) => n + (+r.score || 0), 0) : null;
  const dm = (d) => d.slice(5).replace("-", "/");
  /* the source takes the boards just after 00:00 UTC, so a file holds the day that has just ended: name the column after that day */
  const ran = (x) => { const m = typeof x.at === "number" ? x.at * (x.at < 1e12 ? 1000 : 1) : Date.parse(x.at); return Number.isFinite(m) ? new Date(m - 432e5).toISOString().slice(0, 10) : x.d; };
  const table = (s, name) => `<h4 style="margin:10px 0 4px">${esc(fill(name, { k: s === "us" ? HOME : kid }))}</h4><div class="ak-tw"><table class="ak-t in-t"><thead><tr>${[g.h[0], g.h[1], ...GR.slice(1).map((x) => dm(ran(x))), g.h[2]].map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>`
    + GB.map((b, i) => { const v = GR.map((x) => sum(x[s], b)); if (v[0] == null || v[v.length - 1] == null) return ""; const d = v[v.length - 1] - v[0];
      return `<tr><th>${esc(g.p[i])}</th><td><b>${signed(d)}</b>${pct(d, v[0])}</td>${v.slice(1).map((x, j) => `<td>${x == null || v[j] == null ? "—" : signed(x - v[j])}</td>`).join("")}<td class="muted">${big(v[0])}</td></tr>`; }).join("") + `</tbody></table></div>`;
  const by = (x, b) => Object.fromEntries(((x[b] || {}).rows || []).map((r) => [String(r.governor_id), r]));
  const grew = (s) => { const a = by(A[s], "personal_power"), z = Object.entries(by(Z[s], "personal_power")).filter(([id]) => a[id]); return [z.filter(([id, r]) => r.score >= a[id].score * 1.01).length, z.length]; };
  const [ua, un] = grew("us"), [tb, tn] = grew("them");
  const first = by(A.them, "personal_power"), parts = GB.slice(1, -1).map((b) => [by(A.them, b), by(Z.them, b)]);
  const movers = Object.entries(by(Z.them, "personal_power")).filter(([id]) => first[id]).map(([id, r]) => ({ id, r, d: r.score - first[id].score, pc: parts.map(([x, z], i) => [i + 1, x[id] && z[id] ? z[id].score - x[id].score : 0]).filter((q) => q[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, 3) })).filter((m) => m.d > 0).sort((x, y) => y.d - x.d).slice(0, 15);
  return `<div class="muted" style="font-size:12.5px">${esc(fill(g.src, { a: when(A.at), b: when(Z.at) }))}</div>
    <ul class="in-read" style="margin:8px 0;padding-inline-start:20px"><li>${esc(fill(g.act, { a: ua, an: un, b: tb, bn: tn }))}</li>${A.g7[0] != null && A.g7[1] != null ? `<li>${esc(fill(g.g7, { a: signed(+A.g7[0]), b: signed(+A.g7[1]) }))}</li>` : ""}</ul>
    ${table("them", g.them)}${table("us", g.us)}
    ${eventsHtml(kid)}
    <h4 style="margin:12px 0 4px">${esc(g.mT)}</h4>${movers.length ? `<div class="ak-tw"><table class="ak-t in-t"><thead><tr>${g.mH.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${movers.map((m) => `<tr><td><bdi data-card="${esc(m.id)}">${esc(m.r.nick_name)}</bdi> <span class="muted">[${esc(m.r.alliance_abbr || "")}]</span></td><td>${signed(m.d)}${pct(m.d, first[m.id].score)}</td><td>${m.pc.map(([i, n]) => `${esc(g.p[i])} ${signed(n)}`).join(" · ") || "—"}</td></tr>`).join("")}</tbody></table></div>` : `<div class="muted">${esc(g.mNone)}</div>`}
    <details style="margin-top:10px"><summary>${esc(g.rT)}</summary><ul style="margin:6px 0;padding-inline-start:20px;font-size:13px">${g.r.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>`;
}

function html(snap) {
  lang = OFFICER.lang || lang;
  if (!SC) { load(() => window.KvkIntel.rerender && window.KvkIntel.rerender()); return `<h3 style="margin:0">${esc(t("title"))}</h3><div class="muted">…</div>`; }
  const ks = kids();
  if (!ks.length) return `<h3 style="margin:0 0 4px">${esc(t("title"))}</h3><div class="muted">${esc(t("none"))}</div>`;
  const kid = ks.includes(+pick) ? +pick : ks[0], K = SC.kingdoms[kid] || {};
  const det = (id, title, body) => `<details class="in-sec" id="${id}"${OPEN.has(id) ? " open" : ""}><summary><b>${esc(title)}</b></summary>${body}</details>`;
  const bar = ks.length > 1 ? `<div class="row" style="gap:6px;margin:4px 0 8px;align-items:center"><span class="muted">${esc(t("pick"))}</span>${ks.map((k) => `<button class="btn small${k === kid ? " on" : ""}" data-inkid="${k}">#${k}</button>`).join("")}</div>` : "";
  const fresh = !!(K.kingdom || K.boards);
  let out = `<h3 style="margin:0 0 4px">${esc(t("title"))} · #${kid}</h3>${bar}<div class="muted" style="font-size:12.5px">${esc(fill(t("data"), { t: when(K.asOf) }))}</div>`
    + (fresh ? "" : `<div class="mv-warn" style="font-size:12.5px;margin:6px 0">${esc(t("old"))}</div>`);

  out += det("in_g", t("g").t, growthHtml(kid));

  /* 🏰 kingdoms */
  const us = (SC.home && SC.home.kingdom) || (snap && snap.kingdoms && snap.kingdoms[HOME]) || null;
  const them = K.kingdom || (snap && snap.kingdoms && snap.kingdoms[kid]) || null;
  if (us && them) {
    const L = t("k"), h = t("kH");
    const rows = Object.keys(L).filter((k) => us[k] != null || them[k] != null).map((k) => {
      const a = +us[k], b = +them[k], d = a && Number.isFinite(b) ? (b - a) / a * 100 : null;
      const good = k === "age_days" ? null : d == null ? null : d <= 0;   // they have less = good for us
      return `<tr><th>${esc(L[k])}</th><td>${big(a)}</td><td>${big(b)}</td><td class="${good == null ? "" : good ? "in-good" : "in-bad"}">${d == null ? "—" : (d > 0 ? "+" : "") + d.toFixed(0) + "%"}</td></tr>`; }).join("");
    out += det("in_k", t("kT"), `<div class="ak-tw"><table class="ak-t in-t"><thead><tr>${h.map((x) => `<th>${esc(fill(x, { a: HOME, b: kid }))}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
      <div class="muted" style="font-size:12px;margin-top:4px"><span class="in-good">■</span> ${esc(t("ahead"))} · <span class="in-bad">■</span> ${esc(t("behind"))}</div>`);
  }

  /* 📋 their players on the boards: each board's own score */
  const TP = boardPlayers(snap, kid, K.boards);
  const tl = ranked(TP);
  if (tl.length) {
    const cols = ["hero_equip", "gov_gear", "gov_charm", "master_power", "troop_power", "single_hero", "pet_power"];
    const drow = (p) => `<tr><td><bdi data-card="${esc(p.id)}">${esc(p.name)}</bdi> <span class="muted">[${esc(p.al)}]</span></td>${cols.map((c) => `<td>${M(p.b[c])}${p.rank[c] ? `<small class="muted"> #${p.rank[c]}</small>` : ""}</td>`).join("")}</tr>`;
    out += det("in_d", t("dT"), `<div class="muted" style="font-size:12px;margin-bottom:4px">${esc(t("dNote"))}</div><div class="ak-tw"><table class="ak-t in-t"><thead><tr>${t("dH").map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${tl.slice(0, 20).map(drow).join("")}</tbody></table></div>`);
  }

  /* 🦸 heroes, 📍 castles: the players' own records (Scout file + snapshot players of that kingdom) */
  const rec = {};
  for (const [id, x] of Object.entries((snap && snap.players) || {})) { const pl = x && x.player; if (pl && +pl.kid === kid) rec[id] = { name: pl.nick_name, al: (pl.alliance && pl.alliance.abbr) || "", player: pl, heroes: x.heroes }; }
  for (const p of K.players || []) if (p.raw && p.raw.player) rec[String(p.id)] = { name: p.name, al: p.alliance || "", player: p.raw.player, heroes: p.raw.heroes };
  const order = (id) => { const i = tl.findIndex((p) => p.id === id); return i < 0 ? 999 : i; };
  const recs = Object.entries(rec).sort((a, b) => order(a[0]) - order(b[0]) || ((b[1].player.power || 0) - (a[1].player.power || 0)));
  const withH = recs.filter(([, r]) => Array.isArray(r.heroes) && r.heroes.length);
  if (withH.length) {
    const cnt = {}; withH.slice(0, 20).forEach(([, r]) => r.heroes.forEach((h) => { const k = hid(h.name); if (k) cnt[k] = (cnt[k] || 0) + 1; }));
    const common = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const pic = (h) => { const k = hid(h.name), src = HAVE.has(k) ? `figures/heroes/hero_${k}.webp` : (h.icon || ""); return src ? `<img src="${esc(src)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : `<span class="in-noimg"></span>`; };
    const chip = (h) => `<span class="in-h">${pic(h)}<b><bdi>${esc(hname(h.name))}</bdi></b><small>Lv${h.level ?? "?"} · ★${h.stars ?? h.star ?? "?"}${h.exclusive_gear_level ? ` · ⚙️${h.exclusive_gear_level}` : ""}</small></span>`;
    out += det("in_h", t("hT"), `<div class="muted" style="font-size:12px;margin-bottom:6px">${esc(t("hNote"))}</div>
      <div class="in-common"><b>${esc(t("hCommon"))}</b> ${common.map(([k, n]) => `<span class="in-tag">${esc(lang === "zh" && HZH[k] ? HZH[k] : k)} ×${n}</span>`).join(" ")}</div>
      ${withH.slice(0, 15).map(([id, r]) => `<div class="in-hrow"><div class="in-hname"><bdi data-card="${esc(id)}">${esc(r.name)}</bdi> <span class="muted">[${esc(r.al)}]</span></div>
        <div class="in-hs">${[...r.heroes].sort((a, b) => (a.position ?? 9) - (b.position ?? 9)).map(chip).join("")}</div></div>`).join("")}`);
  } else if (fresh) out += det("in_h", t("hT"), `<div class="muted">${esc(t("hNone"))}</div>`);

  /* 🛡️ alliances */
  const al = (K.alliances || []).filter((a) => a && a.tag);
  if (al.length) {
    const r4 = (a) => (a.members || []).filter((m) => m[4] >= 4).sort((x, y) => y[4] - x[4]).map((m) => `${m[1]}${m[4] >= 5 ? " (R5)" : ""}`);
    out += det("in_a", t("aT"), `<div class="ak-tw"><table class="ak-t in-t"><thead><tr>${t("aH").map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>
      ${al.map((a) => `<tr><td><b>${esc(a.tag)}</b>${a.name ? `<br><small class="muted"><bdi>${esc(a.name)}</bdi></small>` : ""}</td><td>${big(a.power)}</td><td>${a.count ?? "—"}</td><td>${a.tcMax ?? "—"} / ${a.tcAvg ?? "—"}</td></tr>`).join("")}</tbody></table></div>
      ${al.filter((a) => r4(a).length).map((a) => `<div class="in-lead"><b>${esc(a.tag)}</b> ${esc(t("aLead"))} <span><bdi>${esc(r4(a).join(", "))}</bdi></span></div>`).join("")}`);
  }

  /* 📍 castles and shields */
  const pos = recs.filter(([, r]) => r.player.x != null && r.player.y != null);
  if (pos.length) {
    const now = Date.now(), sh = (v) => { if (!v) return t("noShield"); const ms = v < 1e12 ? v * 1000 : v; return ms > now ? "🛡️ " + when(ms) : t("noShield"); };
    out += det("in_p", t("pT"), `<div class="muted" style="font-size:12px;margin-bottom:4px">${esc(t("pNote"))}</div><div class="ak-tw"><table class="ak-t in-t"><thead><tr>${t("pH").map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>
      ${pos.slice(0, 40).map(([id, r]) => `<tr><td><bdi data-card="${esc(id)}">${esc(r.name)}</bdi> <span class="muted">[${esc(r.al)}]</span></td><td>${r.player.x}:${r.player.y}</td><td>${sh(r.player.shield_endtime)}</td></tr>`).join("")}</tbody></table></div>`);
  }
  return out;
}
function bind(rerender) {
  window.KvkIntel.rerender = rerender;
  document.querySelectorAll("[data-inkid]").forEach((b) => b.onclick = () => { pick = b.dataset.inkid; try { localStorage.setItem("nxs-intel-kid", pick); } catch (e) {} rerender(); });
  document.querySelectorAll("details.in-sec").forEach((d) => d.ontoggle = () => { if (d.open) OPEN.add(d.id); else OPEN.delete(d.id); });
}
/* 🔭 Scout fetched something new → read the file again next time */
function reset() { SC = null; grFor = 0; }
window.KvkIntel = { html, bind, reset, rerender: null, HZH };
})();
