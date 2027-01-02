/* NXS officer page — events tab (loaded by officer-x7k2p9.html; registers OFFICER_PAGES.events) */
(function () {
const ROOT = document.getElementById('pg-events');
/* Starting content for the Events tab. Used only until the first save; after that data/events-x7k2p9.json is the source. */
const INGAME_DEFAULTS = {
  "wavebound-voyage": [
    { title: "Voyage Event", text: `⛵️Voyage Event (the ship in Deals — the game gives it a new name every time)

5-day event: send Voyager Teams every 8h for Tidal Treasures, then merge them for the key rewards.

• Teams: 1 free + more with Gems/purchase (teams still out at the end count)

• Merging: 3 Common → Premium / 3 Premium → Exquisite (75%) or Majestic (25%).
*Check rewards before merging. Get what you need first.

• Tips: F2P, use Gems to hit your goal. Light spenders: reach 196, finish at 200. Save Compasses for the end.` },
  ],
  "call-of-sovereign": [
    { title: "Save your Gold & Platinum Keys", text: `🔑 SAVE YOUR GOLD & PLATINUM KEYS!

Have a stockpile of keys for events:

🏆 Call of the Sovereign: Requires 90 Gold Keys (30/day) and 30 Platinum Keys (10/day) over 3 days to maximize rewards.

⭐ Epic Recruitment: If Jabel and your core heroes are developed, start saving Gold Keys. Older-generation Mythic heroes become available to recruit + new generations arrive.

Don't spend keys just because you have them, use them strategically during seasonal events.` },
  ],
  "bear-hunt": [
    { title: "Bear Trap rules — Gen 3", text: `🐻 BEAR TRAP RULES — Gen 3

✨ LEADS:
• Amadeus + Petra + Marlin
• Zoe + Petra + Quinn
• Helga + Petra + Marlin (only if Helga + widget maxed)

✨ JOINERS — 1ST HERO:
•Chenko •Amane •Yeonwoo
•Amadeus •No Hero (do not send Petra)
•Ideal ratio: 10:10:80
📌 Save formations + follow joiner troop limits🚫 No other rallies during Bear` },
    { title: "Troop limits & staggering", text: `❗ Reminder - Bear Trap Troop Limits & Staggering Marches

🔹 All joiners must send exactly 90,000 troops to rallies. Pre-save your marches
🔹 Leaders initiate your rally with maximum troops but when you join other rallies you must also follow the troop limit.

🔹 At the start: Main Rally Leaders send their first rally at their assigned staggered time.
🔹 At 6:30 remaining: All joiners start their own rally using their 3 strongest heroes.

🔪 Incorrect heroes & wrong troop numbers - kick and ask to rejoin` },
    { title: "Launch groups (fill in names)", text: `BT1 - Main Rally Launch Groups

🔹 Team A - Launch at 0:00
…

🔹 Team B - Launch at +0:45
…

Please launch at your assigned time to keep rallies properly staggered. Remember to check your joiners for correct heroes` },
  ],
  "viking-vengeance": [
    { title: "Viking Vengeance (full)", text: `VIKING VENGEANCE

📅 Tue 22:00 UTC
📅 Thu 13:00 UTC

🔹 Empty your city before event starts, even if offline. Post in Alliance Chat when empty.
🔹 Reinforce using Chenko, Amadeus, Yeonwoo or Amane first. Prioritize Infantry & Cavalry.
🔹 Keep your 3 strongest heroes home in Guard Station.
🔹 DO NOT heal during event.
🔹 HQ: choose Wave 10 OR 20 - you can only join one. Send ~68K troops (check label) Howard/Gordon 60:40. Pre-save this march
🔹 Spread troops across multiple members. Prioritize online players` },
    { title: "Viking rules (short)", text: `VIKING RULES

3 best heroes stay home

Reinforce: bear heroes only (Amadeus, Chenko, Yeonwoo, Amane) – max 64,360

Send inf/cav only – archers stay home

Waves 10 & 20 (HQ): max 64.360 – NO archers – pick ONE wave – use Howard/Gordon/Fahd/Quinn

Offline? Reinforce someone first!` },
    { title: "Viking rules (short) – 2", text: `🔹Reinforcements: 4 marches (Amadeus, Chenko, Yeonwoo, Amane). Max 64,360 per march – but don't max out one ally. Split your troops across three different allies to protect more people. Even 50-64,360 each helps.` },
    { title: "Viking rules (short) – 3", text: `🔹HQ Waves 10 & 20: 64,360 per player – fills 15-player garrison exactly. No archers. Pick ONE wave. Use Howard/Gordon/Fahd/Quinn.` },
    { title: "Viking rules (short) – 4", text: `🔹Send inf/cav only. Don't heal until end.

Spread the love, protect the team. Ask if unsure. Good luck!` },
  ],
  "sanctuary-battle": [
    { title: "Rally call (contest day)", text: `Fortress + 2 Sanctuaries in 1.5 Hours
 
Don't miss it, rewards are good.
• No solo attacks
• Rally from home, save your teleporters
• Join with exactly 70,080 troops: 35,040 Inf / 14,016 Cav / 21,024 Arc` },
    { title: "Defence swap (after capture)", text: `@所有人 garrison time – let's do a defence swap, Saul/Gordon 60:20:20 - 42,048/14,016/14,016` },
    { title: "Defence swap – timing", text: `@所有人 you can send your defence right after rally departs, wait for 20 seconds and don't speed up.` },
  ],
  "cesares-fury": [
    { title: "Alliance level fight", text: `🔥CESARES FURY ALLIANCE LEVEL FIGHT

🚶 ONE soldier
☝️ ONE march per level
🚫 Any / No heroes

✅ One hit is enough to qualify for the reward. 0.0% damage still counts. More damage does NOT give a better reward.

❓ Why: This gives everyone in the alliance a chance to participate, gain rewards and tag the Captain before it dies.

❌Anyone breaking the rule will be timed out and sent to farm alliance.` },
  ],
  "eternity-reach": [
    { title: "Eternity's Reach", text: `ETERNITY'S REACH

🔹 Important for Governor Charm rewards
🔹 Skill selection: 1. Right 2. Right 3. Left 4. Left 5. Right
🔹 Start: Send all marches to attack Cesares until Skill 3 unlocks
🔹 Then every 60 sec: Enter regular Copper Vein → Recall + note time → repeat at 60 sec intervals
🔹 Keep Loot Wagon active
🔹 Fractured Veins: Stop everything; send all marches to gather
🔹 Click Skill 5 boost before regular Copper Veins only
🔹 Free teleport to uncrowded veins
🔹 Peak of Eternity: Ignore if crowded` },
  ],
  "all-out": [
    { title: "All-Out rules", text: `📢 NEW ALL-OUT RULES IN EFFECT

1. Tent Attacks: Attacks on NAP member troops in tents are ALLOWED.
2. Gatherers: Attacking NAP troops gathering resources is NOT ALLOWED!!!
3. NAP Cities: No attacks on cities, farms, or academies belonging to the NAP 5 alliances.

Check Alliance Chat or ask an R4 for the NAP member list.

Non-NAP cities: All attacks allowed.` },
    { title: "NAP list", text: `NAP 5

Do NOT attack any of these alliances or their associated farms / academies.

NXS/nxs/nxs
NRD/nBd/Nbd
RED/ReD
ESA/EsA/UNI
IDN/idn

*All Out exception: encampments (tents) can be attacked during event.` },
  ],
  "swordland-showdown": [
    { title: "Swordland map", text: `Swordland Showdown Map!

          ②     ④
③          ⑤         ④
               7
④          ⑥         ③
         ④      ①

① Royal Stables (-50% cooldown) 🐴                        ② Bell Tower (-50% control time)🔔               ③ Sanctum more points) 🏤
④ Abbey (points) ⛪
⑤ Mercenaries (attack Building)💥         ⑥ ReformationHall 🔪 (+15%Damage+Reduction)                        ⑦ Swordshrine (most points) 🌟` },
  ],
  "hero-roulette": [
    { title: "Hero Roulette – Quick Guide", text: `🎡 Hero Roulette – Quick Guide
Every 2 weeks, 3 days. 1 free spin/day.
1 spin = 1 Lucky Chip or 1,500 Gems (10 spins = 13,500).
Milestones at 5/15/35/70/120 spins give +5/+10/+20/+30/+50 shards (115 total).
Each spin ≈ 0.55 Mythic Hero Shards.
👉 Spin exactly 120 per event = ~181 shards. After 120 there are no more milestones, so stop!
Max hero (unlock + 5) = 1,075 shards ≈ 6 events × 120 spins (~954K Gems).
KvK Prep Days 2 & 3 give 8,000 pts per spin – save your Lucky Chips & Gems for then!` },
  ],
  "kvk": [
    { title: "KvK Prep Guide (table)", text: `👑KVK Prep Guide👑
 １   ２　３    ４    ５ 
✅｜🆗｜🚫｜🚫｜✅｜ 🆗｜✅｜🚫｜🚫｜✅｜Gold Dust 🚫｜✅｜✅｜🚫｜🚫｜Hero shard ✅｜🆗｜🚫｜🚫｜✅｜ building 🚫｜🚫｜🚫｜✅｜✅｜ troop 🆗｜✅｜🚫｜🚫｜✅｜ research 🚫｜✅｜✅｜🚫｜🚫｜Wheel 👍｜✅｜👍｜✅｜👍｜Gathering ✅｜👍｜✅｜👍｜✅｜Intel 🚫｜🚫｜✅｜🚫｜✅｜Pets advance ✅｜🚫｜🆗｜✅｜🚫｜Chief Charm 🚫｜🚫｜🚫｜🚫｜✅｜Chief Gear 🚫｜🚫｜🚫｜🆗｜✅｜Widget gear 🚫｜🚫｜🚫｜🆗｜✅｜Mithril 🚫｜🚫｜🚫｜🆗｜✅｜ 🚫｜✅｜🆗｜🚫｜🚫｜Master items 🚫｜🚫｜✅｜🚫｜🚫｜Manuscript 🆗｜✅｜🚫｜🚫｜🆗｜Master speeds

✅ use 
🆗 okay if needed
🚫 don’t use
👍 need to do daily` },
    { title: "Castle / Sanctuary / Buildings", text: `🏰 CASTLE / SANCTUARY / BUILDINGS

🔹CAPTURE: Join the rally with your ATTACK preset: Amadeus/Chenko 50:20:30.

🔹ONCE CAPTURED: Immediately send your DEFENSE preset: Saul/Gordon 60:20:20. (Troop limit as specified eg. 68k)

❗ Watch your defense march. At ~5 sec before arrival, recall your ATTACK march. Your defense march will arrive and replace it.

❗ Don't recall too early! Keep the garrison strong during the swap.

Summary: Capture → Send Defense → Recall Attack → Defend` },
  ],
  "alliance-championship": [
    { title: "Alliance Championship", text: `🏆 ALLIANCE CHAMPIONSHIP

Please register in the Middle Lane, leadership will sort you later.

Before registering:
🔹 Use your strongest heroes
🔹 Formation: 50% Infantry, 20% Cavalry, 30% Archers
🔹 Activate Marshal / Field Commander & Pet Buffs before registering.

🔄 You can refresh your registration anytime to update heroes, formation, and buffs. Especially if you have upgraded your heroes or troops.` },
    { title: "Starts tomorrow", text: `🏆 ALLIANCE CHAMPIONSHIP — STARTS TOMORROW

Registration opens tomorrow. Please register in the Middle Lane — leadership will sort you later. Do not move yourself; R5 handles all lane deployment.

Before registering:
🔹 Use your strongest heroes
🔹 Formation: 50% Infantry, 20% Cavalry, 30% Archers
🔹 Activate King Appointments & Pet Buffs

🔄 You can refresh your registration anytime to update heroes, formation, and buffs — especially if you've upgraded your heroes or troops.` },
    { title: "Buffs / update after Bear", text: `If you haven't used your buffs yet:

You can still activate them before the bear trap – especially if you're using attack and lethality buffs for the bear.

After the bear trap:

Please update your troops in the Alliance Championship – especially those who upgraded their TG tier today. Refresh your registration to reflect any changes in heroes, formation, or buffs.` },
  ],
  "alliance-mobilization": [
    { title: "Alliance Mobilization", text: `🔥 ALLIANCE MOBILIZATION IS HERE! 🔥

🏆 Push for TOP 3 to secure our statue and position!

🚨 DO NOT select missions using KvK Prep items: Speedups, Hero/General Shards, Governor/Hero Gear mats, True Gold or Pet items.

✅ Best picks: 120K Training, Terror Rallies (joining counts, save stamina), 30M Gathering, Beast missions (gold tier) pair with Intel.

⚠️ Training/Gathering: have them nearly finished before selecting. Use pet buffs & King perks.

Choose wisely and maximize every attempt!` },
  ],
  "mystic-trial": [
    { title: "Mystic Trial troop ratio", text: `🏯MYSTIC TRIAL (Command Center) troop ratio

Set the following percentage of Infantry/ Cavalry/ Archers to achieve the best results:

🎪Coliseum - 50/20/30
or 60/15/25
💎Crystal Cave - 50/15/35
🌳Forest of Life - 50/20/30
📖Knowledge Nexus - 50/10/40
🏰Molten Fort - 60/15/25
🗼Radiant Spire - 60/20/20` },
  ],
  "alliance-rules": [
    { title: "Core rules", text: `✨CORE RULES✨

1. Stay active & communicate if you will be away.
2. Donate regularly to alliance tech; recommended tech marked by green 👍
3. Do not violate the Non-Aggression Pact with the Top 6 alliances. If attacked by a NAP member, report to R4/R5. Do not counterattack.
4. Follow all event rules, check alliance chat, PMs, and discord for more information.
5. NO SOLO attacking Sanctuary or Fortress. You may only join rallies.
6. Keep World Chat respectful, avoid drama that could harm the alliance` },
  ],
};
// events with no schedule on the site yet
const EXTRA_EVENTS = [
  { id: "bear-hunt", emoji: "🐻", en: "Bear Hunt", zh: "狩獵巨熊", start: "2026-10-07", every: 2, days: 1, guide: "bear-hunt",
    note: "13:00 & 22:00 UTC, 30 min each", noteZh: "UTC 13:00 和 22:00，各 30 分鐘",
    todo: [] },
  { id: "alliance-championship", emoji: "🏆", en: "Alliance Championship", zh: "聯盟爭霸賽", start: "2026-09-28", every: 7, days: 5, guide: "",   // Mon–Tue registration, Wed–Fri five 12-hour rounds, rewards Fri 12:00 UTC (in-game schedule 2026-12-02; Project doc claude/alliance-championship-schedule-2026-12-02.md)
    note: "Weekly · Mon–Tue registration · Wed–Fri 5 rounds (battles 11:00 & 23:00 UTC) · rewards Fri 12:00 UTC", noteZh: "每週一次 · 週一、二報名 · 週三到週五共 5 輪（UTC 11:00、23:00 開打）· 週五 UTC 12:00 發獎勵",
    todo: [{ due: -1, post: 1, en: "Remind everyone: register in the Middle Lane, strongest heroes, 50/20/30, buffs on.", zh: "提醒大家報名中路、用最強英雄、50/20/30、開好增益。" },
      { due: 1, at: "22:30", en: "Troop updates close at 23:00 UTC: remind everyone to update their Alliance Championship troops (heroes, formation, buffs).", zh: "23:00 UTC 截止更新部隊：提醒大家更新聯盟爭霸賽的部隊（英雄、陣型、增益）。" },
      { due: 2, en: "Lanes can be changed from today (leader and R4+): Round 1 battle at 11:00 UTC, Round 2 at 23:00 UTC. Check the opponent and adjust the lanes before each battle.", zh: "今天起可以調整分路（盟主和 R4 以上）：第 1 輪 UTC 11:00 開打，第 2 輪 UTC 23:00。每輪開打前看對手、調整分路。" }, { due: 3, en: "Round 3 battle at 11:00 UTC, Round 4 at 23:00 UTC. Check the opponent and adjust the lanes before each battle.", zh: "第 3 輪 UTC 11:00 開打，第 4 輪 UTC 23:00。每輪開打前看對手、調整分路。" }, { due: 4, en: "Round 5 battle at 11:00 UTC: last lane change before it. Alliance rewards go out at 12:00 UTC, only to members still in the alliance.", zh: "第 5 輪 UTC 11:00 開打，之前是最後一次調整分路。UTC 12:00 發聯盟獎勵，只發給當時還在聯盟裡的成員。" }] },
  { id: "alliance-mobilization", emoji: "🔥", en: "Alliance Mobilization", zh: "聯盟總動員", start: "2026-09-28", every: 28, days: 7, guide: "",
    note: "Follows the 4-week cycle (after KvK / after Strongest Governor; Alliance Brawl can replace one) — check the start date", noteZh: "跟著 4 週循環（KvK 後／最強領主後；聯盟爭鬥可能取代其中一場）— 請確認開始日",
    todo: [{ due: 0, post: 1, en: "Post the mission rules (no KvK Prep items; best picks).", zh: "公告任務規則（不要選用到 KvK 準備道具的任務、推薦的任務）。" }] },
  { id: "mystic-trial", emoji: "🔮", en: "Mystic Trial", zh: "秘境試煉", start: "", every: 0, days: 0, guide: "mystic-trial" },
  { id: "alliance-rules", emoji: "📜", en: "Alliance rules", zh: "聯盟規則", start: "", every: 0, days: 0, guide: "" },
];

/* Event list for the week. Saved in data/events-x7k2p9.json (editable on this page); before the first save it starts from EVENT_SCHEDULES in js/app.js.
   Weeks run Monday–Sunday in UTC (game reset = 00:00 UTC). On Sunday the page opens on next week. */
const T = { ko: {"calMore": "➕ 모든 이벤트 보기 (+{n})", "calLess": "➖ 앞으로 4주만", "cgFight": "전투", "cgAlly": "연맹", "cgPts": "주간 점수", "cgRest": "기타", "cgGame": "게임에만", "setT": "⚙️ 설정: 우리 이벤트 시간, 부대 제한, 게임 달력, Claude용 내보내기", "otherEv": "기타 이벤트 ({n})", "igN": "📖 게임 내 가이드 ({n})", "spanLbl": "며칠 연속", "acClose": "신청 마감", "anFmtTL": "📅 날짜별 일정표 (UTC)", "anFmtList": "• 이벤트당 한 줄", "anToday": "오늘", "acR": "{n}라운드: 분로 조정 시작", "acB": "{n}라운드 전투 시작 (분로 조정 불가)", "acNow": "{n}라운드 분로 조정 중", "tlLeft": "{t} 남음", "acRw": "연맹 보상 지급 (연맹에 남아 있는 멤버만)", "tlTitle": "🕐 하루 일정표 (UTC)", "tlToday": "오늘", "tlTomorrow": "내일", "tlNow": "지금 {t} UTC", "tlOn": "이날 진행 중", "tlEnds": "{d}까지", "tlIn": "{t} 후", "tlDone": "지남", "tlNone": "이날은 정해진 시간이 있는 일정이 없습니다.", "tlNote": "시간은 ⏰ 우리 이벤트 시간과 🔔 알림에서, 날짜는 우리 목록과 게임 달력에서 가져옵니다. 게임의 하루는 00:00 UTC에 시작합니다.", "gcNext": "다음 {d}", "gcTitle": "🎮 게임 달력과 우리 목록 비교", "gcBoth": "✅ 양쪽 모두 ({n})", "gcNew": "🆕 게임에는 있고 우리 목록에는 없음 ({n})", "gcOurs": "📌 우리 목록에만 있고 게임 달력에 나온 적 없음 ({n})", "gcNote": "게임 달력은 하루에 한 번 읽습니다. 게임에만 있는 이벤트는 달력에 🎮로만 표시됩니다. + 새 이벤트로 목록에 추가해야 우리 시간과 개요가 생깁니다.", "gcLast": "최근 {d}", "opTrain": "병사 훈련 버전", "calGame": "🎮 게임 달력의 날짜 · 마지막으로 읽은 시간 {t} UTC", "anOne": "📣 게임 공지", "etPerDay": "전투일: @ 기준", "title": "NXS 이벤트", "sub": "이번 주 이벤트와 간부가 일정을 잡아야 할 일.", "home": "홈", "thisWeek": "이번 주", "nextWeek": "다음 주", "todoTitle": "📋 이벤트 개요", "weekTitle": "📅 이벤트", "late": "기한 지남", "calNote": "옆으로 스크롤하세요. 채워진 칸 = 진행 중 · 막대를 탭하면 아래 개요로 이동합니다.", "today": "오늘", "todoNote": "간부 할 일과 체크는 🗂️ 내 작업 공간에 있습니다.", "note": "날짜는 사이트의 이벤트 일정 기준입니다. 게임 날짜는 00:00 UTC에 시작합니다. 게임 내 캘린더와 다르면 게임이 맞습니다.", "noTodo": "이번 주에는 이벤트가 없습니다.", "none": "—", "day": "{n}/{t}일차", "starts": "시작", "ends": "마지막 날", "noData": "사이트에서 이벤트 일정을 읽을 수 없습니다.", "toPost": "📢 공지 작성", "toRanking": "📊 랭킹 열기", "toGuide": "📖 가이드", "week": "{a} – {b}", "wd": ["월", "화", "수", "목", "금", "토", "일"], "runs": "{a} – {b} ({n}일)", "mgrTitle": "📋 이벤트 & 게임 내 가이드", "addEv": "+ 새 이벤트", "mgrNote": "이벤트를 탭하면 게임 내 가이드를 볼 수 있습니다. 상자 하나가 채팅 메시지 하나입니다(게임에서 메시지 길이를 제한함) — 하나씩 복사해서 보내세요. 메시지 옆 ✏️는 그 메시지만 수정하고, 아래쪽 ✏️ 수정은 이벤트 전체(날짜, 할 일, 메시지 추가·삭제)를 변경합니다. 변경 사항은 모든 간부를 위해 사이트에 저장됩니다.", "sched": "{s}부터 {e}일마다 · {d}일간", "noSched": "고정 일정 없음", "every1": "매일", "edit": "✏️ 수정", "copy": "📋 복사", "copied": "복사됨 ✅", "noIg": "아직 게임 내 가이드가 없습니다.", "chars": "자", "newEv": "새 이벤트", "editEv": "이벤트 수정", "fEmoji": "이모지", "fName": "이름", "fFixed": "고정 일정으로 반복", "fStart": "첫날 (UTC)", "fEvery": "반복 주기 (…일마다)", "fDays": "기간 (…일)", "fNote": "메모", "fNoteSm": "(예: 시간 — 목록에 표시됨)", "fGuide": "사이트 가이드", "noGuide": "— 없음 —", "fTodo": "간부 할 일", "addTodo": "+ 할 일", "editTodo": "항목 수정", "etDay": "{n}일차", "etBearNext": "다음 곰 사냥일 UTC", "etDayLbl": "전투일", "etBearMoved": "🐻 자이언트 베어 사냥은 이제 {d}부터 {e}일마다 진행됩니다.", "etTitle": "⏰ 우리 이벤트 시간 (UTC)", "etNote": "우리 이벤트 시간(UTC)과 전투일 — 홈 화면과 모두의 ⏰ 알림에 쓰여요. 여러 시간: 13:00, 22:00. 다른 날: @일차를 붙이기, 예: 22:00@1, 13:00@3. 게임에서 곰 사냥 날이 바뀌면 다음 곰 사냥일을 바꾸세요. 연맹 표시: 시간 뒤에 연맹 이름, 예: 13:00@1 NXS, 22:00@1 nxs.", "etBad": "시간을 확인하세요 — HH:MM 형식으로 입력하세요. 예: 13:00, 22:30.", "etSaved": "저장됨 ✅ 몇 분 안에 사이트와 ⏰ 알림에 새 시간이 적용됩니다(알림은 사용자가 사이트를 열 때 갱신됩니다).", "limTitle": "⚙️ 가이드의 부대 제한", "limNote": "가이드에서 이 숫자가 나오는 모든 곳(12개 언어 전체)과 AI 도우미에 사용됩니다. 게임이나 연맹에서 제한이 바뀌면 여기서 변경하세요.", "limBear": "자이언트 베어 사냥 — 집결 참여 (정확히)", "limRally": "기타 집결 / 바이킹의 약탈 본부 — 1인당 최대", "limSave": "💾 저장", "limSaving": "저장 중…", "limSaved": "저장됨 ✅ 몇 분 안에 사이트에 새 숫자가 표시됩니다.", "limBad": "두 숫자를 모두 입력하세요.", "limNoKey": "저장하려면 간부 GitHub 키가 필요합니다(공지 탭에서 설정).", "limErr": "저장하지 못했습니다 — 다시 시도하세요.", "msTitle": "왕국 #2189 주요 일정", "msNext": "다음", "msIn": "{n}일 후", "dueLbl": "시작 전(−) / 후 일수 (여러 날: 0, 2)", "untilLbl": "그날만, UTC 몇 시까지 (선택)", "untilShow": "{h} UTC까지", "atLbl": "정확한 알림 시각 UTC (선택, 예: 22:30)", "atShow": "🔔 {t} UTC", "tdTxt": "할 일", "tdPost": "공지 버튼", "tdRank": "랭킹 버튼", "fIngame": "게임 내 가이드", "fIngameSm": "(상자 하나 = 채팅 메시지 하나. 게임에서 메시지 길이를 제한하므로 긴 가이드는 여러 상자로 나누세요)", "addIg": "+ 메시지", "igTitle": "제목", "igText": "내용", "del": "이벤트 삭제", "cancel": "취소", "save": "💾 저장", "needName": "이름을 입력하세요.", "needSched": "첫날(YYYY-MM-DD), 반복 주기, 기간을 입력하세요.", "confirmDel": "모든 사람에게서 이 이벤트를 삭제할까요?", "saving": "저장 중…", "saved": "저장됨 ✅ 다른 간부는 새로고침 후(약 1분) 볼 수 있습니다.", "errAuth": "저장된 GitHub 키가 더 이상 작동하지 않습니다. Sherry에게 공지 탭에서 설정을 다시 해 달라고 요청하세요.", "errBusy": "그동안 다른 사람이 이벤트를 변경했습니다. 페이지를 새로고침하고 다시 시도하세요.", "errNet": "GitHub에 연결할 수 없습니다. 다시 시도하세요.", "noKey": "저장하려면 GitHub 키가 필요합니다(공지 탭에서 설정).", "remove": "✕", "etDayAll": "매일 전투"},
 ar: {"calMore": "➕ عرض كل الفعاليات (+{n})", "calLess": "➖ الأسابيع الأربعة القادمة فقط", "cgFight": "المعارك", "cgAlly": "التحالف", "cgPts": "نقاط أسبوعية", "cgRest": "أخرى", "cgGame": "في اللعبة فقط", "setT": "⚙️ الإعدادات: أوقات فعالياتنا، حدود القوات، تقويم اللعبة، تصدير لـ Claude", "otherEv": "فعاليات أخرى ({n})", "igN": "📖 أدلة اللعبة ({n})", "spanLbl": "أيام متتالية", "acClose": "إغلاق التسجيل", "anFmtTL": "📅 جدول يومي (بتوقيت UTC)", "anFmtList": "• سطر لكل فعالية", "anToday": "اليوم", "acR": "الجولة {n}: يبدأ تعديل المسارات", "acB": "الجولة {n}: تبدأ المعركة (لا تعديل للمسارات)", "acNow": "الجولة {n}: تعديل المسارات جارٍ", "tlLeft": "متبقٍ {t}", "acRw": "مكافآت التحالف (للأعضاء الباقين في التحالف فقط)", "tlTitle": "🕐 جدول اليوم (UTC)", "tlToday": "اليوم", "tlTomorrow": "غدًا", "tlNow": "الآن {t} UTC", "tlOn": "جارية في هذا اليوم", "tlEnds": "حتى {d}", "tlIn": "بعد {t}", "tlDone": "انتهى", "tlNone": "لا شيء بوقت محدد في هذا اليوم.", "tlNote": "الأوقات من ⏰ أوقات فعالياتنا ومن 🔔 التذكيرات؛ والتواريخ من قائمتنا ومن تقويم اللعبة. يبدأ يوم اللعبة عند 00:00 UTC.", "gcNext": "المرة القادمة {d}", "gcTitle": "🎮 تقويم اللعبة مقابل قائمتنا", "gcBoth": "✅ في الاثنين ({n})", "gcNew": "🆕 في اللعبة وليست في قائمتنا ({n})", "gcOurs": "📌 في قائمتنا ولم تظهر في تقويم اللعبة ({n})", "gcNote": "يُقرأ تقويم اللعبة مرة في اليوم. الحدث الموجود في اللعبة وليس في قائمتنا يظهر في الشريط بعلامة 🎮 فقط؛ أضفه بزر + حدث جديد ليحصل على أوقاتنا ونظرة عامة.", "gcLast": "آخر مرة {d}", "opTrain": "نسخة تدريب الجنود", "calGame": "🎮 التواريخ من تقويم اللعبة · آخر قراءة {t} UTC", "anOne": "📣 إعلان اللعبة", "etPerDay": "يوم المعركة: حسب @", "title": "فعاليات NXS", "sub": "فعاليات هذا الأسبوع، وما يجب على المسؤولين جدولته.", "home": "الرئيسية", "thisWeek": "هذا الأسبوع", "nextWeek": "الأسبوع القادم", "todoTitle": "📋 نظرة عامة على الفعاليات", "weekTitle": "📅 الفعاليات", "late": "متأخر", "calNote": "مرّر أفقيًا. المظلل = جارٍ الآن · اضغط على شريط للانتقال إلى النظرة العامة بالأسفل.", "today": "اليوم", "todoNote": "مهام المسؤولين وعلامات الإنجاز في 🗂️ مساحة عملي.", "note": "التواريخ مأخوذة من جدول الفعاليات في الموقع. يبدأ يوم اللعبة عند 00:00 UTC. إذا اختلف تقويم اللعبة، فاللعبة هي الصحيحة.", "noTodo": "لا توجد فعاليات هذا الأسبوع.", "none": "—", "day": "اليوم {n}/{t}", "starts": "يبدأ", "ends": "اليوم الأخير", "noData": "تعذّرت قراءة جدول الفعاليات من الموقع.", "toPost": "📢 كتابة إعلان", "toRanking": "📊 فتح التصنيف", "toGuide": "📖 الدليل", "week": "{a} – {b}", "wd": ["اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت", "أحد"], "runs": "{a} – {b} ({n} أيام)", "mgrTitle": "📋 الفعاليات وأدلة اللعبة", "addEv": "+ فعالية جديدة", "mgrNote": "اضغط على فعالية لرؤية دليلها داخل اللعبة. كل مربع = رسالة دردشة واحدة (اللعبة تحدّ طول الرسالة) — انسخها وأرسلها واحدة تلو الأخرى. ✏️ بجانب الرسالة يعدّل تلك الرسالة فقط؛ و✏️ تعديل في الأسفل يغيّر الفعالية كلها (التواريخ، المهام، إضافة أو حذف رسائل). تُحفظ التغييرات في الموقع لجميع المسؤولين.", "sched": "كل {e} أيام بدءًا من {s} · {d} يوم/أيام", "noSched": "بلا جدول ثابت", "every1": "كل يوم", "edit": "✏️ تعديل", "copy": "📋 نسخ", "copied": "تم النسخ ✅", "noIg": "لا يوجد دليل داخل اللعبة بعد.", "chars": "حرف", "newEv": "فعالية جديدة", "editEv": "تعديل الفعالية", "fEmoji": "إيموجي", "fName": "الاسم", "fFixed": "تتكرر بجدول ثابت", "fStart": "اليوم الأول (UTC)", "fEvery": "تتكرر كل … أيام", "fDays": "تستمر … أيام", "fNote": "ملاحظة", "fNoteSm": "(مثل الأوقات — تظهر في القائمة)", "fGuide": "الدليل في الموقع", "noGuide": "— لا يوجد —", "fTodo": "مهام المسؤولين", "addTodo": "+ مهمة", "editTodo": "تعديل المهام", "etDay": "اليوم {n}", "etBearNext": "يوم الدب التالي UTC", "etDayLbl": "يوم المعركة", "etBearMoved": "🐻 صيد الدببة الآن كل {e} أيام بدءًا من {d}.", "etTitle": "⏰ أوقات فعالياتنا (UTC)", "etNote": "أوقات فعالياتنا (UTC) ويوم المعركة — تُستخدم في الصفحة الرئيسية وفي ⏰ تذكيرات الجميع. عدة أوقات: 13:00, 22:00. أيام مختلفة: أضف @اليوم، مثل 22:00@1, 13:00@3. نقلت اللعبة صيد الدببة؟ غيّر يوم الدب التالي. التحالف: اكتبه بعد الوقت، مثل 13:00@1 NXS, 22:00@1 nxs.", "etBad": "تحقق من الأوقات — استخدم HH:MM، مثل 13:00, 22:30.", "etSaved": "تم الحفظ ✅ سيستخدم الموقع وتذكيرات ⏰ الأوقات الجديدة خلال دقائق (تتحدث التذكيرات عندما يفتح الأعضاء الموقع).", "limTitle": "⚙️ حدود القوات في الأدلة", "limNote": "تُستخدم في كل مكان تذكر فيه الأدلة هذه الأرقام (كل اللغات الـ 12) ومن قِبل المساعد الذكي. غيّرها هنا عندما تغيّر اللعبة أو التحالف الحد.", "limBear": "صيد الدببة — الانضمام إلى حشد (بالضبط)", "limRally": "الحشود الأخرى / مقر الفايكنغ — الحد الأقصى لكل عضو", "limSave": "💾 حفظ", "limSaving": "جارٍ الحفظ…", "limSaved": "تم الحفظ ✅ سيعرض الموقع الأرقام الجديدة خلال دقائق.", "limBad": "أدخل الرقمين.", "limNoKey": "الحفظ يتطلب مفتاح GitHub للمسؤولين (يُضبط في تبويب النشر).", "limErr": "تعذّر الحفظ — حاول مرة أخرى.", "msTitle": "إنجازات المملكة #2189", "msNext": "التالي", "msIn": "بعد {n} أيام", "dueLbl": "أيام قبل (−) / بعد البداية (عدة أيام: 0, 2)", "untilLbl": "ذلك اليوم فقط، حتى ساعة UTC (اختياري)", "untilShow": "حتى {h} UTC", "atLbl": "وقت التذكير بالضبط UTC (اختياري، مثل 22:30)", "atShow": "🔔 {t} UTC", "tdTxt": "ما يجب فعله", "tdPost": "زر الإعلان", "tdRank": "زر التصنيف", "fIngame": "أدلة داخل اللعبة", "fIngameSm": "(مربع واحد = رسالة دردشة واحدة؛ اللعبة تحدّ طول الرسالة، لذا قسّم الأدلة الطويلة على عدة مربعات)", "addIg": "+ رسالة", "igTitle": "العنوان", "igText": "النص", "del": "حذف الفعالية", "cancel": "إلغاء", "save": "💾 حفظ", "needName": "يرجى إدخال اسم.", "needSched": "يرجى ملء اليوم الأول (YYYY-MM-DD) والتكرار والمدة.", "confirmDel": "حذف هذه الفعالية للجميع؟", "saving": "جارٍ الحفظ…", "saved": "تم الحفظ ✅ يراها المسؤولون الآخرون بعد التحديث (حوالي دقيقة).", "errAuth": "مفتاح GitHub المحفوظ لم يعد يعمل. اطلب من Sherry إعادة الإعداد في تبويب النشر.", "errBusy": "قام شخص آخر بتغيير الفعاليات في هذه الأثناء. حدّث الصفحة وحاول مرة أخرى.", "errNet": "تعذّر الوصول إلى GitHub. حاول مرة أخرى.", "noKey": "الحفظ يتطلب مفتاح GitHub (يُضبط في تبويب النشر).", "remove": "✕", "etDayAll": "كل يوم معركة"},
 pt: {"calMore": "➕ Mostrar todos (+{n})", "calLess": "➖ Só as próximas 4 semanas", "cgFight": "Batalhas", "cgAlly": "Aliança", "cgPts": "Pontos semanais", "cgRest": "Outros", "cgGame": "Só no jogo", "setT": "⚙️ Configurações: nossos horários, limites de tropas, calendário do jogo, exportar para o Claude", "otherEv": "Outros eventos ({n})", "igN": "📖 Guias para o jogo ({n})", "spanLbl": "Dias seguidos", "acClose": "fim das inscrições", "anFmtTL": "📅 Dia a dia (horários UTC)", "anFmtList": "• Uma linha por evento", "anToday": "Hoje", "acR": "rodada {n}: ajustes de rotas abertos", "acB": "rodada {n}: começa a batalha (rotas travadas)", "acNow": "rodada {n}: ajuste de rotas em andamento", "tlLeft": "faltam {t}", "acRw": "recompensas da aliança (só para quem ainda está na aliança)", "tlTitle": "🕐 Linha do tempo do dia (UTC)", "tlToday": "Hoje", "tlTomorrow": "Amanhã", "tlNow": "agora {t} UTC", "tlOn": "Em andamento neste dia", "tlEnds": "até {d}", "tlIn": "em {t}", "tlDone": "passou", "tlNone": "Nada com horário marcado neste dia.", "tlNote": "Os horários vêm de ⏰ Nossos horários de eventos e dos 🔔 lembretes; as datas, da nossa lista e do calendário do jogo. O dia do jogo começa às 00:00 UTC.", "gcNext": "próxima {d}", "gcTitle": "🎮 Calendário do jogo × nossa lista", "gcBoth": "✅ Nos dois ({n})", "gcNew": "🆕 No jogo, fora da nossa lista ({n})", "gcOurs": "📌 Na nossa lista, nunca no calendário do jogo ({n})", "gcNote": "O calendário do jogo é lido uma vez por dia. Um evento do jogo que não está na nossa lista aparece na faixa só com 🎮; adicione com + Novo evento para ter nossos horários e a visão geral.", "gcLast": "última vez {d}", "opTrain": "versão de treinar tropas", "calGame": "🎮 Datas do calendário do jogo · última leitura {t} UTC", "anOne": "📣 Aviso no jogo", "etPerDay": "Dia da batalha: pelo @", "title": "Eventos NXS", "sub": "Os eventos desta semana e o que os oficiais precisam organizar.", "home": "Início", "thisWeek": "Esta semana", "nextWeek": "Próxima semana", "todoTitle": "📋 Visão geral dos eventos", "weekTitle": "📅 Eventos", "late": "atrasada", "calNote": "Role para o lado. Preenchido = acontecendo agora · toque numa barra para ir à visão geral abaixo.", "today": "hoje", "todoNote": "As tarefas dos oficiais e as marcações ficam em 🗂️ Meu espaço.", "note": "As datas vêm da agenda de eventos do site. O dia do jogo começa às 00:00 UTC. Se o calendário do jogo for diferente, vale o do jogo.", "noTodo": "Nenhum evento esta semana.", "none": "—", "day": "Dia {n}/{t}", "starts": "começa", "ends": "último dia", "noData": "Não foi possível ler a agenda de eventos do site.", "toPost": "📢 Escrever anúncio", "toRanking": "📊 Abrir Ranking", "toGuide": "📖 Guia", "week": "{a} – {b}", "wd": ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"], "runs": "{a} – {b} ({n} dias)", "mgrTitle": "📋 Eventos e guias para o jogo", "addEv": "+ Novo evento", "mgrNote": "Toque num evento para ver o guia dele para o jogo. Cada caixa é uma mensagem do chat (o jogo limita o tamanho das mensagens) — copie e envie uma por uma. O ✏️ ao lado de uma mensagem edita só aquela mensagem; ✏️ Editar no final muda o evento inteiro (datas, tarefas, adicionar ou remover mensagens). As mudanças ficam salvas no site para todos os oficiais.", "sched": "a cada {e} dias desde {s} · {d} dia(s)", "noSched": "sem agenda fixa", "every1": "todos os dias", "edit": "✏️ Editar", "copy": "📋 Copiar", "copied": "Copiado ✅", "noIg": "Ainda não há guia para o jogo.", "chars": "caracteres", "newEv": "Novo evento", "editEv": "Editar evento", "fEmoji": "Emoji", "fName": "Nome", "fFixed": "Repete numa agenda fixa", "fStart": "Primeiro dia (UTC)", "fEvery": "Repete a cada … dias", "fDays": "Dura … dias", "fNote": "Observação", "fNoteSm": "(ex.: horários — aparece na lista)", "fGuide": "Guia no site", "noGuide": "— nenhum —", "fTodo": "Tarefas dos oficiais", "addTodo": "+ Tarefa", "editTodo": "Editar tarefas", "etDay": "Dia {n}", "etBearNext": "Próximo dia do Urso UTC", "etDayLbl": "Dia da batalha", "etBearMoved": "🐻 A Caça ao Urso agora acontece a cada {e} dias a partir de {d}.", "etTitle": "⏰ Nossos horários de eventos (UTC)", "etNote": "Nossos horários (UTC) e o dia da batalha — usados na página inicial e nos ⏰ lembretes de todos. Vários horários: 13:00, 22:00. Dias diferentes: some @dia, ex. 22:00@1, 13:00@3. O jogo mudou a Caça ao Urso? Mude o Próximo dia do Urso. Aliança: escreva depois do horário, ex.: 13:00@1 NXS, 22:00@1 nxs.", "etBad": "Confira os horários — use HH:MM, ex.: 13:00, 22:30.", "etSaved": "Salvo ✅ O site e os ⏰ lembretes usam os novos horários em poucos minutos (os lembretes se atualizam quando a pessoa abre o site).", "limTitle": "⚙️ Limites de tropas nos guias", "limNote": "Usado em todos os lugares dos guias que mostram esses números (nos 12 idiomas) e pelo assistente de IA. Mude aqui quando o jogo ou a aliança mudar o limite.", "limBear": "Caça ao Urso — entrar num rally (exatamente)", "limRally": "Outros rallies / QG Viking — máximo por membro", "limSave": "💾 Salvar", "limSaving": "Salvando…", "limSaved": "Salvo ✅ O site mostra os novos números em poucos minutos.", "limBad": "Preencha os dois números.", "limNoKey": "Para salvar é preciso a chave do GitHub dos oficiais (configurada na aba Post).", "limErr": "Não foi possível salvar — tente de novo.", "msTitle": "Marcos do Reino #2189", "msNext": "próximo", "msIn": "em {n} dias", "dueLbl": "Dias antes (−) / depois do início (vários: 0, 2)", "untilLbl": "Só nesse dia, até a hora UTC (opcional)", "untilShow": "até {h} UTC", "atLbl": "Lembrete na hora exata UTC (opcional, ex. 22:30)", "atShow": "🔔 {t} UTC", "tdTxt": "O que fazer", "tdPost": "Botão de anúncio", "tdRank": "Botão de Ranking", "fIngame": "Guias para o jogo", "fIngameSm": "(uma caixa = uma mensagem do chat; o jogo limita o tamanho das mensagens, então divida guias longos em várias caixas)", "addIg": "+ Mensagem", "igTitle": "Título", "igText": "Texto", "del": "Excluir evento", "cancel": "Cancelar", "save": "💾 Salvar", "needName": "Digite um nome.", "needSched": "Preencha o primeiro dia (AAAA-MM-DD), a repetição e a duração.", "confirmDel": "Excluir este evento para todos?", "saving": "Salvando…", "saved": "Salvo ✅ Os outros oficiais veem depois de atualizar a página (cerca de 1 minuto).", "errAuth": "A chave do GitHub salva não funciona mais. Peça à Sherry para refazer a configuração na aba Post.", "errBusy": "Outra pessoa mudou os eventos ao mesmo tempo. Atualize a página e tente de novo.", "errNet": "Não foi possível conectar ao GitHub. Tente de novo.", "noKey": "Para salvar é preciso a chave do GitHub (configurada na aba Post).", "remove": "✕", "etDayAll": "Batalha todos os dias"},

  en: {
    title: "NXS Events", sub: "Events this week, and what officers need to schedule.", home: "Home",
    acClose: "sign-up closes", acR: "round {n}: lane changes open", acB: "round {n}: battle starts (lanes locked)", acNow: "round {n}: lanes can be changed now", tlLeft: "{t} left", acRw: "alliance rewards (members still in the alliance)", anFmtTL: "📅 Day by day (UTC times)", anFmtList: "• One line per event", anToday: "Today", tlTitle: "🕐 Day timeline (UTC)", tlToday: "Today", tlTomorrow: "Tomorrow", tlNow: "now {t} UTC", tlOn: "Running this day", tlEnds: "until {d}", tlIn: "in {t}", tlDone: "done", tlNone: "Nothing with a set time on this day.", tlNote: "Times come from ⏰ Our event times and the 🔔 reminders; dates from our list and the game calendar. A game day starts at 00:00 UTC.", gcTitle: "🎮 Game calendar vs our list", gcBoth: "✅ On both ({n})", gcNew: "🆕 In the game, not on our list ({n})", gcOurs: "📌 On our list, never in the game calendar ({n})", gcNote: "The game calendar is read once a day. An event in the game but not on our list shows on the strip with 🎮 only; add it with + New event to give it our times and an overview.", gcNext: "next {d}", gcLast: "last run {d}", opTrain: "Train Troops version", calGame: "🎮 Dates from the game calendar · last read {t} UTC", thisWeek: "This week", nextWeek: "Next week", todoTitle: "📋 Event overview", weekTitle: "📅 Events", late: "overdue", calNote: "Scroll sideways. Filled = running now · tap a bar to jump to its overview below.", today: "today",
    todoNote: "Officer to-dos and ticks are in 🗂️ My workspace.",
    note: "Dates come from the event schedule on the site. Game days start at 00:00 UTC. If the in-game calendar differs, the game is right.",
    noTodo: "No events this week.", none: "—", day: "Day {n}/{t}", starts: "starts", ends: "last day",
    noData: "Could not read the event schedule from the site.",
    toPost: "📢 Write announcement", toRanking: "📊 Open Ranking", toGuide: "📖 Guide",
    week: "{a} – {b}", wd: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    runs: "{a} – {b} ({n} days)",
    mgrTitle: "📋 Events & in-game guides", addEv: "+ New event",
    mgrNote: "Tap an event to see its in-game guide. Each box is one chat message (the game limits message length) — copy and send them one by one. ✏️ next to a message edits just that message; ✏️ Edit at the bottom changes the whole event (dates, action items, add or remove messages). Changes are saved on the site for all officers.",
    sched: "every {e} days from {s} · {d} day(s)", noSched: "no fixed schedule", every1: "every day",
    edit: "✏️ Edit", copy: "📋 Copy", copied: "Copied ✅", noIg: "No in-game guide yet.", chars: "characters",
    newEv: "New event", editEv: "Edit event",
    fEmoji: "Emoji", fName: "Name", fFixed: "Repeats on a fixed schedule",
    fStart: "First day (UTC)", fEvery: "Repeats every … days", fDays: "Lasts … days",
    fNote: "Note", fNoteSm: "(e.g. times — shown in the list)", fGuide: "Guide on the site", noGuide: "— none —",
    fTodo: "Action items for officers", addTodo: "+ Action item", editTodo: "Edit items",
    etDay: "Day {n}",
    anOne: "📣 Game post", anGuides: "📋 In-game guides of the ticked events — open one and add the parts you want to the draft:", anAdd: "＋ Add the ticked messages to the draft", anMsg: "Message {n}", anTitle: "📣 Announcement draft", anNote: "Upcoming events with our times, ready to paste in game. Add a short line where you like — the game allows 300 characters.", anDays: "Next {n} days", anGen: "🔄 Make again", anCopy: "📋 Copy", anCount: "{n} / 300 characters", anOver: "⚠️ {n} / 300 — too long for the game", etBearNext: "Next Bear day UTC", etPerDay: "Battle day: from @", etDayLbl: "Battle day", etDayAll: "Every day is a battle day", etBearMoved: "🐻 Bear Hunt now runs every {e} days from {d}.",
    etTitle: "⏰ Our event times (UTC)", etNote: "Our event times (UTC) and the battle day — used on the home page and for everyone's ⏰ reminders. Several times: 13:00, 22:00. Different days: add @day, e.g. 22:00@1, 13:00@3. Bear Hunt moved in the game? Change Next Bear day. Alliance: write it after the time, e.g. 13:00@1 NXS, 22:00@1 nxs.",
    etBad: "Check the times — use HH:MM, e.g. 13:00, 22:30.", etSaved: "Saved ✅ The site and the ⏰ reminders use the new times within a few minutes (reminders update when people open the site).",
    limTitle: "⚙️ Troop limits in the guides", limNote: "Used everywhere the guides mention these numbers (all 12 languages) and by the AI assistant. Change them here when the game or the alliance changes the limit.",
    limBear: "Bear Hunt — joining a rally (exactly)", limRally: "Other rallies / Viking HQ — max per member", limSave: "💾 Save", limSaving: "Saving…",
    calMore: "➕ Show all events (+{n})", calLess: "➖ Only the next 4 weeks", cgFight: "Battles", cgAlly: "Alliance", cgPts: "Weekly points", cgRest: "Other", cgGame: "Game only", setT: "⚙️ Settings: our event times, troop limits, game calendar, export for Claude", otherEv: "Other events ({n})", igN: "📖 In-game guides ({n})", spanLbl: "Days in a row", limSaved: "Saved ✅ The site shows the new numbers within a few minutes.", limBad: "Enter both numbers.", limNoKey: "Saving needs the officer GitHub key (set up on the Post tab).", limErr: "Couldn't save — try again.", msTitle: "Kingdom #2189 milestones", msNext: "next", msIn: "in {n} days", dueLbl: "Days before (−) / after the start (several: 0, 2)", untilLbl: "Only that day, until UTC hour (optional)", untilShow: "until {h} UTC", atLbl: "Remind at exact UTC time (optional, e.g. 22:30)", atShow: "🔔 {t} UTC", tdTxt: "What to do",
    tdPost: "Announcement button", tdRank: "Ranking button",
    fIngame: "In-game guides", fIngameSm: "(one box = one chat message; the game limits message length, so keep long guides in several boxes)", addIg: "+ Message", igTitle: "Title", igText: "Text",
    del: "Delete event", cancel: "Cancel", save: "💾 Save",
    needName: "Please enter a name.", needSched: "Please fill in the first day (YYYY-MM-DD), repeat and length.",
    confirmDel: "Delete this event for everyone?", saving: "Saving…", saved: "Saved ✅ Other officers see it after refreshing (about 1 minute).",
    errAuth: "The saved GitHub key no longer works. Ask Sherry to redo the setup on the Post tab.",
    errBusy: "Someone else changed the events meanwhile. Refresh the page and try again.", errNet: "Couldn't reach GitHub. Try again.",
    noKey: "Saving needs the GitHub key (set up on the Post tab).", remove: "✕",
  },
  zh: {
    title: "NXS 活動排程", sub: "這週有哪些活動，以及幹部要安排的事。", home: "回主頁",
    acClose: "報名截止", acR: "第 {n} 輪：開始可調整分路", acB: "第 {n} 輪開打（不能再調分路）", acNow: "第 {n} 輪調整分路中", tlLeft: "還剩 {t}", acRw: "發聯盟獎勵（只給還在聯盟的成員）", anFmtTL: "📅 每日時間表（UTC）", anFmtList: "• 一個活動一行", anToday: "今天", tlTitle: "🕐 當日時間表（UTC）", tlToday: "今天", tlTomorrow: "明天", tlNow: "現在 {t} UTC", tlOn: "這天進行中", tlEnds: "到 {d}", tlIn: "還有 {t}", tlDone: "已過", tlNone: "這天沒有固定時間的事。", tlNote: "時間來自 ⏰ 我們的活動時間和 🔔 提醒；日期來自我們的列表和遊戲行事曆。遊戲的一天從 00:00 UTC 開始。", gcTitle: "🎮 遊戲行事曆對照", gcBoth: "✅ 兩邊都有（{n}）", gcNew: "🆕 遊戲有、我們沒有（{n}）", gcOurs: "📌 我們有、遊戲行事曆沒出現過（{n}）", gcNote: "遊戲行事曆每天讀一次。遊戲有、我們沒有的活動只會以 🎮 出現在行事曆上；用 + 新增活動加進列表，才會有我們的時間和總覽。", gcNext: "下一次 {d}", gcLast: "最近一次 {d}", opTrain: "訓練士兵版", calGame: "🎮 日期來自遊戲行事曆 · 上次讀取 {t} UTC", thisWeek: "本週", nextWeek: "下週", todoTitle: "📋 活動總覽", weekTitle: "📅 活動", late: "已過期", calNote: "左右捲動。實心＝進行中 · 點長條會跳到下面的總覽。", today: "今天",
    todoNote: "幹部待辦和打勾都在 🗂️ 我的工作區。",
    note: "日期依網站上的活動排程推算。遊戲每天 UTC 00:00 換日。如果跟遊戲內行事曆不同，以遊戲為準。",
    noTodo: "這週沒有活動。", none: "—", day: "第 {n}/{t} 天", starts: "開始", ends: "最後一天",
    noData: "讀不到網站上的活動排程。",
    toPost: "📢 寫公告", toRanking: "📊 打開 Ranking", toGuide: "📖 攻略",
    week: "{a} – {b}", wd: ["一", "二", "三", "四", "五", "六", "日"],
    runs: "{a} – {b}（{n} 天）",
    mgrTitle: "📋 活動與遊戲內指南", addEv: "+ 新增活動",
    mgrNote: "點活動可以看遊戲內指南。一格就是一則聊天訊息（遊戲有字數限制），請一則一則複製貼上。訊息旁的 ✏️ 只改那一則；最下面的「✏️ 修改」可以改整個活動（日期、待辦、新增或刪除訊息）。修改會存到網站上，所有幹部都看得到。",
    sched: "從 {s} 起每 {e} 天一次 · 持續 {d} 天", noSched: "沒有固定時間", every1: "每天",
    edit: "✏️ 修改", copy: "📋 複製", copied: "已複製 ✅", noIg: "還沒有遊戲內指南。", chars: "字",
    newEv: "新增活動", editEv: "修改活動",
    fEmoji: "圖示", fName: "名稱", fFixed: "有固定週期",
    fStart: "第一天（UTC）", fEvery: "每幾天一次", fDays: "持續幾天",
    fNote: "備註", fNoteSm: "（例如時間，會顯示在清單上）", fGuide: "網站上的攻略", noGuide: "— 無 —",
    fTodo: "幹部待辦事項", addTodo: "+ 待辦事項", editTodo: "編輯待辦",
    etDay: "第 {n} 天",
    anOne: "📣 遊戲公告", anGuides: "📋 已勾選活動的遊戲內指南——打開一個，把想用的部分加進草稿：", anAdd: "＋ 把勾選的訊息加進草稿", anMsg: "訊息 {n}", anTitle: "📣 公告草稿", anNote: "接下來的活動和我們的時間，可以直接貼到遊戲裡。想補一句的話直接改 — 遊戲限制 300 字元。", anDays: "接下來 {n} 天", anGen: "🔄 重新產生", anCopy: "📋 複製", anCount: "{n} / 300 字元", anOver: "⚠️ {n} / 300 — 超過遊戲限制", etBearNext: "下一個熊日 UTC", etPerDay: "開打日：看 @", etDayLbl: "開打日", etDayAll: "每天都開打", etBearMoved: "🐻 狩獵巨熊改成從 {d} 起每 {e} 天一次。",
    etTitle: "⏰ 我們的活動時間（UTC）", etNote: "我們的活動時間（UTC）和第幾天開打，首頁和大家的 ⏰ 提醒都用這裡。多個時間：13:00, 22:00。不同天開打：加 @天數，例如 22:00@1, 13:00@3。遊戲把熊日移走了，就改「下一個熊日」。 標聯盟：時間後面寫聯盟名，例如 13:00@1 NXS, 22:00@1 nxs。",
    etBad: "請檢查時間格式（HH:MM），例如 13:00, 22:30。", etSaved: "已儲存 ✅ 幾分鐘內網站和 ⏰ 提醒就會用新的時間（大家打開網站時提醒會跟著更新）。",
    limTitle: "⚙️ 攻略裡的部隊人數上限", limNote: "攻略裡所有提到這兩個數字的地方（12 種語言）和 AI 助理都會用這裡的數字。遊戲或聯盟改上限時，在這裡改就好。",
    limBear: "狩獵巨熊 — 參加集結（剛好）", limRally: "其他集結／維京總部 — 每人上限", limSave: "💾 儲存", limSaving: "儲存中…",
    calMore: "➕ 顯示全部活動（+{n}）", calLess: "➖ 只看接下來 4 週", cgFight: "戰鬥", cgAlly: "聯盟", cgPts: "積分週", cgRest: "其他", cgGame: "遊戲才有", setT: "⚙️ 設定：我們的活動時間、部隊上限、遊戲行事曆對照、給 Claude 的匯出", otherEv: "其他活動（{n}）", igN: "📖 遊戲內小攻略（{n}）", spanLbl: "連續幾天", limSaved: "已儲存 ✅ 網站幾分鐘內就會換成新數字。", limBad: "兩個數字都要填。", limNoKey: "儲存需要幹部的 GitHub 金鑰（在公告分頁設定）。", limErr: "存不進去，請再試一次。", msTitle: "#2189 王國里程碑", msNext: "下一個", msIn: "{n} 天後", dueLbl: "開始前（−）／後第幾天（多天：0, 2）", untilLbl: "只在當天顯示，到 UTC 幾點（可空白）", untilShow: "到 UTC {h}", atLbl: "準時提醒 UTC（可空白，例如 22:30）", atShow: "🔔 {t} UTC", tdTxt: "要做的事",
    tdPost: "顯示「寫公告」按鈕", tdRank: "顯示「Ranking」按鈕",
    fIngame: "遊戲內指南", fIngameSm: "（一格 = 一則聊天訊息；遊戲有字數限制，長的指南請分成好幾格）", addIg: "+ 訊息", igTitle: "標題", igText: "內容",
    del: "刪除活動", cancel: "取消", save: "💾 儲存",
    needName: "請填寫名稱。", needSched: "請填寫第一天（YYYY-MM-DD）、週期和持續天數。",
    confirmDel: "確定要刪除這個活動？所有幹部都會看不到。", saving: "儲存中…", saved: "已儲存 ✅ 其他幹部重新整理後就會看到（約 1 分鐘）。",
    errAuth: "存的 GitHub 權杖已經不能用了，請 Sherry 到 Post 分頁重新設定。",
    errBusy: "剛好有人也在改活動，請重新整理頁面再試一次。", errNet: "連不上 GitHub，請再試一次。",
    noKey: "儲存需要 GitHub 權杖（在 Post 分頁設定）。", remove: "✕",
  },
};
// Names follow the in-game wording (same as the site's glossary).
const EVENTS = {
  "kvk":                { emoji: "👑", en: "KvK", zh: "KvK" },
  "viking-vengeance":   { emoji: "🪓", en: "Viking Vengeance", zh: "維京人的掠奪" },
  "swordland-showdown": { emoji: "⚔️", en: "Swordland Showdown", zh: "聖劍爭奪" },
  "tri-alliance-clash": { emoji: "🛡️", en: "Tri-Alliance Clash", zh: "三盟爭霸" },
  "eternity-reach":     { emoji: "⛏️", en: "Eternity's Reach", zh: "失落的遺跡" },
  "all-out":            { emoji: "🔥", en: "All Out", zh: "全軍出擊" },
  "fishing-tournament": { emoji: "🎣", en: "Fishing Tournament", zh: "釣魚大賽" },
  "hero-roulette":      { emoji: "🎰", en: "Hero Roulette", zh: "英雄轉盤" },
  "cesares-fury":       { emoji: "🗡️", en: "Cesares Fury", zh: "征討切薩雷", noGuide: true },
  "wavebound-voyage":   { emoji: "⛵", en: "Voyage Event", zh: "航海之旅", start: "2026-10-20", every: 28, days: 5 },   // our own fixed name (Sherry 2026-11-17): the game renames it every run (10/20 Wavebound Voyage 踏浪之旅, 11/17 Voyage of Light 沐光之旅). 28 days = the gap between those two runs
  "castle-battle":      { emoji: "🏰", en: "Castle Battle", zh: "決戰王城", start: "2026-10-24", every: 28, days: 1, note: "12:00 – 17:00 UTC", noteZh: "UTC 12:00 – 17:00" },   // every other Saturday; KvK weeks have the cross-kingdom one, so ours is every 28 days (no guide yet)
  "sanctuary-battle":   { emoji: "🏯", en: "Sanctuary Battle", zh: "遺跡爭奪", noGuide: true, start: "2026-10-06", every: 7, days: 4 },   // added after the list was first saved → start/every/days seed it
  // the week right after KvK (first seen 2026-10-12; check the dates in game)
  "alliance-brawl":     { emoji: "🤜", en: "Alliance Brawl", zh: "聯盟對決", noGuide: true, start: "2026-10-12", every: 28, days: 7,
    note: "Mon 00:00 – Sun 12:00 UTC · be in the alliance at Sun 23:00 UTC the day before (matching) to count", noteZh: "週一 00:00 – 週日 12:00 UTC · 前一天週日 UTC 23:00 配對時要在聯盟內才算" },
  "finders-fortune":    { emoji: "🔍", en: "Finder's Fortune", zh: "尋物奇緣", noGuide: true, start: "2026-10-11", every: 28, days: 3,
    note: "Hidden-object game: find every item in the scene before time runs out · 60 Buttery Bones at the start · Focusbells = Extra Time", noteZh: "找東西小遊戲：時間內找出畫面裡所有目標物品 · 開始時給 60 個美味骨頭 · 專注鈴鐺可以加時" },   // every 28 days (10/11, 11/08) — Sherry 2026-11-06
  "champagne-fair":     { emoji: "🥂", en: "Champagne Fair", zh: "香檳市集", noGuide: true, start: "2026-11-23", every: 28, days: 2,
    note: "Exchange items you do not need for Fair Vouchers and spend them in the fair · shards of heroes that are not at max stars cannot be exchanged", noteZh: "把用不到的道具換成市集商券，再到市集兌換 · 還沒滿星的英雄，碎片不能拿去換" },   // 2026-11-23 00:00 – 11-24 24:00 UTC (game calendar); every 28 days — Sherry 2026-11-22
  "merchant-empire":    { emoji: "🐫", en: "Merchant Empire", zh: "貿易復興", noGuide: true, start: "2026-10-12", every: 28, days: 7,
    note: "Escort 2 caravans at a time · last 4 h (until Sun 04:00 UTC) raiding only", noteZh: "同時最多護送 2 輛貨車 · 最後 4 小時（到週日 UTC 04:00）只能掠奪" },
  // the week after Alliance Brawl in the 4-week cycle (Brawl → Strongest Governor → Mobilization → KvK prep); 2026-10-19 – 10-25 from Sherry
  "strongest-governor": { emoji: "🏆", en: "Strongest Governor", zh: "至高領主", noGuide: true, start: "2026-10-19", every: 28, days: 7,
    note: "7 days, a new theme each day (daily ranking, rewards at 00:00 UTC): City Construction · Hero Development · Skill Up · Combat Training · Skill Up · Combat Training · Hero Development",
    noteZh: "7 天，每天換主題（每日排名，UTC 00:00 發獎）：城鎮建設 · 英雄養成 · 技能提升 · 戰鬥訓練 · 技能提升 · 戰鬥訓練 · 英雄養成" },
  // every 2 weeks (with Strongest Governor and KvK prep); 2026-10-19 – 10-20 from Sherry
  "golden-glaives":     { emoji: "✨", en: "Golden Glaives", zh: "黃金與巨刃", noGuide: true, start: "2026-10-19", every: 14, days: 2,
    note: "Every 2 weeks · a guide site says the exchange stays open 1 more day after collecting ends — check in game", noteZh: "每 2 週一次 · 有攻略網站說收集結束後還可以再兌換 1 天，請在遊戲裡確認" },
  // first seen 2026-10-13 – 10-15 (3 days), the day after KvK ended (KvK 10-05 – 10-12) → assumed to follow the 4-week KvK cycle; fix start / "every" on this page if the next one differs
  "call-of-sovereign":  { emoji: "📯", en: "Call of the Sovereign", zh: "崛起的號角", noGuide: true, start: "2026-10-13", every: 28, days: 3,
    note: "Max rewards: 90 Gold Keys (30/day) + 30 Platinum Keys (10/day) over the 3 days · resets 00:00 UTC", noteZh: "拿滿獎勵：3 天共 90 把黃金鑰匙（每天 30）＋ 30 把白銀鑰匙（每天 10）· UTC 00:00 重置" },
};
// from the in-game calendar 2026-11-06 (Sherry: "put it on every calendar"); one-off until the next date is known → then set "every"
EVENTS["kingdom-transfer"] = { emoji: "🧳", en: "Kingdom Transfer", zh: "王國移民", noGuide: true, start: "2026-11-08", every: 56, days: 7,   // next 01/03 (Kingshot Optimizer K2189) → every 56 days, not checked yet
  note: "Phase I Pre-Transfer → II Invitational Transfer → III Transfer Opens · Leading Kingdoms take up to 30, Ordinary Kingdoms up to 55", noteZh: "移民前奏 → 移民邀請 → 自由移民 · 強盛王國最多收 30 人、普通王國最多 55 人" };
/* one-off events with a guide on the site (Sherry 2026-12-02): cycle not known yet → "every" stays 100000 until the next run is seen */
EVENTS["blizzard-brawl"] = { emoji: "❄️", en: "Blizzard Brawl", zh: "雪域大亂鬥", start: "2026-12-03", every: 28, days: 2 };   // every 28 days: Kingshot Optimizer K2189 calendar (2026-12-23); the 2026-12-31 – 2027-01-01 run matches the in-game calendar (Sparrow's screenshot 2026-12-28)
EVENTS["mystic-divination"] = { emoji: "🔮", en: "Mystic Divination", zh: "神秘占卜屋", noGuide: true, start: "2026-12-11", every: 28, days: 2 };   // game calendar 12/11 – 12/12; every 28 days: Kingshot Optimizer (2026-12-23)
EVENTS["treasure-cove"] = { emoji: "🏝️", en: "Treasure Cove", zh: "寶藏海灣", noGuide: true, start: "2026-11-30", every: 28, days: 7 };   // KvK week Mon – Sun; from Kingshot Optimizer K2189 (2026-12-23), not checked in game yet
/* 🐺 Desert Trial (荒野的試煉): first seen 2026-12-09 – 12-11 in the game calendar (Sherry 2026-12-09: wants it on the calendar); cycle not known yet */
EVENTS["desert-trial"] = { emoji: "🐺", en: "Desert Trial", zh: "荒野的試煉", noGuide: true, start: "2026-12-09", every: 100000, days: 3,
  note: "Beasts can drop a Clawshard · use it to find the Dreadwolf and rally it (Stamina) to recruit Diana · up to 50 rally rewards a day · mission: initiate 10 event rallies",
  noteZh: "擊敗野獸有機會掉斷爪 · 用斷爪找出恐狼，發起集結（消耗體力）擊殺可招募狄安娜 · 參與集結的獎勵每天最多 50 次 · 任務：發起 10 次活動集結" };
EVENTS["governor-duel"] = { emoji: "🤺", en: "Governor Duel", zh: "領主對決", start: "2026-11-15", every: 100000, days: 7,
  note: "Season 1: 11/15 – 11/21 UTC · sign-up on Sunday", noteZh: "第一季：11/15 – 11/21 UTC · 週日報名" };
/* ⚒️ 軍備競演 / 🎖️ 士官計畫 — cycles from Sherry's ranking mails (2026-11-18; a mail arrives at 00:00 UTC right after the 2 days):
   Armament mails 09/30, 10/14 (+14 d); seen running 11/09–11/10 = 2 × 14 d later (no mails for 10/28 and 11/11: she skipped those) → every 14 days.
   Officer Project mails 10/02, 10/16, 10/30, 11/13 → every 14 days, runs the 2 days before (11/11–11/12).
   (Before 10/02 both sat 4 days earlier in the cycle: mails 09/20 and 09/22.) */
EVENTS["treasure-raiders"] = { emoji: "🪙", en: "Treasure Raiders", zh: "奪寶奇兵", noGuide: true, start: "2026-12-15", every: 0, days: 5 };   // Sherry 2026-12-15: on our calendar too. Dates come from the game calendar (first run 12/15–12/19 UTC); the cycle is not known yet
EVENTS["hall-of-heroes"] = { emoji: "🏛️", en: "Hall of Heroes", zh: "英雄殿堂", start: "2026-12-20", every: 14, days: 3 };   // every 14 days: Sherry 2026-12-23 "印象中" (from memory, not checked yet). Sherry 2026-12-21: on the calendar so people know it is running. In Deals, not on the game calendar; ends 12/23 00:00 UTC (countdown), the first day is taken from a 3-day run
EVENTS["champions-way"] = { emoji: "🛡️", en: "Champion's Way", zh: "英雄之路", noGuide: true, start: "2026-12-23", every: 14, days: 3 };   // every 14 days: Kingshot Optimizer K2189 calendar (Sherry 2026-12-23)   // Sherry 2026-12-23: game calendar 12/23 00:00 – 12/25 24:00 UTC; probably periodic like Desert Trial — set `every` once the next run is known
EVENTS["grand-defense"] = { emoji: "🏹", en: "Grand Defense", zh: "守護大作戰", start: "2026-12-17", every: 0, days: 3 };   // Sherry 2026-12-16: on our calendar. Dates come from the game calendar (first run 12/17–12/19 UTC); the cycle is not known yet
EVENTS["armament-competition"] = { emoji: "⚒️", en: "Armament Competition", zh: "軍備競演", noGuide: true, start: "2026-11-09", every: 14, days: 2 };
EVENTS["officer-project"] = { emoji: "🎖️", en: "Officer Project", zh: "士官計畫", noGuide: true, start: "2026-11-11", every: 14, days: 2 };
/* 🐺 清理野獸 (in-game names EN / ZH / KO / DE from the ranking mails, 2026-11-18): ranking mail 2026-11-05 00:00 UTC → ran 11/03–11/04;
   running again 11/17–11/18 (Sherry 2026-11-18) → every 14 days, 2 days. Points: a beast 1, a Terror rally 3 (guide site). */
EVENTS["defeat-nearby-beasts"] = { emoji: "🐺", en: "Defeat nearby beasts", zh: "清理野獸", noGuide: true, start: "2026-11-03", every: 14, days: 2,
  note: "Every 2 weeks, 2 days · 1 point per beast (10 stamina), 3 per Terror rally (25 stamina)", noteZh: "每 2 週一次，2 天 · 打一隻野獸 1 分（10 體力），集結打恐怖獸 3 分（25 體力）" };
/* Sign-up flow for Swordland Showdown and Tri-Alliance Clash (R4 meeting 2026-12-12, Sherry: "the old flow becomes this, nothing more"):
   days 1–2 members vote for the time · days 3–4 members submit a Battle Request · deadline day 4, 3 hours before reset (= 21:00 UTC; Sherry 2026-12-12), after it R4 add no more combatants. Battle Request = 出戰請求 in the game.
   Times: Swordland 14 UTC and 19 UTC · Tri-Alliance Clash 14 UTC and 2 UTC. The old lists (legion assignment by R4, attendance reminder, role planning) are gone. */
const SWORDLAND_TODO = [
  { due: 0, post: 1, en: "Days 1–2, vote: remind all members to vote for the time (14 UTC and 19 UTC).",
            zh: "第 1–2 天，投票：提醒所有成員投票選時間（UTC 14:00 和 19:00）。" },
  { due: 2, post: 1, en: "Days 3–4, Battle Request: remind all members to submit their Battle Request. Deadline: day 4, 3 hours before reset (21:00 UTC) — after that R4 will not add any more combatants.",
            zh: "第 3–4 天，出戰請求：提醒所有成員送出出戰請求。截止時間：第 4 天重置前 3 小時（UTC 21:00），之後 R4 不再加人。" },
];
const TAC_TODO = [
  { due: 0, post: 1, en: "Days 1–2, vote: remind all members to vote for the time (14 UTC and 2 UTC).",
            zh: "第 1–2 天，投票：提醒所有成員投票選時間（UTC 14:00 和 02:00）。" },
  { due: 2, post: 1, en: "Days 3–4, Battle Request: remind all members to submit their Battle Request. Deadline: day 4, 3 hours before reset (21:00 UTC) — after that R4 will not add any more combatants.",
            zh: "第 3–4 天，出戰請求：提醒所有成員送出出戰請求。截止時間：第 4 天重置前 3 小時（UTC 21:00），之後 R4 不再加人。" },
];
const VV_TODO = [
  { due: -1, post: 1, en: "R4/R5 start Viking Vengeance: pick a time that suits members and announce it beforehand (UTC), so everyone can return troops, prepare reinforcements and stay online for the important waves.",
             zh: "R4/R5 負責開啟維京人的掠奪：選大家方便的時間並提前公告（寫 UTC），讓大家召回部隊、準備增援，重要波次時在線。" },
  { due: 0, en: "Start Viking Vengeance in game at the announced time.", zh: "在公告的時間於遊戲內開啟活動。" },
];
const SANCTUARY_TODO = [
  { due: 0, en: "R4+: register if we meet the requirements — 1 Sanctuary + 1 Fortress, 3 time slots (the slot most alliances pick wins). Pick targets we can realistically take and hold (competition, location, our strength), not just the most prestigious. Sanctuaries we held last week are signed up automatically.",
            zh: "R4 以上：符合條件就報名，1 個遺跡＋1 座要塞、選 3 個時段（最多聯盟選的時段開打）。選我們實際打得下、守得住的目標（看競爭、位置、實力），不要只看名氣。上期佔領的遺跡會自動報名。" },
  { due: 3, post: 1, en: "Contest day: post the rally message about 1.5 h before the slot (exact 70,080 troops, rally from home, no solo attacks). Once a building is taken, post the defence swap (Saul/Gordon 60:20:20).",
            zh: "爭奪日：開打前約 1.5 小時發集結公告（剛好 70,080 兵、在家發集結、不要單打）。打下建築後發換防公告（Saul/Gordon 60:20:20）。" },
];
const MOBILIZATION_TODO = [
  { due: 0, post: 1, en: "Post the mission rules (no KvK Prep items; best picks). R4+: refresh shared missions — remove poor ones so members aren't left with tasks they avoid.",
            zh: "公告任務規則（不要選用到 KvK 準備道具的任務、推薦的任務）。R4 以上：刷新共享任務，把不好的任務換掉。" },
];
const BEAR_TODO = [];   // Bear Hunt repeats by itself — nothing for officers to do unless the time changes
/* built-in lists that replace an already-saved list once (bump the number to push a new version) */
const TODO_PUSH = { "call-of-sovereign": [1, () => TODO["call-of-sovereign"]], "swordland-showdown": [11, () => SWORDLAND_TODO], "tri-alliance-clash": [4, () => TAC_TODO], "viking-vengeance": [1, () => VV_TODO],
  "sanctuary-battle": [1, () => SANCTUARY_TODO], "alliance-mobilization": [1, () => MOBILIZATION_TODO], "bear-hunt": [2, () => BEAR_TODO], "wavebound-voyage": [1, () => VOYAGE_TODO] };
// What officers need to do. due: days relative to the event's first day (−1 = the day before).
const VOYAGE_TODO = [
  { due: 0, ig: "Voyage Event", en: "Send the Voyage Event message to everyone.", zh: "把航海之旅的訊息傳給大家。" },
];
const TODO = {
  "wavebound-voyage": VOYAGE_TODO,
  "viking-vengeance": VV_TODO,
  // in-game phases: voting 2 days (day 0–1) · registration 2 days (day 2–3: members submit a Battle Request) · matchmaking 2 days (day 4–5) · battle 1 h (day 6)
  "swordland-showdown": SWORDLAND_TODO,
  "tri-alliance-clash": TAC_TODO,
  "cesares-fury": [
    { due: 0, en: "Remind everyone: each member gets 5 rally requests — use them, unused ones are lost when the event ends.",
              zh: "提醒大家：每人有 5 份征討召集令可以找盟友集結，活動結束沒用完就會被清除。" },
    { due: 1, post: 1, en: "R4+: once enough members have beaten high-level targets, apply to challenge the Captain and post a time for everyone to join.",
                       zh: "R4 以上：成員擊敗足夠的高等級目標後，申請挑戰頭目，並公告大家一起打的時間。" },
  ],
  "sanctuary-battle": SANCTUARY_TODO,
  "eternity-reach": [
    { due: 0, post: 1, en: "Remind everyone: 30-minute solo event. Skill picks Right / Right / Left / Left / Right; send one march into a Copper Vein every minute.",
              zh: "提醒大家：30 分鐘的個人活動。技能依序選 右／右／左／左／右；每分鐘派一隊進銅礦脈。" },
  ],
  "all-out": [
    { due: -1, post: 1, en: "Post the All Out rules (NAP alliances, no attacks on castles or alliance buildings).",
               zh: "公告全軍出擊規則（NAP 聯盟名單、不能打城堡和聯盟建築）。" },
  ],
  "call-of-sovereign": [
    { due: -3, post: 1, en: "Remind everyone to SAVE Gold & Platinum Keys (90 Gold + 30 Platinum for max rewards) — copy the in-game message.",
               zh: "提醒大家存黃金鑰匙和白銀鑰匙（拿滿要 90 把黃金＋30 把白銀），可直接複製遊戲內公告。" },
  ],
  "fishing-tournament": [
    { due: 0, en: "Remind everyone: use Ocean Prospector first to upgrade the Fishing Kit, then switch to Regular Fishing.",
              zh: "提醒大家：先玩寶藏釣魚把漁具升級，再改玩普通釣魚。" },
  ],
  "hero-roulette": [
    { due: 0, en: "Remind everyone: 1 free spin a day; milestone rewards at 5 / 15 / 35 / 70 / 120 spins. Spins on KvK Prep Day 2–3 also score KvK points.",
              zh: "提醒大家：每天 1 次免費；累計 5／15／35／70／120 次有里程碑獎勵。KvK 備戰階段 2–3 轉的次數也會算 KvK 積分。" },
  ],
  "kvk": [
    { due: -1, en: "Remind members: book Chief Minister slots, save Intel Missions, count saved items (the site's KvK checklist pops up).",
               zh: "提醒成員：預約總理大臣時段、存情報任務、清點存的道具（網站會跳出 KvK 檢查清單）。" },
    { due: 5, until: 22, en: "Castle Battle on the last day: agree rally leaders and times.", zh: "最後一天王城爭奪戰：決定集結隊長和時間。" },
  ],
};
const DAY = 86400000;
const LS = "nxs-events-v1";
const store = (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })();
const save = () => { try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) {} };
/* one language for all officer tabs (set from the main site when you enter, and by the language button on any tab) */
let lang = OFFICER.lang;
let LIST = null, weekStart = null, OFFICER_PW = null, TOKEN = null, FILE_SHA = null;

/* ===== where the event list is kept =====
   data/events-x7k2p9.json = { v: 1, sched: { id: { anchor, periodDays, activeDays } }, data: <events list, encrypted like the other officer files> }
   "sched" stays readable so the main site can follow schedule changes; the in-game guides etc. are in "data". */
const EV_PATH = "data/events-x7k2p9.json";
const { owner: OWNER, name: REPO, branch: BRANCH } = OFFICER.repo;
const GUIDE_LIST = {"hall-of-heroes":{"e":"🏛️","en":"Hall of Heroes","zh":"英雄殿堂"},"grand-defense":{"e":"🏹","en":"Grand Defense","zh":"守護大作戰"},"wavebound-voyage":{"e":"⛵","en":"Voyage Event","zh":"航海之旅"},"bear-hunt":{"e":"🐻","en":"Bear Hunt","zh":"狩獵巨熊"},"viking-vengeance":{"e":"🧯","en":"Viking Vengeance","zh":"維京人的掠奪"},"swordland-showdown":{"e":"⚔️","en":"Swordland Showdown","zh":"聖劍爭奪"},"tri-alliance-clash":{"e":"🔱","en":"Tri-Alliance Clash","zh":"三盟爭霸"},"eternity-reach":{"e":"⛏️","en":"Eternity's Reach","zh":"失落的遺跡"},"all-out":{"e":"🪖","en":"All Out","zh":"全軍出擊"},"kvk":{"e":"👑","en":"KvK Prep & Battle Guide","zh":"KvK 準備與戰鬥指南"},"hero-roulette":{"e":"🎡","en":"Hero Roulette","zh":"英雄轉盤"},"fishing-tournament":{"e":"🎣","en":"Fishing Tournament","zh":"釣魚大賽"},"mystic-trial":{"e":"🔮","en":"Mystic Trial","zh":"秘境試煉"},"formations-rally-tips":{"e":"🛡️","en":"Formations & Rally Tips","zh":"部隊編組與集結技巧"},"master-academy":{"e":"🎓","en":"Gen 3 Master Academy Guide","zh":"第3代大師學院指南"},"pet":{"e":"🦁","en":"Pets","zh":"寵物"},"f2p-heroes":{"e":"🎯","en":"F2P Heroes Guide","zh":"英雄培養指南（F2P）"},"hero-cards":{"e":"🃏","en":"Hero Cards (Gen 1–3)","zh":"英雄卡（第 1–3 代）"},"general-tips":{"e":"🔍","en":"General Tips","zh":"通用小技巧"},"blizzard-brawl":{"e":"❄️","en":"Blizzard Brawl","zh":"雪域大亂鬥"},"governor-duel":{"e":"🤺","en":"Governor Duel","zh":"領主對決"}};

const $ = (id) => ROOT.querySelector("#" + CSS.escape(id)) || document["getElementById"](id);
const tr = (k, v = {}) => { const s = (T[lang] && T[lang][k]) ?? T.en[k] ?? k; return typeof s === "string" ? s.replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m) : s; };
const runTag = (r) => (r.k === "officer-project" && new Date(r.st).getUTCDay() === 3 ? tr("opTrain") : "");   // 🎖️ Officer Project starting on a Wednesday = the version that scores training troops (free); the Sunday one only spends resources (Sherry 2026-12-15)
const esc = OFFICER.util.esc;
const utcDay = (t) => Math.floor(t / DAY) * DAY;
const fmt = (t) => { const d = new Date(t); return `${lang === "pt" || lang === "ar" ? d.getUTCDate() + "/" + (d.getUTCMonth() + 1) : (d.getUTCMonth() + 1) + "/" + d.getUTCDate()}（${tr("wd")[(d.getUTCDay() + 6) % 7]}）`.replace("（", lang === "zh" ? "（" : " (").replace("）", lang === "zh" ? "）" : ")"); };
const isoDay = (t) => new Date(t).toISOString().slice(0, 10);
const dayMs = (iso) => Date.parse(iso + "T00:00:00Z");
const byId = (id) => LIST.find((e) => e.id === id);
const NOTE_KEY = () => ({ zh: "noteZh", en: "note", pt: "notePt", ar: "noteAr", ko: "noteKo" })[lang] || "note";   // an event note written on the page is kept per language
const nm = (o) => (o && (o[lang] || (BY_EN[lang] && BY_EN[lang][o.en]) || o.en || o.zh || o.pt || o.ar)) || "";
const gname = (n) => { const o = typeof EVENT_NAMES !== "undefined" && EVENT_NAMES[n]; return (o && (o[lang] || o.en)) || (BY_EN[lang] && BY_EN[lang][n]) || n; };   // official in-game name of a game-calendar event in the page language (data/event-names.js)
const evNameOnly = (k) => { const e = byId(k); return e ? nm(e) || k : k; };   // the name without its emoji (the bear row label: the name column is narrow on phones)
const evName = (k) => { if (String(k).startsWith("game:")) return "🎮 " + gname(String(k).slice(5)); const e = byId(k); return e ? `${e.emoji || ""} ${nm(e) || k}`.trim() : k; };
const txt = nm;
/* a to-do can point at one of its event's in-game guides by title (td.ig): its 📋 copy button then sits on that task line */
const igList = (ig) => (Array.isArray(ig) ? ig : ig ? [ig] : []).map((t) => String(t || "").trim()).filter(Boolean);   // td.ig: one title or a list of titles (Sherry 2026-11-03)
const igIndex = (e, title) => { if (!title || !e || !e.ingame) return -1; const t = String(title).trim().toLowerCase(); return e.ingame.findIndex((g) => String(g.title || "").trim().toLowerCase() === t); };
/* 📅 date codes in in-game guides (Sherry 2026-11-03): "{date:+N}" = the start of this event's nearest run + N days, as "Nov 5" (UTC; N may be
   negative). Nearest run = the one running now, else the next one. Shown / copied filled in; the saved text (editor, NXS-PATCH data) keeps the code.
   An event without a fixed schedule, or a code that can't be read, is left as it is. */
const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function nearestRunStart(id) {
  const e = byId(id); if (!e || ((!e.start || !(e.every > 0) || !(e.days > 0)) && !gameRunsOf(e).length)) return null;
  const span = e.every > 0 && e.every < 1000 ? e.every : 28;
  const today = utcDay(Date.now()), rs = runs(today - span * DAY, today + 2 * span * DAY).filter((r) => r.k === id && r.en > today).sort((a, b) => a.st - b.st);
  return rs.length ? rs[0].st : null;   // runs() ends after today → the first one is the current run if it is on, else the next one
}
function fillDates(id, text) {
  const t = String(text == null ? "" : text); if (!/\{date:/i.test(t)) return t;
  const st = nearestRunStart(id); if (st == null) return t;
  return t.replace(/\{date:\s*([+-]?\d{1,3})\s*\}/gi, (m, n) => { const d = new Date(st + parseInt(n, 10) * DAY); return `${MON3[d.getUTCMonth()]} ${d.getUTCDate()}`; });
}
const DAY_T = { en: { today: "⭐ TODAY", igLink: "📋 In-game guide for this task", igNone: "— none —" }, zh: { today: "⭐ 今天", igLink: "📋 這件事要貼的遊戲內小攻略", igNone: "— 無 —" }, ko: { today: "⭐ 오늘", igLink: "📋 이 일에 쓰는 게임 내 공지", igNone: "— 없음 —" }, pt: { today: "⭐ HOJE", igLink: "📋 Guia do jogo desta tarefa", igNone: "— nenhum —" }, ar: { today: "⭐ اليوم", igLink: "📋 دليل اللعبة لهذه المهمة", igNone: "— لا شيء —" } };
const dayT = (k) => (DAY_T[lang] || DAY_T.en)[k];
function mondayOf(t) { const d = utcDay(t); const wd = (new Date(d).getUTCDay() + 6) % 7; return d - wd * DAY; }

/* starting list, built from what the site already had (used until the first save) */
function defaultList(sched) {
  const out = [];
  for (const [id, e] of Object.entries(EVENTS)) {
    const s = sched[id];
    out.push({ id, emoji: e.emoji, en: e.en, zh: e.zh, start: s ? isoDay(s.anchor) : (e.start || ""), every: s ? s.periodDays : (e.every || 0), days: s ? s.activeDays : (e.days || 0),
      guide: e.noGuide ? "" : (GUIDE_LIST[id] ? id : ""), note: e.note || "", ...(e.noteZh ? { noteZh: e.noteZh } : {}), todo: (TODO[id] || []).map((x) => ({ ...x })), ingame: INGAME_DEFAULTS[id] || [] });
  }
  for (const e of EXTRA_EVENTS) if (!out.some((x) => x.id === e.id)) out.push({ ...e, note: e.note || "", todo: e.todo || [], ingame: INGAME_DEFAULTS[e.id] || [] });
  return out;
}

/* 🎮 The game's own calendar (data/game-events.json, a daily job keeps every run the game has shown; Sherry 2026-12-07: "I need the
   exact dates of the recurring events"). For an event the game calendar knows:
   - the runs it has shown are used as they are (r.real);
   - from the first of them on, the old "start + every N days" is not used any more: later runs are counted from the newest real run;
   - a counted run that falls inside the days the game calendar already covers, but is not in it, is left out (the game says: not then).
   Events the game calendar has never shown (Bear Hunt, Viking Vengeance …) keep their own schedule. */
let GAME = null;
const gkey = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const GAME_ALIAS = { kingdomofpower: ["kvk", 2], treasurenotes: ["treasure-raiders", 0] };   // game name → [our event id, days from the game's start to our day 1] (the game's bar starts with 2 days of matchmaking)
const GAME_PARTS = (name, cat) => cat && cat !== "Events" && cat !== "Deals" && cat !== name;   // Harbor Drill, Emporium of Enigma: parts of Buccaneer Bounty, not shown on their own
function gameMatch(name) {
  const k = gkey(name), al = GAME_ALIAS[k]; if (al) return { e: byId(al[0]), shift: al[1] };
  const e = LIST.find((x) => gkey(x.en) === k); return e ? { e, shift: 0 } : null;
}
function gameRunsOf(e) {   // the real runs of one of our events, oldest first: [{ st, en }] in ms, on UTC days
  if (!GAME || !GAME.events) return [];
  const out = [];
  for (const [name, g] of Object.entries(GAME.events)) { const m = gameMatch(name); if (!m || m.e !== e) continue;
    for (const r of g.runs || []) { const st = utcDay(r[0] * 1000) + m.shift * DAY; out.push({ st, en: m.shift && e.days > 0 ? st + e.days * DAY : Math.ceil(r[1] * 1000 / DAY) * DAY }); } }
  return out.sort((a, b) => a.st - b.st).filter((r, i, L) => !i || r.st !== L[i - 1].st);   // two game names for one event (Treasure Raiders + Treasure Notes) = one run
}
const GAME_FROM = Date.UTC(2026, 11, 7);   // first day the daily game-calendar job covered
const GAME_ONLY = new Set(["wavebound-voyage"]);
const gameKnownTo = () => (GAME && GAME.updated ? utcDay(Date.parse(GAME.updated)) + 3 * DAY : -Infinity);   // the game calendar shows at least this far ahead
function gameExtras(from, to) {   // events in the game calendar that are not on our list: shown on the strip only
  if (!GAME || !GAME.events || !LIST) return [];
  const out = [];
  for (const [name, g] of Object.entries(GAME.events)) { if (gameMatch(name) || GAME_PARTS(name, g.cat)) continue;
    for (const r of g.runs || []) { const st = utcDay(r[0] * 1000), en = Math.ceil(r[1] * 1000 / DAY) * DAY; if (st < to && en > from) out.push({ k: "game:" + name, st, en, days: Math.round((en - st) / DAY), real: 1, name }); } }
  return out;
}
// every run of each scheduled event that touches [from, to)
function runs(from, to) {
  const out = [];
  for (const e of LIST) {
    const real = gameRunsOf(e), first = real.length ? real[0].st : Infinity;
    if (e.start && e.every > 0 && e.days > 0) {
      const anchor = dayMs(e.start);
      let n = Math.max(0, Math.floor((from - anchor) / DAY / e.every) - 1);
      for (;; n++) {
        const st = anchor + n * e.every * DAY;
        if (st >= to || st >= first - 3 * DAY) break;
        if (GAME_ONLY.has(e.id) && st >= GAME_FROM && st <= gameKnownTo()) continue;   // the game renames it every run: on days its calendar covers, only the game can say it is on
        const en = st + e.days * DAY;
        if (en > from) out.push({ k: e.id, st, en, days: e.days });
      }
    }
    if (e.start && !(e.every > 0) && e.days > 0 && !real.length) {   // one run we know of, no cycle yet and not on the game calendar (Hall of Heroes is in Deals) — show it once (2026-12-23)
      const st = dayMs(e.start), en = st + e.days * DAY; if (st < to && en > from) out.push({ k: e.id, st, en, days: e.days });
    }
    for (const r of real) if (r.st < to && r.en > from) out.push({ k: e.id, st: r.st, en: r.en, days: Math.max(1, Math.round((r.en - r.st) / DAY)), real: 1 });
    if (real.length && e.every > 0 && e.every < 1000) {
      const last = real[real.length - 1], len = e.days > 0 ? e.days * DAY : last.en - last.st, known = gameKnownTo();
      for (let n = 1; ; n++) {
        const st = last.st + n * e.every * DAY;
        if (st >= to) break;
        if (st <= known) continue;
        if (st + len > from) out.push({ k: e.id, st, en: st + len, days: Math.round(len / DAY) });
      }
    }
  }
  return out.sort((a, b) => a.st - b.st);
}

/* 📋 Event overview (Sherry 2026-12-15: the Events tab is for planning, not for to-dos — "what each event is about and what it uses",
   no score numbers; officer to-dos live in 🗂️ My workspace). Only what we have seen in game or checked with Sparrow; an event we know
   nothing about shows its dates and our times only. all = the whole run; days = one line per day; dow = by the weekday the run starts on.
   zh / en written first; the other languages fall back to en until Sparrow has checked the Chinese. */
const OV = {
  "bear-hunt": { all: { zh: "集結打熊，30 分鐘。", en: "Rallies on the Bear, 30 minutes." } },
  "viking-vengeance": { all: { zh: "守城：維京人一波波攻城，互相增援。", en: "Defend: waves of Vikings attack the cities; reinforce each other." } },
  "swordland-showdown": { all: { zh: "軍團報名、排表；戰鬥 60 分鐘。", en: "Legion sign-up and the battle table; the battle lasts 60 minutes." } },
  "tri-alliance-clash": { all: { zh: "自動戰鬥、一對一，60 分鐘。", en: "Auto battles, one against one, 60 minutes." } },
  "eternity-reach": { all: { zh: "個人活動，30 分鐘。", en: "A personal event, 30 minutes." } },
  "sanctuary-battle": { all: { zh: "爭奪遺跡要塞。", en: "Fight for Sanctuaries and Fortresses." } },
  "castle-battle": { all: { zh: "王城戰 12:00–17:00 UTC。", en: "Castle Battle 12:00–17:00 UTC." } },
  "alliance-championship": { days: [
    { zh: "報名、調整出戰部隊。", en: "Sign-up; set the troops." },
    { zh: "報名、調整出戰部隊（23:00 UTC 截止）。", en: "Sign-up; set the troops (closes 23:00 UTC)." },
    { zh: "自動戰鬥。", en: "Auto battles." }, { zh: "自動戰鬥。", en: "Auto battles." }, { zh: "自動戰鬥；中午發獎勵。", en: "Auto battles; rewards at 12:00 UTC." } ] },
  "kvk": { days: [
    { zh: "備戰第 1 天 城鎮建設：建造加速、黃金、領主寶石、情報任務。", en: "Prep day 1, City Construction: construction speedups, Truegold, Governor Gems, Intel Missions." },
    { zh: "備戰第 2 天 基礎能力提升：研究加速、英雄轉盤、英雄碎片、大師徽記、大師手稿、採集。", en: "Prep day 2, Basic Skills Up: research speedups, Hero Roulette, hero shards, Master Emblems, Master's Manuscripts, gathering." },
    { zh: "備戰第 3 天 寵物訓練：寵物突破、馴化印記、領主寶石、英雄轉盤、英雄碎片、情報任務。", en: "Prep day 3, Pet Training: pet advancement, Taming Marks, Governor Gems, Hero Roulette, hero shards, Intel Missions." },
    { zh: "備戰第 4 天 英雄成長：訓練士兵、鍛造錘、專屬裝備零件、秘銀、領主寶石、採集。沒有加速、沒有情報任務。", en: "Prep day 4, Hero Growth: training troops, Forgehammers, exclusive gear parts, Mithril, Governor Gems, gathering. No speedups, no Intel Missions." },
    { zh: "備戰第 5 天 實力衝刺：秘銀、馴化印記、領主裝備、黃金、加速、情報任務、採集。", en: "Prep day 5, Power Surge: Mithril, Taming Marks, Governor Gear, Truegold, speedups, Intel Missions, gathering." },
    { zh: "戰鬥日：10:00 UTC 開放傳送，王城戰 12:00–17:00 UTC。", en: "Battle day: teleports open 10:00 UTC, Castle Battle 12:00–17:00 UTC." } ] },
  "alliance-brawl": { days: [
    { zh: "第 I 天：商旅、加速、黃金、採集、大師徽記、大師手稿。", en: "Day I: caravans, speedups, Truegold, gathering, Master Emblems, Master's Manuscripts." },
    { zh: "第 II 天：商旅、英雄碎片、加速、黃金、情報任務、大師徽記、大師手稿。", en: "Day II: caravans, hero shards, speedups, Truegold, Intel Missions, Master Emblems, Master's Manuscripts." },
    { zh: "第 III 天：商旅、領主寶石、寵物突破、馴化印記、採集。", en: "Day III: caravans, Governor Gems, pet advancement, Taming Marks, gathering." },
    { zh: "第 IV 天：商旅、訓練士兵、領主寶石、鍛造錘、零件、秘銀、情報任務。", en: "Day IV: caravans, training troops, Governor Gems, Forgehammers, parts, Mithril, Intel Missions." },
    { zh: "第 V 天：商旅、擊殺野獸、集結巨獸、領主裝備、加速、黃金。", en: "Day V: caravans, Beasts, Terror rallies, Governor Gear, speedups, Truegold." },
    { zh: "第 VI 天：商旅、擊殺野獸、集結巨獸，加上前幾天的大部分項目。", en: "Day VI: caravans, Beasts, Terror rallies, plus most items of the days before." } ] },
  "officer-project": { dow: {
    3: { zh: "訓練士兵版：訓練士兵、領主寶石、鍛造錘、秘銀、零件。", en: "Train Troops version: training troops, Governor Gems, Forgehammers, Mithril, parts." },
    0: { zh: "花資源版：領主裝備、英雄碎片、鍛造錘、零件。", en: "Resource version: Governor Gear, hero shards, Forgehammers, parts." } } },
  "armament-competition": { dow: {
    1: { zh: "英雄碎片、大師徽記、大師手稿、黃金、加速、領主裝備。", en: "Hero shards, Master Emblems, Master's Manuscripts, Truegold, speedups, Governor Gear." },
    5: { zh: "鍛造錘、秘銀、零件。", en: "Forgehammers, Mithril, parts." } } },
  "call-of-sovereign": { all: { zh: "擊殺野獸、集結巨獸、採集、招募（黃金鑰匙、白金鑰匙）。", en: "Beasts, Terror rallies, gathering, recruiting (Gold and Platinum Keys)." } },
  "golden-glaives": { all: { zh: "情報任務。前一天的情報照時間表存。", en: "Intel Missions. The day before, save Intel Missions by the timetable." } },
  "defeat-nearby-beasts": { all: { zh: "擊殺附近的野獸。", en: "Defeat the Beasts nearby." } },
  "desert-trial": { all: { zh: "野獸掉爪片，用來找恐狼並集結。", en: "Beasts drop Clawshards; use them to find the Dreadwolf and rally it." } },
  "cesares-fury": { all: { zh: "要用體力，前一天先存。", en: "Uses Stamina: keep some the day before." } },
  "governor-duel": { all: { zh: "每天 10 次挑戰，三隊對三隊。", en: "10 challenges a day, three squads against three." } },
  "hall-of-heroes": { all: { zh: "在超值活動裡：用鑽石換英雄碎片和英雄專屬裝備的零件寶箱。", en: "In Deals: trade Gems for Hero Shards and Hero Exclusive Gear Widget chests." } },
  "grand-defense": { all: {
    zh: "塔防小遊戲：操控領主打叛軍撿金幣，用金幣建造、升級砲台守住據點。過關看據點剩餘血量開挑戰獎勵寶箱；三個寶箱都拿到後可以掃蕩。挑戰要作戰體力，失敗不扣。守護裝備（武器、手套、外套、靴子）用強化錘升級。",
    en: "Tower-defense mini-game: move your Governor to defeat Rebels and collect Gold, then build and upgrade towers to hold the Base. Challenge Reward Chests depend on the Base Health left; with all three, Raid unlocks. Stages cost Battle Stamina (none if you fail). Grand Defense Gear (Weapon, Gloves, Coat, Boots) is upgraded with Grand Defense Hammers.",
    ko: "타워 디펜스 미니게임: 영주로 반군을 처치해 금화를 줍고, 금화로 포탑을 건설·레벨업해 거점을 지켜. 거점의 남은 HP에 따라 도전 보상 보물상자가 열리고, 3개를 모두 받으면 소탕이 해제돼. 스테이지 도전에는 작전 스태미나가 들고, 실패하면 차감되지 않아. 수호 장비(무기, 장갑, 외투, 장화)는 강화 망치로 업그레이드해.",
    pt: "Minijogo de defesa com torres: mova seu Governador para derrotar Rebeldes e coletar ouro, depois construa e melhore torres para proteger a Base. Os Baús de Recompensa de Desafio dependem da Vida restante da Base; com os três, a Varredura é liberada. Desafiar uma fase custa Energia de Combate (nada se perder). O Equipamento da Grande Defesa (Arma, Luvas, Casaco, Botas) é melhorado com Martelos de Grande Defesa.",
    ar: "لعبة دفاع بالأبراج: حرّك حاكمك لهزيمة المتمردين وجمع الذهب، ثم ابنِ الأبراج ورقّها لحماية القاعدة. صناديق مكافآت التحدي حسب صحة القاعدة المتبقية؛ بالصناديق الثلاثة تُفتح الإغارة. تحدي المرحلة يتطلب الطاقة القتالية (لا تُستهلك عند الفشل). عتاد الأبراج الدفاعية (السلاح، القفازات، المعطف، الأحذية) يُرقّى بمطارق معركة الأبراج الدفاعية." } },
  "treasure-raiders": { all: {
    zh: "用鐵鎬挖掘寶藏。尋寶筆記每日任務（00:00 UTC 重置）：訓練／晉升士兵提升實力、發起集結獵殺巨獸、聯盟捐獻、挖掘層數、儲值。",
    en: "Dig for treasure with Pickaxes. Treasure Notes daily missions (reset 00:00 UTC): raise Power by training / promoting troops, call a rally and hunt down a Terror, Alliance Contributions, floors dug, a purchase.",
    ko: "곡괭이로 보물을 발굴해. 보물찾기 노트 일일 임무 (UTC 0시 리셋): 병사 훈련/승급으로 전투력 증가, 괴수 사냥 집결 개시, 연맹 기부, 발굴 층수, 충전.",
    ar: "احفر بحثًا عن الكنوز بالفؤوس. المهام اليومية في ملاحظات الكنز (تُعاد عند 00:00 UTC): رفع القوة عن طريق تدريب/تعزيز القوات، استدعاء حشد لصيد وحش عملاق، مساهمات التحالف، عدد الطوابق المحفورة، عملية دفع.",
    pt: "Cave tesouros com Picaretas. Missões diárias das Observações do Tesouro (reiniciam 00:00 UTC): aumentar o Poder treinando / promovendo tropas, convocar um rally e caçar um Terror, Contribuições à Aliança, andares escavados, uma compra." } },
};
const ovTx = (o) => (o ? o[lang] || o.en || o.zh || "" : "");
function ovLines(r) {   // [{ d: day ms or null, t: text }]
  const o = OV[r.k]; if (!o) return [];
  if (o.dow) { const x = o.dow[new Date(r.st).getUTCDay()]; return x ? [{ d: null, t: ovTx(x) }] : []; }
  if (o.days) return o.days.slice(0, r.days).map((x, i) => ({ d: r.st + i * DAY, t: ovTx(x) }));
  return o.all ? [{ d: null, t: ovTx(o.all) }] : [];
}
function ovTimes(k) {   // our times, as on the to-do list before: "13:00, 22:00 (day 1)"
  const t = ET[k], td = (ET.timeDays || {})[k], bd = (ET.days || {})[k];
  if (!Array.isArray(t) || !t.length) return "";
  const g = (ET.tags || {})[k];
  return t.map((x, i) => x + (Array.isArray(g) && g[i] ? ` ${g[i]}` : "") + (td && td[i] ? ` (${tr("etDay", { n: td[i] })})` : "")).join(", ") + (bd ? ` · ${tr("etDayLbl")} ${bd}` : "") + " UTC";
}
function render() {
  etBearFill(); renderTL();
  const ws = weekStart, we = ws + 7 * DAY, today = utcDay(Date.now());
  $("weekLbl").textContent = tr("week", { a: fmt(ws), b: fmt(we - DAY) });
  $("thisW").classList.toggle("primary", ws === mondayOf(Date.now())); $("nextW").classList.toggle("primary", ws === mondayOf(Date.now()) + 7 * DAY);
  // 📋 overview of the week: every event that runs in it (Mon–Sun), in date order, with what it is about and our times. No to-dos here (🗂️ My workspace).
  const ovRuns = [];
  for (const r of [...runs(ws, we), ...gameExtras(ws, we)].sort((a, b) => a.st - b.st)) {
    if (r.en <= today && ws <= today) continue;   // already over
    const g = ovRuns.find((x) => x.r.k === r.k && r.k === "bear-hunt"); if (g) { g.rr.push(r); continue; }   // Bear Hunt: one block, its days listed
    ovRuns.push({ r, rr: [r] });
  }
  OV_IDS = new Set(ovRuns.filter((x) => !x.r.name).map((x) => x.r.k));
  const OV_OPEN = new Set([...ROOT.querySelectorAll(".ov-ig[open]")].map((d) => d.dataset.id));
  const VAL_OPEN = new Set([...ROOT.querySelectorAll(".ov-val[open]")].map((d) => d.closest(".todo") && d.closest(".todo").dataset.ev));   // 📊 keep open boxes open
  $("todos").innerHTML = ovRuns.length ? ovRuns.map(({ r, rr }) => { const e = byId(r.k) || {}, o = OV[r.k] || {};
    const name = r.name ? "🎮 " + (ovTx(o.name) || gname(r.name)) : evName(r.k);
    const when = rr.length === 1 ? tr("runs", { a: fmt(r.st), b: fmt(r.en - DAY), n: r.days }) : rr.map((x) => fmt(x.st)).join(" · ");
    const now = rr.some((x) => x.st <= today && today < x.en), tm = r.name ? "" : ovTimes(r.k);
    const lines = ovLines(r).map((x) => `<div class="ov-l${x.d === today ? " today" : ""}">${x.d != null ? `<b>${esc(fmt(x.d))}</b> ` : ""}${esc(x.t)}</div>`).join("");
    return `<div class="todo ov${now ? " has-today" : ""}" data-ev="${esc(r.k)}" data-st="${rr.map((x) => x.st).join(" ")}">
      <div style="flex:1;min-width:0">
        <div class="txt"><b>${esc(name)}</b>${runTag(r) ? ` <span style="color:var(--accent);font-weight:600">🪖 ${esc(runTag(r))}</span>` : ""} <span class="when">· ${esc(when)}</span></div>
        ${tm ? `<div class="when">⏰ ${esc(tm)}</div>` : ""}${lines}
        ${window.EVVAL && !r.name ? EVVAL.html(r, today, lang).replace("<details class=\"ov-val\">", `<details class="ov-val"${VAL_OPEN.has(r.k) ? " open" : ""}>`) : ""}
        ${r.name || !(e.ingame || []).length ? "" : `<details class="ov-ig" data-id="${esc(r.k)}"${OV_OPEN.has(r.k) ? " open" : ""}><summary>${esc(tr("igN", { n: e.ingame.length }))}</summary>${igHtml(e)}</details>`}
        ${r.name ? "" : `<div class="acts">${OFFICER.can("events", "edit") ? `<button type="button" class="btn small" data-edit="${esc(r.k)}">${esc(tr("edit"))}</button>` : ""}${["bear-hunt", "mystic-trial", "alliance-rules"].includes(r.k) ? "" : `<button type="button" class="btn small" data-anone="${esc(r.k)}" data-anst="${r.st}">${esc(tr("anOne"))}</button>`}${e.guide ? `<a class="btn small" href="./#/${lang}/${esc(e.guide)}">${esc(tr("toGuide"))}</a>` : ""}</div>`}
      </div>
    </div>`; }).join("") : `<div class="none">${esc(tr("noTodo"))}</div>`;
  renderList();
  renderCal();
  renderTimed(); renderAi();
  exportAdmin();
  jumpToEvent();
}
/* ⏱️ Timed admin reminders: one-off times an officer types in (e.g. "Sanctuary Battle S1 S9 at 13:00 UTC"). Saved inside the
   (encrypted) events file next to the list; each one is sent to the people whose 🔔 covers that event, 10 minutes before. */
const TIMED_LS = "nxs-timed-v1";
let TIMED = (() => { try { return JSON.parse(localStorage.getItem(TIMED_LS)) || []; } catch (e) { return []; } })(), timedDirty = false;
const TT2 = { zh: { h: "⏱️ 定時管理提醒", sub: "一次性的時間（例如遺跡爭奪開打），開始前 10 分鐘通知 🔔 有勾這個活動的人。時間是 UTC。", ev: "活動", label: "內容", date: "日期 (UTC)", hour: "時 (UTC)", add: "＋ 加入", save: "💾 儲存", unsaved: "有變更還沒儲存", saved: "已儲存 ✅", none: "目前沒有定時提醒。", del: "刪除", link: "從連結帶入 {n} 個定時提醒，確認後按「儲存」。" },
  en: { h: "⏱️ Timed admin reminders", sub: "One-off times (e.g. a Sanctuary Battle start). Sent 10 minutes before to the people whose 🔔 covers that event. Times are UTC.", ev: "Event", label: "What", date: "Date (UTC)", hour: "Hour (UTC)", add: "+ Add", save: "💾 Save", unsaved: "Unsaved changes", saved: "Saved ✅", none: "No timed reminders.", del: "Delete", link: "{n} timed reminders came from the link — check them and press Save." } };
const tt2 = (k) => (TT2[lang] || TT2.en)[k];
let timedMsg = "";
function renderTimed() {
  const el = $("ev_timed"); if (!el) return;
  const ed = OFFICER.can("events", "edit"), now = Date.now();
  TIMED = TIMED.filter((t) => t.at > now - 3600000);   // gone 1 h after it started
  const loc = (at) => new Date(at).toLocaleString(LOCALE(lang), { weekday: "short", hour: "2-digit", minute: "2-digit" });
  const evs = (LIST || []).filter((e) => e.id !== "alliance-rules");
  el.innerHTML = `<h2>${esc(tt2("h"))}</h2><div class="muted msg">${esc(tt2("sub"))}</div>`
    + (TIMED.length ? TIMED.slice().sort((a, b) => a.at - b.at).map((t) => `<div class="todo"><div style="flex:1;min-width:0"><div class="txt"><b>${esc(evName(t.ev))}</b> ${esc(t.label || "")}</div>
        <div class="when">⏰ ${esc(new Date(t.at).toISOString().slice(5, 16).replace("T", " "))} UTC · ${esc(loc(t.at))}</div></div>${ed ? `<button type="button" class="btn small" data-tdel="${esc(t.id)}">${esc(tt2("del"))}</button>` : ""}</div>`).join("")
      : `<div class="none">${esc(tt2("none"))}</div>`)
    + (ed ? `<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px"><select class="btn" id="td_ev">${evs.map((e) => `<option value="${esc(e.id)}"${e.id === "sanctuary-battle" ? " selected" : ""}>${esc(evName(e.id))}</option>`).join("")}</select>
        <input id="td_label" maxlength="60" placeholder="${esc(tt2("label"))}" style="flex:1;min-width:120px">
        <input id="td_date" type="date" value="${new Date().toISOString().slice(0, 10)}"><select class="btn" id="td_hour">${Array.from({ length: 24 }, (_, h) => `<option value="${h}">${String(h).padStart(2, "0")}:00</option>`).join("")}</select>
        <button type="button" class="btn" id="td_add">${esc(tt2("add"))}</button>${timedDirty ? `<button type="button" class="btn primary" id="td_save">${esc(tt2("save"))}</button>` : ""}</div>
        <div class="msg">${esc(timedMsg || (timedDirty ? tt2("unsaved") : ""))}</div>` : "");
  if (!ed) return;
  $("td_add").onclick = () => {
    const d = $("td_date").value, h = +$("td_hour").value; if (!d) return;
    const at = Date.parse(d + "T" + String(h).padStart(2, "0") + ":00:00Z"); if (!(at > 0)) return;
    TIMED.push({ id: "t" + Date.now().toString(36), ev: $("td_ev").value, label: $("td_label").value.trim().slice(0, 60), at }); timedDirty = true; timedMsg = ""; renderTimed(); exportAdmin();
  };
  if ($("td_save")) $("td_save").onclick = async () => { if (!LIST) return; const ok = await saveList(LIST, "Timed reminders"); if (ok) { timedDirty = false; timedMsg = tt2("saved"); try { localStorage.setItem(TIMED_LS, JSON.stringify(TIMED)); } catch (e) {} } renderTimed(); };
  el.querySelectorAll("[data-tdel]").forEach((b) => b.onclick = () => { TIMED = TIMED.filter((t) => t.id !== b.dataset.tdel); timedDirty = true; timedMsg = ""; renderTimed(); exportAdmin(); });
}
/* 🏛️ another tab hands over a set of timed reminders (the Map tab: the battle times typed for its 🎯 Sanctuary / Fortress targets — Sherry 2026-11-25,
   "once I type the time it should become a reminder by itself"). The set carries a source; it replaces the earlier set from that source and leaves
   the reminders typed here alone. Saved at once, like 💾 Save. Returns "saved", "same" or "error". */
OFFICER.timedFrom = async (src, items) => {
  if (!OFFICER.can("events", "edit") || !LIST) return "error";
  const now = Date.now(), mine = (items || []).filter((x) => x.at > now).map((x) => ({ id: "m-" + src + "-" + x.key, ev: x.ev, label: String(x.label || "").slice(0, 60), at: x.at, src }));
  const sig = (a) => JSON.stringify(a.map((t) => [t.id, t.ev, t.label, t.at]).sort());
  if (sig(TIMED.filter((t) => t.src === src && t.at > now)) === sig(mine)) return "same";
  const before = TIMED; TIMED = [...TIMED.filter((t) => t.src !== src), ...mine];
  const ok = await saveList(LIST, "Timed reminders (" + src + ")");
  if (!ok) { TIMED = before; return "error"; }
  try { localStorage.setItem(TIMED_LS, JSON.stringify(TIMED)); } catch (e) {}
  renderTimed(); exportAdmin(); return "saved";
};
/* a link like #events?timed=sanctuary-battle@2026-10-16T13:00Z~S1%20S9 pre-fills timed reminders (not saved until Save is pressed) */
function importTimed() {
  if (!OFFICER.can("events", "edit")) return;
  const q = (location.hash.split("?")[1] || ""), v = new URLSearchParams(q).get("timed"); if (!v) return;
  let n = 0;
  for (const part of v.split(",")) {
    const m = part.match(/^([a-z-]+)@(\d{4}-\d\d-\d\dT\d\d:\d\dZ)(?:~(.*))?$/); if (!m) continue;
    const at = Date.parse(m[2]); if (!(at > Date.now()) || TIMED.some((t) => t.ev === m[1] && t.at === at)) continue;
    TIMED.push({ id: "t" + (Date.now() + n).toString(36), ev: m[1], label: (m[3] || "").slice(0, 60), at }); n++;
  }
  if (n) { timedDirty = true; timedMsg = tt2("link").replace("{n}", n); }
  try { history.replaceState(null, "", location.pathname + location.search + "#events"); } catch (e) {}
}
/* #events?ev=swordland-showdown (from an admin reminder notification): scroll to that event's card and flash it once */
let jumped = "";
function jumpToEvent() {
  const ev = new URLSearchParams(location.hash.split("?")[1] || "").get("ev");
  if (!ev || jumped === location.hash) return;
  const card = document.querySelector(`#todos .todo[data-ev="${CSS.escape(ev)}"]`);
  if (!card) return;
  jumped = location.hash;
  setTimeout(() => {
    card.scrollIntoView({ behavior: "smooth", block: "start" });
    card.style.transition = "box-shadow .3s"; card.style.boxShadow = "0 0 0 3px var(--accent, #c8642c)";
    setTimeout(() => (card.style.boxShadow = ""), 2200);
  }, 300);
}
window.addEventListener("hashchange", () => setTimeout(jumpToEvent, 200));
/* 🛠️ Admin reminders: the next 3 weeks of to-dos (not ticked yet) go to this phone's ⏰ timer panel on the main site,
   which turns them into notifications (same browser storage, so it works once the Events tab has been opened here). */
/* 📆 a to-do on several days in a row (Sherry 2026-12-15: "two days, and it counts as something to do on both days"): span = 2..7.
   Each day is its own to-do: its own ✅, its own reminder. Day 1 keeps the old id, the next ones get "-d2", "-d3"… */
const tdSpan = (x) => { const n = Math.round(+x.span || 1); return n >= 2 && n <= 7 ? n : 1; };
/* 📅 the same to-do on several separate days (Sherry 2026-12-15: "when the two days' to-dos are the same, type both days at once"): `also` = the other days.
   The first day keeps the old ids; another day d gets "-x<d>" (and "-d2"… if it also runs several days in a row) */
const tdDays = (x) => [...new Set([Math.round(+x.due || 0), ...(Array.isArray(x.also) ? x.also : []).map((n) => Math.round(+n)).filter((n) => isFinite(n) && n >= -7 && n <= 30)])].sort((a, b) => a - b);
const tdEach = (st, k, i, x) => tdDays(x).flatMap((d) => Array.from({ length: tdSpan(x) }, (_, j) => ({ due: st + (d + j) * DAY, id: `${k}-${isoDay(st)}-${i}${d !== Math.round(+x.due || 0) ? "-x" + d : ""}${j ? "-d" + (j + 1) : ""}` })));
const dayList = (v) => [...new Set(String(v ?? "").split(/[^\d-]+/).filter((n) => n !== "" && n !== "-" && isFinite(+n)).map((n) => Math.max(-7, Math.min(30, Math.round(+n)))))].sort((a, b) => a - b).slice(0, 10);
const dueSet = (o, l) => { o.due = l.length ? l[0] : 0; if (l.length > 1) o.also = l.slice(1); return o; };
function exportAdmin() {
  try {
    const now = Date.now(), today = utcDay(now), items = [], directed = [];
    for (const r of runs(today - 14 * DAY, today + 21 * DAY)) {
      const e = byId(r.k) || {};
      for (const [i, td] of (e.todo || []).entries()) for (const { due, id } of tdEach(r.st, r.k, i, td)) {
        if (due < today || due > today + 21 * DAY || (store.done || {})[id]) continue;
        const names = {}; for (const l of OFFICER_LANGS) { const v = e[l] || (BY_EN[l] && BY_EN[l][e.en]) || ""; if (v) names[l] = v; }
        const am = /^(\d\d):(\d\d)$/.exec(td.at || ""), at = am ? due + (+am[1] * 60 + +am[2]) * 60000 : 0;
        if (am && at <= now) continue;
        if (Array.isArray(td.only) && td.only.length) {   // 👤 only these officers, sent by the Worker (not by this phone)
          const bl = {}; for (const l of OFFICER_LANGS) { const v = td[l] || ""; if (v) bl[l] = String(v).replace(/\*\*/g, "").slice(0, 190); }
          const tl = {}; for (const l of OFFICER_LANGS) tl[l] = `${e.emoji || "📌"} ${names[l] || names.en || e.en || r.k}`;
          directed.push({ id, at: am ? at : due + 12 * 3600000, uids: td.only, title: tl, body: bl }); continue; }
        // 🔔 a to-do with an exact time (e.g. Alliance Championship troop update closes 23:00 → remind 22:30): sent at that time, not at the officer's daily hour
        items.push({ id, ev: r.k, due, ...(am ? { at, lead: 0 } : {}), emoji: e.emoji || "📌", names, title: `${e.emoji || "📌"} ${e.en || r.k}`, body: String(td.en || td.zh || "").replace(/\*\*/g, "").slice(0, 190) });
      }
    }
    for (const t of TIMED) if (t.at > now) { const e = byId(t.ev) || {}; const names = {}; for (const l of OFFICER_LANGS) { const v = e[l] || (BY_EN[l] && BY_EN[l][e.en]) || ""; if (v) names[l] = v; }
      items.push({ id: "t-" + t.id, ev: t.ev, at: t.at, emoji: e.emoji || "⏱️", names, title: `${e.emoji || "⏱️"} ${e.en || t.ev}`, body: t.label || "" }); }
    localStorage.setItem("nxs-admin-todos", JSON.stringify({ updated: now, items }));
    sendDirected(directed.filter((x) => x.at > now));
    window.dispatchEvent(new Event("nxs-admin-todos"));   // the ⏰ panel on this page re-sends the reminders
  } catch (err) {}
}

/* 👤 send the directed to-dos to the Worker (officers who may edit Events only; only when the list changed since the last send from this phone) */
async function sendDirected(list) {
  if (!OFFICER.can("events", "edit") || OFFICER.previewAs) return;
  const ab = OFFICER.authBody(); if (!ab.token) return;
  const key = JSON.stringify(list); let last = ""; try { last = localStorage.getItem("nxs-directed-sent") || ""; } catch (e) {}
  const lastAt = +(last.split("|")[0] || 0); if (last.slice(last.indexOf("|") + 1) === key && Date.now() - lastAt < 6 * 3600000) return;
  try { const r = await fetch(AUTH_API + "/directed", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...ab, items: list }) });
    const j = await r.json().catch(() => ({}));
    if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
    if (j.ok) { try { localStorage.setItem("nxs-directed-sent", Date.now() + "|" + key); } catch (e) {}
      const u = (OFFICER.perms && OFFICER.perms.users) || {}; drMissing = (j.missing || []).map((id) => (u[id] && u[id].name) || id);
      const w = document.getElementById("drWarn"); if (w) { w.hidden = !drMissing.length; w.textContent = fill2(drT("miss"), { n: drMissing.join(", ") }); } }
  } catch (e) {}
}
const fill2 = (s, v) => s.replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
/* 📤 For Claude (Sherry, 2026-11-02): the next 4 weeks of event runs, our times, to-dos (with ✅ / ⬜) and timed reminders as plain text,
   decrypted here in the browser, to paste into a Claude chat that plans the to-dos. No member data — only what this tab shows. */
const AI_T = {
  en: { h: "📤 For Claude", sub: "The next 4 weeks of events, our times, to-dos and their in-game messages as plain text, to paste into a Claude chat that helps plan them. No member data.", make: "📋 Copy for Claude", copied: "Copied ✅ Paste it into the chat.", sel: "Select the text below and copy it.", impH: "📥 Paste back from Claude", impSub: "Paste the NXS-PATCH the Claude chat wrote. You see every change first; nothing is saved until you press ✅.", impCheck: "🔍 Check", impSave: "✅ Save these changes", impLook: "Check the changes below, then save.", impNoEdit: "You can look, but saving needs Events edit rights.", impSaved: "Saved ✅", impNothing: "Nothing would change.", impBad: "This isn't an NXS-PATCH (no readable { … } block)", impNoEv: "No event with the id \"{id}\"", impNoIg: "\"{id}\" has no in-game guide called \"{t}\"", impBadIg: "An in-game guide for \"{id}\" has no title or no text", impBadTodo: "A to-do for \"{id}\" has no text", impIgMissing: "A to-do points at the in-game guide \"{t}\", which doesn't exist", impKey: "\"{id}\": unknown key {k} — only todo, ingame_set, ingame_delete", impList: "\"{id}\": {k} must be a list [ … ]", impIgType: "\"{id}\": a to-do's ig must be a title or a list of titles" },
  zh: { h: "📤 給 Claude", sub: "把接下來 4 週的活動、我們的時間、待辦事項和遊戲內公告變成純文字，貼給處理待辦的 Claude 聊天。不含任何成員資料。", make: "📋 複製給 Claude", copied: "已複製 ✅ 貼到聊天裡就好。", sel: "請選取下面的文字自己複製。", impH: "📥 從 Claude 貼回來", impSub: "把 Claude 聊天寫的 NXS-PATCH 貼進來。會先列出每一處改動，按 ✅ 才會儲存。", impCheck: "🔍 檢查", impSave: "✅ 儲存這些修改", impLook: "看一下下面的修改，沒問題再儲存。", impNoEdit: "可以看，但儲存需要活動分頁的編輯權限。", impSaved: "已儲存 ✅", impNothing: "沒有任何東西會改變。", impBad: "這不是 NXS-PATCH（找不到可讀的 { … }）", impNoEv: "沒有 id 是「{id}」的活動", impNoIg: "「{id}」沒有叫「{t}」的遊戲內小攻略", impBadIg: "「{id}」有一則遊戲內小攻略沒有標題或內容", impBadTodo: "「{id}」有一個待辦沒有文字", impIgMissing: "有待辦指向遊戲內小攻略「{t}」，但這則不存在", impKey: "「{id}」有不認得的欄位 {k}，只能用 todo、ingame_set、ingame_delete", impList: "「{id}」的 {k} 必須是清單 [ … ]", impIgType: "「{id}」待辦的 ig 必須是一個標題或標題清單" },
  ko: { h: "📤 Claude용", sub: "앞으로 4주의 이벤트, 우리 시간, 할 일을 텍스트로 만들어 Claude 채팅에 붙여 넣어요. 멤버 정보는 없어요.", make: "📋 Claude용 복사", copied: "복사됨 ✅ 채팅에 붙여 넣으세요.", sel: "아래 글을 선택해서 복사하세요.", impH: "📥 Claude에서 붙여 넣기", impSub: "Claude 채팅이 쓴 NXS-PATCH를 붙여 넣어요. 바뀌는 곳을 먼저 보여 주고, ✅를 눌러야 저장돼요.", impCheck: "🔍 확인", impSave: "✅ 이 변경 저장", impLook: "아래 변경을 확인하고 저장하세요.", impNoEdit: "볼 수는 있지만 저장하려면 이벤트 편집 권한이 필요해요.", impSaved: "저장됨 ✅", impNothing: "바뀌는 것이 없어요.", impBad: "NXS-PATCH가 아니에요 ({ … } 없음)", impNoEv: "id가 \"{id}\"인 이벤트가 없어요", impNoIg: "\"{id}\"에 \"{t}\" 게임 내 공지가 없어요", impBadIg: "\"{id}\"의 게임 내 공지에 제목이나 내용이 없어요", impBadTodo: "\"{id}\"의 할 일에 내용이 없어요", impIgMissing: "할 일이 없는 게임 내 공지 \"{t}\"를 가리켜요", impKey: "\"{id}\": 모르는 키 {k} — todo, ingame_set, ingame_delete만 가능", impList: "\"{id}\": {k}는 목록 [ … ]이어야 해요", impIgType: "\"{id}\": 할 일의 ig는 제목 하나나 제목 목록이어야 해요" },
  pt: { h: "📤 Para o Claude", sub: "Os eventos, nossos horários e tarefas das próximas 4 semanas em texto, para colar num chat do Claude. Sem dados de membros.", make: "📋 Copiar para o Claude", copied: "Copiado ✅ Cole no chat.", sel: "Selecione o texto abaixo e copie.", impH: "📥 Colar de volta do Claude", impSub: "Cole o NXS-PATCH que o chat do Claude escreveu. Você vê cada mudança antes; nada é salvo até apertar ✅.", impCheck: "🔍 Verificar", impSave: "✅ Salvar estas mudanças", impLook: "Confira as mudanças abaixo e salve.", impNoEdit: "Você pode ver, mas salvar exige permissão de edição em Eventos.", impSaved: "Salvo ✅", impNothing: "Nada mudaria.", impBad: "Isto não é um NXS-PATCH (sem bloco { … })", impNoEv: "Nenhum evento com id \"{id}\"", impNoIg: "\"{id}\" não tem guia do jogo \"{t}\"", impBadIg: "Um guia do jogo de \"{id}\" está sem título ou texto", impBadTodo: "Uma tarefa de \"{id}\" está sem texto", impIgMissing: "Uma tarefa aponta para o guia \"{t}\", que não existe", impKey: "\"{id}\": chave desconhecida {k} — só todo, ingame_set, ingame_delete", impList: "\"{id}\": {k} precisa ser uma lista [ … ]", impIgType: "\"{id}\": o ig de uma tarefa deve ser um título ou uma lista de títulos" },
  ar: { h: "📤 لـ Claude", sub: "فعاليات الأسابيع الأربعة القادمة وأوقاتنا والمهام كنص، لتلصقه في محادثة Claude. بلا بيانات أعضاء.", make: "📋 نسخ لـ Claude", copied: "تم النسخ ✅ الصقه في المحادثة.", sel: "حدّد النص بالأسفل وانسخه.", impH: "📥 لصق من Claude", impSub: "الصق NXS-PATCH الذي كتبته محادثة Claude. ترى كل تغيير أولًا، ولا يُحفظ شيء حتى تضغط ✅.", impCheck: "🔍 فحص", impSave: "✅ حفظ هذه التغييرات", impLook: "راجع التغييرات بالأسفل ثم احفظ.", impNoEdit: "يمكنك المشاهدة، لكن الحفظ يتطلب صلاحية تعديل الفعاليات.", impSaved: "تم الحفظ ✅", impNothing: "لن يتغير شيء.", impBad: "هذا ليس NXS-PATCH (لا توجد كتلة { … })", impNoEv: "لا توجد فعالية بالمعرّف \"{id}\"", impNoIg: "لا يوجد في \"{id}\" دليل باسم \"{t}\"", impBadIg: "دليل في \"{id}\" بلا عنوان أو نص", impBadTodo: "مهمة في \"{id}\" بلا نص", impIgMissing: "مهمة تشير إلى الدليل \"{t}\" وهو غير موجود", impKey: "\"{id}\": مفتاح غير معروف {k} — فقط todo وingame_set وingame_delete", impList: "\"{id}\": يجب أن يكون {k} قائمة [ … ]", impIgType: "\"{id}\": يجب أن يكون ig للمهمة عنوانًا أو قائمة عناوين" } };
const aiT = (k) => (AI_T[lang] || AI_T.en)[k] || AI_T.en[k];
function aiText() {
  const now = Date.now(), today = utcDay(now), end = today + 28 * DAY, L = [];
  const d = (t) => isoDay(t), hm = (t) => new Date(t).toISOString().slice(11, 16);
  L.push(`NXS (Kingshot #2189) — events, our times and officer to-dos, ${d(today)} to ${d(end - DAY)}. All times UTC (Taiwan = UTC+8). Made ${d(now)} ${hm(now)} UTC.`);
  let times = {}; try { times = ET || {}; } catch (e) {}
  const groups = [];   // one block per event; a short repeating event with no to-dos (Bear Hunt) becomes one line with all its dates
  for (const r of runs(today, end)) { let g = groups.find((x) => x.k === r.k); if (!g) groups.push(g = { k: r.k, list: [] }); g.list.push(r); }
  for (const { k, list } of groups) {
    const e = byId(k) || {};
    const t = times[k], td = (times.timeDays || {})[k], bd = (times.days || {})[k];
    const tg = (times.tags || {})[k];
    const tl = Array.isArray(t) && t.length ? " · our times: " + t.map((x, i) => x + (Array.isArray(tg) && tg[i] ? ` ${tg[i]}` : "") + (td && td[i] ? ` (day ${td[i]})` : "")).join(", ") + (bd ? ` · battle on day ${bd}` : "") : "";
    const name = `${e.en || k}${e.zh ? " / " + e.zh : ""} [${k}]`;
    const todoLines = (r) => (e.todo || []).flatMap((x, i) => tdEach(r.st, k, i, x).map((dd) => [x, dd])).map(([x, { due, id }]) => {
      if (due < today || (k === "bear-hunt" && due !== today)) return null;   // 🐻 only today's Bear Hunt tasks
      const txt = String(x.en || x.zh || "").replace(/\*\*/g, "").trim(), zh = x.en && x.zh && x.zh.trim() !== x.en.trim() ? ` / ${String(x.zh).replace(/\*\*/g, "").trim()}` : "";
      return `  ${(store.done || {})[id] ? "✅" : "⬜"} ${d(due)}${x.at ? " " + x.at : ""}${x.until != null && x.until !== "" ? ` (until ${x.until}:00)` : ""}: ${txt}${zh}${igList(x.ig).length ? ` [📋 ${igList(x.ig).join(" | ")}]` : ""}${due === today ? "  ← TODAY" : ""}`;
    }).filter(Boolean);
    if (k === "bear-hunt") { L.push(`\n■ ${name}: ${list.map((r) => d(r.st)).join(", ")}${tl}`); for (const r of list) L.push(...todoLines(r)); continue; }   // one line of dates + only today's tasks
    if (list.length > 1 && list.every((r) => r.days === 1 && !todoLines(r).length)) { L.push(`\n■ ${name}: ${list.map((r) => d(r.st)).join(", ")}${tl}`); continue; }
    for (const r of list) { L.push(`\n■ ${name}${r.k === "officer-project" ? (new Date(r.st).getUTCDay() === 3 ? " (Train Troops version: free)" : " (resource version)") : ""}: ${d(r.st)} – ${d(r.en - DAY)} (${r.days} day${r.days > 1 ? "s" : ""})${tl}`); L.push(...todoLines(r)); }
  }
  // 📋 in-game messages of the events above (once per event, full text), so the planning chat can say which one to post when
  const igs = groups.map(({ k }) => byId(k) || {}).filter((e) => (e.ingame || []).length);
  if (igs.length) {
    L.push("\n\n===== In-game messages (copy-ready, one per ▸) =====");
    for (const e of igs) { L.push(`\n■ ${e.en || e.id}${e.zh ? " / " + e.zh : ""}`); e.ingame.forEach((g, i) => L.push(`▸ ${g.title || "In-game message " + (i + 1)}\n${fillDates(e.id, g.text).trim()}`)); }
  }
  // the same events as data, so an edit can come back as an NXS-PATCH (📥 below): the full to-do list of each event + its guide titles.
  // "due" = days after the event's first day (0 = first day, -1 = the day before); "at" = exact UTC time; "until" = shown until that UTC hour; "ig" = the in-game guide(s) posted for that task: one title, or a list of titles (one copy button each, in order)
  // ingame_with_date_codes = raw text of guides that use {date:+N}, so an edit keeps the codes
  const cur = {}; for (const { k } of groups) { const e = byId(k) || {}; cur[k] = { start: e.start, every: e.every, days: e.days, todo: e.todo || [], ingame_titles: (e.ingame || []).map((g) => g.title) }; const codes = (e.ingame || []).filter((g) => /\{date:/i.test(g.text || "")); if (codes.length) cur[k].ingame_with_date_codes = codes.map((g) => ({ title: g.title, text: g.text })); }
  L.push("\n\n===== Current data (JSON) — for NXS-PATCH edits =====\n" + JSON.stringify(cur));
  const tm = TIMED.filter((t) => t.at > now && t.at < end);
  if (tm.length) { L.push("\n⏱️ Timed reminders:"); for (const t of tm) L.push(`  ${d(t.at)} ${hm(t.at)}: ${(byId(t.ev) || {}).en || t.ev}${t.label ? " — " + t.label : ""}`); }
  return L.join("\n");
}
/* 📥 NXS-PATCH from the Claude chat: { "events": { "<id>": { "todo": [full new list], "ingame_set": [{title,text}], "ingame_delete": [titles] } } }.
   Only the Events tab's own data (to-dos and in-game guides of existing events) can change; nothing is saved until ✅ is pressed. */
function applyPatch(raw) {
  const t = String(raw || ""), a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error(aiT("impBad"));
  let p; try { p = JSON.parse(t.slice(a, b + 1)); } catch (e) { throw new Error(aiT("impBad") + " (" + e.message + ")"); }
  const personal = p && p.personal;   // 🗂️ Sparrow's own workspace items: checked and saved by js/officer/ws.js, apart from the events file
  const evs = (p && p.events) || (personal ? {} : null); if (!evs || typeof evs !== "object") throw new Error(aiT("impBad"));
  const LANGS = ["en", "zh", "ko", "pt", "ar"], clean = (v) => String(v == null ? "" : v).replace(/\r/g, "").trim();
  let next = LIST.map((x) => x), html = "", ids = [];
  for (const [id, ch] of Object.entries(evs)) {
    const old = byId(id); if (!old) throw new Error(aiT("impNoEv").replace("{id}", id));
    const e = JSON.parse(JSON.stringify(old)); e.ingame = e.ingame || []; e.todo = e.todo || [];
    /* strict: a misspelled key ("todos") or a todo that isn't a list used to be skipped silently — the guides saved, the to-dos didn't */
    const bad = Object.keys(ch || {}).filter((k) => !["todo", "ingame_set", "ingame_delete"].includes(k));
    if (bad.length) throw new Error(aiT("impKey").replace("{id}", id).replace("{k}", bad.join(", ")));
    for (const k of ["todo", "ingame_set", "ingame_delete"]) if (ch[k] !== undefined && !Array.isArray(ch[k])) throw new Error(aiT("impList").replace("{id}", id).replace("{k}", k));
    const parts = [];
    for (const title of (Array.isArray(ch.ingame_delete) ? ch.ingame_delete : [])) {
      const i = igIndex(e, title); if (i < 0) throw new Error(aiT("impNoIg").replace("{t}", title).replace("{id}", id));
      parts.push(`<div class="del">− 📋 ${esc(e.ingame[i].title)}</div>`); e.ingame.splice(i, 1);
    }
    for (const g of (Array.isArray(ch.ingame_set) ? ch.ingame_set : [])) {
      const title = clean(g && g.title), text = String((g && g.text) || "").replace(/\r/g, "").trimEnd();
      if (!title || !text.trim()) throw new Error(aiT("impBadIg").replace("{id}", id));
      const i = igIndex(e, title), was = i >= 0 ? e.ingame[i].text : null;
      if (was === text) continue;
      if (i >= 0) e.ingame[i] = { title, text }; else e.ingame.push({ title, text });
      parts.push(`<div class="add">${i >= 0 ? "✏️" : "+"} 📋 ${esc(title)}</div><pre>${esc(text)}</pre>`);
    }
    if (Array.isArray(ch.todo)) {
      const list = ch.todo.map((x) => {
        const o = dueSet({}, dayList([x.due, ...(Array.isArray(x.also) ? x.also : [])].join(",")));
        for (const l of LANGS) if (clean(x[l])) o[l] = clean(x[l]);
        if (!LANGS.some((l) => o[l])) throw new Error(aiT("impBadTodo").replace("{id}", id));
        const am = /^(\d{1,2}):(\d{2})$/.exec(clean(x.at).replace(/[：.．]/g, ":").replace(/^(\d{1,2})(\d{2})$/, "$1:$2")); if (am && +am[1] < 24 && +am[2] < 60) o.at = am[1].padStart(2, "0") + ":" + am[2];
        const u = parseInt(x.until, 10); if (u >= 1 && u <= 24) o.until = u;
        if (tdSpan(x) > 1) o.span = tdSpan(x);
        if (x.ig != null && !(typeof x.ig === "string" || (Array.isArray(x.ig) && x.ig.every((t) => typeof t === "string")))) throw new Error(aiT("impIgType").replace("{id}", id));
        { const l = igList(x.ig); if (l.length === 1) o.ig = l[0]; else if (l.length > 1) o.ig = l; }
        if (x.post) o.post = 1; if (x.ranking) o.ranking = 1;
        return o;
      }).sort((p1, p2) => p1.due - p2.due);
      if (JSON.stringify(list) !== JSON.stringify(e.todo)) {
        const key = (o) => JSON.stringify([tdDays(o), o.at || "", o.en || o.zh || "", igList(o.ig)]), oldK = new Set(e.todo.map(key)), newK = new Set(list.map(key));
        const line = (o) => `${tdDays(o).map((d) => d >= 0 ? "Day " + (d + 1) : d + "d").join(" + ")}${o.at ? " " + o.at : ""}: ${o.zh || o.en || ""}${igList(o.ig).length ? " [📋 " + igList(o.ig).join(" | ") + "]" : ""}`;
        for (const o of e.todo) if (!newK.has(key(o))) parts.push(`<div class="del">− ${esc(line(o))}</div>`);
        for (const o of list) parts.push(`<div class="${oldK.has(key(o)) ? "" : "add"}">${oldK.has(key(o)) ? "· " : "+ "}${esc(line(o))}</div>`);
        e.todo = list;
      }
    }
    for (const o of e.todo) for (const t of igList(o.ig)) if (igIndex(e, t) < 0) parts.push(`<div class="warn">⚠️ ${esc(aiT("impIgMissing").replace("{t}", t))}</div>`);
    if (!parts.length) continue;
    ids.push(id); next = next.map((x) => (x.id === id ? e : x));
    html += `<div class="ev">${esc(evName(id))}</div>${parts.join("")}`;
  }
  return { next, ids, html, personal };
}
function renderAi() {
  const el = $("ev_ai"); if (!el) return;
  // only Sparrow (the first built-in admin, OFFICER.ADMIN_IDS[0]) sees this card — Sherry 2026-11-02; hidden while previewing someone else
  const mine = !!OFFICER.user && OFFICER.user.id === OFFICER.ADMIN_IDS[0] && !OFFICER.previewAs;
  el.hidden = !mine; if (!mine) return;
  try { OFFICER.ensure("ws"); } catch (e) {}   // 🗂️ her own workspace items are part of the text below
  if (!el.dataset.ok) {
    el.dataset.ok = 1;
    el.innerHTML = `<h2>${esc(aiT("h"))}</h2><div class="muted" style="font-size:12.5px;margin-bottom:8px">${esc(aiT("sub"))}</div>
      <div class="row" style="gap:8px;align-items:center"><button type="button" class="btn primary" id="ev_aiCopy">${esc(aiT("make"))}</button><span class="msg" id="ev_aiMsg"></span></div>
      <textarea class="inp" id="ev_aiOut" rows="8" readonly hidden style="width:100%;margin-top:8px;font-size:12px"></textarea>`;
    el.insertAdjacentHTML("beforeend", `<h3 style="margin:16px 0 4px">${esc(aiT("impH"))}</h3><div class="muted" style="font-size:12.5px;margin-bottom:6px">${esc(aiT("impSub"))}</div>
      <textarea class="inp" id="ev_impIn" rows="5" placeholder="NXS-PATCH { … }" style="width:100%;font-size:12px"></textarea>
      <div class="row" style="gap:8px;align-items:center;margin-top:6px"><button type="button" class="btn" id="ev_impCheck">${esc(aiT("impCheck"))}</button><button type="button" class="btn primary" id="ev_impSave" hidden>${esc(aiT("impSave"))}</button><span class="msg" id="ev_impMsg"></span></div>
      <div class="imp-prev" id="ev_impPrev"></div>`);
    let pending = null;
    $("ev_impIn").oninput = () => { pending = null; $("ev_impSave").hidden = true; $("ev_impPrev").innerHTML = ""; $("ev_impMsg").textContent = ""; };
    $("ev_impCheck").onclick = async () => {
      pending = null; $("ev_impSave").hidden = true; $("ev_impPrev").innerHTML = "";
      try { const r = applyPatch($("ev_impIn").value);
        if (r.personal) { if (!OFFICER.ws) await OFFICER.ensure("ws"); r.ws = await OFFICER.ws.patch(r.personal); r.html += r.ws.html; }
        if (!r.html) throw new Error(aiT("impNothing")); pending = r; $("ev_impPrev").innerHTML = r.html; $("ev_impSave").hidden = !OFFICER.can("events", "edit"); $("ev_impMsg").textContent = OFFICER.can("events", "edit") ? aiT("impLook") : aiT("impNoEdit"); }
      catch (err) { $("ev_impMsg").className = "msg warn"; $("ev_impMsg").textContent = "⚠️ " + err.message; return; }
      $("ev_impMsg").className = "msg";
    };
    $("ev_impSave").onclick = async () => {
      if (!pending) return;
      if ((!pending.ids.length || await saveList(pending.next, `Claude edit: ${pending.ids.join(", ")}`)) && (!pending.ws || !pending.ws.html || await pending.ws.apply())) { $("ev_impMsg").className = "msg okmsg"; $("ev_impMsg").textContent = aiT("impSaved"); $("ev_impIn").value = ""; $("ev_impPrev").innerHTML = ""; $("ev_impSave").hidden = true; pending = null; render(); renderList(); }
    };
    $("ev_aiCopy").onclick = async () => {
      let mine = ""; try { mine = OFFICER.ws ? OFFICER.ws.forClaude() : ""; } catch (e) {}
      const t = aiText() + mine, out = $("ev_aiOut"); out.value = t; out.hidden = false;
      try { await navigator.clipboard.writeText(t); $("ev_aiMsg").textContent = aiT("copied"); }
      catch (e) { out.focus(); out.select(); $("ev_aiMsg").textContent = aiT("sel"); }
    };
  }
}

window.addEventListener("nxs-perms", () => { try { renderAi(); } catch (e) {} });

/* ===== calendar: one continuous strip of days (2 weeks back, 10 ahead), scrolls sideways; one bar per event run ===== */
const CAL_BACK = 14, CAL_AHEAD = 70, COLW = 60, CAL_NW = matchMedia("(max-width: 600px)").matches ? 74 : 84;   // CAL_NW: the name column
/* 👑 Kingdom #2189 milestones (server-age unlocks, dates in UTC; English only). Shown as one row on the calendar strip. */
const MILESTONES = (window.KINGDOM_TIMELINE || []).map((m) => ({ t: dayMs(m.d), l: m.en }));   // data/kingdom-timeline.js (also the public "👑 Coming to our kingdom" list)
function renderMilestones() {
  const box = $("msList"); if (!box) return;
  const today = utcDay(Date.now()), next = MILESTONES.filter((m) => m.t >= today);
  box.querySelector("summary").textContent = "👑 " + tr("msTitle") + (next[0] ? ` · ${tr("msNext")}: ${fmt(next[0].t)} ${next[0].l[0]}${next[0].l.length > 1 ? " …" : ""}` : "");
  box.querySelector("div").innerHTML = next.map((m) => `<div class="ms-row" data-ms="${m.t}"><b>${new Date(m.t).getUTCFullYear() !== new Date(today).getUTCFullYear() ? new Date(m.t).getUTCFullYear() + "/" : ""}${esc(fmt(m.t))}</b> <span class="muted">· ${esc(tr("msIn", { n: Math.round((m.t - today) / DAY) }))}</span><div>${m.l.map(esc).join(" · ")}</div></div>`).join("");
}
function renderCal() {
  const cal = $("cal"); if (!cal || !LIST) return;
  renderMilestones();
  const today = utcDay(Date.now()), from = today - CAL_BACK * DAY, to = today + CAL_AHEAD * DAY, n = CAL_BACK + CAL_AHEAD;
  const keepScroll = cal.firstElementChild ? cal.firstElementChild.scrollLeft : null;
  const col = (t) => Math.max(0, Math.min(n, Math.round((t - from) / DAY)));
  let head = "";
  for (let i = 0; i < n; i++) { const d = from + i * DAY, dt = new Date(d), wd = (dt.getUTCDay() + 6) % 7;
    head += `<div class="cd${d === today ? " today" : ""}${wd === 0 ? " mon" : ""}">${dt.getUTCDate() === 1 || i === 0 ? `<em>${dt.getUTCMonth() + 1}/</em>` : ""}${esc(tr("wd")[wd])}<small>${dt.getUTCDate()}</small></div>`; }
  /* one row per event, always the same row (Sherry 2026-12-15: "it looks messy" — the same event used to jump between rows), in groups:
     ⚔️ battles · 🤝 alliance · 🎁 everything else · 🎮 only in the game calendar. The name sits in a column that stays put while you scroll; bars carry no text. */
  const CAL_GRP = [["ally", "🤝", ["castle-battle", "alliance-championship", "swordland-showdown", "tri-alliance-clash", "sanctuary-battle", "viking-vengeance", "cesares-fury", "bear-hunt"]],   // alliance events (Sherry 2026-12-15)
    /* 📈 point events (Sherry 2026-12-15): the three point weeks of the 4-week cycle take turns on ONE row (KvK prep is the 4th, kept with KvK);
       Officer Project and Armament Competition (2 days each, inside those weeks) share the second row */
    ["pts", "📈", ["kvk", "strongest-governor", "alliance-brawl", "alliance-mobilization", "officer-project", "armament-competition"]]];   // KvK on top, right next to the point weeks (Sherry 2026-12-15)
  const PTS_ROW = ["strongest-governor", "alliance-brawl", "alliance-mobilization"], PTS_ROW2 = ["officer-project", "armament-competition"];
  const byK = new Map();
  for (const r of [...runs(from, to), ...gameExtras(from, to)].sort((x, y) => x.st - y.st)) { if (!byK.has(r.k)) byK.set(r.k, []); byK.get(r.k).push(r); }
  const grpOf = (k) => k.startsWith("game:") ? "game" : (CAL_GRP.find((g) => g[2].includes(k)) || ["rest"])[0];
  const order = (k) => { const g = CAL_GRP.find((x) => x[2].includes(k)); return g ? g[2].indexOf(k) : 0; };
  /* 📏 shorter (Sherry 2026-12-15: "tidy, but really too long"): inside each group, events that never overlap share a row — but an event keeps
     the SAME row on the whole strip (worked out over all its runs), so it never jumps around. The name is on the bar again; the group name on the left. */
  /* a 1-day run: the pill grows to fit its name (Sherry 2026-12-15: an emoji-only pill with the name beside it looked broken); room for it is kept in the row */
  const isShort = (r) => !PTS_ROW2.includes(r.k) && Math.max(col(r.st) + 1, col(r.en)) - col(r.st) <= 2;
  const bar = (r) => { const a = col(r.st), b = Math.max(a + 1, col(r.en)), now = r.st <= today && today < r.en, dot = false, sh = isShort(r);   // 🐻 Bear Hunt: a one-day pill with its name, like the other short events (Sherry 2026-12-16: the dot looked too small)
    const tip = `${esc(evName(r.k))} · ${esc(fmt(r.st))}${r.en - r.st > DAY ? " – " + esc(fmt(r.en - DAY)) : ""}${runTag(r) ? " · " + esc(runTag(r)) : ""}`;
    return `<span class="ev bar${dot ? " dot" : ""}${sh ? " short" : ""}${now ? " now" : ""}${r.st < from ? " cont" : ""}${r.en > to ? " more" : ""}" style="grid-column:${a + 2} / ${b + 2}" data-cal="${esc(r.k)}" data-st="${r.st}" title="${tip}">${dot ? "" : esc(evName(r.k)) + (runTag(r) && b - a > 2 ? " 🪖" : "")}</span>`; };   // Officer Project / Armament Competition follow each other on one row: their pills keep their own width (Sherry 2026-12-16: they overlapped)
  let evRows = "";
  for (const [g, icon, txt] of [["ally", "🤝", tr("cgAlly")], ["pts", "📈", tr("cgPts")], ["rest", "🎁", tr("cgRest")], ["game", "🎮", tr("cgGame")]]) {
    const ks = [...byK.keys()].filter((k) => grpOf(k) === g).sort((x, y) => order(x) - order(y) || byK.get(x)[0].st - byK.get(y)[0].st);
    if (!ks.length) continue;
    const lanes = [];   // each lane: the day columns taken [a, b) by its events
    for (const k of ks) { const span = byK.get(k).map((r) => [col(r.st), Math.max(col(r.st) + 1, col(r.en)) + 1]);   // +1: a day's gap between bars
      let L = PTS_ROW.includes(k) ? lanes.find((l) => l.p1) || null : PTS_ROW2.includes(k) ? lanes.find((l) => l.p2) || null : k === "bear-hunt" ? null : lanes.find((l) => !l.bear && span.every(([a, b]) => l.used.every(([c, d]) => b <= c || d <= a)));
      if (!L) { L = { used: [], bars: [], bear: k === "bear-hunt", p1: PTS_ROW.includes(k), p2: PTS_ROW2.includes(k) }; lanes.push(L); }
      L.used.push(...span); L.bars.push(...byK.get(k).map(bar)); }
    evRows += lanes.map((l, i) => `<div class="cr${g === "game" ? " cgame" : ""}"><span class="cn${i ? "" : " cgn"}">${i ? (l.bear ? `<b class="cnb">${esc(evName("bear-hunt"))}</b>` : "") : `${icon} ${esc(txt)}`}</span>${l.bars.join("")}</div>`).join("");
  }
  // milestone row first: a marker on its day, wide enough for a short name (up to the next milestone)
  const ms = MILESTONES.filter((m) => m.t >= from && m.t < to);
  const msRow = ms.length ? `<div class="cr ms"><span class="cn"></span>${ms.map((m, i) => { const a = col(m.t), nx = ms[i + 1] ? col(ms[i + 1].t) : n, b = Math.min(nx, a + 4, n);
    return `<span class="ev ms" style="grid-column:${a + 2} / ${Math.max(a + 1, b) + 1 + (b === a ? 1 : 0)}" data-ms="${m.t}" title="${esc(fmt(m.t) + ": " + m.l.join(" · "))}">👑 ${esc(m.l.length > 1 ? m.l[m.l.length - 1].replace(/ \(.*\)$/, "") + " +" + (m.l.length - 1) : m.l[0])}</span>`; }).join("")}</div>` : "";
  const rows = msRow + evRows;
  // dotted "now" line down the whole strip, at the current UTC time within today's column
  const nowX = CAL_NW + (CAL_BACK + (Date.now() - today) / DAY) * COLW;
  cal.innerHTML = `<div class="cal-scroll"><div class="cal-grid" style="--n:${n};--w:${COLW}px;--nw:${CAL_NW}px"><div class="cal-head"><span class="cn"></span>${head}</div>${rows}<div class="cal-now" style="left:${nowX.toFixed(1)}px" title="${esc(new Date().toISOString().slice(11, 16))} UTC"></div></div></div>`;
  const sc = cal.firstElementChild;
  sc.scrollLeft = keepScroll !== null ? keepScroll : (CAL_BACK - 1) * COLW;
  /* a bar that starts left of the visible part keeps its name in view, just right of the group-name column */
  const bars = [...cal.querySelectorAll(".ev.bar:not(.dot):not(.short)")];   // a short pill is never pushed (its name would leave the pill)
  const pinNames = () => { const L = sc.getBoundingClientRect().left + CAL_NW;
    for (const b of bars) { const off = L - b.getBoundingClientRect().left; b.style.paddingInlineStart = off > 0 ? Math.max(0, Math.min(off, b.offsetWidth - 60)) + 8 + "px" : ""; } };
  sc.addEventListener("scroll", pinNames, { passive: true }); pinNames();
  /* the now line and today's underline hide once they slide under the name column (Sherry 2026-12-16: the line looked odd when scrolled sideways) */
  const nowEl = cal.querySelector(".cal-now"), tdEl = cal.querySelector(".cd.today"), tdX = CAL_NW + CAL_BACK * COLW;
  const hideNow = () => { const x = sc.scrollLeft; if (nowEl) nowEl.hidden = nowX - x < CAL_NW + 2; if (tdEl) tdEl.classList.toggle("under", tdX - x < CAL_NW - 2); };
  sc.addEventListener("scroll", hideNow, { passive: true }); hideNow();
  /* ⤺ scrolled far away: a button brings the strip back to today */
  const home = (CAL_BACK - 1) * COLW, tb = document.createElement("button");
  tb.type = "button"; tb.className = "btn small cal-today"; tb.textContent = "⤺ " + tr("today"); tb.hidden = true;
  tb.onclick = () => sc.scrollTo({ left: home, behavior: "smooth" });
  cal.appendChild(tb);
  const showTb = () => { tb.hidden = Math.abs(sc.scrollLeft - home) < COLW * 3; };
  sc.addEventListener("scroll", showTb, { passive: true }); showTb();
  cal.querySelectorAll("[data-ms]").forEach((b) => b.onclick = () => { if (Date.now() - lpAt < 2500) return;   // open the milestone list at that day
    const d = $("msList"); d.open = true; const r = d.querySelector(`.ms-row[data-ms="${b.dataset.ms}"]`);
    if (r) { r.classList.remove("flash"); void r.offsetWidth; r.classList.add("flash"); r.scrollIntoView({ behavior: "smooth", block: "center" }); }
  });
  /* 📱 long-press a bar = the same details a mouse shows on hover (name · dates) (Sherry 2026-12-16) */
  let lpT = 0, lpTip = null, lpDone = false, lpAt = 0;   // lpAt: when a long-press showed its box — the tap that follows it is ignored (Sherry 2026-12-16)
  const lpHide = () => { clearTimeout(lpT); if (lpTip) { lpTip.remove(); lpTip = null; } };
  cal.querySelectorAll("[data-cal][title], [data-ms][title]").forEach((b) => {
    b.addEventListener("touchstart", (e) => { lpDone = false; lpAt = 0; lpHide(); lpT = setTimeout(() => { lpDone = true; lpAt = Date.now();
      lpTip = document.createElement("div"); lpTip.className = "cal-tip"; lpTip.textContent = b.title; document.body.appendChild(lpTip);
      const r = b.getBoundingClientRect(), w = lpTip.offsetWidth; lpTip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px"; lpTip.style.top = Math.max(8, r.top - lpTip.offsetHeight - 6) + "px"; }, 450); }, { passive: true });
    b.addEventListener("touchmove", lpHide, { passive: true });
    b.addEventListener("touchend", (e) => { clearTimeout(lpT); if (lpDone) { e.preventDefault(); setTimeout(lpHide, 1800); } });
    b.addEventListener("contextmenu", (e) => { if (lpDone) e.preventDefault(); });
  });
  sc.addEventListener("scroll", lpHide, { passive: true });
  const lpJust = () => Date.now() - lpAt < 2500;
  cal.querySelectorAll("[data-cal]").forEach((b) => b.onclick = (ev) => { if (lpJust()) { ev.preventDefault(); return; }
    const id = b.dataset.cal, st = Number(b.dataset.st);
    {   // the run is in the week shown below → its overview card
      const card = ROOT.querySelector(`.todo[data-ev="${CSS.escape(id)}"][data-st~="${st}"]`);
      if (card) { card.classList.remove("flash"); void card.offsetWidth; card.classList.add("flash"); card.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    }
    if (id.startsWith("game:")) { const n = $("calNote"); if (n) { n.hidden = false; n.textContent = `${evName(id)} · ${b.title}`; } return; }
    openEvent(id);
  });
  const gn = $("calGame"); if (gn) { gn.hidden = !(GAME && GAME.updated); if (GAME && GAME.updated) gn.textContent = tr("calGame", { t: GAME.updated.slice(5, 16).replace("T", " ") }); }
  renderGameCmp();
}
/* 🎮 game calendar vs our list (Sherry 2026-12-15: "compare what the game shows with ours: what we have and what we don't") */
/* 🕐 one day in UTC order (Sherry 2026-12-15: "what really happens today, in UTC order: when does what happen, and how far along are we") */
let tlDay = 0;
/* 🏆 Alliance Championship by UTC weekday: [hour, round] — round 0 = alliance rewards, -1 = sign-up closes (Tue 23:00, our calendar; Sherry's post 2026-12-15) */
const AC_FIX = { 2: [[23, -1]], 3: [[0, 1], [12, 2]], 4: [[0, 3], [12, 4]], 5: [[0, 5], [12, 0]] };
function tlTimes(k, n) {   // our times (⏰) that fall on day n of a run: timeDays per time, or one battle day, or every day
  const T = ET[k]; if (!Array.isArray(T) || !T.length) return [];
  const td = (ET.timeDays || {})[k], fd = (ET.days || {})[k];
  if (Array.isArray(td) && td.length) return T.filter((x, i) => td[i] === n);
  return fd > 0 ? (fd === n ? T : []) : T;
}
/* 🏷️ which alliance a time is for (Sherry 2026-12-15: "that 22:00 is nxs's — tell everyone nxs has it today too"): event-times.json "tags": { k: ["NXS", "nxs"] }, one per time */
const etTag = (k, t, n) => { const T = ET[k] || [], g = (ET.tags || {})[k], td = (ET.timeDays || {})[k]; if (!Array.isArray(g)) return "";
  const i = T.findIndex((x, j) => x === t && (!Array.isArray(td) || n == null || td[j] === n)); return i >= 0 ? g[i] || "" : ""; };
function renderTL() {
  const box = $("tlBody"); if (!box || !LIST) return;
  const now = Date.now(), d = utcDay(now) + tlDay * DAY, md = (t) => { const x = new Date(t); return `${x.getUTCMonth() + 1}/${x.getUTCDate()}`; };
  const hm = (t) => new Date(t).toISOString().slice(11, 16);
  $("tlD0").classList.toggle("primary", tlDay === 0); $("tlD1").classList.toggle("primary", tlDay === 1);
  $("tlD0").onclick = () => { tlDay = 0; renderTL(); }; $("tlD1").onclick = () => { tlDay = 1; renderTL(); };
  $("tlLbl").textContent = `${md(d)} ${tr("wd")[(new Date(d).getUTCDay() + 6) % 7]}` + (tlDay === 0 ? ` · ${tr("tlNow", { t: hm(now) })}` : "");
  const on = [], rows = [];
  for (const r of [...runs(d, d + DAY), ...gameExtras(d, d + DAY)].sort((a, b) => a.st - b.st)) {
    if (on.some((x) => x.k === r.k)) continue;
    const n = Math.round((d - r.st) / DAY) + 1, last = r.en - DAY <= d;
    on.push({ k: r.k, txt: `${evName(r.k)}${runTag(r) ? " 🪖 " + runTag(r) : ""}`, sub: `${tr("day", { n, t: r.days })} · ${last ? tr("ends") : tr("tlEnds", { d: md(r.en - DAY) })}` });
    const tms = r.name ? [] : tlTimes(r.k, n);
    if (r.st === d && !tms.length) rows.push({ at: d, txt: `${evName(r.k)} · ${tr("starts")}` });   // an event with our own times that day shows only those (Sherry 2026-12-15)
    for (const t of tms) { const m = /^(\d{1,2}):(\d{2})$/.exec(t), g = etTag(r.k, t, n); if (m) rows.push({ at: d + (+m[1] * 60 + +m[2]) * 60000, txt: evName(r.k) + (g ? ` (${g})` : "") }); }
  }
  /* 🏆 Alliance Championship's fixed rounds (Project doc alliance-championship-schedule-2026-12-02): Wed / Thu / Fri 00:00 and 12:00 UTC, rewards Fri 12:00.
     Each round: 11 h to change lanes, then the battle at 11:00 / 23:00 (Sherry agreed 2026-12-15) — shown as one span row. */
  if (on.some((x) => x.k === "alliance-championship") && !tlTimes("alliance-championship", 1).length) {
    for (const [h, n] of AC_FIX[new Date(d).getUTCDay()] || []) { rows.push({ at: d + h * 3600000, to: n > 0 ? d + (h + 11) * 3600000 : 0, sid: n > 0 ? "r" + n : "", sn: n, txt: `${evName("alliance-championship")} · ${n > 0 ? tr("acR", { n }) : n < 0 ? tr("acClose") : tr("acRw")}` });
      if (n > 0) rows.push({ at: d + (h + 11) * 3600000, eid: "r" + n, txt: `${evName("alliance-championship")} · ${tr("acB", { n })}` }); }   // a round: lanes can be changed for 11 h, then the 1-h battle (Sherry 2026-12-15: "write it as a span: from when to when lanes can be changed")
  }
  for (const t of TIMED) if (t.at >= d && t.at < d + DAY) rows.push({ at: t.at, txt: `🔔 ${evName(t.ev)}${t.label ? " · " + t.label : ""}` });
  rows.sort((a, b) => a.at - b.at || (a.eid ? -1 : 0) - (b.eid ? -1 : 0));
  const dur = (ms) => { const m = Math.round(ms / 60000), h = Math.floor(m / 60); return h ? `${h}h ${m % 60}m` : `${m}m`; };
  /* ⏳ a span (Alliance Championship's 11-h lane-change window): a start row ("12:00 → 23:00") and a battle row, nothing drawn across the rows in
     between (Sherry 2026-12-15: a rail through them made the Bear Hunts look like part of it). While it runs, the ▶ now line says so and how long is left. */
  const spans = rows.filter((x) => x.sid);
  const nowTxt = () => { const sp = spans.find((x) => x.at <= now && now < x.to);
    return esc(tr("tlNow", { t: hm(now) })) + (sp ? ` · <b>${esc(evName("alliance-championship") + " · " + tr("acNow", { n: sp.sn }))}</b> <span class="tl-live">${esc(tr("tlLeft", { t: dur(sp.to - now) }))}</span>` : ""); };
  let html = "", nowShown = tlDay !== 0;
  for (const x of rows) {
    if (!nowShown && x.at > now) { html += `<div class="tl-now">▶ ${nowTxt()}</div>`; nowShown = true; }
    const end = x.to || x.at, past = tlDay === 0 && end <= now, mid = tlDay === 0 && x.to && x.at <= now && now < x.to;
    html += `<div class="tl-row${past ? " past" : ""}"><b class="tl-t">${hm(x.at)}</b><span class="tl-x">${esc(x.txt)}${x.to ? ` <span class="muted">→ ${hm(x.to)}</span>` : ""}</span><span class="muted tl-s${mid ? " tl-live" : ""}">${tlDay === 0 ? esc(past ? tr("tlDone") : mid ? tr("tlLeft", { t: dur(x.to - now) }) : tr("tlIn", { t: dur(x.at - now) })) : ""}</span></div>`;
  }
  if (!nowShown && rows.length) html += `<div class="tl-now">▶ ${nowTxt()}</div>`;
  box.innerHTML = (rows.length ? html : `<p class="muted">${esc(tr("tlNone"))}</p>`)
    + `<h3 style="font-size:.95rem;margin:12px 0 4px">${esc(tr("tlOn"))}</h3>`
    + (on.length ? on.map((x) => `<div class="ov-l">${esc(x.txt)} <span class="muted">· ${esc(x.sub)}</span></div>`).join("") : `<p class="muted">${esc(tr("none"))}</p>`);
}
setInterval(() => { const c = $("tlCard"); if (c && c.offsetParent) renderTL(); }, 60000);
function renderGameCmp() {
  const box = $("gcCard"); if (!box) return;
  if (!GAME || !GAME.events || !LIST) { box.hidden = true; return; }
  box.hidden = false;
  const md = (t) => { const d = new Date(t); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; }; const when = (t) => (t ? tr(t > Date.now() ? "gcNext" : "gcLast", { d: md(t) }) : "");
  const both = new Map(), fresh = [];
  for (const [name, g] of Object.entries(GAME.events)) { if (GAME_PARTS(name, g.cat)) continue;
    const rs = g.runs || [], last = rs.length ? Math.max(...rs.map((r) => r[0] * 1000)) : 0, m = gameMatch(name);
    if (m && m.e) { const o = both.get(m.e.id); if (!o || o.last < last) both.set(m.e.id, { e: m.e, name, last }); }
    else fresh.push({ name, last }); }
  const ours = LIST.filter((e) => !both.has(e.id) && !gameRunsOf(e).length);
  const li = (main, sub) => `<li>${esc(main)}${sub ? ` <span class="muted">· ${esc(sub)}</span>` : ""}</li>`;
  const sec = (h, items) => `<h3 style="font-size:.95rem;margin:10px 0 4px">${esc(h)}</h3><ul style="margin:0;padding-inline-start:20px">${items.join("") || "<li class=\"muted\">—</li>"}</ul>`;
  const byLast = (a, b) => b.last - a.last;
  box.querySelector("summary").textContent = tr("gcTitle");
  box.querySelector("div").innerHTML =
    sec(tr("gcNew", { n: fresh.length }), fresh.sort(byLast).map((x) => li(`🎮 ${gname(x.name)}`, when(x.last)))) +
    sec(tr("gcBoth", { n: both.size }), [...both.values()].sort(byLast).map((x) => li(evName(x.e.id), when(x.last)))) +
    sec(tr("gcOurs", { n: ours.length }), ours.map((e) => li(evName(e.id), ""))) +
    `<p class="muted" style="font-size:12.5px;margin:10px 0 0">${esc(tr("gcNote"))}</p>`;
}

/* ===== event list with in-game guides ===== */
function schedText(e) {
  if (!e.start || !(e.every > 0)) return tr("noSched");
  return e.every === 1 ? `${tr("every1")} · ${fmt(dayMs(e.start))}` : tr("sched", { e: e.every, s: fmt(dayMs(e.start)), d: e.days });
}
const noteOf = (e) => {
  const n = (lang === "zh" ? e.noteZh || e.note : lang === "en" ? e.note || e.noteZh : e[NOTE_KEY()] || ptOf(e.note) || e.noteZh) || "";
  // Bear Hunt's times always follow "⏰ Our event times" (the note's "13:00 & 22:00" is swapped for the saved times)
  const t = e.id === "bear-hunt" && typeof ET !== "undefined" && ET["bear-hunt"];
  return t && t.length ? n.replace(/\d{1,2}:\d{2}(\s*(?:&|和|,|、|e|و)\s*\d{1,2}:\d{2})*/, t.join(lang === "zh" ? " 和 " : lang === "pt" ? " e " : lang === "ar" ? " و " : lang === "ko" ? ", " : " & ")) : n;
};
/* 📖 one event's in-game guides: copy each message (✏️ edits one message in place) — on 📋 Event overview and under "Other events" */
/* 📋 one in-game guide. A guide may be several chat messages (Sherry 2027-01-01: "確實有需要分成兩則的那種" — e.g. "Harvest Festival 1/2" and "2/2"):
   a line with only --- in the text starts the next message. Each message gets its own count (the game takes 512 characters) and its own Copy. */
const igParts = (text) => String(text == null ? "" : text).split(/\r?\n[ \t]*-{3,}[ \t]*(?:\r?\n|$)/).map((x) => x.trim()).filter(Boolean);
OFFICER.igParts = igParts;
const igCount = (tx) => { const n = [...tx].length; return `<span class="sched"${n > 512 ? ' style="color:#c0392b;font-weight:700"' : ""}>· ${n} ${esc(tr("chars"))}${n > 512 ? " ⚠️ 512" : ""}</span>`; };
function igOne(e, g, i) {
  const P = igParts(fillDates(e.id, g.text)), ed = `<button type="button" class="btn small" data-igedit="${esc(e.id)}:${i}">✏️</button>`, cp = (p) => `<button type="button" class="btn small" data-copy="${esc(e.id)}:${i}${p == null ? "" : ":" + p}">${esc(tr("copy"))}</button>`;
  if (P.length < 2) return `
        <div class="ig"><div class="head"><span>${esc(g.title || tr("fIngame"))} ${igCount(P[0] || "")}</span><span class="row" style="flex:none">${ed}${cp()}</span></div>
        <pre>${esc(P[0] || "")}</pre></div>`;
  return `
        <div class="ig"><div class="head"><span>${esc(g.title || tr("fIngame"))} <span class="sched">· ${esc(tr("igMsgs", { n: P.length }))}</span></span><span class="row" style="flex:none">${ed}</span></div>
        ${P.map((tx, p) => `<div class="head" style="margin-top:${p ? 10 : 4}px"><span class="muted">${p + 1}/${P.length} ${igCount(tx)}</span><span class="row" style="flex:none">${cp(p)}</span></div><pre>${esc(tx)}</pre>`).join("")}</div>`;
}
Object.assign(T.en, { igMsgs: "{n} messages", igSplit: "Several chat messages in one guide: put a line with only --- between them. Each one is counted and copied on its own (the game takes 512 characters)." });
Object.assign(T.zh, { igMsgs: "{n} 則訊息", igSplit: "一份攻略要分成好幾則聊天訊息時：在兩則之間放一行只有 --- 的線。每一則會各自計算字數、各自複製（遊戲一則最多 512 字）。" });
Object.assign(T.pt, { igMsgs: "{n} mensagens", igSplit: "Várias mensagens de chat num só guia: coloque uma linha só com --- entre elas. Cada uma é contada e copiada à parte (o jogo aceita 512 caracteres)." });
Object.assign(T.ar, { igMsgs: "{n} رسائل", igSplit: "عدة رسائل دردشة في دليل واحد: ضع سطراً فيه --- فقط بينها. كل رسالة تُعدّ وتُنسخ وحدها (اللعبة تقبل 512 حرفاً)." });
Object.assign(T.ko, { igMsgs: "메시지 {n}개", igSplit: "한 공략을 여러 채팅 메시지로 나눌 때: 메시지 사이에 --- 만 있는 줄을 넣어요. 메시지마다 글자 수를 따로 세고 따로 복사해요 (게임은 512자까지)." });
const igHtml = (e) => (e.ingame || []).length ? e.ingame.map((g, i) => igOne(e, g, i)).join("") : `<div class="none" style="margin:8px 0">${esc(tr("noIg"))}</div>`;
let OV_IDS = new Set();   // events shown on 📋 Event overview this week — the rest go under "Other events"
/* 📋 one list (Sherry 2026-12-15: the overview and "📋 Events & in-game guides" overlapped): the week's events are on the overview with their guides;
   every other event (not this week, or no fixed dates: Alliance rules, Mystic Trial…) is folded under "Other events" */
function renderList() {
  const open = new Set([...ROOT.querySelectorAll(".evrow[open]")].map((d) => d.dataset.id));
  const ordered = [...LIST.filter((e) => e.id === "alliance-rules"), ...LIST.filter((e) => e.id !== "alliance-rules")].filter((e) => !OV_IDS.has(e.id));
  if ($("evOtherT")) $("evOtherT").textContent = tr("otherEv", { n: ordered.length });
  if ($("evOther")) $("evOther").hidden = !ordered.length;
  if ($("evSetT")) $("evSetT").textContent = tr("setT");
  $("evList").innerHTML = ordered.map((e) => `
    <details class="evrow" data-id="${esc(e.id)}"${open.has(e.id) ? " open" : ""}>
      <summary><span><b>${esc(evName(e.id))}</b><br><span class="sched">${esc(schedText(e))}${noteOf(e) ? " · " + localTimes(esc(noteOf(e)), lang) : ""}</span></span>
        <span class="muted">${(e.ingame || []).length ? "📋 " + (e.ingame || []).length : ""}</span></summary>
      ${(e.ingame || []).length ? e.ingame.map((g, i) => igOne(e, g, i)).join("") : `<div class="none" style="margin:8px 0">${esc(tr("noIg"))}</div>`}
      <div class="row">${e.guide ? `<a class="btn small" href="./#/${lang}/${esc(e.guide)}">${esc(tr("toGuide"))}</a>` : ""}<button type="button" class="btn small" data-edit="${esc(e.id)}">${esc(tr("edit"))}</button></div>
    </details>`).join("");
}
function openEvent(id) {
  const d = ROOT.querySelector(`.ov-ig[data-id="${CSS.escape(id)}"]`) || ROOT.querySelector(`.evrow[data-id="${CSS.escape(id)}"]`);
  if (!d) return;
  if (d.classList.contains("evrow") && $("evOther")) $("evOther").open = true;
  d.open = true; d.classList.remove("flash"); void d.offsetWidth; d.classList.add("flash");
  d.scrollIntoView({ behavior: "smooth", block: "start" });
}
async function copyText(t, btn) {
  try { await navigator.clipboard.writeText(t); }
  catch (e) { const ta = document.createElement("textarea"); ta.value = t; ROOT.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (x) {} ta.remove(); }
  const old = btn.textContent; btn.textContent = tr("copied"); setTimeout(() => { btn.textContent = old; }, 1500);
}
ROOT.addEventListener("click", (ev) => {
  const o = ev.target.closest("[data-open]"); if (o) { ev.preventDefault(); return openEvent(o.dataset.open); }
  const a1 = ev.target.closest("[data-anone]"); if (a1) { ev.preventDefault(); return anOne(a1.dataset.anone, +a1.dataset.anst); }
  const c = ev.target.closest("[data-copy]"); if (c) { ev.preventDefault(); const [id, i, p] = c.dataset.copy.split(":"), full = fillDates(id, byId(id).ingame[+i].text), P = igParts(full); return copyText(p != null && P[+p] ? P[+p] : P.length === 1 ? P[0] : full, c); }
  if (!OFFICER.can("events", "edit") && ev.target.closest("[data-edit],[data-igedit],[data-edtodo]")) { ev.preventDefault(); return; }   // 👁️ read-only
  const ed = ev.target.closest("[data-edit]"); if (ed) { ev.preventDefault(); return openEditor(ed.dataset.edit); }
  const ie = ev.target.closest("[data-igedit]"); if (ie) { ev.preventDefault(); return igInline(ie); }
  const et = ev.target.closest("[data-edtodo]"); if (et) { ev.preventDefault(); openEditor(et.dataset.edtodo);   // straight to the action items of that event
    requestAnimationFrame(() => { const l = $("edTodos").previousElementSibling || $("edTodos"); l.scrollIntoView({ block: "start" }); }); return; }
});

/* edit one in-game message right in the list */
function igInline(btn) {
  const [id, i] = btn.dataset.igedit.split(":"); const box = btn.closest(".ig"); const g = byId(id).ingame[+i];
  box.innerHTML = `<input class="inp" data-k="title" value="${esc(g.title || "")}" placeholder="${esc(tr("igTitle"))}">
    <textarea class="inp" data-k="text" style="margin-top:6px;min-height:200px;line-height:1.45">${esc(g.text)}</textarea>
    <div class="row" style="justify-content:flex-end;margin-top:6px"><span class="sched" data-k="n"></span><button type="button" class="btn small" data-k="cancel">${esc(tr("cancel"))}</button><button type="button" class="btn small primary" data-k="save">${esc(tr("save"))}</button></div>`;
  const ta = box.querySelector('[data-k="text"]'), n = box.querySelector('[data-k="n"]');
  const count = () => { n.textContent = `${[...ta.value].length} ${tr("chars")}`; }; count(); ta.oninput = count; ta.focus();
  box.querySelector('[data-k="cancel"]').onclick = () => { render(); openEvent(id); };
  box.querySelector('[data-k="save"]').onclick = async () => {
    const e = { ...byId(id), ingame: byId(id).ingame.map((x, j) => (j === +i ? { title: box.querySelector('[data-k="title"]').value.trim(), text: ta.value.replace(/\r/g, "").trimEnd() } : x)) };
    if (await saveList(LIST.map((x) => (x.id === id ? e : x)), `Edit in-game guide: ${e.en || e.zh}`)) { render(); openEvent(id); }
  };
}

/* ===== editor ===== */
let editing = null;   // id of the event being edited, or null for a new one
let edIgTitles = [];   // the in-game guide titles of the event being edited (for each to-do's 📋 picker)
/* 👤 "Only remind" (Sherry 2026-11-04: the Alliance Championship 22:30 reminder for Armada only): the chosen officers get this to-do
   from the Worker itself (to every phone where they turned notifications on with their Discord login), nobody else does. */
const DR = { en: { lbl: "👤 Only remind", all: "everyone (by 🔔)", hint: "Only these people get this reminder — sent by the server to every phone where they turned on notifications (no other set-up). Others don't get it.", miss: "⚠️ No phone with notifications on for: {n} — they won't get 👤 reminders until they turn notifications on (💬 Board or ⏰ on the main site, logged in with Discord)." },
  zh: { lbl: "👤 只提醒", all: "所有人（照 🔔）", hint: "只有勾的人會收到這個提醒——由伺服器直接推到他們開過通知的每一支手機（不用另外設定），其他人不會收到。", miss: "⚠️ 這些人沒有開通知的手機：{n}——要等他們用 Discord 登入開了通知（💬 留言板或主網站 ⏰）才收得到 👤 提醒。" },
  pt: { lbl: "👤 Só avisar", all: "todos (pelo 🔔)", hint: "Só essas pessoas recebem este lembrete — enviado pelo servidor a todo celular onde ativaram notificações (sem outra configuração). Os outros não recebem.", miss: "⚠️ Sem celular com notificações para: {n} — só recebem lembretes 👤 depois de ativar notificações (💬 Quadro ou ⏰ no site, com login do Discord)." },
  ar: { lbl: "👤 التذكير فقط لـ", all: "الجميع (حسب 🔔)", hint: "هؤلاء فقط يتلقون هذا التذكير — يرسله الخادم إلى كل هاتف فعّلوا فيه الإشعارات (بلا إعداد آخر). الآخرون لا يتلقونه.", miss: "⚠️ لا يوجد هاتف بإشعارات مفعّلة لـ: {n} — لن تصلهم تذكيرات 👤 حتى يفعّلوا الإشعارات (💬 اللوحة أو ⏰ في الموقع، بتسجيل Discord)." },
  ko: { lbl: "👤 이 사람만 알림", all: "모두 (🔔 기준)", hint: "체크한 사람만 이 알림을 받아 — 서버가 알림을 켠 모든 폰으로 바로 보내 (다른 설정 필요 없음). 다른 사람은 안 받아.", miss: "⚠️ 알림 켠 폰이 없는 사람: {n} — Discord로 로그인해서 알림을 켜야 (💬 게시판이나 메인 사이트 ⏰) 👤 알림을 받아." } };
const drT = (k) => (DR[lang] || DR.en)[k] || DR.en[k];
const drUsers = () => { const u = (OFFICER.perms && OFFICER.perms.users) || {}; return Object.entries(u).map(([id, x]) => ({ id, name: (x && x.name) || id })).sort((a, b) => a.name.localeCompare(b.name)); };
let drMissing = [];
function todoRow(td = {}) {
  const sel = (v) => `<select class="inp" data-k="ig" style="width:auto;max-width:100%"><option value="">${esc(dayT("igNone"))}</option>${[...new Set([...edIgTitles, ...(v ? [v] : [])])].map((t) => `<option${t === v ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  const igSel = `<label class="due" style="margin-top:6px;flex-wrap:wrap">${esc(dayT("igLink"))} ${[...igList(td.ig), ""].map(sel).join("")}</label>`;   // one picker per guide, in order + an empty one to add the next
  return `<div class="sub todo-ed">
    <div class="row"><label class="due">${esc(tr("dueLbl"))} <input class="inp" data-k="due" inputmode="numeric" placeholder="0, 2" value="${esc(tdDays(td).join(", "))}" style="width:90px"></label><label class="due">${esc(tr("spanLbl"))} <input class="inp" type="number" min="1" max="7" data-k="span" value="${esc(td.span ?? 1)}" style="width:60px"></label><label class="due">${esc(tr("untilLbl"))} <input class="inp" type="number" min="1" max="24" data-k="until" value="${esc(td.until ?? "")}" style="width:60px"></label><label class="due">${esc(tr("atLbl"))} <input class="inp" data-k="at" value="${esc(td.at ?? "")}" placeholder="22:30" autocomplete="off" autocapitalize="off" maxlength="5" style="width:70px"></label><button type="button" class="btn small" data-rm>${esc(tr("remove"))}</button></div>
    <textarea class="inp" data-k="txt" rows="2" placeholder="${esc(tr("tdTxt"))}" data-orig="${esc(txt(td))}" data-keep="${esc(JSON.stringify(Object.fromEntries(OFFICER_LANGS.map((l) => [l, td[l]]))))}" data-had="${td[lang] ? 1 : 0}" style="margin-top:6px;width:100%;min-height:0;resize:vertical">${esc(txt(td) || td[lang === "zh" ? "en" : "zh"] || "")}</textarea>
    <div class="row" style="justify-content:flex-start;font-size:13px;margin-top:6px"><label><input type="checkbox" data-k="post"${td.post ? " checked" : ""}> ${esc(tr("tdPost"))}</label><label><input type="checkbox" data-k="ranking"${td.ranking ? " checked" : ""}> ${esc(tr("tdRank"))}</label></div>
    ${igSel}
    ${(() => { const on = new Set(td.only || []), us = drUsers(); return us.length ? `<details class="dr-ed"${on.size ? " open" : ""}><summary>${esc(drT("lbl"))}: <b>${on.size ? esc(us.filter((x) => on.has(x.id)).map((x) => x.name).join(", ")) : esc(drT("all"))}</b></summary>
      <div class="muted" style="font-size:12px;margin:4px 0">${esc(drT("hint"))}</div><div class="dr-list">${us.map((x) => `<label><input type="checkbox" data-only="${esc(x.id)}"${on.has(x.id) ? " checked" : ""}> ${esc(x.name)}</label>`).join("")}</div></details>` : ""; })()}
  </div>`;
}
function igRow(g = {}) {
  return `<div class="sub ig-ed">
    <div class="row"><input class="inp" data-k="title" placeholder="${esc(tr("igTitle"))}" value="${esc(g.title || "")}" style="flex:1"><button type="button" class="btn small" data-rm>${esc(tr("remove"))}</button></div>
    <textarea data-k="text" placeholder="${esc(tr("igText"))}" style="margin-top:6px">${esc(g.text || "")}</textarea>
    <div class="muted ig-split" style="font-size:12px;margin-top:4px">${esc(tr("igSplit"))}</div>
  </div>`;
}
function openEditor(id) {
  editing = id;
  const e = id ? byId(id) : { emoji: "📅", en: "", zh: "", start: isoDay(utcDay(Date.now())), every: 7, days: 1, guide: "", note: "", todo: [], ingame: [] };
  $("edTitle").textContent = tr(id ? "editEv" : "newEv");
  $("edEmoji").value = e.emoji || ""; $("edName").value = nm(e);
  const fixed = !!(e.start && e.every > 0);
  $("edFixed").checked = fixed; $("edSched").hidden = !fixed;
  $("edStart").value = e.start || isoDay(utcDay(Date.now())); showStart(); $("edEvery").value = e.every || 7; $("edDays").value = e.days || 1;
  $("edNote").value = noteOf(e);
  $("edGuide").innerHTML = `<option value="">${esc(tr("noGuide"))}</option>` + Object.entries(GUIDE_LIST).map(([k, g]) => `<option value="${k}">${g.e} ${esc(nm(g))}</option>`).join("");
  $("edGuide").value = e.guide || "";
  edIgTitles = (e.ingame || []).map((g) => g.title).filter(Boolean);
  $("edTodos").innerHTML = (e.todo || []).map(todoRow).join("");
  $("edIgs").innerHTML = (e.ingame || []).map(igRow).join("");
  $("edDel").hidden = !id; $("edMsg").textContent = "";
  $("editor").hidden = false; $("editor").scrollTop = 0;
}
/* first day: typed as YYYY-MM-DD (so it never shows in the phone's own language); 📅 opens the phone's date picker */
function showStart() {
  const v = $("edStart").value.trim(), ok = /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(dayMs(v));
  $("edStartTxt").textContent = ok ? fmt(dayMs(v)) : "";
}
$("edStart").oninput = showStart;
$("edPick").onclick = () => {
  const p = $("edPicker"); if (/^\d{4}-\d\d-\d\d$/.test($("edStart").value)) p.value = $("edStart").value;
  try { p.showPicker(); } catch (e) { p.focus(); p.click(); }
};
$("edPicker").onchange = () => { if ($("edPicker").value) { $("edStart").value = $("edPicker").value; showStart(); } };
$("edFixed").onchange = () => { $("edSched").hidden = !$("edFixed").checked; };
/* 📋 picking a guide in the last (empty) picker adds another empty one, so a task can post several guides in order */
const igPick = (ev) => {
  const sl = ev.target.closest('select[data-k="ig"]'); if (!sl) return;
  const all = [...sl.parentElement.querySelectorAll('select[data-k="ig"]')];
  if (sl === all[all.length - 1] && sl.value) { const n = sl.cloneNode(true); n.value = ""; sl.after(n); }
};
$("edTodos").addEventListener("change", igPick);
$("edAddTodo").onclick = () => $("edTodos").insertAdjacentHTML("beforeend", todoRow({ due: -1 }));
$("edAddIg").onclick = () => $("edIgs").insertAdjacentHTML("beforeend", igRow());
$("editor").addEventListener("click", (ev) => { const r = ev.target.closest("[data-rm]"); if (r) r.closest(".sub").remove(); });
$("edCancel").onclick = () => { $("editor").hidden = true; };
/* the to-do rows of one box (the event editor, or an event in 🗂️ My workspace — Sherry 2026-12-15: to-dos are edited there) */
function readTodos(box) {
  return [...box.querySelectorAll(".todo-ed")].map((r) => {
    const g = (k) => r.querySelector(`[data-k="${k}"]`);
    const t = g("txt"), v = t.value.trim();
    let o = dueSet({}, dayList(g("due").value));
    if (v === (t.dataset.orig || "")) { const k = JSON.parse(t.dataset.keep || "{}"); for (const l of OFFICER_LANGS) if (k[l]) o[l] = k[l]; if (!OFFICER_LANGS.some((l) => o[l])) o[lang] = v; }
    else o[lang] = v;   // edited → the other languages just show this text (no translation needed)
    if (g("post").checked) o.post = 1; if (g("ranking").checked) o.ranking = 1; { const l = [...r.querySelectorAll('[data-k="ig"]')].map((x) => x.value).filter(Boolean); if (l.length === 1) o.ig = l[0]; else if (l.length > 1) o.ig = l; }
    const u = parseInt(g("until").value, 10); if (u >= 1 && u <= 24) o.until = u;
    { const n = Math.round(+(g("span") || {}).value || 1); if (n >= 2 && n <= 7) o.span = n; }
    { const only = [...r.querySelectorAll("[data-only]:checked")].map((x) => x.dataset.only); if (only.length) o.only = only; }
    const am = String(g("at").value || "").trim().replace(/[：.．\s]/g, ":").replace(/^(\d{1,2})(\d{2})$/, "$1:$2").match(/^(\d{1,2}):(\d{2})$/);   // 22:30, 22.30, 2230 all work (a phone number pad has no ":")
      if (am && +am[1] < 24 && +am[2] < 60) o.at = am[1].padStart(2, "0") + ":" + am[2];   // (2026-11-18: this stood behind the comment above since 2026-11-02, so saving an event in the editor dropped every to-do's clock time)
    return o;
  }).filter((o) => OFFICER_LANGS.some((l) => o[l]));
}
function readEditor() {
  const e = editing ? { ...byId(editing) } : {};
  // only the page language is edited; the other language's text is kept as it was
  const other = lang === "en" ? "zh" : "en";
  const was = nm(e);
  e.emoji = $("edEmoji").value.trim(); const name = $("edName").value.trim();
  if (!name) throw new Error(tr("needName"));
  if (name !== was || e[lang]) e[lang] = name;   // pt: an untouched built-in name stays a display-only translation
  if (!e[other]) e[other] = name;
  if ($("edFixed").checked) {
    e.start = $("edStart").value.trim(); e.every = Math.round(+$("edEvery").value); e.days = Math.round(+$("edDays").value);
    if (!/^\d{4}-\d\d-\d\d$/.test(e.start) || isNaN(dayMs(e.start)) || !(e.every > 0) || !(e.days > 0)) throw new Error(tr("needSched"));
  } else { e.start = ""; e.every = 0; e.days = 0; }
  const nv = $("edNote").value.trim();
  if (nv !== noteOf(e)) e[NOTE_KEY()] = nv;
  e.guide = $("edGuide").value;
  e.todo = readTodos(ROOT.querySelector("#edTodos"));
  e.ingame = [...ROOT.querySelectorAll("#edIgs .ig-ed")].map((r) => ({ title: r.querySelector('[data-k="title"]').value.trim(), text: r.querySelector('[data-k="text"]').value.replace(/\r/g, "").trimEnd() })).filter((g) => g.text);
  if (!e.id) { const base = (e.en || "event").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "event"; let id = base, n = 2; while (byId(id)) id = base + "-" + n++; e.id = id; }
  return e;
}
$("edSave").onclick = async () => {
  let e; try { e = readEditor(); } catch (err) { $("edMsg").textContent = err.message; return; }
  const next = editing ? LIST.map((x) => (x.id === editing ? e : x)) : [...LIST, e];
  if (await saveList(next, `${editing ? "Edit" : "Add"} event: ${e.en || e.zh}`)) { $("editor").hidden = true; render(); openEvent(e.id); }
};
$("edDel").onclick = async () => {
  if (!editing || !confirm(tr("confirmDel"))) return;
  const name = evName(editing);
  if (await saveList(LIST.filter((x) => x.id !== editing), `Delete event: ${name}`)) { $("editor").hidden = true; render(); }
};

/* ===== GitHub (same key and password as the Post tab) ===== */
const { b64ToUtf8, utf8ToB64 } = OFFICER.util;
const gh = (method, path, body, token = TOKEN) => OFFICER.gh(method, path, body, token);   // shared (js/officer/core.js)
let POST_KEY_BLOB = null;   // post-key.json as read by the password check, reused here (one download instead of two)
async function loadToken() {
  try {
    const blob = POST_KEY_BLOB || await (await fetch("data/post-key.json?t=" + Date.now(), { cache: "no-store" })).json();
    const dec = (b) => Uint8Array.from(atob(b.replace(/\s/g, "")), (c) => c.charCodeAt(0));
    const key = await OfficerData.pbkdf(OFFICER_PW, blob.salt, blob.iter, ["decrypt"]);
    TOKEN = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: dec(blob.iv) }, key, dec(blob.data)));
  } catch (e) { TOKEN = null; }
}
async function saveList(next, message) {
  const m = $("saveMsg"), em = $("edMsg");
  if (!TOKEN) { em.textContent = tr("noKey"); return false; }
  em.textContent = ""; m.className = "msg"; m.textContent = tr("saving");
  const sched = {};
  for (const e of next) if (e.start && e.every > 0 && e.days > 0) sched[e.id] = { anchor: e.start, periodDays: e.every, activeDays: e.days };
  const file = { v: 1, updated: new Date().toISOString(), sched, data: await OfficerData.seal({ events: next, timed: TIMED }) };
  try {
    const r = await gh("PUT", EV_PATH, { message: message.slice(0, 120), content: utf8ToB64(JSON.stringify(file, null, 1) + "\n"), sha: FILE_SHA || undefined, branch: BRANCH });
    FILE_SHA = r && r.content ? r.content.sha : FILE_SHA;
    LIST = next; OfficerData.cacheSet("events", next); m.className = "msg okmsg"; m.textContent = tr("saved"); return true;
  } catch (err) {
    const k = err.message === "auth" ? "errAuth" : err.message === "busy" ? "errBusy" : "errNet";
    m.className = "msg warn"; m.textContent = tr(k); em.textContent = tr(k); return false;
  }
}

function applyTexts() {
  document.documentElement.lang = HTML_LANG(lang);
  ROOT.querySelectorAll("[data-t]").forEach((el) => { const v = tr(el.dataset.t); if (/UTC/.test(v)) el.innerHTML = localTimes(esc(v), lang); else el.textContent = v; });
  if ($("anGen")) { $("anGen").textContent = tr("anGen"); $("anCopy").textContent = tr("anCopy"); }
  anRelabel();
}
/* 📣 the draft's menus, ticks, guide buttons and counter follow a language switch (the draft text itself stays English — it goes into the game) */
function anRelabel() {
  const f = $("anFmt"); if (!f) return;
  f.options[0].text = tr("anFmtTL"); f.options[1].text = tr("anFmtList");
  const dv = $("anDays").value; anDaysOpts(); $("anDays").value = dv;
  if (anOn) { const n = +dv || (anFmt === "tl" ? 1 : 3), rs = anFmt === "tl" ? anRuns(n, true) : anRuns(n); anPickHtml(rs); anGuides(rs); }
  if ($("anText").value) anCount();
}
function setLang(l) { lang = l; store.lang = lang; save(); applyTexts(); if (LIST) render(); if (window.BUFFS) BUFFS.setLang(l); if (window.RALLYTIME) RALLYTIME.setLang(l); };
$("nextW").onclick = () => { weekStart = mondayOf(Date.now()) + 7 * DAY; render(); };
$("thisW").onclick = () => { weekStart = mondayOf(Date.now()); render(); };
/* ===== 📣 announcement draft: "UPCOMING KEY EVENTS" from the event list + our times (the game allows 300 characters) ===== */
const AN_SKIP = new Set(["bear-hunt", "mystic-trial", "alliance-rules"]);   // every-other-day / no fixed date → not news
const AN_FOOT = "\n\nFull Guides:\n• Website: https://tinyurl.com/NXS2189\n• Discord: https://discord.gg/5RakbEK5RS";
/* events whose earlier days are only the officers' business (Sanctuary Battle: sign-up Tue–Thu is Sparrow's job; members only need Friday's battle — Sherry 2026-12-15) */
const AN_LAST = new Set(["sanctuary-battle"]);
const WDAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const anHour = (t) => { const [h, m] = t.split(":"); return +m ? `${+h}:${m}` : String(+h); };
let anOn = null;   // event ids ticked for the draft (null = defaults)
function anRuns(nDays, tl) {
  const today = utcDay(Date.now()), end = today + nDays * DAY, out = [];
  for (const r of runs(today, end)) { if ((tl ? r.k !== "bear-hunt" && AN_SKIP.has(r.k) : AN_SKIP.has(r.k)) || r.en <= today || out.some((x) => x.k === r.k)) continue; out.push(r); }
  return out;
}
const anName = (k) => { const e = byId(k) || {}; return e.en || (EVENTS[k] || {}).en || k; };
function anLine(r) { return `• ${anName(r.k)}: ${anWhen(r)}.`; }
function anWhen(r) {
  const T = ET[r.k] || [], td = (ET.timeDays || {})[r.k], fd = (ET.days || {})[r.k];
  const wd = (t) => WDAY[new Date(t).getUTCDay()];
  if (AN_LAST.has(r.k)) return wd(r.en - DAY);
  let when;
  if (T.length && td) when = T.map((t, i) => [t, td[i]]).sort((a, b) => a[1] - b[1]).map(([t, d]) => `${wd(r.st + (d - 1) * DAY)} ${anHour(t)} UTC`).join(" & ");
  else if (T.length && T.length <= 2 && (fd > 0 || r.days === 1)) when = `${wd(r.st + ((fd > 0 ? fd : 1) - 1) * DAY)} ${T.map(anHour).join(" & ")} UTC`;
  else when = r.days > 1 ? `${wd(r.st)}–${wd(r.en - DAY)}` : wd(r.st);   // many time slots (Eternity's Reach): just the day
  return when;
}
/* 📣 on a to-do card: a single-event reminder (one event, its days and our times) to paste in game */
function anOne(k, st) {
  const r = runs(st, st + DAY).find((x) => x.k === k && x.st === st) || anRuns(7).find((x) => x.k === k); if (!r) return;
  const md = (t) => { const d = new Date(t); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; };
  const dates = r.days > 1 ? `${md(r.st)} – ${md(r.en - DAY)}` : md(r.st);
  let when = anWhen(r); const T = ET[k] || []; if (T.length && !/UTC/.test(when)) when += ` — ${T.map(anHour).join(", ")} UTC`;   // many slots: list them all here
  $("anText").value = `📢 ${anName(k).toUpperCase()}\n\n${dates}: ${when}.` + AN_FOOT; anCount();
  $("anCard").open = true; $("anCard").scrollIntoView({ block: "start", behavior: "smooth" }); $("anText").focus();
}
/* 📅 the draft as a day-by-day timeline (Sherry 2026-12-15, her post that day: "📅 TUESDAY 12/15 (UTC)" then "3:00-18:00 Eternity's Reach", "13:00 Viking Vengeance", "23:00 Alliance Championship sign-up closes") */
let anFmt = (() => { try { return localStorage.getItem("nxs-an-fmt") === "list" ? "list" : "tl"; } catch (e) { return "tl"; } })();
const anHM = (t) => { const x = new Date(t); return `${x.getUTCHours()}:${String(x.getUTCMinutes()).padStart(2, "0")}`; };
function anDayItems(d, keys) {   // what happens on UTC day d for the ticked events: [{ at, txt }] (at -1 = no set time: first in the list)
  const out = [], seen = new Set();
  for (const r of runs(d, d + DAY)) { if (seen.has(r.k) || (keys && !keys.has(r.k))) continue; seen.add(r.k);
    const n = Math.round((d - r.st) / DAY) + 1, name = anName(r.k), TT = tlTimes(r.k, n), T = TT.map((t) => d + (+t.slice(0, 2) * 60 + +t.slice(3)) * 60000).sort((a, b) => a - b);
    if (T.length > 3) out.push({ at: T[0], txt: `${anHM(T[0])}-${anHM(T[T.length - 1])} ${name}` });   // many slots (Eternity's Reach): first–last
    else if (T.length) TT.forEach((t) => { const at = d + (+t.slice(0, 2) * 60 + +t.slice(3)) * 60000, g = etTag(r.k, t, n); out.push({ at, txt: `${anHM(at)} ${name}${g ? ` (${g})` : ""}` }); });
    else if (r.k === "alliance-championship") for (const [h, rn] of AC_FIX[new Date(d).getUTCDay()] || []) out.push({ at: d + h * 3600000, txt: rn > 0 ? `${anHM(d + h * 3600000)}-${anHM(d + (h + 11) * 3600000)} ${name} round ${rn}: lane changes, battle ${anHM(d + (h + 11) * 3600000)}` : `${anHM(d + h * 3600000)} ${name} ${rn < 0 ? "sign-up closes" : "rewards"}` });
    if (AN_LAST.has(r.k)) { if (r.en - DAY === d && !TIMED.some((t) => t.ev === r.k && t.at >= d && t.at < d + DAY)) out.push({ at: -1, txt: name }); continue; }   // only the battle day matters to members
    if (!T.length && r.st === d && r.k !== "alliance-championship") out.push({ at: -1, txt: r.days > 1 ? `${name} (until ${WDAY[new Date(r.en - DAY).getUTCDay()]})` : name });
  }
  for (const t of TIMED) if (t.at >= d && t.at < d + DAY && (!keys || keys.has(t.ev))) out.push({ at: t.at, txt: `${anHM(t.at)} ${anName(t.ev)}${t.label ? " " + t.label : ""}` });
  return out.sort((a, b) => a.at - b.at);
}
function anTL(nDays, keys) {
  const today = utcDay(Date.now()), md = (t) => { const x = new Date(t); return `${x.getUTCMonth() + 1}/${x.getUTCDate()}`; }, parts = [];
  for (let i = 0; i < nDays; i++) { const d = today + i * DAY, it = anDayItems(d, keys); if (!it.length) continue;
    parts.push(`📅 ${WDAY[new Date(d).getUTCDay()].toUpperCase()} ${md(d)} (UTC)\n\n` + [...new Set(it.map((x) => x.txt))].join("\n")); }
  return parts.join("\n\n");
}
function anMake(nDays) {
  const today = utcDay(Date.now()), rs = anFmt === "tl" ? anRuns(nDays, true) : anRuns(nDays);
  if (anFmt === "tl") {
    if (!anOn) {   // default: everything with a set time or starting in the window, as many as fit in 300 characters
      anOn = new Set(); const len = () => [...anTL(nDays, anOn)].length;
      const pri = (r) => ((ET[r.k] || []).length ? 0 : r.k === "alliance-championship" ? 2 : 1);   // our set times first, then events that start, Alliance Championship's rounds last
      for (const r of [...rs].sort((a, b) => pri(a) - pri(b))) { const has = anDayItems(today, new Set([r.k])).length || r.st >= today; if (has) { anOn.add(r.k); if (len() > 300) anOn.delete(r.k); } }
    }
    anPickHtml(rs); anGuides(rs);
    return anTL(nDays, anOn) || "📅";
  }
  // default: events that start in this window (long ones already running are off) — tick / untick above
  if (!anOn) {   // default: events that start in this window, as many as fit in 300 characters (long ones already running are off)
    anOn = new Set(); const len = () => [..."UPCOMING KEY EVENTS\n\n" + rs.filter((r) => anOn.has(r.k)).map(anLine).join("\n") + AN_FOOT].length;
    for (const r of rs) if (r.st >= today) { anOn.add(r.k); if (len() > 300) anOn.delete(r.k); }
  }
  anPickHtml(rs);
  anGuides(rs);
  const lines = rs.filter((r) => anOn.has(r.k)).map(anLine);
  return "UPCOMING KEY EVENTS\n\n" + (lines.length ? lines.join("\n") : "•") + AN_FOOT;
}
function anPickHtml(rs) {
  $("anPick").innerHTML = rs.map((r) => { const e = byId(r.k) || EVENTS[r.k] || {}; return `<label class="row" style="gap:4px;font-size:13px;display:inline-flex;margin:2px 8px 2px 0"><input type="checkbox" data-anpick="${esc(r.k)}"${anOn.has(r.k) ? " checked" : ""}> ${esc((e.emoji || "") + " " + (nm(e) || r.k))}</label>`; }).join("");
}
/* 📋 the ticked events' in-game guides, pulled up under the draft: tick the messages (or parts) you want and add them to the text */
let anIgOpen = null;
function anGuides(rs) {
  let box = $("anGuides"); if (!box) { box = document.createElement("div"); box.id = "anGuides"; box.style.marginTop = "6px"; $("anPick").after(box); }
  const evs = rs.filter((r) => anOn.has(r.k)).map((r) => byId(r.k)).filter((e, i, a) => e && (e.ingame || []).length && a.indexOf(e) === i);
  if (!evs.length) { box.innerHTML = ""; return; }
  if (anIgOpen && !evs.some((e) => e.id === anIgOpen)) anIgOpen = null;
  box.innerHTML = `<div class="muted" style="font-size:12.5px;margin-bottom:4px">${esc(tr("anGuides"))}</div><div class="row" style="gap:6px;flex-wrap:wrap">${evs.map((e) => `<button type="button" class="btn small${anIgOpen === e.id ? " primary" : ""}" data-anig="${esc(e.id)}">📋 ${esc((e.emoji || "") + " " + nm(e))}</button>`).join("")}</div>`
    + (anIgOpen ? `<div class="an-ig" style="margin-top:6px;padding:8px 10px;border:1px solid var(--rule);border-radius:10px">${byId(anIgOpen).ingame.map((g, i) => `<label style="display:block;margin:4px 0;font-size:13px"><input type="checkbox" data-anigm="${i}"> <b>${esc(g.title || tr("anMsg", { n: i + 1 }))}</b> <span class="muted">· ${[...fillDates(anIgOpen, g.text || "")].length}</span><pre style="white-space:pre-wrap;margin:2px 0 0 22px;font:inherit;font-size:12.5px;color:var(--text-muted)">${esc(fillDates(anIgOpen, g.text || ""))}</pre></label>`).join("")}<button type="button" class="btn small primary" data-anigadd="1" style="margin-top:4px">${esc(tr("anAdd"))}</button></div>` : "");
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("#anGuides [data-anig], #anGuides [data-anigadd]"); if (!b) return;
  e.preventDefault();
  if (b.dataset.anig) { anIgOpen = anIgOpen === b.dataset.anig ? null : b.dataset.anig; anGuides(anRuns(+$("anDays").value || 3, anFmt === "tl")); return; }
  const picked = [...document.querySelectorAll("#anGuides [data-anigm]:checked")].map((c) => fillDates(anIgOpen, (byId(anIgOpen).ingame[+c.dataset.anigm] || {}).text || "")).filter(Boolean);
  if (!picked.length) return;
  const t = $("anText"); t.value = t.value.replace(/\s+$/, "") + "\n\n" + picked.join("\n\n"); anCount(); t.focus();
});
function anCount() { const n = [...$("anText").value].length, c = $("anCount"); c.textContent = tr(n > 300 ? "anOver" : "anCount", { n }); c.style.color = n > 300 ? "#b3261e" : ""; }
function anFill() { $("anText").value = anMake(+$("anDays").value || (anFmt === "tl" ? 1 : 3)); anCount(); }
const anDaysOpts = () => { const v = anFmt === "tl" ? [1, 2, 3] : [3, 5, 7]; $("anDays").innerHTML = v.map((n) => `<option value="${n}">${esc(n === 1 ? tr("anToday") : tr("anDays", { n }))}</option>`).join(""); };
{ const f = document.createElement("select"); f.className = "inp"; f.id = "anFmt"; f.style.cssText = "width:auto;height:36px;box-sizing:border-box;padding-top:0;padding-bottom:0";
  f.innerHTML = `<option value="tl">${esc(tr("anFmtTL"))}</option><option value="list">${esc(tr("anFmtList"))}</option>`; f.value = anFmt;
  f.onchange = () => { anFmt = f.value; try { localStorage.setItem("nxs-an-fmt", anFmt); } catch (e) {} anOn = null; anDaysOpts(); anFill(); };
  $("anDays").before(f); }
anDaysOpts();
$("anCard").addEventListener("toggle", () => { if ($("anCard").open && !$("anText").value) anFill(); });
$("anGen").onclick = anFill; $("anDays").onchange = () => { anOn = null; anFill(); };
$("anPick").addEventListener("change", (e) => { const k = e.target.dataset.anpick; if (!k) return; if (e.target.checked) anOn.add(k); else anOn.delete(k); anFill(); }); $("anText").oninput = anCount;
$("anCopy").onclick = (e) => copyText($("anText").value, e.target);
$("addEv").onclick = () => openEditor(null);
// On Sunday, open on next week (that's when the weekly planning happens)
function defaultWeek() { const now = Date.now(); const m = mondayOf(now); return new Date(utcDay(now)).getUTCDay() === 0 ? m + 7 * DAY : m; }

/* ===== troop limits shown in the guides ({=bear} / {=rally}) → data/limits.json (plain, public) ===== */
const LIM_PATH = "data/limits.json";
let LIM = { bear: 90000, rally: 70080 }, limSha = null;
async function loadLimits() {
  try {
    if (TOKEN) { const f = await gh("GET", LIM_PATH); if (f) { limSha = f.sha; LIM = { ...LIM, ...JSON.parse(b64ToUtf8(f.content)) }; } }
    else { const r = await fetch(LIM_PATH + "?t=" + Date.now(), { cache: "no-store" }); if (r.ok) LIM = { ...LIM, ...(await r.json()) }; }
  } catch (e) {}
  $("limBear").value = LIM.bear; $("limRally").value = LIM.rally;
}
async function saveLimits() {
  const m = $("limMsg"), b = parseInt($("limBear").value, 10), r = parseInt($("limRally").value, 10);
  if (!(b > 0) || !(r > 0)) { m.className = "msg warn"; m.textContent = tr("limBad"); return; }
  if (!TOKEN) { m.className = "msg warn"; m.textContent = tr("limNoKey"); return; }
  m.className = "msg"; m.textContent = tr("limSaving");
  const next = { bear: b, rally: r };
  try {
    for (let attempt = 0; ; attempt++) {
      try { const res = await gh("PUT", LIM_PATH, { message: `Troop limits: Bear Hunt ${b}, rallies ${r}`, content: utf8ToB64(JSON.stringify(next) + "\n"), sha: limSha || undefined, branch: BRANCH });
        limSha = res && res.content ? res.content.sha : limSha; break; }
      catch (e) { if (e.message !== "busy" || attempt) throw e; const f = await gh("GET", LIM_PATH); limSha = f ? f.sha : null; }
    }
    LIM = next; m.className = "msg okmsg"; m.textContent = tr("limSaved");
  } catch (e) { m.className = "msg warn"; m.textContent = tr(e.message === "auth" ? "limNoKey" : "limErr"); }
}
/* ===== our event times (UTC) → data/event-times.json (plain, public): home page Today card + everyone's ⏰ reminders ===== */
const ET_PATH = "data/event-times.json";
const ET_KEYS = [["bear-hunt", "🐻"], ["swordland-showdown", "⚔️"], ["tri-alliance-clash", "🔱"], ["viking-vengeance", "🧯"], ["cesares-fury", "🗡️"], ["eternity-reach", "⛏️"]];
let ET = { "bear-hunt": ["13:00", "22:00"], "swordland-showdown": ["02:00", "14:00"], "tri-alliance-clash": ["14:00", "21:00"], "viking-vengeance": ["14:00", "23:00"], "cesares-fury": ["22:35"], "eternity-reach": ["03:00", "05:00", "11:00", "14:00", "16:00", "18:00", "21:00"],
  days: { "swordland-showdown": 7, "tri-alliance-clash": 6, "viking-vengeance": 3, "cesares-fury": 1 } }, etSha = null;
async function loadEventTimes() {
  try {
    if (TOKEN) { const f = await gh("GET", ET_PATH); if (f) { etSha = f.sha; ET = { ...ET, ...JSON.parse(b64ToUtf8(f.content)) }; } }
    else { const r = await fetch(ET_PATH + "?t=" + Date.now(), { cache: "no-store" }); if (r.ok) ET = { ...ET, ...(await r.json()) }; }
  } catch (e) {}
  $("etGrid").innerHTML = ET_KEYS.map(([k, e]) => {
    const len = (LIST && byId(k) && byId(k).days) || (EVENTS[k] && EVENTS[k].days) || { "swordland-showdown": 7, "tri-alliance-clash": 6, "viking-vengeance": 3, "cesares-fury": 3 }[k] || 1, cur = (ET.days || {})[k];
    const td = (ET.timeDays || {})[k];   // each time on its own day: shown as 22:00@1, 13:00@3
    const tg = (ET.tags || {})[k], gOf = (i) => (Array.isArray(tg) && tg[i] ? " " + tg[i] : "");   // "22:00@1 nxs": the alliance after the time
    const val = td ? (ET[k] || []).map((t, i) => [t, td[i], gOf(i)]).sort((a, b) => a[1] - b[1]).map(([t, d, g]) => t + "@" + d + g).join(", ") : (ET[k] || []).map((t, i) => t + gOf(i)).join(", ");
    const day = td ? `<span class="et-sub">${esc(tr("etPerDay"))}</span>` : k === "bear-hunt" ? `<span class="et-sub">${esc(tr("etBearNext"))}</span><input class="inp" type="date" data-etbear>` : `<span class="et-sub">${esc(tr("etDayLbl"))}</span><select class="inp" data-etday="${k}">${Array.from({ length: len }, (_, i) => `<option value="${i + 1}"${cur === i + 1 ? " selected" : ""}>${esc(tr("etDay").replace("{n}", i + 1).replace("{t}", len))}</option>`).join("")}<option value="0"${cur === 0 ? " selected" : ""}>${esc(tr("etDayAll"))}</option></select>`;
    return `<label><span>${e} ${esc((EVENTS[k] && nm(EVENTS[k])) || (k === "bear-hunt" ? (lang === "zh" ? "狩獵巨熊" : ptOf("Bear Hunt")) : k))}</span><input class="inp" data-et="${k}" value="${esc(val)}" autocomplete="off" autocapitalize="off" placeholder="13:00, 22:00">${day}</label>`; }).join("");
  etBearFill();
  if (LIST && $("evList")) renderList();
}
/* the next Bear Hunt day (UTC), from Bear Hunt's schedule on this tab */
function etBearNext() {
  const b = LIST && byId("bear-hunt");
  if (!b || !b.start || !(b.every > 0)) return "";
  const s = dayMs(b.start), today = utcDay(Date.now());
  if (today <= s) return b.start;
  const k = Math.floor((today - s) / DAY / b.every), last = s + k * b.every * DAY;
  return isoDay(today - last < (b.days || 1) * DAY ? last : last + b.every * DAY);
}
function etBearFill() {
  const el = $("etGrid") && $("etGrid").querySelector("[data-etbear]");
  if (!el || el === document.activeElement || el.dataset.touched) return;
  const v = etBearNext(); el.value = v; el.dataset.was = v; el.disabled = !v;
  el.oninput = () => (el.dataset.touched = "1");
}
async function saveEventTimes() {
  const m = $("etMsg"), next = {};
  for (const inp of $("etGrid").querySelectorAll("[data-et]")) {
    const parts = inp.value.replace(/\s*@\s*/g, "@").split(/[,，\s]+/).filter(Boolean), out = [];
    for (const p0 of parts) { if (/^(NXS|nxs|nXs)$/.test(p0) || /^L[1-3]$/i.test(p0)) { if (out.length) out[out.length - 1][2] = /^L/i.test(p0) ? p0.toUpperCase() : p0; continue; }   // an alliance name, or a Legion (L1 / L2 / L3), after a time tags it
      const p = p0.replace(/[：.．]/g, ":").replace(/^(\d{1,2})(\d{2})(?=@|$)/, "$1:$2"), x = p.match(/^(\d{1,2})(?::(\d{2}))?(?:@(\d{1,2}))?$/); if (!x || +x[1] > 23 || +(x[2] || 0) > 59 || (x[3] != null && +x[3] < 1)) { m.className = "msg warn"; m.textContent = tr("etBad"); return; }
      out.push([String(+x[1]).padStart(2, "0") + ":" + (x[2] || "00"), x[3] != null ? +x[3] : null]); }
    if (!out.length) { m.className = "msg warn"; m.textContent = tr("etBad"); return; }
    out.sort((a, b) => a[0].localeCompare(b[0]) || (a[1] || 0) - (b[1] || 0));
    next[inp.dataset.et] = out.map((o) => o[0]);
    if (out.some((o) => o[2])) (next.tags = next.tags || {})[inp.dataset.et] = out.map((o) => o[2] || "");
    // "13:00@3" = that time only on day 3 of the event (Viking: two battles on different days)
    if (out.some((o) => o[1] != null)) { const sel = $("etGrid").querySelector(`[data-etday="${inp.dataset.et}"]`), d0 = sel ? +sel.value || 1 : 1; (next.timeDays = next.timeDays || {})[inp.dataset.et] = out.map((o) => o[1] ?? d0); }
  }
  next.days = {};
  for (const sel of $("etGrid").querySelectorAll("[data-etday]")) next.days[sel.dataset.etday] = +sel.value;
  if (!TOKEN) { m.className = "msg warn"; m.textContent = tr("limNoKey"); return; }
  m.className = "msg"; m.textContent = tr("limSaving");
  try {
    for (let attempt = 0; ; attempt++) {
      try { const res = await gh("PUT", ET_PATH, { message: "Event times: " + Object.entries(next).filter(([k, v]) => Array.isArray(v)).map(([k, v]) => k + " " + v.join("/") + (next.days[k] ? " (day " + next.days[k] + ")" : next.days[k] === 0 ? " (every day)" : "")).join(", "), content: utf8ToB64(JSON.stringify(next) + "\n"), sha: etSha || undefined, branch: BRANCH });
        etSha = res && res.content ? res.content.sha : etSha; break; }
      catch (e) { if (e.message !== "busy" || attempt) throw e; const f = await gh("GET", ET_PATH); etSha = f ? f.sha : null; }
    }
    ET = next; m.className = "msg okmsg"; m.textContent = tr("etSaved");
    // Bear Hunt moved to another day: restart its schedule from the new date (home page, calendar, to-dos and ⏰ reminders all follow)
    const bd = $("etGrid").querySelector("[data-etbear]"), b = LIST && byId("bear-hunt");
    if (bd && b && bd.value && bd.value !== bd.dataset.was) {
      const moved = LIST.map((e) => (e.id === "bear-hunt" ? { ...e, start: bd.value } : e));
      if (await saveList(moved, "Bear Hunt moved: next Bear day " + bd.value)) { delete bd.dataset.touched; bd.dataset.was = bd.value; render(); m.textContent = tr("etSaved") + " " + tr("etBearMoved").replace("{d}", fmt(dayMs(bd.value))).replace("{e}", b.every); }
      else { m.className = "msg warn"; m.textContent = tr("errNet"); }
    } else if (LIST) renderList();
  } catch (e) { m.className = "msg warn"; m.textContent = tr(e.message === "auth" ? "limNoKey" : "limErr"); }
}
async function init() {
  applyTexts();
  OFFICER_PW = OFFICER.pw; TOKEN = OFFICER.token;
  loadLimits(); $("limSave").onclick = saveLimits;
  loadEventTimes(); $("etSave").onclick = saveEventTimes;
  // 0) the copy remembered in this tab (from an earlier visit) is shown right away …
  fetch("data/game-events.json?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.events) { GAME = j; if (LIST) render(); } }).catch(() => {});   // 🎮 the game's own calendar
  importTimed();   // ⏱️ a link with timed reminders (kept even when the saved list is unchanged)
  const remembered = OfficerData.cacheGet("events");
  if (remembered) { LIST = seedTodos(remembered); $("ev_app").hidden = false; if (weekStart === null) weekStart = defaultWeek(); render(); }
  // 1) … then the saved list (fresh copy from GitHub when the key works, otherwise the site's copy)
  let file = null, fresh = null;
  try {
    if (TOKEN) { const f = await gh("GET", EV_PATH); if (f) { FILE_SHA = f.sha; file = JSON.parse(b64ToUtf8(f.content)); } }
    else { const r = await fetch(EV_PATH + "?t=" + Date.now(), { cache: "no-store" }); if (r.ok) file = await r.json(); }
    if (file && file.data) { const d = await OfficerData.open(file.data); fresh = d && d.events; if (d && Array.isArray(d.timed) && !timedDirty) { TIMED = d.timed; try { localStorage.setItem(TIMED_LS, JSON.stringify(TIMED)); } catch (e) {} } }
  } catch (e) { fresh = null; }
  if (fresh) {
    OfficerData.cacheSet("events", fresh);
    if (remembered && JSON.stringify(seedTodos(fresh)) === JSON.stringify(LIST)) return;   // nothing changed
    LIST = seedTodos(fresh);
  } else if (remembered) return;
  else LIST = null;
  // 2) nothing saved yet: start from the schedules already on the site
  if (!LIST) {
    let sched = null;
    try {
      const src = await fetch("js/app.js?t=" + Date.now(), { cache: "no-store" }).then((r) => r.text());
      const m = src.match(/const EVENT_SCHEDULES = (\{[\s\S]*?\n\});/);
      sched = m ? Function('"use strict";return (' + m[1] + ");")() : null;
    } catch (e) { sched = null; }
    if (!sched) { $("ev_noData").hidden = false; $("ev_noData").textContent = tr("noData"); return; }
    LIST = defaultList(sched);
  }
  $("ev_app").hidden = false;
  if (weekStart === null) weekStart = defaultWeek();   // a week the officer swiped to stays
  render();
}
// saved events without any to-do get the built-in ones once (todoSeed marks it, so deleting them later sticks)
function seedTodos(list) {
  // events added to the site after the list was saved (they carry their own default schedule)
  for (const [id, e] of Object.entries(EVENTS)) {
    if (e.start && !list.some((x) => x.id === id)) list.push({ id, emoji: e.emoji, en: e.en, zh: e.zh, start: e.start, every: e.every, days: e.days, guide: e.noGuide ? "" : (GUIDE_LIST[id] ? id : ""), note: e.note || "", ...(e.noteZh ? { noteZh: e.noteZh } : {}), todo: [], ingame: INGAME_DEFAULTS[id] || [] });
  }
  /* Bear Hunt moved from 11:00 to 13:00 UTC: fix the note in an already-saved list */
  for (const e of list) if (e.id === "bear-hunt") { if (e.note) e.note = e.note.replace("11:00 & 22:00", "13:00 & 22:00"); if (e.noteZh) e.noteZh = e.noteZh.replace("11:00 和 22:00", "13:00 和 22:00"); }
  /* KvK Battle phase only runs 12:00–22:00 UTC: its Castle Battle item shows on that day only, until 22:00 UTC */
  for (const td of ((list.find((x) => x.id === "kvk") || {}).todo || []))
    if (td.until == null && td.due === 5 && /Castle Battle|王城爭奪/.test((td.en || "") + (td.zh || ""))) td.until = 22;
  /* 📯 the game's Chinese name came later (崛起的號角, 黃金鑰匙 / 白銀鑰匙): fix an already-saved name / note that still has the placeholder */
  for (const e of list) if (e.id === "call-of-sovereign") { if (!e.zh || e.zh === "Call of the Sovereign") e.zh = EVENTS[e.id].zh; if (e.noteZh && /金鑰匙|白金/.test(e.noteZh) && !/黃金鑰匙/.test(e.noteZh)) e.noteZh = EVENTS[e.id].noteZh; }
  /* 🏆 Alliance Championship: troop updates close at 23:00 UTC on Tuesday → an exact 22:30 UTC reminder (added once; acAtV marks it, so deleting it sticks) */
  for (const e of list) if (e.id === "alliance-championship" && !e.acAtV) { e.todo = e.todo || []; if (!e.todo.some((t) => t.at)) e.todo.push({ ...EXTRA_EVENTS.find((x) => x.id === e.id).todo.find((t) => t.at) }); e.acAtV = 1; }
  /* 🏆 the rounds (2026-12-02): the run is Mon–Fri, not only the 2 registration days; one lane reminder per battle day (added once; acSchV marks it, so later edits stick) */
  for (const e of list) if (e.id === "alliance-championship" && !e.acSchV) { const d = EXTRA_EVENTS.find((x) => x.id === e.id);
    if (e.days === 2) e.days = d.days; if (!e.note || e.note === "Weekly, Monday reset · shown = 2-day registration; battles run automatically") { e.note = d.note; e.noteZh = d.noteZh; }
    e.todo = e.todo || []; for (const t of d.todo) if (t.due >= 2 && !e.todo.some((x) => x.en === t.en)) e.todo.push({ ...t }); e.acSchV = 1; }
  /* ⚒️ Armament Competition was saved as a one-off before its cycle was known (every 14 days, 2026-11-18): fix an already-saved one-off */
  for (const e of list) if (e.id === "armament-competition" && (!(e.every > 0) || e.every > 1000)) { const d = EVENTS[e.id]; e.start = d.start; e.every = d.every; e.days = d.days; }
  for (const e of list) if (e.id === "defeat-nearby-beasts" && e.en === "Defeat Nearby Beasts") e.en = EVENTS[e.id].en;   // the in-game English name
  /* ⛵ the game renames this event every run (10/20 Wavebound Voyage, 11/17 Voyage of Light) → our own fixed name, every 28 days, and the message to send (once; vyV marks it, so later edits stick) */
  for (const e of list) if (e.id === "wavebound-voyage" && !e.vyV) { const d = EVENTS[e.id];
    if (!e.en || e.en === "Wavebound Voyage") e.en = d.en; if (!e.zh || e.zh === "踏浪之旅") e.zh = d.zh;
    if (!(e.every > 0) || e.every > 1000) { e.start = d.start; e.every = d.every; e.days = d.days; }
    if (!e.ingame || !e.ingame.length) e.ingame = INGAME_DEFAULTS[e.id].map((x) => ({ ...x }));
    e.vyV = 1; }
  /* replace saved lists once with the newer built-in steps (todoV marks it, so later edits stick) */
  for (const e of list) { const p = TODO_PUSH[e.id]; if (p && e.todoV !== p[0]) { e.todo = p[1]().map((x) => ({ ...x })); e.todoV = p[0]; e.todoSeed = 1; } }
  for (const e of list) {
    if (e.todoSeed || (e.todo && e.todo.length)) continue;
    const d = TODO[e.id] || (EXTRA_EVENTS.find((x) => x.id === e.id) || {}).todo;
    if (d && d.length) { e.todo = d.map((x) => ({ ...x })); e.todoSeed = 1; }
  }
  return list;
}

OFFICER_PAGES.events = { init, applyTexts, setLang,
  /* ✏️ 🗂️ My workspace edits an event's officer to-dos in place (same rows and saving as the event editor) */
  todoEd: { can: () => OFFICER.can("events", "edit") && !!LIST && !OFFICER.previewAs,
    html: (id) => { const e = byId(id) || {}; edIgTitles = (e.ingame || []).map((g) => g.title).filter(Boolean); return (e.todo || []).map(todoRow).join(""); },
    row: (id) => { const e = byId(id) || {}; edIgTitles = (e.ingame || []).map((g) => g.title).filter(Boolean); return todoRow({ due: 0 }); },
    wire: (box) => { box.addEventListener("change", igPick); box.addEventListener("click", (ev) => { const r = ev.target.closest("[data-rm]"); if (r) r.closest(".sub").remove(); }); },
    save: async (id, box) => { const e = byId(id); if (!e) return false; const todo = readTodos(box);
      const ok = await saveList(LIST.map((x) => (x.id === id ? { ...x, todo } : x)), `To-dos: ${e.en || e.zh || id}`); if (ok) { try { render(); } catch (x) {} } return ok; } },
  /* 📋 an event's in-game guides, edited in 🗂️ My workspace (Sherry 2026-12-15: "move the guides here, at least we can change their text here").
     A renamed guide keeps its to-dos linked (their 📋 picks follow the new title); a removed guide drops out of the to-dos that pointed to it. */
  igEd: { can: () => OFFICER.can("events", "edit") && !!LIST && !OFFICER.previewAs,
    count: (id) => ((byId(id) || {}).ingame || []).length,
    html: (id) => ((byId(id) || {}).ingame || []).map((g) => igRow(g).replace('class="sub ig-ed"', `class="sub ig-ed" data-orig="${esc(g.title || "")}"`)).join(""),
    row: () => igRow({}),
    wire: (box) => { const fit = (x) => { x.style.height = "auto"; x.style.height = (x.scrollHeight + 2) + "px"; };   // the guide box grows with its text
      box.querySelectorAll(".ig-ed textarea").forEach(fit); box.addEventListener("input", (ev) => { if (ev.target.matches(".ig-ed textarea")) fit(ev.target); });
      new MutationObserver(() => box.querySelectorAll(".ig-ed textarea").forEach(fit)).observe(box, { childList: true });
      box.addEventListener("click", (ev) => { const r = ev.target.closest("[data-rm]"); if (r) r.closest(".sub").remove(); }); },
    save: async (id, box) => { const e = byId(id); if (!e) return false;
      const rows = [...box.querySelectorAll(".ig-ed")].map((r) => ({ orig: r.dataset.orig || "", title: r.querySelector('[data-k="title"]').value.trim(), text: r.querySelector('[data-k="text"]').value.replace(/\r/g, "").trimEnd() })).filter((g) => g.text);
      const ren = {}, kept = new Set(rows.map((g) => g.title)); for (const g of rows) if (g.orig && g.orig !== g.title) ren[g.orig] = g.title;
      const todo = (e.todo || []).map((x) => { const l = igList(x.ig).map((t) => ren[t] || t).filter((t) => kept.has(t)), o = { ...x }; delete o.ig; if (l.length === 1) o.ig = l[0]; else if (l.length > 1) o.ig = l; return o; });
      const ingame = rows.map(({ title, text }) => ({ title, text }));
      const ok = await saveList(LIST.map((x) => (x.id === id ? { ...x, ingame, todo } : x)), `In-game guides: ${e.en || e.zh || id}`); if (ok) { try { render(); } catch (x) {} } return ok; } },
  /* ✏️ to-dos and 📋 guides in ONE editor in 🗂️ My workspace (Sherry 2026-12-15: "editing the guides and the to-dos separately is hard to change").
     sync: the to-dos' 📋 pickers follow the guides being typed (rename, add, remove) before saving; saveBoth: one save for both. */
  bothSync: (tdBox, igBox) => { const rows = [...igBox.querySelectorAll(".ig-ed")], ren = {};
    for (const r of rows) { const t = r.querySelector('[data-k="title"]').value.trim(), c = r.dataset.cur ?? r.dataset.orig ?? ""; if (c && c !== t) ren[c] = t; r.dataset.cur = t; }
    edIgTitles = [...new Set(rows.map((r) => r.dataset.cur).filter(Boolean))];
    tdBox.querySelectorAll('[data-k="ig"]').forEach((sel) => { let v = sel.value; if (v in ren) v = ren[v]; if (!edIgTitles.includes(v)) v = "";
      sel.innerHTML = `<option value="">${esc(dayT("igNone"))}</option>` + edIgTitles.map((t) => `<option${t === v ? " selected" : ""}>${esc(t)}</option>`).join(""); sel.value = v; }); },
  saveBoth: async (id, tdBox, igBox) => { const e = byId(id); if (!e) return false;
    const ingame = [...igBox.querySelectorAll(".ig-ed")].map((r) => ({ title: r.querySelector('[data-k="title"]').value.trim(), text: r.querySelector('[data-k="text"]').value.replace(/\r/g, "").trimEnd() })).filter((g) => g.text);
    const kept = new Set(ingame.map((g) => g.title)), todo = readTodos(tdBox).map((x) => { const l = igList(x.ig).filter((t) => kept.has(t)), o = { ...x }; delete o.ig; if (l.length === 1) o.ig = l[0]; else if (l.length > 1) o.ig = l; return o; });
    const ok = await saveList(LIST.map((x) => (x.id === id ? { ...x, todo, ingame } : x)), `To-dos + guides: ${e.en || e.zh || id}`); if (ok) { try { render(); } catch (x) {} } return ok; },
  runs: (a, b) => (LIST ? runs(a, b) : []), evName,
  /* 🗂️ My workspace ticks the same officer to-dos as this tab (one store: this device, synced across the person's own devices) */
  done: (id) => !!(store.done || {})[id], setDone: (id, on) => { store.done = store.done || {}; if (on) store.done[id] = 1; else delete store.done[id]; save(); try { if (LIST) render(); } catch (e) {} try { OFFICER.wsBadge && OFFICER.wsBadge(); } catch (e) {} }, list: () => LIST || [], times: () => ET, milestones: () => MILESTONES,   // 🗂️ My workspace reads the calendar from here
  ingame: (id) => { try { const e = byId(id); if (e && e.ingame) return e.ingame.map((g) => ({ ...g, text: fillDates(id, g.text) })); } catch (x) {} return INGAME_DEFAULTS[id] || []; } };   // ⑤ battle table reads the Swordland chat map from here


})();
