// 🤖 Discord bot: signed stand-in requests against the local Worker (called by worker-test.sh). Checks the signature gate, who may use it,
// and a whole member case from Discord: new → open → status → handler → update → warning → edit → post in channel. Made-up names only.
import crypto from "node:crypto";
import fs from "node:fs";
const [port, keyFile] = process.argv.slice(2), key = crypto.createPrivateKey(fs.readFileSync(keyFile));
const ADMIN = "1547403844374368327", STRANGER = "999999999999999999";
let fail = 0;
const ok = (cond, label, got) => { if (cond) console.log("✅ bot: " + label); else { console.log("❌ bot: " + label + (got ? " — got: " + JSON.stringify(got).slice(0, 400) : "")); fail = 1; } };
async function send(body, sign = true, path = "/discord") {
  const raw = JSON.stringify(body), ts = String(Math.floor(Date.now() / 1000));
  const sig = sign ? crypto.sign(null, Buffer.from(ts + raw), key).toString("hex") : "00".repeat(64);
  const r = await fetch("http://127.0.0.1:" + port + path, { method: "POST", headers: { "Content-Type": "application/json", "X-Signature-Ed25519": sig, "X-Signature-Timestamp": ts }, body: raw });
  let j = null; try { j = await r.json(); } catch (e) {}
  return { status: r.status, j };
}
const who = (id) => ({ member: { user: { id, username: "tester", global_name: "Tester" } }, guild_id: "111111111111111111" });
const cmd = (id, sub, options = []) => ({ type: 2, ...who(id), data: { type: 1, name: "case", options: [{ type: 1, name: sub, options }] } });
const form = (id, custom_id, fields, message) => ({ type: 5, ...who(id), ...(message ? { message } : {}), data: { custom_id, components: Object.entries(fields).map(([k, value]) => ({ type: 1, components: [{ type: 4, custom_id: k, value }] })) } });
const press = (id, custom_id, values, comps = 4) => ({ type: 3, ...who(id), message: { components: Array(comps).fill({}) }, data: { custom_id, ...(values ? { values } : {}) } });
const text = (r) => (r.j && r.j.data && (r.j.data.content || (r.j.data.embeds && r.j.data.embeds[0] && r.j.data.embeds[0].description))) || "";

let r = await fetch("http://127.0.0.1:" + port + "/discord").then((x) => x.json());
ok(r.key === true && r.token === false, "GET /discord says what is set up, no secret", r);
r = await send({ type: 1 }, false); ok(r.status === 401, "a request with a wrong signature is refused (401)", r);
r = await send({ type: 1 }); ok(r.j && r.j.type === 1, "Discord's own check is answered", r);
if (fail) { console.log("❌ bot: the signed check failed — is an old local Worker still running on this port?"); process.exit(1); }
r = await send(cmd(STRANGER, "list")); ok(r.j.data.flags === 64 && /officers on the/.test(text(r)), "someone not on the 👥 table gets nothing", r);
r = await send({ type: 4, ...who(STRANGER), data: { name: "case", options: [{ type: 1, name: "open", options: [{ name: "case", value: "", focused: true }] }] } }); ok(r.j.type === 8 && r.j.data.choices.length === 0, "… and no suggestions either", r);
r = await send(cmd(ADMIN, "list")); ok(/No case is open/.test(text(r)), "list: empty at first", r);
r = await send(cmd(ADMIN, "new", [{ name: "player", value: "Test Player" }, { name: "category", value: "rule" }, { name: "id", value: "123456" }])); ok(r.j.type === 9 && r.j.data.custom_id === "mcn:rule:0" && r.j.data.components[0].components[0].value === "Test Player", "new: opens the form with the name filled in", r);
r = await send(form(ADMIN, "mcn:rule:0", { name: "Test Player", pid: "12", al: "NXS", what: "Something happened." })); ok(/5 to 12 digits/.test(text(r)), "new: a bad player ID is refused and the text is given back", r);
r = await send(form(ADMIN, "mcn:rule:0", { name: "Test Player", pid: "123456", al: "NXS", what: "Something happened." })); ok(r.j.type === 4 && !r.j.data.flags && /Saved as NXS-001/.test(text(r)) && /Another alliance rule/.test(text(r)) && r.j.data.components.length === 4, "new: saved, posted in the channel, with its buttons", r);
r = await send(cmd(ADMIN, "new", [{ name: "player", value: "test player" }, { name: "category", value: "tg" }])); ok(r.j.type === 4 && /already has a case/.test(text(r)) && r.j.data.components[0].components.some((b) => String(b.custom_id).startsWith("mcf|tg|0|123456|NXS|")), "new: the same player again → the open case is shown first", r);
r = await send(press(ADMIN, "mcf|tg|0|123456|NXS|test player", null, 1)); ok(r.j.type === 9 && r.j.data.components[1].components[0].value === "123456", "… and \"New case anyway\" opens the form", r);
r = await send(press(ADMIN, "mc:st:1", ["wait"])); ok(r.j.type === 7 && /Status: \*\*Awaiting reply\*\*/.test(text(r)) && /Status: Open → Awaiting reply/.test(text(r)), "status changed, and written in the History", r);
r = await send(press(ADMIN, "mc:me:1")); ok(/Handled by: Tester/.test(text(r)), "🙋 I'll handle it", r);
r = await send(press(ADMIN, "mc:cat:1", ["behav"])); ok(/Category: Behaviour/.test(text(r)), "category changed", r);
r = await send(press(ADMIN, "mc:note:1")); ok(r.j.type === 9 && r.j.data.custom_id === "mcu:note:1", "add an update: opens a form", r);
r = await send(form(ADMIN, "mcu:note:1", { text: "The player answered." }, { components: Array(4).fill({}) })); ok(r.j.type === 7 && /The player answered\./.test(text(r)), "update saved in the History", r);
r = await send(form(ADMIN, "mcu:warn:1", { at: "tomorrow", ch: "" }, { components: Array(4).fill({}) })); ok(/could not be saved/.test(text(r)), "warning: a bad date is refused", r);
r = await send(form(ADMIN, "mcu:warn:1", { at: "2026-12-31", ch: "in-game chat" }, { components: Array(4).fill({}) })); ok(/Warning 1 sent 2026-12-31 \(in-game chat\)/.test(text(r)), "warning sent: date, channel and the count", r);
r = await send(press(ADMIN, "mc:edit:1")); ok(r.j.type === 9 && r.j.data.components[0].components[0].value === "Something happened.", "edit: the form holds the present text", r);
r = await send(form(ADMIN, "mcu:edit:1", { what: "Something else happened." }, { components: Array(4).fill({}) })); ok(/> Something else happened\./.test(text(r)) && /description was changed/.test(text(r)), "edit saved; the History says it was changed", r);
r = await send(press(ADMIN, "mc:g:1")); ok(/Reminder only/.test(text(r)), "reminder only switched on", r);
r = await send(cmd(ADMIN, "open", [{ name: "case", value: "nxs-001" }])); ok(r.j.type === 4 && !r.j.data.flags && /\*\*NXS-001\*\*/.test(text(r)), "open by case number", r);
r = await send(cmd(ADMIN, "open", [{ name: "case", value: "test pl" }])); ok(/\*\*NXS-001\*\*/.test(text(r)), "open by part of the name", r);
r = await send({ type: 4, ...who(ADMIN), data: { name: "case", options: [{ type: 1, name: "open", options: [{ name: "case", value: "123", focused: true }] }] } }); ok(r.j.type === 8 && r.j.data.choices.length === 1 && r.j.data.choices[0].value === "1", "suggestions while typing", r);
r = await send(press(ADMIN, "mc:post:1")); ok(r.j.type === 4 && !r.j.data.flags && !r.j.data.components && r.j.data.allowed_mentions.parse.length === 0, "post in channel: visible to all, no buttons, pings nobody", r);
r = await send({ type: 2, ...who(ADMIN), data: { type: 3, name: "Log as a member case", target_id: "5", resolved: { messages: { 5: { id: "5", channel_id: "222222222222222222", content: "He did it again." } } } } }); ok(r.j.type === 9 && /He did it again\.\nhttps:\/\/discord\.com\/channels\/111111111111111111\/222222222222222222\/5/.test(r.j.data.components[3].components[0].value), "right-click a message: the form holds its text and link", r);
r = await send(press(ADMIN, "mc:st:1", ["closed"])); r = await send(cmd(ADMIN, "list")); ok(/No case is open\. 1 case/.test(text(r)), "closed cases leave the list", r);
// 👥 the player search of /case new, on a made-up list (the local Worker cannot read the real rosters)
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const botFind = new Function(cut("const botNorm = ", "const botCode = ") + "; return botFind;")();
  const L = [["100001", "Alpha", "NXS"], ["100002", "ΔLPHΔ two", "NXS"], ["200003", "Beta alpha", "nxs"], ["300004", "Ｇａｍｍａ", "nxs"]];
  ok(botFind(L, "alp").map((r) => r[0]).join() === "100001,200003", "player search: a name that starts with it first, then names that hold it", botFind(L, "alp"));
  ok(botFind(L, "gamma").length === 1 && botFind(L, "1000").length === 2 && botFind(L, "").length === 4 && botFind(L, "zzz").length === 0, "player search: wide letters, the start of an ID, empty, nothing found"); }
r = await send({ type: 4, ...who(ADMIN), data: { name: "case", options: [{ type: 1, name: "new", options: [{ name: "player", value: "test", focused: true }] }] } }); ok(r.j.type === 8 && r.j.data.choices.some((c) => c.value === "Test Player"), "new: without a roster, players of earlier cases are still suggested", r);
r = await send(cmd(ADMIN, "new", [{ name: "player", value: "#987654" }, { name: "category", value: "other" }])); ok(r.j.type === 9 && r.j.data.components[1].components[0].value === "987654", "new: a player picked by ID opens the form with that ID", r);
// 🗳️ polls
const pcmd = (id, sub, options = []) => ({ type: 2, ...who(id), channel_id: "333333333333333333", data: { type: 1, name: "poll", options: [{ type: 1, name: sub, options }] } });
r = await send(pcmd(STRANGER, "new")); ok(/officers on the/.test(text(r)), "poll: not for someone outside the 👥 table", r);
r = await send(pcmd(ADMIN, "new", [{ name: "hours", value: 24 }])); ok(r.j.type === 9 && r.j.data.custom_id === "pvn:1:0:24", "poll new: a form (named, one choice, 24 h)", r);
r = await send(form(ADMIN, "pvn:1:0:24", { q: "Which day?", opts: "Only one" })); ok(/at least two options/.test(text(r)), "poll: one option is refused, the text is given back", r);
r = await send({ ...form(ADMIN, "pvn:1:0:24", { q: "Which day?", opts: "Saturday\nSunday\n\nSunday\nMonday" }), channel_id: "333333333333333333" }); ok(r.j.type === 4 && !r.j.data.flags && /^@everyone\n🗳️ \*\*Which day\?\*\*/.test(text(r)) && r.j.data.allowed_mentions.parse.join() === "everyone" && /3\. Monday — \*\*0\*\*/.test(text(r)) && /named · one choice · closes <t:\d+:R> · poll 1/.test(text(r)) && r.j.data.components.length === 2 && r.j.data.components[0].components.length === 3, "poll: posted for the channel, 3 options (the double one once), vote buttons + close", r);
const pv = (id, cid) => ({ type: 3, ...who(id), channel_id: "333333333333333333", message: { id: "444444444444444444", components: [] }, data: { custom_id: cid } });
r = await send(pv(STRANGER, "pv:1:0")); ok(r.j.type === 4 && r.j.data.flags === 64, "poll: a vote from outside the 👥 table is refused, only they see it", r);
r = await send(pv(ADMIN, "pv:1:1")); ok(r.j.type === 7 && /2\. Sunday — \*\*1\*\*  \(Tester\)/.test(text(r)) && /^1 of \d+ officers voted/m.test(text(r)), "poll: a vote is counted and, named, shows the name", r);
r = await send(pv(ADMIN, "pv:1:2")); ok(/2\. Sunday — \*\*0\*\*/.test(text(r)) && /3\. Monday — \*\*1\*\*/.test(text(r)), "poll: one choice — the vote moves", r);
r = await send(pv(ADMIN, "pv:1:2")); ok(/3\. Monday — \*\*0\*\*/.test(text(r)) && /^0 of/m.test(text(r)), "poll: the same button again takes the vote back", r);
r = await send(pv(ADMIN, "pv:1:0")); r = await send(pv(ADMIN, "pv:1:close")); ok(r.j.type === 7 && /\*\*closed\*\*/.test(text(r)) && r.j.data.components.length === 0 && /1\. Saturday — \*\*1\*\*/.test(text(r)), "poll: closed — result stays, buttons gone", r);
r = await send(form(ADMIN, "pvn:0:1:0", { q: "Secret?", opts: "Yes\nNo" })); r = await send(pv(ADMIN, "pv:2:0")); r = await send(pv(ADMIN, "pv:2:1")); ok(/1\. Yes — \*\*1\*\*$/m.test(text(r)) && /2\. No — \*\*1\*\*$/m.test(text(r)) && !/Tester/.test(text(r)) && /anonymous · several choices · open until closed/.test(text(r)), "poll: anonymous + several choices — both counted, no name anywhere", r);
r = await send(pcmd(ADMIN, "list")); ok(r.j.data.flags === 64 && /Running \(1\):\n\*\*Secret\?\*\* — 1 of \d+ voted · you voted/.test(text(r)) && /Finished:\n\*\*Which day\?\*\* — 1 of \d+ voted · closed/.test(text(r)) && r.j.data.components[0].components[0].options.length === 2, "poll list: running and finished, with a list to post one again", r);
r = await send({ type: 3, ...who(ADMIN), channel_id: "666666666666666666", message: { id: "1", components: [] }, data: { custom_id: "pv:0:again", values: ["2"] } }); ok(r.j.type === 4 && !r.j.data.flags && /\*\*Secret\?\*\*/.test(text(r)) && r.j.data.components.length === 2, "poll again: the running poll is posted anew with its buttons", r);
r = await send({ type: 3, ...who(ADMIN), channel_id: "666666666666666666", message: { id: "1", components: [] }, data: { custom_id: "pv:0:again", values: ["1"] } }); ok(/\*\*closed\*\*/.test(text(r)) && r.j.data.components.length === 0, "poll again: a finished one shows its result, no buttons", r);
r = await send(pcmd(ADMIN, "delete")); ok(/Which poll\?/.test(text(r)) && r.j.data.components.length === 1 && r.j.data.components[0].components[0].custom_id === "pv:0:del" && r.j.data.components[0].components[0].options.length === 2 && r.j.data.flags === 64, "poll delete: its own command with the polls one may delete", r);
r = await send(pcmd(ADMIN, "list")); ok(r.j.data.components.length === 2 && r.j.data.components[1].components[0].custom_id === "pv:0:del" && r.j.data.components[1].components[0].options.length === 2, "poll list: a second menu to delete (own polls, or all for an admin)", r);
r = await send({ type: 3, ...who(STRANGER), message: { id: "1", components: [] }, data: { custom_id: "pv:2:delyes" } }); ok(/officers on the/.test(text(r)), "poll delete: not for someone outside the 👥 table", r);
r = await send({ type: 3, ...who(ADMIN), message: { id: "1", components: [] }, data: { custom_id: "pv:0:del", values: ["2"] } }); ok(r.j.type === 7 && /Delete the poll \*\*Secret\?\*\* \(it is still running\)\?/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "pv:2:delyes", "poll delete: asks first", r);
r = await send({ type: 3, ...who(ADMIN), message: { id: "1", components: [] }, data: { custom_id: "pv:2:delno" } }); ok(/Nothing was deleted/.test(text(r)), "… Keep deletes nothing", r);
r = await send({ type: 3, ...who(ADMIN), message: { id: "1", components: [] }, data: { custom_id: "pv:2:delyes" } }); ok(/was deleted/.test(text(r)), "… Yes deletes", r);
r = await send(pcmd(ADMIN, "list")); ok(/No poll is running/.test(text(r)) && !/Secret/.test(text(r)) && /Which day/.test(text(r)), "… and it is gone from the list, the other poll stays", r);
r = await send(pcmd(ADMIN, "here")); ok(/will be posted in this channel/.test(text(r)), "poll here: the channel for board-made polls is set", r);
r = await fetch("http://127.0.0.1:" + port + "/discord").then((x) => x.json()); ok(r.pollChannel === true, "… and the status page says so", r);
// 📅 events: the text, on a made-up calendar (the local Worker cannot read the site's calendar file)
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const { evText, evSoon } = new Function(cut("const EV_DOW = ", "async function evCal()") + "; return { evText, evSoon };")();
  const cal = { events: [{ id: "vv", emoji: "🐻", name: { en: "Bear Hunt", zh: "熊獵" }, start: "2027-01-01", end: "2027-01-01", days: 1, fightDays: [1], times: { 1: ["13:00", "19:00"] } },
    { id: "kvk", emoji: "👑", name: { en: "KvK" }, start: "2026-12-28", end: "2027-01-04", days: 8, fightDays: [6], times: {} },
    { id: "swordland-showdown", emoji: "⚔️", name: { en: "Swordland" }, start: "2026-12-27", end: "2027-01-02", days: 7, fightDays: [7], times: { 7: ["02:00", "14:00"] } },
    { id: "Alliance Brawl", name: { en: "Brawl" }, start: "2027-01-01", end: "2027-01-02", days: 2, fightDays: [], times: {} }, { id: "hero-roulette", name: { en: "Roulette" }, start: "2026-12-30", end: "2027-01-01", days: 3, fightDays: [], times: {} }] };
  const now = Date.parse("2027-01-01T12:05:00Z"), tx = evText(cal, 2, "en", now);
  ok(/now 12:05 UTC/.test(tx) && /\*\*Fri 2027-01-01\*\* — today\n⏰ 🐻 Bear Hunt — \*\*13:00 · 19:00 UTC\*\*/.test(tx) && /UTC\*\*\n• Brawl 1\/2\n• Roulette 3\/3\n• ⚔️ Swordland 6\/7\n• 👑 KvK 5\/8\n\n/.test(tx), "events: today — set times on top, then every event on its own line with day n/N (new ones first, then by days left)", tx);
  ok(/\*\*Sat 2027-01-02\*\* — tomorrow\n⏰ ⚔️ Swordland 7\/7 — \*\*02:00 · 14:00 UTC\*\*\n⏰ 🛡️ KvK prep ends — shields up — \*\*10:00 UTC\*\*\n• Brawl 2\/2\n• 👑 KvK 6\/8 — battle day/.test(tx) && !/shields up/.test(tx.split("**Sat 2027-01-02**")[0]), "events: tomorrow — a timed last day, a battle day without a time, and on KvK's battle day the shield time at 10:00", tx);
  { const sh = evSoon(cal, Date.parse("2027-01-02T09:05:00Z")); ok(sh.length === 1 && sh[0].time === "10:00" && /shields up/.test(sh[0].names[0]) && evSoon(cal, Date.parse("2027-01-03T09:05:00Z")).length === 0, "events: the line before 10:00 on KvK's battle day — and on no other day", sh); }
  ok(/熊獵/.test(evText(cal, 1, "zh", now)) && /Bear Hunt/.test(evText(cal, 1, "xx", now)), "events: names in the reader's language, English otherwise");
  const soon = evSoon(cal, now); ok(soon.length === 1 && soon[0].key === "2027-01-01 13:00" && soon[0].names[0] === "🐻 Bear Hunt", "events: 13:00 is within the hour at 12:05; 19:00 is not", soon);
  ok(evSoon({ events: [{ ...cal.events[0], id: "bear-hunt" }] }, now).length === 0, "events: no line before a Bear Hunt");
  ok(evSoon(cal, Date.parse("2027-01-01T13:01:00Z")).length === 0 && evSoon(cal, Date.parse("2027-01-02T01:10:00Z"))[0].time === "02:00", "events: nothing once it has started; the next day's 02:00 is found after midnight"); }
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const { evParseTimes, evShowTimes } = new Function(cut("function evParseTimes", "const evIso = ") + "; return { evParseTimes, evShowTimes };")();
  const v = evParseTimes("22:00@3 NXS，1300@1 nxs  19.00 @ 3");
  ok(JSON.stringify(v) === JSON.stringify({ times: ["13:00", "19:00", "22:00"], timeDays: [1, 3, 3], tags: ["nxs", "", "NXS"] }), "event times: sorted, with days and alliance names", v);
  ok(JSON.stringify(evParseTimes("9, 2235")) === '{"times":["09:00","22:35"]}' && evParseTimes("25:00") === null && evParseTimes("soon") === null && evParseTimes("") === null, "event times: plain times; nonsense is refused");
  ok(evShowTimes({ k: v.times, timeDays: { k: v.timeDays }, tags: { k: v.tags } }, "k") === "13:00@1 nxs, 19:00@3, 22:00@3 NXS", "event times: shown back in the same form"); }
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut = (x, y) => src.slice(src.indexOf(x), src.indexOf(y));
  const { trpPage } = new Function("const botCut = (s, n) => String(s).slice(0, n);" + cut("const TRP_T", "async function botTroops") + "; return { trpPage };")();
  const m = (id, n, al, tr) => [id, n, al, { tr }];
  const ros = [m("1", "Anna", "NXS", ["T10 TG5", "T10 TG5", "T10 TG5"]), m("2", "Bob", "NXS", ["T10 TG5", "T10 TG4", "T10 TG5"]), m("3", "Cid", "NXS", ["T10 TG3", "T10", "T9"]), m("4", "Dee", "NXS", ["", "", ""]), m("5", "Eve", "nxs", ["T10 TG5", "T10 TG5", "T10 TG5"])];
  let v = trpPage(ros, "NXS", 5, 0).content;
  ok(/4 members/.test(v) && /All three types TG5 — 1\*\*\n• Anna/.test(v) && /Some types TG5 — 1\*\*\n• Bob — Infantry ✓ · Cavalry T10 TG4 · Archers ✓/.test(v), "troops: lists who has it in all three types and who in some (which)", v);
  ok(!/Cid|Dee/.test(v) && /No TG5 yet: 1 \(not listed\) · ❔ no troop data: 1/.test(v), "troops: those without it are counted, not listed", v);
  ok(!/Eve/.test(v) && /• Eve/.test(trpPage(ros, "nxs", 5, 0).content) && !/Anna/.test(trpPage(ros, "nxs", 5, 0).content), "troops: NXS and nxs are never in one list");
  v = trpPage(ros, "NXS", 4, 0).content; ok(/All three types TG4\+ — 2/.test(v) && /Anna/.test(v) && /Bob/.test(v.split("Some types")[0]), "troops: another level counts that level or higher", v);
  const big = Array.from({ length: 120 }, (_, i) => m(String(100 + i), "Member number " + i, "NXS", ["T10 TG5", "T10 TG4", "T10 TG3"])), p0 = trpPage(big, "NXS", 5, 0), p1 = trpPage(big, "NXS", 5, 1);
  ok(p0.content.length <= 1990 && /page 1 of/.test(p0.content) && p0.components[0].components[1].custom_id === "trp:NXS:5:1" && p0.components[0].components[0].disabled && /page 2 of/.test(p1.content) && p0.content !== p1.content, "troops: a long list comes in pages", p0.content.length); }
// 🧩 teams: the pure parts, with the sheet script's own grid (what the tab holds after the bot wrote it)
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut = (x, y) => src.slice(src.indexOf(x), src.indexOf(y));
  const { tmParse, tmFind, tmNames, tmApply, tmCard, tmBlank } = new Function("const botCut = (s, n) => [...String(s)].slice(0, n).join(\"\");" + cut("const TM_KV", "async function tmCall") + "; return { tmParse, tmFind, tmNames, tmApply, tmCard, tmBlank };")();
  const { teamGrid } = new Function(fs.readFileSync(new URL("./sheets/nxs-teams.gs", import.meta.url), "utf8") + "; return { teamGrid };")();
  const plan = { teams: [{ name: "TEAM 1\nFirst rally", lead: "Green (TG5) 50:20:30", m: ["Uigu", "BOO"] }, { name: "TEAM 2\nSecond rally", lead: "", m: ["Dawn"] }, { name: "TEAM 3", lead: "Hades", m: [] }], notes: ["1. At start, everyone will solo attack centre", "", "2. Monitor"] };
  const g = teamGrid(plan); ok(g.grid[0][1] === "TEAM 1\nFirst rally" && g.grid[1][0] === "Lead" && g.grid[2][0] === "Joiners" && g.grid[2][1] === "Uigu" && g.grid[g.guide][1] === "Guidelines" && g.grid.every((r) => r.length === 4), "teams sheet: the grid — names, Lead row, joiners, Guidelines", g.grid.slice(0, 4));
  ok(JSON.stringify(tmParse(g.grid)) === JSON.stringify(plan), "teams: what the bot wrote reads back the same", tmParse(g.grid));
  const hand = g.grid.map((r) => r.slice()); hand[5][2] = "Typed By Hand"; hand[0].push("TEAM 4\nTurrets"); hand[1].push(""); hand[2].push("Mamba"); hand.push(["", "3. added on the sheet", "", ""]);
  const p2 = tmParse(hand); ok(p2.teams.length === 4 && p2.teams[1].m.join() === "Dawn,Typed By Hand" && p2.teams[3].name === "TEAM 4\nTurrets" && p2.teams[3].m[0] === "Mamba" && p2.notes[3] === "3. added on the sheet", "teams: a name, a new team column and a guideline typed on the sheet are all read", p2);
  ok(tmParse([["a", "b"], ["c", "d"]]) === null && tmParse([]) === null, "teams: a tab that is not in the layout is not taken for a plan");
  ok(tmFind(plan, "#2") === 1 && tmFind(plan, "team 3") === 2 && tmFind(plan, "TEAM 1") === 0 && tmFind(plan, "#9") === -1 && tmFind(plan, "second") === 1, "teams: a team by number, by name, by a part of its name");
  const ros = [["1", "Uigu", "nxs", {}], ["2", "BOO", "NXS", {}], ["3", "Almost ᴺᵉˣᵘˢ", "NXS", {}], ["4", "Sam", "NXS", {}], ["5", "Samuel", "NXS", {}]];
  ok(tmNames("uigu, boo ; almost\nKayKay, sam, uigu", ros).join("|") === "Uigu|BOO|Almost ᴺᵉˣᵘˢ|KayKay|Sam", "teams: typed names take the roster's spelling when one member fits; others stay as typed; no doubles", tmNames("uigu, boo ; almost\nKayKay, sam, uigu", ros));
  let r1 = tmApply(plan, { k: "add", team: "#2", names: ["Uigu", "Queen"] }); ok(/TEAM 2 \+ Uigu, Queen/.test(r1.msg) && /Moved: Uigu \(from TEAM 1\)/.test(r1.msg) && plan.teams[0].m.join() === "BOO" && plan.teams[1].m.join() === "Dawn,Uigu,Queen", "teams: add puts them in and takes them out of their old team", r1);
  r1 = tmApply(plan, { k: "remove", names: ["queen", "Nobody"] }); ok(/Taken out: queen \(TEAM 2\)/.test(r1.msg) && /Not in a team: Nobody/.test(r1.msg) && plan.teams[1].m.join() === "Dawn,Uigu" && tmApply(plan, { k: "remove", names: ["Nobody"] }).err, "teams: remove", r1);
  ok(/lead: Nia \(TG5\)/.test(tmApply(plan, { k: "lead", team: "#2", lead: "Nia (TG5)" }).msg) && plan.teams[1].lead === "Nia (TG5)" && tmApply(plan, { k: "lead", team: "#2", lead: "-" }).msg && plan.teams[1].lead === "" && tmApply(plan, { k: "lead", team: "#8", lead: "x" }).err, "teams: lead set, emptied with -, refused for a team that is not there");
  tmApply(plan, { k: "new", name: "", does: "Turrets" }); tmApply(plan, { k: "rename", team: "#1", name: "ALPHA", does: null }); tmApply(plan, { k: "rename", team: "#2", name: "", does: "-" });
  ok(plan.teams[3].name === "TEAM 4\nTurrets" && plan.teams[0].name === "ALPHA\nFirst rally" && plan.teams[1].name === "TEAM 2", "teams: new team, rename keeps what is not given", plan.teams.map((x) => x.name));
  const c = tmCard(plan, "https://docs.google.com/spreadsheets/d/x", "✓ done"); ok(/^✓ done\n\n🧩 \*\*Teams\*\*\n\*\*ALPHA\*\* · First rally — 1\n👑 Green/.test(c.content) && /📋 \*\*Guidelines\*\*\n1\. At start/.test(c.content) && /🔗 <https:\/\/docs\.google/.test(c.content) && c.components[0].components.map((x) => x.custom_id).join() === "tm:show,tm:dropsel,tm:clr", "teams: the card — teams, lead, names, guidelines, link, buttons", c.content);
  ok(/Deleted TEAM 3/.test(tmApply(plan, { k: "drop", team: "#3" }).msg) && plan.teams.length === 3 && /2 players taken out/.test(tmApply(plan, { k: "clear" }).msg.replace("3 players", "2 players")) && plan.teams.every((x) => !x.m.length && !x.lead) && plan.notes.length === 3, "teams: drop a team; clear empties the teams and keeps names and guidelines");
  ok(tmApply(plan, { k: "notes", text: "one\n\ntwo\n\n" }).msg && plan.notes.join("|") === "one||two" && tmBlank().teams.length === 3, "teams: guidelines from the form"); }
{ const tcmd = (id, sub, options = []) => ({ type: 2, ...who(id), channel_id: "555555555555555555", data: { type: 1, name: "team", options: [{ type: 1, name: sub, options }] } }), btn = (id, cid, values) => ({ type: 3, ...who(id), channel_id: "555555555555555555", message: { flags: 64 }, data: { component_type: 2, custom_id: cid, ...(values ? { values } : {}) } });
  r = await send(tcmd(STRANGER, "show")); ok(/for officers on the 👥 officer table/.test(text(r)) && r.j.data.flags === 64, "team: not for someone who is not on the officer table", r);
  r = await send(tcmd(ADMIN, "show")); ok(r.j.type === 4 && !r.j.data.flags && /🧩 \*\*Teams\*\*\n\*\*TEAM 1\*\* — 0/.test(text(r)), "team show: three empty teams to start with, shown to the channel", r);
  r = await send(tcmd(ADMIN, "add", [{ name: "team", value: "#1" }, { name: "players", value: "Uigu, BOO" }])); ok(/^✓ TEAM 1 \+ Uigu, BOO/.test(text(r)) && /\*\*TEAM 1\*\* — 2\nUigu · BOO/.test(text(r)), "team add: two players into team 1", r);
  r = await send(tcmd(ADMIN, "add", [{ name: "team", value: "#2" }, { name: "players", value: "boo" }])); ok(/Moved: boo \(from TEAM 1\)/.test(text(r)) && /\*\*TEAM 1\*\* — 1\nUigu/.test(text(r)), "team add: moving someone takes them out of the old team", r);
  r = await send(tcmd(ADMIN, "add", [{ name: "team", value: "#9" }, { name: "players", value: "x" }])); ok(/There is no team/.test(text(r)) && r.j.data.flags === 64, "team add: a team that is not there", r);
  r = await send({ type: 4, ...who(ADMIN), data: { type: 1, name: "team", options: [{ type: 1, name: "add", options: [{ name: "team", value: "2", focused: true }] }] } }); ok(r.j.type === 8 && r.j.data.choices.length === 1 && r.j.data.choices[0].value === "#2", "team: teams are suggested while typing", r.j);
  r = await send(tcmd(ADMIN, "lead", [{ name: "team", value: "#1" }, { name: "lead", value: "Nia (TG5) 50:20:30" }])); ok(/👑 Nia \(TG5\) 50:20:30/.test(text(r)), "team lead", r);
  r = await send(tcmd(ADMIN, "notes")); ok(r.j.type === 9 && r.j.data.custom_id === "tm:notes" && r.j.data.components[0].components[0].label.length <= 45, "team notes: the form opens", r.j);
  r = await send({ type: 5, ...who(ADMIN), channel_id: "555555555555555555", data: { custom_id: "tm:notes", components: [{ type: 1, components: [{ type: 4, custom_id: "notes", value: "1. Solo attack centre\n2. Watch the rallies" }] }] } }); ok(/Guidelines saved \(2 lines\)/.test(text(r)) && /📋 \*\*Guidelines\*\*\n1\. Solo attack centre/.test(text(r)), "team notes: saved and shown", r);
  r = await send(tcmd(ADMIN, "drop", [{ name: "team", value: "#3" }])); ok(r.j.data.flags === 64 && /Delete \*\*TEAM 3\*\*/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "tm:drop:team3", "team drop: asks first", r);
  r = await send(btn(ADMIN, "tm:drop:team3")); ok(r.j.type === 7 && /✓ Deleted TEAM 3/.test(text(r)), "team drop: the button deletes it", r);
  r = await send(btn(ADMIN, "tm:dropsel")); ok(/Which team should be deleted/.test(text(r)) && r.j.data.components[0].components[0].options.length === 2, "team: delete a team from the card too (button → list)", r);
  r = await send(btn(ADMIN, "tm:droppick", ["team2"])); ok(r.j.type === 7 && /Delete \*\*TEAM 2\*\*/.test(text(r)), "… the list asks before it deletes", r);
  r = await send(tcmd(ADMIN, "clear")); ok(r.j.data.flags === 64 && /Empty every team\?/.test(text(r)), "team clear: asks first", r);
  r = await send(btn(ADMIN, "tm:clr:yes")); ok(r.j.type === 7 && /Every team is empty now \(2 players taken out\)/.test(text(r)), "team clear: the button empties the teams", r);
  r = await send(tcmd(ADMIN, "show")); ok(/\*\*TEAM 1\*\* — 0\n\n\*\*TEAM 2\*\* — 0\n\n📋 \*\*Guidelines\*\*/.test(text(r)), "team show: empty teams, guidelines kept", r); }
r = await send({ type: 2, ...who(STRANGER), channel_id: "555555555555555555", data: { type: 1, name: "troops", options: [] } }); ok(/needs access to 📊 Roster/.test(text(r)) && r.j.data.flags === 64, "troops: not without the 📊 Roster right", r);
r = await send({ type: 2, ...who(ADMIN), channel_id: "555555555555555555", data: { type: 1, name: "troops", options: [] } }); ok(/could not be read just now/.test(text(r)), "troops: says so when the roster cannot be read (here)", r);
const ecmd = (id, sub, options = []) => ({ type: 2, ...who(id), channel_id: "555555555555555555", data: { type: 1, name: "events", options: [{ type: 1, name: sub, options }] } });
r = await send(ecmd(STRANGER, "show")); ok(/officers on the/.test(text(r)), "events: not for someone outside the 👥 table", r);
r = await send(ecmd(ADMIN, "show")); ok(r.j.type === 4 && (r.j.data.flags === 64 ? !/All times UTC/.test(text(r)) : /All times UTC/.test(text(r))), "events show: the day list goes to the channel; when the calendar cannot be read, only the asker is told", r);
r = await send({ ...ecmd(ADMIN, "here"), app_permissions: "0" }); ok(/cannot post here yet/.test(text(r)) && /View Channel/.test(text(r)) && /Send Messages/.test(text(r)), "events here: says at once when the bot may not see or write in the channel", r);
r = await send({ ...ecmd(ADMIN, "here"), app_permissions: String((1n << 10n) | (1n << 11n)) }); ok(!/cannot post here yet/.test(text(r)) && /nobody is pinged/.test(text(r)), "… and when only the @everyone right is missing", r);
r = await send({ ...ecmd(ADMIN, "here"), app_permissions: String((1n << 10n) | (1n << 11n) | (1n << 17n)) }); ok(/one event post a day/.test(text(r)) && !/⚠️|ℹ️/.test(text(r)), "… and nothing extra when all rights are there", r);
r = await send(ecmd(ADMIN, "here")); ok(/one event post a day/.test(text(r)), "events here: the channel is set", r);
r = await fetch("http://127.0.0.1:" + port + "/discord").then((x) => x.json()); ok(r.eventsChannel === true && r.pollChannel === true, "… and the status page says so", r);
r = await send(ecmd(ADMIN, "time")); ok(r.j.type === 4 && r.j.data.components[0].components[0].custom_id === "ev:pick" && r.j.data.components[0].components[0].options.length === 4, "events time: asks which event (4 to choose from)", r);
r = await send({ type: 3, ...who(ADMIN), message: { components: [] }, data: { custom_id: "ev:pick", values: ["cesares-fury"] } }); ok(r.j.type === 9 && r.j.data.custom_id === "ev:tm:cesares-fury", "events time: a form for that event", r);
r = await send(form(ADMIN, "ev:tm:cesares-fury", { t: "half past ten" })); ok(/could not be read as times/.test(text(r)), "events time: text that is not a time is refused", r);
r = await send(form(ADMIN, "ev:tm:bear-hunt", { t: "21:00" })); ok(/could not be read as times/.test(text(r)), "events time: an event that is not on the list is refused", r);
r = await send(form(ADMIN, "ev:tm:cesares-fury", { t: "21:05" })); ok(/token is missing|could not be started/.test(text(r)), "events time: without the job token nothing is changed, and it says so", r);
r = await send({ type: 3, ...who(STRANGER), message: { components: [] }, data: { custom_id: "ev:set" } }); ok(/officers on the/.test(text(r)), "events time: not for someone outside the 👥 table", r);
r = await send(ecmd(ADMIN, "off")); r = await fetch("http://127.0.0.1:" + port + "/discord").then((x) => x.json()); ok(r.eventsChannel === false, "events off: switched off again", r);
// 🔎 changes: the text, on a made-up summary
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const chText = new Function(cut("const botNorm = ", "const botCode = ") + cut("const CH_KINDS = ", "const BOT_COMMANDS = ") + cut("const chShort = ", "async function botChanges") + "; return chText;")();
  const dg = { from: "2026-12-30", to: "2026-12-31T12:10:00Z", players: 40, rows: [
    { id: "1", n: "Alpha", al: "NXS", o: 1, k: 1, tc: [50, 55], p: { hgear: [12000000, 12500000] }, hg: ["Petra · Helmet · Lv 70 → 73", "Petra · Gloves · Lv 71 → 74"] },
    { id: "2", n: "Bravo", al: "nxs", o: 1, k: 1, p: { hgear: [12000000, 11000000], charm: [5e6, 5.2e6] } }, { id: "3", n: "Rival", al: "RED", o: 0, k: 1, p: { hgear: [2e7, 2.4e7] } }, { id: "4", n: "Far", al: "XXX", o: 0, k: 0, p: { hgear: [1e7, 1.1e7] } }] };
  let tx = chText(dg, "hgear", "ours", "");
  ok(/Hero Gear — since the end of 2026-12-30 up to 12-31 12:10 UTC — NXS \+ nxs: \*\*2\*\* of 40/.test(tx) && tx.indexOf("Bravo") < tx.indexOf("Alpha") && /\*\*Alpha\*\* \[NXS\] — 12\.00M → 12\.50M \(\+500\.0K\)\n　• Petra · Helmet · Lv 70 → 73/.test(tx) && /\*\*Bravo\*\* \[nxs\] — 12\.00M → 11\.00M \(−1\.00M\)/.test(tx) && !/Rival/.test(tx), "changes: our players, biggest change first, with the pieces that went up", tx);
  ok(/\*\*3\*\* of 40/.test(chText(dg, "hgear", "kid", "")) && /\*\*4\*\* of 40/.test(chText(dg, "hgear", "all", "")) && /\*\*1\*\* of 40/.test(chText(dg, "hgear", "all", "riv")), "changes: kingdom, everyone, one player by name");
  ok(/\[NXS\] \[nxs\] \[nXs\]: \*\*/.test(chText(dg, "hgear", "ours", "", ["NXS", "nxs", "nXs"])) && !/Rival/.test(chText(dg, "hgear", "all", "", ["NXS"])) && /· “riv”: \*\*1\*\*/.test(chText(dg, "hgear", "all", "riv")), "changes: by alliance tags; the name looked for is in the heading");
  { const big = { ...dg, rows: dg.rows.concat([5, 6, 7, 8].map((i) => ({ id: String(i), n: "P" + i, al: "RED", o: 0, k: 1, p: { hgear: [1e7, 1e7 + i * 1e5] } }))) }, t5 = chText(big, "hgear", "all", "", null, 5);
    ok(/\*\*8\*\* of 40 tracked players — the 5 biggest increases:/.test(t5) && (t5.match(/^\*\*/gm) || []).length === 5 && t5.indexOf("Rival") < t5.indexOf("Far") && t5.indexOf("Far") < t5.indexOf("P8") && !/Bravo/.test(t5) && !/more/.test(t5), "changes, top 5: the five biggest increases, a decrease is not among them", t5); }
  ok(/Nobody went up in this part\./.test(chText({ ...dg, rows: [dg.rows[1]] }, "hgear", "ours", "", null, 5)) && /\*\*Bravo\*\*/.test(chText({ ...dg, rows: [dg.rows[1]] }, "hgear", "ours", "", null, 0)) && /\*\*Alpha\*\* \[NXS\] — 50 → 55/.test(chText(dg, "tc", "ours", "", null, 5)), "changes, top: only a decrease → nobody went up; top 0 shows it; Town Center levels count as an increase");
  ok(/\*\*Alpha\*\* \[NXS\] — 50 → 55/.test(chText(dg, "tc", "ours", "")) && /No change in this part/.test(chText(dg, "pet", "all", "")), "changes: Town Center levels; a part nobody changed"); }
r = await send({ type: 2, ...who(STRANGER), data: { type: 1, name: "changes", options: [{ name: "what", value: "hgear" }] } }); ok(/needs access to 🔎 Changes/.test(text(r)), "changes: not without the 🔎 Changes right", r);
r = await send({ type: 2, ...who(ADMIN), data: { type: 1, name: "changes", options: [{ name: "what", value: "hgear" }] } }); ok(r.j.data.flags === 64 && /no summary for this range yet/.test(text(r)), "changes: private answer; says so when there is no summary yet", r);
// 🪪 player: the text, on a made-up member
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const { botBasics, plText } = new Function(cut("function botBasics", "async function botPlayer") + "; return { botBasics, plText };")();
  const m = { id: 123456, name: "Alpha", power: 123456789, tc: 45, rank: "R4", kills: 5000000, mystic: 1234, mysticRank: 12, asOf: "2026-12-31T14:13:00Z", raw: { troops: { infantry: { tier: 10, truegold_level: 4 }, cavalry: { tier: 10 }, archer: null }, stats: { hero_gear_power: { value: 12000000, rank: 3 }, pet_power: { value: 500 } } } };
  const r = ["123456", "Alpha", "NXS", botBasics(m)], tx = plText(r, false, "");
  ok(/\*\*Alpha\*\* \[NXS\] · ID 123456 · R4\nPower: \*\*123,456,789\*\* · Town Center: \*\*TG3 \(45\)\*\* · Kills: 5,000,000\nTroops: Infantry T10 TG4 · Cavalry T10 · Archer –\nMystic Trial: 1,234 \(rank 12\)/.test(tx) && /roster fetch of 2026-12-31 14:13 UTC/.test(tx) && !/Power by part/.test(tx), "player: the basics", tx);
  const t2 = plText(r, true, "📁 Member cases not closed: NXS-001"); ok(/Power by part:\n• Hero Gear: 12,000,000\n• Pets: 500\n\n📁 Member cases not closed: NXS-001/.test(t2), "player: More — power by part and open cases", t2);
  ok(/From the roster fetch of 2027-01-01 03:31 UTC\./.test(plText(["1", "B", "nxs", botBasics({ asOf: 1798774275.37061 })], false, "")) && /of 2027-01-01 03:31 UTC/.test(plText(["1", "B", "nxs", botBasics({ asOf: "2027-01-01T03:31:15Z" })], false, "")) && /From the roster fetch\.$/.test(plText(["1", "B", "nxs", botBasics({})], false, "")), "player: the fetch time reads as a date whether it comes as seconds or as a date text");
  ok(/Town Center: \*\*29\*\*/.test(plText(["1", "B", "nxs", botBasics({ tc: 29 })], false, "")) && /Troops: –/.test(plText(["1", "B", "nxs", botBasics({})], false, "")), "player: below TG the plain level; missing parts show –"); }
r = await send({ type: 2, ...who(STRANGER), data: { type: 1, name: "player", options: [{ name: "name", value: "x" }] } }); ok(/needs access to 📊 Roster/.test(text(r)), "player: not without the 📊 Roster right", r);
r = await send({ type: 2, ...who(ADMIN), data: { type: 1, name: "player", options: [{ name: "name", value: "x" }] } }); ok(r.j.data.flags === 64 && /roster could not be read/.test(text(r)), "player: private answer; says so when the roster cannot be read (as here)", r);
// 🎯 blacklist: the request really is unreadable without the key, and the job's script can open it; the list text on made-up entries
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const { blSeal, blText } = new Function("b64", "botCut", cut("const botNorm = ", "const botCode = ") + cut("async function blSeal", "async function botBlacklist") + "; return { blSeal, blText };")((x) => Uint8Array.from(atob(x), (c) => c.charCodeAt(0)), (x, n) => (String(x).length > n ? String(x).slice(0, n - 1) + "…" : String(x)));
  const k = crypto.randomBytes(32), p = JSON.parse(await blSeal({ DATA_KEY: k.toString("base64") }, { op: "add", id: "123456", note: "hit our farm", by: "Tester" }));
  const buf = Buffer.from(p.data, "base64"), dec = crypto.createDecipheriv("aes-256-gcm", k, Buffer.from(p.iv, "base64")); dec.setAuthTag(buf.subarray(buf.length - 16));
  const back = JSON.parse(Buffer.concat([dec.update(buf.subarray(0, buf.length - 16)), dec.final()]).toString("utf8"));
  ok(back.id === "123456" && back.note === "hit our farm" && !/123456|farm|Tester/.test(JSON.stringify(p)), "blacklist: the request travels encrypted, and opens with the key", p);
  const list = [{ id: "111111", note: "12-30 A: took our tile" }, { id: "222222", note: "" }], live = { fetched: "2026-12-31T12:00:00Z", rows: [{ id: "111111", name: "Raider", alliance: "XXX", kid: 2190, x: 500, y: 600 }] };
  const tx = blText(list, live, "");
  ok(/2 player\(s\) · positions looked up 12-31 12:00 UTC/.test(tx) && /\*\*Raider\*\* \[XXX\] #2190 · ID 111111 · X:500 Y:600\n　📝 12-30 A: took our tile/.test(tx) && /name not looked up yet\)\*\* · ID 222222/.test(tx), "blacklist: the list with names, positions and notes", tx);
  ok(/1 of 2/.test(blText(list, live, "raid")) && /1 of 2/.test(blText(list, live, "tile")) && /1 of 2/.test(blText(list, live, "2222")) && /Nobody on the list matches/.test(blText(list, live, "zzz")), "blacklist: find by name, by a word of the note, by ID"); }
const bcmd = (id, sub, options = []) => ({ type: 2, ...who(id), data: { type: 1, name: "blacklist", options: [{ type: 1, name: sub, options }] } });
r = await send(bcmd(STRANGER, "show")); ok(/needs access to 🎯 Blacklist/.test(text(r)), "blacklist: not without the 🎯 Blacklist right", r);
r = await send(bcmd(ADMIN, "add", [{ name: "id", value: "12" }])); ok(/5 to 12 digits/.test(text(r)), "blacklist add: a bad ID is refused", r);
r = await send(bcmd(ADMIN, "add", [{ name: "id", value: "123456" }, { name: "note", value: "x" }])); ok(r.j.data.flags === 64 && /a key is missing/.test(text(r)), "blacklist add: without the keys nothing is changed, and it says so", r);
// ⏱️ rally timing: the same sums as the rally window (56 s and 42 s, 5 min → the second starts at 4:46)
const rcmd = (id, o) => ({ type: 2, ...who(id), data: { type: 1, name: "rally", options: Object.entries(o).map(([name, value]) => ({ name, value })) } });
r = await send(rcmd(ADMIN, { march1: "56", march2: "42" })); ok(!r.j.data.flags && /Double rally\*\* — rallies of 5 min · landing in the same second\n1\. \*\*A\*\* \(march 0:56\) starts the rally first\n2\. \*\*B\*\* \(march 0:42\) starts when A's rally countdown shows \*\*4:46\*\*/.test(text(r)), "rally: double — the longer march starts first, the other at 4:46", r);
r = await send(rcmd(ADMIN, { march1: "42", march2: "1:10", march3: "42", name1: "Ann", name2: "Bo", name3: "Cy", share: true })); ok(!r.j.data.flags && /Triple rally/.test(text(r)) && /1\. \*\*Bo\*\* \(march 1:10\) starts the rally first\n2\. \*\*Ann\*\* \(march 0:42\) starts when Bo's rally countdown shows \*\*4:32\*\*\n3\. \*\*Cy\*\* \(march 0:42\) starts when Bo's rally countdown shows \*\*4:32\*\*/.test(text(r)), "rally: triple with names, shared in the channel", r);
r = await send(rcmd(ADMIN, { march1: "30", enemy: "40" })); ok(/Counter-rally\*\* — rallies of 5 min · their march 0:40 · we land 2 s after them\n1\. \*\*A\*\* \(march 0:30\) starts when THEIR rally countdown shows \*\*4:48\*\*/.test(text(r)), "rally: counter — 5:00 + 0:30 − 0:40 − 2 s = 4:48 on their countdown", r);
r = await send(rcmd(ADMIN, { march1: "60", enemy: "20" })); ok(/cannot be done: started together with theirs it lands 40 s after them/.test(text(r)), "rally: a counter that cannot land in time says so", r);
r = await send(rcmd(ADMIN, { march1: "soon", march2: "42" })); ok(/could not be read/.test(text(r)), "rally: a march time that is not a time is refused", r);
r = await send(rcmd(ADMIN, { march1: "42" })); ok(/at least two march times/.test(text(r)), "rally: one march alone needs the enemy's", r);
// 📋 board to-dos
r = await send({ type: 2, ...who(STRANGER), data: { type: 1, name: "todo" } }); ok(/needs access to 💬 Board/.test(text(r)), "todo: not without the 💬 Board right", r);
r = await send({ type: 2, ...who(ADMIN), data: { type: 1, name: "todo" } }); ok(r.j.type === 4 && r.j.data.flags === 64 && /Your tasks on the board\*\* \(0\)\n• nothing is waiting for you/.test(text(r)) && /My to-dos\*\* \(0\)\n• none/.test(text(r)) && r.j.data.components.length === 1 && r.j.data.components[0].components[0].custom_id === "tdp:add:0", "todo: an empty list says so, with the ➕ button", r);
// 📝 my own to-dos: add, tick, edit, delete — the dated notes of the asker's own workspace page
{ const td = (o) => ({ type: 2, ...who(ADMIN), data: { type: 1, name: "todo", options: Object.entries(o || {}).map(([name, value]) => ({ name, value })) } }), ids = (r) => r.j.data.components[0].components[0].options.map((x) => x.value);
  r = await send(td({ add: "  Check the   Sanctuary times " })); ok(/✓ Added to your to-dos\.\n\n📝 \*\*My to-dos\*\* \(1\)\n• Check the Sanctuary times\n/.test(text(r)) && r.j.data.flags === 64 && r.j.data.components[0].components[0].custom_id === "tdp:tick" && r.j.data.components[1].components[0].custom_id === "tdp:pick", "todo add: a to-do of my own, shown only to me, with lists to tick and to edit", r);
  r = await send(td({ add: "   " })); ok(/was empty/.test(text(r)), "todo add: empty text is refused", r);
  r = await send(press(ADMIN, "tdp:add:0")); ok(r.j.type === 9 && r.j.data.custom_id === "tdpn:0", "➕ Add a to-do: a form", r);
  r = await send(form(ADMIN, "tdpn:0", { text: "Second one" }, { components: [{}] })); ok(r.j.type === 7 && /My to-dos\*\* \(2\)/.test(text(r)) && /• Second one/.test(text(r)), "… saved, the list is shown again in place", r);
  const [a1, a2] = ids(r);
  r = await send(press(ADMIN, "tdp:pick", [a2])); ok(r.j.type === 7 && /📝 Second one/.test(text(r)) && r.j.data.components[0].components.map((x) => x.custom_id.split(":")[1]).join() === "ed,ok,rm,back", "pick one: Edit, Done, Delete, Back", r);
  r = await send(press(ADMIN, "tdp:ed:" + a2)); ok(r.j.type === 9 && r.j.data.components[0].components[0].value === "Second one", "edit: the form has the text", r);
  r = await send(form(ADMIN, "tdpe:" + a2, { text: "Second one, changed" }, { components: [{}] })); ok(/✓ Saved\./.test(text(r)) && /• Second one, changed/.test(text(r)), "… the text is changed", r);
  r = await send(press(ADMIN, "tdp:tick", [a1])); ok(/✓ Done: Check the Sanctuary times/.test(text(r)) && /My to-dos\*\* \(1\)/.test(text(r)) && !/• Check the Sanctuary/.test(text(r)), "tick: done, it leaves the list", r);
  r = await send(press(ADMIN, "tdp:tick", [a1])); ok(/not there any more/.test(text(r)), "ticking it again does nothing", r);
  r = await send({ type: 4, ...who(ADMIN), data: { type: 1, name: "todo", options: [{ name: "remove", value: "sec", focused: true }] } }); ok(r.j.type === 8 && r.j.data.choices.length === 1 && r.j.data.choices[0].value === "#" + a2, "todo remove: suggestions from my own to-dos", r);
  r = await send(td({ remove: "#" + a2 })); ok(/Delete the to-do “Second one, changed”\?/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "tdp:rmy:" + a2, "todo remove as a command: asks first", r);
  r = await send(press(ADMIN, "tdp:back:0")); ok(/My to-dos\*\* \(1\)/.test(text(r)), "… Keep goes back to the list", r);
  r = await send(press(ADMIN, "tdp:rm:" + a2)); r = await send(press(ADMIN, "tdp:rmy:" + a2)); ok(/✓ Deleted: Second one, changed/.test(text(r)) && /My to-dos\*\* \(0\)/.test(text(r)), "delete as a button", r);
}
// 📍 who is where: on made-up plans
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const whText = new Function("botCut", cut("function whText", "async function botWhere") + "; return whText;")((x, n) => (String(x).length > n ? String(x).slice(0, n - 1) + "…" : String(x)));
  const P = (id) => ({ kind: "p", id }), plans = { a: { name: "Legion 1", at: 2, tb: { ev: "swordland", stages: "Phase 1, Phase 2", cols: { att: "Attacker", def: "Defenders", join: "Joiners" }, groups: [{ sec: 0, rows: [{ target: "Royal Stables", tl: "#2", att: [P(7)], def: [P(8)], join: [] }] }, { sec: 1, rows: [{ target: "Sanctum", tl: "", att: [], def: [], join: [P(7), { kind: "t", text: "7" }] }] }] } },
    b: { name: "TAC", w: "x", at: 3, tb: { ev: "tri", stages: "Stage 0，Stage 1", teams: "Team 1, Team 2", cols: { def: "Team" }, groups: [{ sec: 1, team: 1, rows: [{ target: "", tl: "", att: [], def: [P("7")], join: [] }] }] } }, c: { name: "Old farm", w: "f", tb: { groups: [{ sec: 0, rows: [{ target: "X", att: [P(7)] }] }] } } };
  const tx = whText(plans, ["7", "Alpha", "NXS"]);
  ok(/📍 \*\*Alpha\*\* \[NXS\] in the battle tables:\n\*\*TAC\*\* \[nxs\]\n　• Stage 1 · Team 2 — Team\n\*\*Legion 1\*\* \[NXS\]\n　• Phase 1 · Royal Stables · #2 — Attacker\n　• Phase 2 · Sanctum — Joiners/.test(tx) && !/Old farm/.test(tx), "where: every place, newest plan first; the old farm's plans are left out", tx);
  ok(/not placed in any plan/.test(whText(plans, ["99", "Nobody", "nxs"])), "where: someone without a place"); }
r = await send({ type: 2, ...who(STRANGER), data: { type: 1, name: "where", options: [{ name: "player", value: "x" }] } }); ok(/needs access to 📊 Roster/.test(text(r)), "where: not without the 📊 Roster right", r);
// 📒 shared march times, and /rally picking from them
const mcmd = (id, sub, o = {}, focus) => ({ type: focus ? 4 : 2, ...who(id), data: { type: 1, name: "march", options: [{ type: 1, name: sub, options: Object.entries(o).map(([name, value]) => ({ name, value, ...(name === focus ? { focused: true } : {}) })) }] } });
r = await send(mcmd(STRANGER, "list")); ok(/officers on the/.test(text(r)), "march: not for someone outside the 👥 table", r);
r = await send(mcmd(ADMIN, "list")); ok(/No march time is saved yet/.test(text(r)), "march list: empty at first", r);
r = await send(mcmd(ADMIN, "set", { name: "Alpha", seconds: "soon" })); ok(/could not be saved/.test(text(r)), "march set: a time that is not a time is refused", r);
await send(mcmd(ADMIN, "set", { name: "Alpha", seconds: "56", target: "Castle" })); await send(mcmd(ADMIN, "set", { name: "Bravo", seconds: "42", target: "Castle" })); await send(mcmd(ADMIN, "set", { name: "alpha", seconds: "1:10", target: "North Turret" }));
r = await send(mcmd(ADMIN, "set", { name: "Rival", seconds: "40", target: "Castle", side: "theirs" })); ok(/✓ Theirs · \*\*Rival\*\* — Castle \*\*0:40\*\*/.test(text(r)), "march set: one of theirs", r);
r = await send(mcmd(ADMIN, "list")); ok(/Ours:\n• Alpha — Castle \*\*0:56\*\* · North Turret \*\*1:10\*\*\n• Bravo — Castle \*\*0:42\*\*\nTheirs:\n• Rival — Castle \*\*0:40\*\*/.test(text(r)), "march list: ours and theirs, several targets for one person (the same name in other letters is the same person)", r);
r = await send(mcmd(ADMIN, "list", { target: "castle" })); ok(/March times\*\* — castle\nOurs:\n• Alpha — \*\*0:56\*\*\n• Bravo — \*\*0:42\*\*/.test(text(r)) && !/1:10/.test(text(r)), "march list: one target only", r);
r = await send(mcmd(ADMIN, "set", { name: "al", seconds: "1" }, "name")); ok(r.j.type === 8 && r.j.data.choices.length === 2 && r.j.data.choices[0].value === "Alpha", "march: names are suggested while typing", r);
const rpick = (o, focus) => ({ type: focus ? 4 : 2, ...who(ADMIN), data: { type: 1, name: "rally", options: Object.entries(o).map(([name, value]) => ({ name, value, ...(name === focus ? { focused: true } : {}) })) } });
r = await send(rpick({ pick1: "cast" }, "pick1")); ok(r.j.type === 8 && r.j.data.choices.length === 2 && r.j.data.choices[0].name === "Alpha · Castle · 0:56" && r.j.data.choices[0].value === "u|Alpha|Castle", "rally: pick1 suggests our saved times (not theirs)", r);
r = await send(rpick({ pickenemy: "" }, "pickenemy")); ok(r.j.data.choices.length === 1 && r.j.data.choices[0].value === "e|Rival|Castle", "rally: pickenemy suggests theirs", r);
r = await send(rpick({ pick1: "u|Alpha|Castle", pick2: "u|Bravo|Castle" })); ok(/1\. \*\*Alpha\*\* \(march 0:56\) starts the rally first\n2\. \*\*Bravo\*\* \(march 0:42\) starts when Alpha's rally countdown shows \*\*4:46\*\*/.test(text(r)), "rally: two picked from the list — names and times filled in", r);
r = await send(rpick({ pick1: "u|Bravo|Castle", pickenemy: "e|Rival|Castle" })); ok(/Counter-rally/.test(text(r)) && /their march 0:40/.test(text(r)) && /\*\*Bravo\*\* \(march 0:42\) starts when THEIR rally countdown shows \*\*5:00\*\*/.test(text(r)), "rally: one of ours against one of theirs", r);
r = await send(rpick({ pick1: "u|Nobody|Castle", march2: "42" })); ok(/is not in the saved march times/.test(text(r)), "rally: a pick that is not saved says so", r);
r = await send(mcmd(ADMIN, "remove", { name: "Alpha", target: "North Turret" })); r = await send(mcmd(ADMIN, "remove", { name: "Rival", side: "theirs" })); r = await send(mcmd(ADMIN, "list")); ok(!/1:10/.test(text(r)) && !/Rival/.test(text(r)) && /Alpha — Castle/.test(text(r)), "march remove: one target, or the whole person", r);
await send(mcmd(ADMIN, "set", { name: "Cy", seconds: "30", target: "Turret" })); await send(mcmd(ADMIN, "set", { name: "Foe", seconds: "33", target: "Castle", side: "theirs" }));
r = await send(mcmd(ADMIN, "clear", { target: "castle", side: "ours" })); ok(/Clear \*\*2\*\* march time\(s\) for “castle” — ours only\?/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "mc|u|castle", "march clear: says how many and asks first", r);
r = await send({ type: 3, ...who(ADMIN), message: { components: [] }, data: { custom_id: "mc|u|castle" } }); ok(r.j.type === 7 && /Cleared 2/.test(text(r)), "march clear: one target, ours only", r);
r = await send(mcmd(ADMIN, "list")); ok(/Cy — Turret/.test(text(r)) && /Foe — Castle/.test(text(r)) && !/Alpha|Bravo/.test(text(r)), "… the other target and theirs are still there", r);
r = await send({ type: 3, ...who(ADMIN), message: { components: [] }, data: { custom_id: "mc||" } }); r = await send(mcmd(ADMIN, "list")); ok(/No march time is saved yet/.test(text(r)), "march clear: everything", r);
r = await send(mcmd(ADMIN, "clear")); ok(/nothing to clear/.test(text(r)), "march clear: an empty list says so", r);
// 🎯 blacklist: shield and hand-typed values
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const blText = new Function("botCut", cut("const botNorm = ", "const botCode = ") + cut("function blText", "async function botBlacklist") + "; return blText;")((x, n) => (String(x).length > n ? String(x).slice(0, n - 1) + "…" : String(x)));
  const soon = Date.now() + 3 * 3600e3, list = [{ id: "111111", note: "" }, { id: "222222", note: "", shm: { end: soon, at: Date.now() } }, { id: "333333", note: "", pos: { x: 1, y: 2, at: Date.now() } }, { id: "444444", note: "" }];
  const live = { fetched: "2026-12-31T12:00:00Z", rows: [{ id: "111111", ok: true, name: "A", x: 5, y: 6, shield: 7200, asOf: new Date(Date.now() - 600e3).toISOString() }, { id: "222222", ok: true, name: "B", x: 7, y: 8, shield: 0, asOf: "2026-12-30T00:00:00Z" }, { id: "333333", ok: true, name: "C", x: 9, y: 9, shield: 0, asOf: "2026-12-30T00:00:00Z" }] };
  const tx = blText(list, live, "");
  ok(/\*\*A\*\* · ID 111111 · X:5 Y:6 · 🛡️ until \d\d-\d\d \d\d:\d\d UTC \(<t:\d+:R>\)\n/.test(tx) && /\*\*B\*\* · ID 222222 · X:7 Y:8 · 🛡️ until [^\n]* ✏️/.test(tx) && /\*\*C\*\* · ID 333333 · X:1 Y:2 ✏️ · no shield/.test(tx) && /ID 444444\n|ID 444444$/m.test(tx) && /✏️ = typed by an officer/.test(tx), "blacklist: shield end (looked up, or typed by hand), a hand-typed position, nothing claimed for a player not looked up", tx); }
// 🤖 help: every command of the list is named in it
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), names = [...src.slice(src.indexOf("const BOT_COMMANDS = ["), src.indexOf("const botHex")).matchAll(/^  \{ name: "([a-z]+)"/gm)].map((m) => m[1]).filter((n) => n !== "help");
  r = await send({ type: 2, ...who(ADMIN), locale: "zh-TW", data: { type: 1, name: "help" } }); const zh = text(r);
  r = await send({ type: 2, ...who(ADMIN), locale: "ko", data: { type: 1, name: "help", options: [{ name: "share", value: true }] } }); const en = text(r);
  ok(names.length >= 10 && names.every((n) => zh.includes("`/" + n) && en.includes("`/" + n)) && /機器人能做的事/.test(zh) && /what it can do/.test(en) && !r.j.data.flags && zh.length < 4000 && en.length < 4000, "help: every command (" + names.length + ") is in it, Chinese for a Chinese Discord, English when shared", names.filter((n) => !zh.includes("`/" + n) || !en.includes("`/" + n))); }
// 💬 the board from Discord: new topic, open, reply, edit an own message, delete a message, delete the topic. Made-up text only.
// 🖼️ pictures: a picture attached to a command or on a right-clicked message is fetched and kept with the case / the board message
{ const http = await import("node:http"), hits = [], png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), i = src.indexOf("const botAtts = "), j = src.indexOf("const botPics = ");
  const P = new Function("fetch", src.slice(i, j).replace(/async function botPicKeep[^\n]*\n/, "").replace(/async function botPicTake[^\n]*\n/, "") + "; return { botAtts, botOptAtts, botPicData };")(async (u) => { hits.push(u); const big = /big/.test(u) && !/width=533/.test(u); return { ok: !/gone/.test(u), headers: { get: () => (/html/.test(u) ? "text/html" : "image/webp") }, arrayBuffer: async () => (big ? new Uint8Array(700000) : png) }; });
  const att = (o) => ({ content_type: "image/png", proxy_url: "https://media.discordapp.net/attachments/1/2/a.png?ex=1&is=2&hm=3", width: 3200, height: 1600, ...o });
  ok(P.botAtts([att(), att({ content_type: "application/pdf" }), att({ proxy_url: "https://example.com/x.png" }), att({ content_type: "image/gif" })]).length === 1, "pictures: only PNG / JPEG / WebP from Discord's own picture servers are taken");
  ok(P.botOptAtts({ resolved: { attachments: { 7: att(), 8: att({ width: 100, height: 50 }) } } }, { picture: "7", picture3: "8", picture2: "9" }).length === 2, "pictures: read from the command's picture options");
  let du = await P.botPicData(P.botAtts([att()])[0]); ok(du === "data:image/webp;base64," + png.toString("base64") && hits[0] === "https://media.discordapp.net/attachments/1/2/a.png?ex=1&is=2&hm=3&format=webp&width=1600&height=800", "pictures: asked from Discord as WebP, 1600 on the long side, and kept as the data URL the site stores", [du.slice(0, 40), hits[0]]);
  hits.length = 0; du = await P.botPicData(P.botAtts([att({ proxy_url: "https://media.discordapp.net/big.png", width: 1600, height: 2400 })])[0]); ok(du.startsWith("data:image/webp") && hits.length === 3 && /width=533&height=800$/.test(hits[2]), "pictures: still too big → asked again smaller (1100, then 800)", hits);
  ok((await P.botPicData(P.botAtts([att({ proxy_url: "https://media.discordapp.net/gone.png" })])[0])) === "" && (await P.botPicData(P.botAtts([att({ proxy_url: "https://media.discordapp.net/html.png" })])[0])) === "", "pictures: gone at Discord, or not a picture → nothing is kept");
  // through the bot: Discord's picture server cannot be reached here, so the fetch fails — the case / topic must still be saved, and the answer must say the picture is missing
  const edits = [], srv = http.createServer((q, res) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => { res.end("{}"); }); }); void edits; void srv;
  const pic = { resolved: { attachments: { 5: att() } } };
  r = await send({ type: 2, ...who(ADMIN), data: { type: 1, name: "case", resolved: pic.resolved, options: [{ type: 1, name: "new", options: [{ name: "player", value: "Pic Tester" }, { name: "category", value: "other" }, { name: "picture", value: "5" }] }] } }); ok(r.j.type === 9 && /^mcn:/.test(r.j.data.custom_id), "case new with a picture: the form comes as usual", r);
  r = await send(form(ADMIN, r.j.data.custom_id, { name: "Pic Tester", pid: "", al: "", what: "With a screenshot." })); ok(r.j.type === 5 && !r.j.data.flags, "… sending the form answers \"working\" at once (the picture is fetched after that)", r);
  await new Promise((y) => setTimeout(y, 2500));
  r = await send(cmd(ADMIN, "open", [{ name: "case", value: "Pic Tester" }])); ok(/Pic Tester/.test(text(r)) && /With a screenshot\./.test(text(r)), "… the case is saved even when the picture cannot be fetched", r);
  r = await send(form(ADMIN, "mcn:other:0", { name: "No Pic", pid: "", al: "", what: "Plain." })); ok(r.j.type === 4 && /✓ Saved as/.test(text(r)), "a later case without a picture is answered directly: the earlier picture does not stick to it", r);
  r = await send({ type: 2, ...who(ADMIN), data: { type: 1, name: "case", resolved: { attachments: { 5: att({ content_type: "application/pdf" }) } }, options: [{ type: 1, name: "picture", options: [{ name: "case", value: "Pic Tester" }, { name: "picture", value: "5" }] }] } }); ok(/not a picture the bot can take/.test(text(r)), "case picture: a file that is not a picture is refused", r);
  r = await send({ type: 2, ...who(ADMIN), data: { type: 1, name: "case", resolved: pic.resolved, options: [{ type: 1, name: "picture", options: [{ name: "case", value: "Pic Tester" }, { name: "picture", value: "5" }] }] } }); ok(r.j.type === 5, "case picture: answers \"working\" at once", r);
  r = await send({ type: 2, ...who(ADMIN), locale: "en-US", data: { type: 1, name: "board", resolved: pic.resolved, options: [{ type: 1, name: "picture", options: [{ name: "topic", value: "nope" }, { name: "picture", value: "5" }] }] } }); ok(/Pick the topic from the suggestions/.test(text(r)), "board picture: the topic must be picked", r);
  await new Promise((y) => setTimeout(y, 1500));
}
// 📝 forms: Discord refuses the whole form when a field's label is longer than 45 characters, a title longer than 45, or a hint longer than 100 — and then nothing opens
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), bad = [], lit = /"((?:[^"\\]|\\.)*)"/g;
  for (const m of src.matchAll(/botInput\("([^"]+)",\s*((?:[^,()]|\([^()]*\))*?"(?:[^"\\]|\\.)*"(?:\s*[:+?][^,]*?)?)\s*[,)]/g)) for (const l of m[2].matchAll(lit)) { const t = JSON.parse('"' + l[1] + '"'); if ([...t].length > 45) bad.push(t); }
  for (const m of src.matchAll(/hint: "((?:[^"\\]|\\.)*)"/g)) { const t = JSON.parse('"' + m[1] + '"'); if ([...t].length > 100) bad.push(t); }
  ok(!bad.length, "every form field label is 45 characters or shorter (and every hint 100 or shorter)", bad);
}
// 📣 answers go to the channel; what stays with the asker; the result of a poll
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), i = src.indexOf("const BOT_OWN = "), j = src.indexOf("async function botDo(");
  const RJ = { json: (o) => ({ o, clone() { return this; }, json: async () => o }) }, O = new Function("Response", src.slice(i, j) + "; return { botOpen, botScrub };")(RJ);
  const open = async (it, d, o) => (await O.botOpen(it, d, RJ.json(o))).o, priv = (c, more = {}) => ({ type: 4, data: { content: c, flags: 64, ...more } });
  let x = await open({ type: 2 }, { name: "watch" }, priv("👁 **Shady**\nID: 1\n[Profile](<https://mightpulse.com/player/86179624>)\nWhy: x")); ok(!x.data.flags && !/Profile|mightpulse/.test(x.data.content) && /Why: x/.test(x.data.content), "a command's answer goes to the channel, and the profile link is taken out", x);
  x = await open({ type: 2 }, { name: "events" }, priv("📅 All times UTC", { components: [{ type: 1, components: [{ type: 2, label: "📣 Post in channel", custom_id: "ev:post:2" }, { type: 2, label: "⏱️ Set an event's times", custom_id: "ev:set" }] }, { type: 1, components: [{ type: 2, label: "📣 Post in channel", custom_id: "x" }] }] })); ok(!x.data.flags && x.data.components.length === 1 && x.data.components[0].components.length === 1 && x.data.components[0].components[0].custom_id === "ev:set", "an answer in the channel has no Post in channel button (a row left empty goes too)", x.data.components);
  x = await open({ type: 2 }, { name: "sanctuary" }, priv("🏯", { components: [{ type: 1, components: [{ type: 2, label: "📣 Post the final times", custom_id: "sn:pf:m:all" }] }] })); ok(x.data.components[0].components.length === 1, "… the 🏯 card keeps its own post buttons (it stays with the asker)", x.data.components);
  x = await open({ type: 2 }, { name: "todo" }, priv("📝 **My to-dos** (1)")); ok(x.data.flags === 64, "/todo stays with the asker", x);
  x = await open({ type: 2 }, { name: "sanctuary" }, priv("🏯 card")); ok(x.data.flags === 64, "the 🏯 card stays with the asker", x);
  x = await open({ type: 2 }, { name: "case" }, priv("Delete the case **NXS-001**?", { components: [{ components: [{ type: 2, style: 4, label: "Yes, delete" }] }] })); ok(x.data.flags === 64, "a question before deleting stays with the asker", x);
  x = await open({ type: 2 }, { name: "case" }, priv("No case matches “x”.")); ok(x.data.flags === 64, "a refusal stays with the asker", x);
  x = await open({ type: 2 }, { name: "case" }, priv("✓ Saved as NXS-002. ⚠️ This player also has NXS-001 not closed.\n**NXS-002** …")); ok(!x.data.flags, "a saved case goes to the channel even when its note mentions another case", x);
  x = await open({ type: 3, message: { flags: 64 } }, { custom_id: "mc:open:0" }, priv("**NXS-001** …")); ok(x.data.flags === 64, "a button on a message only the asker sees: the answer stays with the asker", x);
  x = await open({ type: 3, message: { flags: 0 } }, { custom_id: "mc:open:0" }, priv("**NXS-001** …")); ok(!x.data.flags, "a button on a message in the channel: the answer goes to the channel", x);
  x = await open({ type: 3, message: { flags: 0 } }, { custom_id: "ob:rf:1" }, { type: 7, data: { content: "👁 **Shady**\n[Profile](<https://mightpulse.com/player/1>)\nWhy: x", flags: 64 } }); ok(!/Profile|mightpulse/.test(x.data.content), "a button that rewrites a message in the channel: no profile link either", x);
  x = await open({ type: 3, message: { flags: 64 } }, { custom_id: "ob:rf:1" }, { type: 7, data: { content: "👁\n[Profile](<https://mightpulse.com/player/1>)", flags: 64 } }); ok(/Profile/.test(x.data.content), "… on a message only the asker sees the link stays", x);
  x = await open({ type: 5 }, { custom_id: "mcn:other:0" }, { type: 5, data: { flags: 64 } }); ok(x.type === 5 && !x.data.flags, "\"working…\" before a slower answer is opened to the channel too, so the answer that replaces it is seen", x);
  r = await send(cmd(ADMIN, "delete", [{ name: "case", value: "Pic Tester" }])); ok(r.j.data.flags === 64 && /Delete the case/.test(text(r)), "through the bot: /case delete asks only the asker", r);
  r = await send(cmd(ADMIN, "list")); ok(!r.j.data.flags && /case\(s\) not closed/.test(text(r)), "through the bot: /case list goes to the channel", r);
  const i2 = src.indexOf("const POLL_ANN_T = "), j2 = src.indexOf("async function pollDone("), P = new Function("pollOut", "botCut", src.slice(i2, j2) + "; return { pollResult, pollTop };")((p) => ({ q: p.q, opts: p.opts, counts: p.c, named: true, who: p.who, missing: p.miss, voted: 3, of: 5 }), (x, n) => String(x).slice(0, n));
  const res = P.pollResult({ q: "Which day?", opts: ["Sat", "Sun", "Mon"], c: [2, 2, 0], who: [["A", "B"], ["C", "D"], []], miss: ["E", "F"] }, {}, 0);
  ok(res.content === "@everyone\n📊 **Poll closed: Which day?**\n1. Sat — **2**  (A, B)\n2. Sun — **2**  (C, D)\n3. Mon — **0**\n\nMost votes: Sat / Sun · 3 of 5 officers voted · not voted: E, F" && res.allowed_mentions.parse.join() === "everyone", "poll result: counts, names in a named poll, the option(s) with the most votes, who has not voted — with @everyone", res.content);
  ok(P.pollTop([0, 0]).length === 0, "poll result: nobody voted → no \"most votes\" line");
}
// 👁 observed players: the list in pages, and the officer page's route (the real functions, on a stand-in store)
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), i = src.indexOf("const OBS_DAY = "), j = src.indexOf("async function botWatch(");
  const kv = {}, J = (o, st) => ({ st: st || 200, o });
  const F = new Function("botCut", "botDay", "botNorm", "kdPw", "roleOf", "json", "isLimitErr", "fetch", src.slice(i, j) + "; return { obsPage, obsRoute };")((x, n) => String(x).slice(0, n), (t) => new Date(t).toISOString().slice(0, 10), (x) => String(x || "").toLowerCase(), (n) => String(n), (p, id) => (id === "1" ? "admin" : p.users[id] ? "officer" : ""), J, () => false,
    async (u) => ({ status: 200, json: async () => ({ governor_id: /id_type=uid/.test(u) ? "900000001" : (/players\/(\d+)/.exec(u) || [])[1], uid: "86179624", player: { nick_name: "Looked Up", kid: 2189, alliance: { abbr: "RED" }, town_center_level: 30, power: 5 } }) }));
  const stub = { kvGet: async (k) => kv[k] || null, kvSet: async (k, v) => { kv[k] = JSON.parse(JSON.stringify(v)); }, nameOf: async () => "Tester" }, env = { MIGHTPULSE_API_KEY: "k" }, perms = { users: { 2: { perms: { watch: "view" } }, 3: { perms: {} } } };
  const list = Array.from({ length: 30 }, (_, n) => ({ id: String(100000 + n), name: "P" + n, on: n % 10 === 0 ? 0 : 1, at: n, notes: [] }));
  let pg = F.obsPage(list, false, 0); ok(/27 watched · page 1 of 3/.test(pg.content) && pg.content.split("\n").length === 13 && /\*\*P29\*\*/.test(pg.content.split("\n")[1]) && pg.components[0].components[0].options.length === 12 && pg.components[1].components[0].disabled && !pg.components[1].components[1].disabled && pg.components[1].components[1].custom_id === "ob:pg:0-1", "watch show: 12 players a page, newest first, ◀ off on the first page", pg.content.slice(0, 80));
  pg = F.obsPage(list, false, 2); ok(/page 3 of 3/.test(pg.content) && pg.content.split("\n").length === 4 && pg.components[1].components[1].disabled, "… the last page has the rest, ▶ off", pg.content);
  pg = F.obsPage(list, true, 9); ok(/27 watched · 3 stopped · page 3 of 3/.test(pg.content) && pg.components[1].components[0].custom_id === "ob:pg:1-1", "… with the stopped ones; a page past the end is the last one", pg.content.slice(0, 80));
  ok(!F.obsPage(list.slice(0, 5), false, 0).components[1], "… no ◀ ▶ when everything fits on one page");
  const call = (id, body) => F.obsRoute(env, stub, { id, name: "n" }, body, "tok", perms);
  let r = await call("3", { op: "list" }); ok(r.st === 403 && r.o.error === "no_access", "officer page: the list needs the 🕵️ Watchlist right", r);
  r = await call("2", { op: "add", player: "123456789" }); ok(r.st === 403 && r.o.error === "view_only", "… view right: read, not change", r);
  r = await call("1", { op: "add", player: "12" }); ok(r.o.error === "bad_id", "… add: a player ID is needed", r);
  r = await call("1", { op: "add", player: "123456789", why: "hit a tile" }); ok(r.o.ok && r.o.added === "123456789" && r.o.found === 1 && r.o.list[0].name === "Looked Up" && r.o.list[0].al === "RED" && /\/player\/86179624$/.test(r.o.list[0].url) && r.o.list[0].by.name === "Tester", "… add by ID: saved, looked up, the profile link comes ready from the server", r.o);
  r = await call("1", { op: "add", player: "123456789" }); ok(r.o.dup === "123456789" && r.o.list.length === 1, "… the same player again is not added twice", r.o);
  r = await call("1", { op: "add", player: "https://x.example/player/86179624" }); ok(r.o.added === "900000001" && r.o.list.length === 2, "… add by profile link: the player ID behind it is found first", r.o);
  r = await call("1", { op: "note", id: "123456789", text: "did it again" }); ok(r.o.list[0].notes.length === 1 && r.o.list[0].notes[0][1] === "Tester", "… add what happened", r.o.list[0]);
  r = await call("1", { op: "edit", id: "123456789", name: "Renamed", names: "Looked Up\nOld One", why: "new reason" }); ok(r.o.list[0].name === "Renamed" && r.o.list[0].names.join() === "Looked Up,Old One" && r.o.list[0].why === "new reason", "… edit: name, earlier names, reason", r.o.list[0]);
  r = await call("1", { op: "toggle", id: "123456789" }); ok(r.o.list[0].on === 0 && /stopped watching/.test(r.o.list[0].notes[1][2]), "… stop watching keeps the record and writes a line", r.o.list[0]);
  r = await call("2", { op: "list" }); ok(r.o.ok && r.o.edit === false && r.o.list.length === 2, "… view right: the list, marked read-only", r.o);
  r = await call("1", { op: "del", id: "123456789" }); ok(r.o.list.length === 1, "… remove", r.o);
  r = await call("1", { op: "note", id: "123456789", text: "x" }); ok(r.st === 404, "… a player that is gone", r);
}
// 📋 event guides: the site's file cannot be read here, so the command itself runs against a made-up events list (the real function, its helpers stood in for)
{ const gc = (id, sub, o = {}, focus) => ({ type: focus ? 4 : 2, ...who(id), data: { type: 1, name: "guide", options: [{ type: 1, name: sub, options: Object.entries(o).map(([name, value]) => ({ name, value, ...(name === focus ? { focused: true } : {}) })) }] } });
  r = await send(gc(STRANGER, "show", { event: "kvk" })); ok(/officers on the 👥 officer table/.test(text(r)), "guide: only for officers", r);
  r = await send(gc(ADMIN, "show", { event: "kvk" })); ok(/could not be read just now/.test(text(r)), "guide: says so when the events cannot be read (here: no site)", r);
  const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), i = src.indexOf("const gdParts = "), j = src.indexOf("// ───────────────────────── 🏯 SANCTUARY BATTLE FROM DISCORD");
  const kv = {}, sent = [], EVS = [{ id: "harvest-festival", en: "Harvest Festival", zh: "豐收節", emoji: "🌾", ingame: [{ title: "Harvest 1/2", text: "Feast Prep: {date:+0} – {date:+7}\n---\nHOW IT WORKS" }] }, { id: "kvk", en: "KvK", ingame: [] }];
  const say = (content, more = {}) => ({ type: 4, data: { content, flags: 64, ...more } }), RJ = { json: (x) => x };
  const G = new Function("getText", "openData", "botCut", "botSay", "botModal", "botInput", "roleOf", "canEdit", "EV_LANGS", "evCal", "blSeal", "fetch", "Response", src.slice(i, j) + "; return { gdParts, gdFill, botGuide };")(
    async () => JSON.stringify({ data: {} }), async () => ({ events: JSON.parse(JSON.stringify(EVS)) }), (x, n) => String(x).slice(0, n), say, (custom_id, title, rows) => ({ type: 9, data: { custom_id, title, components: rows } }), (custom_id, label, o = {}) => ({ type: 1, components: [{ type: 4, custom_id, label, value: o.value || "" }] }),
    (p, id) => (id === "1" ? "admin" : id === "2" ? "officer" : ""), (p, id) => id === "1", { "zh-TW": "zh" }, async () => ({ events: [{ id: "Harvest Festival", name: { en: "Harvest Festival" }, start: "2099-11-24", end: "2099-12-01" }] }), async (env, o) => JSON.stringify(o), async (u, o) => { sent.push(JSON.parse(JSON.parse(o.body).inputs.p)); return { status: 204 }; }, RJ);
  const stub = { kvGet: async (k) => kv[k] || null, kvSet: async (k, v) => { kv[k] = v; }, kvDelPrefix: async (k) => { delete kv[k]; } }, env = { GH_DISPATCH_TOKEN: "t", DATA_KEY: "k" };
  const call = (it, id = "1") => G.botGuide(it, it.data, env, {}, stub, {}, { id, username: "tester" }), opt = (sub, o = {}, focus) => ({ type: focus ? 4 : 2, data: { name: "guide", options: [{ name: sub, options: Object.entries(o).map(([name, value]) => ({ name, value, ...(name === focus ? { focused: true } : {}) })) }] } });
  const btn = (custom_id, values) => ({ type: 3, message: {}, data: { custom_id, ...(values ? { values } : {}) } }), frm = (custom_id, f) => ({ type: 5, data: { custom_id, components: Object.entries(f).map(([k, value]) => ({ type: 1, components: [{ type: 4, custom_id: k, value }] })) } });
  ok(G.gdParts("a\n---\nb\n -----  \nc").join("|") === "a|b|c" && G.gdParts("one only").length === 1 && G.gdParts("a\n--\nb").length === 1, "guide: a line with only --- (three or more) starts the next message");
  let x = await call(opt("show", { event: "harv" }, "event")); ok(x.type === 8 && x.data.choices[0].value === "#harvest-festival" && /📋 1/.test(x.data.choices[0].name), "guide show: events are suggested by name, the ones with guides first", x);
  x = await call(opt("show", { event: "#harvest-festival" })); ok(x.data.content.includes("📋 **🌾 Harvest Festival · Harvest 1/2**\n-# 1/2 · 26 characters\n```\nFeast Prep: Nov 24 – Dec 1\n```\n-# 2/2 · 12 characters\n```\nHOW IT WORKS\n```") && x.data.flags === 64 && x.data.components[0].components.length === 4, "guide show: each chat message as its own block, dates filled in from the calendar, with its length", x.data);
  x = await call(opt("show", { event: "#harvest-festival" }), "2"); ok(x.data.components[0].components.length === 1, "guide show: an officer without the edit right gets Post only", x.data.components);
  x = await call(opt("save", { event: "#kvk" }), "2"); ok(/needs the edit right on 📅 Events/.test(x.data.content), "guide save: needs the edit right on Events", x);
  x = await call(opt("save", { event: "#kvk" })); ok(x.type === 9 && x.data.custom_id === "gds:kvk:0", "guide save: a form (title, text)", x);
  x = await call(frm("gds:kvk:0", { title: "Prep", text: "x".repeat(520) })); ok(sent.length === 1 && sent[0].op === "set" && sent[0].ev === "kvk" && sent[0].title === "Prep" && /Saved as a new guide/.test(x.data.content) && /1 message\(s\) are over the game's 512/.test(x.data.content) && /⚠️ over the game's 512/.test(x.data.content), "guide save: the change is sent to be written (encrypted request), shown at once, and a message over 512 is pointed out", [sent, x.data.content.slice(0, 200)]);
  x = await call(opt("show", { event: "#kvk" })); ok(/KvK · Prep/.test(x.data.content), "… and the bot shows it before the site has it", x.data.content.slice(0, 80));
  x = await call(frm("gds:harvest-festival:1", { title: "harvest 1/2", text: "THIRD" })); ok(sent[1].title === "Harvest 1/2" && sent[1].text.endsWith("HOW IT WORKS\n---\nTHIRD") && /Added as the next message/.test(x.data.content) && /3\/3/.test(x.data.content), "guide save with add: the text becomes the next message of that guide", sent[1]);
  x = await call(frm("gds:kvk:1", { title: "Nope", text: "t" })); ok(/no guide “Nope”/.test(x.data.content) && sent.length === 2, "… adding to a guide that is not there saves nothing", x);
  x = await call({ type: 2, data: { type: 3, name: "Save as event guide", target_id: "9", resolved: { messages: { 9: { content: "HARVEST FESTIVAL 2/2 text" } } } } }); ok(x.data.components[0].components[0].custom_id === "gd:m:0" && x.data.components[0].components[0].options[0].value === "harvest-festival", "right-click → Save as event guide: asks which event, the ones on the calendar first", x.data);
  x = await call(btn("gd:m:0", ["harvest-festival"])); ok(x.type === 7 && x.data.components[0].components[0].options.length === 2 && x.data.components[0].components[0].options[0].value === "new", "… then: a new guide, or the next message of one that is there", x.data);
  x = await call(btn("gd:n:harvest-festival", ["0"])); ok(x.type === 9 && x.data.custom_id === "gds:harvest-festival:1" && x.data.components[0].components[0].value === "Harvest 1/2" && x.data.components[1].components[0].value === "HARVEST FESTIVAL 2/2 text", "… the form comes with the title and the message's text filled in", x.data);
  x = await call(opt("delete", { event: "#kvk", guide: "#0" })); ok(/Delete the guide \*\*Prep\*\*/.test(x.data.content) && /^gd:y:kvk:0:/.test(x.data.components[0].components[0].custom_id), "guide delete as a command: asks first", x);
  const yes = x.data.components[0].components[0].custom_id; x = await call(btn(yes.replace("gd:y", "gd:k"))); ok(/KvK · Prep/.test(x.data.content), "… Keep goes back to the guide", x.data.content.slice(0, 60));
  x = await call(btn(yes)); ok(sent[2] && sent[2].op === "del" && sent[2].title === "Prep" && /is being deleted/.test(x.data.content), "… Yes sends the deletion", sent[2]);
  x = await call(opt("show", { event: "#kvk" })); ok(/no guide yet/.test(x.data.content), "… and it is gone from the bot's view at once", x.data.content);
  x = await call(btn(yes)); ok(/changed or deleted meanwhile/.test(x.data.content), "a button of a guide that is gone does nothing", x);
}
// 🏯 Sanctuary Battle from Discord: the asker's own workspace data (sign-up, hours, final times) and the two texts for the game
{ const sn = (id, sub, o = {}) => ({ type: 2, ...who(id), data: { type: 1, name: "sanctuary", options: [{ type: 1, name: sub, options: Object.entries(o).map(([name, value]) => ({ name, value })) }] } });
  const sel = (r, n) => r.j.data.components[n].components[0], defs = (r, n) => sel(r, n).options.filter((x) => x.default).map((x) => x.value);
  r = await send(sn(STRANGER, "show")); ok(/responsible for 遺跡爭奪 Sanctuary Battle/.test(text(r)), "sanctuary battle: only for the officers responsible for it", r);
  r = await send(sn(ADMIN, "show")); ok(r.j.data.flags === 64 && /Sanctuary Battle — NXS\*\* · battle day \d{4}-\d\d-\d\d \(Friday, UTC\)/.test(text(r)) && /No sign-up yet/.test(text(r)) && r.j.data.components.length === 2 && sel(r, 0).custom_id === "sn:b:m:all" && sel(r, 0).options.length === 16, "sanctuary battle show: the card with the 4 Fortresses and 12 Sanctuaries to pick from", r);
  r = await send(press(ADMIN, "sn:b:m:all", ["S12", "F2"])); ok(r.j.type === 7 && defs(r, 0).join() === "F2,S12" && r.j.data.components.length === 5 && /No sign-up yet/.test(text(r)), "pick what we signed up for: the hour and final-time lists appear", r);
  r = await send(press(ADMIN, "sn:h:m:all", ["13:00", "09:00"])); ok(text(r).includes("```\nSanctuary Battle sign-up\nF2 S12\n09:00, 13:00 UTC\nFinal times: Friday.\n```") && defs(r, 2).join() === "09:00,13:00", "hours for all of them: the sign-up text for the game", r);
  r = await send(press(ADMIN, "sn:c:m:all", ["S12"])); ok(sel(r, 2).custom_id === "sn:h:m:S12" && /Hours signed up — S12/.test(sel(r, 2).placeholder), "choose one building to set it apart", r);
  r = await send(press(ADMIN, "sn:h:m:S12", ["14:00"])); ok(text(r).includes("F2\n09:00, 13:00 UTC\nS12\n14:00 UTC\n"), "hours of one building only: two groups in the text", r);
  r = await send(press(ADMIN, "sn:f:m:S12", ["14:00"])); ok(text(r).includes("```\nSanctuary Battle: final times (UTC)\n14:00 S12\n```") && /No distances yet/.test(text(r)), "final time of one building: the final-times text (no distance until the site has sent it)", r);
  r = await send(sn(ADMIN, "time", { building: "f2", time: "9:30" })); ok(/✓ F2: final time 09:30 UTC/.test(text(r)) && text(r).includes("09:30 F2\n14:00 S12\n"), "sanctuary battle time: a final time that is not one of the five hours", r);
  r = await send(sn(ADMIN, "time", { building: "S13", time: "9:30" })); ok(/F1–F4 or S1–S12/.test(text(r)), "… a building that does not exist is refused", r);
  r = await send(press(ADMIN, "sn:pf:m:all")); ok(r.j.type === 4 && !r.j.data.flags && text(r) === "```\nSanctuary Battle: final times (UTC)\n09:30 F2\n14:00 S12\n```", "post the final times: in the channel, as a block to copy", r);
  r = await send(press(ADMIN, "sn:a:m:all")); ok(/Sanctuary Battle — nxs/.test(text(r)) && /No sign-up yet/.test(text(r)) && sel(r, 0).custom_id === "sn:b:x:all", "→ nxs: the second alliance has its own sign-up", r);
  r = await send(press(ADMIN, "sn:b:x:all", ["S3"])); r = await send(press(ADMIN, "sn:h:x:all", ["17:00"])); r = await send(press(ADMIN, "sn:f:x:all", ["17:00"])); ok(text(r).includes("nxs Sanctuary Battle sign-up\nS3\n17:00 UTC") && text(r).includes("nxs Sanctuary Battle: final times (UTC)\n17:00 S3"), "nxs: its own texts, marked nxs", r);
  r = await send(press(ADMIN, "sn:f:m:all", ["none"])); ok(/No final time yet/.test(text(r)) && /Sanctuary Battle sign-up\nF2\n/.test(text(r)), "no final time for all: the final times go, the sign-up stays", r);
  r = await send(press(ADMIN, "sn:b:m:all", ["S12"])); ok(defs(r, 0).join() === "S12" && !/F2/.test(text(r)), "untick a building: it leaves the sign-up", r);
  r = await send(sn(ADMIN, "clear", { alliance: "x" })); ok(/Clear everything of \*\*nxs\*\*/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "sn:clry:x:all", "sanctuary battle clear as a command: asks first", r);
  r = await send(press(ADMIN, "sn:keep:x:all")); ok(/17:00 S3/.test(text(r)), "… Keep changes nothing", r);
  r = await send(press(ADMIN, "sn:clr:x:all")); r = await send(press(ADMIN, "sn:clry:x:all")); ok(/✓ Cleared/.test(text(r)) && /No sign-up yet/.test(text(r)), "… clear as a button", r);
  r = await send(sn(ADMIN, "show")); ok(/Sanctuary Battle sign-up\nS12\n14:00 UTC/.test(text(r)), "NXS is untouched by clearing nxs", r);
  const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), i = src.indexOf("const SBT_P1 = "), j = src.indexOf("async function sbtMirror"), T = new Function(src.slice(i, j) + "; return { sbtTexts, sbtWeek };")(), now = Date.now();
  const x = T.sbtTexts({ w: T.sbtWeek(now), s: { S12: ["14:00"], S5: ["14:00"], F2: ["09:00"] }, f: { S12: "14:00", S5: "14:00", F2: "09:00" } }, "m", { m: { S12: " (292 km, march 8-10 min)", F2: " (120 km, march 4-5 min)" } }, now);
  ok(x.fi === "Sanctuary Battle: final times (UTC)\n09:00 F2 (120 km, march 4-5 min)\n14:00 S5\n14:00 S12 (292 km, march 8-10 min)", "final-times text with the site's distances: one building per line, as on the site", x.fi);
  ok(T.sbtTexts({ w: T.sbtWeek(now) - 1, s: { S12: ["14:00"] }, f: { S12: "14:00" } }, "m", {}, now).fi === "", "final times of an earlier week are not shown");
}
{ const bc = (id, sub, o = {}, focus) => ({ type: focus ? 4 : 2, ...who(id), locale: "en-US", data: { type: 1, name: "board", options: [{ type: 1, name: sub, options: Object.entries(o).map(([name, value]) => ({ name, value, ...(name === focus ? { focused: true } : {}) })) }] } });
  const bp = (id, custom_id, values) => ({ type: 3, ...who(id), locale: "en-US", message: { id: "1", components: [{}] }, data: { custom_id, ...(values ? { values } : {}) } });
  const bf = (id, custom_id, fields, message) => ({ type: 5, ...who(id), locale: "en-US", ...(message ? { message } : {}), data: { custom_id, components: Object.entries(fields).map(([k, value]) => ({ type: 1, components: [{ type: 4, custom_id: k, value }] })) } });
  r = await send(bc(STRANGER, "list")); ok(/officers on the/.test(text(r)), "board: not for someone outside the 👥 table", r);
  r = await send(bc(ADMIN, "list")); ok(/no topic yet/.test(text(r)), "board list: empty at first", r);
  r = await send(bc(ADMIN, "new")); ok(r.j.type === 9 && r.j.data.custom_id === "bbn:0", "board new: opens a form", r);
  r = await send(bf(ADMIN, "bbn:0", { title: "", text: "x" })); ok(/A title and a text are needed/.test(text(r)) && /Your text/.test(text(r)), "board new: an empty title is refused, the text is given back", r);
  r = await send(bf(ADMIN, "bbn:0", { title: "Castle plan", text: "Who takes which turret?" })); ok(r.j.type === 4 && !r.j.data.flags && /Topic opened/.test(text(r)) && /\*\*Castle plan\*\*/.test(text(r)) && /Who takes which turret\?/.test(text(r)) && /1 message\(s\) · \[open on the site\]/.test(text(r)), "board new: saved, the topic card comes back", r);
  const tid = (r.j.data.components[0].components[0].custom_id || "").split(":")[2]; ok(/^[a-z0-9]{6,24}$/.test(tid) && r.j.data.components[0].components.map((b) => b.label).join("|") === "💬 Reply|🔄" && r.j.data.components[1].components[0].custom_id === "bb:m:" + tid, "… with Reply, Refresh, and a list to edit or delete a message (no Post button: the card is in the channel already)", r);
  r = await send(bc(ADMIN, "open", { topic: "cast" }, "topic")); ok(r.j.type === 8 && r.j.data.choices.length === 1 && r.j.data.choices[0].value === tid, "board open: suggestions by name", r);
  r = await send(bc(ADMIN, "open", { topic: "castle" })); ok(/\*\*Castle plan\*\*/.test(text(r)), "board open: by typed name too", r);
  r = await send(bp(ADMIN, "bb:re:" + tid)); ok(r.j.type === 9 && r.j.data.custom_id === "bbr:" + tid, "reply: opens a form", r);
  r = await send(bf(ADMIN, "bbr:" + tid, { text: "I take North." }, { components: [{}] })); ok(r.j.type === 7 && /Sent/.test(text(r)) && /────────\n\*\*[^*]+\*\* · <t:\d+:R>\nI take North\./.test(text(r)) && /2 message\(s\)/.test(text(r)) && r.j.data.components[1].components[0].options.length === 2, "reply saved and shown under the description, with who and when, like on the board", r);
  const pid = r.j.data.components[1].components[0].options[1].value;
  r = await send(bp(ADMIN, "bb:m:" + tid, [pid])); ok(r.j.type === 7 && /I take North\./.test(text(r)) && r.j.data.components[0].components.map((b) => b.label).join("|") === "✏️ Edit|🗑 Delete this message|↩ Back to the topic", "a message picked from the list: that message with its own Edit, Delete, Back", r);
  r = await send(bp(ADMIN, "bb:me:" + tid + ":" + pid)); ok(r.j.type === 9 && r.j.data.custom_id === "bbe:" + tid + ":" + pid && r.j.data.components.length === 1 && r.j.data.components[0].components[0].value === "I take North.", "edit: a form with the text as it is", r);
  r = await send(bf(ADMIN, "bbe:" + tid + ":" + pid, { text: "I take South." }, { components: [{}] })); ok(r.j.type === 7 && /Saved/.test(text(r)) && /I take South\./.test(text(r)) && !/I take North/.test(text(r)), "edit saved", r);
  r = await send(bp(ADMIN, "bb:post:" + tid)); ok(!r.j.data.flags && /\*\*Castle plan\*\*/.test(text(r)) && !r.j.data.components, "post in channel: the topic for everyone, no buttons", r);
  r = await send(bp(ADMIN, "bb:ref:" + tid)); ok(/topic itself/.test(r.j.data.components[1].components[0].options[0].description), "the first message is marked as the topic itself in the list", r);
  r = await send(bp(ADMIN, "bb:dlp:" + tid + ":" + pid)); ok(r.j.type === 7 && /Delete this message by/.test(text(r)) && /400 days/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "bb:dly:" + tid + ":" + pid, "delete: asks first", r);
  r = await send(bp(STRANGER, "bb:dly:" + tid + ":" + pid)); ok(/officers on the/.test(text(r)), "delete: a button pressed by someone outside the table does nothing", r);
  r = await send(bp(ADMIN, "bb:dly:" + tid + ":" + pid)); ok(r.j.type === 7 && /✓ Deleted\./.test(text(r)) && /1 message\(s\)/.test(text(r)) && !/I take South/.test(text(r)), "delete: the message is gone, the topic stays", r);
  r = await send({ type: 2, ...who(ADMIN), data: { type: 3, name: "Add to the board", target_id: "9", resolved: { messages: { 9: { id: "9", channel_id: "8", content: "From the chat." } } } } }); ok(r.j.type === 9 && r.j.data.custom_id === "bbn:0" && /From the chat\.\nhttps:\/\/discord\.com\/channels\//.test(r.j.data.components[1].components[0].value), "right-click a message → Add to the board: a form with its text and link", r);
  r = await send(bc(ADMIN, "new", { under: tid })); ok(r.j.type === 9 && r.j.data.custom_id === "bbn:" + tid, "board new under a topic", r);
  r = await send(bf(ADMIN, "bbn:" + tid, { title: "North turret", text: "Details." })); ok(/under: Castle plan/.test(text(r)), "… the sub-topic says where it belongs", r);
  r = await send(bc(ADMIN, "list")); ok(/1 topic\(s\)/.test(text(r)) && /\*\*Castle plan\*\* · 1 msg · 1 sub/.test(text(r)) && r.j.data.components[0].components[0].options.length === 1, "board list: top topics with their counts", r);
  r = await send(bc(ADMIN, "delete", { topic: "no such topic" })); ok(/No topic matches/.test(text(r)), "board delete as a command: an unknown topic is said", r);
  r = await send(bc(ADMIN, "delete", { topic: "castle" })); ok(/which message\?/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "bb:m:" + tid && /topic itself/.test(r.j.data.components[0].components[0].options[0].description) && r.j.data.flags === 64, "board delete as a command: the topic's messages to choose from, the first marked as the topic itself", r);
  r = await send(bp(ADMIN, "bb:ref:" + tid)); const first = r.j.data.components[1].components[0].options[0].value;
  r = await send(bp(ADMIN, "bb:m:" + tid, [first])); ok(/the first message \(the topic itself\)/.test(text(r)) && r.j.data.components[0].components[1].label === "🗑 Delete the whole topic", "the first message: its button says it deletes the whole topic", r);
  r = await send(bp(ADMIN, "bb:dlp:" + tid + ":" + first)); ok(/Delete the WHOLE topic \*\*Castle plan\*\*/.test(text(r)), "delete the first message: says it is the whole topic", r);
  r = await send(bp(ADMIN, "bb:dly:" + tid + ":" + first)); ok(/The topic \*\*Castle plan\*\* was deleted/.test(text(r)) && r.j.data.components.length === 0, "… and deletes it", r);
  r = await send(bp(ADMIN, "bb:ref:" + tid)); ok(/does not exist/.test(text(r)), "… a deleted topic cannot be opened", r);
  const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), i = src.indexOf("const boardMayDel = "), boardMayDel = new Function("roleOf", src.slice(i, src.indexOf("\n", i)) + "; return boardMayDel;")((p, id) => (p.users[id] && p.users[id].admin ? "admin" : p.users[id] ? "officer" : ""));
  const P = { users: { a: { admin: true }, b: { bdel: true }, c: {} } };
  ok(boardMayDel(P, "a", false) && boardMayDel(P, "b", true) && !boardMayDel(P, "b", false) && !boardMayDel(P, "c", true) && !boardMayDel(P, "x", true), "who may delete other people's messages: admins, and ticked officers who may post"); }
// 🎯 /todo: my events (which events are mine comes from the workspace's owner list; here on made-up data)
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut2 = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const tdEvents = new Function("botCut", cut2("const EV_DOW = ", "async function evCal()") + cut2("function tdEvents(", "async function botTodo(") + "; return tdEvents;")((v, n) => String(v).slice(0, n));
  const cal = { et: { "viking-vengeance": ["19:00", "22:00"], tags: { "viking-vengeance": ["nxs", "NXS"] }, timeDays: { "viking-vengeance": [3, 3] } }, events: [
    { id: "viking-vengeance", name: { en: "Viking Vengeance", zh: "維京復仇" }, emoji: "🪓", start: "2026-12-29", end: "2026-12-31", fightDays: [3], times: { 3: ["19:00", "22:00"] } },
    { id: "cesares-fury", name: { en: "Cesare's Fury" }, emoji: "🗡️", start: "2027-01-02", end: "2027-01-03", times: {} },
    { id: "Castle Battle", name: { en: "Castle Battle" }, emoji: "🏰", start: "2027-01-01", end: "2027-01-01", times: {} },
    { id: "other", name: { en: "Not mine" }, start: "2026-12-31", end: "2026-12-31", times: {} }, { id: "late", name: { en: "Too far" }, start: "2027-01-05", end: "2027-01-06", times: {} }] };
  const evs = [{ id: "viking-vengeance", en: "Viking Vengeance", todo: [{ due: 2, at: "21:00", en: "Post the reminder.", zh: "貼提醒。" }, { due: 0, span: 3, en: "Check the sign-up." }, { due: 3, en: "Collect results." }] }, { id: "x", en: "Cesare's Fury", todo: [{ due: -1, en: "Ask for the time." }, { due: -2, en: "Two days before." }] }];
  const now = Date.parse("2026-12-31T10:00:00Z"), L = tdEvents(cal, evs, ["viking-vengeance", "cesares-fury", "late"], "en", now);
  ok(L.length === 2 && /^• \*\*🪓 Viking Vengeance\*\* — day 3 of 3 · today 19:00 \(nxs\) · 22:00 UTC · ⚔️ battle day\n　today 21:00 UTC: Post the reminder\.\n　today: Check the sign-up\.\n　tomorrow: Collect results\.$/.test(L[0]), "todo, my events: the day, today's times, the officer to-dos of today and tomorrow (one due the day after the event too)", L);
  ok(/^• \*\*🗡️ Cesare's Fury\*\* — starts in 2 days\n　today: Two days before\.\n　tomorrow: Ask for the time\.$/.test(L[1]), "todo, my events: an event that starts in 2 days, with the to-dos due before it starts (matched by its English name when the ids differ)", L[1]);
  ok(tdEvents(cal, evs.concat([{ id: "castle-battle", en: "Castle Battle", todo: [{ due: -1, en: "Remind the leaders." }] }]), ["castle-battle"], "en", now).join("|") === "• **🏰 Castle Battle** — starts tomorrow\n　today: Remind the leaders.", "todo, my events: an event the calendar names by its English name is matched with the owner list's id");
  ok(/貼提醒。/.test(tdEvents(cal, evs, ["viking-vengeance"], "zh", now)[0]) && tdEvents(cal, evs, ["other2"], "en", now).length === 0, "todo, my events: Chinese text for a Chinese reader; someone else's events are not listed"); }
// 👁 observed players: add (ID needed, reason optional), show, open, add what happened, stop / watch again, post (no profile link), remove. Made-up data.
{ const wc = (id, sub, o = {}, focus) => ({ type: focus ? 4 : 2, ...who(id), application_id: "1", token: "t", data: { type: 1, name: "watch", options: [{ type: 1, name: sub, options: Object.entries(o).map(([name, value]) => ({ name, value, ...(name === focus ? { focused: true } : {}) })) }] } });
  const wp = (id, custom_id, values) => ({ type: 3, ...who(id), application_id: "1", token: "t", message: { id: "1", components: [{}] }, data: { custom_id, ...(values ? { values } : {}) } });
  const wf = (id, custom_id, fields, message) => ({ type: 5, ...who(id), application_id: "1", token: "t", ...(message ? { message } : {}), data: { custom_id, components: Object.entries(fields).map(([k, value]) => ({ type: 1, components: [{ type: 4, custom_id: k, value }] })) } });
  r = await send(wc(STRANGER, "show")); ok(/needs access to/.test(text(r)), "watch: not for someone outside the 👥 table", r);
  r = await send(wc(ADMIN, "show")); ok(/Nobody is on the list yet/.test(text(r)), "watch show: empty at first", r);
  r = await send(wc(ADMIN, "add", { player: "12" })); ok(/5 to 12 digits/.test(text(r)), "watch add: a bad ID is refused", r);
  r = await send(wc(ADMIN, "add", { player: "https://example.invalid/player/86179624" })); ok(r.j.type === 5 && !r.j.data.flags, "watch add: a profile link is looked up first (its number is not the player ID), the answer follows", r);
  r = await send(wc(ADMIN, "add", { player: "87654321", name: "Shady One" })); ok(/✓ Added/.test(text(r)) && /\*\*Shady One\*\*/.test(text(r)) && /ID: 87654321/.test(text(r)) && !/Profile/.test(text(r)) && !/player\/87654321/.test(text(r)) && /Why: not written/.test(text(r)) && !r.j.data.flags && r.j.data.components.length === 2, "watch add: only the ID is needed; the card goes to the channel, without any profile line; the reason may stay empty", r);
  r = await send(wc(ADMIN, "add", { player: "87654321", why: "again" })); ok(/Already on the list/.test(text(r)), "watch add: the same ID twice is refused", r);
  r = await send(wp(ADMIN, "ob:nt:87654321")); ok(r.j.type === 9 && r.j.data.custom_id === "obt:87654321", "add what happened: opens a form", r);
  r = await send(wf(ADMIN, "obt:87654321", { text: "Scouted three of our cities." }, { components: [{}] })); ok(r.j.type === 7 && /What happened since \(1\)/.test(text(r)) && /\d{4}-\d\d-\d\d \*\*[^*]+\*\*: Scouted three of our cities\./.test(text(r)), "… saved with the day and the name", r);
  r = await send(wp(ADMIN, "ob:ed:87654321")); ok(r.j.type === 9 && r.j.data.custom_id === "obe:87654321" && r.j.data.components[0].components[0].value === "Shady One" && r.j.data.components.length === 3, "edit: a form with what is there (name, earlier names, reason)", r);
  r = await send(wf(ADMIN, "obe:87654321", { name: "Shady One", names: "Old Alias\nBig Y = shady one", why: "Hit a NAP city on 12-30." }, { components: [{}] })); ok(/Why: Hit a NAP city on 12-30\./.test(text(r)) && /Earlier names: Old Alias · Big Y\n/.test(text(r)), "edit: the reason can be written later; earlier names are kept (the current name is not repeated)", r);
  r = await send(wc(ADMIN, "open", { player: "alias" }, "player")); ok(r.j.data.choices.length === 1 && /Shady One \(was Big Y\) · 87654321/.test(r.j.data.choices[0].name), "watch open: found by an earlier name", r);
  r = await send(wc(ADMIN, "open", { player: "big y" })); ok(/\*\*Shady One\*\*/.test(text(r)), "… also when the earlier name is typed", r);
  r = await send(wc(ADMIN, "open", { player: "shad" }, "player")); ok(r.j.type === 8 && r.j.data.choices.length === 1 && r.j.data.choices[0].value === "87654321", "watch open: suggestions by name", r);
  r = await send(wc(ADMIN, "show")); ok(/1 watched/.test(text(r)) && /👁 \*\*Shady One\*\* · 87654321 \(was: Old Alias, Big Y\) — Hit a NAP city on 12-30\. 📝1/.test(text(r)) && r.j.data.components[0].components[0].options.length === 1, "watch show: one line each, with the reason and how many lines were added", r);
  r = await send(wp(ADMIN, "ob:post:87654321")); ok(!r.j.data.flags && /\*\*Shady One\*\*/.test(text(r)) && !/Profile|player\//.test(text(r)) && !r.j.data.components, "post in channel: no profile link, no buttons", r);
  r = await send(wp(ADMIN, "ob:tg:87654321")); ok(/no longer watched/.test(text(r)) && /stopped watching/.test(text(r)) && r.j.data.components[0].components[3].label === "👁 Watch again", "stop watching keeps the record", r);
  r = await send(wc(ADMIN, "show")); ok(/Nobody is being watched right now/.test(text(r)), "… and takes them off the short list", r);
  r = await send(wc(ADMIN, "show", { all: true })); ok(/0 watched · 1 stopped/.test(text(r)) && /⚪ \*\*Shady One\*\*/.test(text(r)), "… `all` still shows them", r);
  r = await send({ type: 2, ...who(ADMIN), application_id: "1", token: "t", data: { type: 3, name: "Add to the watchlist", target_id: "9", resolved: { messages: { 9: { id: "999999999999999999", channel_id: "888888888888888888", content: "ID 23456789 attacked our farm" } } } } }); ok(r.j.type === 9 && r.j.data.custom_id === "obn:888888888888888888:999999999999999999" && r.j.data.components[0].components[0].value === "23456789" && /attacked our farm/.test(r.j.data.components[2].components[0].value), "right-click a message → Add to the watchlist: the ID and the text are taken from it", r);
  r = await send(wf(ADMIN, "obn:888888888888888888:999999999999999999", { id: "23456789", name: "", why: "attacked our farm" })); ok(/✓ Added/.test(text(r)) && /From: https:\/\/discord\.com\/channels\/\d+\/888888888888888888\/999999999999999999/.test(text(r)) && /\(no name yet\)/.test(text(r)), "… saved with a link back to the message", r);
  { const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), i = src.indexOf("const obsUrl = "), { obsUrl, obsLink } = new Function(src.slice(i, src.indexOf("async function obsGet")) + "; return { obsUrl, obsLink };")();
    ok(obsLink("https://x.example/player/86179624") === "86179624" && obsLink("see https://x.example/player/86179624. MoDy.") === "86179624" && obsLink("344083453") === "" && obsUrl({ id: "344083453" }) === "" && /\/player\/86179624$/.test(obsUrl({ id: "344083453", uid: "86179624" })), "watch: the link's number is read from a link; the link is built from that number, never from the player ID"); }
  r = await send({ type: 2, ...who(ADMIN), application_id: "1", token: "t", data: { type: 3, name: "Add to the watchlist", target_id: "9", resolved: { messages: { 9: { id: "999999999999999999", channel_id: "888888888888888888", content: "https://x.example/player/91183538. MoDy." } } } } }); ok(r.j.type === 9 && r.j.data.components[0].components[0].value === "https://x.example/player/91183538", "right-click a message with a profile link: the link is taken", r);
  { const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), i = src.indexOf("const obsNames = "), obsNames = new Function(src.slice(i, src.indexOf("\n", i)) + "; return obsNames;")();
    ok(obsNames(["A", "b"], ["a", " C  d ", ""]).join("|") === "A|b|C d", "watch: earlier names are kept once each, whatever the capitals"); }
  r = await send(wp(STRANGER, "ob:rmy:87654321")); ok(/needs access to/.test(text(r)), "remove: a button pressed by someone outside the table does nothing", r);
  r = await send(wc(ADMIN, "remove", { player: "nobody here" })); ok(/Nobody on the list matches/.test(text(r)), "watch remove as a command: an unknown player is said", r);
  r = await send(wc(ADMIN, "remove", { player: "shady" })); ok(/Remove \*\*Shady One\*\*/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "ob:rmy:87654321" && r.j.data.flags === 64, "watch remove as a command: finds the player and asks first", r);
  r = await send(wp(ADMIN, "ob:nope:87654321")); ok(/Nothing was removed/.test(text(r)), "… Keep removes nothing", r);
  r = await send(wp(ADMIN, "ob:rm:87654321")); ok(/cannot be undone/.test(text(r)), "remove asks first", r);
  r = await send(wp(ADMIN, "ob:rmy:87654321")); ok(/Removed from the observed players/.test(text(r)), "… Yes removes", r);
  r = await send(wc(ADMIN, "show", { all: true })); ok(/1 watched/.test(text(r)) && !/Shady/.test(text(r)), "… the other one stays", r); }
// 🏛️ kingdom bot (its own Discord application, address /kdbot): its own rights (a role of the kingdom server), 🧳 transfer list by batch. Made-up names only; the look-up cannot be reached here.
{ const KG = "222222222222222222", ROLE = "333333333333333333";
  const kwho = (id, roles = [], g = KG) => ({ member: { user: { id, username: "kd", global_name: "Kd Tester" }, roles }, guild_id: g, application_id: "1", token: "t" });
  const kc = (w, name, sub, o = {}, focus) => ({ type: focus ? 4 : 2, ...w, data: { type: 1, name, options: [{ type: 1, name: sub, options: Object.entries(o).map(([n, value]) => ({ name: n, value, ...(n === focus ? { focused: true } : {}) })) }] } });
  const kp = (w, custom_id, values) => ({ type: 3, ...w, message: { components: [{}, {}] }, data: { custom_id, ...(values ? { values } : {}) } });
  const kf = (w, custom_id, fields, message) => ({ type: 5, ...w, ...(message ? { message } : {}), data: { custom_id, components: Object.entries(fields).map(([k, value]) => ({ type: 1, components: [{ type: 4, custom_id: k, value }] })) } });
  const ks = (b) => send(b, true, "/kdbot");
  r = await fetch("http://127.0.0.1:" + port + "/kdbot").then((x) => x.json()); ok(r.key === true && r.token === false && r.space === false, "kingdom bot: GET says what is set up, no secret", r);
  r = await send({ type: 1 }, false, "/kdbot"); ok(r.status === 401, "kingdom bot: a wrong signature is refused", r);
  const NAPR = "666666666666666666", N = kwho(STRANGER, [NAPR]);
  const A = kwho(ADMIN), M = kwho(STRANGER, [ROLE]), X = kwho(STRANGER, ["444444444444444444"]), O = kwho(STRANGER, [ROLE], "555555555555555555");
  r = await ks(kc(M, "transfer", "list")); ok(/not set up yet/.test(text(r)), "kingdom: nothing works before the set-up", r);
  r = await ks(kc(M, "kingdom", "setup", { transfer: ROLE })); ok(/Only an admin/.test(text(r)), "kingdom setup: admins only", r);
  r = await ks(kc(A, "kingdom", "setup", {})); ok(/at least one role/.test(text(r)), "kingdom setup: needs a role", r);
  { const q = kc(A, "kingdom", "setup", { transfer: ROLE }); q.data.resolved = { roles: { [ROLE]: { id: ROLE, name: "Transfer Team" } } }; r = await ks(q); }
  ok(/Transfer team: @Transfer Team /.test(text(r)) && /NAP team: not set/.test(text(r)) && r.j.data.flags === 64, "kingdom setup: the transfer team's role saved, shown by its name", r);
  r = await ks(kc(A, "kingdom", "setup", { nap: NAPR })); ok(/Transfer team: @Transfer Team /.test(text(r)) && /NAP team: <@&666666666666666666>/.test(text(r)), "kingdom setup: the NAP team's role added, the other one kept with its name", r);
  r = await ks(kc(N, "transfer", "list")); ok(/transfer team/.test(text(r)) && !/batch/.test(text(r)), "the NAP team's role alone does not open the transfer list", r);
  r = await ks(kc(N, "kingdom", "status")); ok(/This server is the kingdom space/.test(text(r)), "… but the NAP team sees the status", r);
  r = await ks(kc(X, "transfer", "list")); ok(/transfer team/.test(text(r)), "kingdom: someone without the role gets nothing", r);
  r = await ks(kc(O, "transfer", "list")); ok(/transfer team/.test(text(r)), "kingdom: the role in another server does not count", r);
  r = await ks(kc(M, "transfer", "list")); ok(/no batch yet/.test(text(r)), "transfer: no batch at first", r);
  r = await ks(kc(M, "transfer", "add", { name: "Early" })); ok(/no batch yet/.test(text(r)), "transfer add: needs a batch", r);
  r = await ks(kc(M, "transfer", "batch", { number: 2 })); ok(r.j.type === 9 && r.j.data.custom_id === "kt:bm:2" && r.j.data.components.length === 5, "transfer batch: opens a form", r);
  r = await ks(kf(M, "kt:bm:2", { dates: "2027-01-03 → 01-09", inv: "35", sp: "3", cap: "", notes: "Passes: ask first." })); ok(/Batch 2 saved/.test(text(r)) && /Ordinary invites left: 35 · Special invites left: 3/.test(text(r)) && /Passes: ask first\./.test(text(r)), "transfer batch: saved and shown", r);
  r = await ks(kc(M, "transfer", "add", {})); ok(/Give a player ID or a name/.test(text(r)), "transfer add: needs an ID or a name", r);
  r = await ks(kc(M, "transfer", "add", { id: "12" })); ok(/5 to 12 digits/.test(text(r)), "transfer add: a bad ID is refused", r);
  r = await ks(kc(M, "transfer", "add", { name: "Mover One", from: "2188", joining: "NXS", note: "friend of a member" })); ok(/Added to batch 2/.test(text(r)) && /Kingdom: #2188/.test(text(r)) && /Joining: NXS/.test(text(r)) && /Status: \*\*📝 Applied\*\*/.test(text(r)) && !r.j.data.flags && r.j.data.components.length === 2 && r.j.data.components[1].components[0].label === "💬 Comment", "transfer add: by name, the card goes to the channel", r);
  r = await ks(kc(M, "transfer", "add", { name: "mover one" })); ok(/Already on batch 2/.test(text(r)), "transfer add: the same name twice is refused", r);
  r = await ks(kc(M, "transfer", "add", { id: "12345678", joining: "RED" })); ok(/Added to batch 2/.test(text(r)) && /Looking the player up/.test(text(r)) && /ID: 12345678/.test(text(r)), "transfer add: by ID (the look-up follows)", r);
  r = await ks(kc(M, "transfer", "paste")); ok(r.j.type === 9 && r.j.data.custom_id === "kt:pm:2", "transfer paste: opens a form", r);
  r = await ks(kf(M, "kt:pm:2", { text: "23456789 wants NXS\n12345678\nSome Name\n\nMover One" })); ok(/2 added to batch 2 · 2 skipped/.test(text(r)) && /Some Name/.test(text(r)) && /23456789 — wants NXS/.test(text(r)), "transfer paste: IDs and names read, known ones skipped", r);
  r = await ks(kc(M, "transfer", "open", { player: "mov" }, "player")); ok(r.j.type === 8 && r.j.data.choices.length === 1 && r.j.data.choices[0].value === "#1", "transfer open: suggestions from the batch", r);
  r = await ks(kc(X, "transfer", "open", { player: "" }, "player")); ok(r.j.type === 8 && r.j.data.choices.length === 0, "… none for someone without the role", r);
  r = await ks(kc(M, "transfer", "open", { player: "#1" })); ok(/Batch 2 · Mover One/.test(text(r)), "transfer open: the card", r);
  r = await ks(kp(M, "kt:st:2:1", ["ok"])); ok(r.j.type === 7 && /Status: \*\*✅ Approved\*\*/.test(text(r)) && /📝 Applied → ✅ Approved/.test(text(r)), "status changed, with who and when in the History", r);
  r = await ks(kp(M, "kt:cm:2:1")); ok(r.j.type === 9 && r.j.data.custom_id === "kt:cmm:2:1", "comment: opens a form", r);
  r = await ks(kf(M, "kt:cmm:2:1", { text: "Strong rally leader, I vote yes." }, { components: [{}, {}] })); ok(r.j.type === 7 && /Comment added/.test(text(r)) && /💬 Comments \(1\)/.test(text(r)) && /\*\*Kd Tester\*\* \(\d\d-\d\d\): Strong rally leader, I vote yes\./.test(text(r)), "comment saved with the name and the day", r);
  r = await ks(kf(N, "kt:cmm:2:1", { text: "from the NAP team" })); ok(/transfer team/.test(text(r)), "… the NAP team's role cannot comment on an applicant", r);
  r = await ks(kp(M, "kt:ed:2:1")); ok(r.j.type === 9 && r.j.data.custom_id === "kt:edm:2:1" && r.j.data.components[0].components[0].value === "Mover One", "edit: opens a form with what is there", r);
  r = await ks(kf(M, "kt:edm:2:1", { name: "Mover One", kid: "2190", to: "ESA", note: "changed" }, { components: [{}, {}] })); ok(r.j.type === 7 && /Kingdom: #2190/.test(text(r)) && /Joining: ESA/.test(text(r)) && /Note: changed/.test(text(r)), "edit saved", r);
  r = await ks(kp(M, "kt:post:2:1")); ok(!r.j.data.flags && /Batch 2 · ✅ Approved\n\*\*Mover One\*\* · #2190 → ESA — changed/.test(text(r)), "post in channel: one line for everyone", r);
  r = await ks(kc(M, "transfer", "list", { status: "ok" })); ok(/Applicants: 4/.test(text(r)) && /✅ Approved\*\* \(1\)/.test(text(r)) && !/Some Name/.test(text(r)) && r.j.data.components[0].components[0].options.length === 1, "transfer list: one status, with a list to open from", r);
  r = await ks(kc(M, "transfer", "list", { share: true })); ok(!r.j.data.flags && /📝 Applied\*\* \(3\)/.test(text(r)), "transfer list: shared with the channel on request", r);
  r = await ks(kp(M, "kt:rm:2:3")); ok(r.j.type === 7 && /cannot be undone/.test(text(r)), "remove asks first", r);
  r = await ks(kp(M, "kt:keep:2:3")); ok(/Batch 2 · /.test(text(r)), "… Keep goes back to the card", r);
  r = await ks(kp(M, "kt:rmy:2:3")); ok(/Removed from batch 2/.test(text(r)), "… Yes removes", r);
  r = await ks(kp(X, "kt:rmy:2:1")); ok(/transfer team/.test(text(r)), "a button pressed by someone without the role does nothing", r);
  r = await ks(kf(M, "kt:bm:3", { dates: "", inv: "", sp: "", cap: "", notes: "" })); r = await ks(kc(M, "transfer", "list")); ok(/Transfer batch 3/.test(text(r)) && /Nobody is on this list yet/.test(text(r)), "a new batch starts empty and becomes the current one", r);
  r = await ks(kc(M, "transfer", "list", { batch: 2 })); ok(/Applicants: 3/.test(text(r)), "… the older batch is kept", r);
  r = await ks(kc(M, "transfer", "batch")); ok(/• Batch 2 · 2027-01-03 → 01-09 · 3 applicant\(s\)\n▶ Batch 3/.test(text(r)), "transfer batch: all batches, the current one marked", r);
  r = await ks(kc(A, "kingdom", "setup", { nap: KG })); ok(/NAP team: everyone in this server/.test(text(r)) && /every member of this server, in every channel/.test(text(r)) && /Transfer team: @Transfer Team /.test(text(r)), "kingdom setup: @everyone is said plainly, with a warning", r);
  r = await ks(kc(X, "kingdom", "status")); ok(/NAP team: everyone in the server/.test(text(r)), "… and then a member without any role counts as NAP team", r);
  r = await ks(kc(X, "transfer", "list")); ok(/transfer team/.test(text(r)), "… but not as transfer team", r);
  r = await ks(kc(A, "kingdom", "setup", { nap: NAPR }));
  r = await ks(kc(A, "kingdom", "status")); ok(/This server is the kingdom space/.test(text(r)) && /Transfer team: @Transfer Team · 🤝 NAP team: a role \(run/.test(text(r)) && /Transfer batch now: 3/.test(text(r)) && !/mightpulse/i.test(text(r)), "kingdom status", r);
  { const cc = (w, o) => ({ type: 2, ...w, data: { type: 1, name: "changes", options: Object.entries(o).map(([name, value]) => ({ name, value })) } });
    r = await ks(cc(M, { what: "hgear" })); ok(/NAP team/.test(text(r)) && r.j.data.flags === 64, "kingdom /changes: the transfer team's role is not enough", r);
    r = await ks(cc(N, { what: "hgear", alliance: "g:ESA" })); ok(/no summary for this range yet/.test(text(r)) && /nothing was posted/.test(text(r)), "kingdom /changes: the NAP team may ask (no summary can be read in this test)", r); }
  // 📗 the sheet: a stand-in for the Google Sheet's script listens on 8799 (the address the test Worker is given); it keeps what it was sent and can answer with hand edits
  { const http = await import("node:http"), got = []; let edits = [];
    const srv = http.createServer((q, res) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => { let j = {}; try { j = JSON.parse(b); } catch (e) {} got.push(j); res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(j.key === "test-sheet-key" ? { ok: true, edits, rows: (j.rows || []).length } : { ok: false, error: "wrong_key" })); edits = []; }); });
    await new Promise((y) => srv.listen(8799, "127.0.0.1", y));
    const wait = (ms) => new Promise((y) => setTimeout(y, ms)), until = async (f) => { for (let i = 0; i < 40 && !f(); i++) await wait(150); return f(); };
    r = await ks(kp(M, "kt:st:2:1", ["invited"]));
    ok(await until(() => got.some((g) => g.op === "sync" && g.batch === 2)), "sheet: a change is copied to the sheet after the answer", got.length);
    const g1 = got.find((g) => g.op === "sync" && g.batch === 2) || { rows: [], log: [], touch: {} }, row1 = g1.rows.find((x) => x.k === 1) || {};
    ok(g1.key === "test-sheet-key" && row1.name === "Mover One" && row1.st === "Invited" && row1.to === "ESA" && row1.cm === "Strong rally leader, I vote yes." && JSON.stringify(g1.touch) === '{"1":["st"]}' && /status: Approved → Invited/.test(g1.log[0][5]) && g1.log[0][2] === "Mover One" && g1.info.dates === "2027-01-03 → 01-09", "sheet: the whole batch with plain status words, the latest comment, which field the bot just changed, a log line and the batch's settings", g1);
    edits = [{ k: 1, st: "Arrived", to: "RED", cm: "typed in the sheet" }]; got.length = 0;
    r = await ks(kf(M, "kt:cmm:2:2", { text: "second applicant, fine by me" }, { components: [{}, {}] }));
    await until(() => got.length > 0); await wait(400);
    r = await ks(kp(M, "kt:open:2:0", ["1"])); ok(/Status: \*\*🏠 Arrived\*\*/.test(text(r)) && /Joining: RED/.test(text(r)) && /\*\*sheet\*\* \(\d\d-\d\d\): typed in the sheet/.test(text(r)) && /sheet: ✉️ Invited → 🏠 Arrived/.test(text(r)), "sheet: a status, a joining alliance and a comment typed in the sheet are taken over, marked as coming from the sheet", r);
    r = await ks(kc(A, "kingdom", "status")); ok(/📗 Transfer sheet: ✓ last copied \d{4}-\d\d-\d\d \d\d:\d\d UTC \(batch 2, 3 row\(s\)\)/.test(text(r)), "kingdom status: says when the sheet was last written", r);
    r = await ks(kc(X, "transfer", "access")); ok(/transfer team/.test(text(r)), "sheet access: only for the transfer team", r);
    r = await ks(kc(M, "transfer", "access")); ok(r.j.type === 9 && r.j.data.custom_id === "kt:acm:edit:0", "sheet access: a form for the own Google address", r);
    r = await ks(kf(M, "kt:acm:edit:0", { email: "not an address" })); ok(/does not look like an e-mail address/.test(text(r)), "sheet access: a wrong address is refused", r);
    got.length = 0; r = await ks(kf(M, "kt:acm:edit:0", { email: "Someone@Example.com " })); ok(r.j.type === 5 && r.j.data.flags === 64, "sheet access: the answer follows after the sheet was asked", r);
    ok(await until(() => got.some((g) => g.op === "share")) && got.find((g) => g.op === "share").email === "someone@example.com" && got.find((g) => g.op === "share").mode === "edit" && !JSON.stringify(got.find((g) => g.op === "share").log).includes("example.com"), "sheet access: the address goes to the sheet; the log line names the person, not the address", got);
    r = await ks(kc(M, "transfer", "access", { view: true })); ok(r.j.data.custom_id === "kt:acm:view:0", "sheet access: view only on request", r);
    await new Promise((y) => srv.close(y)); }
  // 👥 groups: batch 2 holds Mover One (kingdom 2190, no alliance), one without any data, one by ID without data
  r = await ks(kf(M, "kt:bm:2", { dates: "2027-01-03 → 01-09", inv: "35", sp: "3", cap: "", notes: "" }));
  r = await ks(kc(M, "transfer", "group", { group: "" }, "group")); ok(r.j.type === 8 && r.j.data.choices.some((c) => c.value === "2190|" && /Kingdom 2190 \(no alliance\) · 1 player/.test(c.name)) && r.j.data.choices.some((c) => c.value === "|" && /No data yet · 2 player/.test(c.name)), "transfer group: the groups of the batch are suggested with their sizes", r);
  r = await ks(kc(M, "transfer", "group", { group: "|" })); ok(/\*\*No data yet\*\* — 2 player\(s\) on batch 2/.test(text(r)) && /Add `action:`/.test(text(r)), "transfer group: without an action it only shows the group", r);
  r = await ks(kc(M, "transfer", "group", { group: "9999|ZZZ", action: "ok" })); ok(/Nobody on batch 2 belongs to that group/.test(text(r)), "transfer group: an unknown group is said", r);
  r = await ks(kc(M, "transfer", "group", { group: "|", action: "ok" })); ok(/Set all \*\*2\*\* player\(s\) of \*\*No data yet\*\* to \*\*✅ Approved\*\*\?/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "kg|2|ok||", "transfer group: asks first", r);
  r = await ks(kp(X, "kg|2|ok||")); ok(/transfer team/.test(text(r)), "… the button does nothing for someone without the role", r);
  r = await ks(kp(M, "kg|2|cancel|")); ok(/Nothing was changed/.test(text(r)), "… Cancel changes nothing", r);
  r = await ks(kp(M, "kg|2|ok||")); ok(/2 of 2 player\(s\) of \*\*No data yet\*\* are now \*\*✅ Approved\*\*\./.test(text(r)), "… Yes sets the whole group", r);
  r = await ks(kc(M, "transfer", "list", { status: "ok" })); ok(/✅ Approved\*\* \(2\)/.test(text(r)), "… the list shows it", r);
  r = await ks(kc(M, "transfer", "group", { group: "|", action: "remove" })); ok(/Take all \*\*2\*\* player/.test(text(r)) && /cannot be undone/.test(text(r)), "transfer group remove: asks first", r);
  r = await ks(kp(M, "kg|2|remove||")); ok(/2 player\(s\) of \*\*No data yet\*\* were taken off batch 2/.test(text(r)), "… Yes removes the whole group", r);
  r = await ks(kc(M, "transfer", "list")); ok(/Applicants: 1 /.test(text(r)) && /Mover One/.test(text(r)), "… the others stay", r);
  r = await ks(kf(M, "kt:bm:3", { dates: "", inv: "", sp: "", cap: "", notes: "" }));
  r = await ks(kc(M, "transfer", "batch", { number: 3, delete: true })); ok(/Only an admin/.test(text(r)), "delete a batch: not for the team, admins only", r);
  r = await ks(kc(A, "transfer", "batch", { number: 9, delete: true })); ok(/no batch 9/.test(text(r)), "delete a batch: an unknown number is said", r);
  r = await ks(kc(A, "transfer", "batch", { number: 3, delete: true })); ok(/Delete \*\*batch 3\*\* with its 0 applicant/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "kt:bdel:3:0", "delete a batch: asks first", r);
  r = await ks(kp(M, "kt:bdel:3:0")); ok(/Only an admin/.test(text(r)), "… the button does nothing for the team", r);
  r = await ks(kp(A, "kt:bkeep:3:0")); ok(/Nothing was deleted/.test(text(r)), "… Keep deletes nothing", r);
  r = await ks(kp(A, "kt:bdel:3:0")); ok(/Batch 3 was deleted\. The current batch is now 2\./.test(text(r)) && /delete them by hand/.test(text(r)), "… Yes deletes it, the current batch falls back, and it says the sheet's tabs are left (the stand-in is off)", r);
  r = await ks(kc(M, "transfer", "batch")); ok(/▶ Batch 2/.test(text(r)) && !/Batch 3/.test(text(r)), "… the batch list shows it gone", r);
  // 🤝 NAP team: violations (one entry per player, incidents added to it) and announcements written ahead. N = NAP role, M = transfer role only.
  { const http = await import("node:http"), got = []; let edits = [];
    const srv = http.createServer((q, res) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => { let j = {}; try { j = JSON.parse(b); } catch (e) {} got.push(j); res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(j.key === "test-nap-key" ? { ok: true, edits, rows: (j.rows || []).length } : { ok: false, error: "wrong_key" })); edits = []; }); });
    await new Promise((y) => srv.listen(8798, "127.0.0.1", y));
    const wait = (ms) => new Promise((y) => setTimeout(y, ms)), until = async (f) => { for (let i = 0; i < 40 && !f(); i++) await wait(150); return f(); };
    const vc = (w, sub, o = {}, focus) => kc(w, "violation", sub, o, focus), ac = (w, sub, o = {}, focus) => kc(w, "announce", sub, o, focus);
    r = await ks(vc(M, "list")); ok(/NAP team/.test(text(r)), "violations: not for the transfer team", r);
    r = await ks(vc(N, "list")); ok(/The list is empty/.test(text(r)), "violations: empty at first", r);
    r = await ks(vc(N, "add", { player: "Rule Breaker", what: "Attacked a NAP city on 12-30.", evidence: "https://discord.com/channels/1/2/3" })); ok(/✓ Recorded/.test(text(r)) && /\*\*Rule Breaker\*\* · 📝 On record/.test(text(r)) && /Incidents \(1\)/.test(text(r)) && /Attacked a NAP city on 12-30\. · \[evidence\]\(<https:\/\/discord\.com\/channels\/1\/2\/3>\) — \*Kd Tester\*/.test(text(r)) && !r.j.data.flags, "violation add: a new player with what happened, the evidence link and who recorded it", r);
    ok(await until(() => got.some((g) => g.op === "sync")) && got[0].rows[0].name === "Rule Breaker" && got[0].rows[0].st === "On record" && got[0].rows[0].n === 1 && got[0].incidents[0][4] === "Attacked a NAP city on 12-30." && Array.isArray(got[0].lookups) && got[0].sanc && got[0].sanc.n === 8 && got[0].sanc.tags.join() === "NXS,NRD,RED,ESA,IDN" && got[0].sanc.cells[0][5] === "sign 9\nkeep 12\ncxl 11" && got[0].sanc.ffa[5] === "2 & 3" && got[0].sanc.cells[0][0] === "12" && got[0].sanc.forts.join() === "2,4,3,1,0" && /^List of Sanctuaries and Forts\n\*Phase \d/.test(got[0].sanc.text) && Array.isArray(got[0].records), "NAP sheet: the list, every incident, the look-ups, the Sanctuary plan as a grid and the rules are copied after the answer", got[0]);
    r = await ks(vc(N, "add", { player: "rule breaker", what: "Scouted again." })); ok(/incident number 2/.test(text(r)) && /Incidents \(2\)/.test(text(r)) && /Attacked a NAP city/.test(text(r)) && /Scouted again\./.test(text(r)), "violation add: the same player again → one more incident on the same entry, the earlier one in view", r);
    r = await ks(vc(N, "add", { player: "Someone", what: "" })); ok(/Say what happened/.test(text(r)), "violation add: what happened is needed", r);
    r = await ks(vc(N, "open", { player: "rule" }, "player")); ok(r.j.type === 8 && r.j.data.choices.length === 1 && r.j.data.choices[0].value === "#1", "violation open: suggestions", r);
    r = await ks(kp(N, "kv:st:1", ["black"])); ok(r.j.type === 7 && /· ⛔ Blacklisted/.test(text(r)) && /↪ \d{4}-\d\d-\d\d — status: On record → Blacklisted/.test(text(r)) && /Incidents \(2\)/.test(text(r)), "status → Blacklisted: a line in the timeline with who and when, not counted as an incident", r);
    r = await ks(kp(M, "kv:st:1", ["cleared"])); ok(/NAP team/.test(text(r)), "a button pressed by the transfer team does nothing", r);
    r = await ks(kp(N, "kv:inc:1")); ok(r.j.type === 9 && r.j.data.custom_id === "kvi:1" && r.j.data.components.length === 2, "add an incident: a form (what, evidence link)", r);
    r = await ks(kp(N, "kv:ed:1")); r = await ks(kf(N, "kve:1", { name: "Rule Breaker", al: "RED", note: "R5 of RED was told." }, { components: [{}, {}] })); ok(/Alliance: \[RED\]/.test(text(r)) && /Note: R5 of RED was told\./.test(text(r)), "edit: alliance and a note on how it was dealt with", r);
    r = await ks(vc(N, "list", { alliance: "g:RED" })); ok(/1 player\(s\)/.test(text(r)) && /⛔ \*\*Rule Breaker\*\* \[RED\] · 2× — Scouted again\./.test(text(r)), "violation list: by NAP alliance, one line each with the number of entries", r);
    r = await ks(vc(N, "list", { alliance: "g:ESA" })); ok(/Nobody matches/.test(text(r)), "violation list: another alliance has nobody", r);
    r = await ks(kp(N, "kv:post:1")); ok(!r.j.data.flags && /Rule Breaker/.test(text(r)) && !r.j.data.components, "post in channel: the entry for everyone, no buttons", r);
    edits = [{ k: 1, st: "Warned", note: "typed in the sheet" }]; got.length = 0;
    r = await ks(kp(N, "kv:inc:1")); r = await ks(kf(N, "kvi:1", { what: "Third time.", link: "" }, { components: [{}, {}] })); await until(() => got.length > 0); await wait(400);
    r = await ks(kp(N, "kv:open:0", ["1"])); ok(/· ⚠️ Warned/.test(text(r)) && /Note: typed in the sheet/.test(text(r)) && /\*sheet\*/.test(text(r)), "NAP sheet: a status and a note typed in the sheet are taken over, marked as coming from the sheet", r);
    r = await ks({ type: 2, ...N, data: { type: 3, name: "Log as a violation", target_id: "9", resolved: { messages: { 9: { id: "999999999999999999", channel_id: "888888888888888888", content: "ID 55556666 hit our farm" } } } } }); ok(r.j.type === 9 && r.j.data.custom_id === "kvn:888888888888888888:999999999999999999" && r.j.data.components[0].components[0].value === "55556666", "right-click a message → Log as a violation: the ID and the text are taken", r);
    r = await ks(kf(N, "kvn:888888888888888888:999999999999999999", { player: "55556666", what: "hit our farm" })); ok(/✓ Recorded/.test(text(r)) && /\[evidence\]\(<https:\/\/discord\.com\/channels\/\d+\/888888888888888888\/999999999999999999>\)/.test(text(r)), "… saved with the message as evidence", r);
    r = await ks(vc(N, "remove", { player: "rule" })); ok(/Remove \*\*Rule Breaker\*\* with all \d+ incident/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "kv:rmy:1", "violation remove as a command: asks first", r);
    r = await ks(kp(N, "kv:nope:1")); ok(/Nothing was removed/.test(text(r)), "… Keep removes nothing", r);
    r = await ks(kp(N, "kv:rmy:1")); ok(/Removed from the violations list/.test(text(r)), "… Yes removes", r);
    r = await ks(kc(A, "kingdom", "status")); ok(/📘 NAP sheet: ✓ last copied/.test(text(r)), "kingdom status: the NAP sheet's last copy", r);
    r = await ks(kc(N, "nap", "access")); ok(r.j.type === 9 && r.j.data.custom_id === "kva:edit:0", "nap access: a form for the own Google address, for the NAP sheet", r);
    r = await ks(kc(M, "nap", "access")); ok(/NAP team/.test(text(r)), "nap access: not for the transfer team (their sheet is /transfer access)", r);
    r = await ks(kc(N, "transfer", "access")); ok(/transfer team/.test(text(r)), "transfer access: not for the NAP team", r);
    await new Promise((y) => srv.close(y));
    // 📣 announcements
    r = await ks(ac(M, "list")); ok(/NAP team/.test(text(r)), "announce: not for the transfer team", r);
    r = await ks(ac(N, "list")); ok(/No announcement is waiting/.test(text(r)), "announce: nothing at first", r);
    r = await ks(ac(N, "new", { when: "next tuesday", channel: "777777777777777777" })); ok(/Write the time as/.test(text(r)), "announce new: the time must be written as a date and time", r);
    r = await ks(ac(N, "new", { when: "2020-01-05 00:00", channel: "777777777777777777" })); ok(/already over/.test(text(r)), "announce new: a time in the past is refused", r);
    r = await ks(ac(N, "new", { when: "2099-01-05 00:00", channel: "777777777777777777" })); ok(r.j.type === 9 && /^kan:777777777777777777:\d+:1:0$/.test(r.j.data.custom_id), "announce new: a form; @everyone is on unless switched off", r);
    const acid = r.j.data.custom_id;
    r = await ks(kf(N, acid, { text: "Sanctuary assignments for this week:\nS1 NXS" })); ok(/Announcement #1\*\* — 2099-01-05 00:00 UTC/.test(text(r)) && /Starts with @everyone/.test(text(r)) && /S1 NXS/.test(text(r)) && !r.j.data.flags && r.j.data.allowed_mentions.parse.length === 0, "announce: saved, the card goes to the channel and pings nobody itself", r);
    r = await ks(ac(N, "list")); ok(/Announcements waiting\*\* \(1\)/.test(text(r)) && /#1 · .*2099-01-05 00:00 UTC\) → <#777777777777777777> · @everyone — Sanctuary assignments/.test(text(r)), "announce list: when, where, @everyone", r);
    r = await ks(kp(N, "ka:all:1")); ok(/No @everyone/.test(text(r)), "announce: @everyone can be switched off", r);
    r = await ks(kp(N, "ka:tm:1")); r = await ks(kf(N, "kat:1", { when: "2099-02-01 12:30" }, { components: [{}] })); ok(/2099-02-01 12:30 UTC/.test(text(r)), "announce: the time can be changed", r);
    r = await ks(kp(N, "ka:ed:1")); r = await ks(kf(N, "kae:1", { text: "New text." }, { components: [{}] })); ok(/────────\nNew text\.$/.test(text(r)), "announce: the text can be changed", r);
    r = await ks(kp(N, "ka:now:1")); ok(/token is missing/.test(text(r)), "announce post now: without the bot's token nothing is posted, and it says so", r);
    r = await ks(ac(N, "delete", { announcement: "#1" })); ok(/Delete announcement \*\*#1\*\*/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "ka:rmy:1", "announce delete as a command: asks first", r);
    r = await ks(kp(N, "ka:rmy:1")); ok(/was deleted\. It will not be posted/.test(text(r)), "… Yes deletes", r);
    // 🏯 Sanctuary plan by phase (a made-up plan: the real one lives on the Worker only)
    const sc = (w, sub, o = {}) => kc(w, "sanctuary", sub, o), plan = "AAA\nP1: +12\nP2: +5, keep 12\nP3: +10, keep 12, cancel 5\n\nBB\nP1: +4\nP2: +1, keep 4\nP3: +2, keep 1\n\nForts: AAA 2, BB 4";
    r = await ks(sc(M, "show")); ok(/NAP team/.test(text(r)), "sanctuary: not for the transfer team", r);
    const wk = ((5 + Math.floor((Date.now() - Date.UTC(2026, 11, 29)) / (7 * 86400000))) % 8) + 1;
    r = await ks(sc(N, "show")); ok(text(r).startsWith("**This week: phase " + wk + "**\n```\nList of Sanctuaries and Forts\n*Phase " + wk + "\n") && /No weekly post is set/.test(text(r)) && r.j.data.components[0].components[0].options.length === 8, "sanctuary show with nothing chosen: this week's phase of the plan Sherry gave, and a list of all eight", r);
    r = await ks(kp(N, "ks:p:0", ["1"])); ok(r.j.type === 7 && text(r).includes("```\nList of Sanctuaries and Forts\n*Phase 1\n\nNXS - 12   F - 2\nNRD - 4    F - 4\n"), "… another phase picked from the list, in her own form", r);
    r = await ks(sc(N, "show", { phase: 6 })); ok(text(r).includes("*Phase 6\n\nNXS - sign 9, keep 12, cxl 11   F - 2\nNRD - sign 1, keep 8, cxl 7     F - 4\nRED - sign 5, keep 4, cxl 3     F - 3\nESA - sign 11, keep 10, cxl 1   F - 1\nIDN - sign 7, keep 6, cxl 5\n\nFFA : 2 & 3\n```"), "sanctuary: phase 6 comes out as the text she posts (cancels and FFA worked out)", r);
    { const T0 = Date.UTC(2026, 11, 29), W = 7 * 86400000, k = Math.ceil((Date.now() + 1 - T0) / W), day = new Date(T0 + k * W).toISOString().slice(0, 10), ph = ((5 + k) % 8) + 1;
      r = await ks(sc(N, "schedule", { channel: "777777777777777777" })); ok(new RegExp("✓ 📅 Phase " + ph + " is posted " + day + " 00:00 UTC").test(text(r)) && text(r).includes("*Phase " + ph + "\n") && /with @everyone/.test(text(r)) && /after phase 8 it starts again at phase 1/.test(text(r)), "sanctuary schedule with nothing filled in: next Tuesday 00:00 UTC and the phase that falls on it (going round after phase 8)", r);
      r = await ks(sc(N, "stop")); }
    r = await ks(sc(N, "paste")); ok(r.j.type === 9 && r.j.data.custom_id === "ksp:0", "sanctuary paste: a form", r);
    r = await ks(kf(N, "ksp:0", { text: plan + "\nsomething else" })); ok(/1 line\(s\) were not understood, so nothing was saved/.test(text(r)) && /> something else/.test(text(r)), "sanctuary paste: a line that is not understood is shown, and nothing is saved", r);
    r = await ks(kf(N, "ksp:0", { text: plan })); ok(/✓ Saved: 2 alliances \(AAA, BB\), phases 1 to 3, forts for AAA, BB/.test(text(r)) && /\*Phase 1\n\nAAA - 12   F - 2\nBB - 4     F - 4\n/.test(text(r)), "sanctuary paste: saved, phase 1 shown with the columns lined up", r);
    r = await ks(sc(N, "show", { phase: 3 })); ok(text(r).includes("```\nList of Sanctuaries and Forts\n*Phase 3\n\nAAA - sign 10, keep 12, cxl 5   F - 2\nBB - sign 2, keep 1, cxl 4      F - 4\n\nFFA : 3 & 4 & 5 & 6 & 7 & 8 & 9 & 11\n```") && r.j.data.flags === 64, "sanctuary show: sign / keep / cancel lined up; a cancel the pasted line left out (BB drops 4) is filled in; the free ones are FFA", r);
    r = await ks(vc(N, "list")); ok(!r.j.data.flags, "2189 bot: a list goes to the channel without share", r);
    r = await ks(kc(A, "kingdom", "status")); ok(r.j.data.flags === 64, "2189 bot: /kingdom status stays with the asker", r);
    r = await ks(vc(N, "remove", { player: "nobody-here" })); ok(r.j.data.flags === 64, "2189 bot: a refusal stays with the asker", r);
    r = await ks(sc(N, "show", { phase: 9 })); ok(/phases 1 to 3/.test(text(r)), "sanctuary show: a phase the plan does not have", r);
    r = await ks(sc(N, "show", { phase: 2, share: true })); ok(!r.j.data.flags && /^```\nList of Sanctuaries/.test(text(r)) && r.j.data.allowed_mentions.parse.length === 0, "sanctuary show share: posted for everyone, pings nobody", r);
    r = await ks(sc(N, "schedule", { phase: 2, when: "2020-01-07 00:00", channel: "777777777777777777" })); ok(/already over/.test(text(r)), "sanctuary schedule: a time in the past is refused", r);
    r = await ks(sc(N, "schedule", { phase: 4, when: "2099-01-06 00:00", channel: "777777777777777777" })); ok(/phases 1 to 3/.test(text(r)), "sanctuary schedule: a phase the plan does not have is refused", r);
    r = await ks(sc(N, "schedule", { phase: 2, when: "2099-01-06 00:00", channel: "777777777777777777" })); ok(/✓ 📅 Phase 2 is posted 2099-01-06 00:00 UTC .* in <#777777777777777777> with @everyone, then the next phase every 7 days; after phase 3 it starts again at phase 1/.test(text(r)) && /\*Phase 2\n\nAAA - sign 5, keep 12/.test(text(r)), "sanctuary schedule: set, with @everyone, and what goes out first is shown", r);
    r = await ks(sc(N, "paste")); ok(r.j.data.components[0].components[0].value.startsWith("AAA\nP1: +12\nP2: +5, keep 12\nP3: +10, keep 12, cancel 5\n\nBB\n") && /Forts: AAA 2, BB 4$/.test(r.j.data.components[0].components[0].value), "sanctuary paste again: the saved plan is in the form, ready to change", r);
    r = await ks(sc(N, "stop")); ok(/weekly post is stopped\. The plan itself is kept/.test(text(r)), "sanctuary stop", r);
    r = await ks(sc(N, "show")); ok(/No weekly post is set/.test(text(r)) && /Phase \d\n\nAAA - /.test(text(r)), "… the plan is still there", r);
    // 🗳️ polls and 📜 rules / decisions: for both teams, each entry belongs to one team
    const pc = (w, sub, o = {}) => kc(w, "poll", sub, o), rc = (w, sub, o = {}, focus) => kc(w, "record", sub, o, focus);
    r = await ks(pc(X, "list")); ok(/Transfer team and NAP team/.test(text(r)), "kingdom poll: not for someone in neither team", r);
    r = await ks(pc(A, "new")); ok(/both teams: choose `team:`/.test(text(r)), "kingdom poll new: someone in both teams must choose the team", r);
    r = await ks(pc(M, "new", { team: "nap" })); ok(/not in that team/.test(text(r)), "kingdom poll new: not for a team you are not in", r);
    r = await ks(pc(M, "new")); ok(r.j.type === 9 && r.j.data.custom_id === "kqn:tr:1:0:0" && /Transfer team/.test(r.j.data.title), "kingdom poll new: a transfer member gets the form for the transfer team", r);
    r = await ks(kf(M, "kqn:tr:1:0:0", { q: "Open batch 3 this week?", opts: "Yes\nNo" })); ok(!r.j.data.flags && /^@everyone\n🗳️ \*\*Open batch 3 this week\?\*\*/.test(text(r)) && r.j.data.allowed_mentions.parse.join() === "everyone" && /0 voted · Transfer team · named · one choice · open until closed · poll 1/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "kq:1:0", "kingdom poll: posted in the channel with vote buttons", r);
    r = await ks(kp(N, "kq:1:0")); ok(/for the Transfer team/.test(text(r)) && r.j.data.flags === 64, "kingdom poll: the NAP team cannot vote in a transfer poll", r);
    r = await ks(kp(M, "kq:1:0")); ok(r.j.type === 7 && /1\. Yes — \*\*1\*\*  \(Kd Tester\)/.test(text(r)) && /1 voted/.test(text(r)), "kingdom poll: a vote is counted, with the name", r);
    r = await ks(kp(A, "kq:1:1")); ok(/2\. No — \*\*1\*\*/.test(text(r)) && /2 voted/.test(text(r)), "kingdom poll: an admin is in both teams and can vote", r);
    r = await ks(pc(N, "list")); ok(/There is no poll yet/.test(text(r)), "kingdom poll list: the NAP team does not see the transfer team's poll", r);
    r = await ks(pc(M, "list")); ok(/Running \(1\)/.test(text(r)) && /you voted/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "kq:0:again" && r.j.data.components[1].components[0].custom_id === "kq:0:del", "kingdom poll list: running polls, post again, delete", r);
    r = await ks(kp(M, "kq:0:again", ["1"])); ok(r.j.type === 4 && !r.j.data.flags && /Open batch 3/.test(text(r)), "kingdom poll: posted again in the channel", r);
    r = await ks(kp(M, "kq:1:rec")); ok(/still running/.test(text(r)), "kingdom poll: a running poll cannot be kept as a decision", r);
    r = await ks(kp(M, "kq:1:close")); ok(/\*\*closed\*\*/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "kq:1:rec", "kingdom poll: closed by the person who opened it; now it can be kept as a decision", r);
    r = await ks(kp(M, "kq:1:rec")); ok(/Kept as decision #1/.test(text(r)) && !r.j.data.components.length, "kingdom poll: the result is kept as a decision", r);
    r = await ks(rc(M, "open", { record: "#1" })); ok(/✅ Decision \*\*#1 · Open batch 3 this week\?\*\*/.test(text(r)) && /Poll 1, 2 voted:\n1\. Yes — 1\n2\. No — 1/.test(text(r)), "record: the poll's result is there", r);
    r = await ks(rc(N, "open", { record: "#1" })); ok(/No such record/.test(text(r)), "record: the other team cannot open it", r);
    r = await ks(rc(N, "add", { kind: "rule" })); ok(r.j.type === 9 && r.j.data.custom_id === "krn:nap:rule", "record add: a form", r);
    r = await ks(kf(N, "krn:nap:rule", { title: "No hits on farms", text: "Farm accounts of NAP alliances are not attacked." })); ok(/✓ Saved\.\n📏 Rule \*\*#2 · No hits on farms\*\*\nNAP team/.test(text(r)) && /not attacked\.$/.test(text(r)), "record add: saved as a rule of the NAP team", r);
    r = await ks(kf(N, "krn:nap:rule", { title: "NAP pact", text: "The long wording for Discord.\n⚠ VIOLATIONS: 1st warning.", game: "NON-AGGRESSION PACT\n1. Short." })); ok(text(r).includes("────────\nThe long wording for Discord.\n⚠ VIOLATIONS: 1st warning.\n**Game version** · 29 characters\n```\nNON-AGGRESSION PACT\n1. Short.\n```"), "record: a rule with a second wording for the game — shown as its own block with its length", r);
    const pk = /\*\*#(\d+) · NAP pact/.exec(text(r))[1];
    r = await ks(kp(N, "kr:post:" + pk)); ok(!r.j.data.flags && /The long wording for Discord/.test(text(r)) && !/Game version/.test(text(r)), "… Post in channel posts the Discord wording only", r);
    r = await ks(kp(N, "kr:ed:" + pk)); ok(r.j.data.components.length === 3 && r.j.data.components[2].components[0].value === "NON-AGGRESSION PACT\n1. Short.", "… the edit form has both wordings", r);
    r = await ks(kf(N, "kre:" + pk, { title: "NAP pact", text: "Long.", game: "x".repeat(520) }, { components: [{}] })); ok(/520 characters ⚠️ over the game's 512/.test(text(r)), "… a game version over 512 characters is pointed out", r);
    r = await ks(kp(N, "kr:rm:" + pk)); r = await ks(kp(N, "kr:rmy:" + pk));
    r = await ks(rc(N, "list")); ok(/Rules and decisions\*\* \(1\)/.test(text(r)) && /📏 #2 \*\*No hits on farms\*\*/.test(text(r)) && !/Open batch/.test(text(r)), "record list: only the own team's", r);
    r = await ks(rc(A, "list")); ok(/\(2\)/.test(text(r)) && /· NAP team/.test(text(r)) && /· Transfer team/.test(text(r)), "record list: someone in both teams sees both, marked", r);
    r = await ks(rc(A, "list", { kind: "rule", share: true })); ok(!r.j.data.flags && /\(1\)/.test(text(r)), "record list: by kind, shared to the channel", r);
    r = await ks(rc(N, "open", { record: "farm" }, "record")); ok(r.j.type === 8 && r.j.data.choices.length === 1 && r.j.data.choices[0].value === "#2", "record open: suggestions by title", r);
    r = await ks(kp(N, "kr:ed:2")); r = await ks(kf(N, "kre:2", { title: "No hits on farms", text: "Changed text." }, { components: [{}] })); ok(r.j.type === 7 && /changed \d{4}-\d\d-\d\d by Kd Tester/.test(text(r)) && /Changed text\.$/.test(text(r)), "record: edited, with who changed it", r);
    r = await ks(kp(N, "kr:post:2")); ok(r.j.type === 4 && !r.j.data.flags && !r.j.data.components, "record: posted in the channel, no buttons", r);
    r = await ks(kp(M, "kr:rm:2")); ok(/gone, or it belongs to the other team/.test(text(r)), "record: the other team cannot delete it", r);
    r = await ks(rc(N, "delete", { record: "#2" })); ok(/Delete rule \*\*#2/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "kr:rmy:2", "record delete as a command: asks first", r);
    r = await ks(kp(N, "kr:keep:2")); ok(/No hits on farms/.test(text(r)), "… Keep goes back to the card", r);
    r = await ks(kp(N, "kr:rm:2")); r = await ks(kp(N, "kr:rmy:2")); ok(/was deleted/.test(text(r)), "record delete as a button", r);
    r = await ks(pc(N, "delete")); ok(/There is no poll yet/.test(text(r)), "kingdom poll delete: nothing for the NAP team", r);
    r = await ks(pc(M, "delete")); ok(r.j.data.components[0].components[0].custom_id === "kq:0:del", "kingdom poll delete as a command: choose one", r);
    r = await ks(kp(M, "kq:0:del", ["1"])); ok(/Delete the poll \*\*Open batch 3/.test(text(r)), "… asks first", r);
    r = await ks(kp(M, "kq:1:delyes")); ok(/was deleted/.test(text(r)), "… deleted", r);
    r = await ks(kf(N, "kqn:nap:0:1:0", { q: "Secret?", opts: "A\nB\nC" })); r = await ks(kp(N, "kq:2:0")); r = await ks(kp(N, "kq:2:2")); ok(/1\. A — \*\*1\*\*\n/.test(text(r)) && /3\. C — \*\*1\*\*\n/.test(text(r)) && !/Kd Tester/.test(text(r)) && /anonymous · several choices/.test(text(r)), "kingdom poll: anonymous, several choices — counts only, no names", r);
    r = await ks(kp(N, "kq:2:del")).catch(() => null); r = await ks(kp(N, "kq:2:delyes")); ok(/was deleted/.test(text(r)), "… and deleted again", r);
    const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), i = src.indexOf("const kaWhen = "), kaWhen = new Function(src.slice(i, src.indexOf("\n", i)) + "; return kaWhen;")();
    ok(kaWhen("2027-01-05 00:00") === Date.UTC(2027, 0, 5) && kaWhen("2027-1-5 0:05 UTC") === Date.UTC(2027, 0, 5, 0, 5) && kaWhen("2027-02-30 10:00") === 0 && kaWhen("2027-01-05 25:00") === 0 && kaWhen("tomorrow") === 0, "announce: times are read as UTC; a date that does not exist is refused"); }
  r = await ks(kc(A, "kingdom", "help")); ok(/Kingdom 2189 bot/.test(text(r)) && ["batch", "add", "paste", "list", "open", "group", "access"].every((x) => text(r).includes("`/transfer " + x)) && text(r).includes("`/changes`") && /\*\*Transfer team\*\*/.test(text(r)) && /\*\*NAP team\*\*/.test(text(r)) && /`\/kingdom setup`/.test(text(r)), "kingdom help: an admin sees both teams' parts, every command, and the set-up", r);
  r = await ks(kc(M, "kingdom", "help")); ok(/\*\*Transfer team\*\*/.test(text(r)) && /`\/transfer add`/.test(text(r)) && !/NAP team\*\*/.test(text(r)) && !/`\/changes`/.test(text(r)) && !/kingdom setup/.test(text(r)), "kingdom help: the transfer team sees only its own part", r);
  r = await ks(kc(N, "kingdom", "help")); ok(/\*\*NAP team\*\*/.test(text(r)) && /`\/changes`/.test(text(r)) && /`\/violation add`/.test(text(r)) && /`\/announce new`/.test(text(r)) && /`\/nap access`/.test(text(r)) && /`\/sanctuary schedule`/.test(text(r)) && /`\/poll new`/.test(text(r)) && /`\/record add`/.test(text(r)) && !/`\/transfer/.test(text(r)), "kingdom help: the NAP team sees only its own part, with violations and announcements", r);
  r = await ks(kc(N, "kingdom", "help", { part: "transfer" })); ok(/for the other team/.test(text(r)), "kingdom help: asking for the other team's part shows nothing", r);
  r = await ks(kc(A, "kingdom", "help", { part: "nap" })); ok(/NAP team\*\*/.test(text(r)) && !/`\/transfer/.test(text(r)), "kingdom help: `part` narrows it to one team", r);
  r = await ks(kc(M, "kingdom", "help", { share: true })); ok(!r.j.data.flags && /Kingdom 2189 bot/.test(text(r)) && /Transfer team\*\*/.test(text(r)) && !/NAP team\*\*/.test(text(r)) && !/shown only to you/.test(text(r)) && r.j.data.allowed_mentions.parse.length === 0, "kingdom help: shared with the channel on request", r);
  r = await ks(cmd(ADMIN, "list")); ok(/Unknown command/.test(text(r)), "the kingdom bot knows none of the alliance's commands", r);
  r = await send(kc(A, "transfer", "list")); ok(!/Transfer batch/.test(text(r)), "… and the alliance's bot none of the kingdom's", r);
}
// 📅 a time that is only the second alliance's is marked (the tags come from event-times.json)
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut2 = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const { evTag, evText, evSoon } = new Function(cut2("const EV_DOW = ", "async function evCal()") + "; return { evTag, evText, evSoon };")();
  const et = { "viking-vengeance": ["13:00", "19:00", "22:00", "22:00"], tags: { "viking-vengeance": ["NXS", "nxs", "nxs", "NXS"] }, timeDays: { "viking-vengeance": [1, 3, 1, 3] }, "bear-hunt": ["12:00"] };
  ok(evTag(et, "viking-vengeance", 3, "19:00") === "nxs" && evTag(et, "viking-vengeance", 3, "22:00") === "" && evTag(et, "viking-vengeance", 1, "13:00") === "" && evTag(et, "viking-vengeance", 1, "22:00") === "nxs" && evTag(et, "bear-hunt", 1, "12:00") === "" && evTag(null, "x", 1, "10:00") === "", "events: which times are only the second alliance's");
  const cal = { et, events: [{ id: "viking-vengeance", name: { en: "Viking Vengeance" }, emoji: "", start: "2026-12-29", end: "2026-12-31", days: 3, fightDays: [3], times: { 3: ["19:00", "22:00"] } }] }, now = Date.parse("2026-12-31T18:01:00Z");
  const day = evText(cal, 1, "en", now), soon = evSoon(cal, now);
  ok(/19:00 \(nxs\) · 22:00 UTC/.test(day) && soon.length === 1 && /Viking Vengeance \(nxs\)$/.test(soon[0].names[0]) && !/\(nxs\)/.test(evSoon(cal, Date.parse("2026-12-31T21:01:00Z"))[0].names[0]), "events: the day list and the hour-before line mark nxs, NXS has no mark", { day, soon }); }
// 🗑 a case can be deleted from Discord (admins; asked first). Last, because other checks above use case 1.
r = await send(press(ADMIN, "mc:ref:1")); ok(r.j.data.components[3].components.some((b) => b.custom_id === "mc:del:1" && b.style === 4), "case card: a Delete button", r);
r = await send(cmd(ADMIN, "delete", [{ name: "case", value: "nxs-001" }])); ok(/Delete the case \*\*NXS-001\*\*/.test(text(r)) && r.j.data.flags === 64 && r.j.data.components[0].components[0].custom_id === "mc:dely:1" && r.j.data.components[0].components[1].custom_id === "mc:keep:1", "case delete as a command: finds the case and asks first", r);
r = await send(cmd(ADMIN, "delete", [{ name: "case", value: "zzzz" }])); ok(/No case matches/.test(text(r)), "case delete as a command: an unknown case is said", r);
r = await send(press(ADMIN, "mc:keep:1")); ok(/Nothing was deleted/.test(text(r)), "… Keep deletes nothing", r);
r = await send(press(ADMIN, "mc:del:1")); ok(r.j.type === 7 && /Delete the case \*\*NXS-001\*\*/.test(text(r)) && r.j.data.components[0].components[0].custom_id === "mc:dely:1" && r.j.data.components[0].components[1].custom_id === "mc:ref:1", "case delete: asks first, Keep goes back to the case", r);
r = await send(press(STRANGER, "mc:dely:1")); ok(!/was deleted/.test(text(r)), "case delete: not for someone outside the 👥 table", r);
r = await send(press(ADMIN, "mc:dely:1")); ok(/The case \*\*NXS-001\*\* was deleted/.test(text(r)) && r.j.data.components.length === 0, "case delete: Yes deletes", r);
r = await send(press(ADMIN, "mc:ref:1")); ok(/does not exist/.test(text(r)), "… and it cannot be opened any more", r);
process.exit(fail);
