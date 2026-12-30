/* Builds the public text the AI assistant answers from — one file per language:
     data/ai-context-<lang>.txt  = that language's guides + announcements + game-term list
     data/ai-context.txt         = English copy (kept for older Worker versions)
   Only PUBLIC content goes here. Officer data is added by the Cloudflare Worker,
   and only for verified officers. */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

const D = {};
// troop limits (officer page → Events → Troop limits) are written as {=bear} / {=rally} in the guides
let LIM = { bear: 90000, rally: 70080 };
try { LIM = Object.assign(LIM, JSON.parse(read("data/limits.json"))); } catch (e) {}
const withLim = (src) => src.replace(/\{=(\w+)\}/g, (m, k) => (LIM[k] ? Number(LIM[k]).toLocaleString("en-US") : m));
new Function("D", withLim(read("data/content.js")) + "\nD.LANGS = LANGS; D.GUIDES = GUIDES; D.GLOSSARY = GLOSSARY; D.HEROES = HEROES;" +
  "\nD.JOURNEY = typeof JOURNEY !== 'undefined' ? JOURNEY : [];" +
  "\nD.JOURNEY_TR = typeof JOURNEY_TR !== 'undefined' ? JOURNEY_TR : {};" +
  "\nD.HERO_CARDS = typeof HERO_CARDS !== 'undefined' ? HERO_CARDS : []; D.HERO_CARD_UI = typeof HERO_CARD_UI !== 'undefined' ? HERO_CARD_UI : null;")(D);
const T = {};
try { new Function("T", read("data/terms.js") + "\nT.TERMS = TERMS; T.TERM_LANGS = TERM_LANGS;")(T); }
catch (e) { console.warn("terms.js skipped:", e.message); }

// KvK point values (data/kvk-plan.js): the planner page itself was replaced by a link to Kingshot Optimizer (2026-12-05); the values stay for the AI
const KP = {};
try { new Function("KP", read("data/kvk-plan.js") + "\nKP.PLAN = KVK_PLAN;")(KP); }
catch (e) { console.warn("kvk-plan.js skipped:", e.message); }

let anns = [];
try { anns = JSON.parse(read("data/announcements.json")); } catch (e) { console.warn("announcements skipped:", e.message); }
if (Array.isArray(anns)) anns = anns.filter((a) => !a.expiresAt || Date.parse(a.expiresAt) > Date.now());   // auto-deleted ones

const SKIP_KEYS = new Set(["type", "src", "url", "guide", "color", "id", "icon", "emoji", "priority", "c", "k", "alt", "to"]);

function build(lang) {
  const pick = (m) => (m && (m[lang] || m.en || m.zh || Object.values(m)[0])) || "";
  const clean = (s) => String(s)
    .replace(/\{(\w+)\}/g, (m, id) => (D.GLOSSARY[id] ? pick(D.GLOSSARY[id]) : D.HEROES[id] ? pick(D.HEROES[id]) : id))
    .replace(/\[\[link:([\w-]+)\]\]/g, (m, g) => (D.GUIDES[g] ? `(see guide #${g})` : ""))
    .replace(/\[\[table:[^\]]+\]\]/g, "(battle table: shown in the reader's language)")
    .replace(/\[\[squad:page\]\]/g, "(see the Squad Guide page squad-guide.html)")
    .replace(/\[\[squad:guide\]\]/g, "(see guide #formations-rally-tips)")
    .replace(/\[\[img:[^\]]+\]\]/g, "")
    .replace(/::(\w+?)\+?::/g, (m, k) => (D.GLOSSARY && D.GLOSSARY[k] ? pick(D.GLOSSARY[k]) : k))   // item pictures in reward tables → the item's name
    .replace(/\[\[video:[^\]]+\]\]/g, "(video)")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .trim();
  const walk = (v, out, key) => {
    if (typeof v === "string") {
      if (SKIP_KEYS.has(key) || /^https?:|\.(png|jpe?g|webp|gif|mp4)$/i.test(v)) return;
      const c = clean(v);
      if (c) out.push(D.HEROES[c] ? pick(D.HEROES[c]) : c);
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, out, key));
    else if (v && v.type === "sancweek") {   // the weekly Sanctuary split: the page shows one week, the AI gets all 8 phases and the rule to find the current one
      const S = D.GUIDES["new-here"].sanc, sw = pick(D.GLOSSARY.sanctuary);
      out.push(clean(v.note.replace(/\s*[（(]\{a\}[^）)]*[）)]/, "")));
      out.push(`Phase 1 of season ${S.s1} began ${S.p1} 00:00 UTC; a phase lasts 7 days; after phase 8 the list starts again from phase 1.`);
      for (let p = 0; p < 8; p++) out.push(v.phase.replace("{s}", "…").replace("{p}", p + 1) + ": " + Object.keys(S.plan).map((g) => `${g} ${sw} ${S.plan[g][p].join(", ")}${S.fort[g] ? ` + ${v.fort} ${S.fort[g]}` : ""}`).join("; "));
    }
    else if (v && v.type === "clips") return;   // only video ids and the same titles as below
    else if (v && v.type === "tipsteps") (v.items || []).forEach((c) => out.push("- " + clean(c.t) + ": " + clean(c.p) + (c.s || []).map((x, i) => ` (${i + 1}) ${clean(x.p)}`).join("")));
    else if (v && v.type === "rtable") { const nm = v.names || {}, row = (r) => r.map((c) => clean(String(c).replace(/::gems:: ×/g, "100 {gems} ×").replace(/::(\w+?)\+?::/g, (m, k) => (nm[k] != null ? nm[k] : m)))).join(" | "); out.push(row(v.head || [])); for (const r of v.rows || []) out.push(row(r)); }   // one line per table row
    else if (v && typeof v === "object") for (const k in v) walk(v[k], out, k);
  };

  const parts = [];
  for (const [id, g] of Object.entries(D.GUIDES)) {
    if (id === "recent-events") continue; // only a list of links
    if (g.hold) continue; // made but not on the site yet (waiting for 上線): the AI does not know it either
    const s = (g.sections && (g.sections[lang] || g.sections.en || g.sections.zh)) || null;
    if (!s) continue;
    const lines = [];
    walk(s.blocks || s, lines);
    // extra per-guide data (e.g. bear-hunt joiners/leaders, swordland buildings/zones)
    for (const k of Object.keys(g)) {
      if (["emoji", "name", "sections", "hidden"].includes(k)) continue;
      const extra = [];
      walk(g[k][lang] || g[k].en || g[k], extra);
      if (extra.length) lines.push(`[${k}] ` + extra.join(" | "));
    }
    // hero cards: the cards themselves live in HERO_CARDS, not in the guide's blocks
    if (id === "hero-cards" && D.HERO_CARDS.length && D.HERO_CARD_UI) {
      const U = D.HERO_CARD_UI, mark = (v) => (v === "y" ? "✅" : v === "n" ? "❌" : v === "c" ? "⚠️" : v || "—");
      for (const h of D.HERO_CARDS) {
        const name = D.HEROES[h.id] ? pick(D.HEROES[h.id]) : D.GLOSSARY[h.id] ? pick(D.GLOSSARY[h.id]) : h.id;
        const tx = h.t[lang] || h.t.en || {};
        const head = `${name} — ${clean(pick(U.gen).replace("{n}", h.gen))}, ${clean("{" + h.troop + "}")}, ${h.rarity}, ${clean(pick(U[h.kind]))}`;
        const roles = h.r ? Object.keys(U.roles).filter((r) => h.r[r]).map((r) => `${clean(pick(U.roles[r]))} ${mark(h.r[r])}`).join("; ") : clean(pick(U.noRatings));
        lines.push(`${head}\n  ${roles}\n  ${(tx.sum || []).map(clean).join(" ")}${tx.quip ? `\n  "${clean(tx.quip)}"` : ""}`);
      }
    }
    parts.push(`### GUIDE #${id} — ${pick(g.name)}\n${[...new Set(lines)].join("\n")}`);
  }

  if (D.JOURNEY.length) {
    const tr = D.JOURNEY_TR[lang] || {};
    const jt = (s) => clean(tr[s] || s);
    const j = D.JOURNEY.map((e) => `${jt(e.t)}: ` + e.o.map((o) => `${jt(o[0])} → ${jt(o[1])}${o[2] ? " (best)" : ""}`).join("; "));
    parts.push(`### JOURNEY CHOICES (shown inside the general guides)\n${j.join("\n")}`);
  }

  if (KP.PLAN) {
    const P = KP.PLAN, u = { ...P.ui.en, ...(P.ui[lang] || {}) };
    const nm = (it) => it.n[lang] || it.n.en;
    const rows = P.items.map((it) => `${nm(it)}: ${it.v.toLocaleString("en-US")} pts${it.sp ? " per minute" : it.score ? " per 1 score" : " each"}, scores on KvK prep day ${it.days.join(", ")}`);
    rows.push(`${u.train} T1–T11: ${P.troopPts.join(", ")} pts per troop (Day 4); ${u.promote}: the difference between the two tiers`);
    if (P.lv) {
      const mn = (m) => P.lv.mats[m][lang] || P.lv.mats[m].en;
      const q = (s) => (P.lv.gear.q[s.q][lang] || P.lv.gear.q[s.q].en) + (s.st ? " " + "★".repeat(s.st) : "");
      rows.push(`${u.s4}: ${u.s4hint}`);
      rows.push(`Governor Charm score per level (cost per charm: ${P.lv.charm.mats.map(mn).join(" / ")}): ` + P.lv.charm.steps.map((s) => `${s.n} +${s.score}${s.est ? " (est.)" : ""} [${s.c.join("/")}]`).join("; "));
      rows.push(`Pet advancement score per advance (same for every pet): ` + P.lv.pet.groups[P.lv.pet.groups.length - 1].steps.map((s) => `${s.n} +${s.score}`).join("; ") + `. Materials (${P.lv.pet.mats.map(mn).join(" / ")}) depend on the pet's max level: ` + P.lv.pet.groups.map((g) => `max ${g.max}: ` + g.steps.map((s) => `${s.n} [${s.c.join("/")}]`).join(", ")).join(" | "));
      if (P.lv.hg) rows.push(`Hero Gear Mastery Forging (專精鍛造), per gear piece: level L costs 10×L ${mn("fh")}; from Lv.11 also (L−10) ${mn("mg")}. Lv.0→10 = 550 Forgehammers, Lv.0→20 = 2,100 Forgehammers + 55 Mythic Hero Gear. Forgehammers score KvK points per hammer used (see the item table). The planner's level picker turns "from → to × pieces" into Forgehammers.`);
      rows.push(`Governor Gear score per step, per piece (cost: ${P.lv.gear.mats.map(mn).join(" / ")}): ` + P.lv.gear.steps.map((s) => `${q(s)} +${s.score} [${s.c.join("/")}]`).join("; ") + `. ${u.lvGearNote}`);
    }
    parts.push(`### KVK POINT VALUES (reference data). Our own "KvK Points Planner" and "KvK Trade-off Calculator" pages were taken down on 2026-12-05: to plan a score, send people to Kingshot Optimizer's KvK Score Builder (https://kingshotoptimizer.com/events/kingdom-of-power/score-builder/, saves in the browser) — the link at the top of the KvK guide's table (guide #kvk) opens it. The values below are what our old planner used; use them to answer questions, and say the Score Builder is the place to work out a full plan.
${u.subtitle}
- ${u.mA}: ${u.mAd}
- ${u.mB}: ${u.mBd}. ${u.tgHint}
- ${u.s2hint}
- ${u.s3hint}
Point values and scoring days used by the planner:
${rows.join("\n")}
${u.foot}`);
  }

  // hidden page: how to book Chief Minister / Noble Advisor (linked from the KvK checklist items)
  try {
    const BG = {}; new Function("BG", read("data/booking-guide.js") + "\nBG.G = BOOKING_GUIDE;")(BG);
    const u = BG.G.ui, tx = (k) => u[k][lang] || u[k].en;
    parts.push(`### BOOKING GUIDE — page "${tx("title")}" (booking-guide.html?lang=${lang}#pm or #adv), a public page opened from the "How to book" buttons in the KvK checklist pop-up. Has annotated screenshots.
${tx("intro")}
${tx("pm")}: ${tx("pmBuff")}. ${tx("adv")}: ${tx("advBuff")}.
Steps: ${u.steps.map((s, i) => `${i + 1}. ${s[lang] || s.en}`).join(" ")}
${tx("tip")}`);
  } catch (e) { console.warn("booking-guide.js skipped:", e.message); }

  try {
    const SG = {}; new Function("SG", read("data/squad-guide.js") + "\nSG.G = SQUAD_GUIDE;")(SG);
    const u = SG.G.ui, tx = (k) => u[k][lang] || u[k].en;
    parts.push(`### SQUAD GUIDE — page "${tx("title")}" (squad-guide.html?lang=${lang}), a public page linked from the Formations & Rally Tips guide (guide #formations-rally-tips) right after the recommended presets list; the Bear Hunt guide's joiner rules link to that guide. Annotated screenshots.
${tx("intro")}
Steps: ${u.steps.filter(Boolean).map((s, i) => `${i + 1}. ${s[lang] || s.en}`).join(" ")} ${tx("caseA")}: ${tx("caseAt")} ${tx("caseB")}: ${tx("caseBt")} ${tx("s7")} ${tx("s7a")}; ${tx("s7b")}. ${tx("s8")}
${tx("tip")}`);
  } catch (e) { console.warn("squad-guide.js skipped:", e.message); }

  const recent = anns.slice(0, 15).map((a) =>
    `[${String(a.createdAt).slice(0, 10)} by ${a.author}] ${clean(pick(a.title))}\n${clean(pick(a.content))}`);
  // the site's own tools (not in any guide) — so the AI never claims the site lacks notifications.
  // ⚠️ Keep in step with Little Sparrow (js/sparrow.js: SITE_STEPS / TM_STEPS) — scripts/check-help.js checks both.
  parts.push(`### SITE FEATURES (this website itself)
⚔️ BATTLE ANNOUNCEMENTS (2026-12-17): before Swordland Showdown or Tri-Alliance Clash the officers post each Legion\'s battle plan. While it is up, the site asks a visitor once: "The battle plan is out. Which Legion are you in?" — pick your Legion and you are taken to that plan on the announcement board (marked ⚔️); "I\'m not taking part" closes the question and leaves the visitor on the page their link opened (since 2026-12-27 there is no second "sure?" question). No link or code is needed. The plan stays on the board until the event ends, then it is gone. When the plans of both events are up at the same time the first question is "Which event are you taking part in?", then the Legion. Since 2026-12-25 only the plan you asked for is put on the announcement board (the first one, marked ⚔️), and it is remembered on that device; the other Legions\' plans and the plans of someone who said No thanks are not shown. Answered by mistake: while a plan is up and not shown to you, a small button "⚔️ <event name>" sits at the top right of the announcement board — tap it to be asked again.
🐦 SPARROW\'S LITTLE COLUMN (2026-12-17): short, fun pieces about research papers written by Sparrow, each with its source. On a phone it is a small box on the right edge with a picture and the title — tap to read; × folds it to a 🐦 tab until the next one comes out (tap the tab to open it again). On a wide screen the text is beside the page. ‹ Older / Newer › pages through earlier ones. Members who see a fun paper can send it to Sparrow: 🐦 COLUMN SUBMISSION BOX (2026-12-17) — under the text there is a box (up to 600 characters, name optional) and a Send button; it goes only to Sparrow. It is not on the announcement board.
‹ 🏠 › BACK / HOME / FORWARD (2026-12-15, a member\'s feedback): in the top row, ‹ goes back to the guide opened before, › forward again, 🏠 Home in the middle (no arrow). Opening another guide is now a page of its own in the browser history, so the phone\'s back button works too. An arrow is greyed out when there is no page of this site to go to. The officer page has the same ‹ 🏠 › in its top bar (back / forward one tab).
🔁 REPEATING REMINDER (2026-12-27, officers only): in ⏰ → 🛠️, under the per-event settings, an officer types what to be reminded of (for example "check position applications"), picks every 10 / 15 / 30 / 60 minutes and for how long (1 to 24 hours) and presses ▶ Start. A notification comes each time until the end time or until ■ Stop is pressed. It is that officer\'s own and reaches every device they are logged in on with notifications turned on; nobody else gets it.
⚙️ ADMIN REMINDERS PER EVENT (2026-12-15): in ⏰ → 🛠️ each officer opens "⚙️ Per event: what and when" and sets, event by event: notify me or not (default = the 👥 Officers table; admins with no list get every event, Bear Hunt's daily to-do off), the hour (UTC) of the to-do reminder on its due day ("same as above" = the hour picked above, or no to-do reminder), and how many minutes before a ⏱️ timed reminder (at the time / 5 / 10 / 30 / 60; to-dos with an exact 🔔 time stay at that time). Their own setting, synced to every device they log in on.
🛠️ ADMIN REMINDERS, SAME MINUTE → ONE NOTIFICATION (2026-12-15): officers' 🛠️ to-do reminders that fall on the same minute (e.g. several events with a to-do on the same day at the chosen hour) come as one notification listing them, not one each.
⏰ Timers & reminders: tap ⏰ at the top of the 💬 Ask AI panel. Add timers (training, building, research, gathering, appointments…) and 🎮 game reminders for alliance events. The site CAN send push notifications: in the ⏰ panel tap "Turn on notifications" and allow them; "Test" sends one to check. Notifications are optional and only asked for when you turn them on. 🎮 Game reminders include ⚔️ KvK city attacks (10:00 UTC) and 🏰 KvK Castle Battle (12:00–17:00 UTC; the default 60-min warning comes at 11:00) on the KvK battle day (day 6 of KvK; added 2026-11-07, ON by default — default warnings 30 and 60 min before; turn off or change in the ⏰ panel).
iPhone / iPad: notifications only work from the app added to the Home Screen (Safari → Share → Add to Home Screen, iOS 16.4+), not from a Safari tab (see guide #install-app).
🔔 Reminders at the top of the site list the pushes received in the last 24 hours.
If notifications don't come: open "🔧 Notifications not coming?" under the notifications line in the ⏰ panel. Common causes: blocked for this site/app (allow it in phone Settings → Notifications → NXS, or on a computer in the browser's site settings / on a Mac in System Settings → Notifications → the NXS app); the permission reset after a system or browser update or reinstall; Focus / Do Not Disturb / Low Power Mode; Android battery saving. Last resort: remove the app, add it again and tap Allow.
🧮 Rally calculator (bear-calculator.html, rebuilt 2026-12-10 from a member's spreadsheet): one page with two tabs — 🐻 Bear Hunt and 🪓 Viking Vengeance (…#bear / …#viking open one directly). You type your troops (infantry, cavalry, archers by tier), your squad size without heroes (what one hero adds is filled in: 13,470 for a level 80 hero — changeable in ⚙️ Fine tuning for lower heroes), pick the Deployment Capacity Boost item you use (none / +10% / +20%) and tick the Marshal position (+3,750 to every squad) if you hold it, pick the level of Valora\'s Savage Advantage (own squad in Bear Hunt +3,000 / Lv; her rally-size skill is not asked because it does not change the split), and say whether you open a rally and how many more squads you send (− / ＋). It shows one card per squad: the big % of each troop type (what you set in the game) with the troop count under it (− / ＋ sets that squad\'s hero count), bars with how much of your troops that uses (red = more than you have), ⚙️ Fine tuning (infantry at least, cavalry at least; the most troops in one squad — a button fills in the alliance limit. The shares are of the full squad size, so with a limit set the % on the cards is smaller, e.g. 3% becomes 2%) and 📋 Copy (one line per squad, each troop type as % and count); 🔗 next to the two tabs copies the link to the tab that is open. Bear Hunt — if you open a rally yourself you pick how your own rally is filled: "Same as the others" (it is one more squad in the equal split, and the limit on troops per squad caps it too), "My own ratio" (you type infantry : cavalry : archers — there is no default, people look up the ratio they want themselves; your rally is filled first at that ratio and its full size — your own rally has no join limit — and what is left is shared over the rallies you join by the same rule), or "1 infantry only" (you open the rally with 1 infantry and all your troops go to the rallies you join). Bear Hunt: archers are shared evenly over all squads, infantry stays at a small share (default 3%), cavalry fills the rest. Viking Vengeance: no archers; infantry (at most 60% by default) and cavalry shared evenly; the Alliance HQ squad has its own limit and is not counted in the bars: only waves 10 and 20 attack the HQ, the rest of the time the squads are in other members\' cities. Shares are rounded up to whole percent on purpose (the game only takes whole percents), so a total can come out slightly above what you own — the last squad is then a little short. Saved on the device only. It is in all 12 languages of the site (the box at its top switches); linked at the top of the Bear Hunt and Viking Vengeance guides (🧮 Rally calculator), in the ⏰ reminders list next to both events and in the 📅 This week rows. The old calculator (sliders, auto split, generation presets) is gone.
🔬 Research Reports: a button in the top row next to 🔰 New here?. It lists five reports (not official), worked out from NXS\'s own battle reports: 🪓 Viking report, ⚔️ Rally & Garrison, 🐻 Bear Hunt report, 🩹 Battle losses, 🦣 Terror rallies. Each opens as a page of the site, like a guide, in the language the site is in. Heroes and Masters moved to 🌱 Growth Guides on 2026-12-30.
🎬 Battle Tips (a group in the top row, same level as 🌱 Growth Guides; tap it to open four pages: 🛡️ Garrison #battle-tips — switch attack heroes to defense heroes, refill between two rallies, speed up a late refill, castle full, choose which four joiner skills count; ⚔️ Rallies #tips-rally — same-second rallies, counter-rally, is a city reinforced, see the troop ratio; 🧰 Hero Gear #tips-gear — move the best gear, one gear set for two squads; 🩹 Healing & more #tips-heal — heal in batches, back to your old spot). On each page the ▶ videos come first (English, open in a small window at the right moment; YouTube may show an advert first), below them the same tips step by step with pictures. When someone asks how one of these is done, give the short steps and send them to that page.
🦸 Heroes page (🌱 Growth Guides → 🦸 Heroes, one page with tabs): 🃏 Hero Cards (Gen 1–9, one card per hero: what it is good for, Widget, where the shards come from, how far to raise, in which generations it is used), 🧬 Compare generations (decision tree, who holds each seat in each generation, how long each hero is used, who goes with whom, heroes often compared, stars, Widgets, skills that work differently from their text; below it a head-to-head comparison of Gen 1–4 with a tool to compare two heroes), 🤝 Joiners (garrison joiners, who is useful as a joiner), 🎯 F2P path. 🎓 Masters page (same menu, two tabs): 📘 Guide (unlocking, order, how far to raise which skill first) and 🔬 Values & costs (our report).
Top-right buttons (installed app): 🔗 copy the link of this page (briefly shows ✓ when copied), ↻ refresh to the newest version, ☾ / ☀ dark / light mode. 🐦 brings Little Sparrow back if it was turned off.
🗺️ When an announcement carries a ⚔️ Swordland battle table and the Swordland map picture, the map is drawn with a box at each building of the FIRST phase that has people of its own (normally ① Royal Stables, ② Bell Tower and ③ the two Sanctums — "near home" is the left one by our blue Safe Zone, "near enemy" the right one) listing its Attacker / Defenders / Joiners; the four Abbeys can also be given one by one — table target "4-1" … "4-4" puts a box at the Abbey marked 4.1 … 4.4 on the map (a plain "4" stays one shared Abbey box); rows that only say "Same as above" (④ Abbeys), the later phases (⑤ ⑥ ⑦) and "Stay behind" are not on the map — they are read in the table; it is in the reader's language, the name picked in 🙋 is highlighted in orange, and tapping the map zooms it. Movement arrows are not drawn. 📢 Each announcement has "🔗 Copy link" next to its date: the link (…/#a/…) opens the site straight on that announcement, scrolled to it, in the reader's own language, and it stays on it (no auto-switch) until the reader picks another; if that announcement was deleted or has expired, the link just opens the home page. 📢 Announcements switch to the next one by themselves after a few seconds; ⏸ Stay here (next to the date) stops that on this device, ▶ Auto-switch turns it back on (swipe and tabs still work). A battle table inside an announcement shows in the reader's language (all 12 — buildings, phases, tasks and reminders; player names stay as written); the picture with it stays in English. "🙋 Who are you?" above the table: pick your name and only the buildings (Tri-Alliance: your team) you are in stay, plus any card whose note mentions your name (e.g. the 🔥 Tanks text "ELR and Sparrow are scouting…" stays for ELR and Sparrow — 2026-12-13); a Swordland building with no name assigned to it, and a Tri-Alliance team with no names at all, also stay for everyone (they concern the whole alliance); a Swordland building marked "All" stays for everyone, and one that only says "Same as above" stays for the people named in the building above it; "Show everyone" (or the 👀 Show everyone button next to the menu) shows all again.
🔒 Link-only announcements: they open only with their link (members) — officers logged in to the officer page see them on the board anyway. Once opened, one stays on that device (browser or app) on every visit until the officers delete it or it expires.
📥 Paste a link (top row, only in the home-screen app, next to 🔗): opens a link copied from Discord or anywhere — a guide, another page of the site or an announcement — inside the app (links tapped in Discord open in the browser instead). It reads the clipboard, or asks for the link.
🔗 Any link to a guide (…/#/<lang>/<guide>) opens scrolled to that guide's title, not at the top of the page; an announcement link opens on the announcement board.
🐦 Little Sparrow (the bird by the Ask AI button): when the site opens it asks "Want a quick tour of this page?" by itself — until the tour has been finished once on that device; after that it only waves, and the tour is still there by tapping it. Tap it and it first asks "Want a quick tour of this page?" — 👀 Yes walks top to bottom through the page you are on: first the top buttons (🔗, ↻, 📋 officers only, light/dark, the announcement ticker, languages, guide menus), then the page (home page: this week, daily checklist, calendar, announcements, guide menus, language, Ask AI; a guide: its headings, hero cards, rule boxes, switching guides). After the tour, or after "No thanks", it shows its help menu: 🔎 Find a page, or 🎓 "How do I use…" → pick a tour: 🧭 What the buttons on the site do (language, 🔗, ↻, light/dark, Ask AI), ⏰ timers, 🔔 game reminders, or installing the app. The same tours are listed at the top of the Ask AI panel.
📍 Where's my spot?: its own page — the 📍 button next to 🤝 NAP Rules at the top (guide #my-spot), for hive moves. Members type their in-game name and get their new X:Y (📋 copy) and their Bear Trap group (🐻 BT1 / BT2); a map like Kingshot Mapper shows every planned city with the member's name and each spot's X,Y, the Bear Traps and HQ (tap a city to see who is there, drag / swipe to move around, 🔍 － / ＋ above the map to zoom, or Ctrl + wheel / pinch). It is the officers' live 🐝 Hive plan, so it always shows the newest plan; names follow the daily roster. Not on the plan = no spot yet → ask an officer. The officers open this page only when a new hive is ready; while it is hidden the 📍 button is not shown and the page says it is not open yet.
👑 Coming to our kingdom (home page, under the 📆 calendar; 2026-11-22): the kingdom timeline items — new hero generations, pets, masters, Truegold levels, War Academy and the like — that unlock before the 3rd KvK battle day from today, each with its date (UTC) and "in N days". It exists so members can plan about two months ahead; the window moves on by itself after every KvK. Dates were worked back from the opening day of the kingdom, so they are our estimate, not an official announcement.
🎮 The home page's 📅 This week and 📆 calendar follow the game's own calendar (2026-12-15, Sherry): every day the site reads the in-game event calendar of #2189; a run the game shows is used as it is (e.g. Officer Project 12/13–12/14, Defeat nearby beasts 12/15–12/16), the days the game calendar already covers show only what the game shows (so a guessed Voyage Event that the game doesn't list is gone), and later days repeat the game's newest runs. Events the game calendar never lists (Bear Hunt, Castle Battle, Fishing Tournament …) keep their own schedule.
📅 This week card on the home page (short version, Sherry 2026-11-06): Now = full rows only for events with a guide, battle days (⚔️), repair days and days with something to do (📝); events that are just running sit on one "Also on:" line with their day (e.g. 🏆 Alliance Championship 5/7). Coming up = one line per day (tomorrow / in N days) with that day's events side by side; tap a guide's name to open it. 📝 = something to do today — Alliance Championship days 1–2 (Mon–Tue UTC): sign up & update your teams. The 📆 Calendar below no longer repeats today's list (it says today's events are in 📅 This week above); tap another day to see that day. ⚔️ only marks real battle days (Sanctuary Battle: day 4 = Friday; Tue–Thu are sign-up days).
📚 Guide list — a small “Irregular” tag next to a guide name (Sherry 2026-11-11) = a one-off event with no fixed cycle (e.g. Wavebound Voyage, Fantasy Theater). 📍 Where's my spot? — map colours (Sherry 2026-11-10): a planned spot is drawn light while that member isn't on it yet, full colour with a green edge once they are. 📍 Where's my spot? — wrong-spot lists (Sherry 2026-11-06): above the map, from each member's castle on the map vs. their spot on the plan: 🤗 Naughty = castle sits on someone else's spot ("Mimi that's Amber's spot"; that spot keeps its owner's name on top and gets a second red line "🤗 who sits there" (2026-11-11), the sitter's castle is only a red dashed outline with a dashed line to their own spot); 🙃 Crooked = overlaps their own spot a little but nobody else's; 🫥 Where are you? = not on their spot at all ("remember to come home"). Each row has a 📍 Spot button that lights up their own spot on the map (no spot on the plan → "No spot was assigned to you please contact an R4"). Members without a spot are left out on purpose unless they sit on someone's spot. Searching your own name shows your line on top (you're on someone's spot → "you'll keep them from coming home 😡😡"; ✅ when you're on your spot).
🔰 New here?: its own page — the 🔰 button right after 🏠 Home at the top (the home page: 📅 This week, ✅ daily checklist, 📆 calendar, then the 📢 Announcements board; the tab was called Recent Events before 2026-11-06) (guide #new-here), for new members (e.g. people joining from TTT), in the order of Nia's Onboarding chat: translating messages in the game (tap ⇄ next to a message in the game); Nia's 5 core rules (stay active, respect NAP 5 and report instead of hitting back, follow event rules — check alliance chat, private messages, our website and Discord, team play, keep World Chat civil); NAP 5 and the 3 steps for violations; Sanctuaries & Fortresses — assigned to the top 6 NAP alliances, a battle every Friday, never fight for one assigned to another alliance (a big NAP break): NXS 1, 6 + Fortress 2, NRD 10, 11 + Fortress 4, RED 2, 3 + Fortress 3, ESA 5, 12 + Fortress 1, IDN 4, KGb 8, 7 and 9 are fought for and each alliance can hold only one of them; the Sanctuary & Fortress rules (no solo attacks, exact troops and heroes, wait for R4/R5 before teleporting); Bear Trap — strict rules on heroes, troop numbers and ratio (wrong heroes lower the total damage; link to the 🐻 Bear Hunt guide), don't teleport before an R4 gives you a spot, BT1 22:00 / BT2 13:00 UTC; a link to 🛡️ Formations & Rally Tips for other events' ratios and troop numbers; optional name change — the format is 亗 ᴺᵉˣᵘˢ亗 with your name typed right after the first 亗 (e.g. 亗Sparrow ᴺᵉˣᵘˢ亗), with a 📋 Copy button; gift codes — Android in game (Governor picture → Settings → Gift Code), iOS on ks-giftcode.centurygame.com; where we share information; Discord and site links.
🤝 NAP rules: their own page — the 🤝 NAP Rules button at the top, after 🔰 New here? (guide #nap-rules): the NAP 5 tags, checking nodes before gathering, the All Out exception, outposts, Sanctuaries / Fortresses, and the 3 steps for violations. (The home page has no NAP card any more — removed 2026-11-06; use the 🤝 button.)
Language (12 languages): chosen once on the first screen when the site opens. After that, the 🌐 list at the top of every page switches the whole site in place — the same guide, the same announcement and about the same spot stay on screen; it does not go back to the language screen any more.`);
  if (recent.length) parts.push(`### ANNOUNCEMENTS (newest first, see guide #recent-events)\n${recent.join("\n\n")}`);

  // official in-game names: the AI must use these instead of leaving terms in English
  const col = T.TERM_LANGS ? T.TERM_LANGS.indexOf(lang) : -1;
  if (lang !== "en" && col > 0) {
    const rows = [];
    for (const grp of T.TERMS || []) for (const r of (grp && grp.rows) || [])
      if (Array.isArray(r) && r[col] && r[col] !== "—" && r[col] !== r[0]) rows.push(`${r[0]} = ${r[col]}`);
    for (const m of [...Object.values(D.GLOSSARY), ...Object.values(D.HEROES)])
      if (m && m.en && m[lang] && m[lang] !== m.en) rows.push(`${m.en} = ${m[lang]}`);
    if (rows.length) parts.push(`### GAME TERMS (English = official ${lang} name)\n${[...new Set(rows)].join("\n")}`);
  }
  return parts.join("\n\n") + "\n";
}

for (const { code } of D.LANGS) {
  const text = build(code);
  fs.writeFileSync(path.join(ROOT, `data/ai-context-${code}.txt`), text);
  if (code === "en") fs.writeFileSync(path.join(ROOT, "data/ai-context.txt"), text);
  console.log(`ai-context-${code}.txt: ${Buffer.byteLength(text)} bytes`);
}
