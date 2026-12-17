/* 🐦🤖 Little Sparrow and the AI must explain the same features — one is never updated without the other.
   Runs in CI (.github/workflows/ci.yml) and at the start of scripts/smoke.mjs; a failure blocks the change.
     node scripts/check-help.js
   Fails when:
   1. an officer tab has no Little Sparrow tour (OTOURS in js/sparrow.js) or no part in the AI officer handbook
      (an "@tab" block or "[tab] " line in OFFICER_HELP, worker/worker.js — that is also what hides it from officers without the tab);
   2. a Little Sparrow step has no English or Chinese text;
   3. a feature in FEATURES below is explained by one and not the other;
   4. an outdated sentence (STALE) is back in the guides, the AI context, the officer handbook or Little Sparrow.
   ➕ New feature: write its Little Sparrow step AND its AI line, then add one row to FEATURES
      [name, words the AI text uses, words / step key in js/sparrow.js]. */
const fs = require("fs"), path = require("path");
const R = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

const sparrow = R("js/sparrow.js"), worker = R("worker/worker.js"), aiBuild = R("scripts/build-ai-context.js"), content = R("data/content.js");
const help = worker.slice(worker.indexOf("const OFFICER_HELP = `"), worker.indexOf("`;", worker.indexOf("const OFFICER_HELP = `")));
const ai = help + "\n" + aiBuild;
const core = R("js/officer/core.js");
const tabs = JSON.parse(core.match(/OFFICER\.PERM_TABS = (\[[^\]]*\])/)[1]).concat("perms");

const FEATURES = [
  ["Workspace: a to-do shows its 📋 in-game guide text + copy button", /📋 TO-DO WITH ITS COPY TEXT \(2026-12-17/, /ws13: "[^"\n]*shows that guide's text and a copy button right under it/],
  ["Post: ⚔️ battle announcement from the title (open to everyone until the event ends)", /⚔️ BATTLE ANNOUNCEMENT \(2026-12-17/, /{ s: "#annTitle", k: "po13", e: 1 }/],
  ["Site: ⚔️ battle plan question (which Legion) + board mark", /⚔️ BATTLE ANNOUNCEMENTS \(2026-12-17\)/, /nv02: "⚔️ Battle plans: before Swordland Showdown/],
  ["Calendar strip: one row per event, grouped, sticky names", /📅 CALENDAR STRIP, ONE ROW PER EVENT/, /ev01: "[^\n]*One row per event, always the same row/],
  ["Events tab tidied: overview + guides in one, settings folded, no timed card", /🧹 EVENTS TAB TIDIED/, /ev49: "⚙️ Settings/],
  ["My workspace: 2nd tab + red count + strip on Events", /🔴 MY WORKSPACE, EASIER TO SEE/, /ev47: "🗂️ When something is waiting/],
  ["Site top row: ‹ 🏠 › back / forward", /‹ 🏠 › BACK \/ HOME \/ FORWARD/, /nv01: "‹ 🏠 ›: ‹ goes back/],
  ["Officer top bar: ‹ back one tab + 🏠 Home", /‹ BACK \+ 🏠 HOME \(2026-12-15/, /ob01: "🏠 Back to the main site[^"]*‹/],
  ["Events: Alliance Championship rounds as lane-change spans", /🏆 ROUND SPANS \(2026-12-15/, /ev45: "[^\n]*(00:00–11:00)/],
  ["Workspace: one to-do on several separate days", /📅 SEVERAL SEPARATE DAYS \(2026-12-15/, /ws10: "[^\n]*(0, 2|「0, 2」)/],
  ["Workspace: 📋 in-game guides edited here", /📋 IN-GAME GUIDES IN THE WORKSPACE \(2026-12-15/, /ws13: "📋 In-game guides: the same/],
  ["Workspace: ➕ also remind me about", /➕ ALSO REMIND ME ABOUT \(2026-12-15/, /ws14: "➕ Also remind me about/],
  ["To-dos: 📆 days in a row", /📆 DAYS IN A ROW \(2026-12-15/, /Days in a row: 2 = the same to-do on two days running/],
  ["Main ⏰: 🛠️ admin reminders set per event by each officer", /⚙️ ADMIN REMINDERS PER EVENT \(2026-12-15/, /tm22: "⚙️ Per event/],
  ["Main ⏰: 🛠️ admin reminders at the same minute arrive as one", /SAME MINUTE → ONE NOTIFICATION \(2026-12-15/, /tm20: "🛠️ Admin reminders[^"]*one notification that lists them/],
  ["Map: target times become timed reminders; next target from there or from home", /⏰ TARGET TIMES BECOME REMINDERS \(2026-11-25[\s\S]*🧭 FROM ONE TARGET TO THE NEXT/, /mp66: "⏰ With ✏️ on 📅 Events/],
  ["Map: text for the game chat — time, target, km from HQ", /📣 TEXT FOR THE GAME CHAT \(2026-11-25/, /mp65: "📣 Text for the game chat/],
  ["Map: a new Sanctuary Battle season clears the Sanctuary / Fortress marks", /🏛️ NEW SEASON = CLEAN SLATE \(2026-11-25/, /A new season wipes these marks/],
  ["Hive: fine-tune planned spots — move, delete, snap to where a member sits, make a city a spot", /🎯 FINE-TUNE THE SPOTS \(2026-11-24/, /mv28: "🎯 Fine-tune the spots: tap a planned spot/],
  ["Territory: 🧼 Territory only — flat colours, no frames or names", /🧼 TERRITORY ONLY \(2026-11-24/, /mp64: "🧼 Territory only: hides everything else/],
  ["Territory: layer list — set built-first / built-later without tapping the map", /🗂️ LAYER LIST \(2026-11-24/, /mp63: "🗂️ Layer list: every banner and HQ/],
  ["Hive: a layout with both alliances is split by tag (NXS / nxs)", /📥 LAYOUT WITH BOTH ALLIANCES \(2026-11-24\)/, /split by the tag on each item \(NXS \/ nxs\)/],
  ["Hive: the real territory from 🚩 Territory (layers included) is shaded and used for spots and resources", /🐝 Hive → REAL TERRITORY \(2026-11-24/, /mv27: "🏳️ The shaded land on the map is the territory we really hold now/],
  ["Map: ⚔ mark and reminder for a target that is Vulnerable", /⚔ TARGET THAT CAN BE CONTESTED NOW \(2026-11-26/, /gets an orange ring with ⚔ on the map/],
  ["Map: 🎮 live Outposts (holder and clock from the game)", /🎮 LIVE OUTPOSTS \(2026-12-07/, /mp06: "[^\n]*every 10 minutes the page reads from the game who holds each Outpost/],
  ["Map: NXS and nxs share one countdown per Outpost", /🔁 ONE CLOCK PER OUTPOST FOR NXS AND nxs \(2026-11-26/, /NXS and nxs share one clock per Outpost/],
  ["Map: countdown until a 🎯 Target / 🔗 Can take Outpost turns Vulnerable", /⏱ TIMER ON A TARGET \(2026-11-24/, /A 🎯 Target or 🔗 Can take Outpost has a timer too/],
  ["Battle table: length of each game-chat message against the 512 limit", /shows its length as "N \/ 512"/, /Under each box is its length, N \/ 512/],
  ["Battle data: 🗓️ KvK matchup (season, opponent, day scores, any kingdom's opponent)", /🗓️ KVK MATCHUP \(2026-12-09/, /{ s: "#ak_match", k: "ak14"/],
  ["Scout: the KvK opponent joins the daily list by itself", /👑 KVK OPPONENT ADDED BY ITSELF \(2026-12-09/, /The opponent joins 🔭 Scout's daily list by itself/],
  ["Jobs started on time by the site's own server", /⏰ JOBS ON TIME \(2026-12-09/, /wa07: "[^\n]*02:10, 08:10, 14:10, 20:10 UTC/],
  ["Battle data: 📋 raw data only (no Strength, no rating of people)", /📋 RAW DATA ONLY \(2026-12-09/, /ak02: "📋 Players on the kingdom boards/],
  ["Territory: banner route to an Outpost + one shared banner check", /🧭 BANNER ROUTE TO AN OUTPOST \(2026-11-18\)/, /rt01: "🧭 Tap an Outpost while planning/],
  ["Territory: nxs Hive-plan banners listed as standing (notice + mirror of the Move ticks)", /🐝 nxs PLAN BANNERS vs STANDING \(2026-11-17\)/, /fm21: "🐝 This box appears when banners of nxs/],
  ["Territory: nxs planned banners get the same check as NXS", /🚩 NXS BANNER CHECK FOR nxs \(2026-11-17\)/, /fm20: "🚩 Planned banners — check/],
  ["Attendance / Roster: 🚪 registered, then left (kept by player ID)", /🚪 REGISTERED, THEN LEFT \(2026-11-17\)/, /at20: "🚪 Registered, then left/],
  ["Watchlist: kept per alliance (nxs has its own member history)", /🏰 WATCHLIST PER ALLIANCE \(2026-11-17\)/, /wt05: "🏰 The Watchlist is kept per alliance/],
  ["Map: Outpost / Fortress / Sanctuary ownership per alliance", /🏰 MAP OWNERSHIP PER ALLIANCE \(2026-11-17\)/, /wt04: "🏰 The map is the same for both alliances/],
  ["Bear plan: leader cards per alliance + one shared trap card", /🏰 BEAR LEADERS PER ALLIANCE \(2026-11-17\)/, /wt03: "🏰 Leader cards are kept per alliance/],
  ["Roster / Attendance / Swordland card: kept per alliance (NXS | nxs)", /🏰 ROSTER PER ALLIANCE \(2026-11-17\)/, /wt02: "🏰 This page is kept apart for each alliance/],
  ["Top bar: 🏰 one NXS | nxs switch for the whole officer page", /🏰 CURRENT ALLIANCE switch \(2026-11-17\)/, /wt01: "🏰 One switch for the whole officer page/],
  ["Territory + Hive: 🏰 Planning now strip (which alliance)", /🏰 "Planning now: NXS \/ nxs" strip \(2026-11-17\)/, /mv23: "🏰 This strip always says/],
  ["Hive: 🤝 shared Bear Trap list (NXS BT3 + nxs BT1)", /🤝 Shared Bear Trap box \(2026-11-17\)/, /mv22: "🤝 Shared Bear Trap/],
  ["Hive: the other alliance faint in the background + Y 704 border", /🐝 Hive map \(2026-11-17\)/, /mv21: "🏰 The faint white squares/],
  ["Officers: 🏰 alliance per officer (NXS / nxs / both) + one shared NXS | nxs pick", /🏰 Alliance column \(2026-11-16\)/, /pm07: "🏰 Alliance: NXS \+ nxs/],
  ["Site: 🗺️ Swordland map with the names on it", /the map is drawn with a box at each building/, /🗺️ When a Swordland table is in the announcement, its map shows/],
  ["Site: 📥 paste a link in the app", /📥 Paste a link \(top row/, /📥 next to it opens a link you copied/],
  ["Site: 🔗 link straight to one announcement", /🔗 Copy link" next to its date/, /🔗 Copy link gives a link that opens straight on this announcement/],
  ["Territory: members, Bear Traps and the Hive plan on the map", /MEMBERS ON THE TERRITORY MAP \(2026-11-14\)/, /🏠 shows members' cities, Bear Traps and the Hive plan/],
  ["Territory: banner check / reshuffle / node switch-off for nxs too", /SAME TOOLS FOR nxs \(2026-11-14\)/, /work for whichever alliance is picked/],
  ["Territory: one tool row + per-banner layers only (no alliance-wide order)", /NO ALLIANCE-WIDE BUILD ORDER/, /pl03: "🧰 One tool row above the map/],
  ["Territory: its own page (banner planning off the Map) + 📡 publish switch", /TERRITORY PAGE \(2026-11-14/, /pl01: "🚩 Territory: all banner planning lives here/],
  ["Territory: 🏫 Academy roster (reference)", /ACADEMY ROSTER \(2026-11-14/, /pl02: "🏫 Academy roster \(reference\)/],
  ["Events: 👤 Only remind (to-do sent by the server to chosen officers only)", /"👤 Only remind" \(只提醒/, /👤 Only remind: tick officers/],
  ["Heroes: 📄 Generation 4 key points card + page shows Gen 1–4 only", /📄 Generation 4 — key points card \(🦸 Heroes tab, last card/, /hr02: "📄 Generation 4: the key points, then ❓ To be confirmed/],
  ["Heroes: ⚖️ compare two heroes", /⚖️ Compare two heroes \(🦸 Heroes tab, card after/, /⚖️ Compare two heroes: pick a troop slot/],
  ["Heroes: 🎯 second uses (joiners & side jobs)", /🎯 Second uses \(🦸 Heroes tab, card after/, /🎯 Second uses: a joiner only uses/],
  ["Events: a to-do links several in-game guides (ig list)", /ig can also be a LIST of guide titles/, /A task can link several guides \(ig as a list\)/],
  ["Events: ⏰ alliance tag on a time", /🏷️ ALLIANCE TAG ON A TIME \(2026-12-15/, /ev15: "[^"]*13:00@1 NXS, 22:00@1 nxs/],
  ["Events: 📣 draft as a day-by-day timetable", /📅 ANNOUNCEMENT DRAFT DAY BY DAY \(2026-12-15/, /ev46: "📅 Day by day/],
  ["Events: 🕐 day timeline", /🕐 DAY TIMELINE \(2026-12-15/, /ev45: "🕐 Day timeline/],
  ["Events: 🎮 game calendar vs our list", /🎮 GAME CALENDAR VS OUR LIST \(2026-12-15/, /ev44: "🎮 Game calendar vs our list/],
  ["Events: 📋 event overview (no to-dos)", /📋 EVENT OVERVIEW \(2026-12-15/, /ev17: "📋 Event overview/],
  ["Workspace: 🏯 sign-up for NXS or nxs, map marks it", /🏯 NXS \/ nxs \(2026-12-15\)/, /ws11: "🏯 NXS \/ nxs/],
  ["Workspace: 📋 all event to-dos (Sparrow)", /📋 ALL EVENT TO-DOS \(2026-12-15/, /ws12: "📋 All event to-dos/],
  ["Workspace: ✏️ edit to-dos", /✏️ EDIT TO-DOS HERE \(2026-12-15/, /ws10: "✏️ Edit to-dos/],
  ["Events: 🪖 Officer Project Train Troops version", /🪖 OFFICER PROJECT VERSIONS \(2026-12-15/, /ev01: "[^\n]*🪖 on an Officer Project bar/],
  ["Events: 🎮 dates from the game calendar", /🎮 GAME CALENDAR \(2026-12-07/, /ev01: "[^\n]*🎮 bars and the dates of the big events/],
  ["Events: 📅 {date:+N} codes in in-game guides", /📅 date codes \(Sherry 2026-11-03\)/, /📅 Date codes: write \{date:\+N\}/],
  ["Events: ⭐ today + linked in-game guide on the task", /⭐ today \(Sherry 2026-11-02\)/, /⭐ A task due today lights up/],
  ["Events: 📥 paste back from Claude", /"📥 Paste back from Claude" \(inside/, /📥 Paste back from Claude \(only Sparrow/],
  ["Events: 📋 copy in-game messages from the to-do card", /one "📋 <title>" button per in-game message/, /Each 📋 button copies one of this event/],
  ["Events: 📤 For Claude export", /📤 For Claude" \(給 Claude/, /📤 For Claude \(only Sparrow sees this\): copies the next 4 weeks/],
  ["Site: 🔬 Research Reports (public research pages)", /🔬 Research Reports: a button in the top row/, /🔬 Research Reports: what our own battle reports show/],
  ["Site: 🔰 New here? (onboarding page)", /🔰 New here\?: its own page/, /🔰 New here\? Read this page once/],
  ["Site: 📍 Where's my spot? (public hive map)", /📍 Where's my spot\?: its own page/, /📍 Where's my spot\?: type your name/],
  ["Site: 👑 Coming to our kingdom (timeline before the 3rd KvK)", /👑 Coming to our kingdom \(home page, under the 📆 calendar/, /\{ s: "#kingdomSoon", k: "h03k" \}/],
  ["Site: 📅 This week short lines + 📝 to-do days", /📅 This week card on the home page \(short version/, /📝 = something to do today/],
  ["Site: ⏰ KvK battle-day game reminders (10:00 / 12:00 UTC)", /KvK city attacks \(10:00 UTC\)/, /KvK city attacks \(10:00 UTC\)/],
  ["Move: 👆 city on a planned spot = planned person; 📌 keep where they are; 🏠 HQ follows", /TAP A CITY ON A PLANNED SPOT \(2026-11-11/, /mv12: "📌 Keep where they are/],
  ["Move: 📍 Update positions (positions only, ~10 s)", /📍 Where everyone is now" \(2026-11-11\)/, /📍 Where everyone is now: after members move/],
  ["Site: Irregular tag on one-off guides", /Guide list — a small “Irregular” tag/, /“Irregular” tag = a one-off event/],
  ["Site: 📍 light = not on their spot yet", /map colours \(Sherry 2026-11-10\)/, /Light spots = that member isn't on their spot yet/],
  ["Site: 📍 wrong-spot lists (🤗 / 🙃 / 🫥)", /wrong-spot lists/, /🤗 sitting on someone's spot/],
  ["Site: 🤝 NAP rules page", /🤝 NAP rules: their own page/, /🤝 NAP Rules has its own button here/],
  ["Site: ⏸ Stay here on announcements", /⏸ Stay here \(next to the date\) stops that/, /⏸ Stay here \(next to the date\) stops it switching/],
  ["Ranking: ④ battle table in every language in announcements", /④ Battle table in every language/, /shows in each reader's language \(all 12/],
  ["Site: 🙋 Who are you? in a battle table", /🙋 Who are you\?/, /🙋 pick your name and only your part stays/],
  ["Site: battle table in an announcement in your language", /battle table inside an announcement shows in the reader's language/, /A battle table in one shows in your language/],
  ["Ranking: 🔱 Tri-Alliance Clash groups (Teams A–D)", /Tri-Alliance Clash \/ 三盟爭霸: the alliance's TAC plan[^\n]*Team A – Attack/, /🔱 Tri-Alliance Clash for its 4 teams/],
  ["Ranking: 🎯 the plan's event (picked once, ③ and ④ follow)", /🎯 Event \(活動\) in the plan card/, /{ s: "#planEv", k: "rk01e" }/],
  ["Ranking: ④ battle table per event (Table for: Swordland / Tri-Alliance)", /④ Battle table follows the event/, /{ s: "#tbCard \.tb-ev", k: "rk17e" }/],
  ["Ranking: ④ 🔱 TAC plan draft (Teams A–D, 4 stages)", /"🔱 TAC plan draft \(all 4 stages\)" fills it/, /{ s: "#tbCard \[data-act=triDraft\]", k: "rk14t", e: 1 }/],
  ["Viking report: 📄 Save as PDF", /- 📄 Save as PDF \(存成 PDF/, /{ s: "#vv_pdf", k: "vv02" }/],
  ["Viking report tab (🪓 research)", /🪓 VIKING REPORT tab/, /vv: \[\{ s: "#vv_title", k: "vv01" \}/],
  ["Rally & Garrison report (⚔️ research)", /⚔️ RALLY & GARRISON report/, /rg: \[\{ s: "#rg_title", k: "rg01" \}\]/],
  ["Masters report (🎓 research)", /🎓 MASTERS report/, /ma: \[\{ s: "#ma_title", k: "ma01" \}\]/],
  ["Board: your own @name (and @all) in a different colour", /the reader's own @name and @all show in a different colour/, /Your own name \(and @all\) shows in a different colour/],
  ["Little Sparrow: 📣 one message for every officer (My workspace is online)", /📣 Little Sparrow tells every officer \(2026-12-02\)/, /A new feature is online: 🗂️ My workspace\./],
  ["Workspace: 🗒️ event notes & copy texts", /🗒️ Event notes & copy texts \(活動筆記與複製區, 2026-12-03/, /\{ s: "#ws_evn", k: "ws09" \}/],
  ["Workspace: 👥 sharing notes (see / edit) and the sign-up (see only)", /👥 Sharing \(2026-12-02\): a note can be shared with chosen officers/, /\{ s: "#ws_shared", k: "ws08" \}/],
  ["Workspace: 🏯 Sanctuary Battle sign-up card (pick, hours, messages to copy, Friday final times)", /🏯 Sanctuary Battle sign-up \(a card on Sparrow's page/, /\{ s: "#ws_sb", k: "ws07" \}/],
  ["Workspace: 👥 co-owners of each event and their parts", /a folded line lists the other officers responsible for the same event/, /👥 under an event shows who else is responsible/],
  ["Workspace: tick 📅 Events to-dos in 🎯 My events (same tick) + Today card time line", /a tick there is the same tick as on 📅 Events/, /Tick a to-do here and it is ticked on 📅 Events too/],
  ["Workspace: 📝 notes under an event + 📋 text to copy", /📝 Notes can be put under one event \("Show under an event"\)/, /Edit a note to put it under an event/],
  ["Workspace: 👁️ Preview as shows that person's own workspace (read only)", /Preview as \(👥\) for someone, the 🗂️ My workspace tab shows that person's own page/, /Their 🗂️ My workspace shows as they see it \(read only\)/],
  ["Workspace 🔮 Sneak peek card (official event previews)", /🔮 Sneak peek \(on everyone's page since 2026-12-02/, /\{ s: "#ws_peek", k: "ws06" \}/],
  ["My workspace tab (🗂️ private page per admin)", /🗂️ MY WORKSPACE \(我的工作區/, /ws: \[\{ s: "#ws_title", k: "ws01" \}/],
  ["Guide notes tab (📺 research)", /📺 GUIDE NOTES \(🔬 Research sub-tab/, /gn: \[\{ s: "#gn_title", k: "gn01" \}\]/],
  ["📺 From guide videos cards on research pages", /📺 From guide videos card \(added 2026-11-12/, /Most research pages also have a 📺 From guide videos card/],
  ["Battle losses report (🩹 research)", /🩹 BATTLE LOSSES report/, /ls: \[\{ s: "#ls_title", k: "ls01" \}\]/],
  ["Terror rallies report (🦣 research)", /🦣 TERROR RALLIES report/, /tb: \[\{ s: "#tb_title", k: "tb01" \}\]/],
  ["Migrant Score report (🧳 research)", /🧳 MIGRANT SCORE report/, /ms: \[\{ s: "#ms_title", k: "ms01" \}\]/],
  ["Bear page: leaders only + automatic updates", /👑 LEADERS ONLY \+ 📬 AUTOMATIC UPDATES/, /\{ s: "#bp_root", k: "bp02" \}/],
  ["Bear analysis tab (🐻 measured, ex Bear plan)", /🐻 BEAR ANALYSIS tab/, /bearplan: \[\{ s: "#bp_title", k: "bp01" \}/],
  ["Bear analysis: leaders per trap, where marches score most, each player", /🚩 Where marches score most/, /🐻 Bear analysis: the officers' Bear reports/],
  ["Bear page: report chips (Scoring / Leaders / Sending troops / Joiners & heroes / Trend)", /one Bear page with 🐻 Bear Hunt report: chips at the top/, /The chips at the top switch between 👑 Leaders/],
  ["Bear page: 🦸 leader hero sets (strength with the same stats, × K)", /🦸 Leader hero sets \(updated 2026-11-12, ledger A14\)/, /the 🦸 leader hero sets: how hard a rally hits with the same stats/],
  ["Bear Hunt report (🐻 research)", /🐻 BEAR HUNT report/, /bh: \[\{ s: "#bh_title", k: "bh01" \}\]/],
  ["Bear Hunt report: research ledger (✅/🟡, corrected list, alliance trend)", /ONE running research ledger/, /our research ledger for members/],
  ["Investment report (💎 research)", /💎 INVESTMENT report/, /iv: \[\{ s: "#iv_title", k: "iv01" \}\]/],
  ["🔬 Research permission (one for all reports)", /🔬 RESEARCH \(研究報告\)/, /research: \[\{ s: "#researchTab", k: "rs01" \}\]/],
  ["🔬 Research main tab (reports as sub-tabs)", /🔬 Research \(研究報告/, /🔬 Research holds our reports/],
  ["🔬 Research reports open with 🔎 What we saw + 💡 Suggestions (working-out folded)", /it opens with one card — 💡 Suggestions/, /Each report starts with 💡 Suggestions/],
  ["Compare tab: three small tabs (KvK, our kingdom, Swordland)", /🗂️ THREE SMALL TABS \(2026-11-29/, /{ s: "#ak_tabs", k: "ak12" }/],
  ["Battle: 🎯 KvK opponent intel", /🎯 KvK opponent intel \(KvK 對手情報/, /{ s: "#ak_intel", k: "ak05"/],
  ["Ranking: 💾 Save now (plan)", /💾 Save now \(立即儲存/, /{ s: "#planSaveNow", k: "rk01s" }/],
  ["Ranking: ④ 🔗 Keep together (same building / team in drafts)", /🔗 Keep together \(排在一起/, /{ s: "#tbCard \.tb-tog:not\(\.tb-tk\)", k: "rk19g" }/],
  ["Ranking: ④ 👤 Special roles (one person, every building)", /👤 Special roles \(特殊任務/, /{ s: "#tbCard \.tb-rl", k: "rk19p", e: 1 }/],
  ["Ranking: ④ 🧩 Sort a long note into the table (keyword rules)", /🧩 Sort a long note into the table \(把長筆記/, /{ s: "#tbCard \.tb-ns", k: "rk19n", e: 1 }/],
  ["Ranking: ④ 🔥 Tanks (extra job, they keep their place)", /🔥 Tanks \(坦克/, /{ s: "#tbCard \.tb-tk", k: "rk19k", e: 1 }/],
  // [name, AI (worker OFFICER_HELP or scripts/build-ai-context.js), Little Sparrow (js/sparrow.js)]
  ["Post: formatting toolbar", /Word-like toolbar/, /po02b:/],
  ["Post: looks / scroll themes", /"Look" \(樣式\)/, /po05:/],
  ["Post: ⏰ publish later (scheduled)", /"Publish at" \(發布時間/, /{ s: "#pubAt", k: "po06b" }/],
  ["Post: ↕️ reorder announcements", /order of the announcements/, /▲ \/ ▼ move an announcement/],
  ["Post: auto-delete", /Auto-delete/, /Auto-delete/],
  ["Post: 🔒 link-only announcement", /🔒 LINK ONLY/, /{ s: "#secChk", k: "po12", e: 1 }/],
  ["Events: announcement draft", /Announcement draft/, /Announcement draft/],
  ["Events: one-event game post", /Game post/, /Game post/],
  ["Events: battle-day times (@)", /22:00@1/, /@1/],
  ["Events: exact 🔔 reminder time on an action item", /Remind at exact UTC time/, /exact 🔔 reminder time/],
  ["Board: 🗄️ backup — daily copy, deleted items kept 400 days, admin restore", /🗄️ BOARD BACKUP \(留言板備份, 2026-12-10/, /{ s: "#bd_bk", k: "bd09k", e: 1 }/],
  ["Board: ↕️ ▲ ▼ order of pinned topics and of sub-topics", /↕️ ORDER BY HAND \(排順序, 2026-12-10/, /{ s: "#bd_subs .bd-ord", k: "bd12o", e: 1 }/],
  ["Board: 😀 emoji reactions on messages", /😀 REACTIONS \(表情符號, 2026-12-10/, /{ s: "#bd_first .bd-rxadd", k: "bd11r" }/],
  ["Board: 🟢 in progress mark + the opening message as the topic description", /🟢 IN PROGRESS \+ TOPIC DESCRIPTION \(2026-12-10/, /{ s: "#bd_tact", k: "bd12a" }/],
  ["Board: 🗂️ sub-topics under a big topic (new, move, list)", /🗂️ SUB-TOPICS \(小主題, 2026-12-10/, /{ s: "#bd_subs", k: "bd12s", e: 1 }/],
  ["Board: 📌 pin a topic to the top / pin messages in a topic", /📌 PINS \(釘選, 2026-12-10/, /{ s: "#bd_tpin", k: "bd12p" }/],
  ["Board: 🌐 Translate for everyone / Translate to …", /Translate for everyone/, /bd08t:/],
  ["Board: ☑️ To decide — a tick list of questions in each topic", /☑️ TO DECIDE \(待決定事項, 2026-12-10/, /{ s: "#bd_chk .bd-chk", k: "bd12c" }/],
  ["Board: 🌐 editing a message — translate again or not", /🌐 EDITING: TRANSLATE AGAIN OR NOT \(2026-12-10/, /bd08e:/],
  ["Ranking: Swordland rules draft", /Swordland rules draft/, /Swordland rules draft/],
  ["Ranking: version history", /Version history/, /🕘/],
  ["Roster: ⬇️ Export member data (admins only, file on their own device)", /⬇️ Export member data \(📊 Roster, small button/, /{ s: "#rk_exp", k: "rk02x", e: 1 }/],
  ["Ranking: 🗂️ Recover plans (admins; deleted plans too)", /Recover plans/, /{ s: "#planRec", k: "rk02r", e: 1 }/],
  ["Ranking: shared plans", /New shared plan/, /shared plan/i],
  ["Move: member positions + blueprint on one map", /\[move\] - 🚚 Move → "👥 Member positions"[^\n]*blueprint/, /{ s: "#mm_map", k: "mv01" }, { s: "#km_members > h3", k: "mp40" }/],
  ["Move: changed Bear Trap group, spot on the other side", /🐝 Hive → CHANGED GROUP/, /{ s: "#mv_btmis", k: "mv26" }/],
  ["Move: NXS / nxs hive plans + BT3", /🐝 Hive → NXS \/ nxs switch/, /{ s: "#whoTop \.who-top", k: "mv20" }/],
  ["Move: move steps checklist", /Move steps/, /{ s: "#mv_steps", k: "mv02" }/],
  ["Territory: 🎯 Targets to build toward (synced with the Map's targets) + 🔗 Can take", /🎯 TARGETS ON 🚩 TERRITORY \(2026-11-21\)/, /{ s: "#km_tg", k: "mp62", e: 1 }/],
  ["Territory: 🌾 nXs (our farm) — banners kept on the map, not planned", /🌾 nXs IS OUR FARM, nxs IS THE SECOND ALLIANCE \(Sherry\)/, /{ s: "#km_sub", k: "mp61", e: 1 }/],
  ["Map: 🏫 Academy (second alliance on the map), first come first served", /🏫 ACADEMY \(2026-11-14/, /{ s: "#km_farm", k: "mp40", e: 1 }/],
  ["Map: 🌾 our resource nodes now, switching a node off", /🌾 OUR RESOURCE NODES NOW \+ SWITCHING A NODE OFF \(2026-11-14/, /{ s: "#kp_res", k: "mp39", e: 1 }/],
  ["Map: 🌾 what the plan does to our resource nodes", /🌾 PLAN EFFECT ON RESOURCE NODES \(2026-11-13/, /{ s: "#kp_res", k: "mp38", e: 1 }/],
  ["Map: 📌 banners noted to take down", /📌 BANNERS TO TAKE DOWN \(2026-11-13/, /{ s: "#km_flags", k: "mp37", e: 1 }/],
  ["Map: 🌾 resource node layers by kind", /🌾 RESOURCE NODE LAYERS \(2026-11-13/, /{ s: "#km_resl", k: "mp36" }/],
  ["Map: 🔄 big reshuffle of the banners", /🔄 BIG RESHUFFLE \(2026-11-13/, /{ s: "#kn_oresh", k: "mp35", e: 1 }/],
  ["Map: 🌾 banner check for the kingdom as it is now", /🌾 BANNER CHECK FOR THE KINGDOM NOW \(2026-11-12/, /{ s: "#kn_opt", k: "mp34", e: 1 }/],
  ["Hive: 🌾 banner check (wasted banners + best extra banners for resources)", /🌾 BANNER CHECK \(2026-11-12/, /{ s: "#mv_opt", k: "mv03", e: 1 }/],
  ["Hive: ✏️ renamed members (Watchlist name history)", /✏️ RENAMED \(2026-11-12\)/, /{ s: "#mm_rn", k: "mp45", e: 1 }/],
  ["Move: 📍 positions from the roster (Update Map → 🔄 Update roster now → ✅ Use)", /Positions from the roster/, /{ s: "#mp_card", k: "mv09" }/],
  ["Watch / Move: 🔄 Update roster now (one shared request)", /\[watch\] - 🕵️ Watch → "🔄 Update roster now"/, /{ s: "#wa_rnb", k: "wa07" }/],
  ["Move: tap a planned spot to put a member there", /putting members on the plan by tapping/, /{ s: "#mm_map .mm-ps.ed", k: "mv08", e: 1 }/],
  ["Hive: 📤 export the plan as a Kingshot Mapper CSV + tap for coordinates", /📤 Export CSV \(Kingshot Mapper\)/, /{ s: "#mv_exp", k: "mv10", e: 1 }/],
  ["Hive: 🐻 BT1 / BT2 + TC / Power in the moving table", /the moving table \(每人一列的搬家表\)/, /mv03b:/],
  ["Move: 📐 auto plan from a Mapper layout (road, stages, checks, edit, PNG)", /Auto plan from a Mapper layout/, /{ s: "#hp_root > h3", k: "hp01" }/],
  ["Move: 📐 shared auto plans (Plan list)", /Share as a plan/, /{ s: "#hp_root .hp-sh", k: "hp03" }/],
  ["Move tab", /🚚 Move/, /mv01:/],
  ["Heroes tab (hero comparison, compare two, joiners, second uses — split from Growth)", /🦸 HEROES tab \(officer-x7k2p9\.html#hr/, /hr: \[{ s: "#hr_title", k: "hr01" }/],
  ["Growth plan tab (proposal: how we grow attack / defense / Bear leaders)", /🧭 GROWTH tab \(officer-x7k2p9\.html#growth/, /growth: \[{ s: "#gr_title", k: "gr01" }/],
  ["Growth: 🌳 when to pick a direction (milestones, 4 branches, master & pet skills)", /🌳 WHEN TO PICK A DIRECTION/, /{ s: "#gr_road", k: "gr04" }/],
  ["Battle data: 📋 players on the kingdom boards (one column per board)", /Card "📋 Players on the kingdom boards"/, /{ s: "#ak_rawb", k: "ak02"/],
  ["Battle data: 🗡️ Swordland opponent, every member's own record", /🗡️ SWORDLAND card \(聖劍爭奪, its own 🗡️ Swordland small tab, the last one; rebuilt 2026-12-09/, /{ s: "#ak_al", k: "ak09"/],
  ["Attack: ⚡ KvK week live boards (every 2 h)", /⚡ KvK week live boards/, /k: "ak07"/],
  ["Board", /💬 Board/, /bd01:/],
  ["Attendance", /📋 Attendance/, /at01:/],
  ["Roster: ⚔️ battle results under the Swordland map", /⚔️ BATTLE RESULTS \(2026-12-14/, /rk19r: "⚔️ Battle results/],
  ["Watchlist: 🏰 Town Center upgrades since KvK", /🏰 TOWN CENTER UPGRADES SINCE KVK \(2026-12-13/, /wa08: "🏰 Town Center upgrades since KvK/],
  ["Attendance: 📜 old lists (who was put in, no marks)", /📜 OLD LISTS \(2026-12-13/, /at23: "📜 ＋ Add an old list/],
  ["Attendance / Roster: 🚫 no-show blacklist (2+ misses)", /🚫 NO-SHOW BLACKLIST \(2026-12-08/, /at22: "🚫 No-show blacklist/],
  ["Attendance: 🗄️ daily backup + restore (admins)", /🗄️ ATTENDANCE BACKUP \(2026-12-08/, /at21: "🗄️ Backup/],
  ["Attendance: two fixed sheets SS / TAC, picked from the plan name", /🗂️ TWO FIXED SHEETS \(2026-12-08/, /at05: "[^"\n]*two fixed sheets/],
  ["Attendance: one battle day = one event, Discord copy = no-shows only", /📅 ONE BATTLE DAY = ONE EVENT \(2026-12-08/, /at02: "[^"\n]*Legion 1 and Legion 2 of the same day count as one event/],
  ["Ranking: ⚔️ Swordland Stay behind follows Phase 1", /SWORDLAND STAY BEHIND FOLLOWS PHASE 1 \(2026-11-29/, /Stay behind follows Phase 1 by itself/],
  ["Site: 🔒 officers can copy a link-only announcement's link", /officer also gets 🔗 Copy link next to the 🔒/, /🔗 Copy link next to the 🔒|🔗 複製連結。/],
  ["Post: 🔒 officers see link-only announcements on the board", /🔒 LINK-ONLY FOR OFFICERS \(2026-11-28/, /without the link|不用連結也會/],
  ["Post: 💾 unsent draft kept on this device", /💾 UNSENT DRAFT \(2026-11-28/, /draft back|草稿（含圖片）/],
  ["Ranking: 🔱 TAC corner labels (US / clockwise / counter-clockwise)", /🔱 TAC CORNER LABELS \(2026-11-28/, /CLOCKWISE \/ COUNTER-CLOCKWISE/],
  ["Ranking: 🔱 one labelled TAC map for both versions", /🔱 TAC MAP \(2026-11-28/, /labelled A \/ B \/ C TAC map/],
  ["Ranking: everyone ticked is ranked and placed (no more asking who will come, 2026-12-13)", /EVERYONE TICKED IS RANKED AND PLACED \(Sherry, 2026-12-13/, /Everyone ticked is ranked and placed — we no longer ask who will come/],
  ["Ranking: ② sort by ranking (③ Ranking merged into ②)", /"Sort by ranking" \(依排名排序/, /rk09: [^\n]*Sort by ranking/],
  ["Ranking: 📋 Copy list (who / columns / text, Sheets table or Discord table)", /"📋 Copy list" \(複製名單\)/, /rk12: [^\n]*Google Sheets/],
  ["Map: 🎁 What we'd get (rewards of the targets)", /"🎁 What we'd get" \(拿到的話可以得到\)/, /mp18g:/],
  ["Map: 🏛️ Sanctuary split proposal (page for the NAP)", /"🏛️ Sanctuary split proposal" \(遺跡分配提案/, /mp18s:/],
  ["Map: ✏️ Update rewards (rewards rotate)", /"✏️ Update rewards" \(更新獎勵/, /mp18e:/],
  ["Attendance: ① Registration (replies from the Ranking plan)", /① Registration \(only lists made from a plan/, /at06r:/],
  ["Ranking: shared plans saved on the Worker + save box (✅ / ⏳ / ⚠️)", /saved on the Worker \(Discord login/, /rk03s:/],
  ["Ranking: 📱 battle table last edited on this device", /📱 Battle table last edited on this device/, /rk03: [^\n]*📱/],
  ["Officers table", /👥 Officers/, /pm01:/],
  ["Scout", /Fetch now/, /sc01:/],
  ["Territory: other alliances' banners hidden", /OTHER ALLIANCES' BANNERS ARE HIDDEN \(2026-12-07/, /mp14: "[^"\n]*not shown for now/],
  ["Hive: 🚩 move / remove a plan banner", /CHANGE A PLAN BANNER \(2026-12-07/, /mv08: "[^"\n]*plan banner/],
  ["Roster / Scout / Watch: 🪪 member card", /MEMBER CARD \(2026-12-07/, /rk10: "[^"\n]*member card/],
  ["Scout / Roster: 🪖 troop levels and heroes columns", /TROOP LEVELS AND HEROES COLUMNS/, /sc01: "[^"\n]*The Troops column/],
  ["Site: timers", /⏰ Timers/, /tm01:/],
  ["Site: game reminders 🔔", /🔔 Reminders/, /tm21:/],
  ["Site: notifications help", /Notifications not coming/, /tm03b:/],
  ["Site: top buttons", /↻ refresh/, /si03:/],
  ["Site: install the app", /install-app/, /inst1:/],
  ["Map: download banner coordinates", /Download banner coordinates/, /mp33:/],
  ["Blacklist (All Out): location + shield every 15 min", /BLACKLIST \(officer-x7k2p9\.html#hunt/, /hn01:/],
  ["Blacklist: shield timer (follow ⏰)", /shield timer/, /hn05:/],
  ["Blacklist: ✏️ manual position", /type a newer position by hand/, /✏️ next to X:Y/],
  ["Blacklist: 🛡️ manual shield + stale warning", /fix the shield by hand/, /k: "hn06"/],
  ["Blacklist: MightPulse Update Map button", /presses "Update Map" on the MightPulse map/, /“Update Map” on the {MP} map/],
  ["Blacklist: ⭐ special mark (row lights up, on top)", /special mark/, /⭐ marks a player for everyone/],
  ["Transfer: 🧳 Kingdom Transfer list + MightPulse look-up", /🧳 TRANSFER \(officer-x7k2p9\.html#tr/, /tr01:/],
  ["Transfer: name search, pick one of several matches", /several → "N possible — pick one"/, /several show “pick one”/],
  ["Transfer: MightPulse shown first, pasted original kept + CSV difference columns", /MIGHTPULSE FIRST, ORIGINAL KEPT/, /pasted is kept/i],
  ["Transfer: ⬇️ Excel — one table per list, pick extra column + rank by", /⬇️ EXCEL \(Milk's own layout, 2026-11-09\)/, /Excel is a real spreadsheet/],
  ["Transfer: 🔴 red hero gear count", /🔴 RED GEAR \(Milk 2026-11-08/, /🔴 red gear of the top 10/],
  ["Transfer: ☑️ tick rows → same note / slot for all", /☑️ BATCH EDIT \(Sherry 2026-11-08\)/, /tr09:/],
  ["Transfer: ↻ update one player / all shown", /↻ UPDATE \(Sherry 2026-11-08\)/, /tr08:/],
  ["Transfer: only MightPulse values (no status, no own estimates)", /nothing we compute ourselves/, /tr06:/],
  ["Move: hive rules card", /Hive rules & tips/, /mv00:/],
  ["Sparrow: quick tour of this page / the officer page", /quick tour of this page[\s\S]*quick tour of the officer page|quick tour of the officer page[\s\S]*quick tour of this page/, /tourQ:[\s\S]*tourQo:[\s\S]*ob07:/],
];
const STALE = [
  [/other browsers can't install|其他瀏覽器無法安裝/, "iPhone: Chrome can add to the Home Screen too (iOS 16.4+)"],
  [/(has|have|sends?) no (push )?notifications|can(no|')t send notifications/i, "the site does send notifications (⏰ panel)"],
  [/(enter|type) the officer password|輸入幹部密碼/i, "officers log in with Discord"],
  [/officer pages are in English and 中文/, "officer pages have 5 languages"],
];

const fails = [];
const otours = sparrow.slice(sparrow.indexOf("const OTOURS = {"), sparrow.indexOf("\n  };", sparrow.indexOf("const OTOURS = {")));
for (const t of tabs) {
  if (!new RegExp(`\\n    ${t}: \\[`).test(otours)) fails.push(`🐦 officer tab "${t}" has no Little Sparrow tour (OTOURS in js/sparrow.js)`);
  if (!new RegExp(`\\n@${t}\\n|\\n\\[${t}\\] `).test(help)) fails.push(`🤖 officer tab "${t}" has no part in the AI handbook (@${t} / [${t}] in worker/worker.js OFFICER_HELP)`);
}
const keys = new Set([...sparrow.matchAll(/\bk: "(\w+)"/g)].map((m) => m[1]));
for (const k of keys) {
  const n = (sparrow.match(new RegExp(`\\b${k}: "`, "g")) || []).length;
  if (n < 2) fails.push(`🐦 Little Sparrow step "${k}" has no text (needs at least English and 中文)`);
}
for (const [name, a, s] of FEATURES) {
  if (!a.test(ai)) fails.push(`🤖 the AI doesn't explain "${name}" (looked for ${a}) — Little Sparrow does`);
  if (!s.test(sparrow)) fails.push(`🐦 Little Sparrow doesn't explain "${name}" (looked for ${s}) — the AI does`);
}
for (const [re, why] of STALE)
  for (const [f, txt] of [["data/content.js", content], ["scripts/build-ai-context.js", aiBuild], ["worker OFFICER_HELP", help], ["js/sparrow.js", sparrow]]) {
    const m = txt.match(re); if (m) fails.push(`📛 outdated text in ${f}: "${m[0]}" — ${why}`);
  }

/* 🙈 the stats site's name never appears in public files (Sherry 2026-11-10: "never let this word show on public pages") */
for (const f of ["js/app.js", "js/sparrow.js", "data/content.js", "data/terms.js", "css/styles.css", "index.html", ...require("fs").readdirSync("data").filter((x) => /^ai-context.*\.txt$/.test(x)).map((x) => "data/" + x)])
  if (/mightpulse/i.test(require("fs").readFileSync(f, "utf8"))) fails.push(`🙈 "${f}" names the stats site (public file) — use {MP} in js/sparrow.js, or leave the name out`);
/* 🫥 code hidden behind a comment (2026-11-18: three one-line edits had put a "// note" in the middle of a line, so the statements after it never
   ran — an event's reminder times were dropped on save, the Territory panels were not redrawn, a guard was skipped). A "//" comment whose text
   ends like a statement and reads like code fails here: put the comment at the end of the line or on its own line. */
{ const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(d + "/" + e.name) : /\.js$/.test(e.name) ? [d + "/" + e.name] : []);
  for (const f of [...walk("js"), "worker/worker.js", "sw.js"]) fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => {
    const m = /(?<![:"'`/\\])\/\/(?!\/)\s?(.*)$/.exec(l); if (!m) return; const pre = l.slice(0, m.index), c = m[1].trimEnd();
    if ((pre.split("`").length - 1) % 2 || (pre.split('"').length - 1) % 2) return;
    if (c.length > 25 && /;\s*$/.test(c) && /\b(if|for|while) \(|\w\(\);|=>| = /.test(c)) fails.push(`🫥 ${f}:${i + 1} — code after a "//" comment never runs: …${c.slice(-70)}`); }); }
if (fails.length) { console.error("❌ Little Sparrow / AI out of step:\n  " + fails.join("\n  ")); process.exit(1); }
console.log(`✅ Little Sparrow and the AI match (${tabs.length} officer tabs, ${FEATURES.length} features, ${keys.size} tour steps)`);
