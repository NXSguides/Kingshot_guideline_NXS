/* 🧮 Rally calculator (🐻 Bear Hunt + 🪓 Viking Vengeance) — the public page bear-calculator.html, which gives it OFFICER.lang / OFFICER.util / OFFICER_PAGES.
   2026-12-10 (Sherry): the whole calculator was replaced by the method of a member's spreadsheet ("AUTO BEAR RALLY v2"). Its logic is copied
   EXACTLY — cell by cell, the cell names are in the comments of calc() — including the things we still have to ask its author about (ratios are
   rounded UP, so a type can come out slightly above what you own; "training" adds the same number to all three troop types; the Viking totals do
   not count the HQ squad). Change the maths only after that talk. The old calculator (sliders, auto split, generation presets) is gone.
   Everything stays in this browser (localStorage); nothing is uploaded. */
(function () {
const $ = (id) => document.getElementById(id);
const esc = OFFICER.util.esc;
const LS = "nxs-bt-v3";
const DEF = { tab: "bear",
  tr: [["", "", ""], ["", "", ""], ["", "", ""]],   // infantry / cavalry / archers × T10 / T9 / other
  trainCap: "", trainN: "",                          // C9 × C10 → "EXTRA", added to each of the three types
  noHero: "", heroInc: "",                           // C13, C14
  dance: 0, savage: 0,                               // Valora: Dance of the Hunt (rally +30,000 / Lv → C15), Savage Advantage (own squad +3,000 / Lv → C16)
  rallyBuff: false, castle: false, castleInc: 2500,  // C17, C18, C19
  rally: "",                                         // C12 (only shown: Bear rally size = C12 + C15)
  bear: { main: true, join: 4, heroes: [3, 3, 3, 3, 3, 3, 3], minInf: 3, minCav: 5, max: "" },                 // K3, K4, L7:L13, T3, T4, W3
  vik: { hq: true, join: 6, heroes: [3, 3, 3, 3, 3, 3], hqHeroes: 1, maxInf: 60, max: "", hqMax: 76000 } };    // K17, K18, L21:L26, L29, T17, W17, W18
let S = JSON.parse(JSON.stringify(DEF)), LIM = {};
try { const o = JSON.parse(localStorage.getItem(LS)); if (o && o.tr) S = { ...S, ...o, bear: { ...DEF.bear, ...(o.bear || {}) }, vik: { ...DEF.vik, ...(o.vik || {}) } }; } catch (e) {}
try { if (!localStorage.getItem(LS)) { const old = JSON.parse(localStorage.getItem("nxs-bt-v2"));   // the old calculator's numbers: troop totals go to "other", rally number and Valora level stay
  if (old) { (old.troops || []).forEach((v, i) => { if (+v > 0 && S.tr[i]) S.tr[i][2] = +v; }); if (+old.rally > 0) S.rally = +old.rally; if (+old.savage > 0) S.savage = +old.savage; } } } catch (e) {}
fetch("data/limits.json?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) { LIM = d; if ($("bt_out")) render(); } }).catch(() => {});
let lang = OFFICER.lang;

/* ---------- the spreadsheet, cell by cell ---------- */
const num = (v) => { const n = +String(v == null ? "" : v).replace(/[,\s]/g, ""); return isFinite(n) && n > 0 ? n : 0; };
const RU = (x, d) => { const m = 10 ** d; return Math.ceil(x * m - 1e-9) / m; };   // Excel ROUNDUP
const RD = (x, d) => { const m = 10 ** d; return Math.round(x * m + 1e-9) / m; };  // Excel ROUND
function calc(s) {
  const extra = num(s.trainCap) * num(s.trainN);                                             // F5:F7 = C9 * C10
  const G = s.tr.map((r) => r.reduce((a, v) => a + num(v), 0) + extra), GT = G[0] + G[1] + G[2];   // G5:G7, G9
  const C13 = num(s.noHero), C14 = num(s.heroInc), C15 = 30000 * (+s.dance || 0), C16 = 3000 * (+s.savage || 0);
  const buff = s.rallyBuff ? 0.1 : 0, cb = s.castle ? num(s.castleInc) : 0;
  const out = { G, GT, pct: G.map((g) => (GT ? g / GT : 0)), extra, bearRally: num(s.rally) + C15, C15, C16 };   // H5:H7, C21 = C12 + C15
  /* 🐻 BEAR HUNT (rows 7–13): MR = my own rally, BT1…BT6 = the rallies I join */
  { const b = s.bear, T3 = num(b.minInf) / 100, T4 = num(b.minCav) / 100, W4 = 1 - T4 - T3, W3 = num(b.max);   // W4 = 1 − T4 − T3
    const n = (b.main ? 1 : 0) + Math.min(6, Math.max(0, +b.join || 0)), rows = [];
    for (let i = 0; i < 7; i++) {
      if (!(i === 0 ? b.main : (+b.join || 0) >= i)) continue;                             // K7 / K8:K13
      const L = Math.min(3, Math.max(0, +b.heroes[i] || 0));
      const M = (C13 + C14 * L + C16 + cb) * (1 + buff);                                   // M
      const N = W3 || M, O = M ? N / M : 0;                                                // N, O
      const P = T3;                                                                        // P
      const R = N && n ? Math.min(W4, RU(G[2] / n / N, 2)) : 0;                            // R
      const Q = N && n ? Math.min(1 - R - P, RU(G[1] / n / N, 2)) : 0;                     // Q
      const pc = [RD(O * P, 2), RD(O * Q, 2), RD(O * R, 2)];                               // S, U, W
      rows.push({ k: i === 0 ? "mr" : "bt", n: i, i, L, M, N, pc, q: pc.map((p) => M * p) });   // T, V, X
    }
    out.bear = { rows, sum: [0, 1, 2].map((t) => rows.reduce((a, r) => a + r.q[t], 0)) };  // T14, V14, X14
  }
  /* 🪓 VIKING VENGEANCE (rows 21–26 + 29): VK1…VK6 = the squads I send out, HQ = my squad in the Alliance HQ. No archers (column R is empty). */
  { const v = s.vik, T17 = num(v.maxInf) / 100, W17 = num(v.max), W18 = num(v.hqMax), K18 = Math.min(6, Math.max(0, +v.join || 0)), rows = [];
    const one = (L, lim, hq) => { const M = (C13 + C14 * L + cb) * (1 + buff), N = lim || M, O = M ? N / M : 0;   // M (no Valora here), N, O
      const P = N && K18 ? Math.min(T17, RU(G[0] / K18 / N, 2)) : 0;                       // P
      const Q = N && K18 ? Math.min(1 - 0 - P, RU(G[1] / K18 / N, 2)) : 0;                 // Q (R = 0)
      const pc = [RD(O * P, 2), RD(O * Q, 3), 0];                                          // S (2 places), U (3 places)
      return { L, M, N, pc, q: [M * pc[0], M * pc[1], 0], hq }; };
    for (let i = 1; i <= 6; i++) if (K18 >= i) rows.push({ k: "vk", n: i, i: i - 1, ...one(Math.min(3, Math.max(0, +v.heroes[i - 1] || 0)), W17, false) });
    const hq = v.hq ? { k: "hq", n: 0, i: -1, ...one(Math.min(3, Math.max(0, +v.hqHeroes || 0)), W18, true) } : null;   // row 29
    out.vik = { rows, hq, sum: [0, 1, 2].map((t) => rows.reduce((a, r) => a + r.q[t], 0)) };   // T27, V27, X27 — the HQ squad is NOT in these sums
  }
  return out;
}

/* ---------- words ---------- */
const TX = {
  en: { title: "🧮 Rally calculator", sub: "How many of each troop type to put in every squad. Saved on this device only.", tBear: "🐻 Bear Hunt", tVik: "🪓 Viking Vengeance",
    hTroops: "My troops", inf: "Infantry", cav: "Cavalry", arc: "Archers", other: "Other", total: "Total", all: "All troops",
    hCap: "My squad size", noHero: "Squad size without heroes", heroInc: "Added by each hero", rallyBuff: "Rally buff (+10%)", castle: "Castle buff (+{n})",
    capHint: "Take one squad, remove all heroes and read the size; add one hero and see how much it grows.",
    hVal: "Valora", dance: "Dance of the Hunt (my Bear rally +30,000 / Lv)", savage: "Savage Advantage (my own squad in Bear Hunt +3,000 / Lv)", locked: "Not unlocked",
    hBear: "My rallies", main: "I open a rally", join: "Rallies I join", rally: "My rally capacity", bearRally: "Bear rally size with Valora: {n}",
    hVik: "My squads", hq: "I put a squad in the Alliance HQ", vjoin: "Squads I send out",
    hOut: "Put this in each squad", mr: "👑 My rally", bt: "Join {n}", vk: "Squad {n}", hqName: "🏰 Alliance HQ", heroes: "Heroes", size: "Squad size", limit: "limit {n}",
    sum: "{a} of {b}", empty: "Fill in your troops and your squad size to see the squads.", none: "No squads — turn on a rally or raise the number.",
    use: "Used", ofMine: "of mine", over: "{n} more than you have", left: "{n} left", hqNot: "The Alliance HQ squad is not counted in the bars above.",
    hAdv: "⚙️ Fine tuning", minInf: "Infantry in each squad", minCav: "Cavalry at least", maxArc: "Archers at most: {n}%", max: "Most troops in one squad", maxNone: "no limit",
    useLim: "Use the alliance limit ({n})", maxInf: "Infantry at most", hqMax: "Most troops in the HQ squad", castleInc: "Castle buff adds",
    trainCap: "Troops per training", trainN: "Trainings before the event", trainNote: "Adds {n} to each of the three troop types.",
    copy: "📋 Copy", copied: "Copied ✓",
    hHow: "How it works", how: ["Archers are shared evenly over all your Bear squads, up to the most archers a squad may hold.", "Infantry is kept at the small share set in Fine tuning; cavalry fills what is left, as far as your cavalry goes.", "Viking Vengeance: no archers. Infantry and cavalry are shared evenly over the squads you send out.", "A squad's size = (size without heroes + heroes × added by each hero + Valora + castle buff) × rally buff.", "Shares are rounded up to whole percent, so a total can come out a little above what you own."] },
  zh: { title: "🧮 集結計算機", sub: "每支部隊各放多少兵。只存在這台裝置上。", tBear: "🐻 狩獵巨熊", tVik: "🪓 維京人的掠奪",
    hTroops: "我的兵力", inf: "步兵", cav: "騎兵", arc: "弓兵", other: "其他", total: "合計", all: "全部兵力",
    hCap: "我的部隊容量", noHero: "沒有英雄時的部隊容量", heroInc: "每位英雄增加", rallyBuff: "集結加成（+10%）", castle: "城堡加成（+{n}）",
    capHint: "拿一支部隊，把英雄全部拿掉看容量；再放一位英雄，看增加多少。",
    hVal: "維拉", dance: "狩獵之舞（我開的巨熊集結 +30,000／級）", savage: "人數優勢（我自己在狩獵巨熊的部隊 +3,000／級）", locked: "未解鎖",
    hBear: "我的集結", main: "我自己開集結", join: "我參加幾個集結", rally: "我的集結容量", bearRally: "加上維拉後的巨熊集結容量：{n}",
    hVik: "我的部隊", hq: "我派一支部隊進聯盟總部", vjoin: "我派出幾支部隊",
    hOut: "每支部隊這樣放", mr: "👑 我的集結", bt: "參加 {n}", vk: "部隊 {n}", hqName: "🏰 聯盟總部", heroes: "英雄", size: "部隊容量", limit: "上限 {n}",
    sum: "{a} / {b}", empty: "填好兵力和部隊容量，就會算出每支部隊。", none: "沒有部隊——打開集結或把數量調高。",
    use: "已用", ofMine: "（我有的）", over: "比你有的多 {n}", left: "剩 {n}", hqNot: "聯盟總部那支部隊沒有算進上面的用量。",
    hAdv: "⚙️ 細部調整", minInf: "每支部隊的步兵", minCav: "騎兵最少", maxArc: "弓兵最多：{n}%", max: "每支部隊最多兵數", maxNone: "不限",
    useLim: "用聯盟上限（{n}）", maxInf: "步兵最多", hqMax: "總部那支部隊最多兵數", castleInc: "城堡加成增加",
    trainCap: "每次訓練的兵數", trainN: "活動前再訓練幾次", trainNote: "三種兵各加 {n}。",
    copy: "📋 複製", copied: "已複製 ✓",
    hHow: "怎麼算的", how: ["弓兵平均分給所有巨熊部隊，放到一支部隊能放的弓兵上限為止。", "步兵維持在「細部調整」設定的小比例；騎兵補滿剩下的空間，補到你的騎兵用完為止。", "維京人的掠奪：不放弓兵。步兵和騎兵平均分給派出去的部隊。", "部隊容量 =（沒有英雄的容量 + 英雄數 × 每位英雄增加 + 維拉 + 城堡加成）× 集結加成。", "比例會無條件進位到整數 %，所以合計可能比你實際有的兵多一點。"] },
  ko: { title: "🧮 집결 계산기", sub: "부대마다 병종을 얼마나 넣을지 계산해. 이 기기에만 저장돼.", tBear: "🐻 자이언트 베어 사냥", tVik: "🪓 바이킹의 약탈",
    hTroops: "내 병력", inf: "보병", cav: "기병", arc: "궁병", other: "기타", total: "합계", all: "전체 병력",
    hCap: "내 부대 수용량", noHero: "영웅 없을 때 부대 수용량", heroInc: "영웅 1명당 증가", rallyBuff: "집결 버프 (+10%)", castle: "캐슬 버프 (+{n})",
    capHint: "부대 하나에서 영웅을 모두 빼고 수용량을 봐. 영웅 한 명을 넣고 얼마나 늘어나는지 확인해.",
    hVal: "베라", dance: "사냥의 춤 (내 베어 집결 +30,000 / Lv)", savage: "수적 우위 (자이언트 베어 사냥에서 내 부대 +3,000 / Lv)", locked: "미해제",
    hBear: "내 집결", main: "내가 집결을 연다", join: "참여하는 집결 수", rally: "내 집결 수용량", bearRally: "베라 포함 베어 집결 규모: {n}",
    hVik: "내 부대", hq: "연맹 본부에 부대 하나를 넣는다", vjoin: "내보내는 부대 수",
    hOut: "부대마다 이렇게 넣어", mr: "👑 내 집결", bt: "참여 {n}", vk: "부대 {n}", hqName: "🏰 연맹 본부", heroes: "영웅", size: "부대 수용량", limit: "한도 {n}",
    sum: "{a} / {b}", empty: "병력과 부대 수용량을 입력하면 부대별로 계산돼.", none: "부대가 없어 — 집결을 켜거나 수를 늘려.",
    use: "사용", ofMine: "(내 병력 중)", over: "가진 것보다 {n} 많음", left: "{n} 남음", hqNot: "연맹 본부 부대는 위 사용량에 들어가지 않아.",
    hAdv: "⚙️ 세부 조정", minInf: "부대마다 보병", minCav: "기병 최소", maxArc: "궁병 최대: {n}%", max: "부대 하나의 최대 병력", maxNone: "제한 없음",
    useLim: "연맹 한도 사용 ({n})", maxInf: "보병 최대", hqMax: "본부 부대의 최대 병력", castleInc: "캐슬 버프 증가량",
    trainCap: "훈련 1회 병력", trainN: "이벤트 전 훈련 횟수", trainNote: "세 병종에 각각 {n} 추가.",
    copy: "📋 복사", copied: "복사됨 ✓",
    hHow: "계산 방식", how: ["궁병은 모든 베어 부대에 고르게 나누고, 한 부대가 담을 수 있는 궁병 한도까지 넣어.", "보병은 세부 조정에서 정한 작은 비율로 두고, 남는 자리는 기병으로 채워. 기병이 다 떨어질 때까지.", "바이킹의 약탈: 궁병은 넣지 않아. 보병과 기병을 내보내는 부대에 고르게 나눠.", "부대 수용량 = (영웅 없는 수용량 + 영웅 수 × 영웅 1명당 증가 + 베라 + 캐슬 버프) × 집결 버프.", "비율은 % 단위로 올림하기 때문에 합계가 가진 병력보다 조금 많게 나올 수 있어."] },
  pt: { title: "🧮 Calculadora de rally", sub: "Quantas tropas de cada tipo colocar em cada esquadrão. Salvo só neste aparelho.", tBear: "🐻 Caça ao Urso", tVik: "🪓 Vingança Viking",
    hTroops: "Minhas tropas", inf: "Infantaria", cav: "Cavalaria", arc: "Arquearia", other: "Outras", total: "Total", all: "Todas as tropas",
    hCap: "Tamanho do meu esquadrão", noHero: "Tamanho do esquadrão sem heróis", heroInc: "Cada herói acrescenta", rallyBuff: "Bônus de rally (+10%)", castle: "Bônus do castelo (+{n})",
    capHint: "Pegue um esquadrão, tire todos os heróis e veja o tamanho; coloque um herói e veja quanto aumenta.",
    hVal: "Valora", dance: "Dança da Caçada (meu rally do Urso +30.000 / Nv)", savage: "Vantagem Selvagem (meu próprio esquadrão na Caça ao Urso +3.000 / Nv)", locked: "Não liberada",
    hBear: "Meus rallies", main: "Eu abro um rally", join: "Rallies em que eu entro", rally: "Capacidade do meu rally", bearRally: "Tamanho do rally do Urso com a Valora: {n}",
    hVik: "Meus esquadrões", hq: "Coloco um esquadrão no QG da Aliança", vjoin: "Esquadrões que eu envio",
    hOut: "Coloque isto em cada esquadrão", mr: "👑 Meu rally", bt: "Entrada {n}", vk: "Esquadrão {n}", hqName: "🏰 QG da Aliança", heroes: "Heróis", size: "Tamanho do esquadrão", limit: "limite {n}",
    sum: "{a} de {b}", empty: "Preencha suas tropas e o tamanho do esquadrão para ver os esquadrões.", none: "Nenhum esquadrão — ative um rally ou aumente o número.",
    use: "Usado", ofMine: "das minhas", over: "{n} a mais do que você tem", left: "sobram {n}", hqNot: "O esquadrão do QG da Aliança não entra nas barras acima.",
    hAdv: "⚙️ Ajuste fino", minInf: "Infantaria em cada esquadrão", minCav: "Cavalaria no mínimo", maxArc: "Arquearia no máximo: {n}%", max: "Máximo de tropas em um esquadrão", maxNone: "sem limite",
    useLim: "Usar o limite da aliança ({n})", maxInf: "Infantaria no máximo", hqMax: "Máximo de tropas no esquadrão do QG", castleInc: "O bônus do castelo acrescenta",
    trainCap: "Tropas por treinamento", trainN: "Treinamentos antes do evento", trainNote: "Soma {n} a cada um dos três tipos de tropa.",
    copy: "📋 Copiar", copied: "Copiado ✓",
    hHow: "Como funciona", how: ["A arquearia é dividida por igual entre todos os seus esquadrões do Urso, até o máximo de arquearia que um esquadrão pode levar.", "A infantaria fica na pequena parte definida no Ajuste fino; a cavalaria preenche o resto, até onde a sua cavalaria alcança.", "Vingança Viking: sem arquearia. Infantaria e cavalaria são divididas por igual entre os esquadrões enviados.", "Tamanho do esquadrão = (tamanho sem heróis + heróis × acréscimo por herói + Valora + bônus do castelo) × bônus de rally.", "As partes são arredondadas para cima em % inteiros, então um total pode sair um pouco acima do que você tem."] },
  ar: { title: "🧮 حاسبة الحشد", sub: "كم تضع من كل نوع من القوات في كل فرقة. يُحفظ على هذا الجهاز فقط.", tBear: "🐻 صيد الدببة", tVik: "🪓 انتقام الفايكنغ",
    hTroops: "قواتي", inf: "المشاة", cav: "الفرسان", arc: "الرماة", other: "أخرى", total: "المجموع", all: "كل القوات",
    hCap: "حجم فرقتي", noHero: "حجم الفرقة بدون أبطال", heroInc: "ما يضيفه كل بطل", rallyBuff: "تعزيز الحشد (+10%)", castle: "تعزيز القلعة (+{n})",
    capHint: "خذ فرقة واحدة، أزل كل الأبطال واقرأ الحجم؛ ثم أضف بطلاً واحداً وانظر كم يزيد.",
    hVal: "فالورا", dance: "رقصة الصيد (حشدي على الدب +30,000 / مستوى)", savage: "الأفضلية الوحشية (فرقتي أنا في صيد الدببة +3,000 / مستوى)", locked: "غير مفتوحة",
    hBear: "حشودي", main: "أفتح حشداً بنفسي", join: "الحشود التي أنضم إليها", rally: "سعة حشدي", bearRally: "حجم حشد الدب مع فالورا: {n}",
    hVik: "فرقي", hq: "أضع فرقة في مقر التحالف", vjoin: "الفرق التي أرسلها",
    hOut: "ضع هذا في كل فرقة", mr: "👑 حشدي", bt: "انضمام {n}", vk: "الفرقة {n}", hqName: "🏰 مقر التحالف", heroes: "الأبطال", size: "حجم الفرقة", limit: "الحد {n}",
    sum: "{a} من {b}", empty: "أدخل قواتك وحجم فرقتك لترى الفرق.", none: "لا توجد فرق — فعّل حشداً أو ارفع العدد.",
    use: "المستخدم", ofMine: "من قواتي", over: "أكثر مما تملك بـ {n}", left: "يتبقى {n}", hqNot: "فرقة مقر التحالف غير محسوبة في الأشرطة أعلاه.",
    hAdv: "⚙️ ضبط دقيق", minInf: "المشاة في كل فرقة", minCav: "الفرسان على الأقل", maxArc: "الرماة على الأكثر: {n}%", max: "أقصى قوات في الفرقة الواحدة", maxNone: "بلا حد",
    useLim: "استخدم حد التحالف ({n})", maxInf: "المشاة على الأكثر", hqMax: "أقصى قوات في فرقة المقر", castleInc: "تعزيز القلعة يضيف",
    trainCap: "القوات في كل تدريب", trainN: "عدد التدريبات قبل الحدث", trainNote: "يضيف {n} إلى كل نوع من الأنواع الثلاثة.",
    copy: "📋 نسخ", copied: "تم النسخ ✓",
    hHow: "كيف تعمل", how: ["يُوزَّع الرماة بالتساوي على كل فرقك في صيد الدببة، حتى أقصى ما تحمله الفرقة من الرماة.", "تبقى المشاة عند النسبة الصغيرة المحددة في الضبط الدقيق؛ والفرسان يملؤون الباقي بقدر ما لديك من فرسان.", "انتقام الفايكنغ: بلا رماة. تُوزَّع المشاة والفرسان بالتساوي على الفرق التي ترسلها.", "حجم الفرقة = (الحجم بدون أبطال + عدد الأبطال × ما يضيفه كل بطل + فالورا + تعزيز القلعة) × تعزيز الحشد.", "تُقرَّب النسب إلى الأعلى بالنسبة المئوية الصحيحة، لذلك قد يزيد المجموع قليلاً عما تملك."] },
};
const tr = (k, o) => { let s = (TX[lang] && TX[lang][k]) ?? TX.en[k] ?? k; if (o && typeof s === "string") for (const [a, b] of Object.entries(o)) s = s.replace("{" + a + "}", b); return s; };
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const TYPES = ["inf", "cav", "arc"], TCLS = ["t0", "t1", "t2"];

/* ---------- page ---------- */
const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} };
const stepper = (key, v, min, max) => `<span class="bt-step" data-step="${key}" data-min="${min}" data-max="${max}"><button type="button" class="btn small" data-d="-1"${v <= min ? " disabled" : ""}>−</button><b>${v}</b><button type="button" class="btn small" data-d="1"${v >= max ? " disabled" : ""}>＋</button></span>`;
const numIn = (key, v, ph) => `<input class="inp" data-k="${key}" type="text" inputmode="numeric" autocomplete="off" value="${v === "" || v == null ? "" : esc(String(v))}"${ph ? ` placeholder="${esc(ph)}"` : ""}>`;
const toggle = (key, on, label) => `<label class="bt-tg"><input type="checkbox" data-t="${key}"${on ? " checked" : ""}><span>${esc(label)}</span></label>`;
const lvSel = (key, v) => `<select class="inp" data-k="${key}">${Array.from({ length: 11 }, (_, i) => `<option value="${i}"${+v === i ? " selected" : ""}>${i ? "Lv." + i : esc(tr("locked"))}</option>`).join("")}</select>`;
const get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), S);
const set = (path, v) => { const ks = path.split("."), last = ks.pop(); ks.reduce((o, k) => o[k], S)[last] = v; };

function shell() {
  const bear = S.tab !== "vik";
  $("bt_title").textContent = tr("title"); $("bt_sub").textContent = tr("sub");
  $("bt_tabs").innerHTML = `<button type="button" class="btn${bear ? " primary" : ""}" id="bt_tabBear" data-tab="bear">${esc(tr("tBear"))}</button><button type="button" class="btn${bear ? "" : " primary"}" id="bt_tabVik" data-tab="vik">${esc(tr("tVik"))}</button>`;
  $("bt_in").innerHTML = `
    <div class="card" id="bt_troops"><h3>${esc(tr("hTroops"))}</h3>
      <div class="bt-tb"><span></span><span>T10</span><span>T9</span><span>${esc(tr("other"))}</span><span class="r">${esc(tr("total"))}</span>
        ${TYPES.map((k, i) => `<b class="${TCLS[i]}">${esc(tr(k))}</b>${[0, 1, 2].map((j) => numIn(`tr.${i}.${j}`, S.tr[i][j])).join("")}<span class="r" id="bt_g${i}"></span>`).join("")}
      </div><div class="muted" id="bt_gAll" style="margin-top:6px"></div></div>
    <div class="card" id="bt_cap"><h3>${esc(tr("hCap"))}</h3>
      <div class="bt-two"><label><span>${esc(tr("noHero"))}</span>${numIn("noHero", S.noHero)}</label><label><span>${esc(tr("heroInc"))}</span>${numIn("heroInc", S.heroInc)}</label></div>
      <div class="muted" style="font-size:12.5px;margin-top:6px">${esc(tr("capHint"))}</div>
      <div class="bt-tgs">${toggle("rallyBuff", S.rallyBuff, tr("rallyBuff"))}${toggle("castle", S.castle, tr("castle", { n: fmt(num(S.castleInc)) }))}</div>
      ${bear ? `<div class="bt-val" id="bt_val"><b>${esc(tr("hVal"))}</b>
        <label><span>${esc(tr("savage"))}</span>${lvSel("savage", S.savage)}</label>
        <label><span>${esc(tr("dance"))}</span>${lvSel("dance", S.dance)}</label></div>` : ""}</div>
    <div class="card" id="bt_set"><h3>${esc(tr(bear ? "hBear" : "hVik"))}</h3>
      ${bear ? `<div class="bt-line">${toggle("bear.main", S.bear.main, tr("main"))}</div>
        <div class="bt-line" id="bt_joinRow"><span>${esc(tr("join"))}</span>${stepper("bear.join", +S.bear.join || 0, 0, 6)}</div>
        <div class="bt-line"><label class="bt-inl"><span>${esc(tr("rally"))}</span>${numIn("rally", S.rally, "—")}</label></div><div class="muted" id="bt_bearRally" style="font-size:12.5px"></div>`
      : `<div class="bt-line">${toggle("vik.hq", S.vik.hq, tr("hq"))}</div>
        <div class="bt-line" id="bt_joinRow"><span>${esc(tr("vjoin"))}</span>${stepper("vik.join", +S.vik.join || 0, 0, 6)}</div>`}</div>`;
  $("bt_adv").innerHTML = `<summary id="bt_hAdv">${esc(tr("hAdv"))}</summary><div class="bt-set">
      ${bear ? `<div><span>${esc(tr("minInf"))}</span>${numIn("bear.minInf", S.bear.minInf)}%</div><div><span>${esc(tr("minCav"))}</span>${numIn("bear.minCav", S.bear.minCav)}%</div><div class="muted" id="bt_maxArc"></div>
        <div><span>${esc(tr("max"))}</span>${numIn("bear.max", S.bear.max, tr("maxNone"))}${+LIM.bear > 0 ? ` <button type="button" class="btn small" data-lim="bear.max" data-v="${+LIM.bear}">${esc(tr("useLim", { n: fmt(+LIM.bear) }))}</button>` : ""}</div>`
      : `<div><span>${esc(tr("maxInf"))}</span>${numIn("vik.maxInf", S.vik.maxInf)}%</div>
        <div><span>${esc(tr("max"))}</span>${numIn("vik.max", S.vik.max, tr("maxNone"))}</div>
        <div><span>${esc(tr("hqMax"))}</span>${numIn("vik.hqMax", S.vik.hqMax, tr("maxNone"))}</div>`}
      <div><span>${esc(tr("castleInc"))}</span>${numIn("castleInc", S.castleInc)}</div>
      <div><span>${esc(tr("trainCap"))}</span>${numIn("trainCap", S.trainCap)}</div><div><span>${esc(tr("trainN"))}</span>${numIn("trainN", S.trainN)}</div><div class="muted" id="bt_trainNote"></div></div>`;
  $("bt_hOut").textContent = tr("hOut"); $("bt_copy").textContent = tr("copy");
  $("bt_hHow").textContent = tr("hHow"); $("bt_how").innerHTML = tr("how").map((x) => `<li>${esc(x)}</li>`).join("");
  render();
}

let last = null;
function render() {
  const R = last = calc(S), bear = S.tab !== "vik", V = bear ? R.bear : R.vik;
  R.G.forEach((g, i) => { $("bt_g" + i).innerHTML = `${fmt(g)}<small>${R.GT ? Math.round(R.pct[i] * 100) + "%" : ""}</small>`; });
  $("bt_gAll").textContent = `${tr("all")}: ${fmt(R.GT)}`;
  if (bear) { $("bt_bearRally").textContent = num(S.rally) ? tr("bearRally", { n: fmt(R.bearRally) }) : ""; $("bt_maxArc").textContent = tr("maxArc", { n: Math.round((1 - num(S.bear.minInf) / 100 - num(S.bear.minCav) / 100) * 100) }); }
  $("bt_trainNote").textContent = R.extra ? tr("trainNote", { n: fmt(R.extra) }) : "";
  const ready = R.GT > 0 && num(S.noHero) > 0, rows = V.rows.concat(!bear && V.hq ? [V.hq] : []);
  /* how much of what I own the squads use (the sheet's row 14 / row 27) */
  $("bt_use").hidden = !ready || !V.rows.length;
  $("bt_use").innerHTML = TYPES.map((k, i) => { if (!bear && i === 2) return ""; const used = V.sum[i], own = R.G[i], p = own ? used / own : (used ? 9 : 0), d = Math.round(used) - Math.round(own);
    return `<div class="bt-u${d > 0 ? " bad" : ""}"><div class="bt-ut"><b class="${TCLS[i]}">${esc(tr(k))}</b><span>${fmt(used)} / ${fmt(own)}</span></div><div class="bt-bar"><i style="width:${Math.min(100, p * 100).toFixed(1)}%"></i></div>
      <div class="bt-ul">${(p * 100).toFixed(1)}% · ${esc(d > 0 ? tr("over", { n: fmt(d) }) : tr("left", { n: fmt(-d) }))}</div></div>`; }).join("");
  $("bt_out").innerHTML = !ready ? `<div class="card muted">${esc(tr("empty"))}</div>` : !rows.length ? `<div class="card muted">${esc(tr("none"))}</div>`
    : rows.map((r) => { const tot = r.q[0] + r.q[1] + r.q[2], hk = r.k === "hq" ? "vik.hqHeroes" : (bear ? "bear" : "vik") + ".heroes." + r.i;
      return `<div class="card bt-f" data-f="${r.k}${r.n}"><div class="bt-fh"><b>${esc(r.k === "hq" ? tr("hqName") : tr(r.k, { n: r.n }))}</b><span class="bt-hs">${esc(tr("heroes"))} ${stepper(hk, r.L, 0, 3)}</span></div>
        <div class="bt-q">${TYPES.map((k, i) => (!bear && i === 2 ? "" : `<div class="bt-qc ${TCLS[i]}"><span>${esc(tr(k))}</span><b>${fmt(r.q[i])}</b><small>${Math.round(r.pc[i] * 1000) / 10}%</small></div>`)).join("")}</div>
        <div class="bt-ft muted">${esc(tr("size"))}: ${fmt(r.M)}${r.N < r.M ? " · " + esc(tr("limit", { n: fmt(r.N) })) : ""} · ${esc(tr("sum", { a: fmt(tot), b: fmt(r.M) }))}</div></div>`; }).join("")
      + (!bear && V.hq && V.rows.length ? `<div class="muted" style="font-size:12.5px;margin:-6px 2px 10px">${esc(tr("hqNot"))}</div>` : "");
  $("bt_copy").hidden = !ready || !rows.length;
}
function copyText() {
  if (!last) return ""; const bear = S.tab !== "vik", V = bear ? last.bear : last.vik, rows = V.rows.concat(!bear && V.hq ? [V.hq] : []);
  return tr(bear ? "tBear" : "tVik") + "\n" + rows.map((r) => `${r.k === "hq" ? tr("hqName") : tr(r.k, { n: r.n })}: ` + TYPES.map((k, i) => (!bear && i === 2 ? null : `${tr(k)} ${fmt(r.q[i])}`)).filter(Boolean).join(" · ")).join("\n");
}
function setTab(t, push) { S.tab = t === "vik" ? "vik" : "bear"; save(); if (push) { try { history.replaceState(null, "", S.tab === "vik" ? "#viking" : "#bear"); } catch (e) {} } shell(); }

function init() {
  const root = $("pg-bt");
  if (/^#vik/i.test(location.hash)) S.tab = "vik"; else if (/^#bear/i.test(location.hash)) S.tab = "bear";   // a reminder or a guide opens the right tab
  window.addEventListener("hashchange", () => { if (/^#vik/i.test(location.hash)) setTab("vik"); else if (/^#bear/i.test(location.hash)) setTab("bear"); });
  root.addEventListener("input", (e) => { const k = e.target.dataset && e.target.dataset.k; if (!k || e.target.tagName === "SELECT") return;
    const v = e.target.value.replace(/[^\d.]/g, ""); set(k, v === "" ? "" : +v || 0); save(); render();
    if (k === "castleInc") { const s = root.querySelector('[data-t="castle"] + span'); if (s) s.textContent = tr("castle", { n: fmt(num(S.castleInc)) }); } });
  root.addEventListener("change", (e) => { const d = e.target.dataset || {};
    if (d.t) { set(d.t, e.target.checked); save(); return render(); }
    if (d.k && e.target.tagName === "SELECT") { set(d.k, +e.target.value || 0); save(); return render(); } });
  root.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.tab) return setTab(b.dataset.tab, true);
    if (b.dataset.lim) { set(b.dataset.lim, +b.dataset.v); save(); return shell(); }
    const st = b.closest("[data-step]"); if (st) { const k = st.dataset.step, v = Math.min(+st.dataset.max, Math.max(+st.dataset.min, (+get(k) || 0) + +b.dataset.d)); set(k, v); save();
      if (k === "bear.join" || k === "vik.join") { const row = $("bt_joinRow"); row.querySelector(".bt-step").outerHTML = stepper(k, v, 0, 6); } return render(); }
    if (b.id === "bt_copy") { const txt = copyText(); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { b.textContent = tr("copied"); setTimeout(() => { b.textContent = tr("copy"); }, 1500); }).catch(() => {}); } });
  shell();
}
OFFICER_PAGES.bt = { init, setLang: (l) => { lang = l; shell(); }, calc, state: () => S };
})();
