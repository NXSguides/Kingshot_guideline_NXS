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
  en: { title: "🏰 Castle Battle groups", intro: "Everyone sorted by troop level, and split into groups under the leaders you pick. The level is the highest of a player's three troop types, as fetched.",
    own: "Our kingdom's Castle Battle", kvk: "KvK Castle Battle", ownN: "{a} members: {n} players. Switch NXS | nxs at the top for the other alliance.", kvkN: "Our two alliances + the kingdom's top players from 🔭 Scout: {n} players.", noScout: "The 🔭 Scout file has no kingdom #2189 yet, so only our two alliances are listed.",
    byT: "📋 By troop level", atk: "⚔️ Attack", def: "🛡️ Garrison", atkTip: "Infantry first, then archers", defTip: "Infantry first, then cavalry", same: "all three the same", none: "No troop level fetched",
    grT: "👥 Groups", grNote: "Groups fill from the top one down: each takes the levels ticked, best sorted first, until it is full. Whoever is left goes to the next group. Tap a name to move that player by hand.",
    add: "➕ Add a group", gName: "Group name", leader: "Leader", noLeader: "— pick a leader —", takes: "Takes", cap: "How many", capPh: "no limit", del: "🗑", delSure: "Delete?", up: "▲", down: "▼",
    rest: "Not in a group", out: "🚫 Not coming", empty: "Nobody yet.", copy: "📋 Copy", copied: "Copied.", copyAll: "📋 Copy all groups",
    mvT: "Move {n} to:", mvAuto: "↩ back to automatic", mvOut: "🚫 not coming", mvX: "✕", pinned: "put here by hand",
    saving: "Saving…", saved: "Saved ✓", errAuth: "⚠️ Not saved: your login cannot save. Log in again.", errNet: "⚠️ Not saved: no connection. It is kept on this device and saved at the next change.", ro: "👁️ View only: you can look, not change.", locked: "🔒 Officer data is locked. Log in first.",
    planT: "📋 Plan", planN: "Plan {n}", planPh: "Name this plan", planNew: "＋ New plan", planDup: "⧉ Copy this plan", planDel: "🗑 Delete plan", tsv: "📊 Copy as a table (Google Sheets)", csv: "⬇️ CSV", hd: "Castle Battle groups", ldr: "leader", lv: { inf: "Infantry", cav: "Cavalry", arc: "Archers" } },
  zh: { title: "🏰 城堡戰分組", intro: "把大家照兵種等級排好，再分到你選的隊長底下。等級取每個人三個兵種裡最高的那個，照抓到的資料。",
    own: "我們王國的城堡戰", kvk: "KvK 城堡戰", ownN: "{a} 的成員：{n} 人。另一個聯盟用最上面的 NXS | nxs 切換。", kvkN: "我們兩個聯盟＋🔭 偵察抓到的王國前段玩家：{n} 人。", noScout: "🔭 偵察檔裡還沒有 #2189 王國，所以只列我們兩個聯盟。",
    byT: "📋 照兵種等級", atk: "⚔️ 攻擊", def: "🛡️ 駐防", atkTip: "先看步兵，再看弓兵", defTip: "先看步兵，再看騎兵", same: "三種都一樣", none: "沒抓到兵種等級",
    grT: "👥 分組", grNote: "由上到下依序填：每組拿它勾的等級，排前面的先進，滿了為止；剩下的人給下一組。點名字可以手動把人移到別組。",
    add: "➕ 新增一組", gName: "組名", leader: "隊長", noLeader: "— 選隊長 —", takes: "收", cap: "人數", capPh: "不限", del: "🗑", delSure: "刪除？", up: "▲", down: "▼",
    rest: "還沒分組", out: "🚫 不參加", empty: "還沒有人。", copy: "📋 複製", copied: "已複製。", copyAll: "📋 複製全部分組",
    mvT: "把 {n} 移到：", mvAuto: "↩ 回到自動分配", mvOut: "🚫 不參加", mvX: "✕", pinned: "手動放的",
    saving: "儲存中…", saved: "已儲存 ✓", errAuth: "⚠️ 沒存到：你的登入不能儲存，請重新登入。", errNet: "⚠️ 沒存到：連不上。先留在這台裝置，下次改動時再存。", ro: "👁️ 只能看，不能改。", locked: "🔒 幹部資料還沒解鎖，請先登入。",
    planT: "📋 計畫", planN: "計畫 {n}", planPh: "幫這個計畫取名", planNew: "＋ 新計畫", planDup: "⧉ 複製這個計畫", planDel: "🗑 刪除計畫", tsv: "📊 複製成表格（Google 試算表）", csv: "⬇️ CSV", hd: "Castle Battle groups", ldr: "leader", lv: { inf: "步兵", cav: "騎兵", arc: "弓兵" } },
  pt: { title: "🏰 Grupos da Batalha do Castelo", intro: "Todos ordenados pelo nível das tropas e divididos em grupos sob os líderes escolhidos. O nível é o mais alto dos três tipos de tropa do jogador, como foi buscado.",
    own: "Batalha do Castelo do nosso reino", kvk: "Batalha do Castelo do KvK", ownN: "Membros de {a}: {n} jogadores. Troque NXS | nxs no topo para a outra aliança.", kvkN: "As nossas duas alianças + os melhores do reino no 🔭 Scout: {n} jogadores.", noScout: "O arquivo do 🔭 Scout ainda não tem o reino #2189, então só aparecem as nossas duas alianças.",
    byT: "📋 Por nível de tropa", atk: "⚔️ Ataque", def: "🛡️ Guarnição", atkTip: "Infantaria primeiro, depois arqueiros", defTip: "Infantaria primeiro, depois cavalaria", same: "os três iguais", none: "Nível de tropa não buscado",
    grT: "👥 Grupos", grNote: "Os grupos enchem de cima para baixo: cada um pega os níveis marcados, os primeiros da ordem antes, até encher. Quem sobra vai para o grupo seguinte. Toque num nome para mover o jogador à mão.",
    add: "➕ Adicionar grupo", gName: "Nome do grupo", leader: "Líder", noLeader: "— escolha um líder —", takes: "Recebe", cap: "Quantos", capPh: "sem limite", del: "🗑", delSure: "Apagar?", up: "▲", down: "▼",
    rest: "Sem grupo", out: "🚫 Não vem", empty: "Ninguém ainda.", copy: "📋 Copiar", copied: "Copiado.", copyAll: "📋 Copiar todos os grupos",
    mvT: "Mover {n} para:", mvAuto: "↩ voltar ao automático", mvOut: "🚫 não vem", mvX: "✕", pinned: "posto à mão",
    saving: "Salvando…", saved: "Salvo ✓", errAuth: "⚠️ Não salvo: o seu login não pode salvar. Entre de novo.", errNet: "⚠️ Não salvo: sem conexão. Fica neste aparelho e é salvo na próxima mudança.", ro: "👁️ Só leitura: você pode ver, não mudar.", locked: "🔒 Os dados dos oficiais estão bloqueados. Entre primeiro.",
    planT: "📋 Plano", planN: "Plano {n}", planPh: "Dê um nome ao plano", planNew: "＋ Novo plano", planDup: "⧉ Copiar este plano", planDel: "🗑 Apagar plano", tsv: "📊 Copiar como tabela (Google Sheets)", csv: "⬇️ CSV", hd: "Castle Battle groups", ldr: "leader", lv: { inf: "Infantaria", cav: "Cavalaria", arc: "Arqueiros" } },
  ar: { title: "🏰 مجموعات معركة القلعة", intro: "الجميع مرتّبون حسب مستوى القوات ومقسّمون إلى مجموعات تحت القادة الذين تختارهم. المستوى هو الأعلى بين أنواع قوات اللاعب الثلاثة كما جُلب.",
    own: "معركة القلعة في مملكتنا", kvk: "معركة القلعة في KvK", ownN: "أعضاء {a}: {n} لاعبًا. بدّل NXS | nxs في الأعلى للتحالف الآخر.", kvkN: "تحالفانا + أفضل لاعبي المملكة من 🔭 الاستطلاع: {n} لاعبًا.", noScout: "ملف 🔭 الاستطلاع لا يحتوي المملكة #2189 بعد، لذلك يظهر تحالفانا فقط.",
    byT: "📋 حسب مستوى القوات", atk: "⚔️ هجوم", def: "🛡️ حامية", atkTip: "المشاة أولًا ثم الرماة", defTip: "المشاة أولًا ثم الفرسان", same: "الثلاثة متساوية", none: "لم يُجلب مستوى القوات",
    grT: "👥 المجموعات", grNote: "تُملأ المجموعات من الأعلى إلى الأسفل: كل مجموعة تأخذ المستويات المحددة، الأوائل في الترتيب أولًا، حتى تمتلئ. من يبقى يذهب إلى المجموعة التالية. اضغط اسمًا لنقل اللاعب يدويًا.",
    add: "➕ إضافة مجموعة", gName: "اسم المجموعة", leader: "القائد", noLeader: "— اختر قائدًا —", takes: "تأخذ", cap: "العدد", capPh: "بلا حد", del: "🗑", delSure: "حذف؟", up: "▲", down: "▼",
    rest: "بلا مجموعة", out: "🚫 لن يحضر", empty: "لا أحد بعد.", copy: "📋 نسخ", copied: "تم النسخ.", copyAll: "📋 نسخ كل المجموعات",
    mvT: "انقل {n} إلى:", mvAuto: "↩ عودة إلى التوزيع التلقائي", mvOut: "🚫 لن يحضر", mvX: "✕", pinned: "وُضع يدويًا",
    saving: "جارٍ الحفظ…", saved: "تم الحفظ ✓", errAuth: "⚠️ لم يُحفظ: تسجيل دخولك لا يسمح بالحفظ. سجّل الدخول مجددًا.", errNet: "⚠️ لم يُحفظ: لا اتصال. يبقى على هذا الجهاز ويُحفظ عند التغيير التالي.", ro: "👁️ للعرض فقط: يمكنك المشاهدة لا التعديل.", locked: "🔒 بيانات الضباط مقفلة. سجّل الدخول أولًا.",
    planT: "📋 الخطة", planN: "الخطة {n}", planPh: "سمِّ هذه الخطة", planNew: "＋ خطة جديدة", planDup: "⧉ نسخ هذه الخطة", planDel: "🗑 حذف الخطة", tsv: "📊 نسخ كجدول (Google Sheets)", csv: "⬇️ CSV", hd: "Castle Battle groups", ldr: "leader", lv: { inf: "المشاة", cav: "الفرسان", arc: "الرماة" } },
  ko: { title: "🏰 성 전투 조 편성", intro: "모두를 부대 레벨로 정렬하고, 고른 리더 아래 조로 나눠요. 레벨은 세 병종 중 가장 높은 것을 가져온 그대로 써요.",
    own: "우리 왕국의 성 전투", kvk: "KvK 성 전투", ownN: "{a} 멤버: {n}명. 다른 연맹은 위의 NXS | nxs로 바꾸세요.", kvkN: "우리 두 연맹 + 🔭 정찰의 왕국 상위 플레이어: {n}명.", noScout: "🔭 정찰 파일에 #2189 왕국이 아직 없어서 우리 두 연맹만 보여요.",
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
  const [r1, r2, sc] = await Promise.all([get("data/roster-x7k2p9.json"), get("data/n2-roster-x7k2p9.json"), get("data/scout-x7k2p9.json")]);
  const own = [], seen = new Set();
  for (const [r, al] of [[r1, "NXS"], [r2, "nxs"]]) for (const m of (r && r.members) || []) { const p = person(m, al); if (!seen.has(p.id)) { seen.add(p.id); own.push(p); } }
  const kd = sc && sc.kingdoms && sc.kingdoms[OUR_KID], kvk = own.slice(); hasScout = !!(kd && (kd.players || []).length);
  for (const m of (kd && kd.players) || []) { const p = person(m, m.alliance || ""); if (!seen.has(p.id)) { seen.add(p.id); kvk.push(p); } }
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
  P.groups.forEach((g, i) => { for (const id of g.pins || []) if (ids.has(id) && !used.has(id) && !out.has(id)) { used.add(id); pins.add(id); res[i].push(BY.get(id)); } });
  P.groups.forEach((g, i) => { const take = new Set(g.take || []), room = +g.cap > 0 ? +g.cap - res[i].length : Infinity; if (!take.size || room <= 0) return;
    const c = pool.filter((p) => !used.has(p.id) && !out.has(p.id) && take.has(p.top)).sort(cmp(g.kind)).slice(0, room);
    for (const p of c) { used.add(p.id); res[i].push(p); } });
  res.forEach((r, i) => r.sort(cmp(P.groups[i].kind)));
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
  const opts = (cur) => `<option value="">${esc(t("noLeader"))}</option>` + all.map((p) => `<option value="${esc(p.id)}"${cur === p.id ? " selected" : ""}>${esc(p.name)}${p.al ? " [" + esc(p.al) + "]" : ""} · ${esc(KINDS.map((k) => lvTxt(p.lv[k])).join("/"))}</option>`).join("");
  const sp = sel && BY.get(sel);
  el.innerHTML = `
    <div class="card"><div class="row cb-modes">${["own", "kvk"].map((m) => `<button type="button" class="btn${mode === m ? " on" : ""}" data-mode="${m}">${esc(t(m))}</button>`).join("")}</div>
      <div class="muted cb-n">${esc(t(mode + "N").replace("{n}", pool.length).replace("{a}", isF() ? "nxs" : "NXS"))}${mode === "kvk" && !hasScout ? " " + esc(t("noScout")) : ""}</div>
      <div class="row cb-plans"><label class="cb-f"><span class="muted">${esc(t("planT"))}</span><select class="inp" id="cb_plan">${B.plans.map((p, i) => `<option value="${esc(p.id)}"${p.id === B.cur ? " selected" : ""}>${esc(planName(p, i))}</option>`).join("")}</select></label>
        ${ed ? `<input class="inp" id="cb_pname" value="${esc(P.name || "")}" placeholder="${esc(t("planPh"))}" maxlength="40"><button type="button" class="btn small" id="cb_pnew">${esc(t("planNew"))}</button><button type="button" class="btn small" id="cb_pdup">${esc(t("planDup"))}</button>${B.plans.length > 1 ? `<button type="button" class="btn small" id="cb_pdel">${esc(t("planDel"))}</button>` : ""}` : ""}</div>
      ${ed ? "" : `<div class="mv-warn" style="margin-top:8px">${esc(t("ro"))}</div>`}<div class="muted cb-msg" id="cb_msg">${esc(msg)}</div></div>
    <div class="card" id="cb_groups"><h2>${esc(t("grT"))}</h2><div class="muted cb-note">${esc(t("grNote"))}</div>
      ${P.groups.map((g, i) => { const L = g.leader && BY.get(g.leader), n = A.res[i].length;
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
    ${sp && ed ? `<div class="cb-mv" id="cb_mv"><b>${esc(t("mvT").replace("{n}", sp.name))}</b> ${P.groups.map((g, i) => `<button type="button" class="btn small" data-to="${i}">${esc(g.name || "#" + (i + 1))}</button>`).join("")}<button type="button" class="btn small" data-to="auto">${esc(t("mvAuto"))}</button><button type="button" class="btn small" data-to="out">${esc(t("mvOut"))}</button><button type="button" class="btn small" data-to="x">${t("mvX")}</button></div>` : ""}`;
}

function groupTxt(g, list) { const L = g.leader && BY.get(g.leader);
  return `${g.name || "Group"} — ${g.kind === "def" ? "garrison" : "attack"}${L ? ` — ${t("ldr")}: ${L.name}` : ""} (${list.length})\n${listTxt(list)}`; }

/* the open plan as rows, for a sheet: one player per row */
function table() { const P = plan(), A = assign(), rows = [["Group", "Role", "Leader", "Level", "Player", "Alliance", "Infantry", "Cavalry", "Archers", "By hand"]];
  const row = (gn, role, ld, p, pin) => [gn, role, ld, p.top ? lvTxt(p.top) : "?", p.name, p.al, ...KINDS.map((k) => p.lv[k] ? lvTxt(p.lv[k]) : "?"), pin ? "yes" : ""];
  P.groups.forEach((g, i) => { const L = g.leader && BY.get(g.leader), gn = g.name || "#" + (i + 1), role = g.kind === "def" ? "garrison" : "attack";
    if (L) rows.push(row(gn, role, "leader", L)); for (const p of A.res[i]) rows.push(row(gn, role, L ? L.name : "", p, A.pins.has(p.id))); });
  for (const p of A.rest) rows.push(row("Not in a group", "", "", p)); for (const p of A.out) rows.push(row("Not coming", "", "", p)); return rows; }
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
  if (b.dataset.mode) { mode = b.dataset.mode; sel = null; msg = ""; return paint(); }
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
  if (e.target.id === "cb_plan") { box().cur = e.target.value; sel = null; msg = ""; try { localStorage.setItem(LS + "-cur-" + mkey(), e.target.value); } catch (x) {} return paint(); }   // which plan is open is this device's own choice
  if (e.target.id === "cb_pname" && canEdit()) { plan().name = e.target.value.trim().slice(0, 40); return changed(); }
  const f = e.target.dataset && e.target.dataset.f, gEl = e.target.closest(".cb-g[data-g]"); if (!f || !gEl || !canEdit()) return; const g = plan().groups[+gEl.dataset.g]; if (!g) return;
  if (f === "name") g.name = e.target.value.trim().slice(0, 40);
  if (f === "cap") g.cap = Math.max(0, Math.min(999, Math.floor(+e.target.value || 0)));
  if (f === "leader") { g.leader = e.target.value; g.pins = (g.pins || []).filter((x) => x !== g.leader); for (const x of plan().groups) if (x !== g) { if (x.leader === g.leader && g.leader) x.leader = ""; x.pins = (x.pins || []).filter((y) => y !== g.leader); } plan().out = plan().out.filter((y) => y !== g.leader); }
  changed();
}
function applyTexts() { if ($("cb_title")) { $("cb_title").textContent = t("title"); $("cb_intro").textContent = t("intro"); } }
async function init() {
  applyTexts(); const el = $("cb_root"); if (!el) return; el.addEventListener("click", onClick); el.addEventListener("change", onChange);
  paint(); if (!(window.OfficerData && OfficerData.ready && OfficerData.ready())) return;
  OFFICER.whoLoaded.cb = OFFICER.who();   // switching NXS | nxs at the top starts the page over, like the other pages kept per alliance
  await load(); paint();
}
function setLang(l) { lang = l; applyTexts(); paint(); }
OFFICER_PAGES.cb = { init, applyTexts, setLang, onShow: () => paint() };
})();
