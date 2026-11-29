/* NXS officer page — ⚖️ Compare (registers OFFICER_PAGES.attack; own tab, nobody by default, admins always).
   Simple version (Sherry, 2026-10-30): everything comes from TODAY's MightPulse boards — no old battle-report stats to keep up.
   - Strength of a leader S = Governor gear + Hero equip + Master power (millions), from the newest daily snapshot
     (data/mp-history/, scripts/mp-history.js). Only players in the kingdom top 100 of all three boards have it.
   - 🗡️ Swordland card: our list from a shared 📊 Ranking plan, the opposing alliance fetched on the spot through the Worker ({sspull}),
     one ranking of both sides by Strength.
   - 2026-11-18 (Sherry): in a battle this page is for grabbing data fast and reading who is stronger — nothing to fill in. The ⚔️ attack /
     defence planner (hidden since 2026-11-04) and the 🗡️ one-rally estimate with its settings were deleted. The 📊 Strength list and the
     🗡️ list mark ≫ ＞ ≈ ＜ ≪ against one chosen person 📍 (relOf: under 10% apart ≈, 10–30% one gap, 30%+ two gaps — provisional). */
(function () {
const $ = (id) => document.getElementById(id);
const esc = OFFICER.util.esc;
const T = {
  en: { title: "⚖️ Compare", intro: "Compare two players (⚖️), see today's strength of the main players, and scout other kingdoms (🔭, e.g. the KvK opponent).",
    more: "More settings", p: "p (1.5 – 2)", pick: "— choose —",
    colS: "Strength", 
    
    bT: "📊 Today's strength", bNote: "Strength = Governor gear + Hero equip + Master power (millions). Only players in the kingdom top 100 of all three boards have one.", bData: "Boards from {d} · kingdom {k}", kvL: "⚡ KvK week: updated every 2 h · fetched {t} · MightPulse data from {c} · {x}", kvNew: "changed since the last fetch", kvSame: "same as the last fetch", bNoData: "No MightPulse boards yet (saved every day at 20:45 UTC).", bFind: "Search a player…", gear: "Gov gear", heq: "Hero equip", mst: "Master" },
  zh: { title: "⚖️ 比一比", intro: "比較兩個人（⚖️）、看今天各方主力的強度、偵查其他王國（🔭，例如 KvK 對手）。",
    more: "更多設定", p: "p（1.5 – 2）", pick: "— 選擇 —",
    colS: "強度", 
    
    bT: "📊 今天的強度", bNote: "強度 = 領主裝備 + 英雄裝備 + 大師戰力（百萬）。三個榜都在王國前 100 名的人才有強度。", bData: "排行榜日期 {d} · 王國 {k}", kvL: "⚡ KvK 週：每 2 小時更新 · 抓取 {t} · MightPulse 資料時間 {c} · {x}", kvNew: "跟上一次比有變", kvSame: "跟上一次一樣", bNoData: "還沒有 MightPulse 排行榜資料（每天 20:45 UTC 存一份）。", bFind: "搜尋玩家…", gear: "領主裝備", heq: "英雄裝備", mst: "大師" },
  pt: { title: "⚖️ Comparar", intro: "Compare dois jogadores (⚖️), veja a força de hoje dos principais jogadores e espie outros reinos (🔭, ex.: o adversário do KvK).",
    more: "Mais opções", p: "p (1,5 – 2)", pick: "— escolha —",
    colS: "Força", 
    
    bT: "📊 Força de hoje", bNote: "Força = Equip. do governador + Equip. de heróis + Poder de mestre (milhões). Só quem está no top 100 do reino nos três tem força.", bData: "Rankings de {d} · reino {k}", kvL: "⚡ Semana de KvK: atualiza a cada 2 h · buscado {t} · dados do MightPulse de {c} · {x}", kvNew: "mudou desde a última busca", kvSame: "igual à última busca", bNoData: "Ainda sem rankings do MightPulse (salvos todo dia às 20:45 UTC).", bFind: "Procurar jogador…", gear: "Equip. gov.", heq: "Equip. heróis", mst: "Mestre" },
  ar: { title: "⚖️ المقارنة", intro: "قارن بين لاعبَين (⚖️)، وشاهد قوة اليوم لأقوى اللاعبين، واستطلع ممالك أخرى (🔭، مثل خصم KvK).",
    more: "إعدادات أخرى", p: "p (1.5 – 2)", pick: "— اختر —",
    colS: "القوة", 
    
    bT: "📊 قوة اليوم", bNote: "القوة = عتاد الحاكم + عتاد الأبطال + قوة المعلّم (بالملايين). فقط من هو ضمن أفضل 100 في المملكة في اللوحات الثلاث له قوة.", bData: "لوحات {d} · المملكة {k}", kvL: "⚡ أسبوع KvK: تحديث كل ساعتين · جُلب {t} · بيانات MightPulse من {c} · {x}", kvNew: "تغيّر منذ آخر جلب", kvSame: "مثل آخر جلب", bNoData: "لا توجد لوحات MightPulse بعد (تُحفظ يوميًا 20:45 UTC).", bFind: "ابحث عن لاعب…", gear: "عتاد الحاكم", heq: "عتاد الأبطال", mst: "المعلّم" },
  ko: { title: "⚖️ 비교", intro: "두 사람을 비교하고 (⚖️), 오늘 주력들의 강도를 보고, 다른 왕국을 정찰해요 (🔭, 예: KvK 상대).",
    more: "추가 설정", p: "p (1.5 – 2)", pick: "— 선택 —",
    colS: "강도", 
    
    bT: "📊 오늘의 강도", bNote: "강도 = 영주 장비 + 영웅 장비 + 마스터 전투력 (백만). 세 랭킹 모두 왕국 상위 100 안인 사람만 강도가 있어요.", bData: "랭킹 날짜 {d} · 왕국 {k}", kvL: "⚡ KvK 주간: 2시간마다 업데이트 · 가져옴 {t} · MightPulse 데이터 시각 {c} · {x}", kvNew: "지난번과 달라짐", kvSame: "지난번과 같음", bNoData: "아직 MightPulse 랭킹이 없어요 (매일 20:45 UTC 저장).", bFind: "플레이어 찾기…", gear: "영주 장비", heq: "영웅 장비", mst: "마스터" },
};
/* 🏰 in our kingdom vs ⚔️ KvK: who counts as "us" and "them" */
const MT = {"en": {}, "zh": {}, "pt": {}, "ar": {}, "ko": {}};
/* 🗡️ Swordland, ⚔️/🛡️ direction, tier mix, troop ratio (2026-10-30) — added on top of T / MT; same keys override the old wording */
const NT = {
  en: { rsT:"🔍 Who of [{tag}] is playing", rsNote: "Search their members (name or rank) and tick who is in this battle. Only ticked players go into the ranking.", rsFind:"🔎 Search a name or R4…", rsSel:"{n} / {t} picked", rsNone:"Nobody picked yet — search above and tick their players.", rkNote2: "Our ticked list + their picked players, strongest first. 📍 = the person everyone is compared with (tap 📍 on another row to change). Tap one of ours: Confirmed ↔ Substitute.", svT:"Saved opponents (on this device — kept until you delete them)", svOpen:"Open", svDel:"🗑 Delete", svAsk:"Delete the saved data of [{tag}] #{kid}?", find:"🔎 find a name", inL:"Playing", inUs:"Us:", inAll:"✓ All", inNone:"✗ None", inTop:"Only the top", offT:"Not ticked ({n}) — tick to add back", rkT:"📊 Both sides, by Strength", 
    
    
    
    mix: "Mix…", 
    tr: "Troop ratio (Infantry : Cavalry : Archers)", 
    
    
    ssT: "🗡️ Swordland — the Swordshrine", ssIntro: "Fetch the opponent at the start of the battle, tick who is playing, then read who is stronger than whom.",
    ssOur: "① Our list", ssPlan: "Ranking plan", ssNoPlan: "No shared plans found (or no access to 📊 Ranking).", 
    conf: "Confirmed", subL: "Substitute", ssCnt: "{c} confirmed · {s} substitutes", nm: "Name", pw: "Power",
    ssOpp: "② Opponent alliance", ssKid: "Kingdom", ssTag: "Alliance tag", ssGo: "🔄 Fetch", ssBusy: "Fetching…",
    ssGot: "[{tag}] {name} · #{kid} · {n} members · fetched {t}", ssErrNF: "Alliance not found — check the kingdom number and the tag.", ssErr: "Couldn't fetch ({e}).",
    ssLogin: "Log in with Discord first (top of the page).", ssEstN: "{n} of them have a Strength from the boards; the rest are estimated from Power (≈).",
    
    
    
    
    
    
    
    
    ssCav: "Strength shows investment only (Governor Gear + Hero Gear + Masters): troops, tiers, hero skills and buffs are not in it." },
  zh: { rsT:"🔍 [{tag}] 這次誰會參戰", rsNote: "搜尋他們的成員（名字或階級），勾選這次會參戰的人。只有勾選的人會進排名。", rsFind:"🔎 搜尋名字或 R4…", rsSel:"已選 {n} / {t} 人", rsNone:"還沒選——在上面搜尋，勾選他們的人。", rkNote2: "我們勾選的名單 + 對方選好的人，依強度排。📍 = 比較對象（點別列的 📍 可以換人）。點我們的人：確定 ↔ 替補。", svT:"已存的對手（存在這台裝置，刪掉之前都會留著）", svOpen:"打開", svDel:"🗑 刪除", svAsk:"刪除 [{tag}] #{kid} 存的資料？", find:"🔎 找名字", inL:"參戰", inUs:"我方：", inAll:"✓ 全勾", inNone:"✗ 全不勾", inTop:"只勾前", offT:"沒勾的（{n} 人）——勾回來就會加回去", rkT:"📊 雙方排名（依強度）", 
    
    
    
    mix: "混合…", 
    tr: "兵種比例（步兵：騎兵：弓兵）", 
    
    
    ssT: "🗡️ 聖劍爭奪——聖劍祭壇", ssIntro: "一開場先抓對手、勾出參戰的人，再看誰比誰強。",
    ssOur: "① 我們的名單", ssPlan: "排名計畫", ssNoPlan: "找不到共用計畫（或沒有 📊 排名的權限）。", 
    conf: "確定", subL: "替補", ssCnt: "確定 {c} 人 · 替補 {s} 人", nm: "名字", pw: "戰力",
    ssOpp: "② 對手聯盟", ssKid: "王國", ssTag: "聯盟縮寫", ssGo: "🔄 抓取", ssBusy: "抓取中…",
    ssGot: "[{tag}] {name} · #{kid} · {n} 人 · {t} 抓取", ssErrNF: "找不到這個聯盟——檢查王國編號跟縮寫。", ssErr: "抓不到（{e}）。",
    ssLogin: "請先用 Discord 登入（頁面最上面）。", ssEstN: "其中 {n} 人有排行榜的強度；其他人用戰力估算（≈）。",
    
    
    
    
    
    
    
    
    ssCav: "強度只看得出投資量（領主裝備 + 英雄裝備 + 大師）：兵數、兵等、英雄技能和增益都不在裡面。" },
  pt: { rsT:"🔍 Quem de [{tag}] vai jogar", rsNote: "Procure os membros deles (nome ou cargo) e marque quem está nesta batalha. Só os marcados entram no ranking.", rsFind:"🔎 Buscar nome ou R4…", rsSel:"{n} / {t} escolhidos", rsNone:"Ninguém escolhido — busque acima e marque os jogadores deles.", rkNote2: "A nossa lista marcada + os jogadores deles escolhidos, do mais forte ao mais fraco. 📍 = a pessoa com quem todos são comparados (toque no 📍 de outra linha para trocar). Toque num dos nossos: Confirmado ↔ Reserva.", svT:"Adversários salvos (neste aparelho — ficam até você apagar)", svOpen:"Abrir", svDel:"🗑 Apagar", svAsk:"Apagar os dados salvos de [{tag}] #{kid}?", find:"🔎 achar nome", inL:"Joga", inUs:"Nós:", inAll:"✓ Todos", inNone:"✗ Nenhum", inTop:"Só os primeiros", offT:"Não marcados ({n}) — marque para voltar", rkT:"📊 Os dois lados, por Força", 
    
    
    
    mix: "Mistura…", 
    tr: "Proporção (Infantaria : Cavalaria : Arquearia)", 
    
    
    ssT: "🗡️ Terra das Espadas — o Templo da Espada", ssIntro: "Busque o adversário no início da batalha, marque quem joga e veja quem é mais forte que quem.",
    ssOur: "① Nossa lista", ssPlan: "Plano do ranking", ssNoPlan: "Nenhum plano compartilhado (ou sem acesso ao 📊 Ranking).", 
    conf: "Confirmado", subL: "Reserva", ssCnt: "{c} confirmados · {s} reservas", nm: "Nome", pw: "Poder",
    ssOpp: "② Aliança adversária", ssKid: "Reino", ssTag: "Tag da aliança", ssGo: "🔄 Buscar", ssBusy: "Buscando…",
    ssGot: "[{tag}] {name} · #{kid} · {n} membros · buscado {t}", ssErrNF: "Aliança não encontrada — confira o número do reino e a tag.", ssErr: "Não deu para buscar ({e}).",
    ssLogin: "Entre com o Discord primeiro (topo da página).", ssEstN: "{n} deles têm Força pelos rankings; os outros são estimados pelo Poder (≈).",
    
    
    
    
    
    
    
    
    ssCav: "A Força mostra só investimento (Equip. do Chefe + Equip. do Herói + Mestres): tropas, níveis, habilidades de heróis e buffs não entram." },
  ar: { rsT:"🔍 من سيشارك من [{tag}]", rsNote: "ابحث في أعضائهم (الاسم أو الرتبة) وحدّد من يشارك في هذه المعركة. المحددون فقط يدخلون الترتيب.", rsFind:"🔎 ابحث عن اسم أو R4…", rsSel:"تم اختيار {n} / {t}", rsNone:"لم يُختر أحد بعد — ابحث في الأعلى وحدّد لاعبيهم.", rkNote2: "قائمتنا المحددة + لاعبوهم المختارون، الأقوى أولًا. 📍 = الشخص الذي يُقارَن به الجميع (اضغط 📍 في صف آخر للتغيير). اضغط على أحد لاعبينا: مؤكد ↔ بديل.", svT:"الخصوم المحفوظون (على هذا الجهاز — يبقون حتى تحذفهم)", svOpen:"فتح", svDel:"🗑 حذف", svAsk:"حذف البيانات المحفوظة لـ [{tag}] ‎#{kid}؟", find:"🔎 ابحث عن اسم", inL:"يشارك", inUs:"نحن:", inAll:"✓ الكل", inNone:"✗ لا أحد", inTop:"فقط أول", offT:"غير المحدَّدين ({n}) — حدّد لإعادتهم", rkT:"📊 الطرفان حسب القوة", 
    
    
    
    mix: "خليط…", 
    tr: "نسبة القوات (المشاة : الفرسان : الرماة)", 
    
    
    ssT: "🗡️ أرض السيوف — ضريح السيوف", ssIntro: "اجلب الخصم في بداية المعركة، حدّد المشاركين، ثم اقرأ من أقوى ممّن.",
    ssOur: "① قائمتنا", ssPlan: "خطة الترتيب", ssNoPlan: "لا توجد خطط مشتركة (أو لا صلاحية لـ 📊 الترتيب).", 
    conf: "مؤكَّد", subL: "بديل", ssCnt: "{c} مؤكَّد · {s} بديل", nm: "الاسم", pw: "القوة",
    ssOpp: "② تحالف الخصم", ssKid: "المملكة", ssTag: "وسم التحالف", ssGo: "🔄 جلب", ssBusy: "جارٍ الجلب…",
    ssGot: "[{tag}] {name} · ‎#{kid} · {n} عضو · جُلب {t}", ssErrNF: "لم يُعثر على التحالف — تحقّق من رقم المملكة والوسم.", ssErr: "تعذّر الجلب ({e}).",
    ssLogin: "سجّل الدخول بـ Discord أولًا (أعلى الصفحة).", ssEstN: "لدى {n} منهم قوة من لوحات الترتيب؛ والباقون مقدَّرون من القوة (≈).",
    
    
    
    
    
    
    
    
    ssCav: "القوة تُظهر الاستثمار فقط (عتاد الحاكم + عتاد البطل + المعلّمون): الجنود والمستويات ومهارات الأبطال والتعزيزات ليست ضمنها." },
  ko: { rsT:"🔍 [{tag}]에서 이번에 누가 참전하나", rsNote: "상대 멤버를 검색하고 (이름이나 직급) 이번 전투에 나오는 사람을 체크하세요. 체크한 사람만 순위에 들어가요.", rsFind:"🔎 이름이나 R4 검색…", rsSel:"{n} / {t}명 선택", rsNone:"아직 아무도 안 골랐어요 — 위에서 검색해서 체크하세요.", rkNote2: "체크한 우리 명단 + 고른 상대 플레이어, 강한 순. 📍 = 모두를 비교하는 기준 (다른 줄의 📍를 누르면 바뀜). 우리 사람을 누르면: 확정 ↔ 후보.", svT:"저장된 상대 (이 기기 — 지울 때까지 남아요)", svOpen:"열기", svDel:"🗑 삭제", svAsk:"[{tag}] #{kid} 저장 데이터를 지울까요?", find:"🔎 이름 찾기", inL:"참전", inUs:"우리:", inAll:"✓ 전체", inNone:"✗ 해제", inTop:"상위만", offT:"체크 안 된 사람 ({n}명) — 체크하면 다시 들어가요", rkT:"📊 양쪽 순위 (강도순)", 
    
    
    
    mix: "혼합…", 
    tr: "병종 비율 (보병 : 기병 : 궁병)", 
    
    
    ssT: "🗡️ 성검 쟁탈 — 성검 제단", ssIntro: "전투 시작 때 상대를 가져오고 참전자를 체크한 뒤, 누가 누구보다 강한지 보세요.",
    ssOur: "① 우리 명단", ssPlan: "순위 계획", ssNoPlan: "공유 계획이 없어요 (또는 📊 순위 권한 없음).", 
    conf: "확정", subL: "후보", ssCnt: "확정 {c}명 · 후보 {s}명", nm: "이름", pw: "전투력",
    ssOpp: "② 상대 연맹", ssKid: "왕국", ssTag: "연맹 태그", ssGo: "🔄 가져오기", ssBusy: "가져오는 중…",
    ssGot: "[{tag}] {name} · #{kid} · {n}명 · {t}에 가져옴", ssErrNF: "연맹을 찾을 수 없어요 — 왕국 번호와 태그를 확인하세요.", ssErr: "가져오지 못했어요 ({e}).",
    ssLogin: "먼저 Discord로 로그인하세요 (페이지 맨 위).", ssEstN: "그중 {n}명은 순위표의 강도가 있고, 나머지는 전투력으로 추정 (≈).",
    
    
    
    
    
    
    
    
    ssCav: "강도는 투자량만 보여줘요 (영주 장비 + 영웅 장비 + 마스터): 병력, 등급, 영웅 스킬, 버프는 들어 있지 않아요." }
};
for (const [l, o] of Object.entries(MT)) Object.assign(T[l], o);
for (const [l, o] of Object.entries(NT)) Object.assign(T[l], o);
let lang = OFFICER.lang || "en";
const t = (k) => (T[lang] || T.en)[k] ?? T.en[k];
const fill = (s, v) => Object.entries(v || {}).reduce((x, [a, b]) => x.split("{" + a + "}").join(b), s);
const norm = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const fmtN = (n) => n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(Math.round(n));
const AI_URL = "https://nxs-ai.tapegirljoke.workers.dev", DISCORD_LS = "nxs-discord-v1";

let SNAP = null, snapDay = null, findQ = "", SCB = null;   // LIVE = ⚡ KvK live boards (data/kvk-live-x7k2p9.json, every 2 h in KvK week — scripts/kvk-live.js)
let LIVE = null;   // SCB = the 🔭 Scout file (data/scout-x7k2p9.json)
const SSDEF = { off: {}, topN: 20, plan: "", ov: {}, kid: "", tag: "", ref: "" };
const PDEF = { ss: SSDEF };   // (the ⚔️ attack / defence planner was deleted on 2026-11-18 — Sherry: not important; old saved fields are simply ignored)
const clone = (x) => JSON.parse(JSON.stringify(x));
let PLAN = (() => { try { const p = JSON.parse(localStorage.getItem("nxs-attack-v2")); return p && typeof p === "object" ? p : null; } catch (e) { return null; } })();
PLAN = Object.assign(clone(PDEF), PLAN || {}); PLAN.ss = Object.assign(clone(SSDEF), PLAN.ss || {});
const keep = () => { try { localStorage.setItem("nxs-attack-v2", JSON.stringify(PLAN)); } catch (e) {} };

/* players on the newest snapshot's boards: gid → { name, al, kid, b: { board: score } } */
const B3 = ["gov_gear", "hero_equip", "master_power"];
let PL = {}, CPOW = null;
function buildPlayers() {
  PL = {}; if ((!SNAP || !SNAP.boards) && !SCB) return;
  for (const [key, bd] of Object.entries((SNAP && SNAP.boards) || {})) { const [kid, board] = key.split(":");
    for (const r of bd.rows || []) { const id = String(r.governor_id); const p = PL[id] = PL[id] || { id, name: r.nick_name, al: r.alliance_abbr || "", kid: +kid, b: {} }; p.b[board] = r.score; } }
  /* + the 🔭 Scout file's boards (fetched on the spot for the KvK opponent; the daily snapshot only has them from the next day) */
  for (const [kid, k] of Object.entries((SCB && SCB.kingdoms) || {})) for (const [board, rows] of Object.entries(k.boards || {})) {
    if (SNAP && SNAP.boards && SNAP.boards[`${kid}:${board}`] && !(Date.parse(k.asOf) > Date.parse(SNAP.made || snapDay || 0))) continue;   // the snapshot is newer
    for (const [, gid, name, al, score] of rows) { if (gid == null) continue; const id = String(gid); const p = PL[id] = PL[id] || { id, name, al: al || "", kid: +kid, b: {} }; p.b[board] = score; } }
  /* + ⚡ KvK live boards (Sherry 2026-11-06): newer than the daily snapshot during KvK week → they win */
  if (LIVE && LIVE.kingdoms && Date.parse(LIVE.made) > Date.parse((SNAP && SNAP.made) || snapDay || 0))
    for (const [kid, k] of Object.entries(LIVE.kingdoms)) for (const [board, bd] of Object.entries(k.boards || {}))
      for (const [, gid, name, al, score] of bd.rows || []) { if (gid == null) continue; const id = String(gid); const p = PL[id] = PL[id] || { id, name, al: al || "", kid: +kid, b: {} }; p.b[board] = score; if (name) p.name = name; p.al = al || p.al; }
  /* Strength per million Power (median of everyone who has both) — to estimate S for players below the top 100 */
  const q = Object.values(PL).filter((p) => sOf(p) && p.b.personal_power).map((p) => sOf(p) / (p.b.personal_power / 1e6)).sort((a, b) => a - b);
  CPOW = q.length ? q[q.length >> 1] : null;
}
/* ⚡ one line under the board date: when the KvK live boards were fetched, how old MightPulse's own data is, and whether anything changed */
function liveLine() {
  if (!LIVE || !LIVE.made || Date.now() - Date.parse(LIVE.made) > 2 * 864e5) return "";
  const hm = (x) => { const d = new Date(x); return isNaN(d) ? "?" : d.toLocaleString(({ zh: "zh-TW", pt: "pt-BR", ar: "ar-u-nu-latn", ko: "ko-KR" }[OFFICER.lang] || "en-GB"), { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }); };
  const caps = []; for (const k of Object.values(LIVE.kingdoms || {})) for (const b of Object.values(k.boards || {})) if (b.captured_at) caps.push(Date.parse(b.captured_at));
  const cap = caps.length ? Math.max(...caps) : null;
  return `<div class="muted" style="font-size:12.5px;margin:-4px 0 8px">${esc(fill(t("kvL"), { t: hm(LIVE.made), c: cap ? hm(cap) : "?", x: t(LIVE.changed ? "kvNew" : "kvSame") }))}</div>`;
}
const sOf = (p) => p && B3.every((b) => p.b[b] != null) ? B3.reduce((s, b) => s + p.b[b] / 1e6, 0) : (p && p.sEst) || null;   // sEst: a player known only from a fetched alliance / a plan (S ≈ from Power)
const ours = (p) => /^nxs$/i.test(p.al || "");

/* ≫ ＞ ≈ ＜ ≪ against one person (Sherry 2026-11-18: "a ranking that says who is greater than whom, who is about equal" — ≈ = luck and buffs
   decide, ＞ = only overwhelming troop numbers win, ≫ (two gaps or more) = no way to win). Same cut-offs as ⚖️ Super compare: under 10% apart = ≈,
   10–30% = one gap, 30% or more = two gaps. Cut-offs are provisional (not checked against battle reports yet). */
const REL_T = {
  en: { leg: "📍 = the person everyone is compared with (tap a name to change). ≈ within 10%: luck and buffs decide · ＞ 10–30% stronger: only far more troops win · ≫ 30%+ stronger: no way to win · ＜ ≪ the same, weaker. Cut-offs are provisional.", ref: "compared with {n}" },
  zh: { leg: "📍 = 比較對象（點名字可以換人）。≈ 差 10% 以內：看當下運氣和增益 · ＞ 強 10–30%：要靠壓倒性的兵力才打得贏 · ≫ 強 30% 以上：怎麼樣都打不贏 · ＜ ≪ 是反過來（比較弱）。門檻是暫定的（研究中）。", ref: "跟 {n} 比" },
  pt: { leg: "📍 = a pessoa com quem todos são comparados (toque num nome para trocar). ≈ até 10%: sorte e buffs decidem · ＞ 10–30% mais forte: só com muito mais tropas · ≫ 30%+ mais forte: sem chance · ＜ ≪ o mesmo, mais fraco. Limites provisórios.", ref: "comparado com {n}" },
  ar: { leg: "📍 = الشخص الذي يُقارَن به الجميع (اضغط على اسم للتغيير). ≈ ضمن 10%: الحظ والتعزيزات تحسم · ＞ أقوى بـ10–30%: لا فوز إلا بجنود أكثر بكثير · ≫ أقوى بـ30%+: لا سبيل للفوز · ＜ ≪ العكس (أضعف). الحدود مؤقتة.", ref: "مقارنة مع {n}" },
  ko: { leg: "📍 = 모두를 비교하는 기준 (이름을 누르면 바뀜). ≈ 10% 이내: 운과 버프가 결정 · ＞ 10–30% 강함: 병력이 압도적으로 많아야 이김 · ≫ 30% 이상 강함: 이길 방법 없음 · ＜ ≪ 반대 (약함). 기준은 임시.", ref: "{n} 기준" } };
const relT = (k) => (REL_T[lang] || REL_T.en)[k];
const relOf = (s, ref) => { if (!s || !ref) return ""; const d = Math.max(s, ref) / Math.min(s, ref) - 1; return d < 0.1 ? "≈" : s > ref ? (d < 0.3 ? "＞" : "≫") : (d < 0.3 ? "＜" : "≪"); };
const relHtml = (s, ref, isRef) => { if (isRef) return ` <span title="📍">📍</span>`; const m = relOf(s, ref); return m ? ` <b class="ak-rel" style="color:${m === "≈" ? "#777" : m === "＞" || m === "≫" ? "#b45309" : "#2e7d4f"}">${m}</b>` : ""; };
/* 📋 one-line version (Sherry 2026-11-29): the sorted list as one line, each mark compares a person with the next one — "A ≫ B ＞ C ≈ D" */
const LINE_T = { en: "📋 One line", zh: "📋 一行版", pt: "📋 Uma linha", ar: "📋 سطر واحد", ko: "📋 한 줄" };
const chainLine = (xs) => xs.map((x, i) => (i ? " " + (relOf(xs[i - 1].s, x.s) || "≈") + " " : "") + x.n).join("");
const lineBox = (id, line) => !line ? "" : `<div class="ak-line"><button type="button" class="btn small" data-line="${id}">${esc(LINE_T[lang] || LINE_T.en)}</button><span id="${id}">${esc(line)}</span></div>`;
async function copyLine(btn) {
  const el = $(btn.dataset.line); if (!el) return; const txt = el.textContent; let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
    const a = document.createElement("textarea"); a.value = txt; a.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(a); a.select();
    try { ok = document.execCommand("copy"); } catch (x) {} a.remove(); }
  const old = btn.textContent; btn.textContent = ok ? "✓" : "✕"; setTimeout(() => { btn.textContent = old; }, 1500);
}
const BT = { en: { only: "Only NXS", top: "Top {n} by strength — everyone together (all kingdoms we have data for).", none: "No match." },
  zh: { only: "只看 NXS", top: "依強度排的前 {n} 名——所有人一起排（我們有資料的所有王國）。", none: "找不到。" },
  pt: { only: "Só NXS", top: "Top {n} por força — todos juntos (todos os reinos com dados).", none: "Nada encontrado." },
  ar: { only: "NXS فقط", top: "أفضل {n} حسب القوة — الجميع معًا (كل الممالك التي لدينا بياناتها).", none: "لا نتائج." },
  ko: { only: "NXS만", top: "강도 순 상위 {n}명 — 모두 함께 (데이터가 있는 모든 왕국).", none: "없음." } };
const bt = (k) => (BT[lang] || BT.en)[k];
function boardsCard() {   // 📊 one list, everyone together (Sherry 2026-11-04: no 🏰 / ⚔️ KvK switch — keep it simple)
  if (!SNAP && !Object.keys(PL).length) return `<h3 style="margin:0 0 4px">${esc(t("bT"))}</h3><div class="muted">${esc(t("bNoData"))}</div>`;
  const PLS = Object.values(PL).filter((p) => AKT !== "home" || p.kid === 2189);   // 🏰 Our kingdom = #2189 only; 👑 KvK = every kingdom we have (Sherry 2026-11-29: "這樣才不會搞混")
  const kids = [...new Set(PLS.map((p) => p.kid))].sort().join(", ");
  const N = 30, q = norm(findQ);
  const list = PLS.filter((p) => sOf(p) && (!PLAN.onlyNxs || ours(p)) && (!q || norm(p.name).includes(q) || norm(p.al) === q)).sort((a, b) => sOf(b) - sOf(a));
  const rank = new Map(PLS.filter((p) => sOf(p)).sort((a, b) => sOf(b) - sOf(a)).map((p, i) => [p.id, i + 1]));
  const all = PLS.filter((p) => sOf(p)).sort((a, b) => sOf(b) - sOf(a));
  const ref = PL[PLAN.ref] && sOf(PL[PLAN.ref]) && PLS.includes(PL[PLAN.ref]) ? PL[PLAN.ref] : all.find((p) => p.al === US_TAG && p.kid === 2189) || all.find(ours) || all[0], rs = ref ? sOf(ref) : 0;   // 📍 default: the strongest of the alliance picked at the top
  const row = (p) => `<tr${ours(p) ? ' class="ak-us"' : ""} data-ref="${esc(p.id)}" style="cursor:pointer"><td><span class="muted">${rank.get(p.id)}.</span> <bdi>${esc(p.name)}</bdi> <span class="muted">[${esc(p.al)}]${p.kid !== 2189 ? ` #${p.kid}` : ""}</span></td><td style="white-space:nowrap"><b>${sOf(p).toFixed(1)}</b>${relHtml(sOf(p), rs, ref && p.id === ref.id)}</td><td>${(p.b.gov_gear / 1e6).toFixed(1)}</td><td>${(p.b.hero_equip / 1e6).toFixed(1)}</td><td>${(p.b.master_power / 1e6).toFixed(1)}</td></tr>`;
  const head = `<thead><tr><th></th><th>${esc(t("colS"))}</th><th>${esc(t("gear"))}</th><th>${esc(t("heq"))}</th><th>${esc(t("mst"))}</th></tr></thead>`;
  return `<h3 style="margin:0 0 4px">${esc(t("bT"))}</h3><div class="muted" style="font-size:12.5px">${esc(t("bNote"))}</div>
    <div class="muted" style="font-size:12.5px;margin:4px 0 8px">${esc(fill(t("bData"), { d: snapDay, k: kids }))} · ${esc(fill(bt("top"), { n: N }))}</div>${liveLine()}
    ${ref ? `<div class="muted" id="ak_relleg" style="font-size:12.5px;margin:0 0 8px">${esc(relT("leg"))} <b>(${esc(fill(relT("ref"), { n: ref.name }))})</b></div>` : ""}
    <div class="ak-bf"><input class="inp" id="ak_find" placeholder="${esc(t("bFind"))}" value="${esc(findQ)}"><button type="button" class="btn small${PLAN.onlyNxs ? " on" : ""}" id="ak_only">${esc(bt("only"))}</button></div>
    ${lineBox("ak_bline", chainLine(list.slice(0, N).map((p) => ({ s: sOf(p), n: p.name + (ours(p) ? "" : ` [${p.al}]`) }))))}
    ${list.length ? `<div class="ak-tw"><table class="ak-t">${head}<tbody>${list.slice(0, N).map(row).join("")}</tbody></table></div>` : `<div class="muted">${esc(bt("none"))}</div>`}`;
}

/* ---------- 🗡️ Swordland ---------- */
const OPEN = new Set();   // which ▸ sections stay open across re-renders
let rosterQ = "";   // 🔍 search text in their roster (kept across re-renders)
OFFICER.whoLoaded.attack = OFFICER.who();
const W_BODY = OFFICER.wBody(), US_ROSTER = OFFICER.rosterUrl(), US_TAG = OFFICER.who() === "f" ? "nxs" : "NXS";   // 🏰 our side on the 🗡️ Swordland card = the alliance picked in the top bar (its roster, its plans)
let SAFE_IDS = new Set(), ROSTER = null, PLANS = null, plansErr = "", SSD = null, ssMsg = "", ssBusy = false;
/* 💾 fetched opponents stay on this device until deleted (Sherry 2026-11-02: "the data I fetched is gone" — it used to live only in this tab) */
const SV_LS = "nxs-ss-saved", svKey = (d) => `${+d.kid}:${String(d.tag || "").toLowerCase()}`;
let SAVED = {}; try { SAVED = JSON.parse(localStorage.getItem(SV_LS)) || {}; } catch (e) { SAVED = {}; }
try { const old = JSON.parse(sessionStorage.getItem("nxs-ss-opp")); if (old && old.members && !SAVED[svKey(old)]) { SAVED[svKey(old)] = old; try { localStorage.setItem(SV_LS, JSON.stringify(SAVED)); } catch (x) {} } } catch (e) {}
const svWrite = () => { const ks = Object.keys(SAVED).sort((a, b) => (SAVED[b].fetched || 0) - (SAVED[a].fetched || 0)); ks.slice(12).forEach((k) => delete SAVED[k]);   // the 12 newest
  try { localStorage.setItem(SV_LS, JSON.stringify(SAVED)); } catch (e) {} };
const ssSave = () => { if (SSD) SAVED[svKey(SSD)] = SSD; svWrite(); };
SSD = SAVED[svKey({ kid: (PLAN.ss || {}).kid, tag: (PLAN.ss || {}).tag })] || Object.values(SAVED).sort((a, b) => (b.fetched || 0) - (a.fetched || 0))[0] || null;
/* S of one person: from today's boards (3 boards), else ≈ Power × the median S per million Power */
const sFrom = (b, power) => { if (b && B3.every((k) => b[k] != null)) return { S: B3.reduce((s, k) => s + b[k] / 1e6, 0), est: false };
  return power && CPOW ? { S: power / 1e6 * CPOW, est: true } : { S: null, est: true }; };
const wKey = () => SSD ? `${SSD.kid}:${String(SSD.tag || "").toLowerCase()}` : "";   // ⚠️ marks are kept per opposing alliance
async function ssLoad() {
  if (!ROSTER) { try { ROSTER = await OfficerData.fetchJson(US_ROSTER); } catch (e) { ROSTER = { members: [] }; } }
  if (!PLANS) {
    try { const r = await fetch(AI_URL + "/plans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), ...W_BODY, op: "list" }), cache: "no-store" });
      const j = await r.json(); if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
      PLANS = j.plans || {}; plansErr = j.error || ""; SAFE_IDS = new Set((j.safe || []).map(String)); } catch (e) { PLANS = {}; plansErr = "net"; }
  }
}
function ourList() {
  const p = PLANS && PLANS[PLAN.ss.plan]; if (!p) return [];
  const byId = new Map(((ROSTER && ROSTER.members) || []).map((m) => [String(m.id), m])), subs = new Set((p.subs || []).map(String));
  /* everyone ticked except ❌ can't come (Sherry 2026-11-28; before: only ✅ / 🟡) — like 📊 Ranking. A battle-only officer gets the list already filtered by the Worker (filtered: true). */
  const rep = p.rep || {}, ok = (id) => p.filtered || rep[id] !== "n";
  return (p.picked || []).map(String).filter(ok).map((id) => { const m = byId.get(id) || {}, pl = PL[id], s = sFrom(pl && pl.b, m.power || (pl && pl.b.personal_power));
    const ov = PLAN.ss.ov[id]; return { id, name: m.name || (pl && pl.name) || id, power: m.power || (pl && pl.b.personal_power) || 0, S: s.S, est: s.est, sub: ov ? ov === "s" : subs.has(id) }; })
    .sort((a, b) => (b.S || 0) - (a.S || 0) || b.power - a.power);
}
function theirList() {
  if (!SSD) return [];
  return SSD.members.map((m) => { const s = sFrom(m.b, m.power); return { ...m, S: s.S, est: s.est }; }).sort((a, b) => (b.S || 0) - (a.S || 0) || (b.power || 0) - (a.power || 0));
}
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
  const L = Object.entries(SAVED).sort((a, b) => (b[1].fetched || 0) - (a[1].fetched || 0)); if (!L.length) return "";
  const cur = SSD ? svKey(SSD) : "";
  return `<div class="ak-saved"><div class="muted" style="font-size:12.5px;margin:8px 0 4px">💾 ${esc(t("svT"))}</div>${L.map(([k, d]) => `<div class="ak-sv${k === cur ? " on" : ""}">
    <span><b>[${esc(d.tag)}]</b> <bdi>${esc(d.name || "")}</bdi> · #${esc(d.kid)} · ${(d.members || []).length} · <span class="muted">${esc(new Date(d.fetched).toLocaleString(({ zh: "zh-TW", pt: "pt-BR", ar: "ar-u-nu-latn", ko: "ko-KR" }[OFFICER.lang] || "en-GB"), { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }))}</span></span>
    ${k === cur ? "" : `<button class="btn small" data-svo="${esc(k)}">${esc(t("svOpen"))}</button>`}<button class="btn small" data-svd="${esc(k)}">${esc(t("svDel"))}</button></div>`).join("")}</div>`;
}
function ssCard() {
  const S = PLAN.ss, usAll = ourList(), themAll = theirList(), wk = wKey();
  /* ☑ ours: everyone from the plan, untick who isn't playing. 🔍 theirs: nobody until picked from their full member list (Sherry 2026-11-02) */
  const offU = new Set(S.off["u:" + S.plan] || []), pickT = new Set(wk ? (S.pick || {})[wk] || [] : []);
  const us = usAll.filter((x) => !offU.has(x.id)), them = themAll.filter((x) => pickT.has(x.id));
  const outRows = usAll.filter((x) => offU.has(x.id)).map((x) => ({ ...x, us: 1 }));
  const ids = Object.entries(PLANS || {}).sort((a, b) => String(a[1].name || "").localeCompare(String(b[1].name || "")));
  const sTxt = (x) => x.S ? `${x.est ? "≈" : ""}${x.S.toFixed(1)}` : "—";
  const conf = us.filter((x) => !x.sub), subs = us.filter((x) => x.sub);
  const ourTbl = !us.length ? "" : `<div class="muted" style="font-size:12.5px;margin:6px 0"><b>${esc(fill(t("ssCnt"), { c: conf.length, s: subs.length }))}</b></div>`;
  /* 🔍 their whole alliance: search, tick who plays */
  const q = norm(rosterQ), hit = (x) => !q || norm(x.name).includes(q) || norm(x.rank).includes(q), shown = themAll;   // every row is drawn, non-matches only hidden — so clearing the search brings everyone back (2026-11-16 fix)
  const roster = !SSD ? "" : `<div class="ak-box" id="ss_roster"><b>${esc(fill(t("rsT"), { tag: SSD.tag }))}</b><div class="muted" style="font-size:12.5px;margin:4px 0">${esc(t("rsNote"))}</div>
    <div class="ak-inbar"><input class="inp ak-rq" type="search" id="ss_rq" value="${esc(rosterQ)}" placeholder="${esc(t("rsFind"))}" autocomplete="off">
      <b class="ak-cnt">${esc(fill(t("rsSel"), { n: pickT.size, t: themAll.length }))}</b>
      <button class="btn small" data-pall="1">${esc(t("inAll"))}</button><button class="btn small" data-pnone="1">${esc(t("inNone"))}</button>
      <span class="ak-top"><button class="btn small" data-ptop="1">${esc(t("inTop"))}</button><input class="inp" type="number" id="ss_topN" value="${+S.topN || 20}" min="1" max="200"></span></div>
    ${pickT.size ? `<div class="ak-chips">${themAll.filter((x) => pickT.has(x.id)).map((x) => `<span class="ak-chip"><bdi>${esc(x.name)}</bdi><b data-pk="${esc(x.id)}">×</b></span>`).join("")}</div>` : `<div class="muted" style="font-size:12.5px">${esc(t("rsNone"))}</div>`}
    <div class="ak-tw ak-list ak-rlist"><table class="ak-t"><tbody>${shown.map((x) => `<tr class="ak-tap${pickT.has(x.id) ? " ak-pk" : ""}" data-pr="${esc(x.id)}"${hit(x) ? "" : " hidden"}><td class="ak-in"><input type="checkbox" data-pk="${esc(x.id)}"${pickT.has(x.id) ? " checked" : ""}></td>
      <td><bdi>${esc(x.name)}</bdi>${x.rank ? ` <span class="muted">${esc(x.rank)}</span>` : ""}</td><td>${sTxt(x)}</td><td>${x.power ? fmtN(x.power) : "—"}</td></tr>`).join("") || `<tr><td class="muted">—</td></tr>`}</tbody></table></div></div>`;
  /* 📊 one ranking: our ticked list + their picked players, strongest first */
  const mixed = [...us.map((x) => ({ ...x, us: 1 })), ...them].sort((a, b) => (b.S || 0) - (a.S || 0) || (b.power || 0) - (a.power || 0));
  /* 📍 the person everyone is compared with (Sherry 2026-11-18: Swordland is read like KvK — only who is stronger; no troop estimate): the strongest confirmed of ours, or whoever was tapped */
  const ref = mixed.find((x) => x.S && x.id === S.ref) || conf.find((x) => x.S) || us.find((x) => x.S) || mixed.find((x) => x.S) || null;
  const lead = (x) => `<button class="btn small ak-act${ref && ref.id === x.id ? " on" : ""}" data-ld="${esc(x.id)}"${x.S ? "" : " disabled"}>📍</button>`;
  const cb = (x) => `<td class="ak-in"><input type="checkbox" data-in="${x.us ? "u" : "t"}|${esc(x.id)}" checked aria-label="${esc(t("inL"))}"></td>`;
  const outTbl = !outRows.length ? "" : `<details class="ak-out" id="ss_out"${OPEN.has("ss_out") ? " open" : ""}><summary class="muted">${esc(fill(t("offT"), { n: outRows.length }))}</summary>
    <div class="ak-tw ak-list"><table class="ak-t ak-mixed ak-offt"><tbody>${outRows.map((x) => `<tr class="ak-us"><td class="ak-in"><input type="checkbox" data-in="u|${esc(x.id)}"></td><td><bdi>${esc(x.name)}</bdi> <span class="muted">${US_TAG}</span></td><td>${sTxt(x)}</td><td>${x.power ? fmtN(x.power) : "—"}</td></tr>`).join("")}</tbody></table></div></details>`;
  const mixTbl = !(mixed.length || outRows.length) ? "" : `<div class="ak-box"><b>${esc(t("rkT"))}</b><div class="muted" style="font-size:12.5px;margin:4px 0">${esc(t("rkNote2"))}</div>${ref ? `<div class="muted" style="font-size:12.5px;margin:4px 0">${esc(relT("leg"))} <b>(${esc(fill(relT("ref"), { n: ref.name }))})</b></div>` : ""}
    ${usAll.length ? `<div class="ak-inbar"><span>${esc(t("inUs"))}</span><button class="btn small" data-inall="u">${esc(t("inAll"))}</button></div>` : ""}
    ${lineBox("ss_line", chainLine(mixed.filter((x) => x.S).map((x) => ({ s: x.S, n: x.us ? x.name : `${x.name} [${SSD ? SSD.tag : ""}]` }))))}
    <div class="ak-tw ak-list"><table class="ak-t ak-mixed"><thead><tr><th>${esc(t("inL"))}</th><th></th><th>#</th><th>${esc(t("nm"))}</th><th>${esc(t("colS"))}</th><th>${esc(t("pw"))}</th><th></th></tr></thead><tbody>
    ${mixed.map((x, i) => x.us ? `<tr data-sub="${esc(x.id)}" class="ak-tap ak-us${x.sub ? " ak-sub" : ""}">${cb(x)}<td class="ak-ac">${lead(x)}</td><td>${i + 1}</td><td><bdi>${esc(x.name)}</bdi> <span class="muted">${US_TAG}</span></td><td style="white-space:nowrap">${sTxt(x)}${ref ? relHtml(x.S, ref.S, ref.id === x.id) : ""}</td><td>${x.power ? fmtN(x.power) : "—"}</td><td>${esc(t(x.sub ? "subL" : "conf"))}</td></tr>`
      : `<tr class="ak-them">${cb(x)}<td class="ak-ac">${lead(x)}</td><td>${i + 1}</td><td><bdi>${esc(x.name)}</bdi> <span class="muted">[${esc(SSD.tag)}]${x.rank ? " " + esc(x.rank) : ""}</span></td><td style="white-space:nowrap">${sTxt(x)}${ref ? relHtml(x.S, ref.S, ref.id === x.id) : ""}</td><td>${x.power ? fmtN(x.power) : "—"}</td><td></td></tr>`).join("")}</tbody></table></div>${outTbl}</div>`;
  const nEst = themAll.filter((x) => x.S && !x.est).length;
  const oppTbl = !SSD ? "" : `<div class="muted" style="font-size:12.5px;margin:6px 0">${esc(fill(t("ssGot"), { tag: SSD.tag, name: SSD.name, kid: SSD.kid, n: SSD.members.length, t: new Date(SSD.fetched).toLocaleString(({ zh: "zh-TW", pt: "pt-BR", ar: "ar-u-nu-latn", ko: "ko-KR" }[OFFICER.lang] || "en-GB"), { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }) }))}
      · ${esc(fill(t("ssEstN"), { n: nEst }))}</div>`;
  const set = (id, k, step) => `<div class="ak-f"><span>${esc(t(k))}</span><input class="inp" type="number" id="${id}" value="${S[id.slice(3)]}" step="${step}"></div>`;
  return `<h3 style="margin:0 0 4px">${esc(t("ssT"))}</h3><div class="muted" style="font-size:12.5px">${esc(t("ssIntro"))}</div>
    <div class="ak-box"><b>${esc(t("ssOur"))}</b>
      <div class="ak-f"><span>${esc(t("ssPlan"))}</span>${ids.length ? `<select class="inp" id="ss_plan"><option value="">${esc(t("pick"))}</option>${ids.map(([id, p]) => `<option value="${esc(id)}"${id === S.plan ? " selected" : ""}>${esc(p.name || id)} (${(p.picked || []).length})</option>`).join("")}</select>` : `<span class="muted">${esc(t("ssNoPlan"))}</span>`}</div>
      ${ourTbl}</div>
    <div class="ak-box"><b>${esc(t("ssOpp"))}</b>
      <div class="ak-f"><span>${esc(t("ssKid"))}</span><input class="inp" type="number" id="ss_kid" value="${esc(S.kid)}" placeholder="2186"></div>
      <div class="ak-f"><span>${esc(t("ssTag"))}</span><input class="inp" id="ss_tag" value="${esc(S.tag)}" maxlength="8" placeholder="ABC"> <button class="btn small" id="ss_go"${ssBusy ? " disabled" : ""}>${esc(t(ssBusy ? "ssBusy" : "ssGo"))}</button></div>
      ${ssMsg ? `<div class="mv-warn" style="font-size:12.5px;margin-top:6px">${esc(ssMsg)}</div>` : ""}${oppTbl}${savedBox()}</div>
    ${roster}
    ${mixTbl}
    <div class="muted" style="font-size:12px;margin-top:10px">⚠️ ${esc(t("ssCav"))}</div>`;
}

/* ---------- ⚖️ Super compare (Sherry 2026-11-04: battle judging was too much to fill in live — just a rough "how much stronger is he") ----------
   Two players, side by side: strength S (gear + hero equip + master) and each board, Town Center, VIP (Scout), Amadeus / Helga stars (their own record). */
const VT = {
  en: { t: "⚖️ Super compare", p: "Pick two players — anyone on today's MightPulse boards or in 🔭 Scout. A rough guide to how much stronger one is.", find: "🔎 Find…", same: "About equal", more: "{b} is about {n}% stronger than {a}", lot: "a lot stronger", bit: "a bit stronger",
    rows: { S: "💪 Strength", gov_gear: "👑 Governor Gear", hero_equip: "🛡️ Hero Gear", master_power: "🎓 Masters", gov_charm: "💎 Governor Charms", pet_power: "🐾 Pets", research_power: "🔬 Research", troop_power: "⚔️ Troop power", migrant: "🧳 Migrant Score", power: "Power" },
    tc: "Town Center {n}", vip: "VIP {n}", star: "{h} ★{n}", full: "max stars", est: "≈ estimated from Power (not in the top 100 of all three boards)", none: "No MightPulse data yet.",
    note: "Strength = Governor Gear + Hero Gear + Masters (millions); it ranked 7 rally leaders' real troop stats almost exactly. It shows investment only — not troops, tiers or which troop type they push. VIP 9+ and max-star Amadeus / Helga add stats the boards can't see." },
  zh: { t: "⚖️ 超級比一比", p: "選兩個人——今天 MightPulse 排行榜上或 🔭 偵察裡的任何人。粗略看一個人比另一個強多少。", find: "🔎 找名字…", same: "差不多", more: "{b} 比 {a} 強約 {n}%", lot: "強很多", bit: "強一些",
    rows: { S: "💪 強度", gov_gear: "👑 領主裝備", hero_equip: "🛡️ 英雄裝備", master_power: "🎓 大師", gov_charm: "💎 領主寶石", pet_power: "🐾 寵物", research_power: "🔬 研究", troop_power: "⚔️ 部隊實力", migrant: "🧳 遷城分數", power: "總戰力" },
    tc: "城鎮中心 {n}", vip: "VIP {n}", star: "{h} ★{n}", full: "滿星", est: "≈ 用總戰力估的（不在三個榜的前 100 名）", none: "還沒有 MightPulse 資料。",
    note: "強度 = 領主裝備 + 英雄裝備 + 大師（百萬）；拿 7 位集結隊長的實際部隊屬性比過，排名幾乎一樣。只看得出投資量——看不到兵數、兵等、專練哪個兵種。VIP 9 以上、阿瑪迪斯／赫爾加滿星也會加屬性，排行榜看不到。" },
  pt: { t: "⚖️ Supercomparação", p: "Escolha dois jogadores — qualquer um dos rankings do MightPulse de hoje ou do 🔭 Reconhecimento. Um guia aproximado de quanto um é mais forte.", find: "🔎 Procurar…", same: "Quase igual", more: "{b} é cerca de {n}% mais forte que {a}", lot: "bem mais forte", bit: "um pouco mais forte",
    rows: { S: "💪 Força", gov_gear: "👑 Equipamento do Chefe", hero_equip: "🛡️ Equipamento do Herói", master_power: "🎓 Mestres", gov_charm: "💎 Amuleto do Governador", pet_power: "🐾 Mascotes", research_power: "🔬 Pesquisa", troop_power: "⚔️ Poder das tropas", migrant: "🧳 Pontuação de Migração", power: "Poder" },
    tc: "Centro da Cidade {n}", vip: "VIP {n}", star: "{h} ★{n}", full: "estrelas máx.", est: "≈ estimado pelo Poder (fora do top 100 dos três rankings)", none: "Ainda sem dados do MightPulse.",
    note: "Força = Equip. do Chefe + Equip. do Herói + Mestres (milhões); ordenou os atributos reais de 7 líderes de rally quase exatamente. Mostra só investimento — não tropas, níveis nem o tipo de tropa. VIP 9+ e Amadeus / Helga com estrelas máximas somam atributos que os rankings não mostram." },
  ar: { t: "⚖️ المقارنة الكبرى", p: "اختر لاعبَين — أي شخص في لوحات MightPulse اليوم أو في 🔭 الاستطلاع. دليل تقريبي لمدى تفوّق أحدهما.", find: "🔎 ابحث…", same: "متقاربان", more: "{b} أقوى من {a} بنحو {n}%", lot: "أقوى بكثير", bit: "أقوى قليلًا",
    rows: { S: "💪 القوة", gov_gear: "👑 عتاد الحاكم", hero_equip: "🛡️ عتاد البطل", master_power: "🎓 المعلّمون", gov_charm: "💎 تميمة الحاكم", pet_power: "🐾 الحيوانات الأليفة", research_power: "🔬 البحث", troop_power: "⚔️ قوة القوات", migrant: "🧳 نقاط الهجرة", power: "القوة الكلية" },
    tc: "مركز المدينة {n}", vip: "VIP {n}", star: "{h} ★{n}", full: "نجوم كاملة", est: "≈ مقدّرة من القوة الكلية (خارج أفضل 100 في اللوحات الثلاث)", none: "لا توجد بيانات MightPulse بعد.",
    note: "القوة = عتاد الحاكم + عتاد البطل + المعلّمون (بالملايين)؛ رتّبت الخصائص الحقيقية لـ7 قادة حشد بدقة تقريبًا. تُظهر الاستثمار فقط — لا الجنود ولا المستويات ولا نوع القوات. VIP 9+ وأماديوس / هيلغا بنجوم كاملة يضيفون خصائص لا تظهر في اللوحات." },
  ko: { t: "⚖️ 슈퍼 비교", p: "두 사람을 골라 — 오늘 MightPulse 랭킹이나 🔭 정찰에 있는 누구든. 한 명이 얼마나 더 강한지 대략 보는 용도야.", find: "🔎 이름 찾기…", same: "비슷", more: "{b}이(가) {a}보다 약 {n}% 강함", lot: "훨씬 강함", bit: "조금 강함",
    rows: { S: "💪 강도", gov_gear: "👑 영주 장비", hero_equip: "🛡️ 영웅 장비", master_power: "🎓 마스터", gov_charm: "💎 영주 보석", pet_power: "🐾 펫", research_power: "🔬 연구", troop_power: "⚔️ 부대 전투력", migrant: "🧳 이주 점수", power: "전투력" },
    tc: "도시 센터 {n}", vip: "VIP {n}", star: "{h} ★{n}", full: "만성", est: "≈ 전투력으로 추정 (세 랭킹 상위 100 밖)", none: "아직 MightPulse 데이터가 없어.",
    note: "강도 = 영주 장비 + 영웅 장비 + 마스터 (백만); 집결 대장 7명의 실제 부대 스탯 순위와 거의 똑같았어. 투자량만 보여줘 — 병력, 등급, 어떤 병종을 키우는지는 안 보여. VIP 9 이상, 만성 아마데우스 / 헬가도 랭킹에 안 보이는 스탯을 더해." } };
const vt = (k) => (VT[lang] || VT.en)[k] ?? VT.en[k];
let VS = (() => { try { return JSON.parse(localStorage.getItem("nxs-vs")) || {}; } catch (e) { return {}; } })();
const vsKeep = () => { try { localStorage.setItem("nxs-vs", JSON.stringify(VS)); } catch (e) {} };
const VQ = { a: "", b: "" };
/* everyone we know: board players (PL) + 🔭 Scout players + snapshot players' own records */
function vsPeople() {
  const P = {};
  for (const p of Object.values(PL)) P[p.id] = { id: p.id, name: p.name, al: p.al, kid: p.kid, b: { ...p.b } };
  for (const [kid, k] of Object.entries((SCB && SCB.kingdoms) || {})) for (const s of k.players || []) { const id = String(s.id); const x = P[id] = P[id] || { id, name: s.name, al: s.alliance || "", kid: +kid, b: {} };
    if (s.power) x.power = s.power; if (s.tc) x.tc = s.tc; if (s.vip != null && s.vip !== "") x.vip = s.vip; const mg = OFFICER.migrantOf(s); if (mg) x.migrant = mg; if (s.raw && Array.isArray(s.raw.heroes)) x.heroes = s.raw.heroes; }
  for (const [id, r] of Object.entries((SNAP && SNAP.players) || {})) { const pl = r && r.player; if (!pl) continue; const x = P[id] = P[id] || { id, name: pl.nick_name, al: (pl.alliance && pl.alliance.abbr) || "", kid: +pl.kid || 2189, b: {} };
    if (pl.power && !x.power) x.power = pl.power; if (pl.town_center_level && !x.tc) x.tc = pl.town_center_level; if (Array.isArray(r.heroes) && r.heroes.length) x.heroes = r.heroes;
    const mg = r.ranks && r.ranks.migrant_score; if (mg && !x.migrant) x.migrant = mg; }
  for (const x of Object.values(P)) { if (!x.power && x.b.personal_power) x.power = x.b.personal_power; if (!x.migrant && x.b.migrant_score) x.migrant = x.b.migrant_score;
    x.S = B3.every((b) => x.b[b] != null) ? B3.reduce((s, b) => s + x.b[b] / 1e6, 0) : null; x.Se = !x.S && x.power && CPOW ? CPOW * x.power / 1e6 : null; }
  return P;
}
const vsS = (x) => x ? (x.S || x.Se || null) : null;
function vsHtml() {
  const P = vsPeople(), all = Object.values(P).filter((x) => vsS(x)).sort((a, b) => vsS(b) - vsS(a));
  if (!all.length) return `<h3 style="margin:0 0 4px">${esc(vt("t"))}</h3><div class="muted">${esc(vt("none"))}</div>`;
  if (!vsS(P[VS.a])) VS.a = (all.find(ours) || all[0]).id;   // a saved pick that has no strength today → pick again (2026-11-05: it crashed the card)
  if (!vsS(P[VS.b])) VS.b = (all.find((x) => !ours(x)) || all[1] || all[0]).id;
  const A = P[VS.a], Bp = P[VS.b];
  const pick = (k) => { const q = norm(VQ[k]), list = q.length >= 1 ? all.filter((x) => norm(x.name).includes(q) || norm(x.al) === q) : all;
    const cur = P[VS[k]], opts = (list.includes(cur) || !vsS(cur) ? list : [cur, ...list]).slice(0, 300);
    return `<div class="ak-vsp"><input class="inp" data-vq="${k}" placeholder="${esc(vt("find"))}" value="${esc(VQ[k])}"><select class="inp" data-vs="${k}">${opts.map((x) => `<option value="${esc(x.id)}"${x.id === VS[k] ? " selected" : ""}>${esc(x.name)}${x.al ? ` [${esc(x.al)}]` : ""}${x.kid && x.kid !== 2189 ? ` #${x.kid}` : ""} · ${(vsS(x) || 0).toFixed(1)}${x.S ? "" : "≈"}</option>`).join("")}</select></div>`; };
  const tags = (x) => { const o = []; if (x.tc) o.push(fill(vt("tc"), { n: x.tc })); if (x.vip != null) o.push(fill(vt("vip"), { n: x.vip }));
    for (const h of x.heroes || []) { const k = String(h.name || "").toLowerCase().replace(/[^a-z]/g, ""); if (k !== "amadeus" && k !== "helga") continue; const st = h.stars ?? h.star;
      o.push(`<span class="ak-st${st >= 5 ? " full" : ""}">${esc(fill(vt("star"), { h: lang === "zh" ? (k === "amadeus" ? "阿瑪迪斯" : "赫爾加") : (k === "amadeus" ? "Amadeus" : "Helga"), n: st ?? "?" }))}${st >= 5 ? " · " + esc(vt("full")) : ""}</span>`); }
    return o.map((s) => s.startsWith("<span") ? s : `<span>${esc(s)}</span>`).join(""); };
  const sa = vsS(A), sb = vsS(Bp), hi = sb >= sa ? [Bp, A] : [A, Bp], pct = Math.round((Math.max(sa, sb) / Math.min(sa, sb) - 1) * 100);
  const verdict = pct < 10 ? `🤝 ${vt("same")}` : `${pct >= 30 ? "🔺🔺" : "🔺"} ${fill(vt("more"), { a: hi[1].name, b: hi[0].name, n: pct })} <small>(${esc(vt(pct >= 30 ? "lot" : "bit"))})</small>`;
  const val = (x, k) => k === "S" ? vsS(x) : k === "migrant" ? (x.migrant || null) : k === "power" ? (x.power || null) : (x.b[k] != null ? x.b[k] : null);
  const show = (k, v) => v == null ? "—" : k === "S" ? v.toFixed(1) : k === "migrant" ? Math.round(v / 1e3) + "k" : (v / 1e6).toFixed(1) + "M";
  const rows = ["S", "gov_gear", "hero_equip", "master_power", "gov_charm", "pet_power", "research_power", "troop_power", "migrant", "power"].map((k) => {
    const a = val(A, k), b = val(Bp, k); if (a == null && b == null) return "";
    const m = Math.max(a || 0, b || 0) || 1, w = (v) => v == null ? 0 : (v / m * 100).toFixed(1);
    return `<div class="ak-vr${k === "S" ? " main" : ""}"><div class="ak-vv a${a != null && b != null && a > b ? " win" : ""}"><b>${show(k, a)}${k === "S" && A.S == null ? "≈" : ""}</b><span class="tr"><i style="width:${w(a)}%"></i></span></div>
      <div class="ak-vk">${esc(vt("rows")[k])}</div><div class="ak-vv b${a != null && b != null && b > a ? " win" : ""}"><span class="tr"><i style="width:${w(b)}%"></i></span><b>${show(k, b)}${k === "S" && Bp.S == null ? "≈" : ""}</b></div></div>`; }).join("");
  return `<h3 style="margin:0 0 4px">${esc(vt("t"))}</h3><div class="muted" style="font-size:12.5px;margin-bottom:8px">${esc(vt("p"))}</div>
    <div class="ak-vsh">${pick("a")}<span class="ak-vsx">VS</span>${pick("b")}</div>
    <div class="ak-vsh ak-tags"><div>${tags(A)}</div><i></i><div>${tags(Bp)}</div></div>
    <div class="ak-verd">${verdict}</div>
    <div class="ak-vrs">${rows}</div>
    ${A.S == null || Bp.S == null ? `<div class="muted" style="font-size:12px;margin-top:6px">${esc(vt("est"))}</div>` : ""}
    <div class="muted" style="font-size:12px;margin-top:8px">💡 ${esc(vt("note"))}</div>`;
}
function vsBind() {
  document.querySelectorAll("[data-vs]").forEach((s) => s.onchange = () => { VS[s.dataset.vs] = s.value; vsKeep(); const c = $("ak_vs"); if (c) { c.innerHTML = vsHtml(); vsBind(); } });
  document.querySelectorAll("[data-vq]").forEach((i) => i.oninput = () => { const k = i.dataset.vq; VQ[k] = i.value; const c = $("ak_vs"); if (!c) return; c.innerHTML = vsHtml(); vsBind();
    const n = c.querySelector(`[data-vq="${k}"]`); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
    const sel = c.querySelector(`[data-vs="${k}"]`), q = norm(VQ[k]); if (sel && q) { const first = [...sel.options].find((o) => norm(o.textContent).includes(q)); if (first && first.value !== VS[k]) { VS[k] = first.value; vsKeep(); c.innerHTML = vsHtml(); vsBind(); const n2 = c.querySelector(`[data-vq="${k}"]`); if (n2) { n2.focus(); n2.setSelectionRange(n2.value.length, n2.value.length); } } } });
}
/* 3 small tabs (Sherry 2026-11-29): 👑 KvK first (🎯 intel + 🔭 Scout), then 🏰 our kingdom (⚖️ + 📊), 🗡️ Swordland last */
const AKT_T = { en: ["👑 KvK", "🏰 Our kingdom", "🗡️ Swordland"], zh: ["👑 KvK", "🏰 我們王國", "🗡️ 聖劍爭奪"], pt: ["👑 KvK", "🏰 Nosso reino", "🗡️ Swordland"], ar: ["👑 KvK", "🏰 مملكتنا", "🗡️ Swordland"], ko: ["👑 KvK", "🏰 우리 왕국", "🗡️ 성검 쟁탈"] };
const AKT_KEYS = ["kvk", "home", "ss"];
let AKT = (() => { try { const v = localStorage.getItem("nxs-attack-tab"); return AKT_KEYS.includes(v) ? v : "kvk"; } catch (e) { return "kvk"; } })();
function aktBar() { const L = AKT_T[lang] || AKT_T.en; return `<div class="ak-tabs" id="ak_tabs">${AKT_KEYS.map((k, i) => `<button type="button" class="btn small${AKT === k ? " on" : ""}" data-akt="${k}">${esc(L[i])}</button>`).join("")}</div>`; }
function render() {
  const root = $("ak_root"); if (!root) return;
  /* each card on its own: one card failing on odd data must not blank the whole tab (2026-11-05) */
  const safe = (f) => { try { return f(); } catch (e) { console.warn("[compare]", e); return `<div class="muted">⚠️ ${esc(String((e && e.message) || e)).slice(0, 160)}</div>`; } };
  const body = AKT === "kvk" ? (window.KvkIntel ? `<div class="card" id="ak_intel">${safe(() => KvkIntel.html(SNAP))}</div>` : "") + `<div class="card" id="ak_board">${safe(boardsCard)}</div>`   // 🎯 opponent intel (js/officer/intel.js), then 📊 with both kingdoms
    : AKT === "home" ? `<div class="card" id="ak_vs">${safe(vsHtml)}</div><div class="card" id="ak_board">${safe(boardsCard)}</div>`
    : `<div class="card" id="ak_al">${safe(ssCard)}</div>`;
  root.innerHTML = aktBar() + body;
  root.querySelectorAll("[data-akt]").forEach((b) => b.onclick = () => { AKT = b.dataset.akt; try { localStorage.setItem("nxs-attack-tab", AKT); } catch (e) {} render(); });
  const sc = $("pg-scout"); if (sc) sc.hidden = AKT !== "kvk";   // 🔭 Scout (other kingdoms) belongs to 👑 KvK
  safe(bind); safe(vsBind);
  if (window.KvkIntel) safe(() => KvkIntel.bind(render));
}
function bind() {
  document.querySelectorAll("#ak_root [data-line]").forEach((b) => b.onclick = () => copyLine(b));   // 📋 one-line version
  const re = () => { keep(); render(); };
  const on = (id, f) => { const e = $(id); if (e) e.onchange = f; };
  const num = (v, lo, hi, d) => Math.min(hi, Math.max(lo, Number.isFinite(+v) && v !== "" ? +v : d));
  const o = $("ak_only"); if (o) o.onclick = () => { PLAN.onlyNxs = !PLAN.onlyNxs; keep(); $("ak_board").innerHTML = boardsCard(); bind(); };
  document.querySelectorAll("#ak_board tr[data-ref]").forEach((tr) => tr.onclick = () => { PLAN.ref = tr.dataset.ref; keep(); $("ak_board").innerHTML = boardsCard(); bind(); });
  const f = $("ak_find"); if (f) f.oninput = () => { findQ = f.value; const pos = f.selectionStart; $("ak_board").innerHTML = boardsCard(); bind(); const g = $("ak_find"); g.focus(); try { g.setSelectionRange(pos, pos); } catch (e) {} };
  document.querySelectorAll("details[id]").forEach((d) => d.ontoggle = () => { OPEN.delete(d.id); OPEN.delete("-" + d.id); OPEN.add(d.open ? d.id : "-" + d.id); });
  document.querySelectorAll("[data-svo]").forEach((b) => b.onclick = () => { const d = SAVED[b.dataset.svo]; if (!d) return; SSD = d; PLAN.ss.kid = String(d.kid); PLAN.ss.tag = d.tag; ssMsg = ""; re(); });
  document.querySelectorAll("[data-svd]").forEach((b) => b.onclick = () => { const k = b.dataset.svd, d = SAVED[k]; if (!d || !window.confirm(fill(t("svAsk"), { tag: d.tag, kid: d.kid }))) return;
    delete SAVED[k]; svWrite(); if (SSD && svKey(SSD) === k) SSD = null; re(); });
  /* 🗡️ */
  const S = PLAN.ss;
  on("ss_plan", (e) => { S.plan = e.target.value; S.ov = {}; re(); });
  on("ss_kid", (e) => { S.kid = String(Math.floor(+e.target.value || 0) || ""); keep(); });
  on("ss_tag", (e) => { S.tag = e.target.value.trim().slice(0, 8); keep(); });
  if ($("ss_go")) $("ss_go").onclick = () => { const k = $("ss_kid"), g = $("ss_tag"); S.kid = String(Math.floor(+k.value || 0) || ""); S.tag = g.value.trim().slice(0, 8); keep();
    ssFetch(SSD && +SSD.kid === +S.kid && String(SSD.tag).toLowerCase() === S.tag.toLowerCase()); };
  /* ☑ ours: untick = out (kept per plan). Theirs in the ranking: untick = no longer picked */
  const pk = () => { const k = wKey(); S.pick = S.pick || {}; return k ? [k, new Set(S.pick[k] || [])] : [null, null]; };
  const setPick = (fn) => { const [k, o] = pk(); if (!k) return; fn(o); S.pick[k] = [...o]; re(); };
  document.querySelectorAll("[data-in]").forEach((c) => { c.onclick = (e) => e.stopPropagation();
    c.onchange = () => { const [side, id] = c.dataset.in.split("|");
      if (side === "t") return setPick((o) => { if (c.checked) o.add(id); else o.delete(id); });
      const k = "u:" + S.plan, o = new Set(S.off[k] || []); if (c.checked) o.delete(id); else o.add(id); S.off[k] = [...o]; re(); }; });
  document.querySelectorAll("[data-inall]").forEach((b) => b.onclick = () => { S.off["u:" + S.plan] = []; re(); });
  /* 🔍 their roster: search keeps the page as it is (only rows hide); a tick / × / buttons update the pick */
  const rq = $("ss_rq"); if (rq) rq.oninput = () => { rosterQ = rq.value; const n = norm(rq.value);
    document.querySelectorAll("#ss_roster [data-pr]").forEach((tr) => { const x = theirList().find((m) => m.id === tr.dataset.pr); tr.hidden = !!n && !(x && (norm(x.name).includes(n) || norm(x.rank).includes(n))); }); };
  document.querySelectorAll("#ss_roster input[data-pk]").forEach((c) => { c.onclick = (e) => e.stopPropagation(); c.onchange = () => setPick((o) => { if (c.checked) o.add(c.dataset.pk); else o.delete(c.dataset.pk); }); });
  document.querySelectorAll("#ss_roster tr[data-pr]").forEach((tr) => tr.onclick = () => setPick((o) => { const id = tr.dataset.pr; if (o.has(id)) o.delete(id); else o.add(id); }));
  document.querySelectorAll("#ss_roster b[data-pk]").forEach((b) => b.onclick = () => setPick((o) => o.delete(b.dataset.pk)));
  document.querySelectorAll("[data-pall]").forEach((b) => b.onclick = () => setPick((o) => theirList().forEach((x) => o.add(x.id))));
  document.querySelectorAll("[data-pnone]").forEach((b) => b.onclick = () => setPick((o) => o.clear()));
  on("ss_topN", (e) => { S.topN = num(e.target.value, 1, 200, 20); keep(); });
  document.querySelectorAll("[data-ptop]").forEach((b) => b.onclick = () => { const n = num(($("ss_topN") || {}).value, 1, 200, 20); S.topN = n; setPick((o) => { o.clear(); theirList().slice(0, n).forEach((x) => o.add(x.id)); }); });
  /* 📍 who everyone is compared with (tap again = back to our strongest) */
  document.querySelectorAll("[data-ld]").forEach((b) => b.onclick = (e) => { e.stopPropagation(); S.ref = S.ref === b.dataset.ld ? "" : b.dataset.ld; re(); });
  document.querySelectorAll("[data-sub]").forEach((tr) => tr.onclick = () => { const id = tr.dataset.sub, x = ourList().find((m) => m.id === id); if (!x) return; S.ov[id] = x.sub ? "c" : "s"; re(); });
}
async function loadSnap() {
  for (let i = 0; i < 8; i++) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    try { const x = await OfficerData.fetchJson(`data/mp-history/${d}-x7k2p9.json`); if (x && x.boards) { SNAP = x; snapDay = d; break; } } catch (e) {} }
  await loadScout();
}
async function loadScout() {
  try { SCB = await OfficerData.fetchJson("data/scout-x7k2p9.json"); } catch (e) { SCB = null; }
  try { LIVE = await OfficerData.fetchJson("data/kvk-live-x7k2p9.json"); } catch (e) { LIVE = null; }
  try { buildPlayers(); } catch (e) { console.warn("[compare] players", e); }
}
function applyTexts() { if ($("ak_title")) { $("ak_title").textContent = t("title"); $("ak_intro").textContent = t("intro"); } }
async function init() {
  applyTexts();
  if (!(window.OfficerData && OfficerData.ready && OfficerData.ready())) { $("ak_root").innerHTML = `<div class="card muted">🔒</div>`; return; }
  $("ak_root").innerHTML = `<div class="card muted">⏳</div>`;
  try { await loadSnap(); } catch (e) { console.warn("[compare] load", e); }
  try { await ssLoad(); } catch (e) { console.warn("[compare] ss", e); }   // 🗡️ card: shared 📊 Ranking plans + our roster
  try { render(); } catch (e) { console.warn("[compare]", e); $("ak_root").innerHTML = `<div class="card muted">⚠️ ${esc(String((e && e.message) || e)).slice(0, 160)}</div>`; }
  if (OFFICER.ensure) OFFICER.ensure("scout");   // 🔭 Scout lives in this tab now (its own module, js/officer/scout.js)
}
function setLang(l) { lang = l; applyTexts(); if ($("ak_root") && $("ak_root").innerHTML) render(); }
window.addEventListener("nxs-scout", async () => { await loadScout(); if ($("ak_root") && $("ak_root").innerHTML) render(); });   // 🔭 a fetch finished
OFFICER_PAGES.attack = { init, applyTexts, setLang, onShow: () => { if (SNAP) render(); } };
})();
