/* NXS officer page — 🏰 Castle Battle groups (registers OFFICER_PAGES.cb; its own tab. Its own column on the 👥 table: every officer may look by default (Sherry 2026-12-20), ✏️ lets them change).
   Sherry 2026-12-20: sort everyone by TROOP LEVEL and split them into groups under chosen leaders, for our own kingdom's Castle Battle
   (one alliance at a time: NXS or nxs, as picked at the top) and for the KvK Castle Battle (the whole kingdom).
   · A person's group level = the HIGHEST of their three troop types (T1–T10, TG1–TG5), as fetched. Nothing is worked out: no strength, no rating.
   · Inside a level: infantry level first; then archers for an attack group, cavalry for a garrison group; then the third type.
   · People whose three types are the same are listed by name only; the others get the types that are lower written after the name.
   · A group = a leader + the levels it takes (in order) + how many. Groups fill from the top one down; what is left goes to the next group.
     A person can be put into a group, or taken out of the battle, by hand.
   Data: the two roster files (every member) and, for KvK, the 🔭 Scout file's kingdom #2189 (its top players by Migrant Score and by Power).
   Saved (encrypted) in data/castle-groups-x7k2p9.json: { v: 1, modes: { own: Plan (NXS), ownf: Plan (nxs), kvk: Plan }, by, at }, Plan = { groups: [{ id, name, leader, kind, take: [level…], cap, pins: [id…] }], out: [id…] }. */
(function () {
const $ = (id) => document.getElementById(id), esc = OFFICER.util.esc;
const FILE = "data/castle-groups-x7k2p9.json", OUR_KID = 2189, LS = "nxs-cb-v1";
const KINDS = ["inf", "cav", "arc"], SRC = { inf: "infantry", cav: "cavalry", arc: "archer" }, ICON = { inf: "🛡️", cav: "🐎", arc: "🏹" }, EN = { inf: "Inf", cav: "Cav", arc: "Arc" };
const T = {
  en: { pkQ: "Search a name…", pkNone: "No one found", vCards: "🗂️ Cards", vTable: "📊 Table", shT: "📊 Teams as a table", shHint: "Works like a spreadsheet: click a cell and type. Arrow keys, Tab and Enter move; drag or Shift+arrows select several cells; Ctrl+C / Ctrl+X / Ctrl+V copy, cut and paste — also to and from Excel or Google Sheets; Delete empties; Ctrl+Z undoes. A name we know is linked to that player (the troop level shows next to it); anything else stays as typed.", sec: "Section", team: "Team", ldrRow: "Leader", notes: "Guidelines (shown under the table)", autoTip: "Filled in automatically by troop level. Typing in this column makes the list yours.", freeTip: "Typed text: not one of the players on our lists.", restPick: "Click a cell first, then a name here to put that player into it.", title: "🏰 Castle Battle groups", intro: "Everyone sorted by troop level, and split into groups under the leaders you pick. The level is the highest of a player's three troop types, as fetched.",
    own: "Our kingdom's Castle Battle", kvk: "KvK Castle Battle", ownN: "{a} members: {n} players. Switch NXS | nxs at the top for the other alliance.", kvkN: "Our two alliances + UNI + the kingdom's top players from 🔭 Scout: {n} players.", noScout: "The 🔭 Scout file has no kingdom #2189 yet, so only our two alliances are listed.",
    byT: "📋 By troop level", atk: "⚔️ Attack", def: "🛡️ Garrison", atkTip: "Infantry first, then archers", defTip: "Infantry first, then cavalry", same: "all three the same", none: "No troop level fetched",
    grT: "👥 Groups", grNote: "Groups fill from the top one down: each takes the levels ticked, best sorted first, until it is full. Whoever is left goes to the next group. Tap a name to move that player by hand.",
    add: "➕ Add a group", gName: "Group name", leader: "Leader", noLeader: "— pick a leader —", takes: "Takes", cap: "How many", capPh: "no limit", del: "🗑", delSure: "Delete?", up: "▲", down: "▼",
    rest: "Not in a group", out: "🚫 Not coming", empty: "Nobody yet.", copy: "📋 Copy", copied: "Copied.", copyAll: "📋 Copy all groups",
    mvT: "Move {n} to:", mvAuto: "↩ back to automatic", mvOut: "🚫 not coming", mvX: "✕", pinned: "put here by hand",
    saving: "Saving…", saved: "Saved ✓", errAuth: "⚠️ Not saved: your login cannot save. Log in again.", errNet: "⚠️ Not saved: no connection. It is kept on this device and saved at the next change.", ro: "👁️ View only: you can look, not change.", locked: "🔒 Officer data is locked. Log in first.",
    planT: "📋 Plan", planN: "Plan {n}", planPh: "Name this plan", planNew: "＋ New plan", planDup: "⧉ Copy this plan", planDel: "🗑 Delete plan", tsv: "📊 Copy as a table (Google Sheets)", csv: "⬇️ CSV", hd: "Castle Battle groups", ldr: "leader", lv: { inf: "Infantry", cav: "Cavalry", arc: "Archers" } },
  zh: { pkQ: "搜尋名字…", pkNone: "找不到", vCards: "🗂️ 卡片", vTable: "📊 表格", shT: "📊 分隊表格", shHint: "跟試算表一樣用：點一格直接打字。方向鍵、Tab、Enter 移動；拖曳或 Shift+方向鍵選多格；Ctrl+C／Ctrl+X／Ctrl+V 複製、剪下、貼上，也可以跟 Excel 或 Google 試算表互相貼；Delete 清空；Ctrl+Z 復原。認得的名字會連到那位玩家（旁邊顯示兵種等級），其他的照你打的字留著。", sec: "區塊", team: "隊伍", ldrRow: "隊長", notes: "規則說明（顯示在表格下方）", autoTip: "照兵種等級自動填的。在這一欄打字後，這一欄就照你排的。", freeTip: "手打的文字：不是我們名單上的玩家。", restPick: "先點一格，再點這裡的名字，就會把那個人放進去。", title: "🏰 城堡戰分組", intro: "把大家照兵種等級排好，再分到你選的隊長底下。等級取每個人三個兵種裡最高的那個，照抓到的資料。",
    own: "我們王國的城堡戰", kvk: "KvK 城堡戰", ownN: "{a} 的成員：{n} 人。另一個聯盟用最上面的 NXS | nxs 切換。", kvkN: "我們兩個聯盟＋UNI＋🔭 偵察抓到的王國前段玩家：{n} 人。", noScout: "🔭 偵察檔裡還沒有 #2189 王國，所以只列我們兩個聯盟。",
    byT: "📋 照兵種等級", atk: "⚔️ 攻擊", def: "🛡️ 駐防", atkTip: "先看步兵，再看弓兵", defTip: "先看步兵，再看騎兵", same: "三種都一樣", none: "沒抓到兵種等級",
    grT: "👥 分組", grNote: "由上到下依序填：每組拿它勾的等級，排前面的先進，滿了為止；剩下的人給下一組。點名字可以手動把人移到別組。",
    add: "➕ 新增一組", gName: "組名", leader: "隊長", noLeader: "— 選隊長 —", takes: "收", cap: "人數", capPh: "不限", del: "🗑", delSure: "刪除？", up: "▲", down: "▼",
    rest: "還沒分組", out: "🚫 不參加", empty: "還沒有人。", copy: "📋 複製", copied: "已複製。", copyAll: "📋 複製全部分組",
    mvT: "把 {n} 移到：", mvAuto: "↩ 回到自動分配", mvOut: "🚫 不參加", mvX: "✕", pinned: "手動放的",
    saving: "儲存中…", saved: "已儲存 ✓", errAuth: "⚠️ 沒存到：你的登入不能儲存，請重新登入。", errNet: "⚠️ 沒存到：連不上。先留在這台裝置，下次改動時再存。", ro: "👁️ 只能看，不能改。", locked: "🔒 幹部資料還沒解鎖，請先登入。",
    planT: "📋 計畫", planN: "計畫 {n}", planPh: "幫這個計畫取名", planNew: "＋ 新計畫", planDup: "⧉ 複製這個計畫", planDel: "🗑 刪除計畫", tsv: "📊 複製成表格（Google 試算表）", csv: "⬇️ CSV", hd: "Castle Battle groups", ldr: "leader", lv: { inf: "步兵", cav: "騎兵", arc: "弓兵" } },
  pt: { pkQ: "Buscar um nome…", pkNone: "Ninguém encontrado", vCards: "🗂️ Cartões", vTable: "📊 Tabela", shT: "📊 Equipes em tabela", shHint: "Funciona como uma planilha: clique em uma célula e digite. Setas, Tab e Enter movem; arraste ou use Shift+setas para selecionar várias células; Ctrl+C / Ctrl+X / Ctrl+V copiam, recortam e colam — também de e para o Excel ou o Google Sheets; Delete limpa; Ctrl+Z desfaz. Um nome que conhecemos fica ligado ao jogador (o nível de tropa aparece ao lado); o resto fica como foi digitado.", sec: "Seção", team: "Equipe", ldrRow: "Líder", notes: "Orientações (aparecem abaixo da tabela)", autoTip: "Preenchido automaticamente pelo nível de tropa. Ao digitar nesta coluna, a lista passa a ser a sua.", freeTip: "Texto digitado: não é um jogador das nossas listas.", restPick: "Clique primeiro em uma célula e depois em um nome aqui para colocar o jogador nela.", title: "🏰 Grupos da Batalha do Castelo", intro: "Todos ordenados pelo nível das tropas e divididos em grupos sob os líderes escolhidos. O nível é o mais alto dos três tipos de tropa do jogador, como foi buscado.",
    own: "Batalha do Castelo do nosso reino", kvk: "Batalha do Castelo do KvK", ownN: "Membros de {a}: {n} jogadores. Troque NXS | nxs no topo para a outra aliança.", kvkN: "As nossas duas alianças + UNI + os melhores do reino no 🔭 Scout: {n} jogadores.", noScout: "O arquivo do 🔭 Scout ainda não tem o reino #2189, então só aparecem as nossas duas alianças.",
    byT: "📋 Por nível de tropa", atk: "⚔️ Ataque", def: "🛡️ Guarnição", atkTip: "Infantaria primeiro, depois arqueiros", defTip: "Infantaria primeiro, depois cavalaria", same: "os três iguais", none: "Nível de tropa não buscado",
    grT: "👥 Grupos", grNote: "Os grupos enchem de cima para baixo: cada um pega os níveis marcados, os primeiros da ordem antes, até encher. Quem sobra vai para o grupo seguinte. Toque num nome para mover o jogador à mão.",
    add: "➕ Adicionar grupo", gName: "Nome do grupo", leader: "Líder", noLeader: "— escolha um líder —", takes: "Recebe", cap: "Quantos", capPh: "sem limite", del: "🗑", delSure: "Apagar?", up: "▲", down: "▼",
    rest: "Sem grupo", out: "🚫 Não vem", empty: "Ninguém ainda.", copy: "📋 Copiar", copied: "Copiado.", copyAll: "📋 Copiar todos os grupos",
    mvT: "Mover {n} para:", mvAuto: "↩ voltar ao automático", mvOut: "🚫 não vem", mvX: "✕", pinned: "posto à mão",
    saving: "Salvando…", saved: "Salvo ✓", errAuth: "⚠️ Não salvo: o seu login não pode salvar. Entre de novo.", errNet: "⚠️ Não salvo: sem conexão. Fica neste aparelho e é salvo na próxima mudança.", ro: "👁️ Só leitura: você pode ver, não mudar.", locked: "🔒 Os dados dos oficiais estão bloqueados. Entre primeiro.",
    planT: "📋 Plano", planN: "Plano {n}", planPh: "Dê um nome ao plano", planNew: "＋ Novo plano", planDup: "⧉ Copiar este plano", planDel: "🗑 Apagar plano", tsv: "📊 Copiar como tabela (Google Sheets)", csv: "⬇️ CSV", hd: "Castle Battle groups", ldr: "leader", lv: { inf: "Infantaria", cav: "Cavalaria", arc: "Arqueiros" } },
  ar: { pkQ: "ابحث عن اسم…", pkNone: "لا أحد", vCards: "🗂️ بطاقات", vTable: "📊 جدول", shT: "📊 الفرق في جدول", shHint: "يعمل مثل جدول البيانات: اضغط خلية واكتب. الأسهم وTab وEnter للتنقل؛ اسحب أو استخدم Shift+الأسهم لتحديد عدة خلايا؛ Ctrl+C / Ctrl+X / Ctrl+V للنسخ والقص واللصق، ومن وإلى Excel أو Google Sheets أيضًا؛ Delete للمسح؛ Ctrl+Z للتراجع. الاسم الذي نعرفه يُربط باللاعب (ويظهر مستوى القوات بجانبه)، وأي شيء آخر يبقى كما كُتب.", sec: "القسم", team: "الفريق", ldrRow: "القائد", notes: "الإرشادات (تظهر تحت الجدول)", autoTip: "مُلئت تلقائيًا حسب مستوى القوات. الكتابة في هذا العمود تجعل القائمة كما ترتّبها أنت.", freeTip: "نص مكتوب: ليس لاعبًا في قوائمنا.", restPick: "اضغط خلية أولًا ثم اسمًا هنا لوضع اللاعب فيها.", title: "🏰 مجموعات معركة القلعة", intro: "الجميع مرتّبون حسب مستوى القوات ومقسّمون إلى مجموعات تحت القادة الذين تختارهم. المستوى هو الأعلى بين أنواع قوات اللاعب الثلاثة كما جُلب.",
    own: "معركة القلعة في مملكتنا", kvk: "معركة القلعة في KvK", ownN: "أعضاء {a}: {n} لاعبًا. بدّل NXS | nxs في الأعلى للتحالف الآخر.", kvkN: "تحالفانا + UNI + أفضل لاعبي المملكة من 🔭 الاستطلاع: {n} لاعبًا.", noScout: "ملف 🔭 الاستطلاع لا يحتوي المملكة #2189 بعد، لذلك يظهر تحالفانا فقط.",
    byT: "📋 حسب مستوى القوات", atk: "⚔️ هجوم", def: "🛡️ حامية", atkTip: "المشاة أولًا ثم الرماة", defTip: "المشاة أولًا ثم الفرسان", same: "الثلاثة متساوية", none: "لم يُجلب مستوى القوات",
    grT: "👥 المجموعات", grNote: "تُملأ المجموعات من الأعلى إلى الأسفل: كل مجموعة تأخذ المستويات المحددة، الأوائل في الترتيب أولًا، حتى تمتلئ. من يبقى يذهب إلى المجموعة التالية. اضغط اسمًا لنقل اللاعب يدويًا.",
    add: "➕ إضافة مجموعة", gName: "اسم المجموعة", leader: "القائد", noLeader: "— اختر قائدًا —", takes: "تأخذ", cap: "العدد", capPh: "بلا حد", del: "🗑", delSure: "حذف؟", up: "▲", down: "▼",
    rest: "بلا مجموعة", out: "🚫 لن يحضر", empty: "لا أحد بعد.", copy: "📋 نسخ", copied: "تم النسخ.", copyAll: "📋 نسخ كل المجموعات",
    mvT: "انقل {n} إلى:", mvAuto: "↩ عودة إلى التوزيع التلقائي", mvOut: "🚫 لن يحضر", mvX: "✕", pinned: "وُضع يدويًا",
    saving: "جارٍ الحفظ…", saved: "تم الحفظ ✓", errAuth: "⚠️ لم يُحفظ: تسجيل دخولك لا يسمح بالحفظ. سجّل الدخول مجددًا.", errNet: "⚠️ لم يُحفظ: لا اتصال. يبقى على هذا الجهاز ويُحفظ عند التغيير التالي.", ro: "👁️ للعرض فقط: يمكنك المشاهدة لا التعديل.", locked: "🔒 بيانات الضباط مقفلة. سجّل الدخول أولًا.",
    planT: "📋 الخطة", planN: "الخطة {n}", planPh: "سمِّ هذه الخطة", planNew: "＋ خطة جديدة", planDup: "⧉ نسخ هذه الخطة", planDel: "🗑 حذف الخطة", tsv: "📊 نسخ كجدول (Google Sheets)", csv: "⬇️ CSV", hd: "Castle Battle groups", ldr: "leader", lv: { inf: "المشاة", cav: "الفرسان", arc: "الرماة" } },
  ko: { pkQ: "이름 검색…", pkNone: "없음", vCards: "🗂️ 카드", vTable: "📊 표", shT: "📊 팀 표", shHint: "스프레드시트처럼 사용해요: 칸을 누르고 바로 입력. 방향키, Tab, Enter로 이동; 드래그하거나 Shift+방향키로 여러 칸 선택; Ctrl+C / Ctrl+X / Ctrl+V로 복사, 잘라내기, 붙여넣기 — Excel이나 Google 시트와도 주고받을 수 있어요; Delete로 지우기; Ctrl+Z로 되돌리기. 아는 이름은 그 플레이어와 연결되고(옆에 부대 레벨 표시), 나머지는 입력한 그대로 남아요.", sec: "구역", team: "팀", ldrRow: "리더", notes: "안내 (표 아래에 표시)", autoTip: "부대 레벨에 따라 자동으로 채워졌어요. 이 열에 입력하면 직접 정한 명단이 돼요.", freeTip: "입력한 글자: 우리 명단에 없는 플레이어.", restPick: "먼저 칸을 누른 뒤 여기 이름을 누르면 그 칸에 들어가요.", title: "🏰 성 전투 조 편성", intro: "모두를 부대 레벨로 정렬하고, 고른 리더 아래 조로 나눠요. 레벨은 세 병종 중 가장 높은 것을 가져온 그대로 써요.",
    own: "우리 왕국의 성 전투", kvk: "KvK 성 전투", ownN: "{a} 멤버: {n}명. 다른 연맹은 위의 NXS | nxs로 바꾸세요.", kvkN: "우리 두 연맹 + UNI + 🔭 정찰의 왕국 상위 플레이어: {n}명.", noScout: "🔭 정찰 파일에 #2189 왕국이 아직 없어서 우리 두 연맹만 보여요.",
    byT: "📋 부대 레벨별", atk: "⚔️ 공격", def: "🛡️ 주둔", atkTip: "보병 먼저, 그다음 궁병", defTip: "보병 먼저, 그다음 기병", same: "세 병종 동일", none: "부대 레벨을 못 가져옴",
    grT: "👥 조", grNote: "조는 위에서부터 채워요: 각 조가 체크한 레벨을 정렬 순서대로 받고, 다 차면 멈춰요. 남은 사람은 다음 조로 가요. 이름을 누르면 직접 옮길 수 있어요.",
    add: "➕ 조 추가", gName: "조 이름", leader: "리더", noLeader: "— 리더 선택 —", takes: "받는 레벨", cap: "인원", capPh: "제한 없음", del: "🗑", delSure: "삭제?", up: "▲", down: "▼",
    rest: "조 없음", out: "🚫 불참", empty: "아직 없어요.", copy: "📋 복사", copied: "복사했어요.", copyAll: "📋 모든 조 복사",
    mvT: "{n} 옮기기:", mvAuto: "↩ 자동 배정으로", mvOut: "🚫 불참", mvX: "✕", pinned: "직접 넣음",
    saving: "저장 중…", saved: "저장됨 ✓", errAuth: "⚠️ 저장 안 됨: 이 로그인으로는 저장할 수 없어요. 다시 로그인하세요.", errNet: "⚠️ 저장 안 됨: 연결이 없어요. 이 기기에 두었다가 다음 변경 때 저장해요.", ro: "👁️ 보기 전용: 볼 수만 있어요.", locked: "🔒 간부 데이터가 잠겨 있어요. 먼저 로그인하세요.",
    planT: "📋 계획", planN: "계획 {n}", planPh: "계획 이름", planNew: "＋ 새 계획", planDup: "⧉ 이 계획 복사", planDel: "🗑 계획 삭제", tsv: "📊 표로 복사 (Google 시트)", csv: "⬇️ CSV", hd: "Castle Battle groups", ldr: "leader", lv: { inf: "보병", cav: "기병", arc: "궁병" } },
};
let lang = OFFICER.lang || "en";
const t = (k) => (T[lang] && T[lang][k]) ?? T.en[k];
const b64u8 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
const u8b64 = (str) => { const u = new TextEncoder().encode(str); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };

let PEOPLE = { own: [], ownf: [], kvk: [] }, BY = new Map(), hasScout = false, loaded = false;
let D = { v: 1, modes: {} };
let mode = "own", view = "atk", sel = null, msg = "", saveT = null, dirty = false;
const canEdit = () => OFFICER.can("cb", "edit");
/* a group member or leader is a player id, or "~" + text typed in 📊 Table mode for someone who is not on our lists (another alliance's players) */
const W = (id) => !id ? null : id[0] === "~" ? { id, name: id.slice(1), al: "", power: 0, lv: { inf: 0, cav: 0, arc: 0 }, top: 0, free: true } : BY.get(id) || null;
/* "Our kingdom's Castle Battle" is ONE alliance's list — the one picked at the top (NXS | nxs), each with its own groups (Sherry 2026-12-20: "you mixed nxs in").
   Only the KvK list has both alliances plus the kingdom's players. */
const isF = () => OFFICER.who() === "f";
const mkey = () => mode === "kvk" ? "kvk" : isF() ? "ownf" : "own";
const poolNow = () => mode === "kvk" ? PEOPLE.kvk : isF() ? PEOPLE.ownf : PEOPLE.own;
/* each list keeps several named plans (like the 📋 plans of 📊 Roster): D.modes[key] = { cur, plans: [{ id, name, groups, out }] } */
const newId = () => "p" + Date.now().toString(36) + Math.floor(Math.random() * 1e3).toString(36);
const box = () => { const k = mkey(); let m = D.modes[k]; if (!m || !Array.isArray(m.plans)) m = D.modes[k] = { cur: "", plans: m && Array.isArray(m.groups) && (m.groups.length || (m.out || []).length) ? [{ id: newId(), name: "", groups: m.groups, out: m.out || [] }] : [] };
  if (!m.plans.length) m.plans.push({ id: newId(), name: "", groups: [], out: [] }); if (!m.plans.some((p) => p.id === m.cur)) m.cur = m.plans[0].id; return m; };
const plan = () => { const b = box(), m = b.plans.find((p) => p.id === b.cur); m.groups = m.groups || []; m.out = m.out || []; return m; };
const planName = (p, i) => p.name || t("planN").replace("{n}", i + 1);

/* one troop type's level as a number: T1–T10 = 1–10, TG1–TG5 = 11–15 (a Truegold level sits on top of the tier) */
const lvNum = (x) => !x ? 0 : +x.truegold_level > 0 ? 10 + (+x.truegold_level) : (+x.tier || 0);
const lvTxt = (n) => n > 10 ? "TG" + (n - 10) : n > 0 ? "T" + n : "?";
function person(m, al) { const tr = OFFICER.troopsOf(m) || {}, lv = {}; for (const k of KINDS) lv[k] = lvNum(tr[SRC[k]]);
  return { id: String(m.id), name: m.name || String(m.id), al: al || "", power: +m.power || 0, lv, top: Math.max(lv.inf, lv.cav, lv.arc) }; }
/* the order inside a level: infantry, then archers (attack) or cavalry (garrison), then the third type; Power and the name only to keep the order steady */
const cmp = (kind) => { const o = kind === "def" ? ["inf", "cav", "arc"] : ["inf", "arc", "cav"];
  return (a, b) => b.top - a.top || b.lv[o[0]] - a.lv[o[0]] || b.lv[o[1]] - a.lv[o[1]] || b.lv[o[2]] - a.lv[o[2]] || b.power - a.power || a.name.localeCompare(b.name); };

async function load() {
  const get = async (u) => { try { return await OfficerData.fetchJson(u); } catch (e) { return null; } };
  const [r1, r2, sc, wt] = await Promise.all([get("data/roster-x7k2p9.json"), get("data/n2-roster-x7k2p9.json"), get("data/scout-x7k2p9.json"), get("data/watch-x7k2p9.json")]);
  const own = [], seen = new Set();
  for (const [r, al] of [[r1, "NXS"], [r2, "nxs"]]) for (const m of (r && r.members) || []) { const p = person(m, al); if (!seen.has(p.id)) { seen.add(p.id); own.push(p); } }
  const kd = sc && sc.kingdoms && sc.kingdoms[OUR_KID], kvk = own.slice(); hasScout = !!(kd && (kd.players || []).length);
  for (const m of (kd && kd.players) || []) { const p = person(m, m.alliance || ""); if (!seen.has(p.id)) { seen.add(p.id); kvk.push(p); } }
  /* UNI (Sherry 2026-12-31): for the KvK Castle Battle players move into UNI, so its members are in the KvK list too. The watch file has their
     id, name and Power only — no troop level unless the roster or Scout also has that player. */
  const uni = wt && wt.others && wt.others[OUR_KID + ":UNI"];
  for (const m of (uni && uni.members) || []) { const id = String(m[0]); if (seen.has(id)) continue; seen.add(id); kvk.push(person({ id, name: m[1], power: m[2] }, "UNI")); }
  PEOPLE = { own: own.filter((p) => p.al === "NXS"), ownf: own.filter((p) => p.al === "nxs"), kvk }; BY = new Map(kvk.map((p) => [p.id, p]));
  let d = null;
  try { const f = OFFICER.token ? await OFFICER.gh("GET", FILE, null, OFFICER.token) : null; d = f ? await OfficerData.open(JSON.parse(b64u8(f.content))) : null; } catch (e) {}
  if (!d) { try { d = await OfficerData.fetchJson(FILE); } catch (e) {} }
  if (!d) { try { d = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {} }
  if (d && d.modes) D = d;
  for (const k of ["own", "ownf", "kvk"]) { try { const c = localStorage.getItem(LS + "-cur-" + k), m = D.modes[k]; if (c && m && Array.isArray(m.plans) && m.plans.some((p) => p.id === c)) m.cur = c; } catch (e) {} }
  loaded = true;
}

/* who ends up where: hand-placed people first, then each group in order takes its levels until it is full */
function assign() {
  const P = plan(), pool = poolNow(), ids = new Set(pool.map((p) => p.id)), out = new Set(P.out.filter((id) => ids.has(id)));
  const used = new Set(P.groups.map((g) => g.leader).filter(Boolean)), res = P.groups.map(() => []), pins = new Set();
  P.groups.forEach((g, i) => { for (const id of g.pins || []) { if (id[0] === "~") { pins.add(id); res[i].push(W(id)); } else if (ids.has(id) && !used.has(id) && !out.has(id)) { used.add(id); pins.add(id); res[i].push(BY.get(id)); } } });
  P.groups.forEach((g, i) => { const take = new Set(g.take || []), room = +g.cap > 0 ? +g.cap - res[i].length : Infinity; if (!take.size || room <= 0) return;
    const c = pool.filter((p) => !used.has(p.id) && !out.has(p.id) && take.has(p.top)).sort(cmp(g.kind)).slice(0, room);
    for (const p of c) { used.add(p.id); res[i].push(p); } });
  res.forEach((r, i) => { if (!P.groups[i].man) r.sort(cmp(P.groups[i].kind)); });   // a column arranged by hand in 📊 Table mode keeps its order
  return { res, pins, rest: pool.filter((p) => !used.has(p.id) && !out.has(p.id)).sort(cmp(view)), out: pool.filter((p) => out.has(p.id)).sort(cmp(view)) };
}

/* a list of people as levels: per level, the ones whose three types are the same first (names only), then the others with what is lower */
const lower = (p) => KINDS.filter((k) => p.lv[k] !== p.top);
function levels(list) { const m = new Map(); for (const p of list) { if (!m.has(p.top)) m.set(p.top, []); m.get(p.top).push(p); } return [...m].sort((a, b) => b[0] - a[0]); }
const chip = (p, pins) => { const lo = p.top ? lower(p) : [];
  return `<button type="button" class="cb-p${sel === p.id ? " on" : ""}${pins && pins.has(p.id) ? " pin" : ""}" data-p="${esc(p.id)}"${pins && pins.has(p.id) ? ` title="${esc(t("pinned"))}"` : ""}><bdi>${esc(p.name)}</bdi>${p.al ? ` <span class="cb-al">${esc(p.al)}</span>` : ""}${lo.length ? ` <span class="cb-lo">${lo.map((k) => ICON[k] + lvTxt(p.lv[k])).join(" ")}</span>` : ""}</button>`; };
function listHtml(list, pins) {
  if (!list.length) return `<div class="muted cb-empty">${esc(t("empty"))}</div>`;
  return levels(list).map(([lv, ps]) => { const same = ps.filter((p) => !lower(p).length || !p.top), mix = ps.filter((p) => p.top && lower(p).length);
    return `<div class="cb-lv"><div class="cb-lvh"${lv ? "" : ` title="${esc(t("none"))}"`}><b>${lv ? esc(lvTxt(lv)) : "?"}</b> <span class="muted">${ps.length}</span></div><div class="cb-ps">${lv ? "" : `<span class="muted" style="flex-basis:100%;font-size:12.5px">${esc(t("none"))}</span>`}${same.map((p) => chip(p, pins)).join("")}${same.length && mix.length ? `<span class="cb-sep"></span>` : ""}${mix.map((p) => chip(p, pins)).join("")}</div></div>`; }).join("");
}
/* the same list as plain English text, for Discord or the game */
const nameTxt = (p) => { const lo = p.top ? lower(p) : []; return p.name + (lo.length ? ` (${lo.map((k) => EN[k] + " " + lvTxt(p.lv[k])).join(", ")})` : ""); };
const listTxt = (list) => levels(list).map(([lv, ps]) => `${lv ? lvTxt(lv) : "?"} (${ps.length}): ${ps.map(nameTxt).join(", ")}`).join("\n");
function copy(txt) { const done = () => { msg = t("copied"); paint(); }; try { navigator.clipboard.writeText(txt).then(done, () => { const a = document.createElement("textarea"); a.value = txt; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); } catch (e) {} a.remove(); done(); }); } catch (e) {} }

function paint() {
  const el = $("cb_root"); if (!el) return;
  if (!(window.OfficerData && OfficerData.ready && OfficerData.ready())) { el.innerHTML = `<div class="card muted">${esc(t("locked"))}</div>`; return; }
  if (!loaded) { el.innerHTML = `<div class="card muted">…</div>`; return; }
  const B = box(), P = plan(), pool = poolNow(), ed = canEdit(), A = assign(), all = pool.slice().sort(cmp(view));
  const lvs = [...new Set(pool.map((p) => p.top))].sort((a, b) => b - a);
  const kindBtns = (cur, attr) => ["atk", "def"].map((k) => `<button type="button" class="btn small${cur === k ? " on" : ""}" ${attr}="${k}" title="${esc(t(k + "Tip"))}"${attr !== "data-view" && !ed ? " disabled" : ""}>${esc(t(k))}</button>`).join("");
  const opts = (cur) => `<option value="">${esc(t("noLeader"))}</option>` + (cur && cur[0] === "~" ? `<option value="${esc(cur)}" selected>${esc(cur.slice(1))}</option>` : "") + all.map((p) => `<option value="${esc(p.id)}"${cur === p.id ? " selected" : ""}>${esc(p.name)}${p.al ? " [" + esc(p.al) + "]" : ""} · ${esc(KINDS.map((k) => lvTxt(p.lv[k])).join("/"))}</option>`).join("");
  const sp = sel && W(sel);
  const oldG = $("cbs"), keepG = oldG ? [oldG.scrollLeft, oldG.scrollTop] : null, keepW = [window.scrollX, window.scrollY];   // a redraw must not move the page or the table (2026-12-31: every change jumped to the top)
  el.innerHTML = `
    <div class="card"><div class="row cb-modes">${["own", "kvk"].map((m) => `<button type="button" class="btn${mode === m ? " on" : ""}" data-mode="${m}">${esc(t(m))}</button>`).join("")}</div>
      <div class="muted cb-n">${esc(t(mode + "N").replace("{n}", pool.length).replace("{a}", isF() ? "nxs" : "NXS"))}${mode === "kvk" && !hasScout ? " " + esc(t("noScout")) : ""}</div>
      <div class="row cb-plans"><label class="cb-f"><span class="muted">${esc(t("planT"))}</span><select class="inp" id="cb_plan">${B.plans.map((p, i) => `<option value="${esc(p.id)}"${p.id === B.cur ? " selected" : ""}>${esc(planName(p, i))}</option>`).join("")}</select></label>
        ${ed ? `<input class="inp" id="cb_pname" value="${esc(P.name || "")}" placeholder="${esc(t("planPh"))}" maxlength="40"><button type="button" class="btn small" id="cb_pnew">${esc(t("planNew"))}</button><button type="button" class="btn small" id="cb_pdup">${esc(t("planDup"))}</button>${B.plans.length > 1 ? `<button type="button" class="btn small" id="cb_pdel">${esc(t("planDel"))}</button>` : ""}` : ""}</div>
      ${ed ? "" : `<div class="mv-warn" style="margin-top:8px">${esc(t("ro"))}</div>`}<div class="muted cb-msg" id="cb_msg">${esc(msg)}</div></div>
    <div class="card" id="cb_groups"><h2>${esc(t("grT"))}</h2><div class="muted cb-note">${esc(t("grNote"))}</div>
      ${P.groups.map((g, i) => { const L = W(g.leader), n = A.res[i].length;
        return `<div class="cb-g" data-g="${i}"><div class="cb-gh">
          <input class="inp cb-name" data-f="name" value="${esc(g.name || "")}" placeholder="${esc(t("gName"))}"${ed ? "" : " disabled"}>
          <label class="cb-f"><span class="muted">${esc(t("leader"))}</span><select class="inp" data-f="leader"${ed ? "" : " disabled"}>${opts(g.leader || "")}</select></label>
          <span class="cb-kind">${kindBtns(g.kind || "atk", "data-kind")}</span>
          <label class="cb-f"><span class="muted">${esc(t("cap"))}</span><input class="inp cb-cap" data-f="cap" type="number" min="0" inputmode="numeric" value="${+g.cap > 0 ? +g.cap : ""}" placeholder="${esc(t("capPh"))}"${ed ? "" : " disabled"}></label>
          ${ed ? `<span class="cb-ord"><button type="button" class="btn small" data-act="up"${i ? "" : " disabled"}>${t("up")}</button><button type="button" class="btn small" data-act="down"${i < P.groups.length - 1 ? "" : " disabled"}>${t("down")}</button><button type="button" class="btn small" data-act="del">${t("del")}</button></span>` : ""}</div>
          <div class="cb-take"><span class="muted">${esc(t("takes"))}</span> ${lvs.filter((x) => x > 0).map((x) => `<button type="button" class="btn small${(g.take || []).includes(x) ? " on" : ""}" data-take="${x}"${ed ? "" : " disabled"}>${esc(lvTxt(x))}</button>`).join("")}</div>
          <div class="cb-gl">${L ? `<div class="cb-ldr">👑 ${chip(L)}</div>` : ""}<div class="cb-cnt muted">${n}${+g.cap > 0 ? " / " + (+g.cap) : ""}</div>${listHtml(A.res[i], A.pins)}</div>
          <div class="row" style="margin-top:6px"><button type="button" class="btn small" data-act="copy">${esc(t("copy"))}</button></div></div>`; }).join("")}
      <div class="row" style="margin-top:10px">${ed ? `<button type="button" class="btn primary" id="cb_add">${esc(t("add"))}</button>` : ""}${P.groups.length ? `<button type="button" class="btn" id="cb_copyall">${esc(t("copyAll"))}</button><button type="button" class="btn" id="cb_tsv">${esc(t("tsv"))}</button><button type="button" class="btn" id="cb_csv">${esc(t("csv"))}</button>` : ""}</div>
      ${P.groups.length ? `<div class="cb-g cb-rest"><div class="cb-gh"><b>${esc(t("rest"))}</b> <span class="muted">${A.rest.length}</span></div><div class="cb-gl">${listHtml(A.rest)}</div></div>` : ""}
      ${A.out.length ? `<div class="cb-g cb-out"><div class="cb-gh"><b>${esc(t("out"))}</b> <span class="muted">${A.out.length}</span></div><div class="cb-gl">${listHtml(A.out)}</div></div>` : ""}</div>
    <div class="card" id="cb_by"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">${esc(t("byT"))}</h2><span class="cb-kind">${kindBtns(view, "data-view")}</span></div>
      <div class="muted cb-note">${esc(t(view + "Tip"))} · ${esc(t("same"))} → ${KINDS.map((k) => ICON[k] + " " + esc(t("lv")[k])).join(" · ")}</div>
      <div class="cb-gl">${listHtml(all)}</div><div class="row" style="margin-top:8px"><button type="button" class="btn small" id="cb_copyby">${esc(t("copy"))}</button></div></div>
    ${sp && ed && !sheet ? `<div class="cb-mv" id="cb_mv"><b>${esc(t("mvT").replace("{n}", sp.name))}</b> ${P.groups.map((g, i) => `<button type="button" class="btn small" data-to="${i}">${esc(g.name || "#" + (i + 1))}</button>`).join("")}<button type="button" class="btn small" data-to="auto">${esc(t("mvAuto"))}</button><button type="button" class="btn small" data-to="out">${esc(t("mvOut"))}</button><button type="button" class="btn small" data-to="x">${t("mvX")}</button></div>` : ""}`;
  el.classList.toggle("cb-sheet", sheet);
  el.querySelector(".cb-modes").insertAdjacentHTML("beforeend", `<span class="cb-vw">${[[false, "vCards"], [true, "vTable"]].map(([v, k]) => `<button type="button" class="btn small${sheet === v ? " on" : ""}" data-sheet="${v ? 1 : 0}">${esc(t(k))}</button>`).join("")}</span>`);
  if (sheet) { $("cb_groups").outerHTML = sheetHtml(P, A, ed); const w = $("cbs"); if (w) { if (keepG) { w.scrollLeft = keepG[0]; w.scrollTop = keepG[1]; } mark(); if (G.focus) { G.focus = false; w.focus({ preventScroll: true }); } } }
  if (window.scrollX !== keepW[0] || window.scrollY !== keepW[1]) window.scrollTo(keepW[0], keepW[1]);
  pick();
}

/* ===== 📊 Table mode (Sherry 2026-12-30: the officers plan such lists in Excel and "need to see it like this to work" — one column per team:
   section, team, leader, then the names; "it has to be like Excel on a computer, keep the original"). The same plan as the cards, drawn as a grid:
   click a cell and type, arrows / Tab / Enter, a range with the mouse or Shift, copy / cut / paste as tab-separated text (so a block goes to and
   from Excel or Google Sheets), Delete, Ctrl+Z. A typed name that matches exactly one player of the list is linked to that player; anything else
   stays as text ("~" + text). Typing in a column that was filled automatically first turns what it shows into a hand-made list (man: 1, take emptied). ===== */
let sheet = (() => { try { const v = localStorage.getItem(LS + "-sheet"); return v != null ? v === "1" : window.innerWidth >= 900; } catch (e) { return false; } })();
const G = { r: 3, c: 0, r2: 3, c2: 0, edit: null, drag: false, focus: false, undo: [], pick: false, q: "", end: null }, HEAD = 3;   // rows 0–2 = section, team, leader
const norm = (x) => String(x || "").normalize("NFKC").toLowerCase().replace(/[\s\u200b-\u200f\u3000]+/g, "");
function resolve(txt) {
  const raw = String(txt || "").replace(/[\r\n\t]+/g, " ").trim(); if (!raw) return "";
  const n = norm(raw.replace(/^\[[^\]]{1,8}\]\s*/, "").replace(/\s*\((?:TG|T)\d+\)\s*$/i, "")); if (!n) return "";
  const pool = poolNow(); let hit = pool.filter((p) => norm(p.name) === n); if (!hit.length && n.length >= 3) hit = pool.filter((p) => norm(p.name).includes(n));
  return hit.length === 1 ? hit[0].id : "~" + raw.slice(0, 60); }
const rowsN = (A) => Math.max(12, ...A.res.map((x) => x.length + 4));
function sheetHtml(P, A, ed) {
  const nC = P.groups.length + (ed ? 1 : 0), nR = HEAD + rowsN(A), lab = [t("sec"), t("team"), t("ldrRow")], cls = ["cbs-sec", "cbs-team", "cbs-ldr"];
  const cell = (r, c) => { const g = P.groups[c]; if (!g) return ""; if (r === 0) return esc(g.sec || ""); if (r === 1) return esc(g.name || "");
    const p = r === 2 ? W(g.leader) : A.res[c][r - HEAD]; if (!p) return "";
    return `<bdi${p.free ? ` class="cbs-free" title="${esc(t("freeTip"))}"` : ""}>${esc(cellTxt(p))}</bdi>${p.top ? ` <span class="cbs-lv">${esc(lvTxt(p.top))}</span>` : ""}`; };
  const auto = (c) => { const g = P.groups[c]; return g && !g.man && (g.take || []).length; };
  let h = `<div class="card" id="cb_groups"><h2>${esc(t("shT"))}</h2><div class="muted cb-note">${esc(t("shHint"))}</div>
    <div class="cbs-wrap" id="cbs" tabindex="0"><table class="cbs"><thead><tr><th></th>${Array.from({ length: nC }, (_, c) => `<th>${String.fromCharCode(65 + c % 26)}</th>`).join("")}</tr></thead><tbody>`;
  for (let r = 0; r < nR; r++) h += `<tr class="${cls[r] || ""}"><th>${r < HEAD ? esc(lab[r]) : r - HEAD + 1}</th>${Array.from({ length: nC }, (_, c) => `<td data-r="${r}" data-c="${c}"${r >= HEAD && auto(c) && A.res[c][r - HEAD] && !A.pins.has(A.res[c][r - HEAD].id) ? ` class="cbs-auto" title="${esc(t("autoTip"))}"` : ""}>${cell(r, c)}</td>`).join("")}</tr>`;
  h += `</tbody></table></div>
    <label class="cbs-notes"><span class="muted">${esc(t("notes"))}</span><textarea class="inp" id="cb_notes" rows="4"${ed ? "" : " disabled"}>${esc(P.notes || "")}</textarea></label>
    <div class="row" style="margin-top:10px">${P.groups.length ? `<button type="button" class="btn" id="cb_tsv">${esc(t("tsv"))}</button><button type="button" class="btn" id="cb_csv">${esc(t("csv"))}</button><button type="button" class="btn" id="cb_copyall">${esc(t("copyAll"))}</button>` : ""}</div>
    ${P.groups.length ? `<div class="cb-g cb-rest"><div class="cb-gh"><b>${esc(t("rest"))}</b> <span class="muted">${A.rest.length}</span>${ed ? ` <span class="muted" style="font-size:12.5px">${esc(t("restPick"))}</span>` : ""}</div><div class="cb-gl">${listHtml(A.rest)}</div></div>` : ""}
    ${A.out.length ? `<div class="cb-g cb-out"><div class="cb-gh"><b>${esc(t("out"))}</b> <span class="muted">${A.out.length}</span></div><div class="cb-gl">${listHtml(A.out)}</div></div>` : ""}</div>`;
  return h;
}
const tdAt = (r, c) => { const w = $("cbs"); return w && w.querySelector(`td[data-r="${r}"][data-c="${c}"]`); };
const box4 = () => [Math.min(G.r, G.r2), Math.max(G.r, G.r2), Math.min(G.c, G.c2), Math.max(G.c, G.c2)];
function mark() { const w = $("cbs"); if (!w) return; const [r0, r1, c0, c1] = box4();
  w.querySelectorAll("td").forEach((td) => { const r = +td.dataset.r, c = +td.dataset.c; td.classList.toggle("sel", r >= r0 && r <= r1 && c >= c0 && c <= c1); td.classList.toggle("cur", r === G.r && c === G.c); }); }
function go(r, c, keep) { const w = $("cbs"); if (!w) return; setTimeout(pick, 0); const rows = w.querySelectorAll("tbody tr").length, cols = w.querySelectorAll("thead th").length - 1;
  r = Math.max(0, Math.min(rows - 1, r)); c = Math.max(0, Math.min(cols - 1, c));
  if (keep) { G.r2 = r; G.c2 = c; } else { G.r = G.r2 = r; G.c = G.c2 = c; } mark(); const td = tdAt(keep ? G.r2 : G.r, keep ? G.c2 : G.c); if (td && td.scrollIntoView) td.scrollIntoView({ block: "nearest", inline: "nearest" }); }
const valAt = (r, c) => { const P = plan(), g = P.groups[c]; if (!g) return ""; if (r === 0) return g.sec || ""; if (r === 1) return g.name || ""; if (r === 2) return cellTxt(W(g.leader)); return cellTxt(assign().res[c][r - HEAD]); };
/* write cells: [{ r, c, v }] — one undo step, one save */
function apply(ch) {
  if (!canEdit() || !ch.length) return; const P = plan(), A = assign(); G.undo.push(JSON.stringify(P)); if (G.undo.length > 60) G.undo.shift();
  const top = Math.max(-1, ...ch.filter((x) => String(x.v || "").trim()).map((x) => x.c));
  while (P.groups.length <= top) P.groups.push({ id: "g" + Date.now().toString(36) + P.groups.length, name: "", leader: "", kind: "atk", take: [], cap: 0, pins: [], man: 1 });
  const cols = new Map(), col = (c) => { if (!cols.has(c)) { const g = P.groups[c]; if (!g.man) { g.pins = (A.res[c] || []).map((p) => p.id); g.take = []; g.man = 1; } cols.set(c, (g.pins || []).slice()); } return cols.get(c); };
  const detach = (id) => { if (!id || id[0] === "~") return; P.out = P.out.filter((y) => y !== id);
    P.groups.forEach((x, i) => { if (x.leader === id) x.leader = ""; if (cols.has(i)) { const a = cols.get(i); for (let k = 0; k < a.length; k++) if (a[k] === id) a[k] = ""; } else if ((x.pins || []).includes(id)) x.pins = x.pins.filter((y) => y !== id); }); };
  for (const { r, c, v, id: pid } of ch) { const g = P.groups[c]; if (!g) continue; const txt = String(v ?? "").replace(/[\r\n\t]+/g, " ").trim();
    if (r === 0) g.sec = txt.slice(0, 40); else if (r === 1) g.name = txt.slice(0, 40);
    else { const id = pid || resolve(txt); if (r === 2) { detach(id); g.leader = id; } else { const a = col(c), k = r - HEAD; detach(id); while (a.length <= k) a.push(""); a[k] = id; } } }
  cols.forEach((a, c) => { P.groups[c].pins = a.filter(Boolean); });
  while (P.groups.length) { const g = P.groups[P.groups.length - 1]; if (g.sec || g.name || g.leader || (g.pins || []).length || (g.take || []).length) break; P.groups.pop(); }   // empty columns at the end go away again
  G.focus = true; changed();
}
function undo() { const s0 = G.undo.pop(); if (!s0 || !canEdit()) return; const B = box(), i = B.plans.findIndex((p) => p.id === B.cur); if (i < 0) return; B.plans[i] = JSON.parse(s0); G.focus = true; changed(); }
function edit(first) {
  if (!canEdit() || G.edit) return; const td = tdAt(G.r, G.c); if (!td) return; const r = G.r, c = G.c, old = valAt(r, c);
  td.innerHTML = `<input class="cbs-in" autocomplete="off" dir="auto">`; const inp = td.firstChild; inp.value = first != null ? first : old; G.edit = inp; inp.focus(); if (first == null) inp.select();
  if (r >= 2) { G.pick = true; G.q = first != null ? first : ""; pick(); inp.addEventListener("input", () => { G.q = inp.value; pick(); }); }
  let done = false; const end = (save, dr, dc) => { if (done) return; done = true; G.edit = null; G.end = null; G.q = ""; const v = inp.value;
    if (save && v.trim() !== old.trim()) { if (dr || dc) { G.r = G.r2 = r + (dr || 0); G.c = G.c2 = Math.max(0, c + (dc || 0)); } apply([{ r, c, v }]); }
    else { G.focus = true; paint(); if (dr || dc) go(r + (dr || 0), c + (dc || 0)); } };
  inp.addEventListener("keydown", (e) => { if (e.isComposing) return; if (e.key === "Enter") { e.preventDefault(); end(true, 1, 0); } else if (e.key === "Tab") { e.preventDefault(); end(true, 0, e.shiftKey ? -1 : 1); } else if (e.key === "Escape") { e.preventDefault(); end(false); } e.stopPropagation(); });
  inp.addEventListener("blur", () => end(true)); G.end = end;
}
/* 👤 the people list next to the cell (Sherry 2026-12-31: "click a cell and a people menu pops up next to it, to search instead of scrolling up and down").
   Shown for the leader row and the name rows after a click on a cell or while typing in one; what is typed in the cell (or in its own search box) filters it.
   A click on a name puts that player in the cell and moves one row down. Free players first, then the ones already in a team (with the team's name). */
function pick() {
  let box = $("cbs_pick"); const td = sheet && G.pick && canEdit() && G.r >= 2 && G.r === G.r2 && G.c === G.c2 ? tdAt(G.r, G.c) : null;
  if (!td) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement("div"); box.id = "cbs_pick"; box.className = "cbs-pick"; box.innerHTML = `<div class="cbs-pk-h"><input class="cbs-pk-q" autocomplete="off" dir="auto"><button type="button" class="cbs-pk-x" aria-label="✕">✕</button></div><div class="cbs-pk-l"></div>`; document.body.appendChild(box);
    box.addEventListener("mousedown", (e) => { if (!e.target.closest(".cbs-pk-q")) e.preventDefault(); });   // keeps the cell being typed in open
    box.addEventListener("input", (e) => { if (e.target.classList.contains("cbs-pk-q")) { G.q = e.target.value; pickList(box); } });
    box.addEventListener("keydown", (e) => { if (e.key === "Escape") { G.pick = false; pick(); const w = $("cbs"); if (w) w.focus({ preventScroll: true }); } else if (e.key === "Enter" && e.target.classList.contains("cbs-pk-q")) { const b = box.querySelector("[data-pk]"); if (b) b.click(); } e.stopPropagation(); });
    box.addEventListener("click", (e) => { if (e.target.closest(".cbs-pk-x")) { G.pick = false; return pick(); } const b = e.target.closest("[data-pk]"); if (!b) return;
      const r = G.r, c = G.c, id = b.dataset.pk, refocus = document.activeElement === box.querySelector(".cbs-pk-q");
      if (G.edit) { const inp = G.edit; inp.value = valAt(r, c); G.end && G.end(false); }
      G.q = ""; G.r = G.r2 = r + 1; G.c = G.c2 = c; apply([{ r, c, v: cellTxt(W(id)), id }]);
      if (refocus) { const q = $("cbs_pick") && $("cbs_pick").querySelector(".cbs-pk-q"); if (q) { q.value = ""; q.focus({ preventScroll: true }); } } }); }
  const q = box.querySelector(".cbs-pk-q"); q.placeholder = t("pkQ"); if (document.activeElement !== q) q.value = G.edit ? "" : G.q; q.hidden = !!G.edit;
  pickList(box);
  const R = td.getBoundingClientRect(), w = 250, h = Math.min(340, innerHeight - 16), rtl = document.dir === "rtl";
  let x = rtl ? R.left - w - 6 : R.right + 6; if (x + w > innerWidth - 6) x = R.left - w - 6; if (x < 6) x = Math.max(6, Math.min(innerWidth - w - 6, R.left));
  let y = Math.max(8, Math.min(innerHeight - h - 8, R.top)); if (x < R.right && x + w > R.left) y = R.bottom + 4 + h > innerHeight ? Math.max(8, R.top - h - 4) : R.bottom + 4;
  box.style.left = x + "px"; box.style.top = y + "px"; box.style.maxHeight = h + "px";
}
function pickList(box) {
  const A = assign(), P = plan(), where = new Map(), nq = norm(G.q);
  P.groups.forEach((g, i) => { const nm = g.name || "#" + (i + 1); if (g.leader) where.set(g.leader, nm); (A.res[i] || []).forEach((p) => where.set(p.id, nm)); });
  const cur = (() => { const g = P.groups[G.c]; if (!g) return ""; if (G.r === 2) return g.leader || ""; const p = (A.res[G.c] || [])[G.r - HEAD]; return p ? p.id : ""; })();
  const all = poolNow().filter((p) => !nq || norm(cellTxt(p)).includes(nq)), free = all.filter((p) => !where.has(p.id)), used = all.filter((p) => where.has(p.id));
  const row = (p) => `<button type="button" data-pk="${esc(p.id)}"${p.id === cur ? ' class="on"' : ""}><bdi>${esc(cellTxt(p))}</bdi>${p.top ? ` <span class="cbs-lv">${esc(lvTxt(p.top))}</span>` : ""}${where.has(p.id) ? `<span class="cbs-pk-w">${esc(where.get(p.id))}</span>` : ""}</button>`;
  box.querySelector(".cbs-pk-l").innerHTML = (free.concat(used).slice(0, 300).map(row).join("")) || `<div class="muted" style="padding:8px">${esc(t("pkNone"))}</div>`;
}
/* tab-separated text ↔ rows; a quoted cell may hold tabs, line breaks and "" */
function parseTsv(txt) { const rows = [[]]; let cur = "", q = false; txt = String(txt || "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < txt.length; i++) { const ch = txt[i];
    if (q) { if (ch === '"') { if (txt[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"' && cur === "") q = true; else if (ch === "\t") { rows[rows.length - 1].push(cur); cur = ""; } else if (ch === "\n") { rows[rows.length - 1].push(cur); cur = ""; rows.push([]); } else cur += ch; }
  rows[rows.length - 1].push(cur); if (rows.length > 1 && rows[rows.length - 1].every((x) => x === "")) rows.pop(); return rows; }
function gridEvents(el) {
  const inGrid = (e) => e.target.closest && e.target.closest("#cbs");
  el.addEventListener("mousedown", (e) => { const td = e.target.closest && e.target.closest("#cbs td"); if (!td || G.edit) return; e.preventDefault(); $("cbs").focus({ preventScroll: true }); G.drag = true; go(+td.dataset.r, +td.dataset.c, e.shiftKey); G.pick = !e.shiftKey; G.q = ""; pick(); });
  document.addEventListener("mousedown", (e) => { if (!G.pick || (e.target.closest && e.target.closest("#cbs td,#cbs_pick"))) return; G.pick = false; pick(); });
  addEventListener("scroll", () => { if (G.pick) pick(); }, true); addEventListener("resize", () => { if (G.pick) pick(); });
  el.addEventListener("mouseover", (e) => { if (!G.drag) return; const td = e.target.closest && e.target.closest("#cbs td"); if (td) { go(+td.dataset.r, +td.dataset.c, true); pick(); } });
  document.addEventListener("mouseup", () => { G.drag = false; });
  el.addEventListener("dblclick", (e) => { if (e.target.closest && e.target.closest("#cbs td")) edit(); });
  el.addEventListener("keydown", (e) => { if (!inGrid(e) || G.edit || e.isComposing) return; const k = e.key, mod = e.ctrlKey || e.metaKey;
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, document.dir === "rtl" ? 1 : -1], ArrowRight: [0, document.dir === "rtl" ? -1 : 1] }[k];
    if (mv) { e.preventDefault(); const br = e.shiftKey ? G.r2 : G.r, bc = e.shiftKey ? G.c2 : G.c; return go(br + mv[0], bc + mv[1], e.shiftKey); }
    if (k === "Tab") { e.preventDefault(); return go(G.r, G.c + (e.shiftKey ? -1 : 1)); }
    if (k === "Enter") { e.preventDefault(); return go(G.r + (e.shiftKey ? -1 : 1), G.c); }
    if (k === "F2") { e.preventDefault(); return edit(); }
    if (mod && (k === "z" || k === "Z")) { e.preventDefault(); return undo(); }
    if (k === "Delete" || k === "Backspace") { e.preventDefault(); const [r0, r1, c0, c1] = box4(), ch = []; for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) if (valAt(r, c)) ch.push({ r, c, v: "" }); return apply(ch); }
    if (k === "Process") return edit("");   // an input method (Chinese, Korean…) is starting: open the cell so the text lands in it
    if (!mod && !e.altKey && k.length === 1) { e.preventDefault(); return edit(k); } });
  const copyOut = (e) => { if (!inGrid(e) || G.edit) return false; const [r0, r1, c0, c1] = box4(), L = []; for (let r = r0; r <= r1; r++) { const row = []; for (let c = c0; c <= c1; c++) row.push(valAt(r, c)); L.push(row.join("\t")); }
    e.clipboardData.setData("text/plain", L.join("\n")); e.preventDefault(); return true; };
  el.addEventListener("copy", copyOut);
  el.addEventListener("cut", (e) => { if (!copyOut(e) || !canEdit()) return; const [r0, r1, c0, c1] = box4(), ch = []; for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) if (valAt(r, c)) ch.push({ r, c, v: "" }); apply(ch); });
  el.addEventListener("paste", (e) => { if (!inGrid(e) || G.edit || !canEdit()) return; e.preventDefault(); const rows = parseTsv(e.clipboardData.getData("text/plain")), [r0, , c0] = box4(), ch = [];
    rows.forEach((row, i) => row.forEach((v, j) => { if (c0 + j < 26 && r0 + i < 200) ch.push({ r: r0 + i, c: c0 + j, v }); })); if (!ch.length) return;
    G.r = r0; G.c = c0; G.r2 = r0 + rows.length - 1; G.c2 = c0 + Math.max(...rows.map((x) => x.length)) - 1; apply(ch); });
}

function groupTxt(g, list) { const L = W(g.leader);
  return `${g.name || "Group"} — ${g.kind === "def" ? "garrison" : "attack"}${L ? ` — ${t("ldr")}: ${L.name}` : ""} (${list.length})\n${listTxt(list)}`; }

/* the open plan as a sheet, the way the officers lay such lists out by hand (Sherry 2026-12-20: "simpler — which group, the leader, the joiners"):
   one COLUMN per group — its name, then the leader, then the joiners below, each as [alliance]name. Nothing else. */
const cellTxt = (p) => !p ? "" : (p.al ? "[" + p.al + "]" : "") + p.name;
function table() { const P = plan(), A = assign(), nm = cellTxt, sec = P.groups.some((g) => g.sec);
  const cols = P.groups.map((g, i) => { const L = W(g.leader); return [...(sec ? [g.sec || ""] : []), g.name || "TEAM " + (i + 1), L ? nm(L) : "", ...A.res[i].map(nm)]; });
  const h = Math.max(0, ...cols.map((c) => c.length)), rows = Array.from({ length: h }, (_, r) => cols.map((c) => c[r] || ""));
  if ((P.notes || "").trim()) rows.push(cols.map(() => ""), ...P.notes.trim().split(/\n/).map((x) => [x, ...cols.slice(1).map(() => "")]));   // the guidelines under the table, as the officers write them
  return rows; }
function changed() { dirty = true; try { localStorage.setItem(LS, JSON.stringify(D)); } catch (e) {} clearTimeout(saveT); saveT = setTimeout(save, 1200); paint(); }
async function save() {
  if (!dirty || !canEdit()) return; if (!OFFICER.token) { msg = t("errAuth"); return paint(); }
  const mine = JSON.stringify(D.modes), by = (OFFICER.user && OFFICER.user.name) || "?"; msg = t("saving"); const m0 = $("cb_msg"); if (m0) m0.textContent = msg;
  try {
    for (let attempt = 0; ; attempt++) {
      const f = await OFFICER.gh("GET", FILE, null, OFFICER.token);
      const next = { v: 1, modes: JSON.parse(mine), by, at: new Date().toISOString() };
      try { await OFFICER.gh("PUT", FILE, { message: `Castle Battle groups (${by})`, content: u8b64(JSON.stringify(await OfficerData.seal(next)) + "\n"), sha: f ? f.sha : undefined, branch: "main" }, OFFICER.token); break; }
      catch (e) { if (e.message !== "busy" || attempt) throw e; }
    }
    if (JSON.stringify(D.modes) === mine) dirty = false; msg = t("saved");
  } catch (e) { msg = t(e.message === "auth" ? "errAuth" : "errNet"); }
  const m1 = $("cb_msg"); if (m1) m1.textContent = msg;
}

function onClick(e) {
  const b = e.target.closest("button"); if (!b) return; const P = plan(), ed = canEdit();
  if (b.dataset.mode) { mode = b.dataset.mode; sel = null; msg = ""; G.undo.length = 0; return paint(); }
  if (b.dataset.sheet) { sheet = b.dataset.sheet === "1"; sel = null; try { localStorage.setItem(LS + "-sheet", sheet ? "1" : "0"); } catch (x) {} return paint(); }
  if (sheet && b.dataset.p && ed) { if (G.r < 2) return; const p = W(b.dataset.p); if (!p) return; G.r2 = G.r; G.c2 = G.c; const at = { r: G.r, c: G.c }; if (G.r >= HEAD) G.r = G.r2 = G.r + 1; return apply([{ r: at.r, c: at.c, v: cellTxt(p) }]); }
  if (b.dataset.view) { view = b.dataset.view; return paint(); }
  if (b.id === "cb_copyby") return copy(`${t("hd")}: ${view === "def" ? "garrison" : "attack"} order\n` + listTxt(poolNow().slice().sort(cmp(view))));
  if (b.id === "cb_copyall") { const A = assign(); return copy([t("hd"), ...P.groups.map((g, i) => groupTxt(g, A.res[i])), ...(A.rest.length ? [`Not in a group (${A.rest.length})\n${listTxt(A.rest)}`] : [])].join("\n\n")); }
  if (b.id === "cb_tsv") return copy(table().map((r) => r.join("\t")).join("\n"));
  if (b.id === "cb_csv") { const csv = "\ufeff" + table().map((r) => r.map((c) => /[",\n]/.test(String(c)) ? '"' + String(c).replace(/"/g, '""') + '"' : c).join(",")).join("\r\n"), a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "castle-groups.csv"; document.body.appendChild(a); a.click(); a.remove(); return; }
  if (ed && b.id === "cb_pnew") { const B = box(), n = { id: newId(), name: "", groups: [], out: [] }; B.plans.push(n); B.cur = n.id; sel = null; return changed(); }
  if (ed && b.id === "cb_pdup") { const B = box(), n = JSON.parse(JSON.stringify(P)); n.id = newId(); n.name = (planName(P, B.plans.indexOf(P)) + " 2").slice(0, 40); B.plans.push(n); B.cur = n.id; sel = null; return changed(); }
  if (ed && b.id === "cb_pdel") { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = t("delSure"); b.classList.add("on"); return; } const B = box(); B.plans = B.plans.filter((p) => p.id !== B.cur); B.cur = ""; sel = null; return changed(); }
  const gEl = b.closest(".cb-g[data-g]"), gi = gEl ? +gEl.dataset.g : -1, g = gi >= 0 ? P.groups[gi] : null;
  if (g && b.dataset.act === "copy") return copy(groupTxt(g, assign().res[gi]));
  if (b.dataset.p) { if (!ed) return; sel = sel === b.dataset.p ? null : b.dataset.p; return paint(); }
  if (!ed) return;
  if (b.id === "cb_add") { P.groups.push({ id: "g" + Date.now().toString(36), name: "", leader: "", kind: "atk", take: [], cap: 0, pins: [] }); return changed(); }
  if (b.dataset.to != null && sel) { const id = sel, to = b.dataset.to; sel = null; if (to === "x") return paint();
    for (const x of P.groups) x.pins = (x.pins || []).filter((y) => y !== id); P.out = P.out.filter((y) => y !== id);
    if (to === "out") P.out.push(id); else if (to !== "auto" && P.groups[+to]) { const x = P.groups[+to]; if (x.leader !== id) x.pins.push(id); }
    return changed(); }
  if (!g) return;
  if (b.dataset.kind) { g.kind = b.dataset.kind; return changed(); }
  if (b.dataset.take) { const n = +b.dataset.take; g.take = (g.take || []).includes(n) ? g.take.filter((x) => x !== n) : [...(g.take || []), n]; return changed(); }
  if (b.dataset.act === "up" && gi > 0) { [P.groups[gi - 1], P.groups[gi]] = [P.groups[gi], P.groups[gi - 1]]; return changed(); }
  if (b.dataset.act === "down" && gi < P.groups.length - 1) { [P.groups[gi + 1], P.groups[gi]] = [P.groups[gi], P.groups[gi + 1]]; return changed(); }
  if (b.dataset.act === "del") { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = t("delSure"); b.classList.add("on"); return; } P.groups.splice(gi, 1); return changed(); }
}
function onChange(e) {
  if (e.target.id === "cb_plan") { box().cur = e.target.value; sel = null; msg = ""; G.undo.length = 0; try { localStorage.setItem(LS + "-cur-" + mkey(), e.target.value); } catch (x) {} return paint(); }   // which plan is open is this device's own choice
  if (e.target.id === "cb_pname" && canEdit()) { plan().name = e.target.value.trim().slice(0, 40); return changed(); }
  if (e.target.id === "cb_notes" && canEdit()) { plan().notes = e.target.value.slice(0, 4000); return changed(); }
  if (e.target.classList && e.target.classList.contains("cbs-in")) return;   // a cell being typed in ends through its own keys / blur
  const f = e.target.dataset && e.target.dataset.f, gEl = e.target.closest(".cb-g[data-g]"); if (!f || !gEl || !canEdit()) return; const g = plan().groups[+gEl.dataset.g]; if (!g) return;
  if (f === "name") g.name = e.target.value.trim().slice(0, 40);
  if (f === "cap") g.cap = Math.max(0, Math.min(999, Math.floor(+e.target.value || 0)));
  if (f === "leader") { g.leader = e.target.value; g.pins = (g.pins || []).filter((x) => x !== g.leader); for (const x of plan().groups) if (x !== g) { if (x.leader === g.leader && g.leader) x.leader = ""; x.pins = (x.pins || []).filter((y) => y !== g.leader); } plan().out = plan().out.filter((y) => y !== g.leader); }
  changed();
}
function applyTexts() { if ($("cb_title")) { $("cb_title").textContent = t("title"); $("cb_intro").textContent = t("intro"); } }
async function init() {
  applyTexts(); const el = $("cb_root"); if (!el) return; el.addEventListener("click", onClick); el.addEventListener("change", onChange); gridEvents(el);
  paint(); if (!(window.OfficerData && OfficerData.ready && OfficerData.ready())) return;
  OFFICER.whoLoaded.cb = OFFICER.who();   // switching NXS | nxs at the top starts the page over, like the other pages kept per alliance
  await load(); paint();
}
function setLang(l) { lang = l; applyTexts(); paint(); }
OFFICER_PAGES.cb = { init, applyTexts, setLang, onShow: () => paint() };
})();
