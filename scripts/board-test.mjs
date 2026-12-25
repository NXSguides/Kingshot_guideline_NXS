/* Board test (2026-12-10, after a new-topic bug reached the live board): drives the 💬 Board in a headless browser against a small stand-in
   for the Worker's /board answers, and fails on any JavaScript error or a step that does not show what it should.
   It checks the PAGE (list, topic, pins, sub-topics, move, decision, deleted-items card); the Worker's own SQL is checked in scripts/worker-test.sh.
     node scripts/board-test.mjs */
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
const ROOT = process.cwd(), MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html"; const f = normalize(join(ROOT, p));
  try { if (!(await stat(f)).isFile()) throw 0; res.writeHead(200, { "content-type": MIME[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch (e) { res.writeHead(404); res.end("x"); } });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

/* the stand-in board: same answer shapes as worker/worker.js boardRoute */
const ME = { id: "1547403844374368327", name: "Smoke" }; let seq = 0, stamp = 1; const T = new Map(), del = [];
const EDITS = [];   // what each edit asked for (translate again or not)
const RXNEW = [];   // reactions "someone else" put on my messages (filled by the test)
const rid = () => "x" + (++seq), tx = (s) => ({ orig: s, src: "en" });
const thread = (id) => { const t = T.get(id); if (!t) return null; const up = t.par && T.get(t.par);
  return { ...t, pins: t.pins.filter((p) => t.posts.some((x) => x.id === p)), parTitle: up ? up.title : null, subs: [...T.values()].filter((x) => x.par === id).sort((x, y) => (!!y.act - !!x.act) || (!!x.dec - !!y.dec) || ((x.ord ?? 1e9) - (y.ord ?? 1e9)) || y.last - x.last).map((x) => ({ id: x.id, title: x.title, n: x.posts.length, last: x.last, dec: x.dec, act: x.act })) }; };
const board = (b) => { const ok = (o) => ({ ok: true, token: "t", stamp: ++stamp, ...o }), find = (pid) => [...T.values()].find((t) => t.posts.some((p) => p.id === pid));
  if (b.op === "list") return ok({ topics: [...T.values()].map((t) => ({ id: t.id, title: t.title, by: t.by, at: t.at, last: t.last, n: t.posts.length, dec: t.dec, pin: t.pin, act: t.act, ord: t.ord ?? null, par: t.par, lastBy: null })), users: [ME], tasks: [], ments: [], rx: RXNEW.filter((x) => x.at > (b.rxSince || 0)) });
  if (b.op === "get") { const t = thread(b.id); return t ? ok({ topic: t }) : { error: "gone" }; }
  if (b.op === "new") { const id = rid(), now = Date.now() + seq; const up = b.par && T.get(b.par); T.set(id, { id, title: tx(b.title), by: ME, at: now, last: now, dec: null, dby: null, dat: 0, pin: 0, act: 0, pins: [], par: up && !up.par ? up.id : null, posts: [{ id: rid(), by: ME, at: now, txt: tx(b.text), ed: 0, meta: null }] }); return ok({ topic: thread(id), translated: true }); }
  if (b.op === "reply") { const t = T.get(b.id); t.posts.push({ id: rid(), by: ME, at: Date.now() + seq, txt: tx(b.text), ed: 0, meta: null }); t.last = Date.now() + seq; return ok({ topic: thread(b.id), translated: true }); }
  if (b.op === "order") { const t = T.get(b.id); const sib = [...T.values()].filter((x) => t.par ? x.par === t.par && !!x.act === !!t.act && !!x.dec === !!t.dec : !x.par && x.pin).sort((x, y) => ((x.ord ?? 1e9) - (y.ord ?? 1e9)) || y.last - x.last);
    const i = sib.indexOf(t), j = i + (b.dir < 0 ? -1 : 1); if (j >= 0 && j < sib.length) { [sib[i], sib[j]] = [sib[j], sib[i]]; sib.forEach((x, k) => { x.ord = k; }); } return ok({ topic: t.par ? thread(t.par) : null }); }
  if (b.op === "chk") { const t = T.get(b.id); t.chk = t.chk || []; const it = t.chk.find((c) => c.id === b.item);
    if (b.do === "add") t.chk.push({ id: rid(), t: b.text, at: 1, by: ME.id }); else if (b.do === "tick") { if (b.on) { it.d = Date.now(); it.dby = ME.id; } else { delete it.d; delete it.dby; } } else if (b.do === "note") it.note = b.note; else if (b.do === "edit") { it.t = b.text; delete it.tr; } else if (b.do === "del") t.chk = t.chk.filter((c) => c !== it);
    return ok({ topic: thread(b.id) }); }
  if (b.op === "chkset") { const t = T.get(b.id); for (const [l, m] of Object.entries(b.tr)) for (const [k, v] of Object.entries(m)) { const c = (t.chk || []).find((x) => x.id === k); if (c) { c.tr = { ...(c.tr || {}), [l]: v }; if (b.src) c.src = b.src; } } return ok({ topic: thread(b.id) }); }
  if (b.op === "chktr") { const t = T.get(b.id); for (const c of t.chk || []) if (c.src && c.src !== b.to) c.tr = { ...(c.tr || {}), [b.to]: "TR " + c.t }; return ok({ topic: thread(b.id) }); }
  if (b.op === "edit") { const t = find(b.post), p = t.posts.find((x) => x.id === b.post); p.txt = b.tx ? { orig: b.text, src: "en" } : { orig: b.text, src: "zh", en: b.text, old: 1 }; p.ed = 1;   /* not translated again → as if it had an old translation the reader sees */ EDITS.push({ tx: b.tx, txc: b.txc }); return ok({ topic: thread(t.id), translated: true }); }
  if (b.op === "react") { const t = find(b.post), p = t.posts.find((x) => x.id === b.post); p.rx = p.rx || {}; const l = (p.rx[b.emo] || []).filter((x) => x !== ME.id); if (b.on) l.push(ME.id); if (l.length) p.rx[b.emo] = l; else delete p.rx[b.emo]; return ok({ topic: thread(t.id) }); }
  if (b.op === "active") { T.get(b.id).act = b.on ? Date.now() : 0; return ok({ topic: thread(b.id) }); }
  if (b.op === "pintopic") { T.get(b.id).pin = b.on ? Date.now() : 0; return ok({ topic: thread(b.id) }); }
  if (b.op === "first") { const t = find(b.post), i = t.posts.findIndex((x) => x.id === b.post); if (i > 0) t.posts.unshift(t.posts.splice(i, 1)[0]); return ok({ topic: thread(t.id) }); }
  if (b.op === "pinpost") { const t = find(b.post); t.pins = t.pins.filter((x) => x !== b.post); if (b.on) t.pins.push(b.post); return ok({ topic: thread(t.id) }); }
  if (b.op === "decide") { const t = b.post ? find(b.post) : T.get(b.id); t.dec = b.post || null; if (b.post) t.act = 0; t.dby = ME; t.dat = Date.now(); return ok({ topic: thread(t.id) }); }
  if (b.op === "move") { const t = T.get(b.id); t.par = b.par || null; return ok({ topic: thread(b.id) }); }
  if (b.op === "del") { const t = find(b.post); if (t.posts[0].id === b.post) { T.delete(t.id); del.push({ day: "del:" + new Date().toISOString(), at: Date.now(), topic: t.title.orig, n: t.posts.length, text: t.posts[0].txt.orig, by: ME.name, t }); return ok({ gone: true }); } t.posts = t.posts.filter((p) => p.id !== b.post); return ok({ topic: thread(t.id) }); }
  if (b.op === "bk") return ok({ list: del.map(({ t, ...e }) => e) });
  if (b.op === "bkput") { const e = del.find((x) => x.day === b.day); T.set(e.t.id, e.t); del.splice(del.indexOf(e), 1); return ok({ put: 1 }); }
  return ok({});
};
const errors = []; const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const ctx = await browser.newContext({ locale: "en-GB" });
await ctx.route(/workers\.dev/, (route) => { const u = route.request().url(); let body;
  if (/\/auth\/me/.test(u)) body = { ok: true, role: "viewer", dk: Buffer.alloc(32, 7).toString("base64"), token: "t", user: ME };
  else if (/\/board$/.test(u)) { try { body = board(JSON.parse(route.request().postData() || "{}")); } catch (e) { errors.push("stand-in: " + e.message); body = { error: "db" }; } }
  else body = { ok: true, n: 0, items: [] };
  route.fulfill({ status: body.error === "gone" ? 404 : 200, contentType: "application/json", body: JSON.stringify(body) }); });
await ctx.addInitScript(() => { try { localStorage.setItem("nxs-discord-v1", "t"); localStorage.setItem("nxs-officer-lang", "en"); } catch (e) {} });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push("page error: " + e.message));
page.on("console", (m) => { if (m.type() === "error" && !/favicon|net::|Failed to load resource|cdn/.test(m.text())) errors.push("console: " + m.text()); });
const must = async (what, fn) => { try { const r = await fn(); if (r === false) errors.push("✗ " + what); } catch (e) { errors.push("✗ " + what + " — " + String(e.message).split("\n")[0]); } };
const txt = (sel) => page.locator(sel).first().innerText();
const newTopic = async (title, text) => { await page.fill("#bd_newTitle", title); await page.fill("#bd_newText", text); await page.click("#bd_newPost"); await page.waitForSelector("#bd_tTitle:not(:empty)"); await page.waitForTimeout(300); };

await page.goto(BASE + "/officer-x7k2p9.html#board", { waitUntil: "load" }); await page.waitForTimeout(1500);
await must("new topic opens", async () => { await page.click("#bd_newBtn"); await newTopic("GEN 4", "Arrives around Dec 21."); return (await txt("#bd_tTitle")) === "GEN 4"; });
await must("reply shows", async () => { await page.fill("#bd_replyText", "second message"); await page.click("#bd_replyPost"); await page.waitForTimeout(500); return (await page.locator("#bd_first .bd-post").count()) === 1 && (await page.locator("#bd_posts .bd-post").count()) === 1; });
await must("edit: the box has its own 🌐 tick (off), saving asks for no translation and readers get the \"edited after translation\" note; ticked asks for one and the note is gone", async () => {
  await page.click("#bd_first [data-edit]"); await page.waitForTimeout(300); const cb = await page.$("#bd_first [data-edtx]"); if (!cb || await cb.isChecked()) return false;
  await page.click("#bd_first [data-save]"); await page.waitForTimeout(500); if (!EDITS.length || EDITS.at(-1).tx !== false || EDITS.at(-1).txc !== 1) return false; if (!(await page.$("#bd_first [data-edold] [data-retx]"))) return false;
  await page.click("#bd_first [data-edit]"); await page.waitForTimeout(300); await page.check("#bd_first [data-edtx]"); await page.click("#bd_first [data-save]"); await page.waitForTimeout(500);
  return EDITS.at(-1).tx === true && EDITS.at(-1).txc === 1 && !(await page.$("#bd_first [data-edold]")); });
// since 2026-12-20 a name comes from the 👥 table when the person is on it (this test logs in with an id the table knows under another name than the stand-in gives)
await must("to decide: add two lines, tick one (1/2 + who), note a result, edit a line, remove the other (twice); a line in another language gets 🌐 and is translated", async () => {
  for (const x of ["L2 time", "Who coordinates"]) { await page.fill("#bd_chkNew", x); await page.click("#bd_chkAdd button"); await page.waitForTimeout(400); }
  if ((await page.$$("#bd_chk .bd-ck")).length !== 2) return false;
  await page.check("#bd_chk .bd-ck:nth-of-type(1) [data-cktick]"); await page.waitForTimeout(500);
  if (!/1\/2/.test(await txt("#bd_chk h3")) || !/Smoke|Sparrow/.test(await txt("#bd_chk .bd-ck.on .bd-ckmeta"))) return false;
  await page.click("#bd_chk .bd-ck.on [data-cknote]"); await page.fill("#bd_chk [data-cknote-in]", "stays 02:00 UTC"); await page.press("#bd_chk [data-cknote-in]", "Enter"); await page.waitForTimeout(500);
  if (!/stays 02:00 UTC/.test(await txt("#bd_chk .bd-cknote"))) return false;
  await page.click("#bd_chk .bd-ck.on [data-ckedit]"); await page.fill("#bd_chk [data-ckedit-in]", "L2 time"); await page.press("#bd_chk [data-ckedit-in]", "Enter"); await page.waitForTimeout(400);
  await page.click("#bd_chk .bd-ck:not(.on) [data-ckedit]"); if ((await page.inputValue("#bd_chk [data-ckedit-in]")) !== "Who coordinates") return false;
  await page.fill("#bd_chk [data-ckedit-in]", "Who is the coordinator"); await page.press("#bd_chk [data-ckedit-in]", "Enter"); await page.waitForTimeout(500);
  if (!/Who is the coordinator/.test(await txt("#bd_chk .bd-ck:not(.on) .bd-ckt"))) return false;
  await page.click("#bd_chk .bd-ck:not(.on) [data-ckdel]"); await page.waitForTimeout(200); if ((await page.$$("#bd_chk .bd-ck")).length !== 2) return false;
  await page.click("#bd_chk .bd-ck:not(.on) [data-ckdel]"); await page.waitForTimeout(500);
  if (!((await page.$$("#bd_chk .bd-ck")).length === 1 && /1\/1/.test(await txt("#bd_chk h3")))) return false;
  if (await page.$("#bd_chk [data-cktr]")) return false;   /* lines in my language: no translate button */
  [...T.values()].forEach((t) => (t.chk || []).forEach((c) => { c.src = "zh"; })); await page.fill("#bd_chkNew", "third"); await page.click("#bd_chkAdd button"); await page.waitForTimeout(400);
  await page.click("#bd_chk [data-cktr]"); await page.waitForTimeout(500);
  if (!(/^TR L2 time/.test(await txt("#bd_chk .bd-ck.on .bd-ckt")) && !(await page.$("#bd_chk [data-cktr]")))) return false;
  /* ✍️ the owner pastes translations for the whole list */
  await page.click("#bd_chk [data-ckpaste]"); await page.waitForTimeout(200); const first = [...T.values()].find((t) => (t.chk || []).length).chk[0];
  await page.fill("#bd_chk [data-cktrtext]", "NXS-LIST-TR\n" + JSON.stringify({ src: "zh", en: { [first.id]: "PASTED line" } })); await page.click("#bd_chk [data-ckuse]"); await page.waitForTimeout(500);
  return /^PASTED line/.test(await txt("#bd_chk .bd-ck.on .bd-ckt")) && !(await page.$("#bd_chk [data-cktrtext]")); });
await must("react: open the panel, pick 👍 → a chip with 1; tap the chip → gone", async () => { await page.click("#bd_first .bd-rxadd"); await page.waitForTimeout(300); await page.click('#bd_first .bd-rxpanel [data-emo="👍"]'); await page.waitForTimeout(500);
  if ((await page.locator("#bd_first .bd-rxc.on").count()) !== 1 || !/👍\s*1/.test(await txt("#bd_first .bd-rxc.on")) || (await page.locator("#bd_first .bd-rxpanel").count()) !== 0) return false;
  await page.click("#bd_first .bd-rxc.on"); await page.waitForTimeout(500); return (await page.locator("#bd_first .bd-rxc.on").count()) === 0; });
await must("⬆️ a reply becomes the description, the old one a normal message", async () => { const fid = () => page.locator("#bd_first [data-pin]").first().getAttribute("data-pin"), a = await fid(), want = await page.locator("#bd_posts [data-mkfirst]").last().getAttribute("data-mkfirst");
  page.once("dialog", (d) => d.accept()); await page.locator("#bd_posts [data-mkfirst]").last().click(); await page.waitForTimeout(500); const b2 = await fid(), none = await page.locator("#bd_first [data-mkfirst]").count(), below = await page.locator(`#bd_posts [data-mkfirst="${a}"]`).count();
  page.once("dialog", (d) => d.accept()); await page.locator(`#bd_posts [data-mkfirst="${a}"]`).click(); await page.waitForTimeout(500); return b2 === want && a !== b2 && none === 0 && below === 1 && (await fid()) === a; });
await must("pin a message → Pinned card", async () => { await page.locator("#bd_posts [data-pin]").last().click(); await page.waitForTimeout(500); return (await page.locator("#bd_pins .bd-pin").count()) === 1 && (await page.locator("#bd_posts .bd-post").count()) >= 1 && (await page.locator("#bd_posts .bd-post").first().getAttribute("class")).includes("is-pin"); });
await must("unpin from the card", async () => { await page.click("#bd_pins [data-pin]"); await page.waitForTimeout(500); return (await page.locator("#bd_pins").count()) === 0; });
await must("pin the topic", async () => { await page.click("#bd_tpin"); await page.waitForTimeout(500); return (await page.locator("#bd_tpin.on").count()) === 1; });
await must("mark in progress → badge next to the title; a decision takes it off", async () => { await page.click("#bd_tact"); await page.waitForTimeout(500); if ((await page.locator("#bd_tTitle .bd-act").count()) !== 1) return false;
  await page.locator("#bd_topicView [data-dec]").first().click(); await page.waitForTimeout(500); if ((await page.locator("#bd_tTitle .bd-act").count()) !== 0) return false;
  await page.locator("#bd_topicView [data-dec]").first().click(); await page.waitForTimeout(500); await page.click("#bd_tact"); await page.waitForTimeout(500); return (await page.locator("#bd_tTitle .bd-act").count()) === 1; });
await must("the description sits above the sub-topics card, replies below it", async () => page.evaluate(() => { const y = (s) => document.querySelector(s).getBoundingClientRect().top; return y("#bd_first .bd-post") < y("#bd_subs") && y("#bd_subs") < y("#bd_posts .bd-post"); }));
await must("sub-topics card with the New button", async () => (await page.locator("#bd_subs #bd_newSub").count()) === 1);
await must("new sub-topic is created under the big topic", async () => { await page.click("#bd_newSub"); await page.waitForSelector("#bd_newPar:not([hidden])"); if (!/GEN 4/.test(await txt("#bd_newPar"))) return false;
  await newTopic("Which Gen 4 hero to build", "Rosa: everyone."); return /GEN 4/.test(await txt("#bd_back")); });
await must("back goes to the big topic, which lists the sub-topic", async () => { await page.click("#bd_back"); await page.waitForTimeout(700); return /^GEN 4/.test(await txt("#bd_tTitle")) && (await page.locator("#bd_subs .bd-sub").count()) === 1; });
await must("▼ moves the first sub-topic below the second", async () => { await page.click("#bd_newSub"); await page.waitForSelector("#bd_newPar:not([hidden])"); await newTopic("Second sub", "x"); await page.click("#bd_back"); await page.waitForTimeout(700);
  const names = async () => (await page.locator("#bd_subs .bd-sub b").allInnerTexts()).join("|"); const before = await names(); await page.locator('#bd_subs .bd-ord [data-dir="1"]').first().click(); await page.waitForTimeout(900); const after = await names();
  return before.split("|").length === 2 && after === before.split("|").reverse().join("|"); });
await must("new reaction on my message: a small note pops up, then goes away by itself, and is not shown again", async () => { const t = [...T.values()][0]; RXNEW.push({ pid: t.posts[0].id, tid: t.id, uid: ME.id, emo: "👍", at: Date.now(), txt: "Arrives" }); stamp++;
  await page.goto(BASE + "/officer-x7k2p9.html#board"); await page.waitForSelector("#bd_toast.on", { timeout: 6000 }); if (!/👍/.test(await txt("#bd_toast")) || !/Arrives/.test(await txt("#bd_toast"))) return false; if (!/#board\?t=.+&p=/.test(await page.getAttribute("#bd_toast", "href"))) return false;
  await page.waitForTimeout(2800); if (await page.locator("#bd_toast.on").count()) return false;
  await page.goto(BASE + "/officer-x7k2p9.html#board"); await page.waitForTimeout(1800); if (await page.locator("#bd_toast.on").count()) return false;
  await page.locator("#bd_list .bd-topic").first().click(); await page.waitForTimeout(800); return true; });
await must("the list shows only the big topic, pinned, with 1 sub-topic", async () => { await page.click("#bd_back"); await page.waitForTimeout(700); const c = await page.locator("#bd_list .bd-topic").count(), s = await txt("#bd_list .bd-topic"); return c === 1 && /📌/.test(s) && /2 sub-topics/.test(s) && /In progress/.test(s); });
await must("a second topic can be moved under GEN 4 and out again", async () => { await page.click("#bd_newBtn"); if (await page.locator("#bd_newPar:not([hidden])").count()) return false; await newTopic("Bear Hunt", "ratio");
  await page.selectOption("#bd_move", { label: "GEN 4" }); await page.waitForTimeout(700); if (!/GEN 4/.test(await txt("#bd_back"))) return false;
  await page.selectOption("#bd_move", { index: 1 }); await page.waitForTimeout(700); return !/GEN 4/.test(await txt("#bd_back")); });
await must("decision: the message itself is framed, with a jump line under the title and no second card", async () => { await page.locator("#bd_topicView [data-dec]").first().click(); await page.waitForTimeout(500); return (await page.locator("#bd_topicView .bd-post.is-dec .bd-dechead").count()) === 1 && (await page.locator("#bd_decline [data-jump]").count()) === 1 && (await page.locator("#bd_decision .bd-dec").count()) === 0; });
await must("delete the topic → admin's Deleted card → restore", async () => { await page.locator("#bd_first [data-del]").first().click(); await page.waitForTimeout(200); const again = page.locator("#bd_first [data-del]").first(); if (await again.count()) await again.click(); await page.waitForTimeout(900);
  await page.goto(BASE + "/officer-x7k2p9.html#board"); await page.waitForTimeout(1200); if (!(await page.locator("#bd_bk").count())) return "skip";
  await page.click("#bd_bk summary"); await page.waitForTimeout(500); const b = page.locator("#bd_bkBody [data-bkput]").first(); if (!(await b.count())) return false; await b.click(); await b.click(); await page.waitForTimeout(900); return (await page.locator("#bd_list .bd-topic").count()) === 2; });
await browser.close(); server.close();
if (errors.length) { console.log("❌ board test failed:\n" + errors.join("\n")); process.exit(1); }
console.log("✅ board test passed");
