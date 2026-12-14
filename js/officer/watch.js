/* NXS officer page — watch tab (loaded by officer-x7k2p9.html; registers OFFICER_PAGES.watch) */
(function () {
const ROOT = document.getElementById('pg-watch');
const T = { ko: {"title": "NXS 관찰 명단", "home": "홈", "export": "Google 시트로 내보내기", "copy": "📋 Google 시트용으로 복사", "csv": "⬇️ CSV 다운로드", "copied": "복사했어요! 시트의 A1 셀에 붙여넣으세요.", "exportNote": "아래에 표시된 모든 멤버를 복사합니다. 간부가 남긴 메모와 직접 추가한 기록도 포함됩니다.", "rivalsL": "관찰 대상 연맹:", "farmsL": "우리 농장 / 자매 연맹:", "colHops": "거쳐 간 연맹 수", "fRival": "{t} 소속 이력", "fHops": "{n}개 연맹에서 확인됨", "fRivalName": "{t}에 같은 이름 있음", "members": "멤버", "onlyFlag": "표시가 있는 멤버만 보기", "newDays": "“신규” = 가입 후 (일) 이내", "search": "이름 또는 ID 검색…", "colName": "이름", "colRank": "등급", "colPower": "전투력", "colPowerD": "전투력 변화", "colKills": "처치", "colKillsD": "처치 변화", "colTc": "TC", "colKid": "왕국", "colLang": "언어", "colSince": "NXS 가입일", "colFrom": "다른 연맹 소속 이력", "colNames": "이전 이름", "colSimilar": "다른 연맹의 비슷한 이름", "colFlags": "표시", "colClear": "확인", "colWhy": "사유 / 코멘트", "before": "{d} 이전", "between": "{a} ~ {b} 사이", "leftTitle": "NXS 탈퇴", "colLeft": "탈퇴일", "colNow": "이후 확인된 연맹", "fNew": "신규 ({n}일)", "fKid": "{k} 왕국 출신", "fRenamed": "이름 변경", "fFrom": "{t} 소속 이력", "fSimilar": "{t}에 비슷한 이름 있음", "fDrop": "전투력 하락", "noData": "아직 데이터가 없습니다. GitHub → Actions → “Update Roster (MightPulse)”를 실행한 뒤 새로고침하세요.", "updated": "업데이트 {t} · 기록 시작 {s}", "empty": "조건에 맞는 멤버가 없습니다.", "n1": "기록은 {s}부터 시작됩니다. “{s} 이전”은 추적을 시작할 때 이미 NXS에 있었다는 뜻입니다.", "n2": "“다른 연맹 소속 이력”은 다른 연맹의 멤버 목록에서 가져옵니다. MightPulse에는 오래된 목록만 있을 수 있어서, 그 목록의 날짜를 함께 표시합니다.", "n3": "전투력 / 처치 변화 = 저장된 데이터 중 최근 {d}일 동안의 변화입니다.", "n4": "표시는 살펴볼 곳을 알려 주는 힌트일 뿐, 어떤 증거도 아닙니다.", "n5": "연맹 및 이름 기록에는 {d}에 가져온 MightPulse Record 데이터도 포함됩니다.", "n6": "✏️를 눌러 메모를 남기거나 멤버의 Record에서 본 기록을 추가하세요. 추가한 내용은 모든 간부가 함께 봅니다. 아직 아무도 확인하지 않은 신규 멤버는 “Record 확인 필요”로 표시되고 맨 위에 나옵니다.", "fCleared": "확인 완료", "fNotClear": "의심", "csNone": "미확인", "fNeedCheck": "Record 확인 필요", "yourName": "내 이름", "saveBtn": "저장", "cancel": "취소", "saving": "저장 중…", "openRec": "Record 열기 ↗", "histAlli": "이전 연맹", "histAlliNote": "(한 줄에 하나씩: RED 2026-09-30 · 다른 왕국: RED #1234 2026-09-30)", "histNames": "이전 이름", "histNamesNote": "(한 줄에 하나씩)", "checked": "이 멤버의 Record를 확인했습니다", "errAuth": "저장된 GitHub 키가 더 이상 작동하지 않습니다(만료되었을 수 있음). Post 탭에서 다시 설정하세요.", "errBusy": "방금 다른 사람이 메모를 저장했습니다. 다시 시도해 주세요.", "errNet": "GitHub에 연결할 수 없습니다. 인터넷 연결을 확인한 뒤 다시 시도하세요."},
 ar: {"title": "مراقبة NXS", "home": "الرئيسية", "export": "تصدير إلى Google Sheet", "copy": "📋 نسخ لـ Google Sheets", "csv": "⬇️ تنزيل CSV", "copied": "تم النسخ! الصقه في الخلية A1 من الجدول.", "exportNote": "ينسخ كل الأعضاء المعروضين أدناه، بما في ذلك ملاحظات المسؤولين والسجل الذي أضافوه يدويًا.", "rivalsL": "التحالفات المراقَبة:", "farmsL": "تحالفات المزارع / التحالفات الشقيقة:", "colHops": "التحالفات المرصودة", "fRival": "كان في {t}", "fHops": "شوهد في {n} تحالفات", "fRivalName": "الاسم نفسه في {t}", "members": "الأعضاء", "onlyFlag": "عرض الأعضاء ذوي العلامات فقط", "newDays": "«جديد» = انضم خلال (أيام)", "search": "ابحث بالاسم أو المعرّف…", "colName": "الاسم", "colRank": "الرتبة", "colPower": "القوة", "colPowerD": "تغيّر القوة", "colKills": "القتلى", "colKillsD": "تغيّر القتلى", "colTc": "مركز البلدة", "colKid": "المملكة", "colLang": "اللغة", "colSince": "في NXS منذ", "colFrom": "شوهد في تحالفات أخرى", "colNames": "أسماء سابقة", "colSimilar": "أسماء مشابهة في أماكن أخرى", "colFlags": "العلامات", "colClear": "سليم", "colWhy": "السبب / التعليقات", "before": "قبل {d}", "between": "بين {a} و{b}", "leftTitle": "غادروا NXS", "colLeft": "غادر في", "colNow": "شوهد بعدها في", "fNew": "جديد ({n} يوم)", "fKid": "من المملكة {k}", "fRenamed": "غيّر اسمه", "fFrom": "كان في {t}", "fSimilar": "اسم مشابه في {t}", "fDrop": "انخفضت القوة", "noData": "لا توجد بيانات بعد. شغّل GitHub ← Actions ← “Update Roster (MightPulse)”، ثم أعد التحميل.", "updated": "حُدّث {t} · السجل منذ {s}", "empty": "لا يوجد أعضاء مطابقون.", "n1": "بدأ السجل في {s}. «قبل {s}» تعني أنهم كانوا في NXS بالفعل عند بدء التتبع.", "n2": "«شوهد في تحالفات أخرى» مصدره قوائم أعضاء التحالفات الأخرى. قد لا تملك MightPulse سوى نسخة قديمة من تلك القوائم، لذا يُظهر التاريخ عمر النسخة.", "n3": "تغيّر القوة / القتلى = خلال آخر {d} أيام من البيانات المحفوظة.", "n4": "العلامات مجرد تلميحات لمواضع البحث، وليست دليلًا على أي شيء.", "n5": "يشمل سجل التحالفات والأسماء أيضًا سجل MightPulse المسحوب في {d}.", "n6": "اضغط ✏️ لإضافة ملاحظات أو سجل من صفحة سجل العضو. كل ما يُضاف مشترك بين جميع المسؤولين. الأعضاء الجدد الذين لم يتحقق منهم أحد بعد يُعلَّمون بـ«تحقق من السجل» ويظهرون أولًا.", "fCleared": "سليم", "fNotClear": "غير سليم", "csNone": "لم يُتحقق", "fNeedCheck": "تحقق من السجل", "yourName": "اسمك", "saveBtn": "حفظ", "cancel": "إلغاء", "saving": "جارٍ الحفظ…", "openRec": "فتح السجل ↗", "histAlli": "تحالفات سابقة", "histAlliNote": "(واحد في كل سطر: RED 2026-09-30 · مملكة أخرى: RED #1234 2026-09-30)", "histNames": "أسماء سابقة", "histNamesNote": "(واحد في كل سطر)", "checked": "تحققت من سجل هذا العضو", "errAuth": "مفتاح GitHub المحفوظ لم يعد يعمل (ربما انتهت صلاحيته). أعد الإعداد في تبويب النشر.", "errBusy": "قام شخص آخر بحفظ ملاحظة للتو. حاول مرة أخرى.", "errNet": "تعذّر الوصول إلى GitHub. تحقق من الإنترنت وحاول مرة أخرى."},
 pt: {"title": "Vigilância NXS", "home": "Início", "export": "Exportar para a planilha do Google", "copy": "📋 Copiar para o Google Sheets", "csv": "⬇️ Baixar CSV", "copied": "Copiado! Cole na célula A1 da planilha.", "exportNote": "Copia todos os membros mostrados abaixo, incluindo as notas dos oficiais e o histórico que eles adicionaram à mão.", "rivalsL": "Alianças vigiadas:", "farmsL": "Nossas alianças farm / irmãs:", "colHops": "Alianças vistas", "fRival": "Esteve em {t}", "fHops": "Visto em {n} alianças", "fRivalName": "Mesmo nome em {t}", "members": "Membros", "onlyFlag": "Mostrar só membros com sinais", "newDays": "“Novo” = entrou há no máximo (dias)", "search": "Buscar nome ou ID…", "colName": "Nome", "colRank": "Cargo", "colPower": "Poder", "colPowerD": "Mudança de poder", "colKills": "Abates", "colKillsD": "Mudança de abates", "colTc": "CC", "colKid": "Reino", "colLang": "Idioma", "colSince": "Na NXS desde", "colFrom": "Visto em outras alianças", "colNames": "Nomes anteriores", "colSimilar": "Nomes parecidos em outros lugares", "colFlags": "Sinais", "colClear": "Liberado", "colWhy": "Por quê / comentários", "before": "antes de {d}", "between": "entre {a} e {b}", "leftTitle": "Saíram da NXS", "colLeft": "Saiu em", "colNow": "Visto depois em", "fNew": "Novo ({n} d)", "fKid": "Do reino {k}", "fRenamed": "Mudou de nome", "fFrom": "Esteve em {t}", "fSimilar": "Nome parecido em {t}", "fDrop": "Poder caiu", "noData": "Ainda não há dados. Rode GitHub → Actions → “Update Roster (MightPulse)” e depois recarregue.", "updated": "Atualizado {t} · histórico desde {s}", "empty": "Nenhum membro encontrado.", "n1": "O histórico começou em {s}. “antes de {s}” quer dizer que a pessoa já estava na NXS quando o acompanhamento começou.", "n2": "“Visto em outras alianças” vem das listas de membros de outras alianças. O MightPulse pode ter só uma cópia antiga dessas listas, então a data mostra quão antiga era a cópia.", "n3": "Mudança de poder / abates = nos últimos {d} dias de dados salvos.", "n4": "Os sinais são só pistas de onde olhar. Não provam nada.", "n5": "O histórico de alianças e nomes também inclui o Record do MightPulse puxado em {d}.", "n6": "Toque em ✏️ para adicionar notas ou histórico do Record de um membro. Tudo o que for adicionado é compartilhado com todos os oficiais. Membros novos que ninguém conferiu ainda aparecem como “Conferir Record” e vêm primeiro.", "fCleared": "Liberado", "fNotClear": "Não liberado", "csNone": "Não conferido", "fNeedCheck": "Conferir Record", "yourName": "Seu nome", "saveBtn": "Salvar", "cancel": "Cancelar", "saving": "Salvando…", "openRec": "Abrir Record ↗", "histAlli": "Alianças anteriores", "histAlliNote": "(uma por linha: RED 2026-09-30 · outro reino: RED #1234 2026-09-30)", "histNames": "Nomes anteriores", "histNamesNote": "(um por linha)", "checked": "Já conferi o Record deste membro", "errAuth": "A chave do GitHub salva não funciona mais (pode ter expirado). Refaça a configuração na aba Post.", "errBusy": "Outra pessoa acabou de salvar uma nota. Tente de novo.", "errNet": "Não foi possível conectar ao GitHub. Confira a internet e tente de novo."},

  en: {
    title: "NXS Watchlist", home: "Home",
    export: "Export for the Google Sheet", copy: "📋 Copy for Google Sheets", csv: "⬇️ Download CSV", copied: "Copied! Paste into cell A1 of the sheet.",
    exportNote: "Copies every member shown below, including the officers’ notes and the history they added by hand.",
    rivalsL: "Watched alliances:", farmsL: "Our farm / sister alliances:", colHops: "Alliances seen", fRival: "Was in {t}", fHops: "Seen in {n} alliances", fRivalName: "Same name in {t}",
    members: "Members", onlyFlag: "Only show members with flags", newDays: "“New” = joined within (days)",
    search: "Search a name or ID…",
    colName: "Name", colRank: "Rank", colPower: "Power", colPowerD: "Power change", colKills: "Kills", colKillsD: "Kills change", colTc: "TC",
    colKid: "Kingdom", colLang: "Language", colSince: "In NXS since", colFrom: "Seen in other alliances", colNames: "Earlier names",
    colSimilar: "Similar names elsewhere", colFlags: "Flags", colClear: "Clear", colWhy: "Why / comments",
    before: "before {d}", between: "between {a} and {b}", leftTitle: "Left NXS", colLeft: "Left on", colNow: "Seen since in",
    fNew: "New ({n} d)", fKid: "From kingdom {k}", fRenamed: "Renamed", fFrom: "Was in {t}", fSimilar: "Similar name in {t}",
    fDrop: "Power dropped", noData: "No data yet. Run GitHub → Actions → “Update Roster (MightPulse)”, then reload.",
    updated: "Updated {t} · history since {s}", empty: "No members match.",
    n1: "History started on {s}. “before {s}” means they were already in NXS when tracking began.",
    n2: "“Seen in other alliances” comes from other alliances’ member lists. MightPulse may only have an old copy of those lists, so the date shows how old the copy was.",
    n3: "Power / kills change = over the last {d} days of saved data.",
    n4: "Flags are only hints for where to look. They are not proof of anything.",
    n5: "Alliance and name history also includes the MightPulse Record pulled on {d}.",
    n6: "Press ✏️ to add notes or history from a member’s Record. Everything added is shared by all officers. New members nobody has checked yet are marked “Check Record” and shown first.",
    fCleared: "Cleared", fNotClear: "Not clear", csNone: "Not checked", fNeedCheck: "Check Record",
    yourName: "Your name", saveBtn: "Save", cancel: "Cancel", saving: "Saving…", openRec: "Open Record ↗",
    histAlli: "Earlier alliances", histAlliNote: "(one per line: RED 2026-09-30 · other kingdom: RED #1234 2026-09-30)",
    histNames: "Earlier names", histNamesNote: "(one per line)", checked: "I’ve checked this member’s Record",
    errAuth: "The saved GitHub key no longer works (it may have expired). Redo the setup on the Post tab.",
    errBusy: "Someone else just saved a note. Please try again.", errNet: "Couldn't reach GitHub. Check the internet and try again.",
  },
  zh: {
    title: "NXS 觀察名單", home: "回主頁",
    export: "匯出到 Google 試算表", copy: "📋 複製到 Google 試算表", csv: "⬇️ 下載 CSV", copied: "已複製！貼到試算表的 A1 格。",
    exportNote: "會複製下面顯示的所有成員，包含幹部填的備註和手動補的紀錄。",
    rivalsL: "重點觀察聯盟：", farmsL: "我們的農場／分盟：", colHops: "待過幾個聯盟", fRival: "待過 {t}", fHops: "出現在 {n} 個聯盟", fRivalName: "{t} 有同名帳號",
    members: "成員", onlyFlag: "只顯示有標記的人", newDays: "「新成員」＝幾天內加入",
    search: "搜尋名字或 ID…",
    colName: "名字", colRank: "階級", colPower: "戰力", colPowerD: "戰力變化", colKills: "擊殺", colKillsD: "擊殺變化", colTc: "主城",
    colKid: "王國", colLang: "語言", colSince: "加入 NXS", colFrom: "曾出現在其他聯盟", colNames: "之前的名字",
    colSimilar: "其他聯盟的相似名字", colFlags: "標記", colClear: "Clear", colWhy: "Why / comments",
    before: "{d} 以前", between: "{a} 到 {b} 之間", leftTitle: "已離開 NXS", colLeft: "離開日期", colNow: "之後出現在",
    fNew: "新成員（{n} 天）", fKid: "來自王國 {k}", fRenamed: "改過名", fFrom: "待過 {t}", fSimilar: "{t} 有相似名字",
    fDrop: "戰力下降", noData: "還沒有資料。到 GitHub → Actions →「Update Roster (MightPulse)」執行一次後重新整理。",
    updated: "更新：{t} · 紀錄從 {s} 開始", empty: "沒有符合的成員。",
    n1: "紀錄從 {s} 開始。「{s} 以前」表示開始追蹤時就已經在 NXS。",
    n2: "「曾出現在其他聯盟」來自其他聯盟的成員名單。MightPulse 有時只有舊的名單，所以會標出那份名單的日期。",
    n3: "戰力／擊殺變化＝已存資料中最近 {d} 天的變化。",
    n4: "標記只是提醒可以多看哪裡，不代表任何證據。",
    n5: "聯盟和改名紀錄也包含 {d} 從 MightPulse Record 抓下來的資料。",
    n6: "按 ✏️ 可以填備註，或把 Record 上看到的紀錄補進表格，所有幹部共用。還沒人查過的新成員會標「待查 Record」並排在最上面。",
    fCleared: "已確認", fNotClear: "有疑慮", csNone: "未確認", fNeedCheck: "待查 Record",
    yourName: "你的名字", saveBtn: "儲存", cancel: "取消", saving: "儲存中…", openRec: "打開 Record ↗",
    histAlli: "之前的聯盟", histAlliNote: "（一行一個：RED 2026-09-30；其他王國：RED #1234 2026-09-30）",
    histNames: "之前的名字", histNamesNote: "（一行一個）", checked: "已查過這個人的 Record",
    errAuth: "存的 GitHub 權杖已經不能用了（可能過期）。請到 Post 分頁重新設定。",
    errBusy: "剛好有人也在存備註，請再試一次。", errNet: "連不上 GitHub，請檢查網路後再試一次。",
  },
};
/* 🏰 one alliance per page load (the one picked in the top bar; a change reloads the page): nxs has its own roster and its own member history
   (data/watch-n2-x7k2p9.json); the other alliances' lists, the records and the notes (kept by player ID) are the same for both */
const WF = OFFICER.who() === "f"; OFFICER.whoLoaded.watch = OFFICER.who();
const KID = 2189, TAG = WF ? "nxs" : "NXS", ROSTER_URL = OFFICER.rosterUrl();
const watchGet = async (fast, cb) => {
  const main = fast ? await OfficerData.fetchJsonFast("data/watch-x7k2p9.json", WF ? () => {} : cb) : await OfficerData.fetchJson("data/watch-x7k2p9.json");
  if (!WF) return main;
  let n = null; try { n = await OfficerData.fetchJson("data/watch-n2-x7k2p9.json"); } catch (e) {}
  return main ? { ...main, started: (n && n.started) || new Date().toISOString().slice(0, 10), members: (n && n.members) || {}, left: (n && n.left) || [], updated: (n && n.updated) || main.updated } : null;
};
const LS = OFFICER.wKey("nxs-watch-v1");
const store = (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })();
const save = () => { try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) {} };
/* one language for all officer tabs (set from the main site when you enter, and by the language button on any tab) */
let lang = OFFICER.lang;
let newDays = store.newDays || 14;
let rivals = (store.rivals ?? "RED, ESA, NRD").replace(/\bNBD\b/g, "NRD");   // the alliance NBD renamed itself NRD (2026-11-15) — a saved list follows
let farms = store.farms ?? (WF ? "NXS, nXs, VZP" : "nxs, nXs, VZP");   // 🏰 for NXS, nxs is its Academy; for nxs, NXS is its main alliance (VZP = NXS's old tag)
const tagList = (s) => String(s).split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);
const tagOf = (t) => t.replace(/ \(#\d+\)$/, "");
let sortKey = "flags", sortDir = -1;
let roster = null, watch = null, records = null, rows = [];

const $ = (id) => ROOT.querySelector("#" + CSS.escape(id)) || document["getElementById"](id);
const FARMS_L = { m: { en: "Our Academy / sister alliances:", zh: "我們的學院／分盟：", pt: "Nossa Academia / alianças irmãs:", ar: "أكاديميتنا / التحالفات الشقيقة:", ko: "우리 아카데미 / 자매 연맹:" },
  f: { en: "Our main alliance:", zh: "我們的主盟：", pt: "Nossa aliança principal:", ar: "تحالفنا الرئيسي:", ko: "우리 본 연맹:" } };
const tr = (k, v = {}) => { if (k === "farmsL") return FARMS_L[WF ? "f" : "m"][lang] || FARMS_L[WF ? "f" : "m"].en; const s = String((T[lang] && T[lang][k]) ?? T.en[k] ?? k); return (WF ? s.replace(/NXS/g, "nxs") : s).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m); };
const esc = OFFICER.util.esc;
const big = (n) => n == null ? "" : Math.abs(n) >= 1e9 ? (n / 1e9).toFixed(2) + "B" : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1) + "M" : Math.abs(n) >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n);
const core = (s) => String(s || "").normalize("NFKC").toLowerCase().replace(/nexus/g, "").replace(/[亗卍〆『』「」【】〖〗★☆♛♚♕✿❀•·]/g, "").replace(/[^\p{L}\p{N}]/gu, "");
const toDate = (v) => { if (v == null || v === "") return ""; const ms = typeof v === "number" ? (v < 1e12 ? v * 1000 : v) : Date.parse(v); return isNaN(ms) ? "" : new Date(ms).toISOString().slice(0, 10); };
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

/* ===== hand-added history: "RED 2026-09-30" / "RED #1234 2026-09-30" ===== */
function parseAlli(txt) {
  return String(txt || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const dm = l.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    const d = dm ? `${dm[1]}-${dm[2].padStart(2, "0")}-${dm[3].padStart(2, "0")}` : "";
    const kid = Number((l.match(/#(\d+)/) || [])[1]) || null;
    const a = (dm ? l.replace(dm[0], "") : l).replace(/#\d+/, "").trim().split(/\s+/)[0] || "";
    return a ? { a, kid: kid && kid !== KID ? kid : null, d } : null;
  }).filter(Boolean);
}
const alliText = (list) => (list || []).map((x) => `${x.a}${x.kid ? " #" + x.kid : ""}${x.d ? " " + x.d : ""}`).join("\n");
const lines = (txt) => [...new Set(String(txt || "").split("\n").map((l) => l.trim()).filter(Boolean))];

/* ===== shared notes (data/notes-x7k2p9.json), written with the officers' GitHub key ===== */
const { owner: OWNER, name: REPO } = OFFICER.repo;
const BRANCH = OFFICER.repo.branch, NOTES_PATH = "data/notes-x7k2p9.json";
let TOKEN = null, notes = {};
const b64enc = (bytes) => { let s = ""; const u = new Uint8Array(bytes); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const b64dec_ = (b64) => Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0));
const utf8ToB64 = (str) => b64enc(new TextEncoder().encode(str));
const b64ToUtf8 = (b64) => new TextDecoder().decode(b64dec_(b64));
const gh = (method, path, body, token = TOKEN) => OFFICER.gh(method, path, body, token);   // shared (js/officer/core.js)
const errText = (e) => tr(e.message === "auth" ? "errAuth" : e.message === "busy" ? "errBusy" : "errNet");
async function loadNotes() {
  if (TOKEN) { try { const f = await gh("GET", NOTES_PATH); notes = f ? (await OfficerData.open(JSON.parse(b64ToUtf8(f.content)))) || {} : {}; return; } catch (e) {} }
  try { notes = (await OfficerData.fetchJson(NOTES_PATH)) || {}; } catch (e) { notes = {}; }
}
async function saveNote(id, note) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const f = await gh("GET", NOTES_PATH);
    const cur = f ? (await OfficerData.open(JSON.parse(b64ToUtf8(f.content)))) || {} : {};
    if (note) cur[id] = note; else delete cur[id];
    try {
      await gh("PUT", NOTES_PATH, { message: `Watch note: ${id}`, content: utf8ToB64(JSON.stringify(await OfficerData.seal(cur), null, 1) + "\n"), sha: f ? f.sha : undefined, branch: BRANCH });
      notes = cur; OfficerData.cacheSet("notes", cur); return;
    } catch (e) { if (e.message !== "busy" || attempt) throw e; }
  }
}
function editNote(r) {
  const n = notes[r.id] || {};
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = `<div class="card">
    <h2 dir="auto" style="margin-bottom:2px">${esc(r.name)}</h2>
    <div class="id">ID ${esc(r.id)}${r.m.uid ? ` · <a href="https://mightpulse.com/player/${encodeURIComponent(r.m.uid)}" target="_blank" rel="noopener">${esc(tr("openRec"))}</a>` : ""}</div>
    <label class="f">${esc(tr("histAlli"))} <small>${esc(tr("histAlliNote"))}</small></label><textarea id="nAlli" placeholder="RED 2026-09-30"></textarea>
    <label class="f">${esc(tr("histNames"))} <small>${esc(tr("histNamesNote"))}</small></label><textarea id="nNames" dir="auto"></textarea>
    <label class="row" style="margin-top:10px;font-size:14px"><input type="checkbox" id="nChecked"> ${esc(tr("checked"))}</label>
    <hr>
    <label class="f">${esc(tr("colClear"))}</label>
    <div class="row seg">
      <label><input type="radio" name="cs" value=""> ${esc(tr("csNone"))}</label>
      <label><input type="radio" name="cs" value="yes"> ✅ ${esc(tr("fCleared"))}</label>
      <label><input type="radio" name="cs" value="no"> ⚠️ ${esc(tr("fNotClear"))}</label>
    </div>
    <label class="f">${esc(tr("colWhy"))}</label><textarea id="nWhy" dir="auto"></textarea>
    <label class="f">${esc(tr("yourName"))}</label><input type="text" id="nBy" maxlength="40">
    <div class="msg warn" id="nErr" hidden></div>
    <div class="row" style="justify-content:flex-end;margin-top:12px">
      <button class="btn" id="nCancel">${esc(tr("cancel"))}</button>
      <button class="btn primary" id="nSave">${esc(tr("saveBtn"))}</button>
    </div></div>`;
  ROOT.appendChild(m);
  m.querySelector(`input[name=cs][value="${n.clear || ""}"]`).checked = true;
  m.querySelector("#nAlli").value = alliText(n.alliances);
  m.querySelector("#nNames").value = (n.names || []).join("\n");
  m.querySelector("#nChecked").checked = n.checked || r.needCheck;
  m.querySelector("#nWhy").value = n.why || "";
  m.querySelector("#nBy").value = officerStore().author || "";
  const close = () => m.remove();
  m.onclick = (e) => { if (e.target === m) close(); };
  m.querySelector("#nCancel").onclick = close;
  m.querySelector("#nSave").onclick = async () => {
    const clear = m.querySelector("input[name=cs]:checked").value;
    const why = m.querySelector("#nWhy").value.trim(), by = m.querySelector("#nBy").value.trim();
    const alliances = parseAlli(m.querySelector("#nAlli").value), names = lines(m.querySelector("#nNames").value);
    const checked = m.querySelector("#nChecked").checked;
    const s = officerStore(); s.author = by; try { localStorage.setItem(OFFICER_LS, JSON.stringify(s)); } catch (e) {}
    const btn = m.querySelector("#nSave"); btn.disabled = true; btn.textContent = tr("saving");
    const empty = !clear && !why && !alliances.length && !names.length && !checked;
    try {
      await saveNote(String(r.id), empty ? null : { clear, why, alliances, names, checked, by, at: new Date().toISOString().slice(0, 10) });
      close(); build(); render();
    } catch (e) {
      const er = m.querySelector("#nErr"); er.hidden = false; er.textContent = errText(e);
      btn.disabled = false; btn.textContent = tr("saveBtn");
    }
  };
}

function change(points, days) {
  if (!points || points.length < 2) return null;
  const last = points[points.length - 1];
  const cut = new Date(Date.parse(last[0]) - days * 86400000).toISOString().slice(0, 10);
  let base = points[0];
  for (const p of points) { if (p[0] <= cut) base = p; }
  return last[1] - base[1];
}

function build() {
  const today = new Date().toISOString().slice(0, 10);
  const started = watch.started;
  // index of other alliances' members by simplified name
  const byCore = new Map();
  for (const a of Object.values(watch.others || {})) {
    for (const [id, nm] of a.members) {
      const c = core(nm); if (c.length < 3) continue;
      if (!byCore.has(c)) byCore.set(c, []);
      byCore.get(c).push({ id, nm, tag: `${a.tag} (#${a.kid})`, asOf: a.asOf });
    }
  }
  const similar = (name, id) => {
    const c = core(name); if (c.length < 3) return [];
    const out = [];
    for (const [k, list] of byCore) {
      const hit = k === c && c.length >= 4;   // same name once decorations are removed
      if (hit) list.forEach((x) => { if (String(x.id) !== String(id)) out.push(x); });
    }
    return out.slice(0, 5);
  };

  // alliance IDs that have ever been shown as NXS (covers renames such as VZP → NXS)
  const ourAids = new Set();
  for (const v of Object.values((records && records.members) || {})) for (const e of v.history || []) if (e.a === TAG && e.aid != null) ourAids.add(e.aid);
  rows = roster.members.map((m) => {
    const h = (watch.members || {})[m.id] || {};
    const note = notes[String(m.id)] || {};
    const seen = { ...((watch.seen || {})[m.id] || {}) };
    // MightPulse Record (one-time pull): full alliance and name history
    // same alliance under an older tag (VZP was NXS's old name): match by alliance ID, shown as NXS
    const rec = ((records && records.members && records.members[m.id] && records.members[m.id].history) || []).slice()
      .sort((a, b) => String(a.d).localeCompare(String(b.d)))
      .map((e) => (e.aid != null && ourAids.has(e.aid) ? { ...e, a: TAG } : e));
    const recNames = [];
    let joinedRec = null;
    rec.forEach((e, i) => {
      if (e.a && e.d) { const t = `${e.a} (#${e.kid || KID})`; const r = seen[t]; seen[t] = r ? [r[0] < e.d ? r[0] : e.d, r[1] > e.d ? r[1] : e.d] : [e.d, e.d]; }
      if (e.name && !recNames.includes(e.name)) recNames.push(e.name);
      const inUs = e.a === TAG, prevIn = i > 0 && rec[i - 1].a === TAG;
      if (inUs && !prevIn) joinedRec = { d: e.d, first: i === 0 };
    });
    // history added by hand from the member's Record (same format as above)
    for (const x of note.alliances || []) {
      const t = `${x.a} (#${x.kid || KID})`, d = x.d || "", r = seen[t];
      seen[t] = r ? [!r[0] || (d && d < r[0]) ? d : r[0], d > r[1] ? d : r[1]] : [d, d];
    }
    const elsewhere = Object.entries(seen).filter(([t]) => !t.startsWith(TAG + " (#" + KID + ")"))
      .sort((a, b) => b[1][1].localeCompare(a[1][1])).map(([t, r]) => ({ tag: t, last: r[1] }));
    const names = [...new Set([...(h.names || []).map((x) => x[1]), ...recNames, ...(note.names || [])])].filter((n) => n !== m.name);
    const sim = similar(m.name, m.id);
    // joinedBetween: only known to have joined somewhere in this date range (from older, gappy data)
    const since = joinedRec ? (joinedRec.first ? tr("before", { d: joinedRec.d }) : joinedRec.d) : h.before ? tr("before", { d: started }) : h.joinedBetween ? tr("between", { a: h.joinedBetween[0], b: h.joinedBetween[1] }) : (h.firstSeen || "");
    const newFor = joinedRec ? (joinedRec.first ? null : daysBetween(joinedRec.d, today)) : !h.before && h.firstSeen ? daysBetween(h.joinedBetween ? h.joinedBetween[0] : h.firstSeen, today) : null;
    // joined after tracking began, no Record data, and nobody has checked yet
    const needCheck = !h.before && !rec.length && !note.checked;
    const pD = change(h.power, 7), kD = change(h.kills, 7);
    const flags = [];
    if (needCheck) flags.push({ t: tr("fNeedCheck"), hi: true });
    if (newFor != null && newFor <= newDays) flags.push({ t: tr("fNew", { n: newFor }), hi: true });
    if (m.kid && m.kid !== KID) flags.push({ t: tr("fKid", { k: m.kid }), hi: true });
    const R = new Set(tagList(rivals)), F = new Set(tagList(farms));
    const rivalSeen = elsewhere.filter((e) => R.has(tagOf(e.tag)));
    if (rivalSeen.length) flags.push({ t: tr("fRival", { t: rivalSeen.map((e) => tagOf(e.tag)).join(", ") }), hi: true });
    elsewhere.filter((e) => !R.has(tagOf(e.tag)) && !F.has(tagOf(e.tag))).slice(0, 2).forEach((e) => flags.push({ t: tr("fFrom", { t: e.tag }) }));
    const hops = new Set(elsewhere.map((e) => tagOf(e.tag)).filter((t) => !F.has(t))).size;
    if (hops >= 3) flags.push({ t: tr("fHops", { n: hops }), hi: true });
    if (names.length) flags.push({ t: tr("fRenamed") });
    const simRival = [...new Set(sim.map((s) => tagOf(s.tag)).filter((t) => R.has(t)))];
    if (simRival.length) flags.push({ t: tr("fRivalName", { t: simRival.join(", ") }), hi: true });
    if (pD != null && m.power && pD < -0.05 * m.power) flags.push({ t: tr("fDrop") });
    return {
      m, h, id: m.id, name: m.name, rank: m.rank, power: m.power, pD, kills: m.kills, kD, tc: m.tc,
      kid: m.kid, lang: m.lang, since, hops, sinceSort: h.before ? "0" : (h.firstSeen || ""),
      from: elsewhere.map((e) => e.last ? `${e.tag} (${e.last})` : e.tag).join("; "),
      names: names.join("; "),
      similar: sim.filter((s) => !F.has(tagOf(s.tag))).map((s) => `${s.nm} — ${s.tag}, ID ${s.id}`).join("; "),
      note, needCheck, cs: note.clear || "", clear: note.clear === "yes" ? "Yes" : note.clear === "no" ? "No" : "", why: note.why || "",
      flags,
    };
  });
}

const COLS = [
  ["name", "colName"], ["rank", "colRank"], ["flags", "colFlags"], ["clear", "colClear"], ["why", "colWhy"], ["since", "colSince"], ["from", "colFrom"], ["hops", "colHops", 1],
  ["names", "colNames"], ["similar", "colSimilar"], ["power", "colPower", 1], ["pD", "colPowerD", 1],
  ["kills", "colKills", 1], ["kD", "colKillsD", 1], ["tc", "colTc", 1], ["kid", "colKid", 1], ["lang", "colLang"],
];

function sorted() {
  const q = core($("wa_q").value);
  let list = rows.filter((r) => !q || core(r.name).includes(q) || String(r.id).includes($("wa_q").value.trim()));
  if ($("onlyFlag").checked) list = list.filter((r) => r.flags.length || r.cs === "no");
  // "Check Record" first, then "Not clear"; "Cleared" goes to the bottom
  const val = (r) => sortKey === "flags" ? r.flags.filter((f) => f.hi).length * 10 + r.flags.length + (r.needCheck ? 2000 : 0) + (r.cs === "no" ? 1000 : r.cs === "yes" ? -1000 : 0) : sortKey === "since" ? r.sinceSort : r[sortKey];
  return list.sort((a, b) => {
    const x = val(a), y = val(b);
    if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
    return (typeof x === "number" ? x - y : String(x).localeCompare(String(y))) * sortDir;
  });
}

function render() {
  $("head").innerHTML = COLS.map(([k, t, num]) => `<th class="${num ? "num" : ""}" data-k="${k}">${esc(tr(t))}${sortKey === k ? (sortDir > 0 ? " ▲" : " ▼") : ""}</th>`).join("");
  $("head").querySelectorAll("th").forEach((th) => th.onclick = () => {
    const k = th.dataset.k; if (sortKey === k) sortDir = -sortDir; else { sortKey = k; sortDir = ["name", "rank", "lang", "since", "why"].includes(k) ? 1 : -1; } render();
  });
  const list = sorted();
  $("count").textContent = `${list.length} / ${rows.length}`;
  const ch = (v) => v == null ? "" : `<span class="${v > 0 ? "up" : v < 0 ? "down" : ""}">${v > 0 ? "+" : ""}${big(v)}</span>`;
  const clearCell = (r) => (r.cs === "yes" ? `<span class="flag ok">✅ ${esc(tr("fCleared"))}</span>` : r.cs === "no" ? `<span class="flag hi">⚠️ ${esc(tr("fNotClear"))}</span>` : "")
    + (TOKEN ? ` <button class="btn mini" data-edit="${esc(r.id)}">✏️</button>` : "");
  const whyCell = (r) => esc(r.why) + (r.note.by || r.note.at ? `<div class="id">${esc([r.note.by, r.note.at].filter(Boolean).join(" · "))}</div>` : "");
  $("rows").innerHTML = list.length ? list.map((r) => `<tr>
    <td><div class="name" data-card="${esc(r.id)}"><bdi>${esc(r.name)}</bdi></div><div class="id">ID ${esc(r.id)}${r.m.uid ? ` · <a href="https://mightpulse.com/player/${encodeURIComponent(r.m.uid)}" target="_blank" rel="noopener">Record ↗</a>` : ""}</div></td>
    <td>${esc(r.rank)}</td>
    <td class="wrapc">${r.flags.map((f) => `<span class="flag${f.hi ? " hi" : ""}">${esc(f.t)}</span>`).join("")}</td>
    <td>${clearCell(r)}</td>
    <td class="wrapc">${whyCell(r)}</td>
    <td>${esc(r.since)}</td>
    <td class="wrapc">${esc(r.from)}</td>
    <td class="num">${r.hops || ""}</td>
    <td class="wrapc"><bdi>${esc(r.names)}</bdi></td>
    <td class="wrapc"><bdi>${esc(r.similar)}</bdi></td>
    <td class="num">${big(r.power)}</td><td class="num">${ch(r.pD)}</td>
    <td class="num">${big(r.kills)}</td><td class="num">${ch(r.kD)}</td>
    <td class="num">${esc(r.tc)}</td><td class="num">${esc(r.kid)}</td><td>${esc(r.lang)}</td>
  </tr>`).join("") : `<tr><td colspan="${COLS.length}" class="empty">${esc(tr("empty"))}</td></tr>`;

  const left = (watch.left || []).slice().reverse();
  $("left").innerHTML = left.length ? left.map((l) => {
    const seen = (watch.seen || {})[l.id] || {};
    const after = Object.entries(seen).filter(([t, r]) => !t.startsWith(TAG + " (#") && r[1] >= l.leftOn).map(([t]) => t).join(", ");
    return `<tr><td><div class="name"><bdi>${esc(l.name)}</bdi></div><div class="id">ID ${esc(l.id)}</div></td><td>${esc(l.leftOn)}</td><td>${esc(after)}</td></tr>`;
  }).join("") : `<tr><td colspan="3" class="empty">—</td></tr>`;

  $("notes").innerHTML = [tr("n1", { s: watch.started }), tr("n2"), tr("n3", { d: 7 }), tr("n4"), ...(records ? [tr("n5", { d: String(records.pulledAt).slice(0, 10) })] : []), ...(TOKEN ? [tr("n6")] : [])].map((x) => `<li>${esc(x)}</li>`).join("");
}
$("rows").onclick = (e) => {
  const b = e.target.closest("[data-edit]"); if (!b) return;
  const r = rows.find((x) => String(x.id) === b.dataset.edit); if (r) editNote(r);
};

function applyTexts() {
  document.documentElement.lang = HTML_LANG(lang);
  ROOT.querySelectorAll("[data-t]").forEach((el) => { el.textContent = tr(el.dataset.t); });
  $("wa_q").placeholder = tr("search");
  if (roster) tcUpBox();
  if (watch) $("wa_meta").textContent = tr("updated", { t: new Date(watch.updated || roster.updated).toLocaleString(LOCALE(lang)), s: watch.started });
}

function table() {
  const head = ["Name", "Governor ID", "Rank", "Flags", "In NXS since", "Seen in other alliances", "Alliances seen", "Earlier names", "Similar names elsewhere",
    "Power", "Power change (7d)", "Kills", "Kills change (7d)", "TC", "Kingdom", "Language", "MightPulse record", "Clear", "Why / comments"];
  const body = sorted().map((r) => [r.name, r.id, r.rank, r.flags.map((f) => f.t).join("; "), r.since, r.from, r.hops || "", r.names, r.similar,
    r.power ?? "", r.pD ?? "", r.kills ?? "", r.kD ?? "", r.tc ?? "", r.kid ?? "", r.lang ?? "", r.m.uid ? `https://mightpulse.com/player/${r.m.uid}` : "", r.clear, r.why]);
  return [head, ...body];
}
$("wa_copyBtn").onclick = async () => {
  const text = table().map((row) => row.map((c) => String(c).replace(/[\t\n\r]+/g, " ")).join("\t")).join("\n");
  try { await navigator.clipboard.writeText(text); } catch (e) {
    const ta = document.createElement("textarea"); ta.value = text; ROOT.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
  }
  const b = $("wa_copyBtn"); b.textContent = tr("copied"); setTimeout(() => (b.textContent = tr("copy")), 2500);
};
$("csvBtn").onclick = () => {
  const csv = table().map((row) => row.map((c) => { const s = String(c); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(",")).join("\r\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = `nxs-watch-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
function setLang(l) { lang = l; store.lang = lang; save(); applyTexts(); if (watch) { build(); render(); rosterNowBox(); } };
$("wa_q").oninput = () => render();
$("onlyFlag").onchange = () => render();
$("newDays").value = newDays;
$("rivals").value = rivals; $("farms").value = farms;
$("rivals").onchange = () => { rivals = $("rivals").value; store.rivals = rivals; save(); build(); render(); };
$("farms").onchange = () => { farms = $("farms").value; store.farms = farms; save(); build(); render(); };
$("newDays").onchange = () => { newDays = Math.max(1, Number($("newDays").value) || 14); store.newDays = newDays; save(); build(); render(); };

async function init() {
  TOKEN = OFFICER.token;
  applyTexts();
  try {
    // copies remembered in this tab show at once; newer ones replace them when they arrive
    const refresh = (set) => (d) => { set(d); if (roster && watch) { build(); render(); } };
    // notes: the remembered copy is used at once, the newest arrives behind it
    const cachedNotes = OfficerData.cacheGet("notes");
    if (cachedNotes) notes = cachedNotes;
    const notesDone = loadNotes().then(() => { OfficerData.cacheSet("notes", notes); if (cachedNotes && roster && watch && JSON.stringify(notes) !== JSON.stringify(cachedNotes)) { build(); render(); } });
    const [a, b, rec] = await Promise.all([
      OfficerData.fetchJsonFast(ROSTER_URL, refresh((d) => { roster = d; })),
      watchGet(true, refresh((d) => { watch = d; })),
      OfficerData.fetchJsonFast("data/records-x7k2p9.json", refresh((d) => { records = d; })).catch(() => undefined),
      cachedNotes ? null : notesDone,
    ]);
    roster = a || null;
    if (rec !== undefined) records = rec;
    watch = b || null;
  } catch (e) {}
  if (!roster || !watch) { $("wa_noData").hidden = false; $("wa_noData").textContent = tr("noData"); return; }
  $("wa_app").hidden = false;
  applyTexts(); build(); render(); rosterNowBox(); tcUpBox();
}
/* 🏰 Town Center upgrades since KvK (Sherry 2026-12-13): the roster file is saved every day (a commit each time), so every older version holds each member's Town Center level.
   Compare the first version after KvK ended (2026-12-05) with each later one: who went up, from which level to which, on which day. Read in the browser (the file is encrypted), only when the card is opened. */
const TCUP_FROM = "2026-12-06T00:00:00Z";
const TCUP_T = {
  en: { t: "🏰 Town Center upgrades since KvK", note: "Who raised their Town Center (TG included) after KvK ended on 12/05: the first daily roster after it ({d}) compared with each later one. Members who joined later are compared from their first day on the roster.", load: "Loading the daily rosters…", none: "Nobody has raised their Town Center since then.", err: "Couldn't read the older rosters.", name: "Member", from: "Then", to: "Now", day: "Upgraded (UTC)", n: "{n} members", evNote: "A date range means the step happened somewhere between those two daily rosters.", evT: "Events that use KvK resources in this period (game calendar, UTC):", copy: "📥 Excel" },
  zh: { t: "🏰 KvK 後升城堡的人", note: "KvK 在 12/05 結束後，誰升了城堡（TG 也算）：拿 KvK 後第一份每日名冊（{d}）跟之後每一份比對。之後才加入的人，從他第一天出現在名冊上開始比。", load: "讀取每日名冊中…", none: "從那之後沒有人升城堡。", err: "讀不到舊的名冊。", name: "成員", from: "當時", to: "現在", day: "升級日（UTC）", n: "{n} 人", evNote: "寫成日期範圍的，代表是在那兩天的每日名冊之間升的。", evT: "這段期間會用到 KvK 資源的活動（遊戲行事曆，UTC）：", copy: "📥 下載 Excel" },
  pt: { t: "🏰 Centro da Cidade melhorado depois do KvK", note: "Quem subiu o Centro da Cidade (TG incluído) depois que o KvK terminou em 12/05: a primeira lista diária depois dele ({d}) comparada com cada uma seguinte. Quem entrou depois é comparado a partir do primeiro dia na lista.", load: "Lendo as listas diárias…", none: "Ninguém subiu o Centro da Cidade desde então.", err: "Não deu para ler as listas antigas.", name: "Membro", from: "Antes", to: "Agora", day: "Subiu em (UTC)", n: "{n} membros", evNote: "Um intervalo de datas quer dizer que subiu entre essas duas listas diárias.", evT: "Eventos que usam recursos de KvK no período (calendário do jogo, UTC):", copy: "📥 Baixar Excel" },
  ar: { t: "🏰 ترقيات مركز المدينة بعد KvK", note: "من رفع مركز المدينة (بما فيه TG) بعد انتهاء KvK في 12/05: أول قائمة يومية بعده ({d}) مقارنة بكل قائمة بعدها. من انضم لاحقًا يُقارن من أول يوم له في القائمة.", load: "جارٍ قراءة القوائم اليومية…", none: "لم يرفع أحد مركز المدينة منذ ذلك الحين.", err: "تعذّرت قراءة القوائم القديمة.", name: "العضو", from: "قبل", to: "الآن", day: "تاريخ الترقية (UTC)", n: "{n} أعضاء", evNote: "نطاق التاريخ يعني أن الترقية حدثت بين هاتين القائمتين اليوميتين.", evT: "الفعاليات التي تستهلك موارد KvK في هذه الفترة (تقويم اللعبة، UTC):", copy: "📥 تنزيل Excel" },
  ko: { t: "🏰 KvK 이후 도시센터를 올린 사람", note: "12/05 KvK가 끝난 뒤 도시센터(TG 포함)를 올린 사람: KvK 이후 첫 일일 명단({d})을 그 뒤의 명단 하나하나와 비교해요. 나중에 들어온 사람은 명단에 처음 나온 날부터 비교해요.", load: "일일 명단을 읽는 중…", none: "그 뒤로 도시센터를 올린 사람이 없어요.", err: "예전 명단을 읽지 못했어요.", name: "멤버", from: "그때", to: "지금", day: "올린 날 (UTC)", n: "{n}명", evNote: "날짜가 범위로 나오면 그 두 일일 명단 사이에 올렸다는 뜻이에요.", evT: "이 기간에 KvK 자원을 쓰는 이벤트 (게임 캘린더, UTC):", copy: "📥 Excel 받기" },
};
const tct = (k, v = {}) => String((TCUP_T[lang] || TCUP_T.en)[k] || TCUP_T.en[k]).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
let tcUpDone = false;
const tcLv = (lv) => +lv >= 35 ? "TG" + Math.floor((+lv - 30) / 5) + ((+lv - 30) % 5 ? "-" + ((+lv - 30) % 5) : "") : "TC" + lv;   // with the step inside a TG level (TG2-3), else TG2 → TG2 says nothing
function tcUpBox() {
  const box = $("wa_tcup"); if (!box) return;
  if (!tcUpDone) { box.innerHTML = `<summary><b>${esc(tct("t"))}</b></summary><div id="wa_tcupb" class="muted" style="margin-top:6px"></div>`; box.ontoggle = () => { if (box.open && !tcUpDone) tcUpLoad(); }; }
  else { box.querySelector("summary b").textContent = tct("t"); tcUpDraw(); }
}
/* the growth events from data/game-events.json (the game's own calendar) */
let tcUpGE = null;
const tcEvName = (k, lg) => (typeof EVENT_NAMES !== "undefined" && EVENT_NAMES[k] && EVENT_NAMES[k][lg]) || k;
/* the growth events in the whole period, listed once at the top (Sherry 2026-12-13: not on every person) */
/* only events that make people spend KvK resources (speedups, Truegold, hero shards, Master Emblems, charms, pets…) — Sherry 2026-12-14: "會使用到KvK資源的活動 例如 Alliance Brawl" */
const TCUP_EVS = ["Alliance Brawl", "Strongest Governor", "Armament Competition", "Officer Project", "Kingdom of Power"];
function tcUpEvList(lg) {
  const a = Date.parse(tcUpFrom) / 1000, b = Date.parse(tcUpTo) / 1000, d = (t) => new Date(t * 1000).toISOString().slice(5, 10).replace("-", "/");
  return TCUP_EVS.map((k) => ({ k, runs: ((tcUpGE && tcUpGE[k] && tcUpGE[k].runs) || []).filter(([s, f]) => f > a && s < b) })).filter((x) => x.runs.length)
    .sort((x, y) => x.runs[0][0] - y.runs[0][0] || x.k.localeCompare(y.k))
    .map((x) => tcEvName(x.k, lg) + " " + x.runs.map(([s, f]) => d(s) + "–" + d(f - 1)).join(", "));
}
const tcDay = (iso) => String(iso).slice(5, 10).replace("-", "/");
let tcUpList = null, tcUpFrom = "", tcUpTo = "";
async function tcUpLoad() {
  tcUpDone = true; const out = $("wa_tcupb"); out.textContent = tct("load");
  const R = OFFICER.repo, FILE = ROSTER_URL;
  const gh = (u) => fetch(u, { headers: Object.assign({ Accept: "application/vnd.github+json" }, OFFICER.token ? { Authorization: `Bearer ${OFFICER.token}` } : {}), cache: "no-store" }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  try {
    try { const g = await fetch("data/game-events.json?t=" + Date.now(), { cache: "no-store" }); if (g.ok) tcUpGE = (await g.json()).events || null; } catch (e) {}
    const cs = (await gh(`https://api.github.com/repos/${R.owner}/${R.name}/commits?path=${FILE}&since=${TCUP_FROM}&per_page=100`)).map((c) => ({ sha: c.sha, at: c.commit.author.date })).sort((a, b) => a.at.localeCompare(b.at));
    const snaps = [];
    for (const c of cs) { try { const r = await fetch(`https://raw.githubusercontent.com/${R.owner}/${R.name}/${c.sha}/${FILE}`, { cache: "no-store" }); if (!r.ok) continue; const d = await OfficerData.open(await r.json()); if (d && d.members) snaps.push({ at: c.at, m: new Map(d.members.map((x) => [String(x.id), x])) }); } catch (e) {} }
    if (roster && roster.members) snaps.push({ at: roster.updated || new Date().toISOString(), m: new Map(roster.members.map((x) => [String(x.id), x])) });
    if (snaps.length < 2) throw new Error("few");
    // a step = the level went up between two daily rosters: it happened somewhere between the one before (seen) and this one (at)
    const first = {}, last = {}, seen = {}, ups = {};
    for (const s of snaps) for (const [id, x] of s.m) { const lv = +x.tc; if (!lv) continue;
      if (first[id] == null) first[id] = lv;
      else if (lv > (last[id] ?? first[id])) (ups[id] = ups[id] || []).push({ from: seen[id], at: s.at, lv });
      last[id] = Math.max(last[id] ?? first[id], lv); seen[id] = s.at; }
    const now = snaps[snaps.length - 1].m;
    tcUpFrom = snaps[0].at; tcUpTo = snaps[snaps.length - 1].at;
    tcUpList = Object.keys(ups).filter((id) => now.has(id)).map((id) => ({ id, name: now.get(id).name, a: first[id], b: last[id], steps: ups[id] })).sort((x, y) => (y.b - y.a) - (x.b - x.a) || y.b - x.b || x.name.localeCompare(y.name));
    tcUpDraw();
  } catch (e) { tcUpDone = false; out.textContent = tct("err"); }
}
/* 📥 Excel (Sherry 2026-12-13: the Discord text was too long): one row per step, English headers and event names */
async function tcUpExcel(list, btn) {
  const old = btn.textContent; btn.textContent = "…";
  try {
    await loadScripts(["js/vendor/exceljs-4.4.0.min.js"]);
    const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("TC upgrades"), F = { name: "Arial" };
    ws.columns = [{ width: 28 }, { width: 13 }, { width: 14 }, { width: 14 }, { width: 16 }, { width: 10 }];
    ws.addRow([`Town Center upgrades since KvK (${tcDay(tcUpFrom)} – ${tcDay(tcUpTo)}, daily roster, UTC)`]).font = { ...F, bold: true, size: 12 };
    const evs = tcUpEvList("en"); if (evs.length) { ws.addRow(["Events that use KvK resources in this period (game calendar, UTC):"]).font = { ...F, bold: true }; evs.forEach((x) => { ws.addRow([x]).font = F; }); }
    ws.addRow([]);
    const hr = ws.addRow(["Member", "ID", "Before (" + tcDay(tcUpFrom) + ")", "Now (" + tcDay(tcUpTo) + ")", "Step date (UTC)", "Step to"]), h = hr.number;
    hr.eachCell((c) => { c.font = { ...F, bold: true }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE8E8E8" } }; });
    list.forEach((r) => r.steps.forEach((st, k) => { const row = ws.addRow([k ? "" : r.name, k ? "" : String(r.id), k ? "" : tcLv(r.a), k ? "" : tcLv(r.b), tcWhen(st), tcLv(st.lv)]); row.eachCell((c) => { c.font = F; c.alignment = { vertical: "top" }; }); }));
    ws.views = [{ state: "frozen", ySplit: h }]; ws.autoFilter = { from: { row: h, column: 1 }, to: { row: h, column: 6 } };
    const blob = new Blob([await wb.xlsx.writeBuffer()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `TC upgrades since KvK ${String(tcUpTo).slice(0, 10)}.xlsx`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000); btn.textContent = "✓";
  } catch (e) { btn.textContent = "⚠️"; }
  setTimeout(() => (btn.textContent = old), 1500);
}
const tcWhen = (st) => (tcDay(st.from) === tcDay(st.at) ? tcDay(st.at) : tcDay(st.from) + "–" + tcDay(st.at));
function tcUpDraw() {
  const out = $("wa_tcupb"); if (!out || !tcUpList) return; const list = tcUpList;
  const step = (st) => `${tcWhen(st)} → ${tcLv(st.lv)}`, evs = tcUpEvList(lang);
  const head = `<div style="font-size:12.5px;margin-bottom:6px">${esc(tct("note", { d: String(tcUpFrom).slice(0, 16).replace("T", " ") + " UTC" }))}<br>${esc(tct("evNote"))}</div>${evs.length ? `<div style="font-size:12.5px;margin-bottom:6px"><b>${esc(tct("evT"))}</b><br>${evs.map(esc).join("<br>")}</div>` : ""}`;
  out.className = ""; out.innerHTML = head + (list.length ? `<div class="row" style="gap:8px;align-items:center;margin-bottom:6px"><span class="muted">${esc(tct("n", { n: list.length }))}</span><button type="button" class="btn small" id="wa_tccp">${esc(tct("copy"))}</button></div><div class="tbl-wrap" style="max-height:50vh"><table><thead><tr><th>${esc(tct("name"))}</th><th class="num">${esc(tct("from"))}</th><th class="num">${esc(tct("to"))}</th><th>${esc(tct("day"))}</th></tr></thead><tbody>${list.map((r) => `<tr><td><div class="name" data-card="${esc(r.id)}"><bdi>${esc(r.name)}</bdi></div></td><td class="num">${esc(tcLv(r.a))}</td><td class="num"><b>${esc(tcLv(r.b))}</b></td><td class="wrapc">${r.steps.map((st) => esc(step(st))).join("<br>")}</td></tr>`).join("")}</tbody></table></div>` : `<div class="muted">${esc(tct("none"))}</div>`);
  if ($("wa_tccp")) $("wa_tccp").onclick = () => tcUpExcel(list, $("wa_tccp"));
}
/* 🔄 Update roster now (shared with 🚚 Move — js/officer/core.js): the new roster and watch history come in by themselves */
function rosterNowBox() {
  const box = $("wa_rn"); if (!box) return;
  box.innerHTML = OFFICER.rosterNow.html("wa_rnb");
  OFFICER.rosterNow.bind($("wa_rnb"), () => roster && roster.updated, async (r) => { try { roster = WF ? (await OfficerData.fetchJson(ROSTER_URL)) || roster : r; } catch (e) {} try { watch = (await watchGet(false)) || watch; } catch (e) {} build(); render(); });
}

OFFICER.cardFrom((id) => { const m = roster && (roster.members || []).find((x) => String(x.id) === String(id)); return m ? { ...m, alliance: m.allianceNow || (roster.alliance && roster.alliance.tag) || "" } : null; });   // 🪪 member card
OFFICER_PAGES.watch = { init, applyTexts, setLang };


})();
