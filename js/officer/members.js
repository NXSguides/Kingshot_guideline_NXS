/* NXS officer page — 👥 member positions on the Map tab (loaded after js/officer/map.js, which calls MemberMap.init).
   A close-up of our block drawn like the in-game World map (screen right = X−Y, up = X+Y): every member's city (2×2 tiles,
   the X:Y is its corner tile like in game), the Bear Traps and HQ (3×3) and our banners. Saved encrypted for all officers in
   data/member-map-x7k2p9.json as { m: [[name, x, y], …], bt: [[x, y], [x, y]], by, at }.
   Names are matched with the roster (Ranking data) so the box shows power and flags names that aren't on the roster. Names stay exactly as the officers type them; a name that clearly means one roster member (Andre → Andree) is only linked to it for the power / colour. */
(function () {
const PATH = "data/member-map-x7k2p9.json";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const T = {
  en: {  asT: "🧭 Spot X:{x} Y:{y}", asName: "Member name", asOk: "✓ Put here", asClr: "Empty this spot", asLeft: "Not placed yet ({n}) — tap a name:", asTip: "✋ Tap a dashed spot on the map to put a member there (then 💾 Save).", asDone: "{n} → X:{x} Y:{y}",lgNow: "Member now", lgSpot: "Planned spot", lgThere: "At the new spot", lgRoad: "Road banner", lgEarly: "Early hive banner", lgS1: "Stage 1 banner", lgS2: "Stage 2 banner", lgBuilt: "Built", lgHq: "New HQ", lgKill: "Take down", stT: "🧭 Move steps", tapTick: "✅ comes by itself when the map already shows it (our banner standing there, HQ / Bear Trap / member at the new X Y). Tap an item to tick it by hand.", stRoad: "Road: banners from our land to the new HQ", stEarly: "Early hive banners / take down other alliances' banners", stKill: "Take down", stHq: "Move the HQ to {xy}", stS1: "Stage 1 banners (BT2 side)", stS2: "Stage 2 banners (BT1 side)", stMove2: "BT2-side members move", stMove1: "BT1-side members move", stMove: "Members move", stM2: "{d} / {n} moved", stM1: "{d} / {n} moved", stM: "{d} / {n} moved", stBt: "Bear Traps last", stOther: "Other plan banners", stNow: "now", budget: "Banners: {a} standing + {b} still to build = {c} / 285", budgetBad: "over the limit, take down {n} old banners first", autoB: "Our banner already stands here (🗺️ Map)", rulesT: "📘 Hive rules & tips", rules: ["Alliance HQ only in the Plains or Badlands ring — never on Fertile Land (X and Y 450–749 in #2189) or in the Ruins ring. Put the HQ just outside the fertile edge and let the cities reach in.", "Every banner must connect to the HQ, directly or through other banners. If one is destroyed or cut off, everything that hangs on it stops counting. In the planner, hide cities and territory colours to check that each link is real.", "No banners inside an Outpost's no-build zone. Limits per alliance: 285 banners, 100 member cities, 2 Bear Traps.", "A city gets the territory bonus and counts for Bear Hunt only when all 4 of its tiles are inside our territory.", "One Bear Trap serves about 50 cities around it.", "Before moving, check the area for other players' cities, alliance buildings, mountains and lakes.", "Move order: HQ first → banners outward from BT2 → members as their spots become territory → Bear Traps last. Members never move the Bear Traps themselves.", "Each banner costs more than the last one. Avoid long, thin banner lines and guard exposed banners. Save a backup of the plan before big changes."], addT: "➕ Add / change a spot", addNote: "Type a name and its new X Y. An empty planned spot there gets the name, otherwise a new spot is added; their old spot becomes free.", addOk: "Set", addDel: "Take out of plan", freeList: "Empty planned spots (tap one to use it)", mvPage: "🚚 Alliance move", mvIntro: "Officers only. Load the moving plan, then tick members as they move — anyone with the right can take over.", noPlan: "No moving plan loaded yet.", imp: "📥 Load moving plan (.csv / .json)", impNote: "Kingshot Mapper (ksmapper.pages.dev): Export → CSV (download the file), cities labelled with member names. A .json from another planner works too. Officers only — members can't change anything here. Blueprint labels on banners: R1… road, P1… early hive banners, S1-1… stage 1, S2-1… stage 2, “KILL TTT” = another alliance's banner to take down.", impOk: "Plan loaded: {c} cities ({n} with names), {b} Bear Traps, {f} banners.", impBad: "That file doesn't look like a layout plan.", impDel: "Remove plan", vNow: "📍 Now", vPlan: "🧭 Moving plan", mvT: "🚚 Moving table", mvProg: "{d} / {n} moved", mvLeft: "Only not moved yet", colN: "Member", colNow: "Now", colNew: "New spot", colDone: "Moved", free: "{n} planned spots have no name yet.", noPlace: "not in the plan", auto: "already there", planBy: "Plan loaded {d}", fixed: "{n} names changed to the roster spelling.", t: "👥 Member positions", note: "Our cities as they sit in game (X:Y = the city's tile in game). Tap a city for its coordinates. Blue = on the roster, orange = name not found on the roster.",
    find: "Find a member…", none: "No positions saved yet.", noneEd: "No positions saved yet — paste them below (one per line: name X Y).", count: "{n} cities", pw: "Power", copy: "📋 Copy X:Y", copied: "Copied ✅",
    notOn: "On the map but not found on the roster:", notMap: "On the roster but not on the map:", paste: "📋 Paste positions", pasteNote: "One per line: name X Y (e.g. Sparrow 401 662). The box shows the current list — fix any name or coordinates here and press Replace all. Apply only adds new names and moves existing ones. BT1 / BT2 lines set the Bear Traps.",
    apply: "Apply", replace: "Replace all", cancel: "Cancel", save: "💾 Save", saving: "Saving…", saved: "Saved ✅ The other officers see it after a refresh.", pbDel: "Remove from the plan", pbNote: "A banner of this move plan. Change X / Y to move it, or remove it from the plan. Banners that already stand in the game are changed on 🚩 Territory.", unsaved: "Not saved yet — saves by itself in a few seconds.", by: "Your name",
    whoNow: "Planning now:", edit: "Change", del: "Remove", name: "Name", bad: "Couldn't read: {l}", added: "{a} added, {m} moved.", errAuth: "The saved GitHub key doesn't work any more — ask Sherry.", errBusy: "Someone else saved at the same time — refresh and try again.", errNet: "Couldn't reach GitHub — try again.", noKey: "Saving needs the officers' GitHub key (set up on the Post tab).", locked: "Unlock the officer data to see member positions.", bt: "Bear Trap", hq: "HQ", banner: "Banner", last: "Last saved {d} by {b}" },
  zh: {  asT: "🧭 位置 X:{x} Y:{y}", asName: "成員名字", asOk: "✓ 放這裡", asClr: "清空這個位置", asLeft: "還沒分配的人（{n}）——點名字就放進去：", asTip: "✋ 點地圖上虛線的位置，就能把成員放進去（之後按 💾 儲存）。", asDone: "{n} → X:{x} Y:{y}",lgNow: "成員現在的城", lgSpot: "規劃的位置", lgThere: "已到新位置", lgRoad: "路的旗子", lgEarly: "提早蓋的蜂巢旗子", lgS1: "第 1 階段旗子", lgS2: "第 2 階段旗子", lgBuilt: "已蓋好", lgHq: "新總部", lgKill: "要拆", stT: "🧭 搬家步驟", tapTick: "地圖上已經看得到的會自動打 ✅（那裡已經有我們的旗子、總部／熊陷阱／成員已經在新座標）。其他的點一下就能手動勾。", stRoad: "鋪路：從我們的領地插旗到新總部", stEarly: "提早蓋的蜂巢旗子／拆掉別的聯盟的旗子", stKill: "拆", stHq: "總部搬到 {xy}", stS1: "第 1 階段旗子（BT2 那側）", stS2: "第 2 階段旗子（BT1 那側）", stMove2: "BT2 那側的成員搬家", stMove1: "BT1 那側的成員搬家", stMove: "成員搬家", stM2: "已搬 {d} / {n}", stM1: "已搬 {d} / {n}", stM: "已搬 {d} / {n}", stBt: "熊陷阱最後搬", stOther: "規劃裡的其他旗子", stNow: "現在這步", budget: "旗子：現有 {a} 面 + 還要蓋 {b} 面 = {c} / 285", budgetBad: "超過上限，要先拆掉 {n} 面舊旗子", autoB: "這裡已經有我們的旗子（🗺️ 地圖）", rulesT: "📘 蜂巢規則與技巧", rules: ["聯盟總部只能蓋在平原或荒地那一圈，不能蓋在沃土（#2189 是 X、Y 450～749）或遺跡圈。總部放在沃土邊線外，讓城往沃土裡排。", "每支旗幟都要跟總部連在一起（直接或透過其他旗幟）。一支被拆或斷線，靠它連出去的全部都不算。規劃時把城和領地顏色關掉，確認每個連接是真的。", "據點的禁建區不能放旗幟。每個聯盟上限：285 支旗幟、100 座成員城、2 個熊陷阱。", "城要 4 格全部在我們領地裡，才拿得到領地加成，打熊也才算數。", "一個熊陷阱大約配周圍 50 座城。", "搬之前先確認那一帶有沒有別人的城、聯盟建築、山和湖。", "搬家順序：先搬總部 → 旗幟從 BT2 往外放 → 位置變成領地的人才搬 → 熊陷阱最後搬。成員絕對不要自己搬熊陷阱。", "旗幟一支比一支貴。不要拉成又長又細的一條，外圍的旗幟要派兵守。大改之前先把規劃備份一份。"], addT: "➕ 新增／修改位置", addNote: "輸入名字和新的 X Y。那裡如果是計畫裡的空位就填進去，不是的話就新增一個位置；他原本的位置會空出來。", addOk: "設定", addDel: "從計畫移除", freeList: "計畫裡的空位（點一下就帶入）", mvPage: "🚚 聯盟搬家", mvIntro: "只有幹部看得到。載入搬家計畫後，成員搬好就勾一下，有權限的人都可以接手。", noPlan: "還沒載入搬家計畫。", imp: "📥 載入搬家計畫（.csv / .json）", impNote: "Kingshot Mapper（ksmapper.pages.dev）：匯出 → CSV（下載檔案），城的標籤要填成員名字。其他規劃網站的 .json 也可以。只有幹部看得到，成員沒辦法改。 藍圖的旗子標籤：R1… 路、P1… 提早蓋的蜂巢旗子、S1-1… 第 1 階段、S2-1… 第 2 階段、「KILL TTT」= 要拆的別聯盟旗子。", impOk: "已載入計畫：{c} 座城（{n} 座有名字）、{b} 個熊陷阱、{f} 面旗幟。", impBad: "這個檔案看起來不是規劃網站的計畫檔。", impDel: "移除計畫", vNow: "📍 現在位置", vPlan: "🧭 搬家計畫", mvT: "🚚 搬家對照表", mvProg: "已搬 {d} / {n}", mvLeft: "只看還沒搬的", colN: "成員", colNow: "現在", colNew: "新位置", colDone: "已搬", free: "計畫裡還有 {n} 個位置沒填名字。", noPlace: "計畫裡沒有", auto: "已經在新位置", planBy: "計畫載入於 {d}", fixed: "{n} 個名字已改成名單上的寫法。", t: "👥 成員位置", note: "我們的城在遊戲裡的位置（X:Y 是遊戲裡城的座標）。點一下城可以看座標。藍色 = 名單上有，橘色 = 名單上找不到這個名字。",
    find: "找成員…", none: "還沒有存位置。", noneEd: "還沒有存位置，請在下面貼上（一行一個：名字 X Y）。", count: "{n} 座城", pw: "戰力", copy: "📋 複製 X:Y", copied: "已複製 ✅",
    notOn: "地圖上有、名單上找不到：", notMap: "名單上有、地圖上沒有：", paste: "📋 貼上位置", pasteNote: "一行一個：名字 X Y（例如 Sparrow 401 662）。框裡會先放目前的整份名單，直接在這裡改名字或座標，再按「全部取代」就好。「套用」只會新增新名字、移動已有的名字。BT1／BT2 那行是熊陷阱。",
    apply: "套用", replace: "全部取代", cancel: "取消", save: "💾 儲存", saving: "儲存中…", saved: "已儲存 ✅ 其他幹部重新整理後就看得到。", pbDel: "從計畫移除", pbNote: "這是搬家計畫裡的旗子。改 X／Y 可以移動它，或把它從計畫移除。遊戲裡已經立著的旗子請到 🚩 領地改。", unsaved: "還沒儲存——幾秒後會自動儲存。", by: "你的名字",
    whoNow: "現在規劃的是：", edit: "修改", del: "移除", name: "名字", bad: "看不懂這行：{l}", added: "新增 {a} 個，移動 {m} 個。", errAuth: "存好的 GitHub 金鑰失效了，請找 Sherry。", errBusy: "有人同時儲存了，請重新整理再試一次。", errNet: "連不到 GitHub，請再試一次。", noKey: "儲存需要幹部的 GitHub 金鑰（在 Post 分頁設定）。", locked: "解鎖幹部資料後才看得到成員位置。", bt: "熊陷阱", hq: "總部", banner: "旗幟", last: "{b} 在 {d} 儲存" },
  pt: {  asT: "🧭 Lugar X:{x} Y:{y}", asName: "Nome do membro", asOk: "✓ Colocar aqui", asClr: "Esvaziar este lugar", asLeft: "Ainda sem lugar ({n}) — toque num nome:", asTip: "✋ Toque num lugar tracejado no mapa para pôr um membro (depois 💾 Salvar).", asDone: "{n} → X:{x} Y:{y}",lgNow: "Membro agora", lgSpot: "Lugar planejado", lgThere: "No lugar novo", lgRoad: "Estandarte do caminho", lgEarly: "Estandarte da colmeia antecipado", lgS1: "Estandarte da etapa 1", lgS2: "Estandarte da etapa 2", lgBuilt: "Construído", lgHq: "QG novo", lgKill: "Derrubar", stT: "🧭 Etapas da mudança", tapTick: "✅ aparece sozinho quando o mapa já mostra (nosso estandarte lá, QG / Armadilha / membro no novo X Y). Toque num item para marcar à mão.", stRoad: "Caminho: estandartes do nosso território até o QG novo", stEarly: "Estandartes da colmeia antecipados / derrubar estandartes de outras alianças", stKill: "Derrubar", stHq: "Mudar o QG para {xy}", stS1: "Estandartes da etapa 1 (lado BT2)", stS2: "Estandartes da etapa 2 (lado BT1)", stMove2: "Membros do lado BT2 mudam", stMove1: "Membros do lado BT1 mudam", stMove: "Membros mudam", stM2: "{d} / {n} mudaram", stM1: "{d} / {n} mudaram", stM: "{d} / {n} mudaram", stBt: "Armadilhas de Urso por último", stOther: "Outros estandartes do plano", stNow: "agora", budget: "Estandartes: {a} de pé + {b} a construir = {c} / 285", budgetBad: "acima do limite, derrube {n} estandartes antigos antes", autoB: "Nosso estandarte já está aqui (🗺️ Mapa)", rulesT: "📘 Regras e dicas da colmeia", rules: ["QG da aliança só no anel das Planícies ou das Terras Áridas — nunca em Terra Fértil (X e Y 450–749 no #2189) nem no anel das Ruínas. Coloque o QG logo fora da borda fértil e deixe as cidades entrarem nela.", "Todo estandarte precisa se ligar ao QG, direto ou por outros estandartes. Se um for destruído ou cortado, tudo que depende dele deixa de contar. No planejador, esconda cidades e cores de território para conferir cada ligação.", "Sem estandartes na zona proibida de um Posto Avançado. Limites por aliança: 285 estandartes, 100 cidades de membros, 2 Armadilhas de Urso.", "Uma cidade só ganha o bônus de território e só conta na Caça ao Urso com os 4 quadrados dentro do nosso território.", "Cada Armadilha de Urso atende cerca de 50 cidades em volta.", "Antes de mudar, confira se há cidades de outros jogadores, construções de aliança, montanhas e lagos na área.", "Ordem: QG primeiro → estandartes de BT2 para fora → membros quando o lugar vira território → Armadilhas de Urso por último. Membros nunca movem as Armadilhas sozinhos.", "Cada estandarte custa mais que o anterior. Evite linhas longas e finas e proteja os estandartes expostos. Guarde um backup do plano antes de grandes mudanças."], addT: "➕ Adicionar / mudar lugar", addNote: "Digite um nome e o novo X Y. Um lugar vazio do plano ali recebe o nome; senão um lugar novo é criado; o lugar antigo fica livre.", addOk: "Definir", addDel: "Tirar do plano", freeList: "Lugares vazios do plano (toque para usar)", mvPage: "🚚 Mudança da aliança", mvIntro: "Só oficiais. Carregue o plano e marque os membros conforme mudam — quem tiver permissão pode continuar.", noPlan: "Nenhum plano carregado ainda.", imp: "📥 Carregar plano de mudança (.csv / .json)", impNote: "Kingshot Mapper (ksmapper.pages.dev): Exportar → CSV (baixe o arquivo), cidades com o nome dos membros. Um .json de outro planejador também serve. Só oficiais — membros não podem mudar nada aqui. Rótulos do projeto nos estandartes: R1… caminho, P1… colmeia antecipada, S1-1… etapa 1, S2-1… etapa 2, “KILL TTT” = estandarte de outra aliança a derrubar.", impOk: "Plano carregado: {c} cidades ({n} com nome), {b} Armadilhas, {f} estandartes.", impBad: "Esse arquivo não parece um plano do planejador.", impDel: "Remover plano", vNow: "📍 Agora", vPlan: "🧭 Plano de mudança", mvT: "🚚 Tabela de mudança", mvProg: "{d} / {n} mudaram", mvLeft: "Só quem ainda não mudou", colN: "Membro", colNow: "Agora", colNew: "Novo lugar", colDone: "Mudou", free: "{n} lugares do plano ainda sem nome.", noPlace: "fora do plano", auto: "já está lá", planBy: "Plano carregado {d}", fixed: "{n} nomes trocados pela grafia do roster.", t: "👥 Posições dos membros", note: "Nossas cidades como estão no jogo (X:Y = o tile da cidade no jogo). Toque numa cidade para ver as coordenadas. Azul = está no roster, laranja = nome não encontrado no roster.",
    find: "Encontrar membro…", none: "Nenhuma posição salva ainda.", noneEd: "Nenhuma posição salva — cole abaixo (uma por linha: nome X Y).", count: "{n} cidades", pw: "Poder", copy: "📋 Copiar X:Y", copied: "Copiado ✅",
    notOn: "No mapa mas não no roster:", notMap: "No roster mas não no mapa:", paste: "📋 Colar posições", pasteNote: "Uma por linha: nome X Y (ex.: Sparrow 401 662). Um nome que já está no mapa é movido; nomes novos são adicionados. Linhas BT1 / BT2 definem as Armadilhas de Urso.",
    apply: "Aplicar", replace: "Substituir tudo", cancel: "Cancelar", save: "💾 Salvar", saving: "Salvando…", saved: "Salvo ✅ Os outros oficiais veem após atualizar.", pbDel: "Remover do plano", pbNote: "Um estandarte deste plano de mudança. Altere X / Y para mover ou remova do plano. Estandartes que já estão de pé no jogo são alterados em 🚩 Território.", unsaved: "Ainda não salvo — salva sozinho em alguns segundos.", by: "Seu nome",
    whoNow: "Planejando agora:", edit: "Alterar", del: "Remover", name: "Nome", bad: "Não deu para ler: {l}", added: "{a} adicionados, {m} movidos.", errAuth: "A chave do GitHub salva não funciona mais — fale com a Sherry.", errBusy: "Outra pessoa salvou ao mesmo tempo — atualize e tente de novo.", errNet: "Não foi possível conectar ao GitHub — tente de novo.", noKey: "Salvar precisa da chave do GitHub dos oficiais (configurada na aba Postar).", locked: "Desbloqueie os dados dos oficiais para ver as posições.", bt: "Armadilha de Urso", hq: "QG", banner: "Estandarte", last: "Salvo em {d} por {b}" },
  ar: {  asT: "🧭 المكان X:{x} Y:{y}", asName: "اسم العضو", asOk: "✓ ضعه هنا", asClr: "أفرغ هذا المكان", asLeft: "بلا مكان بعد ({n}) — اضغط اسمًا:", asTip: "✋ اضغط مكانًا متقطعًا على الخريطة لتضع عضوًا فيه (ثم 💾 احفظ).", asDone: "{n} ← X:{x} Y:{y}",lgNow: "مدينة العضو الآن", lgSpot: "مكان مخطط", lgThere: "في المكان الجديد", lgRoad: "راية الطريق", lgEarly: "راية خلية مبكرة", lgS1: "راية المرحلة 1", lgS2: "راية المرحلة 2", lgBuilt: "مبنية", lgHq: "المقر الجديد", lgKill: "إزالة", stT: "🧭 خطوات الانتقال", tapTick: "تظهر ✅ تلقائيًا عندما تُظهرها الخريطة (رايتنا قائمة هناك، المقر / فخ الدب / العضو في X Y الجديد). اضغط عنصرًا لتعليمه يدويًا.", stRoad: "الطريق: رايات من أرضنا إلى المقر الجديد", stEarly: "رايات خلية مبكرة / إزالة رايات التحالفات الأخرى", stKill: "إزالة", stHq: "نقل المقر إلى {xy}", stS1: "رايات المرحلة 1 (جهة BT2)", stS2: "رايات المرحلة 2 (جهة BT1)", stMove2: "ينتقل أعضاء جهة BT2", stMove1: "ينتقل أعضاء جهة BT1", stMove: "ينتقل الأعضاء", stM2: "انتقل {d} / {n}", stM1: "انتقل {d} / {n}", stM: "انتقل {d} / {n}", stBt: "فخاخ الدب في النهاية", stOther: "رايات أخرى في الخطة", stNow: "الآن", budget: "الرايات: {a} قائمة + {b} للبناء = {c} / 285", budgetBad: "فوق الحد، أزل {n} رايات قديمة أولًا", autoB: "رايتنا قائمة هنا بالفعل (🗺️ الخريطة)", rulesT: "📘 قواعد ونصائح الخلية", rules: ["مقر التحالف فقط في حلقة السهول أو الأراضي القاحلة — ليس على الأرض الخصبة أبدًا (X وY من 450 إلى 749 في ‎#2189) ولا في حلقة الأطلال. ضع المقر خارج حافة الأرض الخصبة مباشرة ودع المدن تمتد إلى داخلها.", "يجب أن تتصل كل راية بالمقر مباشرة أو عبر رايات أخرى. إذا دُمّرت راية أو انقطعت، يتوقف احتساب كل ما يعتمد عليها. في أداة التخطيط أخفِ المدن وألوان الأراضي للتأكد من كل اتصال.", "لا رايات داخل منطقة حظر البناء حول المواقع المتقدمة. الحد لكل تحالف: 285 راية، 100 مدينة أعضاء، فخّا دب.", "تحصل المدينة على مكافأة الأراضي وتُحتسب في صيد الدب فقط عندما تكون مربعاتها الأربعة كلها داخل أراضينا.", "كل فخ دب يخدم نحو 50 مدينة حوله.", "قبل الانتقال تحقّق من وجود مدن لاعبين آخرين أو مبانٍ تحالف أو جبال أو بحيرات في المنطقة.", "الترتيب: المقر أولًا ← الرايات من BT2 إلى الخارج ← ينتقل الأعضاء عندما يصبح مكانهم ضمن الأراضي ← فخاخ الدب في النهاية. لا ينقل الأعضاء فخاخ الدب بأنفسهم أبدًا.", "كل راية أغلى من التي قبلها. تجنّب خطوط الرايات الطويلة الرفيعة واحرس الرايات المكشوفة. احفظ نسخة احتياطية من الخطة قبل التغييرات الكبيرة."], addT: "➕ إضافة / تغيير مكان", addNote: "اكتب الاسم وX Y الجديدين. المكان الفارغ هناك يأخذ الاسم وإلا يُضاف مكان جديد؛ ويصبح مكانه القديم فارغًا.", addOk: "تعيين", addDel: "إخراجه من الخطة", freeList: "أماكن فارغة في الخطة (اضغط لاستخدامها)", mvPage: "🚚 انتقال التحالف", mvIntro: "للضباط فقط. حمّل خطة الانتقال ثم علّم الأعضاء عند انتقالهم — يمكن لأي شخص لديه الصلاحية المتابعة.", noPlan: "لم تُحمَّل خطة بعد.", imp: "📥 تحميل خطة الانتقال (.csv / .json)", impNote: "Kingshot Mapper (ksmapper.pages.dev): التصدير → CSV (نزّل الملف)، والمدن بأسماء الأعضاء. ملف .json من أداة تخطيط أخرى يعمل أيضًا. للضباط فقط — لا يستطيع الأعضاء تغيير شيء هنا. تسميات المخطط على الرايات: R1… الطريق، P1… رايات خلية مبكرة، S1-1… المرحلة 1، S2-1… المرحلة 2، “KILL TTT” = راية تحالف آخر يجب إزالتها.", impOk: "تم تحميل الخطة: {c} مدينة ({n} بأسماء)، {b} مصيدة، {f} راية.", impBad: "هذا الملف لا يبدو خطة من أداة التخطيط.", impDel: "إزالة الخطة", vNow: "📍 الآن", vPlan: "🧭 خطة الانتقال", mvT: "🚚 جدول الانتقال", mvProg: "انتقل {d} / {n}", mvLeft: "من لم ينتقل فقط", colN: "العضو", colNow: "الآن", colNew: "المكان الجديد", colDone: "انتقل", free: "{n} مكانًا في الخطة بلا اسم بعد.", noPlace: "ليس في الخطة", auto: "موجود هناك", planBy: "حُمّلت الخطة {d}", fixed: "غُيّر {n} اسمًا إلى كتابته في القائمة.", t: "👥 مواقع الأعضاء", note: "مدننا كما هي في اللعبة (X:Y = مربع المدينة في اللعبة). اضغط على مدينة لترى إحداثياتها. أزرق = في القائمة، برتقالي = الاسم غير موجود في القائمة.",
    find: "ابحث عن عضو…", none: "لا توجد مواقع محفوظة بعد.", noneEd: "لا توجد مواقع محفوظة — الصقها بالأسفل (سطر لكل عضو: الاسم X Y).", count: "{n} مدينة", pw: "القوة", copy: "📋 نسخ X:Y", copied: "تم النسخ ✅",
    notOn: "على الخريطة لكن ليس في القائمة:", notMap: "في القائمة لكن ليس على الخريطة:", paste: "📋 لصق المواقع", pasteNote: "سطر لكل عضو: الاسم X Y (مثل Sparrow 401 662). الاسم الموجود يُنقل، والأسماء الجديدة تُضاف. سطرا BT1 / BT2 لمصائد الدب.",
    apply: "تطبيق", replace: "استبدال الكل", cancel: "إلغاء", save: "💾 حفظ", saving: "جارٍ الحفظ…", saved: "تم الحفظ ✅ يراه الضباط الآخرون بعد التحديث.", pbDel: "إزالة من الخطة", pbNote: "راية من خطة النقل هذه. غيّر X / Y لتحريكها أو أزلها من الخطة. الرايات القائمة فعلاً في اللعبة تُعدَّل في 🚩 الأراضي.", unsaved: "لم يُحفظ بعد — سيُحفظ تلقائيًا بعد ثوانٍ.", by: "اسمك",
    whoNow: "التخطيط الآن لـ:", edit: "تغيير", del: "إزالة", name: "الاسم", bad: "تعذّرت قراءة: {l}", added: "أُضيف {a}، ونُقل {m}.", errAuth: "مفتاح GitHub المحفوظ لم يعد يعمل — اسأل Sherry.", errBusy: "حفظ شخص آخر في الوقت نفسه — حدّث وحاول مجددًا.", errNet: "تعذّر الاتصال بـ GitHub — حاول مجددًا.", noKey: "الحفظ يحتاج مفتاح GitHub الخاص بالضباط (يُضبط في تبويب النشر).", locked: "افتح بيانات الضباط لرؤية مواقع الأعضاء.", bt: "مصيدة الدب", hq: "المقر", banner: "راية", last: "حفظه {b} في {d}" },
  ko: {  asT: "🧭 자리 X:{x} Y:{y}", asName: "연맹원 이름", asOk: "✓ 여기에 배치", asClr: "이 자리 비우기", asLeft: "아직 자리 없음 ({n}) — 이름을 누르세요:", asTip: "✋ 지도의 점선 자리를 눌러 연맹원을 배치하세요 (그다음 💾 저장).", asDone: "{n} → X:{x} Y:{y}",lgNow: "지금 연맹원 성", lgSpot: "계획한 자리", lgThere: "새 자리에 도착", lgRoad: "길 깃발", lgEarly: "먼저 세우는 벌집 깃발", lgS1: "1단계 깃발", lgS2: "2단계 깃발", lgBuilt: "세움", lgHq: "새 본부", lgKill: "철거", stT: "🧭 이사 단계", tapTick: "지도에 이미 보이면 ✅가 저절로 붙어요 (우리 깃발이 그 자리에 있음, 본부 / 곰 함정 / 연맹원이 새 X Y에 있음). 나머지는 눌러서 직접 체크하세요.", stRoad: "길: 우리 영토에서 새 본부까지 깃발", stEarly: "먼저 세우는 벌집 깃발 / 다른 연맹 깃발 철거", stKill: "철거", stHq: "본부를 {xy}로 이전", stS1: "1단계 깃발 (BT2 쪽)", stS2: "2단계 깃발 (BT1 쪽)", stMove2: "BT2 쪽 연맹원 이사", stMove1: "BT1 쪽 연맹원 이사", stMove: "연맹원 이사", stM2: "{d} / {n} 이사함", stM1: "{d} / {n} 이사함", stM: "{d} / {n} 이사함", stBt: "곰 함정은 마지막", stOther: "계획의 다른 깃발", stNow: "지금", budget: "깃발: 세워진 {a}개 + 더 세울 {b}개 = {c} / 285", budgetBad: "한도 초과, 먼저 옛 깃발 {n}개를 철거하세요", autoB: "우리 깃발이 이미 여기 있어요 (🗺️ 지도)", rulesT: "📘 벌집 규칙과 팁", rules: ["연맹 본부는 평원이나 황무지 고리에만 지을 수 있어요 — 비옥한 땅(#2189에서 X, Y 450–749)이나 유적 고리에는 절대 안 돼요. 본부는 비옥한 땅 가장자리 바로 밖에 두고, 성은 그 안쪽으로 배치하세요.", "모든 깃발은 본부와 이어져야 해요(직접 또는 다른 깃발을 통해). 하나가 부서지거나 끊기면 거기에 기댄 땅은 모두 무효가 돼요. 배치 도구에서 성과 영토 색을 끄고 연결이 진짜인지 확인하세요.", "전초기지 건설 금지 구역에는 깃발을 둘 수 없어요. 연맹당 한도: 깃발 285개, 연맹원 성 100개, 곰 함정 2개.", "성의 4칸이 모두 우리 영토 안에 있어야 영토 보너스를 받고 곰 사냥에도 포함돼요.", "곰 함정 하나가 주변 성 약 50개를 맡아요.", "이사 전에 그 지역에 다른 플레이어의 성, 연맹 건물, 산, 호수가 있는지 확인하세요.", "순서: 본부 먼저 → 깃발은 BT2에서 바깥쪽으로 → 자리가 영토가 된 연맹원부터 이사 → 곰 함정은 마지막. 연맹원은 절대 곰 함정을 직접 옮기지 마세요.", "깃발은 지을수록 비싸져요. 길고 가는 깃발 줄은 피하고, 바깥 깃발은 수비하세요. 크게 바꾸기 전에 계획을 백업해 두세요."], addT: "➕ 자리 추가 / 변경", addNote: "이름과 새 X Y를 입력하세요. 그 자리가 계획의 빈자리면 이름이 들어가고, 아니면 새 자리가 추가돼요. 원래 자리는 비게 돼요.", addOk: "설정", addDel: "계획에서 빼기", freeList: "계획의 빈자리 (누르면 입력돼요)", mvPage: "🚚 연맹 이사", mvIntro: "간부 전용. 이사 계획을 불러오고 이사한 사람을 체크하세요 — 권한 있는 사람이 이어서 할 수 있어요.", noPlan: "아직 불러온 계획이 없어요.", imp: "📥 이사 계획 불러오기 (.csv / .json)", impNote: "Kingshot Mapper (ksmapper.pages.dev): 내보내기 → CSV (파일 다운로드), 성 라벨은 연맹원 이름. 다른 배치 사이트의 .json도 돼요. 간부 전용 — 연맹원은 여기서 아무것도 바꿀 수 없어요. 깃발 라벨: R1… 길, P1… 먼저 세우는 벌집 깃발, S1-1… 1단계, S2-1… 2단계, “KILL TTT” = 철거할 다른 연맹 깃발.", impOk: "계획 불러옴: 성 {c}개 (이름 있는 성 {n}개), 곰 함정 {b}개, 깃발 {f}개.", impBad: "배치 계획 파일이 아닌 것 같아요.", impDel: "계획 삭제", vNow: "📍 현재", vPlan: "🧭 이사 계획", mvT: "🚚 이사 표", mvProg: "{d} / {n}명 이사함", mvLeft: "아직 안 한 사람만", colN: "연맹원", colNow: "현재", colNew: "새 위치", colDone: "완료", free: "계획에 이름 없는 자리 {n}개.", noPlace: "계획에 없음", auto: "이미 도착", planBy: "{d}에 불러온 계획", fixed: "이름 {n}개를 명단 표기로 바꿨어요.", t: "👥 연맹원 위치", note: "게임 속 우리 성 위치 (X:Y = 게임의 성 좌표). 성을 누르면 좌표가 보여요. 파랑 = 명단에 있음, 주황 = 명단에서 이름을 못 찾음.",
    find: "연맹원 찾기…", none: "저장된 위치가 아직 없어요.", noneEd: "저장된 위치가 없어요 — 아래에 붙여 넣으세요 (한 줄에 하나: 이름 X Y).", count: "성 {n}개", pw: "전투력", copy: "📋 X:Y 복사", copied: "복사됨 ✅",
    notOn: "지도엔 있지만 명단에 없음:", notMap: "명단엔 있지만 지도에 없음:", paste: "📋 위치 붙여넣기", pasteNote: "한 줄에 하나: 이름 X Y (예: Sparrow 401 662). 이미 있는 이름은 옮겨지고 새 이름은 추가돼요. BT1 / BT2 줄은 곰 함정이에요.",
    apply: "적용", replace: "전부 바꾸기", cancel: "취소", save: "💾 저장", saving: "저장 중…", saved: "저장됨 ✅ 다른 간부는 새로고침하면 보여요.", pbDel: "계획에서 빼기", pbNote: "이 이사 계획의 깃발이야. X / Y를 바꿔 옮기거나 계획에서 뺄 수 있어. 게임에 이미 서 있는 깃발은 🚩 영토에서 바꿔.", unsaved: "아직 저장 안 됨 — 몇 초 뒤 자동으로 저장돼요.", by: "이름",
    whoNow: "지금 계획 중:", edit: "변경", del: "삭제", name: "이름", bad: "읽을 수 없음: {l}", added: "{a}명 추가, {m}명 이동.", errAuth: "저장된 GitHub 키가 더 이상 안 돼요 — Sherry에게 물어보세요.", errBusy: "다른 사람이 동시에 저장했어요 — 새로고침 후 다시 해 주세요.", errNet: "GitHub에 연결할 수 없어요 — 다시 해 주세요.", noKey: "저장하려면 간부 GitHub 키가 필요해요 (게시 탭에서 설정).", locked: "간부 데이터를 잠금 해제해야 위치가 보여요.", bt: "곰 함정", hq: "본부", banner: "깃발", last: "{b}님이 {d}에 저장" },
};
/* 📍 texts for the MightPulse positions card */
for (const [l, o] of Object.entries({"en": {"mpT": "📍 Positions from MightPulse", "mpHow": "MightPulse only changes positions after someone presses “Update Map” on its map. After members move: ① open the MightPulse map and press Update Map ② wait a moment ③ ↻ Get positions here ④ check the changes and press ✅ Use these positions (it saves 👥 Member positions).", "mpMap": "🗺️ MightPulse map ↗", "mpGet": "↻ Get positions", "mpBusy": "Getting positions… {d} / {n}", "mpAt": "Fetched {t}", "mpNever": "Not fetched yet.", "mpWait": "Someone fetched less than 2 minutes ago — showing that.", "mpQuota": "Today's MightPulse limit is used up — try again tomorrow.", "mpErr": "Couldn't reach the site's server — try again.", "mpNone": "No changes: 👥 Member positions already match MightPulse.", "mpChg": "{n} changes:", "mpArr": "at the new spot", "mpNew": "new", "mpOld": "⚠️ MightPulse data over 2 hours old (press Update Map on MightPulse): {names}", "mpUse": "✅ Use these positions", "mpUsed": "{n} positions updated and saved.", "mpNoEd": "Only officers who can edit 🗺️ Map can save positions.", "mpStep": "When they have moved: press Update Map on MightPulse, then ↻ Get positions (📍 card above).", "mpLast": "📍 Positions fetched {t}"}, "zh": {"mpT": "📍 從 MightPulse 更新座標", "mpHow": "MightPulse 要有人在它的地圖按「Update Map」座標才會更新。成員搬完之後：① 打開 MightPulse 地圖按 Update Map ② 等一下 ③ 在這裡按 ↻ 取得座標 ④ 確認變動，按 ✅ 套用這些座標（會存進 👥 成員位置）。", "mpMap": "🗺️ MightPulse 地圖 ↗", "mpGet": "↻ 取得座標", "mpBusy": "取得座標中… {d} / {n}", "mpAt": "取得時間 {t}", "mpNever": "還沒取得過。", "mpWait": "2 分鐘內有人取得過，先顯示那一次的。", "mpQuota": "今天的 MightPulse 次數用完了，明天再試。", "mpErr": "連不到網站的伺服器，再試一次。", "mpNone": "沒有變動：👥 成員位置已經跟 MightPulse 一樣。", "mpChg": "{n} 個變動：", "mpArr": "已到新位置", "mpNew": "新的", "mpOld": "⚠️ 這些人的 MightPulse 資料超過 2 小時（去 MightPulse 按 Update Map）：{names}", "mpUse": "✅ 套用這些座標", "mpUsed": "已更新並儲存 {n} 個座標。", "mpNoEd": "有 🗺️ 地圖編輯權限的幹部才能儲存座標。", "mpStep": "搬完之後：去 MightPulse 按 Update Map，再按 ↻ 取得座標（上面的 📍 卡片）。", "mpLast": "📍 座標取得時間 {t}"}, "pt": {"mpT": "📍 Posições do MightPulse", "mpHow": "O MightPulse só muda as posições depois que alguém aperta “Update Map” no mapa dele. Depois que os membros mudarem: ① abra o mapa do MightPulse e aperte Update Map ② espere um pouco ③ ↻ Buscar posições aqui ④ confira as mudanças e aperte ✅ Usar estas posições (salva 👥 Posições dos membros).", "mpMap": "🗺️ Mapa do MightPulse ↗", "mpGet": "↻ Buscar posições", "mpBusy": "Buscando posições… {d} / {n}", "mpAt": "Buscado {t}", "mpNever": "Ainda não buscado.", "mpWait": "Alguém buscou há menos de 2 minutos — mostrando isso.", "mpQuota": "O limite do MightPulse de hoje acabou — tente amanhã.", "mpErr": "Não deu para falar com o servidor do site — tente de novo.", "mpNone": "Sem mudanças: 👥 Posições dos membros já batem com o MightPulse.", "mpChg": "{n} mudanças:", "mpArr": "no lugar novo", "mpNew": "novo", "mpOld": "⚠️ Dados do MightPulse com mais de 2 horas (aperte Update Map no MightPulse): {names}", "mpUse": "✅ Usar estas posições", "mpUsed": "{n} posições atualizadas e salvas.", "mpNoEd": "Só oficiais que podem editar 🗺️ Mapa salvam posições.", "mpStep": "Depois que mudarem: aperte Update Map no MightPulse e depois ↻ Buscar posições (cartão 📍 acima).", "mpLast": "📍 Posições buscadas {t}"}, "ar": {"mpT": "📍 المواقع من MightPulse", "mpHow": "لا يغيّر MightPulse المواقع إلا بعد أن يضغط أحد “Update Map” على خريطته. بعد انتقال الأعضاء: ① افتح خريطة MightPulse واضغط Update Map ② انتظر قليلًا ③ ↻ جلب المواقع هنا ④ راجع التغييرات واضغط ✅ استخدم هذه المواقع (تُحفظ في 👥 مواقع الأعضاء).", "mpMap": "🗺️ خريطة MightPulse ↗", "mpGet": "↻ جلب المواقع", "mpBusy": "جارٍ جلب المواقع… {d} / {n}", "mpAt": "جُلبت {t}", "mpNever": "لم تُجلب بعد.", "mpWait": "جلبها أحدهم قبل أقل من دقيقتين — نعرض تلك.", "mpQuota": "انتهى حد MightPulse لليوم — حاول غدًا.", "mpErr": "تعذّر الوصول إلى خادم الموقع — حاول مرة أخرى.", "mpNone": "لا تغييرات: 👥 مواقع الأعضاء تطابق MightPulse.", "mpChg": "{n} تغييرات:", "mpArr": "في المكان الجديد", "mpNew": "جديد", "mpOld": "⚠️ بيانات MightPulse أقدم من ساعتين (اضغط Update Map في MightPulse): {names}", "mpUse": "✅ استخدم هذه المواقع", "mpUsed": "حُدّث {n} موقعًا وحُفظ.", "mpNoEd": "يحفظ المواقع فقط الضباط الذين يمكنهم تعديل 🗺️ الخريطة.", "mpStep": "بعد انتقالهم: اضغط Update Map في MightPulse ثم ↻ جلب المواقع (بطاقة 📍 أعلاه).", "mpLast": "📍 جُلبت المواقع {t}"}, "ko": {"mpT": "📍 MightPulse에서 위치 가져오기", "mpHow": "MightPulse는 누군가 지도에서 “Update Map”을 눌러야 위치가 바뀌어요. 연맹원이 이사한 뒤: ① MightPulse 지도를 열고 Update Map 누르기 ② 잠시 기다리기 ③ 여기서 ↻ 위치 가져오기 ④ 변경을 확인하고 ✅ 이 위치 사용 누르기 (👥 연맹원 위치에 저장돼요).", "mpMap": "🗺️ MightPulse 지도 ↗", "mpGet": "↻ 위치 가져오기", "mpBusy": "위치 가져오는 중… {d} / {n}", "mpAt": "가져온 시각 {t}", "mpNever": "아직 가져오지 않았어요.", "mpWait": "2분 안에 누가 가져왔어요 — 그 결과를 보여요.", "mpQuota": "오늘 MightPulse 한도를 다 썼어요 — 내일 다시 해 보세요.", "mpErr": "사이트 서버에 연결할 수 없어요 — 다시 해 보세요.", "mpNone": "변경 없음: 👥 연맹원 위치가 MightPulse와 같아요.", "mpChg": "변경 {n}개:", "mpArr": "새 자리 도착", "mpNew": "새로", "mpOld": "⚠️ MightPulse 데이터가 2시간 넘음 (MightPulse에서 Update Map 누르기): {names}", "mpUse": "✅ 이 위치 사용", "mpUsed": "위치 {n}개를 바꾸고 저장했어요.", "mpNoEd": "🗺️ 지도 편집 권한이 있는 간부만 위치를 저장할 수 있어요.", "mpStep": "이사한 뒤: MightPulse에서 Update Map을 누르고 ↻ 위치 가져오기 (위의 📍 카드).", "mpLast": "📍 위치 가져온 시각 {t}"}})) Object.assign(T[l], o);
for (const [l, o] of Object.entries({"en": {"goNow": "📍 Our HQ now", "goNew": "🧭 New HQ", "far": "Far from our HQ (not drawn on the map):"}, "zh": {"goNow": "📍 我們的總部", "goNew": "🧭 新總部", "far": "離我們總部很遠（地圖上沒畫）："}, "pt": {"goNow": "📍 Nosso QG agora", "goNew": "🧭 QG novo", "far": "Longe do nosso QG (fora do mapa):"}, "ar": {"goNow": "📍 مقرنا الآن", "goNew": "🧭 المقر الجديد", "far": "بعيد عن مقرنا (غير مرسوم على الخريطة):"}, "ko": {"goNow": "📍 지금 우리 본부", "goNew": "🧭 새 본부", "far": "우리 본부에서 멀리 있음 (지도에 안 그림):"}})) Object.assign(T[l], o);
for (const [l, o] of Object.entries({"en": {"mpGone": "Not in the alliance any more (not on the roster) — removed from 👥 Member positions when you press ✅:", "mpGoneBtn": "✅ Remove them"}, "zh": {"mpGone": "已經不在聯盟（名單上沒有）——按 ✅ 會從 👥 成員位置移除：", "mpGoneBtn": "✅ 移除他們"}, "pt": {"mpGone": "Não está mais na aliança (fora do roster) — sai de 👥 Posições dos membros ao apertar ✅:", "mpGoneBtn": "✅ Remover"}, "ar": {"mpGone": "لم يعد في التحالف (ليس في القائمة) — يُزال من 👥 مواقع الأعضاء عند الضغط على ✅:", "mpGoneBtn": "✅ إزالتهم"}, "ko": {"mpGone": "이제 연맹에 없음 (명단에 없음) — ✅를 누르면 👥 연맹원 위치에서 빠져요:", "mpGoneBtn": "✅ 빼기"}})) Object.assign(T[l], o);
for (const [l, o] of Object.entries({"en": {"rnT": "✏️ Renamed ({n}) — same player, new name:", "rnBtn": "✏️ Use the new names"}, "zh": {"rnT": "✏️ 改名了（{n}）——同一個人，新名字：", "rnBtn": "✏️ 換成新名字"}, "pt": {"rnT": "✏️ Mudaram de nome ({n}) — mesmo jogador, nome novo:", "rnBtn": "✏️ Usar os nomes novos"}, "ar": {"rnT": "✏️ غيّروا أسماءهم ({n}) — اللاعب نفسه باسم جديد:", "rnBtn": "✏️ استخدم الأسماء الجديدة"}, "ko": {"rnT": "✏️ 이름 변경 ({n}) — 같은 플레이어, 새 이름:", "rnBtn": "✏️ 새 이름으로 바꾸기"}})) Object.assign(T[l], o);
for (const [l, o] of Object.entries({"en": {"mpFail": "⚠️ {n} players couldn't be read this time — they keep the position from last time. Press 📍 again in a minute or two."}, "zh": {"mpFail": "⚠️ 這次有 {n} 個人沒查到，先沿用上一次的位置。過一兩分鐘再按一次 📍。"}, "pt": {"mpFail": "⚠️ {n} jogadores não puderam ser lidos agora — ficam com a posição da última vez. Aperte 📍 de novo em um ou dois minutos."}, "ar": {"mpFail": "⚠️ تعذّرت قراءة {n} لاعبًا هذه المرة — تبقى مواقعهم كما كانت في المرة السابقة. اضغط 📍 مرة أخرى بعد دقيقة أو دقيقتين."}, "ko": {"mpFail": "⚠️ 이번에 {n}명은 읽지 못했어요 — 지난번 위치를 그대로 써요. 1~2분 뒤 📍를 다시 누르세요."}})) Object.assign(T[l], o);
for (const [l, o] of Object.entries({"en": {"mpT": "📍 Positions from the roster", "mpHow": "Every member's castle X:Y comes with the roster (MightPulse, 4 times a day: 02:13, 08:13, 14:13, 20:13 UTC). MightPulse only knows new positions after someone presses “Update Map” on its map. After members move: ① open the MightPulse map and press Update Map ② 🔄 Update roster now (about 5 minutes — the same button as on 🕵️ Watch) ③ check the changes ④ ✅ Use these positions (it saves 👥 Member positions).", "mpFail": "⚠️ {n} members have no position on MightPulse — they are left as they are.", "mpStep": "When they have moved: press Update Map on MightPulse, then 🔄 Update roster now (📍 card above).", "mpLast": "📍 Roster {t}"}, "zh": {"mpT": "📍 從名單更新座標", "mpHow": "每個人的城堡座標都在名單裡（MightPulse，每天 UTC 02:13、08:13、14:13、20:13 自動更新）。MightPulse 要有人在它的地圖按「Update Map」才會知道新座標。成員搬完之後：① 打開 MightPulse 地圖按 Update Map ② 按 🔄 立即更新名單（大約 5 分鐘，跟 🕵️ 觀察頁是同一個按鈕）③ 確認變動 ④ 按 ✅ 套用這些座標（會存進 👥 成員位置）。", "mpFail": "⚠️ 有 {n} 個人在 MightPulse 上沒有座標，先不動。", "mpStep": "搬完之後：去 MightPulse 按 Update Map，再按 🔄 立即更新名單（上面的 📍 卡片）。", "mpLast": "📍 名單 {t}"}, "pt": {"mpT": "📍 Posições do roster", "mpHow": "O X:Y do castelo de cada membro vem com o roster (MightPulse, 4 vezes por dia: 02:13, 08:13, 14:13, 20:13 UTC). O MightPulse só sabe as posições novas depois que alguém aperta “Update Map” no mapa dele. Depois que os membros mudarem: ① abra o mapa do MightPulse e aperte Update Map ② 🔄 Atualizar o roster agora (uns 5 minutos — o mesmo botão do 🕵️ Vigilância) ③ confira as mudanças ④ ✅ Usar estas posições (salva 👥 Posições dos membros).", "mpFail": "⚠️ {n} membros não têm posição no MightPulse — ficam como estão.", "mpStep": "Depois que mudarem: aperte Update Map no MightPulse e depois 🔄 Atualizar o roster agora (cartão 📍 acima).", "mpLast": "📍 Roster {t}"}, "ar": {"mpT": "📍 المواقع من القائمة", "mpHow": "إحداثيات قلعة كل عضو تأتي مع القائمة (MightPulse، 4 مرات يوميًا: 02:13، 08:13، 14:13، 20:13 UTC). لا يعرف MightPulse المواقع الجديدة إلا بعد أن يضغط أحد “Update Map” على خريطته. بعد انتقال الأعضاء: ① افتح خريطة MightPulse واضغط Update Map ② 🔄 حدّث القائمة الآن (نحو 5 دقائق — نفس زر 🕵️ المراقبة) ③ راجع التغييرات ④ ✅ استخدم هذه المواقع (تُحفظ في 👥 مواقع الأعضاء).", "mpFail": "⚠️ {n} أعضاء بلا موقع في MightPulse — تبقى كما هي.", "mpStep": "بعد انتقالهم: اضغط Update Map في MightPulse ثم 🔄 حدّث القائمة الآن (بطاقة 📍 أعلاه).", "mpLast": "📍 القائمة {t}"}, "ko": {"mpT": "📍 명단에서 위치 가져오기", "mpHow": "연맹원마다 성 X:Y가 명단에 들어 있어요 (MightPulse, 하루 4번 02:13, 08:13, 14:13, 20:13 UTC). MightPulse는 누군가 지도에서 “Update Map”을 눌러야 새 위치를 알아요. 연맹원이 이사한 뒤: ① MightPulse 지도를 열고 Update Map 누르기 ② 🔄 명단 지금 업데이트 (약 5분 — 🕵️ 관찰 탭과 같은 버튼) ③ 변경 확인 ④ ✅ 이 위치 사용 (👥 연맹원 위치에 저장돼요).", "mpFail": "⚠️ {n}명은 MightPulse에 위치가 없어요 — 그대로 둬요.", "mpStep": "이사한 뒤: MightPulse에서 Update Map을 누르고 🔄 명단 지금 업데이트 (위의 📍 카드).", "mpLast": "📍 명단 {t}"}})) Object.assign(T[l], o);
for (const [l, o] of Object.entries({"en": {"mpT": "📍 Where everyone is now", "mpHow": "After members move: ① open the MightPulse map and press Update Map ② press 📍 Update positions (up to about a minute — only positions, not the whole roster) ③ check the changes ④ ✅ Use these positions. Someone joined or left? Press 🔄 Update roster now first (about 5 min), then 📍.", "mpBtn": "📍 Update positions", "mpBusy": "Looking up…", "mpGot": "📍 Positions {t} · {n} members", "mpErr": "⚠️ Couldn't get positions — try again in a minute."}, "zh": {"mpT": "📍 大家現在的位置", "mpHow": "成員搬完之後：① 打開 MightPulse 地圖按 Update Map ② 按 📍 更新位置（最多約 1 分鐘，只抓位置，不更新整份名單）③ 確認變動 ④ 按 ✅ 套用這些座標。 有人加入或退出？先按 🔄 立即更新名單（約 5 分鐘），再按 📍。", "mpBtn": "📍 更新位置", "mpBusy": "查詢中…", "mpGot": "📍 位置 {t} · {n} 人", "mpErr": "⚠️ 位置抓不到——過一分鐘再試。"}, "pt": {"mpT": "📍 Onde cada um está agora", "mpHow": "Depois que os membros mudarem: ① abra o mapa da MightPulse e aperte Update Map ② aperte 📍 Atualizar posições (até cerca de 1 minuto — só as posições, não o roster todo) ③ confira as mudanças ④ ✅ Usar estas posições. Alguém entrou ou saiu? Primeiro 🔄 Atualizar o roster agora (uns 5 min), depois 📍.", "mpBtn": "📍 Atualizar posições", "mpBusy": "Buscando…", "mpGot": "📍 Posições {t} · {n} membros", "mpErr": "⚠️ Não deu para buscar as posições — tente de novo em um minuto."}, "ar": {"mpT": "📍 أين الجميع الآن", "mpHow": "بعد انتقال الأعضاء: ① افتح خريطة MightPulse واضغط Update Map ② اضغط 📍 تحديث المواقع (حتى دقيقة تقريبًا — المواقع فقط، لا القائمة كلها) ③ راجع التغييرات ④ ✅ استخدم هذه المواقع. انضم أحد أو غادر؟ اضغط أولًا 🔄 حدّث القائمة الآن (نحو 5 دقائق)، ثم 📍.", "mpBtn": "📍 تحديث المواقع", "mpBusy": "جارٍ البحث…", "mpGot": "📍 المواقع {t} · {n} عضوًا", "mpErr": "⚠️ تعذّر جلب المواقع — حاول بعد دقيقة."}, "ko": {"mpT": "📍 지금 모두의 위치", "mpHow": "연맹원이 이사한 뒤: ① MightPulse 지도를 열고 Update Map을 누르세요 ② 📍 위치 업데이트 (최대 약 1분 — 위치만, 명단 전체는 아님) ③ 변경 확인 ④ ✅ 이 위치 사용. 누가 들어오거나 나갔나요? 먼저 🔄 명단 지금 업데이트(약 5분), 그다음 📍.", "mpBtn": "📍 위치 업데이트", "mpBusy": "찾는 중…", "mpGot": "📍 위치 {t} · {n}명", "mpErr": "⚠️ 위치를 못 가져왔어요 — 1분 뒤 다시 해 보세요."}})) Object.assign(T[l] = T[l] || {}, o);   // 📍 positions only, through the Worker (Sherry 2026-11-11)
for (const [l, o] of Object.entries({"en": {"asAuto": "🤖 Placing members automatically isn't set up yet — for now, put them on the spots by hand. Want it automatic? Ask Sparrow."}, "zh": {"asAuto": "🤖 自動分配成員還沒有做——目前請手動把成員放到位置上。想要自動分配的話，請找 Sparrow。"}, "pt": {"asAuto": "🤖 A distribuição automática dos membros ainda não existe — por enquanto, coloque-os nos lugares à mão. Quer automático? Fale com a Sparrow."}, "ar": {"asAuto": "🤖 توزيع الأعضاء تلقائيًا غير متوفر بعد — ضعهم في الأماكن يدويًا الآن. تريده تلقائيًا؟ اسأل Sparrow."}, "ko": {"asAuto": "🤖 연맹원 자동 배치는 아직 없어요 — 지금은 직접 자리에 배치하세요. 자동으로 하고 싶으면 Sparrow에게 물어보세요."}})) Object.assign(T[l], o);
/* 🧭 tap a city on a planned spot = the planned person; 📌 keep where they are (Nia, 2026-11-11); HQ follows the move */
for (const [l, o] of Object.entries({
  en: { spTo: "Move this spot to", spMove: "Move", spDel: "🗑 Delete this spot", spSnap: "📍 Move the spot to where {n} sits now (X:{x} Y:{y})", spTaken: "Another planned spot is already at X:{x} Y:{y}.", spNew: "📍 Make this a planned spot", spNewP: "Not a planned spot. Making it one puts {n} on the public “Where's my spot?” page at this X:Y.", spMoved: "Spot moved to X:{x} Y:{y}", spGone: "Spot deleted", spTip: "Fine-tune the spots: tap a spot to move or delete it; tap a member's city that is not on a spot to make it one. Only people on a planned spot show on the public page.", psPlan: "🧭 Planned here: {n}", psFree: "🧭 Planned spot (nobody yet)", psNow: "Sitting here now: {n}", psEdit: "👤 Edit {n}'s position",
    adT: "📌 Keep where they are", adHow: "Every member of ours whose castle now sits on one of the hive's city spots gets that spot (planned before or not) — only names change; the spots (X:Y, number) never move. Places that are not a planned city spot don't count; people there keep their old spot.",
    adBtn: "📌 Use where they sit now ({n})", adNone: "Every hive city spot already has the name of who sits on it.", adQ: "These {n} spots get a new name:\n{l}{lost}\n\nOK?", adLost: "\n\nNo spot now (someone else sits on theirs) — give them one:\n{l}", adDone: "📌 {n} spots changed.", adCnt: "On a hive city spot now: {n} · spots to rename: {c}", adSpots: "The plan has {n} city spots ({f} with a name, {e} empty).", adWas: "was {n}", adBt: "🐻 BT follows the side of their spot:\n{l}", adBtDone: "🐻 {n} BT marks changed." },
  zh: { spTo: "把這個位置移到", spMove: "移動", spDel: "🗑 刪除這個位置", spSnap: "📍 把位置對齊到 {n} 現在坐的地方（X:{x} Y:{y}）", spTaken: "X:{x} Y:{y} 已經有另一個規劃位置了。", spNew: "📍 把這裡設成規劃位置", spNewP: "這裡不是規劃位置。設成規劃位置之後，{n} 就會以這個座標出現在公開的「我的位置在哪」頁面。", spMoved: "位置已移到 X:{x} Y:{y}", spGone: "位置已刪除", spTip: "位置微調：點一個位置可以移動或刪除；點一個不在規劃位置上的成員的城，可以把那裡設成規劃位置。只有在規劃位置上的人才會出現在公開頁面。", psPlan: "🧭 原本規劃在這裡：{n}", psFree: "🧭 規劃的空位（還沒安排人）", psNow: "現在坐在這裡：{n}", psEdit: "👤 改 {n} 的現在位置",
    adT: "📌 將錯就錯", adHow: "只要是我們聯盟的人，現在城坐在 Hive 的城堡格子上，那一格就換成他的名字（不管他原本有沒有被安排）。只換名字，格子的位置和數量都不會變。不是計畫城堡格子的地方不算，坐在那裡的人維持原本的位置。",
    adBtn: "📌 用現在的位置當新位置（{n} 人）", adNone: "Hive 每一格的名字都已經是坐在上面的人了。", adQ: "這 {n} 格會換名字：\n{l}{lost}\n\n確定嗎？", adLost: "\n\n這些人的格子被別人坐了、自己也沒坐在格子上，會變成沒位置，要再幫他們安排：\n{l}", adDone: "📌 改了 {n} 個位置。", adCnt: "現在坐在 Hive 城堡格子上：{n} 人 · 要換名字：{c} 格", adSpots: "計畫裡共有 {n} 個城堡位置（有名字 {f}、空位 {e}）。", adWas: "原本是 {n}", adBt: "🐻 BT 照他位置在哪一邊改：\n{l}", adBtDone: "🐻 改了 {n} 人的 BT。" },
  pt: { spTo: "Mover este lugar para", spMove: "Mover", spDel: "🗑 Apagar este lugar", spSnap: "📍 Mover o lugar para onde {n} está agora (X:{x} Y:{y})", spTaken: "Já existe outro lugar planejado em X:{x} Y:{y}.", spNew: "📍 Tornar isto um lugar planejado", spNewP: "Não é um lugar planejado. Ao torná-lo um, {n} aparece na página pública “Onde é o meu lugar?” com este X:Y.", spMoved: "Lugar movido para X:{x} Y:{y}", spGone: "Lugar apagado", spTip: "Ajuste fino dos lugares: toque num lugar para mover ou apagar; toque na cidade de um membro que não está num lugar para criar um. Só quem está num lugar planejado aparece na página pública.", psPlan: "🧭 Planejado aqui: {n}", psFree: "🧭 Lugar planejado (ninguém ainda)", psNow: "Aqui agora: {n}", psEdit: "👤 Editar a posição de {n}",
    adT: "📌 Ficar onde estão", adHow: "Todo membro nosso cuja cidade está num lugar de cidade da colmeia fica com esse lugar (planejado antes ou não) — só os nomes mudam; os lugares (X:Y, quantidade) nunca mudam. Lugares fora dos planejados não contam; quem está lá mantém o lugar antigo.",
    adBtn: "📌 Usar onde estão agora ({n})", adNone: "Cada lugar da colmeia já tem o nome de quem está nele.", adQ: "Estes {n} lugares mudam de nome:\n{l}{lost}\n\nOK?", adLost: "\n\nSem lugar agora (outro está no deles) — dê um:\n{l}", adDone: "📌 {n} lugares mudados.", adCnt: "Num lugar da colmeia agora: {n} · a renomear: {c}", adSpots: "O plano tem {n} lugares de cidade ({f} com nome, {e} vazios).", adWas: "era {n}", adBt: "🐻 BT segue o lado do lugar:\n{l}", adBtDone: "🐻 {n} marcas BT mudadas." },
  ar: { spTo: "انقل هذا المكان إلى", spMove: "نقل", spDel: "🗑 احذف هذا المكان", spSnap: "📍 انقل المكان إلى حيث يجلس {n} الآن (X:{x} Y:{y})", spTaken: "يوجد مكان مخطط آخر في X:{x} Y:{y}.", spNew: "📍 اجعل هذا مكانًا مخططًا", spNewP: "ليس مكانًا مخططًا. بجعله مكانًا مخططًا يظهر {n} في الصفحة العامة «أين مكاني؟» بهذا الإحداثي.", spMoved: "نُقل المكان إلى X:{x} Y:{y}", spGone: "حُذف المكان", spTip: "ضبط الأماكن: اضغط مكانًا لنقله أو حذفه؛ واضغط مدينة عضو ليست على مكان مخطط لجعلها مكانًا. يظهر في الصفحة العامة فقط من هم على مكان مخطط.", psPlan: "🧭 المخطط هنا: {n}", psFree: "🧭 مكان مخطط (لا أحد بعد)", psNow: "هنا الآن: {n}", psEdit: "👤 تعديل موقع {n}",
    adT: "📌 ابقوا حيث أنتم", adHow: "كل عضو منا مدينته الآن على أحد أماكن المدن في الخلية يأخذ ذلك المكان (سواء كان مخططًا له أم لا) — تتغير الأسماء فقط؛ الأماكن (X:Y والعدد) لا تتغير. الأماكن غير المخططة لا تُحسب؛ ومن فيها يبقى مكانه القديم.",
    adBtn: "📌 استخدم مواقعهم الحالية ({n})", adNone: "كل مكان في الخلية يحمل بالفعل اسم من يجلس فيه.", adQ: "هذه الأماكن الـ {n} تأخذ اسمًا جديدًا:\n{l}{lost}\n\nموافق؟", adLost: "\n\nبلا مكان الآن (شخص آخر في مكانهم) — أعطهم مكانًا:\n{l}", adDone: "📌 تم تغيير {n} أماكن.", adCnt: "على مكان في الخلية الآن: {n} · لإعادة التسمية: {c}", adSpots: "في الخطة {n} مكان مدينة ({f} باسم، {e} فارغ).", adWas: "كان {n}", adBt: "🐻 يتبع BT جهة المكان:\n{l}", adBtDone: "🐻 تم تغيير {n} علامات BT." },
  ko: { spTo: "이 자리를 옮길 곳", spMove: "옮기기", spDel: "🗑 이 자리 삭제", spSnap: "📍 자리를 {n} 님이 지금 있는 곳으로 옮기기 (X:{x} Y:{y})", spTaken: "X:{x} Y:{y}에는 이미 다른 계획 자리가 있어요.", spNew: "📍 여기를 계획 자리로 만들기", spNewP: "계획 자리가 아니에요. 계획 자리로 만들면 {n} 님이 이 좌표로 공개 ‘내 자리는 어디?’ 페이지에 나와요.", spMoved: "자리를 X:{x} Y:{y}로 옮겼어요", spGone: "자리를 삭제했어요", spTip: "자리 미세 조정: 자리를 누르면 옮기거나 삭제할 수 있고, 계획 자리에 있지 않은 연맹원의 성을 누르면 그곳을 자리로 만들 수 있어요. 계획 자리에 있는 사람만 공개 페이지에 나와요.", psPlan: "🧭 원래 계획: {n}", psFree: "🧭 계획된 빈자리 (아직 없음)", psNow: "지금 여기: {n}", psEdit: "👤 {n}의 위치 수정",
    adT: "📌 지금 자리 그대로", adHow: "우리 연맹원 누구든 지금 성이 하이브의 성 자리 위에 있으면 그 자리를 가져가요(원래 배치 여부 상관없음) — 이름만 바뀌고 자리(X:Y, 개수)는 그대로예요. 계획된 성 자리가 아닌 곳은 안 쳐요; 거기 있는 사람은 원래 자리 그대로.",
    adBtn: "📌 지금 자리로 정하기 ({n}명)", adNone: "하이브의 모든 자리가 이미 앉은 사람 이름이에요.", adQ: "이 {n}개 자리의 이름이 바뀌어요:\n{l}{lost}\n\n괜찮아요?", adLost: "\n\n지금 자리 없음 (다른 사람이 앉음) — 자리를 주세요:\n{l}", adDone: "📌 {n}개 자리를 바꿨어요.", adCnt: "지금 하이브 성 자리 위: {n}명 · 이름 바꿀 자리: {c}", adSpots: "계획의 성 자리: {n}개 (이름 있음 {f}, 빈자리 {e}).", adWas: "원래 {n}", adBt: "🐻 BT는 자리 쪽을 따라가요:\n{l}", adBtDone: "🐻 BT {n}명 바꿨어요." },
})) Object.assign(T[l], o);
/* 🐻 BT1 / BT2 + TC / Power in the 🚚 moving table (Sherry & Nia, 2026-11-05) — the marks are OFFICER.BT, the same list as 📊 Roster */
for (const [l, o] of Object.entries({
  en: { lgOwn: "our territory now (🚩 Territory)", rsb: "Bread", rsq: "Stone", rsi: "Iron", rsw: "Wood", rsSum: "🌾 Resources inside the hive's territory: {n} ({l}) — the land we really hold now (🚩 Territory, layers included) plus plan banners not built yet. A node counts when ≥ 75% (3 of its 4 tiles) is our territory.", spOut: "⚠️ {n} planned city spots are not fully on our territory (real territory now + plan banners):", spIn: "✅ Every planned city spot is on our territory (real territory now + plan banners).", rsYes: "ours", rsNo: "not ours", rsCov: "{c}/4 tiles in the plan's territory", pngB: "🖼️ Save as image (PNG)", pngWait: "Making the image…", pubOn: "🌐 Show the public page", pubOff: "🙈 Hide the public page", pubT: "📍 Public page “Where's my spot?”: {s}", pubYes: "shown", pubNo: "hidden", pubN: "Members see their new spot there. Opening / hiding takes a few minutes to reach everyone.", pubSaving: "Saving…", swapB: "⇄ Swap BT1 / BT2", swapOk: "Bear Trap 1 and 2 swapped on the plan.", expB: "📤 Export CSV (Kingshot Mapper)", expN: "The plan with the members on their spots, as a Kingshot Mapper CSV — open it in ksmapper.pages.dev for the next move, or load it here again.", tipFree: "empty spot", tipBt: "Bear Trap", btNo: "No BT mark", colTc: "TC", colPw: "Power", colBt: "BT1 · BT2", btNote: "Tick the left box for Bear Trap 1, the right box for Bear Trap 2 — the same marks as 📊 Roster → 🐻 BT groups.", bt1: "🐻 BT1", bt2: "🐻 BT2", btNone: "nobody yet", btCopy: "📋 Copy", btShared: "🤝 Shared Bear Trap (NXS BT3 = nxs BT1)", btCopied: "Copied!", btBoth: "{n} in both", noSpot: "No new spot yet ({n}):" },
  zh: { lgOwn: "我們現在的領地（🚩 領地規劃）", rsb: "麵包", rsq: "石材", rsi: "鐵礦", rsw: "木材", rsSum: "🌾 蜂巢領地裡的資源：{n}（{l}）——領地＝我們現在實際的領地（🚩 領地規劃，含先蓋／後蓋的圖層）加上計畫裡還沒蓋的旗。資源點有 75% 以上（4 格中 3 格）在我們領地內就算。", spOut: "⚠️ 有 {n} 個規劃的城市位置沒有完全在我們的領地上（實際領地＋計畫的旗）：", spIn: "✅ 規劃的城市位置都在我們的領地上（實際領地＋計畫的旗）。", rsYes: "算我們的", rsNo: "不算", rsCov: "{c}/4 格在計畫的領地內", pngB: "🖼️ 存成圖片（PNG）", pngWait: "圖片製作中…", pubOn: "🌐 公開這一頁", pubOff: "🙈 隱藏這一頁", pubT: "📍 公開網站「我的新位置在哪？」：{s}", pubYes: "公開中", pubNo: "隱藏中", pubN: "成員在那裡看自己的新位置。打開或隱藏後，大約幾分鐘所有人才會看到變化。", pubSaving: "儲存中…", swapB: "⇄ 對調 BT1 / BT2", swapOk: "計畫裡的熊陷阱 1 和 2 已對調。", expB: "📤 匯出 CSV（Kingshot Mapper）", expN: "把計畫連同分配好的成員，匯出成 Kingshot Mapper 的 CSV——下次搬家可以丟回 ksmapper.pages.dev 改，或再匯入這裡。", tipFree: "空位", tipBt: "熊陷阱", btNo: "還沒分 BT", colTc: "主城", colPw: "戰力", colBt: "BT1 · BT2", btNote: "左邊的框 = 熊陷阱 1，右邊 = 熊陷阱 2——跟 📊 名冊 → 🐻 BT 分組是同一份。", bt1: "🐻 BT1", bt2: "🐻 BT2", btNone: "還沒有人", btCopy: "📋 複製", btShared: "🤝 共用熊陷阱（NXS BT3 ＝ nxs BT1）", btCopied: "已複製！", btBoth: "{n} 人兩個都勾", noSpot: "還沒分到新位置（{n}）：" },
  pt: { lgOwn: "nosso território agora (🚩 Território)", rsb: "Pão", rsq: "Pedra", rsi: "Ferro", rsw: "Madeira", rsSum: "🌾 Recursos dentro do território da colmeia: {n} ({l}) — a terra que temos de verdade agora (🚩 Território, com as camadas) mais os estandartes do plano ainda não construídos. Um nó conta com ≥ 75% (3 de 4 casas) no nosso território.", spOut: "⚠️ {n} lugares de cidade do plano não estão totalmente no nosso território (território real + estandartes do plano):", spIn: "✅ Todos os lugares de cidade do plano estão no nosso território (território real + estandartes do plano).", rsYes: "nosso", rsNo: "não é nosso", rsCov: "{c}/4 casas no território do plano", pngB: "🖼️ Salvar como imagem (PNG)", pngWait: "Gerando a imagem…", pubOn: "🌐 Mostrar a página pública", pubOff: "🙈 Esconder a página pública", pubT: "📍 Página pública “Onde fica meu lugar?”: {s}", pubYes: "visível", pubNo: "escondida", pubN: "Os membros veem o novo lugar lá. Abrir / esconder leva alguns minutos para chegar a todos.", pubSaving: "Salvando…", swapB: "⇄ Trocar BT1 / BT2", swapOk: "Armadilhas de Urso 1 e 2 trocadas no plano.", expB: "📤 Exportar CSV (Kingshot Mapper)", expN: "O plano com os membros nos lugares, como CSV do Kingshot Mapper — abra no ksmapper.pages.dev na próxima mudança ou carregue aqui de novo.", tipFree: "lugar vazio", tipBt: "Armadilha de Urso", btNo: "Sem marca BT", colTc: "CC", colPw: "Poder", colBt: "BT1 · BT2", btNote: "Caixa da esquerda = Armadilha de Urso 1, da direita = Armadilha de Urso 2 — as mesmas marcas de 📊 Lista de membros → 🐻 Grupos BT.", bt1: "🐻 BT1", bt2: "🐻 BT2", btNone: "ninguém ainda", btCopy: "📋 Copiar", btShared: "🤝 Armadilha de Urso compartilhada (NXS BT3 = nxs BT1)", btCopied: "Copiado!", btBoth: "{n} nos dois", noSpot: "Ainda sem lugar novo ({n}):" },
  ar: { lgOwn: "أرضنا الآن (🚩 الأراضي)", rsb: "خبز", rsq: "حجر", rsi: "حديد", rsw: "خشب", rsSum: "🌾 الموارد داخل أرض الخلية: {n} ({l}) — الأرض التي نملكها فعلًا الآن (🚩 الأراضي، مع الطبقات) مع رايات الخطة التي لم تُبنَ بعد. تُحسب العقدة عندما يكون 75% منها أو أكثر (3 من 4 مربعات) داخل أرضنا.", spOut: "⚠️ {n} من مواقع المدن في الخطة ليست كلها على أرضنا (الأرض الفعلية + رايات الخطة):", spIn: "✅ كل مواقع المدن في الخطة على أرضنا (الأرض الفعلية + رايات الخطة).", rsYes: "لنا", rsNo: "ليست لنا", rsCov: "{c}/4 مربعات داخل إقليم الخطة", pngB: "🖼️ حفظ كصورة (PNG)", pngWait: "جارٍ إنشاء الصورة…", pubOn: "🌐 إظهار الصفحة العامة", pubOff: "🙈 إخفاء الصفحة العامة", pubT: "📍 الصفحة العامة «أين مكاني؟»: {s}", pubYes: "ظاهرة", pubNo: "مخفية", pubN: "يرى الأعضاء مكانهم الجديد هناك. يحتاج الإظهار / الإخفاء بضع دقائق ليصل للجميع.", pubSaving: "جارٍ الحفظ…", swapB: "⇄ تبديل BT1 / BT2", swapOk: "تم تبديل فخ الدب 1 و2 في الخطة.", expB: "📤 تصدير CSV (Kingshot Mapper)", expN: "الخطة مع الأعضاء في أماكنهم، كملف CSV لـ Kingshot Mapper — افتحه في ksmapper.pages.dev للانتقال القادم أو حمّله هنا مجددًا.", tipFree: "مكان فارغ", tipBt: "فخ الدب", btNo: "بلا علامة BT", colTc: "المركز", colPw: "القوة", colBt: "BT1 · BT2", btNote: "المربع الأيسر = فخ الدب 1، والأيمن = فخ الدب 2 — نفس علامات 📊 قائمة الأعضاء → 🐻 مجموعات BT.", bt1: "🐻 BT1", bt2: "🐻 BT2", btNone: "لا أحد بعد", btCopy: "📋 نسخ", btShared: "🤝 فخ الدب المشترك (NXS BT3 = nxs BT1)", btCopied: "تم النسخ!", btBoth: "{n} في الاثنين", noSpot: "بلا مكان جديد بعد ({n}):" },
  ko: { lgOwn: "지금 우리 영지 (🚩 영지 계획)", rsb: "빵", rsq: "석재", rsi: "철", rsw: "목재", rsSum: "🌾 하이브 영지 안의 자원: {n} ({l}) — 지금 실제로 가진 영지(🚩 영지 계획, 레이어 포함)에 아직 세우지 않은 계획 깃발을 더한 범위예요. 자원은 75% 이상(4칸 중 3칸)이 우리 영지 안이면 세요.", spOut: "⚠️ 계획한 도시 자리 {n}곳이 우리 영지에 완전히 들어가지 않아요 (실제 영지 + 계획 깃발):", spIn: "✅ 계획한 도시 자리가 모두 우리 영지 안이에요 (실제 영지 + 계획 깃발).", rsYes: "우리 것", rsNo: "아님", rsCov: "계획 영지 안 {c}/4칸", pngB: "🖼️ 이미지로 저장 (PNG)", pngWait: "이미지 만드는 중…", pubOn: "🌐 공개 페이지 보이기", pubOff: "🙈 공개 페이지 숨기기", pubT: "📍 공개 페이지 “내 자리는 어디?”: {s}", pubYes: "공개 중", pubNo: "숨김", pubN: "연맹원이 거기서 새 자리를 확인해요. 열기 / 숨기기는 모두에게 반영되기까지 몇 분 걸려요.", pubSaving: "저장 중…", swapB: "⇄ BT1 / BT2 바꾸기", swapOk: "계획의 곰 함정 1과 2를 바꿨어요.", expB: "📤 CSV 내보내기 (Kingshot Mapper)", expN: "연맹원이 배치된 계획을 Kingshot Mapper CSV로 — 다음 이사 때 ksmapper.pages.dev에서 열거나 여기서 다시 불러오세요.", tipFree: "빈 자리", tipBt: "곰 함정", btNo: "BT 표시 없음", colTc: "도시", colPw: "전투력", colBt: "BT1 · BT2", btNote: "왼쪽 칸 = 곰 함정 1, 오른쪽 칸 = 곰 함정 2 — 📊 명단 → 🐻 BT 그룹과 같은 표시예요.", bt1: "🐻 BT1", bt2: "🐻 BT2", btNone: "아직 없음", btCopy: "📋 복사", btShared: "🤝 공용 곰 함정 (NXS BT3 = nxs BT1)", btCopied: "복사됨!", btBoth: "{n}명은 둘 다", noSpot: "아직 새 자리 없음 ({n}):" },
})) Object.assign(T[l], o);
for (const [l, o] of Object.entries({"en": {"bt3": "🐻 BT3", "btNote3": "Tick BT1 / BT2 / BT3 for each member (more than one is fine). BT3 = the Bear Trap shared with nxs (their BT2): BT3 people stay here and go over for it.", "btNoteF": "nxs's Bear Traps: BT1 = their own, BT2 = the one shared with us (our BT3). These marks are nxs's, kept apart from NXS's.", "fNote": "nxs (2189 nxs): positions come from the daily nxs roster (look only); this hive plan, its spots and BT marks are nxs's own, apart from NXS's. Import their layout (cities y ≥ 705) with 📥 below.", "fNoRoster": "The nxs roster isn't here yet (it comes with the daily roster update)."}, "zh": {"bt3": "🐻 BT3", "btNote3": "每個人勾 BT1／BT2／BT3（可以多選）。BT3 = 跟 nxs 共用的熊陷阱（她們的 BT2）：勾 BT3 的人平常住這邊，時間到再過去打。", "btNoteF": "nxs 的熊陷阱：BT1 = 她們自己的，BT2 = 跟我們共用的那個（我們的 BT3）。這裡的勾選是 nxs 的，跟 NXS 分開。", "fNote": "nxs（2189 nxs）：目前位置來自每天抓的 nxs 名冊（只能看）；這份蜂巢計畫、位置和 BT 勾選都是 nxs 自己的，跟 NXS 分開。用下面的 📥 匯入她們的布局（y ≥ 705 的城）。", "fNoRoster": "nxs 名冊還沒進來（每天名冊更新時一起抓）。"}, "pt": {"bt3": "🐻 BT3", "btNote3": "Marque BT1 / BT2 / BT3 para cada membro (pode marcar mais de um). BT3 = a Armadilha dividida com a nxs (o BT2 delas): quem tem BT3 mora aqui e vai lá na hora.", "btNoteF": "Armadilhas da nxs: BT1 = a delas, BT2 = a dividida conosco (nosso BT3). Estas marcas são da nxs, separadas das da NXS.", "fNote": "nxs (2189 nxs): as posições vêm do roster diário da nxs (só ver); este plano de colmeia, os lugares e as marcas BT são da nxs, separados da NXS. Importe o layout delas (cidades y ≥ 705) com 📥 abaixo.", "fNoRoster": "O roster da nxs ainda não chegou (vem com a atualização diária)."}, "ar": {"bt3": "🐻 BT3", "btNote3": "ضع علامة BT1 / BT2 / BT3 لكل عضو (يمكن أكثر من واحدة). BT3 = مصيدة الدب المشتركة مع nxs (BT2 الخاصة بهم): أصحاب BT3 يسكنون هنا ويذهبون إليها في وقتها.", "btNoteF": "مصائد nxs: BT1 = الخاصة بهم، BT2 = المشتركة معنا (BT3 عندنا). هذه العلامات لـ nxs، منفصلة عن NXS.", "fNote": "nxs (2189 nxs): المواقع من قائمة nxs اليومية (للعرض فقط)؛ خطة الخلية هذه وأماكنها وعلامات BT خاصة بـ nxs ومنفصلة عن NXS. استورد مخططهم (المدن y ≥ 705) بزر 📥 أدناه.", "fNoRoster": "قائمة nxs لم تصل بعد (تأتي مع التحديث اليومي)."}, "ko": {"bt3": "🐻 BT3", "btNote3": "연맹원마다 BT1 / BT2 / BT3 체크 (여러 개 가능). BT3 = nxs와 같이 쓰는 곰 함정(그쪽 BT2): BT3인 사람은 여기 살다가 시간에 맞춰 가요.", "btNoteF": "nxs 곰 함정: BT1 = 그쪽 것, BT2 = 우리와 같이 쓰는 것(우리 BT3). 여기 체크는 nxs 것이고 NXS와 따로예요.", "fNote": "nxs (2189 nxs): 위치는 매일 받는 nxs 명단에서 와요(보기만). 이 하이브 계획, 자리, BT 체크는 nxs 것이라 NXS와 따로예요. 아래 📥로 그쪽 배치(y ≥ 705 도시)를 불러오세요.", "fNoRoster": "nxs 명단이 아직 없어요(매일 명단 업데이트 때 같이 와요)."}})) Object.assign(T[l], o);   // 🐝 nxs plan + BT3 (2026-11-15)
for (const [l, o] of Object.entries({"en": {"impKept": "{n} names kept on their spots from the old plan.", "impLost": "{n} people had a spot that isn't in the new layout — they're back in “not placed yet”: {l}."}, "zh": {"impKept": "舊計畫裡 {n} 個人留在原本的位置。", "impLost": "{n} 個人原本的位置不在新布局裡，回到「還沒分配」：{l}。"}, "pt": {"impKept": "{n} nomes ficaram nos lugares do plano antigo.", "impLost": "{n} pessoas tinham um lugar que não está no novo layout — voltaram para “ainda sem lugar”: {l}."}, "ar": {"impKept": "بقي {n} اسمًا في أماكنهم من الخطة القديمة.", "impLost": "{n} أشخاص كان مكانهم غير موجود في المخطط الجديد — عادوا إلى «بلا مكان بعد»: {l}."}, "ko": {"impKept": "예전 계획에서 {n}명이 원래 자리에 남았어요.", "impLost": "{n}명의 자리가 새 배치에 없어서 “아직 자리 없음”으로 돌아갔어요: {l}."}})) Object.assign(T[l], o);   // 📥 keep placed names on a new layout
for (const [l, o] of Object.entries({"en": {"mpHowF": "Press “Update Map” for 2189 on MightPulse first (it only knows new spots after that), then 📍: nxs's positions are used here right away — nothing to save. The daily roster also brings them once a day.", "mpMovedF": "{n} nxs members have a new position."}, "zh": {"mpHowF": "先在 MightPulse 按 2189 的「Update Map」（按過它才知道新位置），再按 📍：nxs 的位置會立刻用在這裡，不用儲存。每天的名冊更新也會帶一次。", "mpMovedF": "{n} 個 nxs 成員位置有變。"}, "pt": {"mpHowF": "Primeiro aperte “Update Map” do 2189 no MightPulse (só depois ele sabe as posições novas), depois 📍: as posições da nxs são usadas aqui na hora — nada para salvar. O roster diário também traz uma vez por dia.", "mpMovedF": "{n} membros da nxs têm posição nova."}, "ar": {"mpHowF": "اضغط أولًا «Update Map» لـ 2189 في MightPulse (لا يعرف المواقع الجديدة إلا بعدها)، ثم 📍: تُستخدم مواقع nxs هنا فورًا — لا حاجة للحفظ. القائمة اليومية تجلبها أيضًا مرة في اليوم.", "mpMovedF": "{n} من أعضاء nxs لديهم موقع جديد."}, "ko": {"mpHowF": "먼저 MightPulse에서 2189의 “Update Map”을 누르고(그 뒤에야 새 위치를 알아요) 📍를 누르세요: nxs 위치가 바로 여기 반영돼요 — 저장할 것 없음. 매일 명단 업데이트 때도 하루 한 번 받아와요.", "mpMovedF": "nxs 연맹원 {n}명 위치가 바뀌었어요."}})) Object.assign(T[l], o);   // 📍 nxs positions
/* ↕️ sort the moving table (and the "Not placed yet" names) by TC / TG, Power or name — Nia 2026-11-05: sort by TG high → low while placing people */
let MSORT = (() => { try { return JSON.parse(localStorage.getItem("nxs-mv-sort")) || { k: "", d: -1 }; } catch (e) { return { k: "", d: -1 }; } })();
const msortKeep = () => { try { localStorage.setItem("nxs-mv-sort", JSON.stringify(MSORT)); } catch (e) {} };
const mval = (m, k) => !m ? null : k === "tc" ? (m.tc == null || m.tc === "" ? null : +m.tc) : k === "pw" ? (+m.power || null) : null;
function mcmp(a, b, ma, mb) {   // a, b = names; ma, mb = roster members (or null)
  if (!MSORT.k) return 0;
  if (MSORT.k === "name") return MSORT.d * -1 * String(a).localeCompare(String(b));
  const x = mval(ma, MSORT.k), y = mval(mb, MSORT.k);
  if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;   // unknown always last
  return MSORT.d < 0 ? y - x || (+(mb && mb.power) || 0) - (+(ma && ma.power) || 0) : x - y || (+(ma && ma.power) || 0) - (+(mb && mb.power) || 0);
}
const BTC = { "1": "#3b82f6", "2": "#f59e0b", "3": "#16a34a", "12": "#a855f7" };   // BT3 green; any two or more = purple
const btK = (v) => !v ? "" : v.length > 1 ? "12" : v;   // a mark → its colour key / class   // BT1 blue · BT2 orange · both purple (same as 📊 Roster)
let NOWAT = null;   // the city sitting on the tapped planned spot (index in D.m)
let PBSEL = null;   // 🚩 the blueprint banner tapped on the map (index in MV.plan.b), to move it or take it out of the plan (Sherry 2026-12-07)
let SPOT = null;   // 🧭 the planned spot tapped on the map (index in MV.plan.c), to put a member there
let lang = "en", G = null, D = null, SAVED = "", SEL = null, msg = "", roster = null, banners = [], pasteOpen = false, onlyLeft = false;
/* 🚚 moving plan — its own officer tab (#move), admins only unless the 👥 table gives it; saved apart from the positions */
let MV_PATH = "data/move-plan-x7k2p9.json";
let MV = { plan: null, done: [], st: {} }, MV_SAVED = "", mvMsg = "";
/* 🐝 NXS / nxs (Sherry 2026-11-15): nxs (2189 nxs) gets its own hive plan, planned the same way as ours. "nxs" swaps the whole state:
   positions = the daily nxs roster (read only), its own plan file, its own 🐻 BT1 / BT2 marks (their BT2 = our BT3 since 2026-11-24). The 🗺️ / 🚩 maps keep reading NXS. */
const MV_PATH_M = "data/move-plan-x7k2p9.json", MV_PATH_F = "data/move-plan-n2-x7k2p9.json";
const SPLIT_Y = 704;   // NXS / nxs border in a shared layout
let WHO = "m"; const SLOT = { m: null, f: null };
const BTX = () => (WHO === "f" ? OFFICER.BTF : OFFICER.BT);
/* 🤝 which of nxs's Bear Traps is the one shared with NXS (= NXS's BT3). Since 2026-11-24 (Sherry: "the BT3 is nxs's BT2 now" — nxs moved its own trap
   and calls that one BT1) it is nxs's BT2. Used for the "BT3" label in the faint nxs layer, the shared list, and the order of nxs's traps on import. */
const F_SHARED = "2", F_SHARED_I = +F_SHARED - 1;
const BTK = () => (WHO === "f" ? ["1", "2"] : ["1", "2", "3"]);   // the Bear Trap boxes: NXS has BT3 (the trap shared with nxs)
const MED = () => OFFICER.can("move", "edit");
const mvSnap = () => JSON.stringify({ plan: MV.plan, done: MV.done, st: MV.st || {} });

/* 📍 positions from MightPulse (🚚 Move tab): the roster's players looked up on MightPulse through the Worker (only when ↻ is pressed,
   because MightPulse changes positions only after someone presses "Update Map" on its map). The page compares them with
   👥 Member positions; ✅ Use these positions writes the changes there (Map edit right), so the moving table and the steps tick themselves. */
let mpMsg = "";
const fmtT = (iso) => { const d = new Date(iso); if (isNaN(d)) return ""; const p = (n) => String(n).padStart(2, "0");
  const loc = d.toLocaleString(undefined, { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
  return `${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())} UTC (${loc})`; };
/* the castle X:Y of every member comes from the roster (data/roster-x7k2p9.json — MightPulse, 4 times a day: 02:13, 08:13, 14:13, 20:13 UTC, or right away
   with 🔄 Update roster now, the same button as on 🕵️ Watch) */
/* 📍 positions only (Sherry 2026-11-11): the Worker looks every member up in a few batch calls; newer than the roster → used instead */
const AI_URL = "https://nxs-ai.tapegirljoke.workers.dev";
let POS = null, posBusy = false;
async function posFetch(refresh, w, onMore) {
  let tk = ""; try { tk = localStorage.getItem("nxs-discord-v1") || ""; } catch (e) {} if (!tk) return null;
  /* the Worker answers at once with what fits this minute and says how long to wait for the rest ({ more }): ask again after that */
  try { for (let round = 0; round < 8; round++) {
    const r = await fetch(AI_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ positions: 1, token: tk, refresh: refresh ? 1 : 0, ...(w ? { w } : {}) }) });
    const j = await r.json(); if (j && j.token) { tk = j.token; try { localStorage.setItem("nxs-discord-v1", j.token); } catch (e) {} }
    if (refresh && j && j.more) { if (onMore) onMore(j.more); await new Promise((ok) => setTimeout(ok, (j.more.wait || 30) * 1000)); continue; }
    return j && j.live && j.live.rows ? j.live : null; }
    return null; } catch (e) { return null; }
}
for (const [l, o] of Object.entries({ en: { mpWait: "{g} / {n} read — the rest in {s} s (keep this page open)." }, zh: { mpWait: "已查到 {g} / {n} 人，剩下的 {s} 秒後繼續（請不要關掉這一頁）。" },
  pt: { mpWait: "{g} / {n} lidos — o resto em {s} s (deixe esta página aberta)." }, ar: { mpWait: "تمت قراءة {g} / {n} — الباقي بعد {s} ثانية (أبقِ هذه الصفحة مفتوحة)." },
  ko: { mpWait: "{g} / {n}명 읽음 — 나머지는 {s}초 뒤 (이 페이지를 열어 두세요)." } })) Object.assign(T[l], o);
const mpWaitTxt = (m) => t("mpWait").replace("{g}", m.got).replace("{n}", m.total).replace("{s}", m.wait);
const MPv = () => POS && (!roster || !roster.updated || Date.parse(POS.fetched) > Date.parse(roster.updated)) ? { fetched: POS.fetched, total: POS.n,
  rows: Object.fromEntries(Object.values(POS.rows).map((r) => [String(r.id), { id: String(r.id), name: r.name, x: r.x, y: r.y, ok: r.x != null && r.y != null, alliance: r.alliance, asOf: r.asOf }])) }
  : roster && roster.members ? { fetched: roster.updated, total: roster.members.length,
  rows: Object.fromEntries(roster.members.map((m) => [String(m.id), { id: String(m.id), name: m.name, x: m.x, y: m.y, ok: m.x != null && m.y != null, alliance: m.allianceNow, asOf: m.asOf }])) } : null;
/* who is on 👥 positions but not in the alliance any more — decided by the roster only (the full member list, refreshed daily),
   never by a MightPulse look-up that failed: an entry with a player ID not on the roster, or without an ID and no roster name fits */
function goneList() {
  if (!roster || !(roster.members || []).length) return [];
  const ids = new Set(roster.members.map((m) => String(m.id))), idx = rosterIndex();
  return D.m.map((r, i) => (r[3] ? !ids.has(String(r[3])) : !idx[norm(r[0])]) ? i : -1).filter((i) => i >= 0);
}
/* the player ID each 👥 entry belongs to: its saved ID; else the roster member with exactly that name; else one clear
   look-alike (Andre → Andree) that no other entry already has. Two members with almost the same name never share one. */
function entryIds() {
  const ms = (roster && roster.members) || [], exact = {}, out = D.m.map((r) => r[3] ? String(r[3]) : null), taken = new Set(out.filter(Boolean));
  for (const m of ms) exact[norm(m.name)] = String(m.id);
  D.m.forEach((r, i) => { if (!out[i] && exact[norm(r[0])] && !taken.has(exact[norm(r[0])])) { out[i] = exact[norm(r[0])]; taken.add(out[i]); } });
  const old = oldNames(), ids = new Set(ms.map((m) => String(m.id)));
  D.m.forEach((r, i) => { const o = old[norm(r[0])]; if (!out[i] && o && ids.has(o) && !taken.has(o)) { out[i] = o; taken.add(o); } });   // renamed (🕵️ Watchlist name history)
  D.m.forEach((r, i) => { if (!out[i]) { const c = closest(r[0]); if (c && !taken.has(String(c.id))) { out[i] = String(c.id); taken.add(out[i]); } } });
  return out;
}
/* what MightPulse says vs 👥 Member positions, matched by player ID (see entryIds); the ID is saved on the entry with ✅ */
function mpDiff() {
  const MP = MPv(); if (!MP) return null;
  const eid = entryIds(), byId = {}; eid.forEach((id, i) => { if (id) byId[id] = i; });
  const tgt = {}; ((MV.plan && MV.plan.c) || []).forEach(([n, x, y]) => { if (n) tgt[norm(n)] = [x, y]; });
  const chg = [], old = [], fail = [], now = Date.now();
  const stamp = eid.map((id, i) => id && !D.m[i][3] ? [i, id] : null).filter(Boolean);
  for (const r of Object.values(MP.rows)) {
    if (!r.ok || r.x == null || r.y == null) { fail.push(r.name); continue; }
    if (r.alliance && !/^nxs$/i.test(r.alliance)) continue;   // left the alliance
    const i = byId[String(r.id)];
    const name = i != null ? D.m[i][0] : r.name, from = i != null ? [D.m[i][1], D.m[i][2]] : null;
    if (from && from[0] === r.x && from[1] === r.y) continue;
    const g = tgt[norm(name)];
    chg.push({ i, id: String(r.id), name, from, to: [r.x, r.y], arr: !!(g && g[0] === r.x && g[1] === r.y) });
  }
  chg.sort((a, b) => (b.arr - a.arr) || a.name.localeCompare(b.name));
  return { chg, old, stamp, fail };
}
function mpCard() {
  const df = mpDiff(), canSave = ED();
  const list = df && df.chg.length ? `<div style="margin-top:6px"><b>${esc(t("mpChg").replace("{n}", df.chg.length))}</b><div class="mm-tw" style="max-height:220px;overflow:auto"><table class="mm-t"><tbody>
    ${df.chg.map((c) => `<tr class="${c.arr ? "ok" : ""}"><td><bdi>${esc(c.name)}</bdi></td><td>${c.from ? `X:${c.from[0]} Y:${c.from[1]}` : `<span class="muted">${esc(t("mpNew"))}</span>`}</td><td>→ X:${c.to[0]} Y:${c.to[1]}</td><td>${c.arr ? "✅ " + esc(t("mpArr")) : ""}</td></tr>`).join("")}
    </tbody></table></div>${canSave ? `<button type="button" class="btn small primary" id="mp_use" style="margin-top:6px">${esc(t("mpUse"))}</button>` : `<div class="muted" style="font-size:12.5px">${esc(t("mpNoEd"))}</div>`}</div>`
    : df && !goneList().length ? `<div class="muted" style="font-size:13px;margin-top:6px">${esc(t("mpNone"))}</div>` : "";
  const gi = goneList(), gone = gi.length ? `<div style="margin-top:6px"><b>${esc(t("mpGone"))}</b> ${gi.map((i) => `<span class="mm-chip warn">${esc(D.m[i][0])}</span>`).join(" ")}${canSave && !(df && df.chg.length) ? ` <button type="button" class="btn small primary" id="mp_gone">${esc(t("mpGoneBtn"))}</button>` : ""}</div>` : "";
  const nf = Math.max((POS && POS.fail) || 0, df ? df.fail.length : 0);   // the Worker says how many it could not read this time (they keep last time's position)
  const fl = nf ? `<div class="mv-warn" style="font-size:12.5px;margin-top:6px">${esc(t("mpFail").replace("{n}", nf))}</div>` : "";
  const old = df && df.old.length ? `<div class="mv-warn" style="font-size:12.5px;margin-top:6px">${esc(t("mpOld").replace("{names}", df.old.slice(0, 15).join(", ") + (df.old.length > 15 ? " …" : "")))}</div>` : "";
  return `<div class="mm-add" id="mp_card" style="margin-bottom:12px"><b>${esc(t("mpT"))}</b>
    <div class="muted" style="font-size:12.5px;margin:4px 0">${esc(t("mpHow"))}</div>
    <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><a class="btn small" href="https://mightpulse.com/map?kid=2189" target="_blank" rel="noopener">${esc(t("mpMap"))}</a>
    <button type="button" class="btn small primary" id="mp_pos"${posBusy ? " disabled" : ""}>${esc(posBusy ? t("mpBusy") : t("mpBtn"))}</button>${OFFICER.rosterNow ? " " + OFFICER.rosterNow.html("mp_rn") : ""}${POS ? ` <span class="muted" style="font-size:12.5px">${esc(t("mpGot").replace("{t}", fmtT(POS.fetched)).replace("{n}", POS.n))}</span>` : ""}${mpMsg ? ` <span class="muted" style="font-size:12.5px">${esc(mpMsg)}</span>` : ""}</div>${fl}${old}${list}${gone}</div>`;
}
function bindMp(el) {
  const pb = el.querySelector("#mp_pos"); if (pb) pb.onclick = async () => { posBusy = true; mpMsg = ""; renderMove();
    const live = await posFetch(true, "", (m) => { mpMsg = mpWaitTxt(m); renderMove(); }); posBusy = false; mpMsg = ""; if (live) POS = live; else mpMsg = t("mpErr"); render(); renderMove(); };
  if (OFFICER.rosterNow) OFFICER.rosterNow.bind(el.querySelector("#mp_rn"), () => roster && roster.updated, (r) => { roster = r; mpMsg = ""; render(); renderMove(); });   // new / gone members: the full roster (slow, ~5 min)
  if (!POS && !posBusy && !bindMp.tried) { bindMp.tried = 1; posFetch(false).then((l) => { if (l) { POS = l; render(); renderMove(); } }); }
  const u = el.querySelector("#mp_use"); if (u) u.onclick = async () => {
    await mpApply(); };
  const gb = el.querySelector("#mp_gone"); if (gb) gb.onclick = () => mpApply();
}
async function mpApply() {
    const df = mpDiff() || { chg: [] }, gi = new Set(goneList()); if ((!df.chg.length && !gi.size && !(df.stamp || []).length) || !ED()) return;
    for (const [i, id] of df.stamp || []) D.m[i][3] = id;
    for (const c of df.chg) { if (c.i != null) { D.m[c.i][1] = c.to[0]; D.m[c.i][2] = c.to[1]; D.m[c.i][3] = c.id; } else D.m.push([c.name, c.to[0], c.to[1], c.id]); }
    const n = df.chg.length + gi.size; D.m = D.m.filter((r, i) => !gi.has(i)); SEL = null;
    let by = ""; try { by = localStorage.getItem("nxs-plan-by") || ""; } catch (e) {}
    await save((by || "MightPulse").replace(/( · 📍)+$/, "") + " · 📍"); mpMsg = msg === savedT() ? t("mpUsed").replace("{n}", n) : msg; renderMove();
}
/* 🚩 banners ticked by hand in 🧭 Move steps count as standing on 🗺️ Map too (and Map's own ✅ Built shows here by itself) */
const NX = () => (WHO === "m" || !SLOT.m ? { D, MV } : SLOT.m);   // NXS's own data even while 🐝 shows nxs
function ticked() { const MV = NX().MV; const set = new Set(((MV && MV.st) || {}).b || []); return ((MV && MV.plan && MV.plan.b) || []).filter(([x, y]) => set.has(x + "," + y)).map(([x, y]) => [x, y]); }
const mapSync = () => { if (WHO !== "f") { try { hqFollow(); } catch (e) {} } try { if (window.KM_SHARED && KM_SHARED.moveChanged) KM_SHARED.moveChanged(); } catch (e) {} };
const t = (k) => (T[lang] || T.en)[k] || T.en[k];
const ED = () => WHO === "m" && OFFICER.can("map", "edit");   // nxs positions come from their roster: look only
const norm = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const snap = () => JSON.stringify({ m: D.m, bt: D.bt });
const BT0 = [[401, 676], [401, 660]];   // BT1, BT2

/* screen: right = X−Y, up = X+Y (k = half a tile's width, r = height / width like the game's view) */
const K = 16, R = 0.74;
let O = { dx: 0, sy: 0 };
const P = (x, y) => [((x - y) - O.dx) * K, (O.sy - (x + y)) * K * R];
const poly = (x, y, n) => [[x, y], [x + n, y], [x + n, y + n], [x, y + n]].map(([a, b]) => P(a, b).map((v) => v.toFixed(1)).join(",")).join(" ");

/* 👥 entries are [name, x, y, player ID?]: once an entry has the ID (set by 📍 MightPulse), it belongs to that player, whatever the
   name looks like — two members with almost the same name stay two people. Entries without an ID are matched by name. */
/* 🔁 earlier names of each member (🕵️ Watchlist: name history + MightPulse Record), so a member who only renamed
   is still the same person on the map. Only names that belong to exactly one member count. */
let WATCH = null, RECS = null;
function oldNames() {
  const by = {}, add = (n, id) => { const k = norm(n); if (!k) return; (by[k] = by[k] || new Set()).add(String(id)); };
  for (const [id, h] of Object.entries((WATCH && WATCH.members) || {})) for (const x of h.names || []) add(Array.isArray(x) ? x[1] : x, id);
  for (const [id, r] of Object.entries((RECS && RECS.members) || {})) for (const e of r.history || []) if (e.name) add(e.name, id);
  const out = {}; for (const [k, ids] of Object.entries(by)) if (ids.size === 1) out[k] = [...ids][0]; return out;
}
function rosterIndex() {
  const idx = {}, byId = {}; for (const m of (roster && roster.members) || []) { idx[norm(m.name)] = m; byId[String(m.id)] = m; }
  for (const r of (D && D.m) || []) if (r[3] && byId[String(r[3])]) idx[norm(r[0])] = byId[String(r[3])];
  const old = oldNames();
  for (const [n, , , id] of (D && D.m) || []) if (!id && !idx[norm(n)] && old[norm(n)] && byId[old[norm(n)]]) idx[norm(n)] = byId[old[norm(n)]];   // renamed: an earlier name from 🕵️ Watchlist
  for (const [n, , , id] of (D && D.m) || []) if (!id && !idx[norm(n)]) { const r = closest(n); if (r) idx[norm(n)] = r; }   // "Andre" → Andree
  return idx;
}
/* the roster member a typed / pasted name most likely means: same letters ignoring case & symbols, one name inside
   the other, or at most 1–2 letters different (2 only for longer names). Only when exactly one member fits. */
function lev(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } }
  return d[b.length];
}
function closest(name) {
  const q = norm(name), ms = (roster && roster.members) || []; if (!q || !ms.length) return null;
  const exact = ms.find((m) => norm(m.name) === q); if (exact) return exact;
  const fit = (f) => { const c = ms.filter(f); return c.length === 1 ? c[0] : null; };
  return (q.length >= 3 && fit((m) => { const n = norm(m.name); return n.length >= 3 && (n.includes(q) || q.includes(n)); }))
    || fit((m) => lev(q, norm(m.name)) <= (q.length >= 6 ? 2 : 1));
}
const fmtPw = (n) => n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n ? String(n) : "";

/* one map for the move: members where they are now (👥 positions, editable) + the moving plan drawn over it as a blueprint
   (planned city spots, road / stage banners, new HQ, Bear Traps, banners of other alliances to take down) + what is done */
const TAGC = { R: "#222222", P: "#6a3d9a", S1: "#d4a017", S2: "#e07b39" };
const tagKind = (tag) => !tag ? "" : /^S1-/i.test(tag) ? "S1" : /^S2-/i.test(tag) ? "S2" : tag[0].toUpperCase();
/* the banners that really stand, for the alliance 🐝 shows: NXS's banner list, or nxs's standing list from 🚩 Territory
   (2026-11-18: nxs's move steps were checked against NXS's banners, so nothing of nxs ever showed as built by itself) */
function ownSet() { const KS = window.KM_SHARED; return new Set((WHO === "f" ? (KS && KS.farmB ? KS.farmB() : []) : KS ? KS.banners() : banners.map(([x, y]) => [x, y, 1])).map(([x, y]) => x + "," + y)); }
/* where we are now = our Alliance HQ (from 🗺️ Map); without it, the median X and Y of the members' cities */
let JUMP = {};
/* nxs for the banner check and the 🐝 map (Sherry 2026-11-18: "it starts from the Wilderness HQ, not the Plains HQ, and treats our hive's
   banners as useless"): the 🚩 Map's hand-drawn nxs cities were the only cities the check knew, and its first HQ was simply the one drawn
   first. Now nxs's hive comes from 🐝 itself — members' cities now + the move plan's spots + its Bear Traps — home is the middle of the
   plan's spots (else the Bear Trap, else the cities), and the HQ nearest to home comes first (the Plains HQ is the one the hive stands on). */
const nxsSrc = () => (WHO === "f" ? { D, MV } : SLOT.f || BGF || null);
function nxsHive() {
  const KS = window.KM_SHARED, f = KS && KS.farmPL ? KS.farmPL() : { hq: [], c: [], bt: [], b: [] }, src = nxsSrc(), pl = src && src.MV && src.MV.plan;
  const med = (a) => { const v = a.slice().sort((p, q) => p - q); return v[v.length >> 1]; }, seen = new Set(), c = [], bt = [], sb = new Set();
  const addC = (n, x, y) => { x = +x; y = +y; if (!isFinite(x) || !isFinite(y) || seen.has(x + "," + y)) return; seen.add(x + "," + y); c.push([n || 0, x, y]); };
  const spots = ((pl && pl.c) || []).map((r) => [r[0], +r[1], +r[2]]).filter((r) => isFinite(r[1]) && isFinite(r[2])), now = ((src && src.D && src.D.m) || []).map((r) => [r[0], +r[1], +r[2]]).filter((r) => isFinite(r[1]) && isFinite(r[2]));
  spots.forEach((r) => addC(r[0], r[1], r[2])); now.forEach((r) => addC(r[0], r[1], r[2])); (f.c || []).forEach((r) => addC(r[0], r[1], r[2]));
  for (const t0 of ((pl && pl.bt) || []).concat(f.bt || [])) { const k = t0[0] + "," + t0[1]; if (!sb.has(k)) { sb.add(k); bt.push([t0[0], t0[1]]); } }
  const base = spots.length ? spots : bt.length ? [] : now.length ? now : c, home = base.length ? [med(base.map((r) => r[1])) + 1, med(base.map((r) => r[2])) + 1] : bt.length ? [bt[0][0] + 1.5, bt[0][1] + 1.5] : null;   // no plan yet → the Bear Trap (members who have not moved are no guide to where the hive is)
  const hq = (f.hq || []).slice(); if (home) hq.sort((p, q) => Math.hypot(p[0] + 1.5 - home[0], p[1] + 1.5 - home[1]) - Math.hypot(q[0] + 1.5 - home[0], q[1] + 1.5 - home[1]));
  return { hq, c, bt, b: [], home };
}
const hqNow = () => WHO === "f" ? nxsHive().hq : ((G && G.hq) || []);
function blockMid() { const h = hqNow()[0]; if (h) return [h[0] + 1, h[1] + 1];
  const c = (D && D.m) || [], med = (a) => { const b = a.slice().sort((p, q) => p - q); return b.length ? b[b.length >> 1] : 0; };
  if (c.length) return [med(c.map((r) => r[1])), med(c.map((r) => r[2]))];
  const t0 = (D && D.bt && D.bt[0]) || [400, 660]; return [t0[0], t0[1]]; }
const far = ([, x, y], mx, my) => Math.abs(x - mx) > 60 || Math.abs(y - my) > 60;
/* 🏰 the other alliance, faint, behind ours (Sherry 2026-11-16: NXS and nxs are planned apart but share a border at Y 704 and one Bear Trap).
   Its plan when it has one, otherwise where its cities are now. Looking only — nothing of it can be tapped or changed from here. */
/* 🐻 nxs's Bear Traps on 🚩 Territory are in the order they were put on the map, not by number (Sherry 2026-11-17: nxs's BT1 — the trap shared with
   NXS — showed as BT2 because the other trap had been entered first). When nxs has a move plan, a trap standing where the plan has one takes the
   plan's number; the others fill the numbers that are left, in their own order. Without a plan the order is kept. */
function btOrderF(now, plan) {
  const pb = (plan && plan.bt) || []; if (!pb.length || !now.length) return now;
  const at = [], rest = [];
  for (const b of now) { const i = pb.findIndex((q) => q[0] === b[0] && q[1] === b[1]); if (i >= 0 && !at[i]) at[i] = b; else rest.push(b); }
  const out = []; for (let i = 0; out.length < now.length && i < now.length + pb.length; i++) { if (at[i]) out.push(at[i]); else if (rest.length) out.push(rest.shift()); }
  return out;
}
/* nxs's move plan wherever it is held: the view itself, the nxs slot, or the copy read for the NXS view */
const MVF = () => (WHO === "f" ? MV : SLOT.f ? SLOT.f.MV : BGF && BGF.MV) || null;
const planF = () => { const m = MVF(); return m && m.plan ? { b: (m.plan.b || []).map(([x, y]) => [x, y]), st: new Set(((m.st || {}).b) || []) } : null; };
const tickedF = () => { const p = planF(); return p ? p.b.filter(([x, y]) => p.st.has(x + "," + y)) : []; };   // nxs plan banners ticked as built in nxs's move steps (the mirror of ticked())
let BGF = null;   // nxs, read once for the NXS view (the nxs view has NXS in SLOT.m already)
async function bgLoad() {
  if (BGF || !(OFFICER.can("move", "view") || OFFICER.can("plan", "view"))) return;
  let r = null, p = null; try { r = await OfficerData.fetchJson("data/n2-roster-x7k2p9.json"); } catch (e) {} try { p = await OfficerData.fetchJson(MV_PATH_F); } catch (e) {}
  const KS = window.KM_SHARED, f = KS && KS.farmPL ? KS.farmPL() : { bt: [] };
  BGF = { roster: r && Array.isArray(r.members) ? r : { members: [] }, D: { m: ((r && r.members) || []).filter((m) => m.x != null && m.y != null && m.x !== "" && m.y !== "").map((m) => [m.name, +m.x, +m.y]), bt: btOrderF((f.bt || []).map((b) => b.slice(0, 2)), p && p.plan) }, MV: { plan: p && p.plan ? p.plan : null, st: (p && p.st) || {} } };
  try { if (window.KM_SHARED && KM_SHARED.moveChanged) KM_SHARED.moveChanged(); } catch (e) {}   // 🚩 Territory: nxs's ticked plan banners count as standing
  try { if (OFFICER.can("move", "view")) await OFFICER.BTF.load(); } catch (e) {}
  if (WHO === "m" && D) { draw(); if ($("mv_root") && $("mv_root").innerHTML) renderMove(); }
}
/* 🤝 the one trap both alliances use: NXS marks it BT3, nxs marks it BT1 — one list with both, each side by power */
function sharedBt() {
  const rm = WHO === "m" ? roster : SLOT.m && SLOT.m.roster, rf = WHO === "f" ? roster : SLOT.f ? SLOT.f.roster : BGF && BGF.roster;
  const pick = (r, BT, k) => ((r && r.members) || []).filter((m) => BT.has(m.id, k)).sort((p, q) => (+q.power || 0) - (+p.power || 0)).map((m) => m.name);
  return { m: pick(rm, OFFICER.BT, "3"), f: pick(rf, OFFICER.BTF, F_SHARED) };
}
function sharedBtHtml() { const L = sharedBt(), row = (n, a) => `<div style="margin-top:4px;line-height:1.5;word-break:break-word"><b>${n}</b> (${a.length})：${a.length ? a.map((x) => `<bdi>${esc(x)}</bdi>`).join(" · ") : "—"}</div>`;
  return `<div class="mm-btl b3 mm-shared" style="margin-top:8px"><div class="row" style="align-items:center;gap:6px;justify-content:space-between"><b>${esc(t("btShared"))} (${L.m.length + L.f.length})</b><button type="button" class="btn small" data-btcopy="s">${esc(t("btCopy"))}</button></div>${row("NXS", L.m)}${row("nxs", L.f)}</div>`; }
function otherLayer() {
  const o = WHO === "m" ? "f" : "m", d = SLOT[o] || (o === "f" ? BGF : null); if (!d || !d.D) return null;
  const PL = d.MV && d.MV.plan, xy = (a) => a.map((v) => [v[v.length > 2 && typeof v[0] !== "number" ? 1 : 0], v[v.length > 2 && typeof v[0] !== "number" ? 2 : 1]]);
  return PL ? { o, n: o === "f" ? "nxs" : "NXS", c: xy(PL.c || []), b: xy(PL.b || []), hq: xy(PL.hq || []), bt: xy(PL.bt || []) }
    : { o, n: o === "f" ? "nxs" : "NXS", c: xy(d.D.m || []), b: [], hq: [], bt: xy(d.D.bt || []) };
}
function draw(boxId = "mm_map") {
  const KSx = window.KM_SHARED, ctx0 = KSx ? KSx.ctx : "m"; if (KSx) KSx.ctx = WHO;   // nxs: their banners / planned banners; ours show as another alliance
  try { drawIn(boxId); } finally { if (KSx) KSx.ctx = ctx0; }
}
function drawIn(boxId) {
  const box = $(boxId); if (!box) return; box.dataset.who = WHO;
  const PL = MV && MV.plan ? MV.plan : null, cities = D.m, traps = D.bt;
  const pc = PL ? PL.c || [] : [], pb = PL ? PL.b || [] : [], ph = PL ? PL.hq || [] : [], pt = PL ? PL.bt || [] : [], pk = PL ? PL.k || [] : [];
  if (!cities.length && !pc.length) { box.innerHTML = ""; return; }
  const [mx, my] = blockMid(), anchors = [[mx, my]].concat(traps, ph, pc.map(([, x, y]) => [x, y]));   // near our block now or near the plan = drawn
  const farI = new Set(cities.map((c, i) => anchors.every(([ax, ay]) => far(c, ax, ay)) ? i : -1).filter((i) => i >= 0));
  const all = cities.filter((c, i) => !farI.has(i)).map(([, x, y]) => [x, y]).concat(traps, pc.map(([, x, y]) => [x, y]), pb, ph, pt, pk);
  if (OPT) for (const b of OPT.add.concat(OPT.waste)) all.push([b[0], b[1]]);   // 🌾 banner check: the map reaches every banner it lists
  if (!all.length) all.push([mx, my]);
  let x1 = Math.min(...all.map((a) => a[0])) - 6, x2 = Math.max(...all.map((a) => a[0])) + 8, y1 = Math.min(...all.map((a) => a[1])) - 6, y2 = Math.max(...all.map((a) => a[1])) + 8;   // a few tiles around for context
  O = { dx: x1 - y2, sy: x2 + y2 };
  const W = ((x2 - y1) - (x1 - y2)) * K, H = ((x2 + y2) - (x1 + y1)) * K * R;
  const idx = rosterIndex(), s = [];
  s.push(`<polygon points="${[[x1, y1], [x2, y1], [x2, y2], [x1, y2]].map(([a, b]) => P(a, b).map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="#5f8a3a" stroke="#3d5e22" stroke-width="2"/>`);
  const KS = window.KM_SHARED, inB = (x, y) => x >= x1 && x <= x2 && y >= y1 && y <= y2;
  /* ⛰️ mountains / lakes from the map tab's obstacle layer (same data as 🗺️ ⛰️ Obstacles) */
  if (KS) for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) { const o = KS.obst(x, y);
    if (o) s.push(`<polygon points="${poly(x, y, 1)}" fill="${o === 1 ? "#8a8a96" : "#3a7fd0"}" stroke="${o === 1 ? "#77777f" : "#2f6cb3"}" stroke-width=".6"/>`); }
  /* 🌾 resource nodes: solid with a green rim = ≥ 75% inside the plan's territory (counts as ours), faded = not */
  /* 🏳️ the land we really hold now (from 🚩 Territory, layers included), shaded */
  { const own = ownAtF(), me = ME_OWN(), col = WHO === "f" ? "#3fae5a" : "#2b6cc4"; if (own) { const g = [], open = {};   // runs of our tiles in a row; the same run in the next row makes one taller block
      const put = (k, yEnd) => { const [a, x] = k.split(",").map(Number), y0 = open[k]; delete open[k]; g.push(`<polygon points="${[[a, y0], [x, y0], [x, yEnd], [a, yEnd]].map(([p, q]) => P(p, q).map((v) => v.toFixed(1)).join(",")).join(" ")}"/>`); };
      for (let y = y1; y <= y2 + 1; y++) { const row = new Set(); let a = null;
        if (y <= y2) for (let x = x1; x <= x2 + 1; x++) { const on = x <= x2 && own(x, y) === me; if (on && a == null) a = x; else if (!on && a != null) { row.add(a + "," + x); a = null; } }
        for (const k of Object.keys(open)) if (!row.has(k)) put(k, y);
        for (const k of row) if (open[k] == null) open[k] = y; }
      if (g.length) s.push(`<g class="mm-own" fill="${col}" fill-opacity=".32" stroke="none" style="pointer-events:none">${g.join("")}</g>`); } }
  { const T = hiveTerr(PL);
    RESN.forEach(([k, rx, ry], ri) => { if (!inB(rx, ry)) return; const c = PL ? rsCov(T, rx, ry) : 0, ok = c >= 3, [cx, cy] = P(rx + 1, ry + 1);
      s.push(`<g class="mm-r" data-r="${ri}"><polygon points="${poly(rx, ry, 2)}" fill="${RS_COL[k] || "#ccc"}" fill-opacity="${ok || !PL ? 1 : .55}" stroke="${ok ? "#2e7d32" : "#ffffffaa"}" stroke-width="${ok ? 2.4 : 1}" stroke-dasharray="${ok || !PL ? "" : "3 2"}"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" style="font-size:11px;pointer-events:none">${RS_ICON[k] || ""}</text></g>`); }); }
  /* 🏰 NXS ↔ nxs: the border (cities on Y 704 and above it are NXS) and the other alliance's layout, faint */
  { const OL = otherLayer();
    if (OL) { const g = [], sq = (x, y, n, extra) => `<polygon points="${poly(x, y, n)}" fill="#ffffff" fill-opacity=".16" stroke="#ffffff" stroke-opacity=".55" stroke-width="1" stroke-dasharray="2 2"${extra || ""}/>`;
      for (const [x, y] of OL.c) if (inB(x, y)) g.push(sq(x, y, 2));
      for (const [x, y] of OL.b) if (inB(x, y)) g.push(sq(x, y, 1));
      for (const [x, y] of OL.hq) if (inB(x, y)) { const [cx, cy] = P(x + 1.5, y + 1.5); g.push(sq(x, y, 3) + `<text x="${cx}" y="${cy + 4}" text-anchor="middle" class="mm-bl" style="opacity:.7">${OL.n} HQ</text>`); }
      OL.bt.forEach(([x, y], i) => { if (!inB(x, y)) return; const [cx, cy] = P(x + 1.5, y + 1.5); g.push(sq(x, y, 3) + `<text x="${cx}" y="${cy + 4}" text-anchor="middle" class="mm-bl" style="opacity:.7">${OL.o === "f" && i === F_SHARED_I ? "BT3" : OL.n + " BT" + (i + 1)}</text>`); });   // the trap nxs shares with NXS = NXS's BT3 (Sherry 2026-11-17: show it under our name for it)
      if (g.length) s.push(`<g class="mm-oa" style="pointer-events:none"><title>${OL.n}</title>${g.join("")}</g>`);
      /* the yellow "Y 704" border line is gone (Sherry 2026-11-24): since the tags were swapped nxs sits north of NXS and there is no such line any more */ } }
  /* 🏴 other alliances: their 7×7 territory shaded, the banner on top */
  const oth = KS ? KS.others().filter(([, bx, by]) => bx >= x1 - 3 && bx <= x2 + 3 && by >= y1 - 3 && by <= y2 + 3) : [];
  for (const [, bx, by, col] of oth) s.push(`<polygon points="${poly(bx - 3, by - 3, 7)}" fill="${esc(col)}" fill-opacity=".18" stroke="none"/>`);
  for (const [n, bx, by, col] of oth) if (inB(bx, by)) s.push(`<polygon points="${poly(bx, by, 1)}" fill="${esc(col)}" stroke="#fff" stroke-width="1"><title>🏴 ${esc(n)} X:${bx} Y:${by}</title></polygon>`);
  /* 🏳️ our banners exactly as the map tab has them (officers' edits included); 🚩 planned on the map tab */
  const bl = KS ? KS.banners() : banners.map(([x, y]) => [x, y, 1]);
  for (const [bx, by] of bl) if (inB(bx, by))
    s.push(`<g class="mm-f"><polygon points="${poly(bx, by, 1)}" fill="#0b3d91" stroke="#cfe4ff" stroke-width="1"/><title>${esc(t("banner"))} X:${bx} Y:${by}</title></g>`);
  if (KS) for (const [bx, by] of KS.planned()) if (inB(bx, by))
    s.push(`<polygon points="${poly(bx, by, 1)}" fill="none" stroke="#ffde4a" stroke-width="1.6" stroke-dasharray="3 2"><title>🚩 X:${bx} Y:${by}</title></polygon>`);
  const here = {}; cities.forEach(([n, x, y]) => here[norm(n)] = [x, y]);
  const bIdx = rosterIndex(), btOf = (n) => { const m = n && bIdx[norm(n)]; return m ? String(BTX().map[String(m.id)] || "") : ""; };   // 🐻 planned spots coloured by BT1 / BT2
  const doneSet = new Set((MV.done || []).map(norm));
  if (PL) {
    /* 🧭 planned city spots: dashed outline + the member's name; green once that member is there (or ticked) */
    pc.forEach(([n, x, y], pi) => { const [cx, cy] = P(x + 1, y + 1), h = n && here[norm(n)], ok = n && ((h && h[0] === x && h[1] === y) || doneSet.has(norm(n))), on = SPOT === pi;
      s.push(`<g class="mm-ps${MED() ? " ed" : ""}" data-p="${pi}"><polygon points="${poly(x, y, 2)}" fill="${ok ? "#8fd19e" : on ? "#ffde4a66" : btOf(n) ? BTC[btK(btOf(n))] + "88" : "#ffffff22"}" stroke="${on ? "#ffde4a" : btOf(n) ? BTC[btK(btOf(n))] : "#ffffffcc"}" stroke-width="${on ? 3 : 1}" stroke-dasharray="${ok || on ? "" : "3 2"}"/>`
        + (n && !ok ? `<text x="${cx}" y="${cy + 3}" text-anchor="middle" class="mm-pn">${esc(n.length > 10 ? n.slice(0, 9) + "…" : n)}</text>` : "") + `<title>🧭 ${esc(n || "—")} X:${x} Y:${y}</title></g>`); });
    /* new HQ: 3×3 + its 15×15 territory, dashed until it stands there */
    for (const [hx, hy] of ph) { const [cx, cy] = P(hx + 1.5, hy + 1.5);
      s.push(`<polygon points="${poly(hx - 6, hy - 6, 15)}" fill="none" stroke="#c39bff" stroke-width="1.6" stroke-dasharray="6 4"/><polygon points="${poly(hx, hy, 3)}" fill="#8e6bbf88" stroke="#c39bff" stroke-width="2" stroke-dasharray="4 3"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" class="mm-bl">HQ</text>`); }
    pt.forEach(([bx, by], i) => { const [cx, cy] = P(bx + 1.5, by + 1.5);
      s.push(`<polygon points="${poly(bx, by, 3)}" fill="#7a523355" stroke="#e3a34a" stroke-width="2" stroke-dasharray="4 3"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" class="mm-bl">BT${i + 1}</text>`); });
    /* blueprint banners: numbered and coloured by step; solid with a green rim once our banner stands there */
    const own = ownSet(), man = new Set((MV.st && MV.st.b) || []);
    pb.forEach(([bx, by, tag], pbi) => { const [cx, cy] = P(bx + .5, by + .5), built = own.has(bx + "," + by) || man.has(bx + "," + by), col = TAGC[tagKind(tag)] || "#0b3d91";
      s.push(`<g class="mm-pb" data-pb="${pbi}"${MED() ? ' style="cursor:pointer"' : ""}><polygon points="${poly(bx, by, 1)}" fill="${built ? "#0b3d91" : col}" stroke="${PBSEL === pbi ? "#ff4fd8" : built ? "#8fd19e" : "#fff"}" stroke-width="${PBSEL === pbi ? 3 : built ? 2.4 : 1.2}"/>`
        + (tag ? `<text x="${cx}" y="${cy - 9}" text-anchor="middle" class="mm-tg" style="fill:${built ? "#8fd19e" : "#fff"}">${esc(tag)}</text>` : "") + `<title>${esc(tag || t("banner"))} X:${bx} Y:${by}${built ? " ✅" : ""}</title></g>`); });
    /* 🌾 banner check preview: ✖ red ring = the plan doesn't need it, orange numbered = suggested extra banner */
    if (OPT) { for (const [bx, by] of OPT.waste) s.push(`<polygon points="${poly(bx - .4, by - .4, 1.8)}" fill="none" stroke="#ff5252" stroke-width="2.4"><title>${esc(ot("lgW"))} X:${bx} Y:${by}</title></polygon>`);
      OPT.add.forEach(([bx, by, g], i) => { const [cx, cy] = P(bx + .5, by + .5); s.push(`<g><polygon points="${poly(bx - 3, by - 3, 7)}" fill="#ff980022" stroke="#ff9800" stroke-width="1" stroke-dasharray="4 3"/><polygon points="${poly(bx, by, 1)}" fill="#ff9800" stroke="#fff" stroke-width="1.2"/><text x="${cx}" y="${cy - 9}" text-anchor="middle" class="mm-tg" style="fill:#ffb74d">${i + 1}</text><title>${esc(ot("lgA"))} #${i + 1} X:${bx} Y:${by}${g ? " +" + g : ""}</title></g>`); }); }
    const gone = new Set((MV.st && MV.st.k) || []);
    for (const [bx, by, n] of pk) { const [cx, cy] = P(bx + .5, by + .5);
      s.push(`<text x="${cx}" y="${cy + 6}" text-anchor="middle" class="mm-kill" style="fill:${gone.has(bx + "," + by) ? "#8fd19e" : "#ff6b6b"}">${gone.has(bx + "," + by) ? "✓" : "✖"}<title>${esc(t("stKill"))} ${esc(n)} X:${bx} Y:${by}</title></text>`); }
  }
  for (const [i, [hx, hy]] of hqNow().slice(0, 1).entries()) if (hx >= x1 && hx <= x2 && hy >= y1 && hy <= y2) {
    const [cx, cy] = P(hx + 1.5, hy + 1.5);
    s.push(`<g class="mm-b" data-k="hq${i}"><polygon points="${poly(hx, hy, 3)}" fill="#2b6cc4" stroke="#fff" stroke-width="1.5"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" class="mm-bl">HQ</text></g>`);
  }
  traps.forEach(([bx, by], i) => { const [cx, cy] = P(bx + 1.5, by + 1.5);
    s.push(`<g class="mm-b" data-k="bt${i}"><polygon points="${poly(bx, by, 3)}" fill="#7a5233" stroke="#fff" stroke-width="1.5"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" class="mm-bl">BT${i + 1}</text></g>`); });
  // far cities first so the near ones (and their names) sit on top, like in game
  const tgt = {}; pc.forEach(([n, x, y]) => { if (n) tgt[norm(n)] = [x, y]; });
  const order = cities.map((m, i) => [m, i]).sort((a, b) => (b[0][1] + b[0][2]) - (a[0][1] + a[0][2]));
  for (const [[n, x, y], i] of order) { if (farI.has(i)) continue;
    const [cx, cy] = P(x + 1, y + 1), on = !!idx[norm(n)], sel = SEL === i, g = tgt[norm(n)], arrived = g && g[0] === x && g[1] === y;
    s.push(`<g class="mm-c${sel ? " sel" : ""}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(n)} X${x} Y${y}"><polygon points="${poly(x, y, 2)}" fill="${arrived ? "#8fd19e" : on ? "#9ec3f0" : "#f3b46b"}" stroke="${sel ? "#ffde4a" : "#ffffffcc"}" stroke-width="${sel ? 3 : 1.2}"/>`
      + `<text x="${cx}" y="${cy + 3}" text-anchor="middle" class="mm-n">${esc(n.length > 10 ? n.slice(0, 9) + "…" : n)}</text></g>`);
  }
  if (PL) for (const b of btMis()) { const [cx, cy] = P(b.x + 1, b.y + 1);   // 🐻 changed group, spot still on the other trap's side
    s.push(`<g pointer-events="none"><polygon points="${poly(b.x, b.y, 2)}" fill="none" stroke="${MISC}" stroke-width="3.2"/><text x="${cx}" y="${cy - 5}" text-anchor="middle" style="font:700 8.5px Arial,sans-serif;fill:${MISC};paint-order:stroke;stroke:#1b1b1b;stroke-width:2.2px">BT${b.had}</text></g>`); }
  box.innerHTML = `<svg viewBox="-6 -6 ${W + 12} ${H + 12}" width="${Math.round(Math.max(W + 12, 300) * ZOOM)}" style="display:block;max-width:none">${s.join("")}</svg>`;
  box._w0 = Math.max(W + 12, 300); zoomBind(box);
  const v = (PL ? "p" : "n") + cities.length + "," + pc.length;
  /* opens on our HQ now (not the new HQ); 📍 / 🧭 buttons jump between the two */
  const goTo = (x, y) => { const sc = box.scrollWidth / (W + 12), f = P(x, y); box.scrollLeft = (f[0] + 6) * sc - box.clientWidth / 2; box.scrollTop = (f[1] + 6) * sc - box.clientHeight / 2; };
  JUMP = { now: () => goTo(mx + .5, my + .5), hq: ph[0] ? () => goTo(ph[0][0] + 1.5, ph[0][1] + 1.5) : null };
  /* stay where you were (Sherry, 2026-11-05): a redraw (a tap, a ✅, an auto save) puts the view back where it was; it only
     jumps to our HQ the first time, or when a plan is loaded / removed */
  const vk = boxId + (PL ? ":p" : ":n"), pv = VIEW[vk];
  if (box.dataset.v !== vk) { box.dataset.v = vk; if (pv || SEL == null) firstView(box, vk, pv); }
  box.onscroll = () => { if (box.clientWidth) VIEW[vk] = { l: box.scrollLeft, t: box.scrollTop }; };
  dragPan(box); tipBind(box); placeTip(box);
  const jb = $("mm_jump"); if (jb) jb.innerHTML = `<span class="mm-zoom"><button type="button" class="btn small" data-z="-1" aria-label="zoom out">－</button><button type="button" class="btn small" data-z="0" aria-label="reset zoom">${Math.round(ZOOM * 100)}%</button><button type="button" class="btn small" data-z="1" aria-label="zoom in">＋</button></span> <button type="button" class="btn small" data-j="now">${esc(t("goNow"))}</button>${JUMP.hq ? ` <button type="button" class="btn small" data-j="hq">${esc(t("goNew"))}</button>` : ""}`
    + (farI.size ? `<div class="muted" style="font-size:12.5px;margin-top:4px">${esc(t("far"))} ${[...farI].map((i) => `${esc(cities[i][0])} X:${cities[i][1]} Y:${cities[i][2]}`).join(" · ")}</div>` : "");
  if (jb) jb.querySelectorAll("[data-z]").forEach((x) => x.onclick = () => zoomTo(box, +x.dataset.z === 0 ? 1 : ZOOM * (+x.dataset.z > 0 ? 1.25 : 0.8)));
  if (jb) jb.querySelectorAll("[data-j]").forEach((b) => b.onclick = () => JUMP[b.dataset.j] && JUMP[b.dataset.j]());
  box.querySelectorAll(".mm-c").forEach((g) => { g.onclick = () => tapCity(+g.dataset.i); g.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tapCity(+g.dataset.i); } }; });
  box.querySelectorAll(".mm-b").forEach((g) => g.onclick = () => { const k = g.dataset.k; SEL = null; info(k); draw(); });
  if (MED()) box.querySelectorAll(".mm-pb").forEach((g) => g.onclick = () => { PBSEL = +g.dataset.pb; SEL = null; SPOT = null; NOWAT = null; draw(); info(); });
  box.querySelectorAll(".mm-ps").forEach((g) => g.onclick = () => { PBSEL = null; SPOT = +g.dataset.p; SEL = null; NOWAT = null; draw(); info(); const i = $("mm_asn"); if (i) i.focus({ preventScroll: true }); });
}
/* 🖱️ drag the map with the mouse (touch already scrolls by itself); a drag doesn't count as a tap on a city / spot */
/* 🌾 resource nodes (data/resources-2189.json, from Kingshot Mapper's built-in map): 2×2, X,Y = corner like a city. A node is the
   alliance's when ≥ 75% (3 of 4 tiles) lies in its territory — here: the moving plan's HQ (15×15) + its banners (7×7). */
let RESN = []; (async () => { try { RESN = ((await (await fetch("data/resources-2189.json?v=2")).json()).r) || []; if (D) { render(); if ($("mv_root") && $("mv_root").innerHTML) renderMove(); } } catch (e) {} })();
const RS_COL = { b: "#e8c15a", q: "#b7c3c9", i: "#8d6e63", w: "#7aa35a" }, RS_ICON = { b: "🍞", q: "🪨", i: "⛏️", w: "🪵" };
function planTerr(PL) { const T = new Set(); if (!PL) return T;
  for (const [x, y] of PL.hq || []) for (let i = x - 6; i <= x + 8; i++) for (let j = y - 6; j <= y + 8; j++) T.add(i + "," + j);
  for (const [x, y] of PL.b || []) for (let i = x - 3; i <= x + 3; i++) for (let j = y - 3; j <= y + 3; j++) T.add(i + "," + j);
  return T; }
/* 🐝 the hive's territory as it really is (Sherry 2026-11-24: "the hive plan does not count the banners we really built and the territory I drew
   with built-first / built-later"): 🚩 Territory already knows who holds every tile now (standing HQs and banners, the layer each one was given).
   Around the plan: a tile that is really ours counts, plan or not; a plan tile that really belongs to the other alliance (or someone else) does
   not; a plan tile nobody holds yet still counts (not built yet). */
const ME_OWN = () => (WHO === "f" ? 2 : 1);
const ownAtF = () => { const KS = window.KM_SHARED; return KS && KS.ownAt ? (x, y) => { try { return KS.ownAt(x, y); } catch (e) { return 0; } } : null; };
function planBox(PL, pad) { const a = []; if (PL) { for (const [, x, y] of PL.c || []) a.push([x, y]); for (const k of ["b", "hq", "bt"]) for (const r of PL[k] || []) a.push([r[0], r[1]]); }
  if (!a.length) return null; return [Math.min(...a.map((r) => r[0])) - pad, Math.min(...a.map((r) => r[1])) - pad, Math.max(...a.map((r) => r[0])) + pad, Math.max(...a.map((r) => r[1])) + pad]; }
function hiveTerr(PL) { const T = planTerr(PL), own = ownAtF(), bx = planBox(PL, 14); if (!own || !bx) return T;
  const me = ME_OWN(); for (let y = bx[1]; y <= bx[3]; y++) for (let x = bx[0]; x <= bx[2]; x++) { const o = own(x, y); if (o === me) T.add(x + "," + y); else if (o) T.delete(x + "," + y); }
  return T; }
/* planned city spots (2×2) with a tile outside that territory */
function spotsOut(PL) { if (!PL || !ownAtF()) return []; const T = hiveTerr(PL); return (PL.c || []).filter(([, x, y]) => rsCov(T, x, y) < 4).map(([n, x, y]) => [n, x, y, rsCov(T, x, y)]); }
const rsCov = (T, x, y) => [[0, 0], [1, 0], [0, 1], [1, 1]].filter(([a, b]) => T.has((x + a) + "," + (y + b))).length;
function rsSummary() { const PL = MV && MV.plan; if (!PL || !RESN.length) return "";
  const T = hiveTerr(PL), got = RESN.filter(([, x, y]) => rsCov(T, x, y) >= 3), by = {};
  for (const [k] of got) by[k] = (by[k] || 0) + 1;
  const l = ["q", "i", "b", "w"].filter((k) => by[k]).map((k) => `${RS_ICON[k]} ${t("rs" + k)} ${by[k]}`).join(" · ");
  return `<div class="mm-rs">${esc(t("rsSum").replace("{n}", got.length).replace("{l}", l || "—"))}</div>` + (() => { const o = spotsOut(PL); return o.length ? `<div class="mm-rs" id="mv_out">${esc(t("spOut").replace("{n}", o.length))} ${o.slice(0, 40).map(([n, x, y]) => `<span class="mm-chip">${n ? `<bdi>${esc(n)}</bdi> ` : ""}X:${x} Y:${y}</span>`).join(" ")}</div>` : ownAtF() ? `<div class="mm-rs muted" id="mv_out">${esc(t("spIn"))}</div>` : ""; })(); }

/* 🌾 Banner check (Sherry 2026-11-12: "no wasted banners, all coverage to Outposts, as many resources as possible — and show what a few
   more banners would add"). Works on the moving plan's new HQ (15×15) + the plan's banners and every banner standing on the 🗺️ Map now (7×7 each); the new home (city spots, Bear Traps, HQ) and
   the Outposts the plan's territory touches are never given up. 1) banners the plan could drop without losing a city tile, a trap tile,
   a resource node, an Outpost or a link; 2) where extra banners add the most resource nodes (≥ 3 of 4 tiles), best first.
   Runs in the browser on the plan that is open — nothing is sent anywhere. */
const OT = {
  en: { ovH: "🧹 Banners that overlap others a lot and hold no node ({n})", ovP: "30% or more of each banner's tiles also lie under another banner or an HQ, and no resource node depends on it. Usually where a road bends around someone else's banners. Re-laying that stretch may hold the same road with fewer banners, or pick up nodes on the way. The % is the share of its tiles that overlap; grey dashed frames on the map.", rmN: "📌 {n} banners noted to come down are counted as already gone.", rmAll: "📌 Note all of these to take down", rmDone: "📌 {n} noted — 💾 save the plan", str: "🎯 Strict ratio: no new banner for a kind that already has its share", rsBtn: "🔄 Big reshuffle", rsH: "🔄 Big reshuffle", rsP: "Keeps only the {s} banners that hold city spots, Bear Traps, Outposts and the links between them. The other {f} are laid out again from scratch: the kinds we use, close to home first. A banner already standing on a good spot stays there.", rsA: "Now: {n} banners · {r} resource nodes", rsB: "Reshuffled: {n} banners · {r} resource nodes", rsSame: "As many nodes as now ({r}) with {k} banners — {d} fewer.", rsNow: "With the banners we have now ({k}): {r} nodes ({d} more).", rsAll: "The whole list ({k} banners): {r} nodes.", rsDown: "🗑️ Banners that come down ({n})", rsUp: "🚩 Where the freed banners go: {n} new, {s} stay where they stand", rsUpP: "Best first; stop at any row. Columns: nodes gained, nodes in all, banners in all, tiles from home. The framed row = the number of banners we have now.", rsC: ["#", "X:Y", "+", "Nodes", "Banners", "From home"], rsDo: "Add the new banners up to", rsDo2: "banners in all to the 🚩 planner", rsLg: "On the map: red frame = comes down, orange number = new banner (same # as the list).", priL: "Most wanted now", priA: "by the ratio", skT: "✕ = the resource node at that spot is already someone else's: leave it out and work it out again.", skN: "{n} nodes left out.", skR: "Put them back", farL: "Farthest from home (tiles, 0 = no limit)", leftL: "Nodes within {d} tiles of home we still don't hold:", swH: "🔁 Same number of banners: take down here, build there ({n})", swP: "Each of these banners only holds nodes of a kind we have plenty of; taking it down loses no city spot, Bear Trap, Outpost or link. Rebuilt on the extra spot with the same number above, the kinds move closer to what we use.", swC: ["Take down", "Gives up", "Build at", "Gets"], lnH: "🧵 Far lines that hold nothing of ours ({n})", lnP: "Runs of banners that hang off the rest by one link, start well away from home and end beyond the distance limit, and touch no Outpost (taken or not yet), city spot, Bear Trap or Fortress / Sanctuary zone. For each: what it holds now, and what the same number of banners would bring near home (they are not in the lists below).", lnA: "{n} banners, {a}–{b} tiles from home", lnB: "Holds now: {r} resource nodes", lnC: "{k} banners near home instead: {r} resource nodes, at most {d} tiles away", bal: "⚖️ Match the kinds to what we use, close to home first", useL: "What a banner costs:", colD: "From home", mH: "🔀 Small moves: {n} banners, {r} more nodes", mP: "Each one moves 6 tiles at most and keeps touching every neighbour and loses no city spot, Bear Trap, resource node, Outpost or link. The extra banners below assume these moves are done.", mCols: ["From", "To", "+ nodes"], mDo: "🔀 Move the plan's banners", hN: "🌾 Banner check — the kingdom now", pN: "Uses our HQs and every banner standing on the map now, plus the 🚩 planned ones. Members' cities, Bear Traps and the Outposts we touch are kept as they are, and so is every link between banners. Some banner positions are read off the territory picture, so check the result in game.", wPl: "🚩 = in the banner planner: just remove it there.", nowN: "{b} banners (🚩 planned: {p}) · {r} resource nodes · {o} Outposts touched", wNH: "🏳️ Standing now, not needed ({n})", aDo2N: "to the 🚩 banner planner", cutN: "⚠️ {n} banners aren't linked to an HQ: {l}", oMissN: "⚠️ Outposts we hold that our territory doesn't touch: {l}", lgN: "On the map: red frame = not needed, blue = where a banner moves to, orange number = suggested.", h: "🌾 Banner check", p: "Uses the plan's new HQ, the plan's banners and every banner standing on the 🗺️ Map now. City spots, Bear Traps and the Outposts we touch are kept as they are.", run: "🔍 Check banners", busy: "Working…", max: "Extra banners to try", now: "{b} banners ({p} in the plan + {s} standing) · {r} resource nodes · {o} Outposts touched",
    wH: "✂️ In the plan, not needed ({n})", wSH: "🏳️ Standing now, not needed after the move ({n})", wSP: "Take these down in game, then mark them 🗑️ demolished on the 🗺️ Map.", wP: "Taking these out loses no city spot, Bear Trap, resource node, Outpost or link.", wNone: "✅ No wasted banners.", wDo: "✂️ Take them out of the plan",
    aH: "➕ Extra banners, best first", aP: "Each row adds one banner. Pick how many you want. Columns: nodes gained, nodes in all, banners in all, tiles from home.", aNone: "No spot nearby adds a resource node.", cols: ["#", "X:Y", "+", "Nodes", "Banners"], aDo: "➕ Add the first", aDo2: "to the plan", opt: "Options", optRow: "{k} more banners → {n} more nodes ({t} in all)",
    oMiss: "⚠️ Outposts we hold that the plan's territory doesn't touch: {l}", cut: "⚠️ {n} plan banners aren't linked to the HQ: {l}", done: "Plan changed — not saved yet.", lgW: "not needed", lgA: "suggested" },
  zh: { ovH: "🧹 跟別的旗重疊很多、又沒拿到資源點的旗（{n}）", ovP: "每面有三成以上的格子同時在別的旗或總部底下，也沒有資源點靠它。通常是路線繞過別人的旗時造成的。把那一段重排，可能用更少的旗維持同一條路，或順路多拿幾個資源點。百分比是它重疊的格子比例；地圖上是灰色虛線框。", rmN: "📌 有 {n} 面標成「想拆」的旗，當成已經不在來算。", rmAll: "📌 全部標成想拆", rmDone: "📌 已標 {n} 面——記得 💾 儲存規劃", str: "🎯 嚴格照比例：已經達到比例的種類，不再為它加旗", rsBtn: "🔄 大洗牌", rsH: "🔄 大洗牌規劃", rsP: "只保留拿著城位、熊陷阱、據點和它們之間連接的 {s} 面旗，其他 {f} 面全部重新擺：照消耗比例、離家近的優先。原本就站在好位置的旗會留在原地。", rsA: "現在：{n} 面旗 · {r} 個資源點", rsB: "洗牌後：{n} 面旗 · {r} 個資源點", rsSame: "資源點跟現在一樣多（{r} 個）只要 {k} 面旗——少 {d} 面。", rsNow: "用跟現在一樣多的旗（{k} 面）：{r} 個資源點（多 {d} 個）。", rsAll: "整張清單（{k} 面旗）：{r} 個資源點。", rsDown: "🗑️ 要拆的旗（{n}）", rsUp: "🚩 空出來的旗擺哪裡：新蓋 {n} 面，留在原地 {s} 面", rsUpP: "效果好的排前面，看到哪一列就停在哪一列。欄位：這面多拿的、資源點合計、旗子合計、離家幾格。框起來的那一列＝我們現在的旗數。", rsC: ["#", "X:Y", "多拿", "資源點", "旗數", "離家"], rsDo: "把旗子合計到第", rsDo2: "面為止的新旗加進 🚩 插旗規劃", rsLg: "地圖上：紅框＝要拆，橘色數字＝新蓋的旗（跟清單同編號）。", priL: "現在最想補", priA: "照比例", skT: "✕＝那個位置的資源點已經被別的聯盟拿走：排除它，重新計算。", skN: "已排除 {n} 個資源點。", skR: "全部還原", farL: "離家最遠（格，0＝不限）", leftL: "離家 {d} 格內、我們還沒拿的資源點：", swH: "🔁 旗數不變：這裡拆、那裡蓋（{n}）", swP: "這些旗現在只拿著我們相對夠多的那種資源點，拆掉不會少城位、熊陷阱、據點，也不會斷線。改蓋到上面「額外的旗」同一個編號的位置，種類會更接近消耗比例。", swC: ["拆這面", "少掉", "蓋到", "多拿"], lnH: "🧵 走很遠、沒拿著我們東西的旗線（{n}）", lnP: "只靠一個連接點掛在主體上、起點就離家有一段距離、終點超過「離家最遠」的限制，而且沒碰到任何據點（不管拿到了沒）、城位、熊陷阱或要塞／遺跡區的一串旗。每條列出：現在拿著什麼，以及同樣數量的旗改蓋在家附近能拿到什麼（不算在下面的清單裡）。", lnA: "{n} 面旗，離家 {a}–{b} 格", lnB: "現在拿著：{r} 個資源點", lnC: "改成 {k} 面蓋在家附近：{r} 個資源點，最遠 {d} 格", bal: "⚖️ 資源種類照消耗比例補，離家近的優先", useL: "蓋旗的消耗比例：", colD: "離家", mH: "🔀 挪一下：{n} 面旗，多 {r} 個資源點", mP: "每面最多挪 6 格、原本相鄰的旗都還碰得到，挪完不會少城位、熊陷阱、資源點、據點，也不會斷線。下面「額外的旗」是以這些都挪好來算的。", mCols: ["從", "到", "＋資源點"], mDo: "🔀 把計畫裡的旗挪過去", hN: "🌾 旗幟檢查 — 現在的王國", pN: "用我們現在的總部和地圖上已經蓋好的所有旗，加上 🚩 規劃中的旗來算。成員的城、熊陷阱，以及我們碰得到的據點都維持不動，旗跟旗之間的連接也不會斷。部分旗的位置是從領地圖估的，結果請對照遊戲。", wPl: "🚩＝插旗規劃裡的旗，從規劃刪掉即可。", nowN: "{b} 面旗（含 🚩 規劃中 {p}）· {r} 個資源點 · 碰到 {o} 個據點", wNH: "🏳️ 現在用不到的旗（{n}）", aDo2N: "面加進 🚩 插旗規劃", cutN: "⚠️ 有 {n} 面旗沒連到總部：{l}", oMissN: "⚠️ 我們佔著、但領地沒碰到的據點：{l}", lgN: "地圖上：紅框＝用不到，藍框＝挪過去的位置，橘色數字＝建議加的位置。", h: "🌾 旗幟檢查", p: "用計畫的新總部、計畫裡的旗，加上 🗺️ 地圖上現在已經蓋好的所有旗來算。城位、熊陷阱，以及我們碰得到的據點都維持不動。", run: "🔍 檢查旗幟", busy: "計算中…", max: "要試幾面額外的旗", now: "{b} 面旗（計畫 {p}＋已蓋好 {s}）· {r} 個資源點 · 碰到 {o} 個據點",
    wH: "✂️ 計畫裡、用不到的旗（{n}）", wSH: "🏳️ 已經蓋好、搬家後用不到的旗（{n}）", wSP: "這些要在遊戲裡拆，拆完到 🗺️ 地圖標成「🗑️ 已拆除」。", wP: "拿掉這些，不會少任何城位、熊陷阱、資源點、據點，也不會斷線。", wNone: "✅ 沒有浪費的旗。", wDo: "✂️ 從計畫拿掉",
    aH: "➕ 額外的旗，效果好的排前面", aP: "每一列多一面旗，看你想加到第幾面。欄位：這面多拿的、資源點合計、旗子合計、離家幾格。", aNone: "附近沒有能多拿資源點的位置。", cols: ["#", "X:Y", "多拿", "資源點", "旗數"], aDo: "➕ 把前", aDo2: "面加進計畫", opt: "選項", optRow: "多 {k} 面旗 → 多 {n} 個資源點（共 {t} 個）",
    oMiss: "⚠️ 我們佔著、但計畫領地沒碰到的據點：{l}", cut: "⚠️ 計畫裡有 {n} 面旗沒連到總部：{l}", done: "計畫已修改，還沒儲存。", lgW: "用不到", lgA: "建議" },
  pt: { ovH: "🧹 Estandartes que se sobrepõem muito a outros e não seguram nó ({n})", ovP: "30% ou mais das casas de cada um também está sob outro estandarte ou um QG, e nenhum nó de recurso depende dele. Costuma acontecer onde a estrada desvia de estandartes de outros. Refazer esse trecho pode manter a mesma estrada com menos estandartes, ou pegar nós pelo caminho. A % é a parte das casas que se sobrepõe; molduras cinza tracejadas no mapa.", rmN: "📌 {n} estandartes anotados para derrubar contam como se já não existissem.", rmAll: "📌 Anotar todos para derrubar", rmDone: "📌 {n} anotados — 💾 salve o plano", str: "🎯 Proporção estrita: nenhum estandarte novo para um tipo que já tem a sua parte", rsBtn: "🔄 Grande rearranjo", rsH: "🔄 Grande rearranjo", rsP: "Mantém só os {s} estandartes que seguram lugares de cidade, Armadilhas de Urso, Postos Avançados e as ligações entre eles. Os outros {f} são refeitos do zero: os tipos que gastamos, perto de casa primeiro. Um estandarte que já está num bom lugar fica lá.", rsA: "Agora: {n} estandartes · {r} nós de recurso", rsB: "Rearranjado: {n} estandartes · {r} nós de recurso", rsSame: "Os mesmos nós de agora ({r}) com {k} estandartes — {d} a menos.", rsNow: "Com os estandartes que temos agora ({k}): {r} nós ({d} a mais).", rsAll: "A lista inteira ({k} estandartes): {r} nós.", rsDown: "🗑️ Estandartes que saem ({n})", rsUp: "🚩 Para onde vão os estandartes liberados: {n} novos, {s} ficam onde estão", rsUpP: "Os melhores primeiro; pare em qualquer linha. Colunas: nós ganhos, nós no total, estandartes no total, casas até a base. A linha destacada = o número de estandartes que temos agora.", rsC: ["#", "X:Y", "+", "Nós", "Estand.", "Dist."], rsDo: "Adicionar os novos até", rsDo2: "estandartes no total ao 🚩 planejador", rsLg: "No mapa: moldura vermelha = sai, número laranja = estandarte novo (mesmo # da lista).", priL: "Mais desejado agora", priA: "pela proporção", skT: "✕ = o nó de recurso desse lugar já é de outra aliança: tirar e calcular de novo.", skN: "{n} nós deixados de fora.", skR: "Recolocar", farL: "Mais longe de casa (casas, 0 = sem limite)", leftL: "Nós a até {d} casas de casa que ainda não temos:", swH: "🔁 Mesmo número de estandartes: derrubar aqui, construir ali ({n})", swP: "Cada um destes só segura nós de um tipo que temos de sobra; derrubar não perde lugar de cidade, Armadilha de Urso, Posto Avançado nem ligação. Reconstruído no lugar extra de mesmo número acima, os tipos ficam mais perto do que gastamos.", swC: ["Derrubar", "Perde", "Construir em", "Ganha"], lnH: "🧵 Linhas distantes que não seguram nada nosso ({n})", lnP: "Sequências de estandartes presas ao resto por uma só ligação, que começam longe de casa e terminam além do limite de distância, e não tocam nenhum Posto Avançado (tomado ou ainda não), lugar de cidade, Armadilha de Urso nem zona de Fortaleza / Santuário. Para cada uma: o que segura agora e o que o mesmo número de estandartes traria perto de casa (não entram nas listas abaixo).", lnA: "{n} estandartes, {a}–{b} casas de casa", lnB: "Segura agora: {r} nós de recurso", lnC: "{k} estandartes perto de casa: {r} nós de recurso, no máximo a {d} casas", bal: "⚖️ Tipos conforme o que gastamos, perto de casa primeiro", useL: "Custo de um estandarte:", colD: "Dist.", mH: "🔀 Pequenos ajustes: {n} estandartes, {r} nós a mais", mP: "Cada um se move no máximo 6 casas, continua tocando todos os vizinhos e não perde lugar de cidade, Armadilha de Urso, nó de recurso, Posto Avançado nem ligação. Os estandartes extras abaixo supõem estes ajustes feitos.", mCols: ["De", "Para", "+ nós"], mDo: "🔀 Mover os estandartes do plano", hN: "🌾 Checagem de estandartes — o reino agora", pN: "Usa os nossos QGs e todos os estandartes de pé no mapa agora, mais os 🚩 planejados. As cidades dos membros, as Armadilhas de Urso e os Postos Avançados que tocamos ficam como estão, assim como cada ligação entre estandartes. Algumas posições vêm da imagem do território, então confira o resultado no jogo.", wPl: "🚩 = está no planejador: basta remover de lá.", nowN: "{b} estandartes (🚩 planejados: {p}) · {r} nós de recurso · {o} Postos Avançados tocados", wNH: "🏳️ De pé agora, sem necessidade ({n})", aDo2N: "ao 🚩 planejador de estandartes", cutN: "⚠️ {n} estandartes não estão ligados a um QG: {l}", oMissN: "⚠️ Postos Avançados nossos que o território não toca: {l}", lgN: "No mapa: moldura vermelha = sem necessidade, azul = para onde o estandarte vai, número laranja = sugerido.", h: "🌾 Checagem de estandartes", p: "Usa o QG novo do plano, os estandartes do plano e todos os que já estão de pé no 🗺️ Mapa. Lugares das cidades, Armadilhas de Urso e os Postos Avançados que tocamos ficam como estão.", run: "🔍 Checar estandartes", busy: "Calculando…", max: "Estandartes extras a testar", now: "{b} estandartes ({p} no plano + {s} de pé) · {r} nós de recurso · {o} Postos Avançados tocados",
    wH: "✂️ No plano, sem necessidade ({n})", wSH: "🏳️ De pé agora, sem necessidade depois da mudança ({n})", wSP: "Derrube estes no jogo e marque como 🗑️ demolido no 🗺️ Mapa.", wP: "Tirar estes não perde nenhum lugar de cidade, Armadilha, nó de recurso, Posto Avançado nem ligação.", wNone: "✅ Nenhum estandarte desperdiçado.", wDo: "✂️ Tirar do plano",
    aH: "➕ Estandartes extras, os melhores primeiro", aP: "Cada linha soma um estandarte. Escolha quantos quer. Colunas: nós ganhos, nós no total, estandartes no total, casas até a base.", aNone: "Nenhum lugar por perto soma um nó de recurso.", cols: ["#", "X:Y", "+", "Nós", "Estand."], aDo: "➕ Adicionar os primeiros", aDo2: "ao plano", opt: "Opções", optRow: "{k} estandartes a mais → {n} nós a mais ({t} no total)",
    oMiss: "⚠️ Postos Avançados nossos que o território do plano não toca: {l}", cut: "⚠️ {n} estandartes do plano não estão ligados ao QG: {l}", done: "Plano alterado — ainda não salvo.", lgW: "não precisa", lgA: "sugerido" },
  ar: { ovH: "🧹 رايات تتداخل كثيرًا مع غيرها ولا تمسك عقدة ({n})", ovP: "30% أو أكثر من مربعات كل راية يقع أيضًا تحت راية أخرى أو مقر، ولا تعتمد عليها أي عقدة موارد. يحدث ذلك عادةً حيث يلتف الطريق حول رايات الآخرين. إعادة ترتيب ذلك المقطع قد تُبقي الطريق نفسه برايات أقل أو تلتقط عقدًا في الطريق. النسبة هي حصة مربعاتها المتداخلة؛ إطارات رمادية متقطعة على الخريطة.", rmN: "📌 {n} راية مسجَّلة للإزالة تُحسب كأنها غير موجودة.", rmAll: "📌 سجّل الكل للإزالة", rmDone: "📌 سُجّلت {n} — 💾 احفظ الخطة", str: "🎯 نسبة صارمة: لا راية جديدة لنوع بلغ حصته", rsBtn: "🔄 إعادة ترتيب شاملة", rsH: "🔄 إعادة ترتيب شاملة", rsP: "تُبقي فقط الرايات الـ{s} التي تمسك أماكن المدن وفخاخ الدب والمستوطنات والوصلات بينها. الرايات الـ{f} الأخرى تُرتَّب من جديد: الأنواع التي نستهلكها، والأقرب إلينا أولًا. الراية القائمة أصلًا في موضع جيد تبقى مكانها.", rsA: "الآن: {n} راية · {r} عقدة موارد", rsB: "بعد الترتيب: {n} راية · {r} عقدة موارد", rsSame: "العدد نفسه من العقد ({r}) بـ{k} راية — أقل بـ{d}.", rsNow: "بعدد راياتنا الحالي ({k}): {r} عقدة (أكثر بـ{d}).", rsAll: "القائمة كاملة ({k} راية): {r} عقدة.", rsDown: "🗑️ رايات تُزال ({n})", rsUp: "🚩 أين تذهب الرايات المحرَّرة: {n} جديدة، {s} تبقى مكانها", rsUpP: "الأفضل أولًا؛ توقف عند أي سطر. الأعمدة: العقد المكتسبة، مجموع العقد، مجموع الرايات، المربعات عن المقر. السطر المؤطَّر = عدد راياتنا الحالي.", rsC: ["#", "X:Y", "+", "العقد", "الرايات", "البعد"], rsDo: "أضف الرايات الجديدة حتى", rsDo2: "راية إجمالًا إلى 🚩 المخطط", rsLg: "على الخريطة: إطار أحمر = تُزال، رقم برتقالي = راية جديدة (نفس # في القائمة).", priL: "الأكثر طلبًا الآن", priA: "بحسب النسبة", skT: "✕ = عقدة الموارد في ذلك الموضع مملوكة لتحالف آخر: استبعدها وأعد الحساب.", skN: "استُبعدت {n} عقدة.", skR: "أعدها", farL: "أبعد مسافة عن مقرنا (مربعات، 0 = بلا حد)", leftL: "عقد ضمن {d} مربعًا من مقرنا لم نمسكها بعد:", swH: "🔁 العدد نفسه من الرايات: أزل هنا وابنِ هناك ({n})", swP: "كل راية من هذه تمسك فقط عقدًا من نوع لدينا منه الكثير؛ إزالتها لا تُفقد مكان مدينة أو فخ دب أو مستوطنة أو اتصالًا. بإعادة بنائها في الموضع الإضافي بالرقم نفسه أعلاه تقترب الأنواع مما نستهلكه.", swC: ["أزل", "نخسر", "ابنِ في", "نكسب"], lnH: "🧵 خطوط بعيدة لا تمسك شيئًا لنا ({n})", lnP: "سلاسل رايات معلّقة بالباقي بوصلة واحدة، تبدأ بعيدًا عنّا وتنتهي خارج حدّ المسافة، ولا تلامس أي مستوطنة (مأخوذة أو لم تؤخذ بعد) أو مكان مدينة أو فخ دب أو منطقة حصن / معبد. لكل خط: ما يمسكه الآن، وما يجلبه العدد نفسه من الرايات قرب مقرنا (غير محسوبة في القوائم أدناه).", lnA: "{n} راية، على بعد {a}–{b} مربعًا", lnB: "تمسك الآن: {r} عقدة موارد", lnC: "{k} راية قرب مقرنا بدلًا منها: {r} عقدة موارد، أبعدها {d} مربعًا", bal: "⚖️ الأنواع بحسب ما نستهلكه، والأقرب إلينا أولًا", useL: "تكلفة الراية:", colD: "البعد", mH: "🔀 تحريك بسيط: {n} راية، {r} عقدة إضافية", mP: "كل راية تتحرك 6 مربعات على الأكثر وتبقى ملامسة لكل جيرانها دون فقدان مكان مدينة أو فخ دب أو عقدة موارد أو مستوطنة أو اتصال. الرايات الإضافية أدناه تفترض أن هذه التحريكات تمت.", mCols: ["من", "إلى", "+ عقد"], mDo: "🔀 حرّك رايات الخطة", hN: "🌾 فحص الرايات — المملكة الآن", pN: "يعتمد على مقراتنا وكل الرايات القائمة على الخريطة الآن مع الرايات 🚩 المخططة. مدن الأعضاء وفخاخ الدب والمستوطنات التي نلامسها تبقى كما هي، وكذلك كل اتصال بين الرايات. بعض مواقع الرايات مأخوذة من صورة الأراضي، فتحقق من النتيجة في اللعبة.", wPl: "🚩 = في مخطط الرايات: احذفها من هناك فقط.", nowN: "{b} راية (🚩 مخططة: {p}) · {r} عقدة موارد · {o} مستوطنة ملامَسة", wNH: "🏳️ قائمة الآن وغير لازمة ({n})", aDo2N: "إلى 🚩 مخطط الرايات", cutN: "⚠️ {n} راية غير متصلة بمقر: {l}", oMissN: "⚠️ مستوطنات نملكها ولا تلامسها أرضنا: {l}", lgN: "على الخريطة: إطار أحمر = غير لازمة، أزرق = الموضع الجديد للراية، رقم برتقالي = مقترحة.", h: "🌾 فحص الرايات", p: "يعتمد على المقر الجديد في الخطة ورايات الخطة وكل الرايات القائمة الآن على 🗺️ الخريطة. أماكن المدن وفخاخ الدب والمستوطنات التي نلامسها تبقى كما هي.", run: "🔍 افحص الرايات", busy: "جارٍ الحساب…", max: "عدد الرايات الإضافية للتجربة", now: "{b} راية ({p} في الخطة + {s} قائمة) · {r} عقدة موارد · {o} مستوطنة ملامَسة",
    wH: "✂️ في الخطة وغير لازمة ({n})", wSH: "🏳️ قائمة الآن وغير لازمة بعد الانتقال ({n})", wSP: "أزلها في اللعبة ثم علّمها 🗑️ مُزالة على 🗺️ الخريطة.", wP: "إزالتها لا تُفقد أي مكان مدينة أو فخ دب أو عقدة موارد أو مستوطنة أو اتصال.", wNone: "✅ لا رايات مهدرة.", wDo: "✂️ أزلها من الخطة",
    aH: "➕ رايات إضافية، الأفضل أولًا", aP: "كل سطر يضيف راية واحدة. اختر العدد الذي تريده. الأعمدة: العقد المكتسبة، مجموع العقد، مجموع الرايات، المربعات عن المقر.", aNone: "لا مكان قريب يضيف عقدة موارد.", cols: ["#", "X:Y", "+", "العقد", "الرايات"], aDo: "➕ أضف أول", aDo2: "إلى الخطة", opt: "خيارات", optRow: "{k} رايات إضافية ← {n} عقدة إضافية ({t} في المجموع)",
    oMiss: "⚠️ مستوطنات نملكها ولا يلامسها إقليم الخطة: {l}", cut: "⚠️ {n} راية في الخطة غير متصلة بالمقر: {l}", done: "تغيّرت الخطة — لم تُحفظ بعد.", lgW: "غير لازمة", lgA: "مقترحة" },
  ko: { ovH: "🧹 다른 깃발과 많이 겹치고 자원도 잡지 않는 깃발 ({n})", ovP: "칸의 30% 이상이 다른 깃발이나 본부 아래에도 있고, 이 깃발에 기대는 자원도 없어요. 보통 길이 다른 연맹 깃발을 피해 돌아갈 때 생겨요. 그 구간을 다시 놓으면 더 적은 깃발로 같은 길을 유지하거나 지나는 길에 자원을 더 얻을 수 있어요. %는 겹치는 칸의 비율이고, 지도에서는 회색 점선 테두리예요.", rmN: "📌 철거 예정으로 표시한 깃발 {n}개는 이미 없는 것으로 계산해요.", rmAll: "📌 모두 철거 예정으로 표시", rmDone: "📌 {n}개 표시됨 — 💾 계획 저장", str: "🎯 비율 엄격 적용: 이미 비율을 채운 종류를 위해서는 깃발을 더 세우지 않아요", rsBtn: "🔄 전체 재배치", rsH: "🔄 전체 재배치 계획", rsP: "성 자리, 곰 함정, 거점과 그 사이 연결을 잡고 있는 깃발 {s}개만 남기고, 나머지 {f}개는 처음부터 다시 놓아요: 쓰는 비율대로, 집에서 가까운 곳 먼저. 이미 좋은 자리에 서 있는 깃발은 그대로 둬요.", rsA: "지금: 깃발 {n}개 · 자원 {r}개", rsB: "재배치 후: 깃발 {n}개 · 자원 {r}개", rsSame: "지금과 같은 자원 수({r}개)는 깃발 {k}개면 돼요 — {d}개 적게.", rsNow: "지금 가진 깃발 수({k}개)로: 자원 {r}개 ({d}개 더).", rsAll: "목록 전체 (깃발 {k}개): 자원 {r}개.", rsDown: "🗑️ 철거할 깃발 ({n})", rsUp: "🚩 남는 깃발을 놓을 곳: 새로 {n}개, 제자리 {s}개", rsUpP: "효과 좋은 순이에요. 원하는 줄에서 멈추면 돼요. 열: 얻는 자원, 자원 합계, 깃발 합계, 집까지 칸 수. 테두리 친 줄 = 지금 우리 깃발 수.", rsC: ["#", "X:Y", "+", "자원", "깃발", "거리"], rsDo: "깃발 합계", rsDo2: "개까지의 새 깃발을 🚩 깃발 계획에 추가", rsLg: "지도: 빨간 테두리 = 철거, 주황 숫자 = 새 깃발 (목록과 같은 번호).", priL: "지금 가장 필요한 것", priA: "비율대로", skT: "✕ = 그 자리의 자원은 이미 다른 연맹 것: 빼고 다시 계산해요.", skN: "자원 {n}개 제외됨.", skR: "모두 되돌리기", farL: "집에서 가장 먼 거리 (칸, 0 = 제한 없음)", leftL: "집에서 {d}칸 안, 아직 못 가진 자원:", swH: "🔁 깃발 수는 그대로: 여기 철거, 저기 건설 ({n})", swP: "이 깃발들은 우리가 넉넉한 종류의 자원만 잡고 있어요. 철거해도 성 자리, 곰 함정, 거점, 연결을 잃지 않아요. 위 추가 깃발의 같은 번호 자리에 다시 세우면 종류가 쓰는 비율에 더 가까워져요.", swC: ["철거", "잃는 것", "세울 곳", "얻는 것"], lnH: "🧵 멀리 뻗었지만 우리 것을 잡고 있지 않은 깃발 줄 ({n})", lnP: "한 군데로만 본체에 이어져, 집에서 떨어진 곳에서 시작해 거리 제한 밖에서 끝나고, 어떤 거점(점령했든 아직이든), 성 자리, 곰 함정, 요새 / 성소 구역에도 닿지 않는 깃발 줄이에요. 줄마다 지금 가진 것과, 같은 수의 깃발을 집 근처에 세우면 얻는 것을 보여 줘요 (아래 목록에는 포함되지 않아요).", lnA: "깃발 {n}개, 집에서 {a}–{b}칸", lnB: "지금 가진 것: 자원 {r}개", lnC: "대신 집 근처에 {k}개: 자원 {r}개, 가장 먼 곳 {d}칸", bal: "⚖️ 종류는 쓰는 비율대로, 집에서 가까운 곳 먼저", useL: "깃발 하나의 비용:", colD: "거리", mH: "🔀 조금 옮기기: 깃발 {n}개, 자원 {r}개 추가", mP: "각각 최대 6칸만 옮기고 이웃 깃발과 계속 닿으며, 성 자리, 곰 함정, 자원, 거점, 연결을 잃지 않아요. 아래 추가 깃발은 이 이동을 마친 상태로 계산했어요.", mCols: ["현재", "이동", "+ 자원"], mDo: "🔀 계획의 깃발 옮기기", hN: "🌾 깃발 점검 — 지금의 왕국", pN: "우리 본부와 지금 지도에 세워져 있는 모든 깃발과 🚩 계획 중인 깃발로 계산해요. 멤버의 성, 곰 함정, 우리가 닿는 거점은 그대로 두고, 깃발끼리의 연결도 끊지 않아요. 일부 깃발 위치는 영지 그림에서 읽은 것이라 결과는 게임에서 확인하세요.", wPl: "🚩 = 깃발 계획에 있는 것: 계획에서 지우면 돼요.", nowN: "깃발 {b}개 (🚩 계획 {p}개 포함) · 자원 {r}개 · 닿는 거점 {o}개", wNH: "🏳️ 지금 세워져 있지만 필요 없는 깃발 ({n})", aDo2N: "개를 🚩 깃발 계획에 추가", cutN: "⚠️ 본부에 연결되지 않은 깃발 {n}개: {l}", oMissN: "⚠️ 우리가 가진 거점인데 영지가 닿지 않는 곳: {l}", lgN: "지도: 빨간 테두리 = 필요 없음, 파란 테두리 = 옮길 자리, 주황 숫자 = 추천 위치.", h: "🌾 깃발 점검", p: "계획의 새 본부, 계획의 깃발, 그리고 지금 🗺️ 지도에 세워져 있는 모든 깃발로 계산해요. 성 자리, 곰 함정, 우리가 닿는 거점은 그대로 둬요.", run: "🔍 깃발 점검", busy: "계산 중…", max: "시험할 추가 깃발 수", now: "깃발 {b}개 (계획 {p} + 세워진 {s}) · 자원 {r}개 · 닿는 거점 {o}개",
    wH: "✂️ 계획에 있지만 필요 없는 깃발 ({n})", wSH: "🏳️ 지금 세워져 있지만 이사 후 필요 없는 깃발 ({n})", wSP: "게임에서 철거한 뒤 🗺️ 지도에서 🗑️ 철거됨으로 표시하세요.", wP: "이 깃발들을 빼도 성 자리, 곰 함정, 자원, 거점, 연결을 잃지 않아요.", wNone: "✅ 낭비되는 깃발이 없어요.", wDo: "✂️ 계획에서 빼기",
    aH: "➕ 추가 깃발, 효과 좋은 순", aP: "한 줄에 깃발 하나씩 늘어나요. 몇 개까지 넣을지 고르세요. 열: 얻는 자원, 자원 합계, 깃발 합계, 집까지 칸 수.", aNone: "근처에 자원을 더 얻는 자리가 없어요.", cols: ["#", "X:Y", "+", "자원", "깃발"], aDo: "➕ 앞의", aDo2: "개를 계획에 추가", opt: "선택지", optRow: "깃발 {k}개 추가 → 자원 {n}개 추가 (총 {t}개)",
    oMiss: "⚠️ 우리가 가진 거점 중 계획 영지가 닿지 않는 곳: {l}", cut: "⚠️ 계획 깃발 {n}개가 본부와 이어지지 않아요: {l}", done: "계획이 바뀌었어요 — 아직 저장 전.", lgW: "불필요", lgA: "제안" } };
const ot = (k) => (OT[lang] || OT.en)[k] ?? OT.en[k];
/* how the alliance uses its resources: what one Alliance Banner costs — bread 33 : wood 33 : stone 22 : iron 12 (refund list in the Alliance Warehouse, Sherry 2026-11-13:
   21,780 / 21,780 / 14,520 / 7,920). Every node gives the same 3,600 / h, so the nodes we hold should follow this ratio, not be equal. */
const USE = { b: 33, w: 33, q: 22, i: 12 };
let OPT = null, optMax = 20, optBal = true, optStrict = false, optFar = 80, optPri = "";   // optStrict: a kind that already has its share of the ratio is not a reason for a new banner (Sherry 2026-11-13)   // optPri: one kind the officers want most right now (b / w / q / i) — its nodes count 4×
/* resource nodes someone else already holds that our data doesn't know about: an officer strikes a suggestion out (✕) and the check runs again without those nodes (Sherry 2026-11-13). Kept on this device. */
const OPT_SKIP_LS = "nxs-opt-skip-v1"; let optSkip = new Set(); try { optSkip = new Set(JSON.parse(localStorage.getItem(OPT_SKIP_LS) || "[]")); } catch (e) {}
const optSkipSave = () => { try { localStorage.setItem(OPT_SKIP_LS, JSON.stringify([...optSkip])); } catch (e) {} };   // optBal: extra banners go for the kinds we hold least of, close to home first (Sherry 2026-11-13)
const OPT_N = 1400, oK = (x, y) => y * OPT_N + x;
const bSq = ([x, y]) => [x - 3, y - 3, x + 3, y + 3], hSq = ([x, y]) => [x - 6, y - 6, x + 8, y + 8];
const sqTouch = ([x0, y0, x1, y1], [p0, q0, p1, q1]) => p0 <= x1 + 1 && x0 - 1 <= p1 && q0 <= y1 + 1 && y0 - 1 <= q1;   // overlap, a shared edge or just a corner (Sherry 2026-11-12, seen in game: territories that meet only at a corner are linked)
const curHq = () => ((G && G.hq) || []).map((h) => [h[0], h[1]]);   // our HQs as the 🗺️ Map has them now
function optCheck(maxAdd, now, sub) {   // sub = { drop: Set of "x,y" } — the same layout without one far line, only the extra banners are worked out   // now = the kingdom as it stands (our HQs, standing banners, members' cities, Bear Traps) instead of the moving plan
  const KS = window.KM_SHARED, { D, MV } = NX(), PL = now ? (KS && KS.ctx === "f" ? nxsHive() : D && KS ? { hq: curHq(), c: D.m || [], bt: D.bt || [], b: [] } : null) : MV.plan;   // NXS's cities even while 🐝 shows nxs (2026-11-15 fix)
  if (!PL || !(PL.hq || []).length) return null;   // (2026-11-18: this stood behind the comment above since 2026-11-15 and never ran)
  const oth = new Uint8Array(OPT_N * OPT_N), occ = new Uint8Array(OPT_N * OPT_N);
  const fill = (g, [x0, y0, x1, y1], v) => { for (let j = Math.max(0, y0); j <= Math.min(OPT_N - 1, y1); j++) for (let i = Math.max(0, x0); i <= Math.min(OPT_N - 1, x1); i++) g[oK(i, j)] = v; };
  if (KS) { for (const [, x, y] of KS.others()) fill(oth, bSq([x, y]), 1); for (const [, x, y] of KS.othersHq()) fill(oth, hSq([x, y]), 1);
    for (const sq of KS.noBuild()) fill(occ, sq, 1); }
  for (const [, x, y] of PL.c || []) fill(occ, [x, y, x + 1, y + 1], 1);
  for (const [x, y] of PL.bt || []) fill(occ, [x, y, x + 2, y + 2], 1);
  for (const [x, y] of PL.hq) fill(occ, [x, y, x + 2, y + 2], 1);
  for (const [, x, y] of RESN) fill(occ, [x, y, x + 1, y + 1], 1);
  const ops = (KS ? KS.outposts() : []).concat(now && KS && KS.bigZones ? KS.bigZones() : []), hqs = PL.hq.map(hSq);
  /* state of a banner list: linked banners (chain from the HQ), territory, and what it holds */
  const allR = hqs.concat((PL.b || []).map(bSq), (KS ? KS.banners() : []).map(bSq)), BX0 = Math.min(...allR.map((r) => r[0])) - 40, BY0 = Math.min(...allR.map((r) => r[1])) - 40, BX1 = Math.max(...allR.map((r) => r[2])) + 40, BY1 = Math.max(...allR.map((r) => r[3])) + 40;
  const offN = new Set(KS && KS.nodesOff ? KS.nodesOff() : []);   // 🌾 nodes switched off on the Map (really another alliance's): never ours, never a target
  const NEARN = []; RESN.forEach(([, x, y], i) => { if (x >= BX0 && x <= BX1 && y >= BY0 && y <= BY1 && !offN.has(x + "," + y)) NEARN.push(i); });
  const sT = new Uint8Array(OPT_N * OPT_N), sG = new Uint8Array(OPT_N * OPT_N);
  const evalSet = (bl, fresh) => {
    const sq = bl.map(bSq), link = new Uint8Array(bl.length), q = [];
    sq.forEach((r, i) => { if (hqs.some((h) => sqTouch(h, r))) { link[i] = 1; q.push(i); } });
    while (q.length) { const a = q.pop(); for (let i = 0; i < sq.length; i++) if (!link[i] && Math.abs(bl[i][0] - bl[a][0]) <= 7 && Math.abs(bl[i][1] - bl[a][1]) <= 7 && sqTouch(sq[a], sq[i])) { link[i] = 1; q.push(i); } }
    /* now: a banner standing in game is linked by definition — our list of standing banners has gaps (part of it is read off the territory picture),
       so instead of "reaches the HQ" we keep the groups as they are: nc = number of separate groups, lone = banners that touch nothing we know */
    /* counted twice: exact (edge / corner contact) and loose (up to 2 tiles apart) — estimated positions are a tile or two off, so a real
       chain can look broken in our list (2026-11-12: three banners of a live chain were called "not needed" because the list had a 1-tile gap further on) */
    let nc = 0, lone = 0; if (now) { link.fill(1); const all = hqs.concat(sq), n = all.length;
      const grp = (gap) => { const c = new Int32Array(n).fill(-1); let k = 0, l1 = 0;
        for (let i = 0; i < n; i++) { if (c[i] >= 0) continue; const st = [i]; c[i] = k; let m = 1; while (st.length) { const a = st.pop(), A = all[a]; for (let j = 0; j < n; j++) { if (c[j] >= 0) continue; const B = all[j]; if (B[0] <= A[2] + 1 + gap && A[0] - 1 - gap <= B[2] && B[1] <= A[3] + 1 + gap && A[1] - 1 - gap <= B[3]) { c[j] = k; m++; st.push(j); } } } if (m === 1) l1++; k++; } return [k, l1]; };
      const a = grp(0), b = grp(2); nc = a[0] * 1000 + b[0]; lone = a[1] * 1000 + b[1]; }
    const T = fresh ? new Uint8Array(OPT_N * OPT_N) : sT.fill(0), G = fresh ? new Uint8Array(OPT_N * OPT_N) : sG.fill(0), put = (r) => { const [x0, y0, x1, y1] = r; for (let j = Math.max(0, y0); j <= Math.min(OPT_N - 1, y1); j++) for (let i = Math.max(0, x0); i <= Math.min(OPT_N - 1, x1); i++) { G[oK(i, j)] = 1; if (!oth[oK(i, j)]) T[oK(i, j)] = 1; } };
    hqs.forEach(put); sq.forEach((r, i) => { if (link[i]) put(r); });
    const cov = (x, y, w) => { let n = 0; for (let j = y; j < y + w; j++) for (let i = x; i < x + w; i++) n += T[oK(i, j)]; return n; };
    let city = 0, trap = 0; for (const [, x, y] of PL.c || []) city += cov(x, y, 2); for (const [x, y] of PL.bt || []) trap += cov(x, y, 3);
    const nodes = []; for (const i of NEARN) if (cov(RESN[i][1], RESN[i][2], 2) >= 3) nodes.push(i);
    const rects = hqs.concat(sq.filter((r, i) => link[i])), op = ops.map((o) => rects.some((r) => sqTouch(o.sq, r)) ? 1 : 0);
    return { T, G, link, city, trap, nodes, op, nc, lone, nl: link.reduce((a, b) => a + b, 0) };
  };
  const pkeys = new Set((PL.b || []).map(([x, y]) => x + "," + y)), stand = (KS ? KS.banners() : []).filter(([x, y]) => !pkeys.has(x + "," + y)).map(([x, y]) => [x, y, "", 1]);   // [x, y, tag, 1 = standing now, not in the plan]
  let nRm = 0; if (now && KS.toRemove) { const rm = new Set(KS.toRemove().map(([x, y]) => x + "," + y)); if (rm.size) { const n0 = stand.length; for (let i = stand.length - 1; i >= 0; i--) if (rm.has(stand[i][0] + "," + stand[i][1])) stand.splice(i, 1); nRm = n0 - stand.length; } }   // 📌 noted to come down on the Map: planned as if already gone
  /* now: the 🚩 planned banners count too (2026-11-13: a banner already built in game but still "planned" on the Map made its neighbour look unneeded) */
  let nP = 0; if (now && KS.planned) { const have = new Set(stand.map(([x, y]) => x + "," + y)); for (const [x, y] of KS.planned()) if (!have.has(x + "," + y)) { have.add(x + "," + y); stand.push([x, y, "🚩", 1]); nP++; } }
  let bl = (PL.b || []).map((b) => [b[0], b[1], b[2] || ""]).concat(stand); if (sub && sub.drop) bl = bl.filter((b) => !sub.drop.has(b[0] + "," + b[1]));
  const RS = !!(sub && sub.resh), nAll = bl.length;   // RS = the big reshuffle: keep only the banners that hold cities, Bear Traps, Outposts and the links between them, then spend the rest on resource nodes from scratch
  let base = evalSet(bl);
  const cut = bl.filter((b, i) => !base.link[i]);
  /* 1) wasted: drop one at a time (weakest link first is not needed — any banner whose removal changes nothing) until none is left */
  const waste = []; const same = (a, b) => a.city === b.city && a.trap === b.trap && a.nodes.length === b.nodes.length && a.op.join("") === b.op.join("");
  const nodesNow = base.nodes.slice(), sameS = (a, b) => a.city === b.city && a.trap === b.trap && a.op.join("") === b.op.join("");   // reshuffle: resource nodes are not a reason to keep a banner
  for (let i = bl.length - 1; i >= 0 && (!sub || RS); i--) { if (!base.link[i]) continue; const rest = bl.slice(0, i).concat(bl.slice(i + 1)), e = evalSet(rest);   // one pass is enough: what is needed now stays needed with fewer banners
    if ((RS ? sameS : same)(e, base) && (now ? e.nc === base.nc && e.lone === base.lone : e.nl === base.nl - 1)) { waste.push(bl[i]); bl = rest; base = { ...e, link: e.link }; } }
  const city0 = base.city, cityAll = (PL.c || []).length * 4, bl0 = bl.slice(), base0 = { city: base.city, trap: base.trap, op: base.op.slice(), nodes: base.nodes.slice() };   // the layout after the unneeded banners, before moves / extras
  base = evalSet(bl, true);
  /* 2) extra banners, greedy: the spot that completes the most nodes; when no single banner does, the best pair (a step toward a cluster) */
  let T = base.T, G = base.G; const mine = new Uint8Array(RESN.length); base.nodes.forEach((i) => mine[i] = 1);
  const skipN = []; if (optSkip.size) RESN.forEach((r, n) => { if (optSkip.has(r[1] + "," + r[2])) skipN.push(n); }); skipN.forEach((n) => mine[n] = 1);   // struck out by hand: never a target
  const buck = new Map(); RESN.forEach(([, x, y], i) => { const k = (x >> 3) + "," + (y >> 3); (buck.get(k) || buck.set(k, []).get(k)).push(i); });
  const near = (x0, y0, x1, y1) => { const out = []; for (let a = (x0 - 1) >> 3; a <= (x1 >> 3); a++) for (let b = (y0 - 1) >> 3; b <= (y1 >> 3); b++) { const l = buck.get(a + "," + b); if (l) for (const i of l) if (!mine[i]) out.push(i); } return out; };
  const cnt = { b: 0, w: 0, q: 0, i: 0 }; base.nodes.forEach((n) => { cnt[RESN[n][0]] = (cnt[RESN[n][0]] || 0) + 1; });   // kinds we hold, kept up to date as banners are added
  const wT = (ty) => { if (!optBal) return optPri === ty ? 4 : 1; const tot = cnt.b + cnt.w + cnt.q + cnt.i + 4; return Math.max(.35, Math.min(3, Math.pow((USE[ty] / 100) / (((cnt[ty] || 0) + 1) / tot), 2))) * (optPri === ty ? 4 : 1); };   // the kind we are shortest of, measured against how fast we use it, counts most
  /* home = where the troops leave from: the middle of our cities; without city data, the first HQ only (a second HQ far from the hive is not home — 2026-11-13: suggestions next to it read as "very far") */
  const over = (ty) => { if (!optStrict) return false; const tot = cnt.b + cnt.w + cnt.q + cnt.i; return tot > 0 && (cnt[ty] || 0) / tot >= USE[ty] / 100; };   // strict: this kind already has its share
  const homes = []; if (PL.home) homes.push(PL.home); else if ((PL.c || []).length) { const xs = PL.c.map((c) => c[1]).sort((a, b) => a - b), ys = PL.c.map((c) => c[2]).sort((a, b) => a - b); homes.push([xs[xs.length >> 1], ys[ys.length >> 1]]); } else homes.push([(hqs[0][0] + hqs[0][2]) / 2, (hqs[0][1] + hqs[0][3]) / 2]);
  const home = (x, y) => Math.min(...homes.map(([hx, hy]) => Math.hypot(x - hx, y - hy)));
  const inS = (s, i, j) => i >= s[0] - 3 && i <= s[0] + 3 && j >= s[1] - 3 && j <= s[1] + 3;
  const gain = (list) => { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (const [x, y] of list) { x0 = Math.min(x0, x - 3); y0 = Math.min(y0, y - 3); x1 = Math.max(x1, x + 3); y1 = Math.max(y1, y + 3); }
    let done = 0, part = 0, sc = 0; for (const n of near(x0, y0, x1, y1)) { const [ty, x, y] = RESN[n]; let c = 0, add = 0;
      for (let j = y; j < y + 2; j++) for (let i = x; i < x + 2; i++) { if (T[oK(i, j)]) c++; else if (!oth[oK(i, j)] && list.some((s) => inS(s, i, j))) { c++; add++; } }
      if (add) { if (c >= 3) { if (over(ty)) continue; done++; sc += wT(ty); } else if (!over(ty)) part += add; } }
    let far = 1; if (optBal) { let d = 0; for (const [x, y] of list) d = Math.max(d, home(x, y)); if (optFar && d > optFar) return [0, 0]; far = 1 / (1 + d / 60); }   // sending troops far is a chore: nothing beyond the limit, and a spot 60 tiles from home counts half
    return [(sc + part / 100) * far * (exist.size && list.every(([x, y]) => exist.has(x + "," + y)) ? 1.3 : 1), done]; };
  const free = (x, y) => x > 3 && y > 3 && x < OPT_N - 4 && y < OPT_N - 4 && !occ[oK(x, y)] && !oth[oK(x, y)] && !(KS && KS.obst(x, y));
  const touchG = (x, y) => { for (let j = y - 4; j <= y + 4; j++) for (let i = x - 4; i <= x + 4; i++) if (G[oK(i, j)]) return true; return false; };   // a corner is enough
  if (RS) maxAdd = Math.min(260, waste.length + maxAdd);   // the banners freed + the extra ones asked for
  const exist = new Set(RS ? waste.map(([x, y]) => x + "," + y) : []);   // reshuffle: where a banner stands today
  const used = new Set(bl.map(([x, y]) => x + "," + y)), add = [], tg = new Uint8Array(OPT_N * OPT_N);
  const touch = (x, y) => { const k = oK(x, y); if (!tg[k]) tg[k] = touchG(x, y) ? 1 : 2; return tg[k] === 1; };
  const ok = (x, y) => free(x, y) && !used.has(x + "," + y);
  /* 1b) small moves (Sherry 2026-11-12: "which ones could move a little and improve the layout"): shift one banner up to 3 tiles when that
     completes more resource nodes and loses nothing (city / Bear Trap tiles, nodes, Outposts, links). Quick local screen, then a full check. */
  const overlap = [], moves = [], nodes0 = base.nodes.length, byType = (l) => { const c = { b: 0, w: 0, q: 0, i: 0 }; l.forEach((n) => { c[RESN[n][0]] = (c[RESN[n][0]] || 0) + 1; }); return c; }, types0 = byType(base.nodes);   // what kinds of nodes we hold (bread / wood / stone / iron)
  { const K = new Uint8Array(OPT_N * OPT_N), C = new Uint8Array(OPT_N * OPT_N);
    for (const [, x, y] of PL.c || []) fill(K, [x, y, x + 1, y + 1], 1); for (const [x, y] of PL.bt || []) fill(K, [x, y, x + 2, y + 2], 1);
    const count = () => { C.fill(0); const a1 = ([x0, y0, x1, y1]) => { for (let j = Math.max(0, y0); j <= Math.min(OPT_N - 1, y1); j++) for (let i = Math.max(0, x0); i <= Math.min(OPT_N - 1, x1); i++) { const k = oK(i, j); if (!oth[k] && C[k] < 250) C[k]++; } };
      hqs.forEach(a1); bl.forEach((b, i) => { if (base.link[i]) a1(bSq(b)); }); };
    const nodesAt = (x0, y0, x1, y1) => { const out = []; for (let a = (x0 - 1) >> 3; a <= (x1 >> 3); a++) for (let b = (y0 - 1) >> 3; b <= (y1 >> 3); b++) { const l = buck.get(a + "," + b); if (l) out.push(...l); } return out; };
    count(); const skipS = new Set(skipN);   // nodes struck out by hand are not a reason to move a banner either
    for (let i = 0; i < bl.length && moves.length < 40 && !sub; i++) { if (!base.link[i]) continue; const [ax, ay] = bl[i], ns = nodesAt(ax - 10, ay - 10, ax + 10, ay + 10), cands = [];
      const inA = (x, y) => Math.abs(x - ax) <= 3 && Math.abs(y - ay) <= 3;
      /* every neighbour it touches now must still touch it after the move (and one within 2 tiles stays within 2) — counting groups alone let a move
         through when our list showed another way round that isn't there in game (2026-11-13) */
      const A0 = bSq(bl[i]), nb = hqs.concat(bl.filter((b, j) => j !== i).map(bSq)).filter((r) => r[0] <= A0[2] + 3 && A0[0] - 3 <= r[2] && r[1] <= A0[3] + 3 && A0[1] - 3 <= r[3]).map((r) => [r, sqTouch(A0, r)]);
      const keeps = (bx, by) => { const B0 = [bx - 3, by - 3, bx + 3, by + 3]; return nb.every(([r, hard]) => hard ? sqTouch(B0, r) : (r[0] <= B0[2] + 3 && B0[0] - 3 <= r[2] && r[1] <= B0[3] + 3 && B0[1] - 3 <= r[3])); };
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { if (!dx && !dy) continue; const bx = ax + dx, by = ay + dy; if (!ok(bx, by) || !keeps(bx, by)) continue;
        const inB = (x, y) => Math.abs(x - bx) <= 3 && Math.abs(y - by) <= 3; let bad = false;
        for (let y = ay - 3; y <= ay + 3 && !bad; y++) for (let x = ax - 3; x <= ax + 3; x++) { const k = oK(x, y); if (K[k] && C[k] === 1 && !inB(x, y)) { bad = true; break; } }
        if (bad) continue; let g = 0;
        for (const n of ns) { if (skipS.has(n)) continue; const [, nx, ny] = RESN[n]; let b0 = 0, a1 = 0;
          for (let y = ny; y < ny + 2; y++) for (let x = nx; x < nx + 2; x++) { const k = oK(x, y), t = T[k]; b0 += t; if (t ? !(C[k] === 1 && inA(x, y) && !inB(x, y)) : (inB(x, y) && !oth[k])) a1++; }
          if (b0 >= 3 && a1 < 3) { bad = true; break; } if (b0 < 3 && a1 >= 3) g++; }
        if (!bad && g > 0) cands.push([g, bx, by, Math.abs(dx) + Math.abs(dy)]); }
      cands.sort((a, b) => b[0] - a[0] || a[3] - b[3]);
      for (const [, bx, by] of cands.slice(0, 4)) { const nb = bl.slice(); nb[i] = [bx, by, bl[i][2] || "", bl[i][3] || 0]; const e = evalSet(nb);
        if (e.city === base.city && e.trap === base.trap && e.op.join("") === base.op.join("") && (now ? e.nc === base.nc && e.lone === base.lone : e.nl === base.nl) && e.nodes.length > base.nodes.length && base.nodes.every((n) => e.nodes.includes(n))) { const got = e.nodes.filter((n) => !base.nodes.includes(n) && !skipS.has(n)); if (!got.length) continue;
          moves.push([ax, ay, bx, by, got.length, bl[i][2] || "", bl[i][3] || 0, got.map((n) => RESN[n][1] + "," + RESN[n][2])]); used.delete(ax + "," + ay); used.add(bx + "," + by);
          bl = nb; base = evalSet(bl, true); T = base.T; G = base.G; count(); break; } } }
    /* 🧹 heavy overlap (Sherry 2026-11-13: roads that dodge other alliances' banners end up overlapping; tidying them can free banners for nodes):
       a banner with 30% or more of its tiles also under another banner / HQ, and no resource node that depends on it */
    if (!sub) { count(); bl.forEach((b, i) => { if (!base.link[i]) return; const [ax, ay] = b; let ov = 0, tot = 0, holds = false;
        for (let y = ay - 3; y <= ay + 3; y++) for (let x = ax - 3; x <= ax + 3; x++) { const k = oK(x, y); if (oth[k]) continue; tot++; if (C[k] >= 2) ov++; }
        for (const n of nodesAt(ax - 4, ay - 4, ax + 4, ay + 4)) { const [, nx, ny] = RESN[n]; let c = 0, own1 = 0; for (let y = ny; y < ny + 2; y++) for (let x = nx; x < nx + 2; x++) { const k = oK(x, y); if (T[k]) { c++; if (C[k] === 1 && Math.abs(x - ax) <= 3 && Math.abs(y - ay) <= 3) own1++; } } if (c >= 3 && c - own1 < 3) { holds = true; break; } }
        if (tot && !holds && ov / tot >= .3) overlap.push([ax, ay, Math.round(ov / tot * 100), b[2] || ""]); });
      overlap.sort((a, b) => b[2] - a[2]); overlap.length = Math.min(overlap.length, 40); }
    mine.fill(0); base.nodes.forEach((n) => mine[n] = 1); skipN.forEach((n) => mine[n] = 1); tg.fill(0); }
  const place = (x, y) => { used.add(x + "," + y); tg.fill(0); for (let j = y - 3; j <= y + 3; j++) for (let i = x - 3; i <= x + 3; i++) { G[oK(i, j)] = 1; if (!oth[oK(i, j)]) T[oK(i, j)] = 1; }
    let g = 0, ty = ""; const ns = []; for (const n of near(x - 3, y - 3, x + 3, y + 3)) { const [, nx, ny] = RESN[n]; let c = 0; for (let j = ny; j < ny + 2; j++) for (let i = nx; i < nx + 2; i++) c += T[oK(i, j)]; if (c >= 3) { mine[n] = 1; g++; cnt[RESN[n][0]]++; ty += RESN[n][0]; ns.push(RESN[n][1] + "," + RESN[n][2]); } }
    add.push([x, y, g, ty, Math.round(home(x, y)), ns]); };
  const nearG = (n) => { const [, nx, ny] = RESN[n]; for (let j = Math.max(0, ny - 14); j <= Math.min(OPT_N - 1, ny + 15); j += 2) for (let i = Math.max(0, nx - 14); i <= Math.min(OPT_N - 1, nx + 15); i += 2) if (G[oK(i, j)]) return true; return false; };   // territory within two banners' reach (7×7 squares: every 2nd tile is enough)
  const cand = new Set(NEARN.filter((n) => !mine[n] && nearG(n)));
  while (add.length < maxAdd) {
    /* only spots that reach a node we don't hold yet can matter: banner centres within 3–4 tiles of the node */
    let best = null, bg = 0, pair = null, pg = 0; const seen = new Set();
    for (const n of cand) { if (mine[n]) { cand.delete(n); continue; } const [, nx, ny] = RESN[n];
      for (let y = ny - 3; y <= ny + 4; y++) for (let x = nx - 3; x <= nx + 4; x++) { const k = x + "," + y; if (seen.has(k)) continue; seen.add(k); if (!ok(x, y)) continue;
        if (touch(x, y)) { const g = gain([[x, y]]); if (g[1] >= 1 && g[0] > bg) { bg = g[0]; best = [[x, y]]; } }
        else if (add.length + 2 <= maxAdd) { const g1 = gain([[x, y]]); if (g1[1] < 1) continue;   // one linking banner in between
          let c = null; for (let dy = -7; dy <= 7 && !c; dy++) for (let dx = -7; dx <= 7; dx++) { if (!dx && !dy) continue; const cx = x + dx, cy = y + dy; if (ok(cx, cy) && touch(cx, cy)) { c = [cx, cy]; break; } }
          if (c) { const g = gain([c, [x, y]]); if (g[1] >= 1 && g[0] > pg) { pg = g[0]; pair = [c, [x, y]]; } } } } }
    if (!best && pair) best = pair;
    else if (pair && pg / 2 > bg) best = pair;   // two banners that bring more per banner than the best single one
    if (!best) break;
    for (const [x, y] of best) { place(x, y); for (const n of near(x - 20, y - 20, x + 20, y + 20)) cand.add(n); }
  }
  /* 2b) swaps (Sherry 2026-11-13: "if one could come down and go up somewhere else for another kind, fine"): a banner whose only job is holding
     nodes of a kind we have plenty of, taken down and rebuilt on one of the extra spots above — same number of banners, kinds closer to what we use. */
  const leftNear = { b: 0, w: 0, q: 0, i: 0 }; if (!sub || RS) for (let n = 0; n < RESN.length; n++) { const [t, x, y] = RESN[n]; if (mine[n] || home(x, y) > (optFar || 80)) continue; let o = 0; for (let j = y; j < y + 2; j++) for (let i = x; i < x + 2; i++) if (oth[oK(i, j)]) o++; if (o < 2) leftNear[t]++; }   // nodes within the limit we still don't hold (after the extras), not inside someone else's territory
  const swaps = [];
  if (!sub && (optBal || optPri) && add.length) { const tm = byType(base.nodes), w0 = {}, reW = () => { const tot = tm.b + tm.w + tm.q + tm.i + 4; for (const t of "bwqi") w0[t] = Math.max(.35, Math.min(3, Math.pow((USE[t] / 100) / ((tm[t] + 1) / tot), 2))) * (optPri === t ? 4 : 1); }; reW();   // weights follow the kinds as the swaps go
    const opS = base.op.join(""), R = [];
    for (let i = 0; i < bl.length; i++) { if (!base.link[i]) continue; const e = evalSet(bl.filter((b, j) => j !== i));
      if (e.city === base.city && e.trap === base.trap && e.op.join("") === opS && (now ? e.nc === base.nc && e.lone === base.lone : e.nl === base.nl - 1) && e.nodes.length < base.nodes.length) {
        const keep = new Set(e.nodes), lost = base.nodes.filter((n) => !keep.has(n)); R.push({ b: bl[i], lost, ty: lost.map((n) => RESN[n][0]).join(""), w: lost.reduce((x, n) => x + w0[RESN[n][0]], 0) }); } }
    R.sort((x, y) => x.w - y.w); let cur = bl.slice(), j = 0;
    for (const r of R) { if (swaps.length >= 10 || j >= add.length) break; const a = add[j]; if (!a[2]) break;   // a linking banner: stop there
      if (a[2] < r.lost.length) continue; if ([...(a[3] || "")].reduce((x, t) => x + w0[t], 0) - [...r.ty].reduce((x, t) => x + w0[t], 0) < .3) continue;   // not worth it (any more)
      const withAdd = cur.concat(add.slice(0, j + 1).map((q) => [q[0], q[1], "", 1])), e1 = evalSet(withAdd), s1 = [e1.city, e1.trap, e1.op.join(""), e1.nc, e1.lone, e1.nl, e1.nodes.length];
      const e2 = evalSet(withAdd.filter((q) => q !== r.b));
      if (e2.city !== s1[0] || e2.trap !== s1[1] || e2.op.join("") !== s1[2] || (now ? e2.nc !== s1[3] || e2.lone !== s1[4] : e2.nl !== s1[5] - 1) || e2.nodes.length < s1[6] - r.lost.length) continue;
      swaps.push({ from: r.b, lostT: r.ty, to: [a[0], a[1]], gainT: a[3] || "", n: j + 1 }); cur = cur.filter((q) => q !== r.b); j++; for (const t of r.ty) tm[t]--; for (const t of a[3] || "") tm[t]++; reW(); } }
  /* 3) far lines (Sherry 2026-11-13): a run of banners that hangs off the rest by one link, reaches far from home, and holds no city, Bear Trap,
     Outpost of ours or Fortress / Sanctuary zone — e.g. the road to an Outpost we gave up. What it holds vs what the same banners would bring near home. */
  const lines = [];
  if (now && !sub) { const sq0 = bl0.map(bSq), all = hqs.concat(sq0), H = hqs.length, n = all.length, adj = all.map(() => []);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const A = all[i], B = all[j]; if (B[0] <= A[2] + 3 && A[0] - 3 <= B[2] && B[1] <= A[3] + 3 && A[1] - 3 <= B[3]) { adj[i].push(j); adj[j].push(i); } }   // links, 2 tiles of slack for estimated positions
    const reach = (skip) => { const v = new Uint8Array(n), st = []; for (let h = 0; h < H; h++) { v[h] = 1; st.push(h); } while (st.length) { const a = st.pop(); for (const j of adj[a]) if (!v[j] && j !== skip) { v[j] = 1; st.push(j); } } return v; };
    const comps = (set) => { const out = [], seen = new Set(); for (const i of set) { if (seen.has(i)) continue; const c = [i], st = [i]; seen.add(i); while (st.length) { const a = st.pop(); for (const j of adj[a]) if (set.has(j) && !seen.has(j)) { seen.add(j); c.push(j); st.push(j); } } out.push(c); } return out; };
    const v0 = reach(-1), off0 = new Set(); for (let i = H; i < n; i++) if (!v0[i]) off0.add(i);
    let cands = comps(off0);   // groups our list can't link to an HQ at all
    for (let a = H; a < n; a++) { if (!v0[a]) continue; const v = reach(a), cut1 = new Set(); for (let i = H; i < n; i++) if (i !== a && v0[i] && !v[i]) cut1.add(i); if (cut1.size >= 3) cands = cands.concat(comps(cut1)); }
    cands = cands.filter((c) => c.length >= 3).sort((a, b) => b.length - a.length);
    const took = [];   // an Outpost our territory touches is ours whether we have taken it yet or not (Sherry 2026-11-13) — a line that touches one is never listed
    for (const c of cands) { if (took.length >= 3) break; const set = new Set(c); if (took.some((t) => c.every((i) => t.has(i)))) continue;
      const ds = c.map((i) => [home(bl0[i - H][0], bl0[i - H][1]), i]).sort((a, b) => a[0] - b[0]), lim = optFar || 80;
      if (ds[0][0] < lim / 2 || ds[ds.length - 1][0] < lim * 1.5) continue;   // far = it starts well away from home and ends beyond where we would build (2026-11-13: a line right next to the HQ was listed)
      if (add.some((a) => c.some((i) => sqTouch(bSq(a), sq0[i - H])))) continue;   // an extra banner above hangs on it: it is in use, not a line to give up
      const e = evalSet(bl0.filter((b, i) => !set.has(i + H)));
      if (e.city !== base0.city || e.trap !== base0.trap || ops.some((o, i) => e.op[i] !== base0.op[i])) continue;   // it holds something of ours
      took.push(set); const keep = new Set(e.nodes), lost = base0.nodes.filter((x) => !keep.has(x)), k = Math.min(c.length, 20);
      let r = null; try { r = optCheck(k, true, { drop: new Set(c.map((i) => bl0[i - H][0] + "," + bl0[i - H][1])) }); } catch (err) { r = null; }
      const ga = r ? r.add : [], gt = { b: 0, w: 0, q: 0, i: 0 }; ga.forEach((b) => { for (const t of b[3] || "") gt[t]++; });
      lines.push({ b: c.map((i) => bl0[i - H]), n: c.length, near: [bl0[ds[0][1] - H][0], bl0[ds[0][1] - H][1], Math.round(ds[0][0])], far: [bl0[ds[ds.length - 1][1] - H][0], bl0[ds[ds.length - 1][1] - H][1], Math.round(ds[ds.length - 1][0])],
        lost: lost.length, lostT: byType(lost), gain: ga.reduce((x, b) => x + b[2], 0), gainT: gt, used: ga.length, dMax: ga.reduce((x, b) => Math.max(x, b[4] || 0), 0) }); } }
  if (RS) { const got = []; for (let n = 0; n < RESN.length; n++) if (mine[n] && !skipN.includes(n)) got.push(n);
    return { resh: true, nRm, now: !!now, nAll, skel: bl.length, nodesNow: nodesNow.length, typesNow: byType(nodesNow), nodesSk: base.nodes.length, add, down: waste.filter(([x, y]) => !add.some((a) => a[0] === x && a[1] === y)), addStay: add.map((a) => exist.has(a[0] + "," + a[1])), gone: waste,
      nodesEnd: got.length, typesEnd: byType(got), skipped: skipN.length, leftNear, far: optFar, bal: optBal }; }
  return { now: !!now, overlap, nRm, skipped: skipN.length, leftNear, far: optFar, lines, swaps, nP, city0, cityAll, n0: (PL.b || []).length + stand.length, nS: stand.length, waste, cut, add, moves, bal: optBal, nodes0, types0, typesM: byType(base.nodes), nodesM: base.nodes.length, opT: base.op.reduce((a, b, i) => a + (ops[i].big ? 0 : b), 0),
    oMiss: ops.filter((o, i) => !o.big && !base.op[i] && (o.st === "held" || o.st === "vuln" || o.st === "conflict")).map((o) => `${o.n} X:${o.x} Y:${o.y}`) };
}
function optCard(now) {
  if (now ? !(window.KM_SHARED && (D || (KM_SHARED.who && KM_SHARED.who() === "f"))) : !(MV && MV.plan)) return ""; if (!RESN.length) return "";
  const ed = now ? OFFICER.can("plan", "edit") : MED(), o = now ? OPTN : OPT, xy = (b) => `X:${b[0]} Y:${b[1]}`, P = now ? "kn" : "mv";
  let h = `<div class="card" id="${P}_opt" style="margin-top:${now ? 14 : 12}px"><h3 style="margin:0 0 6px">${esc(ot(now ? "hN" : "h"))}${now && window.KM_SHARED.whoName ? " · " + esc(KM_SHARED.whoName()) : ""}</h3><p class="muted" style="font-size:12.5px;margin:0 0 8px">${esc(ot(now ? "pN" : "p"))}</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><label style="font-size:13px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap">${esc(ot("max"))} <input class="inp" id="${P}_omax" type="number" min="0" max="80" value="${optMax}" style="width:70px"></label><button type="button" class="btn primary" id="${P}_orun">${esc(ot("run"))}</button>${now ? `<button type="button" class="btn" id="kn_oresh">${esc(ot("rsBtn"))}</button>` : ""}</div>
    <label style="font-size:13px;display:flex;align-items:center;gap:6px;margin-top:8px"><input type="checkbox" id="${P}_obal"${optBal ? " checked" : ""}> ${esc(ot("bal"))}</label>
    <label style="font-size:13px;display:flex;align-items:center;gap:6px;margin-top:8px"><input type="checkbox" id="${P}_ostr"${optStrict ? " checked" : ""}> ${esc(ot("str"))}</label>
    <label style="font-size:13px;display:flex;align-items:center;gap:6px;margin-top:8px">${esc(ot("priL"))} <select class="inp" id="${P}_opri" style="height:36px">${[["", ot("priA")], ["b", "🍞"], ["w", "🪵"], ["q", "🪨"], ["i", "⛏️"]].map(([v, t]) => `<option value="${v}"${optPri === v ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
    <label style="font-size:13px;display:inline-flex;align-items:center;gap:6px;margin-top:8px;white-space:nowrap">${esc(ot("farL"))} <input class="inp" id="${P}_ofar" type="number" min="0" max="900" value="${optFar}" style="width:70px;height:36px;box-sizing:border-box"></label>`;
  if (o) { const keep = o.n0 - o.waste.length - o.cut.length;
    h += `<div class="mm-rs" style="margin-top:10px">${esc(ot(now ? "nowN" : "now").replace("{b}", o.n0).replace("{p}", now ? o.nP : o.n0 - o.nS).replace("{s}", o.nS).replace("{r}", o.nodes0).replace("{o}", o.opT))}</div>`;
    if (o.nRm) h += `<div class="mm-rs" style="margin-top:6px">${esc(ot("rmN").replace("{n}", o.nRm))}</div>`;
    { const t = o.types0, tot = Math.max(1, t.b + t.w + t.q + t.i), pc = (k) => Math.round(t[k] / tot * 100);
      h += `<div class="mm-rs" style="margin-top:6px">🍞 ${t.b} (${pc("b")}%) · 🪵 ${t.w} (${pc("w")}%) · 🪨 ${t.q} (${pc("q")}%) · ⛏️ ${t.i} (${pc("i")}%)<br><span class="muted">${esc(ot("useL"))} 🍞 ${USE.b}% · 🪵 ${USE.w}% · 🪨 ${USE.q}% · ⛏️ ${USE.i}%</span></div>`; }
    const wP = o.waste.filter((b) => !b[3]), wS = o.waste.filter((b) => b[3]), chips = (l) => `<div>${l.map((b) => `<span class="mm-chip">${b[2] ? `<b>${esc(b[2])}</b> ` : ""}${b[0]},${b[1]}</span>`).join(" ")}</div>`;
    if (o.cut.length) h += `<div class="mm-rs" style="background:#c0473a22">${esc(ot(now ? "cutN" : "cut").replace("{n}", o.cut.length).replace("{l}", o.cut.map(xy).join(" · ")))}</div>`;
    if (o.oMiss.length) h += `<div class="mm-rs" style="background:#c0473a22">${esc(ot(now ? "oMissN" : "oMiss").replace("{l}", o.oMiss.join(" · ")))}</div>`;
    h += o.waste.length ? `<p class="muted" style="font-size:12.5px;margin:10px 0 0">${esc(ot("wP"))}</p>`
      + (wP.length ? `<h4 style="margin:10px 0 4px">${esc(ot("wH").replace("{n}", wP.length))}</h4>${chips(wP)}${ed ? `<button type="button" class="btn small" id="mv_owdo" style="margin-top:6px">${esc(ot("wDo"))}</button>` : ""}` : "")
      + (wS.length ? `<h4 style="margin:10px 0 4px">${esc(ot(now ? "wNH" : "wSH").replace("{n}", wS.length))}</h4>${chips(wS)}${now && ed ? `<button type="button" class="btn small" id="kn_owrm" style="margin-top:6px">${esc(ot("rmAll"))}</button>` : ""}<p class="muted" style="font-size:12.5px;margin:4px 0 0">${esc(ot("wSP"))}${now && wS.some((b) => b[2]) ? " " + esc(ot("wPl")) : ""}</p>` : "")
      : `<div class="mm-rs" style="margin-top:8px">${esc(ot("wNone"))}</div>`;
    const ty4 = (t) => `🍞 ${t.b} · 🪵 ${t.w} · 🪨 ${t.q} · ⛏️ ${t.i}`;
    if ((o.lines || []).length) h += `<h4 style="margin:14px 0 4px">${esc(ot("lnH").replace("{n}", o.lines.length))}</h4><p class="muted" style="font-size:12.5px;margin:0 0 6px">${esc(ot("lnP"))}</p>`
      + o.lines.map((l) => `<div class="mm-rs" style="margin-top:6px"><b>X:${l.near[0]} Y:${l.near[1]} → X:${l.far[0]} Y:${l.far[1]}</b> · ${esc(ot("lnA").replace("{n}", l.n).replace("{a}", l.near[2]).replace("{b}", l.far[2]))}<br>${esc(ot("lnB").replace("{r}", l.lost))} <span class="muted">(${ty4(l.lostT)})</span><br>${esc(ot("lnC").replace("{k}", l.used).replace("{r}", l.gain).replace("{d}", l.dMax))} <span class="muted">(${ty4(l.gainT)})</span></div>`).join("");
    if (o.moves.length) { const mc = ot("mCols"), mp = o.moves.filter((m) => !m[6]).length;
      h += `<h4 style="margin:14px 0 4px">${esc(ot("mH").replace("{n}", o.moves.length).replace("{r}", o.nodesM - o.nodes0))}</h4><p class="muted" style="font-size:12.5px;margin:0 0 6px">${esc(ot("mP"))}</p>
        <div class="bp-tw"><table class="mm-ot"><thead><tr>${mc.map((c) => `<th>${esc(c)}</th>`).join("")}<th></th></tr></thead><tbody>${o.moves.map((m) => `<tr><td>${m[5] ? `<b>${esc(m[5])}</b> ` : ""}${m[0]},${m[1]}</td><td>${m[2]},${m[3]}</td><td>+${m[4]}</td><td>${ed ? `<button type="button" class="btn small opt-xm" data-i="${o.moves.indexOf(m)}" title="${esc(ot("skT"))}" style="padding:2px 8px">✕</button>` : ""}</td></tr>`).join("")}</tbody></table></div>
        ${!now && ed && mp ? `<button type="button" class="btn small" id="mv_omdo" style="margin-top:6px">${esc(ot("mDo"))}</button>` : ""}`; }
    if ((o.overlap || []).length) h += `<details style="margin-top:12px"><summary><b>${esc(ot("ovH").replace("{n}", o.overlap.length))}</b></summary><p class="muted" style="font-size:12.5px;margin:6px 0">${esc(ot("ovP"))}</p><div>${o.overlap.map((b) => `<span class="mm-chip">${b[3] ? `<b>${esc(b[3])}</b> ` : ""}${b[0]},${b[1]} · ${b[2]}%</span>`).join(" ")}</div></details>`;
    h += `<h4 style="margin:14px 0 4px">${esc(ot("aH"))}</h4>`;
    if (ed) h += `<p class="muted" style="font-size:12.5px;margin:0 0 6px">${esc(ot("skT"))}${o.skipped ? ` <b>${esc(ot("skN").replace("{n}", o.skipped))}</b> <button type="button" class="btn small opt-xr" style="padding:2px 8px">${esc(ot("skR"))}</button>` : ""}</p>`;
    if (o.bal && o.leftNear) h += `<div class="mm-rs" style="margin:0 0 6px">${esc(ot("leftL").replace("{d}", o.far || 80))} 🍞 ${o.leftNear.b} · 🪵 ${o.leftNear.w} · 🪨 ${o.leftNear.q} · ⛏️ ${o.leftNear.i}</div>`;
    if (!o.add.length) h += `<div class="muted" style="font-size:13px">${esc(ot("aNone"))}</div>`;
    else { let cum = 0; const IC = { b: "🍞", w: "🪵", q: "🪨", i: "⛏️" }, tc = { ...o.typesM };
      const rows = o.add.map((b, i) => { cum += b[2]; for (const t of b[3] || "") tc[t]++; return [i + 1, b[0] + "," + b[1], b[2], o.nodesM + cum, keep + i + 1, cum, [...(b[3] || "")].map((t) => IC[t]).join(""), `🍞 ${tc.b} · 🪵 ${tc.w} · 🪨 ${tc.q} · ⛏️ ${tc.i}`, b[4]]; });
      const marks = rows.filter((r, i) => r[2] > 0 && (i === rows.length - 1 || [3, 5, 8, 12, 16, 20, 30, 40, 60, 80].includes(r[0])));
      h += `<p class="muted" style="font-size:12.5px;margin:0 0 6px">${esc(ot("aP"))}</p><div><b>${esc(ot("opt"))}</b><ul style="margin:4px 0 8px;padding-inline-start:20px">${marks.map((r) => `<li>${esc(ot("optRow").replace("{k}", r[0]).replace("{n}", r[5]).replace("{t}", r[3]))} <span class="muted">(${r[7]})</span></li>`).join("")}</ul></div>
        <div class="bp-tw"><table class="mm-ot"><thead><tr>${ot("cols").concat(ot("colD")).map((c) => `<th>${esc(c)}</th>`).join("")}<th></th></tr></thead><tbody>${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2] ? "+" + r[2] + " " + r[6] : "·"}</td><td>${r[3]}</td><td>${r[4]}</td><td>${r[8] ?? ""}</td><td>${ed && r[2] ? `<button type="button" class="btn small opt-x" data-i="${r[0] - 1}" title="${esc(ot("skT"))}" style="padding:2px 8px">✕</button>` : ""}</td></tr>`).join("")}</tbody></table></div>
        ${ed ? `<div class="row" style="gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap"><span>${esc(ot("aDo"))}</span><input class="inp" id="${P}_ok" type="number" min="1" max="${o.add.length}" value="${o.add.length}" style="width:64px"><span>${esc(ot(now ? "aDo2N" : "aDo2"))}</span><button type="button" class="btn small primary" id="${P}_oado">OK</button></div>` : ""}`;
      if ((o.swaps || []).length) { const ic = (t) => [...t].map((k) => IC[k]).join("");
        h += `<h4 style="margin:14px 0 4px">${esc(ot("swH").replace("{n}", o.swaps.length))}</h4><p class="muted" style="font-size:12.5px;margin:0 0 6px">${esc(ot("swP"))}</p>
          <div class="bp-tw"><table class="mm-ot"><thead><tr>${ot("swC").map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${o.swaps.map((w) => `<tr><td>${w.from[2] ? `<b>${esc(w.from[2])}</b> ` : ""}${w.from[0]},${w.from[1]}</td><td>−${ic(w.lostT)}</td><td>#${w.n} · ${w.to[0]},${w.to[1]}</td><td>+${ic(w.gainT)}</td></tr>`).join("")}</tbody></table></div>`; }
      if (now) h += `<p class="muted" style="font-size:12.5px;margin:8px 0 0">${esc(ot("lgN"))}</p>`; }
  }
  return h + `</div>`;
}
function optSkipBind(id, get, rerun) {
  const c = $(id); if (!c) return;
  c.querySelectorAll(".opt-x").forEach((b) => b.onclick = () => { const o = get(), a = o && o.add[+b.dataset.i]; if (!a) return; (a[5] || []).forEach((k) => optSkip.add(k)); optSkipSave(); rerun(); });
  c.querySelectorAll(".opt-xm").forEach((b) => b.onclick = () => { const o = get(), m = o && o.moves && o.moves[+b.dataset.i]; if (!m) return; (m[7] || []).forEach((k) => optSkip.add(k)); optSkipSave(); rerun(); });
  c.querySelectorAll(".opt-xr").forEach((b) => b.onclick = () => { optSkip.clear(); optSkipSave(); rerun(); });
}
function bindOpt() {
  const r = $("mv_orun"); if (!r) return;
  r.onclick = () => { optMax = Math.max(0, Math.min(80, +$("mv_omax").value || 0)); optBal = !!($("mv_obal") || {}).checked; optFar = Math.max(0, +($("mv_ofar") || {}).value || 0); optPri = ($("mv_opri") || {}).value || ""; optStrict = !!($("mv_ostr") || {}).checked; r.disabled = true; r.textContent = ot("busy");
    setTimeout(() => { try { OPT = optCheck(optMax); } catch (e) { OPT = null; } render(); renderMove(); const c = $("mv_opt"); if (c) c.scrollIntoView({ block: "nearest" }); }, 30); };
  optSkipBind("mv_opt", () => OPT, () => r.click());
  if ($("mv_owdo")) $("mv_owdo").onclick = () => { if (!MED() || !OPT) return; const out = new Set(OPT.waste.filter((b) => !b[3]).map(([x, y]) => x + "," + y));
    MV.plan.b = (MV.plan.b || []).filter(([x, y]) => !out.has(x + "," + y)); OPT = null; mvMsg = ot("done"); render(); renderMove(); mapSync(); };
  if ($("mv_omdo")) $("mv_omdo").onclick = () => { if (!MED() || !OPT) return; const to = new Map(OPT.moves.filter((m) => !m[6]).map((m) => [m[0] + "," + m[1], m]));
    MV.plan.b = (MV.plan.b || []).map((b) => { const m = to.get(b[0] + "," + b[1]); return m ? [m[2], m[3]].concat(b.slice(2)) : b; }); OPT = null; mvMsg = ot("done"); render(); renderMove(); mapSync(); };
  if ($("mv_oado")) $("mv_oado").onclick = () => { if (!MED() || !OPT) return; const k = Math.max(1, Math.min(OPT.add.length, +$("mv_ok").value || 0));
    MV.plan.b = (MV.plan.b || []).concat(OPT.add.slice(0, k).map(([x, y]) => [x, y])); OPT = null; mvMsg = ot("done"); render(); renderMove(); mapSync(); };
}
/* 🌾 the same check on the whole 🗺️ Map, for the kingdom as it stands now (Sherry 2026-11-12): our HQs + every standing banner,
   members' cities and Bear Traps where they are today; suggestions go into the 🚩 banner planner */
let OPTN = null, OPTR = null;
/* 🔄 the big reshuffle (Sherry 2026-11-13): keep only what holds cities, Bear Traps, Outposts and their links; lay every other banner out again
   for the most resource nodes in the ratio we use, close to home. A plan to adjust by hand (✕ a node, run again), not something to apply blindly. */
function reshCard() {
  const o = OPTR; if (!o) return ""; const ed = OFFICER.can("plan", "edit"), IC = { b: "🍞", w: "🪵", q: "🪨", i: "⛏️" };
  const ty = (t) => { const tot = Math.max(1, t.b + t.w + t.q + t.i), pc = (k) => Math.round(t[k] / tot * 100); return `🍞 ${t.b} (${pc("b")}%) · 🪵 ${t.w} (${pc("w")}%) · 🪨 ${t.q} (${pc("q")}%) · ⛏️ ${t.i} (${pc("i")}%)`; };
  let cum = o.nodesSk; const rows = o.add.map((a, i) => { cum += a[2]; return { i, n: o.skel + i + 1, x: a[0], y: a[1], g: a[2], t: a[3] || "", d: a[4], cum, stay: o.addStay[i] }; });
  const same = rows.find((r) => r.cum >= o.nodesNow), atNow = rows.filter((r) => r.n <= o.nAll).pop(), last = rows[rows.length - 1];
  const li = [];
  if (same) li.push(ot("rsSame").replace("{r}", o.nodesNow).replace("{k}", same.n).replace("{d}", o.nAll - same.n));
  if (atNow) li.push(ot("rsNow").replace("{k}", atNow.n).replace("{r}", atNow.cum).replace("{d}", atNow.cum - o.nodesNow));
  if (last && last !== atNow) li.push(ot("rsAll").replace("{k}", last.n).replace("{r}", last.cum));
  const newN = rows.filter((r) => !r.stay).length;
  return `<div class="card" id="kn_resh" style="margin-top:12px"><h3 style="margin:0 0 6px">${esc(ot("rsH"))}</h3><p class="muted" style="font-size:12.5px;margin:0 0 8px">${esc(ot("rsP").replace("{s}", o.skel).replace("{f}", o.gone.length))}</p>
    ${o.nRm ? `<div class="mm-rs" style="margin-bottom:6px">${esc(ot("rmN").replace("{n}", o.nRm))}</div>` : ""}<div class="mm-rs">${esc(ot("rsA").replace("{n}", o.nAll).replace("{r}", o.nodesNow))}<br><span class="muted">${ty(o.typesNow)}</span></div>
    <div class="mm-rs" style="margin-top:6px">${esc(ot("rsB").replace("{n}", last ? last.n : o.skel).replace("{r}", o.nodesEnd))}<br><span class="muted">${ty(o.typesEnd)}</span><br><span class="muted">${esc(ot("useL"))} 🍞 ${USE.b}% · 🪵 ${USE.w}% · 🪨 ${USE.q}% · ⛏️ ${USE.i}%</span></div>
    ${li.length ? `<ul style="margin:8px 0;padding-inline-start:20px">${li.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    <details style="margin-top:8px"><summary><b>${esc(ot("rsDown").replace("{n}", o.down.length))}</b></summary><div style="margin-top:6px">${o.down.map((b) => `<span class="mm-chip">${b[2] ? `<b>${esc(b[2])}</b> ` : ""}${b[0]},${b[1]}</span>`).join(" ")}</div>${ed && o.down.length ? `<button type="button" class="btn small" id="kn_rrm" style="margin-top:6px">${esc(ot("rmAll"))}</button>` : ""}</details>
    <h4 style="margin:12px 0 4px">${esc(ot("rsUp").replace("{n}", newN).replace("{s}", rows.length - newN))}</h4><p class="muted" style="font-size:12.5px;margin:0 0 6px">${esc(ot("rsUpP"))}${ed ? " " + esc(ot("skT")) : ""}${o.skipped ? ` <b>${esc(ot("skN").replace("{n}", o.skipped))}</b> <button type="button" class="btn small opt-xr" style="padding:2px 8px">${esc(ot("skR"))}</button>` : ""}</p>
    <div class="bp-tw" style="max-height:420px;overflow:auto"><table class="mm-ot"><thead><tr>${ot("rsC").map((c) => `<th>${esc(c)}</th>`).join("")}<th></th></tr></thead><tbody>${rows.map((r) => `<tr${r.n === o.nAll ? ' style="outline:2px solid var(--accent, #d88a3a)"' : ""}><td>${r.stay ? "✓" : r.i + 1}</td><td>${r.x},${r.y}</td><td>${r.g ? "+" + r.g + " " + [...r.t].map((k) => IC[k]).join("") : "·"}</td><td>${r.cum}</td><td>${r.n}</td><td>${r.d ?? ""}</td><td>${ed && r.g ? `<button type="button" class="btn small opt-x" data-i="${r.i}" style="padding:2px 8px">✕</button>` : ""}</td></tr>`).join("")}</tbody></table></div>
    ${ed && newN ? `<div class="row" style="gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap"><span>${esc(ot("rsDo"))}</span><input class="inp" id="kn_rk" type="number" min="${o.skel + 1}" max="${last.n}" value="${Math.min(last.n, Math.max(o.nAll, o.skel + 1))}" style="width:76px;height:36px;box-sizing:border-box"><span>${esc(ot("rsDo2"))}</span><button type="button" class="btn small primary" id="kn_rdo" style="height:36px">OK</button></div>` : ""}
    <p class="muted" style="font-size:12.5px;margin:8px 0 0">${esc(ot("rsLg"))}</p></div>`;
}
/* the kingdom-now check runs for the alliance picked on 🚩 Territory: NXS, or nxs (its own HQ, banners, cities, Bear Traps; NXS then counts as another alliance) */
function optNowRun(sub) { const KS = window.KM_SHARED; if (KS) KS.ctx = KS.who ? KS.who() : "m"; try { return optCheck(optMax, true, sub); } finally { if (KS) KS.ctx = "m"; } }
function renderOptNow() {
  const el = $("km_opt"); if (!el) return; el.innerHTML = optCard(true) + reshCard();
  const KS = window.KM_SHARED; if (KS && KS.optDraw) KS.optDraw(OPTR ? { waste: OPTR.down, add: OPTR.add.map((a, i) => OPTR.addStay[i] ? null : [a[0], a[1], 0, 0, 0, 0, i + 1]).filter(Boolean) } : OPTN);
  const rb = $("kn_oresh"); if (rb) rb.onclick = () => { optMax = Math.max(0, Math.min(80, +$("kn_omax").value || 0)); optBal = !!($("kn_obal") || {}).checked; optFar = Math.max(0, +($("kn_ofar") || {}).value || 0); optPri = ($("kn_opri") || {}).value || ""; optStrict = !!($("kn_ostr") || {}).checked; rb.disabled = true; rb.textContent = ot("busy");
    setTimeout(() => { try { OPTR = optNowRun({ resh: true }); OPTN = null; } catch (e) { OPTR = null; } renderOptNow(); const c = $("kn_resh"); if (c) c.scrollIntoView({ block: "start" }); }, 30); };
  if ($("kn_owrm")) $("kn_owrm").onclick = () => { if (!OPTN || !KS.markRemove) return; const n = KS.markRemove(OPTN.waste.filter((b) => b[2] !== "🚩").map(([x, y]) => [x, y])); $("kn_owrm").textContent = ot("rmDone").replace("{n}", n); };
  if ($("kn_rrm")) $("kn_rrm").onclick = () => { if (!OPTR || !KS.markRemove) return; const n = KS.markRemove(OPTR.down.filter((b) => b[2] !== "🚩").map(([x, y]) => [x, y])); $("kn_rrm").textContent = ot("rmDone").replace("{n}", n); };
  optSkipBind("kn_resh", () => OPTR, () => rb && rb.click());
  if ($("kn_rdo")) $("kn_rdo").onclick = () => { if (!OFFICER.can("plan", "edit") || !OPTR || !KS.addPlanned) return; const k = Math.max(0, (+$("kn_rk").value || 0) - OPTR.skel);
    KS.addPlanned(OPTR.add.slice(0, k).filter((a, i) => !OPTR.addStay[i]).map(([x, y]) => [x, y])); $("kn_rdo").textContent = "✓"; };
  const r = $("kn_orun"); if (!r) return;
  r.onclick = () => { optMax = Math.max(0, Math.min(80, +$("kn_omax").value || 0)); optBal = !!($("kn_obal") || {}).checked; optFar = Math.max(0, +($("kn_ofar") || {}).value || 0); optPri = ($("kn_opri") || {}).value || ""; optStrict = !!($("kn_ostr") || {}).checked; r.disabled = true; r.textContent = ot("busy");
    setTimeout(() => { try { OPTN = optNowRun(); OPTR = null; } catch (e) { OPTN = null; } renderOptNow(); }, 30); };
  optSkipBind("kn_opt", () => OPTN, () => r.click());
  if ($("kn_oado")) $("kn_oado").onclick = () => { if (!OFFICER.can("plan", "edit") || !OPTN || !KS.addPlanned) return; const k = Math.max(1, Math.min(OPTN.add.length, +$("kn_ok").value || 0));
    KS.addPlanned(OPTN.add.slice(0, k).map(([x, y]) => [x, y])); OPTN.add = OPTN.add.slice(k); renderOptNow(); };
}
const VIEW = {};
/* 🔍 zoom the map (Sherry 2026-11-05): － / ＋ buttons, Ctrl / ⌘ + mouse wheel, two-finger pinch on a phone; stays centred where you look */
let ZOOM = (() => { try { return Math.min(3, Math.max(0.4, +localStorage.getItem("nxs-mm-zoom") || 1)); } catch (e) { return 1; } })();
function zoomTo(box, z) {
  z = Math.min(3, Math.max(0.4, z)); const svg = box.querySelector("svg"); if (!svg || !box._w0) { ZOOM = z; return; }
  const fx = (box.scrollLeft + box.clientWidth / 2) / (box.scrollWidth || 1), fy = (box.scrollTop + box.clientHeight / 2) / (box.scrollHeight || 1);
  ZOOM = z; try { localStorage.setItem("nxs-mm-zoom", String(z)); } catch (e) {}
  svg.setAttribute("width", Math.round(box._w0 * z));
  box.scrollLeft = fx * box.scrollWidth - box.clientWidth / 2; box.scrollTop = fy * box.scrollHeight - box.clientHeight / 2;
  const r = $("mm_jump") && $("mm_jump").querySelector('[data-z="0"]'); if (r) r.textContent = Math.round(z * 100) + "%";
  placeTip(box);
}
function zoomBind(box) {
  if (box._zb) return; box._zb = 1;
  box.addEventListener("wheel", (e) => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); zoomTo(box, ZOOM * (e.deltaY < 0 ? 1.1 : 0.9)); }, { passive: false });
  let p0 = null;
  box.addEventListener("touchstart", (e) => { if (e.touches.length === 2) p0 = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), z: ZOOM }; }, { passive: true });
  box.addEventListener("touchmove", (e) => { if (!p0 || e.touches.length !== 2) return; e.preventDefault(); const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); zoomTo(box, p0.z * d / p0.d); }, { passive: false });
  box.addEventListener("touchend", () => { p0 = null; });
}
/* 🧭 opening the page: centre on the NEW HQ when a moving plan has one, else on our HQ now (Sherry, 2026-11-05). The 🐝 tab is drawn
   while still hidden, so the jump waits until the map can be seen (it used to land at the far edge). */
function firstView(box, vk, pv) {
  const go = () => { if (pv) { box.scrollLeft = pv.l; box.scrollTop = pv.t; } else (JUMP.hq || JUMP.now)(); VIEW[vk] = { l: box.scrollLeft, t: box.scrollTop }; };
  if (box.clientWidth) { go(); return; }
  if (!window.ResizeObserver) return;
  const ro = new ResizeObserver(() => { if (!box.isConnected) { ro.disconnect(); return; } if (box.clientWidth) { ro.disconnect(); go(); } });
  ro.observe(box);
}
function dragPan(box) {
  if (box._pan) return; box._pan = 1;
  let d = null, moved = false;
  box.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button !== 0) return; d = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop }; moved = false; });
  box.addEventListener("pointermove", (e) => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    if (!moved) { moved = true; box.classList.add("dragging"); try { box.setPointerCapture(e.pointerId); } catch (x) {} }
    box.scrollLeft = d.l - dx; box.scrollTop = d.t - dy; e.preventDefault(); });
  const end = (e) => { if (!d) return; d = null; box.classList.remove("dragging"); try { box.releasePointerCapture(e.pointerId); } catch (x) {} };
  box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
  box.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
}
/* 🧭 put a member on a planned spot: their old spot (if any) becomes free; an empty name empties the spot */
function assign(i, name) {
  const c = MV.plan && MV.plan.c, r = c && c[i]; if (!r) return;
  if (name) c.forEach((q) => { if (norm(q[0]) === norm(name)) q[0] = ""; });
  r[0] = name || ""; NOWAT = null; mvMsg = (name ? t("asDone").replace("{n}", name).replace("{x}", r[1]).replace("{y}", r[2]) + " · " : "") + t("unsaved");
  // jump to the next empty spot close by, so a row of spots can be filled one tap after another
  if (name) { const fr = c.map((q, j) => [j, q]).filter(([, q]) => !q[0]).sort((a, b) => Math.hypot(a[1][1] - r[1], a[1][2] - r[2]) - Math.hypot(b[1][1] - r[1], b[1][2] - r[2]))[0]; SPOT = fr ? fr[0] : null; }
  render(); renderMove();
}
/* legend under the map (only with a plan) */
function legend() {
  if (!(MV && MV.plan)) return "";
  return btMisHtml() + rsSummary() + legend0();
}
function legend0() {
  const sw = (c, txt, dash) => `<span class="mm-lg"><i style="background:${c};${dash ? "border:1.5px dashed #fff;" : ""}"></i>${esc(txt)}</span>`;
  return (MED() ? `<div class="muted" style="font-size:12.5px;margin:4px 0">${esc(t("asTip"))}</div><div class="muted" id="mv_sptip" style="font-size:12.5px;margin:4px 0">🎯 ${esc(t("spTip"))}</div><div class="mv-auto" style="font-size:12.5px;margin:4px 0;padding:6px 10px;border-radius:10px;background:var(--panel-2)">${esc(t("asAuto"))}</div>` : "") + `<div class="mm-legend">${sw("#9ec3f0", t("lgNow"))}${sw("#ffffff33", t("lgSpot"), 1)}${sw("#8fd19e", t("lgThere"))}${sw(MISC, t("lgMis"))}${sw(TAGC.R, t("lgRoad"))}${sw(TAGC.P, t("lgEarly"))}${sw(TAGC.S1, t("lgS1"))}${sw(TAGC.S2, t("lgS2"))}${sw("#0b3d91", t("lgBuilt"))}${ownAtF() ? sw(WHO === "f" ? "#3fae5a88" : "#2b6cc488", t("lgOwn")) : ""}${sw("#8e6bbf88", t("lgHq"), 1)}<span class="mm-lg"><b style="color:#ff6b6b">✖</b> ${esc(t("lgKill"))}</span></div>`;
}
/* a city drawn over a planned spot: the tap shows who was PLANNED there (Sherry, 2026-11-11 — that is what you change);
   "👤 Edit …" under it opens the person sitting there */
function tapCity(i) {
  const pc = (MV && MV.plan && MV.plan.c) || [], c = D.m[i]; if (!c) return;
  let best = -1, bd = 9;
  pc.forEach(([, x, y], pi) => { const d = Math.abs(x - c[1]) + Math.abs(y - c[2]); if (Math.abs(x - c[1]) <= 1 && Math.abs(y - c[2]) <= 1 && d < bd) { bd = d; best = pi; } });
  if (best < 0) return select(i, false);
  SPOT = best; SEL = null; NOWAT = i; draw(); info();
}
function select(i, scroll) {
  SEL = i; SPOT = null; NOWAT = null; draw(); info();
  if (scroll) { const g = $("mm_map").querySelector(`.mm-c[data-i="${i}"]`), box = $("mm_map"); if (g) { const r = g.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollLeft += r.left - b.left - b.width / 2 + r.width / 2; box.scrollTop += r.top - b.top - b.height / 2; } }
}
/* 🧭 "Not placed yet" names, grouped by 🐻 BT1 / BT2 (Sherry, 2026-11-05) — the same marks as the moving table and 📊 Roster */
function asGroups(left) {
  const idx = rosterIndex(), g = { "": [] };
  for (const q of left) { const m = idx[norm(q)], v = m ? String(BTX().map[String(m.id)] || "") : ""; (g[v] = g[v] || []).push(q); }
  for (const k in g) g[k].sort((a, b) => mcmp(a, b, idx[norm(a)], idx[norm(b)]) || a.localeCompare(b));   // same order as the ↕️ moving table
  const tcOf = (q) => { const m = idx[norm(q)]; return m && m.tc != null && m.tc !== "" ? OFFICER.tcText(m.tc) : ""; };
  const chip = (q, v) => `<button type="button" class="btn small${v ? " bt-" + btK(v) : ""}" data-as="${esc(q)}"><bdi>${esc(q)}</bdi>${tcOf(q) ? ` <small class="muted">${esc(tcOf(q))}</small>` : ""}</button>`;
  const sec = (v, title) => (g[v] || []).length ? `<div class="mm-asg"><b>${esc(title)} (${g[v].length})</b></div>${g[v].map((q) => chip(q, v)).join("")}` : "";
  const marks = Object.keys(g).filter((v) => v).sort((a, b) => a.length - b.length || a.localeCompare(b));
  if (!marks.some((v) => g[v].length)) return g[""].map((q) => chip(q, "")).join("");   // nobody marked yet: one list as before
  return marks.map((v) => sec(v, v.split("").map((k) => t("bt" + k)).join(" + "))).join("") + sec("", t("btNo"));
}
function info(k) {
  const el = $("mm_info"); if (!el) return;
  if (k || SEL != null || SPOT != null) PBSEL = null;
  if (PBSEL != null && MV && MV.plan && (MV.plan.b || [])[PBSEL]) { const b = MV.plan.b[PBSEL], [x, y] = b, key = (p, q) => p + "," + q;
    const fix = (nx, ny) => { const st = MV.st = MV.st || {}; if (st.b) { const j = st.b.indexOf(key(x, y)); if (j >= 0) { if (nx == null) st.b.splice(j, 1); else st.b[j] = key(nx, ny); } } };   // its ✅ built tick follows it
    el.innerHTML = `<b>🚩 ${esc(b[2] || t("banner"))}</b> · <span class="mm-ed">X <input class="inp" id="mm_pbx" type="number" value="${x}"> Y <input class="inp" id="mm_pby" type="number" value="${y}"> <button class="btn small" id="mm_pbok">${esc(t("edit"))}</button> <button class="btn small" id="mm_pbdel">${esc(t("pbDel"))}</button></span><div class="muted" style="font-size:12.5px;margin-top:4px">${esc(t("pbNote"))}</div>`;
    $("mm_pbok").onclick = () => { const nx = +$("mm_pbx").value, ny = +$("mm_pby").value; if (!(nx >= 0 && ny >= 0) || (nx === x && ny === y)) return; fix(nx, ny); b[0] = nx; b[1] = ny; mvMsg = t("unsaved"); render(); renderMove(); mapSync(); };
    $("mm_pbdel").onclick = () => { fix(null); MV.plan.b.splice(PBSEL, 1); PBSEL = null; mvMsg = t("unsaved"); render(); renderMove(); mapSync(); };
    return; }
  PBSEL = null;
  if (k) { const bt = /^bt/.test(k), [x, y] = bt ? D.bt[+k[2]] : G.hq[0];
    el.innerHTML = `<b>${esc(bt ? `${t("bt")} ${+k[2] + 1}` : `[NXS] ${t("hq")}`)}</b> · X:${x} Y:${y}` + (bt && ED() ? ` <span class="mm-ed"><input class="inp" id="mm_bx" type="number" value="${x}"> <input class="inp" id="mm_by" type="number" value="${y}"> <button class="btn small" id="mm_bok">${esc(t("edit"))}</button></span>` : "");
    if ($("mm_bok")) $("mm_bok").onclick = () => { D.bt[+k[2]] = [+$("mm_bx").value, +$("mm_by").value]; msg = t("unsaved"); render(); };
    return; }
  if (SEL == null && SPOT != null && MV.plan && MV.plan.c[SPOT]) {
    const [n, x, y] = MV.plan.c[SPOT], placed = new Set(MV.plan.c.map(([q]) => norm(q)).filter(Boolean));
    const nw = NOWAT != null && D.m[NOWAT] && norm(D.m[NOWAT][0]) !== norm(n) ? D.m[NOWAT][0] : "";
    const nowL = nw ? `<div style="margin-top:4px">${esc(t("psNow").replace("{n}", nw))} <button type="button" class="btn small" id="mm_nowed">${esc(t("psEdit").replace("{n}", nw))}</button></div>` : "";
    const bindNow = () => { if ($("mm_nowed")) $("mm_nowed").onclick = () => select(NOWAT, false); };
    if (!MED()) { el.innerHTML = `<b>${esc(n ? t("psPlan").replace("{n}", n) : t("psFree"))}</b> · X:${x} Y:${y}${nowL}`; bindNow(); return; }
    const left = [...new Set(D.m.map(([q]) => q))].filter((q) => !placed.has(norm(q))).sort((a, b) => a.localeCompare(b));
    el.innerHTML = `<b>${esc(t("asT").replace("{x}", x).replace("{y}", y))}</b> · <b>${esc(n ? t("psPlan").replace("{n}", n) : t("psFree"))}</b>${nowL}
      <div class="mm-ed" style="margin-top:6px"><input class="inp" id="mm_asn" list="mm_asl" value="${esc(n || "")}" placeholder="${esc(t("asName"))}" style="width:160px"><datalist id="mm_asl">${left.map((q) => `<option value="${esc(q)}">`).join("")}</datalist>
      <button class="btn small primary" id="mm_asok">${esc(t("asOk"))}</button>${n ? ` <button class="btn small" id="mm_asclr">${esc(t("asClr"))}</button>` : ""}</div>
      <div class="mm-ed" id="mm_spft" style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span class="muted" style="font-size:12.5px">${esc(t("spTo"))}</span> X <input class="inp" id="mm_spx" type="number" inputmode="numeric" value="${x}" style="width:76px"> Y <input class="inp" id="mm_spy" type="number" inputmode="numeric" value="${y}" style="width:76px"> <button class="btn small" id="mm_spmv">${esc(t("spMove"))}</button> <button class="btn small" id="mm_spdel">${esc(t("spDel"))}</button>
        ${NOWAT != null && D.m[NOWAT] && (D.m[NOWAT][1] !== x || D.m[NOWAT][2] !== y) ? `<button class="btn small primary" id="mm_spsnap" style="flex-basis:100%">${esc(t("spSnap").replace("{n}", D.m[NOWAT][0]).replace("{x}", D.m[NOWAT][1]).replace("{y}", D.m[NOWAT][2]))}</button>` : ""}<span class="msg warn" id="mm_spmsg" style="flex-basis:100%"></span></div>
      ${left.length ? `<div class="muted" style="font-size:12.5px;margin-top:6px">${esc(t("asLeft").replace("{n}", left.length))}</div><div class="mm-asl">${asGroups(left)}</div>` : ""}`;
    { const mv = (nx, ny) => { nx = Math.round(+nx); ny = Math.round(+ny); if (!(nx > 0) || !(ny > 0) || (nx === x && ny === y)) return;
        if (MV.plan.c.some((r, j) => j !== SPOT && r[1] === nx && r[2] === ny)) { $("mm_spmsg").textContent = t("spTaken").replace("{x}", nx).replace("{y}", ny); return; }
        MV.plan.c[SPOT][1] = nx; MV.plan.c[SPOT][2] = ny; mvMsg = t("spMoved").replace("{x}", nx).replace("{y}", ny) + " · " + t("unsaved"); render(); renderMove(); };
      $("mm_spmv").onclick = () => mv($("mm_spx").value, $("mm_spy").value);
      for (const id of ["mm_spx", "mm_spy"]) $(id).onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); mv($("mm_spx").value, $("mm_spy").value); } };
      if ($("mm_spsnap")) $("mm_spsnap").onclick = () => mv(D.m[NOWAT][1], D.m[NOWAT][2]);
      $("mm_spdel").onclick = () => { MV.plan.c.splice(SPOT, 1); SPOT = null; NOWAT = null; mvMsg = t("spGone") + " · " + t("unsaved"); render(); renderMove(); }; }
    $("mm_asok").onclick = () => assign(SPOT, $("mm_asn").value.trim());
    $("mm_asn").onkeydown = (e) => { if (e.key === "Enter") assign(SPOT, $("mm_asn").value.trim()); };
    if ($("mm_asclr")) $("mm_asclr").onclick = () => assign(SPOT, "");
    el.querySelectorAll("[data-as]").forEach((b) => b.onclick = () => assign(SPOT, b.dataset.as));
    bindNow(); return; }
  if (SEL == null || !D.m[SEL]) { el.innerHTML = ""; return; }
  const [n, x, y] = D.m[SEL], m = rosterIndex()[norm(n)];
  el.innerHTML = `<b><bdi>${esc(n)}</bdi></b>${m && norm(m.name) !== norm(n) ? ` <span class="muted">(≈ ${esc(m.name)})</span>` : ""} · X:${x} Y:${y}${m && m.power ? ` · ${esc(t("pw"))} ${fmtPw(+m.power)}` : ""} <button class="btn small" id="mm_copy">${esc(t("copy"))}</button>`
    + (ED() ? `<div class="mm-ed" style="margin-top:6px"><input class="inp" id="mm_en" value="${esc(n)}" style="width:150px"> X <input class="inp" id="mm_ex" type="number" value="${x}"> Y <input class="inp" id="mm_ey" type="number" value="${y}"> <button class="btn small" id="mm_eok">${esc(t("edit"))}</button> <button class="btn small" id="mm_edel">${esc(t("del"))}</button></div>` : "");
  if (MED() && MV && MV.plan && !MV.plan.c.some((r) => Math.abs(r[1] - x) <= 1 && Math.abs(r[2] - y) <= 1)) {   // this city sits on no planned spot → it can become one (Sherry 2026-11-24: fine-tune which places are planned)
    el.insertAdjacentHTML("beforeend", `<div id="mm_spnew" style="margin-top:8px"><button class="btn small primary" id="mm_spnewb">${esc(t("spNew"))}</button><div class="muted" style="font-size:12.5px;margin-top:4px">${esc(t("spNewP").replace("{n}", n))}</div></div>`);
    $("mm_spnewb").onclick = () => { const c = MV.plan.c; c.forEach((r) => { if (norm(r[0]) === norm(n)) r[0] = ""; }); c.push([n, x, y]); NOWAT = SEL; SPOT = c.length - 1; SEL = null; mvMsg = `${n} → X:${x} Y:${y} · ${t("unsaved")}`; render(); renderMove(); }; }
  $("mm_copy").onclick = async () => { try { await navigator.clipboard.writeText(`X:${x} Y:${y}`); $("mm_copy").textContent = t("copied"); } catch (e) {} };
  if ($("mm_eok")) $("mm_eok").onclick = () => { D.m[SEL] = [$("mm_en").value.trim() || n, +$("mm_ex").value, +$("mm_ey").value].concat(D.m[SEL][3] ? [D.m[SEL][3]] : []); msg = t("unsaved"); render(); };
  if ($("mm_edel")) $("mm_edel").onclick = () => { D.m.splice(SEL, 1); SEL = null; msg = t("unsaved"); render(); };
}
/* "Name X Y", "Name X:401 Y:662", "Name 401,662" … the last two numbers are the coordinates */
function parse(text) {
  const out = [], bad = [];
  for (const line of String(text).split(/\r?\n/)) {
    const l = line.trim(); if (!l || l.startsWith("#")) continue;
    const m = l.match(/^(.*?)[\s,:;|\t]*X?\s*[:：]?\s*(\d{1,4})\s*[\s,;:|\/]\s*Y?\s*[:：]?\s*(\d{1,4})\s*$/i);
    if (!m || !m[1].trim()) { bad.push(l); continue; }
    out.push([m[1].trim().replace(/^\[NXS\]\s*/i, "").replace(/^兰\s*/, ""), +m[2], +m[3]]);
  }
  return { out, bad };
}
function applyPaste(replace) {
  const { out, bad } = parse($("mm_paste").value);
  if (replace) D.m = [];
  let a = 0, mv = 0;
  for (const [n, x, y] of out) {
    const bt = n.match(/^BT\s*([12])$/i); if (bt) { D.bt[+bt[1] - 1] = [x, y]; continue; }
    const j = D.m.findIndex(([m]) => norm(m) === norm(n));   // names are kept exactly as typed (members missing from the roster too)
    if (j >= 0) { D.m[j] = [n, x, y].concat(D.m[j][3] ? [D.m[j][3]] : []); mv++; } else { D.m.push([n, x, y]); a++; }
  }
  msg = (bad.length ? t("bad").replace("{l}", bad.slice(0, 3).join(" / ")) + " " : "") + t("added").replace("{a}", a).replace("{m}", mv) + " " + t("unsaved");
  if (!bad.length) { pasteOpen = false; }
  SEL = null; render();
}
async function save(byArg) {
  if (!ED()) return;
  if (!OFFICER.token) { msg = t("noKey"); render(); return; }
  const by = (typeof byArg === "string" ? byArg : ($("mm_byn") ? $("mm_byn").value : "") || "").trim() || "?"; if (typeof byArg !== "string") try { localStorage.setItem("nxs-plan-by", by); } catch (e) {}   // a 📍 save doesn't rename you
  msg = t("saving"); render();
  const next = { m: D.m, bt: D.bt, by, at: new Date().toISOString() };
  const u8b64 = (str) => { const u = new TextEncoder().encode(str); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
  try {
    for (let attempt = 0; ; attempt++) {
      const f = await OFFICER.gh("GET", PATH, null, OFFICER.token);
      try { await OFFICER.gh("PUT", PATH, { message: `Member positions (${by})`, content: u8b64(JSON.stringify(await OfficerData.seal(next)) + "\n"), sha: f ? f.sha : undefined, branch: "main" }, OFFICER.token); break; }
      catch (e) { if (e.message !== "busy" || attempt) throw e; }
    }
    D = next; SAVED = snap(); msg = savedT();
  } catch (e) { msg = t(e.message === "auth" ? "errAuth" : e.message === "busy" ? "errBusy" : "errNet"); }
  render();
}
/* 📥 a plan saved by the layout planner: { v, alliances:[{id,name}], active, objects:[{t:"city"|"trap"|"hq"|"banner", x, y, a, n}] } */
/* 📥 Kingshot Mapper (ksmapper.pages.dev) CSV: "type,X,Y,label,#color,seq" (types city, beartrap, banner, hq, resource, obs1–3),
   or its city export "Label, X, Y". Several alliances in one file are told apart by colour: we take the colour whose city labels
   match our member positions best (else the colour with the most cities). seq is kept with each city for move ordering later. */
function csvPlan(text) {
  const rows = [];
  for (const line of String(text).split(/\r?\n/)) {
    const f = line.split(/[,\t;]/).map((x) => x.trim()); if (f.length < 3) continue;
    const ty = f[0].toLowerCase();
    if (["city", "beartrap", "banner", "hq", "resource", "obs1", "obs2", "obs3"].includes(ty) && /^\d+$/.test(f[1]) && /^\d+$/.test(f[2]))
      rows.push({ t: ty, x: +f[1], y: +f[2], n: f[3] || "", c: (f[4] || "").toLowerCase(), s: f[5] !== undefined && f[5] !== "" ? +f[5] : null });
    else { const m = line.match(/^\s*(.*?)[\s,;\t]+X?\s*[:：]?\s*(\d{1,4})[\s,;\t]+Y?\s*[:：]?\s*(\d{1,4})\s*$/i);   // "Label, X, Y"
      if (m && m[1] && !/^label$/i.test(m[1])) rows.push({ t: "city", x: +m[2], y: +m[3], n: m[1].replace(/[,;\t]+$/, "").trim(), c: "", s: null }); }
  }
  const cities = rows.filter((r) => r.t === "city"); if (!cities.length) return null;
  /* NXS + nxs in one layout (same colour, Sherry 2026-11-15): the line is Y 704 — Y ≤ 704 is NXS, 705 and up nxs; a Bear Trap labelled "nxs" is
     nxs's BT1 (our BT3, it sits on the line) */
  if (cities.some((r) => r.n === "NXS") && cities.some((r) => r.n === "nxs")) {
    /* 2026-11-24 (Sherry's layout after the names were swapped: nxs now sits north of NXS, so the Y 704 line no longer tells them apart): every row
       that carries the tag goes by its tag — "nxs" exactly = the second alliance, "NXS" = the main one. A row with another label ("Bear Trap 1")
       belongs to the alliance of the nearest tagged city. Only a file where no banner / HQ / trap carries a tag still uses the old line. */
    const tagged = rows.some((r) => r.t !== "city" && (r.n === "NXS" || r.n === "nxs"));
    const nearSide = (r) => { let best = "m", d = Infinity; for (const c of cities) { if (c.n !== "NXS" && c.n !== "nxs") continue; const q = Math.hypot(c.x - r.x, c.y - r.y); if (q < d) { d = q; best = c.n === "nxs" ? "f" : "m"; } } return best; };
    const side = (r) => tagged ? (r.n === "nxs" ? "f" : r.n === "NXS" ? "m" : nearSide(r)) : (r.t === "beartrap" && r.n === "nxs") ? "f" : r.y <= SPLIT_Y ? "m" : "f", mine = (r) => side(r) === WHO;
    const num = (r) => r.n === "nxs" ? 0 : +((r.n.match(/\d+/) || [9])[0]);
    return { c: cities.filter(mine).map((r) => r.s != null ? ["", r.x, r.y, r.s] : ["", r.x, r.y]),
      bt: (() => { const L = rows.filter((r) => r.t === "beartrap" && mine(r)).sort((p, q) => num(p) - num(q));
        if (tagged && WHO === "f" && L.length === 2 && L.every((r) => !/\d/.test(r.n))) { const dm = (r) => Math.min(...cities.filter((c) => c.n === "NXS").map((c) => Math.hypot(c.x - r.x, c.y - r.y)));   // no numbers on the labels: the trap nearest to NXS's cities is the shared one
          L.sort((p, q) => dm(q) - dm(p)); if (F_SHARED_I === 0) L.reverse(); }
        return L.map((r) => [r.x, r.y]); })(),
      hq: rows.filter((r) => r.t === "hq" && mine(r)).map((r) => [r.x, r.y]), b: rows.filter((r) => r.t === "banner" && mine(r)).map((r) => [r.x, r.y]), k: [] };
  }
  const lab = {}; cities.forEach((r) => { if (r.n) lab[norm(r.n)] = (lab[norm(r.n)] || 0) + 1; });
  cities.forEach((r) => { if (r.n && lab[norm(r.n)] > 2) r.n = ""; });   // the same label on many cities ("NXS") is the alliance tag, not a member → an empty spot
  const known = new Set(((D && D.m) || []).map(([n]) => norm(n))), by = {};
  for (const r of cities) { const k = r.c || "-"; by[k] = by[k] || { n: 0, hit: 0 }; by[k].n++; if (r.n && known.has(norm(r.n))) by[k].hit++; }
  const col = Object.keys(by).sort((a, b) => (by[b].hit - by[a].hit) || (by[b].n - by[a].n))[0];
  const ours = (r) => (r.c || "-") === col;
  /* traps, HQ and banners have their own colours in Kingshot Mapper: ours are the ones in or around our cities' area */
  const mc = cities.filter(ours), x1 = Math.min(...mc.map((r) => r.x)) - 12, x2 = Math.max(...mc.map((r) => r.x)) + 12, y1 = Math.min(...mc.map((r) => r.y)) - 12, y2 = Math.max(...mc.map((r) => r.y)) + 12;
  const inA = (r) => r.x >= x1 && r.x <= x2 && r.y >= y1 && r.y <= y2;
  const pick = (k) => rows.filter((r) => r.t === k && inA(r)).map((r) => [r.x, r.y]);
  /* blueprint labels: R1… road banners, P1… hive banners built early, S1-1… stage 1 (BT2 side), S2-1… stage 2; “KILL TTT” = another
     alliance's banner we must take down first. Bear Traps keep their order from the label (Bear Trap 1, Bear Trap 2). */
  const TAG = /^(R\d+|P\d+|S[12]-\d+)$/i, KILL = /^kill\b/i;
  const bt = rows.filter((r) => r.t === "beartrap" && inA(r)).sort((a, b) => (+((a.n.match(/\d+/) || [9])[0])) - (+((b.n.match(/\d+/) || [9])[0]))).map((r) => [r.x, r.y]);
  const b = rows.filter((r) => r.t === "banner" && !KILL.test(r.n) && (inA(r) || TAG.test(r.n))).map((r) => TAG.test(r.n) ? [r.x, r.y, r.n.toUpperCase()] : [r.x, r.y]);
  const k = rows.filter((r) => r.t === "banner" && KILL.test(r.n)).map((r) => [r.x, r.y, r.n.replace(KILL, "").trim()]);
  return { c: cities.filter(ours).map((r) => r.s != null ? [r.n, r.x, r.y, r.s] : [r.n, r.x, r.y]), bt, hq: pick("hq"), b, k };
}
/* 📥 a new layout keeps who was already placed (Sherry 2026-11-15: "原本勾好的人不要被取代掉"): a name stays on its spot when that X Y is still
   a city spot in the new file (and the file doesn't put a name there itself); ✅ moved ticks stay; ticked banners stay when still in the plan.
   Names whose spot is gone go back to "not placed yet" and are listed in the message. */
function keepOld(np) {
  const old = MV.plan, st0 = MV.st || {}, r = { kept: 0, lost: [] }; if (!old) return r;
  const used = new Set(np.c.map(([n]) => norm(n)).filter(Boolean)), at = {};
  for (const [n, x, y] of old.c || []) if (n) at[x + "," + y] = n;
  for (const row of np.c) { const n = at[row[1] + "," + row[2]]; if (!row[0] && n && !used.has(norm(n))) { row[0] = n; used.add(norm(n)); r.kept++; } }
  for (const [n] of old.c || []) if (n && !used.has(norm(n))) r.lost.push(n);
  const nb = new Set((np.b || []).map(([x, y]) => x + "," + y)); MV.st = { b: (st0.b || []).filter((k) => nb.has(k)) };
  /* the same two Bear Traps as before: keep the numbers the plan had (2026-11-18 — loading the Mapper file again put BT1 / BT2 back the way the
     file has them, undoing the ⇄ swap) and their ticks; the HQ tick stays when the HQ spot is the same; ✖ ticks stay for banners still in the list */
  const eq = (p, q) => p && q && p[0] === q[0] && p[1] === q[1], ob = old.bt || [], nt = np.bt || [];
  if (ob.length === 2 && nt.length === 2 && eq(ob[0], nt[1]) && eq(ob[1], nt[0])) np.bt = [nt[1], nt[0]];
  if (Array.isArray(st0.bt) && ob.length === (np.bt || []).length && ob.every((b, i) => eq(b, np.bt[i]))) MV.st.bt = st0.bt.slice();
  if (st0.hq && eq((old.hq || [])[0], (np.hq || [])[0])) MV.st.hq = true;
  if ((st0.k || []).length) { const nk = new Set((np.k || []).map(([x, y]) => x + "," + y)); const k = st0.k.filter((v) => nk.has(v)); if (k.length) MV.st.k = k; }
  return r;
}
const keptMsg = (r) => (r.kept ? " " + t("impKept").replace("{n}", r.kept) : "") + (r.lost.length ? " " + t("impLost").replace("{n}", r.lost.length).replace("{l}", r.lost.join(", ")) : "");
function importPlan(text, file) {
  let j; try { j = JSON.parse(text); } catch (e) {
    const p = csvPlan(text); if (!p) { mvMsg = t("impBad"); return renderMove(); }
    const kr = keepOld(p); MV.plan = { ...p, at: new Date().toISOString(), file: String(file || "").slice(0, 80) }; MV.done = MV.done || [];
    mvMsg = "🏰 " + whoName() + " — " + t("impOk").replace("{c}", p.c.length).replace("{n}", p.c.filter(([n]) => n).length).replace("{b}", p.bt.length).replace("{f}", p.b.length) + keptMsg(kr) + " " + t("unsaved");
    render(); return renderMove(); }
  const objs = j && Array.isArray(j.objects) ? j.objects : null; if (!objs) { mvMsg = t("impBad"); return renderMove(); }
  const count = {}; for (const o of objs) if (o.t === "city") count[o.a] = (count[o.a] || 0) + 1;
  const A = count[j.active] ? j.active : Object.keys(count).sort((a, b) => count[b] - count[a])[0];
  const mine = objs.filter((o) => o.a === A && Number.isFinite(+o.x) && Number.isFinite(+o.y));
  const pick = (k) => mine.filter((o) => o.t === k).map((o) => [+o.x, +o.y]);
  const c = mine.filter((o) => o.t === "city").map((o) => [String(o.n || "").trim(), +o.x, +o.y]);
  if (!c.length) { mvMsg = t("impBad"); return renderMove(); }
  const np = { c, bt: pick("trap"), hq: pick("hq"), b: pick("banner") }, kr = keepOld(np);
  MV.plan = { ...np, at: new Date().toISOString(), file: String(file || "").slice(0, 80) };
  MV.done = MV.done || [];
  mvMsg = "🏰 " + whoName() + " — " + t("impOk").replace("{c}", c.length).replace("{n}", c.filter(([n]) => n).length).replace("{b}", MV.plan.bt.length).replace("{f}", MV.plan.b.length) + keptMsg(kr) + " " + t("unsaved");
  render(); renderMove();
}
/* 🚚 one row per member: where they are, where the plan puts them, moved ✓ (only officers with Map edit can tick) */
/* 🖼️ the moving plan as a sharp PNG (Nia 2026-11-05: "save your map as a HQ image"): drawn like Kingshot Mapper — every planned city
   with the member's name and its X,Y, Bear Traps, HQ, banners; 🐻 BT1 blue / BT2 orange. 3× pixels so it stays sharp when zoomed. */
function planSvg() {
  const P0 = MV.plan, K = 18, pts = [], idx = rosterIndex();
  for (const [, x, y] of P0.c) pts.push([x, y], [x + 2, y + 2]);
  for (const [x, y] of (P0.bt || []).concat(P0.hq || [])) pts.push([x, y], [x + 3, y + 3]);
  for (const [x, y] of P0.b || []) pts.push([x, y], [x + 1, y + 1]);
  const T0 = hiveTerr(P0); for (const [, rx, ry] of RESN) if (rsCov(T0, rx, ry) >= 3) pts.push([rx, ry], [rx + 2, ry + 2]);   // 🌾 our resources always in the picture
  const d = pts.map(([x, y]) => x - y), sm = pts.map(([x, y]) => x + y), pad = 3, top = 40;
  const dMin = Math.min(...d) - pad, dMax = Math.max(...d) + pad, sMin = Math.min(...sm) - pad, sMax = Math.max(...sm) + pad;
  const P = (x, y) => [(x - y - dMin) * K, top + (sMax - (x + y)) * K], W = (dMax - dMin) * K, H = top + (sMax - sMin) * K;
  const poly = (x, y, n) => [[x, y], [x + n, y], [x + n, y + n], [x, y + n]].map(([a, b]) => P(a, b).map((v) => v.toFixed(1)).join(",")).join(" ");
  const c = (x, y, n) => P(x + n / 2, y + n / 2), o = [];
  const btOf = (n) => { const m = n && idx[norm(n)]; return m ? String(BTX().map[String(m.id)] || "") : ""; };
  const FILL = { "": "#d6c49a", "1": "#4f7fb8", "2": "#d08a2e", "3": "#4c9a5e", "12": "#7a5fae" };   // 🎨 parchment (Sherry 2026-11-05), same as the public map
  { const T = hiveTerr(P0), [xa, xb] = [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))], [ya, yb] = [Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
    for (const [k, rx, ry] of RESN) { if (rx < xa || rx > xb - 2 || ry < ya || ry > yb - 2) continue; const ok = rsCov(T, rx, ry) >= 3, [cx, cy] = c(rx, ry, 2);
      o.push(`<polygon points="${poly(rx, ry, 2)}" fill="${RS_COL[k]}" fill-opacity="${ok ? 1 : .5}" stroke="${ok ? "#2e7d32" : "#8a6a2a"}" stroke-width="${ok ? 2.4 : 1}" stroke-dasharray="${ok ? "" : "3 2"}"/><text x="${cx}" y="${cy + 4}" class="c">${RS_ICON[k]}</text>`); } }
  for (const [x, y] of P0.b || []) o.push(`<polygon points="${poly(x, y, 1)}" fill="#a68e5f" stroke="#8a6a2a" stroke-width="1"/>`);
  for (const [n, x, y] of P0.c) { const [cx, cy] = c(x, y, 2), nm = n || "", b = btOf(nm);
    o.push(`<polygon points="${poly(x, y, 2)}" fill="${nm ? FILL[btK(b)] || FILL[""] : "#e9dfc4"}" stroke="#8a6a2a" stroke-width="1"/><text x="${cx}" y="${cy}" class="n${nm && b ? " w" : ""}">${esc(nm.length > 11 ? nm.slice(0, 10) + "…" : nm || "·")}</text><text x="${cx}" y="${cy + 12}" class="c${nm && b ? " w" : ""}">${x},${y}</text>`); }
  (P0.bt || []).forEach(([x, y], i) => { const [cx, cy] = c(x, y, 3); o.push(`<polygon points="${poly(x, y, 3)}" fill="#a84c1a" stroke="#fff6e6" stroke-width="1.5"/><text x="${cx}" y="${cy + 4}" class="l">Bear Trap ${i + 1}</text><text x="${cx}" y="${cy + 17}" class="c w">${x},${y}</text>`); });
  for (const [x, y] of P0.hq || []) { const [cx, cy] = c(x, y, 3); o.push(`<polygon points="${poly(x, y, 3)}" fill="#6b4a8a" stroke="#fff6e6" stroke-width="1.5"/><text x="${cx}" y="${cy + 4}" class="l">HQ</text><text x="${cx}" y="${cy + 17}" class="c w">${x},${y}</text>`); }
  const title = `NXS · Hive plan · ${new Date().toISOString().slice(0, 10)}  ·  BT1 = blue · BT2 = orange`;
  return { W, H, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>text{font-family:"Noto Sans TC","Noto Sans KR","Noto Sans",Arial,sans-serif;fill:#362a1c;text-anchor:middle}.w{fill:#fff}.n{font-size:11px;font-weight:700}.c{font-size:9px;opacity:.85}.l{font-size:12px;font-weight:700;fill:#fff}.t{font-size:15px;font-weight:700;text-anchor:start}</style><rect width="100%" height="100%" fill="#e6dabb"/><text x="12" y="26" class="t">${esc(title)}</text>${o.join("")}</svg>` };
}
async function exportPng(btn) {
  if (!MV.plan) return; const old = btn.textContent; btn.textContent = t("pngWait"); btn.disabled = true;
  try {
    const { W, H, svg } = planSvg(), S = Math.min(3, Math.floor(16000 / Math.max(W, H)) || 1), img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode();
    const cv = document.createElement("canvas"); cv.width = W * S; cv.height = H * S; const g = cv.getContext("2d"); g.scale(S, S); g.drawImage(img, 0, 0);
    const blob = await new Promise((r) => cv.toBlob(r, "image/png")), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `nxs-hive-${new Date().toISOString().slice(0, 10)}.png`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  } catch (e) { mvMsg = String((e && e.message) || e); }
  btn.textContent = old; btn.disabled = false;
}
/* 🌐 the public "📍 Where's my spot?" page is hidden until officers open it here — data/hive-public.json { on } (plain flag, no member data) */
const PUB_PATH = "data/hive-public.json"; let PUB = null, pubBusy = false;
async function pubLoad() { try { const f = OFFICER.token ? await OFFICER.gh("GET", PUB_PATH, null, OFFICER.token) : null;
  PUB = f ? !!JSON.parse(b64u8(f.content)).on : !!((await (await fetch(PUB_PATH + "?t=" + Date.now(), { cache: "no-store" })).json()).on); } catch (e) { PUB = false; } }
async function pubSet(on) {
  if (!MED() || !OFFICER.token || pubBusy) return; pubBusy = true; renderMove();
  try { for (let attempt = 0; ; attempt++) { const f = await OFFICER.gh("GET", PUB_PATH, null, OFFICER.token);
      try { await OFFICER.gh("PUT", PUB_PATH, { message: `Where's my spot: ${on ? "shown" : "hidden"}`, content: u8b64(JSON.stringify({ on: !!on, at: new Date().toISOString() }) + "\n"), sha: f ? f.sha : undefined, branch: "main" }, OFFICER.token); break; }
      catch (e) { if (e.message !== "busy" || attempt) throw e; } }
    PUB = !!on; } catch (e) { mvMsg = t(e.message === "auth" ? "errAuth" : "errNet"); }
  pubBusy = false; renderMove();
}
/* 📤 the moving plan as a Kingshot Mapper CSV ("type,X,Y,label,#color,seq") — cities carry the member's name (empty spots: NXS),
   so it opens in ksmapper.pages.dev and loads back here (Nia & Sherry, 2026-11-05: "export would be nice for future relocation") */
function exportCsv() {
  const P = MV.plan; if (!P) return;
  const lab = (n) => String(n || "").replace(/[,;\t\r\n]+/g, " ").trim();
  let seq = 0; const out = [],   // no header line: Kingshot Mapper rejects it ("unknown type \"type\"", 2026-11-05)
    row = (ty, x, y, l, c) => out.push(`${ty},${x},${y},${lab(l)},${c},${++seq}`);
  for (const [n, x, y] of P.c || []) row("city", x, y, n || "NXS", "#4a9edd");
  (P.bt || []).forEach(([x, y], i) => row("beartrap", x, y, `Bear Trap ${i + 1}`, "#c0392b"));
  for (const [x, y] of P.hq || []) row("hq", x, y, "NXS", "#8e44ad");
  for (const [x, y, tag] of P.b || []) row("banner", x, y, tag || "NXS", "#aaaaaa");
  for (const [x, y, n] of P.k || []) row("banner", x, y, `KILL ${n || ""}`, "#aaaaaa");
  const blob = new Blob([out.join("\n") + "\n"], { type: "text/csv" }), a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `nxs-hive-${new Date().toISOString().slice(0, 10)}.csv`; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
/* 📍 tap a city / spot / HQ / Bear Trap → a small box right next to it: name, X:Y, TC / TG (Sherry, 2026-11-05) */
let TIP = null;   // { sel: CSS selector of the tapped thing, html }
function tipFor(g) {
  const idx = rosterIndex(), tg = (n) => { const m = n && idx[norm(n)]; return m && m.tc != null && m.tc !== "" ? " · " + OFFICER.tcText(m.tc) : ""; };
  const line = (n, x, y) => `<b><bdi>${esc(n)}</bdi></b> · X:${x} Y:${y}${esc(tg(n))}`;
  if (g.matches(".mm-c")) { const r = D.m[+g.dataset.i]; return r && { sel: `.mm-c[data-i="${g.dataset.i}"]`, html: line(r[0], r[1], r[2]) }; }
  if (g.matches(".mm-ps")) { const r = MV.plan && MV.plan.c[+g.dataset.p]; return r && { sel: `.mm-ps[data-p="${g.dataset.p}"]`, html: `🧭 ${r[0] ? line(r[0], r[1], r[2]) : `${esc(t("tipFree"))} · X:${r[1]} Y:${r[2]}`}` }; }
  if (g.matches(".mm-r")) { const r = RESN[+g.dataset.r]; if (!r) return null; const c = MV.plan ? rsCov(hiveTerr(MV.plan), r[1], r[2]) : null;
    return { sel: `.mm-r[data-r="${g.dataset.r}"]`, html: `${RS_ICON[r[0]] || ""} <b>${esc(t("rs" + r[0]))}</b> · X:${r[1]} Y:${r[2]}${c == null ? "" : ` · ${esc(t("rsCov").replace("{c}", c))} ${c >= 3 ? "✅ " + esc(t("rsYes")) : "❌ " + esc(t("rsNo"))}`}` }; }
  if (g.matches(".mm-b")) { const k = g.dataset.k, bt = /^bt/.test(k), xy = bt ? D.bt[+k[2]] : G && G.hq && G.hq[0]; return xy && { sel: `.mm-b[data-k="${k}"]`, html: `<b>${bt ? `${esc(t("tipBt"))} ${+k[2] + 1}` : "HQ"}</b> · X:${xy[0]} Y:${xy[1]}` }; }
  return null;
}
function placeTip(box) {
  let el = box.querySelector(".mm-tip"); if (!TIP) { if (el) el.remove(); return; }
  const g = box.querySelector(TIP.sel); if (!g) { if (el) el.remove(); return; }
  const now = tipFor(g); if (!now) { if (el) el.remove(); return; }   // re-read each time, so a just-filled spot shows its new name
  if (!el) { el = document.createElement("div"); el.className = "mm-tip"; box.appendChild(el); }
  el.innerHTML = now.html;
  const r = g.getBoundingClientRect(), b = box.getBoundingClientRect();
  const x = r.left - b.left + box.scrollLeft + r.width / 2, y = r.top - b.top + box.scrollTop;
  el.style.left = Math.max(box.scrollLeft + 4, Math.min(x - el.offsetWidth / 2, box.scrollLeft + box.clientWidth - el.offsetWidth - 4)) + "px";
  el.style.top = (y - el.offsetHeight - 6 < box.scrollTop ? y + r.height + 6 : y - el.offsetHeight - 6) + "px";
}
function tipBind(box) {
  if (box._tip) return; box._tip = 1;
  box.addEventListener("click", (e) => { const g = e.target.closest && e.target.closest(".mm-c, .mm-ps, .mm-b, .mm-r");
    TIP = g ? tipFor(g) : null; const nb = $(box.id) || box; placeTip(nb); });
}
const sortTh = (k, label) => `<button type="button" class="mm-sort${MSORT.k === k ? " on" : ""}" data-msort="${k}">${esc(label)} ${MSORT.k === k ? (MSORT.d < 0 ? "▼" : "▲") : "↕"}</button>`;
function moveTable() {
  if (!MV.plan) return "";
  const now = {}; D.m.forEach(([n, x, y]) => now[norm(n)] = [n, x, y]);
  const tgt = {}; MV.plan.c.forEach(([n, x, y]) => { if (n) tgt[norm(n)] = [n, x, y]; });
  const idx = rosterIndex(), rName = {}; for (const m of (roster && roster.members) || []) rName[norm(m.name)] = m.name;
  const keys = [...new Set(Object.keys(tgt).concat(Object.keys(now), Object.keys(rName)))];   // + everyone on the roster, so all can get a BT mark / a spot
  const done = new Set((MV.done || []).map(norm)), ed = MED();
  const rows = keys.map((k) => { const a = now[k], b = tgt[k], there = a && b && a[1] === b[1] && a[2] === b[2], name = (b || a || [rName[k]])[0];
    return { k, name, a, b, m: idx[k] || null, ok: done.has(k) || there, there }; })
    .sort((p, q) => MSORT.k ? mcmp(p.name, q.name, p.m, q.m) || p.name.localeCompare(q.name) : (p.ok - q.ok) || (!p.b - !q.b) || p.name.localeCompare(q.name));
  const withT = rows.filter((r) => r.b), nDone = withT.filter((r) => r.ok).length, free = MV.plan.c.filter(([n]) => !n).length;
  const xy = (p) => p ? `X:${p[1]} Y:${p[2]}` : "—";
  const bed = OFFICER.can("move", "edit") || OFFICER.can("ranking", "edit"), BT = BTX();
  const btv = (r) => r.m ? String(BT.map[String(r.m.id)] || "") : "";
  const btBox = (r, k) => r.m ? `<input type="checkbox" class="mm-bt b${k}" data-bt="${k}" data-bid="${esc(String(r.m.id))}" aria-label="BT${k}"${BT.has(r.m.id, k) ? " checked" : ""}${bed ? "" : " disabled"}>` : "";
  const btList = (k) => { const L = rows.filter((r) => r.m && BT.has(r.m.id, k)).sort((p, q) => (+q.m.power || 0) - (+p.m.power || 0));
    return `<div class="mm-btl b${k}"><div class="row" style="align-items:center;gap:6px;justify-content:space-between"><b>${esc(t("bt" + k))} (${L.length})</b><button type="button" class="btn small" data-btcopy="${k}">${esc(t("btCopy"))}</button></div>
      <div style="margin-top:4px;line-height:1.5;word-break:break-word">${L.length ? L.map((r) => `<bdi>${esc(r.name)}</bdi>`).join(" · ") : `<span class="muted"><bdi>${esc(t("btNone"))}</bdi></span>`}</div></div>`; };
  const nBoth = rows.filter((r) => btv(r) === "12").length, noSpot = rows.filter((r) => !r.b && r.m);
  const btCard = `<div class="mm-btc"><div class="muted" style="font-size:12.5px;margin-bottom:6px">${esc(t(WHO === "f" ? "btNoteF" : "btNote3"))}</div><div class="mm-btg">${BTK().map(btList).join("")}</div>${sharedBtHtml()}
    ${nBoth ? `<div class="muted" style="font-size:12.5px;margin-top:4px">⚠️ ${esc(t("btBoth").replace("{n}", nBoth))}</div>` : ""}
    ${noSpot.length ? `<div class="muted" style="font-size:12.5px;margin-top:6px"><b>${esc(t("noSpot").replace("{n}", noSpot.length))}</b> ${noSpot.map((r) => `<bdi>${esc(r.name)}</bdi>`).join(" · ")}</div>` : ""}</div>`;
  return `<div class="mm-mv"><h4 style="margin:14px 0 4px">${esc(t("mvT"))} <span class="muted" style="font-weight:400;font-size:13px">${esc(t("mvProg").replace("{d}", nDone).replace("{n}", withT.length))}${MV.plan.at ? " · " + esc(t("planBy").replace("{d}", String(MV.plan.at).slice(0, 10))) : ""}</span></h4>
    <div class="mm-bar"><span style="width:${withT.length ? Math.round(100 * nDone / withT.length) : 0}%"></span></div>
    ${free ? `<div class="muted" style="font-size:12.5px;margin:4px 0">${esc(t("free").replace("{n}", free))}</div>` : ""}
    <label class="row" style="gap:6px;font-size:13px;margin:6px 0"><input type="checkbox" id="mm_left"${onlyLeft ? " checked" : ""}> ${esc(t("mvLeft"))}</label>
    ${btCard}
    <div class="mm-tw"><table class="mm-t"><thead><tr><th>${sortTh("name", t("colN"))}</th><th>${sortTh("tc", t("colTc"))}</th><th>${sortTh("pw", t("colPw"))}</th><th>${esc(BTK().map((k) => "BT" + k).join(" · "))}</th><th>${esc(t("colNow"))}</th><th>${esc(t("colNew"))}</th><th>${esc(t("colDone"))}</th></tr></thead><tbody>
    ${rows.filter((r) => !onlyLeft || !r.ok).map((r) => `<tr class="${r.ok ? "ok" : ""}${btv(r) ? " bt-" + btK(btv(r)) : ""}"><td><bdi>${esc(r.name)}</bdi></td><td>${r.m ? esc(OFFICER.tcText(r.m.tc)) : "—"}</td><td>${r.m && r.m.power ? fmtPw(+r.m.power) : "—"}</td><td class="mm-btk">${BTK().map((k) => btBox(r, k)).join("")}</td><td>${xy(r.a)}</td><td>${r.b ? `<button class="btn small mm-cp" data-c="X:${r.b[1]} Y:${r.b[2]}">${xy(r.b)}</button>` : `<span class="muted">${esc(t("noPlace"))}</span>`}</td>
      <td>${r.there ? `<span title="${esc(t("auto"))}">✅</span>` : r.b ? `<input type="checkbox" data-done="${esc(r.k)}"${r.ok ? " checked" : ""}${ed ? "" : " disabled"}>` : ""}</td></tr>`).join("")}
    </tbody></table></div></div>`;
}
/* entries whose player is on the roster under another name now (renamed) → [i, old, new, id] */
function renames() {
  if (!roster) return []; const byId = {}; for (const m of roster.members || []) byId[String(m.id)] = m;
  return entryIds().map((id, i) => { const m = id && byId[id]; return m && norm(m.name) !== norm(D.m[i][0]) ? [i, D.m[i][0], m.name, id] : null; }).filter(Boolean);
}
async function applyRenames() {
  const rn = renames(); if (!rn.length || !ED()) return; const map = {};
  for (const [i, o, n, id] of rn) { D.m[i][0] = n; D.m[i][3] = id; map[norm(o)] = n; }
  let mv = false;
  if (MV && MV.plan && MED()) { for (const r of MV.plan.c || []) if (r[0] && map[norm(r[0])]) { r[0] = map[norm(r[0])]; mv = true; }
    MV.done = (MV.done || []).map((d) => map[norm(d)] ? (mv = true, norm(map[norm(d)])) : d); }
  let by = ""; try { by = localStorage.getItem("nxs-plan-by") || ""; } catch (e) {}
  await save((by || "?") + " · ✏️"); if (mv) await saveMove((by || "?") + " · ✏️");
}
function lists() {
  const idx = rosterIndex(), eid = new Set(entryIds().filter(Boolean)), rn = renames();
  const notOn = D.m.filter(([n]) => !idx[norm(n)]).map(([n]) => n);
  const notMap = roster ? ((roster.members) || []).filter((m) => !eid.has(String(m.id))).map((m) => m.name) : [];   // by player ID, so a renamed member is not "missing"
  return (rn.length ? `<div class="mm-l"><b>${esc(t("rnT").replace("{n}", rn.length))}</b> ${rn.map(([, o, n]) => `<span class="mm-chip"><bdi>${esc(o)}</bdi> → <bdi>${esc(n)}</bdi></span>`).join(" ")}${ED() ? ` <button type="button" class="btn small primary" id="mm_rn">${esc(t("rnBtn"))}</button>` : ""}</div>` : "")
    + (roster && notOn.length ? `<div class="mm-l"><b>${esc(t("notOn"))}</b> ${notOn.map((n) => `<span class="mm-chip warn" data-n="${esc(n)}">${esc(n)}</span>`).join(" ")}</div>` : "")
    + (notMap.length ? `<div class="mm-l"><b>${esc(t("notMap"))}</b> ${notMap.map((n) => `<span class="mm-chip">${esc(n)}</span>`).join(" ")}</div>` : "");
}
function render() {
  if (WHO === "f" && D && MV && MV.plan) { const o = btOrderF(D.bt, MV.plan); if (JSON.stringify(o) !== JSON.stringify(D.bt)) { D.bt = o; SAVED = snap(); } }   // 🐻 numbers follow the plan
  const el = $("km_members"); if (!el || !D) return; if (WHO === "m") { renderOptNow(); if (window.KM_SHARED && KM_SHARED.cityDraw) KM_SHARED.cityDraw(); }   // 🚩 Territory draws the members / Bear Traps / Hive plan too
  const dirty = snap() !== SAVED, ed = ED();
  let by = ""; try { by = localStorage.getItem("nxs-plan-by") || ""; } catch (e) {}
  el.innerHTML = `${whoBar()}${whoNow()}<h3 style="margin:0 0 4px">${esc(t("t"))} <span class="muted" style="font-size:13px;font-weight:400">${D.m.length ? esc(t("count").replace("{n}", D.m.length)) : ""}</span></h3>
    <div class="muted" style="font-size:12.5px;margin-bottom:8px">${esc(t("note"))}${D.at ? " · " + esc(t("last").replace("{d}", String(D.at).slice(0, 10)).replace("{b}", D.by || "?")) : ""}</div>
    ${D.m.length ? `<input class="inp" id="mm_find" list="mm_names" placeholder="${esc(t("find"))}" style="max-width:260px;margin-bottom:6px"><datalist id="mm_names">${D.m.map(([n]) => `<option value="${esc(n)}">`).join("")}</datalist>` : `<div class="muted">${esc(t(ed ? "noneEd" : "none"))}</div>`}
    <div class="mm-info" id="mm_info"></div>
    <div id="mm_jump" style="margin-bottom:6px"></div>
    <div class="mm-map" id="mm_map"></div>
    ${legend()}
    ${lists()}
    ${ed ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center">
      <button class="btn" id="mm_pbtn">${esc(t("paste"))}</button>
      ${dirty ? `<input class="inp" id="mm_byn" value="${esc(by)}" placeholder="${esc(t("by"))}" style="width:130px"><button class="btn primary" id="mm_save">${esc(t("save"))}</button>` : ""}
      <span class="muted" style="font-size:12.5px">${esc(msg)}</span></div>
      <div id="mm_pbox" ${pasteOpen || !D.m.length ? "" : "hidden"} style="margin-top:8px"><div class="muted" style="font-size:12.5px">${esc(t("pasteNote"))}</div>
      <textarea class="inp" id="mm_paste" rows="8" style="width:100%;box-sizing:border-box;font-family:ui-monospace,monospace;margin-top:4px"></textarea>
      <div class="row" style="gap:8px;margin-top:6px"><button class="btn primary" id="mm_apply">${esc(t("apply"))}</button>${D.m.length ? `<button class="btn" id="mm_repl">${esc(t("replace"))}</button>` : ""}<button class="btn" id="mm_pcan">${esc(t("cancel"))}</button></div></div>` : ""}`;
  draw(); info(); bindWho(el);
  if ($("mm_find")) $("mm_find").oninput = (e) => { const q = norm(e.target.value); if (!q) return; const i = D.m.findIndex(([n]) => norm(n) === q); const j = i >= 0 ? i : D.m.findIndex(([n]) => norm(n).startsWith(q)); if (j >= 0) select(j, true); };
  if ($("mm_rn")) $("mm_rn").onclick = () => applyRenames();
  el.querySelectorAll(".mm-chip[data-n]").forEach((c) => c.onclick = () => { const i = D.m.findIndex(([n]) => n === c.dataset.n); if (i >= 0) select(i, true); });
  if (!ed) return;
  /* the box opens with the whole current list, so any name or X Y can be fixed right there, then "Replace all" */
  const listText = () => D.m.map(([n, x, y]) => `${n} ${x} ${y}`).concat(D.bt.map(([x, y], i) => `BT${i + 1} ${x} ${y}`)).join("\n");
  if (D.m.length && !$("mm_paste").value) $("mm_paste").value = listText();
  $("mm_pbtn").onclick = () => { pasteOpen = !pasteOpen; $("mm_pbox").hidden = !pasteOpen; if (pasteOpen) { if (D.m.length) $("mm_paste").value = listText(); $("mm_paste").focus(); } };
  $("mm_apply").onclick = () => applyPaste(false);
  if ($("mm_repl")) $("mm_repl").onclick = () => applyPaste(true);
  $("mm_pcan").onclick = () => { pasteOpen = false; $("mm_pbox").hidden = true; };
  if ($("mm_save")) $("mm_save").onclick = () => save();
}
async function load() {
  let d = null;
  const b64u8 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  if (OFFICER.token) { try { const f = await OFFICER.gh("GET", PATH, null, OFFICER.token); d = f ? await OfficerData.open(JSON.parse(b64u8(f.content))) : null; } catch (e) {} }
  if (!d) { try { d = await OfficerData.fetchJson(PATH); } catch (e) {} }
  D = d && Array.isArray(d.m) ? d : { m: [], bt: BT0.map((a) => a.slice()) };
  if (!Array.isArray(D.bt) || D.bt.length < 2) D.bt = BT0.map((a) => a.slice());
  SAVED = snap();
}
window.addEventListener("nxs-bt", () => { if (!D) return; render(); if ($("mv_root") && $("mv_root").innerHTML) renderMove(); });
async function init(map) {
  G = map; lang = OFFICER.lang || "en";
  const el = $("km_members"); if (!el) return;
  if (!(window.OfficerData && OfficerData.ready && OfficerData.ready())) { el.innerHTML = `<h3 style="margin:0 0 4px">${esc(t("t"))}</h3><div class="muted">${esc(t("locked"))}</div>`; return; }
  if (!window.KM_SHARED) { try { banners = ((await fetch("data/banners-2189.json?v=20").then((r) => r.json())).b || []).map(([x, y]) => [x, y]); } catch (e) {} }
  await load(); render();
  if (OFFICER.can("move", "view") && !MV.plan) { try { await loadMove(); mapSync(); } catch (e) {} }
  if (OFFICER.can("move", "view")) BTX().load();
  try { const r0 = await OfficerData.fetchJsonFast("data/roster-x7k2p9.json", (r) => { if (WHO === "m") roster = r; else if (SLOT.m) SLOT.m.roster = r; render(); if ($("mv_root") && $("mv_root").innerHTML) renderMove(); }); if (WHO === "m") roster = r0; else if (SLOT.m) SLOT.m.roster = r0; } catch (e) {}
  const again = () => { render(); if ($("mv_root") && $("mv_root").innerHTML) renderMove(); };
  OfficerData.fetchJsonFast("data/watch-x7k2p9.json", (w) => { WATCH = w; again(); }).then((w) => { if (w) { WATCH = w; again(); } }).catch(() => {});
  OfficerData.fetchJsonFast("data/records-x7k2p9.json", (r) => { RECS = r; again(); }).then((r) => { if (r) { RECS = r; again(); } }).catch(() => {});
  render(); if ($("mv_root") && $("mv_root").innerHTML) renderMove();   // the moving table needs the roster too (TC, Power, 🐻 BT boxes) — 2026-11-05: it was drawn before the roster came
  bgLoad();   // 🚩 Territory needs nxs's move plan too (its ticked banners, and plan banners listed as standing)
}
/* 🧭 the move step by step, read from the blueprint labels: ✅ comes by itself when the map already shows it
   (our banner standing there, the HQ / a Bear Trap at its new X Y, a member at their new spot); officers with the edit right tick the rest */
const tagNum = (tag) => +((String(tag).match(/(\d+)$/) || [0, 0])[1]);
function steps() {
  const PL = MV.plan; if (!PL) return "";
  const st = MV.st = MV.st || {}, ed = MED(), own = ownSet(), man = new Set(st.b || []), gone = new Set(st.k || []);
  const pb = PL.b || [], grp = (re) => pb.filter((b) => b[2] && re.test(b[2])).sort((a, b) => tagNum(a[2]) - tagNum(b[2]));
  const R_ = grp(/^R\d/i), P_ = grp(/^P\d/i), S1 = grp(/^S1-/i), S2 = grp(/^S2-/i), rest = pb.filter((b) => !b[2]);
  const bState = ([x, y]) => own.has(x + "," + y) ? 2 : man.has(x + "," + y) ? 1 : 0;
  const ico = (d) => d ? "✅" : "⬜";
  const chip = (b) => { const d = bState(b); return `<button type="button" class="btn small mv-chip${d ? " ok" : ""}" data-b="${b[0]},${b[1]}"${d === 2 || !ed ? " disabled" : ""}${d === 2 ? ` title="${esc(t("autoB"))}"` : ""}>${ico(d)} ${b[2] ? `<b>${esc(b[2])}</b> ` : ""}${b[0]},${b[1]}</button>`; };
  const kchip = ([x, y, n]) => { const d = gone.has(x + "," + y); return `<button type="button" class="btn small mv-chip${d ? " ok" : ""}" data-k="${x},${y}"${ed ? "" : " disabled"}>${ico(d)} ✖ ${esc(n || "")} ${x},${y}</button>`; };
  const hq = (PL.hq || [])[0], h0 = WHO === "f" ? hqNow()[0] : HQ0 || (G && G.hq && G.hq[0]), hqAuto = hq && h0 && h0[0] === hq[0] && h0[1] === hq[1], hqD = hqAuto ? 2 : st.hq ? 1 : 0;
  const pt = PL.bt || [], btD = pt.map(([x, y], i) => D.bt[i] && D.bt[i][0] === x && D.bt[i][1] === y ? 2 : (st.bt || [])[i] ? 1 : 0);
  /* members: each planned spot belongs to the Bear Trap it is closest to */
  const here = {}; D.m.forEach(([n, x, y]) => here[norm(n)] = [x, y]); const doneSet = new Set((MV.done || []).map(norm));
  const side = [0, 0].map(() => ({ n: 0, d: 0 }));
  for (const [n, x, y] of PL.c || []) { if (!n) continue;
    const i = pt.length < 2 ? 0 : (Math.hypot(x - pt[0][0], y - pt[0][1]) <= Math.hypot(x - pt[1][0], y - pt[1][1]) ? 0 : 1), h = here[norm(n)];
    side[i].n++; if ((h && h[0] === x && h[1] === y) || doneSet.has(norm(n))) side[i].d++; }
  const all = (arr) => arr.every((b) => bState(b));
  const phases = [];
  if (R_.length) phases.push({ h: t("stRoad"), body: R_.map(chip).join(" "), ok: all(R_) });
  if (P_.length || (PL.k || []).length) phases.push({ h: t("stEarly"), body: P_.map(chip).concat((PL.k || []).map(kchip)).join(" "), ok: all(P_) && (PL.k || []).every(([x, y]) => gone.has(x + "," + y)) });
  if (hq) phases.push({ h: t("stHq").replace("{xy}", `${hq[0]},${hq[1]}`), body: `<button type="button" class="btn small mv-chip${hqD ? " ok" : ""}" data-hq="1"${hqD === 2 || !ed ? " disabled" : ""}>${ico(hqD)} HQ ${hq[0]},${hq[1]}</button>`, ok: !!hqD });
  const two = pt.length >= 2, mline = (i) => `<span class="mv-cnt">${esc(t(two ? (i ? "stM2" : "stM1") : "stM").replace("{d}", side[i].d).replace("{n}", side[i].n))}</span>`;
  if (S1.length) phases.push({ h: t("stS1"), body: S1.map(chip).join(" "), ok: all(S1) });
  phases.push({ mv: 1, h: two ? t("stMove2") : t("stMove"), body: mline(two ? 1 : 0), ok: side[two ? 1 : 0].n > 0 && side[two ? 1 : 0].d === side[two ? 1 : 0].n });
  if (S2.length) phases.push({ h: t("stS2"), body: S2.map(chip).join(" "), ok: all(S2) });
  if (two) phases.push({ mv: 1, h: t("stMove1"), body: mline(0), ok: side[0].n > 0 && side[0].d === side[0].n });
  if (pt.length) phases.push({ h: t("stBt"), body: pt.map(([x, y], i) => `<button type="button" class="btn small mv-chip${btD[i] ? " ok" : ""}" data-bt="${i}"${btD[i] === 2 || !ed ? " disabled" : ""}>${ico(btD[i])} BT${i + 1} ${x},${y}</button>`).join(" "), ok: btD.every(Boolean) });
  if (rest.length) phases.push({ h: t("stOther"), body: rest.map(chip).join(" "), ok: all(rest) });
  const cur = phases.findIndex((p) => !p.ok);
  if (cur >= 0 && phases[cur].mv) phases[cur].body += `<div class="muted" style="font-size:12.5px;margin-top:4px">📍 ${esc(t("mpStep"))}${roster && roster.updated ? " · " + esc(t("mpLast").replace("{t}", fmtT(roster.updated))) : ""}</div>`;
  /* banner budget: what stands now + blueprint banners not built yet, against the alliance limit */
  const left = pb.filter((b) => !bState(b)).length, now = own.size, tot = now + left;
  return `<h4 style="margin:4px 0 2px">${esc(t("stT"))}</h4><div class="muted" style="font-size:12.5px;margin-bottom:6px">${esc(t("tapTick"))}</div>`
    + phases.map((p, i) => `<div class="mv-ph${p.ok ? " ok" : ""}${i === cur ? " cur" : ""}"><div class="mv-ph-h">${p.ok ? "✅" : i === cur ? "▶" : `${i + 1}.`} ${esc(p.h)}${i === cur ? ` <span class="mv-now">${esc(t("stNow"))}</span>` : ""}</div><div class="mv-ph-b">${p.body}</div></div>`).join("")
    + `<div class="${tot > 285 ? "mv-warn" : "muted"}" style="font-size:13px;margin-top:8px">${esc(t("budget").replace("{a}", now).replace("{b}", left).replace("{c}", tot))}${tot > 285 ? " — " + esc(t("budgetBad").replace("{n}", tot - 285)) : ""}</div>`;
}
function bindSteps(el) {
  const tog = (key, v) => { const st = MV.st = MV.st || {}, set = new Set(st[key] || []); if (set.has(v)) set.delete(v); else set.add(v); st[key] = [...set]; mvMsg = t("unsaved"); render(); renderMove(); if (key === "b") mapSync(); };
  el.querySelectorAll(".mv-chip[data-b]").forEach((b) => b.onclick = () => MED() && tog("b", b.dataset.b));
  el.querySelectorAll(".mv-chip[data-k]").forEach((b) => b.onclick = () => MED() && tog("k", b.dataset.k));
  el.querySelectorAll(".mv-chip[data-hq]").forEach((b) => b.onclick = () => { if (!MED()) return; MV.st = MV.st || {}; MV.st.hq = !MV.st.hq; mvMsg = t("unsaved"); mapSync(); render(); renderMove(); });
  el.querySelectorAll(".mv-chip[data-bt]").forEach((b) => b.onclick = () => { if (!MED()) return; const st = MV.st = MV.st || {}, i = +b.dataset.bt; st.bt = st.bt || []; st.bt[i] = !st.bt[i]; mvMsg = t("unsaved"); renderMove(); });
}
/* 📌 keep where they are (Nia, 2026-11-11): plan members who sit inside the new hive (HQ 15×15 + banners 7×7) but not on
   their spot get the spot they sit on now; members outside the hive are never touched. A planned spot someone now sits on
   is dropped, and its owner (if any) is listed so officers give them a new spot. */
function adoptList() {
  const PL = MV && MV.plan; if (!PL || !D) return { ch: [], lost: [], inside: 0 };
  const idx = rosterIndex(), gone = new Set(goneList()), c0 = PL.c || [];
  const who = (n) => { const m = n && idx[norm(n)]; return m ? "id:" + m.id : "n:" + norm(n); };   // same roster member = same person, even if the name is written a bit differently
  /* where everyone is NOW: 👥 positions, overridden by the latest 📍 look-up (even before ✅ Use these positions is pressed) */
  const cur = D.m.map(([n, x, y], i) => gone.has(i) ? null : { n, x, y }), eid = entryIds(), byId = {}; eid.forEach((id, i) => { if (id && cur[i]) byId[id] = cur[i]; });
  const MP = MPv(); if (MP) for (const r of Object.values(MP.rows)) { if (!r.ok || r.x == null || r.y == null || (r.alliance && !/^nxs$/i.test(r.alliance))) continue;
    const c = byId[String(r.id)]; if (c) { c.x = r.x; c.y = r.y; } else cur.push({ n: r.name, x: r.x, y: r.y }); }
  /* Sherry 2026-11-11: the hive's layout never changes — the same city spots, same X:Y, same number. Only NAMES move:
     everyone who HAS a planned spot and whose castle is now on the hive (overlaps a planned spot) gets the spot they sit on
     (the one their castle covers most). People without a planned spot are ignored; people outside the hive keep their spot.
     An owner whose spot someone else took and who sits on no spot of their own is listed (no spot now). */
  const ov = (r, x, y) => { const dx = Math.abs(r[1] - x), dy = Math.abs(r[2] - y); return dx <= 1 && dy <= 1 ? (2 - dx) * (2 - dy) : 0; };
  const now = {}; cur.forEach((c) => { if (c && c.n) now[who(c.n)] = [c.x, c.y]; });
  const sit = {}; let inside = 0;
  /* EVERY member of ours whose castle sits on one of the hive's city spots counts — planned before or not (Sherry, 2026-11-11);
     only places that are not a planned city spot don't count */
  const seen = new Set();
  cur.forEach((c) => { if (!c || !c.n || seen.has(who(c.n))) return; seen.add(who(c.n));
    let best = -1, bo = 0; c0.forEach((r, pi) => { const o = ov(r, c.x, c.y); if (o > bo) { bo = o; best = pi; } });
    if (best < 0) return; inside++;
    if (!sit[best] || sit[best].o < bo) sit[best] = { n: c.n, o: bo }; });
  const got = new Set(Object.values(sit).map((v) => who(v.n)));
  const next = c0.map(([n, x, y], pi) => [sit[pi] ? sit[pi].n : n && got.has(who(n)) ? "" : n, x, y]);
  const lost = [];
  c0.forEach(([n], pi) => { if (!n || got.has(who(n))) return; const h = now[who(n)]; if (who(next[pi][0]) !== who(n) && !(next.some((r) => r[0] && who(r[0]) === who(n)))) lost.push(n); });
  const ch = c0.map(([n, x, y], pi) => ({ pi, n: next[pi][0], was: n, x, y })).filter((c) => who(c.n || "") !== who(c.was || "") || (c.n || "") !== (c.was || ""));
  return { ch: ch.filter((c) => c.n), lost, inside, next };
}
function adoptCard() {
  if (!MED() || !(MV && MV.plan)) return "";
  const a = adoptList();
  return `<div class="mm-add" style="margin:12px 0"><b>${esc(t("adT"))}</b> <span class="muted" style="font-size:12.5px">${esc(t("adHow"))}</span>
    <div style="margin-top:6px">${a.ch.length || btSide(a.next || MV.plan.c).length ? `<button type="button" class="btn small primary" id="mv_adopt">${esc(t("adBtn").replace("{n}", a.ch.length))}${btSide(a.next || MV.plan.c).length ? ` · 🐻 ${btSide(a.next || MV.plan.c).length}` : ""}</button>` : `<span class="muted" style="font-size:12.5px">${esc(t("adNone"))}</span>`} <span class="muted" style="font-size:12.5px">${esc(t("adCnt").replace("{n}", a.inside || 0).replace("{c}", a.ch.length))}</span></div>
    <div class="muted" style="font-size:12.5px;margin-top:4px">${esc(t("adSpots").replace("{n}", MV.plan.c.length).replace("{f}", MV.plan.c.filter(([q]) => q).length).replace("{e}", MV.plan.c.filter(([q]) => !q).length))}</div></div>`;
}
/* 🐻 group changed, spot not yet (Sherry 2026-11-18: after a Bear Trap time vote people change group — "the map should show who is
   changing group, so we know whose spot has to change"): a member ticked for ONE trap whose planned spot is on the OTHER trap's side
   gets a pink frame on the map (with the group they are in now) and is listed under it. Both ticked / BT3 / not ticked: not listed. */
for (const [l, o] of Object.entries({
  en: { misT: "🐻 Changed group — their spot is still on the other trap's side ({n}):", misNone: "🐻 Everyone's spot is on the side of their own Bear Trap group.", lgMis: "group changed, spot on the other trap's side" },
  zh: { misT: "🐻 換組了，位置還在另一個熊陷阱那一側（{n} 人）：", misNone: "🐻 每個人的位置都在自己那一組熊陷阱的那一側。", lgMis: "換組了，位置還在另一側" },
  pt: { misT: "🐻 Mudou de grupo — o lugar ainda está do lado da outra armadilha ({n}):", misNone: "🐻 O lugar de todos está do lado do seu grupo de Armadilha de Urso.", lgMis: "mudou de grupo, lugar do outro lado" },
  ar: { misT: "🐻 غيّر المجموعة — مكانه ما زال في جهة المصيدة الأخرى ({n}):", misNone: "🐻 مكان كل عضو في جهة مجموعة مصيدة الدب الخاصة به.", lgMis: "غيّر المجموعة والمكان في الجهة الأخرى" },
  ko: { misT: "🐻 조가 바뀌었는데 자리는 아직 다른 함정 쪽이에요 ({n}명):", misNone: "🐻 모두의 자리가 자기 곰 함정 조 쪽에 있어요.", lgMis: "조가 바뀜, 자리는 반대쪽" } })) Object.assign(T[l], o);
const MISC = "#ff4fd8";
const btMis = () => (MV && MV.plan ? btSide(MV.plan.c).filter((b) => b.had) : []);   // marked for the other trap only
function btMisHtml() {
  if (!(MV && MV.plan) || ((MV.plan.bt || []).length < 2)) return "";
  const l = btMis();
  return `<div class="mm-rs" id="mv_btmis">${l.length ? `<b>${esc(t("misT").replace("{n}", l.length))}</b> ${l.map((b) => `<span class="mm-chip" style="border:1.5px solid ${MISC}"><bdi>${esc(b.n)}</bdi> · BT${b.had}</span>`).join(" ")}` : esc(t("misNone"))}</div>`;
}
/* 🐻 after 📌: BT1 / BT2 follow the side of the plan each member's spot is on (closer to the plan's Bear Trap 1 or 2 — Sherry,
   2026-11-11; for NXS also BT3, the trap shared with nxs). Members ticked for both are left as they are. */
function btSide(c) {
  const pt = (MV.plan && MV.plan.bt) || [], idx = rosterIndex(), out = [];
  if (pt.length < 2) return out;
  /* NXS: the trap shared with nxs is our BT3 (Sherry 2026-11-25: "some should have gone to BT3 and were put in another group") — a spot
     nearest to it is a BT3 spot, not BT1 / BT2. Its place comes from nxs's plan (or nxs's traps on 🚩 Territory). */
  const traps = [["1", pt[0]], ["2", pt[1]]];
  if (WHO === "m") { const OL = otherLayer(), sh = OL && OL.o === "f" && OL.bt[F_SHARED_I]; if (sh) traps.push(["3", sh]); }
  for (const [n, x, y] of c) { const m = n && idx[norm(n)]; if (!m) continue;
    let k = "1", best = Infinity; for (const [key, q] of traps) { const d = Math.hypot(x + 1 - (q[0] + 1.5), y + 1 - (q[1] + 1.5)); if (d < best) { best = d; k = key; } }
    if (BTX().has(m.id, "3")) continue;   // already BT3: the spot doesn't change their marks
    const marks = ["1", "2"].filter((q) => BTX().has(m.id, q));
    if (marks.length > 1 || marks[0] === k) continue;
    out.push({ id: String(m.id), n, k, o: marks[0] || (k === "1" ? "2" : "1"), had: marks[0] || "", x, y }); }
  return out;
}
async function adoptGo() {
  if (!MED()) return; const a = adoptList(), bt = btSide(a.next || MV.plan.c); if (!a.ch.length && !bt.length) return;
  const l = a.ch.map((c) => `${c.n} → X:${c.x} Y:${c.y}${c.was ? ` (${t("adWas").replace("{n}", c.was)})` : ""}`).join("\n");
  const bl = bt.length ? "\n\n" + t("adBt").replace("{l}", bt.map((b) => `${b.n}: ${b.had ? "BT" + b.had : "—"} → BT${b.k}`).join("\n")) : "";
  if (!window.confirm(t("adQ").replace("{n}", a.ch.length).replace("{l}", l).replace("{lost}", a.lost.length ? t("adLost").replace("{l}", a.lost.join(", ")) : "") + bl)) return;
  MV.plan.c = a.next; SPOT = null; NOWAT = null;
  mvMsg = t("adDone").replace("{n}", a.ch.length) + " " + t("unsaved"); render(); renderMove();
  let ok = 0; for (const b of bt) { if (await BTX().set(b.id, b.k, true)) ok++; if (b.had) await BTX().set(b.id, b.o, false); }
  if (bt.length) { mvMsg = t("adDone").replace("{n}", a.ch.length) + " · " + t("adBtDone").replace("{n}", ok) + " " + t("unsaved"); render(); renderMove(); }
}
/* 🏠 our HQ follows the move (Sherry, 2026-11-11): once the plan's HQ step is ticked, the plan's new HQ is our HQ on
   🗺️ Map and here (data/kingdom-map.js keeps the old one; unticking puts it back) */
let HQ0 = null;
function hqFollow() {
  if (!G || !G.hq || !G.hq[0]) return; if (!HQ0) HQ0 = G.hq[0].slice();
  const h = MV && MV.plan && MV.st && MV.st.hq && (MV.plan.hq || [])[0], to = h ? [h[0], h[1]] : HQ0;
  if (G.hq[0][0] === to[0] && G.hq[0][1] === to[1]) return;
  G.hq[0] = to.slice(); try { if (window.KM_SHARED && KM_SHARED.hqMoved) KM_SHARED.hqMoved(); } catch (e) {}
}
function renderMove() {
  const el = $("mv_root"); if (!el || !D) return;
  const ed = MED(), dirty = mvSnap() !== MV_SAVED;
  let by = ""; try { by = localStorage.getItem("nxs-plan-by") || ""; } catch (e) {}
  const F = WHO === "f";
  el.innerHTML = `${whoNow()}${F ? `<div class="muted" style="font-size:12.5px;margin-bottom:8px">${esc(t("fNote"))}</div>` + mpCardF() + (MV.plan ? "" : `<div class="muted" style="margin-bottom:8px">${esc(t("noPlan"))}</div>`) : `${mpCard()}${MV.plan ? `<div id="mv_steps">${steps()}</div>` : `<div class="muted" style="margin-bottom:8px">${esc(t("noPlan"))}</div>`}
    ${optCard()}`}
    ${adoptCard()}${moveTable()}
    ${ed && MV.plan ? `<div class="mm-add" style="margin-top:12px"><b>${esc(t("addT"))}</b> <span class="muted" style="font-size:12.5px">${esc(t("addNote"))}</span>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px;align-items:center"><input class="inp" id="mv_an" list="mv_names" placeholder="${esc(t("name"))}" style="width:150px">
      <datalist id="mv_names">${[...new Set(D.m.map(([n]) => n).concat(MV.plan.c.map(([n]) => n).filter(Boolean)))].map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
      X <input class="inp" id="mv_ax" type="number" style="width:80px"> Y <input class="inp" id="mv_ay" type="number" style="width:80px">
      <button class="btn small primary" id="mv_aok">${esc(t("addOk"))}</button><button class="btn small" id="mv_adel">${esc(t("addDel"))}</button></div>
      ${MV.plan.c.some(([n]) => !n) ? `<details style="margin-top:6px"><summary class="muted" style="font-size:12.5px;cursor:pointer">${esc(t("freeList"))}</summary><div style="margin-top:4px">${MV.plan.c.filter(([n]) => !n).map(([, x, y]) => `<button class="btn small mv-slot" data-x="${x}" data-y="${y}">X:${x} Y:${y}</button>`).join(" ")}</div></details>` : ""}</div>` : ""}
    ${PUB != null && !F ? `<div class="mm-pub${PUB ? " on" : ""}" id="mv_pub"><b>${esc(t("pubT").replace("{s}", t(PUB ? "pubYes" : "pubNo")))}</b>${MED() && OFFICER.token ? ` <button type="button" class="btn small${PUB ? "" : " primary"}" id="mv_pubB"${pubBusy ? " disabled" : ""}>${esc(pubBusy ? t("pubSaving") : t(PUB ? "pubOff" : "pubOn"))}</button>` : ""}<div class="muted" style="font-size:12px;margin-top:2px">${esc(t("pubN"))}</div></div>` : ""}
    ${MV.plan ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center"><button type="button" class="btn" id="mv_exp">${esc(t("expB"))}</button><button type="button" class="btn" id="mv_png">${esc(t("pngB"))}</button>${MED() && (MV.plan.bt || []).length === 2 ? `<button type="button" class="btn" id="mv_swap">${esc(t("swapB"))}</button>` : ""}<span class="muted" style="font-size:12px">${esc(t("expN"))}</span></div>` : ""}
    ${ed ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center">
      <label class="btn" for="mv_file">${esc(t("imp"))}</label><input type="file" id="mv_file" accept=".json,.csv,.txt,application/json,text/csv,text/plain" hidden>
      ${MV.plan ? `<button class="btn" id="mv_pdel">${esc(t("impDel"))}</button>` : ""}
      ${dirty ? `<input class="inp" id="mv_byn" value="${esc(by)}" placeholder="${esc(t("by"))}" style="width:130px"><button class="btn primary" id="mv_save">${esc(t("save"))}</button>` : ""}
      <span class="muted" style="font-size:12.5px">${esc(mvMsg)}</span></div>
      <div class="muted" style="font-size:12px;margin-top:4px">${esc(t("impNote"))}</div>` : ""}`;
  bindSteps(el); if (F) bindMpF(el); else bindMp(el);
  bindOpt();
  if ($("mm_left")) $("mm_left").onchange = (e) => { onlyLeft = e.target.checked; renderMove(); };
  el.querySelectorAll(".mm-cp").forEach((b) => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.c); b.textContent = t("copied"); } catch (e) {} });
  if ($("mv_exp")) $("mv_exp").onclick = exportCsv;
  if ($("mv_png")) $("mv_png").onclick = (e) => exportPng(e.currentTarget);
  if ($("mv_pubB")) $("mv_pubB").onclick = () => pubSet(!PUB);
  if ($("mv_adopt")) $("mv_adopt").onclick = () => adoptGo();
  /* ⇄ the plan's Bear Trap 1 / 2 the other way round (the Mapper file had them swapped) — only the plan's traps; members' 🐻 BT marks stay */
  if ($("mv_swap")) $("mv_swap").onclick = () => { if (!MED() || !MV.plan || (MV.plan.bt || []).length !== 2) return;
    MV.plan.bt = [MV.plan.bt[1], MV.plan.bt[0]]; const st = MV.st = MV.st || {}; if (Array.isArray(st.bt)) st.bt = [st.bt[1], st.bt[0]];
    mvMsg = t("swapOk") + " " + t("unsaved"); render(); renderMove(); mapSync(); };
  el.querySelectorAll("[data-msort]").forEach((x) => x.onclick = () => { const k = x.dataset.msort;
    if (MSORT.k !== k) MSORT = { k, d: k === "name" ? 1 : -1 }; else if ((k === "name" ? 1 : -1) === MSORT.d) MSORT.d = -MSORT.d; else MSORT = { k: "", d: -1 };   // tap: ▼ → ▲ → off
    msortKeep(); renderMove(); info(); });
  el.querySelectorAll("input.mm-bt[data-bt]").forEach((c) => c.onchange = () => { BTX().set(c.dataset.bid, c.dataset.bt, c.checked); });
  el.querySelectorAll("[data-btcopy]").forEach((x) => x.onclick = async () => { const k = x.dataset.btcopy; if (k === "s") { const L = sharedBt(), text = `${t("btShared")} (${L.m.length + L.f.length})\nNXS (${L.m.length})\n${L.m.join("\n")}\n\nnxs (${L.f.length})\n${L.f.join("\n")}`;
      try { await navigator.clipboard.writeText(text); } catch (e) { const ta = document.createElement("textarea"); ta.value = text; el.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); } return; }
    const ms = ((roster && roster.members) || []).filter((m) => BTX().has(m.id, k)).sort((p, q) => (+q.power || 0) - (+p.power || 0));
    const text = `${t("bt" + k)} (${ms.length})\n` + ms.map((m) => m.name).join("\n");
    try { await navigator.clipboard.writeText(text); } catch (e) { const ta = document.createElement("textarea"); ta.value = text; el.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    x.textContent = t("btCopied"); setTimeout(() => { x.textContent = t("btCopy"); }, 1500); });
  el.querySelectorAll("[data-done]").forEach((c) => c.onchange = () => { if (!MED()) return; const k = c.dataset.done, set = new Set((MV.done || []).map(norm));
    if (c.checked) set.add(k); else set.delete(k); MV.done = [...set]; mvMsg = t("unsaved"); render(); renderMove(); });
  if (!ed) return;
  $("mv_file").onchange = async (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) importPlan(await f.text(), f.name); };
  if ($("mv_pdel")) $("mv_pdel").onclick = () => { if (!window.confirm(t("impDel") + "?")) return; MV = { plan: null, done: [], st: {} }; mvMsg = t("unsaved"); render(); renderMove(); mapSync(); };
  if ($("mv_save")) $("mv_save").onclick = saveMove;
  /* ➕ give someone a spot (or change it): the name takes an empty planned spot at that X Y, else a new spot is added */
  el.querySelectorAll(".mv-slot").forEach((b) => b.onclick = () => { $("mv_ax").value = b.dataset.x; $("mv_ay").value = b.dataset.y; $("mv_an").focus(); });
  if ($("mv_aok")) $("mv_aok").onclick = () => {
    const n = $("mv_an").value.trim(), x = +$("mv_ax").value, y = +$("mv_ay").value; if (!x || !y) return;
    const c = MV.plan.c, slot = c.find((r) => r[1] === x && r[2] === y); if (!n && slot) return;   // no name: only adds a new empty spot
    if (n) c.forEach((r) => { if (norm(r[0]) === norm(n)) r[0] = ""; });   // their old planned spot becomes free
    if (slot) slot[0] = n; else c.push([n, x, y]);
    mvMsg = `${n || "🧭"} → X:${x} Y:${y} · ${t("unsaved")}`; render(); renderMove(); };
  if ($("mv_adel")) $("mv_adel").onclick = () => { const n = $("mv_an").value.trim(); if (!n) return;
    MV.plan.c.forEach((r) => { if (norm(r[0]) === norm(n)) r[0] = ""; }); mvMsg = `${n} · ${t("unsaved")}`; render(); renderMove(); };
}
const u8b64 = (str) => { const u = new TextEncoder().encode(str); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const b64u8 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
async function saveMove(byArg) {
  if (!MED()) return;
  if (!OFFICER.token) { mvMsg = t("noKey"); renderMove(); return; }
  const by = (typeof byArg === "string" ? byArg : ($("mv_byn") ? $("mv_byn").value : "") || "").trim() || "?"; if (typeof byArg !== "string") try { localStorage.setItem("nxs-plan-by", by); } catch (e) {}
  mvMsg = t("saving"); renderMove();
  const next = { plan: MV.plan, done: MV.done || [], st: MV.st || {}, by, at: new Date().toISOString() };
  try {
    for (let attempt = 0; ; attempt++) {
      const f = await OFFICER.gh("GET", MV_PATH, null, OFFICER.token);
      try { await OFFICER.gh("PUT", MV_PATH, { message: `Moving plan (${by})`, content: u8b64(JSON.stringify(await OfficerData.seal(next)) + "\n"), sha: f ? f.sha : undefined, branch: "main" }, OFFICER.token); break; }
      catch (e) { if (e.message !== "busy" || attempt) throw e; }
    }
    MV = next; MV_SAVED = mvSnap(); mvMsg = savedT();
  } catch (e) { mvMsg = t(e.message === "auth" ? "errAuth" : e.message === "busy" ? "errBusy" : "errNet"); }
  renderMove();
}
async function loadMove() {
  let d = null;
  if (OFFICER.token) { try { const f = await OFFICER.gh("GET", MV_PATH, null, OFFICER.token); d = f ? await OfficerData.open(JSON.parse(b64u8(f.content))) : null; } catch (e) {} }
  if (!d) { try { d = await OfficerData.fetchJson(MV_PATH); } catch (e) {} }
  MV = d && d.plan ? { plan: d.plan, done: d.done || [], st: d.st || {}, by: d.by, at: d.at } : { plan: null, done: [], st: {} };
  MV_SAVED = mvSnap();
}
/* 📍 nxs positions (Sherry 2026-11-15: "the same button as NXS"): the same look-up for nxs's roster; their positions aren't a saved
   file, so newer X Y are used right away (nothing to ✅ / save). Without a press: the last look-up if it is newer than the daily roster. */
let POSF = null, posfBusy = false, posfMsg = "";
function fPosUse(live) {
  if (!live || !live.rows || !roster || !roster.members) return 0;
  if (roster.updated && Date.parse(live.fetched) <= Date.parse(roster.updated)) return 0;
  let n = 0; for (const m of roster.members) { const r = live.rows[String(m.id)]; if (r && r.x != null && r.y != null && (+m.x !== +r.x || +m.y !== +r.y)) { m.x = r.x; m.y = r.y; n++; } }
  D.m = roster.members.filter((m) => m.x != null && m.y != null && m.x !== "" && m.y !== "").map((m) => [m.name, +m.x, +m.y]); SAVED = snap(); return n;
}
function mpCardF() {
  const at = POSF && roster && (!roster.updated || Date.parse(POSF.fetched) > Date.parse(roster.updated)) ? POSF.fetched : roster && roster.updated;
  return `<div class="mm-add" id="mp_card" style="margin-bottom:12px"><b>${esc(t("mpT"))}</b>
    <div class="muted" style="font-size:12.5px;margin:4px 0">${esc(t("mpHowF"))}</div>
    <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><a class="btn small" href="https://mightpulse.com/map?kid=2189" target="_blank" rel="noopener">${esc(t("mpMap"))}</a>
    <button type="button" class="btn small primary" id="mp_posf"${posfBusy ? " disabled" : ""}>${esc(posfBusy ? t("mpBusy") : t("mpBtn"))}</button>${OFFICER.rosterNow ? " " + OFFICER.rosterNow.html("mp_rnf") : ""}
    ${at ? `<span class="muted" style="font-size:12.5px">${esc(t("mpGot").replace("{t}", fmtT(at)).replace("{n}", (D && D.m.length) || 0))}</span>` : ""}</div>
    ${posfMsg ? `<div class="muted" style="font-size:12.5px;margin-top:4px">${esc(posfMsg)}</div>` : ""}</div>`;
}
function bindMpF(el) {
  /* 🔄 Update roster now, for nxs too (Sherry 2026-11-17: nxs had no button). The same job refreshes both rosters; when it is done nxs's own roster is read again. */
  if (OFFICER.rosterNow && el.querySelector("#mp_rnf")) OFFICER.rosterNow.bind(el.querySelector("#mp_rnf"), () => roster && roster.updated, async () => { if (WHO !== "f") return;
    try { const r = await OfficerData.fetchJson("data/n2-roster-x7k2p9.json"); if (r && Array.isArray(r.members)) { roster = r; D.m = r.members.filter((m) => m.x != null && m.y != null && m.x !== "" && m.y !== "").map((m) => [m.name, +m.x, +m.y]); SAVED = snap(); } } catch (e) {}
    render(); renderMove(); });
  const b = el.querySelector("#mp_posf"); if (!b) return;
  b.onclick = async () => { posfBusy = true; posfMsg = ""; renderMove();
    const live = await posFetch(true, "f", (m) => { posfMsg = mpWaitTxt(m); renderMove(); }); posfBusy = false;
    if (live) { POSF = live; const n = fPosUse(live); posfMsg = t("mpMovedF").replace("{n}", n); } else posfMsg = t("mpErr");
    render(); renderMove(); };
}
/* 🐝 NXS / nxs switch (top of 👥 positions) */
const sideOf = () => (OFFICER.side ? OFFICER.side() : "");   // 🏰 an officer set to one alliance on 👥 sees that alliance only (no switch)
/* 🏰 which alliance is being planned, always in sight on the pages that are split by alliance (Sherry 2026-11-17: "very clear which side is being
   acted on" — but only here; the rest of the site never mentions the split). NXS = brown, nxs = teal; the map gets the same colour frame. */
const whoName = () => (WHO === "f" ? "nxs" : "NXS");
function whoNow() { return `<div class="who-now who-${WHO}">🏰 ${esc(t("whoNow"))} <b>${whoName()}</b></div>`; }
const savedT = () => t("saved") + " · 🏰 " + whoName();   // a save says which alliance's plan it went to
function whoBar() { return ""; }   // the switch moved to the top bar (one for the whole page, 2026-11-17)
function bindWho(el) { el.querySelectorAll("[data-hw]").forEach((b) => b.onclick = () => setWho(b.dataset.hw)); }
const keepSlot = () => ({ D, SAVED, MV, MV_SAVED, roster, mvMsg, msg, MV_PATH });
function useSlot(o) { ({ D, SAVED, MV, MV_SAVED, roster, mvMsg, msg, MV_PATH } = o); SEL = null; SPOT = null; NOWAT = null; }
async function loadF() {
  let r = null; try { r = await OfficerData.fetchJson("data/n2-roster-x7k2p9.json"); } catch (e) {}
  roster = r && Array.isArray(r.members) ? r : { members: [] };
  const KS = window.KM_SHARED, f = KS && KS.farmPL ? KS.farmPL() : { bt: [] };
  D = { m: roster.members.filter((m) => m.x != null && m.y != null && m.x !== "" && m.y !== "").map((m) => [m.name, +m.x, +m.y]), bt: (f.bt || []).map((b) => b.slice(0, 2)) }; SAVED = snap();
  msg = roster.members.length ? "" : t("fNoRoster");
  try { const l = await posFetch(false, "f"); if (l) { POSF = l; fPosUse(l); } } catch (e) {}   // the last 📍 look-up, if newer than the daily roster
  MV_PATH = MV_PATH_F; await loadMove(); mvMsg = ""; D.bt = btOrderF(D.bt, MV && MV.plan); SAVED = snap();
  if (OFFICER.can("move", "view")) OFFICER.BTF.load();
}
let whoBusy = false;
async function setWho(w) {
  const sd = sideOf(); if (sd && w !== sd) return;
  if (w === WHO || whoBusy || !D) return; whoBusy = true;
  try { await autoSave(); } catch (e) {}   // an unsaved change goes to its own plan first
  SLOT[WHO] = keepSlot(); WHO = w; if (OFFICER.setWho) OFFICER.setWho(w);   // 🚩 Territory opens on the same alliance
  if (SLOT[w]) useSlot(SLOT[w]); else { SEL = null; SPOT = null; NOWAT = null; mvMsg = ""; msg = ""; if (w === "f") { $("km_members").innerHTML = whoBar() + `<div class="muted">…</div>`; await loadF(); } }
  whoBusy = false; if ($("hp_root")) $("hp_root").hidden = w === "f"; OPTN = null; OPTR = null;
  render(); renderMove(); mapSync();
}
/* the 🚚 tab: needs the map tab's data (positions, banners, obstacles), so that one starts first (hidden) */
async function initMove() {
  const el = $("mv_root"); if (!el) return;
  lang = OFFICER.lang || lang;   // opened as the first tab (e.g. after the alliance switch reloads the page): the page language, not "en" (2026-11-18 — title and rules stayed English)
  $("mv_title").textContent = t("mvPage"); $("mv_intro").textContent = t("mvIntro"); rulesCard();
  if (!(window.OfficerData && OfficerData.ready && OfficerData.ready())) { el.innerHTML = `<div class="muted">${esc(t("locked"))}</div>`; return; }
  if (OFFICER.ensure) await OFFICER.ensure("map");
  for (let i = 0; i < 50 && !D; i++) await new Promise((r) => setTimeout(r, 100));
  await loadMove(); render(); renderMove(); mapSync(); bgLoad();
  try { if ((OFFICER.who ? OFFICER.who() : sideOf()) === "f") await setWho("f"); } catch (e) {}
  pubLoad().then(() => renderMove());
  if (window.HivePlanner) HivePlanner.init();   // 📐 auto plan from a Mapper layout
}
/* 📘 hive rules (from public guides + what officers checked in game), shown above the move table */
function rulesCard() { const c = $("mv_rules"); if (!c) return; c.querySelector("summary").textContent = t("rulesT"); c.querySelector("ol").innerHTML = (T[lang] || T.en).rules.map((x) => `<li>${esc(x)}</li>`).join(""); }
function setLang(l) { lang = l; if (window.HivePlanner && $("hp_root") && $("hp_root").innerHTML) HivePlanner.setLang(l); if (D) render(); if ($("mv_title")) { $("mv_title").textContent = t("mvPage"); $("mv_intro").textContent = t("mvIntro"); rulesCard(); } if (D && $("mv_root") && $("mv_root").innerHTML) renderMove(); }
let rT = 0;
function refresh() { clearTimeout(rT); rT = setTimeout(() => { if (D) { draw(); const st = $("mv_steps"); if (st && MV.plan) { st.innerHTML = steps(); bindSteps(st); } } }, 150); }   // the map tab's banners / obstacles changed
/* 💾 auto save (Sherry, 2026-11-05: "I'm afraid I'll forget to save"): 8 s after the last change, 👥 Member positions and the
   🚚 moving plan save themselves (and right away when the page is hidden / closed). Only for officers who may edit and have the
   GitHub key; the 💾 Save button stays for saving at once. Each save is one commit, so changes in a row are saved together. */
const AUTO_MS = 8000; let autoT = 0, autoBusy = false;
const autoBy = () => { let b = ""; try { b = localStorage.getItem("nxs-plan-by") || ""; } catch (e) {} return b || (OFFICER.user && OFFICER.user.name) || "auto"; };
const posDirty = () => !!D && ED() && snap() !== SAVED && msg !== t("saving");
const mvDirty = () => !!MV && MED() && MV.plan !== undefined && mvSnap() !== MV_SAVED && mvMsg !== t("saving");
async function autoSave() {
  clearTimeout(autoT); autoT = 0; if (autoBusy || !OFFICER.token) return;
  autoBusy = true;
  try { if (posDirty()) await save(autoBy()); if (mvDirty()) await saveMove(autoBy()); } finally { autoBusy = false; }
  if (posDirty() || mvDirty()) autoKick();   // changed again while saving
}
function autoKick() { if (!OFFICER.token || !(posDirty() || mvDirty())) return; clearTimeout(autoT); autoT = setTimeout(autoSave, AUTO_MS); }
{ const r0 = render, m0 = renderMove;
  render = function () { const x = r0.apply(this, arguments); if (!autoBusy) autoKick(); return x; };
  renderMove = function () { const x = m0.apply(this, arguments); if (!autoBusy) autoKick(); return x; }; }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && autoT) autoSave(); });
window.addEventListener("pagehide", () => { if (autoT) autoSave(); });
window.MemberMap = { cities: () => { const { D } = NX(); return D && D.m ? D.m.map((m) => [m[0], m[1], m[2]]) : []; }, traps: () => { const { D } = NX(); return D && D.bt ? D.bt.map((b) => [b[0], b[1]]) : []; },
  hivePlan: () => { const { MV } = NX(); return MV && MV.plan ? { c: (MV.plan.c || []).map((c) => [c[0] || "", c[1], c[2]]), bt: (MV.plan.bt || []).map((b) => [b[0], b[1]]), hq: (MV.plan.hq || []).map((h) => [h[0], h[1]]) } : null; }, init, setLang, refresh, importPlan, ticked, tickedF, planF, bgLoad, whoChanged: () => { OPTN = null; OPTR = null; renderOptNow(); } };   // importPlan: 📐 the auto planner (js/officer/planner.js) hands its blueprint over
const whoSync = () => { try { const w = OFFICER.who ? OFFICER.who() : sideOf() || localStorage.getItem("nxs-hive-who"); if ((w === "m" || w === "f") && w !== WHO) return setWho(w); } catch (e) {} };   // follows 👥 (one alliance only) and the last pick on 🚩 Territory
window.addEventListener("nxs-perms", () => { if (D) whoSync(); });
window.addEventListener("nxs-who", () => { if (D) whoSync(); });   // 🏰 the top-bar switch
OFFICER_PAGES.move = { init: initMove, onShow: () => { if (D && MV) { renderMove(); whoSync(); } }, applyTexts: () => {}, setLang };
})();
