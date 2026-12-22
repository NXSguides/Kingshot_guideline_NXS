// 📅 Writes data/calendar.json: the home-page calendar (next 42 days) as data, for the NXS Weekly repo.
// Runs the real site code in a headless browser so the calendar is exactly what members see (game calendar corrections included).
// node scripts/export-calendar.mjs   (needs playwright; serves this repo on a local port)
import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const root = process.cwd(), types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css" };
const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s); }).listen(0);
const port = srv.address().port;
const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const p = await b.newPage();
await p.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());   // only this repo's files
await p.goto(`http://localhost:${port}/index.html`);
await p.waitForFunction(() => typeof window.nxsCalendarExport === "function", null, { timeout: 30000 });
await p.waitForTimeout(3000);   // game-events.json, event-times.json and the officer schedule load by fetch
const out = await p.evaluate(() => window.nxsCalendarExport(42));
await b.close(); srv.close();
if (!out || !out.events || out.events.length < 10) { console.error("calendar export looks empty:", out && out.events && out.events.length); process.exit(1); }
const file = path.join(root, "data/calendar.json"), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
if (old && JSON.stringify(old.events) === JSON.stringify(out.events) && old.from === out.from) { console.log("calendar unchanged"); process.exit(0); }
fs.writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
console.log("calendar.json:", out.events.length, "runs from", out.from);
