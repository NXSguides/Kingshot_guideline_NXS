/* NXS officer page — 🧾 Battle data (registers OFFICER_PAGES.attack; own tab, nobody by default, admins always).
   2026-12-09 (Sherry): only what the data source gives — nothing we work out ourselves. The "Strength" number (Governor gear + Hero equip +
   Master power), its estimate from Power, the 📊 Strength ranking, ⚖️ Super compare, the tiers / "A ≈ B > C" line and the mixed
   us-and-them Swordland ranking were all deleted. What is left is ONE kind of table: one row per player, every column a number as fetched,
   tap a column to sort by it, tap a name for the member card (heroes, hero gear, Governor Gear pieces, troop tiers, results).
   - 👑 KvK / 🏰 Our kingdom: everyone on the kingdom boards (top 100 of each board; "—" = not in that board's top 100). Boards come from the
     newest daily snapshot (data/mp-history/), the 🔭 Scout file and, in KvK week, the ⚡ live boards — the newest wins.
   - 🗓️ KvK matchup (first card of 👑 KvK): season, opponent, each preparation day's score and any kingdom's opponent, from data/scores-x7k2p9.json.
   - 🗡️ Swordland: the opposing alliance fetched on the spot through the Worker ({sspull}): every member's own record (Power, Town Center,
     kills, troop tiers, heroes, Governor Gear) plus their row on the kingdom boards. */
(function () {
const $ = (id) => document.getElementById(id);
const esc = OFFICER.util.esc;
const AI_URL = "https://nxs-ai.tapegirljoke.workers.dev", DISCORD_LS = "nxs-discord-v1";
const LOC = () => ({ zh: "zh-TW", pt: "pt-BR", ar: "ar-u-nu-latn", ko: "ko-KR" }[OFFICER.lang] || "en-GB");

const T = {
  en: { dlT: "⬇️ Download our members' battle data (JSON)", dlNo: "The roster is not loaded yet.", mT: "🗓️ KvK season {s}", mStage: "stage: {x}", mVs: "#{a} vs #{b}", mBye: "No opponent this season (bye).", mAuto: "The opponent joins 🔭 Scout's daily list by itself.", mDay: "Day", mTot: "Total", mSt: "Status", mFind: "Any kingdom number → who it is matched with", mNo: "#{k} is not in this season's list.", mPairs: "{n} pairs this season · read {t}", mNone: "No KvK data yet.",
    title: "🧾 Battle data", intro: "The raw numbers of the players we have fetched — our kingdom, the KvK opponent (🔭) and a Swordland opponent (🗡️). Nothing here is worked out by us.",
    rawT: "📋 Players on the kingdom boards", rawNote: "One row per player, each column is that board's own score. — = not in that board's top 100. Our own members have their numbers on every part, top 100 or not. Tap a column to sort by it; tap a name for the full record.",
    bData: "Boards from {d} · kingdom {k}", kvL: "⚡ KvK week: updated every 2 h · fetched {t} · source data from {c} · {x}", kvNew: "changed since the last fetch", kvSame: "same as the last fetch",
    bNoData: "No boards yet (saved once a day).", bFind: "Search a player or an alliance tag…", only: "Only NXS", none: "No match.", more: "Show all {n}", nm: "Name",
    ssT: "🗡️ Swordland — the opposing alliance", ssIntro: "Fetch the opposing alliance at the start of the battle: every member's own numbers, as fetched.",
    ssOpp: "Opponent alliance", ssKid: "Kingdom", ssTag: "Alliance tag", ssGo: "🔄 Fetch", ssBusy: "Fetching… (up to a minute)", ssLogin: "Log in with Discord first (top of the page).",
    ssErrNF: "Alliance not found — check the kingdom number and the tag.", ssErr: "Couldn't fetch ({e}).", ssGot: "[{tag}] {name} · #{kid} · {n} members · fetched {t}", ssPart: "{n} members' own records could not be read this time — fetch again in a minute.",
    svT: "Saved opponents (on this device — kept until you delete them)", svOpen: "Open", svDel: "🗑 Delete", svAsk: "Delete the saved data of [{tag}] #{kid}?",
    c: { power: "Power", tc: "TC", kills: "Kills", troops: "Troops (inf · cav · arc)", heroes: "Heroes", personal_power: "Power", troop_power: "Troop power", gov_gear: "Governor Gear", hero_equip: "Hero Gear", gov_charm: "Governor Charms", master_power: "Masters", pet_power: "Pets", research_power: "Research", single_hero: "Single hero", hero_total: "Hero total", building_power: "Buildings", hero_no_equip: "Heroes (without gear)", island_prosperity: "Island Prosperity", migrant_score: "Migrant Score", mystic_trial: "Mystic Trial", town_center: "Town Center", rebel_conquest: "Rebel Conquest", coliseum: "Coliseum", forest_of_life: "Forest of Life", crystal_cave: "Crystal Cave", knowledge_nexus: "Knowledge Nexus", molten_fort: "Molten Fort", radiant_spire: "Radiant Spire" } },
  zh: { dlT: "⬇️ 下載我們成員的作戰資料（JSON）", dlNo: "名冊還沒載入。", mT: "🗓️ KvK 第 {s} 季", mStage: "階段：{x}", mVs: "#{a} 對 #{b}", mBye: "這一季沒有對手（輪空）。", mAuto: "對手會自己加進 🔭 偵察的每天更新名單。", mDay: "天", mTot: "總分", mSt: "狀態", mFind: "輸入任何王國編號 → 它對上誰", mNo: "#{k} 不在這一季的名單裡。", mPairs: "這一季共 {n} 組 · {t} 讀取", mNone: "還沒有 KvK 資料。",
    title: "🧾 作戰資料", intro: "我們抓到的玩家原始數字——我們王國、KvK 對手（🔭）、聖劍對手（🗡️）。這裡沒有任何我們自己算的東西。",
    rawT: "📋 王國排行榜上的玩家", rawNote: "一人一列，每一欄是那個排行榜自己的分數。— = 不在那個榜的前 100 名。我們自己的成員不管有沒有進前 100，各項都有數字。點欄位就照那一欄排；點名字看完整資料。",
    bData: "排行榜日期 {d} · 王國 {k}", kvL: "⚡ KvK 週：每 2 小時更新 · 抓取 {t} · 來源資料時間 {c} · {x}", kvNew: "跟上一次比有變", kvSame: "跟上一次一樣",
    bNoData: "還沒有排行榜資料（每天存一份）。", bFind: "搜尋玩家或聯盟縮寫…", only: "只看 NXS", none: "找不到。", more: "顯示全部 {n} 人", nm: "名字",
    ssT: "🗡️ 聖劍爭奪——對手聯盟", ssIntro: "一開場先抓對手聯盟：每個成員自己的數字，抓到什麼就顯示什麼。",
    ssOpp: "對手聯盟", ssKid: "王國", ssTag: "聯盟縮寫", ssGo: "🔄 抓取", ssBusy: "抓取中…（最多一分鐘）", ssLogin: "請先用 Discord 登入（頁面最上面）。",
    ssErrNF: "找不到這個聯盟——檢查王國編號跟縮寫。", ssErr: "抓不到（{e}）。", ssGot: "[{tag}] {name} · #{kid} · {n} 人 · {t} 抓取", ssPart: "這次有 {n} 人的個人資料沒讀到——一分鐘後再抓一次。",
    svT: "已存的對手（存在這台裝置，刪掉之前都會留著）", svOpen: "打開", svDel: "🗑 刪除", svAsk: "刪除 [{tag}] #{kid} 存的資料？",
    c: { power: "戰力", tc: "主城", kills: "擊殺", troops: "兵種（步・騎・弓）", heroes: "英雄", personal_power: "戰力", troop_power: "部隊實力", gov_gear: "領主裝備", hero_equip: "英雄裝備", gov_charm: "領主寶石", master_power: "大師", pet_power: "寵物", research_power: "研究", single_hero: "單一英雄", hero_total: "英雄總和", building_power: "建築戰力", hero_no_equip: "英雄（不含裝備）", island_prosperity: "島嶼繁榮度", migrant_score: "遷城分數", mystic_trial: "秘境試煉", town_center: "城鎮中心", rebel_conquest: "叛軍討伐", coliseum: "角鬥賽場", forest_of_life: "生命森林", crystal_cave: "水晶礦洞", knowledge_nexus: "知識樞紐", molten_fort: "熔岩要塞", radiant_spire: "輝光尖塔" } },
  pt: { dlT: "⬇️ Baixar os dados de batalha dos membros (JSON)", dlNo: "A lista ainda não carregou.", mT: "🗓️ KvK temporada {s}", mStage: "fase: {x}", mVs: "#{a} contra #{b}", mBye: "Sem adversário nesta temporada (folga).", mAuto: "O adversário entra sozinho na lista diária do 🔭 Espiar.", mDay: "Dia", mTot: "Total", mSt: "Estado", mFind: "Qualquer número de reino → contra quem ele joga", mNo: "#{k} não está na lista desta temporada.", mPairs: "{n} pares nesta temporada · lido {t}", mNone: "Ainda sem dados de KvK.",
    title: "🧾 Dados de batalha", intro: "Os números brutos dos jogadores que buscamos — nosso reino, o adversário do KvK (🔭) e um adversário da Swordland (🗡️). Nada aqui é calculado por nós.",
    rawT: "📋 Jogadores nos rankings do reino", rawNote: "Uma linha por jogador, cada coluna é a pontuação daquele ranking. — = fora do top 100 daquele ranking. Os nossos membros têm os números de cada parte, no top 100 ou não. Toque numa coluna para ordenar; toque num nome para o registro completo.",
    bData: "Rankings de {d} · reino {k}", kvL: "⚡ Semana de KvK: atualiza a cada 2 h · buscado {t} · dados da fonte de {c} · {x}", kvNew: "mudou desde a última busca", kvSame: "igual à última busca",
    bNoData: "Ainda sem rankings (salvos uma vez por dia).", bFind: "Procurar jogador ou tag de aliança…", only: "Só NXS", none: "Nada encontrado.", more: "Mostrar todos os {n}", nm: "Nome",
    ssT: "🗡️ Swordland — a aliança adversária", ssIntro: "Busque a aliança adversária no início da batalha: os números de cada membro, como vieram.",
    ssOpp: "Aliança adversária", ssKid: "Reino", ssTag: "Tag da aliança", ssGo: "🔄 Buscar", ssBusy: "Buscando… (até um minuto)", ssLogin: "Entre com o Discord primeiro (topo da página).",
    ssErrNF: "Aliança não encontrada — confira o número do reino e a tag.", ssErr: "Não deu para buscar ({e}).", ssGot: "[{tag}] {name} · #{kid} · {n} membros · buscado {t}", ssPart: "Os registros de {n} membros não foram lidos desta vez — busque de novo em um minuto.",
    svT: "Adversários salvos (neste aparelho — ficam até você apagar)", svOpen: "Abrir", svDel: "🗑 Apagar", svAsk: "Apagar os dados salvos de [{tag}] #{kid}?",
    c: { power: "Poder", tc: "TC", kills: "Abates", troops: "Tropas (inf · cav · arq)", heroes: "Heróis", personal_power: "Poder", troop_power: "Poder das tropas", gov_gear: "Equipamento do Chefe", hero_equip: "Equipamento do Herói", gov_charm: "Amuleto do Governador", master_power: "Mestres", pet_power: "Mascotes", research_power: "Pesquisa", single_hero: "Herói único", hero_total: "Total de heróis", building_power: "Construções", hero_no_equip: "Heróis sem equipamento", island_prosperity: "Prosperidade da ilha", migrant_score: "Pontuação de Migração", mystic_trial: "Prova Mística", town_center: "Centro da Cidade", rebel_conquest: "Conquista Rebelde", coliseum: "Coliseu", forest_of_life: "Floresta da Vida", crystal_cave: "Caverna de Cristal", knowledge_nexus: "Nexo do Conhecimento", molten_fort: "Forte Derretido", radiant_spire: "Pináculo Radiante" } },
  ar: { dlT: "⬇️ تنزيل بيانات المعركة لأعضائنا (JSON)", dlNo: "لم يتم تحميل القائمة بعد.", mT: "🗓️ KvK الموسم {s}", mStage: "المرحلة: {x}", mVs: "‎#{a} ضد ‎#{b}", mBye: "لا خصم هذا الموسم (إعفاء).", mAuto: "ينضم الخصم تلقائيًا إلى قائمة التحديث اليومي في 🔭 الاستطلاع.", mDay: "اليوم", mTot: "المجموع", mSt: "الحالة", mFind: "أي رقم مملكة ← من تواجه", mNo: "‎#{k} ليست في قائمة هذا الموسم.", mPairs: "{n} زوجًا هذا الموسم · قُرئ {t}", mNone: "لا توجد بيانات KvK بعد.",
    title: "🧾 بيانات المعركة", intro: "الأرقام الخام للاعبين الذين جلبناهم — مملكتنا، خصم KvK (🔭) وخصم Swordland (🗡️). لا شيء هنا من حسابنا.",
    rawT: "📋 اللاعبون في لوحات المملكة", rawNote: "صف لكل لاعب، وكل عمود هو نتيجة تلك اللوحة نفسها. — = ليس ضمن أفضل 100 في تلك اللوحة. أعضاؤنا لهم أرقام كل جزء سواء كانوا ضمن أفضل 100 أم لا. اضغط عمودًا للترتيب به؛ اضغط اسمًا للسجل الكامل.",
    bData: "لوحات {d} · المملكة {k}", kvL: "⚡ أسبوع KvK: تحديث كل ساعتين · جُلب {t} · بيانات المصدر من {c} · {x}", kvNew: "تغيّر منذ آخر جلب", kvSame: "مثل آخر جلب",
    bNoData: "لا توجد لوحات بعد (تُحفظ مرة يوميًا).", bFind: "ابحث عن لاعب أو وسم تحالف…", only: "NXS فقط", none: "لا نتائج.", more: "عرض الكل ({n})", nm: "الاسم",
    ssT: "🗡️ Swordland — تحالف الخصم", ssIntro: "اجلب تحالف الخصم في بداية المعركة: أرقام كل عضو كما وردت.",
    ssOpp: "تحالف الخصم", ssKid: "المملكة", ssTag: "وسم التحالف", ssGo: "🔄 جلب", ssBusy: "جارٍ الجلب… (حتى دقيقة)", ssLogin: "سجّل الدخول بـ Discord أولًا (أعلى الصفحة).",
    ssErrNF: "لم يُعثر على التحالف — تحقّق من رقم المملكة والوسم.", ssErr: "تعذّر الجلب ({e}).", ssGot: "[{tag}] {name} · ‎#{kid} · {n} عضو · جُلب {t}", ssPart: "تعذّرت قراءة سجلات {n} عضو هذه المرة — اجلب مجددًا بعد دقيقة.",
    svT: "الخصوم المحفوظون (على هذا الجهاز — يبقون حتى تحذفهم)", svOpen: "فتح", svDel: "🗑 حذف", svAsk: "حذف البيانات المحفوظة لـ [{tag}] ‎#{kid}؟",
    c: { power: "القوة", tc: "TC", kills: "القتلى", troops: "القوات (مشاة · فرسان · رماة)", heroes: "الأبطال", personal_power: "القوة", troop_power: "قوة القوات", gov_gear: "عتاد الحاكم", hero_equip: "عتاد البطل", gov_charm: "تميمة الحاكم", master_power: "المعلّمون", pet_power: "الحيوانات الأليفة", research_power: "البحث", single_hero: "بطل واحد", hero_total: "مجموع الأبطال", building_power: "المباني", hero_no_equip: "الأبطال بلا عتاد", island_prosperity: "ازدهار الجزيرة", migrant_score: "نقاط الهجرة", mystic_trial: "الاختبارات الغامضة", town_center: "مركز البلدة", rebel_conquest: "غزو المتمردين", coliseum: "الكولوسيوم", forest_of_life: "غابة الحياة", crystal_cave: "كهف الكريستال", knowledge_nexus: "مركز المعرفة", molten_fort: "الحصن المصهور", radiant_spire: "برج الإشعاع" } },
  ko: { dlT: "⬇️ 우리 멤버 전투 데이터 받기 (JSON)", dlNo: "명단이 아직 안 불러와졌어요.", mT: "🗓️ KvK 시즌 {s}", mStage: "단계: {x}", mVs: "#{a} 대 #{b}", mBye: "이번 시즌은 상대가 없어요 (부전승).", mAuto: "상대는 🔭 정찰의 매일 업데이트 목록에 자동으로 들어가요.", mDay: "일차", mTot: "합계", mSt: "상태", mFind: "왕국 번호 입력 → 그 왕국의 상대", mNo: "#{k}은(는) 이번 시즌 목록에 없어요.", mPairs: "이번 시즌 {n}쌍 · {t} 읽음", mNone: "아직 KvK 데이터가 없어요.",
    title: "🧾 전투 데이터", intro: "우리가 가져온 플레이어들의 원본 숫자 — 우리 왕국, KvK 상대 (🔭), 성검 상대 (🗡️). 여기에는 우리가 계산한 것이 없어요.",
    rawT: "📋 왕국 랭킹의 플레이어", rawNote: "한 사람당 한 줄, 각 열은 그 랭킹의 점수예요. — = 그 랭킹 100위 밖. 우리 멤버는 100위 안이든 밖이든 항목마다 숫자가 있어요. 열을 누르면 그 열로 정렬; 이름을 누르면 전체 기록.",
    bData: "랭킹 날짜 {d} · 왕국 {k}", kvL: "⚡ KvK 주간: 2시간마다 업데이트 · 가져옴 {t} · 원본 데이터 시각 {c} · {x}", kvNew: "지난번과 달라짐", kvSame: "지난번과 같음",
    bNoData: "아직 랭킹이 없어요 (하루 한 번 저장).", bFind: "플레이어 또는 연맹 태그 찾기…", only: "NXS만", none: "없음.", more: "전체 {n}명 보기", nm: "이름",
    ssT: "🗡️ 성검 쟁탈 — 상대 연맹", ssIntro: "전투 시작 때 상대 연맹을 가져오세요: 각 멤버의 숫자를 가져온 그대로 보여줘요.",
    ssOpp: "상대 연맹", ssKid: "왕국", ssTag: "연맹 태그", ssGo: "🔄 가져오기", ssBusy: "가져오는 중… (최대 1분)", ssLogin: "먼저 Discord로 로그인하세요 (페이지 맨 위).",
    ssErrNF: "연맹을 찾을 수 없어요 — 왕국 번호와 태그를 확인하세요.", ssErr: "가져오지 못했어요 ({e}).", ssGot: "[{tag}] {name} · #{kid} · {n}명 · {t}에 가져옴", ssPart: "이번에 {n}명의 개인 기록을 읽지 못했어요 — 1분 뒤 다시 가져오세요.",
    svT: "저장된 상대 (이 기기 — 지울 때까지 남아요)", svOpen: "열기", svDel: "🗑 삭제", svAsk: "[{tag}] #{kid} 저장 데이터를 지울까요?",
    c: { power: "전투력", tc: "TC", kills: "킬", troops: "병종 (보·기·궁)", heroes: "영웅", personal_power: "전투력", troop_power: "부대 전투력", gov_gear: "영주 장비", hero_equip: "영웅 장비", gov_charm: "영주 보석", master_power: "마스터", pet_power: "펫", research_power: "연구", single_hero: "단일 영웅", hero_total: "영웅 합계", building_power: "건물 전투력", hero_no_equip: "영웅 (장비 제외)", island_prosperity: "섬 번영도", migrant_score: "이주 점수", mystic_trial: "신비한 시련", town_center: "도시 센터", rebel_conquest: "반군 토벌", coliseum: "결투장", forest_of_life: "생명의 숲", crystal_cave: "수정 광산", knowledge_nexus: "지식의 전당", molten_fort: "용암 요새", radiant_spire: "빛나는 첨탑" } },
};
let lang = OFFICER.lang || "en";
const t = (k) => (T[lang] || T.en)[k] ?? T.en[k];
const fill = (s, v) => Object.entries(v || {}).reduce((x, [a, b]) => x.split("{" + a + "}").join(b), s);
const norm = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const num = (v) => v == null || v === "" ? "—" : Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(1) + "M" : Math.abs(v) >= 1e4 ? Math.round(v / 1e3) + "k" : String(Math.round(v));
const when = (x) => { const d = new Date(x); return isNaN(d) ? "?" : d.toLocaleString(LOC(), { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }); };

let SNAP = null, snapDay = null, findQ = "", SCB = null, LIVE = null;   // SCB = the 🔭 Scout file · LIVE = ⚡ KvK live boards (every 2 h in KvK week)
let PLAN = (() => { try { const p = JSON.parse(localStorage.getItem("nxs-attack-v2")); return p && typeof p === "object" ? p : {}; } catch (e) { return {}; } })();
PLAN.ss = Object.assign({ kid: "", tag: "" }, PLAN.ss || {});
const keep = () => { try { localStorage.setItem("nxs-attack-v2", JSON.stringify({ onlyNxs: PLAN.onlyNxs, ss: { kid: PLAN.ss.kid, tag: PLAN.ss.tag } })); } catch (e) {} };

/* players on the boards: gid → { id, name, al, kid, b: { board: score } } ; BNAME = the source's own name of each board (for boards we have no translation of) */
const FIRST = ["personal_power", "troop_power", "gov_gear", "hero_equip", "gov_charm", "master_power", "pet_power", "research_power", "single_hero", "hero_total", "kills"];
const SKIP = new Set(["alliance_power", "alliance_kills"]);
let PL = {}, BNAME = {};
let ROS = null, ROS2 = null;   // the two roster files (NXS, nxs), for the members' power by part
function buildPlayers() {
  PL = {}; BNAME = {}; if ((!SNAP || !SNAP.boards) && !SCB) return;
  const put = (kid, board, gid, name, al, score) => { if (gid == null || SKIP.has(board)) return; const id = String(gid); const p = PL[id] = PL[id] || { id, name, al: al || "", kid: +kid, b: {} }; p.b[board] = score; if (name) p.name = name; if (al) p.al = al; };
  for (const [key, bd] of Object.entries((SNAP && SNAP.boards) || {})) { const [kid, board] = key.split(":"); if (bd.name && !BNAME[board]) BNAME[board] = bd.name;
    for (const r of bd.rows || []) put(kid, board, r.governor_id, r.nick_name, r.alliance_abbr, r.score); }
  /* + the 🔭 Scout file's boards (fetched on the spot for the KvK opponent; the daily snapshot only has them from the next day) */
  for (const [kid, k] of Object.entries((SCB && SCB.kingdoms) || {})) for (const [board, rows] of Object.entries(k.boards || {})) {
    if (SNAP && SNAP.boards && SNAP.boards[`${kid}:${board}`] && !(Date.parse(k.asOf) > Date.parse(SNAP.made || snapDay || 0))) continue;   // the snapshot is newer
    for (const [, gid, name, al, score] of rows) put(kid, board, gid, name, al, score); }
  /* + our own members' power by part (roster files, raw.stats — the source's per-player stats since 2026-12-18): fills what a board does not list,
     so a member outside a board's top 100 has their numbers too. A board's own score stays when there is one. */
  const PART = { troop_power: "troop_power", research_power: "research_power", hero_gear_power: "hero_equip", hero_total_power: "hero_total", governor_gear_power: "gov_gear", governor_charm_power: "gov_charm", pet_power: "pet_power", master_power: "master_power", building_power: "building_power", hero_power: "hero_no_equip" };
  for (const [R, tag] of [[ROS, "NXS"], [ROS2, "nxs"]]) for (const m of (R && R.members) || []) { const st = m.raw && m.raw.stats, id = String(m.id), had = PL[id] ? { ...PL[id].b } : {};
    if (!st) continue;
    if (m.power != null && had.personal_power == null) put(2189, "personal_power", m.id, m.name, tag, m.power);
    for (const [k, b] of Object.entries(PART)) if (st[k] && st[k].value != null && had[b] == null) put(2189, b, m.id, m.name, tag, st[k].value); }
  /* + ⚡ KvK live boards: newer than the daily snapshot during KvK week → they win */
  if (LIVE && LIVE.kingdoms && Date.parse(LIVE.made) > Date.parse((SNAP && SNAP.made) || snapDay || 0))
    for (const [kid, k] of Object.entries(LIVE.kingdoms)) for (const [board, bd] of Object.entries(k.boards || {})) for (const [, gid, name, al, score] of bd.rows || []) put(kid, board, gid, name, al, score);
}
function liveLine() {
  if (!LIVE || !LIVE.made || Date.now() - Date.parse(LIVE.made) > 2 * 864e5) return "";
  const caps = []; for (const k of Object.values(LIVE.kingdoms || {})) for (const b of Object.values(k.boards || {})) if (b.captured_at) caps.push(Date.parse(b.captured_at));
  return `<div class="muted" style="font-size:12.5px;margin:-4px 0 8px">${esc(fill(t("kvL"), { t: when(LIVE.made), c: caps.length ? when(Math.max(...caps)) : "?", x: t(LIVE.changed ? "kvNew" : "kvSame") }))}</div>`;
}
const ours = (p) => /^nxs$/i.test(p.al || "");
/* troop tier and Truegold level of each type, both as fetched: "T10 TG5 · T10 TG5 · T10 TG4" */
const troopTxt = (m) => { const tr = OFFICER.troopsOf(m); if (!tr) return ""; const one = (x) => !x || x.tier == null ? "–" : "T" + x.tier + (x.truegold_level ? " TG" + x.truegold_level : ""); const a = [one(tr.infantry), one(tr.cavalry), one(tr.archer)]; return a.every((x) => x === "–") ? "" : a.join(" · "); };
const colName = (k) => t("c")[k] || BNAME[k] || k.replace(/_/g, " ");

/* 📋 the one table: rows = [{ id, name, sub, us, v: { col: number }, x: { col: text } }], cols = [key]; sorted by SORT[where] (largest first, "—" last) */
const SORT = { b: "personal_power", s: "power" }, ALL = { b: false, s: false };
function rawTable(where, rows, cols, limit) {
  const key = cols.includes(SORT[where]) ? SORT[where] : cols[0], val = (r) => r.v[key] == null ? -Infinity : +r.v[key];
  const list = [...rows].sort((a, b) => val(b) - val(a) || String(a.name).localeCompare(String(b.name)));
  const shown = ALL[where] || !limit ? list : list.slice(0, limit);
  return `<div class="ak-tw"><table class="ak-t ak-raw"><thead><tr><th>#</th><th>${esc(t("nm"))}</th>${cols.map((c) => `<th data-sort="${where}|${esc(c)}" class="ak-sh${c === key ? " on" : ""}">${esc(colName(c))}${c === key ? " ▾" : ""}</th>`).join("")}</tr></thead><tbody>
    ${shown.map((r, i) => `<tr class="${r.us ? "ak-us" : ""}"><td class="muted">${i + 1}</td><td class="ak-nm"><bdi data-card="${esc(r.id)}">${esc(r.name)}</bdi>${r.sub ? ` <span class="muted">${esc(r.sub)}</span>` : ""}</td>${cols.map((c) => `<td>${r.x && r.x[c] != null ? esc(r.x[c]) || "—" : num(r.v[c])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    ${shown.length < list.length ? `<button type="button" class="btn small" data-all="${where}" style="margin-top:8px">${esc(fill(t("more"), { n: list.length }))}</button>` : ""}`;
}
function boardsCard() {
  if (!SNAP && !Object.keys(PL).length) return `<h3 style="margin:0 0 4px">${esc(t("rawT"))}</h3><div class="muted">${esc(t("bNoData"))}</div>`;
  const PLS = Object.values(PL).filter((p) => AKT !== "home" || p.kid === 2189);   // 🏰 Our kingdom = #2189 only; 👑 KvK = every kingdom we have
  const kids = [...new Set(PLS.map((p) => p.kid))].sort().join(", "), q = norm(findQ);
  const have = new Set(); PLS.forEach((p) => Object.keys(p.b).forEach((b) => have.add(b)));
  const cols = [...FIRST.filter((b) => have.has(b)), ...[...have].filter((b) => !FIRST.includes(b)).sort()];
  const rows = PLS.filter((p) => (!PLAN.onlyNxs || ours(p)) && (!q || norm(p.name).includes(q) || norm(p.al) === q))
    .map((p) => ({ id: p.id, name: p.name, sub: `[${p.al}]${p.kid !== 2189 ? ` #${p.kid}` : ""}`, us: ours(p), v: p.b }));
  return `<h3 style="margin:0 0 4px">${esc(t("rawT"))}</h3><div class="muted" style="font-size:12.5px">${esc(t("rawNote"))}</div>
    <div class="muted" style="font-size:12.5px;margin:4px 0 8px">${esc(fill(t("bData"), { d: snapDay, k: kids }))}</div>${liveLine()}
    <div class="ak-bf"><input class="inp" id="ak_find" placeholder="${esc(t("bFind"))}" value="${esc(findQ)}"><button type="button" class="btn small${PLAN.onlyNxs ? " on" : ""}" id="ak_only">${esc(t("only"))}</button></div>
    ${rows.length ? rawTable("b", rows, cols, 50) : `<div class="muted">${esc(t("none"))}</div>`}`;
}

/* ---------- 🗓️ KvK matchup (2026-12-09): the season, who we are matched with, each preparation day's score, and any kingdom's opponent ---------- */
let SCORES = null, pairQ = "";
const pairOf = (k) => { const P = (SCORES && SCORES.kvk && SCORES.kvk.pairs) || [], n = +k; if (!n) return null; const p = P.find((x) => x[0] === n || x[1] === n); return p ? (p[0] === n ? p[1] : p[0]) : 0; };
const pairLine = () => { const n = +pairQ; if (!n) return ""; const o = pairOf(n); return o ? `<b>${esc(fill(t("mVs"), { a: n, b: o }))}</b>` : esc(fill(t("mNo"), { k: n })); };
function matchCard() {
  const K = SCORES && SCORES.kvk; if (!K) return `<h3 style="margin:0 0 4px">${esc(fill(t("mT"), { s: "" }))}</h3><div class="muted">${esc(t("mNone"))}</div>`;
  const sc = K.score, days = (sc && sc.days) || [];
  const tbl = !sc ? "" : `<div class="ak-tw"><table class="ak-t ak-raw"><thead><tr><th>${esc(t("mDay"))}</th><th>${esc(t("mSt"))}</th><th>#${esc(K.us)}</th><th>#${esc(K.them)}</th></tr></thead><tbody>
    ${days.map((d) => `<tr><td>${esc(d[0])}</td><td>${esc(d[1] || "")}</td><td>${num(d[2])}</td><td>${num(d[3])}</td></tr>`).join("")}
    <tr><td><b>${esc(t("mTot"))}</b></td><td></td><td><b>${num(sc.us)}</b></td><td><b>${num(sc.them)}</b></td></tr></tbody></table></div>`;
  return `<h3 style="margin:0 0 4px">${esc(fill(t("mT"), { s: K.season }))}${K.stage ? ` <span class="muted" style="font-size:12.5px;font-weight:400">· ${esc(fill(t("mStage"), { x: K.stage }))}</span>` : ""}</h3>
    <div style="margin:4px 0 8px">${K.bye || !K.them ? esc(t("mBye")) : `<b>${esc(fill(t("mVs"), { a: K.us, b: K.them }))}</b> <span class="muted" style="font-size:12.5px">· ${esc(t("mAuto"))}</span>`}</div>${tbl}
    ${(K.pairs || []).length ? `<div class="ak-bf" style="margin-top:10px"><input class="inp" type="number" id="ak_pairq" placeholder="${esc(t("mFind"))}" value="${esc(pairQ)}" style="max-width:none"></div><div id="ak_pairr" style="margin:-2px 0 6px">${pairLine()}</div>
      <div class="muted" style="font-size:12px">${esc(fill(t("mPairs"), { n: K.pairs.length, t: when(SCORES.updated) }))}</div>` : ""}`;
}

/* ---------- 🗡️ Swordland: the opposing alliance, as fetched ---------- */
OFFICER.whoLoaded.attack = OFFICER.who();
let SSD = null, ssMsg = "", ssBusy = false;
/* 💾 fetched opponents stay on this device until deleted (Sherry 2026-11-02). Full records are big, so only the 5 newest are kept. */
const SV_LS = "nxs-ss-saved", svKey = (d) => `${+d.kid}:${String(d.tag || "").toLowerCase()}`;
let SAVED = {}; try { SAVED = JSON.parse(localStorage.getItem(SV_LS)) || {}; } catch (e) { SAVED = {}; }
const svWrite = () => { const ks = Object.keys(SAVED).sort((a, b) => Date.parse(SAVED[b].fetched || 0) - Date.parse(SAVED[a].fetched || 0)); ks.slice(5).forEach((k) => delete SAVED[k]);
  for (let n = ks.length; n >= 0; n--) { try { localStorage.setItem(SV_LS, JSON.stringify(SAVED)); return; } catch (e) { const last = Object.keys(SAVED).sort((a, b) => Date.parse(SAVED[a].fetched || 0) - Date.parse(SAVED[b].fetched || 0))[0]; if (!last || (SSD && svKey(SSD) === last && Object.keys(SAVED).length === 1)) return; delete SAVED[last]; } } };   // device storage full → drop the oldest and try again
const ssSave = () => { if (SSD) SAVED[svKey(SSD)] = SSD; svWrite(); };
SSD = SAVED[svKey({ kid: PLAN.ss.kid, tag: PLAN.ss.tag })] || Object.values(SAVED).sort((a, b) => Date.parse(b.fetched || 0) - Date.parse(a.fetched || 0))[0] || null;
async function ssFetch(force) {
  const kid = +PLAN.ss.kid, tag = String(PLAN.ss.tag || "").trim(); if (!kid || !tag) return;
  const ab = OFFICER.authBody(); if (!ab.token) { ssMsg = t("ssLogin"); render(); return; }
  ssBusy = true; ssMsg = ""; render();
  try { const r = await fetch(AI_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sspull: 1, token: ab.token, kid, tag, force: force ? 1 : 0 }) });
    const j = await r.json().catch(() => ({ error: "net" }));
    if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
    if (j.ok && j.ss) { SSD = j.ss; ssSave(); }
    else ssMsg = j.error === "not_found" ? t("ssErrNF") : j.error === "forbidden" ? t("ssLogin") : fill(t("ssErr"), { e: j.error || r.status });
  } catch (e) { ssMsg = fill(t("ssErr"), { e: "net" }); }
  ssBusy = false; render();
}
function savedBox() {
  const L = Object.entries(SAVED).sort((a, b) => Date.parse(b[1].fetched || 0) - Date.parse(a[1].fetched || 0)); if (!L.length) return "";
  const cur = SSD ? svKey(SSD) : "";
  return `<div class="ak-saved"><div class="muted" style="font-size:12.5px;margin:8px 0 4px">💾 ${esc(t("svT"))}</div>${L.map(([k, d]) => `<div class="ak-sv${k === cur ? " on" : ""}">
    <span><b>[${esc(d.tag)}]</b> <bdi>${esc(d.name || "")}</bdi> · #${esc(d.kid)} · ${(d.members || []).length} · <span class="muted">${esc(when(d.fetched))}</span></span>
    ${k === cur ? "" : `<button class="btn small" data-svo="${esc(k)}">${esc(t("svOpen"))}</button>`}<button class="btn small" data-svd="${esc(k)}">${esc(t("svDel"))}</button></div>`).join("")}</div>`;
}
function ssCard() {
  const S = PLAN.ss, M = (SSD && SSD.members) || [];
  const have = new Set(); M.forEach((m) => Object.keys(m.b || {}).forEach((b) => have.add(b))); (SSD && SSD.bn) && Object.entries(SSD.bn).forEach(([k, v]) => { if (!BNAME[k]) BNAME[k] = v; });
  const anyRaw = M.some((m) => m.raw), bcols = [...FIRST.filter((b) => have.has(b) && b !== "personal_power" && b !== "kills"), ...[...have].filter((b) => !FIRST.includes(b)).sort()];
  const cols = ["power", "tc", "kills", ...(anyRaw ? ["troops", "heroes"] : []), ...bcols];
  const rows = M.map((m) => ({ id: m.id, name: m.name, sub: m.rank || "", v: { ...(m.b || {}), power: m.power, tc: m.tc, kills: m.kills, troops: m.raw ? OFFICER.troopNum(m) : null, heroes: m.raw && Array.isArray(m.raw.heroes) ? m.raw.heroes.reduce((s, h) => s + (+(h.stars ?? h.star) || 0), 0) : null },
    x: { troops: m.raw ? troopTxt(m) : "", heroes: m.raw ? OFFICER.heroText(m) : "" } }));
  const miss = SSD && SSD.full ? M.filter((m) => !m.raw).length : 0;
  const got = !SSD ? "" : `<div class="muted" style="font-size:12.5px;margin:6px 0">${esc(fill(t("ssGot"), { tag: SSD.tag, name: SSD.name, kid: SSD.kid, n: M.length, t: when(SSD.fetched) }))}</div>${miss ? `<div class="mv-warn" style="font-size:12.5px;margin:6px 0">${esc(fill(t("ssPart"), { n: miss }))}</div>` : ""}`;
  return `<h3 style="margin:0 0 4px">${esc(t("ssT"))}</h3><div class="muted" style="font-size:12.5px">${esc(t("ssIntro"))}</div>
    <div class="ak-box"><b>${esc(t("ssOpp"))}</b>
      <div class="ak-f"><span>${esc(t("ssKid"))}</span><input class="inp" type="number" id="ss_kid" value="${esc(S.kid)}" placeholder="2186"></div>
      <div class="ak-f"><span>${esc(t("ssTag"))}</span><input class="inp" id="ss_tag" value="${esc(S.tag)}" maxlength="8" placeholder="ABC"> <button class="btn small" id="ss_go"${ssBusy ? " disabled" : ""}>${esc(t(ssBusy ? "ssBusy" : "ssGo"))}</button></div>
      ${ssMsg ? `<div class="mv-warn" style="font-size:12.5px;margin-top:6px">${esc(ssMsg)}</div>` : ""}${got}${savedBox()}</div>
    ${M.length ? `<div class="ak-box"><div class="muted" style="font-size:12.5px;margin:0 0 6px">${esc(t("rawNote"))}</div>${rawTable("s", rows, cols, 0)}</div>` : ""}`;
}

/* ---------- three tabs: 👑 KvK (opponent intel + boards + 🔭 Scout) · 🏰 Our kingdom (boards of #2189) · 🗡️ Swordland (opposing alliance) ---------- */
const AKT_T = { en: ["👑 KvK", "🏰 Our kingdom", "🗡️ Swordland"], zh: ["👑 KvK", "🏰 我們王國", "🗡️ 聖劍爭奪"], pt: ["👑 KvK", "🏰 Nosso reino", "🗡️ Swordland"], ar: ["👑 KvK", "🏰 مملكتنا", "🗡️ Swordland"], ko: ["👑 KvK", "🏰 우리 왕국", "🗡️ 성검 쟁탈"] };
const AKT_KEYS = ["kvk", "home", "ss"];
let AKT = (() => { try { const v = localStorage.getItem("nxs-attack-tab"); return AKT_KEYS.includes(v) ? v : "kvk"; } catch (e) { return "kvk"; } })();
function aktBar() { const L = AKT_T[lang] || AKT_T.en; return `<div class="ak-tabs" id="ak_tabs">${AKT_KEYS.map((k, i) => `<button type="button" class="btn small${AKT === k ? " on" : ""}" data-akt="${k}">${esc(L[i])}</button>`).join("")}</div>`; }
function render() {
  const root = $("ak_root"); if (!root) return;
  /* each card on its own: one card failing on odd data must not blank the whole tab (2026-11-05) */
  const safe = (f) => { try { return f(); } catch (e) { console.warn("[battle]", e); return `<div class="muted">⚠️ ${esc(String((e && e.message) || e)).slice(0, 160)}</div>`; } };
  const body = AKT === "kvk" ? `<div class="card" id="ak_match">${safe(matchCard)}</div>` + (window.KvkIntel ? `<div class="card" id="ak_intel">${safe(() => KvkIntel.html(SNAP))}</div>` : "") + `<div class="card" id="ak_rawb">${safe(boardsCard)}</div>`
    : AKT === "home" ? `<div class="card" id="ak_rawb">${safe(boardsCard)}</div><div class="card"><button class="btn small" id="ak_dl">${esc(t("dlT"))}</button></div>`
    : `<div class="card" id="ak_al">${safe(ssCard)}</div>`;
  root.innerHTML = aktBar() + body;
  root.querySelectorAll("[data-akt]").forEach((b) => b.onclick = () => { AKT = b.dataset.akt; try { localStorage.setItem("nxs-attack-tab", AKT); } catch (e) {} render(); });
  const sc = $("pg-scout"); if (sc) sc.hidden = AKT !== "kvk";   // 🔭 Scout (other kingdoms) belongs to 👑 KvK
  safe(bind);
  if (window.KvkIntel) safe(() => KvkIntel.bind(render));
}
function bind() {
  const dl = $("ak_dl"); if (dl) dl.onclick = () => {   // our own roster as fetched (decrypted here), for the analysis chat
    const M = ((ROS && ROS.members) || []).filter((m) => m.raw); if (!M.length) { alert(t("dlNo")); return; }
    const out = { alliance: "NXS", kid: 2189, updated: ROS.updated || null, members: M.map((m) => ({ id: m.id, name: m.name, rank: m.rank, asOf: m.asOf || null, raw: m.raw })) };
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: "application/json" }));
    a.download = `nxs-battle-data-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
  const re = () => { keep(); render(); };
  const reB = () => { const c = $("ak_rawb"); if (c) { c.innerHTML = boardsCard(); bind(); } };
  const pq = $("ak_pairq"); if (pq) pq.oninput = () => { pairQ = pq.value; const r = $("ak_pairr"); if (r) r.innerHTML = pairLine(); };
  const o = $("ak_only"); if (o) o.onclick = () => { PLAN.onlyNxs = !PLAN.onlyNxs; keep(); reB(); };
  const f = $("ak_find"); if (f) f.oninput = () => { findQ = f.value; const pos = f.selectionStart; reB(); const g = $("ak_find"); g.focus(); try { g.setSelectionRange(pos, pos); } catch (e) {} };
  document.querySelectorAll("#ak_root [data-sort]").forEach((h) => h.onclick = () => { const [w, c] = h.dataset.sort.split("|"); SORT[w] = c; if (w === "b") reB(); else render(); });
  document.querySelectorAll("#ak_root [data-all]").forEach((b) => b.onclick = () => { ALL[b.dataset.all] = true; if (b.dataset.all === "b") reB(); else render(); });
  document.querySelectorAll("[data-svo]").forEach((b) => b.onclick = () => { const d = SAVED[b.dataset.svo]; if (!d) return; SSD = d; PLAN.ss.kid = String(d.kid); PLAN.ss.tag = d.tag; ssMsg = ""; re(); });
  document.querySelectorAll("[data-svd]").forEach((b) => b.onclick = () => { const k = b.dataset.svd, d = SAVED[k]; if (!d || !window.confirm(fill(t("svAsk"), { tag: d.tag, kid: d.kid }))) return;
    delete SAVED[k]; svWrite(); if (SSD && svKey(SSD) === k) SSD = null; re(); });
  const S = PLAN.ss, on = (id, fn) => { const e = $(id); if (e) e.onchange = fn; };
  on("ss_kid", (e) => { S.kid = String(Math.floor(+e.target.value || 0) || ""); keep(); });
  on("ss_tag", (e) => { S.tag = e.target.value.trim().slice(0, 8); keep(); });
  if ($("ss_go")) $("ss_go").onclick = () => { const k = $("ss_kid"), g = $("ss_tag"); S.kid = String(Math.floor(+k.value || 0) || ""); S.tag = g.value.trim().slice(0, 8); keep();
    ssFetch(SSD && +SSD.kid === +S.kid && String(SSD.tag).toLowerCase() === S.tag.toLowerCase()); };
}
async function loadSnap() {
  for (let i = 0; i < 8; i++) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    try { const x = await OfficerData.fetchJson(`data/mp-history/${d}-x7k2p9.json`); if (x && x.boards) { SNAP = x; snapDay = d; break; } } catch (e) {} }
  await loadScout();
}
async function loadScout() {
  try { SCB = await OfficerData.fetchJson("data/scout-x7k2p9.json"); } catch (e) { SCB = null; }
  try { LIVE = await OfficerData.fetchJson("data/kvk-live-x7k2p9.json"); } catch (e) { LIVE = null; }
  try { ROS = await OfficerData.fetchJson("data/roster-x7k2p9.json"); } catch (e) { ROS = null; }
  try { ROS2 = await OfficerData.fetchJson("data/n2-roster-x7k2p9.json"); } catch (e) { ROS2 = null; }
  try { SCORES = await OfficerData.fetchJson("data/scores-x7k2p9.json"); } catch (e) { SCORES = null; }   // 🗓️ KvK matchup, scores per day and the season's pairs (scripts/fetch-scores.js)
  try { buildPlayers(); } catch (e) { console.warn("[battle] players", e); }
}
function applyTexts() { if ($("ak_title")) { $("ak_title").textContent = t("title"); $("ak_intro").textContent = t("intro"); } }
async function init() {
  applyTexts();
  if (!(window.OfficerData && OfficerData.ready && OfficerData.ready())) { $("ak_root").innerHTML = `<div class="card muted">🔒</div>`; return; }
  $("ak_root").innerHTML = `<div class="card muted">⏳</div>`;
  try { await loadSnap(); } catch (e) { console.warn("[battle] load", e); }
  try { render(); } catch (e) { console.warn("[battle]", e); $("ak_root").innerHTML = `<div class="card muted">⚠️ ${esc(String((e && e.message) || e)).slice(0, 160)}</div>`; }
  if (OFFICER.ensure) OFFICER.ensure("scout");   // 🔭 Scout lives in this tab (its own module, js/officer/scout.js)
}
function setLang(l) { lang = l; applyTexts(); if ($("ak_root") && $("ak_root").innerHTML) render(); }
window.addEventListener("nxs-scout", async () => { await loadScout(); if ($("ak_root") && $("ak_root").innerHTML) render(); });   // 🔭 a fetch finished
/* 🪪 member card: a Swordland opponent's own record (as fetched); an older saved list has no record, so the card fills in from the other files */
OFFICER.cardFrom((id) => { const m = SSD && (SSD.members || []).find((x) => String(x.id) === String(id)); return m ? { id: m.id, name: m.name, power: m.power, tc: m.tc, kills: m.kills, rank: m.rank, alliance: SSD.tag, kid: SSD.kid, ...(m.raw ? { raw: m.raw } : {}) } : null; });
OFFICER_PAGES.attack = { init, applyTexts, setLang, onShow: () => { if (SNAP) render(); } };
})();
