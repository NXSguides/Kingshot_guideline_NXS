/* Smoke test: opens the site in a headless browser and fails on any uncaught JavaScript error.
   Runs in CI (.github/workflows/ci.yml) before anything reaches the live site, and can be run locally:
     npx playwright install chromium && node scripts/smoke.mjs
   The Worker is never contacted — every request to it is answered with a stub, so the test costs no allowance. */
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { execFileSync } from "node:child_process";
execFileSync(process.execPath, ["scripts/check-help.js"], { stdio: "inherit" });   // 🐦🤖 Little Sparrow and the AI must match (throws → test fails)
execFileSync(process.execPath, ["scripts/check-lang.js"], { stdio: "inherit" });   // 🔤 every guide text in its own language, no Chinese in the English officer texts (throws → test fails)

const ROOT = process.cwd();
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".ico": "image/x-icon" };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = normalize(join(ROOT, p));
  try { if (!(await stat(f)).isFile()) throw 0; res.writeHead(200, { "content-type": MIME[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); }
  catch (e) { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const TABS = ["events", "kvk", "ranking", "post", "watch", "views", "map", "plan", "move", "hunt", "attack", "cb", "tr", "growth", "hr", "bearplan", "vv", "rg", "tb", "ls", "ma", "gn", "hx", "ms", "bh", "iv", "board", "cases", "chg", "attend", "ws", "perms"];
const errors = [];
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const ctx = await browser.newContext({ locale: "zh-TW" });
// the Worker is stubbed: no real traffic, no allowance used
// the officer page needs a Discord login now: /auth/me answers as an admin (Sparrow) with a dummy data key, so every tab can open
await ctx.route(/workers\.dev/, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(/\/auth\/me/.test(route.request().url())
  ? { ok: true, role: "viewer", dk: Buffer.alloc(32, 7).toString("base64"), token: "t", user: { id: "1547403844374368327", name: "Smoke" } }
  : { ok: true, n: 0, topics: [], items: [], error: "logged_out" }) }));
await ctx.addInitScript(() => { if (/officer-/.test(location.pathname)) try { localStorage.setItem("nxs-discord-v1", "t"); } catch (e) {} });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push(`[${page.url().replace(BASE, "")}] ${e.message}`));
page.on("console", (m) => { if (m.type() === "error" && !/favicon|net::|Failed to load resource|cdnjs|cdn\./.test(m.text())) errors.push(`[console ${page.url().replace(BASE, "")}] ${m.text()}`); });

/* 📏 controls that sit side by side in one row must have the same height and line up (buttons next to text boxes, selects…) */
const alignCheck = () => {
  const sel = "button:not(.sp-call):not(.sp-bubble button), a.btn, a.tm-link, select, input:not([type=checkbox]):not([type=radio]):not([type=range]), .btn, .chip, .tm-btn, label.btn";
  const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.offsetParent && getComputedStyle(e).visibility !== "hidden"; });
  const rowOf = (e) => { let p = e.parentElement; for (let k = 0; k < 4 && p; k++, p = p.parentElement) if (/flex|grid/.test(getComputedStyle(p).display)) return p; return e.parentElement; };
  const name = (e) => (e.id ? "#" + e.id : e.tagName.toLowerCase() + "." + [...e.classList].slice(0, 2).join(".")) + ` "${(e.textContent || e.value || "").trim().slice(0, 16)}"`;
  const groups = new Map(), out = new Set();
  for (const e of els) { const p = rowOf(e); if (!groups.has(p)) groups.set(p, []); groups.get(p).push(e); }
  for (const list of groups.values()) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i].getBoundingClientRect(), b = list[j].getBoundingClientRect();
    if (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) <= Math.min(a.height, b.height) * 0.5) continue;   // not in the same row
    const dh = Math.abs(a.height - b.height), dc = Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2);
    if (dh > 2 || dc > 2) out.add(`${name(list[i])} ${Math.round(a.height)}px vs ${name(list[j])} ${Math.round(b.height)}px`.replace(/-\d+(-\d+)*/g, ""));
  }
  return [...out].slice(0, 6);
};
async function align(label) { for (const x of await page.evaluate(alignCheck)) errors.push(`[align ${label}] ${x}`); }
async function open(path) {
  await page.goto(BASE + path, { waitUntil: "load" });
  await page.waitForTimeout(800);
  await align(path);
}

/* 1. main site: a few guide pages, the ⏰ panel, three languages */
await open("/index.html");
for (const lang of ["en", "ko", "ar"]) {
  await page.evaluate((l) => { try { localStorage.setItem("ks-lang", l); } catch (e) {} }, lang);
  await open("/index.html");
}
const guideLinks = await page.$$eval("a[href^='#guide-'], a[href^='#']", (as) => [...new Set(as.map((a) => a.getAttribute("href")).filter((h) => /^#guide-|^#kvk|^#today/.test(h)))].slice(0, 6));
for (const h of guideLinks) { await page.goto(BASE + "/index.html" + h); await page.waitForTimeout(300); }
const chip = await page.$("[data-a='timers'], .tm-chip, #tm-chip");
if (chip) { await chip.click().catch(() => {}); await page.waitForTimeout(400); }

/* 2. bear calculator (the KvK calculators were replaced by a link to Kingshot Optimizer, 2026-12-05) */
await open("/bear-calculator.html");
if (!(await page.$eval("#bt_title", (e) => e.textContent.trim()).catch(() => ""))) errors.push("bear calculator: no title (bt.js did not start)");
/* 🧮 the calculator must give the spreadsheet's own numbers (AUTO BEAR RALLY v2, the values saved in the file) — its logic is copied cell by cell */
{ const bad = await page.evaluate(() => { const c = OFFICER_PAGES.bt.calc, near = (a, b) => Math.abs(a - b) < 0.01;
    const r = c({ tr: [[253609, 47448, 0], [254209, 47487, 0], [323808, 86931, 0]], trainCap: 874, trainN: "", noHero: 84800, heroInc: 13470, dance: 10, savage: 9, rallyBuff: false, castle: false, castleInc: 2500, rally: 966910,
      bear: { main: true, join: 4, heroes: [3, 3, 3, 3, 3, 0, 0], minInf: 3, minCav: 5, max: "" }, vik: { hq: true, join: 6, heroes: [3, 3, 3, 3, 3, 2], hqHeroes: 1, maxInf: 60, max: "", hqMax: 76000 } });
    const want = [[r.bearRally, 1266910], [r.bear.rows.length, 5], [r.bear.rows[0].M, 152210], [r.bear.rows[0].q[0], 4566.3], [r.bear.rows[0].q[1], 60884], [r.bear.rows[0].q[2], 82193.4], [r.bear.sum[0], 22831.5], [r.bear.sum[1], 304420], [r.bear.sum[2], 410967],
      [r.vik.rows[0].M, 125210], [r.vik.rows[0].q[0], 51336.1], [r.vik.rows[5].M, 111740], [r.vik.rows[5].q[1], 50283], [r.vik.sum[0], 306963.5], [r.vik.hq.N, 76000], [r.vik.hq.q[0], 45204.2], [r.vik.hq.q[1], 30463.7]   /* the file says 30365.43 (30.9%): its author asked for whole percent here too, 31% */];
    return want.filter(([a, b]) => !near(a, b)).map(([a, b]) => a + "≠" + b).join(" "); }).catch((e) => String(e));
  if (bad) errors.push("rally calculator: not the spreadsheet's numbers — " + bad); }
{ const bad = await page.evaluate(() => { const st = (mode) => ({ tr: [[300000, 0, 0], [300000, 0, 0], [400000, 0, 0]], noHero: 84800, heroInc: 13470, savage: 9, deploy: 0, castle: false, castleInc: 3750,
      bear: { main: true, mode, ratio: [10, 10, 80], join: 2, heroes: [3, 3, 3, 3, 3, 3, 3], minInf: 3, minCav: 5, max: 90000 }, vik: { hq: false, join: 0, heroes: [], hqHeroes: 1, maxInf: 60, max: "", hqMax: 76000 } });
    const c = OFFICER_PAGES.bt.calc, eq = c(st("eq")).bear.rows, own = c(st("own")).bear.rows, one = c(st("one")).bear.rows, M = 84800 + 13470 * 3 + 27000, out = [];
    if (!(eq.length === 3 && eq[0].N === 90000)) out.push("eq: my rally is one more squad under the limit");
    if (!(own.length === 3 && own[0].N === M && Math.abs(own[0].q[2] - M * 0.8) < 1 && own[1].N === 90000)) out.push("own: my rally at its full size and my ratio, joiners under the limit");
    if (!(Math.abs(own[1].q[2] - M * Math.round(90000 / M * Math.min(0.92, Math.ceil((400000 - M * 0.8) / 2 / 90000 * 100 - 1e-9) / 100) * 100 + 1e-9) / 100) < 1)) out.push("own: joiners share what is left");
    if (!(one.length === 3 && one[0].q.join() === "1,0,0" && one[1].q[2] === c({ ...st("eq"), bear: { ...st("eq").bear, main: false } }).bear.rows[0].q[2])) out.push("one: 1 infantry + the same as main rally off");
    return out.join("; "); }).catch((e) => String(e));
  if (bad) errors.push("rally calculator: " + bad); }
await open("/bear-calculator.html?lang=ko#viking");
if ((await page.$eval("#bc_lang", (e) => e.value).catch(() => "")) !== "ko") errors.push("rally calculator: ?lang=ko did not set the language");
if (!(await page.$eval("#bt_tabVik", (e) => e.classList.contains("primary")).catch(() => false))) errors.push("rally calculator: #viking did not open the Viking tab");

/* 3. officer page: every tab must at least render without throwing (the data stays locked — no password in CI) */
/* every tab in the tab bar is named in the reader's language as soon as the page opens — before the tab itself is first opened
   (2026-12-27: a new tab said "Changes" on a Chinese page, because its name was only set when the tab was opened) */
await page.evaluate(() => { try { localStorage.setItem("ks-lang", "zh"); } catch (e) {} });
await open("/officer-x7k2p9.html");
const enTabs = await page.evaluate(() => [...document.querySelectorAll(".tabs a[data-tab]")].filter((a) => !/[\u4e00-\u9fff]/.test(a.textContent)).map((a) => a.dataset.tab + " “" + a.textContent.trim() + "”"));
if (enTabs.length) errors.push("officer page (Chinese): tab names not translated when the page opens: " + enTabs.join(", "));
await page.evaluate(() => { try { localStorage.setItem("ks-lang", "ar"); } catch (e) {} });
await open("/officer-x7k2p9.html");
const missing = await page.evaluate((tabs) => tabs.filter((t) => !document.getElementById("pg-" + t)), TABS);
if (missing.length) errors.push("officer page: missing sections " + missing.join(", "));
const noInit = await page.evaluate((tabs) => tabs.filter((t) => !(typeof OFFICER_PAGES !== "undefined" && OFFICER_PAGES[t])), TABS);
if (noInit.length) errors.push("officer page: OFFICER_PAGES has no entry for " + noInit.join(", "));
for (const t of TABS) {
  await page.evaluate(async (t) => { location.hash = t; if (typeof showTab === "function") await showTab(); }, t);
  await page.waitForTimeout(250);
  const shown = await page.evaluate((t) => { const el = document.getElementById("pg-" + t); return el && !el.hidden; }, t);
  await align("officer #" + t);
  if (!shown && t !== "perms" && t !== "ws") errors.push(`officer page: tab "${t}" did not open`);   // 👥 perms stays admin-only
}

await browser.close();
server.close();
if (errors.length) {
  console.error("❌ smoke test failed:\n" + errors.map((e) => " - " + e).join("\n"));
  if (process.env.GITHUB_ACTIONS) for (const e of errors.slice(0, 10)) console.log("::error::" + e.replace(/\r?\n/g, " ").slice(0, 400));   // shows up in the run's annotations
  process.exit(1);
}
console.log("✅ smoke test passed (site, calculator, officer tabs: " + TABS.join(" ") + ")");
