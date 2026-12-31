// 🤖 Discord bot: signed stand-in requests against the local Worker (called by worker-test.sh). Checks the signature gate, who may use it,
// and a whole member case from Discord: new → open → status → handler → update → warning → edit → post in channel. Made-up names only.
import crypto from "node:crypto";
import fs from "node:fs";
const [port, keyFile] = process.argv.slice(2), key = crypto.createPrivateKey(fs.readFileSync(keyFile));
const ADMIN = "1547403844374368327", STRANGER = "999999999999999999";
let fail = 0;
const ok = (cond, label, got) => { if (cond) console.log("✅ bot: " + label); else { console.log("❌ bot: " + label + (got ? " — got: " + JSON.stringify(got).slice(0, 400) : "")); fail = 1; } };
async function send(body, sign = true) {
  const raw = JSON.stringify(body), ts = String(Math.floor(Date.now() / 1000));
  const sig = sign ? crypto.sign(null, Buffer.from(ts + raw), key).toString("hex") : "00".repeat(64);
  const r = await fetch("http://127.0.0.1:" + port + "/discord", { method: "POST", headers: { "Content-Type": "application/json", "X-Signature-Ed25519": sig, "X-Signature-Timestamp": ts }, body: raw });
  let j = null; try { j = await r.json(); } catch (e) {}
  return { status: r.status, j };
}
const who = (id) => ({ member: { user: { id, username: "tester", global_name: "Tester" } }, guild_id: "111111111111111111" });
const cmd = (id, sub, options = []) => ({ type: 2, ...who(id), data: { type: 1, name: "case", options: [{ type: 1, name: sub, options }] } });
const form = (id, custom_id, fields, message) => ({ type: 5, ...who(id), ...(message ? { message } : {}), data: { custom_id, components: Object.entries(fields).map(([k, value]) => ({ type: 1, components: [{ type: 4, custom_id: k, value }] })) } });
const press = (id, custom_id, values, comps = 4) => ({ type: 3, ...who(id), message: { components: Array(comps).fill({}) }, data: { custom_id, ...(values ? { values } : {}) } });
const text = (r) => (r.j && r.j.data && r.j.data.content) || "";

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
r = await send(form(ADMIN, "mcn:rule:0", { name: "Test Player", pid: "123456", al: "NXS", what: "Something happened." })); ok(r.j.type === 4 && r.j.data.flags === 64 && /Saved as NXS-001/.test(text(r)) && /Another alliance rule/.test(text(r)) && r.j.data.components.length === 4, "new: saved, shown only to the person, with its buttons", r);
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
r = await send(cmd(ADMIN, "open", [{ name: "case", value: "nxs-001" }])); ok(r.j.type === 4 && r.j.data.flags === 64 && /\*\*NXS-001\*\*/.test(text(r)), "open by case number", r);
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
r = await send({ ...form(ADMIN, "pvn:1:0:24", { q: "Which day?", opts: "Saturday\nSunday\n\nSunday\nMonday" }), channel_id: "333333333333333333" }); ok(r.j.type === 4 && !r.j.data.flags && /\*\*Which day\?\*\*/.test(text(r)) && /3\. Monday — \*\*0\*\*/.test(text(r)) && /named · one choice · closes <t:\d+:R> · poll 1/.test(text(r)) && r.j.data.components.length === 2 && r.j.data.components[0].components.length === 3, "poll: posted for the channel, 3 options (the double one once), vote buttons + close", r);
const pv = (id, cid) => ({ type: 3, ...who(id), channel_id: "333333333333333333", message: { id: "444444444444444444", components: [] }, data: { custom_id: cid } });
r = await send(pv(STRANGER, "pv:1:0")); ok(r.j.type === 4 && r.j.data.flags === 64, "poll: a vote from outside the 👥 table is refused, only they see it", r);
r = await send(pv(ADMIN, "pv:1:1")); ok(r.j.type === 7 && /2\. Sunday — \*\*1\*\*  \(Tester\)/.test(text(r)) && /^1 of \d+ officers voted/m.test(text(r)), "poll: a vote is counted and, named, shows the name", r);
r = await send(pv(ADMIN, "pv:1:2")); ok(/2\. Sunday — \*\*0\*\*/.test(text(r)) && /3\. Monday — \*\*1\*\*/.test(text(r)), "poll: one choice — the vote moves", r);
r = await send(pv(ADMIN, "pv:1:2")); ok(/3\. Monday — \*\*0\*\*/.test(text(r)) && /^0 of/m.test(text(r)), "poll: the same button again takes the vote back", r);
r = await send(pv(ADMIN, "pv:1:0")); r = await send(pv(ADMIN, "pv:1:close")); ok(r.j.type === 7 && /\*\*closed\*\*/.test(text(r)) && r.j.data.components.length === 0 && /1\. Saturday — \*\*1\*\*/.test(text(r)), "poll: closed — result stays, buttons gone", r);
r = await send(form(ADMIN, "pvn:0:1:0", { q: "Secret?", opts: "Yes\nNo" })); r = await send(pv(ADMIN, "pv:2:0")); r = await send(pv(ADMIN, "pv:2:1")); ok(/1\. Yes — \*\*1\*\*$/m.test(text(r)) && /2\. No — \*\*1\*\*$/m.test(text(r)) && !/Tester/.test(text(r)) && /anonymous · several choices · open until closed/.test(text(r)), "poll: anonymous + several choices — both counted, no name anywhere", r);
r = await send(pcmd(ADMIN, "here")); ok(/will be posted in this channel/.test(text(r)), "poll here: the channel for board-made polls is set", r);
r = await fetch("http://127.0.0.1:" + port + "/discord").then((x) => x.json()); ok(r.pollChannel === true, "… and the status page says so", r);
// 📅 events: the text, on a made-up calendar (the local Worker cannot read the site's calendar file)
{ const src = fs.readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8"), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const { evText, evSoon } = new Function(cut("const EV_DOW = ", "async function evCal()") + "; return { evText, evSoon };")();
  const cal = { events: [{ id: "vv", emoji: "🐻", name: { en: "Bear Hunt", zh: "熊獵" }, start: "2027-01-01", end: "2027-01-01", days: 1, fightDays: [1], times: { 1: ["13:00", "19:00"] } },
    { id: "kvk", emoji: "👑", name: { en: "KvK" }, start: "2026-12-28", end: "2027-01-04", days: 8, fightDays: [6], times: {} },
    { id: "ss", emoji: "⚔️", name: { en: "Swordland" }, start: "2026-12-27", end: "2027-01-02", days: 7, fightDays: [7], times: { 7: ["02:00", "14:00"] } },
    { id: "bb", name: { en: "Brawl" }, start: "2027-01-01", end: "2027-01-02", days: 2, fightDays: [], times: {} }, { id: "hr", name: { en: "Roulette" }, start: "2026-12-30", end: "2027-01-01", days: 3, fightDays: [], times: {} }] };
  const now = Date.parse("2027-01-01T12:05:00Z"), tx = evText(cal, 2, "en", now);
  ok(/now 12:05 UTC/.test(tx) && /\*\*Fri 2027-01-01\*\* — today\n⏰ 🐻 Bear Hunt — \*\*13:00 · 19:00 UTC\*\*/.test(tx) && /▶️ Starts: Brawl \(2 days\)/.test(tx) && /🔚 Last day: Roulette/.test(tx) && /🔁 Running: 👑 KvK 5\/8/.test(tx), "events: today — set times, starts, last day, running", tx);
  ok(/\*\*Sat 2027-01-02\*\* — tomorrow\n⏰ ⚔️ Swordland \(day 7 of 7\) — \*\*02:00 · 14:00 UTC\*\*\n⚔️ 👑 KvK \(day 6 of 8\) — battle day/.test(tx), "events: tomorrow — a timed last day and a battle day without a time", tx);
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
const ecmd = (id, sub, options = []) => ({ type: 2, ...who(id), channel_id: "555555555555555555", data: { type: 1, name: "events", options: [{ type: 1, name: sub, options }] } });
r = await send(ecmd(STRANGER, "show")); ok(/officers on the/.test(text(r)), "events: not for someone outside the 👥 table", r);
r = await send(ecmd(ADMIN, "show")); ok(r.j.type === 4 && r.j.data.flags === 64, "events show: answers privately (here: the calendar cannot be read)", r);
r = await send(ecmd(ADMIN, "here")); ok(/one event post a day/.test(text(r)), "events here: the channel is set", r);
r = await fetch("http://127.0.0.1:" + port + "/discord").then((x) => x.json()); ok(r.eventsChannel === true && r.pollChannel === true, "… and the status page says so", r);
r = await send(ecmd(ADMIN, "time")); ok(r.j.type === 4 && r.j.data.components[0].components[0].custom_id === "ev:pick" && r.j.data.components[0].components[0].options.length === 4, "events time: asks which event (4 to choose from)", r);
r = await send({ type: 3, ...who(ADMIN), message: { components: [] }, data: { custom_id: "ev:pick", values: ["cesares-fury"] } }); ok(r.j.type === 9 && r.j.data.custom_id === "ev:tm:cesares-fury", "events time: a form for that event", r);
r = await send(form(ADMIN, "ev:tm:cesares-fury", { t: "half past ten" })); ok(/could not be read as times/.test(text(r)), "events time: text that is not a time is refused", r);
r = await send(form(ADMIN, "ev:tm:bear-hunt", { t: "21:00" })); ok(/could not be read as times/.test(text(r)), "events time: an event that is not on the list is refused", r);
r = await send(form(ADMIN, "ev:tm:cesares-fury", { t: "21:05" })); ok(/token is missing|could not be started/.test(text(r)), "events time: without the job token nothing is changed, and it says so", r);
r = await send({ type: 3, ...who(STRANGER), message: { components: [] }, data: { custom_id: "ev:set" } }); ok(/officers on the/.test(text(r)), "events time: not for someone outside the 👥 table", r);
r = await send(ecmd(ADMIN, "off")); r = await fetch("http://127.0.0.1:" + port + "/discord").then((x) => x.json()); ok(r.eventsChannel === false, "events off: switched off again", r);
process.exit(fail);
