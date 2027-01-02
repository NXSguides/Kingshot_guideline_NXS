/* NXS AI assistant — Cloudflare Worker
   Paste this whole file into the Cloudflare Worker editor.
   Secrets (Settings → Variables and Secrets):
     GEMINI_API_KEY — from a SEPARATE Google AI Studio project
     DATA_KEY       — the officer data key from the Post tab (needed once officer data is encrypted)
     GOATCOUNTER_TOKEN — GoatCounter API token (Settings → API → "Read statistics"); for the officer Views tab
   VAPID_PRIVATE  — private half of the push-notification key (for the ⏰ timers)
   DISCORD_CLIENT_SECRET — Discord app (NXS Guidelines) → OAuth2 → Client Secret (officer login with Discord)
   OFFICER_PASSWORD — the current officer password (officers who log in with Discord don't need to type it)
   Binding (Settings → Bindings → KV namespace), optional but recommended: LIMITS
     — remembers how many questions each device / IP asked today. Without it the daily
       limits still work, but only roughly (they reset whenever Cloudflare restarts the Worker).
   Everyone:  answers from data/ai-context.txt (public guides + announcements).
   Officers:  also roster / watch data. "Officer" = proves the officer password (it opens data/data-key.json),
              checked here with a hash of the DATA_KEY secret. */

import { DurableObject } from "cloudflare:workers";

const VERSION = "2026-10-15k";
const GC_SITE = "https://incrediblesparrow.goatcounter.com";   // GoatCounter site; token = GOATCOUNTER_TOKEN secret
const SITE_ORIGIN = "https://nxsguides.github.io";
const SITE_BASE = SITE_ORIGIN + "/Kingshot_guideline_NXS/";
const REPO = "NXSguides/Kingshot_guideline_NXS";
// Same fallback idea as the translate script: if one model is busy or gone, try the next.
const MODELS = ["gemini-3.8-flash", "gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3-flash-preview"];

const LIMIT_PER_MIN = 6;          // per visitor IP (best-effort)
// Daily limits for non-officers (officers are not limited). Days reset at 00:00 UTC.
const DEVICE_PER_DAY = 15;        // per browser/device
const IP_PER_DAY = 40;            // per internet connection (a family or school Wi-Fi shares one)
const CACHE_MS = 10 * 60 * 1000;  // re-read site data every 10 minutes

const LANG_NAMES = { en: "English", zh: "Traditional Chinese (繁體中文)", ko: "Korean", de: "German", fr: "French",
  pt: "Brazilian Portuguese", es: "Spanish", tr: "Turkish", id: "Indonesian", ru: "Russian", th: "Thai", ar: "Arabic" };

const publicCache = {};   // lang -> { text, at }
let officerCache = { text: "", at: 0 };
const hits = new Map();      // ip -> [timestamps]

const cors = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
/* ⏰ ON-TIME JOBS (2026-12-09, Sherry): GitHub's own schedule runs our jobs hours late or not at all (the roster set to 4× a day ran 1–2×;
   "every 2 hours" ran about twice a day; the 00:17 game calendar ran at 10:58). So this Worker's 10-minute cron starts them on time
   through GitHub's "run workflow" call. It needs the secret GH_DISPATCH_TOKEN (a fine-grained token for this one repository with
   Actions: read and write) — without it nothing happens and the GitHub schedules stay the only trigger.
   [workflow file, UTC hours ("*" = every hour, "even" / "odd"), minute]. A job is started once per due time (kept in the DO as "gh-jobs"),
   also when a cron tick was missed, but never more than 3 hours late; a refused token is not retried until the next due time. */
const GH_JOBS = [["update-roster.yml", [2, 8, 14, 20], 10], ["game-events.yml", [0, 6, 12, 18], 20], ["scores.yml", "even", 30], ["kvk-live.yml", "odd", 30], ["scout-kingdom.yml", [20], 30], ["mp-history.yml", [20], 50], ["track-players.yml", [0, 6, 12, 18], 10], ["track-players.yml", [23], 50, { only: "ours" }]];   // 🔎 player tracking too (Sherry 2026-12-26: the run right after the daily reset is the one each event day is compared from; GitHub had not started it 2.5 hours after reset)
const ghDue = (hours, minute, now) => { for (let h = 0; h < 24; h++) { const d = new Date(now - h * 3600000); d.setUTCMinutes(minute, 0, 0); const H = d.getUTCHours();
  if (d.getTime() <= now && (hours === "*" || (hours === "even" ? H % 2 === 0 : hours === "odd" ? H % 2 === 1 : hours.includes(H)))) return d.getTime(); } return 0; };
async function ghJobs(env) {
  if (!env.GH_DISPATCH_TOKEN || !env.TIMERS) return;
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), now = Date.now();
  let last = null; try { last = await stub.kvGet("gh-jobs"); } catch (e) {} last = last && typeof last === "object" ? last : {};
  let changed = false;
  for (const [file, hours, minute, inputs] of GH_JOBS) { const due = ghDue(hours, minute, now), key = file + (inputs ? ":" + Object.values(inputs).join() : ""), late = inputs ? 8 * 60000 : 3 * 3600000;   // a job with inputs has its own memory; the 23:50 run is for the minutes before the reset, so it is not started late
    if (!due || (last[key] || 0) >= due || now - due > late) continue;
    let st = 0; try { const r = await fetch(`https://api.github.com/repos/NXSguides/Kingshot_guideline_NXS/actions/workflows/${file}/dispatches`, { method: "POST",
      headers: { Authorization: `Bearer ${env.GH_DISPATCH_TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "nxs-ai-worker", "Content-Type": "application/json" }, body: JSON.stringify({ ref: "main", ...(inputs ? { inputs } : {}) }) }); st = r.status; } catch (e) {}
    if (st) { last[key] = due; last["s:" + key] = st; changed = true; }   // started (204) or refused (401 / 403 / 404): either way not again for this due time; a network error tries again in 10 minutes
  }
  if (changed) { try { await stub.kvSet("gh-jobs", last); } catch (e) {} }
}
const isLimitErr = (e) => /exceeded allowed|free tier/i.test(String(e && e.message || e));
const json = (obj, status = 200) => Response.json(obj, { status, headers: cors });

export default {
  /* ⏱️ one timed job (Cloudflare cron, wrangler.jsonc): every 10 min read who holds each Outpost (GitHub's own 30-min schedule skipped runs
     for 12 h on 2026-12-07). The 🎯 blacklist is still looked up only when an officer presses ↻ Reload. */
  async scheduled(ev, env, ctx) { ctx.waitUntil(opLiveFetch(env).catch(() => {})); ctx.waitUntil(ghJobs(env).catch(() => {})); ctx.waitUntil(botRegister(env).catch(() => {})); ctx.waitUntil(kdRegister(env).catch(() => {})); ctx.waitUntil(kdCron(env).catch(() => {})); ctx.waitUntil(kaTick(env).catch(() => {})); ctx.waitUntil(pollTick(env).catch(() => {})); ctx.waitUntil(ksTick(env).catch(() => {})); ctx.waitUntil((async () => { if (env.KINGDOM_NAP_SHEET_URL && env.TIMERS) await kvSync(env, env.TIMERS.get(env.TIMERS.idFromName("all")), {}); })().catch(() => {})); ctx.waitUntil(evTick(env).catch(() => {})); if (env.TIMERS) ctx.waitUntil((async () => { await attRescue(env).catch(() => {}); const st = env.TIMERS.get(env.TIMERS.idFromName("all")); await st.attSnap(); await st.boardSnap(); })().catch(() => {})); },
  async fetch(req, env, ctx) {
    if (req.method === "POST" && env.LIMITS) { try { if (await env.LIMITS.get("rescue-lock")) return json({ error: "maintenance" }, 503); } catch (e) {} }   // 🛟 a few seconds while lost attendance lists are read back (attRescue)
    try { return await handle(req, env, ctx); }
    catch (e) {
      // Cloudflare's free-plan daily storage allowance is used up (resets 00:00 UTC): say so clearly, nothing is broken
      if (isLimitErr(e)) return json({ error: "db_limit", detail: [String(e && e.message || e)] }, 503);
      return json({ error: "worker", detail: [String(e && e.message || e)] }, 500);
    }
  },
};

async function handle(req, env, ctx) {
  {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const path = new URL(req.url).pathname;
    if (path === "/kdbot") return kdRoute(req, env, ctx);   // 🏛️ the kingdom bot (its own Discord application)
    if (path === "/discord") return botRoute(req, env, ctx);   // 🤖 Discord bot: commands and buttons sent by Discord (signed), GET = is it set up
    if (path === "/jobs-status") { let last = null; try { last = await env.TIMERS.get(env.TIMERS.idFromName("all")).kvGet("gh-jobs"); } catch (e) {} return json({ token: !!env.GH_DISPATCH_TOKEN, last: last || {} }); }   // ⏰ on-time jobs: is the token set, when each job was last started and GitHub's answer (204 = started) — no secret in it
    if (path === "/rescue-status") return json((env.LIMITS && await env.LIMITS.get("rescue-status", "json")) || {});   // 🛟 attRescue result: counts and list titles only
    if (path === "/outposts-live") {   // 🎮 who holds each Outpost (alliances only, same shape as data/outposts-live.json); no login: the repo file is public too
      const v = await env.LIMITS.get("op-live"); return new Response(v || "{}", { headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
    }
    if (path.startsWith("/auth/") || path === "/sync" || path === "/sync/forget" || path === "/board" || path === "/attend" || path === "/ssres" || path === "/plans" || path === "/rewards" || path === "/perms" || path === "/directed" || path === "/secret" || path === "/ws" || path === "/kvkadm" || path === "/cases" || path === "/polls" || path === "/rtbook" || path === "/obs") return authRoute(req, env, path, ctx);   // 🔑 officer login with Discord
    if (path === "/push/save" || path === "/push/test") {
      if (req.method !== "POST" || req.headers.get("Origin") !== SITE_ORIGIN) return json({ error: "forbidden" }, 403);
      return pushRoute(req, env, path);
    }
    if (path === "/secret/get") {   // 🔒 a link-only announcement, for whoever holds its link (no login)
      if (req.method !== "POST" || req.headers.get("Origin") !== SITE_ORIGIN) return json({ error: "forbidden" }, 403);
      let b; try { b = await req.json(); } catch (e) { return json({ error: "bad request" }, 400); }
      return secretGet(env, b);
    }
    if (path === "/secret/live") {   // ⚔️ the battle announcements that are open to everyone until their event ends (no login, no link)
      if (req.method !== "POST" || req.headers.get("Origin") !== SITE_ORIGIN) return json({ error: "forbidden" }, 403);
      return secretLive(env);
    }
    if (path === "/colsub") {   // 🐦 a paper sent in from the column box (no login): kept for Sparrow's workspace only
      if (req.method !== "POST" || req.headers.get("Origin") !== SITE_ORIGIN) return json({ error: "forbidden" }, 403);
      let b; try { b = await req.json(); } catch (e) { return json({ error: "bad request" }, 400); }
      return colSubRoute(req, env, b);
    }
    if (path === "/kvk" || path.startsWith("/kvk/")) return kvkPublic(req, env, path);   // 🗓️ public KvK sign-up page (no login, no link to the site)
    if (path === "/hive") {   // 📍 public "Where's my spot?" page: the moving plan's spots with today's roster names (no login)
      if (req.method !== "POST" || req.headers.get("Origin") !== SITE_ORIGIN) return json({ error: "forbidden" }, 403);
      return hiveRoute(env);
    }
    const isCheck = req.method === "GET" && new URL(req.url).pathname === "/check";
    if (!isCheck && req.method !== "POST") return json({ error: "POST only — open /check to test the setup" }, 405);
    if (!isCheck && req.headers.get("Origin") !== SITE_ORIGIN) return json({ error: "forbidden" }, 403);

    const ip = req.headers.get("CF-Connecting-IP") || "?";
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
    if (recent.length >= LIMIT_PER_MIN) return json({ error: "slow_down" }, 429);
    recent.push(now); hits.set(ip, recent);
    if (isCheck) return check(req, env);

    let body;
    try { body = await req.json(); } catch (e) { return json({ error: "bad request" }, 400); }
    if (body.stats) return stats(body, env);                 // officer page → Views tab
    if (body.blacklist) return blacklistRoute(req, env, body);   // officer page → 🎯 Blacklist tab
    if (body.positions) return positionsRoute(req, env, body);   // officer page → 🚚 Move / 🐝 Hive: everyone's castle X:Y right now
    if (body.sspull) return ssPullRoute(req, env, body);   // officer page → ⚔️ Battle → 🗡️ Swordland: the opposing alliance, fetched on the spot
    const question = String(body.question || "").trim().slice(0, 600);
    if (!question) return json({ error: "empty" }, 400);
    const siteLang = LANG_NAMES[body.lang] ? body.lang : "en";
    const lang = detectLang(question, siteLang);   // language of the question decides the answer language
    const history = (Array.isArray(body.history) ? body.history : []).slice(-6)
      .filter((m) => m && (m.role === "user" || m.role === "model") && typeof m.text === "string")
      .map((m) => ({ role: m.role, parts: [{ text: m.text.slice(0, 1500) }] }));

    const acc = await officerAccess(req, env, body);   // 🔒 Discord login + the 👥 table (which tabs this officer may open)
    const officer = !!acc;

    // daily limit (checked now, counted only when an answer is actually given)
    let quota = null;
    if (!officer) {
      quota = await dailyCheck(env, body.deviceId, ip);
      if (!quota.ok) return json({ error: "daily_limit", limit: DEVICE_PER_DAY }, 429);
    }

    let context, terms = "";
    try {
      context = await getPublic(lang);
      // put the term list first, where the model pays most attention
      const at = context.indexOf("### GAME TERMS");
      if (at >= 0) { terms = context.slice(context.indexOf("\n", at) + 1).trim(); context = context.slice(0, at).trim(); }
      if (officer) {
        context += "\n\n" + helpFor(acc.tabs);
        try { const od = officerDataFor(await getOfficer(env), acc.tabs, acc.side); if (od) context += "\n\n" + od; }
        catch (e) { context += "\n\n(OFFICER DATA is unavailable right now: " + e.message + ")"; }
        if (acc.tabs.has("events")) {
          try { context += "\n\n" + await getEvents(env); }
          catch (e) { context += "\n\n(EVENTS DATA is unavailable right now: " + e.message + ")"; }
        }
      }
    } catch (e) { return json({ error: "site_unreachable" }, 502); }

    const system = [
      "You are the helper for the NXS alliance's Kingshot guide website (alliance NXS / NEXUS, kingdom #2189).",
      "Use ONLY the SITE CONTENT below. If the answer isn't there, say so briefly and point to the closest page.",
      `Reply in ${LANG_NAMES[lang]} (the language of the question).`,
      "GAME TERMS: always use the official in-game names exactly as written in the TERM LIST and the SITE CONTENT " +
        "(e.g. hero, event, building, item and buff names). Never leave a game term in English when the list has a translation, " +
        "and never invent your own translation of a game term.",
      "ANSWER FORMAT: first give the actual answer directly (the specific heroes, numbers, times, steps, names) " +
        "in a few short lines or a short list — do NOT just tell the user to read a page. " +
        "Then add one last line starting with 📖 that links the 1–2 pages where the answer actually comes from. " +
        "Only link a page whose content really covers the question; if none does, leave the 📖 line out.",
      "Link guides as [Guide name](#guide-id), using the id after 'GUIDE #'. " +
        "The guide #install-app is ONLY about adding the site to a phone's home screen — never link it for anything else.",
      "Never translate or change member names.",
      officer
        ? "This user is a verified OFFICER (" + acc.role + "). Tabs this officer may open: " + [...acc.tabs].map((t) => AI_TAB_NAMES[t] || t).join(", ") + ". " +
          "Answer from the OFFICER PAGES — HOW TO USE section (use the button names as written there), the OFFICER DATA and the EVENTS DATA below — they only contain what this officer may see. " +
          "If asked about another officer tab, its data, or something not in those sections that sounds internal (members' notes, other officers' settings, who has which permission), " +
          "reply only with one short sentence meaning \"You don't have access to that tab — an admin can give it on the 👥 Officers tab.\" in the reply language; do not describe what is there. " +
          "When giving an in-game guide from EVENTS DATA, copy its text exactly (it is pasted into the game) and keep separate messages separate. " +
          "Officer pages you may link: " + [...acc.tabs].filter((t) => AI_TAB_LINKS[t]).map((t) => AI_TAB_LINKS[t]).join(", ") + ". " +
          "For questions about officer pages, members or the roster, the 📖 line links the matching officer page above, not a guide."
        : "This user has no special access. If asked about member stats, rosters, power rankings, who joined/left/renamed, other alliances, " +
          "hidden or admin pages, or anything else not in the SITE CONTENT that sounds internal, reply only with one short sentence meaning " +
          "\"You don't have permission to view this. Please unlock first.\" in the reply language — do not explain what exists, what unlocking is or how to do it.",
      lang === "en" ? "" :
        `Some sections below (officer handbook, officer data) are written in English: when you use anything from them, ` +
        `translate every game term with the TERM LIST — event, hero, building, item and buff names must never stay in English. ` +
        `Member names are the only exception (never translate them).`,
      terms ? "\n===== TERM LIST (English = official " + LANG_NAMES[lang] + " name; always use the right-hand name) =====\n" + terms : "",
      "\n===== SITE CONTENT =====\n" + context,
    ].join("\n");

    if (!env.GEMINI_API_KEY) return json({ error: "setup", detail: ["GEMINI_API_KEY secret is missing"] }, 500);
    const contents = [...history, { role: "user", parts: [{ text: question }] }];
    const fails = [];
    const wantStream = body.stream === 1;   // newer site code reads the answer as it is written
    for (const model of MODELS) {
      const res = wantStream ? await geminiStream(env, model, system, contents) : await gemini(env, model, system, contents);
      if (res.answer) {
        const left = quota ? await quota.count() : null;
        return json({ answer: res.answer, officer, left, token: acc ? acc.token : undefined });
      }
      if (res.stream) {
        // first text already arrived → send the rest as it comes: one JSON object per line
        // {"meta":{officer,left}} first, then {"t":"…"} pieces, then {"done":1}
        const left = quota ? await quota.count() : null;
        const enc = new TextEncoder();
        const { readable, writable } = new TransformStream();
        const w = writable.getWriter();
        (async () => {
          try {
            await w.write(enc.encode(JSON.stringify({ meta: { officer, left, token: acc ? acc.token : undefined } }) + "\n"));
            await w.write(enc.encode(JSON.stringify({ t: res.first }) + "\n"));
            for await (const piece of res.stream) if (piece) await w.write(enc.encode(JSON.stringify({ t: piece }) + "\n"));
            await w.write(enc.encode(JSON.stringify({ done: 1 }) + "\n"));
          } catch (e) {
            try { await w.write(enc.encode(JSON.stringify({ error: String(e && e.message || e) }) + "\n")); } catch (x) {}
          }
          try { await w.close(); } catch (e) {}
        })();
        return new Response(readable, { headers: { ...cors, "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
      }
      fails.push(`${model}: ${res.error}`);
      // 429 = free quota used up for this model, 404 = model retired, 503 = busy → try next
    }
    const allQuota = fails.every((f) => f.includes("429"));
    return json({ error: allQuota ? "quota" : "gemini", detail: fails }, 503);
  }
}

/* One Gemini call. Thinking is kept low: on "thinking" models it uses the same token budget as
   the answer, and a too-small budget gives an empty answer. */
async function gemini(env, model, system, contents, extra = {}) {
  const thinking = model.startsWith("gemini-2.5") ? { thinkingBudget: 0 } : { thinkingLevel: "low" };
  for (const withThinking of [true, false]) {
    let r;
    try {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "x-goog-api-key": env.GEMINI_API_KEY, "content-type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents,
          generationConfig: { maxOutputTokens: 4096, temperature: 0.3, ...extra, ...(withThinking ? { thinkingConfig: thinking } : {}) },
        }),
      });
    } catch (e) { return { error: "network " + e.message }; }
    const data = await r.json().catch(() => ({}));
    if (r.ok) {
      const c = data.candidates?.[0];
      const answer = (c?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("").trim();
      return answer ? { answer } : { error: `empty answer (${c?.finishReason || data.promptFeedback?.blockReason || "?"})` };
    }
    const msg = `HTTP ${r.status} ${data.error?.status || ""} ${String(data.error?.message || "").slice(0, 140)}`.trim();
    // 400 because this model doesn't accept the thinking setting → retry once without it
    if (r.status === 400 && withThinking && /thinking/i.test(msg)) continue;
    return { error: msg };
  }
  return { error: "failed" };
}

/* Same call, but streamed: resolves as soon as the first piece of text arrives, with an async
   iterator for the rest — so the reader sees the answer being written instead of waiting for all of it. */
async function geminiStream(env, model, system, contents) {
  const thinking = model.startsWith("gemini-2.5") ? { thinkingBudget: 0 } : { thinkingLevel: "low" };
  for (const withThinking of [true, false]) {
    let r;
    try {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
        method: "POST",
        headers: { "x-goog-api-key": env.GEMINI_API_KEY, "content-type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents,
          generationConfig: { maxOutputTokens: 4096, temperature: 0.3, ...(withThinking ? { thinkingConfig: thinking } : {}) },
        }),
      });
    } catch (e) { return { error: "network " + e.message }; }
    if (!r.ok) {
      const data = await r.json().catch(() => ({}));
      const msg = `HTTP ${r.status} ${data.error?.status || ""} ${String(data.error?.message || "").slice(0, 140)}`.trim();
      if (r.status === 400 && withThinking && /thinking/i.test(msg)) continue;
      return { error: msg };
    }
    // SSE: lines "data: {...}" separated by blank lines
    const reader = r.body.getReader(), dec = new TextDecoder();
    let buf = "", finish = "";
    async function* pieces() {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let at;
        while ((at = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, at).trim(); buf = buf.slice(at + 1);
          if (!line.startsWith("data:")) continue;
          let j; try { j = JSON.parse(line.slice(5)); } catch (e) { continue; }
          const c = j.candidates?.[0];
          if (c?.finishReason) finish = c.finishReason;
          const text = (c?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
          if (text) yield text;
        }
      }
    }
    const it = pieces();
    let first = "";
    for (;;) {                       // wait for the first real text; an empty stream = try the next model
      const { value, done } = await it.next();
      if (done) return { error: `empty answer (${finish || "?"})` };
      if (value.trim()) { first = value; break; }
    }
    return { stream: it, first };
  }
  return { error: "failed" };
}

/* Open https://<your-worker>.workers.dev/check in a browser to test the setup (no secrets are shown). */
async function check(req, env) {
  const out = { worker: "ok", version: VERSION, colo: req.cf?.colo || "?", country: req.cf?.country || "?",
    GEMINI_API_KEY: env.GEMINI_API_KEY ? "set" : "MISSING", DATA_KEY: env.DATA_KEY ? "set" : "not set", MIGHTPULSE_API_KEY: env.MIGHTPULSE_API_KEY ? "set" : "not set (🎯 blacklist every 15 min off)",
    VAPID_PRIVATE: env.VAPID_PRIVATE ? "set" : "MISSING (timer notifications off)", TIMERS: env.TIMERS ? "ok" : "MISSING" };
  // where the Worker actually runs (with placement this should be a US data center, not HKG)
  try { const tr = await (await fetch("https://www.cloudflare.com/cdn-cgi/trace")).text(); out.runs_in = (tr.match(/colo=(\w+)/) || [])[1] || "?"; }
  catch (e) { out.runs_in = "?"; }
  try { out.ai_context = (await getPublic("zh")).length + " characters (zh)"; }
  catch (e) { out.ai_context = "ERROR " + e.message; }
  if (env.DATA_KEY) {
    try { const r = await openData(JSON.parse(await getText("data/ai-officer.json")), env); out.officer_data = `ok (built ${String(r.built).slice(0, 16)}, ${r.text.length} characters)`; }
    catch (e) { out.officer_data = "ERROR " + e.message; }
  }
  if (env.LIMITS) { try { out.session_key = (await env.LIMITS.get("session-key")) ? "set (logins survive secret changes)" : "made on first login"; } catch (e) { out.session_key = "ERROR " + e.message; } }
  if (env.TIMERS) {   // how big the stored data is (reads only) — a table that keeps growing points at what eats the daily write allowance
    try { out.db = await env.TIMERS.get(env.TIMERS.idFromName("all")).counts(); }
    catch (e) { out.db = "ERROR " + e.message; }
  }
  out.models = {};
  if (env.GEMINI_API_KEY) {
    for (const m of MODELS) {
      const r = await gemini(env, m, "Reply with the single word OK.", [{ role: "user", parts: [{ text: "test" }] }]);
      out.models[m] = r.answer ? "OK" : r.error;
      if (r.answer) break;   // one working model is enough
    }
  }
  return Response.json(out, { headers: { "content-type": "application/json; charset=utf-8" } });
}

/* ---------- Officer handbook: how to use the hidden officer pages (sent to verified officers only) ----------
   Edit freely — plain text. Add your alliance's own rules at the end.
   🔒 Follows the 👥 table: a line "@tab" makes the lines after it (until the next blank line) belong to that tab;
   "[tab] " at the start of a line does it for one line. Officers only get the parts of tabs they may open.
   Untagged lines are for every officer. New feature? Update this AND js/sparrow.js (scripts/check-help.js checks). */
const OFFICER_HELP = `
### OFFICER PAGES — HOW TO USE (officers only)
GETTING IN
- Officers log in with Discord. Only people added on the 👥 Officers tab (by an admin, with their Discord ID) can get in. On the main site, tap the title "NXS Guidelines" 5 times quickly (within 2 seconds), or tap the 📋 button at the top right (shown once this browser has logged in) → log in with Discord. The old officer password alone no longer opens the officer pages.
- Each tab can be ✏️ Edit, 👁️ View or hidden per officer (👥 Officers tab, admins only). A new officer starts with 📅 Events, 💬 Board and 🗺️ Map as view-only. If a tab is missing, ask an admin (Sherry) to give it.
- All officer tabs are one page now (officer-x7k2p9.html); switching tabs is instant and you log in once. The tabs, in order (renamed and reordered 2026-11-05): 📅 Events (活動排程), 💬 Board (留言板), 📢 Post (發布公告), 📊 Roster (名冊; was Ranking / 成員排序 — the #ranking link still works), 📋 Attendance (出席), 🗺️ Map (王國地圖), 🐝 Hive (蜂巢; was 🚚 Move / 搬家 — the alliance move and member positions, admins unless given; #move link), 🔬 Research (研究報告), 🧾 Battle data (作戰資料; was ⚖️ Compare / 比一比 — raw numbers only: kingdom boards, 🎯 KvK intel, 🗡️ Swordland opponent, 🔭 Scout; #attack link), 🧳 Transfer (移民名單; Kingdom Transfer list, since 2026-11-08, admins unless given; #tr link), 🕵️ Watchlist (觀察名單; was Watch), 🎯 Blacklist (黑名單), 📈 Views (網站瀏覽), 👥 Officers (幹部, admins only). Old names in older notes below mean the same tabs. Each officer only sees the tabs the 👥 table gives them. 🔬 Research (研究報告, since 2026-11-04) is one main tab holding our reports as small sub-tabs in three groups: own growth — 💎 Investment, 🧭 Growth / Attack vs Defense, 🎓 Masters (since 2026-11-12), 🦸 Heroes, 🧳 Migrant Score; events — 🐻 Bear Hunt report, 🐻 Bear analysis, 🪓 Viking report; battle rules — ⚔️ Rally & Garrison (own group since 2026-11-08), 🦣 Terror rallies (since 2026-11-11), 🩹 Battle losses (since 2026-11-12), 📺 Guide notes (since 2026-11-12, outside guide videos). Every report is written for the reader (since 2026-11-11): it opens with one card — 💡 Suggestions (advice, NOT rules everyone must follow), plus 🔎 What we saw only for findings the page doesn't show further down — then the results; how it was worked out (formulas, tests, sources) is folded at the bottom under 🔢 How we worked it out. Tapping 🔬 Research opens 💎 Investment first — ONE 👥 permission "🔬 Research" opens all of them (since 2026-11-04, Sherry); each keeps its own link (#growth, #hr, #bh, #bearplan, #vv, #rg, #tb, #ms, #iv).
[views] - 📈 Views (中文: 網站瀏覽): site statistics — visitors per day, which guides and languages people open, countries, where they came from, devices; 7 / 30 / 90 days. Counting is GoatCounter, anonymous (no cookies, names or IPs). NOT counted: any browser where an officer has logged in to the officer page (officers test the site all day), and the officer page itself. So "this browser: not counted" on the Views tab is normal for every officer. If it says the token is not set: Cloudflare Worker → Settings → Variables and Secrets → add GOATCOUNTER_TOKEN (GoatCounter → Settings → API → new token with "Read statistics").
[map] - 📣 TEXT FOR THE GAME CHAT (2026-11-25, Sherry): (2026-11-26: the time is picked with five buttons, 03:00 / 09:00 / 13:00 / 14:00 / 17:00 UTC — the battle hours the game offers, per Sherry; the battle day is always the Friday of the phase week. Next to each hour is the countdown until it, because the game shows only a countdown; tap to pick, tap again to clear; "Other" takes any other time. The same picker is also in the panel of the Sanctuary / Fortress itself — tap it on the map, mark it 🎯 Target, and "📣 Battle time this phase" appears under the note; both boxes are one value.) in 📋 the plan, under the 🎯 Targets list of Sanctuaries and Fortresses, there is one time box per target. Type each target's battle time (UTC) and the box below shows one line per target, earliest first, always in English: the time, the short name (S12 = Sanctuary 12, F2 = Fortress 2), and in brackets the distance from our HQ in km as the game counts it (1 tile = 1 km; always from the Plains HQ of the alliance being looked at — NXS from the NXS Plains HQ, nxs from the nxs Plains HQ; the Badland HQ is never used for distances, here or anywhere else on the map) — e.g. "14:00 UTC F2 (35 km, march 1-2 min)". The march time is an estimated range in whole minutes (measured by Sherry 2026-11-25 on two accounts): 5.07 seconds × km to the power 0.854, divided by (1 + March Speed bonus) — a curve, so short marches take longer per km, and bonuses add up (alliance tech 5% + Outposts + island…). It fits six marches from 49 to 401 km within 3% (gathering, a solo beast march, an alliance building, where a rally 集結 and a solo attack take the same time); it has not been measured on a Sanctuary or Fortress itself yet. Slow end of the range: only the bonus every member has — alliance tech +5% and the Frontier Lodges marked ✅ Ours on the map (+15% for a Lv.3 one) — plus 3%. Fast end: a member with 5 points more of their own. It is measured from our HQ, not from each member's city. Beast rallies are faster and do not follow this; beast-march hero skills (Diana, Fahd) add to the bonus. Copy puts the text on the clipboard to paste in the game. A target without a time is listed without one. The times are for this phase's battle day (the Friday of the phase week, shown above the boxes): kept on that device, not saved in the plan, and cleared when the next phase starts. Anyone who can open the tab can use the text.
[map] - ⏰ TARGET TIMES BECOME REMINDERS (2026-11-25, Sherry): for an officer with ✏️ on 📅 Events, the times typed in those boxes become ⏱️ Timed admin reminders by themselves a few seconds after the last change — event Sanctuary Battle, label S12 / F2, sent 10 minutes before to everyone whose 🔔 covers Sanctuary Battle; nothing has to be typed again on 📅 Events. The line under the Copy button says they were saved (or that saving failed — then add them by hand on 📅 Events → ⏱️). Changing or clearing a time changes or removes its reminder; reminders typed by hand on 📅 Events are not touched. An officer without ✏️ on Events gets the text but no reminders.
[map] - 🧭 FROM ONE TARGET TO THE NEXT (2026-11-25, Sherry): under that line, once two or more targets have times, each consecutive pair in time order gets a line: the distance and estimated march time from the earlier target to the later one, the same from our HQ, and which is closer ("staying there is closer" / "from home is closer" / "about the same" within 5 km) — to decide, after teleporting next to one Sanctuary, whether to go on from there or teleport home first. On the page only, not in the text for the game.
[map] - 🏛️ NEW SEASON = CLEAN SLATE (2026-11-25, Sherry): the 🎯 Target / ✅ Ours marks on Sanctuaries and Fortresses belong to one Sanctuary Battle season (8 phases = 8 weeks; Season 3 Phase 1 began 2026-09-26, so Season 4 began 2026-11-21). When a new season starts, every Sanctuary and Fortress shows no mark again — on the map, in the 📋 Outpost plan's "Fortresses & Sanctuaries" part and in "🎁 What we'd get" — for NXS and for nxs, each on its own. Officers mark this season's targets again; the first new mark throws the old season's marks away for good. Inside a season nothing changes: a ✅ Ours from an earlier phase still shows as 🎯 Target. Outposts, their timers, the ⭐ priorities and the typed rewards are not touched.
[map] - 🗺️ Map (中文: 王國地圖): kingdom map, Outpost buffs and the shared Outpost plan — see the 🗺️ MAP section below.
- ‹ BACK + 🏠 HOME (2026-12-15, a member's feedback): the top bar has "‹ 🏠 Home ›": 🏠 Home goes to the main site (no arrow); ‹ = back one tab, › = forward one tab on the officer page (greyed out when there is no tab to go to; useful in the home-screen app, which has no back button).
- Language: officer pages are in English, 中文 and 한국어 — Português and العربية exist but are put away since 2026-12-03 and only stay in the list for someone already using one (the language button on any tab switches all tabs together).
- When answering in Chinese, call the tabs by their 中文 names above (they are what officers see on screen).
[events] - Events tab → "⏰ Our event times (UTC)" (中文: 我們的活動時間): officers set the times we pick for Bear Hunt, Swordland, Tri-Alliance Clash, Viking Vengeance and Cesares Fury (e.g. 13:00, 22:00; Cesares Fury 22:35) and press Save. Used by the home page "Today & this week" card and everyone's ⏰ Game reminders. The same card has "Next Bear day (UTC)" (中文: 下一個熊日): if the game moves Bear Hunt to another day, set the new date there and Save — the home page, the officer calendar and to-dos, and everyone's ⏰ reminders all follow (Bear Hunt then repeats every 2 days from that date). Bear Hunt times changed? Change them in the same card.
[events] - Events tab also lists Sanctuary Battle (中文: 遺跡爭奪): every week Tue 00:00 – Fri 24:00 UTC (sign-up first, R4+ picks 3 time slots, the contest happens at the slot most alliances voted; 1 Sanctuary + 1 Fortress per week, last week's Sanctuaries are signed up automatically). Its in-game guides: the rally call (exactly 70,080 troops: 35,040 Inf / 14,016 Cav / 21,024 Arc, rally from home, no solo attacks) and the defence swap after a capture (Saul/Gordon 60:20:20 = 42,048/14,016/14,016; send defence right after the rally departs, wait 20 s, don't speed up).
- Member data updates automatically every day at 20:10 UTC. If a page says "No data yet": GitHub → Actions → "Update Roster (MightPulse)" → Run workflow, then reload.

@ranking
📊 RANKING (roster-x7k2p9.html) — pick event participants and split them into groups
① Weights: Total Power vs Mystic Trial; the two always add up to 100%.
② Participants & ranking (② 勾選參戰的人和排名; the separate "③ Ranking" card was merged into it on 2026-10-30, so the old ④ / ⑤ are now ③ / ④): tick names, use Select all / Clear, or "Paste a sign-up list" (one name per line or comma-separated; decorations like ♛ and the Nexus tag can be left out; case doesn't matter). "(?)" means several players match — tick that one by hand. Names not found are listed.
EVERYONE TICKED IS RANKED AND PLACED (Sherry, 2026-12-13: we no longer ask who will come, so the ⏳ / ✅ / ❌ reply buttons, the 🟡 safe players and the count line were removed from 📊 Roster; someone who can't come is simply unticked or marked sub). In ② the # column is each ticked starter's place in the ranking; "Sort by ranking" (依排名排序, on by default, next to "Only ticked") lists the ticked people in that order, everyone else after them; tapping a column header sorts by that column instead. Score (Weights mode, shown as its own column) = each stat scaled so the best ticked player = 100, combined by the weights; players with no Mystic Trial value count as 0 (marked ?). "Use only the top N" (只取前幾名): ③ groups and ④ battle table take only the first N; rows past it fade. "📋 Copy list" (複製名單): choose who (the ranking or the top N), which columns (place, name, ID, rank, Town Center, power, Mystic Trial, Squad Power, Migrant Score, score, sub — the Squad Power column, in the roster table and in the copy, shows only while the plan's event is Swordland Showdown: it is our own estimate for that event; other tables such as 🔭 Scout and 🧳 Transfer show only what MightPulse gives) and the format: text (one person per line), a table to paste into Google Sheets / Excel (tab-separated), or a lined-up Discord table (code block); preview before copying, choices remembered on the device.
③ Event groups: pick an event (e.g. Swordland Showdown: 4 Attackers, 6 Defenders, everyone else Joiners; 🔱 Tri-Alliance Clash / 三盟爭霸: the alliance's TAC plan (Armada, 2026-10-31 v2) — Teams follow Milk's rank table (2026-11-01, only confirmed people): Team 1 – Attack #1, 3, 6, 8, 11; Team 2 – Enemy Territory Hold #2, 4, 7, 9, 12, 14; Team 3 – Home Defence #5, 10, 13, 15, 16; Team 4 – Support = everyone else (her table had #6 in both 1 and 3; A is used). Two layouts, picked next to the 🔱 TAC plan draft button (saved with the plan): Layout 1 (Legion 1, more advanced, with its own route map): A attacks the alliance to the right over Bridge 27: 28 → 30 → 29 → 26 → 23 and occupies their hubs; B goes over Bridge 18: 19 → 13 → 9 → 21 and HOLDS; C splits its strongest players over 19, 28, 30, 31 and guards all internal Transit hubs (19, 28, 30, 31, 27, 18); D supports C on 31, 27; Stage 2: A captures the central buildings, B takes the enemy Garrison, C / D home Garrison 24. Layout 2 (Legion 2) = the plan described next. "Copy result" lists each member with their power like "1. HADES: 109,468,236", and ④ the battle table follows the event (see ④); keep a separate 🔄 shared plan such as "Legion 2 – Tri" so its ticks stay apart from Swordland). Group sizes can be changed and are remembered. Groups follow the ranking. "Copy result" copies the groups for chat.
🎯 Event (活動) in the plan card, under the plan picker: pick ⚔️ Swordland Showdown or 🔱 Tri-Alliance Clash once per plan — it is saved with the plan (everyone sees it), ③ groups open on that event by themselves and ④ switches to its table; tapping the other event (here, in ③ or in ④) switches the plan, asking first when its table is filled. ④ Battle table follows the event (2026-10-31): "Table for: ⚔️ Swordland Showdown / 🔱 Tri-Alliance Clash" at its top. A new empty table waits until an event is picked (here or in ③) and then takes that event's stages, buildings, columns, reminders and draft buttons; a filled table of another event only shows a note with "Switch to … (new empty table)" (asks first; ↩️ Undo brings the old one back). 📊 Excel of the 🔱 Tri-Alliance Clash table (2026-12-25, Sherry) is the same sheet as on the page and in 🖼️ the picture: a dark title bar with the plan name, a blue header, one row per stage and one column per team (light-blue stage column; each cell = the building in bold, the Team line, the Task), then 📌 Important reminders; the Swordland Excel keeps its list of buildings per phase. 📥 Read Excel back (讀回 Excel, next to 📊 Download Excel, only on the 🔱 table and only for someone who may edit the plan; Sherry 2026-12-25): pick that Excel file after changing details in it and the table is replaced by what the file says (asks first; ↩️ Undo brings the old table back). The layout must stay: the title row, the header row, one row per stage, the same team columns. In a cell the bold first line is the building (and " · " label), a line starting with "Team:" is the names separated by commas, the rest is the task; an empty line between two blocks makes two buildings in that cell. A name that was already in the table stays the same person, a new name is matched to the roster only when it is written exactly as the table shows it, and otherwise stays as plain text. Stage names and 📌 Important reminders are read back too; colours and links of the rows that were there are kept. A file that is not this sheet is refused with a message. The Swordland Excel cannot be read back. Tables saved before are Swordland tables. 🔱 table: stages "Stage 0 — Preparations 0:00–3:00, Stage 1 — Seize & Conquer 3:00–20:00, Stage 2 — Garrisons open 20:00–40:00, Stage 3 — Temple of Tides 40:00–60:00", columns Team / Task (no leaders in TAC — Lead and Back-up hidden), the suggested-role list shows Teams 1–4, and "🔱 TAC plan draft (all 4 stages)" fills it from the alliance's TAC plan v2 with ③'s Teams 1–4: one row per team per stage (no leaders); each team's players are listed only once, in the top stage (Stage 0) — the same people play all game, so the stages below show only the task (Sherry, 2026-11-01). Stage 0: A route counter-clockwise 19 → 21 → 24 → 29, B counter-clockwise, R4s set map labels; C clockwise 19, 28, 30; D internal hubs & buildings 31, 27. Stage 1: A 19 → 21, push towards the counter-clockwise alliance (their Garrison is closer), back at 21 before the Garrison stage; B follows A, secures captures, extra marches on weaker enemy buildings, prevents recaptures; C captures 19, 28, 30, secures Transit Hubs 19, 28, 30, 31, 27, 18, blocks river crossings, crosses over at 19, 28, 30 if no threats; D captures 31, 27 and the remaining internal buildings. Stage 2: A captures enemy Garrison 24, hands it to B, pushes toward 29; B takes over the enemy Garrison and key hubs; C captures and defends home Garrison 24 and the boundary hubs; D reinforces home Garrison 24, supports C. Stage 3 Temple of Tides: D ① enters first, B ② second, A ③ last (A's members weakest first, the strongest last); C stays behind to defend our territory and Garrison 24. Everything stays editable like the Swordland table (move people, rename, notes, image / text / game chat / Excel). Then: set stages, targets and columns (comma-separated). "Fill a first draft from the ranking" uses the Attackers/Defenders numbers from ③. Tap a name, then tap a box (drag on a computer); × removes. "+ text" adds free text (e.g. "Stays behind"). "Short names" drops decorations. Output: 🖼️ Make image (phone: press and hold the picture to save), 📋 Copy text, or 📢 Use in a new announcement. The table is saved on this device only.
💾 Save now (立即儲存, plan card next to the plan picker; Sherry 2026-11-01): writes exactly what is on the screen (ticks, subs, ✅ replies, weights, group sizes and the whole ④ battle table) to the shared plan, over what was saved. Changes also save by themselves (⏳ Saving… → ✅ Saved); use it to be sure. Only officers who may edit the plan see it.
🔗 Keep together (排在一起, in ④ above the draft buttons, under 🔥 Tanks; Sherry 2026-11-01): make lists of people who should be in the same group. When a draft is made (⚔️ Swordland rules draft, 🔱 TAC plan draft) and in ③ 🔱 teams, everyone in a list goes to the group of the best-ranked one among them (Swordland: same building in each phase; 🔱: same team), swapping with the person of the closest rank there in the same role, so group sizes stay the same. Rally leaders (⚔️ Attackers) keep their own building. Subs and unticked people are ignored. Saved with the plan.
🔥 Tanks (坦克, Swordland only, in ④ above 🔗 Keep together and the draft buttons — chosen first; Armada 2026-12-12): pick the Tanks by hand. Since 2026-12-13 (Armada) they STAY in the ranking (② shows 🔥 next to their number) and keep their job in the table and the drafts: Tank is an EXTRA job on top of their building — one group that teleports around the map and burns enemy buildings together. The text under their names (what they need to know) is empty by default and filled in by the officer (Armada 2026-12-13); no Tanks column in the table. They appear in 🖼️ the picture, 📋 text, 🎮 game chat messages, 📊 Excel and the announcement table. Adding someone as a Tank does not take them off their building.
🔭 Scout & Coordinator (偵察兼協調) (Swordland only, in ④ right under 🔥 Tanks; Sherry 2026-12-24): pick the people by hand. Same as Tanks: an EXTRA job — they keep their place in the ranking (② shows 🔭 next to their name) and their building in the table. The text under their names (what they do) is empty until the officer writes it. They appear in 🖼️ the picture, 📋 text, 🎮 game chat messages, 📊 Excel and the announcement table, under the Tanks. There is no Mercenary Officer job (taken out 2026-12-26, Sherry: nobody operates it, it comes with holding the building); an older plan or announcement that had one no longer shows it.
🧩 Sort a long note into the table (把長筆記分到表格裡, in ④ above 📌 Important reminders; Sherry 2026-12-13): paste a whole note and press Sort. Keyword rules, no AI, sentence by sentence: a building name (Stables, Bell, Sanctum (+ near enemy / near home), Shrine, Merc / Camp, Hall / Reformation, Abbey / abby) → that building's Note; a person in the table → the Note of every row they are in; "phase 1" / "phase 2" / "stay behind" keeps it to that phase (or, alone, every row of that phase); a building or person in the first three words is the subject and decides alone; a person who is in 3 or more rows goes to 👤 Special roles instead of every row; a sentence that names only a phase goes to that phase's 📝 Phase note (a box under each phase title in ④, shown under the phase title in the picture, texts, Excel and announcement); a sentence with only he / his / they follows the one before; the rest goes to 📌 reminders. One sentence can go to several places. The result is shown first: remove a place with ×, add one with "+ place", then "Put into the table" adds the sentences to the Notes / reminders (nothing is overwritten).
👤 Special roles (特殊任務, in ④ under 🧩; Sherry 2026-12-13): for someone who is in (nearly) every building, e.g. a defender who runs to every incoming rally — a name and what they do, written once instead of in every row's Note. "+ add a person", 🗑 removes. Shown under the tables in 🖼️ the picture, 📋 text, 🎮 game messages, 📊 Excel and the announcement (translated like the other notes).

@post
📢 POST (post-k4m8q2.html) — announcements in all 12 languages
- Write: your name, the language you write in (write in your own language), title, message. **text** = bold; links work; "Add picture" inserts at the cursor. Optional "Button to a guide". Check Preview, then 📢 Publish. The translated announcement appears on the site in about 2–3 minutes.
- List: newest first. Delete removes it in all languages.
- Edit → choose what to change:
  • "All languages": the original opens in the Write form; saving translates all 12 languages again (one-language fixes are replaced).
  • One language: fix only that language's text (💾 Save this language); "Use the automatic translation again" undoes a fix. Fixed languages are marked "edited by hand".
  • "Add pictures only": adds pictures to every language at the top or end, without translating again.
- If it says the announcement is still being translated, press Refresh after a few minutes. "Someone else just changed…" → just try again.
- "More" (site owner only): forget the password on this device, redo the setup (new GitHub token / new officer password — always do this from an unlocked Post page so the data key is re-locked too), 🔐 Officer data encryption (shows the data key).
- Error "The saved GitHub key no longer works": the token expired → Sherry redoes the setup.

@watch
🕵️ WATCH (watch-x7k2p9.html) — who joined, left, renamed, and where they came from
- The table shows every member: power and kills (with change over the last days of saved data), TC, kingdom, language, "In NXS since", earlier names, other alliances they were seen in, similar names elsewhere, last login, flags.
- Flags are hints only, not proof: New (joined within the "New" days setting), From kingdom X, Renamed, Was in <watched alliance>, Similar name in…, Power dropped, Check Record (new member nobody has checked yet — shown first).
- Settings: "Watched alliances" and "Our farm / sister alliances"; "Only show members with flags"; search by name or ID.
- ✏️ on a member: add notes and history from their MightPulse Record (Open Record ↗): earlier alliances (one per line, e.g. "RED 2026-09-30", other kingdom "RED #1234 2026-09-30"), earlier names, Cleared / Not clear, "Why / comments", and "I've checked this member's Record". Notes are shared by all officers.
- "Left NXS" lists members who left, when, and where they were seen since.
- Export: 📋 Copy for Google Sheets (paste into cell A1) or ⬇️ Download CSV — includes officers' notes.

@events
📅 EVENTS (events-x7k2p9.html) — the first officer tab: week calendar, officer to-dos, and in-game guides
- Calendar (中文: 活動): one long strip of days in UTC (game day starts 00:00 UTC), two weeks back to ten weeks ahead; scroll sideways. Today is underlined, a dashed line marks each Monday, every event run is one bar (bars that started earlier keep their name in view). Filled bar = running now; a bar with ✅ has open action items (tap → jumps to them); tapping any other bar opens that event's entry below.
[events] - ✅ WHICH BUFF WORKS IN WHICH EVENT (2026-12-25, Sherry): a folded card at the bottom of 📅 Events. A table: one row per alliance event, one column per buff (City Bonus, Deployment capacity, Pet Skills, Oasis Island, King Skills, Position perks, Territory buff, Outpost Bonus, March speedup); ✓ works, ✗ does not work, △ works but not on a rally. Bear Hunt: all work except Territory buff; March speedup works but not on a rally. Viking Vengeance: everything works. Alliance Championship *: all work except Territory buff, March speedup. Swordland Showdown: all work except Territory buff. Eternity's Reach: all work except King Skills, Position perks, Territory buff. Sanctuary Battle: all work except Territory buff; March speedup works but not on a rally. Outpost Battle: all work except Territory buff; March speedup works but not on a rally. Castle Battle: all work except King Skills, Position perks, Territory buff; March speedup works but not on a rally. Merchant Empire: all work except Territory buff. Tri-Alliance Clash *: all work except Deployment capacity, Territory buff. * = the buffs must be on when you register. It is our own table of a Korean community chart (Naver Cafe, by TEN; Sherry's screenshot of 2026-11-11) and has NOT been tested by us — say so when asked. Territory buff and March speedup are our own wording, the other names are the game's.
[events] - ⏱️ RALLY TIMING (2026-12-30, Sherry: a tool that records and at once works out when to start; it answers in rally countdowns, so no clock has to be matched): the ⏱️ button in the top row of the officer page, on every tab, opens a small window (since 2026-12-31 it is not a blocking pop-up: drag it by its top row, the slider at the bottom makes it see-through, the page behind it stays usable, and its place is kept on the device; see-through fades only the background, the text stays solid; on a computer with Chrome or Edge the ⧉ button puts the window in its own window that can leave the browser and stays above other windows — that one cannot be see-through, and nothing can float over the game on a phone). Four kinds: double rally, triple rally, counter-rally, counter double rally. Type the rally time in minutes (5 to start with; the same for everyone) and, per rally captain, the name, the march time in seconds and 'lands after' in seconds. Double / triple: 'lands after' 0 = lands first, 1 = one second later; the window says who starts the rally first and at which countdown of that first rally each of the others starts (the countdown shown on the rally in the game). Example: 5-minute rallies, march 56 s and 42 s, both landing together → the 56 s captain starts first, the 42 s captain starts when that rally's countdown shows 4:46. Counter-rally: also type the other side's march time; 'lands after' is how many seconds after their rally ours lands (2 if left empty); the window says at which countdown of THEIR rally we start = our rally time + our march − their march − those seconds. If that is more than a whole rally time it cannot be done, and the window says how many seconds after them a rally started together with theirs would land — so with equal march times a counter-rally can only land as far behind as it was started behind. A text in English can be copied for the game chat. It only calculates: nothing is pressed in the game, and the names and times stay on that device. 🔁 MINUTE TIMER (2026-12-31, asked for by an officer for Eternity's Reach, where one skill can be used again every 60 seconds): the '🔁 Minute timer' button at the top of that window opens a small floating timer. It counts one round down ('Every (s)', 60 to start with), then a hold ('Hold (s)', 0 to start with — the seconds to wait before the next round), then starts the next round by itself, with a short beep and a flash at each change (🔔 turns the sound off). One button starts it; pressing it again stops and resets. Drag it by its top bar to any place on the page; the See-through slider makes it more transparent; ✕ closes it. On a computer with Chrome or Edge the ⧉ button puts it in its own small window that stays on top of other windows (that window itself cannot be made see-through). SAFARI ON A MAC (2026-12-31, an officer on a Mac and a tablet had no ⧉ button): a page can get its own window only in Chrome or Edge on a computer. iPHONE AND iPAD HAVE NO ⧉ AT ALL: it was tried the same day on an iPhone, from the Home Screen icon and from Safari — the floating picture disappears the moment the app is left, because the system stops the page; no web page can stay on top of the game there, so the button is not shown (on an iPad the only way to see both is the iPad's own split screen, if the game allows it). In Safari on a Mac ⧉ shows the minute timer's countdown, or the rally plan, as a small floating picture (the system's picture-in-picture, the way a video floats): it only shows — nothing in it can be pressed, so press Start first — and the system decides its size and corner; pressing ⧉ again, or closing the picture, ends it. Whether it keeps counting while another app is in front depends on the device; on a Mac, Chrome or Edge gives the full window with its buttons. 📒 SAVED MARCH TIMES (2026-12-31, Sherry: "it has to remember who is how many seconds, ours and the opponent's, to quickly pick who goes with whom"): a folded part of the ⏱️ rally window. Add a name, a target (Castle, North Turret… — one person can have several targets) and the march time, marked Ours or Theirs; "💾 Save the rows below under this target" stores the rows already typed. To use it: pick a target at the top, then tap names — one of ours fills the next free row (name and march time), one of theirs becomes "their march" and the window turns to a counter-rally. ✏️ Remove… then a tap on a time deletes it. SHARED SINCE 2027-01-01 (Sherry: so the bot can call the times up): the list is one list for every officer on the 👥 table, kept on the site's server — the window's title line says "shared by all officers"; whatever one officer saves, the others can pick. The Discord bot uses the same list: /march set · list · remove, and /rally can pick people from it (pick1, pick2, pick3, pickenemy). A device that is not logged in or has no connection falls back to its own list ("on this device only"), and "⬆️ Move this device's N into the shared list" moves what a device still holds. This assistant is not given the list. On a phone it can only float over the officer page, not over the game: use a second device or split screen. It presses nothing in the game. THREE LISTS, NAMES FIRST (2027-01-02, Sherry): the 📒 saved march times have three parts — Ours, Counter-rally (our own counter-rally captains, kept apart from the attack captains) and Theirs; the button next to "＋ Add" switches between them. A name can be on a list before its time is known: leave the time empty (several names with commas) and the names are added with a ＋; tapping such a name puts it in the add row to write its time. The Discord bot does the same with /march names and /march fill. ONE NAME PER LINE (2027-01-02): the 📒 list shows every name on its own line with a time field for the target picked above; writing a time and pressing Enter saves it and moves to the next name. "▦ Fold into chips" turns the list back into the small chips, "☰ One name per line" opens it again.
[kvk] - 🗓️ KVK SIGN-UP, PICTURES THAT DID NOT ARRIVE (2026-12-27): (also 2026-12-27: a player on Android got "Something went wrong ([object ProgressEvent])" — the phone could no longer read the picked picture. Pictures are now read the moment they are picked and nothing is sent until every one is ready; an unreadable one gives "A screenshot could not be read. Please choose it again…" and nothing is saved.) (fixed 2026-12-27: from 12-25 16:43 UTC a form sent with no screenshot at all was saved as if it had two, so a first sign-up got through without pictures and showed the player an error) the form refuses a first sign-up without the two required screenshots (speedups, Truegold) and always needs the Player ID. A row can still have no pictures: the answers are saved first and the pictures are sent after, so when a player closes the page or loses the connection during the upload the row is there without them. Such a row now carries "⚠️ screenshots did not arrive" under the name (when the two required pictures are missing 3 minutes after sending) — ask that player to send the form again. The page also sends a picture again by itself, up to 3 times, when it did not arrive.
[kvk] - 🗓️ KVK SIGN-UP HAS ITS OWN TAB (2026-12-27, Sherry: "it was too far down, hard to find"): the tab 🗓️ KvK sign-up, right after 📅 Events in the tab bar, holds everything that used to be the folded card at the bottom of 📅 Events — nothing else changed. On the 👥 table it has its own column; an officer with no setting there yet sees it the way they see 📅 Events (edit / look / hidden).
[kvk] - 🗓️ KVK POSITION SIGN-UP (2026-12-24, Sherry): until 2026-12-27 a folded card in 📅 Events, now the tab 🗓️ KvK sign-up. Players fill a separate page served by our server (its link is in the card; since 2026-12-25 in the game's 12 languages — English, Traditional Chinese, Korean, German, French, Portuguese, Turkish, Indonesian, Russian, Thai, Arabic, Spanish — picked from the phone's language, with a language list at the top of the page; it has no link to, and says nothing about, this site or the officer page): in-game name, player ID, alliance, whether they have a building to upgrade on Day 1, how much General Speedup they will use on Day 1 / 2 / 4 (days + hours, kept in days), the half-hours they are online on those days (they tap them in their phone's time; stored in UTC) and screenshots (required: the backpack's speedup totals — chart button at the top right of the backpack → Speedups tab; the backpack's own Speedups tab is accepted too, with extra pages in the optional slots — and the Truegold count — backpack → Resources → tap Truegold; up to 5 more, which the page says are for the other items that give KvK points, on the backpack's Other tab). Sending again with the same ID replaces the earlier answers and screenshots. Sending again with no screenshot at all (2026-12-26, Sherry) changes only the answers (name, alliance, speedup days, online half-hours, note): the screenshots and the numbers read from them stay, so nothing has to be read again; the page says so above the screenshot boxes. Editors of 📅 Events open / close it and set the closing time (UTC) and the prep dates shown; the list shows each person's answers, the screenshots (🖼) and the numbers read from them (days of General / Construction / Research / Training Speedup, Truegold), typed in or imported (one line per player: ID, General, Construction, Research, Training, Truegold — or the JSON Claude gives); ⚠️ when someone plans more General Speedup than the screenshot shows. ⬇️ "Screenshots not read yet (N)" downloads a zip (with list.json) for Claude to read with only the people whose numbers are not in yet (2026-12-25: so the same screenshots are not fetched again and again; someone who sends the form again has their numbers cleared, so they are in the next download by themselves); "All (zip)" next to it takes everyone. 📋 Make the schedule: Day 1 Chief Minister (only people with a building to upgrade; ranked by Construction + their Day 1 General days and Truegold, both counted in KvK points — but Truegold only counts when the player's Town Center is level 30 or more (2026-12-25, Sherry: below 30 it cannot be used yet); the Town Center level is found by the player's ID when the card opens — first from what the site already has (our two rosters and today's player-tracking file), and only the players not found there are looked up on MightPulse — and shown next to the ID, ↻ looks it up again, and a player whose Town Center is below 30 or not found gets a note that their Truegold is not counted); the list also has a column "≈ KvK points" (2026-12-25, Sherry: roughly what each backpack is worth): every speedup read from the screenshots (General, Construction, Research, Training) at 30 a minute plus Truegold at 2,000 (only from Town Center 30), with the two parts under the total — since 2026-12-25 (Sherry: "the other things count too") the other items that give KvK points are entered too, under "➕ Other items" in each row or with the JSON import, and counted at their Kingdom of Power value: Learning Speedup 30 a minute, Tempered Truegold 30,000 (only from Town Center TG8), Truegold Dust 1,000 (only from Town Center 30, like Truegold), Mithril 40,000, exclusive-gear Widget 8,000, Forgehammer 4,000, Master Emblem 6,000, Master's Manuscript 60, Mythic / Epic / Rare hero shard 3,040 / 1,220 / 350, Advanced / Common Taming Mark 15,000 / 1,150; Governor Charm, Governor Gear and pet advancement materials are NOT counted (the game pays those per score gained, not per item); the same button that makes the schedule also makes, under it — one button makes both and one ⬇️ button at the bottom downloads both — a "🏆 Savings ranking" (2026-12-25, Sherry: the two things given out are the schedule and who has saved the most): everyone whose numbers are in, most ≈ KvK points first, and it is the second sheet of the same ⬇️ Excel file (rank, name, ID, alliance, Town Center, the days of each speedup, Truegold, the points, and the count of each other item), Day 2 Chief Minister (Research + Day 2 General), Day 4 Noble Advisor (Training + Day 4 General); 48 slots of 30 minutes; whoever has more goes first, there is no minimum and no setting, and everyone gets exactly one slot per day (2026-12-25, Sherry) — the earliest slot of their own online times that is still free (the earlier the better; the person with more chooses first); then an appointment list (UTC) to copy and ⬇️ one Excel file (.xlsx, also opens in Google Sheets; 2026-12-25), always in English whatever language the page is in, with two sheets: the schedule as a grid (one row per half hour, one column per day, a taken slot coloured with the name, alliance and ID, open slots empty) and the savings ranking. Only admins can delete everything. The answers and screenshots are never given to this assistant.
[events] - 📊 RESOURCE VALUE VS KVK (2026-12-24, Sherry): inside the 📋 overview, Strongest Governor, Alliance Brawl, Armament Competition and Officer Project each have a folded "📊 Resource value vs KvK" box. Per day (day buttons; today first) it shows 🆓 the free items (no KvK resources: training troops, Intel Missions, caravans, Beasts, Terror rallies, gathering, Hero Roulette), ⭐ the best-value resource of that day and the full table: event points, KvK points (highest Kingdom of Power day), value = event ÷ KvK (higher = more worth spending in this event; 1 = same as KvK). Strongest Governor: every item is 1 (same as KvK) every day. Alliance Brawl: best = Tempered Truegold / Truegold / Truegold Dust on days 1, 2, 5 (0.625); Governor Charm score on days 3, 4, 6 (0.64). Armament Competition (Monday version A: Governor Gear 0.083 best; Friday version B: Mithril / Widgets / Forgehammers 0.2 best) and Officer Project (Wednesday version A: Mithril / Widgets / Forgehammers 1.5, higher than KvK; Sunday version B: Widgets / Forgehammers 1.5, Governor Gear 70 not yet checked in game). Source: Kingshot Optimizer event guides. Do not compare raw points between events.
[events] - 🪖 OFFICER PROJECT VERSIONS (2026-12-15, Sherry): Officer Project runs twice every 14 days. The run that starts on a Wednesday is the Train Troops version — training troops scores, which is free, so it is the one worth doing; the run that starts on a Sunday only scores spending resources (hero shards, Forgehammers, parts…), which the alliance does not encourage. On 📅 Events the Wednesday run is marked 🪖 (bar) and "🪖 Train Troops version" on its to-do card. The members' home calendar shows both runs without marking them.
[events] - 🎮 GAME CALENDAR (2026-12-07, Sherry: "I need the exact dates of the recurring events"): a daily job (00:17 UTC) reads the game's own event calendar for Kingdom 2189 and keeps every run it has shown (data/game-events.json). On the 📅 Events strip: an event the game calendar knows uses those real dates; its later runs are counted from the newest real run with the event's "every N days"; a counted run inside the days the game calendar already covers, but not in it, is left out. Events the game calendar never shows (Bear Hunt, Viking Vengeance …) keep the officers' own schedule. 🎮 bars are game events that are not on our list (Armament Competition, Officer Project, Desert Trial, Hero Rally, Mystic Divination, Buccaneer Bounty …): tap one to see its dates under the strip; they have no to-dos. The line under the strip says when the game calendar was last read. The game shows an event only a few days ahead, so dates further out are still counted, not confirmed. KvK: the game's bar starts with 2 days of matchmaking; our KvK day 1 stays the Monday.
- 👑 Kingdom #2189 milestones (王國里程碑): a gold row at the top of the calendar strip, and a fold-out list under it ("Kingdom #2189 milestones · next: …"). Dates (UTC): 2026-11-09 Truegold 5, Gov Charm Material Exchange, 4th Master (Cassia) · 2026-11-30 Governor Charm cap raised (Lv.12+) · 2026-12-21 Gen 4 Heroes (Alcar, Margot, Rosa), Gen 4 Pets, 5th & 6th Masters (Guinevere, Wilson) · 2027-01-18 War Academy (T11 troops) · 2027-03-15 Gen 5 Heroes, Gen 5 Pets, 7th & 8th Masters (Isnor, Aena) · 2027-04-26 Truegold 8 · 2027-06-07 Gen 6 Heroes & Pets · 2027-08-01 First Flamedragon Tyrant Competition · 2027-08-30 Gen 7 Heroes & Pets · 2027-10-11 Advanced Truegold Research · 2027-11-22 Gen 8 Heroes · 2028-02-14 Gen 9 Heroes (predicted) · 2028-03-27 Truegold 10. (Masters, Gen 3 Heroes & Pets unlocked 2026-09-28.) These are projections and can move.
- ✅ Action items (待辦事項): "This week" / "Next week" buttons (on Sundays it opens on next week). One card per event; an event that runs several times in the week (e.g. Bear Hunt) gets one dated task per run; a run belongs to the week it starts in, and its prep tasks are listed with that week. Each task says what to do and by when (⏰ date); overdue items are marked. A task can be limited to its own day until a UTC hour (editor: "Only that day, until UTC hour" 只在當天顯示，到 UTC 幾點) — e.g. the KvK Castle Battle task shows only on day 6 until 22:00 UTC, because the KvK Battle phase runs 12:00–22:00 UTC. A task can also have an exact 🔔 reminder time (editor: "Remind at exact UTC time" 準時提醒 UTC, e.g. 22:30): the officers who get that event's 🛠️ admin reminders are notified at exactly that UTC time on its day, instead of at their daily reminder hour. Built in: 🏆 Alliance Championship — troop updates close at 23:00 UTC on Tuesday (registration day 2), so a Tuesday 22:30 UTC 🔔 reminder tells officers to remind everyone to update their troops (heroes, formation, buffs). Ticks are saved on this device only. Buttons: ✏️ Edit items (編輯待辦 — opens that event's editor at its action items: change the text, the day, the "until UTC hour", add or remove items, then 💾 Save; editing in one language is enough — the other language then shows the same text, no translation needed), 📢 Write announcement (Post tab), 📖 Guide (the guide on the site), 📋 In-game guides (jumps to that event's messages).
- 📖 In-game guides (on each event of 📋 Event overview, and under "Other events"; was the "📋 Events & in-game guides" list): tap to open. Each grey box is ONE in-game chat message — the game limits message length, so long guides are split into several messages; send them one by one. 📋 Copy copies one message; the character count is shown next to the title.
- ✏️ next to a message edits just that message (title and text, live character count) → 💾 Save.
- ✏️ Edit at the bottom of an event changes the whole event: emoji, name (中文 / English), "Repeats on a fixed schedule" (first day in UTC, repeats every … days, lasts … days), note (e.g. times), guide on the site, action items (days before (−) / after the start, text in 中文 and English, show an announcement / Ranking button), and the in-game messages (+ Message, ✕ removes). "Delete event" removes it.
- + New event adds an event. Events without a fixed schedule only appear in the list, not in the calendar.
[ranking] - 📊 Ranking tab → "📋 Plan" (中文: 方案) at the top: "🔒 Only on this device" (default, private) or a shared plan made with "+ New shared plan" (e.g. "Legion 1"). In a shared plan every officer sees the same ticked participants, weights, group sizes and battle table; changes show for the others within about 10 seconds to a minute. Shared plans are saved on the Worker (Discord login, no GitHub key): each save sends only what changed on that device, so two officers editing at once — or an old tab left open — don't undo each other. A box at the top of the screen shows the save: ✅ Saved · time / ⏳ Saving / ⚠️ Not saved yet (kept on that device and retried by itself, also after a reload; don't close the page). Rename / Delete buttons next to it. Officers whose 👥 Ranking right is "view" can look but not change a plan.
[post] - 📢 Post → 💾 UNSENT DRAFT (2026-11-28, Sherry): the Write form (title, message, guide, language, auto-delete, look, publish time, 🔒 link only, and pictures / battle tables not yet uploaded) is saved on THIS device while typing; a reload or closed tab brings it back with a note "Your unsent draft is back". Publishing a new or link-only announcement clears it; not kept while editing an existing or scheduled one; kept 7 days.
[post] - 📢 Post → 🔒 LINK ONLY (機密, 2026-11-19, Sherry): a tick box above the preview, for things that must not be on the site (a battle strategy). Write it as usual, tick "🔒 Link only (confidential)", press Publish. It is NOT put on the site or in the public files: it is kept on our server, translated into all 12 languages (same game-term list; the page shows "Translating… n / 12" — keep it open; about a minute), and the link is copied. It opens only through that link (…/#s/…); the reader sees it on the home page's announcement board like any other announcement, in their own language, and can switch language. The card "🔒 Link-only announcements" at the bottom of the Post tab lists them: 🔗 Copy link, 🌐 Finish translating (when some languages are missing), Delete. Deleting makes the link stop working at once; "Auto-delete" works too. Pictures, battle tables and videos work since 2026-11-28 (uploaded to the repo like a normal announcement's — public files, just not listed; Sherry: the point is only keeping people out for a short time). Limits: cannot be scheduled or edited yet (delete and post again — the link changes); at most 40. It keeps honest people out, nothing more: anyone holding the link can read it and pass it on, no login is asked. Only officers who may post announcements see the list and the links.
[post] - 📢 Post → ⏱️ BATTLE START TIME (2026-12-27, Sherry: the 12/26 plans were still on the site after the battle): under the ⚔️ battle-announcement line there is "⏱️ This Legion's battle starts (UTC)" with a date and a time. The announcement deletes itself 1 hour after that time (the line under it shows the moment in UTC and in the officer's own time). Publishing a battle announcement without a start time is refused with a note — unless an auto-delete time was picked by hand above, which always wins. An announcement that is already up keeps the time it was published with.
[post] - 📢 Post → ⚔️ BATTLE ANNOUNCEMENT (2026-12-17, Sherry — passing the 🔒 link on to every member was the hard part: the game's group mail puts "(group info)" in front of what members copy): when the TITLE names Swordland Showdown or Tri-Alliance Clash (also "SS" / "TAC" / 聖劍 / 三盟 / 성검) a line "⚔️ Battle announcement: <event> · Legion n" appears under the 🔒 box, already ticked. The Legion is read from the title too ("Legion 1", "L2", 軍團2, 군단 1); "Legion 1/2" or no number = every Legion. Published like that (the button shows ⚔️) it is saved the link-only way — never in the public files, translated into 12 languages — but NO link is needed: until the event ends, everyone who opens the site is asked once "which Legion are you in?" and taken to that Legion's announcement on the board (marked ⚔️); "not taking part" → the question closes and the visitor stays on the guide or announcement their link opened (2026-12-27, Sherry: links pasted during an event did not reach their page; before that a second question "sure you don't want a look?" came first). Since 2026-12-25 (Sherry: "沒有想看的就不用露出來") a visitor only gets on their board the plan they picked (remembered on that device) — the other Legions' plans, and everything for someone who answered No thanks, stay off the board; a small "⚔️ <event>" button on the board asks again after a wrong answer; officers and people who open a plan by its link see it as before; when plans of both events are up at once the pop-up first asks "which event are you taking part in?" and then the Legion (the event not picked is asked about on a later visit); and the question is a plain pop-up — Little Sparrow's flying-in All Out gag belongs to the All Out pop-up only. No lock (Sherry: "不加鎖了 這樣太麻煩"), so in those days anyone who opens the site can read it. It disappears by itself at the end of the event's week (the line shows the time, UTC; a time set under "Delete automatically" is used instead), or when deleted in the "🔒 Link-only announcements" list, where it is marked ⚔️. Untick the ⚔️ line for an ordinary announcement about the event. It cannot be scheduled or edited (delete and post again; members are then asked again). From 📊 ④ '📢 Use in a new announcement' the title is filled in too (the plan's name, with the event in front when the name does not say it), so the battle-announcement box is already on when 📢 Post opens; the officer can still change the title.
[post] - 📢 Post → 🐦 COLUMN (2026-12-17, Sherry — a small column about fun research papers): under "Look" pick "🐦 Column". That announcement is NOT shown on the announcement board or the ticker; on the site it is "Sparrow's little column": a box on the right edge (phone) with the first picture and the title, opened by a tap; on a wide screen the whole text sits beside the page. Pictures, translation into the site languages, scheduling and editing work like any announcement. Older columns stay and can be paged back (‹ Older / Newer ›); to remove one, delete it in the list. No banner colour for this look. 🐦 COLUMN ON THE OFFICER PAGE (2026-12-17): the same column box also shows on every tab of the officer page, in the page language (a small box on the right; on a very wide screen the text sits beside the page); ✕ folds it to a 🐦 tab until the next issue. Under the text is a small box to send Sparrow a paper (see the site help).
[post] - 🔒 LINK-ONLY FOR OFFICERS (2026-11-28, Sherry: the link AND officers can see it): any browser logged in to the officer page with Discord (anyone in the 👥 table) also sees every live link-only announcement on the site's announcement board, with the 🔒 mark — no link needed. Members still need the link. Since 2026-11-29 (Sherry: officers must be able to copy it) an officer also gets 🔗 Copy link next to the 🔒 on the board; it copies the …/#s/<id> link to pass on. Members never get that button.
[post] - 📢 Post tab → "Auto-delete" (中文: 自動刪除) under the guide button: Never / when today ends (00:00 UTC) / when tomorrow ends / after 1, 2, 3 or 7 days / pick a date & time (UTC). The announcement disappears from the site on time by itself (the files are cleaned up within the hour). The list shows "🗑️ auto-delete …". To change or remove the time: Edit → Edit the whole announcement → change Auto-delete → Save (it is not translated again).
- Changes are saved on the site for all officers (other officers see them after refreshing, about 1 minute). Saving uses the same GitHub key as the Post tab; "Someone else changed the events meanwhile" → refresh and try again. The event texts are encrypted like the other officer data.
- Changing the dates of KvK, Viking Vengeance, Swordland Showdown, Tri-Alliance Clash, Eternity's Reach, All Out, Fishing Tournament, Hero Roulette or Cesares Fury also changes when the main site shows those events (with a link to their guide) in 📅 This week and the 📆 calendar on the 🏠 Home page.
- If the in-game calendar differs from the page, the game is right — fix the dates with ✏️ Edit.
- The current events, schedules, notes, action items and in-game guide texts are in the EVENTS DATA section below — use it to answer "when is the next …" or "what is the in-game guide for …" (quote in-game guide texts exactly, they are meant to be pasted into the game).

@map
🗺️ MAP (officer-x7k2p9.html#map; 中文: 王國地圖) — Kingdom #2189 buildings, Outpost buffs, and the alliance's Outpost plan
- The map: same direction as the in-game World map (up = bigger X and Y). King's Castle X597 Y597 in the middle; Fortress 1–4 around it (F1 X597 Y800, F2 X400 Y597, F3 X597 Y400, F4 X800 Y597); Sanctuary 1–12 in the outer ring (S1 X237 Y828, S2 X237 Y606, S3 X237 Y348, S4 X366 Y237, S5 X588 Y237, S6 X846 Y237, S7 X957 Y348, S8 X957 Y606, S9 X957 Y828, S10 X846 Y957, S11 X606 Y957, S12 X366 Y957); 74 Outposts as coloured squares, the number = level.
- Tap a building on the map, or a coordinate in the list below it: the map moves there, a yellow ring marks it, and the bar under the map shows name, level, buff and coordinates with a Copy button (copies "X:… Y:…"). + / − zoom; on phones the map starts zoomed in and can be dragged.
- Layer buttons above the map: tap one type to show only that type, tap more to add types, "All" shows everything again; "📋 Plan only" hides Outposts that are not in the plan.
- Fortresses and Sanctuaries give NO buffs (they give Sanctuary Battle season points: Sanctuary 1, Fortress 2 per phase controlled). Only Outposts give buffs.
- Outpost buffs (checked in game): Arsenal 武器庫 (Squads' Attack 部隊攻擊力) Lv.2 +5% ×8, Lv.4 +8% ×3; Armory 防具庫 (Squads' Defense 部隊防禦力) Lv.2 +5% ×8, Lv.4 +8% ×3; Drill Camp 訓練營 (Training Speed 訓練速度) Lv.2 +5% ×8; Frontier Lodge 遠征營 (Squads' March Speed 部隊出征速度) Lv.3 +15% ×4; Scholar's Tower 科技研究所 (Research Speed 研究速度) Lv.1 +5% ×8, Lv.3 +8% ×4; Builder's Guild 建造所 (Construction Speed 建造速度) Lv.1 +5% ×8, Lv.3 +8% ×4; Forager Grove 採集祭壇 (Resource Gathering Speed 資源採集速度) Lv.1 +5% ×8; Harvest Altar 豐收祭壇 (Resource Production Speed 資源生產速度) Lv.1 +5% ×8. Lv.3–4 Outposts sit in the middle ring near the Fortresses; the outer ring is Lv.1–2. (A fan wiki lists Armory as +10% / +20% — wrong; the game shows +5% / +8%.)
- In-game rules: ONLY the same Outpost type at the same level does not stack (two Lv.4 Armories = +8%). The same type at a different level stacks (Lv.2 + Lv.4 Armory = +13%), and different types stack, also at the same level (Lv.2 Arsenal + Lv.2 Armory = +5% attack and +5% defense). An Outpost in the Vulnerable state (可爭奪狀態) gives NO buff until it is Protected again, so the in-game Occupation Buff (佔領增益) total can drop for a while — e.g. on 2026-10-10 it showed Squads' Defense +8% while our Lv.2 Armory was Vulnerable (Lv.2 + Lv.4 normally = +13%; officers saw Builder's Guild Lv.1 + Lv.3 = +13% before). The plan table always shows the full value. You can only attack Outposts that border your alliance territory (plan Alliance HQ and Alliance Banners). Higher-level Outposts cause more severely injured and lost troops (severely injured go to the Infirmary 野戰醫院). Protected 保護狀態 / Vulnerable 可爭奪狀態 timers show when an Outpost can be attacked.
- Our [NXS] Plains HQ (平原總部) is drawn on the map as a blue shield "HQ" at X409 Y668 (always shown; listed with the King's Castle).
- ⭐ Priority (優先順序) for Sanctuaries and Fortresses: tap one on the map → pick a number (1 = best), optionally type its Rewards (獎勵) and a Note (備註). The distance from our Plains HQ is shown. The number appears as a gold "★1" tag on the map and in the "⭐ Sanctuary & Fortress priority" list. Press 💾 Save plan so other officers see it.
- 📋 Outpost plan (據點規劃) — the card right under the map, with the Outpost rules at its top: tap an Outpost → 🎯 Target (目標), ✅ Ours · Protected (已佔領・保護), ⚔️ Ours · Vulnerable (已佔領・可爭奪), or ✕ Clear (清除). Rings on the map: green = ours Protected, red = ours Vulnerable, yellow dashed = target. Fortresses and Sanctuaries can be planned too (🎯 Target / ✅ Ours / ✕ Clear): the card's "Fortresses & Sanctuaries" part shows season points per phase now and with targets (Sanctuary 1, Fortress 2) and warns when more than 1 Sanctuary or 1 Fortress is a target (only 1 of each can be actively signed up per phase). On the device where 🗂️ My workspace holds this week's Sanctuary Battle sign-up, the 🎯 targets among Fortresses / Sanctuaries are exactly the signed-up ones (since 2026-12-17; a hand-set 🎯 that was not signed up is not shown as a target, held ones stay held). ⚠️ Buff conflict (增益衝突) is worked out from the timers: among our Outposts of the same type + level, the one with more Protected time left (taken most recently) is the conflict and gives no buff; it shows in its own list and in red under the map. So set a timer on every Outpost we hold. (There is no hand-set conflict button any more.) The table shows every buff type's total "Now (as in game)" — Protected only, matching the in-game Occupation Buff screen — and "With targets" (everything we hold + targets) (counted with the stacking rule above); below it the lists of targets and ours (tap one to jump to it). Type your name → 💾 Save plan: saved for all officers (data/outpost-plan-x7k2p9.json, encrypted), shows who saved it and when; "Undo changes" drops unsaved marks. Protected/Vulnerable timer: for an Outpost marked ✅ or ⚔️, the bar under the map has "Protected/Vulnerable time left in game" (天/時/分 = d/h/m) → Set timer (設定計時): type the countdown shown in game once and the page then switches Protected ⇄ Vulnerable by itself (cycle editable under the lists, default 72 h Protected → 24 h Vulnerable — "Cycle 循環"), so the "Now" totals follow the game. The lists show ⏱ time to the next switch. Tapping a status button by hand removes that Outpost's timer; "Remove timer" (移除計時) too. If we lose an Outpost, mark it again by hand. Saved with the plan. Saving uses the same GitHub key as the Post tab. The current saved plan is in the OUTPOST PLAN part of the OFFICER DATA (it updates a few minutes after a save).
- Inside the plan card, under its Fortresses & Sanctuaries part: a Sanctuary Battle sign-up diagram — keeping the Sanctuaries we win turns them into free auto-sign-ups next phase (3 → 4 → 5 points), rotating every phase gives them away and stays at 3; swap Sanctuaries with other alliances at the season change instead.
- When answering in Chinese, use the Chinese names above (they match the in-game 據點爭奪 screen: 據點 Outpost, 遺跡 Sanctuary / Ruins tab, 要塞 Fortress, 王城 King's Castle).

NEWER TOOLS (officers)
[post] - 📢 Post → ⏰ "Publish at" (發布時間, under Auto-delete; Sherry 2026-11-16): leave it empty = publish now. Pick a date + time (the officer's own local time) and the button becomes "⏰ Scheduled": the announcement is NOT published — it waits in an encrypted file (not on the site, not readable in the public files) and a job that runs every 10 minutes publishes it once its time has come, so it shows on the site about 10–20 minutes after the chosen time (translation + site update), then it is a normal announcement (date = the scheduled time). The card "⏰ Scheduled" (排程中) lists the waiting ones with their time: Edit (opens it in the Write form; change the text or the time and save; clear the time to publish it right away), 🚀 Publish now, Cancel (deletes it). A publish time in the past, or an auto-delete time before the publish time, is refused. An announcement that is already published can't be scheduled. Pictures are uploaded when it is scheduled. Needs the officer data key (encryption on).
[post] - 📢 Post → order of the announcements (Sherry 2026-11-16): in "📋 Announcements on the site" every row has ▲ / ▼ — they move that announcement one place up or down, and the site (tabs on the home page) follows the same order a minute or two later. Nothing is translated again. A new announcement still appears on top; move it down afterwards if wanted.
[post] - 📢 Post → writing: a Word-like toolbar above the message (select text first): B / I / U / S, highlighter, 🎨 colour, Aa font (Latin letters only; other scripts keep the normal font), H1 / H2 headings, • ≡ bullet list with a chosen symbol, 1.≡ numbered list, ⇤ ⇥ (or Tab / Shift+Tab) to indent list lines, ❝ quote box, ― line. Pasting from ChatGPT, Word or Google Docs keeps the formatting. "🐦 Example" fills the form with a demo of every button (↩️ brings your text back; the example can't be published). The formatting is kept in every language.
[post] - 📢 Post → "Look" (樣式): Plain, 📜 Scroll, or a theme (⚔️ Swordland Showdown, ⛵ Viking Vengeance) that adds the event picture on top; the banner colour can be picked next to it (never red). The scroll grows with the text. Changing the look later with Edit doesn't translate again.
[events] - 📅 ANNOUNCEMENT DRAFT DAY BY DAY (2026-12-15): the 📣 draft has a format menu. "📅 Day by day (UTC times)" (default) writes a timetable for Today / 2 / 3 days: a block per UTC day ("📅 TUESDAY 12/15 (UTC)"), then the ticked events by time — our ⏰ times (more than 3 slots as a range, e.g. "3:00-18:00 Eternity's Reach"), 🔔 timed reminders (e.g. Sanctuary Battle final times), Alliance Championship's sign-up close (Tue 23:00) and rounds (Wed–Fri 0:00 / 12:00), and events with no set time on the day they start ("Hero Roulette (until Thursday)"). Sanctuary Battle shows only on its battle day (Friday) — its final times if set, else just the name; the sign-up days are Sparrow's job, not the members'. No footer. "• One line per event" is the older list with the links footer. Default ticks: events with our times first, then events that start, as many as fit in 300 characters.
[events] - 📅 Events → "📣 Announcement draft" (公告草稿): "UPCOMING KEY EVENTS" with our times for the next 3/5/7 days, ready to paste in game (300-character limit, counter shown; tick which events go in). Each to-do card also has "📣 Game post" (遊戲公告) for a one-event reminder.
[events] - 🔴 MY WORKSPACE, EASIER TO SEE (2026-12-15, Sherry): 🗂️ My workspace is now the second tab, right after 📅 Events. When something waits for you today — to-dos of today not ticked yet (your own notes, your events' and ➕ followed events' officer to-dos) and messages from Sparrow not ticked yet — the 🗂️ tab shows the number in red and a strip at the top of 📅 Events says "🗂️ Today: 3 to-dos, 1 message from Sparrow → open My workspace" (tap it to go there). Nothing waiting = no number, no strip. The page loads your workspace in the background for this; only the counts show, never the content.
[events] - 🕐 DAY TIMELINE (2026-12-15, Sherry: "what really happens today, in UTC order, and how far along we are"): the first card on 📅 Events. Today or Tomorrow, in UTC order: events that start that day (00:00 — left out when the event has our own times that day), our ⏰ event times that fall on that day of the run (timeDays / battle day), and the 🔔 timed reminders; a ▶ now line, past rows greyed with "done", later ones with "in 2h 10m". Below: every event running that day with "Day n/N" and when it ends (game-only 🎮 events included). Updates every minute. 🏆 Alliance Championship shows its fixed times by itself (Tue 23:00 sign-up closes; rounds 1–5 as spans: Wed / Thu / Fri 00:00–11:00 and 12:00–23:00 UTC = lanes can be changed (leader and R4+), battle at 11:00 / 23:00 — the row shows "x left" while a span runs; Fri 12:00 alliance rewards). The 📣 draft writes the same span ("0:00-11:00 Alliance Championship round 1: lane changes, battle 11:00"). 🏆 ROUND SPANS (2026-12-15). In the 🕐 Day timeline each round is two rows — "round n: lane changes open" (00:00 / 12:00) and "round n: battle starts (lanes locked)" (11:00 / 23:00) — — the start row also shows "→ 11:00" / "→ 23:00"; nothing is drawn across the rows in between. While a round runs, the start row and the ▶ now line say how long is left ("▶ now 14:30 UTC · Alliance Championship · round 2: lane changes open · 8h 30m left").
[events] - 🎮 GAME CALENDAR VS OUR LIST (2026-12-15): a folding card under the 📅 Events strip compares the game calendar (read once a day) with our event list. 🆕 In the game, not on our list: these only show as a 🎮 bar on the strip, with the official in-game name in the page language, no times and no overview; an editor adds one with + New event if we need it. ✅ On both, with the last run date. 📌 On our list but never in the game calendar (e.g. Bear Hunt).
[events] - 📅 CALENDAR STRIP, ONE ROW PER EVENT (2026-12-15, Sherry: "it looks a bit messy" / "too long"): an event always stays on the same row of the strip (it no longer jumps between rows); events that never overlap share a row, so the strip stays short. Rows are grouped, with the group name on the left: 🤝 Alliance (Castle Battle, Alliance Championship, Swordland Showdown, Tri-Alliance Clash, Sanctuary Battle, Viking Vengeance, Cesares Fury, 🐻 Bear Hunt as a row of dots), 📈 Weekly points (KvK on its own row on top; point events with daily tasks: Strongest Governor, Alliance Brawl and Alliance Mobilization take turns on one row — with KvK prep they are the 4 weeks of the 28-day cycle; Officer Project and Armament Competition, 2 days each inside those weeks, share the second row), 🎁 Other, 🎮 Game only (faded). A 1–2-day run's pill is exactly its days, same size as the others, its name cut with … when too long (hover with a mouse, or long-press on a phone, for the full name and dates — a long-press only shows the box, it never jumps like a tap). On a phone the officer top bar has two rows: ‹ 🏠 Home › ↻ … your name and Log out; then 🔗 ◐ 🏰 NXS | nxs and the language.. Days are 60 px wide. All Out and Blizzard Brawl are under 🎁 Other (no separate battles group since 2026-12-16). Running = solid colour; tap a bar for its overview.
[events] - 🧹 EVENTS TAB TIDIED (2026-12-15, Sherry: "the timed reminders card isn't needed, and the overview and the guides list overlap"): the order is now 🕐 Day timeline → 📅 Events strip → 📋 Event overview → 📣 Announcement draft → ⚙️ Settings (folded: ⏰ Our event times, ⚙️ Troop limits, 🎮 Game calendar vs our list, the export for Claude). (1) The ⏱️ Timed admin reminders card is gone: the timed reminders now only come by themselves (🗺️ Map target times, the 🏯 Sanctuary sign-up in 🗂️ My workspace) — they are still sent and still show as 🔔 rows in the 🕐 Day timeline; there is no form to type one by hand any more. (2) "📋 Events & in-game guides" is merged into 📋 Event overview: each event of the week has "📖 In-game guides (n)" — open it to 📋 Copy each chat message (✏️ fixes one message); 📖 Guide and ✏️ Edit (the whole event) are on the event too; "+ New event" is next to the overview title. Events not in the week shown (no fixed dates, or not this week — e.g. Alliance rules, Mystic Trial) are folded under "Other events (n)" at the bottom of the overview, same guides and buttons. Editing an event's to-dos and guides is in 🗂️ My workspace (✏️ Edit to-dos & guides).
[events] - 📋 EVENT OVERVIEW (2026-12-15, Sherry: "the calendar is for arranging, the workspace is where we check to-dos"): the ✅ Action items card on 📅 Events is gone. In its place "📋 Event overview" lists every event of the week shown (This week / Next week, Monday–Sunday UTC) — game-only events like Treasure Raiders too — one card each: dates, our times (UTC), and what the event is about / what it uses, day by day where the days differ (KvK prep days, Alliance Brawl I–VI, Alliance Championship), by version where the run decides it (Officer Project: Wednesday = Train Troops version, Sunday = resource version; Armament Competition: Monday = hero shards / Master items, Friday = Forgehammers / Mithril / parts). No score numbers. Today's line is highlighted. The card still has 📣 game announcement, 📖 guide and the 📋 in-game message buttons. Officers who may edit also get ✏️ Edit on each card: it opens that event's editor (in-game messages / guides, guide link, note, schedule, to-dos). Tapping a bar on the calendar strip jumps to its card. Officer to-dos (and their ticks) are only in 🗂️ My workspace → 🎯 My events now; the event editor (✏️ Edit in the list below) can still change them too.
[events] - 📅 Events → (before 2026-12-15) ✅ Action items: each event card has one "📋 <title>" button per in-game message of that event (Sherry 2026-11-02) — tap it to copy that message right there, no scrolling down to the event list.
[events] - 📅 Events → (before 2026-12-15) ✅ Action items, ⭐ today (Sherry 2026-11-02): a task due today is highlighted with "⭐ TODAY" and its event card moves to the top. A to-do can be linked to one of its event's in-game guides (✏️ Edit event → each to-do's "📋 In-game guide for this task" picker); the guide's 📋 copy button then sits on that task line, so on the day you tap, copy, paste in game. A to-do's ig can also be a LIST of guide titles (Sherry 2026-11-03): the task shows one 📋 copy button per guide, in order, under a single tick box; each copies its own message (never merged — the game limits message length). In ✏️ Edit event, choosing a guide in the last picker adds another picker. NXS-PATCH accepts "ig": "title" or "ig": ["title 1", "title 2"]; 📤 For Claude shows them as [📋 a | b].
[events] - 📅 Events → "📥 Paste back from Claude" (inside the 📤 For Claude card, ONLY Sparrow sees it): paste an NXS-PATCH written by Sherry's planning chat — { "events": { "<event id>": { "todo": [full new to-do list], "ingame_set": [{title, text}], "ingame_delete": [titles] } } } — press 🔍 Check to list every change (− removed, + added, ✏️ changed guide, ⚠️ a to-do linked to a guide that doesn't exist), then ✅ Save (needs Events edit rights). Only to-dos and in-game guides of existing events can change. A misspelled key (e.g. "todos") or a todo that isn't a list is refused with ⚠️ (it used to be skipped silently). 🐻 Bear Hunt to-dos show only on today's Bear Hunt day (UTC), never for future days — in the to-do list and in 📤 For Claude.
[events] - 📅 Events → in-game guides, 📅 date codes (Sherry 2026-11-03): {date:+N} in a guide's text = the start of that event's nearest run + N days, shown as "Nov 5" (UTC; N may be negative, {date:-1} = the day before). Nearest run = the run going on now, else the next one. The copy buttons (to-do cards, event list), the event list, the announcement draft's guide picker, the Swordland map in the battle table and 📤 For Claude's In-game messages show the filled-in date; the editor, ✏️ inline edit and "Current data" (NXS-PATCH) keep the code. Works for every event with a fixed schedule; text without codes is unchanged.
[events] - 📅 Events → "📤 For Claude" (給 Claude, card under ⏱️ Timed reminders; Sherry 2026-11-02; ONLY Sparrow sees this card — other officers, admins included, don't have it): "📋 Copy for Claude" copies the next 4 weeks of event runs, our times, the to-dos (✅ done / ⬜ open, with due date, exact time and "until" hour) timed reminders, and the full text of those events' in-game messages (once per event, at the end) as plain text, decrypted in the officer's own browser, to paste into a separate Claude chat that plans the to-dos. No member data is included; the officer password never leaves the page.
[events] - 📋 ONE GUIDE, SEVERAL MESSAGES (2027-01-01, Sherry: some in-game guides need two chat messages, e.g. "Harvest Festival 1/2" and "2/2"): in an event's in-game guide text, a line with only --- starts the next chat message. On 📅 Events each message then shows its own number (1/2, 2/2), its own character count (red with ⚠️ when over the game's 512) and its own Copy button; a guide without such a line is one message as before. The same in 🗂️ My workspace where a task shows its guide. The NXS Discord bot reads and writes the same guides: /guide show (pick an event, then a guide — each message comes as a block to copy, dates filled in), /guide save (event, title, text; the same title replaces that guide, "add as the next message" appends to it), right-click a message → Apps → Save as event guide, /guide delete (asks first). Saving or deleting from Discord needs the edit right on 📅 Events and reaches the site in about 2–3 minutes.
[events] - 📅 Events → "⏰ Our event times": a time can be tied to a battle day with @, e.g. "22:00@1, 13:00@3" (Viking: Day 1 22:00, Day 3 13:00). 🏷️ ALLIANCE TAG ON A TIME (2026-12-15): writing NXS / nxs / nXs after a time tags it, e.g. "13:00@1 NXS, 22:00@1 nxs" (Viking on 12/15: NXS 13:00, nxs 22:00, both on day 1), and L1 / L2 / L3 after a time marks the Legion (2027-01-02), e.g. "02:00 L2, 14:00 L1"; the 🕐 day timeline, the 📣 day-by-day draft ("22:00 Viking Vengeance (nxs)") and the 📋 overview show the alliance. Stored as "tags" in data/event-times.json.
[cb] - 🏰 CASTLE BATTLE GROUPS tab (officer-x7k2p9.html#cb, since 2026-12-20; its own column 🏰 on the 👥 table: every officer may look by default, ✏️ there lets them change it): everyone sorted by TROOP LEVEL and split into groups under chosen leaders. Two lists at the top: "Our kingdom's Castle Battle" = the members of ONE alliance, the one picked with NXS | nxs at the top (each alliance has its own groups); "KvK Castle Battle" = the members of both alliances + our kingdom's top players from the 🔭 Scout file. A player's level = the HIGHEST of their three troop types as fetched (T1–T10, TG1–TG5); nothing is worked out, no strength, no rating. Inside a level the order is infantry level first, then archers for an ⚔️ attack group or cavalry for a 🛡️ garrison group, then the third type. A player whose three types are equal shows as a name only; otherwise the lower types are written after the name (🛡️ infantry, 🐎 cavalry, 🏹 archers). 👥 Groups: ➕ add a group → name, leader, ⚔️ / 🛡️, tick the levels it takes, "How many" (empty = no limit). Groups fill from the top one down (▲ ▼ change the order); each takes its ticked levels, best sorted first, until full; the rest falls to the next group; "Not in a group" lists who is left. Tap a name → move that player into a group by hand (dashed outline), back to automatic, or 🚫 not coming. Changes save by themselves (encrypted file, shared by all officers). 📋 Copy gives plain English text for Discord or the game. 📋 Plan at the top: each list keeps several named plans — pick one, name it, ＋ New plan, ⧉ Copy this plan, 🗑 Delete plan. Besides 📋 Copy (text) there is 📊 Copy as a table (paste into Google Sheets: one column per group — the group name, the leader under it, then the joiners, each as [alliance]name) and ⬇️ CSV. Players whose troop level was not fetched are listed under "No troop level fetched".
[cb] - 📊 CASTLE BATTLE GROUPS, TABLE MODE (2026-12-30, Sherry: the officers plan these lists in Excel and need to see them that way): two buttons at the top right of 🏰 Castle Battle groups, 🗂️ Cards and 📊 Table — the same plan drawn two ways; on a computer the table is shown first, on a phone the cards; the choice is kept on the device. The table works like a spreadsheet: one column per team, rows Section (e.g. Castle Rally, South Turret), Team, Leader, then the names one per row. Click a cell and type (names of our list are suggested while typing); arrow keys, Tab and Enter move; drag or Shift+arrows select several cells; Ctrl+C / Ctrl+X / Ctrl+V copy, cut and paste, also whole blocks to and from Excel or Google Sheets; Delete empties cells; Ctrl+Z undoes; double-click or F2 changes a cell. Typing in the empty column on the right adds a team. A typed name that matches exactly one player of the list is linked to that player and shows the troop level next to it; any other text (a player of another alliance) stays as typed, with a dotted underline. A column that was filled automatically by troop level is shown in italics; typing in it turns what it shows into a hand-made list that keeps its order (its ticked levels are cleared). Guidelines for the battle go in the text box under the table. 'Not in a group' is listed below: click a cell, then a name there, to put that player in. 📊 Copy as a table and ⬇️ CSV give the same layout. Saved like the cards (needs ✏️ on the 👥 table). PEOPLE LIST (2026-12-31): a click on a leader or name cell opens a people list next to the cell — a search box, the players not yet in a team first, then the ones already in a team with that team's name; a click on a name puts that player in the cell and moves one row down; typing in the cell filters the same list; ✕ or Esc closes it. A change no longer moves the page or the table back to the top. UNI (2026-12-31): the KvK Castle Battle list also holds the members of the alliance UNI (players move there for the KvK Castle Battle), read from the daily alliance file: name and Power only, the troop level shows ? unless the roster or 🔭 Scout also has that player; they appear after the next daily roster run once UNI has members.
[ranking] - 🔁 PEOPLE WHO CHANGE ALLIANCE STAY ON THEIR PLAN (2026-12-25, Sherry: members move between NXS and nxs): a player ticked on a plan stays on THAT plan's list — ranked, placed in the tables, counted — after moving to our other alliance; the row is filled from the other alliance's roster and shows "→ NXS" or "→ nxs" after the name. A plan that did not tick the player does not show them. Only a ticked player who is in neither of our two rosters is listed as "🚪 Left the alliance" above the table. Also: how the roster is sorted (by rank position, or by a column such as R rank) is one setting for both alliances on the device.
[ranking] - 📊 Ranking → roster list: "X1" after a name = one no-show on the 📋 Attendance lists (one per battle day, Legion 1 + 2 together; starters only; excused and subs not counted; a list nobody has been ticked on yet is skipped); 2 or more = red "🚫 Blacklist X2" (no-show blacklist, since 2026-12-08). Long names are cut with … so the 🟡 button stays visible.
[ranking] - 📊 Ranking → "🗂️ Recover plans" (找回計畫, admins only, next to 🕘): every shared plan the server has saves for — deleted plans too — with every saved version (time UTC, who saved, how many ticked, replies, battle-table rows); Restore puts that version back as the current plan for everyone (nothing is lost; another version can be restored later). Up to 1000 saves per plan are kept. If a plan's ticked list or table vanished, an admin restores it here. Same window: "📜 Old GitHub saves" (舊的 GitHub 存檔) — until 10/30 plans were saved in a GitHub file (older open pages kept writing there for a while); pick one of its saves, see every plan in it (ticked, replies, table rows) and Import one as a new shared plan (name + ↩).
[ranking] - 🪪 MEMBER CARD (2026-12-07, Sherry): tapping a person's name in 📊 Roster, 🔭 Scout or 👀 Watch opens one card for that person (in Roster the rest of the row still ticks). It shows, from what is already fetched: Basics (power, Town Center, kills, VIP, Migrant Score, Mystic Trial, city coordinates, troop levels); the five profile heroes with level, stars, ⚙️ exclusive gear level and the four hero gear pieces (each: enhancement level, then + Mastery Forging level; red box = Red Gear, gold box = Mythic Gear); Governor Gear when the player has not hidden it; KvK points (rank and points overall and per day, with the rank across both kingdoms); Event results (rank and score on each fetched event board the person is on — only the top 100 of a board are fetched, so no line = not in the top 100); With us (first seen, earlier names, power and kills over time — only for officers who may open 👀 Watch); Kingdom ranks (each kingdom board with value and rank). Nothing about last login or online. The same card opens from any name in ⚔️ Battle (KvK strength table, 🎯 opponent intel, Swordland lists, ⚡ Opponents now search) and 🎯 Hunt: for people outside our alliances it is filled from whatever has been fetched — ⚡ Opponents now, 🔭 Scout, the daily kingdom snapshot, kingdom board rows, event and KvK boards — so a person we only know from a board gets a short card (board values and ranks only), and someone never fetched shows only the name.
[ranking] - ⬇️ Export member data (📊 Roster, small button under the page title; ADMINS ONLY; Sherry 2026-11-28): saves one JSON file (nxs-members-<date>.json) to the admin's own device with everything the stats source gives for NXS and nxs members (power, town center, leaderboard scores, heroes with stars and gear). It is for working out rally strength outside the site (fitting those scores against the measured Bear rally leaders). Nothing is uploaded or shown to anyone else; last-login / online fields are left out.
[ranking] - 📊 Ranking → ④ Battle table in every language (Sherry 2026-11-01): 📢 Use in a new announcement (under 🖼️ Make image) carries the picture (English, for Discord) AND the table itself as data ([[table:data/ann/….json]]); the site shows that table in each reader's language — all 12 — with fixed translations written in advance (data/battle-terms.js: official building / event names, every Swordland and TAC draft note, the reminders), never machine-translated. Player names stay as they are; a sentence that isn't in that list (typed or changed by hand) shows as written. Korean uses the Korean members' own wording (공격조 / 수비조 / 지원팀, A조–D조). Each building (🔱: each team) is a card; above it "🙋 Who are you?" — a reader picks their name and every other card hides (🔱: their team in every stage), their name lit up; remembered on that device; "Show everyone" in the menu or the 👀 Show everyone button next to it brings all back. Changing how the table looks also changes announcements already posted (the site draws it when opened).
[ranking] - ⚔️🔱 The table's own text in every language (Sherry 2026-12-13): building notes, Stay-behind notes, the 🔥 Tanks text and extra reminders that the fixed word list can't translate are machine-translated once when the announcement is sent (📢 Post shows "Translating the table's own notes… n/11") and stored in the table file; readers then see them in their language. If that step fails the lines stay in English and the announcement still goes out.
[ranking] - 📊 Ranking → ④ Battle table: "⚔️ Swordland rules draft" fills Phase 1, Phase 2 and Stay behind from the ranking (subs left out; Phase 2 joiners by area — Royal Stables team → Hall of Reformation, Bell Tower team → Mercenary Camp, the Sanctum teams stay); Phase 1 (2026-11-15): #1 Royal Stables (defenders #5 + #7), #2 Bell Tower (#10 + #8), #3 Sanctum near enemy (#6 + #12 — the stronger team, by attacker, always goes to the enemy side), #4 Sanctum near home (#9 + #11); one shared Phase 1 note: teleport and solo attack, rally if needed, defenders hold and do NOT move, joiners join every rally / collect loot / gather at the Undercellars, TC below 30 stay in the safe zone, keep all marches busy, if attacked teleport before it lands; Abbey 1–4 (targets 4-1 … 4-4, shown at 4.1 … 4.4 on the announcement map) always copy a Phase 1 team — Abbey 1 = Sanctum near home, 2 = Royal Stables, 3 = Sanctum near enemy, 4 = Bell Tower: change people in Phase 1 and the Abbeys follow (their boxes can't be edited); note: no teleport, attackers & defenders send their second march, joiners teleport for loot; Phase 2 (changed 2026-12-27, the 12/27 Legion 1 plan): the four attackers and the four strongest defenders move up — Sword Shrine #1 + #2 attack, #5 + #6 defend, all joiners, double rally as needed to capture; Mercenary Camp #3 + #7 with the Bell Tower joiners, Hall of Reformation #4 + #8 with the Royal Stables joiners (same area, so those joiners are listed in Stay behind too); note for all: once secured, attackers group as a team and go where help is needed, defenders hold and do not leave. Stay behind (2026-12-27): the other four Phase 1 defenders, one a building — #9 Sanctum near enemy, #10 Sanctum near home, #11 Royal Stables, #12 Bell Tower — placed by the draft and edited freely; the joiners of all four buildings copy that building's Phase 1 joiners (🔗, "✏️ Adjust here" frees a cell). With fewer than 12 people Phase 2 is filled first and Stay behind stays short. The draft also puts the four attackers (#1–#4) in 🔥 Tanks when no Tank was picked by hand before (2026-12-27); 🔭 Scout & Coordinator stays hand-picked. The people list ends with "⏳ Not confirmed / 🔁 subs": never put in by a draft, but can be dragged in by hand when people are short. The old Version picker (Version 2 = Armada's notes with names), the ✨ draft-by-rank button and 📥 Paste text → table were removed 2026-11-15; Clear table and ↩️ Undo sit right above the table. 📌 Important reminders (Milk 2026-11-01): rally leaders use the 2K gem buffs (attack, lethality, defence, health, deployment); at least 2 players on buildings 1, 2 and 4; if 3 or 7 is hit focus on recapturing (El's feedback), never trade a core building for kills; reinforce immediately, join your assigned pair; garrison leaders don't abandon buildings — appoint a strong garrison captain before leaving; joiners scan the entire map for loot from flipped buildings, send unused weak marches to the Undercellars, keep all marches busy. A table with the old default reminders gets the new ones on the next ⚔️ Swordland draft. The picture (with the plan's name on top) and the Excel file merge the same note on rows next to each other into one cell and make rows tall enough for their text; "🎮 For in-game chat" (複製到遊戲聊天) starts with short roles messages (no emoji — the game doesn't show them; "A = Attacker, D = Defenders"; as few messages as fit — the game refuses a message over 512 characters, so each is kept to 500 and a phase split over two repeats its header with (cont.); e.g. "① Stables: A Nia. D ΔRMΔDΔ, BOO | joiners", PHASE 2 (15m) …, then "STAY BEHIND: All P1 defenders stay! …"; buildings keep their own numbers: ① Stables, ② Bell, ③ Enemy / Home Sanctum, ⑦ Shrine, ⑤ Merc, ⑥ Hall (Milk 2026-11-01: say Merc, not Camp), ❗All P1 defenders stay! 2nd march abbey), then the longer per-building messages; ↩️ Undo next to the plan picker; 🕘 Version history (版本紀錄): the last 1000 saves of each plan — pick one to put the plan back (↩️ Undo cancels); "📱 Battle table last edited on this device" brings back a table that was made on that phone/computer but never reached the shared plan. 🔢 2026-11-18: under every box in "copy for game chat" the page now shows its length as "N / 512"; a message over 512 is marked in orange with "⚠️ over the game's 512 characters — shorten it or split it" (only the roles summary is split by itself; a building's message, the Stay-behind list, the reminders and the map text are as long as their text).
[ranking] - ⚔️ SWORDLAND STAY BEHIND FOLLOWS PHASE 1 (2026-11-29, ELR): in the ④ battle table of a plan drafted before 2026-12-27 the Stay behind rows copy their building's Phase 1 defenders automatically (the two Sanctums also copy their joiners); a draft made since then copies only the joiners (all four buildings) and has its own defenders, like Abbey 1–4 copy their team; those cells start locked (🔗) and change with Phase 1. Since 2026-12-26 each such cell has "✏️ Adjust here": from then on that cell keeps its own people (drag, ×, + text as usual) and no longer changes with Phase 1; "↩︎ Same as … again" in the cell copies Phase 1 again (the people put there by hand are replaced). A new draft always starts linked. Abbey 1–4 stay locked. Older plans link by the building name.
[ranking] - 🔱 TAC MAP (2026-11-28, Sherry — the officers asked for it): the picture beside ③ for 🔱 Tri-Alliance Clash is now one labelled map for both Version 1 and Version 2 — every building numbered A1–A31 / B1–B31 / C1–C31, the Temple in the middle (+1,800/min), the transit hubs circled blue and the three Garrisons (A24 / B24 / C24) circled red. From the Korean community cafe.naver.com/kingshot1 (their watermark is kept). Only the picture changed: the TAC draft text still follows Version 1 / 2.
[post] - 🗺️ UPLOAD A MAP (2026-12-26): in 📢 Post, every live battle announcement in the link-only list has "🗺️ Upload a map": pick a picture (for example a route map an officer drew) and it replaces the map under the battle table in every language. The text, the table and the link stay. For the map drawn on the roster page use "Put this map in the published announcement" there.
[ranking] - 🔱 TEAM NUMBERS (2026-12-26): the officers renamed the Tri-Alliance Clash teams from A / B / C / D to 1 / 2 / 3 / 4 (Team 1 = the old Team A, and so on). ③ groups, the "🔱 TAC plan draft" and a new table now say Team 1–4; plans saved before keep the names they were saved with, and the team names can still be typed in "Teams (columns)". The battle terms have both the lettered and the numbered lines, so tables read the same in every language.
[ranking] - 📋 UPDATE THE PUBLISHED ANNOUNCEMENT (2026-12-26, Sherry: "make updating easier later" — publishing a changed table again made a second announcement and the old one had to be deleted by hand): after 🖼️ Create picture on the battle table (⚔️ Swordland Showdown or 🔱 Tri-Alliance Clash), the picture window has "📋 Update the published announcement" next to "📢 Use in a new announcement". It opens 📢 Post, where each live battle announcement of the same event in the link-only list gets a "📋 Put the new table here" button (the one of the same Legion is highlighted). Only the table (its picture and its data, with the lines translated again) changes; the title, the other text, the map and the link stay, nothing has to be deleted, and members are not asked again which Legion they are in. The new table shows on the site in about 2–3 minutes. If no battle announcement of that event is up, publish it as a new announcement instead.
[ranking] - 🔱 TAC CORNER LABELS (2026-11-28, ELR asked — people don't know their directions): above the 🔱 map, officers pick our corner this time, read from the game's Tri-Alliance Clash screen (the colours never move: blue = top left, red = top right, purple = bottom; Not set = plain map). The map then shows US on our corner and CLOCKWISE / COUNTER-CLOCKWISE on the two enemies, black & white (going counter-clockwise on the map: bottom → top right → top left). ⬇️ Download map saves the labelled picture to post in game / Discord. "📢 Put this map in the published announcement" (2026-12-26, Sherry) under the map changes only the map of a 🔱 battle announcement that is already up: it opens 📢 Post, where each live 🔱 announcement in the link-only list gets a "🗺️ Put the new map here" button; the text, the table, the translations and the link stay, and members are not asked again which Legion they are in. Only for people who may post announcements; if the announcement has no map right under its table, nothing changes and it says so. Set once before each battle, not live; kept with the plan, so a shared plan shares it. ④ table picture → "Use in a new announcement" carries this labelled map (or the plain A / B / C map when no corner is set) into 📢 Post, under the table.
[map] - 🗺️ Map → 📋 Outpost plan → Sanctuary Battle part: "🎁 What we'd get" (拿到的話可以得到) lists which reward each target gives — for the phase picked on the 🎁 Fortress & Sanctuary rewards card (this week's by default). The ⭐ Priority list also shows each one's reward when no reward was typed.
[map] - 🗺️ Map → 🎁 Fortress & Sanctuary rewards → "🏛️ Sanctuary split proposal" (遺跡分配提案, 2026-11-22): a link to sanctuary-split.html, a page meant to be sent to the other NAP alliances (English / 中文; opened by link only, not in the site menu, no member data). It is a phase-by-phase route (redone 2026-11-23), because of how the game works: a Sanctuary an alliance held in the previous phase is signed up again automatically, and each phase it can sign up for ONE more — so a group changes at most one Sanctuary per phase, and a Sanctuary is worth taking when it stays useful several phases in a row (Sanctuary 12 is useful in phases 1–6). Each group keeps two, two are free for all each phase; Fortresses stay as they are (NXS 2, RED 3, NRD 4, ESA 1). For each group the page counts how many of its 16 rewards in the season are "useful" — by default 1h General Speedups, the three 12h buffs and Advanced Teleporters; shards, Hero XP, epic shard chests and skill books are not ticked — how many new sign-ups it needs, and the phases with nothing useful. A new season starts empty — nothing is signed up automatically in phase 1 — so every group has one Sanctuary in phase 1 and two from phase 2 on (15 rewards in the season). Three views: "Buffs to the top 3" (the main one, the rule proposed in the NAP chat 2026-11-23: every 12-hour combat buff goes to NXS, RED or NRD, which follow the buffs with their one new sign-up per phase and also take most other useful rewards — NXS and RED share the best equally, as the NAP asked on 2026-11-24: the Damage and Deployment buffs are split between the two (RED 4 Damage + 2 Deployment, NXS 3 Damage + 4 Deployment — RED gets the extra Damage and gives one Deployment for it), RED also takes the Health buff of phase 4 so both end on 7 buffs, NRD gets the other 6 Health buffs (an alliance can add only one Sanctuary per phase and the buffs move every phase, so nobody can take more than one buff in a phase); all three have 15/15 useful rewards (the rest of theirs are 1h speedups and Advanced Teleporters); ESA 3/15 and IDN 4/15 useful, no buffs; phase 1: NXS takes Sanctuary 12 (Deployment), RED 8 (Damage), NRD 4 (Health). Distance only breaks ties — rewards come first: from each group's Plains HQ a group rallies from home when its Sanctuaries are within 350 km; otherwise ✈ marks the Sanctuary its free Sanctuary Teleport goes to, and the other one is reached from there or from home; the table has a "Phases from home" column; NXS keeps Sanctuary 12 as its anchor in phases 1–6), "Even split" (softer: NXS 14/15, RED 12, NRD 11, ESA 9, IDN 7; ESA and IDN keep some buffs) and "Same as now" (every group takes back the Sanctuaries it holds today). The summary table has a Buffs column (of the season's 20). A table shows who holds which Sanctuary in every phase (★ = newly signed up) with the game's reward icons and amounts, a small table "Where the 12-hour buffs are" shows which Sanctuary gives the Health, Damage and Deployment buff in each phase and who holds it (the buffs move to the next Sanctuary every phase: Health 4 → 1 → 2 → 3 → none → 1 → 2 → 3; Damage 8 → 5 → 6 → 9 → none → 5 → 6 → 7; Deployment 12 → 9 → 10 → none → none → 9 → 10 → 11), and a list says who signs up for a new one in each phase. The ticks for what counts as useful can be changed and the numbers follow.
[map] - 🗺️ Map → 🎁 Fortress & Sanctuary rewards → "✏️ Update rewards" (更新獎勵, officers with ✏️ Map rights): the special reward of each Fortress / Sanctuary can rotate every round, so pick each one's reward and amount from the in-game Battle Rewards screen ("✍️ Other" adds a reward by name). Seen 2026-12-25 (Season 4 Phase 5, Sherry's game screenshot): Fortress No. 1 now gives Hilde Shard ×420 where Season 3 gave the Saul Shard; everything else seen in that phase was unchanged, and seen 2026-12-29 (Phase 6): Fortress No. 2 gives Hilde Shard ×420 instead of Saul too, the rest of what was visible unchanged; both changes are in the built-in list (the other Saul / Jabel rewards were not seen and are left as they were — they may have changed too, probably because of the new hero generation; check the game). Every phase (1–8) of a season has its own rewards: a "Phase" picker on the card shows any phase (this week's by default, worked out from the date: one phase a week, changing Saturday 00:00 UTC; Season 3 Phase 5 = 2026-10-24 to 10-31). A phase nobody has saved shows the Kingshot Wiki table as the default (it matched the game for phases 3 and 5); ✏️ Update rewards saves the in-game list for that phase, which then wins. The card says where the list comes from: ✅ checked against the game (who · date) or 📖 Wiki default, not checked yet.
[plan] - 🚩 Territory → 🧼 TERRITORY ONLY (2026-11-24, Sherry: thick frames and text made it hard to judge the territory): a chip "🧼 Territory only" (只看領地) in the row of layer chips above the map. On: everything else is hidden (Outposts, HQ markers, names, cities, resource nodes, frames) and every tile is one flat colour for who holds it NOW, layers included — blue NXS, green nxs, grey the farm nXs or another alliance, dark background = nobody. Standing banners are a small darker tile, HQs a darker 3×3, planned banners a hairline dashed square (they do not colour land until built), Bear Traps a thin brown square, the banner picked for its layer a thin yellow ring. Tapping a banner and the 🗂️ layer list still work, and the colours follow at once. Tap the chip again for the full map; leaving 🚩 Territory turns it off.
[plan] - 🚩 Territory → 🗂️ LAYER LIST (2026-11-24, Sherry: too many things on the map to tap the right banner): a folded card "🗂️ Layers — everything that overlaps the other alliance" (圖層清單) under the cards, for NXS and nxs alike. One row for every banner or HQ (standing or planned) of NXS and nxs whose territory overlaps the other alliance's, sorted by Y then X, with the three layer buttons ⬆ On top (built first) / Normal / ⬇ Underneath (built later) — the same setting as the layer buttons shown when a banner is tapped on the map. Under each row: how many of the shared tiles each alliance holds with the layers as set now, so the effect of a change shows at once. Save the plan as usual afterwards.
[plan] - 🚩 TERRITORY PAGE (2026-11-14, 領地規劃; Sherry: the map had too many functions mixed together): everything about banners moved from 🗺️ Map to its own tab 🚩 Territory (officer-x7k2p9.html#plan) — the 🚩 banner planner, 📌 banners to take down, the banner check and big reshuffle, the resource node layers and tables, the 🏫 Academy and the per-banner layers. It shows the same map picture. The 🗺️ Map page is for looking only: Ruins, Outposts, alliance buildings, the Outpost plan, and the banners standing now; it does NOT show planned banners, to-take-down marks, the Academy or resource nodes — unless the switch "📡 Show this plan on the 🗺️ Map page" at the top of 🚩 Territory is on (saved with the plan; then they show on the Map as look-only). Both pages read the same saved plan. PAGE LAYOUT (reordered 2026-11-14, top to bottom): one tool row "Tapping the map places:" (a single choice: nothing / 🚩 NXS banner to build / an Academy item / another alliance's banner or HQ, plus typed X Y ➕ Add and the switches ⛰️ Obstacles, existing banners, 🏴 other alliances) → the map → the selected item right under the map (NXS banner box or Academy item box) → 🌾 Resource nodes card (NXS now, plan effect, and the Academy's table together) → 🚩 banner list (planned, to take down, downloads) → 🏫 Academy card (name, what can't be built, Bear Trap check) → banner check / reshuffle → Academy roster → the 📡 publish switch at the bottom. WHO (2026-11-14, later the same day): the page labels the two alliances by their tags only — "NXS" (the main alliance) and "nxs" (the Academy); it does not print 主盟 / 學院 / Academy. The first row of the tool card is "Planning / looking at: [NXS] [nxs] [🏴 Other alliances]"; the second row "What to place:" lists only that alliance's things (NXS: banner to build; nxs: [Plains] / [Badland] HQ, standing banner, banner to build, Bear Trap now / planned, city spot; other alliances: their banners / HQs, for corrections). The 🌾 Resource nodes card and the cards below follow the choice: NXS → its nodes now + what its plan changes, the 🚩 banner list and the banner check; nxs → the same two resource tables for nxs, the nxs card and the nxs roster. Tapping a banner of the other alliance on the map switches the choice to it. SAME TOOLS FOR nxs (2026-11-14): with nxs picked, (1) SWITCHING A NODE OFF works for nxs too — turn on a resource layer and tap one of nxs's nodes (white frame), or tap it in the "switched off" list of the resource card; it stops counting for nxs everywhere (its own list, saved with the plan, separate from NXS's); (2) the BANNER CHECK and BIG RESHUFFLE card shows "· nxs" in its title and runs on nxs's own HQs, standing and planned banners, city spots and Bear Traps, with NXS's banners and HQs treated as another alliance's land; "📌 mark all to take down" and "➕ add to the plan" then write to nxs's lists, not NXS's. Switching NXS ↔ nxs clears the last result. OVERLAP COLOURS (2026-11-14): tiles covered by both alliances are painted on top of the banners by who keeps them — green = nxs keeps it (e.g. an nxs HQ set ⬆ On top shows green over the NXS banners that cross it), blue = NXS keeps it.  Where one alliance's land covers the other's, the covered part is not shown (the overlapped tiles are painted solid in the keeper's colour) — except that the middle of every item of the alliance currently picked (banner tile, HQ, Bear Trap, city) is always drawn on top, so it can still be seen and tapped. nxs's labels are always on the top layer. Whatever is selected — an NXS banner, an nxs item or a member's city — gets the same pulsing yellow ring on the map. A tap selects the thing whose middle (banner tile or building) is NEAREST to the finger, whichever alliance it belongs to — within about a fingertip (2–5 tiles depending on zoom), not anywhere in its territory square; only at exactly the same distance does the alliance being planned win. Zooming in makes it easier to hit the right one. MEMBERS ON THE TERRITORY MAP (2026-11-14): the switch "🏠 Members & Bear Traps" in the tool row (on by default) draws on the 🚩 Territory map: NXS members' cities now (white squares) and NXS's Bear Traps now (brown), the 🐝 Hive move plan if there is one (dashed yellow = planned city spots, dashed brown = planned Bear Traps, dashed blue = planned HQ), and nxs's members from its roster (light green). Tapping one shows whose it is and its coordinates under the map. They are for reference only — moving them is done on 🐝 Hive / 🗺️ Map, not here. MOVING A SELECTED ITEM: change the X or Y number in the box under the map and the item moves on the map at once (for nxs items too — no need to press "Fix"; Enter also works). NO ALLIANCE-WIDE BUILD ORDER: the old card "Overlap — first built keeps the tile" with two selects was removed (Sherry: bad logic); overlap is decided banner by banner with ⬆ On top / Normal / ⬇ Underneath on NXS banners and Academy items, and on the same layer NXS keeps the tile. Ignore older lines that mention choosing whose land came first. 🚩 Territory also draws the ground each building takes (2026-11-14): the building itself as a dark square (Outpost 3×3 tiles, Fortress / Sanctuary 6×6, from its X, Y) and, dashed orange around it, the square where no banner can stand (Outpost 15×15, Fortress / Sanctuary 60×60, plus the ring around the King's Castle, X and Y 586–613). On 🚩 Territory, tapping an Outpost, Sanctuary or Fortress only shows what it is (name, level, buff, coordinates, 📋 copy); its status buttons (🎯 Target / ✅ / ⚔️), timer, contest list, priority and rewards are on 🗺️ Map only. 🚩 Territory has its own row in 👥 (nobody by default except admins); wherever older lines say "🗺️ Map → 🚩 banner planner", that card is now on 🚩 Territory.
[plan] - 🚩 Territory → 🏫 ACADEMY ROSTER (2026-11-14, 學院名單（參考）, folded card at the bottom): the Academy's members (alliance "nxs", kingdom 2189) with rank, Power, TC and city coordinates, fetched with each roster update; reference only, never mixed with the NXS roster, ranking or Hive tools. Sort by name / Power / TC; "📍 Show their cities on the map" draws their cities in light green; tapping a coordinate jumps there. If the card says there is no roster yet, the daily update has not run since this was added.
[plan] - 🚩 Territory → 🚩 banner plan → "⬇️ Download banner coordinates (CSV)": every banner the map shows now (the banner file plus officers' saved edits: built / demolished / moved) and the 🚩 planned ones, as a Kingshot Mapper CSV (type,X,Y,label,#color,seq) that can be imported there. Label NXS = checked in game, NXS? = estimated from the territory picture, plan = planned, not built yet. Use it to count banners or check for missing ones. "⬇️ Download other alliances' banners (CSV)" does the same for the 🏴 other-alliance layer (label = their tag, their HQs included).
[plan] - 🏴 OTHER ALLIANCES' BANNERS ARE HIDDEN (2026-12-07, Sherry): 🚩 Territory shows no other alliances' banners or HQs at all for now — neither a banner file nor the ones officers added by hand (those stay saved in the plan, just not shown). So the ⚔️ Outpost contest list and the route planner do not know about other alliances' land. A later reading may bring back only the top-5 alliances, their farms / academies, and UNI.
[move] - 🚚 Move → "👥 Member positions" (成員位置, at the top of the 🚚 Move page; it used to be on 🗺️ Map): ONE map for the whole move — our block drawn like the in-game map (every member's city, Bear Traps, HQ, banners, mountains/lakes from the map). Search a name or tap a city for X:Y and a copy button. The map opens centred on our Alliance HQ now; "📍 Our HQ now" (我們的總部) and "🧭 New HQ" (新總部, with a moving plan) jump there. Cities far from both our HQ and the plan (more than 60 tiles away, e.g. a member who moved elsewhere) are not drawn; they are listed above the map as "Far from our HQ" with their X:Y. Editors: tap a city to change name / X / Y, or "📋 Paste positions" (one per line: name X Y; the box opens with the current list — fix it and press "Replace all"), then 💾 Save. Names are kept exactly as typed; blue = found on the roster, orange = not found. With a moving plan loaded, the plan is drawn on the same map as a blueprint: dashed squares = planned city spots (name shown; green once that member is there), numbered banners = road (R1…), early hive banners (P1…), stage 1 (S1-…, BT2 side) and stage 2 (S2-…, BT1 side) — solid with a green rim once our banner stands there; dashed HQ + its 15×15 and dashed Bear Traps = their new place; other alliances' territory shaded; ✖ = another alliance's banner we must take down (green ✓ once ticked). A legend sits under the map.
[plan] - 🚩 Territory → TERRITORY PICTURE RETIRED, OTHER ALLIANCES HIDDEN (2026-11-14): the old stitched territory picture (🛰️ layer) is gone, and so is the "N tiles are someone else's" check that read it — it was out of date. Territory now comes only from what is on the map: NXS's HQs and banners, the Academy's, and — only while the 🏴 other alliances layer is switched on (off by default, their banners are not kept up to date) — other alliances' banners. While that layer is off, other alliances are ignored by every count and check; a resource node that is really theirs is switched off by hand (tap the node with its resource layer on). Mountains, lakes and the no-build zones around buildings are still checked.
[map] - 🔗 CAN TAKE and 🎯 TARGET (2026-11-21, Sherry; the same for NXS and nxs): an Outpost has one of these marks. 🔗 Can take (可佔領, solid light-blue ring) is worked out by the page and never saved: the alliance's own standing banners or HQs touch the Outpost. 🎯 Target (目標, dashed yellow ring) is set by hand and means "we are building banners toward it, not there yet". When the banners get there a 🎯 Target shows as 🔗 Can take by itself (the 🎯 button stays lit; nothing saved is rewritten, and if the banner goes away it is a target again). ✅ Ours and ⚔️ Vulnerable set by hand always win over both. 📋 Outpost plan lists "🔗 Can take" above "🎯 Targets", and the "after" column of the buff table counts ours + can take + targets. Clear on a 🔗 Outpost leaves it 🔗 while a banner still touches it.
[plan] - 🎯 TARGETS ON 🚩 TERRITORY (2026-11-21): the card "🎯 Targets to build toward" (above the nxs card) lists the Outposts marked 🎯 by hand that the alliance being planned does not touch yet, each with what the route planner says: "N more banners", "planned banners reach it" (the banners to build already get there), "no route" or "no territory yet". Tap one → the Outpost is selected on the map and its banner route is worked out (purple, in build order), ready for ➕ Add to the plan. An Outpost's box on 🚩 Territory also has "🎯 Set as target" / "🎯 Remove target" next to the 🧭 route button (needs Territory edit rights). The target marks are shared with 🗺️ Map: set on one page, seen on the other; save with 💾.
[plan] - 🌾 nXs IS OUR FARM, nxs IS THE SECOND ALLIANCE (Sherry). THE TWO TAGS WERE SWAPPED IN THE GAME ON 2026-11-23: from 2026-11-21 to 2026-11-23 the second alliance was called nXs and the farm nxs; now the second alliance is "nxs" (all lower case) and the farm is "nXs" (capital X). Older announcements, notes and chat messages may still use the names the other way round — go by what the alliance IS (second alliance / farm), not by the spelling in an old text. The second alliance of NXS is "nxs" — everything on the officer page that says nxs (the 🏰 NXS | nxs switch, 📊 Roster, 📋 Attendance, 🐝 Hive, 🕵️ Watchlist, 🐻 Bear plan cards, 🗺️ Map ownership, the daily roster fetch) is about nxs, and nxs started empty on 2026-11-21: it is a different alliance from the farm, not a rename of it. What was PLANNED for nXs is reused for nxs (Sherry 2026-11-22): on 🚩 Territory the banners to build, Bear Traps, planned Bear Traps and city spots of the old nXs set were copied to nxs once, and the 🐝 Hive move plan of nxs starts as a copy of the one nXs had; the standing HQs and banners of nXs stay the farm's, so a copied banner that hung off nXs land shows as not connected until the HQ / banners of nxs are entered there. The old nXs is now our farm. On 🚩 Territory a card "🌾 nXs (our farm)" sits under the nxs card: nXs's banners and HQs saved before the change stay on the map (olive, dashed outline) and keep their tiles, so NXS's and nxs's banner plans treat those tiles as taken and an Outpost they touch lists nXs as a contester; nothing is planned for nXs (no banners to build, no check, no resource table). The card also lists "Outposts nXs is connected to" (every Outpost its banners or HQs touch; tap one to jump to it; 🔵 = NXS is connected to it too, 🟢 = nxs too) — kept on purpose (Sherry 2026-11-21): the farm occupies an Outpost first and the main alliance takes it over right away, which makes the vulnerable time much shorter. The nxs card has the same list for nxs, "Outposts nxs is connected to" (🔵 NXS too, 🌾 nXs too, ⏳ with a dashed button = only after the planned banners of nxs are built). On 🗺️ Map, the standing HQs, banners and Bear Traps of nxs and of nXs are always drawn, also when "show this plan on the Map" is off (that switch only hides planned things: banners to build, banners to take down, planned Bear Traps). An editor can tap one of its banners or HQs to select it and press 🗑 Remove, or add a banner / [Plains] HQ / [Badland] HQ by typing X and Y and pressing ➕ Add. nXs's old roster, member history, move plan, plans, attendance lists and Bear Trap marks are kept in storage but no longer shown.
[plan] - 🚩 Territory → 🏫 ACADEMY (2026-11-14, 學院 — NXS's second alliance, the Academy, named "nxs"; say "Academy" / 學院, never "farm" or "branch"; card between the 🚩 banner planner and the 🌾 banner check): NXS's second alliance (the Academy) on the same map, drawn in green. Editors give it a name and choose what a tap on the map places: 🏯 Plains HQ or 🏯 Badland HQ (the Academy has both kinds, like NXS; 15×15 territory each), 🏳️ a standing banner (7×7), 🚩 a banner to build, 🐻 a Bear Trap as it stands now, 🐻 a planned Bear Trap position, or 🏠 a member's city spot (2×2). Instead of tapping, the coordinates can be typed (X, Y, ➕ Add) — type the coordinate the game shows for that building (for the 3×3 HQ and Bear Trap and the 2×2 city that is the corner tile the game names; a tap on the map uses the tapped tile as the middle of a 3×3). Tapping an existing Academy item selects it: its X / Y can be corrected (Fix); Remove; for a standing banner "📌 To take down"; for a planned banner "✅ Built"; for a planned Bear Trap "✅ Moved here". The card shows the counts, says for every Bear Trap whether its 3×3 lies inside the Academy's territory (planned traps are checked against the territory after the Academy's plan — an alliance building has to stand on its own alliance's land), and a table of the Academy's resource nodes now / after its plan / change / per hour. The Academy's land never counts as NXS land (NXS resource counts, the banner check and the reshuffle treat it like another alliance), and NXS land never counts for the Academy. Used e.g. to plan moving one of the Academy's Bear Traps next to the main hive: lay the Academy banners needed to reach the spot, then place the planned trap and check it reads "inside the Academy's territory". Saved inside the encrypted plan (💾), so every officer sees it. LAYER PER ITEM (2026-11-14): the two selects in the Academy card are only the default. Each Academy [Plains]/[Wilderness] HQ, standing banner and planned banner can be set on its own in its selected-item box: "⬆ On top (built first)" = it keeps the tiles it shares with NXS, "⬇ Underneath (built later)" = NXS keeps them, "Default" = follows the card. Items with their own layer show a small ⬆ / ⬇ on the map. Standing things always come before planned banners. NXS banners (standing and 🚩 planned) have the same three buttons in their own info box once the Academy has anything on the map, so both sides sit on the same scale: ⬆ beats Default beats ⬇; when both are on the same layer the card's default decides. CAN'T BUILD THERE (2026-11-14): nothing can stand on a mountain, a lake or a resource node. A 🚩 planned NXS banner on such a tile shows "❌ Banner tile is a mountain / a lake / a resource node" in its row; an Academy item (banner 1 tile, city 2×2, HQ and Bear Trap 3×3) that touches one is drawn red with a ✕, named in the selected-item box, and listed under "❌ Can't be built where they are (n)" (tap a chip to jump to it).  OVERLAP = FIRST COME, FIRST SERVED (game rule, Sherry 2026-11-14): a banner may not stand inside another alliance's territory, but its 7×7 may overlap it at the edge; the banner built first keeps its whole square and a later one only gets the tiles still free. The map hands out tiles in that order: land standing now first ("Land standing now that overlaps belongs to" NXS / the Academy), then the planned banners ("Planned banners are built first by" NXS / the Academy), each plan in its own list order. Every count follows it — NXS's and the Academy's resource nodes now / after, the Bear Trap check, the 🚩 planner's "+N tiles" and "N tiles already belong to the Academy". Tiles both alliances cover after the plans are drawn strong blue (NXS gets them) or strong green (the Academy gets them), with the two totals in the card.
[plan] - 🚩 Territory → 🌾 OUR RESOURCE NODES NOW + SWITCHING A NODE OFF (2026-11-14): the 🚩 banner planner card always shows a small table "Our resource nodes now" — per kind (🍞 Bread, 🪵 Wood, 🪨 Stone, ⛏️ Iron) and in total: how many nodes we hold and what they give per hour (3,600 each), to compare with the Alliance Warehouse in game (its "+…/h" under each resource). A node counts when ≥ 3 of its 4 tiles are in our territory and not in another alliance's. Because our picture of other alliances' territory is incomplete, a node can be counted that is really theirs: turn on that kind's resource layer, then tap the node on the map (editors) — it is drawn faded with a red ✕ and from then on counts nowhere (this table, the plan effect table, the 🌾 banner check, the big reshuffle); tap again, or tap its chip under "Switched off (n)", to switch it back on. With a resource layer on, our own nodes have a white outline, others a dark one, and a tap on one of our nodes toggles the node instead of selecting the banner under it. Saved with the plan (💾), same for every officer.
[plan] - 🚩 Territory → 🌾 PLAN EFFECT ON RESOURCE NODES (2026-11-13): in the 🚩 banner planner card, as soon as there is at least one 🚩 planned banner or one 📌 banner noted to come down, a small table shows what the plan does to our alliance resource nodes — per kind (🍞 Bread, 🪵 Wood, 🪨 Stone, ⛏️ Iron) and in total: Now, After, Change, and the change per hour (each node gives 3,600 per hour). Now = our HQs + every standing banner; After = the same without the 📌 banners and with the 🚩 planned ones. A node counts when ≥ 3 of its 4 tiles are our territory; tiles inside another alliance's territory never count. Under the table (Sherry 2026-11-13: the question is how well the banners are used, not the short-term cost): the banner count before → after, resource nodes per banner before → after, and one line for the change — "each extra banner brings X nodes", or "k fewer banners, N more nodes". Scale to read it by: resource nodes sit so far apart that one banner on its own holds 1 node at most (only 25 spots in the whole kingdom give 2), so 1 per banner is the ceiling for a lone banner; more than 1 per extra banner means the new banner finishes nodes our territory already half covers — the best kind of spot. Roads to Outposts and banners for city spots hold few or none, which is why the alliance as a whole sits near 0.5 per banner. It updates with every edit, before saving. It does not check that a planned banner is linked — the planner's own warnings do that.
[plan] - 🚩 Territory → 📌 BANNERS TO TAKE DOWN (2026-11-13, 想拆): a note for banners that will come down later. Tap one of our standing banners on the map → "📌 To take down" (again = "↩️ Keep it"). It is drawn with a red dashed frame and a ✕, and listed in the 🚩 banner planner card as "📌 Banners to take down (n)" (tap a coordinate to jump to it). The banner check and the big reshuffle count those banners as already gone, and both have "📌 Note all of these to take down" under their own lists of banners that aren't needed / come down. When the banner is really demolished in game, press 🗑️ Demolished — it leaves the list by itself. Saved with the plan (💾), so every officer sees the same notes; map editors only.
[plan] - 🚩 Territory → 🌾 RESOURCE NODE LAYERS (2026-11-13): under the layer chips there is a "Resource nodes" row with four switches — 🍞 Bread (yellow), 🪵 Wood (green), 🪨 Stone (light grey), ⛏️ Iron (brown). Each shows that kind's nodes on the whole map as small 2×2 squares (off by default, any mix can be on); zoom in to see them against the banners. Data: the kingdom's 6,497 nodes (kind and position only, no level). Where the kinds are: centre of the map = mostly stone and iron; 150–300 tiles from the centre = all four equal; beyond 300 = mostly bread and wood, almost no iron.
[plan] - 🚩 Territory → 🔄 BIG RESHUFFLE (2026-11-13, 大洗牌; second button on the banner-check card): a from-scratch plan with the banners we have. It keeps only the banners that hold members' city spots, Bear Traps, any Outpost we touch, Fortress / Sanctuary chains and the links between them (the "skeleton"), frees every banner that only holds resource nodes, and lays those out again greedily: most resource nodes per banner, kinds weighted by the 33 : 33 : 22 : 12 use (and "Most wanted now"), close to home first, inside the "Farthest from home" limit; a spot where a banner already stands gets a bonus so it isn't demolished and rebuilt next door. It shows: now vs reshuffled (banners, nodes, kinds with %), three markers — the same number of nodes as now with fewer banners, the result with today's number of banners, the whole list — the banners that come down, and the build list best first (✓ = stays where it stands; framed row = today's number of banners). "Extra banners to try" adds that many on top. ✕ on a row leaves that node out (another alliance has it / that road is not possible) and runs again; editors can send the new banners up to a chosen total to the 🚩 planner. Red frames = come down, orange numbers = new. It is a plan for the officers to adjust by hand, not an instruction; positions partly estimated, check in game.
[plan] - 🚩 Territory → 🌾 BANNER CHECK FOR THE KINGDOM NOW (2026-11-12, 旗幟檢查 — 現在的王國; card under the 🚩 banner planner): same check as the Hive one but on the whole map and for today's state, not the moving plan — our HQs (15×15) + every banner standing on the map (7×7 each, linked to an HQ), members' cities and Bear Traps where they are now, Outposts we touch all kept. 🔍 Check banners lists standing banners that aren't needed (taking them down loses no city tile, Bear Trap, resource node, Outpost or link — take down in game, then mark 🗑️ demolished) and where extra banners add the most resource nodes (a node counts when ≥ 3 of its 4 tiles are our territory), best first, with options like "5 more banners → N more nodes". On the map: red frame = not needed, orange number = suggested; map editors can add the first k suggestions to the 🚩 banner planner. Under the totals, both checks show what kinds of resource nodes we hold: 🍞 bread · 🪵 wood · 🪨 stone · ⛏️ iron (the node data has the kind only, no level). ⚖️ "Even out the kinds, close to home first" (ticked by default, Sherry 2026-11-13): the ➕ extra banners then go first for the resource kinds we are shortest of compared with how we use them — one Alliance Banner costs bread 33 : wood 33 : stone 22 : iron 12 (Alliance Warehouse refund list, 2026-11-13: 21,780 / 21,780 / 14,520 / 7,920), and every alliance resource node gives the same 3,600 per hour, so the nodes we hold should follow that ratio rather than be equal; the card shows our share of each kind next to it (a node of the kind we lack most counts up to 3×, of the one we have too much of down to 0.35×, updated after every banner) and for spots near home — home is the middle of our members' cities (without city data, the first HQ; a second HQ far from the hive does not count as home). "Farthest from home" (default 80 tiles, 0 = no limit) is a hard limit for new banners, and inside it a spot 60 tiles away counts half. The card also lists the nodes within that distance we still don't hold, by kind — so one can see when the kinds we lack simply aren't nearby — building a banner means sending troops there. Each suggestion shows the kinds it adds and its distance from home; the options list shows the kinds after that many banners. Unticked = simply the most nodes per banner. "MOST WANTED NOW" (both checks, 2026-11-13): a drop-down — by the ratio (default) or one kind 🍞 / 🪵 / 🪨 / ⛏️; nodes of the chosen kind count 4× for the extra banners and the swaps, e.g. 🪵 when the warehouse is short of wood. 🎯 STRICT RATIO (tick box, both checks and the reshuffle, 2026-11-13): a resource kind whose share of our nodes has already reached its part of 33 : 33 : 22 : 12 is no longer a reason for a new banner — only the kinds still below their share are (in practice bread and wood). The list then ends sooner when those kinds run out inside the distance limit; nodes of other kinds that a banner happens to cover still count as ours. It cannot take away what the kept banners already hold. ✕ LEAVE A NODE OUT (editors, both checks, 2026-11-13): when the resource node behind a suggestion is in fact already held by another alliance (our data of other alliances' territory is incomplete), tap ✕ on that row (the ➕ extra banners and the 🔀 small moves both have it) — its nodes are left out and the check runs again; "N nodes left out · Put them back" undoes it. The list is kept on that device only. 🔁 SWAPS (both checks, when ⚖️ is ticked; Sherry 2026-11-13): banners whose only job is holding resource nodes of a kind we have plenty of (measured against the 33 : 33 : 22 : 12 use) — taking one down loses no city spot, Bear Trap, Outpost or link — paired with the extra spot of the same number in the ➕ list: "take down X,Y (gives up 🍞) → build at #k X,Y (gets 🪵)". Same number of banners, kinds closer to what we use; a swap is only listed when the new spot gives at least as many nodes. Up to 10; yellow dashed frames on the map. Findings to weigh, not orders. 🧹 HEAVY OVERLAP (both checks, folded list, 2026-11-13): banners with 30% or more of their tiles also under another banner or an HQ and no resource node that depends on them — typically where a road to an Outpost bends around another alliance's banners. Up to 40, most overlapped first, with the %; grey dashed frames on the map. It only points at stretches worth re-laying by hand (same road with fewer banners, or nodes picked up on the way) — the site does not re-route roads by itself; the officer tries a new layout with 🚩 planned banners + 📌 to take down and reads the plan table (nodes per banner). 🧵 FAR LINES (Map check only, Sherry 2026-11-13): runs of 3+ banners that hang off the rest by one link (or that our list can't link to an HQ), start at least half the "Farthest from home" limit away and end beyond 1.5× that limit (40 / 120 tiles by default), have no suggested extra banner hanging on them, and touch no Outpost at all (an Outpost our territory touches counts as ours whether it is taken yet or not), city spot, Bear Trap or Fortress / Sanctuary zone — e.g. what is left of a road we gave up. Up to 3 are listed, longest first (purple on the map): banners and distance, the resource nodes the line holds now by kind, and what up to 20 of those banners would bring near home instead. It is a comparison for the officers to weigh, not an instruction to demolish. 🔀 SMALL MOVES (both this check and the Hive one): banners that could move up to 6 tiles to complete more resource nodes while losing no city tile, Bear Trap, node, Outpost or link — and every neighbour the banner touches now still touches it after the move — listed From → To with + nodes (blue frames on the map; in the Hive check the plan's banners can be moved with one tap); the ➕ extra banners are worked out as if these moves were done. The 🚩 planned banners are counted as part of the layout too (shown with 🚩 when one of them isn't needed — just remove it in the planner); a banner already built in game should be marked ✅ built in the planner so it becomes a standing banner. Linking rule (Sherry, seen in game 2026-11-12): territories that meet at an edge OR only at a corner are linked — used here, in the Hive check and in the 🚩 banner planner. Every standing banner is treated as linked (it stands in game; our banner list has gaps because part of it is read off the territory picture), so the check never reports "not linked" banners: a banner is "not needed" only if taking it down also leaves every group of banners in one piece; chains that reach a Fortress / Sanctuary zone are kept too. Groups are counted twice — exact contact and "up to 2 tiles apart" — because estimated banner positions are a tile or two off; a banner is only called not needed (or movable) when neither count changes. Results should be checked in game. It needs the member positions, so it only shows after the officer data is unlocked.
[move] - 🐝 Hive → 📥 LAYOUT WITH BOTH ALLIANCES (2026-11-24): a Kingshot Mapper file that holds NXS and nxs together is split by the tag on each item — label "nxs" (exactly, small letters) = the second alliance, "NXS" = the main one; an item with another label (e.g. "Bear Trap 1") goes to the alliance of the nearest tagged city. Since the tags were swapped nxs sits north of NXS, so the old Y 704 line is only used for a file whose banners / HQ / traps carry no tag. Load the same file once on NXS and once on nxs; each side takes only its own cities, banners, HQ and Bear Traps, and names already placed on a spot that still exists stay.
[move] - 🐝 Hive → 🎯 FINE-TUNE THE SPOTS (2026-11-24, Sherry): planned city spots can be changed one by one on the map, without loading a new layout file — for NXS (e.g. the places by BT3, where members sit a tile off) and for nxs (broken territory, only a few places need planning). Tap a planned spot → besides the name box there is "Move this spot to X / Y" + Move, "🗑 Delete this spot", and, when a member sits on it but not exactly, "📍 Move the spot to where <name> sits now". Tap a member's city that sits on no planned spot → "📍 Make this a planned spot" (the spot is made at their X:Y with their name). The "➕ Add / change a spot" row also adds an empty spot when only X Y is typed. Why it matters: only members on a planned spot show on the public "Where's my spot?" page, and 📌 Keep where they are only matches people sitting on a planned spot — so a spot that is a tile off must be moved to be matched. Places nobody needs to be told about simply get no spot. Save afterwards (💾, or it saves by itself).
[move] - 🐝 Hive → 🚩 CHANGE A PLAN BANNER (2026-12-07, Sherry: she moved a standing banner on 🚩 Territory and the old one stayed on the hive map): the banners of the moving plan are their own list, separate from the banners that stand in the game (🚩 Territory). Officers who may edit 🚚 Move tap a plan banner on the 🐝 map: X / Y + "Change" moves it, "Remove from the plan" takes it out; its ✅ built tick follows it. It saves by itself like the rest of the plan. So a banner moved in the game needs both: move the standing one on 🚩 Territory and the plan one here.
[move] - 🐝 Hive → REAL TERRITORY (2026-11-24, Sherry): the 🐝 map now shades the land the alliance really holds now (blue for NXS, green for nxs). It is taken from 🚩 Territory: standing HQs and banners, with the "built first / built later" layer each banner was given where NXS and nxs overlap — so the hive plan follows the territory as drawn there. For everything 🐝 works out, "our territory" = tiles really ours now + tiles of plan banners / plan HQ that nobody holds yet; a plan tile that really belongs to the other alliance or someone else does not count. Used by: the 🌾 resource count under the map and each node's ours / not ours mark, the plan picture, and a new line under the map — "⚠️ N planned city spots are not fully on our territory" with their X Y (or ✅ when all are). To change the territory, change it on 🚩 Territory (banners, layers); 🐝 follows.
[move] - 🐝 Hive → 🚚 Alliance move → 🌾 BANNER CHECK (2026-11-12, 旗幟檢查; Sherry: "no wasted banners, all coverage to Outposts, as many resources as possible"): works on the moving plan's new HQ (15×15) + the plan's banners + every banner standing on the 🗺️ Map now (7×7 each, linked to the new HQ; unneeded ones are listed in two groups — in the plan (can be taken out with one tap) and standing now (take down in game, then mark 🗑️ demolished on the Map); the Hive map stretches to show every banner it lists; other alliances' territory never counts as ours). Tap 🔍 Check banners: (1) ✂️ banners the plan doesn't need — taking them out loses no city-spot tile, Bear Trap tile, resource node (a node is ours with ≥ 3 of its 4 tiles), touched Outpost or link; (2) ➕ extra banners, best first — each row one more banner with the nodes it adds and the running totals, plus an Options list ("k more banners → n more nodes"), so officers can choose between the lean plan and "a few more banners for more resources"; when no single banner reaches a node it proposes a linking banner plus one. Warnings: plan banners not linked to the HQ, and Outposts we hold that the plan's territory doesn't touch. The map shows red rings (not needed) and orange numbered squares (suggested). Editors: ✂️ Take them out of the plan / ➕ Add the first k to the plan, then 💾 Save. It never moves city spots, Bear Traps or the HQ, and no banner goes on an Outpost / Fortress / Sanctuary zone, a mountain, a lake, a resource node or another alliance's land. It is a suggestion from our map data (resource nodes and other alliances' banners can be a little off) — check in game before building.
[move] - 🐝 Hive → 👥 Member positions → ✏️ RENAMED (2026-11-12): a member who only changed their name is matched by player ID and the 🕵️ Watchlist name history (and MightPulse Records), so they are no longer listed as "on the roster but not on the map". The ✏️ Renamed line lists old name → new name; "✏️ Use the new names" (map edit right) renames them on the map and in the moving plan (planned spot and ✅ done keep), then saves.
[move] - 🐝 Hive → 👥 map and moving plan (Sherry, 2026-11-05): drag the map with the mouse (on a phone, swipe as usual); after every change (a tap, putting someone on a spot, a ✅) the map stays where it was instead of jumping back to the HQ. 🔍 Zoom: the － / 100% / ＋ buttons above the map (100% = back to normal), Ctrl / ⌘ + mouse wheel, or a two-finger pinch on a phone; the 🖼️ PNG is always full size. 🌾 Resource nodes (bread / stone / iron / wood, 2×2, the whole kingdom map from Kingshot Mapper's built-in data, data/resources-2189.json — so they show wherever the next hive is) are drawn on the 👥 map and in the PNG: solid with a green rim when at least 3 of their 4 tiles (75%) lie inside the moving plan's territory (its HQ 15×15 + banners 7×7) — then the node counts as the alliance's; faded/dashed when not. Tap one for its X:Y and coverage; the line under the map counts ours by type. When the page opens, the map is centred on the NEW HQ of the moving plan (our HQ now if there is no plan); 📍 Our HQ now / 🧭 New HQ jump between the two. 💾 Auto save: 👥 Member positions and the moving plan save by themselves about 8 seconds after the last change (and at once when the page is closed or hidden) — for officers with the edit right and the GitHub key; 💾 Save still saves right away. If two officers edit at the same time, the last save wins, so agree who edits.
[move] - 🚚 Move → putting members on the plan by tapping (成員分配): with a moving plan loaded, officers with the move edit right tap a dashed planned spot on the 👥 map; a box under the map shows the spot X:Y, a name field and the list of members not placed yet — tap a name (or type it, ✓ Put here) and the next empty spot nearby is picked so a row fills quickly; "Empty this spot" takes the name out; a member put on a new spot leaves their old spot empty. Then 💾 Save. (Members can also be named in Mapper before exporting, or one by one with "➕ Add / change a spot".) There is NO automatic placing of members yet (not decided whether it will be manual or automatic): the box under the map says so — "🤖 Placing members automatically isn't set up yet … Want it automatic? Ask Sparrow." If an officer asks for automatic placing, tell them to ask Sparrow.
[move] - 🚚 Move → TAP A CITY ON A PLANNED SPOT (2026-11-11, Sherry): when a member’s city sits on (or overlaps) a planned spot, tapping it shows who was PLANNED on that spot ("🧭 Planned here: …", the person you change) and "Sitting here now: …" with "👤 Edit … position" to open the person sitting there. Officers with the move edit right get the usual put-a-name box for that spot. Everyone can tap dashed spots to see the planned name. 📌 KEEP WHERE THEY ARE (將錯就錯, Nia’s rule, as Sherry set it 2026-11-11): a card above the moving table for editors. THE HIVE LAYOUT NEVER CHANGES — same city spots, same X:Y, same number; only NAMES move. EVERY member of ours whose castle now sits on one of the hive's city spots (overlaps a planned spot) gets the spot their castle covers most — whether they had a planned spot before or not (latest 📍 positions, even before ✅ Use these positions; matched by roster member even if the name is spelled a bit differently). Places that are not a planned city spot don't count: people sitting there keep their old spot (if any). An owner whose spot someone else took and who sits on no spot is listed (no spot now) so officers place them. At the same time BT1 / BT2 marks follow the side of the plan each member’s spot is on (closer to the plan’s Bear Trap 1 or Bear Trap 2); members ticked for both are left alone; the BT changes are in the same list. A list asks first, then 💾 save. 🏠 HQ FOLLOWS THE MOVE: once the HQ step in the moving steps is ticked, the plan’s new HQ is used as our HQ on 🗺️ Map (marker, territory, distances) and on the 👥 map; untick = the old HQ comes back (data/kingdom-map.js keeps the old one).
[move] - 🐝 Hive → CHANGED GROUP (2026-11-18, Sherry; after a Bear Trap time vote people change group): a member ticked for ONE trap (BT1 or BT2) whose planned spot is on the OTHER trap's side gets a pink frame on the map with the group they are in now, and is listed in the line "🐻 Changed group — their spot is still on the other trap's side" under the map. Those are the people whose spot has to change; give them a spot on their own trap's side and the frame goes away. Not listed: members ticked for both traps, BT3 members, members with no tick. A spot's side = the nearest Bear Trap: the plan's BT1 and BT2 and, for NXS, also BT3 (the trap shared with nxs; since 2026-11-25) — so a member sitting next to BT3 who is ticked BT1 or BT2 is listed, and 📌 moves their tick to BT3 instead of BT1 / BT2. Careful: 📌 (use where they are now) sets the ticks back to the side of the spot, so change spots before pressing it. Only the frame and the list are new; city colours are as before (green = on the planned spot, blue = in the plan but elsewhere, orange = not in the plan).
[map] - 🌾 Banner check for nxs (🚩 Territory with nxs picked) — where its hive is (2026-11-18, Sherry: it started from the Wilderness HQ and listed the hive's banners as not needed): the check now takes nxs's hive from 🐝 Hive itself — nxs members' cities now, the spots of nxs's move plan (also the empty ones people will move to) and its Bear Traps — so a banner that holds any of those is needed. "Home" (what far / near is measured from) is the middle of the move plan's spots; with no plan, the Bear Trap. Of nxs's HQs on the Map, the one nearest to home counts as the first (the Plains HQ the hive stands on). NXS's own check is unchanged.
[move] - 🐝 Hive → NXS / nxs switch (2026-11-15, Sherry): two buttons at the top of 👥 Member positions. "nxs" (2189 nxs, our second alliance) opens nxs's OWN hive plan, planned the same way as ours: positions come from the daily nxs roster (look only, can't be edited here), its own plan file, its own 🐻 BT1 / BT2 marks (since 2026-11-24: nxs's BT1 = their own trap, nxs's BT2 = the Bear Trap shared with us = our BT3; before that it was the other way round); nxs has its own "📍 Update positions" (same as NXS: press Update Map for 2189 on MightPulse first; nxs's positions are used right away, nothing to save — the daily roster also brings them); the 🌾 banner check, move steps, the public "Where's my spot" switch and 📐 auto plan are NXS only. NXS's marks have a third box BT3 = the Bear Trap shared with nxs: BT3 people live on our side and go over for it (more than one box can be ticked; BT3 is green, two or more = purple). A Kingshot Mapper layout with both alliances (cities labelled "NXS" and "nxs", same colour) is split by the tag on each item (see 📥 LAYOUT WITH BOTH ALLIANCES); of nxs's two Bear Traps the one next to NXS's cities is the shared one and becomes nxs's BT2. Import it on each side (📥) to get that side's spots, traps, HQ and banners. 📥 Importing a new layout KEEPS who was already placed: a name stays when its X Y is still a city spot in the new file; ✅ moved ticks and ticked banners still in the plan stay; names whose spot is gone go back to "not placed yet" and the message lists them.
[move] - 🐝 Hive → the moving table (每人一列的搬家表) with a plan loaded: every roster member is a row with TC / TG (MightPulse level 35 = TG1, 40 = TG2), Power and two boxes "BT1 · BT2" — left = Bear Trap 1, right = Bear Trap 2 (Sherry & Nia, 2026-11-05). Ticked rows, and their planned spots on the 👥 map, turn blue (BT1), orange (BT2) or purple (both). Above the table: the two lists (strongest first) with 📋 Copy, and who has no new spot yet. The marks are one shared list kept on the server (not part of the plan file); officers who can edit Hive can tick (📊 Roster no longer shows them). In the 🧭 box that opens when you tap a planned spot, the "Not placed yet" names are grouped the same way: BT1, BT2, both, no BT mark.
[move] - 🐝 Hive → "📤 Export CSV (Kingshot Mapper)" (匯出 CSV, under the moving table, Nia & Sherry 2026-11-05): downloads the moving plan as a Kingshot Mapper CSV (lines type,X,Y,label,#color,seq — no header line, Mapper rejects one) — every city labelled with the member placed there (empty spots "NXS"), Bear Trap 1 / 2, HQ, banners with their step labels, KILL banners. Open it in ksmapper.pages.dev for the next relocation, or load it here again with 📥. "⇄ Swap BT1 / BT2" (對調 BT1 / BT2, next to it, Hive editors): turns the plan's Bear Trap 1 and 2 the other way round when the Mapper file had them swapped; the members' 🐻 BT marks do not change. Saved like any plan change (auto save). "🖼️ Save as image (PNG)" (存成圖片, next to it): downloads a sharp PNG of the plan drawn like Kingshot Mapper (member names, X,Y, Bear Traps, HQ, banners; BT1 blue / BT2 orange) to post on Discord. "📍 Public page Where's my spot?" box (公開網站「我的新位置在哪？」): shows whether the public page is shown or hidden; Hive editors press 🌐 Show / 🙈 Hide (it is hidden until opened; the change reaches everyone in a few minutes). Also: tap any city, planned spot, HQ or Bear Trap on the 👥 map and a small box right next to it shows the name, X:Y and TC / TG.
[move] - 🚚 Move → "📐 Auto plan from a Mapper layout" (從 Mapper 自動規劃, at the bottom of the 🚚 Move page): load a Kingshot Mapper CSV of a new hive (Export → CSV; its city, beartrap, hq, banner, resource and obs rows) or paste it. The site works out TWO roads of banners to the new HQ's 15×15 and lists both in the table: one starting from our Plains HQ today (its block of banners) and the shortest one from any of our banners; the road from our HQ is used by default, the other is drawn dashed, and "🔀 Use the other road" swaps them. Works anywhere on the kingdom map (searches up to about 300 tiles around the new HQ; mountains, lakes and no-build zones are known for the whole map, other alliances' banners only where the site has them, resources only from the CSV) (fewest banners; each joins the one before, centres ≤ 7 tiles apart; never on mountains, lakes, no-build zones, resources, buildings or inside another alliance's land), sorts the drawn banners into stage 1 (BT2 side, built right after the HQ moves) and stage 2 (BT1 side) in build order, and checks: cities / Bear Traps / HQ / banners on mountains, lakes, no-build zones, resources or inside another alliance's land (their banners in the way are listed to take down), overlaps, banners not joined to our land, HQ on Fertile Land (not allowed) or its 15×15 reaching Fertile Land (risky). Table: HQ, nearest Fortress and distance, cities on Fertile Land, cities inside our land after the HQ / stage 1 / stage 2, cities per Bear Trap, average distance to the trap, farthest city from the HQ, road banners in order, stage banners, banner budget (now + new vs 285, how many old ones to take down), other alliances' banners in the way, problems, move order. Drawn like the game (turned 45°) with a legend. Editing: pick a pen — ⚫ Road, 🟡 Stage 1, 🟠 Stage 2, 🧽 Remove, 🏯 Move HQ — and tap the map (a new banner, or change / remove the one tapped); ↩️ Undo, 🔄 Auto road again, 🔄 Re-sort stages, − / + zoom. ⬇️ Picture (PNG) = map + legend + table for Discord, ⬇️ Blueprint CSV, ➡️ Use as moving plan = loads it into 🧭 Move steps (then 💾 Save there; needs the move edit right). "Plan:" list (計畫) like the Ranking tab's shared plans: "🔒 Only on this device" is the officer's own draft (kept in that browser); "➕ Share as a plan" saves it under a name (encrypted, data/hive-plans-x7k2p9.json) so every officer with the 🚚 Move tab can pick it from the list and see the same map and table; changes to a shared plan save by themselves and others see them within about 15 seconds; ✏️ Rename / 🗑️ Delete; officers without the move edit right see shared plans view only (look and download). Several plans can be shared side by side (e.g. A and B) to compare.
[move] - 🚚 Move → "📘 Hive rules & tips" (蜂巢規則與技巧) at the top: HQ only in the Plains or Badlands ring, never on Fertile Land (沃土; in #2189 X and Y 450–749) or the Ruins ring — put it just outside the fertile edge; every banner must connect to the HQ; no banners in Outpost no-build zones; limits 285 banners / 100 member cities / 2 Bear Traps; a city counts only with all 4 tiles inside our territory; about 50 cities per Bear Trap; check the area for other cities, alliance buildings, mountains, lakes; move order HQ → banners outward from BT2 → members → Bear Traps last (members never move traps).
[plan] - 🏰 CURRENT ALLIANCE switch (2026-11-17): ONE "🏰 NXS | nxs" switch in the top bar of the officer page, for the whole page — the separate switches at the top of 🚩 Territory and 🐝 Hive are gone (🚩 Territory keeps only the 🏴 other alliances button, press it again to go back). The tabs split by alliance (📊 Roster, 📋 Attendance, 🕵️ Watchlist, 🗺️ Map, 🚩 Territory, 🐝 Hive, 🐻 Bear plan — marked by a coloured line under the tab, brown = NXS, teal = nxs) show the alliance picked there. (Since 2026-12-16 there is no "Shared by both" label any more.) An officer set to one alliance on 👥 has no switch. The switch is shown only to officers who can open one of those tabs.
[ranking] - 🏰 ROSTER PER ALLIANCE (2026-11-17): 📊 Roster is kept apart for NXS and nxs and shows the alliance picked with the 🏰 NXS | nxs switch in the top bar (a strip "🏰 Looking at: NXS / nxs" at the top of the page says which). Each alliance has its own member list (nxs: the daily nxs roster, with the same columns as NXS from the first roster update after 2026-11-17 — until then Mystic Trial, Migrant Score and Squad Power show "?" for nxs), its own shared plans (ticked people, registration replies, groups, battle table) and its own settings on the device; a plan made while nxs is picked is an nxs plan and never appears under NXS, and the other way round. Changing the alliance while 📊 Roster, 📋 Attendance or 🧾 Battle data is open reloads the officer page, so the two alliances are never mixed on screen. The 🟡 safe players list is one list for both (it goes by player ID). An officer set to one alliance on 👥 only reaches that alliance's plans and lists.
[attend] - 🚪 REGISTERED, THEN LEFT (2026-11-17) — Sherry: people come and go during registration, and someone ticked who then left used to drop off the lists without a trace when the roster updated. Now a ticked player who is no longer on the roster now STAYS on the plan — on 📊 Roster they are listed under the ✅ Registration line as "🚪 Left the alliance (N)" with their reply, where they are now, and a × to take them off; they are never ranked, grouped or put in the battle table. On 📋 Attendance a list made or updated from the plan keeps them with a 🚪 before the name; like everyone else they start as X (no-show), so one who had confirmed (✅ or 🟡) gets a miss, counted by player ID with their other misses. A list of the last 7 days that is saved also marks as 🚪 anyone on it who is no longer on the roster and did not show up. Under the event sheets a table "🚪 Registered, then left" lists them — one row per player ID (a new name or a later return does not hide them): name, ID, which events, their reply (✅ / 🟡 / ⏳ / ❌), and where they are now ("nxs" or "NXS" when they moved to our other alliance, else the alliance they were last seen in, "back" if they returned).
[attend] - 🏰 ROSTER PER ALLIANCE: 📋 Attendance is kept per alliance the same way — the lists, the attendance rates and the no-show counts are those of the alliance picked in the top bar; a new list belongs to that alliance and imports from that alliance's plans.
[attack] - 📋 RAW DATA ONLY (2026-12-09, Sherry: "只要去留那種能查到的資料就好 不用我們自己評估的 … 盡可能還原大家的原始資訊 越詳細越好"): the 🧾 Battle data tab shows only what the stats source gives. DELETED and no longer existing anywhere: the "Strength" number (Governor Gear + Hero Gear + Masters) and its estimate from Power, the 📊 Today's strength ranking, ⚖️ Super compare (two players, "N% stronger"), the 🧱 blocks / lines between about-equal people, the 📋 One line ("A ≈ B > C"), the "main fighters rank by rank" comparison in 🎯 KvK intel, and the mixed us-and-them 🗡️ Swordland ranking with ticks. If someone asks who is stronger, say the site no longer rates people — it lists each person's own numbers (board scores, heroes, hero gear, Governor Gear, troop tiers) for the officer to read. The Swordland plan's Squad Power estimate on 📊 Roster stays (it is for arranging our own Legions).
[attack] - ⬇️ DOWNLOAD OUR MEMBERS' BATTLE DATA (2026-12-22): on 🧾 Battle data → 🏰 Our kingdom, the button "⬇️ Download our members' battle data (JSON)" saves every NXS member's own fetched record (power by part, troops by tier, heroes, Governor Gear) as one JSON file on the device, for the analysis chat.
[attack] - 🏰 ROSTER PER ALLIANCE: on the 🗡️ Swordland card "our side" is the alliance picked in the top bar — its plans and its roster (labelled NXS or nxs).
[bearplan] - 👑 LEADERS ONLY + 📬 AUTOMATIC UPDATES (2026-11-27, Sherry): the 🐻 Bear analysis tab now draws only the leader cards — per trap the official A and B teams with their strength K as bars, non-leaders folded underneath. What we saw / suggestions, the leader list, where marches score most, each player, hero sets, totals per hunt and the full table are no longer shown (their data stays in the file). 📬 Under 📥 Update data an admin presses "🔑 Turn on (once)": the browser makes a key pair, the public half is saved in the repo, the private half is sealed for officers. From then on the analysis chat locks each update with the public half and the page opens it by itself — nobody pastes or presses save; the line there says "📬 Automatic updates are on" and when the last update arrived. Pasting under 📥 still works.
[bearplan] - 🏰 BEAR LEADERS PER ALLIANCE (2026-11-17): on 🐻 Bear plan the leader cards and the growth tables belong to one alliance and follow the 🏰 NXS | nxs switch in the top bar (strip "🏰 Looking at: NXS / nxs" at the top). NXS picked: NXS's traps and the whole report as before. nxs picked: only nxs's own cards — the observations, suggestions and detail table were worked out from NXS's rallies and are not shown; with no nxs card yet the page says there is no Bear Hunt data for nxs yet. The trap the two alliances share (NXS's Trap 3 = nxs's Trap 1) is ONE card, shown on both sides with its own title on each. Everything is in the same data file (📥 Update data, admins): a card with side "f" is nxs's, side "s" is the shared trap (titleF = its title on the nxs side), no side = NXS.
[map] - ⚔ TARGET THAT CAN BE CONTESTED NOW (2026-11-26, Sherry): an Outpost that is 🎯 Target or 🔗 Can take and, by its countdown, Vulnerable right now gets an extra orange ring with a ⚔ tag on the map, so it stands out from targets that are still Protected (yellow dashed ring = target, blue = can take). It appears and disappears by itself as the countdown runs. Reminder: an Outpost marked 🎯 Target by hand that has a countdown is now in the 📍 Outpost reminders too — 10 minutes before it turns Vulnerable, to the officers ticked 📍 on 👥 Officers, shown with 🎯 instead of 📍 and the text "A target Outpost turns Vulnerable in 10 min — get the attack ready". It comes from the saved plan (💾 Save plan), each alliance's officers get their own alliance's targets. An Outpost that is only 🔗 Can take (not marked 🎯 by hand) gets the map mark but no reminder.
[map] - 🎮 LIVE OUTPOSTS (2026-12-07, Sherry: "Outposts can update!"): a job reads from the game every 10 minutes who holds each of the 74 Outposts and when its Protected / Vulnerable time ends (alliances only). Since 2026-12-08 the Cloudflare Worker does this on its own timer (GitHub's scheduled job had skipped runs for about 12 hours on 2026-12-07); the GitHub file data/outposts-live.json stays as a backup and the page uses whichever reading is newer. 🗺️ Map and 🚩 Territory put that into the plan on screen for both NXS and nxs: an Outpost our alliance holds shows ✅ Ours · Protected or ⚔️ Ours · Vulnerable with the game's clock; one we had marked ✅ / ⚔️ but somebody else now holds loses the mark (a 🎯 Target mark stays); every other Outpost gets its holder's clock, so a 🎯 Target / 🔗 Can take shows when it turns Vulnerable. Tapping an Outpost shows a 🎮 line: [TAG] alliance name · Protected / Vulnerable / being captured · time left (clock time) · when the file was read. The game wins over hand-typed statuses and countdowns; typing still works but the next reading replaces it. The page reads the file again every 10 minutes while open. If the file is older than 3 hours (the job stopped) it is not used and the typed values stay. It does not make the plan "unsaved". The 📍 Outpost reminders use these clocks too. Fortresses and Sanctuaries are NOT in it (still by hand). The buff totals, ⚠️ buff conflict and Occupation Buff lists follow automatically.
[map] - 🔁 ONE CLOCK PER OUTPOST FOR NXS AND nxs (2026-11-26, Sherry): the two alliances' plans overlap — the same Outpost can be ✅ Ours for one and 🎯 Target (or 🔗 Can take) for the other, or a target for both. Its countdown is the same building's clock, so setting or clearing the time on one alliance (the NXS | nxs switch at the top) writes it for the other alliance too: NXS types how long its Outpost stays Protected, and nxs sees how long until its target turns Vulnerable, without typing it again. Only the time is shared — each alliance keeps its own marks and statuses, and marking ✅ / ⚔️ by hand still clears only that alliance's time. An Outpost newly marked 🎯 Target picks up the time the other alliance already has for it. Both are saved with 💾 Save plan as before.
[map] - ⏱ TIMER ON A TARGET (2026-11-24, Sherry): an Outpost marked 🎯 Target or shown as 🔗 Can take (someone else holds it) can have a timer too. Select it; under "Time left in game until it turns Vulnerable" (遊戲裡距離可爭奪狀態還有) type the in-game countdown (d h m) and press Set timer. Its card and its line in the 📋 Outpost plan lists then show the time left and the clock time (UTC and local). When the time has passed it shows "⚔️ Vulnerable now" and when it would turn Protected again; from then on the times are an estimate from the 72 h / 24 h cycle, because the cycle starts again when someone takes the Outpost — type the countdown again to correct it. Remove timer clears it; changing the mark (e.g. to ✅ Ours) also clears it.
[map] - 📋 Outpost plan lists — order and clock time (2026-11-19, Sherry): in the lists ✅ Held · protected and ⚔️ Held · contestable, the Outpost whose state switches soonest is first (so the one about to become contestable is on top); Outposts with no timer come last. Each Outpost is on its own line; beside its button, in small print, is the clock time of the switch, in UTC and in the reader's own time with its offset, e.g. 11/21 18:30 UTC · 11/22 02:30 UTC+8. The same clock time is on the selected Outpost's card.
[map] - 🏰 MAP OWNERSHIP PER ALLIANCE (2026-11-17): the 🗺️ Map picture, the buildings, the rewards and the 72 h / 24 h cycle are the same for NXS and nxs, but who holds what is kept apart, because in the game they are two alliances and whoever takes an Outpost has its buff. The 🎯 Target / ✅ Ours marks on Outposts, Fortresses and Sanctuaries, the countdown timers, the ⭐ priorities, the buff conflict check, the buff totals in the 📋 Outpost plan card and the distance to the HQ are those of the alliance picked with the 🏰 NXS | nxs switch in the top bar (strip "🏰 Looking at: NXS / nxs" at the top). A mark made while nxs is picked is nxs's and never shows under NXS. Both are saved in the same plan with 💾 Save plan. The 📍 Outpost reminders cover each alliance's own Outposts: an officer set to one alliance on 👥 is reminded of that alliance's only, everyone else (admins too) of both, no matter which alliance the NXS | nxs switch is on — each reminder then ends with [NXS] or [nxs] after the coordinates (2026-11-22).
[watch] - 🏰 TOWN CENTER UPGRADES SINCE KVK (2026-12-13, Sherry): a folded card "🏰 Town Center upgrades since KvK" on 🕵️ Watchlist, above "Left NXS". Opening it reads the daily roster versions since KvK ended (12/05; the first one after it is 12/06) and lists every member now on the roster whose Town Center level (TG included) went up: level then, level now (with the step inside a TG level, e.g. TG2-3), and when each step happened (UTC; a date range = between those two daily rosters), one per line. The events of the period that make people spend KvK resources (Alliance Brawl, Strongest Governor, Armament Competition, Officer Project, Kingdom of Power), with their dates from the game calendar, are listed once at the top. "📥 Excel" downloads it (events on top, then one row per step: member, ID, before, now, step date, step level; English). Someone who joined later is compared from their first day on the roster. Follows the 🏰 NXS | nxs switch.
[watch] - 🏰 WATCHLIST PER ALLIANCE (2026-11-17): 🕵️ Watchlist is kept apart for NXS and nxs and shows the alliance picked with the 🏰 NXS | nxs switch in the top bar (strip "🏰 Looking at: NXS / nxs"; changing it reloads the officer page). nxs has its own member list (the daily nxs roster) and its own history — first seen, earlier names, power and kills over time, and who left — which starts on the day the roster job first tracked nxs (2026-11-17 or the next daily update), so "before {date}" for nxs means before that day. The other alliances' member lists (where someone came from, similar names elsewhere), the records and the officers' notes (kept by player ID) are the same for both. The AI reads each alliance's roster, history and Outpost marks under separate headings ("ROSTER" / "nxs ROSTER" …): an officer set to one alliance on 👥 gets only that alliance's, everyone else both — say which alliance a figure is from.
[plan] - 🚩 NXS BANNER CHECK FOR nxs (2026-11-17) — Sherry: nxs's banner plan was not checked as strictly as NXS's (only "on a mountain / lake / resource node"). Now nxs's planned banners get the same per-banner check as NXS's, in list order: the tiles each one adds, the tiles in its 7×7 that already belong to someone else, ⚠️ not connected to nxs's territory (edge or corner; such a banner is inactive and later banners can't connect through it), ❌ the banner tile is inside NXS's or another alliance's land, on a mountain / lake / resource node, or in a no-build zone. Land = what stands now plus NXS planned banners marked ⬆ "built first" (the mirror of what NXS's check sees of nxs). The list "🚩 Planned banners — check" is in the nxs card on 🚩 Territory (tap the coordinates to jump there) with the total of banners and new tiles; a banner with a warning is drawn orange on the map.
[plan] - 🧭 BANNER ROUTE TO AN OUTPOST (2026-11-18) — on 🚩 Territory, while planning, tap an Outpost: the button "🧭 Plan the banners to here (NXS / nxs)" works out the banners still missing to reach it for the alliance picked at the top. It finds the fewest new banners from territory that is connected today (HQs, standing banners, planned banners that are connected) to a spot whose 7×7 touches the Outpost's 15×15, going around mountains, lakes, no-build zones, resource nodes, other alliances' territory and tiles that already hold a banner; banners already standing or planned on the way are used, so only the missing ones are counted. Between routes of the same length it takes the one covering more resource nodes we do not hold yet. The page says how many new banners it takes and the total against the limit of 285 (standing + planned + this route), or that the territory already touches the Outpost, or that no route exists. The route is drawn in purple in build order; nothing is added until the officer presses "➕ Add to the plan" (Cancel removes the preview), and it still has to be saved. Same day, the 🚩 banner check became one shared check for NXS and nxs: the order banners are tapped in no longer matters (a banner connects as soon as any chain of planned banners links it), meeting at a corner counts as connected (Sherry: seen in game) — also for who can contest an Outpost, where nxs is now listed too — and planned banners that are not connected or cannot stand (obstacle, resource node, no-build zone, another alliance's territory) are left out of the "After" column of the resource-node table. Leaving 🚩 Territory with unsaved changes now asks first (closing / reloading the tab, and the NXS ｜ nxs switch, which reloads the page).
[move] - 🐻 LOADING THE PLAN AGAIN KEEPS BT1 / BT2 (2026-11-18) — Sherry: NXS's BT1 and BT2 were the other way round again. Loading a Mapper file again took the Bear Trap numbers from the file, which undid an earlier "⇄ swap BT1 / BT2". Now, when the new file has the same two Bear Traps as the plan already had, the plan's numbers are kept, with the Bear Trap ticks; the HQ tick stays when the HQ spot is the same. If the numbers are wrong now: press ⇄ once and save.
[move] - 🐝 nxs MOVE STEPS READ nxs's OWN BANNERS (2026-11-18) — Sherry: nxs's move plan showed no progress. The move steps tick a banner by themselves (✅, greyed) when it really stands; for nxs this was looked up in NXS's banner list, so no nxs banner ever showed as built by itself, the new-HQ step compared with NXS's HQ, and the banner budget line counted NXS's banners. Now, while 🐝 shows nxs, "standing" = nxs's standing banners listed on 🚩 Territory, the HQ step is done by itself once nxs's HQ on 🚩 Territory is at the plan's HQ spot, and the budget counts nxs's banners. A banner that stands but is not on nxs's standing list can still be ticked by hand. The "moved d / n" member count compares each name on the plan with that member's city position in nxs's roster — a plan whose cities carry no names shows 0 / 0.
[plan] - 🐝 nxs PLAN BANNERS vs STANDING (2026-11-17) — Sherry: the banners of nxs's HQ move plan were being counted as if they stood. For NXS a banner of the 🐝 Hive move plan only counts as standing once it is ticked as built in the move steps; nxs now works the same way: an nxs plan banner ticked as built in nxs's move steps counts as a standing nxs banner on 🚩 Territory (territory, resource nodes, banner counts) by itself. And when banners of nxs's plan are in the nxs "standing" list without being ticked, the nxs card shows an orange box "🐝 N banners of the Hive move plan are listed here as STANDING…" with each one (tap to go there) and a button that takes them all off the standing list (then 💾 save the plan).
[move] - 🐻 nxs Bear Trap numbers (2026-11-17): nxs's traps on 🚩 Territory are kept in the order they were put on the map, so the numbers could come out swapped. Now, when nxs has a move plan, a trap standing where the plan has one takes the plan's number and the others fill the numbers left. In the NXS view the shared trap in the faint nxs layer is labelled "BT3" (NXS's name for it) instead of "nxs BT2" (the shared trap is nxs's BT2 since 2026-11-24). nxs's "📍 Everyone's position now" card also has the 🔄 Update roster now button (the same job refreshes both rosters).
[watch] - 🏰 "Our Academy / sister alliances" (NXS) / "Our main alliance" (nxs): the box next to the rival alliances lists the alliances that count as ours, so having been seen there is not flagged. For NXS it is its Academy (default: nxs, VZP); for nxs it is its main alliance (default: NXS, VZP — VZP is NXS's old tag).
[move] - 🏰 CURRENT ALLIANCE switch: 🐝 Hive follows the 🏰 NXS | nxs switch in the top bar (see 🚩 Territory); it no longer has NXS / nxs buttons of its own.
[move] - 🏰 "Planning now: NXS / nxs" strip (2026-11-17): on the two pages that are split by alliance — 🚩 Territory and 🐝 Hive — a coloured strip at the top always says which alliance is being planned (NXS brown, nxs teal) and the map / tool card has a frame in the same colour. In 🐝 Hive a save says which alliance it went to ("Saved ✅ … · 🏰 nxs") and an imported layout says which alliance it was loaded into. No other page mentions the alliance split — announcements, events, research and the roster are shared.
[move] - 🐝 Hive → 🤝 Shared Bear Trap box (2026-11-17), under the BT1 / BT2 / BT3 lists of the move table (shown once a plan is loaded): the trap both alliances use is BT3 for NXS and BT1 for nxs, so this one box lists everyone ticked for it — the NXS members ticked BT3 and the nxs members ticked BT1, each side by Power — with 📋 Copy for the whole list. The ticks themselves are still made in each alliance's own table.
[move] - 🐝 Hive map (2026-11-17): the OTHER alliance is drawn faintly behind the one you are planning — white dashed squares for its cities, banners, HQ and Bear Traps (labelled "nxs BT1", "NXS HQ" …), its plan when it has one, otherwise where its cities are now (The yellow "Y 704" border line was removed on 2026-11-24: nxs now sits north of NXS, so that line no longer exists.) It is only for looking: nothing of the other alliance can be tapped or changed from this view; switch NXS | nxs to plan the other one.
[move] - 🚚 Move → "📍 Where everyone is now" (2026-11-11): NEW OR LEFT MEMBERS: 📍 only looks up the members on the roster, so when someone joined or left, press "🔄 Update roster now" (same card, the full roster job, about 5 minutes) first, then 📍. ① open the MightPulse map and press Update Map ② 📍 Update positions — the Worker looks up only castle positions of every roster member in batch calls (not the whole roster). It can take up to about a minute (2026-11-18): the data source allows 60 players a minute, so the first half comes at once and the page waits for the next minute before asking for the rest, showing "50 / 98 read — the rest in N s" meanwhile (keep the page open). A member who still cannot be read keeps the position from last time, and the card says how many; the newest positions are also used by 🐝 Hive and the public 📍 Where's my spot? page. Logged-in officers see the same two buttons (map + positions) under the map on the public page; the stats site's name is never shown there. ③ check the changes ④ ✅ Use these positions. (Old text, outdated:) [move] - 🚚 Move → "📍 Positions from the roster" (從名單更新座標, the card at the top of the Move page): every member's castle X:Y comes with the roster (MightPulse, updated 4 times a day at 02:10, 08:10, 14:10, 20:10 UTC — the same data as 🕵️ Watch). MightPulse only knows new positions after someone presses "Update Map" on its map (https://mightpulse.com/map?kid=2189). After members move (a "members move" step that is the current ▶ step reminds you): open the MightPulse map, press Update Map, then "🔄 Update roster now" (立即更新名單) — about 5 minutes, the page updates by itself. It is ONE shared request: the same button sits on 🕵️ Watch, both start the same roster job and both pages get the new roster (not again within 10 minutes of the last update). The card lists the changes against 👥 Member positions: name, old X:Y → new X:Y, ✅ = now at their planned new spot. Members are matched by player ID (saved on each 👥 entry after the first ✅), else by the exact name — never by a look-alike name, so two members with almost the same name (e.g. two "GhOsT") stay two people. Names on 👥 Member positions that are no longer on the roster (left the alliance) are listed as "Not in the alliance any more" and removed by the same ✅ button (or "✅ Remove them" when nothing else changed). ⚠️ lists members with no position on MightPulse (left as they are). "✅ Use these positions" (套用這些座標, needs 🗺️ Map edit right) writes them into 👥 Member positions and saves, so the moving table and 🧭 Move steps tick themselves. Banners ticked by hand in 🧭 Move steps also count as standing banners on 🗺️ Map (and banners marked ✅ Built on 🗺️ Map tick the steps by themselves).
[watch] - 👁 OBSERVED PLAYERS (2027-01-01, Sherry): a folded card at the top of 🕵️ Watchlist, "👁 Observed players" (觀察的其他玩家) — players of OTHER alliances the officers keep an eye on, with what they did. It is the same list as the NXS Discord bot's /watch (add, show, open, remove; /watch show lists them 12 a page with ◀ ▶): a change on either side shows on the other. Each player: name, player ID, kingdom, alliance, Town Center, Power (filled in by a look-up from the ID), earlier names (typed, or kept by itself when a look-up comes back with a new name), why they are watched, a dated list of "what happened since", who added them and when. On the card: search by name, earlier name or ID; "Also the ones we stopped watching"; press a row to open it. With ✏️ Edit on 🕵️ Watchlist (👥 table): ➕ Add a player (player ID or profile link; name and reason may stay empty), ➕ Add what happened, ✏️ Edit (name, earlier names, reason), 🔄 Look up again, ⚪ Stop watching / 👁 Watch again (the record stays), 🗑 Remove (press twice; everything written about the player goes). With 👁 View: read only. The list is kept on the site's server only — not in a site file, and the assistant is NOT given its content: for who is on it, open the card. This is not the member table below it, which is about our own members.
[watch] - 🕵️ Watch → "🔄 Update roster now" (立即更新名單, under the update time): fetches every member from MightPulse again right away (power, Mystic Trial, castle X:Y…) — the same job as the automatic update (4 times a day: 02:10, 08:10, 14:10, 20:10 UTC); about 5 minutes, then the table updates by itself. Shared with the same button on 🚚 Move (one request, both pages get the new roster).
[move] - 🚚 Move (搬家, its own tab): only admins see it unless the 👥 table gives it. Load the moving plan: Kingshot Mapper (ksmapper.pages.dev) → Export → CSV file, cities labelled with member names (a .json from another planner also works; with several alliances in one file, ours is found by colour), "🧭 Move steps" (搬家步驟) and the moving table: each member's current X:Y → new spot (tap to copy), ✓ Moved, progress bar, "Only not moved yet". A member whose current position in 👥 Member positions already equals the new spot gets ✅ automatically. "➕ Add / change a spot" gives someone a spot or moves them; their old spot becomes free. "🧭 Move steps" lists the plan in order from the banner labels in the CSV: road R1… → early hive banners P1… / take down KILL banners → move the HQ → stage 1 S1-… → BT2-side members move → stage 2 S2-… → BT1-side members move → Bear Traps last; ▶ marks the current step. ✅ comes by itself when the map already shows it (our banner standing at that X Y on 🗺️ Map, the HQ / a Bear Trap / a member already at the new X Y); officers with the move edit right tap an item to tick it by hand, then 💾 Save. Under the steps: banners standing + blueprint banners still to build against the 285 limit, with a warning to take down old banners first when it is over. Blueprint CSV labels on banners: R1… road, P1… early hive banners, S1-1… stage 1, S2-1… stage 2, "KILL TTT" = another alliance's banner to take down; Bear Traps labelled "Bear Trap 1" / "Bear Trap 2".
[board] - 💬 Board: the people offered under @ and 📋 Assign are the ones on the 👥 officer table, under the names shown there (since 2026-12-20: someone taken off the table is no longer offered, a rename there shows at once).
[board] - 💬 Board: in a post, the reader's own @name and @all show in a different colour from the other mentions, so a person finds their own name in a long list.
[chg] - 🔎 CHANGES (資料變化, 2026-12-26, Sherry: "like the before / after cards we made — I want this as a feature; for the events of a day, which KvK resources they use, then find who changed a lot"): its own tab after 📁 Member cases, with its own column on the 👥 officer table (nobody but admins until it is set there). It reads the player-tracking records (several fetches a day; who is tracked since 2026-12-30, Sherry: only the NAP 5 alliances with their academy / farm tags — NXS, nxs and nXs included — plus the KvK opponent's players from 🔭 Scout and IDs added by hand; before that day it was every alliance of the kingdom, so older records hold more players) and compares two of them. Top bar: Before and After (a day and one of that day's fetch times; it starts with the last record before the daily reset and the newest record), Who (Kingdom #2189 to start with — Sherry: the whole kingdom is the point; NXS + nxs or everyone tracked as a filter), Event, Show (one part only), and a name or ID search. Event: Armament Competition A / B, Officer Project A / B, Alliance Brawl, Strongest Governor (the version of a run follows the weekday it starts on: Armament Monday = A, Friday = B; Officer Project Wednesday = A, Sunday = B) — picking one keeps only the players whose record moved in the parts that event's KvK resources go into (speedups → buildings, Town Center; Truegold → Town Center, buildings, troop level; Mithril / Widgets / Forgehammers → Hero Gear; shards → heroes; Master Emblems / Manuscripts → Masters; Taming Marks → pets; Charm score → Governor Charms; Gear score → Governor Gear), biggest change first (the sum of those power-by-part differences, shown as Σ; a Town Center or troop level change comes first). Events running on the chosen days are listed first in the Event menu. Picking one of them sets Before to the last record before that run started (the last record of the day before its first day) and After to the last record of its last day, or the newest one while it still runs. Armament Competition B as listed in the game on 2026-12-26: Truegold 100, Governor Gear max score 3, Hero Gear Forgehammer 800, Widget 1,600, and 1 per minute of construction / research / training / master-skill speedups. Each player is one line with chips: Town Center or troop level change in orange, then each part KvK resources go into with its difference. The list is only about KvK resources (Sherry 2026-12-26): buildings and the Town Center level only count for players who were already at Town Center 30 or above in the Before record — 29 → 30 does not count, 30 onward does (Truegold is used from 30; below it, players are still listed for everything else), a troop level change only counts from T10 on (the Truegold levels; reaching T10 is plain training), and troop power (training, healing — it moves for almost everyone every day), research (only speedups go into it, and speedups cannot be policed), kills, names and rank fields do not put anyone on the list; the card still shows them. Under the chips each line lists the exact amounts (Sherry: how much it really went up): every counted part as before → after with the difference in whole numbers, plus what moved — which hero (stars, level, exclusive gear level), which Hero Gear piece (level, Mastery Forging level), which Governor Gear piece. Tapping a name opens the full before / after card: key numbers, troops (tier · Truegold level), power by part with kingdom rank, the five profile heroes with every Hero Gear piece (level, Mastery Forging level; changed pieces shaded), Governor Gear pieces (or a note that the player hides them), other kingdom boards that moved. A hero or gear piece that the earlier record does not have is marked "not in the earlier record" and is not counted as a change. Only fetched numbers and their difference: no score, no tiers, nothing about last login. A change in the record shows that something was upgraded in that time, not which item was used or why — an officer still has to look before acting. The numbers can lag the game by up to about an hour. The AI does not get this data; send officers to the tab.
[cases] - 📁 MEMBER CASES (成員案件, 2026-12-25, Sherry): its own tab next to 💬 Board, with its own column on the 👥 officer table (✏️ Edit = add and update, 👁️ View = read, — Hidden); an officer with no setting there yet has the same level as their 💬 Board. One table of incidents with members: case number (NXS-001…), player and ID, category (Truegold before KvK Prep, another alliance rule, behaviour, other, or a typed one), which warning it is for that player, who handles it, status (Open / Awaiting reply / Closed), whether the warning was sent (date, channel), what happened, who reported it, date. ➕ New case: type a name or ID and pick the player from our two rosters or fill name and ID by hand, category, what happened, up to 4 screenshots, and a tick for "Reminder only" (not a warning). If the player already has a case that is not closed, it is shown first with who handles it, so nobody does the same thing twice. Tap a row to open it: change status, handler (a list of officers, or 🙋 I'll handle it), category, reminder only, warning sent + date + channel — each change is saved by itself, there is no save button; add an update (text and screenshots) under History; the reporter or an admin can ✏️ edit the description. Every change adds a line to the History with who and when — nothing is overwritten. The player's other cases are listed at the bottom. The warning count is worked out by itself over the cases whose warning was sent; a reminder does not count. Texts are translated in the background (Chinese, English, Korean; Portuguese and Arabic readers get the English), with a "Show the original" link. Sparrow alone also has "✍️ Paste translations" under the table: 📋 copy the texts that are not in all five languages yet (or all texts, to redo wrong ones) as one NXS-CASES block, have Claude translate it, paste the NXS-CASES-TR block back and ✅ use it — no AI quota, and Portuguese and Arabic readers then get their own language. Filters: status, handler, search; cases that are not closed stay on top. Admins can 🗑 delete a case (it stays on the server). The cases are stored only on the site's server: not on GitHub, and their content is NOT given to this assistant — it cannot answer what a case says or who has cases; it can only explain how the tab works. Facts only: no score and no rating of people.
[board] - 🗄️ BOARD BACKUP (留言板備份, 2026-12-10, Sherry: the board is stored on the site's server, not on GitHub, so it gets its own safety net): (1) SENDING: a message is cleared from the box only after the server confirmed it — if sending fails the text stays in the box with the error, and an unsent draft is also kept on that device. (2) DAILY COPY: once a day the server copies every topic and message (text), kept 30 days. (3) DELETED ITEMS: a deleted message or a whole deleted topic (with its pictures) is kept 400 days. Admins have a folded "🗄️ Deleted (kept 400 days)" card under the topic list: each entry shows the topic title or the start of the message, who wrote it and when it was deleted, with ↩︎ Restore (asks once more). A single message whose topic was deleted too cannot go back alone — restore the topic. Non-admins who lost something: ask an admin.
[board] - 🗳️ POLLS (投票, 2026-12-31, Sherry: polls in Discord, linked to the board — "poll running" and "poll results"): a 🗳️ Polls card at the top of the 💬 Board topic list shows the polls that are running, each with its question, its options with a bar and the number of votes, how many officers of all have voted, who opened it and when it closes. Tap an option to vote; tap it again to take the vote back; in a one-choice poll a tap on another option moves the vote. ➕ New poll (officers who may post on the board): a question, 2 to 10 options one per line, Named or anonymous, one or several choices, and whether it closes by itself (12 h, 24 h, 2 / 3 / 7 days) or only by hand. NAMED poll: under each option the names of who chose it, and a "Not voted yet" line. ANONYMOUS poll: only the counts — nobody, also not an admin and not this assistant, can see who voted what. The person who opened a poll or an admin closes it (press twice); finished polls stay under "Finished polls" with their results, and can be deleted there by the same people. Who may vote: every officer who can read the board (view-only too). DISCORD: the same polls are in Discord through the alliance's bot — an officer types /poll new there (options: anonymous, several, hours), fills the question and options, and the bot posts the poll in that channel with a button per option; or, on the board, the tick "Also post it in Discord" posts a board-made poll in the channel an admin chose once with /poll here (until that is done the tick is greyed out and says so). A vote on either side shows on both; the Discord message is updated with the counts. Only officers on the 👥 table can vote in Discord too — anyone else pressing a button gets a private "for officers" note. Poll questions and options are shown as written (no translation). Polls are stored only on the site's server and their content is NOT given to this assistant: it cannot say what polls exist or how they stand, only how the feature works.
[board] - ↕️ ORDER BY HAND (排順序, 2026-12-10, Sherry): small ▲ ▼ buttons move a topic one place. (1) PINNED TOPICS in the topic list: ▲ ▼ on each pinned topic set which pinned one comes first (pinned topics stay above the rest; un-pinned topics are always by newest activity and cannot be arranged). (2) SUB-TOPICS: in a big topic's Sub-topics card, ▲ ▼ on each row. The groups keep their order — 🟢 in progress first, then the plain ones, 🔨 decided last — and ▲ ▼ arrange within a group. A newly pinned topic or a new sub-topic goes after the arranged ones until someone moves it. "Move under…" is a different thing: it puts a topic inside a big topic (or takes it out), it is not an order. Anyone who may post can arrange.
[board] - ☑️ TO DECIDE (待決定事項, 2026-12-10): every topic (big or sub-topic) has a "☑️ To decide" list right under its description — one line per question the topic has to settle, with a tick box. Anyone who may post can add a line (type it, ➕ Add or Enter), tick it when it is settled (the line shows who ticked it and when; ticking again takes it off), write a short result next to a ticked line with ✍️ (for example "stays 02:00 UTC"), change a line's words with ✏️ (its translations are dropped and can be made again), and remove a line with ✕ (tap twice). The card title and the topic list show the count, e.g. "☑️ 3/9" (in the list a big topic counts its sub-topics too). This is separate from 🔨 Decision (one message that is the topic's final decision) and from 🟢 In progress (which nobody's ticks change). Translation: when some lines or results are not in the reader's language, the card shows "🌐 Translate to …" — one tap translates all of them into that language at once and keeps it for everyone who reads that language (view-only officers may press it too). A result that is changed loses its translation and can be translated again the same way. The site owner (Sparrow) also has "✍️ Paste translations" on the card: "📋 Copy the original for Claude" copies the whole list as an NXS-LIST block, and the NXS-LIST-TR block that comes back is pasted in to set the translations of all lines at once (no AI call). At most 40 lines per topic.
[board] - 🌐 EDITING: TRANSLATE AGAIN OR NOT (2026-12-10): the edit box of a message has its own "🌐 Translate for everyone" tick next to Save (it starts the way the writer's tick for new messages is set). Ticked: after saving, the message is translated again into all 5 languages in the background. Not ticked: nothing is translated — the translations the message already had stay exactly as they were and everyone who reads the message in a translation sees a note above it: "✏️ This message was edited after it was translated. The translation below is the old one." with a 🔁 Translate again button that anyone may press (it translates all languages again). The note goes away once the message is translated again or the writer pastes new translations. A changed title is shown in its original until it is translated again. Before this, editing a message that had translations always translated it again.
[board] - 🖼️ EDITING WITHOUT CHANGING THE WORDS KEEPS THE TRANSLATIONS (2026-12-10): when a message is edited and only pictures were added, removed or moved (the words and the title are the same), its translations — pasted ones included — stay exactly as they were and nothing is translated again; pictures placed at the very top of the text also appear at the top of each translation. Only when the words change are the translations made again.
[board] - 😀 REACTIONS (表情符號, 2026-12-10, Sherry): every message has a small "😀＋" button; it opens a panel of emoji (faces, hands, hearts, ✅ ❌ 💯 🔥, game ones like ⚔️ 🛡️ 🏹 🐻 👑 …) — tap one to put it on the message. The reactions show under the message as chips with a count ("👍 3"); your own are highlighted, tap a chip to add yours or take it off, and hold / hover a chip to see who reacted. Everyone who can read the board may react, view-only officers too. A reaction sends no push notification; instead, the next time the author has the officer page open, a small note pops up at the bottom for two seconds — "<name> reacted 👍 to your message: <start of the message>" — and goes away by itself (it does not have to be closed; tapping it while it shows opens that message; one note per reaction, the newest 6 at most, each shown once on that device; up to 14 days back). It also does not mark the topic unread and does not move it up — it is a quick "seen / agree" without writing a reply. Up to 20 different emoji on one message.
[board] - 🟢 IN PROGRESS + TOPIC DESCRIPTION (2026-12-10, Sherry): (1) IN PROGRESS: open a topic (or sub-topic) → "🟢 Mark as in progress" under its title = "we still need to discuss this". It then shows a 🟢 In progress badge in the topic list, in the big topic's Sub-topics card (in-progress ones are listed first, 🔨 decided ones last) and next to its own title; several can be in progress at the same time. "Remove in progress" takes it off; setting a 🔨 decision takes it off by itself. Anyone who may post can set it. (2) DESCRIPTION: the opening message of a topic is shown directly under the title as the topic's description — above the pins, the decision and the Sub-topics card — and the replies come below. It is still an ordinary message (edit, translate, pin work the same).
[board] - 🗂️ SUB-TOPICS (小主題, 2026-12-10, Sherry: a big subject like "GEN 4" splits into several discussions running at the same time): a topic can hold sub-topics, one level deep. Open the big topic → the "Sub-topics" card lists them (still open ones first, 🔨 decided ones last; each shows its reply count and a dot when unread) with "➕ New sub-topic". An existing topic can be moved: open it → "Move under…" → pick the big topic (or "— top level —" to take it out); a topic that has sub-topics cannot be moved under another. The topic list shows only big topics, with "N sub-topics" on the line; it is marked unread and moves up when any of its sub-topics has something new. Inside a sub-topic the back button goes to its big topic. Sub-topics marked 🟢 in progress come first. Deleting a big topic puts its sub-topics back on the top level. Anyone who may post can create and move.
[board] - ⬆️ MAKE THIS THE DESCRIPTION (設為主題說明, 2026-12-25, Sherry): the message right under a topic's title is its description. Every other message in the topic has the button "⬆️ Make this the description" (anyone who may post; it asks first): that message moves up to be the description, and the old description stays in the topic as a normal message at its own time, with its author and date unchanged. Nothing is deleted and it can be switched back the same way (press the button on the old one). After that, deleting the description deletes the whole topic as before, while the old one can be deleted like any message; the topic's title is not changed.
📌 PINS (釘選, 2026-12-10, Sherry; since 2026-12-25 a pinned message also MOVES to the top of the replies — right under the topic's description, never above it, in the order pinned; unpin and it goes back to its place by time): two kinds. (1) PIN A TOPIC: open the topic → "📌 Pin topic to top" under its title; pinned topics stay at the top of the topic list with a 📌 in front of the title, above the others whatever their last activity ("Unpin topic" puts it back). (2) PIN A MESSAGE: every message has "📌 Pin"; pinned messages (up to 5 per topic — unpin one to pin another) are shown as small 📌 lines right under the topic title (one line each, since 2026-12-10 — no longer a big card), for what is being worked on right now; tap a line to jump to the message, the ✕ at its end unpins it. Anyone who may post can pin and unpin; view-only officers see the pins. This is separate from "🔨 Set as decision" (one message per topic, the final outcome; its sign changed from 📌 to 🔨 on 2026-12-10 so 📌 only means a pin: 🔨 Decided on a topic in the list; inside the topic the decided message itself gets a 🔨 frame with "🔨 Decision · set by …" on top — it is not copied into a separate card any more — and one small 🔨 line under the title jumps to it). A deleted message leaves the pins by itself.
[board] - 💬 Board (討論板): a message is posted at once with only the original. "🌐 Translate for everyone" (翻譯給所有人, a tick box next to Post / Reply, off by default, remembered on that device) translates it into 中文 / English / 한국어 in the background (Português and العربية are off for now, since 2026-12-03: readers in those languages use the 🌐 Translate to … button under the post). The language picker at the top of the officer page also shows only 中文 / English / 한국어 for now (someone already using Português or العربية keeps it) — the post appears at once and switches to each reader's language by itself when done. Without it, readers whose language differs see "🌐 Translate to …" (翻成…) under the post: it translates that one post into their language and keeps it, so the next reader of that language sees it at once. Editing a post that had translations translates it again in the background. If a post stays on "being translated" or shows that it was not translated, 🔁 Translate again (重新翻譯) under it starts the translation again without touching the text. (Sparrow only: ✍️ Paste translations (貼上翻譯) under her own posts puts in translations written outside, without using the translator.) Messages from before this change keep all their translations; @ mentions, 📋 Assign to (makes a task with ✅ Done), 🖼️ pictures, 🔨 Set as decision. "Tasks for you" lists what you were assigned or @'d in.
[ranking] - 📊 Roster has NO 🐻 BT groups any more (taken off 2026-11-11, Sherry: not needed there). BT1 / BT2 marks are ticked only in 🚚 Move → the moving table.
[attend] - 📋 Attendance → ① Registration (only lists made from a plan between 2026-10-30 and 2026-12-12; since 2026-12-13 we no longer ask who will come, so new lists are plain "① Confirmed" lists where everyone on the plan counts): shows each person's reply and 🟡 from the Ranking plan (set there; 🔄 Update from the plan brings changes in), with the same counts and copy buttons. Only registered people (✅, or 🟡 not ❌) appear in ② and can count as a miss.
[attend] - 📋 Attendance (出席): sheets made from a shared Ranking plan; ① Confirmed (tap = sub), add people by pasting names, 📷 voter screenshots or by hand; ② after the battle tap ✓ showed up → X no-show → 🛌 excused; repeat misses turn orange (2nd) and red (3rd). Save / Copy for Discord.
[ranking] - ⚔️ BATTLE RESULTS (2026-12-14, Armada via Sherry): under the Swordland map in ② (📊 Roster, Swordland Showdown picked) a card keeps each battle's in-game result screen: both sides' total score and the five rows named as on the game's result screen — Control Rewards (控制建築獲得, holding buildings), Gathering Rewards (採集獲得, gathering at the Undercellars / 地窖), Loot Rewards (拾取獲得, picking up the supply loot / 輜重), KO Rewards (擊殺敵軍獲得), Swordshrine control duration (控制聖劍祭壇時間), plus the screenshot, per Legion (L1 / L2) and per alliance (NXS / nxs). The latest shows by itself; any other can be picked from the list; "Earlier vs this opponent" links other battles against the same kingdom. Two views (2026-12-14): 🔍 One battle (the list, the numbers, the screenshot) and 📊 All battles: for each row in how many of the saved battles the opponent had more, ⚠️ when more than half; folded under it, every saved battle side by side: for each row ✅ / ❌ = we had more / less than that opponent, with both numbers; the last column counts the battles where the opponent had more, and rows where we were behind in more than half of the battles are marked ⚠️. The old average of our share is gone. Editors of 📊 Roster add one with "➕ Add a result": upload the screenshot, the numbers are read automatically, check them, pick the Legion, save; ✏️ Edit / 🗑 Delete too. Stored on the Worker, never in the repo.
[ranking] - 🗺️ OPEN ABBEY ROWS ON THE ANNOUNCEMENT MAP (2026-12-13, Sherry): when Phase 1 has Abbey rows with no # that leave the choice open (e.g. "Abbey Home Side 4.2/4.4 pick one…"), the Swordland map in the announcement puts the team whose first Attacker ranks higher (the stronger one) on the Abbey nearer the enemy (4.3, then 4.4; 4.2 and 4.1 are on our side) and the other on the next one. Only the map placement changes; the table text stays as written. Buildings with no # are placed on the map by their name.
[ranking] - 📊 BATTLE TABLE, TABLE MODE (2026-12-31, Sherry, after the same for Castle Battle groups: the officers work in Excel): in ④ Battle table, next to ↩️ Undo, two buttons — 🗂️ Cards (the boxes, as before) and 📊 Table. A computer starts with the table, a phone with the cards; the choice is kept on the device. The table has a band per phase (Phase 1, Phase 2, Stay behind) and one row per building: #, Building, Attacker, Defenders, Joiners, Note (the columns ticked in Table setup). It works like a spreadsheet: click a cell and type; several names in one cell are separated by commas; arrow keys, Tab and Enter move; drag or Shift+arrows select; Ctrl+C / X / V copy, cut and paste, also to and from Excel or Google Sheets (rows pasted past the last building of a phase become new buildings of that phase); Delete empties; Ctrl+Z is the page's own undo; Alt+Enter is a new line inside a note. A typed name that matches exactly one ticked person is that person, anything else stays as text. Typing in the + row under a phase adds a building. PEOPLE LIST: a click on an Attacker / Defenders / Joiners cell opens a people list next to it with a search box; a click on a name adds that person to the cell, a second click takes them out, behind each name #N is that person's place in the ② ranking (the list is in ranking order; a search keeps the real place; 🔁 subs have no place), the ×n on the right is how many places they have in the whole table; a name clicked in the people box above the table does the same. Cells copied from another row show 🔗: a 🛡️ Stay behind cell copied from its building's Phase 1 row has a small 🔗 ✕ button inside the cell — one click unlinks it, the names stay and can be changed there from then on, and ↩ 🔗 in the same cell links it to Phase 1 again (2026-12-31: the unlink link in 🗂️ Cards was hard to find; it is still there too). Abbey rows always copy their Phase 1 team and cannot be unlinked — change that row. Row colours and moving a building to another phase are in 🗂️ Cards. 🗑 at the end of a row deletes that building. A change does not move the page. 🔱 TRI-ALLIANCE CLASH HAS IT TOO (2026-12-31, Sherry asked why it had none): 📊 Table shows the alliance's sheet itself — one row per stage, one column per team, the same layout as the Excel file. A cell is that team's text for that stage: first the building line ("building · label"), then people lines such as "Team: name, name" (the column names of Table setup), then the task; an empty line starts a second block in the same cell. Click a cell and type or paste, Enter saves, Alt+Enter is a new line; copy / cut / paste whole blocks of cells to and from Excel or Google Sheets; Delete empties a cell; Ctrl+Z undoes. What is typed is read with the same rules as 📥 Read Excel back: a name that matches one person becomes that person, anything else stays as text; a block that was already there keeps its colour. A click on a cell opens the people list, which adds the person to the "Team" line of that cell's first block. Colours, deleting one block of several and moving a block to another stage stay in 🗂️ Cards. 📥 Read Excel back still works as before.
[ranking] - 🔢 THE NUMBER ON A PERSON IN THE BATTLE TABLE'S PEOPLE BOX (2026-12-13, Armada): how many places that person has in the WHOLE table — every phase and every building, the copied ones (Abbeys 1-4, Stay behind) included; hover it for the count per phase. (Before, it counted only Phase 1 buildings.)
[attend] - 📜 OLD LISTS (2026-12-13, Sherry): "＋ Add an old list" at the top of 📋 Attendance (editors) makes a list for a battle from before the page kept lists (back to 2026-09-20). It records only who was put in, has no attendance marks, never counts as a miss and is left out of the attendance rate; the sheet shows it with 📜 and the number of people. The first pasted line ("10/4 SS Legion 2") fills in the date, event and Legion.
[attend] - 🚫 NO-SHOW BLACKLIST (2026-12-08, Sherry): a card near the top of 📋 Attendance lists everyone who missed 2 or more battles, all events together, all time (one per battle day: Legion 1 and 2 of the same day count once; excused, subs and lists nobody has been marked on yet don't count), with the days missed (date + SS / TAC). On 📊 Ranking's roster the same people show a red "🚫 Blacklist X2" badge instead of the plain X count; 1 miss stays "X1". Not the same as the 🎯 Blacklist tab (All Out targets).
[attend] - 🗄️ ATTENDANCE BACKUP (2026-12-08, Sherry): the server copies every attendance list once a UTC day (kept 60 days) and keeps a copy of every deleted list (400 days). Admins see a folded "🗄️ Backup" card at the bottom of 📋 Attendance: lists that were deleted or differ from now, each with Restore (tap twice; the current version is backed up first). Lists lost before 2026-12-08 are not in it. Shared Ranking plans have kept every version (deleted plans too) since they moved to the Worker.
[attend] - 🗂️ TWO FIXED SHEETS (2026-12-08, Sherry): 📋 Attendance has two fixed event sheets, Swordland Showdown (SS) and Tri-Alliance Clash (TAC), saved under the English name and shown in each officer's language (lists saved earlier under a name in another language, or "Tri Alliance Clash", land on the same sheet). A list goes to the sheet its Ranking plan's name says ("SS" / "TAC" in the title, e.g. "11/28 TAC Legion 1"), else the saved sheet; a plan name with neither starts as Swordland. The event box on a list is a choice of the two. A Ranking plan reused for a later battle (its title now has another date) no longer overwrites the old list: 🔄 Update from the plan refuses when the plan's title date is not the list's day, and the plan card then offers "Create attendance list · <new date>" next to the old list (2026-12-08: 11/1 Legion 1 had gone missing this way or was deleted; there is no server backup).
[attend] - 📅 ONE BATTLE DAY = ONE EVENT (2026-12-08, Sherry): a player can only play in one Legion, so on 📋 Attendance the lists of the same event and day (Legion 1, Legion 2) are one row: the day is read from the date in the list title (e.g. "12/6 Legion 1"), else the list's date; the Legion from "Legion 1" / "L2" in the title. The day's attendance % and the no-show counts merge them: showed up in any Legion = present, a no-show counts once per day. Each Legion button opens its own list. "Copy for Discord" copies only who didn't show up, for the whole day, grouped by Legion, with (2nd miss) / (3rd miss).
[attend] - 📋 Attendance: misses are counted over ALL event sheets together (Swordland, Tri-Alliance…; Sherry, 2026-11-01): a 1st miss = yellow (2026-11-17, it used to be a red outline and read as "3rd+"); the row of marks (✓ / X / ·) at the end of each line reads left to right from the oldest event to the newest, a 2nd miss anywhere = orange, 3rd = solid red, even on different lists; a sheet's summary adds "(N across all events)" when the total is higher than that sheet's own count; the Discord copy's (2nd)/(3rd) count all events too.
[events] - 📅 Events → ✏️ edit an event → each action item has "👤 Only remind" (只提醒, Sherry 2026-11-04 — e.g. the Alliance Championship 22:30 UTC troop-update reminder for Armada only): tick officers and ONLY they get that to-do's reminder, sent by the Worker itself (at the item's exact time, or 12:00 UTC on its day if it has none) to every phone where they turned notifications on while logged in with Discord (💬 Board or the ⏰ panel) — no Events tab visit or 🛠️ switch needed on their phone; nobody else gets it, whatever their 🔔. Untouched = everyone by 🔔 as before. The list is refreshed whenever an officer who may edit Events opens the Events tab; a warning lists chosen people with no phone with notifications on. The notification title starts with 👤.
[perms] - 👥 Officers (幹部, admins only): one row per officer; per tab ✏️ Edit / 👁️ View / — Hidden (saves by itself); 🔔 which events they get officer to-do reminders for; 👁️ Preview as; + Add officer (name + 18-digit Discord ID). 🏰 Alliance column (2026-11-16): NXS + nxs (default, both) / NXS / nxs for each non-admin officer — on the pages split by alliance (🚩 Territory, 🐝 Hive) an officer set to one alliance opens on it and has no NXS | nxs switch, and cannot change the other alliance's Bear Trap marks; admins always have both. The NXS | nxs pick is shared: switching on 🚩 Territory also switches 🐝 Hive and the other way round.
[perms] - 🗑 BOARD: MAY DELETE OTHERS (2027-01-01, Sherry: board messages must be removable by more than their writer): a column "🗑 Board" on the 👥 table with one tick box per officer. Ticked = that officer may delete any message or whole topic on the 💬 Board (they still need ✏️ Edit on Board); not ticked = only their own. Admins always may. Editing stays with the writer only. Whatever is deleted stays 400 days in 🗄️ Deleted on the board (admins restore it there) and the list shows who deleted it.

LITTLE SPARROW (🐦 on the officer page)
- The first time an officer opens the officer page on a device (after the greeting, and only if they have not already changed tab or scrolled; unanswered it goes away after 15 seconds — since 2026-11-16 it no longer asks on every visit) and whenever they tap the sparrow, it asks "Want a quick tour of the officer page?": 👀 Yes = the page's own controls top to bottom (← main site, language, light/dark, 🔗 copy link, ↻ refresh, your Discord name (tap to change how it shows; Log out), the tabs you have, the 🐦 button next to every feature, Ask AI), then "🎓 How do I use…" leads on to the tab tours; "No thanks" = the list of tab tours in the chat.

AI ASSISTANT
- The chat knows an officer by their Discord login on this browser (log in on the officer page once). It follows the 👥 table: it only explains and answers from the tabs this officer may open. Officers have no daily question limit.

@attack
🔭 SCOUT — part of the ⚔️ Battle tab, always shown at the bottom (officer-x7k2p9.html#attack, under 🎯 KvK intel; the old #scout link opens it) — the top players of other kingdoms (for KvK)
- Type a kingdom number and press "Fetch now": a GitHub job reads that kingdom's top 100 players by Migrant Score AND top 100 by power from MightPulse (union, anyone on both lists once; everyone read is kept, usually 100–150 players): power, Town Center, Mystic Trial score and rank, kills, VIP, alliance, Migrant Score; plus the kingdom's strongest alliances. Migrant Score ≈ Squad Power × 317 (investment, not stats — Sherry 2026-11-29: not fully accurate as a strength measure); power also hints at activity. Under the ID a grey note "power top 100 only" / "Migrant top 100 only" shows a player who is on just one of the two lists. The table is sorted by Mystic Trial by default (since 2026-11-29; before that Migrant Score) — the sort you pick is kept on the device. It takes about 3–5 minutes; the page refreshes by itself. (top 100 since 2026-12-15; was 20.)
- Each scouted kingdom is a chip at the top: ⟳ fetches it again, ✕ removes it, "update daily" refreshes it every day at 20:25 UTC together with the roster (tick it for the KvK opponent).
- Our own kingdom #2189 is scouted too, for comparison. Data is the SCOUT section of the OFFICER DATA (answer "who is the strongest in kingdom X" from there).
- Not in this data: last login (unreliable) and anything MightPulse does not publish.
- 🪖 TROOP LEVELS AND HEROES COLUMNS (2026-12-05, Sherry): 🔭 Scout and 📊 Roster show two more columns from the stats source. Troops = each troop type's level in the order infantry · cavalry · archers ("TG3" = Truegold level 3, "T10" = tier 10 without Truegold; "–" = not given). Heroes = the five heroes on the player's profile in profile order, with stars (hero gear and exclusive gear are stored but not shown). Scout can sort by Troops. The ⚡ Opponents now CSV also has a troops column. 📋 Copy list on the Roster can copy Troops and Heroes too (tick them under "What to copy"). Empty = the source has no data for that player yet; new data arrives with the next roster update / Scout fetch.

@ws
🗂️ MY WORKSPACE (我的工作區, officer-x7k2p9.html#ws; added 2026-11-22, replanned 2026-11-23) — a private page for each officer on the 👥 list (every officer since 2026-12-02, not only admins), built around what that person is responsible for. Each person has their own; it is stored apart from all other officer data.
- PRIVATE: only the person themself can see their page. Sparrow can also open another person's page, read only, to check that it works. 👁️ When Sparrow uses Preview as (👥) for someone, the 🗂️ My workspace tab shows that person's own page exactly as they see it, read only. Other admins who preview someone see only a note there (only Sparrow can see another officer's workspace). You (the AI) are NEVER given what is written on anyone's page, and Little Sparrow does not read it either — if someone asks what is on their page or on someone else's, say you cannot see it and that they can open the 🗂️ My workspace tab.
- 📌 My responsibilities (the FIRST card on everyone's page since 2026-12-25, Sherry: everyone should see their duties at the start, not hidden further down): the person's standing duties (UTC shift lines show the local time too) and every event they are responsible for with their part of it, from the officers' responsibility table (updated 2026-12-25 from the new R4 & R5 responsibility table). It is changed with "✏️ Choose my events" in 🎯 My events; Sparrow can change anyone's. The lines are kept in English and shown in the reader's page language (zh / pt / ar / ko) when they are one of the table's standard lines; a UTC shift line keeps its times and names; a line in someone's own words shows as written. You (the AI) are not given its content.
- ✅ Today (second card on everyone's page since 2026-12-25; before that only on Sparrow's): one list of what waits for this person today (UTC day) — the officer to-dos of their events (and of the events they follow) for today, and their own notes for today — each with a tick box; a ticked one is struck through. This is the list the red number on the 🗂️ tab counts, so when the number shows and nothing seems to be waiting, look here. The "+ Repeating item" button under it is only on Sparrow's page.
- 🎯 My events (top card, nothing to type): the events this person is responsible for that are running now or start within 2 days — "Day a of b" or "starts in n d", our times, and that event's officer to-dos for today and tomorrow (⏰ = has an exact UTC time). Under them, "Later": the person's other events with the date each one comes next and their part of it. Then one line with the other events on today. "✏️ Choose my events" ticks which events are theirs, with an optional line per event for THEIR part of it (for example "Rewards: criteria, participation records, distribution" — it shows under the event's name), and a list of 📌 Standing duties that are not events (shown at the bottom of the card). All of this comes from the officers' responsibility sheet; Sparrow can set it for another person while looking at their page.
- ✏️ EDIT TO-DOS HERE (2026-12-15): under each event in 🎯 My events (and next to each one under "Later") an officer who may edit 📅 Events has "✏️ Edit to-dos & guides": the event's officer to-dos (and its 📋 in-game guides) open right there — day (before − / after the start), until-hour, exact reminder time, text, the 📋 in-game guide links, 👤 only-remind — with "+ To-do", "💾 Save" and Cancel. Saving changes them for every officer (same file as the event editor). The ✅ Action items card on 📅 Events is gone: the to-dos are checked and edited here. 📅 SEVERAL SEPARATE DAYS (2026-12-15): the day box takes more than one day, e.g. "0, 2" = the start day and 2 days after — one to-do, shown and reminded on each of those days (each day its own ✅). 📆 DAYS IN A ROW (2026-12-15): a to-do's "Days in a row" (2–7) puts the same to-do on that many days running from its day; each day is its own to-do with its own ✅ and its own 🛠️ reminder (e.g. Day 1 + 2 "remind members to vote").
- 📋 IN-GAME GUIDES IN THE WORKSPACE (2026-12-15): the same "✏️ Edit to-dos & guides" editor shows, under the event's to-dos, its in-game guides (title + text, the messages officers paste in game): change, add, remove (same permission as editing events). The to-dos' 📋 pickers follow the guides at once (a renamed guide stays picked, a removed one drops out), and one "💾 Save" keeps both.
- ➕ ALSO REMIND ME ABOUT (2026-12-15): at the bottom of 🎯 My events each officer ticks events they don't run but want to follow (their own page, private). Those events' to-dos show on their page, marked "following", and their 🛠️ admin reminders include them (on top of the 👥 table's assignment).
- 👥 Under each event in 🎯 My events, a folded line lists the other officers responsible for the same event and each one's part of it (from the responsibility sheet), so everyone can see who does what.
- ✅ The officer to-dos shown in 🎯 My events have checkboxes: a tick there is the same tick as on 📅 Events (each person's own ticks, kept on their devices). On Sparrow's page the "Today" card also lists today's to-dos of her events, sorted by time together with her own items (marked 📅 + the event name).
- 📋 TO-DO WITH ITS COPY TEXT (2026-12-17, Sherry: "the to-do's copy item should come with it"): a to-do that has an in-game guide picked (📋 in the ✏️ to-do editor) shows that guide's title, its text and a 📋 Copy button right under the to-do — on "Today" and on the event timeline (today / tomorrow). Several guides picked = several blocks. No guide picked = only the to-do line; pick one in the editor to get the copy button. This is separate from a person's own 📝 copy notes, which stay their own rows. A to-do set for a day before its event starts (e.g. "the day before") is also on "Today" and in the red count on that day, not only on the timeline (2026-12-17). Once the to-do is ticked, its copy text folds away (a ticked 📝 copy note on "Today" shows only its first line); untick to see it again.
- 🐦 COLUMN SUBMISSIONS CARD (2026-12-17): only on Sparrow's own page — the card "🐦 Column submissions" lists what visitors sent from the box under the column (text, optional name, language, date). 🗑 removes one after reading. Nobody else sees the list; at most 100 are kept.
- 📣 Little Sparrow tells every officer (2026-12-02), in their own language, that 🗂️ My workspace is online with everyone's responsibilities in it. A message from Little Sparrow comes back on each visit until the reader taps ✅ I've read it on its last line; 💌 in the sparrow's menu plays it again any time. When Little Sparrow is hidden, the round 🐦 button just above the Ask AI button brings it back.
- 🎯 My events / Today only show the calendar to-dos of your own part (2026-12-03): a to-do that names BT1 / BT2 / BT3 (or lane L1 / L2) is shown only to the people whose part of that event names the same one — someone who manages BT2 does not get the BT1 and BT3 lines. If your part names none of them you see them all. 📅 Events itself still shows every to-do.
- Other duties in 🎯 My events: a line with "UTC" and a time range (a shift, e.g. "UTC shift 08:00–12:00") also shows that range in your own time, in brackets after it (2026-12-03).
- Every card on 🗂️ My workspace folds: tap the card's title (▸ / ▾ at its right) to open it, tap again to fold it. CARDS OPEN FOLDED, WITH A RED DOT (2026-12-28, asked by an officer: all open looked messy and it was not clear what was still to do): opening the page shows every card folded except 📌 My responsibilities, which starts open; a card you open stays open until you leave the page (nothing is remembered on the device any more). A red dot on a card's title means something in that card is not done yet: ✅ Today = a to-do of today not ticked; 📨 From Sparrow = a message not ticked; 🔮 Sneak peek = a preview not ticked as read; 📝 My notes = a note not ticked. No dot = nothing left in that card.
- 🗒️ Event notes & copy texts (活動筆記與複製區, 2026-12-03, under 🎯 My events): pick any event in the list and keep its notes there — write or paste a text, leave "📋 text to copy" ticked for something to send (a mass message, a poll text) and it gets a copy button; ✏️ / 🗑️ change or remove it. "One copy button per line" is for a poll (the question on one line, each option on its own line — each line gets its own button); "For which alliance" marks a text NXS or nxs. "Which days of the event" (活動的第幾天, optional; several days with commas, e.g. 1, 3) makes the note show up in Today, and under that event in 🎯 My events (Today / Tomorrow), only on that day of every run of the event — on the other days it stays in the 🗒️ card; a note under an event has no date field. They are the same private notes as 📝, sorted by event; the number after an event's name is how many it has.
- 👥 Sharing (2026-12-02): a note can be shared with chosen officers — ✏️ edit the note, open "👥 Share with" and set each person to 👁️ can see or ✏️ can edit. The Sanctuary Battle sign-up card can be shared too, but only to see and copy (the sign-up itself stays one person's job). What others shared appears on the receiver's page in "👥 Shared with me" with the sharer's name, 📋 Copy buttons on texts to copy and on the sign-up messages, and ✏️ when they may edit; a shared note tied to an event also shows under that event in 🎯 My events. Everything else on a page stays private.
- 📋 ALL EVENT TO-DOS (2026-12-15, a card on Sparrow's page only): every officer to-do of every event in one list — when it is due (days before / after the start) and who is responsible (from the responsibility table) — with ✏️ Edit to-dos under each event to change or remove them. For tidying old ones; after that each owner keeps their own in 🎯 My events.
- 🏯 Sanctuary Battle sign-up (a card on Sparrow's page — she does the sign-up; shown while Sanctuary Battle is among her events): tap the Fortresses / Sanctuaries we signed up for (F1–F4, S1–S12) and the hours of each (03:00, 09:00, 13:00, 14:00, 17:00 UTC; a newly tapped one starts with the hours of the last one). Under it a short English message to copy — buildings with the same hours share one line, their hours on the line below. On Friday, tap each one's final time — any of the five battle hours, also one we did not sign up for (2026-12-25: the final time is not always one of our sign-up hours; those are shown faded): a second message (final times) appears — one line per building with its distance from that alliance's Plains HQ in km (and the march time for the alliance the 🗺️ map is on; since 2026-12-18), and the ⏰ reminders of 📅 Events are set from them. The 🗺️ Map follows on the device where she opens her workspace: the signed-up Fortresses / Sanctuaries are listed in its battle-time list (plan card, Fortresses & Sanctuaries part) with the same times, also when they are not marked 🎯 — the 🎯 marks themselves are not changed. 🏯 NXS / nxs (2026-12-15): two buttons at the top pick which alliance the sign-up is for; each alliance has its own sign-up, final times, messages (nxs's start with "nxs") and ⏰ reminders (nxs's marked "(nxs)"). The 🗺️ map of that alliance (switch the map to nxs for nxs) lists them and marks the signed-up ones on the map by itself: a dashed yellow ring, and the final time under it. From Tuesday (sign-up) to Friday (battle day) the card sits at the top of her page; on the battle day a line says to tap the final times. Officers she shares the sign-up with see both alliances' messages. Sign-ups carry over to the next week as a start; final times do not.
- 📝 Notes can be put under one event ("Show under an event"): they then also show under that event in 🎯 My events while it runs or starts within 2 days. A note marked "📋 Text to copy" keeps its line breaks and has a 📋 Copy button (for messages the person pastes every time; up to 3,000 characters). These are the person's own — the shared in-game messages for everyone stay on 📅 Events.
  For Alliance Championship the card also says whether Bear Hunt falls on the registration deadline day (the last day of the run) or only the day before — the two cases for using the bear buffs before updating the registration.
- 📨 From Sparrow: things Sparrow sent to this person. They tick an item when it is done; under a question they type the answer. On Sparrow's own page the same card is "📨 For <person>": she writes an item (optionally marked as a question), sees "waiting / done / answered" and the answer, can delete it (press 🗑 twice), and "📋 Copy as a message" makes English text (what is left today until 00:00 UTC — our event times still to come and the to-dos of that person's events —, what is still open for them, and tomorrow: events that start or end, our times, kingdom timeline) to send outside the site as well.
- 📣 Coming on the kingdom timeline: every timeline item that arrives before the 3rd KvK from now — a list to read, no ticks since 2026-12-28 (members see the same list under the home calendar as 👑 Coming to our kingdom).
- 📝 My notes: type and press Enter to add, tick when done, ✏️ edit, 🗑 delete (press twice).
- Sparrow's own page has more cards: "Today" (her repeating items — 🔁 every day, or 📅 tied to an event day, added with "+ Repeating item"; daily ticks start again at 00:00 UTC), 🚧 Ongoing (work in progress with a next step), ❓ To look up (a question with an answer box under it), 📝 My own.
- 🔮 Sneak peek (on everyone's page since 2026-12-02; each person has their own read ticks): the official previews of coming events posted on the Kingshot Wiki — date, title and links to the Traditional Chinese / English / Korean versions, newest first, for the last 30 days. A workflow checks the wiki three times a day; a new post is marked "new" until the person ticks it as read. The list holds titles and links only; you are not given it.
  For her only, "📤 For Claude" on 📅 Events also carries these items ("Sparrow personal"), and an NXS-PATCH may hold "personal": { "set": [...], "delete": [ids] }; they are shown for checking and saved only after ✅.

@research
🔬 RESEARCH (研究報告) — one main tab on the officer page holding our research reports as small sub-tabs; ONE 👥 permission "🔬 Research" opens all of them (Sherry 2026-11-04). All of it is Sherry's own testing, not official rules, and it keeps changing.

@iv
💎 INVESTMENT report (🔬 Research sub-tab, officer-x7k2p9.html#iv, 投資效率) — Sherry's OWN RESEARCH, STILL BEING TESTED (2026-11-04), not from the game; from her main account (power ↔ %, shop prices, research times). Say so when you answer from it.
- Gems per +1% (one stat, one troop type; 1 Relic Coin (聖契幣) ≈ 3.2 gems): Governor Charm 0→Lv1 ≈ 1,000 (Lethality + Health, one troop type); pet level-up with Alliance Shop food (weekly limit) ≈ 3,200 (all troops Attack + Defense); research first levels of a tier 3,800–14,600 (infantry Attack / Lethality nodes cheapest); Governor Charm every level (Guides + Designs at 500 Relic Coins each; Lethality + Health, one troop type): Lv1 ≈ 890, Lv2 14,700, Lv3 20,000, Lv4 48,000, Lv5 40,000, Lv6 67,200, Lv8 96,000, Lv11 156,800, Lv12 236,000, Lv16 410,000, Lv22 701,000 (Lv6+ dearer than anything else on the page); Hero Gear Mastery Forging 0→1 ≈ 11,100, 1→2 22,200, 2→3 33,300, 3→4 44,400, 4→5 55,600 (10 Forgehammers per level, 1 = 1,250 Relic Coins); pet advancement Lv20 ≈ 4,700, Lv30 9,600, Lv40 14,200–18,100, Lv50 23,200, Lv60 41,600 (about the same for N/R/SR pets; each step ≈ 2× dearer); Pet Refinement (寵物普通洗練, Common Taming Marks) ≈ 5,600, Pet Advanced Refinement (寵物高級洗練, Advanced Taming Marks) ≈ 20,000 (one pet tested); Governor Gear every step (satin 1, Gilded Threads 100, Artisan's Vision 500 Relic Coins; Attack + Defense, one troop type): green–blue 513–10,165, purple (Epic, incl. T1) 12,400–44,800, gold 40,200–82,600 (Gold T3 121,000–171,000), red 209,000–841,000 (Red T4 ★3; Red T1★2+ power estimated, T5–T6 no data); research last level of a tier ≈ 20,500 (Hero Gear only counts when the hero wearing it is in the march — gear left on a hero who stays home gives nothing). ⚒️ Hero Gear from gold to red (card on the page, 2026-12-03): a gold piece's base % (its Lethality for Helmet / Boots, Health for Chest / Gloves) = 15 + 0.35 × enhancement level; a red piece = 50 + 0.5 × red level (red +100 = 100%); Mastery Forging multiplies the piece by (1 + 0.1 × level) up to level 20 (Lv11 ×2.1, Lv20 ×3.0) — checked against one member's before / after numbers. Costs (outside sites): Mastery level n = 10 × n Forgehammers, and from level 11 also (n − 10) Mythic Hero Gear pieces; a piece turns red at gold +100 with Mastery 10; red +1–20 / 21–40 / 41–60 / 61–80 / 81–100 = 52,650 / 75,050 / 93,100 / 121,600 / 159,600 XP with 10 / 20 / 30 / 40 / 50 Mithril (Arena shop) and 5 / 5 / 5 / 10 / 10 Mythic pieces. Findings: the same Mastery level gives more on a higher-enhanced piece (Forgehammers per 1% = 100 × level ÷ base %; a Mastery level of about base % ÷ 5 puts every piece at about 20 Forgehammers per 1%: gold +65 → Lv7–8, gold +100 → Lv10, red +20 → Lv12); a higher Mastery makes each enhancement level give more; red +1–20 takes less XP per 1% than gold +95–100, and a little more (about 1.2 times) once its Mithril and Mythic pieces are counted. Arena shop prices (Sparrow's screenshot 2026-12-03): Mithril 10,000, Custom Mythic Hero Gear Chest 12,000, Forgehammer 2,500 Arena coins; a Forgehammer ≈ 4,000 gems, so 1 Mithril ≈ 16,000 gems and 1 Mythic piece ≈ 19,200 gems. Gems per 1% for red at Mastery 10, everything counted: +1–20 ≈ 34,000, +21–40 ≈ 51,000, +41–60 ≈ 66,000, +61–80 ≈ 90,000, +81–100 ≈ 113,000; Mastery 11 → 20 ≈ 77,000–198,000 with its Mythic pieces. Base line: Forgehammers, XP and Mithril are separate budgets — in each, the next step that is cheapest per 1% comes first, and where the stock runs out is this round's line; when the main pieces get dearer than the others, the others catch up. The outside tool Kingshot Optimizer counts only Lethality and Health and weights Cavalry Health 0.2–0.4 (Infantry Health 1.5) in all three built-in profiles, so it almost never suggests the cavalry chest and gloves. 🟡 Not checked by us: red gear's extra bonus every 20 levels (a guide says troop Attack or Defense +20% at red +20, +30% at +60, +50% at +100) and whether Mastery multiplies it. Other exchange rates change numbers, not the order.
- The page now opens with 🎯 "My next step" (pick charm level and gear step for infantry, cavalry and archers separately, next pet advancement, main heroes' Mastery Forging level and those pieces' enhancement +40/+60/+80/+100 → the 8 cheapest next upgrades, all systems and troop types mixed; Mastery Forging per 1% = 10(L+1) Forgehammers ÷ (10% × (15% + 0.35% × enhancement)), so higher enhancement makes it cheaper). Pet level-ups are not ranked: pet food is easy to get — level up whenever you can; the limit is the advancement every 10 levels (ranked) ; the page (redone 2026-11-04) is: three rules (every system is cheapest at its first levels; rotate to whatever is cheapest now; joiners don't spend on combat stats) → 📏 a price ruler (every level of every system as a dot on a log scale of gems per 1%, bands very cheap <5k / cheap 5–15k / middle 15–30k / dear 30–60k / very dear 60k+; your next steps are numbered on it) → 🎯 My next step; explanations by role, pets, unknowns and number tables are folded.
- Pets (Project doc claude/kingshot-pets.md): food is easy to get (Cheetah skill 200–500/day, events, Alliance Shop) so the ~3,200 gems/1% shop price is only an upper bound; rarer pets give more troop Attack/Defense per level but need more food (food per level differs in 5 groups: Wolf | Lynx, Bison | Cheetah, Moose | Lion, Grizzly | Gen 4+), so food per +1% is about the same for every pet (Lynx/Bison thriftiest, ~0.8× a Lion); a Lion gains ~+0.136% per level (~5,300 food per 1%), advancement jumps +1.0–1.6%; Lion Lv80 max ≈ 22%. Pet Refinement is the biggest room left on a pet, all Lethality/Health; the pet level caps the quality (Lv10 grey, Lv20 green, Lv30 blue, Lv40 purple, Lv50 mythic); Common Taming Marks up to blue, Advanced Taming Marks from blue → purple. Pet power = 72,000 × troop Attack % + 12,000 × the six Lethality/Health % (checked on 7 pets).
- Every system gets dearer as it goes up; the first levels are the bargains → rotate: always upgrade the system whose next step is cheapest, don't max one system.
- Lethality and Health are usually much lower than Attack and Defense; value of +1% ≈ 1 ÷ (100 + current %) → charms even better than the table, pets a little worse.
- Rally leaders (only the leader's stats count): 1) all charms to Lv1 and every Governor Gear piece to blue ★3 (both very cheap); 2) pet level-ups, buy the food weekly; 3) research, first levels of each tier best, main heroes' Mastery Forging to Lv1; 4) charm Lv2–3, pet advancement, purple (Epic) Governor Gear, Mastery Forging Lv2 (similar value; pick the stat/troop you lack); 5) Mastery Forging Lv3+, charm Lv4+, gold / red Governor Gear last. Troops: PvP infantry Defense/Health, cavalry and archer Attack/Lethality; Bear Hunt archers. Amadeus full stars = all troops Lethality + Health +15% (owned = active), Helga full stars = Attack + Defense +10% — maybe great for paying leaders, cost not worked out.
- Joiners (own combat stats don't count in rallies): invest in troop tier (Truegold/TG) and the first hero's top-right skill; combat stats only help solo attacks, own-city defense, gathering. If spending anyway: charm Lv1 and pet level-ups give the most power per gem → most Migrant Score (charms, pets, research, Hero Gear weigh the same).
- Updated summary (Sparrow 2026-11-04): research per 1% by tier I–III 15–850, IV 1,700–4,100, V 6,300–15,000, VI 26,000–62,000; Master Relationship Advancement with Master Emblems (corrected 2026-11-12: the whole 10 levels of stats counted for each advancement), gems per 1% at the k-th advancement: Roman ≈ 3,200 then ≈ 2,960·k (Attack + Defense; 10th ≈ 29,600), Valora / Pan 3,900 then ≈ 3,700·k (one stat; 10th ≈ 37,000), Cassia 11,100 · 11,100 · 22,200 … 5th 44,400 … 10th 69,200 (Lethality + Health) — Roman's first 3 are the cheapest master stats; details on the 🎓 Masters page; Hero Gear enhancement (XP, 100 XP part ≈ 250 Relic Coins) Lv20 ≈ 2,400, Lv40 6,200, Lv60 15,500, Lv80 32,000, Lv100 55,000; Pet advancement Lv70–80 ≈ 50,000–67,000 (pattern, untested). Red Governor Gear is not open on our server yet. VIP combat stats (all troops): VIP9 Defense +10%, VIP10 Attack/Defense +12%, VIP11 Attack/Defense/Health +14%, VIP12 Attack/Defense/Lethality/Health +16% (biggest single source). Governor Charm power (kingshot.net, matches our tests): Lv1 205.7K, Lv2 288K, Lv3 370K, Lv4 452K, Lv5 576K, then +124K per level, Lv22 ≈ 2.4M. Amadeus/Helga need their own shards (Hall of Governors top 10, VIP packs; general shards don't work) — finish them if close to full stars. Widgets: level L needs 5L, ~0.36–0.5 × L per 1%, cheap with the Champagne market (500 tickets each). The page's "My next step" also asks research tier, Roman / Valora advancements done and enhancement +20…+100.
- Not worked out: Amadeus/Helga own-shard pack prices; real-money packs; pet active skills (refinement tested on one pet only).

- Mastery Forging Lv1–10 needs only Forgehammers (10 × level; 550 to reach Lv10); from Lv11 each level also eats whole Mythic Hero Gear pieces (1 at Lv11 … 10 at Lv20, 55 in all; 2,100 hammers to Lv20) — complete the three main heroes' Mythic sets first; re-forging Mastery gives back only half (Sherry confirmed 2026-11-12; table from kingshotguide.org).
- 📺 From guide videos card (added 2026-11-12; outside guide channels, the page shows the points as plain extra reading since 2026-12-05: no channel names, no dates, no ✓ "our reports agree" marks — say it comes from guide videos, not from our research; treat as likely true, but our own measurements win where they differ): Charms Lv5+ and high Governor Gear now level up in 5 small steps with the same total materials — you can stop mid-way and finish on a scoring day. (Rocket Noodles 2025-10) | Combat research can wait — except the research that raises deploy capacity. Early Hall of Heroes scores research by the power it adds, so some combat research is worth saving for it. (Strat Game Sloth) | The same XP takes one Hero Gear piece from 0 to about 50, or one from 198 to 199 — about 20× more stats the first way. Don't max one piece and leave the rest at zero. (Strat Game Sloth 2025-12) | Governor Gear from blue 2★ to early purple is held back by Artisan's Vision, not Satin — stop buying Satin for that stretch (5 Gilded Threads = 1 Artisan's Vision at full price). (Strat Game Sloth 2026-01 · Rocket Noodles 2026-09) | Truegold: cancelling a building upgrade refunds all resources but only half the Truegold, and no speedups. Truegold turned into dust scores only half in events — don't convert before KvK. (Strat Game Sloth 2025-07 · 2026-03) | Strongest Governor / KvK scoring days: 8,000 points per hero roulette spin (spins can be split over two scoring days); 6,000 per Master Emblem and 60 per Master's Manuscript. (Rocket Noodles) | Governor Orders: use Productivity Day first, then Rush Job — they stack. Take every discounted trade at the Nomadic Merchant. (Strat Game Sloth 2025-06)
@bh
🐻 BEAR HUNT report (🔬 Research sub-tab, officer-x7k2p9.html#bh, 狩獵巨熊研究) — Sherry's OWN RESEARCH for members, not from the game. Since 2026-11-07 it follows ONE running research ledger (Project doc claude/bear-findings.md + bear-mails / bear-totals / bear-rosters csv; 8 hunts 10/25–11/06 in both Bear Traps: 1,123 rally mails + 5 from Trap 1, 6 final leaderboards, 8 rally troop pages): every point is marked ✅ sure or 🟡 likely; corrected ideas are fixed in place (no "corrected earlier" list since 11/07). It names no leaders and ranks nobody (that is only in 🐻 Bear analysis). Say it is our research when you answer from it.
- The Bear's HP never runs out, so your score = how hard the whole rally hits, almost all decided by the rally leader (✅). You control: which troops you bring and which rally you join.
- Your score ≈ K × c × Σ (w × n^0.58) (✅): K = leader strength (shared by the rally); c = your own troops = troop tier × (1 + Valora's Hunter Instinct) (two players with the same tier and Hunter Instinct level score exactly the same); w = archer 1, cavalry 0.63, infantry 0.12; n = count of that type. Each type counts on its own and grows slower than the troop count (n^0.58, close to a square root: 4× archers → about 2.2× archer score) — hence the 100k join cap. Fitted on 107 marches in 8 rallies (11/06): about 8.5% error (20% without c).
- Best personal mix ≈ infantry 1 : cavalry 25 : archers 74 (✅; moves a little with tier). Being a little off costs only 2–5% (10/29 test: 10:10:80 vs 2:24:74 only +2%; outside simulations of 57 billion fights: best 2:24:74), BUT don't send zero of any troop type: pure archers score about 15–30% less, because Petra's Evil Eye needs all three types to trigger that often. Calculator: your counts → % of the best mix for that total (relative only).
- The same archer march scored 45–58M in strong rallies, about 40M in a middle one, 10–20M in weak ones (11/06) — about 3×.
- Sending troops: strong rallies fill in 20 s–2 min, later rallies fill in the last 30–60 s with returning troops (✅); more rallies don't waste troops (✅); archer marches to strong rallies, infantry/cavalry marches to later ones (✅).
- Leader strength: the leader's archer Attack × Lethality on the rally bonus page (includes the leader's hero troop bonus) (✅); City Bonus only the leader's, and it ADDS into the same slot as the leader's rally Exclusive Gear bonus (Attack 20% + 30% → ×1.5), not a separate multiplier (✅, from PvP reports); joiner skills: 4 slots from joiners with a hero in the first slot (that hero's top-right skill) — who gets them: likely higher skill level first, then list order at the same level (🟡, Sparrow's 11/07 idea; a Lv4 skill was skipped when 7 had Lv5; still being checked); they never show on the bonus page, they multiply on top in battle (✅). Mixing Attack (Amane, Margot, Luna) and Lethality (Chenko — his fist icon is Lethality —, Yeonwoo, Amadeus) beats 4 of one kind; 2 + 2 is about 12.5% over 4 Chenko (🟡 worked out; too small to see in mails — the same mix swings 1.4–1.5× between waves). Joiner skills of a different kind from the leader's heroes help more (Amadeus already adds Lethality).
- 🦸 The leader's three heroes matter a lot (🟡; outside simulations by Strat Game Sloth and the Frakinator team, and our rally mails point the same way). Same bonus-page stats → how hard the rally hits: Amadeus / Petra / Marlin 1.00, Amadeus / Jabel / Marlin 0.82, Zoe / Petra / Marlin 0.79, Zoe / Petra / Quinn 0.70 (the old idea that the usual sets differ by under 5% is wrong). Why: Zoe's Sundering Wound does nothing in Bear Hunt, and her Infinite Arsenal is the same effect as Petra's Evil Eye, so they don't stack in one rally — with Petra, Zoe only adds Attack +25%. Petra's Evil Eye gets one 50% chance per troop type every turn (from turn 2), so it triggers about 87.5% of turns, about +43% damage — Bear Hunt leaders should bring her. Each rally still swings about ±8% by luck. The page shows these sets with hero pictures. Joiners' own stats don't count.
- 📈 Alliance total (final leaderboard): Bear Trap 2 10/31 11.30B (18 players) → 11/02 11.98B (20, +6.0%) → 11/04 16.86B (23, +40.7%) → 11/06 19.10B (23, +13.3%) → 11/08 15.89B (19) → 11/10 18.30B (22) → 11/12 20.58B (22; new official leader list from 11/12) → 11/14 27.64B (26 players, +34.3%, the highest so far; that day one member's own damage in five leaders' rallies — a rough comparison, the troops sent were not always the same — put those leaders in the same order as predicted, with the four weaker ones about 11–16% lower than predicted relative to the strongest; a leader who switched from Zoe to Amadeus and opened with City Bonus went from about 0.28× to about 0.72× of the second-strongest leader's rally for the same members, one wave only; per-leader numbers are in the 🐻 Bear analysis tab); Bear Trap 1 10/31 24.47B (31) → 11/06 29.72B (31, +21.5%; the 23 in both +25%) → 11/13 44.08B (34 players, +48%; that hunt also had a new leader opening for the first time and one Trap 2 leader standing in — why the total rose this much is not worked out yet).
- Same troops = same damage (✅, 11/07): in one rally mail, two players who sent exactly the same troops get exactly the same damage; what changes from wave to wave is one multiplier for the whole rally (see Luck).
- Luck: one rally swings 10–25% per wave, up to 1.36× (Bear Trap 1, 11/06) — compare 3–4 waves (✅). Three layers (🟡): whole rally ×0.82–1.22 (leader's chance skills), archers on top ×0.86–1.37, each TG3 group on top ×0.73–1.33.
- Your own score depends mostly on which rallies your marches joined, not on your own rally (🟡): archer marches to the strongest rallies first, infantry/cavalry marches to the others. Late rallies fill up in the last minute (✅ Bear Trap 1 last wave: 15–20 rallies at once, late ones 20–40% → full).
- Valora (Master): her talent Hunter Instinct (狩獵本能) adds only to your own Bear Hunt Damage Points, levels unlock with Master Affinity — in-game table (Lv1 2%, Lv2 4%, Lv3 6%, Lv4 9%, then +3% per level, Lv11 30%); Dance of the Hunt (狩獵之舞) adds +30,000 Bear Hunt rally capacity per level when you launch the rally (Lv4 +120,000); Savage Advantage (人數優勢) adds +3,000 to your own march capacity in Bear Hunt per level.
- Not known: whether joiner skills really go by skill level first; 4 Chenko vs 2 Chenko + 2 Amane (test planned); whether "enemy Defense −" works on the Bear; whether Vivian's skill works in Bear Hunt (outside simulations say it sometimes doesn't); how much each of Zoe's two skills costs on its own.

- 📺 From guide videos card (added 2026-11-12; outside guide channels, the page shows the points as plain extra reading since 2026-12-05: no channel names, no dates, no ✓ "our reports agree" marks — say it comes from guide videos, not from our research; treat as likely true, but our own measurements win where they differ): The Bear counts as about 5,000 infantry, so the first few thousand of each troop type matter most — that's why sending zero of a type costs so much. (Strat Game Sloth; our reports agree) | A fully enhanced Trap Enhancement gives the whole alliance +25% Attack in Bear Hunt — worth checking before the hunt. (Rocket Noodles 2026-07) | Short on archers: 10/20/70 or 10/30/60 is still better than keeping troops home. In a strong rally with room, joiners can go up to 85–90% archers. (Rocket Noodles · Strat Game Sloth 2025-07)
@ms
🧳 MIGRANT SCORE report (🔬 Research sub-tab, officer-x7k2p9.html#ms, 遷城分數) — Sherry's OWN RESEARCH, STILL BEING TESTED (updated 2026-11-06), not from the game; from her two accounts' item-by-item before/after tests (11/02–11/06) and the 10/14 Swordland check of 98 players. Say so when you answer from it. Since 2026-11-11 the page is about WHAT THE SCORE CAN TELL YOU, not how to raise it (nobody upgrades for it): how much someone has really invested (hoarding troops can't inflate it), sorting Swordland Showdown legions, an opponent's Swordland troop power (score ÷ 317), checking transfer applicants. It shows investment, not strength (no stat %). The upgrade weights, account rate, Town Center jump and update timing are folded under 🔢 How we worked it out.
- Migrant Score is hidden in game; MightPulse shows it (kingdom list: top 100 only). A kingdom's top 100 summed decide leading vs normal for migration (top 10% of each group = leading). Swordland Showdown troop power ≈ Migrant Score ÷ 317 (98 players, average error 1.7%; closer than total power + Mystic Trial).
- What counts (relative weight for the same power gained, same on every account, 11/04–11/06 tests): Governor Charms 1, Governor Gear (enhance) 1, pets (level-up, breakthrough and refinement) 1, research 1, Hero Gear (enhance and mastery) 1 — all sure; master affinity 0.5 (sure); master advancement ≈ 0.3 (the talent / skill part of its power doesn't count); stars of main heroes ≈ 0.2–0.5 (unsteady); 0 (sure): exclusive gear (widget upgrades), master skills, non-main heroes (stars, skills — R and SR alike), main heroes' levels, buildings other than the Town Center TG level, training or losing troops. Same power: Charms / Governor Gear / pets / research / Hero Gear = 2× master affinity, 2–5× hero stars.
- Formula CONFIRMED 11/04: Migrant Score = Σ (power × weight) × the account's rate — 11 single-item tests on two accounts (Charms ×4, pet level-up ×2, breakthrough ×3, refinement ×2), every prediction within 5 points, linear even for a +2.47M jump. 11/06 checks: research +164,400 power → +1,498 (exact), Hero Gear mastery +40,800 → +243 (predicted +242), Governor Gear +408,000 → +3,716 (predicted +3,717); exclusive gear +58,800 and buildings (+20,664, +78,064) → 0.
- Each account has its own rate for weight 1: Town Center 40 TG2 account ≈ 9,110 points per 1M power (≈ +29 Swordland power), Town Center 25 account ≈ 5,935. The same pet breakthrough (+91,440 power) gave +833 vs +543. More built-up account → more points for the same upgrade; what sets the rate (Town Center?) isn't known yet.
- Town Center: main account to TG2 (Barracks, Range also TG2) +10,077 at once (≈ +32 Swordland power, +5.0%); a normal level 24→25 ≈ nothing, other buildings 0 → guess: building power doesn't count, the TC gold (TG) level gives the jump, maybe by raising the account's rate (to confirm).
- Never goes down: losing troops or removing Hero Gear (770k removed, same 2 h later) doesn't lower it. Stat % don't count (only that level's power) → it shows investment, not stats.
- Updates every ~15–60 min, different time per account, not instant.
- Do: Governor Charms, Governor Gear, pets, research and Hero Gear first (they count the same — pick the cheapest power), then master affinity, then stars of main heroes; training troops and exclusive gear (widgets) don't help; save for the next TC gold level; opponent's Migrant Score ÷ 317 ≈ their Swordland troop power (investment only). The page has a calculator (upgrade + power gained + account rate → Migrant Score and Swordland power; someone's score → Swordland power).
- Not known yet: what sets each account's rate; why hero stars vary.

@rg
⚔️ RALLY & GARRISON report (🔬 Research sub-tab, officer-x7k2p9.html#rg, 集結與駐防) — Sherry's OWN RESEARCH (2026-11-07), NOT official; some points still being tested. Say so when you answer from it.
- A rally fights with the rally leader's stats, 3 heroes, City Bonus and rally-type Exclusive Gear. A garrison fights with the stats and 3 heroes of the defender who has the STRONGEST stats — not always the garrison leader (the leader only sets the troop capacity). Garrison-type Exclusive Gear (Zoe, Saul, Jabel, Eric, Hilde, Jaeger) works only in a garrison; rally-type (Amadeus, Petra, Helga, Marlin) only when you launch the rally.
- Joiners bring only troops (fighting with the leader's / strongest defender's stats) + their FIRST hero's top-right Expedition skill. 4 slots; the higher skill level wins first, same level → join order (a useless Lv5 pushes out a useful Lv4). Stars cap the skill: 1★ Lv2, 2★ Lv3, 3★ Lv4, 4★ Lv5 → joiner heroes need 4★. Heroes 2 and 3 only add march size.
- Hero skills are NOT in the battle report stats %; they are a separate layer. Same type adds, different types multiply (tested 11/07: Attack 25 + Health 25 + Lethality 25 measured ×1.961 vs ×1.953 worked out; Attack 25 + Attack 25 + Health 25 measured ×1.891 vs ×1.875 adding). Health +X, Damage taken −X and enemy Attack −X each ≈ ×(1+X); troops last longer, so they kill more — defense skills count about as much as attack. Enemy Attack − works on monsters too.
- Picks (Lv5): Bear Hunt → 2 Attack (Amane, Margot) + 2 Lethality (Chenko, Yeonwoo, Amadeus) ×2.25 (4 Chenko ×2.0); the Bear doesn't hit back so defense skills do nothing there. PvP rally → 4 different types, e.g. Amane + Chenko + Gordon + Howard ×2.34. Garrison → 2 Saul + 2 Gordon ×2.16 (our set; Health and Defense add up, damage cuts of Howard / Quinn / Fahd do not). The page shows the three sets side by side.
- City Bonus counts only for the leader / strongest defender; joiners only gain from march size. Battle report stats = (1 + troop % + squad %) × (1 + City Bonus + Exclusive Gear) ÷ (1 + enemy debuff) − 1.
- After a capture the rally's survivors become the garrison. Several rallies on one target wear it down; put the rallies you can lose first, the strongest leader last (🟡). Infantry in front, cavalry rarely hit, archers can be hit early (Ambusher) (🟡). One big march beats two small ones (kills ≈ troops^1.6, 🟡).
- Not known yet: whether Damage taken − and enemy Attack − are one type; Defense-only skills; whether PvP gives exactly the same multipliers as monsters; best garrison troop ratio.

- 📺 From guide videos card (added 2026-11-12; outside guide channels, the page shows the points as plain extra reading since 2026-12-05: no channel names, no dates, no ✓ "our reports agree" marks — say it comes from guide videos, not from our research; treat as likely true, but our own measurements win where they differ): Hero skills apply to the whole rally once they trigger, even when the text doesn't say "all". (Strat Game Sloth (asked support)) | The Attack / Defense / Lethality / Health shown in the barracks are only for display; battles use other base numbers (infantry attack is always ¼ of archers', ⅓ of cavalry's). (Strat Game Sloth 2026-02 · Rocket Noodles) | A joiner's 2nd and 3rd heroes only add march capacity. Legendary or better Governor Gear also adds deploy capacity (the number isn't shown). (Strat Game Sloth · Rocket Noodles 2025-10) | Since the October update a rally leader can pin one joiner to the 2nd spot. Whether that joiner's skill always counts isn't known yet. (Rocket Noodles 2025-10) | Garrison captain = whoever arrived first or holds the building. To swap captains, pull the old one about 5 seconds before the new one lands — never leave it empty. (wetcat · WOSKing) | Refill a garrison 1–2 seconds after the first enemy rally lands (enemy march time − your march time − 1–2 s). Two rallies on one garrison must land in the same second — one second apart and the defender refills. (wetcat 2026-05 · Xora 2026-06) | Sending another march to the same garrison tops you up to your own garrison limit; extra troops are kept infantry first, then cavalry, then archers. (WOSKing 2026-11) | A rally leader who sends only 1 infantry gets the heroes home as soon as it falls, and can open the next rally right away. (Strat Game Sloth 2026-05) | Since the 10/19 update you can remove just the first hero on the deploy screen — if unsure who to bring as a joiner, remove it rather than bring the wrong joiner skill. (Falcon 2026-10)
@ma
🎓 MASTERS report (🔬 Research sub-tab, officer-x7k2p9.html#ma, 大師) — Sherry's OWN RESEARCH, STILL BEING TESTED (2026-11-12), NOT official; from Sparrow's screenshots of the four masters' skill tables, our battle formula, and web data for emblem counts. Say so when you answer from it.
- What we saw: a master's stats are your account's stats, so they only count when YOUR stats are used — your own marches, rallies you lead, garrisons you lead. When you join someone else's rally only the Squad size limit (出征容量) helps. Each 1% from Cassia adds 3–4× the Power of a Governor Charm, so Power grows much more than real strength (and master skills do not count in the Migrant Score).
- 💡 Suggestions, who to raise first (first → then → no hurry): rally leader / garrison lead: Cassia → Roman's first 3 advancements → Pan. Bear Hunt rally leader: Valora → Cassia → Pan. Mostly a joiner: Valora → Roman → Cassia. Arena: Roman. Development and gathering: Pan → Valora. Cassia's skills: Commando (突擊隊) and Inspiring Mobilization (徵召令) first; take the three combat skills to Lv5–10 each before going higher. Advancements: Roman's first 3 are the cheapest; Cassia's first 2 are also good value, from the 3rd it gets expensive.
- Cassia 卡斯蒂利亞 (Battle Master 戰術大師; talent Horn of Valor 衝鋒號): Expedition max Lethality + Health +20%; skills Firepower to Win 火力連 Attack + Defense +10%, Commando 突擊隊 Lethality + Health +10%, Inspiring Mobilization 徵召令 Rally capacity +100,000, talent Squad size limit +10,000, Recruiter In Chief 預備役 600 free soldiers a day. All maxed, estimated: Bear / Terror rally leader +20–30%, PvP rally leader +20–25%. Nothing to do with Truegold.
- Roman 羅曼 (Arena Champion): Expedition max Attack + Defense +15%; skills all in the Arena. Estimated Bear leader +2%, PvP rally leader +4%.
- Valora 維拉 (Bear Hunter): Expedition max Attack +15%; skills all in Bear Hunt — rally capacity +300,000, own Squad size limit +30,000, Hunter Instinct 狩獵本能 up to +30% to your own score, Forgehammers and Enhancement XP parts every hunt (Lv5: 5 each; one hunt every 2 days ≈ 15 a month ≈ 75 Forgehammers and 7,500 Enhancement XP). Stats ≈ +2%.
- Pan 潘 (Palace Administrator): Expedition max Defense +15%; skills all non-combat (Reserve Chests, Intel Missions, Governor Stamina, faster Construction). PvP rally leader ≈ +2%, Bear Hunt 0.
- Where each helps (✅ a lot / ⚠️ a little / — not): rally leader PvP — Cassia ✅, Roman ⚠️, Valora ⚠️, Pan ⚠️; garrison lead — same; Bear leader — Cassia ✅, Roman ⚠️, Valora ✅, Pan —; joining rallies / Bear — Cassia ⚠️ (Squad size limit only), Roman —, Valora ✅, Pan —; Arena — only Roman ✅; development — Cassia ⚠️, Roman ⚠️, Valora ✅, Pan ✅.
- Gems per 1% at the k-th Relationship Advancement (1 General Master Emblem ≈ 3,000 gems; emblem counts from the web): 1st Roman 3,200 / Valora·Pan 3,900 / Cassia 11,100; 2nd 5,900 / 7,400 / 11,100; 3rd 8,900 / 11,100 / 22,200; 5th 14,800 / 18,500 / 44,400; 10th 29,600 / 37,000 / 69,200. Emblems to max: Roman 440, Valora / Pan 275, Cassia 1,820. 1% of Lethality or Health is worth about 1.3× 1% of Attack or Defense.
- Cassia's skills cost Master's Manuscripts; 1 manuscript ≈ 30 gems (Championship Shop, Sparrow 2026-11-12: manuscript 15 coins, General Master Emblem 1,500 coins, so 1 emblem = 100 manuscripts). Gems per 1% from Lv2 to Lv20: Commando 8,000 → 150,000 (150,000 manuscripts to max), Firepower to Win 5,000 → 100,000 (100,000 to max); Inspiring Mobilization 150,000 manuscripts to max, Recruiter In Chief 13,500. So the first skill levels are cheaper than her advancements (11,100) and the last ones far dearer.
- Meeting them (from Sparrow's Realm Journey 荒野冒險 recordings): each master settles in at 1,000 Affinity; most meetings give +50, some +100 to +500; days are at 60–70 stops a day. Valora comes first (about 25 stops); Pan about 8–9 days after the first meeting; Roman turns up in bursts (200 → 1,000 took 4 days). There is no fixed order for masters added to the game later: Cassia was met last on older accounts only because she arrived later, a newer account can meet her very early; first meeting → settled took 4 days.
- Not known yet: the skills of the other four masters; how long from meeting Roman to settling in.
- 📺 From guide videos card (added 2026-11-12; outside guide channels, the page shows the points as plain extra reading since 2026-12-05: no channel names, no dates, no ✓ "our reports agree" marks — say it comes from guide videos, not from our research; treat as likely true, but our own measurements win where they differ): All 8 masters share one skill-learning queue, and maxing everything takes about 990k manuscripts — so pick stop points: Pan first (his tree is the cheapest, about 21k), Valora to affinity 30 for Bear Hunt, Roman to 20 if you play Arena. (Rocket Noodles 2026-09) | Adventure Supply: 40 free a day, and you can hold 100 — anything over the cap is lost. Buying more costs 1,000 gems per 5. (Rocket Noodles 2026-06 · Strat Game Sloth) | Before a big master upgrade, check whether a Strongest Governor scoring day is close: 6,000 points per Master Emblem, 60 per Master's Manuscript. (Rocket Noodles)
@ls
🩹 BATTLE LOSSES report (🔬 Research sub-tab, officer-x7k2p9.html#ls, 戰鬥與損兵) — Sherry's OWN RESEARCH from our battle reports since October (2026-11-12), NOT official. Say so when you answer from it. Written so members understand what a battle costs.
- Troops that fall go one of three ways: lightly injured (輕傷, out of this fight but they stay with the march and can fight again — EXCEPT when defending a building (Sanctuary, Outpost, King's Castle): there they are sent home (no healing needed), so the garrison gets thinner with each attack and should be refilled between attacks; Sherry 2026-11-12 adopted this from Strat Game Sloth), injured (受傷, in the Infirmary 野戰醫院, can be healed), lost (損失, gone).
- General rule, in EVERY kind of battle: once the Infirmary is full, the injured that don't fit are lost. Apart from that, troops are lost only when you attack someone's Town (35% of the troops that fall) or fight over a Lv. 4 Outpost (10%). When the DEFENDING side of a report shows losses, it means their Infirmary was full — those are not the reader's troops.
- Split of the troops that fall (lost / injured / lightly injured): attacking a Town — attacker 35 / 10 / 55, defender 0 / 35 / 65; attacking gatherers or troops on the map — both sides 0 / 35 / 65; rally on a building or garrison — both 0 / 35 / 65; Swordland Showdown — attacker 0 / 45 / 55, defender 0 / 35 / 65; Outposts (據點; by LEVEL, not by which kind of Outpost — the game's own rule text, Lv3 also seen in a report 2026-11-12), both sides: Lv1 0 / 10 / 90, Lv2 0 / 20 / 80, Lv3 0 / 30 / 70, Lv4 10 / 30 / 60 (the only Outpost level that loses troops); Sanctuary and Fortress (遺跡、要塞) — both sides 0 / 30 / 70 (three Sanctuary reports, one Fortress report); Terror — almost all lightly injured. Infirmary full → the injured that don't fit become losses, in every battle type.
- 💡 Suggestions: before you can be attacked, heal your injured so the Infirmary has room; before attacking a Town, count on 35% of the fallen troops not coming back.
- Also: kills = the other side's lost + injured (lightly injured don't count); injured enter the Infirmary from the highest tier down; a Town with no troops inside means no battle and nobody hurt; in a rally or garrison each person's share of the fallen follows their share of that troop type; attacks hit the front line first (infantry, then cavalry, then archers), so infantry fall first and cavalry almost never fall; archers sometimes fall before the infantry are gone — that is the enemy cavalry's Ambusher (from T7, 20% of their attacks skip infantry; outside guides agree).
- 📺 From guide videos card (added 2026-11-12; outside guide channels, the page shows the points as plain extra reading since 2026-12-05: no channel names, no dates, no ✓ "our reports agree" marks — say it comes from guide videos, not from our research; treat as likely true, but our own measurements win where they differ): Of the troops lost to a full Infirmary, about 70% can be won back slowly at the Enlistment Office. (Strat Game Sloth 2025-08)
@hx
🧬 HEROES ACROSS GENERATIONS (🔬 Research sub-tab, officer-x7k2p9.html#hx, 英雄跨代比較; added 2026-12-28, Sherry: a cross-generation hero guide — who lasts, who goes with whom, who comes back in which generation, what each hero is for, how many stars are enough). Gen 1–9. Read-only, no member data. Since 2026-12-29 the same page is public for members in all 12 languages: site → 🔬 Research Reports → 🧬 Heroes across generations (without the "where this comes from" part). Hero names follow the game in the reader's language. Bear Hunt rows come from a simulator checked against battle reports (Gen 1–8); rally, garrison, joiner and Arena groups are the top group of the same testers' lists; Gen 9 is from previews and untested — say so when you answer from it. Cards on the page, top to bottom:
- 🌳 Decision tree (first card, 2026-12-28; the earlier 💡 In short card was removed at Sherry's request): the reader picks what they mostly do (lead Bear Hunt rallies / join rallies / lead attack rallies / hold buildings / play the Arena), the generation their kingdom is in (1–9) and, for Bear Hunt, whether they have Amadeus; the card then lists who to use now (from the seat table), how far to raise each hero, where the shards come from, until which generation the hero is used, and what changes in the next generation. For "join rallies" the card shows three groups for Bear Hunt and for PvP: the top group, "also fine" (bear: Rosa from Gen 4, Hilde, Jaeger, Thrud, Vivian, Yang; PvP: Howard, Quinn, Rosa, Fahd, Vivian, later Charles, Eric, Theia, and Petra / Thrud / Yang), and "not as the first hero" (bear: every hero whose first skill is defensive or does nothing on the bear — Jabel, Helga, Saul, Howard, Quinn, Gordon, Fahd, Zoe, Eric, Alcar, Long Fei, Triton, Sophia, Charles, Diego and the Gen 9 heroes; PvP: Jabel, Helga, Marlin, Zoe, Jaeger, Alcar, Long Fei, Sophia, Liz). When an officer asks "who should X build", answer the same way: ask the role and the generation if they are not given.
- 🗓️ Who holds each seat, by generation (Gen 1 → 9): Bear Hunt infantry: Amadeus throughout; without Amadeus / Helga: Howard, Zoe, Zoe, Alcar, Alcar, Alcar, Zoe, Zoe or Diego, Zoe / Diego / Lotte. Bear Hunt cavalry: Jabel, Jabel, Petra ×4, Ava ×3. Bear Hunt archer: Saul, Marlin, Marlin, Rosa (or Marlin), Rosa (or Marlin), Yang, Yang (or Wee & Woo), Luna (or Yang), Luna. Bear Hunt joiners: Amane + Chenko as the base; one Marlin in Gen 2, 4, 5, 7; from Gen 7 Ava and one Petra. Attack rally leaders: G1 Amadeus Jabel Saul · G2 Amadeus Hilde Marlin · G3 Amadeus Petra Marlin · G4 Amadeus / Alcar, Petra, Rosa · G5 Long Fei Thrud Rosa · G6 Triton, Thrud / Sophia, Yang · G7 Triton / Charles, Ava, Yang · G8 Diego Ava Luna · G9 Lotte Bayar Luna. Garrison leaders: G1 Amadeus Jabel Saul · G2 Zoe Hilde Saul / Marlin · G3 Eric Hilde Jaeger · G4 Alcar Margot Jaeger · G5 Long Fei, Margot / Thrud, Vivian · G6 Triton, Sophia / Thrud, Vivian · G7 Charles, Sophia / Thrud, Wee & Woo · G8 Diego Liz Wee & Woo · G9 Lotte Liz Theia. 60/40 garrison (from Gen 4): Alcar Margot Saul · same · Triton Sophia Saul · Charles Sophia Wee & Woo · Diego Liz Wee & Woo · Lotte Liz Wee & Woo / Theia. Arena top group per generation is also listed.
- ⏳ How long each hero is used: one row per hero with marks per generation (🐻 Bear Hunt leader, 🤝 Bear Hunt joiner, ⚔️ attack rally leader, 🛡️ garrison leader, 🧩 PvP joiner, 🏟️ Arena) and the span of generations.
- 🌳 Decision tree: the answers "Join rallies" and "Hold buildings (garrison)" also show 🛡️ Garrison joiners: 2 Saul + 2 Gordon.
- 🤝 Who goes with whom, and who comes back (shown as hero pictures since 2026-12-28, in four boxes: ✅ use together, ❌ not together, 🟰 same kind — either one works, ↩️ comes back; the sentences are folded under "Why"): Amadeus + Petra lead the bear together Gen 3–6. Petra and Zoe clash in one rally (same kind of skill, under 5% more together) — with a Petra in the rally Alcar is the better infantry leader. One per rally for the heroes whose first skill is chance-based — Petra, Marlin, Zoe, Jaeger, Jabel, Helga, Long Fei, Sophia: two of the same hero do not add up, and the leader's own one counts too (stat-type skills like Chenko's, Amane's and Rosa's do add up). Marlin leads the bear better than Rosa again from Gen 4 on accounts with high non-hero stats (about 1,350–1,400%; about 825% with 4★ heroes), and one Marlin among the joiners helps when Rosa leads (OFFICERS ONLY since 2026-12-30: the members' pages leave out every joiner whose first skill is chance-based — Jabel, Helga, Zoe, Marlin, Jaeger, Petra, Rosa, Long Fei, Sophia, Liz, Theia — because they are hard to coordinate; never suggest them as joiners in a text meant for members). Saul is the third hero of the 60/40 garrison in Gen 4–6; Wee & Woo replace him in Gen 7 (a Saul garrison needs about 8% more troops). From Gen 7 one Petra joiner is worth about 43.75%. Zoe returns as bear infantry in Gen 7–8 for players without Amadeus. Yang vs Wee & Woo for the bear: below about 700–750% non-hero stats Wee & Woo, above Yang; Luna takes over in Gen 8, Yang still ahead above about 2,000%. Joiners work best in different kinds: Amane (Attack) with Chenko / Yeonwoo (Lethality); Vivian, Ava, Wee & Woo are rare kinds; Margot and Luna are the same kind as Amane. Sophia and Long Fei share the same first skill and weaken each other. Hilde and Saul drop from gold keys and Intel Missions from Gen 4. Non-hero stats = average Attack and Lethality of archers and cavalry without the hero's own bonus.
- ⚖️ Heroes that are often compared (who is ahead per use, one line why): Petra vs Margot (Petra for the bear and rallies, Margot for garrisons and as a joiner — not a replacement) · Marlin vs Rosa (Rosa about 25% ahead on the bear at 5★ each; Marlin again above the non-hero-stat threshold) · Zoe vs Alcar (Alcar as bear infantry when a Petra is in the rally, and for garrisons) · Alcar vs Long Fei (Alcar in the 60/40 garrison, Long Fei slightly ahead in attack rallies and solo marches) · Petra vs Thrud (Petra on the bear, Thrud for PvP attack rallies) · Rosa vs Yang (Yang about 25–30% more on the bear; one alliance reports 30–60%) · Yang vs Wee & Woo (bear: threshold about 700–750%; garrison and Arena: Wee & Woo) · Yang vs Luna (Luna in Gen 8, Yang above about 2,000%) · Petra vs Ava (Ava at 4★ with skills at 4 beats a fully built Petra, about 20% ahead fully built; Petra becomes the best single joiner) · Saul vs Wee & Woo (a Saul 60/40 garrison needs about 8% more troops) · Saul vs Jaeger (Saul when no archers are sent, Jaeger with three troop types) · Margot vs Sophia (Sophia ahead only through stats) · Long Fei vs Triton (Triton on defence, no real difference on attack) · Charles vs Diego (Diego: same garrison strength with about 12% fewer troops) · Amadeus vs Zoe (Amadeus at 2★ about 90% of the best other infantry leader) · Gordon vs Howard (Health first for defence joiners) · Amane vs Margot (same joiner kind, also Luna) · Zoe vs Diego (bear infantry without Amadeus in Gen 8: about equal).
- ⭐ How many stars: 4★ unlocks the last skill level, later stars only add stats. Shards in total 60 / 175 / 475 / 1,075 for 2★ / 3★ / 4★ / 5★; each tier above 4★ = 100 shards, about 4% of the hero's full stat. Amadeus as bear leader: 2★ about 90% of the best other infantry leader fully built, 3★ slightly ahead, 4★ over 130%. Ava at 4★ with skills at 4 beats a fully built Petra on the bear. A Hero Roulette round gives about 165 shards (three rounds = 4★, about seven = 5★). Joiner heroes: 4★ and first skill level 5; a rally uses the four highest skill levels, then join order. Table "when a new hero's troop Attack / Defense reaches the old hero's 5★ value" (stats only; our own curve at 3★–4★, a guide video above 4★, Gen 4+ not checked): one generation apart about 4★+3 or 4★+4 (Gen 3 → 4: 4★+2), two apart about 4★, three apart about 3★+1 — e.g. Rosa reaches a 5★ Marlin at about 4★, Margot a 5★ Petra at 4★+2, Alcar a 5★ Eric at 4★+2.
- 🔧 Exclusive gear (Widgets): what to weigh — a rally Widget only works in attack rallies you lead, a garrison Widget only when defending a place a rally can be sent to; a joiner uses the leader's Widget, not their own. Even levels raise the expedition skill (multiplies; 5 / 7.5 / 10 / 12.5 / 15% at levels 2 / 4 / 6 / 8 / 10, the same in every generation); the Widget's own Lethality and Health for that troop type add up and grow by generation (level 10: Gen 1 50%, Gen 2 60%, Gen 3 70%, Gen 4 92.5%, Gen 5 111%, Gen 6 133.5%, Gen 7 160.5%, Gen 9 232%). Pieces in total: level 2 = 15, 4 = 50, 6 = 105, 8 = 180, 10 = 275 (each level 5 more than the last). Raise stars first (below 4★ skills are not maxed). A Widget cannot move to another hero, so it pays most on long-lived heroes. Guide videos' opinion for low spenders (not tested by us — say so): garrison Widgets stop at level 2, rally Widgets of Bear Hunt and rally leaders as high as possible. Free sources: Buccaneer Bounty (current generation), Hall of Heroes (one or two generations back, cheaper the older). No Widget counts in Mystic Trial. In the bear-joiner row Amane, Margot (from Gen 4) and Luna (from Gen 8) are the same kind and interchangeable, as are Chenko and Yeonwoo.
- 🃏 Every hero: Widget kind (rally or garrison) and stat, where the shards come from (Hero Roulette, Hall of Heroes, event hero, packs, free), how far to raise, generations used, short notes.
- ⚠️ Skills that work differently from their text: Petra's first skill is about 43.75% in effect and does not stack; Zoe's first skill does nothing on the bear; Rosa's first skill counts as Lethality and stacks; Alcar's damage-reduction skill starts on cooldown and stops when his infantry are gone; Thrud's cavalry hit strikes all three troop types and her third skill needs some cavalry; Vivian triggers far less with two troop types; Triton's "skill damage +30%" only multiplies skills that deal their own damage; Sophia's second skill does not work on the bear; Yang's first skill fires twice in a ten-turn bear fight; "damage taken −20%" counts like Health +20%; a rally Widget only works in an attack rally you lead, a garrison Widget wherever a rally can be sent, even one against one; in a garrison the stats and hero skills come from the strongest player inside.
The 🦸 Heroes tab (#hr) keeps the max-investment comparison and the second uses; this tab is the across-generations view.
@gn
📺 GUIDE NOTES (🔬 Research sub-tab, officer-x7k2p9.html#gn, 攻略補充; added 2026-11-12, Sherry: the public guides were mostly written by others and are NOT changed — where well-known guide videos differ (≠) or add details (+), or show other alliances’ ideas, it goes here). From 684 YouTube transcripts (Strat Game Sloth and Rocket Noodles = high trust; wetcat, Xora, WOSKing, Kingshot by Efim, Falcon = medium). Since 2026-12-05 the page shows only the points themselves, short (Sherry: no wordy descriptions): no "≠ / +" labels, no channel names, dates or ✓ marks, no badge or intro line. When you answer from it, say it comes from guide videos. Sections:
- Eternity's Reach: ≠ public guide: the level 3 skill (5,000 copper each minute) only triggers on normal veins, not unstable ones. When unstable veins appear, keep sending one march to a normal vein every minute and recall it; send the rest to the unstable veins. Sending everyone away costs about 30,000 points. (Strat Game Sloth 2026-01)
- Swordland Showdown: + adds to the public guide: personal rewards follow Personal Relic Points. Defeating enemy troops gives only personal points — attacking 80 and defending 40 per 10,000 troop power — and holding buildings alone can't reach the top personal tier. Once our buildings are safe, spare marches can hit weak cities nearby. (Strat Game Sloth 2025-09 (may be outdated)) | + adds to the public guide: no troops die here. If your troops are spent, you can leave, wait 12 minutes, heal (healing speedups work) and come back in. (Strat Game Sloth)
- Tri-Alliance Clash: + adds to the public guide: be in the battle when it ends — no rewards if you're not there. Leaving means a 12-minute wait before you can rejoin. (Strat Game Sloth 2025-10) | + adds to the public guide: personal points come only from fighting — beating an enemy squad (NPC guards too) 3,500, being beaten 1,500; sitting on a building gives none. "First to capture the temple +50,000" is a rumor; only holding it at the end gives +50,000. (Strat Game Sloth 2025-10 (may be outdated)) | Not settled: Strat Game Sloth says Tri-Alliance buffs work live (a buff that runs out mid-battle is gone, so battle buffs go on within the last hour before it starts); a Korean table says they lock in at registration. We'll check with our own reports. (Strat Game Sloth 2025-12 vs a Korean table)
- Viking Vengeance: Rocket Noodles says the city owner gets 50% of a held wave's points. Our own reports show the owner gets a fixed 2,700 + 1,800 × wave and the reinforcers share half of that (owner about ⅔) — we go with ours. (Rocket Noodles 2025-09 vs our test; our reports agree)
- Outposts: + adds to the public guide: different levels of the same Outpost type stack (Lv. 2 + Lv. 4 Arsenal = 5% + 8%). One bug has been seen where a held Outpost wasn't counted — after capturing, check the Occupation Buff screen. (Strat Game Sloth 2025-09)
- Other events: Cesares Fury: always pick the highest difficulty; bringing Diana saves up to 20% stamina; you have 3 days. (Strat Game Sloth 2025-08) | Merchant Empire: launch caravans a few hours after the 00:00 UTC reset — fewer raiders then. (Strat Game Sloth 2025-07) | Alliance Mobilization: unfinished tasks carry over to the next day; after all milestones, every extra 200 points still gives a chest. (Strat Game Sloth 2025-08) | Golden Glaives: in the 8 hours before it starts, finish Intel Missions but don't turn them in; turn them in when it starts for extra rounds. (Strat Game Sloth 2025-06) | Castle Battle: the first one is around kingdom day 54, then about every 16–18 days; milestone rewards come even if the castle isn't held. (wetcat 2026-03) | Healing: heal in batches — only as many troops as one ally's help can finish at once (more allies helping, bigger batches). (Strat Game Sloth 2025-08)
- Other alliances' Bear Hunt ideas (for reference): Staggered Bear Hunt: each player's join amount is capped at about 1/14 of the alliance's average rally capacity, so everyone joins 3 waves with the same march. Scores are more even, but it needs watching for all 30 minutes. (Strat Game Sloth) | Some alliances run one hunt where strong leaders open rallies only for lower scorers, so everyone can set a personal best. (Kingshot by Efim 2026-05)
@tb
🦣 TERROR RALLIES report (🔬 Research sub-tab, officer-x7k2p9.html#tb, 巨獸集結) — Sherry's OWN RESEARCH, STILL BEING TESTED (2026-11-11), NOT official; from 13 Terror battle reports on Sparrow's two accounts (Lv3–Lv8). Say so when you answer from it.
- Terror (巨獸) = the second map monster type; each level is a different animal: Lv3 Great Moose (巨型駝鹿), Lv4 Alpha Black Panther (巨型黑豹), Lv5 Regal White Lion (巨型白獅), Lv6 Ironclad War Elephant (巨型戰象), Lv7 Ironclad War Bear (巨型戰熊), Lv8 Titan Roc (泰坦巨鳥). Lv1–2 are no longer on the map. Each level: stats about +110%, troops one tier higher.
- Game Recommended Power (推薦實力, whole rally): Lv3 5,480,000 · Lv4 37,797,400 · Lv5 142,724,200 · Lv6 279,000,000 · Lv7 683,100,000 · Lv8 1,356,300,000.
- Rally power ≈ leader's march power ÷ leader's march capacity × all troops in the rally (march power and capacity = top of the leader's march page, 3 heroes, full march; the battle uses only the leader's stats). Rally power ÷ Recommended Power: 1.5× or more easy (under 10% hurt); about 1× win, 20–30% hurt; about 0.7× barely win, about half hurt; under 0.5× lose. About ±30%; joiners should be about the leader's tier.
- Troops needed for 1× = Recommended Power ÷ leader's march power, in multiples of the leader's own march capacity (e.g. 100M leader: Lv6 2.8×, Lv7 6.8×, Lv8 14×).
- Sure: a Terror rally needs joiners to depart; it's a normal rally (one leader's stats); almost all hurt troops are only lightly injured, no troops lost in 13 reports; cavalry didn't fall, infantry and archers did. Likely: Recommended Power ≈ 1.25× the power that only just wins. Not known yet: more leaders to confirm, weaker joiners' effect, best troop mix.
@vv
🪓 VIKING REPORT tab (officer-x7k2p9.html#vv, 維京研究) — Sherry's OWN RESEARCH on Viking Vengeance (updated 2026-11-06), NOT official game rules; worked back from her screenshots and battle-report sums (11/03 difficulty 11, waves 1–20; 11/06 about 60 more reports) and it will keep changing as she tests more. Say so when you answer from it.
- 📄 Save as PDF (存成 PDF, top right of the tab, Sherry 2026-11-19): opens the browser print window with the report only, in light colours and in the language the page is in. Choosing "Save as PDF" there gives a file the officer can send to someone who cannot open this tab. Left out of the file: the calculator, the wave picker and the folded "how we worked it out" part; the file does not show this page's address or name. Nothing is uploaded; the report holds no member data.
- Each wave has a fixed number of Vikings; if the city holds, they all die. Kills are split by each person's troop count × troop tier (one troop's strength: VI 20, VII 27, T8 38, T9 50, IX TG1 54, T10 66, TG1 71, TG2 76, TG3 83 — 1 TG3 ≈ 1.17 TG1 ≈ 1.66 T9; same ratio for infantry and cavalry, checked on 41 infantry and 18 cavalry battles within 1%).
- Two piles: a cavalry pile = the number of Viking cavalry, for our cavalry, but only when Ambusher (奇襲, cavalry troop skill: 20% chance to bypass Infantry and attack Archers) triggers — and then cavalry may get all of it, part of it, or 0 (if it triggers late the infantry has already finished). No Ambusher → cavalry 0 and that pile goes to infantry. Everything else goes to infantry. Inside each pile: troops × tier (11/06: every person within 3 kills, even 14 people at the HQ). In the battle report's skill page the Ambusher line only appears when it triggered. Exception — a city short on infantry: cavalry and archers join in without Ambusher, cavalry can get part (or even more than the Viking cavalry).
- Hero skill kills (Marlin's stone, Petra's cut, hero domain…) go into the total and are shared by troops × tier, not kept by the hero's owner. Reinforcing archers always 0; the owner's own archers sometimes get a little (wave 17, 19 on 11/06; when is unknown).
- Points (normal city): the owner gets a fixed 2,700 + 1,800 × wave; the reinforcers share half of that, split by kills. Elite waves 7, 14, 17: both ×2. If the wave isn't cleared (not enough infantry) it still says Victory, but points = base × share killed (the report's loss rate; e.g. 65% killed → 65% of the points). A lone account holding its own city (no reinforcers) got ⅔ of the owner points (reason unknown). Kills by the owner's own troops → that part of the pile goes to nobody; a city with no reinforcer → nobody gets that pile. The page has a wave slider and a calculator (my infantry + tier vs. others' → my estimated points; assumes the wave is cleared and the owner's troops kill nothing).
- Waves 10 and 20 only attack the Headquarters (HQ), not the cities. HQ: kills split the same way; points = kills × a fixed rate (wave 20: 0.5253). 11/06 wave 20: each X TG3 infantry killed ≈ 0.83, each TG3 cavalry ≈ 0.96 (Ambusher triggered). The garrison captain gets no extra share. Which 4 reinforcers' joiner skills a city uses is picked as in a rally: higher skill level first, same level → join order (Sherry 2026-11-19; adopted 11/07 from the rally rule, not separately tested on Viking reports).
- Kills per 1,000 X TG3 infantry (11/06, average of cities; cities differ up to 2×): wave 1 4.5, 3 11, 4 19, 5 29, 7 52, 8 56, 9 71, HQ wave 10 45. A folded "three layers" part explains: 1) split inside a troop type (very exact), 2) total kills depend on the battle (needs a round-by-round simulation), 3) points = base × share killed.
- Do: reinforce with highest-tier infantry; city owners keep only archers at home; every city needs a reinforcer; spread infantry over several cities (except one that might fall); if you can't send everything, send infantry first and keep cavalry home; a city short on infantry (might not clear) gets infantry first — there the owner's Attack / Lethality buffs help.
- Doesn't change your points (in a city that clears the wave): Attack / Lethality / Defense buffs and pet debuffs (TESTED 11/06: on from wave 16, every share stayed exactly the same); which or how many heroes you send, or being the garrison captain (11/06 waves 13, 20); gambling on cavalry (11/06: same power, cavalry earned about ¼ of infantry).
- Not known yet: points when a city falls; why a lone account gets ⅔; how much infantry guarantees a clear; what decides cavalry's share after Ambusher; when the owner's archers score.

- 📺 From guide videos card (added 2026-11-12; outside guide channels, the page shows the points as plain extra reading since 2026-12-05: no channel names, no dates, no ✓ "our reports agree" marks — say it comes from guide videos, not from our research; treat as likely true, but our own measurements win where they differ): Waves 7, 14 and 17 skip offline owners, so whoever reinforces them gets nothing that wave — for those waves, reinforce members who are online. (Strat Game Sloth) | At difficulty 11, about 200–300k troops of T8–T9 or better inside a city usually hold all 20 waves. (Strat Game Sloth 2025-07 (another alliance)) | A wave counts as held only if at least 50% of the Vikings are killed. Fail twice in a row and the Vikings stop attacking that city — no more points from it. (wetcat 2026-02)
@bearplan
🐻 BEAR ANALYSIS tab (officer-x7k2p9.html#bearplan, 熊獵實測; a growthCol patch that carries a title now creates that trap's ranking table when it does not exist yet (before 2026-11-15 it was skipped silently, which is why the Trap 1 personal ranking of 11/13 did not appear); the folded detail table shows its hero and note cells in the reader's language — hero names in en / pt / ar / ko, notes in English outside Chinese, since those cells are typed in Chinese; admins: the 📥 Update data box also takes a small {"patch": [...]} JSON that changes only parts of the review already open; renamed from Bear plan 2026-11-07, Sherry: "it should be a measured analysis — merge things, correct old ideas, don't pile them up"). The old 11/01 rally-plan draft (fewer, stronger rallies; timeline) is no longer shown. Data from the research ledger (Project doc claude/bear-findings.md + csv), pasted by an admin with 📥 Update data and kept encrypted — names and numbers only come from the officer data, never guess them. Sections: SINCE 2026-11-11 it is one Bear page with 🐻 Bear Hunt report: chips at the top (🎯 Scoring = #bh; 👑 Leaders, 🦸 Joiners & heroes, 📈 Trend = #bearplan?r=leaders / heroes / trend; the 🚩 Sending troops report was removed 2026-11-11). Each officer report shows 🔎 What we saw (only what the page doesn't show below), 💡 Suggestions (advice, not rules), then its tables: Leaders → official A / B teams per trap as bars, 'Not leaders' folded, the full table folded; Joiners & heroes → 🦸 Leader hero sets (updated 2026-11-12, ledger A14): with hero portraits, how hard the rally hits with the same stats — Amadeus / Petra / Marlin 1.00, Amadeus / Jabel / Marlin 0.82, Zoe / Petra / Marlin 0.79, Zoe / Petra / Quinn 0.70; rally strength ≈ K × this number × joiner slots filled; with Petra, Zoe only adds Attack +25% (Sundering Wound does nothing on the Bear, Infinite Arsenal doesn't stack with Petra's Evil Eye); each rally swings about ±8% (the older simulated table where every set was within a few % is replaced); Trend → totals hunt by hunt + each player's troop factor. The 🐻 Bear analysis entry in the research bar is hidden — open it from the chips on the Bear page.
- Top: data range (Bear Trap 2 ×4 hunts, Bear Trap 1 ×2; 1,128 rally mails, Trap 1 only ARMADA's rally; 8 troop pages) and three numbers (Trap 2 total 11/06 19.10B, Trap 1 29.72B, 8 of 14 Trap 1 leaders without City Bonus).
- 📋 Official leader list (Sherry 11/07): per Bear Trap an A team that opens at 0:00 and a B team at +0:45; everyone else only opens with 6:30 left (non-leader rallies). The names are in the officer data.
- 👑 Leaders, one table per trap, sorted A → B → non-leaders (tag after the name); the Bear Trap 2 "Mails" column = each member's score in that rally ÷ the same person's score in ASHISH's rally that day (median, number of mails in brackets); K = (1 + archer Atk + troop Atk)(1 + City Atk + rally Exclusive Atk)(1 + archer Leth + troop Leth)(1 + City Leth + rally Exclusive Leth), ASHISH 11/06 = 1.00, next to the K the mails measured, and the City Bonus (shown as information — never pushed; Sherry 11/07: "don't force people to turn it on"). Mails come out ~10% below K (joiner and chance skills don't show). Trap 1 has two layers (HADES, Nia far above; 🟡, only ARMADA's mails).
- 🚩 Where marches score most: the rally you join matters most (same archer march 45–58M strong / ~40M middle / 10–20M weak); archers to the strongest rallies, 0-archer marches to later rallies; later rallies shouldn't take only infantry/cavalry (🟡); strong rallies fill in 20 s–2 min, later ones in the last minute; personal rank follows which rallies your marches joined (🟡); joiner skills: 4 slots, 6–12 people fight for them, 0 / 4 ≈ ×0.4–0.6, likely skill level first (🟡); one rally swings 10–25% per wave, up to 1.36×; City Bonus ≈ ×1.21 (+10/+10) to ×1.4 (+20/+20), leader's only — just information, don't push anyone.
- 🎯 Each player: troop factor = troop tier × (1 + Valora's Hunter Instinct), reference = 1.00; totals hunt by hunt per trap (folded, ▲▼).
- 📸 What to capture next hunt; 📋 full leader table with every input (folded).

@growth
🧭 GROWTH tab (officer-x7k2p9.html#growth, 發展方向, page title "Attack vs Defense / 進攻 vs 防守") — reference material (Sherry, 2026-10-31, for Armada and Nia): what an attack (rally) leader and a defense (garrison) leader need, Gen 1–5, from our battle reports and simulations. No names, nothing decided. Read-only text. (Governor Gear, gems and hero gear stat order is the same for both sides.)
- ⚔️ Attack (rally leader): heroes with offensive Widgets — infantry Amadeus (paid, the only infantry rally Widget) / Helga (paid), cavalry Petra (Hero Roulette) / Thrud (heavy spend), archer Marlin → Rosa (Hero Roulette) → Vivian. Widgets: Amadeus, Petra = rally Attack; Helga, Marlin, Rosa, Thrud = rally Lethality. Stats: infantry Defense + Health > archer Lethality > archer Attack > cavalry. Big rally capacity (one big rally beats two small). Ratio 50:20:30, infantry ≥ 40%. Strong target: rallies in a row, expendable first, strongest leader last. Joiners: first 4 with a hero, 2 Attack (Amane, Margot) + 2 Lethality (Chenko, Yeonwoo, Amadeus).
- 🛡️ Defense (garrison lead): the lead's key stat is GARRISON CAPACITY (how many troops can hold the building) — build it first (Sherry, 2026-10-31). The garrison uses the stats and hero skills of the strongest person inside. Heroes with defensive Widgets — infantry Eric / Alcar / Long Fei (Hero Roulette) / Zoe (Hero Roulette, F2P main), cavalry Jabel (free) / Margot / Hilde, archer Jaeger / Saul. Widgets: Zoe, Saul, Long Fei = garrison Attack; Jabel = garrison Lethality; Eric = garrison Defense; Hilde, Jaeger, Alcar = garrison Health. Same stat order. The lead takes about 32% more losses (B29) — Infirmary ready. High infantry share is right; with no cavalry in the garrison Margot's cavalry parts do nothing. Defensive Widgets also work when your own city is attacked (B16, B20).
- Hero Roulette heroes (Gen 1–5): Saul, Zoe, Petra, Rosa, Long Fei — for free players "free" basically means in the Hero Roulette (Sherry, 2026-10-31). Jabel: Mythic shards farmable. Amadeus, Helga: paid. Thrud: heavy spend.
- 🌳 WHEN TO PICK A DIRECTION (top card of the Growth page, Sherry 2026-11-04; our estimate from the 💎 Investment gems per +1%, ≈ 20,000 gems line): before these milestones everything helps attack, defense and Bear alike, so raise a bit of everything — Governor Charms all Lv3 (Lv4+ 2× dearer), research first levels of each tier up to tier V (VI far dearer), Governor Gear Epic 3★ (Epic T1+ far dearer), pets breakthrough to Lv50, Pan Lv60 (economy), Valora Lv30 (Leader By Example + Weapon Obsession: +5 × 100 Enhancement XP and +5 Forgehammers each Bear Hunt), the 3 main heroes' Hero Gear +60 and Mastery Forging Lv1. After that it splits: ⚔️ PvP rally leader (offensive Widgets, rally capacity, infantry Health > cavalry/archer Lethality, then Roman — the guide's big-spender / rally-leader order is Valora → Roman → Pan); 🛡️ garrison lead (defensive Widgets, garrison capacity); 🐻 Bear leader = a side branch of the rally leader (shares rally Widgets, rally capacity, City Bonus; stats only archer Attack × Lethality so Charms / Hero Gear for archers first — clashes with PvP's infantry Health; Valora's Dance of the Hunt to max, +30,000 rally capacity per level; battle pet skills don't work on the bear); 🤝 joiners need no direction (Pan → Valora → Roman; Valora's Savage Advantage adds to their own Bear Hunt march; non-battle pets Lion / Cheetah are the useful ones). Battle pet skills (Moose enemy Health ↓, Grizzly Bear enemy Lethality ↓): the guide lists only Beasts, Rebels, Terror rallies, Dreadwolf; in a rally only the leader's count; PvP rallies / garrisons unknown. Not known: whether rally leaders should still raise Pan first; whether pet battle skills work in garrisons. The 💎 Investment page's "My next step" links here.
- Follow the Widgets you already built.
- ⚙️ Stats & gear (both sides): strength = (1+Attack)(1+Lethality) × (1+Defense)(1+Health); +1 point is worth about 1 ÷ (100 + current %), so the LOWER stat gives more. Most people have Attack / Defense far above Lethality / Health, so Lethality + Health come first: Governor gems (that troop's Lethality + Health, Lv2 12% / Lv3 16% each), hero gear (helmet + boots = Lethality, gloves + chest = Health; enhance first, then mastery), Widget stats (first levels need only 5, 10, 15 parts — the cheapest 1%), hero talent at max, pets (lower the enemy's). Attack + Defense second: Governor Gear, hero level and stars, research, Master. Order for attack & defense leaders: infantry Health > cavalry / archer Lethality > infantry Defense > cavalry / archer Attack > cavalry Health / Defense (no use). Bear lead: archer Lethality > archer Attack > cavalry > infantry. Hero gear and Widget stats only count when that hero marches.
- Who fits: attack = highest board strength + offensive-Widget heroes; defense = big garrison capacity, often in our garrisons and the strongest there, with defensive-Widget heroes.
- 🦸 The hero details are on their own tab now: 🦸 HEROES (officer-x7k2p9.html#hr, 英雄; 🔬 Research, right after 🧭 Growth; button "🦸 Hero comparison, compare two heroes, joiners → Heroes" on this page).

- 📺 From guide videos card (added 2026-11-12; outside guide channels, the page shows the points as plain extra reading since 2026-12-05: no channel names, no dates, no ✓ "our reports agree" marks — say it comes from guide videos, not from our research; treat as likely true, but our own measurements win where they differ): Governor Gear: get all six pieces to the same tier first, then push three at a time, so you keep the 3- and 6-piece set bonuses. (Rocket Noodles 2026-09) | Infantry stats keep their value through every generation (infantry is always the front line); the damage side switches between archers and cavalry. (Strat Game Sloth 2025-12)
@hr
🦸 HEROES tab (officer-x7k2p9.html#hr, 英雄, in 🔬 Research right after 🧭 Growth; split off from Growth on 2026-11-05 because Growth got too long — Sherry): which hero is how strong and what to do with the others. SHOWS GEN 1–4 ONLY for now (Sherry 2026-11-28, asked by members: Gen 5 is not here yet) — Long Fei, Thrud and Vivian are hidden on this tab and on the public 🦸 Heroes research page; 🧭 Growth still lists them. Cards in this order: 🦸 Hero comparison, ⚖️ Compare two heroes, 🛡️ Garrison joiners, 🎯 Second uses, 📄 Generation 4 — key points (then 🟡 to be confirmed), then the 🃏 Hero Cards button. Choosing a direction (milestones, side by side, which heroes per side, stats & gear, who fits) stays on 🧭 Growth.
- 🦸 Hero comparison AS SHOWN NOW (Gen 1–4 only; the same model worked out again without the three Gen 5 heroes, so the gap is counted from the best hero that is left): PvP rally lead — infantry Alcar, Amadeus −39%, Eric −41%, Helga −44%, Zoe −48%; cavalry Petra, Margot −1%, Hilde −16%, Jabel −21%; archer Rosa, Jaeger −20%, Marlin −22%, Saul −39%. Garrison lead — infantry Alcar, Eric −41%, Zoe −48%, Amadeus −54%, Helga −58%; cavalry Margot, Hilde −15%, Jabel −20%, Petra −23%; archer Jaeger, Rosa −5%, Saul −24%, Marlin −26%. Bear lead — infantry Amadeus, Helga −17%, Alcar −32%, Zoe −40%, Eric −54%; cavalry Petra, Margot −12%, Jabel −18%, Hilde −23%; archer Rosa, Marlin −18%, Jaeger −39%, Saul −44%. MODEL FIXED 2026-11-29 (Sherry: "你本來就應該帶進去算", checked against Kingshot Optimizer's hero pages): it now counts the bigger Widget troop stats of the two paid Gen 1 heroes (Amadeus +62.5%, Helga +55.5%, not the Gen 1 +50%), Alcar's two infantry damage skills ADDED (same kind of bonus; was multiplied) and Margot's garrison Widget as Lethality (was Attack). Their 5★ talents (Amadeus: all troops Lethality and Health +15%; Helga: Attack and Defense +10%) are NOT counted: they work for the whole account even when the hero is not in the team, so they make no difference between two heroes in the same slot — but they are a reason to star these two (their shards come only from VIP packs and the Hall of Governors top 10; general Mythic shards cannot be used, so their stars cost far more). Alcar's PvP lead over Amadeus (+65% at the same stars) comes only from his two infantry damage skills and is under 'to be confirmed' — other guides rate Amadeus the rally infantry and Alcar a garrison hero. Head to head as shown: Eric → Alcar +70% (garrison and PvP), Marlin → Rosa +22% Bear / +28% PvP and garrison. The older lines below that name Long Fei, Thrud or Vivian are the full Gen 1–5 numbers — use them only if someone asks about Gen 5.
- 📄 Generation 4 — key points card (🦸 Heroes tab, last card; Sherry 2026-11-28: no source label, it is part of our guidance — never call it an outside guide or name where it came from). Key points: Alcar = best infantry for garrison lead, a must for garrison leaders (PvP rally lead: see to be confirmed); Margot = garrisons, skip her if you built Petra and do not defend, her Attack +25% makes her a joiner; Rosa = strong Bear and attack-rally lead, ahead of Marlin at max but needs about the same stars and Widget as Marlin before replacing him; F2P joiners = Chenko / Yeonwoo (Lethality +25%) or Amane (Attack +25%) for rallies, Gordon (Health +25%) and Saul (Defense +10%, Health +15%) for garrisons. 🟡 To be confirmed (say so): garrisons with Alcar + Margot may move to 60:40:0 (infantry:cavalry:archers); attackers may answer with 50:0:50; accounts may split into all-three / defense (inf+cav) / attack (inf+arch) specialists; Bear infantry without Amadeus — Alcar beats Zoe (Zoe −40% vs Alcar −32% from Amadeus) for two separate reasons: Zoe's Sundering Wound (bleed) does nothing against the Bear at all (a game rule, with or without Petra), and with Petra in the team her Infinite Arsenal does not stack with Petra's Evil Eye (our Bear letters: Zoe + Petra leaders ≈ 0.70 of the Amadeus + Petra ones); if Alcar's 'target takes +25%' does not stack with Evil Eye either they are about even, so the Bear alone is no reason to switch — Alcar's real gain is PvP and garrisons; Alcar not yet checked with letters; Saul as third garrison hero with no archers may not need 5 stars (our comparison assumes archers); PvP rally infantry — at the same stars our numbers put Alcar about 65% ahead of Amadeus only through his two infantry damage skills, other guides rate Amadeus the rally infantry (Alcar has no rally Widget); Amadeus's talent is account-wide, so it is not in the comparison, and his stars cost far more (own shards only). The page shows Gen 1–4 only for now.
- ⚖️ Compare two heroes (🦸 Heroes tab, card after 🦸 Hero comparison; Sherry 2026-11-03): pick a troop slot (infantry / cavalry / archer), two Gen 1–5 SSR heroes of that slot and each one's Widget level 0–10; bars show who is stronger as 🐻 Bear lead, ⚔️ PvP rally lead and 🛡️ garrison lead and by how many %. Same model as the hero comparison (max level and stars). Rally Widgets count only when opening a rally (Bear, PvP), garrison Widgets only in garrisons. Example: Petra vs Hilde, both max Widget — Bear Petra +29%, PvP rally Petra +20%, garrison Hilde +10%; Petra at Widget 7 vs maxed Hilde — Bear Petra +22%, PvP Petra +12%, garrison Hilde +12%. The same hero can be picked on both sides to compare two Widget levels (Sherry 2026-11-03): the Widget's troop Lethality + Health grow by max ÷ 10 each level (checked on Jabel, Zoe, Petra); its +15% skill unlocks at +2 and levels up at +4, +6, +8, +10 (confirmed by the kingshotmastery.com widget guide; Lv1 = ⅓ of Lv5 from our screenshots, even steps between assumed). E.g. Petra Widget 7 → 10: Bear about +6%, PvP rally about +7%. Choices are remembered on the device.
- 🎯 Second uses (🦸 Heroes tab, card after 🛡️ Garrison joiners; Sherry 2026-11-03, from claude/kingshot-hero-guide-gen1-5.md; Gen 1–5 + SR/R heroes only): a joiner only uses the FIRST hero's top-right skill — troop type, generation, stars and hero gear don't matter, so heroes weak as leaders can be great joiners. Damage joiners (Bear, PvP rallies), fixed: Amane / Margot Attack +25%, Yeonwoo / Chenko / Amadeus Lethality +25%, Vivian enemy damage taken +25%; chance-based: Marlin, Rosa, Zoe, Petra, Jaeger. Garrison joiners, fixed: Saul Def +10% + HP +15%, Gordon HP +25%, Hilde Atk +15% + Def +10%, Howard / Quinn damage taken −20%, Fahd enemy damage −20%, Eric enemy Attack −20%; chance: Jabel, Helga, Long Fei, Alcar. No use as joiners: Diana, R heroes (Forrest, Seth, Edwin, Olive). Garrison: 2 Saul + 2 Gordon (what we use; see 🛡️ Garrison joiners). Two-in-one top-right skills (Saul, Hilde) are extra good. When we rally a garrison, defensive joiners cut our losses too. Green (development) skills work once unlocked without placing the hero (Saul construction +15% / cost −15%, Yeonwoo research +15%, Amane healing +50%, R heroes gathering +25%); gathering / beast-march speed may need the hero in that march (⚠️ not confirmed).
- Garrison hero skills come from the strongest hero (B29: from BOO, not the lead HADES); the other defenders' first hero's top-right skill counts too, like rally joiners (Sherry, 2026-10-31). 🛡️ Garrison joiners card — OUR SET (R4 / R5, 2026-12-10): 2 Saul + 2 Gordon = Health +80%, Defense +20% at skill Lv5; or 2 Gordon + 1 Saul + 1 Eric = Health +65%, Defense +10%, enemy Attack −20%. Up to 4 count, each one's first hero top-right skill; higher skill level first, same level → first to join (garrison lead and R4/R5 can reorder). Same bonus adds up. Damage cuts (Howard, Quinn, Fahd) do not stack, only one counts — so never answer 2 Howard + 2 Gordon. Chance skills (Jabel, Helga): same one counts once.
- 🦸 Hero comparison (Gen 1–5 SSR, max level / stars / Widget, each troop slot on its own; number = how far behind the best of that slot; from claude/kingshot-hero-numbers.md), with hero pictures:
  PvP rally lead — infantry Alcar, Long Fei −18%, Amadeus −39%, Eric −41%, Helga −44%, Zoe −48%; cavalry Thrud, Petra −7%, Margot −8%, Hilde −22%, Jabel −26%; archer Vivian, Rosa −7%, Jaeger −26%, Marlin −28%, Saul −44%.
  Garrison lead — infantry Alcar, Long Fei −18%, Eric −41%, Zoe −48%, Amadeus −54%, Helga −58%; cavalry Margot, Hilde −15%, Thrud −18%, Jabel −20%, Petra −23%; archer Vivian, Jaeger −2%, Rosa −7%, Saul −26%, Marlin −28%.
  Bear lead — infantry Amadeus, Helga −17%, Alcar −32%, Zoe −40%, Long Fei −41%, Eric −54%; cavalry Petra, Thrud −6%, Margot −12%, Jabel −18%, Hilde −23%; archer Vivian, Rosa −23%, Marlin −37%, Jaeger −53%, Saul −57%.
  Head to head: Petra vs Margot (Bear: Petra +12%; PvP about the same; garrison: Margot +30% → keep Petra for rallies / Bear, Margot only for garrison cavalry); Eric → Long Fei +39%, → Alcar +70%, Long Fei → Alcar +23% (Long Fei's lead = higher troop bonus; Alcar's = infantry damage +100% and +60% added, not confirmed); Saul → Jaeger +32% in garrison (Bear +10%); Bear: Marlin → Rosa +22%, → Vivian +58%, Rosa → Vivian +29%; PvP: Marlin → Rosa +28%, → Vivian +38%, Rosa → Vivian +8%.
  Caveats: stars matter most (max stars here; a 5★ older hero can beat a 1★ newer one); assumes skill buffs multiply (if they add, fixed-buff heroes Amadeus, Helga, Hilde, Margot drop most); infantry gaps come mostly from troop bonus (generation).
- Button "🃏 Hero Cards" opens the main site's Hero Cards (Gen 1–8).
- 📺 From guide videos card (added 2026-11-12; outside guide channels, the page shows the points as plain extra reading since 2026-12-05: no channel names, no dates, no ✓ "our reports agree" marks — say it comes from guide videos, not from our research; treat as likely true, but our own measurements win where they differ): Triton: his first expedition skill is Defense +25% — the only joiner skill like it so far. His Warfare of Power is a new kind of damage bonus (up to 30%) that multiplies with the others. (Strat Game Sloth 2026-06) | Yang: 40% chance for archer damage +100%. Swapping Rosa for Yang as his Bear Hunt archer hero raised his score by 25–30%. (Strat Game Sloth 2026-06 (his own account)) | Sophia: only one skill that helps in Bear Hunt, and her Exclusive Gear is the garrison kind — not a Bear Hunt hero; better for holding several buildings in Swordland and for Tri-Alliance. (Strat Game Sloth 2026-06) | Gen 8: Diego is the first infantry since Zoe with all three skills worth about 25% each. Even when Ava leads, most rallies still want one Petra as a joiner — unless the leader already has Zoe or Petra. (Strat Game Sloth 2026-10) | Hero level doesn't change expedition stats — it only adds march capacity. (Strat Game Sloth 2026-01; our reports agree)
@attack
🧾 BATTLE DATA tab (officer-x7k2p9.html#attack, 作戰資料; was ⚖️ Compare until 2026-12-09; it also holds 🔭 Scout) — the raw numbers of the players we have fetched: 🎯 KvK intel + 📋 players on the kingdom boards + 🗡️ the Swordland opponent, from the daily board snapshot, the 🔭 Scout file and look-ups made on the spot Since 2026-12-18 the roster also fetches each member's POWER BY PART (troop, buildings, research, heroes without gear, Hero Gear, hero total, Governor Gear, Governor Charms, pets, masters — value and kingdom rank, for every NXS and nxs member, not only a board's top 100): shown as 'Power by part' on a member's card (tap a name), and it fills our members' empty cells in the 📋 players table. Opponents still have only what the boards and the Scout look-ups give.
- Its own tab: hidden from everyone except admins until the 👥 table gives it.
- Taken out earlier (2026-11-04 / 11-18): the ⚔️ attack planner (rallies needed, waves, direction, tier mix, troop ratio) and the 🗡️ one-rally estimate. Taken out 2026-12-09: everything that rated people (see 📋 RAW DATA ONLY).
- 🗂️ THREE SMALL TABS (2026-11-29, Sherry; contents changed 2026-12-09): the tab is split into 👑 KvK (first: 🎯 KvK opponent intel + 📋 players on the boards of every kingdom we have data for + 🔭 Scout with ⚡ Opponents now), 🏰 Our kingdom (📋 the boards of #2189 only, so the two are not mixed up) and 🗡️ Swordland (last: the opposing alliance). It opens on the small tab used last on that device.
- 🗓️ KVK MATCHUP (2026-12-09, first card of the 👑 KvK small tab; from the game, read every 2 hours): the season number and its stage as the source names it, who #2189 is matched with (or "no opponent — bye"), the total score and each preparation day's score for both kingdoms with that day's status, and a box where typing any kingdom number shows who THAT kingdom is matched with this season (the whole season's pair list, about 600 pairs; kingdom numbers only — the source gives no kingdom names). It only shows the current season: future opponents are not known before the game pairs them.
- 👑 KVK OPPONENT ADDED BY ITSELF (2026-12-09, Sherry: no more ticking it by hand): on the daily 🔭 Scout run (20:30 UTC) the kingdom the game matched us with is added to Scout with "update daily" on, so its intel, boards and players fill in without anyone typing the number; during KvK week its 4 live boards also update every 2 hours. A day after that KvK's last day it stops updating daily (its data stays). An officer who unticks "update daily" for it during the season is not overruled. KvK week itself is now read from the game's own preparation-day times (from one day before Prep Day 1), with the 28-day cycle only as a fallback.
- ⏰ JOBS ON TIME (2026-12-09): the roster (02:10, 08:10, 14:10, 20:10 UTC — NXS and nxs together), the game calendar (00:20, 06:20, 12:20, 18:20), event results and KvK points (every 2 hours), KvK live boards (every 2 hours in KvK week), 🔭 Scout daily (20:30), the daily board file (20:50) and, since 2026-12-26, 🔎 player tracking (everyone at 00:10, 06:10, 12:10, 18:10; and only NXS and nxs at 23:50 with records no older than 10 minutes, so every day ends with a record from just before the daily reset) are started by the site's own server on time; before, GitHub's schedule ran them hours late or skipped them (the roster ran 1–2 times a day instead of 4). This needs a key that only Sparrow can set on the server; until it is set the old late schedule still applies — if data looks old, say so and suggest 🔄 Update roster now. Each roster update now also asks the source for records no older than 2 hours (before, a member's numbers could be half a day old).
- 🗡️ SWORDLAND card (聖劍爭奪, its own 🗡️ Swordland small tab, the last one; rebuilt 2026-12-09): type the opponent's kingdom number + alliance tag → 🔄 Fetch (up to a minute; kept 10 minutes on the server; the last 5 look-ups stay on this device 💾, open or delete them there). One table of THEIR members, each row that member's own numbers as fetched: Power, Town Center, kills, troop tier and Truegold level of infantry / cavalry / archers (e.g. "T10 TG5"), the five profile heroes with stars, and their score on each kingdom board (Troop power, Governor Gear, Hero Gear, Governor Charms, Masters, Pets, Research, Single hero, Hero total and the newer boards; — = not in that board's top 100). Tap a column to sort by it; tap a name for the 🪪 member card (hero gear enhancement / Mastery Forging, exclusive gear level, every Governor Gear piece). Troop COUNTS are not available — only tier and Truegold level. Our own list, ticking who plays and the joint ranking are gone (2026-12-09). If some members' records could not be read, a line says how many — fetch again a minute later.
- 🎯 KvK opponent intel (KvK 對手情報, first card of the 👑 KvK small tab, above 🔭 Scout; Sherry 2026-11-01): built from the 🔭 Scout file of the opponent kingdom (+ the daily snapshot for our side). Sections: 📈 Since the first fetch (從第一次抓到現在, since 2026-12-29; Sherry: did the opponent already spend their resources or are they saving?): from the daily history files, every day that holds this kingdom — for them and for us, per board the top 100 added up (power, buildings, research, troops, heroes, hero gear, governor gear, charms, pets, masters, kills): total change, change per day, value at the start; how many of the top 100 grew 1% or more; power gained in the 7 days before the first record; their 15 players who grew most and from what; 📅 the other ranked events of the last 35 days (Officer Project, Armament Competition, All Out, Strongest Governor — also per day): the top 100 points added up, them next to us, from data/scores (read every 2 hours). How to read: buildings / research / troops up = speedups and Truegold used; the other parts up = those materials used; what is still in a backpack cannot be seen; 🏰 Kingdom side by side (#2189 vs them: total / average power, players, alliances (no activity counts: MightPulse says activity data is stale), heroes, troops, hero gear, governor gear, charms, pets, masters, research, kills, 7-day power gain, 7-day TC upgrades, age; last column = them vs us in %, green = we're ahead); 📋 their main fighters in detail (their 20 largest by Power; hero gear, gov gear, charms, master, troops, best hero, pets in millions + their kingdom rank); 🦸 their main fighters' heroes (5 heroes: level, stars, Widget level; "Most used" counts); 🛡️ their alliances (power, members, TC max / avg, R4/R5 names); 📍 castles and shields (X:Y, shield until). Several opponents scouted → pick one with the #kingdom buttons. A kingdom scouted before 2026-11-01 needs 🔄 Fetch once in 🔭 Scout to fill the new parts. Not available on the free MightPulse key: event scores, troop counts, research details, players below the top 100 of a board.
- Card "📋 Players on the kingdom boards" (王國排行榜上的玩家; 👑 KvK and 🏰 Our kingdom small tabs): one row per player, one column per board with that board's own score (Power, Troop power, Governor Gear, Hero Gear, Governor Charms, Masters, Pets, Research, Single hero, Hero total, Kills, and every other board the daily file has — since 2026-12-09 also Town Center, Coliseum, Rebel Conquest, Forest of Life, Crystal Cave, Knowledge Nexus, Molten Fort, Radiant Spire when the source answers them). — = not in that board's top 100. Tap a column header to sort by it (largest first); search a name or an alliance tag; "Only NXS"; the first 50 rows, then "Show all". Tap a name for the 🪪 member card.
- ⚡ KvK week live boards (KvK 週每 2 小時更新; Sherry 2026-11-06): during KvK week (Prep Day 1 → Battle Day, same cycle as the calendar) a light job fetches only 4 boards (Governor gear, Hero equip, Master power, Power), top 100, for #2189 and the 🔭 Scout kingdom marked "update daily" (the KvK opponent), every 2 hours — no player profiles. The 📋 board table uses them when they are newer than the daily snapshot. The line under the board date shows when they were fetched, the time of MightPulse's own data, and whether anything changed since the last fetch (if MightPulse itself only refreshes once a day, it will say "same as the last fetch"). Outside KvK week it does nothing; an admin can run "KvK live boards" by hand in GitHub Actions.
@hunt
🎯 BLACKLIST (officer-x7k2p9.html#hunt, 黑名單) — All Out: where listed players' castles are and whether their shield is up
- Its own tab: hidden from everyone except admins until the 👥 table gives it. Officers with edit add players by their player ID (the number on the in-game profile) plus an optional note, remove them with ✕; adding, removing and ⭐ save by themselves (since 2026-12-21; the 💾 Save list button only shows when a save did not go through) (encrypted, data/blacklist-x7k2p9.json).
- Every listed player is looked up on MightPulse only when an officer presses ↻ Reload (the Cloudflare Worker; needs the MIGHTPULSE_API_KEY Worker secret) — there is no timed polling, because MightPulse's positions and shields only change after someone presses "Update Map" on its map. Right after the list is saved a GitHub job looks up only the players that have no data yet (about 2 minutes) — adding someone does not re-fetch the whole list. ↻ Reload asks for a fresh look-up at once (at most every 2 minutes). To save MightPulse calls (5,000 a day, shared with the other tabs) the blacklist uses at most 2,000 a day; past that it waits for the next UTC day. MightPulse keeps its own copy of each player and refreshes it only when it is older than 60 minutes, so positions can be up to about an hour old — always read the data time.
- The table shows the in-game name (note and ID under it), alliance, kingdom, castle X:Y with a copy button, shield ("🛡️ until …" or "— none") and the time of the data. No online / last login / active counts anywhere on the site (Sherry 2026-11-18: never wanted; the game stopped sending them). Positions and shields only change on MightPulse after someone presses "Update Map" on its map. Every time is written "MM-DD HH:MM UTC (MM-DD HH:MM local)" — never "x minutes ago". "Data fetched …" at the top is when the job last ran; the page reloads the data by itself every minute (↻ Reload does it at once).
- Under each name: the ID and a "MightPulse ↗" link that opens that player's MightPulse page (their site can be newer than the API copy the table shows).
- ✏️ next to X:Y (officers with edit) = type a newer position by hand when MightPulse is slow (seen in game or on the MightPulse page). It is saved with the list for every officer, shows "✏️ set by … · time", and is used on the table, the mini map and the kingdom map until MightPulse has data newer than it; then the API position comes back by itself. Other officers' pages pick it up within about a minute (the tab re-reads the list every minute).
- How officers should use it (🧭 shown at the top of the table): if the player hasn't moved, go by the position on the table / map. If they moved (not there any more), open their MightPulse ↗ page for the newest spot and ✏️ update it on the site, so everyone finds the rough area faster.
- 🛡️✏️ next to the shield (officers with edit) = fix the shield by hand when MightPulse is slow: type the time left on it (hours + minutes, number keypad) or "🚫 No shield". Saved with the list for every officer, shown as "✏️ who · time", used by the table, mini map and ⏰ timers until MightPulse has data newer than it. A ⚠️ next to the data time (and a note above the table) = MightPulse has not refreshed that player for over 2 hours — open their MightPulse ↗ page or check in game and fix position / shield by hand.
- IMPORTANT (MightPulse's own answer): positions, shields and burn on MightPulse only change when someone presses "Update Map" on the MightPulse map (https://mightpulse.com/map?kid=2189 opens kingdom #2189); the API and the player page's refresh only re-read that copy. So before hunting: open the map with the "🗺️ MightPulse map ↗" button at the top of the tab, press Update Map, wait a moment, then ↻ Reload. Nothing polls by itself, so press ↻ Reload after Update Map.
- ⭐ next to the number = special mark (特別標記), shared by all officers and saved with the list: the whole row lights up gold and moves to the top. Officers with edit tap ⭐ / ☆ to mark or unmark, then 💾 Save list.
- The same player ID is only kept once: entered twice, or added by two officers at the same time, it becomes one row (their notes joined with " / "). Saving merges with what another officer saved meanwhile, so nobody's additions are lost; rows removed with ✕ stay removed.
- ⏰ on a row = follow that player: their shield end becomes one of your ⏰ timers (shield timer, with a push notification like the other timers), on this phone / browser only; it is updated with the newest data while the tab is open. No shield right now = the timer appears once they put one up.
- Under the table a small kingdom map (turned like the game) shows everyone on the list with their name (🔴 no shield, 🔵 shield up, ⭐ marked players with a gold ring, drawn on top) and our HQ; "🗺️ Show on the kingdom map" opens the 🗺️ Map tab with them marked (⭐ marked players in yellow).
- The live positions are not part of the AI's officer data — open the tab for them.

@tr
🧳 TRANSFER (officer-x7k2p9.html#tr, 移民名單; since 2026-11-08) — the November Kingdom Transfer (王國移民): players from other kingdoms who want to move INTO #2189, their MightPulse data, and whom to invite
- Its own top-level tab (not inside 🐝 Hive): hidden from everyone except admins until the 👥 table gives it. ✏️ edit = add / change / look up; 👁️ view = read the table, filter, search, 📋 copy and ⬇️ CSV only.
- Top line = the settings: transfer group K2106–K2234, Transfer Power Cap (移民實力限制) 170M, Ordinary Kingdom (普通王國) quota 35 Ordinary Invite (普通邀請) + 20 Transfer Opens (自由移民) + 3 Special Invite (特殊邀請). Editors change them under ⚙️ Settings. Three counters show how many slots of each kind have been chosen (a row with a slot counts). There is NO status any more (Sherry 2026-11-09): everyone on the list is interested by definition.
- ➕ Add players: paste a list, one player per line, in any order — optional row number, name, 9-digit player ID, TC/TG (TG3, TC30), power (150.4M or 92,370,087), "#2188" for a kingdom — plus a Source label (e.g. "SAQ #2188", "list A"). 🏰 Import a whole alliance: kingdom number + alliance tag (+ source) — the look-up adds every member. Then 💾 Save.
- 🔎 Look up with MightPulse saves the list with a request (encrypted, data/transfer-x7k2p9.json); a GitHub job (Transfer list look-up) fills each player in: players with an ID get name, kingdom, alliance, Town Center / TG, power, Migrant Score, Mystic Trial, VIP, kills. Players with NO ID are searched by name ONLY in the kingdom written in their source (e.g. "list A #2188") or row — not across the whole group, to save MightPulse calls (Sherry 2026-11-08: officers find one or two names on MightPulse by hand to learn the kingdom, or just import the whole alliance with kingdom + tag). Search there: top 100 Migrant Score and power boards, then alliance member lists; names compared without case, spaces or decorations like ᴺᵉˣᵘˢ / 亗 / [TAG]). One match → filled in; several → "N possible — pick one" on the row (kingdom, alliance and power shown — pick the one whose power fits the list); none → "🔎 not found". It takes about 2–15 minutes (the button says how long; the page updates by itself). Names seen are remembered for 3 days, so the next look-up is quicker. Each run has a limit (30 min, 600 calls); when MightPulse is slow and players are left, the job keeps the request and starts the next round BY ITSELF (up to 5 rounds) — "N not done yet" means it is still going; tap ↻ Refresh later (fixed 2026-11-09 after an "↻ update all" brought back only 8 players). While a look-up is running the 🔎 button is greyed out; rows still waiting (↻ marks, IDs not filled) are picked up by the automatic next round, and an admin can also start the job by hand (GitHub → Actions → Transfer list look-up → Run workflow), which processes waiting rows even without a new 🔎. Players already filled in are NOT fetched again (each 🔎 only does new rows, new IDs and names not found yet). 🔴 RED GEAR (Milk 2026-11-08, "how many pieces of red gear on their arena players"): each MightPulse look-up also reads the heroes MightPulse shows for the player (usually 5, with 4 gear pieces each) and counts the red (mythic) hero gear pieces → column "🔴 Red gear" as red / all pieces (e.g. 14/20), sortable. Rows looked up before this need "↻ Update all shown" + 🔎 once. MightPulse's 5 heroes are the ones on the player's profile — not confirmed to be exactly the arena line-up. ⬇️ EXCEL (Milk's own layout, 2026-11-09): next to 📋 Copy / ⬇️ CSV, "⬇️ Excel" downloads an .xlsx made like Milk's "Interested Roster" sheet — one table per list side by side, titled like "Kingdom 2231 WIN" (most common kingdom + alliance of the list), English headers # · Player Name · TC · Mystic Trial · Power (e.g. 120.6M) · Red Gear of Top 10 · Gov ID; TC written as the main level like Milk's (TG2, not TG2-3); sorted TG3 → TG2 → TG1 → TC, strongest first; red gear is filled for everyone (the header text stays Milk's "Red Gear of Top 10"); tables sit side by side with no gap column, biggest list first (same size → higher kingdom number first); lists with fewer than 5 players go together into one "OTHERS" table (no #, names as [TAG]Name); players MightPulse couldn't find show "Unlocatable"; a note with 🇰🇷 / "Korean" / Boo gives a purple name cell plus the line "Korean = confirmed by Boo"; power over the cap is shaded. Plain values, no formulas — copy it or File → Import into Google Sheets. Changes made in the file do NOT come back to the site. ☑️ BATCH EDIT (Sherry 2026-11-08): editors tick the box at the left of rows (the top box ticks all rows shown); a bar above the table then adds the same text to everyone's note (e.g. "🇰🇷 Boo" for the Korean players Boo confirmed; not added twice) or sets their slot at once; ticks stay while searching/filtering, so names can be found one by one; then 💾 Save. SORT: tap any column header (tap again = reverse), or use the "↕" box next to the filters (Power, 🔴 Red gear, Mystic Trial, Migrant Score, Town Center, Kingdom, Name — big first). MIGHTPULSE FIRST, ORIGINAL KEPT (Sherry 2026-11-08): once a player is found, the table shows the MightPulse name, TC/TG (e.g. TG2-3) and power; what was pasted is kept in the file — shown under the value when it differs ("listed: …") and exported in 📋 Copy / ⬇️ CSV as extra columns "Listed name / Listed TC / Listed power" plus "Differs from list" (name / TC main level / power more than 5 %). ↻ UPDATE (Sherry 2026-11-08): editors tap ↻ on a row (next to ✕) to mark that player for a fresh MightPulse fetch, or "↻ Update all shown (N)" above the table to mark every row currently shown (after filter / search); the marks wait ("N waiting for update — press 🔎") until 🔎 is pressed, then each costs 1 call and the mark clears. Name matching also ignores "font" letters (small caps ᴍᴀs, ｆｕｌｌ width, 𝐛𝐨𝐥𝐝 etc.).
- The table shows only what MightPulse gives (Sherry 2026-11-09: nothing we compute ourselves): one row per player, sortable by any column (tap the header, or the ↕ box), filter by source, find box. Columns: name, slot (Ordinary Invite / Transfer Opens / Special Invite), source, kingdom, alliance, ID (editors can type or fix it), Town Center, power, 🔴 red gear, Migrant Score (遷城分數 — MightPulse's name), Mystic Trial, note. ✕ removes a row. Rows with a slot are tinted green.
- "🎟️ over cap" next to power = above the Transfer Power Cap: only a Special Invite can bring that player. The power shown is MightPulse's; the game's Transfer Power also adds injured troops and the Enlistment Office, so it can be a bit higher.
- No Transfer Pass estimate or Swordland estimate is shown any more (removed 2026-11-09). The pass research (≈ Migrant Score ÷ 33,600, NOT CONFIRMED) is only a research note — say so if asked.
- 📋 Copy / ⬇️ CSV export the rows currently shown (after filter and search).
- The officer data part TRANSFER (below, for officers with this tab) lists every player with source, slot, kingdom, alliance, TC, power, 🔴 red gear, Migrant Score, Mystic Trial and note.

KVK CHECKLIST (main site, for everyone)
- From the day before KvK until the last day, a 📋 button at the bottom right of the main site shows that day's KvK checklist (KvK Prep Day 1–5, then Battle Day). Members tick items; ticks are saved on their own device.
`;

async function getText(file, fresh) {   // fresh: skip Cloudflare's 5-minute copy (a plan just saved shows within ~1 min = the site's publish time)
  const r = await fetch(SITE_BASE + file + (fresh ? "?t=" + Date.now() : ""), fresh ? { cf: { cacheTtl: 0 } } : { cf: { cacheTtl: 300 } });
  if (!r.ok) throw new Error(file + " " + r.status);
  return r.text();
}

async function getPublic(lang) {
  const c = publicCache[lang];
  if (c && Date.now() - c.at < CACHE_MS) return c.text;
  let text;
  try { text = await getText(`data/ai-context-${lang}.txt`); }
  catch (e) { text = await getText("data/ai-context.txt"); }   // per-language file not built yet → English
  publicCache[lang] = { text, at: Date.now() };
  return text;
}

/* Which language is the question in? Scripts are easy to tell apart; Latin-script
   questions use the site's language unless that is a non-Latin one (then English). */
function detectLang(q, siteLang) {
  if (/[\uac00-\ud7af\u1100-\u11ff]/.test(q)) return "ko";
  if (/[\u0e00-\u0e7f]/.test(q)) return "th";
  if (/[\u0600-\u06ff]/.test(q)) return "ar";
  if (/[\u0400-\u04ff]/.test(q)) return "ru";
  if (/[\u3400-\u9fff]/.test(q)) return "zh";
  if (/[a-z]/i.test(q)) return ["zh", "ko", "th", "ar", "ru"].includes(siteLang) ? "en" : siteLang;
  return siteLang;
}

async function sha(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/* Views tab: site statistics from GoatCounter, officers only.
   GoatCounter allows only 4 API requests per second: the 5 pieces are fetched one after another (a short pause between),
   a "slow down" answer is retried after the wait it asks for, results are kept 15 minutes per range,
   and if GoatCounter can't be reached the last good numbers are shown (marked stale) instead of an error. */
const statsCache = {};
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function stats(body, env) {
  if (!(await isOfficer(body, env))) return json({ error: "no_permission" }, 403);
  if (!env.GOATCOUNTER_TOKEN) return json({ error: "no_token" }, 500);
  const days = [7, 30, 90].includes(+body.days) ? +body.days : 7;
  const c = statsCache[days];
  if (c && Date.now() - c.at < 15 * 60 * 1000) return json(c.data);
  const end = new Date(), start = new Date(end.getTime() - days * 86400000);
  const q = `start=${start.toISOString()}&end=${end.toISOString()}`;
  const get = async (p, tries = 0) => {
    let r;
    try { r = await fetch(`${GC_SITE}/api/v0/stats/${p}${p.includes("?") ? "&" : "?"}${q}`, { headers: { Authorization: `Bearer ${env.GOATCOUNTER_TOKEN.trim()}`, "Content-Type": "application/json" } }); }
    catch (e) { if (tries < 2) { await pause(800 * (tries + 1)); return get(p, tries + 1); } throw e; }
    if ((r.status === 429 || r.status >= 500) && tries < 3) {   // rate limited / GoatCounter hiccup → wait and try again
      const wait = Math.min(5, Math.max(1, +r.headers.get("X-Rate-Limit-Reset") || +r.headers.get("Retry-After") || 1));
      await pause(wait * 1000 + 100); return get(p, tries + 1);
    }
    if (!r.ok) throw new Error(`goatcounter ${p.split("?")[0]} ${r.status}`);
    return r.json();
  };
  try {
    const soft = (p) => get(p).catch(() => null);       // the breakdown pages may be missing on some sites → leave them empty
    const total = await get("total"); await pause(300);
    const hits = await get("hits?limit=100&group=day"); await pause(300);
    const locations = await soft("locations?limit=15"); await pause(300);
    const toprefs = await soft("toprefs?limit=15"); await pause(300);
    const systems = await soft("systems?limit=10");
    const data = { days, at: Date.now(), total, hits: hits.hits, locations: locations?.stats || [], toprefs: toprefs?.stats || [], systems: systems?.stats || [] };
    statsCache[days] = { data, at: Date.now() };
    return json(data);
  } catch (e) {
    if (c) return json({ ...c.data, stale: true });   // keep showing the last good numbers
    return json({ error: "goatcounter", detail: String(e.message || e) }, 502);
  }
}

/* Officer = knows the officer password. The browser opens data/data-key.json with it and sends
   sha256("nxs-officer:" + data key); here we compare with the DATA_KEY secret. No GitHub call needed. */
let proofCache = null;
async function isOfficer(body, env) {
  const proof = body && body.officerProof;
  if (typeof proof !== "string" || proof.length !== 64 || !env.DATA_KEY) return false;
  if (!proofCache) proofCache = await sha("nxs-officer:" + env.DATA_KEY.trim());
  let diff = 0;
  for (let i = 0; i < 64; i++) diff |= proof.charCodeAt(i) ^ proofCache.charCodeAt(i);
  return diff === 0;
}

/* 🔒 Officer AI = logged in with Discord AND on the 👥 table. Returns which tabs they may open (admins: all),
   so the AI only gets the handbook parts and data of those tabs. The old officer password / data-key proof no longer counts. */
const RESEARCH_TABS = ["iv", "growth", "hr", "ms", "bh", "bearplan", "vv", "rg", "tb", "ls", "ma", "gn", "hx"];   // 🔬 all opened by the one "research" permission
const AI_TAB_NAMES = { events: "📅 Events", kvk: "🗓️ KvK sign-up", board: "💬 Board", cases: "📁 Member cases", chg: "🔎 Changes", map: "🗺️ Map", plan: "🚩 Territory", move: "🐝 Hive", hunt: "🎯 Blacklist", attack: "🧾 Battle data", cb: "🏰 Castle groups", tr: "🧳 Transfer", growth: "🧭 Growth", hr: "🦸 Heroes", bearplan: "🐻 Bear analysis", vv: "🪓 Viking report", rg: "⚔️ Rally & Garrison", tb: "🦣 Terror rallies", ls: "🩹 Battle losses", ma: "🎓 Masters", gn: "📺 Guide notes", hx: "🧬 Heroes by gen", ms: "🧳 Migrant Score", bh: "🐻 Bear Hunt report", iv: "💎 Investment", research: "🔬 Research", ranking: "📊 Roster", attend: "📋 Attendance", post: "📢 Post", watch: "🕵️ Watchlist", scout: "🔭 Scout", views: "📈 Views", perms: "👥 Officers", ws: "🗂️ My workspace" };
const AI_TAB_LINKS = {
  events: "[Events](officer-x7k2p9.html#events) (week calendar, officer to-dos, in-game guides to copy, add/edit events)",
  board: "[Board](officer-x7k2p9.html#board)", map: "[Map](officer-x7k2p9.html#map) (kingdom map, Outpost plan)", plan: "[Territory](officer-x7k2p9.html#plan) (banner planning for NXS and the Academy, banner check, resource nodes, Academy roster)",
  move: "[Hive](officer-x7k2p9.html#move) (alliance move, member positions)", hunt: "[Blacklist](officer-x7k2p9.html#hunt) (All Out blacklist: location and shield of listed players)", ranking: "[Roster](officer-x7k2p9.html#ranking) (member ranking, power, TC, Mystic Trial, battle tables)",
  kvk: "[KvK sign-up](officer-x7k2p9.html#kvk) (the KvK position sign-up: open or close it, the list, the screenshots, the schedule)",
  chg: "[Changes](officer-x7k2p9.html#chg) (what changed in a tracked player's record between two fetches)",
  attend: "[Attendance](officer-x7k2p9.html#attend)", post: "[Post](officer-x7k2p9.html#post) (post / edit announcements)",
  watch: "[Watchlist](officer-x7k2p9.html#watch) (name changes, power history, who left/joined, notes)",
  growth: "[Growth](officer-x7k2p9.html#growth) (proposal: how we grow attack / defense / Bear leaders)",
  hr: "[Heroes](officer-x7k2p9.html#hr) (hero comparison, compare two heroes, garrison joiners, second uses)",
  bearplan: "[Bear analysis](officer-x7k2p9.html#bearplan) (measured Bear Hunt analysis: leaders, where marches score most, each player)",
  iv: "[Investment](officer-x7k2p9.html#iv) (our research, still testing: gems per +1% for each upgrade, what rally leaders and joiners should spend on)",
  bh: "[Bear Hunt report](officer-x7k2p9.html#bh) (our research for members: how Bear Hunt scores work, what to bring, which rally)",
  ms: "[Migrant Score](officer-x7k2p9.html#ms) (our research, still testing: what raises the hidden Migrant Score / Swordland power)",
  vv: "[Viking report](officer-x7k2p9.html#vv) (our research: how Viking Vengeance splits kills and points, what to send)",
  rg: "[Rally & Garrison](officer-x7k2p9.html#rg) (our research: who counts in a rally / garrison, which joiner heroes to bring, how skills stack)",
  ma: "[Masters](officer-x7k2p9.html#ma) (our research, still testing: which master to raise first by role, what each gives, gems per 1%)",
  hx: "[Heroes across generations](officer-x7k2p9.html#hx) (Gen 1–9 in one page: who holds each seat in each generation, how long each hero is used, who pairs with whom, how many stars are enough)",
  gn: "[Guide notes](officer-x7k2p9.html#gn) (what well-known guide videos say that differs from or adds to our public guides, and other alliances' ideas)",
  ls: "[Battle losses](officer-x7k2p9.html#ls) (our research: where fallen troops go in each kind of battle and when troops are really lost)",
  tb: "[Terror rallies](officer-x7k2p9.html#tb) (our research, still testing: how big a rally each Terror level needs, from the Recommended Power)",
  attack: "[Battle data](officer-x7k2p9.html#attack) (🧾 the raw numbers of fetched players: kingdom boards, KvK intel, the Swordland opponent, scouting other kingdoms)",
  tr: "[Transfer](officer-x7k2p9.html#tr) (Kingdom Transfer list: players who want to move to #2189, MightPulse look-up, invites)",
  views: "[Views](officer-x7k2p9.html#views)", perms: "[Officers](officer-x7k2p9.html#perms)",
  ws: "[My workspace](officer-x7k2p9.html#ws) (the officer's own private notes and reminders — you cannot read what is in it)",
};
async function officerAccess(req, env, body) {
  if (!body || typeof body.token !== "string" || !body.token) return null;
  let c; try { c = await sessionCheck(req, env, body.token); } catch (e) { return null; }
  if (c.error || c.s.pw) return null;
  const stub = env.TIMERS ? env.TIMERS.get(env.TIMERS.idFromName("all")) : null;
  const perms = withSeed(stub ? await stub.kvGet("perms") : null), role = roleOf(perms, c.s.u.id);
  if (!role) return null;
  const u = (perms.users && perms.users[c.s.u.id]) || {};
  const tabs = new Set(role === "admin" ? Object.keys(AI_TAB_NAMES) : Object.entries(u.perms || {}).filter(([, v]) => v === "view" || v === "edit").map(([k]) => k).filter((k) => k !== "perms").concat("ws"));   // 🗂️ every officer has their own workspace (2026-12-02)
  // 🔬 one "research" permission opens every research report (Sherry 2026-11-04); once it is set, the old one-per-report keys no longer count
  if (role !== "admin") { const p = u.perms || {}; for (const k of RESEARCH_TABS) tabs.delete(k);
    const on = "research" in p ? (p.research === "view" || p.research === "edit") : RESEARCH_TABS.some((k) => p[k] === "view" || p[k] === "edit");
    tabs.delete("research"); if (on) for (const k of ["research", ...RESEARCH_TABS]) tabs.add(k);
    if (!("cb" in p)) tabs.add("cb");
    if (!("cases" in p) && (p.board === "view" || p.board === "edit")) tabs.add("cases");
    if (!("kvk" in p) && (p.events === "view" || p.events === "edit")) tabs.add("kvk"); }   // 🏰 Castle Battle groups: no setting yet on the 👥 table = may look (same rule as the officer page)
  return { role, tabs, side: role !== "admin" && (u.side === "m" || u.side === "f") ? u.side : "", token: await seal(env, c.s) };   // 🏰 side: the alliance an officer is set to on 👥 (none = both)
}
/* handbook parts for these tabs only (see the @tab / [tab] marks in OFFICER_HELP) */
function helpFor(tabs) {
  const out = []; let cur = null, m;
  for (const line of OFFICER_HELP.split("\n")) {
    if (!line.trim()) { cur = null; out.push(line); continue; }
    if ((m = line.match(/^@(\w+)$/))) { cur = m[1]; continue; }
    let tab = cur, text = line;
    if ((m = line.match(/^\[(\w+)\] /))) { tab = m[1]; text = line.slice(m[0].length); }
    if (!tab || tabs.has(tab)) out.push(text);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
}
/* officer data parts (### headings from scripts/build-officer-context.js) → the tab that shows them; unknown parts: admins only */
const DATA_TABS = [["ROSTER", ["ranking", "watch"]], ["WATCH", ["watch"]], ["OTHER ALLIANCES", ["watch"]], ["SCOUT", ["attack"]], ["TRANSFER", ["tr"]], ["OUTPOST PLAN", ["map", "plan"]]];
/* 🏰 ROSTER / WATCH / OUTPOST PLAN come once per alliance ("### ROSTER" = NXS, "### nxs ROSTER" = nxs): an officer set to one alliance on 👥
   (side "m" / "f") gets only that alliance's; everyone else gets both, each under its own heading. The other parts are the same for both. */
const DATA_SPLIT = ["ROSTER", "WATCH", "OUTPOST PLAN"];
function officerDataFor(text, tabs, side) {
  const parts = String(text || "").split(/\n(?=### )/);
  const keep = parts.filter((p0) => {
    if (!p0.startsWith("### ")) return true;   // the "===== OFFICER DATA" title
    if (p0.startsWith("### nXs ")) return false;   // the old nXs (now our farm): parts from before 2026-11-21 are no longer given out
    const f = p0.startsWith("### nxs "), p = f ? "### " + p0.slice(8) : p0;
    if (side && DATA_SPLIT.some((h) => p.startsWith("### " + h)) && (side === "f") !== f) return false;
    const hit = DATA_TABS.find(([h]) => p.startsWith("### " + h));
    return hit ? hit[1].some((t) => tabs.has(t)) : tabs.has("perms");
  });
  return keep.length > 1 ? keep.join("\n") : "";
}

/* 🎯 All Out blacklist (officer page #hunt). The list is data/blacklist-x7k2p9.json (encrypted, saved by officers). On ↻ Reload (no timed polling)
   while All Out runs (the Events tab's schedule, ±1 hour) the Worker asks MightPulse (secret MIGHTPULSE_API_KEY) for each player's
   castle X:Y and shield end and keeps the result in the Durable Object ("bl-live"). Officers with the 🎯 tab read it through
   POST { blacklist: 1, token[, refresh] }; refresh = look up now (at most every 2 minutes; daily cap BL_DAY). MightPulse's own copy can be up to 60 minutes old. */
const BL_RAW = "https://raw.githubusercontent.com/NXSguides/Kingshot_guideline_NXS/main/data/blacklist-x7k2p9.json";
async function allOutWindow() {
  let s = { anchor: "2026-09-25", periodDays: 28, activeDays: 2 };
  try { const e = JSON.parse(await getText("data/events-x7k2p9.json")); if (e.sched && e.sched["all-out"]) s = e.sched["all-out"]; } catch (e) {}
  const a = Date.parse(s.anchor + "T00:00:00Z"), P = s.periodDays * 864e5, now = Date.now(), start = a + Math.floor((now - a) / P) * P, end = start + s.activeDays * 864e5;
  return { start, end, on: now >= start - 36e5 && now < end + 36e5 };
}
const BL_DAY = 2000;
async function blacklistTick(env, force) {
  if (!env.MIGHTPULSE_API_KEY || !env.TIMERS) return null;
  const w = await allOutWindow(); if (!force && !w.on) return null;
  const r = await fetch(BL_RAW + "?t=" + Date.now(), { cf: { cacheTtl: 0 } }); if (!r.ok) return null;
  const L = await openData(await r.json(), env), seen = new Set();
  const list = ((L && L.list) || []).map((it) => ({ id: String(it.id || "").replace(/\D/g, ""), note: it.note || "" })).filter((it) => it.id && !seen.has(it.id) && seen.add(it.id)).slice(0, 40);
  /* MightPulse quota (5,000 calls a day, shared with the roster / watch / scout scripts): the blacklist may use at most BL_DAY a day */
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), day = new Date().toISOString().slice(0, 10);
  let use = await stub.kvGet("bl-use"); if (!use || use.day !== day) use = { day, n: 0 };
  if (use.n + list.length > BL_DAY) return null;
  use.n += list.length; await stub.kvSet("bl-use", use);
  const rows = await Promise.all(list.map(async (it) => {
    try { const res = await fetch(`https://api.mightpulse.com/v1/players/${it.id}?include=base`, { headers: { Authorization: `Bearer ${env.MIGHTPULSE_API_KEY}` } });
      const b = await res.json().catch(() => null), p = (b && b.player) || {};
      return { id: it.id, uid: (b && b.uid) || null, note: it.note, ok: res.status === 200, status: res.status, name: p.nick_name ?? null, kid: p.kid ?? null, alliance: (p.alliance && p.alliance.abbr) ?? null, power: p.power ?? null,
        x: p.x ?? null, y: p.y ?? null, shield: p.shield_endtime ?? null, burn: p.burn_endtime ?? null, asOf: b && b.cached_at ? b.cached_at : null, age: b && b.age_seconds != null ? b.age_seconds : null };
    } catch (e) { return { id: it.id, note: it.note, ok: false, status: 0 }; } }));
  const live = { fetched: new Date().toISOString(), window: { start: new Date(w.start).toISOString(), end: new Date(w.end).toISOString() }, rows, src: "worker", used: use.n, budget: BL_DAY };
  await stub.kvSet("bl-live", live);
  return live;
}
async function blacklistRoute(req, env, body) {
  const acc = await officerAccess(req, env, body);
  if (!acc || !acc.tabs.has("hunt")) return json({ error: "forbidden" }, 403);
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all"));
  let live = await stub.kvGet("bl-live");
  if (body.refresh && env.MIGHTPULSE_API_KEY && (!live || Date.now() - Date.parse(live.fetched) > 120000)) live = (await blacklistTick(env, true)) || live;
  return json({ ok: true, live: live || null, setup: !!env.MIGHTPULSE_API_KEY, token: acc.token });
}

/* 🗡️ Swordland Showdown opponent (⚔️ Battle tab): an alliance of another kingdom, fetched when an officer asks (the matchup is known
   ~15 minutes before the fight). 2026-12-09 (Sherry: "as close to everyone's original data as we can, the more detail the better" — no
   number of our own): the member list, then EVERY member's own record in batch calls (50 ids each: base, ranks, heroes, troop tiers,
   Governor Gear), plus each member's row on the kingdom boards (top 100). About 20 calls + one request per member, well inside the
   minute limit; kept 10 minutes in the DO so several officers asking at once cost nothing extra. The fields the source itself calls
   leftovers (online, last active, last login) are dropped. `full` = this answer was made by the version that reads the records. */
const SS_BOARDS = ["troop_power", "gov_gear", "hero_equip", "gov_charm", "master_power", "pet_power", "research_power", "single_hero", "hero_total",
  "coliseum", "rebel_conquest", "forest_of_life", "crystal_cave", "knowledge_nexus", "molten_fort", "radiant_spire"];
async function ssPullRoute(req, env, body) {
  const acc = await officerAccess(req, env, body);
  if (!acc || !acc.tabs.has("attack")) return json({ error: "forbidden" }, 403);
  const kid = Math.floor(+body.kid || 0), tag = String(body.tag || "").trim().slice(0, 8);
  if (!kid || kid > 99999 || !/^[\w\p{L}\p{N}]{1,8}$/u.test(tag)) return json({ error: "bad request" }, 400);
  if (!env.MIGHTPULSE_API_KEY) return json({ error: "no_key" }, 503);
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), key = `ss:${kid}:${tag.toLowerCase()}`;
  const old = await stub.kvGet(key);
  if (old && old.full && !body.force && Date.now() - Date.parse(old.fetched) < 600000) return json({ ok: true, ss: old, token: acc.token });
  const get = async (path) => { try { const r = await fetch("https://api.mightpulse.com/v1" + path, { headers: { Authorization: `Bearer ${env.MIGHTPULSE_API_KEY}` } }); return { status: r.status, body: await r.json().catch(() => null) }; } catch (e) { return { status: 0, body: null }; } };
  const [al, ...bd] = await Promise.all([get(`/alliances/${kid}/${encodeURIComponent(tag)}?include=info,roster`), ...SS_BOARDS.map((b) => get(`/kingdoms/${kid}/ranks?board=${b}&limit=100`))]);
  if (al.status !== 200 || !al.body || !al.body.alliance) return json({ ok: false, error: al.status === 404 ? "not_found" : "mp_" + al.status, token: acc.token });
  const score = {}, bn = {};
  SS_BOARDS.forEach((b, i) => { const B = bd[i].body && bd[i].body.board; if (!B) return; if (B.name) bn[b] = B.name; for (const r of B.rows || []) (score[String(r.governor_id)] = score[String(r.governor_id)] || {})[b] = r.score; });
  /* every member's own record, 50 ids a call; ids the source is still refreshing ("pending") are asked for once more */
  const mem = al.body.members || [], ids = mem.map((m) => String(m.governor_id)).filter((x) => /^\d+$/.test(x)), rec = {};
  const batch = async (part) => { const r = await get(`/players?ids=${part.join(",")}&include=base,ranks,heroes,troops,gov_gear&wait=20`);
    for (const p of (r.body && r.body.players) || []) { if (!p || !p.player) continue; const pl = { ...p.player }; delete pl.online; delete pl.last_active_at; delete pl.last_login; delete pl.avatar_url;
      rec[String(p.governor_id ?? pl.governor_id)] = { player: pl, ranks: p.ranks || null, heroes: p.heroes || null, troops: p.troops || null, gov_gear: p.gov_gear || null }; } };
  const parts = []; for (let i = 0; i < ids.length; i += 50) parts.push(ids.slice(i, i + 50));
  await Promise.all(parts.map(batch));
  const left = ids.filter((id) => !rec[id]); if (left.length && left.length <= 50) await batch(left);
  const a = al.body.alliance;
  const ss = { fetched: new Date().toISOString(), full: 1, kid, tag: a.abbr || tag, name: a.name || "", power: a.power ?? null, count: a.count ?? null, bn,
    members: mem.map((m) => { const id = String(m.governor_id), r = rec[id], pl = (r && r.player) || {};
      return { id, name: pl.nick_name || m.nick_name, power: pl.power ?? m.power ?? null, tc: pl.town_center_level ?? m.town_center_level ?? null, kills: pl.kills ?? m.kills ?? null, rank: m.alliance_rank_label || "", b: score[id] || {}, ...(r ? { raw: r } : {}) }; }) };
  try { await stub.kvSet(key, ss); } catch (e) {}   // too big to keep → it still goes to the officer who asked
  return json({ ok: true, ss, token: acc.token });
}

/* 📍 "Where's my spot?" (public site, Nia & Sherry 2026-11-05): the 🐝 Hive moving plan — every planned city with the member put there,
   Bear Traps, HQ, banners — so members check their new X:Y before teleporting. Names follow the daily roster (a plan name that
   clearly means one roster member shows as that member's current name). 🐻 BT1 / BT2 from the shared marks. Nothing else of the
   plan or the roster (no power, no IDs) leaves the Worker. Cached 2 minutes. */
/* 📍 positions only (Sherry 2026-11-11: "the move plan only needs where they are now — like the blacklist, not the whole roster").
   Every roster member's castle X:Y in batch calls (/players?ids=, 50 per call); kept in the DO as "pos-live" so 🐝 Hive, 🚚 Move and the
   public spot page all use it. Officers with the Move, Hive or Map tab only.
   2026-11-18 — the data source now counts EVERY id in a batch as one request, 60 a minute per account: 98 members no longer fit in one
   minute, the second batch got 429 and those members vanished from the positions. So: before each further batch, wait for the minute
   bucket to reset when the batch does not fit what is left of it (the response headers say how much is left and when it resets); a 429
   waits and tries once more; and a member who still cannot be read keeps the position from last time (marked old) instead of vanishing. */
/* 2026-11-18 (later the same day): holding the page's request open while the Worker waits for the next minute did not work — a phone
   gives up on a request that stays silent for about a minute ("positions couldn't be fetched"). So the Worker never waits: ONE call does
   the batches that fit the minute bucket right now, keeps what it has in the DO ("pos-job"), and answers { more: { wait, got, total } };
   the page waits that long (showing the progress) and calls again until the answer has no "more". */
async function positionsTick(env, w) {   // w "f" = nxs (2189 nxs, our second alliance): their roster file, kept as "pos-live-f" (2026-11-15)
  if (!env.MIGHTPULSE_API_KEY || !env.TIMERS) return null;
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), key = w === "f" ? "pos-live-f" : "pos-live", jkey = w === "f" ? "pos-job-f" : "pos-job";
  let job = null; try { job = await stub.kvGet(jkey); } catch (e) {}
  if (!job || !job.ids || Date.now() - job.at > 300000) {   // no look-up under way (or one abandoned 5 minutes ago) → start one
    let roster = null; try { roster = await openData(JSON.parse(await getText(w === "f" ? "data/n2-roster-x7k2p9.json" : "data/roster-x7k2p9.json")), env); } catch (e) { return null; }
    const ids = [...new Set(((roster && roster.members) || []).map((m) => String(m.id || "").replace(/\D/g, "")).filter(Boolean))].slice(0, 200);
    job = { at: Date.now(), ids, i: 0, rows: {}, fail: [], tries: 0 };
  }
  const { ids, rows, fail } = job;
  const call = (part) => fetch(`https://api.mightpulse.com/v1/players?ids=${part.join(",")}&include=base&max_age=300&wait=25`, { headers: { Authorization: `Bearer ${env.MIGHTPULSE_API_KEY}` } });
  const more = async (wait) => { job.at = Date.now(); await stub.kvSet(jkey, job); return { more: { wait: Math.max(1, Math.min(62, Math.ceil(wait))), got: Object.keys(rows).length, total: ids.length } }; };
  while (job.i < ids.length) {
    const part = ids.slice(job.i, job.i + 50);
    let left = null, resetAt = 0;
    try {
      const res = await call(part);
      if (res.status === 429) {   // the minute is used up (another job is running, or a look-up a moment ago)
        if (++job.tries >= 3) { fail.push(...ids.slice(job.i)); break; }   // refused three times → stop asking; the rest keep last time's position
        return more((+res.headers.get("Retry-After") || 60) + 1);
      }
      job.tries = 0;
      const rem = res.headers.get("X-RateLimit-Remaining-Minute"), rst = +res.headers.get("X-RateLimit-Reset-Minute") || 0;
      left = rem == null || rem === "" ? null : +rem; resetAt = rst ? rst * 1000 : Date.now() + 61000;
      const b = await res.json().catch(() => null), ps = (b && (b.players || b.results || b.data)) || [];
      for (const it of Array.isArray(ps) ? ps : Object.values(ps)) { const p = (it && (it.player || it)) || {}, id = String(p.governor_id || p.fid || (it && it.id) || "");
        if (!id) continue;
        rows[id] = { id, name: p.nick_name ?? null, x: p.x ?? null, y: p.y ?? null, alliance: (p.alliance && p.alliance.abbr) ?? null, asOf: (it && (it.cached_at || it.updated_at)) || null }; }
      for (const id of part) if (!rows[id]) fail.push(id);
    } catch (e) { fail.push(...part.filter((id) => !rows[id])); }
    job.i += 50;
    const next = Math.min(50, ids.length - job.i);
    if (next > 0 && (left == null || left < next)) return more(((resetAt || Date.now() + 61000) - Date.now()) / 1000 + 1.5);   // the next batch does not fit this minute
  }
  let prev = null; try { prev = await stub.kvGet(key); } catch (e) {}
  const n = Object.keys(rows).length;
  for (const id of fail) { const o = prev && prev.rows && prev.rows[id]; if (o && o.x != null && o.y != null) rows[id] = { ...o, old: 1 }; }   // not read this time → last time's position stays
  const live = { fetched: new Date().toISOString(), rows, fail: fail.length, n };
  await stub.kvSet(key, live); await stub.kvSet(jkey, null);
  if (w !== "f") hiveCache = { at: 0, body: null };
  return { live };
}
async function positionsRoute(req, env, body) {
  const acc = await officerAccess(req, env, body);
  if (!acc || !["move", "map", "hive"].some((k) => acc.tabs.has(k))) return json({ error: "forbidden" }, 403);
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all"));
  const w = body.w === "f" ? "f" : "";
  let live = await stub.kvGet(w ? "pos-live-f" : "pos-live"), more = null;
  if (body.refresh) { const job = await stub.kvGet(w ? "pos-job-f" : "pos-job"), under = job && job.ids && Date.now() - job.at <= 300000;
    if (under || !live || Date.now() - Date.parse(live.fetched) > 60000) { const r = await positionsTick(env, w); if (r && r.live) live = r.live; else if (r && r.more) more = r.more; } }
  return json({ ok: true, live: live || null, ...(more ? { more } : {}), setup: !!env.MIGHTPULSE_API_KEY, token: acc.token, mapUrl: "https://mightpulse.com/map?kid=2189" });   // the link is only ever sent to officers (never in public files)
}
let hiveCache = { at: 0, body: null };
async function hiveRoute(env) {
  if (hiveCache.body && Date.now() - hiveCache.at < 30000) return json(hiveCache.body);
  /* officers open / hide the page with 🌐 on 🐝 Hive (data/hive-public.json { on }); hidden = nothing of the plan leaves the Worker */
  let pub = null; try { pub = JSON.parse(await getText("data/hive-public.json", 1)); } catch (e) {}
  if (!pub || !pub.on) { hiveCache = { at: Date.now(), body: { ok: true, hidden: true } }; return json(hiveCache.body); }
  let mv = null, roster = null;
  try { mv = await openData(JSON.parse(await getText("data/move-plan-x7k2p9.json", 1)), env); } catch (e) { return json({ ok: true, none: true }); }
  try { roster = await openData(JSON.parse(await getText("data/roster-x7k2p9.json")), env); } catch (e) {}
  const P = mv && mv.plan; if (!P || !Array.isArray(P.c)) return json({ ok: true, none: true });
  const norm = (x) => String(x || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  /* 📍 the newest positions (an officer's "Update positions") win over the daily roster's */
  let pl = null; try { pl = env.TIMERS ? await env.TIMERS.get(env.TIMERS.idFromName("all")).kvGet("pos-live") : null; } catch (e) {}
  const plNew = pl && pl.rows && (!roster || !roster.updated || Date.parse(pl.fetched) > Date.parse(roster.updated));
  const ms = ((roster && roster.members) || []).filter((m) => m && m.name).map((m) => { const q = plNew && pl.rows[String(m.id)]; return q && q.x != null && q.y != null ? { ...m, x: q.x, y: q.y } : m; }), byN = new Map(ms.map((m) => [norm(m.name), m]));
  const find = (n) => { const q = norm(n); if (!q) return null; if (byN.has(q)) return byN.get(q); if (q.length < 3) return null;
    const c = ms.filter((m) => { const k = norm(m.name); return k && (k.includes(q) || q.includes(k)); }); return c.length === 1 ? c[0] : null; };
  let bt = {}; try { const stub = env.TIMERS ? env.TIMERS.get(env.TIMERS.idFromName("all")) : null; if (stub) bt = (await stub.kvGet("rk:bt")) || {}; } catch (e) {}
  const spots = P.c.map(([n, x, y]) => { const m = n ? find(n) : null; return [m ? m.name : String(n || ""), +x, +y, m ? String(bt[String(m.id)] || "") : ""]; });
  /* ⚠️ wrong-spot warnings (Sherry 2026-11-06): castles of everyone who has a spot on the plan, so the page can show who
     is not exactly on their spot (still wandering / a bit crooked) and who sits on someone else's. Members without a spot: left out on purpose. Positions are what the game already shows on the map; nothing else is sent. */
  /* everyone who has a spot, wherever they are (not exactly on it = still wandering) */
  const planned = new Set(spots.map((r) => r[0]).filter(Boolean));
  const xs = P.c.map((r) => +r[1]), ys = P.c.map((r) => +r[2]), M = 3;   // + members without a spot whose castle is right on the plan (to catch 🤗 someone sitting on a spot)
  const box = xs.length ? [Math.min(...xs) - M, Math.max(...xs) + M, Math.min(...ys) - M, Math.max(...ys) + M] : null;
  const cities = ms.filter((m) => m.x != null && m.y != null && (planned.has(m.name) || (box && +m.x >= box[0] && +m.x <= box[1] && +m.y >= box[2] && +m.y <= box[3]))).map((m) => [m.name, +m.x, +m.y]);
  const body = { ok: true, at: mv.at || P.at || null, posAt: plNew ? pl.fetched : (roster && (roster.updated || roster.at || roster.made)) || null, cities, spots, traps: (P.bt || []).map(([x, y]) => [+x, +y]), hq: (P.hq || []).map(([x, y]) => [+x, +y]), banners: (P.b || []).map(([x, y]) => [+x, +y]) };
  hiveCache = { at: Date.now(), body };
  return json(body);
}

/* officer files may be encrypted: { enc: 1, iv, data } with AES-GCM and DATA_KEY */
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function openData(obj, env) {
  if (!obj || !obj.enc) return obj;
  if (!env.DATA_KEY) throw new Error("DATA_KEY secret missing");
  const key = await crypto.subtle.importKey("raw", b64(env.DATA_KEY.trim()), "AES-GCM", false, ["decrypt"]);
  let pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(obj.iv) }, key, b64(obj.data));
  if (obj.gz) pt = await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();   // gz: 1 = gzipped before encryption
  return JSON.parse(new TextDecoder().decode(pt));
}

/* The officer summary is prebuilt by GitHub Actions (scripts/build-officer-context.js) and encrypted;
   here it only needs decrypting — the free plan allows ~10 ms of work per question. */
async function getOfficer(env) {
  if (officerCache.text && Date.now() - officerCache.at < CACHE_MS) return officerCache.text;
  const data = await openData(JSON.parse(await getText("data/ai-officer.json")), env);
  officerCache = { text: data.text, at: Date.now() };
  return officerCache.text;
}

/* Events tab data (data/events-x7k2p9.json): schedules, notes, to-dos and in-game guides, plus the next dates */
let eventsCache = { text: "", at: 0 };
async function getEvents(env) {
  if (eventsCache.text && Date.now() - eventsCache.at < CACHE_MS) return eventsCache.text;
  let file;
  try { file = JSON.parse(await getText("data/events-x7k2p9.json")); }
  catch (e) { return "### EVENTS DATA\n(Not saved yet — the Events tab still shows its built-in defaults. Press 💾 Save there once.)"; }
  const d = await openData(file.data, env);
  const DAY = 86400000, today = Math.floor(Date.now() / DAY) * DAY, iso = (t) => new Date(t).toISOString().slice(0, 10);
  const lines = [`### EVENTS DATA (from the Events tab; today is ${iso(today)} UTC)`];
  for (const e of (d && d.events) || []) {
    let sched = "no fixed schedule";
    if (e.start && e.every > 0 && e.days > 0) {
      const a = Date.parse(e.start + "T00:00:00Z");
      let n = Math.max(0, Math.floor((today - a) / DAY / e.every) - 1), next = [];
      for (; next.length < 3; n++) { const st = a + n * e.every * DAY; if (st + e.days * DAY > today) next.push(e.days > 1 ? `${iso(st)}–${iso(st + (e.days - 1) * DAY)}` : iso(st)); }
      sched = `from ${e.start}, every ${e.every} days, lasts ${e.days} day(s); current/next: ${next.join(", ")}`;
    }
    lines.push(`\n## ${e.emoji || ""} ${e.en || e.zh} / ${e.zh || e.en} — ${sched}${e.note ? " — note: " + e.note : ""}${e.guide ? " — site guide #" + e.guide : ""}`);
    for (const t of e.todo || []) lines.push(`- To-do (${[+t.due || 0, ...(Array.isArray(t.also) ? t.also : [])].map((d) => d >= 0 ? "day " + d + " after start" : -d + " day(s) before start").join(" and ")}${+t.span > 1 ? ", " + t.span + " days in a row" : ""}): ${t.en || t.zh}${t.zh && t.en ? " / " + t.zh : ""}`);
    (e.ingame || []).forEach((g, i) => lines.push(`- In-game message ${i + 1}${g.title ? " (" + g.title + ")" : ""}:\n"""\n${g.text}\n"""`));
  }
  eventsCache = { text: lines.join("\n"), at: Date.now() };
  return eventsCache.text;
}

/* ---------- daily limits: KV binding LIMITS if present, otherwise memory (rough) ---------- */
const memCounts = new Map();
async function getCount(env, key) {
  if (env.LIMITS) { try { return Number(await env.LIMITS.get(key)) || 0; } catch (e) {} }
  return memCounts.get(key) || 0;
}
async function putCount(env, key, n) {
  memCounts.set(key, n);
  if (env.LIMITS) { try { await env.LIMITS.put(key, String(n), { expirationTtl: 2 * 86400 }); } catch (e) {} }
}
async function dailyCheck(env, deviceId, ip) {
  const day = new Date().toISOString().slice(0, 10);
  const checks = [[`i:${day}:${ip}`, IP_PER_DAY]];
  if (typeof deviceId === "string" && /^[\w-]{8,64}$/.test(deviceId)) checks.push([`d:${day}:${deviceId}`, DEVICE_PER_DAY]);
  const counts = await Promise.all(checks.map(([k]) => getCount(env, k)));
  const ok = checks.every(([, cap], i) => counts[i] < cap);
  return {
    ok,
    // called after a successful answer: +1 on each counter, returns how many questions are left today
    count: async () => {
      await Promise.all(checks.map(([k], i) => putCount(env, k, counts[i] + 1)));
      return Math.min(...checks.map(([, cap], i) => cap - counts[i] - 1));
    },
  };
}

/* ================= Timer notifications (Web Push) =================
   The site keeps each person's timers on their phone and sends the list here.
   One Durable Object ("PushTimers") stores them and wakes up (alarm) when the next one is due,
   then sends a push notification to that phone. No database to set up: it's declared in wrangler.jsonc.
   Secret needed (Settings → Variables and Secrets): VAPID_PRIVATE — the private half of the push key. */
const VAPID_PUBLIC = "BKb0YJxObHPh9_7b4ZriSZQeRk6TaojqNUvPBJe7J9aC_pVuXtmQRRWD11gDs6OJYj8Fg7jigPXDBOxZ5NQbP0o";
const VAPID_SUB = "https://nxsguides.github.io/Kingshot_guideline_NXS/";
const MAX_TIMERS = 200;

const b64u = {
  enc: (buf) => { let s = ""; new Uint8Array(buf).forEach((x) => (s += String.fromCharCode(x))); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); },
  dec: (str) => Uint8Array.from(atob(str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4)), (c) => c.charCodeAt(0)),
};
const cat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };
const utf8 = (s) => new TextEncoder().encode(s);
async function hmac(key, data) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data));
}

/* RFC 8292: the "who is sending" signature push services ask for */
async function vapidHeader(endpoint, env) {
  const pub = b64u.dec(VAPID_PUBLIC);
  const key = await crypto.subtle.importKey("jwk",
    { kty: "EC", crv: "P-256", x: b64u.enc(pub.slice(1, 33)), y: b64u.enc(pub.slice(33, 65)), d: String(env.VAPID_PRIVATE || "").trim(), ext: true },
    { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const head = b64u.enc(utf8(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u.enc(utf8(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: VAPID_SUB })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, utf8(head + "." + body));
  return `vapid t=${head}.${body}.${b64u.enc(sig)}, k=${VAPID_PUBLIC}`;
}

/* RFC 8291: encrypt the message so only that phone can read it (aes128gcm) */
async function encryptPush(sub, text) {
  const uaPub = b64u.dec(sub.keys.p256dh), auth = b64u.dec(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const prkKey = await hmac(auth, ecdh);
  const ikm = (await hmac(prkKey, cat(utf8("WebPush: info\0"), uaPub, asPub, new Uint8Array([1])))).slice(0, 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(utf8("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, cat(utf8("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
  const k = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, k, cat(utf8(text), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);   // record size 4096
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

/* send one notification; returns the push service's HTTP status (404/410 = that phone unsubscribed) */
async function sendPush(sub, msg, env) {
  const res = await fetch(sub.endpoint, {
    method: "POST",
    headers: { Authorization: await vapidHeader(sub.endpoint, env), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "3600", Urgency: "high" },
    body: await encryptPush(sub, JSON.stringify(msg)),
  });
  return res.status;
}

const validSub = (s) => s && typeof s.endpoint === "string" && /^https:\/\//.test(s.endpoint) && s.keys && typeof s.keys.p256dh === "string" && typeof s.keys.auth === "string";

/* /push/save {sub, timers:[{id, at, title, body}]} — replaces this phone's timers
   /push/test {sub, title, body}                     — sends one right away */
async function pushRoute(req, env, path) {
  if (!env.TIMERS) return json({ error: "push_not_set_up" }, 503);
  if (!env.VAPID_PRIVATE) return json({ error: "push_key_missing" }, 503);
  let body; try { body = await req.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  if (!validSub(body.sub)) return json({ error: "bad subscription" }, 400);
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all"));
  if (path === "/push/test") {
    const st = await sendPush(body.sub, { title: String(body.title || "NXS").slice(0, 80), body: String(body.body || "").slice(0, 200), tag: /^(adm|demo)-[\w-]{1,36}$/.test(body.tag || "") ? body.tag : "test" }, env);
    return json({ ok: st < 300, status: st });
  }
  const now = Date.now();
  const timers = (Array.isArray(body.timers) ? body.timers : []).filter((x) => x && Number(x.at) > now - 60000 && Number(x.at) < now + 30 * 86400000)
    .slice(0, MAX_TIMERS).map((x) => ({ id: String(x.id).slice(0, 40), at: Math.round(Number(x.at)), title: String(x.title || "").slice(0, 80), body: String(x.body || "").slice(0, 200) }));
  const s = body.token ? await unseal(env, body.token) : null;
  if (s && s.u && Date.now() < s.exp) {   // 🔄 logged in with Discord: every device of this person gets the list
    const devices = await stub.saveFor(s.u.id, body.sub, timers, !!body.retext);
    return json({ ok: true, n: timers.length, devices });
  }
  await stub.save(body.sub, timers, !!body.retext);
  return json({ ok: true, n: timers.length });
}

export class PushTimers extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS t (ep TEXT, id TEXT, at INTEGER, title TEXT, body TEXT, sub TEXT, PRIMARY KEY (ep, id))`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS t_at ON t (at)`);
    // 🔄 Discord-logged-in people: their phones/computers (one person per device) and their synced ⏰ data
    this.sql.exec(`CREATE TABLE IF NOT EXISTS usub (ep TEXT PRIMARY KEY, uid TEXT, sub TEXT)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS sync (uid TEXT PRIMARY KEY, data TEXT, at INTEGER)`);
    // 💬 officer board: topics (bt), messages (bp), each person's page language (bl, for notifications)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS bt (id TEXT PRIMARY KEY, title TEXT, by TEXT, at INTEGER, last INTEGER, n INTEGER, dec TEXT, dby TEXT, dat INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS bp (id TEXT PRIMARY KEY, tid TEXT, by TEXT, at INTEGER, txt TEXT, ed INTEGER)`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS bp_tid ON bp (tid, at)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS bl (uid TEXT PRIMARY KEY, lang TEXT)`);
    // 📣 @mentions and 📋 tasks: bu = officers seen on the board (for the @ picker); bp.meta = { m: [uid], to: [uid], done: { uid: at } }
    this.sql.exec(`CREATE TABLE IF NOT EXISTS bu (uid TEXT PRIMARY KEY, name TEXT, avatar TEXT, at INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS att (id TEXT PRIMARY KEY, data TEXT, at INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS attbk (day TEXT, id TEXT, data TEXT, at INTEGER, PRIMARY KEY (day, id))`);   // 🗄️ attendance backup: a copy of every list each UTC day (60 days) + every deleted list (day 'del:<time>', 400 days)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, at INTEGER)`);   // small shared settings (👥 officer table)   // 📋 attendance: one row per event (JSON)
    try { this.sql.exec(`ALTER TABLE bp ADD COLUMN meta TEXT`); } catch (e) {}
    // 📌 pins (2026-12-10): bt.pin = when the topic was pinned to the top of the list (0 / null = not); bt.pins = JSON list of pinned message ids of that topic (up to 5)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS bbk (day TEXT, kind TEXT, id TEXT, data TEXT, at INTEGER, PRIMARY KEY (day, kind, id))`);   // 🗄️ board backup: every topic (kind t) and message (p) once each UTC day (30 days) + every deleted topic / message with its pictures (i) under day 'del:<time>' (400 days)
    try { this.sql.exec(`ALTER TABLE bt ADD COLUMN pin INTEGER`); } catch (e) {}
    try { this.sql.exec(`ALTER TABLE bt ADD COLUMN fp TEXT`); } catch (e) {}   // ⬆️ the message that is the topic's description when it is not the oldest one (2026-12-25)
    try { this.sql.exec(`ALTER TABLE bt ADD COLUMN pins TEXT`); } catch (e) {}
    try { this.sql.exec(`ALTER TABLE bt ADD COLUMN par TEXT`); } catch (e) {}
    try { this.sql.exec(`ALTER TABLE bt ADD COLUMN ord INTEGER`); } catch (e) {}   // ↕️ hand-set order (2026-12-10) among the pinned topics of the list and among the sub-topics of a big topic; null = not arranged yet → after the arranged ones
    try { this.sql.exec(`ALTER TABLE bt ADD COLUMN chk TEXT`); } catch (e) {}   // ☑️ things to decide (2026-12-10): JSON list [{ id, t, at, by, d, dby, note, x, xby }] — d = when it was ticked, x = when it was removed (kept, not shown)
    try { this.sql.exec(`ALTER TABLE bt ADD COLUMN act INTEGER`); } catch (e) {}   // 🟢 in progress (2026-12-10): when someone marked the topic "we still need to discuss this" (0 / null = not); setting a 🔨 decision clears it   // 🗂️ sub-topics (2026-12-10): the id of the big topic this one sits under (one level only)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS brx (pid TEXT, uid TEXT, emo TEXT, at INTEGER, PRIMARY KEY (pid, uid, emo))`);   // 😀 reactions on board messages (2026-12-10): who put which emoji on which message
    this.sql.exec(`CREATE TABLE IF NOT EXISTS bimg (id TEXT PRIMARY KEY, data TEXT, at INTEGER)`);   // 🖼️ board pictures (data URLs, made small on the phone first)
    // 📊 shared Ranking plans (moved off GitHub 2026-10-30): one row per plan + every saved version (newest 150 per plan)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS rp (id TEXT PRIMARY KEY, data TEXT, v INTEGER, at INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS rph (id TEXT, v INTEGER, at INTEGER, by TEXT, data TEXT, PRIMARY KEY (id, v))`);
  }
  counts() {
    const o = {};
    for (const t of ["t", "usub", "sync", "bt", "bp", "bl", "bu", "att", "kv", "rp", "rph"]) o[t] = [...this.sql.exec(`SELECT COUNT(*) AS n FROM ${t}`)][0].n;
    o.phones = [...this.sql.exec(`SELECT COUNT(DISTINCT ep) AS n FROM t`)][0].n;
    const nx = [...this.sql.exec(`SELECT MIN(at) AS at FROM t`)][0].at;
    o.next_alarm = nx ? new Date(nx).toISOString() : null;
    o.alarm_runs_today = this.alarmRuns || 0;
    return o;
  }
  nameOf(uid) { const n = this.kvGet("names"); if (n && n[uid]) return n[uid]; const p = this.kvGet("perms"); return (p && p.users && p.users[uid] && p.users[uid].name) || null; }
  kvDelPrefix(p) { if (!/^[\w:-]{4,60}$/.test(p)) return 0; return this.sql.exec(`DELETE FROM kv WHERE substr(k, 1, ?) = ?`, p.length, p).rowsWritten; }   // 🗓️ KvK sign-up: drop a player's screenshots in one call
  kvPrefix(p) { if (!/^[\w:-]{2,60}$/.test(p)) return []; const out = []; for (const r of this.sql.exec(`SELECT v FROM kv WHERE substr(k, 1, ?) = ? ORDER BY k`, p.length, p)) { try { out.push(JSON.parse(r.v)); } catch (e) {} } return out; }   // 📁 member cases: every case in one call
  kvGet(k) { const r = [...this.sql.exec(`SELECT v FROM kv WHERE k = ?`, k)][0]; try { return r ? JSON.parse(r.v) : null; } catch (e) { return null; } }
  kvSet(k, obj) { const v = JSON.stringify(obj); const r = [...this.sql.exec(`SELECT v FROM kv WHERE k = ?`, k)][0]; if (r && r.v === v) return false; this.sql.exec(`INSERT OR REPLACE INTO kv VALUES (?, ?, ?)`, k, v, Date.now()); return true; }
  /* ---- 💬 board ---- */
  boardLang(uid, lang) { if (lang && ([...this.sql.exec(`SELECT lang FROM bl WHERE uid = ?`, uid)][0] || {}).lang !== lang) this.sql.exec(`INSERT OR REPLACE INTO bl VALUES (?, ?)`, uid, lang); }
  boardUser(by, lang) {   // written only when the name / picture changed
    const r = [...this.sql.exec(`SELECT name, avatar FROM bu WHERE uid = ?`, by.id)][0];
    if (!r || r.name !== by.name || r.avatar !== (by.avatar || "")) this.sql.exec(`INSERT OR REPLACE INTO bu VALUES (?, ?, ?, ?)`, by.id, by.name, by.avatar || "", Date.now());
    this.boardLang(by.id, lang);
  }
  boardUsers() { return [...this.sql.exec(`SELECT uid, name, avatar FROM bu WHERE uid NOT LIKE 'pw-%' ORDER BY name`)].map((r) => ({ id: r.uid, name: r.name, avatar: r.avatar })); }
  /* open tasks given to this person, across all topics (newest first) */
  /* 😀 reactions other people put on THIS person's messages after `since` (newest first, at most 50): shown to them when they open the page — no push */
  boardRxFor(uid, since) {
    const out = [];
    for (const r of this.sql.exec(`SELECT x.uid, x.emo, x.at, p.id AS pid, p.tid, p.by, p.txt FROM brx x JOIN bp p ON p.id = x.pid WHERE x.at > ? AND x.uid != ? ORDER BY x.at DESC LIMIT 400`, +since || 0, String(uid))) {
      let by = null, txt = null; try { by = JSON.parse(r.by); txt = JSON.parse(r.txt); } catch (e) { continue; }
      if (!by || String(by.id) !== String(uid)) continue;
      out.push({ pid: r.pid, tid: r.tid, uid: r.uid, emo: r.emo, at: r.at, txt: String((txt && txt.orig) || "").slice(0, 80) }); if (out.length >= 50) break;
    }
    return out;
  }
  boardTasks(uid) {
    const out = [];
    for (const r of this.sql.exec(`SELECT p.id, p.tid, p.by, p.at, p.txt, p.meta, t.title FROM bp p JOIN bt t ON t.id = p.tid WHERE p.meta IS NOT NULL ORDER BY p.at DESC LIMIT 300`)) {
      let m = null; try { m = JSON.parse(r.meta); } catch (e) {}
      if (!m || !(m.to || []).includes(uid) || (m.done && m.done[uid])) continue;
      out.push({ id: r.id, tid: r.tid, by: JSON.parse(r.by), at: r.at, txt: JSON.parse(r.txt), title: JSON.parse(r.title) });
    }
    return out;
  }
  boardMentions(uid) {   // 📣 recent messages (14 days) that @ this person — not their own
    const out = [], since = Date.now() - 14 * 864e5;
    for (const r of this.sql.exec(`SELECT p.id, p.tid, p.by, p.at, p.txt, p.meta, t.title FROM bp p JOIN bt t ON t.id = p.tid WHERE p.meta IS NOT NULL AND p.at > ? ORDER BY p.at DESC LIMIT 300`, since)) {
      let m = null; try { m = JSON.parse(r.meta); } catch (e) {}
      const by = JSON.parse(r.by); if (!m || !(m.m || []).includes(uid) || by.id === uid) continue;
      out.push({ id: r.id, tid: r.tid, by, at: r.at, txt: JSON.parse(r.txt), title: JSON.parse(r.title) });
      if (out.length >= 30) break;
    }
    return out;
  }
  boardList() {
    // lastBy = who wrote the newest message (the page shows no "unread" dot for your own)
    return [...this.sql.exec(`SELECT t.*, (SELECT by FROM bp WHERE tid = t.id ORDER BY at DESC LIMIT 1) AS lb FROM bt t ORDER BY (COALESCE(pin, 0) > 0) DESC, last DESC LIMIT 200`)]
      .map((r) => ({ id: r.id, title: JSON.parse(r.title), by: JSON.parse(r.by), at: r.at, last: r.last, n: r.n, dec: r.dec || null, pin: r.pin || 0, par: r.par || null, act: r.act || 0, ord: r.ord ?? null, ck: boardCk(r.chk), lastBy: r.lb ? JSON.parse(r.lb).id : null }));
  }
  boardThread(id) {
    const t = [...this.sql.exec(`SELECT * FROM bt WHERE id = ?`, id)][0];
    if (!t) return null;
    const posts = [...this.sql.exec(`SELECT * FROM bp WHERE tid = ? ORDER BY at`, id)].map((r) => { let m = null; try { m = r.meta ? JSON.parse(r.meta) : null; } catch (e) {} return { id: r.id, by: JSON.parse(r.by), at: r.at, txt: JSON.parse(r.txt), ed: r.ed || 0, ...(m ? { meta: m } : {}) }; });
    /* 😀 reactions: rx = { emoji: [user id, …] } on each message that has any, in the order the emoji was first used there */
    const rx = {}; for (const r of this.sql.exec(`SELECT x.pid, x.uid, x.emo FROM brx x JOIN bp p ON p.id = x.pid WHERE p.tid = ? ORDER BY x.at`, id)) ((rx[r.pid] = rx[r.pid] || {})[r.emo] = rx[r.pid][r.emo] || []).push(r.uid);
    for (const p of posts) if (rx[p.id]) p.rx = rx[p.id];
    /* ⬆️ the description is posts[0] everywhere (title, translation, delete): a chosen message comes first, the old one stays below as a normal message at its own time */
    if (t.fp) { const i = posts.findIndex((p) => p.id === t.fp); if (i > 0) posts.unshift(posts.splice(i, 1)[0]); }
    let pins = []; try { pins = (JSON.parse(t.pins || "[]") || []).filter((id) => posts.some((p) => p.id === id)); } catch (e) {}   // a deleted message drops out of the pins by itself
    return { id: t.id, title: JSON.parse(t.title), by: JSON.parse(t.by), at: t.at, last: t.last, dec: t.dec || null, dby: t.dby ? JSON.parse(t.dby) : null, dat: t.dat || 0, pin: t.pin || 0, act: t.act || 0, pins, posts, chk: boardChkList(t.chk).filter((c) => !c.x),
      par: t.par || null, parTitle: t.par ? (() => { const p = [...this.sql.exec(`SELECT title FROM bt WHERE id = ?`, t.par)][0]; return p ? JSON.parse(p.title) : null; })() : null,
      subs: [...this.sql.exec(`SELECT id, title, n, last, dec, act, chk FROM bt WHERE par = ? ORDER BY (COALESCE(act, 0) > 0) DESC, (dec IS NOT NULL) ASC, (ord IS NULL) ASC, ord ASC, last DESC`, t.id)].map((r) => ({ id: r.id, title: JSON.parse(r.title), n: r.n, last: r.last, dec: r.dec || null, act: r.act || 0, ck: boardCk(r.chk) })) };   // 🟢 in progress first, 🔨 decided last
  }
  boardNew(id, title, by, pid, txt, meta, par) {
    const now = Date.now();
    const up = par ? [...this.sql.exec(`SELECT id, par FROM bt WHERE id = ?`, String(par))][0] : null;   // a sub-topic only under a big topic that exists and is not a sub-topic itself
    this.sql.exec(`INSERT INTO bt (id, title, by, at, last, n, par) VALUES (?, ?, ?, ?, ?, 1, ?)`, id, JSON.stringify(title), JSON.stringify(by), now, now, up && !up.par ? up.id : null);
    this.sql.exec(`INSERT INTO bp (id, tid, by, at, txt, ed, meta) VALUES (?, ?, ?, ?, ?, 0, ?)`, pid, id, JSON.stringify(by), now, JSON.stringify(txt), meta ? JSON.stringify(meta) : null);
    return this.boardThread(id);
  }
  boardReply(tid, by, pid, txt, meta) {
    if (![...this.sql.exec(`SELECT id FROM bt WHERE id = ?`, tid)].length) return null;
    const now = Date.now();
    this.sql.exec(`INSERT INTO bp (id, tid, by, at, txt, ed, meta) VALUES (?, ?, ?, ?, ?, 0, ?)`, pid, tid, JSON.stringify(by), now, JSON.stringify(txt), meta ? JSON.stringify(meta) : null);
    this.sql.exec(`UPDATE bt SET last = ?, n = n + 1 WHERE id = ?`, now, tid);
    return this.boardThread(tid);
  }
  boardPost(pid) { const r = [...this.sql.exec(`SELECT * FROM bp WHERE id = ?`, pid)][0]; let m = null; try { m = r && r.meta ? JSON.parse(r.meta) : null; } catch (e) {} return r ? { id: r.id, tid: r.tid, by: JSON.parse(r.by), at: r.at, meta: m } : null; }
  boardRetx(pid, txt, title, fresh) {   // 🔁 a background translation (sent with "Translate for everyone", or one that failed earlier); not shown as "edited"
    const p = this.boardPost(pid); if (!p) return;
    // merged into what is there: translations a reader added meanwhile stay; "pending" ends; an error is kept only if this one failed
    const r = [...this.sql.exec(`SELECT txt FROM bp WHERE id = ?`, pid)][0], x = fresh ? { ...txt } : { ...JSON.parse(r.txt), ...txt };   // fresh = "Translate again": the old translations are dropped
    if (!txt.pend) { delete x.pend; delete x.pt; }
    if (!txt.err) { delete x.err; delete x.rt; }
    if (x.orig !== txt.orig) return;   // edited meanwhile — this translation is of the old text
    this.sql.exec(`UPDATE bp SET txt = ? WHERE id = ?`, JSON.stringify(x), pid);
    if (title) this.sql.exec(`UPDATE bt SET title = ? WHERE id = ?`, JSON.stringify(title), p.tid);
  }
  boardTx1(pid, lang, text, title) {   // 🌐 one language added to a post (and its topic title); everything already there is kept
    const r = [...this.sql.exec(`SELECT tid, txt FROM bp WHERE id = ?`, pid)][0]; if (!r) return null;
    if (text) { const x = JSON.parse(r.txt); x[lang] = text; this.sql.exec(`UPDATE bp SET txt = ? WHERE id = ?`, JSON.stringify(x), pid); }
    if (title) { const t = [...this.sql.exec(`SELECT title FROM bt WHERE id = ?`, r.tid)][0]; if (t) { const y = JSON.parse(t.title); y[lang] = title; this.sql.exec(`UPDATE bt SET title = ? WHERE id = ?`, JSON.stringify(y), r.tid); } }
    return this.boardThread(r.tid);
  }
  boardEdit(pid, txt, title, meta) {
    const p = this.boardPost(pid); if (!p) return null;
    this.sql.exec(`UPDATE bp SET txt = ?, ed = ?, meta = ? WHERE id = ?`, JSON.stringify(txt), Date.now(), meta ? JSON.stringify(meta) : null, pid);
    if (title) this.sql.exec(`UPDATE bt SET title = ? WHERE id = ?`, JSON.stringify(title), p.tid);
    return this.boardThread(p.tid);
  }
  /* ✅ a task is ticked per person (the ones it was given to; anyone else's tick is kept too, named) */
  boardDone(pid, uid, on) {
    const p = this.boardPost(pid); if (!p) return null;
    const m = p.meta || {}; m.done = m.done || {};
    if (on) m.done[uid] = Date.now(); else delete m.done[uid];
    this.sql.exec(`UPDATE bp SET meta = ? WHERE id = ?`, JSON.stringify(m), pid);
    return this.boardThread(p.tid);
  }
  /* 🗂️ move a topic under a big topic, or back to the top level (par ""). One level only: the target must not be a sub-topic, and a topic that has sub-topics cannot become one. */
  boardMove(tid, par) {
    const t = [...this.sql.exec(`SELECT id FROM bt WHERE id = ?`, tid)][0]; if (!t) return null;
    if (par) { const up = [...this.sql.exec(`SELECT id, par FROM bt WHERE id = ?`, String(par))][0];
      if (!up || up.par || up.id === tid || [...this.sql.exec(`SELECT 1 FROM bt WHERE par = ? LIMIT 1`, tid)].length) return "bad"; }
    this.sql.exec(`UPDATE bt SET par = ? WHERE id = ?`, par ? String(par) : null, tid); return this.boardThread(tid);
  }
  /* 📌 pin a topic to the top of the list / pin up to 5 messages at the top of their topic (Sherry 2026-12-10). Returns the topic, null when gone, "max" at 5. */
  /* 😀 put an emoji on a message / take it off. At most 20 different emoji on one message. Does not count as activity (the topic's "last" and unread dots stay as they are). */
  boardReact(pid, uid, emo, on) {
    const p = this.boardPost(pid); if (!p) return null;
    if (!on) this.sql.exec(`DELETE FROM brx WHERE pid = ? AND uid = ? AND emo = ?`, pid, uid, emo);
    else { const kinds = [...this.sql.exec(`SELECT DISTINCT emo FROM brx WHERE pid = ?`, pid)].map((r) => r.emo); if (!kinds.includes(emo) && kinds.length >= 20) return "max";
      this.sql.exec(`INSERT OR IGNORE INTO brx (pid, uid, emo, at) VALUES (?, ?, ?, ?)`, pid, uid, emo, Date.now()); }
    return this.boardThread(p.tid);
  }
  /* ↕️ move a topic one place up (dir -1) or down (+1) among its neighbours: the pinned topics of the list, or the sub-topics of the same big topic that are in the
     same group (🟢 in progress / plain / 🔨 decided — the groups themselves keep their order). The whole row of neighbours gets ord 0, 1, 2 … so the order is kept. */
  boardOrder(tid, dir) {
    const t = [...this.sql.exec(`SELECT id, par, pin, act, dec FROM bt WHERE id = ?`, tid)][0]; if (!t) return null;
    const rows = t.par
      ? [...this.sql.exec(`SELECT id FROM bt WHERE par = ? AND (COALESCE(act, 0) > 0) = ? AND (dec IS NOT NULL) = ? ORDER BY (ord IS NULL) ASC, ord ASC, last DESC`, t.par, (t.act || 0) > 0 ? 1 : 0, t.dec ? 1 : 0)]
      : (t.pin || 0) > 0 ? [...this.sql.exec(`SELECT id FROM bt WHERE par IS NULL AND COALESCE(pin, 0) > 0 ORDER BY (ord IS NULL) ASC, ord ASC, last DESC`)] : [];
    const ids = rows.map((r) => r.id), i = ids.indexOf(tid), j = i + (dir < 0 ? -1 : 1);
    if (i < 0 || j < 0 || j >= ids.length) return { par: t.par || null };
    [ids[i], ids[j]] = [ids[j], ids[i]];
    ids.forEach((id, k) => this.sql.exec(`UPDATE bt SET ord = ? WHERE id = ?`, k, id));
    return { par: t.par || null };
  }
  /* ☑️ THINGS TO DECIDE (2026-12-10, Sherry: a topic with many open questions needs a tick per question, not one "decided" for all).
     a.do = add {text} · edit {item, text} · tick {item, on, note} · note {item, note} · del {item}. Anyone who may post may do all five. A removed line is kept (x), not shown. */
  boardChk(tid, a, uid) {
    const t = [...this.sql.exec(`SELECT chk FROM bt WHERE id = ?`, tid)][0]; if (!t) return null;
    const L = boardChkList(t.chk), now = Date.now(), it = L.find((c) => c.id === String(a.item || "") && !c.x), cut = (x, n) => String(x == null ? "" : x).replace(/\s+/g, " ").trim().slice(0, n);
    if (a.do === "add") { const text = cut(a.text, 200); if (!text) return { error: "empty" }; if (L.filter((c) => !c.x).length >= 40) return { error: "chk_max" }; L.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 6), t: text, src: boardSrc(text, a.lang), at: now, by: uid }); }
    else if (!it) return { error: "gone" };
    else if (a.do === "tick") { if (a.on) { it.d = now; it.dby = uid; } else { delete it.d; delete it.dby; } }
    else if (a.do === "note") { const n = cut(a.note, 200); if (n !== (it.note || "")) { it.note = n; it.nsrc = boardSrc(n, a.lang); delete it.ntr; } }   // a changed result loses its translations
    else if (a.do === "edit") { const text = cut(a.text, 200); if (!text) return { error: "empty" }; if (text !== it.t) { it.t = text; it.src = boardSrc(text, a.lang); it.eat = now; it.eby = uid; delete it.tr; } }   // ✏️ the line's own words (2026-12-11); its translations go, they were of the old words
    else if (a.do === "del") { it.x = now; it.xby = uid; }
    else return { error: "bad" };
    this.sql.exec(`UPDATE bt SET chk = ? WHERE id = ?`, JSON.stringify(L.slice(-120)), tid);
    return this.boardThread(tid);
  }
  /* 🌐 translations of the ☑️ lines into one language, kept for every reader of that language. got = [{ id, k: "t" | "n", from, text }] — "from" is the
     text that was translated: a line or result that changed in the meantime is skipped. */
  boardChkTr(tid, to, got, src) {
    const t = [...this.sql.exec(`SELECT chk FROM bt WHERE id = ?`, tid)][0]; if (!t) return null;
    const L = boardChkList(t.chk);
    for (const g of got || []) { const it = L.find((c) => c.id === g.id && !c.x), tx = String(g.text || "").trim().slice(0, 400); if (!it || !tx) continue;
      if (g.k === "t" && it.t === g.from) { it.tr = { ...(it.tr || {}), [to]: tx }; if (src) it.src = src; }
      if (g.k === "n" && it.note === g.from) { it.ntr = { ...(it.ntr || {}), [to]: tx }; if (src) it.nsrc = src; } }   // src: pasted translations also say what language the original is in
    this.sql.exec(`UPDATE bt SET chk = ? WHERE id = ?`, JSON.stringify(L), tid);
    return this.boardThread(tid);
  }
  boardAct(tid, on) { this.sql.exec(`UPDATE bt SET act = ? WHERE id = ?`, on ? Date.now() : 0, tid); return this.boardThread(tid); }   // 🟢 in progress on / off
  boardPinTopic(tid, on) { this.sql.exec(`UPDATE bt SET pin = ? WHERE id = ?`, on ? Date.now() : 0, tid); return this.boardThread(tid); }
  boardFirst(tid, pid) {   // ⬆️ make this message the topic's description (the oldest one again = back to normal)
    const all = [...this.sql.exec(`SELECT id FROM bp WHERE tid = ? ORDER BY at`, tid)]; if (!all.some((p) => p.id === pid)) return null;
    this.sql.exec(`UPDATE bt SET fp = ? WHERE id = ?`, all[0].id === pid ? null : pid, tid); return this.boardThread(tid);
  }
  boardPinPost(tid, pid, on) {
    const t = this.boardThread(tid); if (!t || !t.posts.some((p) => p.id === pid)) return null;
    let pins = t.pins.filter((x) => x !== pid); if (on) { if (pins.length >= 5) return "max"; pins.push(pid); }
    this.sql.exec(`UPDATE bt SET pins = ? WHERE id = ?`, JSON.stringify(pins), tid); return this.boardThread(tid);
  }
  boardDecide(tid, pid, by) {
    if (pid && !this.boardPost(pid)) return null;
    this.sql.exec(`UPDATE bt SET dec = ?, dby = ?, dat = ? WHERE id = ?`, pid || null, pid ? JSON.stringify(by) : null, pid ? Date.now() : null, tid);
    if (pid) this.sql.exec(`UPDATE bt SET act = 0 WHERE id = ?`, tid);   // decided → no longer "in progress"
    return this.boardThread(tid);
  }
  boardImgPut(id, data) { this.sql.exec(`INSERT OR REPLACE INTO bimg VALUES (?, ?, ?)`, id, data, Date.now()); }
  boardImg(id) { const r = [...this.sql.exec(`SELECT data FROM bimg WHERE id = ?`, id)][0]; return r ? r.data : null; }
  boardImgDrop(metas) { for (const m of metas) for (const id of (m && m.img) || []) this.sql.exec(`DELETE FROM bimg WHERE id = ?`, id); }
  /* 🗄️ BOARD BACKUP (2026-12-10, Sherry: the board only lives here, not on GitHub — nothing may just vanish). boardSnap = once per UTC day a copy
     of every topic and message (text, not pictures), kept 30 days. boardKeep = right before a delete, the rows AND their pictures are copied under
     day 'del:<time>' and kept 400 days. boardBkList / boardBkRestore = what an admin sees and puts back (🗄️ card under the topic list). */
  boardSnap() {
    const day = new Date().toISOString().slice(0, 10);
    if ([...this.sql.exec(`SELECT 1 FROM bbk WHERE day = ? LIMIT 1`, day)].length) return false;
    for (const r of [...this.sql.exec(`SELECT * FROM bt`)]) this.sql.exec(`INSERT OR REPLACE INTO bbk VALUES (?, 't', ?, ?, ?)`, day, r.id, JSON.stringify(r), Date.now());
    for (const r of [...this.sql.exec(`SELECT * FROM bp`)]) this.sql.exec(`INSERT OR REPLACE INTO bbk VALUES (?, 'p', ?, ?, ?)`, day, r.id, JSON.stringify(r), Date.now());
    const cut = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), cutDel = "del:" + new Date(Date.now() - 400 * 864e5).toISOString();
    this.sql.exec(`DELETE FROM bbk WHERE (day NOT LIKE 'del:%' AND day < ?) OR (day LIKE 'del:%' AND day < ?)`, cut, cutDel); return true;
  }
  boardKeep(topicRow, postRows, who) {
    const day = "del:" + new Date().toISOString(), now = Date.now();
    if (who && who.id) this.sql.exec(`INSERT OR REPLACE INTO bbk VALUES (?, 'w', ?, ?, ?)`, day, "who", JSON.stringify({ id: String(who.id), name: String(who.name || "").slice(0, 40) }), now);   // 🗑 who deleted it (2027-01-01: chosen officers may delete other people's messages)
    if (topicRow) this.sql.exec(`INSERT OR REPLACE INTO bbk VALUES (?, 't', ?, ?, ?)`, day, topicRow.id, JSON.stringify(topicRow), now);
    for (const r of postRows) { this.sql.exec(`INSERT OR REPLACE INTO bbk VALUES (?, 'p', ?, ?, ?)`, day, r.id, JSON.stringify(r), now);
      let m = null; try { m = r.meta ? JSON.parse(r.meta) : null; } catch (e) {}
      for (const id of (m && m.img) || []) { const d = this.boardImg(id); if (d) this.sql.exec(`INSERT OR REPLACE INTO bbk VALUES (?, 'i', ?, ?, ?)`, day, id, d, now); } }
  }
  boardBkList() {
    const by = new Map();
    for (const r of this.sql.exec(`SELECT day, kind, id, data FROM bbk WHERE day LIKE 'del:%' AND kind != 'i' ORDER BY day DESC`)) {
      const e = by.get(r.day) || { day: r.day, at: Date.parse(r.day.slice(4)) || 0, topic: null, n: 0, text: "", by: "", tid: null }; by.set(r.day, e);
      let d = null; try { d = JSON.parse(r.data); } catch (x) { continue; }
      if (r.kind === "w") { e.del = String(d.name || ""); continue; }
      if (r.kind === "t") { try { e.topic = JSON.parse(d.title).orig || ""; } catch (x) { e.topic = ""; } e.tid = d.id; }
      else { e.n++; if (!e.text) { try { e.text = String(JSON.parse(d.txt).orig || "").slice(0, 160); e.by = JSON.parse(d.by).name || ""; } catch (x) {} } if (!e.tid) e.tid = d.tid; }
    }
    return [...by.values()].slice(0, 100).map((e) => ({ ...e, there: e.topic == null ? [...this.sql.exec(`SELECT 1 FROM bt WHERE id = ?`, e.tid || "")].length > 0 : false }));
  }
  boardBkRestore(day) {
    const rows = [...this.sql.exec(`SELECT kind, id, data FROM bbk WHERE day = ?`, String(day))]; if (!rows.length || !/^del:/.test(String(day))) return { error: "gone" };
    const T = rows.filter((r) => r.kind === "t").map((r) => JSON.parse(r.data)), P = rows.filter((r) => r.kind === "p").map((r) => JSON.parse(r.data));
    if (!T.length && P.length && ![...this.sql.exec(`SELECT 1 FROM bt WHERE id = ?`, P[0].tid)].length) return { error: "no_topic" };   // its topic was deleted too: restore the topic instead
    for (const t of T) this.sql.exec(`INSERT OR IGNORE INTO bt (id, title, by, at, last, n, dec, dby, dat, pin, pins, par, chk) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, t.id, t.title, t.by, t.at, t.last, t.n, t.dec ?? null, t.dby ?? null, t.dat ?? null, t.pin ?? null, t.pins ?? null, t.par ?? null, t.chk ?? null);
    let put = 0;
    for (const p of P) { if ([...this.sql.exec(`SELECT 1 FROM bp WHERE id = ?`, p.id)].length) continue;
      this.sql.exec(`INSERT INTO bp (id, tid, by, at, txt, ed, meta) VALUES (?, ?, ?, ?, ?, ?, ?)`, p.id, p.tid, p.by, p.at, p.txt, p.ed ?? null, p.meta ?? null); put++; }
    for (const r of rows.filter((r) => r.kind === "i")) this.sql.exec(`INSERT OR IGNORE INTO bimg VALUES (?, ?, ?)`, r.id, r.data, Date.now());
    if (!T.length && put) this.sql.exec(`UPDATE bt SET n = n + ? WHERE id = ?`, put, P[0].tid);
    this.sql.exec(`DELETE FROM bbk WHERE day = ?`, String(day));
    return { ok: true, put, tid: (T[0] && T[0].id) || (P[0] && P[0].tid) || null };
  }
  boardDelete(pid, who) {
    const p = this.boardPost(pid); if (!p) return null;
    const fp = ([...this.sql.exec(`SELECT fp FROM bt WHERE id = ?`, p.tid)][0] || {}).fp;
    const first = (fp && [...this.sql.exec(`SELECT id FROM bp WHERE tid = ? AND id = ?`, p.tid, fp)][0]) || [...this.sql.exec(`SELECT id FROM bp WHERE tid = ? ORDER BY at LIMIT 1`, p.tid)][0];   // the description: the chosen message, otherwise the oldest
    if (first && first.id === pid) {   // the opening message → the whole topic goes
      this.boardKeep([...this.sql.exec(`SELECT * FROM bt WHERE id = ?`, p.tid)][0], [...this.sql.exec(`SELECT * FROM bp WHERE tid = ?`, p.tid)], who);   // 🗄️ kept 400 days
      this.boardImgDrop([...this.sql.exec(`SELECT meta FROM bp WHERE tid = ?`, p.tid)].map((r) => { try { return JSON.parse(r.meta); } catch (e) { return null; } }));
      this.sql.exec(`DELETE FROM brx WHERE pid IN (SELECT id FROM bp WHERE tid = ?)`, p.tid);
      this.sql.exec(`DELETE FROM bp WHERE tid = ?`, p.tid); this.sql.exec(`DELETE FROM bt WHERE id = ?`, p.tid); this.sql.exec(`UPDATE bt SET par = NULL WHERE par = ?`, p.tid); return { gone: true };   // its sub-topics go back to the top level
    }
    this.boardKeep(null, [...this.sql.exec(`SELECT * FROM bp WHERE id = ?`, pid)], who);   // 🗄️ kept 400 days
    this.boardImgDrop([p.meta]);
    this.sql.exec(`DELETE FROM bp WHERE id = ?`, pid);
    this.sql.exec(`DELETE FROM brx WHERE pid = ?`, pid);
    this.sql.exec(`UPDATE bt SET n = n - 1, dec = CASE WHEN dec = ? THEN NULL ELSE dec END WHERE id = ?`, pid, p.tid);
    return { topic: this.boardThread(p.tid) };
  }
  /* new message → a notification on the other officers' phones, in each one's own page language */
  async boardNotify(fromUid, tid, title, name, txt, meta) {
    if (!this.env.VAPID_PRIVATE) return 0;
    const langs = Object.fromEntries([...this.sql.exec(`SELECT uid, lang FROM bl`)].map((r) => [r.uid, r.lang]));
    const MENTION = { zh: "📣 提到你", en: "📣 Mentioned you", pt: "📣 Mencionou você", ar: "📣 أشار إليك", ko: "📣 회원님을 언급" }, TASK = { zh: "📋 指派給你", en: "📋 Task for you", pt: "📋 Tarefa para você", ar: "📋 مهمة لك", ko: "📋 회원님에게 배정" };
    let n = 0;
    for (const r of [...this.sql.exec(`SELECT ep, uid, sub FROM usub WHERE uid != ?`, fromUid)]) {
      const l = langs[r.uid] || "en", pick = (o) => (o && (o[l] || o.en || o.orig)) || "";
      const body = (name + ": " + pick(txt)).replace(/\s+/g, " ").slice(0, 160);
      const head = meta && (meta.to || []).includes(r.uid) ? (TASK[l] || TASK.en) + " · " : meta && (meta.m || []).includes(r.uid) ? (MENTION[l] || MENTION.en) + " · " : "💬 ";
      try {
        const st = await sendPush(JSON.parse(r.sub), { title: head + pick(title).slice(0, 70), body, tag: "brd-" + tid }, this.env);
        if (st === 404 || st === 410) this.sql.exec(`DELETE FROM usub WHERE ep = ?`, r.ep); else n++;
      } catch (e) {}
    }
    return n;
  }
  /* this device's notification list goes to every device the same person is logged in on */
  /* 📋 attendance lists (who confirmed, who showed up) — one JSON row per event. 400, not 60 (2026-12-08: the NXS / nxs / farm lists share one table and are filtered after the limit, so 11/1 Legion 1 had dropped out of sight) */
  attList() { return [...this.sql.exec(`SELECT id, data, at FROM att ORDER BY at DESC LIMIT 400`)].map((r) => ({ ...JSON.parse(r.data), id: r.id, at: r.at })); }
  attSave(id, data, at) {
    const cur = [...this.sql.exec(`SELECT data FROM att WHERE id = ?`, id)][0];
    if (cur && cur.data === data) return false;
    this.sql.exec(`INSERT OR REPLACE INTO att VALUES (?, ?, ?)`, id, data, at); return true;
  }
  attDel(id) { this.sql.exec(`INSERT OR REPLACE INTO attbk SELECT ?, id, data, at FROM att WHERE id = ?`, "del:" + new Date().toISOString(), id); this.sql.exec(`DELETE FROM att WHERE id = ?`, id); }
  /* 🗄️ Sherry 2026-12-08 ("要有備份資料的習慣"; 11/1 Legion 1 was gone with no copy): once a UTC day (Worker cron) every list is copied; old days drop after 60 days */
  attSnap() {
    const day = new Date().toISOString().slice(0, 10);
    if ([...this.sql.exec(`SELECT 1 FROM attbk WHERE day = ? LIMIT 1`, day)].length) return false;
    this.sql.exec(`INSERT OR REPLACE INTO attbk SELECT ?, id, data, at FROM att`, day);
    const cut = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10), cutDel = "del:" + new Date(Date.now() - 400 * 864e5).toISOString();
    this.sql.exec(`DELETE FROM attbk WHERE (day NOT LIKE 'del:%' AND day < ?) OR (day LIKE 'del:%' AND day < ?)`, cut, cutDel); return true;
  }
  /* lists in the backup that are missing now or differ from now: the newest copy of each (deleted ones first) */
  attBkList() {
    const now = new Map([...this.sql.exec(`SELECT id, data FROM att`)].map((r) => [r.id, r.data])), seen = new Set(), out = [];
    for (const r of this.sql.exec(`SELECT day, id, data, at FROM attbk ORDER BY (day LIKE 'del:%') DESC, day DESC`)) {
      if (seen.has(r.id)) continue; seen.add(r.id); if (now.get(r.id) === r.data) continue;
      out.push({ ...JSON.parse(r.data), id: r.id, at: r.at, bk: r.day, gone: !now.has(r.id) }); if (out.length >= 150) break; }
    return out;
  }
  /* 🛟 attRescue (2026-12-08): read attendance lists from an earlier point in time (Cloudflare point-in-time recovery, 30 days) and come straight back */
  rsTables() { return [...this.sql.exec(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%'`)].map((r) => r.name); }
  rsDump() { const o = {}; for (const t of this.rsTables()) o[t] = [...this.sql.exec(`SELECT * FROM "${t}"`)]; return o; }
  rsCounts() { const o = {}; for (const t of this.rsTables()) o[t] = [...this.sql.exec(`SELECT COUNT(*) AS n FROM "${t}"`)][0].n; return o; }
  rsSig() { const o = {}; for (const t of this.rsTables()) { let h = 0; for (const r of this.sql.exec(`SELECT * FROM "${t}"`)) { const x = JSON.stringify(r); for (let i = 0; i < x.length; i++) h = (h * 31 + x.charCodeAt(i)) | 0; } o[t] = h; } return o; }
  async rsBookmarks(t) { return { now: await this.ctx.storage.getCurrentBookmark(), old: await this.ctx.storage.getBookmarkForTime(t) }; }
  async rsGo(bm) { await this.ctx.storage.onNextSessionRestoreBookmark(bm); this.ctx.abort(); }
  rsAtt() { return [...this.sql.exec(`SELECT id, data, at FROM att`)]; }
  /* 🗂️ one person's workspace at the earlier point → its items missing now go back in (counts only in the status; the content never leaves the Worker) */
  rsWsGet(uid) { return this.kvGet("ws:" + uid); }
  rsWsPut(uid, old) { const cur = this.kvGet("ws:" + uid); if (!old || !cur) return { back: 0, kept: 0, out: [] };
    const have = new Set((cur.items || []).map((x) => x && x.id)), add = (old.items || []).filter((x) => x && x.id && !have.has(x.id));
    if (add.length) { cur.items = [...(cur.items || []), ...add]; cur.rev = (+cur.rev || 0) + 1; cur.at = Date.now(); this.kvSet("ws:" + uid, cur); }
    return { back: add.length, kept: 0, out: [] }; }
  /* last resort: put every table back from the copy taken just before (only if coming back failed) */
  rsLoad(dump) { for (const [t, rows] of Object.entries(dump)) { this.sql.exec(`DELETE FROM "${t}"`); for (const r of rows) { const k = Object.keys(r); if (!k.length) continue; this.sql.exec(`INSERT INTO "${t}" (${k.map((x) => `"${x}"`).join(",")}) VALUES (${k.map(() => "?").join(",")})`, ...k.map((x) => r[x])); } } return true; }
  /* lists from the earlier point: missing now → put back; same id but another title / date now (overwritten) → kept as a backup ("rescue:<time>") for 🗄️ Restore */
  rsPut(rows, tag) { let back = 0, kept = 0; const out = [];
    for (const r of rows) { const cur = [...this.sql.exec(`SELECT data FROM att WHERE id = ?`, r.id)][0]; let d = {}; try { d = JSON.parse(r.data); } catch (e) {}
      const info = { date: d.date || "", sheet: d.sheet || d.title || "", slot: ((d.slots || [])[0] || {}).name || "", w: d.w || "" };
      if (!cur) { this.sql.exec(`INSERT INTO att VALUES (?, ?, ?)`, r.id, r.data, r.at); back++; out.push({ ...info, put: 1 }); continue; }
      let c = {}; try { c = JSON.parse(cur.data); } catch (e) {}
      if (cur.data !== r.data && (c.date !== d.date || (((c.slots || [])[0] || {}).name || "") !== info.slot)) { this.sql.exec(`INSERT OR REPLACE INTO attbk VALUES (?, ?, ?, ?)`, tag, r.id, r.data, r.at); kept++; out.push({ ...info, put: 0 }); } }
    return { back, kept, out }; }
  attBkRestore(day, id) { const r = [...this.sql.exec(`SELECT data, at FROM attbk WHERE day = ? AND id = ?`, day, id)][0]; if (!r) return false;
    const cur = [...this.sql.exec(`SELECT 1 FROM att WHERE id = ?`, id)][0]; if (cur) this.sql.exec(`INSERT OR REPLACE INTO attbk SELECT ?, id, data, at FROM att WHERE id = ?`, "del:" + new Date().toISOString(), id);
    this.sql.exec(`INSERT OR REPLACE INTO att VALUES (?, ?, ?)`, id, r.data, Date.now()); return true; }
  /* ---- 📊 shared Ranking plans ---- */
  rpAll() { const o = {}; for (const r of this.sql.exec(`SELECT id, data, v FROM rp`)) { try { o[r.id] = { ...JSON.parse(r.data), _v: r.v }; } catch (e) {} } return o; }
  rpWrite(id, plan, by, v) {
    const now = Date.now(), data = JSON.stringify(plan);
    this.sql.exec(`INSERT OR REPLACE INTO rp VALUES (?, ?, ?, ?)`, id, data, v, now);
    this.sql.exec(`INSERT OR REPLACE INTO rph VALUES (?, ?, ?, ?, ?)`, id, v, now, String(by || "").slice(0, 60), data);
    this.sql.exec(`DELETE FROM rph WHERE id = ? AND v <= ?`, id, v - 1000);   // keep the last 1000 saves of each plan (was 150 — reply ticks used it up fast)
  }
  /* one save = only what that device changed: ticks added / removed, the settings and battle-table fields it touched.
     Done here, inside the Durable Object, so two saves at the same moment are applied one after the other — nothing is overwritten. */
  rpW(id) {   // 🏰 which alliance a plan belongs to: "" = NXS · "f" = nxs · null = no such plan
    const r = [...this.sql.exec(`SELECT data FROM rp WHERE id = ?`, id)][0]; if (!r) return null;
    try { const sw = JSON.parse(r.data).w; return sw === "x" ? "f" : sw === "f" ? "o" : ""; } catch (e) { return ""; }   // stored "x" = nxs (since 2026-11-21); stored "f" = the old nXs, kept but no longer listed ("o")
  }
  rpPatch(id, patch, user, admin, w) {
    const r = [...this.sql.exec(`SELECT data, v FROM rp WHERE id = ?`, id)][0];
    const cur = r ? JSON.parse(r.data) : null, v = r ? r.v + 1 : 1;
    if (cur && cur.editors && !admin && !(cur.owner && cur.owner.id === user.id) && !cur.editors.includes(user.id)) return { error: "ed_no" };
    if (!cur && !patch.full) return { error: "gone" };   // deleted meanwhile: a tick or a rename must not bring it back as an empty plan
    const idv = (x) => typeof x === "number" ? x : String(x);   // member ids are numbers: keep them numbers
    let p;
    if (patch.full) {
      const f = patch.full || {};
      p = { name: "", picked: [], subs: [], wPower: null, wts: null, counts: {}, tb: {}, ...(cur || {}), ...f };
      if (cur && cur.owner && !admin && cur.owner.id !== user.id) { p.owner = cur.owner; if (cur.editors) p.editors = cur.editors; else delete p.editors; }   // only the creator / admins change who may edit
    } else {
      p = JSON.parse(JSON.stringify(cur));
      const ids = new Set(p.picked || []);
      for (const x of patch.add || []) ids.add(idv(x));
      for (const x of patch.del || []) ids.delete(idv(x));
      p.picked = [...ids];
      for (const [k, val] of Object.entries(patch.f || {})) if (["wPower", "wts", "counts", "subs"].includes(k)) p[k] = val;
      if (patch.tb && typeof patch.tb === "object") { p.tb = { ...(p.tb || {}) }; for (const [k, val] of Object.entries(patch.tb)) { if (val === null) delete p.tb[k]; else p.tb[k] = val; } }
      if (patch.name) p.name = String(patch.name).slice(0, 40);
      if (patch.rep && typeof patch.rep === "object") { p.rep = { ...(p.rep || {}) }; for (const [k, val] of Object.entries(patch.rep)) { if (val === "y" || val === "n") p.rep[k] = val; else delete p.rep[k]; } }   // ✅ registration replies, one person at a time
    }
    if (patch.ed && (admin || !p.owner || p.owner.id === user.id)) {
      if (patch.ed.owner) p.owner = patch.ed.owner; else if (!p.owner) p.owner = { id: user.id, name: user.name };
      if (patch.ed.editors) p.editors = patch.ed.editors.map(String).slice(0, 60); else delete p.editors;
    }
    if (w === "f") p.w = "x"; else delete p.w;   // 🏰 the alliance comes from the route (which checked it), never from the page's plan data
    const ids = new Set(p.picked || []); p.subs = (p.subs || []).filter((x) => ids.has(x));
    if (p.rep) for (const k of Object.keys(p.rep)) if (!ids.has(Number(k)) && !ids.has(k)) delete p.rep[k];
    p.by = user.name; p.at = Date.now();
    this.rpWrite(id, p, user.name, v);
    return { plan: { ...p, _v: v } };
  }
  rpSeed(id, plan) {   // the one-time copy from the old GitHub file: never over a plan already saved here
    if ([...this.sql.exec(`SELECT 1 FROM rp WHERE id = ?`, id)].length || [...this.sql.exec(`SELECT 1 FROM rph WHERE id = ?`, id)].length) return false;
    this.rpWrite(id, plan, "import", 1); return true;
  }
  rpDel(id, user) {
    const r = [...this.sql.exec(`SELECT v FROM rp WHERE id = ?`, id)][0]; if (!r) return;
    this.sql.exec(`DELETE FROM rp WHERE id = ?`, id);
    this.sql.exec(`INSERT OR REPLACE INTO rph VALUES (?, ?, ?, ?, ?)`, id, r.v + 1, Date.now(), String(user.name || "").slice(0, 60), "null");   // a deleted plan keeps its history
  }
  /* 🗂️ recovery (admins): every plan that ever had a save, deleted ones too, and each version in short */
  rpIds() {
    const live = new Set([...this.sql.exec(`SELECT id FROM rp`)].map((r) => r.id));
    return [...this.sql.exec(`SELECT id, MAX(v) AS v, MAX(at) AS at, COUNT(*) AS n FROM rph GROUP BY id`)].map((r) => {
      const last = [...this.sql.exec(`SELECT data FROM rph WHERE id = ? AND data != 'null' ORDER BY v DESC LIMIT 1`, r.id)][0];
      let name = ""; try { name = (JSON.parse(last.data) || {}).name || ""; } catch (e) {}
      return { id: r.id, name, v: r.v, at: r.at, n: r.n, deleted: !live.has(r.id) }; });
  }
  rpVers(id) {
    return [...this.sql.exec(`SELECT v, at, by, data FROM rph WHERE id = ? ORDER BY v DESC LIMIT 1000`, id)].map((r) => {
      let p = null; try { p = JSON.parse(r.data); } catch (e) {}
      const tbRows = p && p.tb && Array.isArray(p.tb.groups) ? p.tb.groups.reduce((s, g) => s + ((g && g.rows) || []).length, 0) : 0;
      return { v: r.v, at: r.at, by: r.by, gone: !p, name: p ? p.name || "" : "", picked: p ? (p.picked || []).length : 0, rep: p && p.rep ? Object.keys(p.rep).length : 0, tb: tbRows }; });
  }
  rpRestore(id, v, by) {
    const r = [...this.sql.exec(`SELECT data FROM rph WHERE id = ? AND v = ?`, id, v)][0]; if (!r || r.data === "null") return null;
    const top = [...this.sql.exec(`SELECT MAX(v) AS v FROM rph WHERE id = ?`, id)][0], nv = ((top && top.v) || 0) + 1;
    const p = JSON.parse(r.data); p.by = by; p.at = Date.now();
    this.rpWrite(id, p, `${by} ↩ v${v}`, nv);
    return { ...p, _v: nv };
  }
  rpHist(id, before, n) {
    return [...this.sql.exec(`SELECT v, at, by, data FROM rph WHERE id = ? AND v < ? ORDER BY v DESC LIMIT ?`, id, before || 1e12, n || 30)]
      .map((r) => ({ v: r.v, at: r.at, by: r.by, plan: JSON.parse(r.data) }));
  }
  /* 👤 directed to-dos: the list the officer page sent (kv "directed") → one timer row per chosen officer per push device of theirs (ids "dr-…",
     left alone by a phone's own save). Only differences are written. Returns how many rows, and who has no push device. */
  async directedSave(items) { if (items) this.kvSet("directed", items); return this.directedSync(); }
  async directedSync() {
    const items = this.kvGet("directed") || [], now = Date.now();
    const langs = Object.fromEntries([...this.sql.exec(`SELECT uid, lang FROM bl`)].map((r) => [r.uid, r.lang]));
    const subsOf = {}; for (const r of [...this.sql.exec(`SELECT ep, uid, sub FROM usub`)]) (subsOf[r.uid] = subsOf[r.uid] || []).push(r);
    const want = new Map(), missing = new Set();
    for (const x of items) { if (!(x.at > now)) continue;   // already sent (the alarm deletes sent rows; never re-add them)
      for (const uid of x.uids) { const ds = subsOf[uid] || []; if (!ds.length) { missing.add(uid); continue; }
        const l = langs[uid] || "en", pick = (o) => (o && (o[l] || o.en || o.zh || Object.values(o)[0])) || "";
        for (const d of ds) want.set(d.ep + "|" + x.id, { ep: d.ep, id: x.id, at: x.at, title: "👤 " + pick(x.title), body: pick(x.body), sub: d.sub }); } }
    const have = new Map([...this.sql.exec(`SELECT ep, id, at, title, body, sub FROM t WHERE id LIKE 'dr-%'`)].map((r) => [r.ep + "|" + r.id, r]));
    let changed = false;
    for (const [k, w] of want) { const r = have.get(k); if (r && r.at === w.at && r.title === w.title && r.body === w.body && r.sub === w.sub) continue;
      this.sql.exec(`INSERT OR REPLACE INTO t VALUES (?, ?, ?, ?, ?, ?)`, w.ep, w.id, w.at, w.title, w.body, w.sub); changed = true; }
    for (const [k, r] of have) if (!want.has(k)) { this.sql.exec(`DELETE FROM t WHERE ep = ? AND id = ?`, r.ep, r.id); changed = true; }
    if (changed) await this.schedule();
    return { n: want.size, missing: [...missing] };
  }
  async saveFor(uid, sub, timers, retext) {
    const cur = [...this.sql.exec(`SELECT uid, sub FROM usub WHERE ep = ?`, sub.endpoint)][0];
    if (!cur || cur.uid !== uid || cur.sub !== JSON.stringify(sub)) this.sql.exec(`INSERT OR REPLACE INTO usub VALUES (?, ?, ?)`, sub.endpoint, uid, JSON.stringify(sub));
    const subs = [...this.sql.exec(`SELECT sub FROM usub WHERE uid = ?`, uid)].map((r) => JSON.parse(r.sub));
    for (const x of subs) await this.save(x, timers, retext);
    if (!cur) { try { await this.directedSync(); } catch (e) {} }   // 👤 a new push device: give it this person's directed to-dos too
    return subs.length;
  }
  async forget(ep) { this.sql.exec(`DELETE FROM usub WHERE ep = ?`, ep); }
  /* merge this device's ⏰ data with what's saved for the person (newest edit wins; deletions are remembered) */
  async syncMerge(uid, inc) {
    const row = [...this.sql.exec(`SELECT data FROM sync WHERE uid = ?`, uid)][0];
    let cur = {}; try { cur = row ? JSON.parse(row.data) : {}; } catch (e) { cur = {}; }
    const now = Date.now(), del = {};
    for (const src of [cur.del || {}, inc.del || {}]) for (const [id, t] of Object.entries(src)) if (now - t < 30 * 864e5) del[id] = Math.max(del[id] || 0, +t || 0);
    const byId = {};
    for (const x of [...(cur.timers || []), ...(inc.timers || [])]) {
      if (!x || !x.id || del[x.id] >= (x.mt || 0) || !(x.at > now - 2 * 3600000)) continue;
      if (!byId[x.id] || (x.mt || 0) > (byId[x.id].mt || 0)) byId[x.id] = x;
    }
    const pick = (k) => ((inc[k + "At"] || 0) > (cur[k + "At"] || 0) ? [inc[k], inc[k + "At"]] : [cur[k], cur[k + "At"] || 0]);
    const [alerts, alertsAt] = pick("alerts"), [presets, presetsAt] = pick("presets");
    // ✅ ticked lists from the site (daily checklist, KvK checklist, buff-stack steps): { key: { v, at } }, newest wins per key; 40 days kept
    const ls = {};
    for (const src of [cur.ls || {}, inc.ls || {}]) for (const [k, x] of Object.entries(src)) {
      // synced page data (keep in step with js/timers.js and js/sync-lite.js); calculators can be bigger than a checklist
      if (!/^(nxs-daily-v1|nxs-stack-done|ks-kvk-check-[\w-]{1,40}|nxs-bt-v2|kvk-calc-v5|nxs-roster-v2|nxs-table-v1|nxs-events-v1|nxs-board-seen|nxs-watch-v1|nxs-scout-v1)$/.test(k) || !x || typeof x.v !== "string" || x.v.length > 30000 || !(now - x.at < 120 * 864e5)) continue;
      if (!ls[k] || x.at > ls[k].at) ls[k] = { v: x.v, at: +x.at };
    }
    const out = { timers: Object.values(byId).sort((a, b) => a.at - b.at).slice(0, 200), del, alerts: alerts || {}, alertsAt, presets: presets || {}, presetsAt, ls };
    const txt = JSON.stringify(out);
    if (txt.length > 200000) throw new Error("too_big");
    if (!row || row.data !== txt) this.sql.exec(`INSERT OR REPLACE INTO sync VALUES (?, ?, ?)`, uid, txt, now);   // unchanged → no write
    return out;
  }
  /* only the differences are written: the free plan allows 100k written rows a day, and a phone's list
     (3 weeks of event alerts) is hundreds of rows — rewriting it all on every visit used the allowance up */
  /* retext: the phone says the wording changed on purpose (an edit). Without it, rows whose time is the same
     are left alone even if the text differs — a language switch alone must not cost any row writes. */
  async save(sub, timers, retext) {
    const ep = sub.endpoint, s = JSON.stringify(sub);
    const have = new Map([...this.sql.exec(`SELECT id, at, title, body, sub FROM t WHERE ep = ?`, ep)].map((r) => [r.id, r]));
    const keep = new Set();
    let changed = false;
    for (const x of timers) {
      keep.add(x.id);
      const r = have.get(x.id);
      if (r && r.at === x.at && r.sub === s && (!retext || (r.title === x.title && r.body === x.body))) continue;
      this.sql.exec(`INSERT OR REPLACE INTO t VALUES (?, ?, ?, ?, ?, ?)`, ep, x.id, x.at, x.title, x.body, s); changed = true;
    }
    for (const id of have.keys()) if (!keep.has(id) && !id.startsWith("dr-")) { this.sql.exec(`DELETE FROM t WHERE ep = ? AND id = ?`, ep, id); changed = true; }   // 👤 dr- rows belong to directedSync
    if (changed) await this.schedule();
  }
  async schedule() {
    const next = [...this.sql.exec(`SELECT MIN(at) AS at FROM t`)][0];
    if (next && next.at != null) await this.ctx.storage.setAlarm(Math.max(Date.now() + 500, next.at));
    else await this.ctx.storage.deleteAlarm();
  }
  async alarm() {
    try { if (this.env.LIMITS && await this.env.LIMITS.get("rescue-lock")) { await this.ctx.storage.setAlarm(Date.now() + 120000); return; } } catch (e) {}   // 🛟 never send reminders while the storage is rolled back for attRescue
    this.alarmRuns = (this.alarmRuns || 0) + 1;
    const due = [...this.sql.exec(`SELECT * FROM t WHERE at <= ? ORDER BY at LIMIT 200`, Date.now() + 2000)];
    // alarms can fire a moment early: with nothing due, wait for the real time (never a tight 500 ms loop — every setAlarm is a write)
    if (!due.length) { const nx = [...this.sql.exec(`SELECT MIN(at) AS at FROM t`)][0]; if (nx && nx.at != null) { await this.ctx.storage.setAlarm(Math.max(Date.now() + 10000, nx.at)); return; } }
    const gone = new Set();
    for (const r of due) {
      this.sql.exec(`DELETE FROM t WHERE ep = ? AND id = ?`, r.ep, r.id);
      if (gone.has(r.ep)) continue;
      try {
        const st = await sendPush(JSON.parse(r.sub), { title: r.title, body: r.body, tag: r.id }, this.env);
        if (st === 404 || st === 410) gone.add(r.ep);
      } catch (e) { /* one bad phone shouldn't stop the others */ }
    }
    for (const ep of gone) { this.sql.exec(`DELETE FROM t WHERE ep = ?`, ep); this.sql.exec(`DELETE FROM usub WHERE ep = ?`, ep); }
    await this.schedule();
  }
}

/* ================= 💬 Officer board =================
   Topics and replies for planning together. Only people logged in with Discord (DISCORD_ACCESS) can read or write.
   Every message is translated into the R4/R5 languages (BOARD_LANGS) with the game's own terms from data/terms.js;
   the original is always kept. Stored in the PushTimers Durable Object (tables bt / bp). */
const BOARD_LANGS = ["zh", "en", "pt", "ar", "ko"];
/* "Translate for everyone" makes only these (Sherry 2026-12-03: no need for Portuguese and Arabic right now, five every time is too much).
   A reader in another board language still gets 🌐 Translate to … under the post, which makes that one language when asked. */
const BOARD_AUTO = ["zh", "en", "ko"];
const TERM_COL = { en: 0, zh: 1, ko: 2, de: 3, fr: 4, pt: 5, tr: 6, id: 7, ru: 8, th: 9, ar: 10, es: 11 };
let termRows = { rows: null, at: 0 };
async function getTermRows() {
  if (termRows.rows && Date.now() - termRows.at < CACHE_MS) return termRows.rows;
  const s = await (await fetch(SITE_BASE + "data/terms.js", { cf: { cacheTtl: 300 } })).text();
  const a = s.indexOf("const TERMS = ") + 14, b = s.indexOf("\n];", a) + 2;
  const cats = JSON.parse(s.slice(a, b).replace(/,(\s*[\]}])/g, "$1"));
  termRows = { rows: cats.flatMap((c) => c.rows), at: Date.now() };
  return termRows.rows;
}
/* only the terms that actually appear in the message (in any language) → a small table for the translator */
function termTable(rows, text) {
  const low = text.toLowerCase(), out = [];
  const clean = (v) => String(v || "").replace(/\s*\(.*?\)\s*/g, " ").replace(/\{\w+\}/g, "").trim();   // "{n}號要塞" → "號要塞"
  for (const r of rows) {
    const hit = Object.values(TERM_COL).some((i) => { const v = clean(r[i]); return v && v !== "—" && v.length >= (/[　-鿿가-힯]/.test(v) ? 2 : 4) && low.includes(v.toLowerCase()); });
    if (hit) out.push(BOARD_LANGS.map((l) => { const v = r[TERM_COL[l]]; return `${l}: ${v && v !== "—" ? v : "(none)"}`; }).join(" | "));
    if (out.length >= 120) break;
  }
  return out.join("\n");
}
/* → { ok, title?: {orig, src, zh, en, pt}, text: {orig, src, zh, en, pt} } ; on failure only the original is kept (ok: false) */
async function boardTranslate(env, title, text) {
  const plain = { ok: false, text: { orig: text }, ...(title ? { title: { orig: title } } : {}) };
  if (!env.GEMINI_API_KEY) return plain;
  let terms = ""; try { terms = termTable(await getTermRows(), (title || "") + "\n" + text); } catch (e) {}
  const langList = BOARD_AUTO.map((l) => `"${l}" = ${LANG_NAMES[l]}`).join(", ");
  const system = [
    "You are the translator for the officers (R4/R5) of the NXS alliance in the mobile game Kingshot. They write in different languages; each officer reads the board in their own.",
    `Languages: ${langList}.`,
    "Rules: keep the meaning, tone, line breaks, lists, emojis, numbers, coordinates (X:123 Y:456), times and dates exactly; times are UTC — never convert them.",
    "Never translate member names, alliance tags like [NXS], @mentions or links. Picture markers like [[img1]] stay exactly as written, in the same place.",
    "Game terms: when a game term from the TERM TABLE appears, use exactly the name given for the target language; never invent your own translation of a game term; if the table says (none), keep the term as written.",
    "Chinese = Traditional Chinese as used in Taiwan (繁體中文), never Simplified. Portuguese = Brazilian Portuguese. Arabic = Modern Standard Arabic (keep numbers as 0-9). Korean = natural Korean as used in the game.",
    terms ? "\n===== TERM TABLE (official in-game names) =====\n" + terms : "",
  ].join("\n");
  // the task itself goes in the user turn (small models follow it better there than in the system text)
  const ask = (label, body) => [
    `Translate this ${label} into ALL of these languages: ${langList}. Every field must be written in that field's language —`,
    `${BOARD_AUTO.map((l) => `"${l}" must be ${LANG_NAMES[l]} text`).join(", ")}. Only the language the ${label} is already written in keeps the original wording.`,
    `Reply with JSON only, exactly this shape: {"src": "<ISO code of the language the ${label} is written in>", ${BOARD_AUTO.map((l) => `"${l}": "..."`).join(", ")}}`,
    "", label.toUpperCase() + ":", body,
  ].join("\n");
  const schema = { type: "object", properties: { src: { type: "string" }, ...Object.fromEntries(BOARD_AUTO.map((l) => [l, { type: "string" }])) }, required: ["src", ...BOARD_AUTO] };   // every language listed (ar and ko were missing here until 2026-12-02 → the request was refused, and the plain retry often came back without them)
  const cjk = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g;
  const errs = [];
  // one call per piece (title, text); a result is accepted only if the other languages really differ from the original
  const one = async (label, body) => {
   for (let round = 0; round < 2; round++) {
    if (round) { if (!errs.length || !errs.every((e) => /HTTP (429|500|502|503|504)|UNAVAILABLE|overloaded|high demand|timeout/i.test(e))) break; await new Promise((r) => setTimeout(r, 2500)); }   // all just busy → wait a moment, try once more
    for (const m of MODELS) {
      let r = await gemini(env, m, system, [{ role: "user", parts: [{ text: ask(label, body) }] }], { responseMimeType: "application/json", responseSchema: schema, temperature: 0.2, maxOutputTokens: 32768 });   // a long post × 5 languages needs far more than the default 4096
      if (r.error && /HTTP 400/.test(r.error)) r = await gemini(env, m, system, [{ role: "user", parts: [{ text: ask(label, body) }] }], { temperature: 0.2, maxOutputTokens: 32768 });
      if (r.error) { errs.push(m + ": " + r.error); continue; }
      let j;
      try { const raw = r.answer.replace(/^```(?:json)?\s*|\s*```$/g, ""); j = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)); }
      catch (e) { errs.push(m + ": bad JSON (" + String(r.answer).slice(0, 60) + ")"); continue; }
      const src = String(j.src || "").toLowerCase().slice(0, 5), x = { orig: body, src };
      for (const l of BOARD_AUTO) if (typeof j[l] === "string" && j[l].trim()) x[l] = j[l].trim();
      // sanity: the non-source languages must not just repeat the original, and en/pt must not be CJK text
      const others = BOARD_AUTO.filter((l) => l !== src);
      const mostlyCjk = (t) => (t.match(cjk) || []).length * 2 > t.replace(/[\s\d\p{P}]/gu, "").length;   // more than half of the letters
      const share = (t, re) => (t.match(re) || []).length / Math.max(1, t.replace(/[\s\d\p{P}\p{S}]/gu, "").length);
      const arab = /[\u0600-\u06ff]/g, hangul = /[\uac00-\ud7af\u1100-\u11ff]/g, han = /[\u3400-\u9fff]/g;
      // en/pt must be mostly Latin letters, zh mostly Chinese, ar mostly Arabic — otherwise the model just copied the original
      const lazy = others.filter((l) => !x[l] || x[l] === body || (l === "en" || l === "pt" ? mostlyCjk(x[l]) || share(x[l], arab) > 0.5 : l === "ar" ? share(x[l], arab) < 0.3 : l === "ko" ? share(x[l], hangul) < 0.3 : share(x[l], han) < 0.3));
      // a post that is only names, times and a word or two (a shift table) has nothing to translate: the same text back is right
      const thin = body.replace(/@\S+/g, "").replace(/[\s\d\p{P}\p{S}]/gu, "").length < 25;
      if (lazy.length && others.length && !thin) { errs.push(m + ": returned the original for " + lazy.join(",")); continue; }
      return x;
    }
   }
    return null;
  };
  /* a long message: one language per call, all at once. One call for five languages took longer than the Worker may keep
     working after it has answered, so the post stayed on "translating" for ever (found 2026-12-02 with the roles post). */
  const each = async (body) => {
    const by = boardSrc(body, ""), latin = by === "en";   // from the letters; Latin text can be English or Portuguese
    const todo = BOARD_AUTO.filter((l) => latin || l !== by);
    const got = await Promise.all(todo.map((l) => boardTranslate1(env, "message", body, l, latin ? l !== "en" : true)));
    const share = (t, re) => (t.match(re) || []).length / Math.max(1, t.replace(/[\s\d\p{P}\p{S}]/gu, "").length);
    const wrong = { zh: (t) => share(t, /[\u3400-\u9fff]/g) < 0.08, ar: (t) => share(t, /[\u0600-\u06ff]/g) < 0.08, ko: (t) => share(t, /[\uac00-\ud7af\u1100-\u11ff]/g) < 0.08 };
    const x = { orig: body }, same = [];
    todo.forEach((l, i) => { const g = got[i];
      if (!g.ok) return errs.push(l + ": " + (g.err || ""));
      if (g.text.trim() === body.trim()) return latin && l === "en" ? same.push(l) : errs.push(l + ": returned the original");
      if (wrong[l] && l !== by && wrong[l](g.text)) return errs.push(l + ": not in that language");   // (a post full of names has few letters of its own → a low bar)
      x[l] = g.text; });
    if (!latin) { x.src = by; x[by] = body; }   // Latin text: English or Portuguese — the post keeps the language it was given when it was written
    return BOARD_AUTO.some((l) => x[l] && x[l] !== body) ? x : null;   // a language that did not come is left out, so its readers get the 🌐 button
  };
  const tx = text.length > 500 ? await each(text) : await one("message", text);
  if (!tx) { plain.text.err = errs.map((e) => e.slice(0, 120)).join(" | ").slice(0, 700); return plain; }   // kept with the message so the page can show why
  const out = { ok: true, text: tx };
  if (title) out.title = (await one("title", title)) || { orig: title, src: tx.src };
  return out;
}
/* 🌐 one language only (a reader pressed "Translate" on a post that was sent without translations) → { ok, text } or { ok: false, err } */
async function boardTranslate1(env, label, body, to, force) {
  if (!env.GEMINI_API_KEY) return { ok: false, err: "no key" };
  let terms = ""; try { terms = termTable(await getTermRows(), body); } catch (e) {}
  const system = [
    "You are the translator for the officers (R4/R5) of the NXS alliance in the mobile game Kingshot.",
    "Rules: keep the meaning, tone, line breaks, lists, emojis, numbers, coordinates (X:123 Y:456), times and dates exactly; times are UTC — never convert them.",
    "Never translate member names, alliance tags like [NXS], @mentions or links. Picture markers like [[img1]] stay exactly as written, in the same place.",
    "Game terms: when a game term from the TERM TABLE appears, use exactly the name given for the target language; never invent your own translation of a game term; if the table says (none), keep the term as written.",
    "Chinese = Traditional Chinese as used in Taiwan (繁體中文), never Simplified. Portuguese = Brazilian Portuguese. Arabic = Modern Standard Arabic (keep numbers as 0-9). Korean = natural Korean as used in the game.",
    terms ? "\n===== TERM TABLE (official in-game names) =====\n" + terms : "",
  ].join("\n");
  const ask = `Translate this ${label} into ${LANG_NAMES[to]}. ${force ? `It is NOT written in ${LANG_NAMES[to]}: every sentence and every game term must come out in ${LANG_NAMES[to]} (member names and @mentions stay as they are).` : `If it is already written in ${LANG_NAMES[to]}, return it unchanged.`} Reply with JSON only: {"text": "..."}\n\n${label.toUpperCase()}:\n${body}`;
  const schema = { type: "object", properties: { text: { type: "string" } }, required: ["text"] };
  const errs = [];
  for (let round = 0; round < 2; round++) {
    if (round) { if (!errs.length || !errs.every((e) => /HTTP (429|500|502|503|504)|UNAVAILABLE|overloaded|high demand|timeout/i.test(e))) break; await new Promise((r) => setTimeout(r, 2500)); }
    for (const m of MODELS) {
      let r = await gemini(env, m, system, [{ role: "user", parts: [{ text: ask }] }], { responseMimeType: "application/json", responseSchema: schema, temperature: 0.2, maxOutputTokens: 16384 });
      if (r.error && /HTTP 400/.test(r.error)) r = await gemini(env, m, system, [{ role: "user", parts: [{ text: ask }] }], { temperature: 0.2, maxOutputTokens: 16384 });
      if (r.error) { errs.push(m + ": " + r.error); continue; }
      try { const raw = r.answer.replace(/^```(?:json)?\s*|\s*```$/g, ""); const j = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)); if (typeof j.text === "string" && j.text.trim()) return { ok: true, text: j.text.trim() }; errs.push(m + ": empty"); }
      catch (e) { errs.push(m + ": bad JSON"); }
    }
  }
  return { ok: false, err: errs.map((e) => e.slice(0, 120)).join(" | ").slice(0, 500) };
}
/* 🔒 LINK-ONLY ANNOUNCEMENTS (Sherry 2026-11-19: "strategy that only opens with a special link; officers write it the same way; without the
   link nobody sees it; delete it and the link is dead" — and "no login: it only has to keep honest people out").
   The text never goes into the public repo: it lives in the DO ("sec-<id>" + the list "secrets"). The link is #s/<id>, id = 128 random bits,
   so the link IS the permission: anyone holding it can read (in any language), nobody else can find it. Deleted or expired → gone.
   Translation is done here (same term table as the board), one language per call, driven by the officer's page — the Worker cannot keep
   working for minutes after it has answered. Pictures / battle tables are allowed since 2026-11-28 (Sherry: the point is only keeping people out for a
   short time): the officer page uploads them to the repo like any announcement's (public files, just not listed); only the text lives here. */
const SEC_LANGS = Object.keys(LANG_NAMES), SEC_ID = /^[A-Za-z0-9_-]{20,40}$/;
const secLive = (x) => x && (!x.exp || Date.parse(x.exp) > Date.now());
async function secretTr(env, title, text, to) {
  if (!env.GEMINI_API_KEY) return { ok: false, err: "no key" };
  let terms = ""; try { terms = termTable(await getTermRows(), title + "\n" + text); } catch (e) {}
  const system = [
    "You are the translator for the NXS alliance in the mobile game Kingshot. You translate an announcement written by an officer for the members.",
    "Rules: keep the meaning, tone, line breaks, lists, emojis, numbers, coordinates (X:123 Y:456), times and dates exactly; times are UTC — never convert them.",
    "Keep every formatting mark exactly as written and in the same place: **bold**, lines starting with #, -, >, markers in [[double brackets]] and {curly braces}, and links.",
    "Never translate member names, alliance tags like [NXS], @mentions or links.",
    "Game terms: when a game term from the TERM TABLE appears, use exactly the name given for the target language; never invent your own translation of a game term; if the table says (none), keep the term as written.",
    "Chinese = Traditional Chinese as used in Taiwan (繁體中文), never Simplified. Portuguese = Brazilian Portuguese. Arabic = Modern Standard Arabic (keep numbers as 0-9). Korean = natural Korean as used in the game.",
    terms ? "\n===== TERM TABLE (official in-game names) =====\n" + terms : "",
  ].join("\n");
  const ask = `Translate this announcement (its title and its text) into ${LANG_NAMES[to]}. If it is already written in ${LANG_NAMES[to]}, return it unchanged. Reply with JSON only: {"title": "...", "text": "..."}\n\nTITLE:\n${title}\n\nTEXT:\n${text}`;
  const schema = { type: "object", properties: { title: { type: "string" }, text: { type: "string" } }, required: ["title", "text"] };
  const errs = [];
  for (let round = 0; round < 2; round++) {
    if (round) { if (!errs.length || !errs.every((e) => /HTTP (429|500|502|503|504)|UNAVAILABLE|overloaded|high demand|timeout/i.test(e))) break; await new Promise((r) => setTimeout(r, 2500)); }
    for (const m of MODELS) {
      let r = await gemini(env, m, system, [{ role: "user", parts: [{ text: ask }] }], { responseMimeType: "application/json", responseSchema: schema, temperature: 0.2, maxOutputTokens: 16384 });
      if (r.error && /HTTP 400/.test(r.error)) r = await gemini(env, m, system, [{ role: "user", parts: [{ text: ask }] }], { temperature: 0.2, maxOutputTokens: 16384 });
      if (r.error) { errs.push(m + ": " + r.error); continue; }
      try { const raw = r.answer.replace(/^```(?:json)?\s*|\s*```$/g, ""); const j = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
        if (typeof j.text === "string" && j.text.trim() && typeof j.title === "string" && j.title.trim()) return { ok: true, title: j.title.trim(), text: j.text.trim() }; errs.push(m + ": empty"); }
      catch (e) { errs.push(m + ": bad JSON"); }
    }
  }
  return { ok: false, err: errs.map((e) => e.slice(0, 120)).join(" | ").slice(0, 500) };
}
const secRow = (x) => ({ id: x.id, title: x.title[x.lang] || "", author: x.author, at: x.at, exp: x.exp || "", lang: x.lang, langs: Object.keys(x.content), ev: x.ev || "", lg: x.lg || 0 });
async function secretList(stub) {   // the list officers see; expired ones are removed here (and on a read)
  const ids = (await stub.kvGet("secrets")) || [], out = [], keep = [];
  for (const id of ids) { const x = await stub.kvGet("sec-" + id); if (!x) continue; if (!secLive(x)) { await stub.kvSet("sec-" + id, null); continue; } keep.push(id); out.push(secRow(x)); }
  if (keep.length !== ids.length) await stub.kvSet("secrets", keep);
  return out.sort((a, b) => b.at - a.at);
}
async function secretRoute(env, stub, user, body, token, mayPost, role) {
  const op = String(body.op || "list");
  if (op === "feed") {   // 🔒 every live link-only announcement for anyone in the 👥 table (Sherry 2026-11-28: the link AND officers can see them) — shown on the site's board
    if (!role) return json({ error: "no_access", token }, 403);
    const out = [];
    for (const r of await secretList(stub)) { const x = await stub.kvGet("sec-" + r.id); if (secLive(x)) out.push({ id: x.id, author: x.author, createdAt: new Date(x.at).toISOString(), expiresAt: x.exp || "", style: x.style || "", title: x.title, content: x.content }); }
    return json({ ok: true, token, list: out });
  }
  if (!mayPost) return json({ error: "view_only", token }, 403);   // only officers who may post announcements ever see the list (the list holds the links)
  if (op === "list") return json({ ok: true, token, list: await secretList(stub) });
  if (op === "save") {
    const title = String(body.title || "").trim().slice(0, 200), text = String(body.text || "").trim().slice(0, 12000), author = String(body.author || user.name || "").trim().slice(0, 60);
    const lang = LANG_NAMES[body.lang] ? body.lang : "en", style = /^[a-z.-]{0,40}$/.test(String(body.style || "")) ? String(body.style || "") : "";
    let exp = body.exp && !isNaN(Date.parse(body.exp)) && Date.parse(body.exp) > Date.now() ? new Date(body.exp).toISOString() : "";
    /* ⚔️ a battle announcement (Sherry 2026-12-17): ev = "ss" (Swordland Showdown) or "tac" (Tri-Alliance Clash), lg = the Legion (0 = every Legion).
       It is open to everyone on the site (/secret/live) from now until it expires, so it always has an end: the page sends the event's end, else 7 days. */
    const ev = ["ss", "tac"].includes(body.ev) ? body.ev : "", lg = ev && /^[1-9]$/.test(String(body.lg || "")) ? +body.lg : 0;
    if (ev && !exp) exp = new Date(Date.now() + 7 * 864e5).toISOString();
    if (!title || !text) return json({ error: "empty", token }, 400);
    const ids = (await stub.kvGet("secrets")) || [];
    if (ids.length >= 40) return json({ error: "too_many", token }, 400);
    const raw = crypto.getRandomValues(new Uint8Array(16)), id = btoa(String.fromCharCode(...raw)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const x = { id, at: Date.now(), exp, author, by: user.id, lang, style, title: { [lang]: title }, content: { [lang]: text }, ...(ev ? { ev, lg } : {}) };
    await stub.kvSet("sec-" + id, x); await stub.kvSet("secrets", [...ids, id]);
    return json({ ok: true, token, item: secRow(x), langs: SEC_LANGS });
  }
  /* ⚔️🔱 a battle table's own lines (notes, Stay-behind text, Tanks text, extra reminders) for a new announcement (Sherry 2026-12-13): the fixed words
     come from data/battle-terms.js; these lines are translated here once, one language per call, and stored in the table file as tx before upload. Before the id check: it has no announcement id (2026-12-13: it was after it, so every call got "bad id" and nothing was translated) */
  if (op === "txlines") {
    const to = String(body.to || ""); if (!LANG_NAMES[to] || to === "en") return json({ error: "bad lang", token }, 400);
    const lines = (Array.isArray(body.lines) ? body.lines : []).slice(0, 80).map((l) => String(l || "").slice(0, 2000));
    if (!lines.length) return json({ ok: true, token, lines: [] });
    const r = await secretTr(env, "Battle plan lines", lines.map((l, i) => `${i + 1}. ${l}`).join("\n"), to);
    if (!r.ok) return json({ error: "translate", detail: [r.err || ""], token }, 502);
    const out = new Array(lines.length).fill(""); String(r.text).split(/\n/).forEach((t) => { const m = t.match(/^\s*(\d+)\.\s?(.*)$/); if (m && +m[1] >= 1 && +m[1] <= lines.length && !out[+m[1] - 1]) out[+m[1] - 1] = m[2].trim(); });
    return json({ ok: true, token, lines: out });
  }
  const id = String(body.id || ""); if (!SEC_ID.test(id)) return json({ error: "bad id", token }, 400);
  if (op === "del") {
    await stub.kvSet("sec-" + id, null); await stub.kvSet("secrets", ((await stub.kvGet("secrets")) || []).filter((v) => v !== id));
    return json({ ok: true, token, list: await secretList(stub) });
  }
  /* 🗺️ only the map of a battle announcement changes (Sherry 2026-12-26: "要怎麼單純只更新地圖… 只有地圖更改"): the picture right under the battle table
     is swapped for the new one in every language. The text, the table, the id and its link stay, and nothing is translated again. */
  if (op === "swapmap") {
    const to = String(body.to || ""); if (!/^figures\/[\w/-]+(?:\.[\w-]+)*\.(?:jpg|png|webp)$/.test(to)) return json({ error: "bad map", token }, 400);
    const x = await stub.kvGet("sec-" + id); if (!secLive(x)) return json({ error: "gone", token }, 404);
    const re = /(\[\[table:[\w./-]+\.json\]\]\s*\[\[img:)[\w./-]+(\]\])/;
    if (!re.test(String(x.content[x.lang] || ""))) return json({ error: "no_map", token }, 400);
    let n = 0; for (const l of Object.keys(x.content)) if (re.test(x.content[l])) { x.content[l] = x.content[l].replace(re, (m, a, b) => a + to + b); n++; }
    await stub.kvSet("sec-" + id, x);
    return json({ ok: true, token, n, item: secRow(x) });
  }
  /* 📋 the battle table of a published announcement is replaced (Sherry 2026-12-26: "讓以後要更新更方便" — a republish made a second announcement and the old one
     had to be deleted by hand): the table picture and the table data right after it are swapped for the new ones in every language. The id, its link, the
     title, the other text and the map stay, and the announcement itself is not translated again (the new table file brings its own translated lines). */
  if (op === "swaptable") {
    const img = String(body.img || ""), tab = String(body.table || "");
    if (!/^figures\/[\w/-]+(?:\.[\w-]+)*\.(?:jpg|png|webp)$/.test(img) || !/^data\/ann\/[\w-]+\.json$/.test(tab)) return json({ error: "bad table", token }, 400);
    const x = await stub.kvGet("sec-" + id); if (!secLive(x)) return json({ error: "gone", token }, 404);
    const re = /(\[\[img:)[\w./-]+(\]\]\s*\[\[table:)[\w./-]+\.json(\]\])/;
    if (!re.test(String(x.content[x.lang] || ""))) return json({ error: "no_table", token }, 400);
    let n = 0; for (const l of Object.keys(x.content)) if (re.test(x.content[l])) { x.content[l] = x.content[l].replace(re, (m, p, q, r) => p + img + q + tab + r); n++; }
    await stub.kvSet("sec-" + id, x);
    return json({ ok: true, token, n, item: secRow(x) });
  }
  if (op === "tr") {   // one language per call (the page asks for each in turn and shows the progress)
    const to = String(body.to || ""); if (!LANG_NAMES[to]) return json({ error: "bad lang", token }, 400);
    let x = await stub.kvGet("sec-" + id); if (!secLive(x)) return json({ error: "gone", token }, 404);
    if (x.content[to]) return json({ ok: true, token, item: secRow(x) });
    const r = await secretTr(env, x.title[x.lang], x.content[x.lang], to);
    if (!r.ok) return json({ error: "translate", detail: [r.err || ""], token }, 502);
    x = await stub.kvGet("sec-" + id); if (!secLive(x)) return json({ error: "gone", token }, 404);   // read again: other languages were written meanwhile
    x.title[to] = r.title.slice(0, 300); x.content[to] = r.text.slice(0, 20000); await stub.kvSet("sec-" + id, x);
    return json({ ok: true, token, item: secRow(x) });
  }
  return json({ error: "bad op", token }, 400);
}
/* ⚔️ BATTLE ANNOUNCEMENTS (Sherry 2026-12-17: passing the link on one by one was the hard part — the game's group mail puts "(group info)" in
   front of what members copy; "no lock: too much trouble"). A link-only announcement saved with ev is open to everyone who opens the site, without
   a link, from its publication until it expires (the end of the event); then it is gone like any other. The site asks each visitor once
   whether they are in that Legion and takes them to it. Everything else (storage, translation, deleting) is the link-only announcement's. */
/* 🐦 COLUMN SUBMISSIONS (2026-12-17, Sherry: "可以有投稿框"): anyone on the site can send Sparrow a paper from the column box.
   Stored as one list ("col-sub", newest last, at most 100); only Sparrow reads and deletes it (🗂️ My workspace, ops get / colsubdel).
   No login, so: at most 3 per 10 minutes from one address (the address itself is never stored), 600 characters, name optional. */
const colHits = new Map();
async function colSubRoute(req, env, b) {
  if (!env.TIMERS) return json({ error: "off" }, 503);
  const ip = req.headers.get("CF-Connecting-IP") || "?", now = Date.now(), rec = (colHits.get(ip) || []).filter((x) => now - x < 600000);
  if (rec.length >= 3) return json({ error: "slow_down" }, 429);
  const text = String((b && b.text) || "").replace(/\r/g, "").trim().slice(0, 600), name = String((b && b.name) || "").replace(/\s+/g, " ").trim().slice(0, 40), lang = /^[a-z]{2}$/.test(String(b && b.lang)) ? String(b.lang) : "";
  if (text.length < 3) return json({ error: "empty" }, 400);
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), list = (await stub.kvGet("col-sub")) || [];
  if (list.length >= 100) return json({ error: "full" }, 429);
  rec.push(now); colHits.set(ip, rec);
  list.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 6), at: now, text, name, lang });
  await stub.kvSet("col-sub", list);
  return json({ ok: true });
}
async function secretLive(env) {
  if (!env.TIMERS) return json({ ok: true, list: [] });
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), out = [];
  for (const id of (await stub.kvGet("secrets")) || []) {
    const x = await stub.kvGet("sec-" + id); if (!x || !x.ev || !secLive(x)) continue;
    out.push({ id: x.id, ev: x.ev, lg: x.lg || 0, a: { author: x.author, createdAt: new Date(x.at).toISOString(), expiresAt: x.exp || "", style: x.style || "", title: x.title, content: x.content } });
  }
  return json({ ok: true, list: out.sort((a, b) => a.lg - b.lg) });
}
async function secretGet(env, body) {
  const id = String((body && body.id) || "");
  if (!SEC_ID.test(id) || !env.TIMERS) return json({ error: "gone" }, 404);
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), x = await stub.kvGet("sec-" + id);
  if (!x) return json({ error: "gone" }, 404);
  if (!secLive(x)) { await stub.kvSet("sec-" + id, null); return json({ error: "gone" }, 404); }
  return json({ ok: true, a: { author: x.author, createdAt: new Date(x.at).toISOString(), expiresAt: x.exp || "", style: x.style || "", title: x.title, content: x.content } });
}
/* the language a message is written in, from its letters (a post sent without translation has no AI-detected source);
   Latin text → the writer's page language if that is en / pt, else en */
function boardSrc(text, pageLang) {
  const t = String(text || ""), n = Math.max(1, t.replace(/[\s\d\p{P}\p{S}]/gu, "").length), share = (re) => (t.match(re) || []).length / n;
  if (share(/[\uac00-\ud7af\u1100-\u11ff]/g) > 0.3) return "ko";
  if (share(/[\u0600-\u06ff]/g) > 0.3) return "ar";
  if (share(/[\u3400-\u9fff]/g) > 0.3) return "zh";
  return pageLang === "pt" ? "pt" : "en";
}
/* 🌐 a post sent with "Translate for everyone": saved at once, translated into all languages in the background (the page picks it up on its next look) */
const boardChkList = (raw) => { try { const L = JSON.parse(raw || "[]"); return Array.isArray(L) ? L.filter((c) => c && c.id && c.t) : []; } catch (e) { return []; } };
const boardCk = (raw) => { const L = boardChkList(raw).filter((c) => !c.x); return L.length ? [L.filter((c) => c.d).length, L.length] : null; };   // ☑️ [ticked, all] for the list
function boardTxLater(env, ctx, stub, pid, title, text) {
  const job = (async () => {
    const tr = await boardTranslate(env, title, text);
    if (tr.ok) await stub.boardRetx(pid, tr.text, title ? tr.title : null);
    else await stub.boardRetx(pid, { orig: text, err: tr.text.err, rt: Date.now() }, null);
    await boardTouch(env);
  })().catch(() => {});
  if (ctx && ctx.waitUntil) ctx.waitUntil(job);
}
/* 🔁 posts whose translation failed (e.g. the AI was busy): translated again in the background when someone opens the thread;
   the page picks the result up on its next poll. Each post is tried at most every 5 minutes (txt.rt = last try). */
function retryTx(env, ctx, stub, t) {
  const now = Date.now(), todo = t.posts.filter((p) => p.txt && (p.txt.err || (p.txt.pend && now - (p.txt.pt || 0) > 300000)) && !(now - (p.txt.rt || 0) < 300000)).slice(0, 2);
  if (!todo.length || !ctx || !ctx.waitUntil) return;
  ctx.waitUntil((async () => {
    let any = false;
    for (const p of todo) {
      const first = t.posts[0] && t.posts[0].id === p.id, needTitle = first && t.title && Object.keys(t.title).length <= 2 ? t.title.orig : "";
      const tr = await boardTranslate(env, needTitle, p.txt.orig);
      if (tr.ok) { await stub.boardRetx(p.id, tr.text, needTitle ? tr.title : null); any = true; }
      else await stub.boardRetx(p.id, { ...p.txt, err: tr.text.err || p.txt.err, rt: Date.now() }, null);
    }
    if (any) await boardTouch(env);
  })().catch(() => {}));
}
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
/* "anything new?" is answered from KV (or this isolate's memory) — the pages poll, and every poll must NOT wake the
   Durable Object: a DO that is kept awake all day eats the free plan's daily duration allowance. */
let boardStampMem = 0;
async function boardStamp(env) {
  if (env.LIMITS) { try { const v = Number(await env.LIMITS.get("board:stamp")); if (v) return v; } catch (e) {} }
  return boardStampMem;
}
async function boardTouch(env) {
  boardStampMem = Date.now();
  if (env.LIMITS) { try { await env.LIMITS.put("board:stamp", String(boardStampMem)); } catch (e) {} }
  return boardStampMem;
}
/* 📋 /attend — who confirmed for an event and who showed up. ops: list · save {ev} · del {id} · ocr {images: [dataURL…]}
   An event: { id, title, date: "2026-10-18", slots: [{ name, confirmed: [{id, name}], present: [id…], excused: [id…] }] } */
/* 👥 officer table (who sees / edits which tab), kept on the server so every device shows the same table.
   Anyone logged in can read it (it decides their own tabs); only admins in the table (and the owner) can change it. */
const PERMS_OWNER = "1547403844374368327";   // Sparrow — always admin (same as OFFICER.OWNER on the page)
const PERM_LEVELS = ["edit", "view", "none"];
async function permsRoute(stub, user, body, token, role) {
  const op = String(body.op || "get");
  const cur = withSeed(await stub.kvGet("perms"));
  if (op === "get") return json({ ok: true, token, perms: cur, user, ...(role === "admin" ? { seen: (await stub.kvGet("seen")) || {}, avatars: Object.fromEntries((await stub.boardUsers()).filter((x) => x.avatar).map((x) => [x.id, x.avatar])) } : {}) });
  if (op === "setdk") {   // 🔐 an admin's page hands over the data key once, so viewers can read without the password
    if (role !== "admin") return json({ error: "not_admin" }, 403);
    const k = String(body.dk || ""); if (!/^[A-Za-z0-9+/]{43}=$/.test(k)) return json({ error: "bad request" }, 400);
    try { await stub.kvSet("dk", { k, at: Date.now() }); } catch (e) { return json({ error: "db" }, 503); }
    return json({ ok: true, token });
  }
  if (op === "rename") {   // admins / editors may change their OWN name on the site (viewers can't change anything)
    if (role === "viewer") return json({ error: "view_only" }, 403);
    const name = String(body.name || "").replace(/\s+/g, " ").trim().slice(0, 40);
    if (!name) return json({ error: "bad request" }, 400);
    try {
      const names = (await stub.kvGet("names")) || {}; names[user.id] = name; await stub.kvSet("names", names);
      if (cur && cur.users && cur.users[user.id] && cur.users[user.id].name !== name) { cur.users[user.id].name = name; await stub.kvSet("perms", cur); }
    } catch (e) { return json({ error: /exceeded allowed|free tier|limit/i.test(String(e && e.message)) ? "db_limit" : "db", detail: [String(e && e.message || e)] }, 503); }
    return json({ ok: true, token, perms: await stub.kvGet("perms"), user: { ...user, name } });
  }
  if (op !== "save") return json({ error: "bad request" }, 400);
  const isAdmin = role === "admin";
  if (!isAdmin) return json({ error: "not_admin" }, 403);
  const inc = body.perms && typeof body.perms === "object" && body.perms.users && typeof body.perms.users === "object" ? body.perms.users : null;
  if (!inc) return json({ error: "bad request" }, 400);
  const users = {};
  for (const [id, u] of Object.entries(inc).slice(0, 200)) {
    if (!/^\d{5,25}$/.test(id) || !u || typeof u !== "object") continue;
    const perms = {};
    for (const [k, v] of Object.entries(u.perms || {}).slice(0, 30)) if (/^[a-z]{1,12}$/.test(k) && PERM_LEVELS.includes(v)) perms[k] = v;
    const notify = cleanNotify(u.notify);   // 🔔 events whose officer to-dos this person is reminded of
    const isAdm = u.admin || ADMIN_IDS.includes(id), side = !isAdm && (u.side === "m" || u.side === "f") ? u.side : null;   // 🏰 NXS / nxs (none = both; admins always both)
    users[id] = { name: String(u.name || "").slice(0, 40), ...(isAdm ? { admin: true } : {}), perms, ...(notify ? { notify } : {}), ...(side ? { side } : {}), ...(u.bdel && !isAdm ? { bdel: true } : {}) };   // bdel: 🗑 may delete other people's board messages (admins always)
  }
  if (!users[PERMS_OWNER]) users[PERMS_OWNER] = { name: "Sparrow", admin: true, perms: {} };   // nobody can lock the owner out
  const seedOut = Object.keys(SEED_VIEWERS).filter((id) => !users[id]);   // seeded people the admin removed stay removed
  const cfg = { mReply: !!(body.perms.cfg && body.perms.cfg.mReply) };   // 💬 switch: view-only officers may reply where they were @'d / assigned
  const perms = { v: 2, users, seedOut, cfg, by: { id: user.id, name: user.name }, at: Date.now() };
  try {
    await stub.kvSet("perms", perms);
    const names = (await stub.kvGet("names")) || {}; let ch = false;   // names given in the table are the site names too
    for (const [id, x] of Object.entries(users)) if (x.name && names[id] !== x.name) { names[id] = x.name; ch = true; }
    if (ch) await stub.kvSet("names", names);
  }
  catch (e) { return json({ error: /exceeded allowed|free tier|limit/i.test(String(e && e.message)) ? "db_limit" : "db", detail: [String(e && e.message || e)] }, 503); }
  return json({ ok: true, token, perms });
}
/* 📊 /plans — the Ranking tab's shared plans (were a GitHub file until 2026-10-30; GitHub saves collided with each other and with site updates).
   ops: list {since} · save {id, patch} · del {id} · hist {id, before}. Reading: anyone the 👥 table lets see the Ranking tab; writing: Ranking ✏️ edit.
   The first request copies the plans once from the old GitHub file (data/ranking-plans-x7k2p9.json), which is not written any more. */
const PLANS_FILE_API = "https://api.github.com/repos/NXSguides/Kingshot_guideline_NXS/contents/data/ranking-plans-x7k2p9.json?ref=main";
const PLANS_FILE_RAW = "https://raw.githubusercontent.com/NXSguides/Kingshot_guideline_NXS/main/data/ranking-plans-x7k2p9.json";
let plansStampMem = 0;
async function plansStamp(env) { if (env.LIMITS) { try { const v = Number(await env.LIMITS.get("plans:stamp")); if (v) return v; } catch (e) {} } return plansStampMem; }
async function plansTouch(env) { plansStampMem = Date.now(); if (env.LIMITS) { try { await env.LIMITS.put("plans:stamp", String(plansStampMem)); } catch (e) {} } return plansStampMem; }
async function plansImport(env, stub) {
  if (await stub.kvGet("rp:imp")) return;
  let r = await fetch(PLANS_FILE_API, { headers: { "User-Agent": "nxs-worker", Accept: "application/vnd.github.raw+json" } });
  if (!r.ok) r = await fetch(PLANS_FILE_RAW + "?t=" + Date.now(), { headers: { "User-Agent": "nxs-worker" } });   // the API allows 60 calls an hour without a key
  if (!r.ok) throw new Error("import " + r.status);
  const d = await openData(JSON.parse(await r.text()), env), plans = (d && d.plans) || {};
  for (const [id, p] of Object.entries(plans)) if (/^[\w-]{1,40}$/.test(id) && p) await stub.rpSeed(id, p);
  await stub.kvSet("rp:imp", { at: Date.now(), n: Object.keys(plans).length });
  await plansTouch(env);
}
async function plansRoute(env, stub, user, body, token, perms) {
  const op = String(body.op || "list"), role = roleOf(perms, user.id), admin = role === "admin";
  const u = perms && perms.users && perms.users[user.id];
  const seeTab = (t) => !!(u && u.perms && u.perms[t] && u.perms[t] !== "none");
  const mayView = admin || seeTab("ranking") || seeTab("attend"), mayEdit = canEdit(perms, user.id, "ranking");
  /* 🐻 BT1 / BT2 marks (Nia, 2026-11-05): which Bear Trap each member is in — one list for everyone, not part of a plan, shown on 📊 Roster and 🐝 Hive.
     bt[id] = digits "1" "2" "3" (rk:bt, NXS) or "1" "2" (rk:btf, nxs — body.w "f"). Read: Roster / Attendance / Hive viewers. Change: Roster or Hive editors. */
  if (op === "btget" || op === "bt") {
    if (!(mayView || seeTab("move"))) return json({ error: "no_access" }, 403);
    if (!admin && u && u.side && (body.w === "f" ? "f" : "m") !== u.side && op === "bt") return json({ error: "other_alliance" }, 403);   // 🏰 an officer of one alliance does not change the other's Bear Trap marks
    const btKey = body.w === "f" ? "rk:btx" : "rk:bt", btOk = body.w === "f" ? ["1", "2"] : ["1", "2", "3"];   // nxs (2189 nxs) kept apart; NXS has BT3 = the trap shared with nxs (2026-11-15)
    if (op === "btget") return json({ ok: true, token, bt: (await stub.kvGet(btKey)) || {} });
    if (!(mayEdit || canEdit(perms, user.id, "move"))) return json({ error: "view_only" }, 403);
    const write1 = async (fn) => { try { return await fn(); } catch (e) { return json({ error: "db", detail: [String(e && e.message || e)] }, 503); } };
    return write1(async () => { const sid = String(body.id || "").slice(0, 40), k = String(body.k); if (!sid || !btOk.includes(k)) return json({ error: "bad request" }, 400);
      const cur = (await stub.kvGet(btKey)) || {}, has = new Set(String(cur[sid] || "").split("").filter(Boolean));
      if (body.on) has.add(k); else has.delete(k);
      const v = [...has].sort().join(""); if (v) cur[sid] = v; else delete cur[sid];
      if (Object.keys(cur).length > 400) return json({ error: "bad request" }, 400);
      await stub.kvSet(btKey, cur); return json({ ok: true, token, bt: cur, stamp: await plansTouch(env) }); });
  }
  /* 🏰 plans are kept per alliance (2026-11-17): body.w "f" = nxs, nothing = NXS. A plan made while nxs is picked carries w: "f"; every list holds
     only the plans of the alliance asked for, and a plan is never read, changed or deleted through the other alliance. An officer set to one
     alliance on 👥 only reaches that alliance's plans. Pages that send no w (older copies) get NXS, exactly as before. */
  const W = body.w === "f" ? "f" : "";
  if (!admin && u && u.side && (W || "m") !== u.side) return json({ error: "other_alliance" }, 403);
  const rpMine = async () => Object.fromEntries(Object.entries(await stub.rpAll()).filter(([, x]) => (x && x.w === "x" ? "f" : x && x.w === "f" ? "o" : "") === W));   // "o" = the old nXs's plans: kept, never listed
  /* ⚔️ Battle → 🗡️ Swordland reads only the lists (plan name, ticked players, substitutes) — nothing else of a plan, and nothing else here */
  const listOnly = !mayView && seeTab("attack");
  if (!mayView && !listOnly) return json({ error: "no_access" }, 403);
  if (listOnly && op !== "list") return json({ error: "no_access" }, 403);
  const since = +body.since || 0, stamp = await plansStamp(env);
  if (op === "list" && since && stamp && stamp <= since) return json({ ok: true, token, unchanged: true, stamp });
  const write = async (fn) => { try { return await fn(); } catch (e) { return json({ error: /limit|exceed|quota|allow/i.test(String(e && e.message)) ? "db_limit" : "db", detail: [String(e && e.message || e)] }, 503); } };
  try { await plansImport(env, stub); } catch (e) { if (op === "list") return json({ error: "import", detail: [String(e.message || e)] }, 503); }
  if (op === "list" && listOnly) { const all = await rpMine(), o = {}, safe = new Set(((await stub.kvGet("att:safe")) || []).map(String));
    // battle-only officers: everyone ticked except ❌ can't come (Sherry 2026-11-28: the reply is for reference only; before: only ✅ / 🟡 since 2026-11-01)
    for (const [id, x] of Object.entries(all)) { const rep = x.rep || {}, ok = (m) => rep[m] !== "n";
      o[id] = { name: x.name || "", picked: (x.picked || []).filter(ok), subs: (x.subs || []).filter(ok), filtered: true }; }
    return json({ ok: true, token, plans: o, stamp: stamp || await plansTouch(env) }); }
  if (op === "list") return json({ ok: true, token, plans: await rpMine(), safe: (await stub.kvGet("att:safe")) || [], bt: (await stub.kvGet(W ? "rk:btx" : "rk:bt")) || {}, stamp: stamp || await plansTouch(env) });
  // 🟡 safe players (registered without waiting for a reply): one list, shared with the 📋 Attendance tab
  if (op === "safe") {
    if (!mayEdit) return json({ error: "view_only" }, 403);
    return write(async () => { const sid = String(body.id || "").slice(0, 40); if (!sid) return json({ error: "bad request" }, 400);
      const cur = new Set((await stub.kvGet("att:safe")) || []); if (body.on) cur.add(sid); else cur.delete(sid);
      await stub.kvSet("att:safe", [...cur].slice(0, 300)); return json({ ok: true, token, safe: [...cur], stamp: await plansTouch(env) }); });
  }
  // 🗂️ recovery (admins only): all plans incl. deleted ones, their versions, and putting one version back
  if (op === "all") { if (!admin) return json({ error: "no_access" }, 403); return json({ ok: true, token, ids: await stub.rpIds() }); }
  const id = String(body.id || "");
  if (!/^[\w-]{1,40}$/.test(id)) return json({ error: "bad request" }, 400);
  { const cw = await stub.rpW(id); if (cw !== null && cw !== W) return json({ error: "other_alliance" }, 403); }   // 🏰 a plan of the other alliance
  if (op === "vers") { if (!admin) return json({ error: "no_access" }, 403); return json({ ok: true, token, vers: await stub.rpVers(id) }); }
  if (op === "restore") { if (!admin) return json({ error: "no_access" }, 403);
    return write(async () => { const p = await stub.rpRestore(id, +body.v || 0, user.name); if (!p) return json({ error: "gone" }, 404); return json({ ok: true, token, plan: p, stamp: await plansTouch(env) }); }); }
  if (op === "hist") return json({ ok: true, token, vers: await stub.rpHist(id, +body.before || 0, 30) });
  if (!mayEdit) return json({ error: "view_only" }, 403);
  if (op === "save") return write(async () => {
    const patch = body.patch && typeof body.patch === "object" ? body.patch : null;
    if (!patch || JSON.stringify(patch).length > 200000) return json({ error: "bad request" }, 400);
    const r = await stub.rpPatch(id, patch, { id: user.id, name: user.name }, admin, W);
    if (r.error) return json({ error: r.error }, r.error === "gone" ? 404 : 403);
    return json({ ok: true, token, plan: r.plan, stamp: await plansTouch(env) });
  });
  if (op === "del") return write(async () => { await stub.rpDel(id, { name: user.name }); return json({ ok: true, token, stamp: await plansTouch(env) }); });
  return json({ error: "bad request" }, 400);
}
/* 🎁 /rewards — the Sanctuary Battle special rewards (they rotate between seasons): officers with ✏️ Map rights update them on the
   Map tab; everyone who may open the Map tab reads them. Stored in the DO (kv "rewards"), the last 20 versions in "rewards:hist".
   rewards = { phases: { "5": { special: { fortress: { "1": [itemId, qty] … }, sanctuary: { … } }, season, by, at } … }, items: { customId: { en, zh, … } } } */
/* 🗂️ My workspace (Sherry 2026-11-22; every officer since 2026-12-02): one private page per officer on the 👥 table, kept under their own Discord id ("ws:<id>"), apart from all officer data.
   Only that person reads and writes it. The site owner (ADMIN_IDS[0]) may also READ another person's page, to check for problems — never write it.
   Nothing here is ever given to the AI (no data part, no context). */
const wsStr = (v, n) => String(v == null ? "" : v).replace(/\r/g, "").trim().slice(0, n);
function wsClean(w) {
  const out = { v: 1, items: [], done: {}, ann: {}, targets: [] };
  { const x = [...new Set((Array.isArray(w.xev) ? w.xev : []).map(String).filter((k) => /^[a-z0-9][a-z0-9-]{0,39}$/.test(k)))].slice(0, 40); if (x.length) out.xev = x; }   // ➕ events this person also follows (2026-12-15)
  for (const x of (Array.isArray(w.items) ? w.items : []).slice(0, 300)) {
    if (!x || !/^[\w-]{1,24}$/.test(String(x.id)) || !["daily", "event", "once", "q", "proj"].includes(x.k)) continue;
    const cp = x.k === "once" && !!x.cp, it = { id: String(x.id), k: x.k, text: wsStr(x.text, cp ? 3000 : 500) }; if (!it.text) continue;   // 📋 a note to copy may be a whole message
    if (cp) it.cp = true;
    if (cp && x.ln) it.ln = true;                                   // one copy button per line (a poll: question + options)
    if (x.k === "once" && (x.al === "N" || x.al === "x")) it.al = x.al;   // which alliance the text is for: NXS / nxs
    if (x.k === "once" && typeof x.ev === "string" && x.ev !== "undefined" && /^[a-z0-9][a-z0-9-]{0,39}$/.test(x.ev)) it.ev = x.ev;   // 📝 a note shown under one event
    if (wsStr(x.who, 40)) it.who = wsStr(x.who, 40);
    /* 👥 a note shared with other officers: sh = { "<discord id>": "v" (can see) | "e" (can edit) } */
    if (x.k === "once" && x.sh && typeof x.sh === "object") { const sh = {}; for (const [u, m] of Object.entries(x.sh).slice(0, 30)) if (/^\d{15,21}$/.test(u) && (m === "v" || m === "e")) sh[u] = m; if (Object.keys(sh).length) it.sh = sh; }
    if (wsStr(x.note, 800)) it.note = wsStr(x.note, 800);
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(String(x.at)) && x.k !== "q") it.at = String(x.at);
    if (x.k === "event") { if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(String(x.ev))) continue; it.ev = String(x.ev); it.due = Math.max(-7, Math.min(30, Math.round(+x.due || 0))); }
    if (x.k === "once" && /^\d{4}-\d{2}-\d{2}$/.test(String(x.date))) it.date = String(x.date);
    if (x.k === "once" && it.ev) {   // a note for some days of its event (0 = first day; several allowed). An older note has one day in `due`.
      const ds = (Array.isArray(x.days) ? x.days : x.due != null && x.due !== "" ? [x.due] : []).filter((n) => n !== "" && n != null && isFinite(+n)).map((n) => Math.max(-7, Math.min(30, Math.round(+n))));
      if (ds.length) { it.days = [...new Set(ds)].sort((a, b) => a - b).slice(0, 10); delete it.date; }
    }
    if (x.k === "q" && wsStr(x.ans, 1500)) it.ans = wsStr(x.ans, 1500);
    if ((x.k === "q" || x.k === "once" || x.k === "proj") && x.done) it.done = true;
    out.items.push(it);
  }
  for (const k of Object.keys(w.done && typeof w.done === "object" ? w.done : {}).slice(0, 1500)) if (/^[\w-]{1,24}\|\d{4}-\d{2}-\d{2}$/.test(k)) out.done[k] = 1;
  for (const k of Object.keys(w.ann && typeof w.ann === "object" ? w.ann : {}).slice(0, 200)) if (/^\d{4}-\d{2}-\d{2}$/.test(k)) out.ann[k] = 1;
  out.targets = [...new Set((Array.isArray(w.targets) ? w.targets : []).map((x) => wsStr(x, 40)).filter(Boolean))].slice(0, 30);
  /* 🏯 Sanctuary Battle sign-up: sb = { w: phase week, s: { "S12": ["13:00", …] } (hours signed up), f: { "S12": "13:00" } (final time) } */
  const sb = w.sb && typeof w.sb === "object" ? w.sb : {}, isB = (k) => /^[FS]\d{1,2}$/.test(k), isH = (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v));
  out.sb = { w: Math.round(+sb.w) || 0, s: {}, f: {}, xs: {}, xf: {} };   // s / f = NXS, xs / xf = nxs (2026-12-15)
  { const to = [...new Set((Array.isArray(sb.sh) ? sb.sh : []).map(String).filter((u) => /^\d{15,21}$/.test(u)))].slice(0, 30); if (to.length) out.sb.sh = to; }   // 👥 who may see the sign-up (never edit it: the sign-up is one person's job)
  for (const k of Object.keys(sb.s && typeof sb.s === "object" ? sb.s : {}).filter(isB).slice(0, 20)) out.sb.s[k] = [...new Set((Array.isArray(sb.s[k]) ? sb.s[k] : []).map(String).filter(isH))].slice(0, 8);
  for (const k of Object.keys(sb.f && typeof sb.f === "object" ? sb.f : {}).filter(isB).slice(0, 20)) if (isH(sb.f[k]) && out.sb.s[k]) out.sb.f[k] = String(sb.f[k]);
  for (const k of Object.keys(sb.xs && typeof sb.xs === "object" ? sb.xs : {}).filter(isB).slice(0, 20)) out.sb.xs[k] = [...new Set((Array.isArray(sb.xs[k]) ? sb.xs[k] : []).map(String).filter(isH))].slice(0, 8);
  for (const k of Object.keys(sb.xf && typeof sb.xf === "object" ? sb.xf : {}).filter(isB).slice(0, 20)) if (isH(sb.xf[k]) && out.sb.xs[k]) out.sb.xf[k] = String(sb.xf[k]);
  return out;
}
/* shared parts of the workspace (2026-11-23):
   "ws-owners" = { <discord id>: [event ids] } — who owns which event (from the officers' responsibility sheet; ids only, never names);
   "ws-msg:<id>" = { rev, items } — things Sparrow sends to that person; they tick them and answer the questions. Only Sparrow and that person read it. */
/* everyone on the 👥 table has a page (Sherry 2026-12-02: all officers, not only admins) */
const wsAdmins = (perms) => [...new Set([...ADMIN_IDS, ...Object.keys((perms && perms.users) || {}).filter((id) => perms.users[id])])];
/* 👥 sharing (2026-12-02): "ws-share" = { <from id>: [<to id>, …] }, rebuilt for one person on each save of their page.
   What a person receives: the notes other officers shared with them (v = see, e = edit) and a shared Sanctuary Battle sign-up (see only). */
const wsShareTo = (w) => { const to = new Set(); for (const it of (w && w.items) || []) for (const u of Object.keys(it.sh || {})) to.add(u); for (const u of (w && w.sb && w.sb.sh) || []) to.add(u); return [...to]; };
async function wsSharedFor(stub, perms, uid) {
  const idx = (await stub.kvGet("ws-share")) || {}, out = [];
  for (const [from, to] of Object.entries(idx)) { if (from === uid || !Array.isArray(to) || !to.includes(uid) || !roleOf(perms, from)) continue;
    const w = await stub.kvGet("ws:" + from); if (!w) continue;
    const items = (w.items || []).filter((it) => it.sh && it.sh[uid]).map((it) => ({ id: it.id, text: it.text, ...(it.note ? { note: it.note } : {}), ...(it.ev ? { ev: it.ev } : {}), ...(it.cp ? { cp: true } : {}), ...(it.ln ? { ln: true } : {}), ...(it.days ? { days: it.days } : {}), ...(it.al ? { al: it.al } : {}), ...(it.done ? { done: true } : {}), edit: it.sh[uid] === "e" }));
    const sb = w.sb && Array.isArray(w.sb.sh) && w.sb.sh.includes(uid) ? { w: w.sb.w, s: w.sb.s, f: w.sb.f, xs: w.sb.xs || {}, xf: w.sb.xf || {} } : null;
    if (items.length || sb) out.push({ from, name: wsName(perms, from), items, sb }); }
  return out;
}
/* one person's responsibilities: { ev: [event ids], parts: { <event id>: "their part of it" }, duties: ["standing duty", …] } (an old plain list of ids still reads) */
const wsOwn = (v) => { const o = Array.isArray(v) ? { ev: v } : v && typeof v === "object" ? v : {}; return { ev: Array.isArray(o.ev) ? o.ev : [], parts: o.parts && typeof o.parts === "object" ? o.parts : {}, duties: Array.isArray(o.duties) ? o.duties : [] }; };
const wsName = (perms, id) => (perms.users && perms.users[id] && perms.users[id].name) || id;
async function wsRoute(stub, user, body, token, role, perms) {
  if (!role) return json({ error: "no_access" }, 403);   // any officer on the 👥 table
  const op = String(body.op || "get"), owner = user.id === ADMIN_IDS[0], isId = (v) => /^\d{15,21}$/.test(String(v));
  if (op === "get") {
    const uid = isId(body.uid) ? String(body.uid) : user.id;
    if (uid !== user.id && !owner) return json({ error: "no_access" }, 403);
    const owners = (await stub.kvGet("ws-owners")) || {};
    const my = wsOwn(owners[uid]);
    const out = { ok: true, token, ws: (await stub.kvGet("ws:" + uid)) || null, mine: my.ev, parts: my.parts, duties: my.duties };
    /* 👥 who else is responsible for each of this person's events, with their part (the officers' own responsibility sheet; officers only, never the AI) */
    out.shared = await wsSharedFor(stub, perms, uid);
    if (uid === user.id) out.team = Object.keys((perms && perms.users) || {}).concat(ADMIN_IDS).filter((id, i, a) => id !== user.id && a.indexOf(id) === i && roleOf(perms, id)).map((id) => ({ id, name: wsName(perms, id) }));   // who a note can be shared with
    out.co = {};
    for (const [id, v] of Object.entries(owners)) { if (id === uid || !roleOf(perms, id)) continue; const o = wsOwn(v);
      for (const k of o.ev) if (my.ev.includes(k)) (out.co[k] = out.co[k] || []).push({ name: wsName(perms, id), part: o.parts[k] || "" }); }
    if (!owner || uid !== user.id) out.inbox = ((await stub.kvGet("ws-msg:" + uid)) || {}).items || [];
    if (owner && uid === user.id) {
      const idx = (await stub.kvGet("ws-index")) || {}, ppl = wsAdmins(perms).filter((id) => id !== user.id);
      out.others = Object.keys(idx).filter((id) => id !== user.id).map((id) => ({ id, name: wsName(perms, id) }));
      out.people = ppl.map((id) => ({ id, name: wsName(perms, id) })); out.owners = Object.fromEntries(Object.keys(owners).map((id) => [id, wsOwn(owners[id]).ev])); out.out = {};
      for (const id of ppl) out.out[id] = ((await stub.kvGet("ws-msg:" + id)) || {}).items || [];
      out.colsub = (await stub.kvGet("col-sub")) || [];   // 🐦 papers sent in from the column box
    }
    return json(out);
  }
  try {
    if (op === "colsubdel") {   // 🐦 Sparrow removes a column submission she has read
      if (!owner) return json({ error: "no_access" }, 403);
      const list = ((await stub.kvGet("col-sub")) || []).filter((x) => x.id !== String(body.id || ""));
      await stub.kvSet("col-sub", list); return json({ ok: true, token, colsub: list });
    }
    if (op === "owners") {   // which events a person owns: Sparrow sets anyone's, everyone else only their own
      const uid = isId(body.uid) ? String(body.uid) : user.id; if (uid !== user.id && !owner) return json({ error: "no_access" }, 403);
      const owners = (await stub.kvGet("ws-owners")) || {};
      const ev = [...new Set((Array.isArray(body.ev) ? body.ev : []).map(String).filter((x) => /^[a-z0-9][a-z0-9-]{0,39}$/.test(x)))].slice(0, 80), parts = {};
      for (const k of ev) { const v = wsStr(body.parts && body.parts[k], 240); if (v) parts[k] = v; }
      const duties = (Array.isArray(body.duties) ? body.duties : []).map((x) => wsStr(x, 160)).filter(Boolean).slice(0, 30);
      owners[uid] = { ev, parts, duties };
      await stub.kvSet("ws-owners", owners); return json({ ok: true, token, mine: ev, parts, duties });
    }
    if (op === "send" || op === "unsend") {   // Sparrow → one admin
      if (!owner) return json({ error: "no_access" }, 403);
      const to = String(body.to || ""); if (!isId(to) || to === user.id || !wsAdmins(perms).includes(to)) return json({ error: "bad request" }, 400);
      const box = (await stub.kvGet("ws-msg:" + to)) || { items: [] };
      if (op === "unsend") box.items = box.items.filter((x) => x.id !== String(body.id));
      else { const text = wsStr(body.text, 3000);   /* a whole day's message with its line breaks (2026-11-25: 600 cut it off) */ if (!text) return json({ error: "bad request" }, 400);
        const id = String(body.id || ""), cur = box.items.find((x) => x.id === id);
        if (cur) { cur.text = text; cur.q = !!body.q; }
        else { if (box.items.length >= 100) return json({ error: "too_big" }, 413); box.items.push({ id: "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), text, ...(body.q ? { q: true } : {}), at: Date.now() }); } }
      await stub.kvSet("ws-msg:" + to, box); return json({ ok: true, token, items: box.items });
    }
    if (op === "shedit") {   // 👥 someone a note was shared with "can edit": change its text / note / done on the sharer's page
      const from = String(body.from || ""); if (!isId(from) || from === user.id) return json({ error: "bad request" }, 400);
      const w = await stub.kvGet("ws:" + from), it = w && (w.items || []).find((x) => x.id === String(body.id));
      if (!it || !it.sh || it.sh[user.id] !== "e") return json({ error: "no_access" }, 403);
      if (body.text !== undefined) { const tx = wsStr(body.text, it.cp ? 3000 : 500); if (!tx) return json({ error: "bad request" }, 400); it.text = tx; }
      if (body.note !== undefined) { const n = wsStr(body.note, 800); if (n) it.note = n; else delete it.note; }
      if (body.done !== undefined) { if (body.done) it.done = true; else delete it.done; }
      w.rev = (+w.rev || 0) + 1; w.at = Date.now(); await stub.kvSet("ws:" + from, w);
      return json({ ok: true, token, shared: await wsSharedFor(stub, perms, user.id) });
    }
    if (op === "reply") {   // the person it was sent to: tick it, answer it
      const box = (await stub.kvGet("ws-msg:" + user.id)) || { items: [] }, it = box.items.find((x) => x.id === String(body.id));
      if (!it) return json({ error: "gone", token, items: box.items }, 404);
      if (body.done !== undefined) { if (body.done) it.done = true; else delete it.done; }
      if (body.ans !== undefined) { const a = wsStr(body.ans, 1500); if (a) it.ans = a; else delete it.ans; }
      it.rat = Date.now();
      await stub.kvSet("ws-msg:" + user.id, box); return json({ ok: true, token, items: box.items });
    }
  } catch (e) { return json({ error: "db" }, 503); }
  if (op === "sbgeo") {   // 🏯 the distances (and march times) of the Fortresses / Sanctuaries from our HQs, as the page worked them out from the map — the bot's /sanctuary text uses them
    if (!wsOwn(((await stub.kvGet("ws-owners")) || {})[user.id]).ev.includes("sanctuary-battle") && role !== "admin") return json({ error: "no_access" }, 403);
    const g = body.geo && typeof body.geo === "object" ? body.geo : {}, out = { m: {}, x: {}, at: Date.now() };
    for (const a of ["m", "x"]) for (const k of SBT_ALL) { const v = g[a] && g[a][k]; if (typeof v === "string" && /^ \(\d{1,4} km(, march [~\d-]{1,7} min)?\)$/.test(v)) out[a][k] = v; }
    try { await stub.kvSet("sb-geo", out); } catch (e) { return json({ error: "db" }, 503); } return json({ ok: true, token });
  }
  if (op !== "save") return json({ error: "bad request" }, 400);
  if (!body.ws || typeof body.ws !== "object") return json({ error: "bad request" }, 400);
  const old = await stub.kvGet("ws:" + user.id);
  if (old && (+old.rev || 0) !== (+body.rev || 0)) return json({ error: "conflict", token, ws: old }, 409);   // changed on another device: the page reloads it
  const w = wsClean(body.ws); w.rev = ((old && +old.rev) || 0) + 1; w.at = Date.now();
  if (JSON.stringify(w).length > 200000) return json({ error: "too_big" }, 413);
  try { const sidx = (await stub.kvGet("ws-share")) || {}, to = wsShareTo(w);
    if (JSON.stringify(sidx[user.id] || []) !== JSON.stringify(to)) { if (to.length) sidx[user.id] = to; else delete sidx[user.id]; await stub.kvSet("ws-share", sidx); } } catch (e) {}
  try { await stub.kvSet("ws:" + user.id, w); const idx = (await stub.kvGet("ws-index")) || {}; if (!idx[user.id]) { idx[user.id] = w.at; await stub.kvSet("ws-index", idx); } } catch (e) { return json({ error: "db" }, 503); }
  try { if (JSON.stringify((old && old.sb) || null) !== JSON.stringify(w.sb) && wsOwn(((await stub.kvGet("ws-owners")) || {})[user.id]).ev.includes("sanctuary-battle")) await sbtMirror(stub, w.sb, w.at); } catch (e) {}   // 🏯 the final times also go to the bot's event posts
  return json({ ok: true, token, rev: w.rev });
}
async function rewardsRoute(stub, user, body, token, perms) {
  const op = String(body.op || "get"), role = roleOf(perms, user.id);
  const u = perms && perms.users && perms.users[user.id];
  const mayView = role === "admin" || !!(u && u.perms && u.perms.map && u.perms.map !== "none");
  if (!mayView) return json({ error: "no_access" }, 403);
  if (op === "get") return json({ ok: true, token, rewards: (await stub.kvGet("rewards")) || null });
  if (op !== "save") return json({ error: "bad request" }, 400);
  if (!canEdit(perms, user.id, "map")) return json({ error: "view_only" }, 403);
  const r = body.rewards && typeof body.rewards === "object" ? body.rewards : null; if (!r || !r.special) return json({ error: "bad request" }, 400);
  const id = (x) => /^[\w-]{1,40}$/.test(String(x)) ? String(x) : null, qty = (x) => Math.max(0, Math.min(1e7, Math.round(+x || 0)));
  const special = {};
  for (const k of ["fortress", "sanctuary"]) { special[k] = {};
    for (const [n, v] of Object.entries((r.special && r.special[k]) || {})) { if (!/^\d{1,2}$/.test(n) || !Array.isArray(v) || !id(v[0])) continue; special[k][n] = [id(v[0]), qty(v[1])]; } }
  const items = {};
  for (const [k, v] of Object.entries(r.items || {}).slice(0, 40)) { if (!id(k) || !v || typeof v !== "object") continue; items[k] = {};
    for (const [l, t] of Object.entries(v)) if (/^[a-z]{2}$/.test(l)) items[k][l] = String(t).slice(0, 80); }
  const phase = Math.round(+r.phase || 0); if (!(phase >= 1 && phase <= 8)) return json({ error: "bad phase" }, 400);
  // one list per phase (1–8): every phase of a season has its own rewards; a phase not saved here uses the Wiki table on the page
  let all;
  try {
    const old = await stub.kvGet("rewards");
    all = old && old.phases ? old : { phases: {}, items: {} };
    if (old && old.special && !old.phases) all.phases[String(old.phase || 5)] = { special: old.special, season: old.season || 0, by: old.by, at: old.at };   // first format (one list)
    all.phases[String(phase)] = { special, season: Math.max(0, Math.min(99, Math.round(+r.season || 0))), by: user.name, at: Date.now() };
    all.items = { ...(all.items || {}), ...items };
    if (JSON.stringify(all).length > 60000) return json({ error: "too_big" }, 413);
    if (old) { const h = (await stub.kvGet("rewards:hist")) || []; h.unshift(old); await stub.kvSet("rewards:hist", h.slice(0, 20)); }
    await stub.kvSet("rewards", all);
  } catch (e) { return json({ error: "db", detail: [String(e && e.message || e)] }, 503); }
  return json({ ok: true, token, rewards: all });
}
async function attendRoute(env, stub, user, body, token, mayEdit, perms) {
  const op = String(body.op || "list");
  /* 🏰 attendance lists are kept per alliance, like the plans they come from: body.w "f" = nxs, nothing = NXS (2026-11-17) */
  const W = body.w === "f" ? "f" : "", pu = perms && perms.users && perms.users[user.id];
  if (roleOf(perms, user.id) !== "admin" && pu && pu.side && (W || "m") !== pu.side) return json({ error: "other_alliance" }, 403);
  if (op !== "list" && !mayEdit) return json({ error: "view_only" }, 403);
  const write = async (fn) => { try { return await fn(); } catch (e) { return json({ error: /limit|exceed|quota|allow/i.test(String(e && e.message)) ? "db_limit" : "db", detail: [String(e && e.message || e)] }, 503); } };
  if (op === "list") return json({ ok: true, token, events: (await stub.attList()).filter((e) => (e && e.w === "x" ? "f" : e && e.w === "f" ? "o" : "") === W), safe: (await stub.kvGet("att:safe")) || [] });
  // 🟡 safe players (registered without waiting for a reply): one list for every event, remembered for the next lists
  if (op === "safe") return write(async () => {
    const id = String(body.id || "").slice(0, 40); if (!id) return json({ error: "bad request" }, 400);
    const cur = new Set((await stub.kvGet("att:safe")) || []); if (body.on) cur.add(id); else cur.delete(id);
    await stub.kvSet("att:safe", [...cur].slice(0, 300)); return json({ ok: true, token, safe: [...cur] });
  });
  if (op === "save") return write(async () => {
    const ev = body.ev && typeof body.ev === "object" ? body.ev : null;
    if (!ev || !/^[\w-]{1,40}$/.test(String(ev.id || ""))) return json({ error: "bad request" }, 400);
    // sheet = the event type this list belongs to (Swordland, Tri-Alliance…); one list = one plan / one slot. sub = substitute
    // reg = list with the registration step: per person rep "y" (confirmed) / "n" (can't come) / none (no reply yet); safe = 🟡 when saved
    const clean = { title: String(ev.title || "").slice(0, 80), sheet: String(ev.sheet || "").slice(0, 40), plan: String(ev.plan || "").slice(0, 40), date: String(ev.date || "").slice(0, 10), by: { id: user.id, name: user.name }, ...(ev.reg ? { reg: 1 } : {}), ...(ev.old ? { old: 1 } : {}), ...(W ? { w: "x" } : {}),
      slots: (Array.isArray(ev.slots) ? ev.slots : []).slice(0, 8).map((sl) => ({
        name: String(sl.name || "").slice(0, 40),
        confirmed: (Array.isArray(sl.confirmed) ? sl.confirmed : []).slice(0, 200).map((m) => ({ id: String(m.id || "").slice(0, 40), name: String(m.name || "").slice(0, 60), ...(m.sub ? { sub: 1 } : {}), ...(m.rep === "y" || m.rep === "n" ? { rep: m.rep } : {}), ...(m.safe ? { safe: 1 } : {}), ...(m.left ? { left: 1 } : {}) })),   // left = 🚪 was no longer in the alliance when the list was made (registered, then left)
        present: (Array.isArray(sl.present) ? sl.present : []).slice(0, 200).map((x) => String(x).slice(0, 40)),
        excused: (Array.isArray(sl.excused) ? sl.excused : []).slice(0, 200).map((x) => String(x).slice(0, 40)) })) };
    const data = JSON.stringify(clean);
    if (data.length > 60000) return json({ error: "too_big" }, 413);
    const changed = await stub.attSave(String(ev.id), data, Date.now());
    return json({ ok: true, token, changed });
  });
  if (op === "del") return write(async () => { await stub.attDel(String(body.id || "")); return json({ ok: true, token }); });
  /* 🗄️ backup (admins only): lists in the backup that are gone or changed, and putting one back (the version it replaces is kept as a backup too) */
  if (op === "bk" || op === "bkput") { if (roleOf(perms, user.id) !== "admin") return json({ error: "admin_only" }, 403);
    const wOf = (e) => (e && e.w === "x" ? "f" : e && e.w === "f" ? "o" : "");
    if (op === "bk") return json({ ok: true, token, events: (await stub.attBkList()).filter((e) => wOf(e) === W) });
    return write(async () => json({ ok: await stub.attBkRestore(String(body.day || ""), String(body.id || "")), token })); }
  if (op === "ocr") {
    // screenshots of the in-game voter / participant list → player names (the phone matches them against the roster)
    const imgs = (Array.isArray(body.images) ? body.images : []).slice(0, 6).map((u) => String(u).match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/)).filter(Boolean);
    if (!imgs.length) return json({ error: "no_image" }, 400);
    if (imgs.some((m) => m[2].length > 4_500_000)) return json({ error: "too_big" }, 413);
    const sys = "You read screenshots from the mobile game Kingshot. Each shows player cards in a 2-column grid (an alliance poll's voter list, or an event participant list): every card has a rank badge (R2–R5) on the left, the player NAME in bold at the top of the card, then a power number (e.g. 64.4M) and a level (Lv.30 or a medal icon). Return ONLY a JSON array of the player names exactly as written, reading cards left-to-right, top-to-bottom, one entry per card. Keep the name's own characters (emoji, brackets, symbols); the small superscript alliance tag 'Nexus' and the 山-like tag marks around it are decoration and may be dropped. Skip cards that are cut off at the top or bottom edge if the name is not readable. Ignore headings, counts, power numbers, levels and buttons.";
    const parts = imgs.map((m) => ({ inlineData: { mimeType: m[1], data: m[2] } }));
    parts.push({ text: "List the player names in these screenshots as a JSON array of strings." });
    const r = await gemini(env, MODELS[0], sys, [{ role: "user", parts }], { responseMimeType: "application/json", maxOutputTokens: 2048, temperature: 0 });
    if (r.error) return json({ error: "ai", detail: [r.error] }, 502);
    let names = []; try { names = JSON.parse(r.answer); } catch (e) { const m = String(r.answer || "").match(/\[[\s\S]*\]/); try { names = m ? JSON.parse(m[0]) : []; } catch (x) {} }
    names = (Array.isArray(names) ? names : []).map((x) => String(x).trim()).filter(Boolean).slice(0, 300);
    return json({ ok: true, token, names });
  }
  return json({ error: "bad op" }, 400);
}
/* 🗓️ KvK POSITION SIGN-UP (2026-12-24, Sherry): a public page served by this Worker at /kvk — English only, and on purpose with no link to,
   or word about, the site or the officer page (players and other alliances must not learn about them). Players give their name, player ID,
   alliance, whether they have a building to upgrade on Day 1, how much General Speedup they will use on Day 1 / 2 / 4, the half-hours they
   are online on those days (stored in UTC) and up to 7 screenshots (asked: the backpack's speedup totals and the Truegold count).
   The same page can sit on a Cloudflare Pages project with a neutral address (kvk-pages/_worker.js passes everything here through a service binding, so the players never see this Worker's address). Stored here only, never in the repo, never given to the AI: "kvk-cfg" (open / deadline), "kvk-list", "kvk-img:<player id>:<n>" (JPEG).
   Officers who may open 📅 Events read it at /kvk (login); its editors open / close it and fill in the numbers read from the screenshots. */
const KVK_ALLY = ["NXS", "nxs", "RED", "NRD", "ESA", "Other"];
const kvkHits = new Map();   // ip -> [timestamps] in the last hour (best-effort, per Worker instance)
const kvkRate = (ip, max) => { const now = Date.now(), a = (kvkHits.get(ip) || []).filter((t) => now - t < 3600000); if (a.length >= max) return false; a.push(now); kvkHits.set(ip, a); return true; };
const kvkSlots = (a) => [...new Set((Array.isArray(a) ? a : []).map((x) => Math.round(+x)).filter((x) => x >= 0 && x < 48))].sort((x, y) => x - y);
/* the other backpack items that give KvK points (Sherry 2026-12-25: "the other things count too"): l = Learning Speedup (days), ttg = Tempered Truegold, dust = Truegold Dust, mi = Mithril,
   wi = exclusive-gear Widgets, fh = Forgehammers, em = Master Emblems, ms = Master's Manuscripts, sm / se / sr = Mythic / Epic / Rare hero shards, ta / tm = Advanced / Common Taming Marks */
const KVK_XK = ["l", "ttg", "dust", "mi", "wi", "fh", "em", "ms", "sm", "se", "sr", "ta", "tm"];
const kvkNum = (x, max) => { const v = +String(x ?? "").replace(/[^\d.]/g, ""); return isFinite(v) ? Math.max(0, Math.min(max, Math.round(v * 100) / 100)) : 0; };
const kvkOpen = (c) => !!(c && c.open && (!c.until || Date.now() < c.until));
async function kvkPublic(req, env, path) {
  const url = new URL(req.url), stub = env.TIMERS ? env.TIMERS.get(env.TIMERS.idFromName("all")) : null;
  if (path === "/kvk" && req.method === "GET") return new Response(KVK_PAGE, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" } });
  const pj = (o, s = 200) => Response.json(o, { status: s, headers: { "Cache-Control": "no-store" } });
  if (req.method !== "POST" || req.headers.get("Origin") !== url.origin) return pj({ error: "forbidden" }, 403);
  if (!stub) return pj({ error: "not_set_up" }, 503);
  if (!kvkRate(req.headers.get("X-KVK-IP") || req.headers.get("CF-Connecting-IP") || "?", 80)) return pj({ error: "slow_down" }, 429);   // X-KVK-IP: the player's IP passed on by the Pages front (kvk-pages/_worker.js), else every player would share one limit
  const c = (await stub.kvGet("kvk-cfg")) || {};
  if (path === "/kvk/cfg") return pj({ open: kvkOpen(c), until: c.until || 0, days: c.days || "" });
  if (!kvkOpen(c)) return pj({ error: "closed" }, 403);
  let b; try { b = await req.json(); } catch (e) { return pj({ error: "bad request" }, 400); }
  const pid = String(b.pid || "").replace(/\D/g, "");
  if (!/^\d{4,12}$/.test(pid)) return pj({ error: "bad_id" }, 400);
  const list = (await stub.kvGet("kvk-list")) || [], old = list.find((x) => x.pid === pid);
  if (path === "/kvk/submit") {
    const name = String(b.name || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 30);
    if (!name) return pj({ error: "no_name" }, 400);
    if (!old && list.length >= 400) return pj({ error: "full" }, 403);
    const n = Math.max(0, Math.min(7, Math.round(+b.n) || 0)), k = crypto.randomUUID();
    const ans = { name, ally: KVK_ALLY.includes(b.ally) ? b.ally : "Other", ally2: String(b.ally2 || "").replace(/[<>]/g, "").slice(0, 12), b1: b.b1 ? 1 : 0,
      g: [kvkNum(b.g1, 999), kvkNum(b.g2, 999), kvkNum(b.g4, 999)], h: { 1: kvkSlots(b.h1), 2: kvkSlots(b.h2), 4: kvkSlots(b.h4) }, note: String(b.note || "").replace(/[<>]/g, "").slice(0, 200) };
    // Sent again with no screenshot (Sherry 2026-12-26): only the answers change; the screenshots and the numbers read from them stay.
    if (old && n === 0) { await stub.kvSet("kvk-list", list.map((x) => (x.pid === pid ? { ...x, ...ans, at: Date.now(), times: (x.times || 0) + 1 } : x))); return pj({ ok: true, kept: 1 }); }
    if (n < 2) return pj({ error: "need_shots" }, 400);
    const e = { pid, ...ans, n, up: 0, k, at: Date.now(), times: ((old && old.times) || 0) + 1, v: null };
    if (old) await stub.kvDelPrefix("kvk-img:" + pid + ":");   // new screenshots replace the old ones; the numbers read from the old ones are dropped too
    await stub.kvSet("kvk-list", [e, ...list.filter((x) => x.pid !== pid)]);
    return pj({ ok: true, k });
  }
  if (path === "/kvk/img") {
    const i = Math.round(+b.i), img = String(b.img || "");
    if (!old || old.k !== String(b.k || "") || !(i >= 0 && i < old.n)) return pj({ error: "bad request" }, 400);
    if (!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > 1400000) return pj({ error: "too_big" }, 413);
    await stub.kvSet("kvk-img:" + pid + ":" + i, img);
    await stub.kvSet("kvk-list", list.map((x) => (x.pid === pid ? { ...x, up: (x.up || 0) | (1 << i) } : x)));
    return pj({ ok: true });
  }
  return pj({ error: "bad request" }, 404);
}
/* 📁 MEMBER CASES (成員案件, Sherry 2026-12-25) — a shared table of member incidents (a rule broken, a warning, behaviour), so every officer knows
   about it, sees who handles it and finds the history when it happens again. Its own tab next to 💬 Board (same permission as the board:
   whoever may read the board reads the cases, whoever may post may add and update). Kept apart from the board so discussions do not bury cases.
   Stored only here (kv "mc:<number>", pictures "mcimg:<number>:<i>", deleted ones "mcdel:<number>") — never in the repo, never given to the AI,
   never in a log. Facts only: no score, no rating of people. Nothing is overwritten: every change adds a line to the case's log. */
const CASE_ST = ["open", "wait", "closed"];
const caseKey = (n) => "mc:" + String(n).padStart(5, "0");
function caseTxLater(env, ctx, stub, n, li, text) {   // translated in the background (li = null: the description, a number: that log line)
  const job = (async () => {
    const tr = await boardTranslate(env, "", text);
    const c = await stub.kvGet(caseKey(n)); if (!c) return;
    const slot = li == null ? c.what : c.log[li] && c.log[li].t;
    if (!slot || slot.orig !== text) return;   // changed meanwhile
    if (!tr.ok) slot.x = (slot.x || 0) + 1;   // tried and failed (the list tries again, twice at most)
    else if (li == null) c.what = tr.text; else c.log[li].t = tr.text;
    await stub.kvSet(caseKey(n), c);
  })().catch(() => {});
  if (ctx && ctx.waitUntil) ctx.waitUntil(job);
}
async function casesRoute(env, ctx, stub, user, body, token, mayEdit, perms) {
  const admin = roleOf(perms, user.id) === "admin", pu = perms && perms.users && perms.users[user.id];
  const lvl = admin ? "edit" : (pu && pu.perms && (pu.perms.cases || pu.perms.board)) || "none";   // 👥 its own column; no setting yet = the same as their board
  if (lvl === "none") return json({ error: "no_access", token }, 403);
  mayEdit = lvl === "edit";
  const op = String(body.op || "list"), ok = (o) => json({ ok: true, token, ...o }), bad = () => json({ error: "bad request", token }, 400);
  const by = { id: user.id, name: String(user.name || "").slice(0, 40) }, now = Date.now();
  const str = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);
  const pics = (a) => (Array.isArray(a) ? a : []).filter((d) => typeof d === "string" && /^data:image\/(webp|jpeg|png);base64,/.test(d) && d.length < 1200000).slice(0, 4);
  if (op === "list") {
    const cases = await stub.kvPrefix("mc:"), todo = [], bare = (x, at) => x && x.orig && !x.zh && !x.en && !x.ko && !(x.x >= 2) && now - at > 30000;
    // a text still without its translations (the translator was busy, or another change was saved over it): tried again, two per look
    for (const c of cases) { if (bare(c.what, c.at)) todo.push([c.n, null, c.what.orig]); (c.log || []).forEach((l, i) => { if (bare(l.t, l.at)) todo.push([c.n, i, l.t.orig]); }); }
    for (const [cn, li, text] of todo.slice(0, 2)) caseTxLater(env, ctx, stub, cn, li, text);
    return ok({ cases, edit: mayEdit, admin });
  }
  const n = Math.round(+body.n);
  if (op === "img") { const i = Math.round(+body.i); if (!(n > 0) || !(i >= 0 && i < 400)) return bad(); return ok({ img: (await stub.kvGet("mcimg:" + n + ":" + i)) || "" }); }
  if (op === "txset") {   // ✍️ translations written outside and pasted by the site owner (no AI call): { "c3": { zh, en, ko, pt, ar }, "c3.0": { … } } — "c<case>" = the description, "c<case>.<i>" = that line of the history
    if (user.id !== ADMIN_IDS[0]) return json({ error: "no_access", token }, 403);
    const items = body.items && typeof body.items === "object" ? Object.entries(body.items).slice(0, 600) : [], byCase = new Map();
    for (const [k, v] of items) { const m = /^c(\d{1,5})(?:\.(\d{1,3}))?$/.exec(k); if (m && v && typeof v === "object") { if (!byCase.has(+m[1])) byCase.set(+m[1], []); byCase.get(+m[1]).push([m[2] == null ? null : +m[2], v]); } }
    let done = 0;
    for (const [cn, list] of byCase) {
      const c = await stub.kvGet(caseKey(cn)); if (!c) continue;
      for (const [li, v] of list) { const slot = li == null ? c.what : c.log[li] && c.log[li].t; if (!slot || !slot.orig) continue;
        let hit = 0; for (const l of BOARD_LANGS) { const x = str(v[l], 4000); if (x) { slot[l] = x; hit = 1; } }
        if (hit) { delete slot.x; done++; } }
      await stub.kvSet(caseKey(cn), c);
    }
    return ok({ done, cases: await stub.kvPrefix("mc:") });
  }
  if (!mayEdit) return json({ error: "view_only", token }, 403);
  if (op === "add") {
    const pid = str(body.pid, 12).replace(/\D/g, ""), name = str(body.name, 60), what = str(body.what, 3000), imgs = pics(body.imgs);
    if (!name || !what || (pid && !/^\d{5,12}$/.test(pid))) return bad();
    const seq = (await stub.kvGet("mcseq")) || { n: 0 }; seq.n++; await stub.kvSet("mcseq", seq);
    const c = { n: seq.n, pid, name, al: str(body.al, 12), cat: str(body.cat, 40) || "other", g: !!body.g, what: { orig: what }, st: "open", warn: null, h: null, by, at: now, img: imgs.length, log: [] };
    for (const [i, d] of imgs.entries()) await stub.kvSet("mcimg:" + c.n + ":" + i, d);
    if (imgs.length) c.pics = imgs.map((_, i) => i);
    await stub.kvSet(caseKey(c.n), c); caseTxLater(env, ctx, stub, c.n, null, what);
    return ok({ case: c });
  }
  const c = n > 0 ? await stub.kvGet(caseKey(n)) : null; if (!c) return json({ error: "gone", token }, 404);
  const own = admin || (c.by && c.by.id === user.id);
  if (op === "note") {
    const text = str(body.text, 3000), imgs = pics(body.imgs); if (!text && !imgs.length) return bad();
    if (c.log.length >= 300) return json({ error: "full", token }, 400);
    const ids = []; for (const d of imgs) { await stub.kvSet("mcimg:" + c.n + ":" + c.img, d); ids.push(c.img); c.img++; }
    c.log.push({ at: now, by, ...(text ? { t: { orig: text } } : {}), ...(ids.length ? { pics: ids } : {}) });
    await stub.kvSet(caseKey(c.n), c); if (text) caseTxLater(env, ctx, stub, c.n, c.log.length - 1, text);
    return ok({ case: c });
  }
  if (op === "upd") {
    const s = body.set || {}, ev = [];
    if (s.st != null && CASE_ST.includes(s.st) && s.st !== c.st) { ev.push(["st", c.st, s.st]); c.st = s.st; }
    if (s.g != null && !!s.g !== !!c.g) { ev.push(["g", !!c.g, !!s.g]); c.g = !!s.g; }
    if (s.cat != null) { const v = str(s.cat, 40) || "other"; if (v !== c.cat) { ev.push(["cat", c.cat, v]); c.cat = v; } }
    if (s.warn !== undefined) {
      const w = s.warn && s.warn.sent ? { sent: true, at: /^\d{4}-\d\d-\d\d$/.test(s.warn.at || "") ? s.warn.at : new Date(now).toISOString().slice(0, 10), ch: str(s.warn.ch, 40) } : null;
      if (JSON.stringify(w) !== JSON.stringify(c.warn || null)) { ev.push(["warn", c.warn || null, w]); c.warn = w; }
    }
    if (s.h !== undefined) {
      const id = s.h === "me" ? user.id : str(s.h, 24);
      const h = !id ? null : id === user.id ? by : (perms.users && perms.users[id]) || ADMIN_IDS.includes(id) ? { id, name: String((await stub.nameOf(id)) || "").slice(0, 40) } : undefined;
      if (h === undefined) return bad();
      if ((h && h.id) !== (c.h && c.h.id)) { ev.push(["h", c.h ? c.h.name : "", h ? h.name : ""]); c.h = h; }
    }
    let tx = null;
    if (own && s.what != null) { const v = str(s.what, 3000); if (v && v !== c.what.orig) { ev.push(["what", c.what.orig, ""]); c.what = { orig: v }; tx = v; } }
    if (own && s.name != null) { const v = str(s.name, 60), p = str(s.pid, 12).replace(/\D/g, ""); if (!v || (p && !/^\d{5,12}$/.test(p))) return bad();
      if (v !== c.name || p !== c.pid) { ev.push(["who", c.name + " " + c.pid, v + " " + p]); c.name = v; c.pid = p; if (s.al != null) c.al = str(s.al, 12); } }
    if (!ev.length) return ok({ case: c });
    c.log.push({ at: now, by, ev }); await stub.kvSet(caseKey(c.n), c); if (tx) caseTxLater(env, ctx, stub, c.n, null, tx);
    return ok({ case: c });
  }
  if (op === "del") {   // admins only; the case and its pictures stay on the server under "mcdel:"
    if (!admin) return json({ error: "no_access", token }, 403);
    await stub.kvSet("mcdel:" + String(c.n).padStart(5, "0"), { ...c, delBy: by, delAt: now }); await stub.kvDelPrefix(caseKey(c.n));
    return ok({ gone: c.n });
  }
  return bad();
}
/* 🤖 DISCORD BOT (2026-12-31, Sherry) — slash commands and buttons, sent by Discord to POST /discord (an "Interactions Endpoint URL"). The bot
   only acts when someone uses a command or a button: it never reads a channel. First part: 📁 member cases from Discord, through the very same
   code as the officer page (casesRoute), so the rules, the History and the translations are identical.
   WHO MAY USE IT: the person's Discord id is looked up on the 👥 table, exactly as on the officer page (the 📁 cases column). A command can also
   be limited to chosen people: kv "bot-cfg" = { only: { "<command>": ["<Discord id>", …] } } (no list = every officer with the right; admins always).
   SECRETS (Cloudflare only, never in the code): DISCORD_BOT_PUBLIC_KEY (checks that a request really comes from Discord) and DISCORD_BOT_TOKEN
   (registers the commands). Answers are seen only by the person who asked, unless they press "Post in channel". No names in this file. */
const BOT_CMD_V = "2027-01-02e";   // change it when BOT_COMMANDS changes: the 10-minute timer then registers the new list at Discord
const BOT_CATS = [["tg", "Truegold before KvK Prep"], ["rule", "Another alliance rule"], ["behav", "Behaviour"], ["other", "Other"]];
const BOT_ST = { open: "Open", wait: "Awaiting reply", closed: "Closed" };
const CH_KINDS = [["hgear", "🛡️ Hero Gear"], ["ggear", "👑 Governor Gear"], ["charm", "💎 Governor Charms"], ["pet", "🐾 Pets"], ["hero", "🦸 Heroes"], ["master", "🎓 Masters"], ["tc", "🏰 Town Center"], ["tier", "🎖️ Troop level"], ["build", "🏗️ Buildings"]];   // 🔎 /changes: the parts that can be asked for (here because the command list below is built when the file loads)
// 🤝 the NAP 5 with their academy / farm tags (same list as the 🤝 NAP Rules guide and scripts/track-players.js; tags are case-sensitive). Sherry 2027-01-01: /changes can be
// filtered by alliance ("我們網站上面本來就存了整個NAP包含UNI的人 … 可以用人名找 也可以用聯盟為篩選條件").
const NAP_TAGS = [["NXS", ["NXS", "nxs", "nXs"]], ["NRD", ["NRD", "nBd", "Nbd"]], ["RED", ["RED", "ReD"]], ["ESA", ["ESA", "EsA", "UNI"]], ["IDN", ["IDN", "idn"]]];
const NAP_CHOICES = NAP_TAGS.map(([g, t]) => ({ name: g + " with its academy / farm (" + t.join(" / ") + ")", value: "g:" + g })).concat(NAP_TAGS.flatMap(([, t]) => t).map((t) => ({ name: "only [" + t + "]", value: t })));
const napPick = (v) => { const g = /^g:(.+)$/.exec(String(v || "")), hit = g && NAP_TAGS.find((x) => x[0] === g[1]); return hit ? hit[1] : NAP_TAGS.some((x) => x[1].includes(v)) ? [v] : null; };
const KD_ST = [["applied", "📝 Applied"], ["review", "🔎 Checking"], ["ok", "✅ Approved"], ["invited", "✉️ Invited"], ["arrived", "🏠 Arrived"], ["no", "⛔ Declined"], ["left", "↩️ Withdrew"]];   // 🏛️ kingdom transfer list (above the command list: it is built at load)
const KV_ST = [["rec", "📝 On record"], ["warned", "⚠️ Warned"], ["black", "⛔ Blacklisted"], ["cleared", "✅ Cleared"]];
const KD_CMD_V = "2027-01-01n";   // 🏛️ the kingdom bot is its own Discord application (Sherry 2027-01-01: "我沒有想要讓他使用同一個bot"): own commands, own key and token
const KD_COMMANDS = [
  { name: "transfer", description: "Kingdom transfer list, by batch", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "add", description: "Add one applicant (with a player ID the basic data is looked up)", options: [
      { type: 3, name: "id", description: "Player ID", max_length: 12 }, { type: 3, name: "name", description: "Name (when there is no ID)", max_length: 40 },
      { type: 3, name: "from", description: "Kingdom they come from, e.g. 2188", max_length: 6 }, { type: 3, name: "joining", description: "Alliance they want to join here", max_length: 12 },
      { type: 3, name: "note", description: "Note", max_length: 200 }] },
    { type: 1, name: "paste", description: "Add several at once: player IDs or names, one per line" },
    { type: 1, name: "list", description: "Show the list", options: [
      { type: 4, name: "batch", description: "Batch number (empty = the current one)", min_value: 1, max_value: 99 }, { type: 3, name: "status", description: "Only this status", choices: KD_ST.map(([value, name]) => ({ name, value })) },
      { type: 5, name: "share", description: "Show it to the channel (default: only you)" }] },
    { type: 1, name: "group", description: "A whole group (same kingdom + alliance) at once: show it, change everyone's status, or remove it", options: [
      { type: 3, name: "group", description: "Which group", required: true, autocomplete: true, max_length: 40 },
      { type: 3, name: "action", description: "What to do with everyone in it (empty = only show the group)", choices: KD_ST.map(([value, name]) => ({ name: "Status → " + name, value })).concat([{ name: "🗑 Remove the whole group from the list", value: "remove" }]) }] },
    { type: 1, name: "access", description: "Open the Google Sheet for your own Google account", options: [{ type: 5, name: "view", description: "Only to look (default: you can edit Status, Joining, Comment)" }] },
    { type: 1, name: "open", description: "Open one applicant: status, note, look-up", options: [{ type: 3, name: "player", description: "Name or ID", required: true, autocomplete: true, max_length: 60 }] },
    { type: 1, name: "batch", description: "Batches: show them, or start / edit one (dates, invites, passes)", options: [{ type: 4, name: "number", description: "Batch number to start or edit (it becomes the current one)", min_value: 1, max_value: 99 }, { type: 5, name: "delete", description: "Delete this batch with everyone on it (admins)" }] }] },
  { name: "changes", description: "NAP team: who upgraded what in the NAP alliances. The answer is shown to the whole channel.", contexts: [0], integration_types: [0], options: [
    { type: 3, name: "what", description: "Which part", required: true, choices: CH_KINDS.map(([value, name]) => ({ name, value })) },
    { type: 4, name: "days", description: "Since when (default: today)", choices: [{ name: "Today (since the reset)", value: 1 }, { name: "Last 3 days", value: 3 }, { name: "Last 7 days", value: 7 }] },
    { type: 3, name: "alliance", description: "Only this NAP alliance (default: the whole NAP)", choices: NAP_CHOICES },
    { type: 3, name: "player", description: "Only this player (part of the name, or the ID)", max_length: 60 }] },
  { type: 3, name: "Log as a violation", contexts: [0], integration_types: [0] },
  { name: "violation", description: "NAP team: violations and blacklist — who did what, and how it was dealt with", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "add", description: "Record a violation (a known player gets one more incident on the same entry)", options: [{ type: 3, name: "player", description: "Player ID, or the name", required: true, max_length: 40 }, { type: 3, name: "what", description: "What happened", required: true, max_length: 500 }, { type: 3, name: "evidence", description: "A link to the evidence (a Discord message, a picture)", max_length: 300 }] },
    { type: 1, name: "list", description: "The list", options: [{ type: 3, name: "status", description: "Only this status (default: everyone who is not cleared)", choices: KV_ST.map(([value, name]) => ({ name, value })) }, { type: 3, name: "alliance", description: "Only this NAP alliance", choices: NAP_CHOICES }, { type: 5, name: "share", description: "Show it to the channel (default: only you)" }] },
    { type: 1, name: "open", description: "Open one player: every incident, the status, add an incident", options: [{ type: 3, name: "player", description: "Name or ID", required: true, autocomplete: true, max_length: 60 }] },
    { type: 1, name: "remove", description: "Take a player off the list for good", options: [{ type: 3, name: "player", description: "Name or ID", required: true, autocomplete: true, max_length: 60 }] }]},
  { name: "nap", description: "NAP team: the Google Sheet", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "access", description: "Open the NAP Google Sheet for your own Google account", options: [{ type: 5, name: "view", description: "Only to look" }] }] },
  { name: "poll", description: "Polls for your team", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "new", description: "Open a poll for your team", options: [{ type: 3, name: "team", description: "Which team (needed only if you are in both)", choices: [{ name: "Transfer team", value: "tr" }, { name: "NAP team", value: "nap" }] }, { type: 5, name: "anonymous", description: "Do not show who voted what (default: names are shown)" }, { type: 5, name: "several", description: "Several choices allowed" }, { type: 4, name: "hours", description: "Close by itself after this many hours", min_value: 1, max_value: 1440 }] },
    { type: 1, name: "list", description: "Running and finished polls; post one in this channel again" },
    { type: 1, name: "delete", description: "Delete a poll (your own; admins: any)" }] },
  { name: "record", description: "Rules and decisions of your team", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "add", description: "Write down a rule or a decision", options: [{ type: 3, name: "kind", description: "Rule or decision", required: true, choices: [{ name: "Rule", value: "rule" }, { name: "Decision", value: "decision" }] }, { type: 3, name: "team", description: "Which team (needed only if you are in both)", choices: [{ name: "Transfer team", value: "tr" }, { name: "NAP team", value: "nap" }] }] },
    { type: 1, name: "list", description: "The list", options: [{ type: 3, name: "kind", description: "Only rules, or only decisions", choices: [{ name: "Rule", value: "rule" }, { name: "Decision", value: "decision" }] }, { type: 3, name: "team", description: "Only this team", choices: [{ name: "Transfer team", value: "tr" }, { name: "NAP team", value: "nap" }] }, { type: 5, name: "share", description: "Show it to the channel" }] },
    { type: 1, name: "open", description: "Open one: read, edit, post in the channel, delete", options: [{ type: 3, name: "record", description: "Title or number", required: true, autocomplete: true, max_length: 100 }] },
    { type: 1, name: "delete", description: "Delete one (asks first)", options: [{ type: 3, name: "record", description: "Title or number", required: true, autocomplete: true, max_length: 100 }] }] },
  { name: "sanctuary", description: "NAP team: Sanctuaries and forts by phase, posted every week", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "paste", description: "Paste or change the plan for all phases" },
    { type: 1, name: "show", description: "Show one phase (default: the next one to be posted)", options: [{ type: 4, name: "phase", description: "Which phase", min_value: 1, max_value: 30 }, { type: 5, name: "share", description: "Post it here for everyone" }] },
    { type: 1, name: "schedule", description: "Post every Tuesday 00:00 UTC, starting next Tuesday (nothing else is needed)", options: [{ type: 4, name: "phase", description: "Only if the phase worked out from the calendar is wrong", min_value: 1, max_value: 30 }, { type: 3, name: "when", description: "Only for another time than next Tuesday 00:00 UTC — as 2027-01-05 00:00", max_length: 20 }, { type: 7, name: "channel", description: "Where (default: this channel)", channel_types: [0, 5] }, { type: 5, name: "everyone", description: "Start with @everyone (default: yes)" }] },
    { type: 1, name: "stop", description: "Stop the weekly post (the plan is kept)" }] },
  { name: "announce", description: "NAP team: announcements written ahead and posted on time", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "new", description: "Write an announcement for later", options: [{ type: 3, name: "when", description: "When, in UTC, as 2027-01-05 00:00", required: true, max_length: 20 }, { type: 7, name: "channel", description: "The channel it goes to (default: this one)", channel_types: [0, 5] }, { type: 5, name: "everyone", description: "Start it with @everyone (default: yes)" }, { type: 5, name: "weekly", description: "Post it again every week at that time" }] },
    { type: 1, name: "list", description: "The announcements that are waiting" },
    { type: 1, name: "open", description: "Open one: edit the text, change the time, post it now", options: [{ type: 3, name: "announcement", description: "Which one", required: true, autocomplete: true, max_length: 100 }] },
    { type: 1, name: "delete", description: "Delete one that is waiting", options: [{ type: 3, name: "announcement", description: "Which one", required: true, autocomplete: true, max_length: 100 }] }] },
  { name: "kingdom", description: "Kingdom space: set-up and status", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "setup", description: "Make this server the kingdom space and choose the two teams' roles (admins)", options: [{ type: 8, name: "transfer", description: "Role of the transfer team: may use /transfer and comment on applicants" }, { type: 8, name: "nap", description: "Role of the NAP team" }] },
    { type: 1, name: "status", description: "What is set up" },
    { type: 1, name: "help", description: "What this bot can do for your team", options: [{ type: 3, name: "part", description: "Only one team's part (default: every part you are in)", choices: [{ name: "Transfer team", value: "transfer" }, { name: "NAP team", value: "nap" }] }, { type: 5, name: "share", description: "Show it to the whole channel (default: only you)" }] }] },
];
const BOT_COMMANDS = [
  { name: "case", description: "Member cases", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "new", description: "Log a new member case", options: [
      { type: 3, name: "player", description: "Player name", required: true, max_length: 60, autocomplete: true },
      { type: 3, name: "category", description: "Category", required: true, choices: BOT_CATS.map(([value, name]) => ({ name, value })) },
      { type: 3, name: "id", description: "Player ID (5 to 12 digits)", max_length: 12 },
      { type: 3, name: "alliance", description: "Alliance tag", max_length: 12 },
      { type: 5, name: "reminder", description: "Reminder only (no warning is meant)" }, { type: 11, name: "picture", description: "A picture (screenshot)" }, { type: 11, name: "picture2", description: "A second picture" }, { type: 11, name: "picture3", description: "A third picture" }] },
    { type: 1, name: "picture", description: "Add pictures to a case", options: [{ type: 3, name: "case", description: "Case number, player name or ID", required: true, autocomplete: true }, { type: 11, name: "picture", description: "A picture (screenshot)", required: true }, { type: 11, name: "picture2", description: "A second picture" }, { type: 11, name: "picture3", description: "A third picture" }, { type: 3, name: "note", description: "A line to go with it", max_length: 1000 }] },
    { type: 1, name: "open", description: "Show a case, to read or change it", options: [
      { type: 3, name: "case", description: "Case number, player name or ID", required: true, autocomplete: true }] },
    { type: 1, name: "list", description: "The cases that are not closed" },
    { type: 1, name: "delete", description: "Delete a case (admins)", options: [{ type: 3, name: "case", description: "Case number, player name or ID", required: true, autocomplete: true }] }] },
  { type: 3, name: "Log as a member case", contexts: [0], integration_types: [0] },
  { type: 3, name: "Add to the board", contexts: [0], integration_types: [0] },
  { type: 3, name: "Save as event guide", contexts: [0], integration_types: [0] },
  { name: "guide", description: "In-game guides of the events: read them, save them, delete them", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "show", description: "An event's guides, ready to copy into the game", options: [{ type: 3, name: "event", description: "Event", required: true, autocomplete: true, max_length: 100 }, { type: 3, name: "guide", description: "One guide (default: the list)", autocomplete: true, max_length: 100 }] },
    { type: 1, name: "save", description: "Write or replace a guide (event, title, text)", options: [{ type: 3, name: "event", description: "Event", required: true, autocomplete: true, max_length: 100 }, { type: 5, name: "add", description: "Add the text as the next message of a guide that is there (for 1/2, 2/2)" }] },
    { type: 1, name: "delete", description: "Delete a guide (asks first)", options: [{ type: 3, name: "event", description: "Event", required: true, autocomplete: true, max_length: 100 }, { type: 3, name: "guide", description: "Which guide", required: true, autocomplete: true, max_length: 100 }] }] },
  { type: 3, name: "Add to the watchlist", contexts: [0], integration_types: [0] },
  { name: "watch", description: "Observed players: who we watch, and what they did", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "add", description: "Watch a player", options: [{ type: 3, name: "player", description: "Player ID, or the player's profile link", required: true, max_length: 120 }, { type: 3, name: "name", description: "Name (filled in by the look-up if left empty)", max_length: 40 }, { type: 3, name: "why", description: "What did this player do? (may stay empty)", max_length: 500 }] },
    { type: 1, name: "show", description: "The players we watch", options: [{ type: 5, name: "all", description: "Also the ones we stopped watching" }] },
    { type: 1, name: "open", description: "Open one player: the reason, what happened since, add a line", options: [{ type: 3, name: "player", description: "Name or ID", required: true, autocomplete: true, max_length: 60 }] },
    { type: 1, name: "remove", description: "Take a player off the list for good", options: [{ type: 3, name: "player", description: "Name or ID", required: true, autocomplete: true, max_length: 60 }] }] },
  { name: "board", description: "The officers' board: topics and messages", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "list", description: "The topics" },
    { type: 1, name: "open", description: "Open a topic: read, reply, edit, delete", options: [{ type: 3, name: "topic", description: "Topic name", required: true, autocomplete: true, max_length: 100 }] },
    { type: 1, name: "new", description: "Open a new topic", options: [{ type: 3, name: "under", description: "Put it under this topic (optional)", autocomplete: true, max_length: 100 }, { type: 11, name: "picture", description: "A picture (screenshot)" }, { type: 11, name: "picture2", description: "A second picture" }, { type: 11, name: "picture3", description: "A third picture" }] },
    { type: 1, name: "picture", description: "Reply in a topic with pictures", options: [{ type: 3, name: "topic", description: "Topic name", required: true, autocomplete: true, max_length: 100 }, { type: 11, name: "picture", description: "A picture (screenshot)", required: true }, { type: 11, name: "picture2", description: "A second picture" }, { type: 11, name: "picture3", description: "A third picture" }, { type: 3, name: "text", description: "A line to go with it", max_length: 1000 }] },
    { type: 1, name: "delete", description: "Delete a message, or a whole topic", options: [{ type: 3, name: "topic", description: "Topic name", required: true, autocomplete: true, max_length: 100 }] }] },
  { name: "poll", description: "Officer polls (also shown on the 💬 board)", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "new", description: "Open a poll in this channel", options: [
      { type: 5, name: "anonymous", description: "Anonymous: nobody sees who voted what (default: named)" },
      { type: 5, name: "several", description: "Allow several choices (default: one)" },
      { type: 4, name: "hours", description: "Close by itself after this many hours (empty: until closed by hand)", min_value: 1, max_value: 1440 }] },
    { type: 1, name: "list", description: "Running and finished polls — and post one in this channel again" },
    { type: 1, name: "delete", description: "Delete a poll (the one who opened it, or an admin)" },
    { type: 1, name: "here", description: "Admins: polls opened on the board are posted in this channel" }] },
  { name: "sanctuary", description: "Sanctuary Battle: what we signed up for, the hours, the final times, the text for the game", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "show", description: "Open the card: pick the buildings, the hours and the final times", options: [{ type: 3, name: "alliance", description: "NXS (default) or nxs", choices: [{ name: "NXS", value: "m" }, { name: "nxs", value: "x" }] }] },
    { type: 1, name: "time", description: "A final time that is not one of the five hours", options: [{ type: 3, name: "building", description: "F1–F4 or S1–S12", required: true, max_length: 4 }, { type: 3, name: "time", description: "UTC, as 14:30", required: true, max_length: 5 }, { type: 3, name: "alliance", description: "NXS (default) or nxs", choices: [{ name: "NXS", value: "m" }, { name: "nxs", value: "x" }] }] },
    { type: 1, name: "clear", description: "Clear the sign-up and the times of one alliance (asks first)", options: [{ type: 3, name: "alliance", description: "NXS (default) or nxs", choices: [{ name: "NXS", value: "m" }, { name: "nxs", value: "x" }] }] }] },
  { name: "rally", description: "Rally timing: who starts first, and at which rally countdown the others start", contexts: [0], integration_types: [0], options: [
    { type: 3, name: "pick1", description: "Leader 1 from the saved march times (or use march1)", max_length: 100, autocomplete: true },
    { type: 3, name: "pick2", description: "Leader 2 from the saved march times", max_length: 100, autocomplete: true }, { type: 3, name: "pick3", description: "Leader 3 from the saved march times", max_length: 100, autocomplete: true },
    { type: 3, name: "pickenemy", description: "Counter-rally: one of THEIRS from the saved march times", max_length: 100, autocomplete: true },
    { type: 3, name: "march1", description: "Leader 1: march time — seconds (42) or min:sec (1:05)", max_length: 8 },
    { type: 3, name: "march2", description: "Leader 2: march time", max_length: 8 }, { type: 3, name: "march3", description: "Leader 3: march time", max_length: 8 },
    { type: 3, name: "enemy", description: "Counter-rally: THEIR march time (then march1–3 are ours)", max_length: 8 },
    { type: 4, name: "rally", description: "Rally length in minutes (default 5)", min_value: 1, max_value: 60 },
    { type: 3, name: "gap", description: "Seconds between landings (default: together; counter: 2 s after them)", max_length: 8 },
    { type: 3, name: "name1", description: "Leader 1: name", max_length: 30 }, { type: 3, name: "name2", description: "Leader 2: name", max_length: 30 }, { type: 3, name: "name3", description: "Leader 3: name", max_length: 30 },
    { type: 5, name: "share", description: "Post the answer in the channel (default: only you see it)" }] },
  { name: "where", description: "Where a member is placed in the battle tables (📊 Roster plans)", contexts: [0], integration_types: [0], options: [
    { type: 3, name: "player", description: "Name or ID", required: true, max_length: 60, autocomplete: true }] },
  { name: "help", description: "What this bot can do, in short", contexts: [0], integration_types: [0], options: [{ type: 5, name: "share", description: "Post it in the channel, in English (default: only you see it)" }] },
  { name: "march", description: "Saved march times: who marches how many seconds to which target (ours and theirs)", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "set", description: "Save a march time (the same name and target again replaces it)", options: [
      { type: 3, name: "name", description: "Rally captain", required: true, max_length: 30, autocomplete: true }, { type: 3, name: "seconds", description: "March time — seconds (42) or min:sec (1:05)", required: true, max_length: 8 },
      { type: 3, name: "target", description: "Target (Castle, North Turret…)", max_length: 24, autocomplete: true }, { type: 3, name: "side", description: "Which list (default: ours)", choices: [{ name: "Ours", value: "ours" }, { name: "Counter-rally (ours)", value: "counter" }, { name: "Theirs", value: "theirs" }] }] },
    { type: 1, name: "names", description: "Put names on a list first — their times come later", options: [
      { type: 3, name: "names", description: "Names, separated by commas", required: true, max_length: 1000 }, { type: 3, name: "side", description: "Which list (default: ours)", choices: [{ name: "Ours", value: "ours" }, { name: "Counter-rally (ours)", value: "counter" }, { name: "Theirs", value: "theirs" }] }] },
    { type: 1, name: "fill", description: "One form with everyone on a list: write the times behind the names", options: [
      { type: 3, name: "side", description: "Which list (default: ours)", choices: [{ name: "Ours", value: "ours" }, { name: "Counter-rally (ours)", value: "counter" }, { name: "Theirs", value: "theirs" }] }, { type: 3, name: "target", description: "Target (Castle, North Turret…)", max_length: 24, autocomplete: true }] },
    { type: 1, name: "list", description: "Everyone's saved march times", options: [{ type: 3, name: "target", description: "Only this target", max_length: 24, autocomplete: true }] },
    { type: 1, name: "clear", description: "Clear everyone at once — all, one target, or one side (asks first)", options: [
      { type: 3, name: "target", description: "Only this target (empty: every target)", max_length: 24, autocomplete: true },
      { type: 3, name: "side", description: "Only this list (empty: all three)", choices: [{ name: "Ours", value: "ours" }, { name: "Counter-rally (ours)", value: "counter" }, { name: "Theirs", value: "theirs" }] }] },
    { type: 1, name: "remove", description: "Remove a saved march time", options: [
      { type: 3, name: "name", description: "Rally captain", required: true, max_length: 30, autocomplete: true }, { type: 3, name: "target", description: "Only this target (empty: all of that person's)", max_length: 24, autocomplete: true },
      { type: 3, name: "side", description: "Which list (default: ours)", choices: [{ name: "Ours", value: "ours" }, { name: "Counter-rally (ours)", value: "counter" }, { name: "Theirs", value: "theirs" }] }] }] },
  { name: "todo", description: "My to-dos, my events, and what waits for me on the board", contexts: [0], integration_types: [0], options: [
    { type: 3, name: "add", description: "Add a to-do of my own", max_length: 300 }, { type: 3, name: "remove", description: "Delete one of my to-dos (asks first)", autocomplete: true, max_length: 100 }] },
  { name: "blacklist", description: "All Out blacklist: look up, add, remove, note what they did", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "show", description: "The whole list with positions" },
    { type: 1, name: "find", description: "One player on the list", options: [{ type: 3, name: "player", description: "Part of the name, the ID, or a word of the note", required: true, max_length: 60 }] },
    { type: 1, name: "add", description: "Put a player on the list", options: [{ type: 3, name: "id", description: "Player ID (the number on the in-game profile)", required: true, max_length: 12 }, { type: 3, name: "note", description: "Why (optional)", max_length: 240 }] },
    { type: 1, name: "note", description: "Record what a listed player did", options: [{ type: 3, name: "id", description: "Player ID", required: true, max_length: 12 }, { type: 3, name: "text", description: "What happened (your name and today's date are added)", required: true, max_length: 240 }] },
    { type: 1, name: "remove", description: "Take a player off the list", options: [{ type: 3, name: "id", description: "Player ID", required: true, max_length: 12 }] }] },
  { name: "player", description: "A member's basic numbers (NXS and nxs rosters)", contexts: [0], integration_types: [0], options: [
    { type: 3, name: "name", description: "Name or ID", required: true, max_length: 60, autocomplete: true }] },
  { name: "team", description: "Teams: put people into teams — also written to the teams sheet", contexts: [0], integration_types: [0], options: (() => {
    const team = { type: 3, name: "team", description: "Which team", required: true, autocomplete: true }, players = { type: 3, name: "players", description: "Names, separated by commas", required: true, max_length: 1000 };
    return [{ type: 1, name: "show", description: "The teams now, with the link to the sheet" },
      { type: 1, name: "add", description: "Put players into a team (they leave the team they were in)", options: [team, players] },
      { type: 1, name: "remove", description: "Take players out of their team", options: [players] },
      { type: 1, name: "lead", description: "Set a team's lead", options: [team, { type: 3, name: "lead", description: "Name and what to show with it, e.g. Nia (TG5) 50:20:30 · a single - empties it", required: true, max_length: 120 }] },
      { type: 1, name: "new", description: "Add a team", options: [{ type: 3, name: "name", description: "Its name; TEAM n when left empty", max_length: 40 }, { type: 3, name: "does", description: "What the team does, e.g. First rally", max_length: 60 }] },
      { type: 1, name: "rename", description: "Change a team's name or what it does", options: [team, { type: 3, name: "name", description: "The new name", max_length: 40 }, { type: 3, name: "does", description: "What the team does · a single - empties it", max_length: 60 }] },
      { type: 1, name: "drop", description: "Delete a team with everyone in it (asks first)", options: [team] },
      { type: 1, name: "notes", description: "Write the guidelines under the teams" },
      { type: 1, name: "clear", description: "Empty every team; team names and guidelines stay (asks first)" }]; })() },
  { name: "troops", description: "Who has Truegold troops in all three types, in some, in none (one alliance)", contexts: [0], integration_types: [0], options: [
    { type: 3, name: "alliance", description: "NXS (main) or nxs (second) — never mixed; NXS when left empty", choices: [{ name: "NXS", value: "NXS" }, { name: "nxs", value: "nxs" }] },
    { type: 4, name: "level", description: "Truegold level to look for; 5 when left empty", choices: [5, 4, 3, 2, 1].map((n) => ({ name: "TG" + n, value: n })) }] },
  { name: "changes", description: "Player tracking: who changed what (a summary, written 4 times a day)", contexts: [0], integration_types: [0], options: [
    { type: 3, name: "what", description: "Which part", required: true, choices: CH_KINDS.map(([value, name]) => ({ name, value })) },
    { type: 4, name: "days", description: "Since when (default: today)", choices: [{ name: "Today (since the reset)", value: 1 }, { name: "Last 3 days", value: 3 }, { name: "Last 7 days", value: 7 }] },
    { type: 3, name: "who", description: "Whose (default: NXS + nxs; with a player name: everyone tracked)", choices: [{ name: "NXS + nxs", value: "ours" }, { name: "Kingdom #2189 (tracked alliances)", value: "kid" }, { name: "Everyone tracked", value: "all" }] },
    { type: 3, name: "alliance", description: "Only this NAP alliance (it replaces “who”)", choices: NAP_CHOICES },
    { type: 3, name: "player", description: "Only this player (part of the name, or the ID)", max_length: 60 },
    { type: 4, name: "top", description: "How many: the biggest increases first (default 5)", choices: [{ name: "Top 5", value: 5 }, { name: "Top 10", value: 10 }, { name: "Top 20", value: 20 }, { name: "Everyone who changed (decreases too)", value: 0 }] }] },
  { name: "events", description: "Game events: what is on, which day, what time (UTC)", contexts: [0], integration_types: [0], options: [
    { type: 1, name: "show", description: "Today and the next days", options: [{ type: 4, name: "days", description: "How many days (default 2: today and tomorrow)", min_value: 1, max_value: 7 }] },
    { type: 1, name: "time", description: "Set an event's times (UTC) — the site follows" },
    { type: 1, name: "here", description: "Admins: post the events in this channel every day, and a line before each set time", options: [{ type: 5, name: "everyone", description: "Start the daily post with @everyone (default: yes)" }] },
    { type: 1, name: "off", description: "Admins: stop the daily event post" }] },
];
const botHex = (h) => new Uint8Array((String(h).match(/../g) || []).map((b) => parseInt(b, 16)));
async function botVerify(req, env, raw, pub = env.DISCORD_BOT_PUBLIC_KEY) {   // pub: the kingdom bot has its own key
  const sig = req.headers.get("X-Signature-Ed25519") || "", ts = req.headers.get("X-Signature-Timestamp") || "";
  if (!/^[0-9a-f]{128}$/i.test(sig) || !/^\d{1,20}$/.test(ts) || !/^[0-9a-f]{64}$/i.test(pub || "")) return false;
  try {
    const key = await crypto.subtle.importKey("raw", botHex(pub), { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "Ed25519" }, key, botHex(sig), new TextEncoder().encode(ts + raw));
  } catch (e) { return false; }
}
async function botRegister(env) {   // from the 10-minute timer: one call to Discord when the command list changed (a failure is tried again an hour later)
  if (!env.DISCORD_BOT_TOKEN || !env.TIMERS) return;
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), cur = await stub.kvGet("bot-cmd");
  if (env.DISCORD_BOT_PUBLIC_KEY) { try { await botRoster(env, stub, true); } catch (e) {} }   // 👥 the player list, when its copy is old
  if (cur && cur.v === BOT_CMD_V && (cur.ok || Date.now() - cur.at < 3600000)) return;
  let app = ""; try { app = atob(String(env.DISCORD_BOT_TOKEN).split(".")[0].replace(/-/g, "+").replace(/_/g, "/")); } catch (e) {}
  let status = 0, why = "";   // why: Discord's own error text when it refuses the list (it holds no secret) — shown by GET /discord
  if (/^\d{15,21}$/.test(app)) { try { const r = await fetch("https://discord.com/api/v10/applications/" + app + "/commands", { method: "PUT", headers: { Authorization: "Bot " + env.DISCORD_BOT_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(BOT_COMMANDS) }); status = r.status; if (!r.ok) why = (await r.text()).slice(0, 400); } catch (e) { why = "no answer from Discord"; } }
  else why = "the bot token does not look like a Discord bot token";
  await stub.kvSet("bot-cmd", { v: BOT_CMD_V, ok: status >= 200 && status < 300, status, at: Date.now(), ...(why ? { why } : {}) });
}
/* 👥 the player list of /case new (Sherry 2026-12-31: "so we can add new people"): our two rosters, read from the site's officer files and kept
   here as [id, name, alliance] under kv "bot-roster" — the 10-minute timer reads them again when the copy is over 3 hours old (the rosters are
   fetched 4× a day), so a command never waits for it. Kept on the server only. */
async function botRoster(env, stub, refresh) {
  let c = null; try { c = await stub.kvGet("bot-roster"); } catch (e) {}
  if (c && c.v === 2 && (!refresh || Date.now() - c.at < 3 * 3600000)) return c.list || [];   // v 2: each entry also carries the basic numbers for /player
  const list = []; let ok = 0;
  for (const [file, al] of [["data/roster-x7k2p9.json", "NXS"], ["data/n2-roster-x7k2p9.json", "nxs"]]) {
    try { const r = await openData(JSON.parse(await getText(file)), env); for (const m of (r && r.members) || []) { const id = String(m.id || "").replace(/\D/g, ""); if (id && m.name) list.push([id, String(m.name).slice(0, 60), String((r.alliance && r.alliance.tag) || al).slice(0, 12), botBasics(m)]); } ok++; } catch (e) {}
  }
  if (!ok) return c ? c.list || [] : [];
  await stub.kvSet("bot-roster", { v: 2, at: Date.now(), list }); return list;
}
/* 🪪 /player (Sherry 2026-12-31: "only the basics — Power, Town Center level, troop levels, Mystic Trial; more can be called up"): the numbers
   the roster fetch already holds for each member of our two alliances, kept with the player list above. Fetched numbers only — nothing worked out,
   no rating, nothing about being online. Who may: the 📊 Roster column of the 👥 table. */
function botBasics(m) {
  const raw = m.raw || {}, tr = raw.troops || {}, st = raw.stats || {}, tt = (z) => (z && z.tier != null ? "T" + z.tier + (z.truegold_level ? " TG" + z.truegold_level : "") : "");
  const parts = {}; for (const k of ["troop_power", "building_power", "research_power", "hero_power", "hero_gear_power", "governor_gear_power", "governor_charm_power", "pet_power", "master_power"]) { const v = st[k] && (st[k].value ?? st[k]); if (v != null && !isNaN(+v)) parts[k] = +v; }
  return { p: m.power ?? null, tc: m.tc ?? null, rk: String(m.rank || "").slice(0, 8), k: m.kills ?? null, my: m.mystic ?? null, myr: m.mysticRank ?? null, tr: [tt(tr.infantry), tt(tr.cavalry), tt(tr.archer)], st: parts, at: m.asOf || null };
}
const PL_PARTS = [["troop_power", "Troops"], ["building_power", "Buildings"], ["research_power", "Research"], ["hero_power", "Heroes"], ["hero_gear_power", "Hero Gear"], ["governor_gear_power", "Governor Gear"], ["governor_charm_power", "Governor Charms"], ["pet_power", "Pets"], ["master_power", "Masters"]];
function plText(r, more, cases) {
  const b = r[3] || {}, n = (v) => (v == null || isNaN(+v) ? "–" : Number(v).toLocaleString("en-US")), tc = b.tc == null ? "–" : +b.tc >= 35 ? "TG" + Math.floor((+b.tc - 30) / 5) + " (" + b.tc + ")" : String(b.tc);
  const L = ["**" + r[1] + "** [" + r[2] + "] · ID " + r[0] + (b.rk ? " · " + b.rk : ""), "Power: **" + n(b.p) + "** · Town Center: **" + tc + "**" + (b.k != null ? " · Kills: " + n(b.k) : "")];
  const tr = b.tr || []; L.push("Troops: " + (tr.some(Boolean) ? ["Infantry", "Cavalry", "Archer"].map((x, i) => x + " " + (tr[i] || "–")).join(" · ") : "–"));
  L.push("Mystic Trial: " + n(b.my) + (b.myr != null ? " (rank " + n(b.myr) + ")" : ""));
  if (more) { const P = PL_PARTS.filter(([k]) => b.st && b.st[k] != null); L.push("", "Power by part:", P.length ? P.map(([k, lab]) => "• " + lab + ": " + n(b.st[k])).join("\n") : "• not in the roster record");
    if (cases) L.push("", cases); }
  // the fetch time comes either as a date text or as seconds since 1970 with decimals (Sherry 2027-01-01: "From the roster fetch of 1798769475.37061 UTC" — "這個UTC怪怪")
  const when = (v) => { if (v == null || v === "") return ""; const n = +v; if (!isNaN(n) && n > 0) { const d = new Date(n < 1e11 ? n * 1000 : n); return isNaN(d) ? "" : d.toISOString().slice(0, 16).replace("T", " "); } const d = new Date(String(v)); return isNaN(d) ? "" : d.toISOString().slice(0, 16).replace("T", " "); };
  L.push("", "From the roster fetch" + (when(b.at) ? " of " + when(b.at) + " UTC" : "") + ".");
  return L.join("\n");
}
/* 🧩 /team (NXS bot, Sherry 2027-01-02): "我們大概也需要一個google 表單 不過是公開的 知道連結的都可以檢視 基本上其實就是分組而已 只是希望可以在discord聊天裡面
   隨隨便便丟一個指令就能夠順便把人安排進去表格裡面". Her answers: NXS bot · one sheet, used again and again · people also edit the sheet by hand.
   So the SHEET is the truth: every command first reads the tab (op get), changes the plan, writes it back (op put). Layout and the three things the
   reader needs: scripts/sheets/nxs-teams.gs. Secrets TEAMS_SHEET_URL / TEAMS_SHEET_KEY. Without them the plan lives here only (kv bot-teams) and the
   commands work the same. The sheet is public to look at, so its link is shown; the plan holds names only.
   Who: any officer on the 👥 table may look; changing needs the edit right on 📅 Events (or an admin). */
const TM_KV = "bot-teams", TM_MAX = 12;
const tmBlank = () => ({ teams: [1, 2, 3].map((n) => ({ name: "TEAM " + n, lead: "", m: [] })), notes: [] });
const tmKey = (s) => String(s == null ? "" : s).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const tmTitle = (t) => String(t.name || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
function tmParse(grid) {   // what the tab holds → { teams, notes }; null when the tab is not in our layout (no "Lead" row)
  if (!Array.isArray(grid)) return null;
  const cell = (r, c) => String(grid[r] && grid[r][c] != null ? grid[r][c] : "").trim();
  const L = grid.findIndex((r, i) => cell(i, 0).toLowerCase() === "lead"); if (L < 0) return null;
  let G = -1; for (let i = L + 1; i < grid.length; i++) if (cell(i, 1).toLowerCase() === "guidelines") { G = i; break; }
  const end = G < 0 ? grid.length : G, width = Math.max(0, ...grid.slice(Math.max(0, L - 1), end).map((r) => (r || []).length)), teams = [];
  for (let c = 1; c < width; c++) { const name = L > 0 ? cell(L - 1, c) : "", lead = cell(L, c), m = []; for (let r = L + 1; r < end; r++) if (cell(r, c)) m.push(cell(r, c)); if (name || lead || m.length) teams.push({ name: name || "TEAM " + (teams.length + 1), lead, m }); }
  const notes = []; if (G >= 0) for (let r = G + 1; r < grid.length; r++) notes.push(cell(r, 1)); while (notes.length && !notes[notes.length - 1]) notes.pop();
  return { teams, notes };
}
function tmFind(plan, v) {   // "#2", "2", "TEAM 2", or the team's name → its place, -1 when there is none
  const s = String(v == null ? "" : v).trim(), n = /^#?(\d{1,2})$/.exec(s); if (n) return +n[1] >= 1 && +n[1] <= plan.teams.length ? +n[1] - 1 : -1;
  const k = tmKey(s); if (!k) return -1;
  let i = plan.teams.findIndex((t) => tmKey(t.name) === k || tmKey(tmTitle(t)[0]) === k); if (i < 0) { const hit = plan.teams.map((t, j) => j).filter((j) => tmKey(plan.teams[j].name).includes(k)); i = hit.length === 1 ? hit[0] : -1; }
  return i;
}
function tmNames(text, ros) {   // "uigu, boo" → ["Uigu", "BOO"]: a typed name becomes the roster's spelling when exactly one member fits; anyone else stays as typed
  const keys = (ros || []).map((r) => [tmKey(r[1]), String(r[1])]).filter((x) => x[0]), out = [];
  for (const raw of String(text || "").split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean).slice(0, 40)) { const k = tmKey(raw); let n = [...raw].slice(0, 40).join("");
    if (k) { const ex = keys.filter((x) => x[0] === k), st = keys.filter((x) => x[0].startsWith(k)), inc = keys.filter((x) => x[0].includes(k)), hit = ex.length ? ex : st.length === 1 ? st : !st.length && inc.length === 1 ? inc : []; if (hit.length) n = hit[0][1]; }
    if (!out.some((x) => tmKey(x) === tmKey(n))) out.push(n); }
  return out;
}
const tmLabel = (t) => tmTitle(t)[0] || "(no name)";
function tmApply(plan, op) {   // → { msg } and the plan is changed, or { err } and it is not
  const T = plan.teams, at = (v) => { const i = tmFind(plan, v); return i < 0 ? null : T[i]; }, same = (a, b) => tmKey(a) === tmKey(b);
  if (op.k === "add") { const t = at(op.team); if (!t) return { err: "There is no team \"" + botCut(op.team, 40) + "\". Nothing was changed." }; if (!op.names.length) return { err: "Write the names, separated by commas. Nothing was changed." };
    const moved = []; for (const n of op.names) { for (const o of T) { const j = o.m.findIndex((x) => same(x, n)); if (j >= 0) { o.m.splice(j, 1); if (o !== t) moved.push(n + " (from " + tmLabel(o) + ")"); } } t.m.push(n); }
    return { msg: "✓ " + tmLabel(t) + " + " + op.names.join(", ") + (moved.length ? "\nMoved: " + moved.join(", ") : "") }; }
  if (op.k === "remove") { const gone = [], miss = []; for (const n of op.names) { let hit = false; for (const o of T) { const j = o.m.findIndex((x) => same(x, n)); if (j >= 0) { o.m.splice(j, 1); hit = true; gone.push(n + " (" + tmLabel(o) + ")"); } } if (!hit) miss.push(n); }
    if (!gone.length) return { err: "None of these is in a team: " + botCut(miss.join(", "), 300) + ". Nothing was changed." };
    return { msg: "✓ Taken out: " + gone.join(", ") + (miss.length ? "\nNot in a team: " + miss.join(", ") : "") }; }
  if (op.k === "lead") { const t = at(op.team); if (!t) return { err: "There is no team \"" + botCut(op.team, 40) + "\". Nothing was changed." }; const v = /^(-|none)$/i.test(op.lead.trim()) ? "" : botCut(op.lead.trim(), 120); t.lead = v; return { msg: "✓ " + tmLabel(t) + " — lead: " + (v || "(empty)") }; }
  if (op.k === "new") { if (T.length >= TM_MAX) return { err: "The list is full (" + TM_MAX + " teams). Nothing was changed." }; const name = botCut(op.name || "TEAM " + (T.length + 1), 40) + (op.does ? "\n" + botCut(op.does, 60) : ""); T.push({ name, lead: "", m: [] }); return { msg: "✓ New team: " + name.replace("\n", " · ") }; }
  if (op.k === "rename") { const t = at(op.team); if (!t) return { err: "There is no team \"" + botCut(op.team, 40) + "\". Nothing was changed." }; const was = tmTitle(t), name = botCut(op.name || was[0] || "TEAM", 40), does = op.does != null ? (/^(-|none)$/i.test(op.does.trim()) ? "" : botCut(op.does.trim(), 60)) : was.slice(1).join(" ");
    t.name = name + (does ? "\n" + does : ""); return { msg: "✓ Now: " + t.name.replace("\n", " · ") }; }
  if (op.k === "drop") { const i = tmFind(plan, op.team); if (i < 0) return { err: "That team is not there any more. Nothing was changed." }; const t = T.splice(i, 1)[0]; return { msg: "✓ Deleted " + tmLabel(t) + (t.m.length ? " (" + t.m.length + " players were in it)" : "") }; }
  if (op.k === "clear") { let n = 0; for (const t of T) { n += t.m.length; t.m = []; t.lead = ""; } return { msg: "✓ Every team is empty now (" + n + " players taken out). Team names and guidelines stayed." }; }
  if (op.k === "notes") { plan.notes = String(op.text || "").split(/\r?\n/).map((x) => x.trim()).slice(0, 60); while (plan.notes.length && !plan.notes[plan.notes.length - 1]) plan.notes.pop(); return { msg: "✓ Guidelines saved (" + plan.notes.filter(Boolean).length + " lines)" }; }
  return { err: "Unknown command. Nothing was changed." };
}
function tmCard(plan, url, head) {
  const L = []; for (const t of plan.teams) { const ti = tmTitle(t); L.push("**" + botCut(ti[0] || "(no name)", 40) + "**" + (ti.length > 1 ? " · " + botCut(ti.slice(1).join(" "), 60) : "") + " — " + t.m.length + (t.lead ? "\n👑 " + botCut(t.lead, 120) : "") + (t.m.length ? "\n" + t.m.join(" · ") : "")); }
  const notes = plan.notes.filter(Boolean).length ? "\n\n📋 **Guidelines**\n" + plan.notes.join("\n") : "", link = url ? "\n\n🔗 <" + url + ">" : "";
  let body = (head ? head + "\n\n" : "") + "🧩 **Teams**\n" + (L.join("\n\n") || "(no teams yet — `/team new`)");
  body = body.length + notes.length + link.length <= 1950 ? body + notes + link : botCut(body, 1900 - link.length) + (notes ? "\n📋 Guidelines: see the sheet" : "") + link;
  return { content: body, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [{ type: 2, style: 2, label: "🔄 Refresh", custom_id: "tm:show" }, { type: 2, style: 2, label: "🗑 Delete a team", custom_id: "tm:dropsel" }, { type: 2, style: 2, label: "🧹 Empty all teams", custom_id: "tm:clr" }] }] };
}
async function tmCall(env, body, ms) {
  if (!env.TEAMS_SHEET_URL || !env.TEAMS_SHEET_KEY) return null;
  try { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms || 25000);
    const r = await fetch(env.TEAMS_SHEET_URL, { method: "POST", redirect: "follow", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: env.TEAMS_SHEET_KEY, ...body }), signal: ac.signal }); clearTimeout(tm);
    const j = await r.json(); return j && j.ok ? j : { ok: false, error: (j && j.error) || "no_answer" }; } catch (e) { return { ok: false, error: "no_answer" }; }
}
// The plan to work on. With a sheet: what the tab holds now (so a hand edit is never overwritten) — unless the last write did not reach the sheet (dirty): then our copy.
async function tmLoad(env, stub, ms) {
  const kv = (await stub.kvGet(TM_KV)) || {}, mine = kv.plan && Array.isArray(kv.plan.teams) ? kv.plan : tmBlank();
  if (!env.TEAMS_SHEET_URL || !env.TEAMS_SHEET_KEY) return { plan: mine, url: "", sheet: false };
  if (kv.dirty) return { plan: mine, url: kv.url || "", sheet: true, from: "kv" };
  const j = await tmCall(env, { op: "get" }, ms), p = j && j.ok ? tmParse(j.grid) : null;
  return p ? { plan: p, url: j.url || kv.url || "", sheet: true, from: "sheet" } : { plan: mine, url: (j && j.url) || kv.url || "", sheet: true, from: "kv", down: !(j && j.ok) };
}
async function tmSave(env, stub, cur, du) {   // → "" or a line to add to the answer when the sheet did not take it
  let dirty = false, url = cur.url || "";
  if (cur.sheet) { const j = await tmCall(env, { op: "put", plan: cur.plan }); if (j && j.ok) url = j.url || url; else dirty = true; }
  await stub.kvSet(TM_KV, { plan: cur.plan, url, at: Date.now(), by: du.id, ...(dirty ? { dirty: true } : {}) }); cur.url = url;
  return dirty ? "\n⚠️ The sheet could not be written just now. The change is kept and goes to the sheet with the next `/team` command." : "";
}
async function botTeam(it, d, env, ctx, stub, perms, du) {
  if (!roleOf(perms, du.id)) return it.type === 4 ? Response.json({ type: 8, data: { choices: [] } }) : botSay("This is for officers on the 👥 officer table. Nothing was done.");
  const u = perms.users && perms.users[du.id], may = roleOf(perms, du.id) === "admin" || (u && u.perms && u.perms.events) === "edit";
  const cid = String(d.custom_id || "").split(":"), sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
  if (it.type === 4) { const kv = (await stub.kvGet(TM_KV)) || {}, plan = kv.plan || tmBlank(), q = tmKey(((sub.options || []).find((x) => x.focused) || {}).value);
    return Response.json({ type: 8, data: { choices: plan.teams.map((t, i) => [t, i]).filter(([t]) => !q || tmKey(t.name).includes(q)).slice(0, 25).map(([t, i]) => ({ name: botCut(tmTitle(t).join(" · ") || "Team " + (i + 1), 100), value: "#" + (i + 1) })) } }); }
  const noRight = () => botSay("This needs the edit right on 📅 Events on the 👥 officer table. Nothing was changed.");
  const sheet = !!(env.TEAMS_SHEET_URL && env.TEAMS_SHEET_KEY);
  // with a sheet the answer takes longer than Discord waits: say "working" first and fill the answer in afterwards. upd = rewrite the message the button is on.
  const work = async (fn, upd) => {
    if (!sheet) return Response.json({ type: upd ? 7 : 4, data: { ...(await fn(await tmLoad(env, stub))), ...(upd ? {} : { flags: 64 }) } });
    ctx.waitUntil((async () => { let data; try { data = await fn(await tmLoad(env, stub)); } catch (e) { data = { content: "Something went wrong on the server. Nothing was changed.", components: [] }; } await botEdit(it, data); })());
    return Response.json(upd ? { type: 6 } : { type: 5, data: { flags: 64 } });
  };
  const change = (op, upd) => work(async (cur) => { const r = tmApply(cur.plan, op); if (r.err) return { content: r.err, allowed_mentions: { parse: [] }, components: [] }; const warn = await tmSave(env, stub, cur, du); return upd === "plain" ? { content: r.msg + warn, components: [] } : tmCard(cur.plan, cur.url, r.msg + warn); }, !!upd);
  const show = (upd) => work(async (cur) => { let warn = cur.down ? "⚠️ The sheet could not be read just now; this is the last copy kept here." : ""; if (cur.sheet && cur.from === "kv" && !cur.down) warn = (await tmSave(env, stub, cur, du)).trim(); return tmCard(cur.plan, cur.url, warn); }, upd);
  const ask = (text, label, id) => botSay(text, { components: [{ type: 1, components: [{ type: 2, style: 4, label: botCut(label, 80), custom_id: id }] }] });
  if (it.type === 5) { if (cid[1] !== "notes") return botSay("Unknown form. Nothing was changed."); if (!may) return noRight();
    const text = ((((d.components || [])[0] || {}).components || [])[0] || {}).value || ""; return change({ k: "notes", text }); }
  if (it.type === 3) {
    if (cid[1] === "show") return show(true);
    if (!may) return noRight();
    if (cid[1] === "clr") return cid[2] === "yes" ? change({ k: "clear" }, "plain") : ask("Empty every team? All players and leads are taken out. Team names and guidelines stay.", "Yes, empty all teams", "tm:clr:yes");
    if (cid[1] === "dropsel") { const kv = (await stub.kvGet(TM_KV)) || {}, plan = kv.plan || tmBlank(); if (!plan.teams.length) return botSay("There is no team to delete.");
      return botSay("Which team should be deleted?", { components: [{ type: 1, components: [{ type: 3, custom_id: "tm:droppick", placeholder: "Pick a team", options: plan.teams.slice(0, 25).map((t) => ({ label: botCut(tmTitle(t).join(" · ") || "(no name)", 100), value: botCut(tmKey(t.name), 100) || "-" })) }] }] }); }
    if (cid[1] === "droppick") { const k = String((d.values || [])[0] || ""), kv = (await stub.kvGet(TM_KV)) || {}, t = ((kv.plan || tmBlank()).teams).find((x) => (botCut(tmKey(x.name), 100) || "-") === k); if (!t) return botSay("That team is not there any more. Nothing was changed.");
      return Response.json({ type: 7, data: { content: "Delete **" + tmLabel(t) + "** with everyone in it (" + t.m.length + ")?", components: [{ type: 1, components: [{ type: 2, style: 4, label: botCut("Yes, delete " + tmLabel(t), 80), custom_id: "tm:drop:" + botCut(tmKey(t.name), 80) }] }] } }); }
    if (cid[1] === "drop") return work(async (cur) => { const t = cur.plan.teams.find((x) => botCut(tmKey(x.name), 80) === cid[2]); if (!t) return { content: "That team is not there any more. Nothing was changed.", components: [] }; const r = tmApply(cur.plan, { k: "drop", team: "#" + (cur.plan.teams.indexOf(t) + 1) }); const warn = await tmSave(env, stub, cur, du); return { content: r.msg + warn, components: [] }; }, true);
    return botSay("Unknown button. Nothing was changed.");
  }
  if (sub.name === "show" || !sub.name) return show(false);
  if (!may) return noRight();
  if (sub.name === "add" || sub.name === "remove") { let ros = []; try { ros = await botRoster(env, stub, false); } catch (e) {} return change({ k: sub.name, team: o.team, names: tmNames(o.players, ros) }); }
  if (sub.name === "lead") return change({ k: "lead", team: o.team, lead: String(o.lead || "") });
  if (sub.name === "new") return change({ k: "new", name: String(o.name || "").trim(), does: String(o.does || "").trim() });
  if (sub.name === "rename") { if (o.name == null && o.does == null) return botSay("Give the new name, or what the team does. Nothing was changed."); return change({ k: "rename", team: o.team, name: o.name == null ? "" : String(o.name).trim(), does: o.does == null ? null : String(o.does) }); }
  if (sub.name === "drop") { const kv = (await stub.kvGet(TM_KV)) || {}, plan = kv.plan || tmBlank(), i = tmFind(plan, o.team); if (i < 0) return botSay("There is no team \"" + botCut(o.team, 40) + "\". Nothing was changed."); const t = plan.teams[i];
    return ask("Delete **" + tmLabel(t) + "** with everyone in it (" + t.m.length + ")?", "Yes, delete " + tmLabel(t), "tm:drop:" + botCut(tmKey(t.name), 80)); }
  if (sub.name === "clear") return ask("Empty every team? All players and leads are taken out. Team names and guidelines stay.", "Yes, empty all teams", "tm:clr:yes");
  if (sub.name === "notes") { const cur = await tmLoad(env, stub, 1800); return botModal("tm:notes", "Guidelines under the teams", [botInput("notes", "One line each (empty = no guidelines)", { long: true, max: 3500, required: false, value: cur.plan.notes.join("\n") })]); }
  return botSay("Unknown command. Nothing was changed.");
}
/* 🪖 /troops (Sherry 2027-01-02: "篩查NXS裏面誰有全TG5兵 誰則是部分TG5 … 不要把兩個聯盟混在一起"): one alliance's members sorted by what the roster fetch
   says about their three troop types. The source gives each type's level, not how many troops of that level someone has — the header says so.
   A list of fetched numbers, no rating. Who may: the 📊 Roster column of the 👥 table (as /player). */
const TRP_T = ["Infantry", "Cavalry", "Archers"];
const trpLv = (x) => { const m = /TG(\d+)/.exec(String(x || "")); return m ? +m[1] : 0; };
// Sherry 2027-01-02, after the first version listed everyone: "我們只是想篩查而已 不是要所有人的名單 … 我是指不要把沒有TG5的人列出來" →
// listed: who has it in all three types, and who has it in some. Those without it are only counted.
function trpPage(ros, al, lvl, page) {
  const tag = "TG" + lvl + (lvl < 5 ? "+" : ""), byName = (a, b) => String(a.n).localeCompare(String(b.n));
  const rows = ros.filter((r) => r[2] === al).map((r) => { const t = ((r[3] && r[3].tr) || []).slice(0, 3), has = [0, 1, 2].map((i) => trpLv(t[i]) >= lvl); return { n: botCut(r[1], 40), t, has, c: has.filter(Boolean).length, known: t.some(Boolean) }; });
  const full = rows.filter((x) => x.c === 3).sort(byName), part = rows.filter((x) => x.c > 0 && x.c < 3).sort((a, b) => b.c - a.c || byName(a, b)), none = rows.filter((x) => x.c === 0 && x.known).length, blank = rows.filter((x) => !x.known).length;
  const L = ["**✅ All three types " + tag + " — " + full.length + "**"].concat(full.map((x) => "• " + x.n), ["", "**🔶 Some types " + tag + " — " + part.length + "**"], part.map((x) => "• " + x.n + " — " + [0, 1, 2].map((i) => TRP_T[i] + (x.has[i] ? " ✓" : " " + (x.t[i] || "?"))).join(" · ")));
  const pagesL = [[]]; let len = 0; for (const l of L) { if (len + l.length + 1 > 1600 && pagesL[pagesL.length - 1].length) { pagesL.push([]); len = 0; } pagesL[pagesL.length - 1].push(l); len += l.length + 1; }
  const pages = pagesL.length, pg = Math.max(0, Math.min(pages - 1, Math.round(+page) || 0));
  const head = "🪖 **[" + al + "] troops: " + tag + "** — " + rows.length + " members" + (pages > 1 ? " · page " + (pg + 1) + " of " + pages : "") + "\n-# The level of each troop type (infantry · cavalry · archers) as the roster fetch has it — not how many troops of that level someone has.\n";
  const foot = "\n\n▫️ No " + tag + " yet: " + none + " (not listed)" + (blank ? " · ❔ no troop data: " + blank : "");
  const b = (label, to, off) => ({ type: 2, style: 2, label, custom_id: "trp:" + al + ":" + lvl + ":" + to, disabled: !!off });
  return { content: botCut(head + pagesL[pg].join("\n") + foot, 1990), allowed_mentions: { parse: [] }, components: pages > 1 ? [{ type: 1, components: [b("◀ Previous", pg - 1, pg === 0), b("Next ▶", pg + 1, pg >= pages - 1)] }] : [] };
}
async function botTroops(it, d, env, stub, perms, du) {
  const u = perms.users && perms.users[du.id], lvl0 = roleOf(perms, du.id) === "admin" ? "edit" : (u && u.perms && u.perms.ranking) || "none";
  if (lvl0 !== "edit" && lvl0 !== "view") return botSay("This needs access to 📊 Roster on the 👥 officer table. Nothing was shown.");
  const cid = String(d.custom_id || "").split(":"), o = Object.fromEntries((d.options || []).map((x) => [x.name, x.value]));
  const al = (it.type === 3 ? cid[1] : o.alliance) === "nxs" ? "nxs" : "NXS", lvl = Math.max(1, Math.min(5, Math.round(+(it.type === 3 ? cid[2] : o.level)) || 5));
  // only two rosters are read: the main alliance's and the second alliance's. Whatever tag the second file carries, it is the "nxs" list here.
  const ros = (await botRoster(env, stub, false)).map((r) => (r[2] === "NXS" ? r : [r[0], r[1], "nxs", r[3]]));
  if (!ros.length) return botSay("The roster could not be read just now. Please try again in a few minutes.");
  if (!ros.some((r) => r[2] === al)) return botSay("The [" + al + "] roster could not be read just now. Please try again in a few minutes.");
  return Response.json({ type: it.type === 3 ? 7 : 4, data: trpPage(ros, al, lvl, it.type === 3 ? cid[3] : 0) });
}
async function botPlayer(it, d, env, stub, perms, du) {
  const u = perms.users && perms.users[du.id], admin = roleOf(perms, du.id) === "admin", lvl = admin ? "edit" : (u && u.perms && u.perms.ranking) || "none";
  if (it.type === 4) { if (lvl !== "edit" && lvl !== "view") return Response.json({ type: 8, data: { choices: [] } }); const f = (d.options || []).find((o) => o.focused) || {}; return Response.json({ type: 8, data: { choices: botFind(await botRoster(env, stub, false), f.value).map((r) => ({ name: botCut(r[1] + " · " + r[0] + " · [" + r[2] + "]", 100), value: "#" + r[0] })) } }); }
  if (lvl !== "edit" && lvl !== "view") return botSay("This needs access to 📊 Roster on the 👥 officer table. Nothing was shown.");
  const ros = await botRoster(env, stub, false), cid = String(d.custom_id || "").split(":"), q = it.type === 3 ? "#" + cid[2] : String(((d.options || []).find((o) => o.name === "name") || {}).value || "").trim();
  const pick = /^#(\d{5,12})$/.exec(q), r = pick ? ros.find((x) => x[0] === pick[1]) : botFind(ros, q)[0];
  if (!ros.length) return botSay("The roster could not be read just now. Please try again in a few minutes.");
  if (!r) return botSay("Nobody in the NXS or nxs roster matches “" + botCut(q, 60) + "”. This looks up our own two alliances only.");
  const more = it.type === 3 && (cid[1] === "more" || cid[1] === "postm"), post = it.type === 3 && /^post/.test(cid[1]);
  let cases = ""; if (more && !post) { const cl = admin ? "edit" : (u && u.perms && (u.perms.cases || u.perms.board)) || "none"; if (cl === "edit" || cl === "view") { const open = (await stub.kvPrefix("mc:")).filter((c) => c.st !== "closed" && (c.pid ? c.pid === r[0] : botNorm(c.name) === botNorm(r[1]))); cases = "📁 Member cases not closed: " + (open.length ? open.map(botCode).join(", ") : "none"); } }
  const data = { content: botCut(plText(r, more, cases), 1990), allowed_mentions: { parse: [] } };
  if (post) return Response.json({ type: 4, data });
  return Response.json({ type: it.type === 3 ? 7 : 4, data: { ...data, flags: 64, components: [{ type: 1, components: (more ? [] : [{ type: 2, style: 1, label: "➕ More", custom_id: "pl:more:" + r[0] }]).concat([{ type: 2, style: 2, label: "📣 Post in channel", custom_id: "pl:" + (more ? "postm" : "post") + ":" + r[0] }]) }] } });
}
const botNorm = (x) => String(x || "").normalize("NFKC").toLowerCase().replace(/[\s\u200b-\u200f\u3000]+/g, "");
function botFind(list, q) {   // names that start with what was typed first, then names that hold it; 3+ digits also match the start of the ID
  const n = botNorm(q), d = String(q || "").replace(/\D/g, ""); if (!n) return list.slice(0, 25);
  const a = [], b = []; for (const r of list) { const nm = botNorm(r[1]); if (nm.startsWith(n) || (d.length >= 3 && d === n && r[0].startsWith(d))) a.push(r); else if (nm.includes(n)) b.push(r); }
  return a.concat(b).slice(0, 25);
}
const botCode = (c) => "NXS-" + String(c.n).padStart(3, "0");
const botCat = (k) => (BOT_CATS.find((x) => x[0] === k) || [0, k])[1];
const botCut = (s, n) => { s = String(s == null ? "" : s); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const botDay = (t) => new Date(t).toISOString().slice(0, 10);
const botSay = (content, more = {}) => Response.json({ type: 4, data: { content: botCut(content, 1990), flags: 64, allowed_mentions: { parse: [] }, ...more } });   // flags 64 = only the person who asked sees it
const botEv = (e) => {
  const [k, a, b] = e;
  if (k === "st") return "Status: " + (BOT_ST[a] || a) + " → " + (BOT_ST[b] || b);
  if (k === "g") return "Reminder only: " + (b ? "yes" : "no");
  if (k === "cat") return "Category: " + botCat(a) + " → " + botCat(b);
  if (k === "warn") return b && b.sent ? "Warning sent (" + b.at + (b.ch ? ", " + b.ch : "") + ")" : "Warning: not sent";
  if (k === "h") return "Handled by: " + (a || "nobody") + " → " + (b || "nobody");
  if (k === "what") return "The description was changed";
  if (k === "who") return "Player: " + a + " → " + b;
  return k;
};
function botCaseText(c, all) {   // the case as text; the description as it was written (no translation here)
  const head = "**" + botCode(c) + "** · " + c.name + (c.pid ? " · " + c.pid : "") + (c.al ? " · [" + c.al + "]" : "");
  const warns = all.filter((x) => x.pid && x.pid === c.pid ? true : !x.pid && !c.pid && x.name.toLowerCase() === c.name.toLowerCase()).filter((x) => x.warn && x.warn.sent && !x.g && x.n <= c.n).length;
  const lines = [head,
    "Category: " + botCat(c.cat) + " · Status: **" + (BOT_ST[c.st] || c.st) + "** · Handled by: " + (c.h ? c.h.name : "nobody yet"),
    (c.g ? "Reminder only" : c.warn && c.warn.sent ? "Warning " + warns + " sent " + c.warn.at + (c.warn.ch ? " (" + c.warn.ch + ")" : "") : "Warning: not sent") + " · Reported by " + ((c.by && c.by.name) || "?") + " · " + botDay(c.at),
    "", botCut(c.what && c.what.orig, 900).split("\n").map((l) => "> " + l).join("\n")];
  const log = (c.log || []).slice(-6);
  if (log.length) { lines.push("", "History" + (c.log.length > log.length ? " (last " + log.length + " of " + c.log.length + ")" : "") + ":");
    for (const l of log) lines.push("• " + botDay(l.at).slice(5) + " " + ((l.by && l.by.name) || "?") + ": " + botCut(l.ev ? l.ev.map(botEv).join("; ") : (l.t && l.t.orig) || (l.pics ? "(pictures)" : ""), 220)); }
  if (c.img) lines.push("", "🖼️ " + c.img + " picture(s): on the officer page");
  return botCut(lines.join("\n"), 1950);
}
function botCaseView(c, all) {
  const n = c.n, btn = (id, label, style = 2) => ({ type: 2, style, label, custom_id: "mc:" + id + ":" + n });
  return { content: botCaseText(c, all), components: [
    { type: 1, components: [{ type: 3, custom_id: "mc:st:" + n, options: Object.entries(BOT_ST).map(([value, label]) => ({ label: "Status: " + label, value, default: value === c.st })) }] },
    { type: 1, components: [{ type: 3, custom_id: "mc:cat:" + n, options: BOT_CATS.concat(BOT_CATS.some((x) => x[0] === c.cat) ? [] : [[c.cat, c.cat]]).map(([value, label]) => ({ label: botCut("Category: " + label, 100), value: botCut(value, 100), default: value === c.cat })) }] },
    { type: 1, components: [btn("me", "🙋 I'll handle it", 1), btn("note", "➕ Add an update"), btn("edit", "✏️ Edit the text"), btn("warn", c.warn && c.warn.sent ? "Warning: sent ✓" : "Warning sent…"), btn("g", c.g ? "Reminder only ✓" : "Reminder only")] },
    { type: 1, components: [btn("post", "📣 Post in channel"), btn("ref", "🔄 Refresh")].concat(c.warn && c.warn.sent ? [btn("unwarn", "Warning: not sent")] : [], [btn("del", "🗑 Delete", 4)]) }] };
}
const botInput = (custom_id, label, o = {}) => ({ type: 1, components: [{ type: 4, custom_id, label: [...String(label)].slice(0, 45).join(""), style: o.long ? 2 : 1, required: o.required !== false, max_length: o.max || 100, ...(o.value ? { value: botCut(o.value, o.max || 100) } : {}), ...(o.hint ? { placeholder: o.hint } : {}) }] });
// 🖼️ PICTURES FROM DISCORD (Sherry 2027-01-01: "上傳圖片用在案件那裡 留言板也可以"). A picture attached to a command, or on the message that was right-clicked,
// is fetched from Discord (its own picture server makes it smaller: width / height / webp), turned into the same data URL the site stores, and saved
// with the case or the board message. Discord's links stop working after a while, so the picture itself is kept, not the link.
const botAtts = (list) => (Array.isArray(list) ? list : []).filter((a) => a && /^image\/(png|jpe?g|webp)/.test(String(a.content_type || "")) && /^https:\/\/(media\.discordapp\.net|cdn\.discordapp\.com)\//.test(String(a.proxy_url || a.url || ""))).slice(0, 4).map((a) => ({ u: String(a.proxy_url || a.url), w: Math.round(+a.width) || 0, h: Math.round(+a.height) || 0 }));
const botOptAtts = (d, o) => botAtts(["picture", "picture2", "picture3"].map((k) => o[k] && d.resolved && d.resolved.attachments && d.resolved.attachments[o[k]]).filter(Boolean));
async function botPicKeep(stub, uid, list) { try { if (list.length) await stub.kvSet("botpic:" + uid, { at: Date.now(), list }); else if (await stub.kvGet("botpic:" + uid)) await stub.kvDelPrefix("botpic:" + uid); } catch (e) {} }   // between a command and its form; an older one never sticks to a later case
async function botPicTake(stub, uid) { try { const x = await stub.kvGet("botpic:" + uid); if (!x) return []; await stub.kvDelPrefix("botpic:" + uid); return Date.now() - x.at < 15 * 60000 && Array.isArray(x.list) ? x.list : []; } catch (e) { return []; } }
async function botPicData(a) {   // → "data:image/…;base64,…" or "" (too big even when made small, or Discord did not give it)
  for (const max of [1600, 1100, 800]) { try {
    const k = a.w && a.h ? Math.min(1, max / Math.max(a.w, a.h)) : 0, u = a.u + (a.u.includes("?") ? "&" : "?") + "format=webp" + (k ? "&width=" + Math.max(1, Math.round(a.w * k)) + "&height=" + Math.max(1, Math.round(a.h * k)) : "");
    const r = await fetch(u); if (!r.ok) continue; const ct = (/^image\/(webp|jpeg|png)/.exec(String(r.headers.get("content-type") || "")) || [])[0]; if (!ct) continue;
    const buf = new Uint8Array(await r.arrayBuffer()); if (buf.length > 640000) continue;   // ≈ 855,000 characters as text: under the board's and the cases' limits
    let bin = ""; for (let i = 0; i < buf.length; i += 32768) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 32768));
    return "data:" + ct + ";base64," + btoa(bin); } catch (e) {} }
  return "";
}
const botPics = async (list) => (await Promise.all(list.map(botPicData))).filter(Boolean);
const botPicNote = (want, got) => (want ? " 🖼️ " + got + " of " + want + " picture(s) saved" + (got < want ? " (the rest could not be read, or stayed too big)" : "") + "." : "");
const botEdit = (it, data) => kdEdit(it, data);   // change the bot's own answer afterwards (fetching pictures takes longer than Discord waits)
const botModal = (custom_id, title, rows) => Response.json({ type: 9, data: { custom_id, title: botCut(title, 45), components: rows } });
const botNewModal = (cat, g, v = {}) => botModal("mcn:" + botCut(cat, 40) + ":" + (g ? 1 : 0), "New member case", [
  botInput("name", "Player", { max: 60, value: v.name }), botInput("pid", "Player ID (5 to 12 digits)", { required: false, max: 12, value: v.pid }),
  botInput("al", "Alliance", { required: false, max: 12, value: v.al }), botInput("what", "What happened", { long: true, max: 3000, value: v.what })]);
const botSame = (a, b) => (a.pid && b.pid ? a.pid === b.pid : String(a.name).trim().toLowerCase() === String(b.name).trim().toLowerCase());
async function botRoute(req, env, ctx) {
  if (req.method === "GET") {   // is it set up? (no secret in the answer)
    let cmd = null; const rd = async () => { try { cmd = env.TIMERS ? await env.TIMERS.get(env.TIMERS.idFromName("all")).kvGet("bot-cmd") : null; } catch (e) {} };
    await rd(); if (env.DISCORD_BOT_TOKEN && !(cmd && cmd.v === BOT_CMD_V)) { try { await botRegister(env); } catch (e) {} await rd(); }   // not registered yet: do it now instead of waiting for the 10-minute timer
    let players = 0; try { if (env.TIMERS && env.DISCORD_BOT_PUBLIC_KEY) players = (await botRoster(env, env.TIMERS.get(env.TIMERS.idFromName("all")), true)).length; } catch (e) {}   // a count only, never a name
    return json({ key: !!env.DISCORD_BOT_PUBLIC_KEY, token: !!env.DISCORD_BOT_TOKEN, v: BOT_CMD_V, teamsSheet: !!(env.TEAMS_SHEET_URL && env.TEAMS_SHEET_KEY), commands: cmd || null, players, ...(await (async () => { try { const st = env.TIMERS.get(env.TIMERS.idFromName("all")), c = (await st.kvGet("bot-cfg")) || {}, e = (await st.kvGet("bot-ev")) || {}; return { pollChannel: !!c.pollCh, eventsChannel: !!c.evCh, eventsLastPost: e.day || null, ...(e.err ? { eventsError: e.err, eventsErrorWhy: EV_WHY[e.err] || "Discord refused the post" } : {}) }; } catch (e) { return { pollChannel: false, eventsChannel: false }; } })()) });
  }
  if (req.method !== "POST") return json({ error: "forbidden" }, 403);
  const raw = await req.text();
  if (!(await botVerify(req, env, raw))) return new Response("invalid request signature", { status: 401 });
  let it; try { it = JSON.parse(raw); } catch (e) { return json({ error: "bad request" }, 400); }
  if (it.type === 1) return Response.json({ type: 1 });   // Discord's own check of the address
  const du = (it.member && it.member.user) || it.user || {}, d = it.data || {};
  if (!/^\d{15,21}$/.test(String(du.id || "")) || !env.TIMERS) return botSay("Something is missing on the server side. Nothing was saved.");
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), perms = withSeed(await stub.kvGet("perms"));
  return botOpen(it, d, await botDo(it, d, env, ctx, stub, perms, du));
}
// 📣 ANSWERS ARE FOR THE CHANNEL (Sherry 2027-01-01: "可不可以把他設定成大部分都是可以讓其他人看見的操作? 有些東西分享不出去有點麻煩" — the bot is used in the officers' channel only).
// Every handler still builds its answer as "only you see it"; here, in one place, the answer to a command is opened to the channel. What stays with the asker alone:
//   · personal things — /todo, the 🏯 Sanctuary Battle card while it is being filled in, /help (it has its own share option);
//   · questions and refusals — "Delete …? Yes / Keep", "Nothing was changed", "Pick it from the suggestions" — they would only fill the channel;
//   · whatever follows from a button on a message that only the asker sees.
// The profile link of a player is taken out of anything the channel sees (also when a button later rewrites a public message): the data site's name must not show there.
const BOT_OWN = new Set(["todo", "sanctuary", "help"]);
const BOT_NOTICE = /Nothing was |There is no |[Ww]hich |is full|could not|cannot|Only an? |Unknown |Something |This is for|This needs|This command is limited|does not exist|not on the list|not there|any more|match|already|Give the|Write the|Pick |Which |Choose |You can read|Please try again|was empty/;
// What the channel sees also needs no "📣 Post in channel" button (Sherry, on /events show: "這個post in channel 就不用了吧"): it is taken off, and a row left empty goes with it.
const botScrub = (data) => { if (!data || typeof data.content !== "string") return data;
  const out = { ...data, content: data.content.split("\n").filter((l) => !/\[Profile\]\(|Profile link:/.test(l)).join("\n").replace(/<?https?:\/\/[^\s>)]*mightpulse[^\s>)]*>?/gi, "") };
  if (Array.isArray(data.components)) out.components = data.components.map((r) => (r && Array.isArray(r.components) ? { ...r, components: r.components.filter((b) => !(b && b.type === 2 && /Post in channel/.test(String(b.label || "")))) } : r)).filter((r) => !r || !Array.isArray(r.components) || r.components.length);
  return out; };
const botSeen = (it) => !!(it && (it._pub || (it.message && !((it.message.flags || 0) & 64))));   // is the message this interaction writes to one the channel sees?
// The 2189 bot the same way (Sherry 2027-01-01: "2189也可以預設公開嗎"). With the asker alone stay: the sheet access (the answer holds the sheet's link), /kingdom (set-up, status,
// help with its own share option), /sanctuary show without share (she looks at a phase without posting it: "我就是想看看而已"), and — as above — questions and refusals.
const kdOwn = (d) => { const sub = ((d.options || [])[0] || {}).name, o = Object.fromEntries((((d.options || [])[0] || {}).options || []).map((x) => [x.name, x.value]));
  return d.name === "kingdom" || d.name === "nap" || (d.name === "transfer" && sub === "access") || (d.name === "sanctuary" && sub === "show" && !o.share) || /^(kva:|kt:acm:|ks:p:)/.test(String(d.custom_id || "")); };
async function botOpen(it, d, res, own) {
  try {
    if (!res || it.type === 4) return res;
    const j = await res.clone().json(); if (!j || !j.data) return res;
    if (j.type === 7) return botSeen(it) ? Response.json({ ...j, data: botScrub(j.data) }) : res;                    // a button rewrote a message: if the channel sees it, no profile link
    if ((j.type !== 4 && j.type !== 5) || !((j.data.flags || 0) & 64)) return res;                                       // only answers that were "only you see it"
    if (own ? own(d) : BOT_OWN.has(String(d.name || "")) || /^(td|tdp|tdpn|tdpe|sn):/.test(String(d.custom_id || ""))) return res;      // personal
    if ((it.type === 3 || it.type === 5) && it.message && ((it.message.flags || 0) & 64)) return res;                    // follows a message only the asker sees
    if (j.type === 4) { const c = String(j.data.content || ""), ask = (j.data.components || []).some((r) => (r.components || []).some((b) => b.type === 2 && b.style === 4 && /^Yes/.test(String(b.label || ""))));
      if (ask || (!/^✓/.test(c) && c.length < 400 && !c.includes("```") && BOT_NOTICE.test(c))) return res; }          // a question or a refusal
    const data = botScrub({ ...j.data }); delete data.flags; if (/mightpulse/i.test(JSON.stringify(data))) return res;   // (never: the scrub took it out — but if a link is left, the answer stays private)
    it._pub = true; return Response.json({ ...j, data });
  } catch (e) { return res; }
}
async function botDo(it, d, env, ctx, stub, perms, du) {
  if (d.name === "board" || d.name === "Add to the board" || /^bb[nre]?:/.test(String(d.custom_id || ""))) { try { return await botBoard(it, d, env, ctx, stub, perms, du); } catch (e) { return botSay(isLimitErr(e) ? "The server's daily storage allowance is used up (it resets at 00:00 UTC). Nothing was saved." : "Something went wrong on the server. Nothing was changed."); } }   // 💬 board
  if (d.name === "watch" || d.name === "Add to the watchlist" || /^ob[nte]?:/.test(String(d.custom_id || ""))) { try { return await botWatch(it, d, env, ctx, stub, perms, du); } catch (e) { return botSay(isLimitErr(e) ? "The server's daily storage allowance is used up (it resets at 00:00 UTC). Nothing was saved." : "Something went wrong on the server. Nothing was changed."); } }   // 👁 observed players
  if (d.name === "where") { try { return await botWhere(it, d, env, stub, perms, du); } catch (e) { return botSay("Something went wrong on the server. Nothing was shown."); } }   // 📍 who is where
  if (d.name === "sanctuary" || /^sn:/.test(String(d.custom_id || ""))) { try { return await botSanc(it, d, env, ctx, stub, perms, du); } catch (e) { return botSay(isLimitErr(e) ? "The server's daily storage allowance is used up (it resets at 00:00 UTC). Nothing was saved." : "Something went wrong on the server. Nothing was changed."); } }   // 🏯 Sanctuary Battle
  if (d.name === "guide" || d.name === "Save as event guide" || /^gd[s]?:/.test(String(d.custom_id || ""))) { try { return await botGuide(it, d, env, ctx, stub, perms, du); } catch (e) { return botSay(isLimitErr(e) ? "The server's daily storage allowance is used up (it resets at 00:00 UTC). Nothing was saved." : "Something went wrong on the server. Nothing was changed."); } }   // 📋 event guides
  if (d.name === "rally") { try { return await botRally(it, d, stub, perms, du); } catch (e) { return botSay("Something went wrong on the server."); } }   // ⏱️ rally timing
  if (d.name === "help") return botHelp(it, d, perms, du);   // 🤖 what it can do
  if (d.name === "march" || /^m[cf]\|/.test(String(d.custom_id || ""))) { try { return await botMarch(it, d, stub, perms, du); } catch (e) { return botSay(isLimitErr(e) ? "The server's daily storage allowance is used up (it resets at 00:00 UTC). Nothing was saved." : "Something went wrong on the server. Nothing was changed."); } }   // 📒 shared march times
  if (d.name === "todo" || /^td(p|pn|pe)?:/.test(String(d.custom_id || ""))) { try { return await botTodo(it, d, stub, perms, du, env); } catch (e) { return botSay("Something went wrong on the server. Nothing was changed."); } }   // 📋 board to-dos
  if (d.name === "blacklist") { try { return await botBlacklist(it, d, env, stub, perms, du); } catch (e) { return botSay("Something went wrong on the server. Nothing was changed."); } }   // 🎯 blacklist
  if (d.name === "team" || /^tm:/.test(String(d.custom_id || ""))) { try { return await botTeam(it, d, env, ctx, stub, perms, du); } catch (e) { return botSay(isLimitErr(e) ? "The server's daily storage allowance is used up (it resets at 00:00 UTC). Nothing was saved." : "Something went wrong on the server. Nothing was changed."); } }   // 🧩 teams
  if (d.name === "troops" || /^trp:/.test(String(d.custom_id || ""))) { try { return await botTroops(it, d, env, stub, perms, du); } catch (e) { return botSay("Something went wrong on the server. Nothing was shown."); } }   // 🪖 troops
  if (d.name === "player" || /^pl:/.test(String(d.custom_id || ""))) { try { return await botPlayer(it, d, env, stub, perms, du); } catch (e) { return botSay("Something went wrong on the server. Nothing was shown."); } }   // 🪪 player
  if (d.name === "changes") { try { return await botChanges(it, d, env, perms, du); } catch (e) { return botSay("Something went wrong on the server. Nothing was shown."); } }   // 🔎 changes
  if (d.name === "events" || /^ev:/.test(String(d.custom_id || ""))) { try { return await botEvents(it, d, env, stub, perms, du); } catch (e) { return botSay("Something went wrong on the server. Nothing was changed."); } }   // 📅 events
  if (d.name === "poll" || /^pv[n:]/.test(String(d.custom_id || ""))) { try { return await botPoll(it, d, env, ctx, stub, perms, du); } catch (e) { return botSay(isLimitErr(e) ? "The server's daily storage allowance is used up (it resets at 00:00 UTC). Nothing was saved — please try again later." : "Something went wrong on the server. Nothing was saved."); } }   // 🗳️ polls: their own rights (💬 Board)
  const admin = roleOf(perms, du.id) === "admin", pu = perms.users && perms.users[du.id];
  const lvl = admin ? "edit" : (pu && pu.perms && (pu.perms.cases || pu.perms.board)) || "none";
  const cfg = (await stub.kvGet("bot-cfg")) || {}, only = cfg.only && Array.isArray(cfg.only.case) ? cfg.only.case : null;
  const allowed = lvl !== "none" && (admin || !only || !only.length || only.includes(du.id));
  if (it.type === 4) {   // suggestions while typing: players who already have a case, or the cases themselves
    if (!allowed) return Response.json({ type: 8, data: { choices: [] } });
    const sub = (d.options || [])[0] || {}, f = (sub.options || []).find((o) => o.focused) || {}, q = String(f.value || "").trim().toLowerCase(), all = await stub.kvPrefix("mc:");
    let choices = [];
    if (f.name === "player") {   // our rosters first (the choice carries the player's ID), then people who only appear in earlier cases
      const ros = await botRoster(env, stub, false), inR = new Set(ros.map((r) => r[0])), seen = new Set();
      choices = botFind(ros, f.value).map((r) => ({ name: botCut(r[1] + " · " + r[0] + " · [" + r[2] + "]", 100), value: "#" + r[0] }));
      for (const c of all.slice().reverse()) { const k = c.name.toLowerCase(); if (!inR.has(c.pid) && !seen.has(k) && (!q || k.includes(q) || String(c.pid).includes(q))) { seen.add(k); choices.push({ name: botCut(c.name + (c.pid ? " · " + c.pid : ""), 100), value: botCut(c.name, 100) }); } } }
    else choices = all.slice().reverse().filter((c) => !q || c.name.toLowerCase().includes(q) || String(c.pid).includes(q) || botCode(c).toLowerCase().includes(q) || String(c.n) === q).map((c) => ({ name: botCut(botCode(c) + " · " + c.name + " · " + (BOT_ST[c.st] || c.st), 100), value: String(c.n) }));
    return Response.json({ type: 8, data: { choices: choices.slice(0, 25) } });
  }
  if (!allowed) return botSay(lvl === "none" ? "This is for officers on the 👥 officer table with access to 📁 Member cases. Nothing was done." : "This command is limited to chosen officers. Nothing was done.");
  let name = ""; try { name = (await stub.nameOf(du.id)) || ""; } catch (e) {}
  const user = { id: String(du.id), name: botCut(name || (it.member && it.member.nick) || du.global_name || du.username || "?", 40) };
  const call = async (body) => { const r = await casesRoute(env, ctx, stub, user, body, undefined, false, perms); let j = {}; try { j = await r.json(); } catch (e) {} return j; };
  const failed = (j) => botSay(j.error === "view_only" ? "You can read the cases but not change them (👥 table). Nothing was saved." : j.error === "gone" ? "That case does not exist (any more)." : j.error === "db_limit" ? "The server's daily storage allowance is used up (it resets at 00:00 UTC). Nothing was saved — please try again later." : "It could not be saved (" + (j.error || "error") + "). Nothing was changed.");
  const view = async (n, type, note) => { const all = await stub.kvPrefix("mc:"), c = all.find((x) => x.n === n); if (!c) return botSay("That case does not exist (any more)."); const v = botCaseView(c, all); if (note) v.content = botCut(note + "\n" + v.content, 1990); return Response.json({ type, data: { ...v, flags: 64, allowed_mentions: { parse: [] } } }); };
  try {
    if (it.type === 2 && d.type === 3) {   // right-click a message → Apps → Log as a member case
      const m = (d.resolved && d.resolved.messages && d.resolved.messages[d.target_id]) || {};
      const link = it.guild_id && m.channel_id && m.id ? "https://discord.com/channels/" + it.guild_id + "/" + m.channel_id + "/" + m.id : "";
      await botPicKeep(stub, user.id, botAtts(m.attachments));   // 🖼️ the message's pictures go into the case
      return botNewModal("other", 0, { what: botCut(String(m.content || ""), 2800) + (link ? "\n" + link : "") });
    }
    if (it.type === 2) {
      const sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
      if (sub.name === "list") {
        const all = await stub.kvPrefix("mc:"), open = all.filter((c) => c.st !== "closed").reverse();
        if (!open.length) return botSay("No case is open. " + all.length + " case(s) in all.");
        return botSay(open.length + " case(s) not closed:\n" + open.slice(0, 20).map((c) => "**" + botCode(c) + "** · " + botCut(c.name, 30) + " · " + botCat(c.cat) + " · " + (BOT_ST[c.st] || c.st) + " · " + (c.h ? c.h.name : "nobody yet")).join("\n") + (open.length > 20 ? "\n… and " + (open.length - 20) + " more (officer page)" : ""),
          { components: [{ type: 1, components: [{ type: 3, custom_id: "mc:open:0", placeholder: "Open a case…", options: open.slice(0, 25).map((c) => ({ label: botCut(botCode(c) + " · " + c.name, 100), value: String(c.n) })) }] }] });
      }
      if (sub.name === "open" || sub.name === "delete" || sub.name === "picture") {   // delete: its own command too (Sherry 2027-01-01 looked for it in the command list: the 🗑 button on the card was not enough)
        const q = String(o.case || "").trim(), all = await stub.kvPrefix("mc:"), num = /^(?:nxs-)?0*(\d{1,5})$/i.exec(q);
        const hit = (num && all.find((c) => c.n === +num[1])) || all.slice().reverse().find((c) => c.name.toLowerCase() === q.toLowerCase() || (q && c.pid === q)) || all.slice().reverse().find((c) => q && c.name.toLowerCase().includes(q.toLowerCase()));
        if (sub.name === "delete") { if (!admin) return botSay("Only an admin can delete a case. You can set its status to Closed instead. Nothing was deleted."); if (!hit) return botSay("No case matches “" + botCut(q, 60) + "”. Nothing was deleted.");
          return botSay("Delete the case **" + botCode(hit) + "** (" + botCut(hit.name || "?", 60) + ") with everything written in it? Closing it keeps it on the list of closed cases; deleting takes it off every list.", { components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, delete", custom_id: "mc:dely:" + hit.n }, { type: 2, style: 2, label: "Keep", custom_id: "mc:keep:" + hit.n }] }] }); }
        if (sub.name === "picture") {   // 🖼️ pictures into a case that exists: saved as an update, like ➕ on the officer page
          if (!hit) return botSay("No case matches “" + botCut(q, 60) + "”. Nothing was saved.");
          const list = botOptAtts(d, o); if (!list.length) return botSay("That file is not a picture the bot can take (PNG, JPEG or WebP). Nothing was saved.");
          ctx.waitUntil((async () => { const imgs = await botPics(list); if (!imgs.length) return botEdit(it, { content: "⚠️ The picture could not be read from Discord, or it stayed too big even when made smaller. Nothing was saved." });
            const j = await call({ op: "note", n: hit.n, text: String(o.note || ""), imgs }); if (!j.ok) return botEdit(it, { content: "⚠️ It could not be saved (" + (j.error || "error") + "). Nothing was changed." });
            const all = await stub.kvPrefix("mc:"), c = all.find((x) => x.n === hit.n), v = c ? botCaseView(c, all) : { content: "" }; return botEdit(it, { ...v, content: botCut("✓" + botPicNote(list.length, imgs.length) + "\n" + v.content, 1990) }); })().catch(() => botEdit(it, { content: "Something went wrong on the server." })));
          return Response.json({ type: 5, data: { flags: 64 } });
        }
        return hit ? view(hit.n, 4) : botSay("No case matches “" + botCut(q, 60) + "”.");
      }
      if (sub.name === "new") {
        const pick = /^#(\d{5,12})$/.exec(String(o.player || "").trim()), ros = pick ? await botRoster(env, stub, false) : [], rm = pick && ros.find((r) => r[0] === pick[1]);   // picked from the list: "#<player ID>"
        const pid = pick ? pick[1] : String(o.id || "").replace(/\D/g, ""), nm = rm ? rm[1] : pick ? "" : String(o.player || "").trim(), all = await stub.kvPrefix("mc:");
        const known = all.slice().reverse().find((c) => botSame({ name: nm, pid }, c)), v = { name: nm || (known && known.name) || "", pid: pid || (known && known.pid) || "", al: o.alliance || (rm && rm[2]) || (known && known.al) || "" };
        const dup = all.filter((c) => c.st !== "closed" && botSame(v, c));
        await botPicKeep(stub, user.id, botOptAtts(d, o));   // 🖼️ kept until the form comes back
        if (dup.length) return botSay("⚠️ This player already has a case that is not closed:\n" + dup.map((c) => "**" + botCode(c) + "** · " + (BOT_ST[c.st] || c.st) + " · " + (c.h ? "handled by " + c.h.name : "nobody handles it yet")).join("\n"),
          { components: [{ type: 1, components: dup.slice(0, 3).map((c) => ({ type: 2, style: 1, label: "Open " + botCode(c), custom_id: "mc:ref:" + c.n })).concat([{ type: 2, style: 2, label: "New case anyway", custom_id: botCut("mcf|" + o.category + "|" + (o.reminder ? 1 : 0) + "|" + v.pid + "|" + v.al + "|" + v.name, 100) }]) }] });
        return botNewModal(o.category || "other", !!o.reminder, v);
      }
    }
    if (it.type === 3) {   // a button or a list on one of the bot's messages
      const id = String(d.custom_id || "");
      if (id.startsWith("mcf|")) { const [, cat, g, pid, al, ...nm] = id.split("|"); return botNewModal(cat, g === "1", { name: nm.join("|"), pid, al }); }
      const [, act, ns] = id.split(":"), n = act === "open" ? Math.round(+((d.values || [])[0])) : Math.round(+ns);
      if (act === "open") return view(n, 4);
      if (act === "ref") return view(n, it.message && it.message.components && it.message.components.length > 2 ? 7 : 4);
      if (act === "post") { const all = await stub.kvPrefix("mc:"), c = all.find((x) => x.n === n); return c ? Response.json({ type: 4, data: { content: botCaseText(c, all), allowed_mentions: { parse: [] } } }) : botSay("That case does not exist (any more)."); }
      if (act === "keep") return Response.json({ type: 7, data: { content: "Nothing was deleted.", flags: 64, components: [] } });
      if (act === "del" || act === "dely") {   // 🗑 Sherry 2027-01-01: "case的那個也要可以刪掉case". Same rule as on the officer page: admins only, and the case is kept on the server ("mcdel:")
        if (!admin) return botSay("Only an admin can delete a case. You can set its status to Closed instead. Nothing was deleted.");
        const c = await stub.kvGet(caseKey(n)); if (!c) return botSay("That case does not exist (any more).");
        if (act === "del") return Response.json({ type: 7, data: { content: "Delete the case **" + botCode(c) + "** (" + botCut(c.name || "?", 60) + ") with everything written in it? Closing it keeps it on the list of closed cases; deleting takes it off every list.", flags: 64, allowed_mentions: { parse: [] },
          components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, delete", custom_id: "mc:dely:" + n }, { type: 2, style: 2, label: "Keep", custom_id: "mc:ref:" + n }] }] } });
        const j = await call({ op: "del", n }); return j.ok ? Response.json({ type: 7, data: { content: "✓ The case **" + botCode(c) + "** was deleted.", flags: 64, allowed_mentions: { parse: [] }, components: [] } }) : failed(j);
      }
      if (act === "note") return botModal("mcu:note:" + n, botCode({ n }) + ": add an update", [botInput("text", "Update (a reply, what was decided…)", { long: true, max: 3000 })]);
      if (act === "warn") return botModal("mcu:warn:" + n, botCode({ n }) + ": warning sent", [botInput("at", "Date (YYYY-MM-DD, UTC)", { max: 10, value: botDay(Date.now()) }), botInput("ch", "Channel (in-game chat, Discord…)", { required: false, max: 40 })]);
      if (act === "edit") { const c = await stub.kvGet(caseKey(n)); if (!c) return botSay("That case does not exist (any more)."); if (!admin && !(c.by && c.by.id === user.id)) return botSay("Only the person who reported the case, or an admin, can edit its text. You can ➕ add an update instead."); return botModal("mcu:edit:" + n, botCode(c) + ": edit the text", [botInput("what", "What happened", { long: true, max: 3000, value: c.what && c.what.orig })]); }
      let set = null;
      if (act === "st") set = { st: (d.values || [])[0] }; else if (act === "cat") set = { cat: (d.values || [])[0] }; else if (act === "me") set = { h: "me" }; else if (act === "unwarn") set = { warn: null };
      else if (act === "g") { const c = await stub.kvGet(caseKey(n)); if (!c) return botSay("That case does not exist (any more)."); set = { g: !c.g }; }
      if (!set) return botSay("Unknown button.");
      const j = await call({ op: "upd", n, set }); return j.ok ? view(n, 7) : failed(j);
    }
    if (it.type === 5) {   // a filled form
      const id = String(d.custom_id || ""), f = {}; for (const row of d.components || []) for (const c of row.components || (row.component ? [row.component] : [])) f[c.custom_id] = String(c.value == null ? "" : c.value);
      if (id.startsWith("mcn:")) {
        const [, cat, g] = id.split(":"), pid = String(f.pid || "").replace(/\D/g, "");
        if (pid && !/^\d{5,12}$/.test(pid)) return botSay("The player ID is 5 to 12 digits. Nothing was saved — your text:\n" + botCut(f.what, 1500));
        const before = (await stub.kvPrefix("mc:")).filter((c) => c.st !== "closed" && botSame({ name: f.name, pid }, c));
        const dupNote = before.length ? " ⚠️ This player also has " + before.map(botCode).join(", ") + " not closed." : "", list = await botPicTake(stub, user.id);
        if (list.length && f.name.trim() && f.what.trim()) {   // 🖼️ with pictures: answer "working…" at once, fetch them, save, then put the case in place of that answer
          ctx.waitUntil((async () => { const imgs = await botPics(list), j = await call({ op: "add", name: f.name, pid, al: f.al, cat, g: g === "1", what: f.what, imgs });
            if (!j.ok) return botEdit(it, { content: botCut("⚠️ It could not be saved (" + (j.error || "error") + "). Your text:\n" + f.what, 1900) });
            const all = await stub.kvPrefix("mc:"), c = all.find((x) => x.n === j.case.n), v = c ? botCaseView(c, all) : { content: "" };
            return botEdit(it, { ...v, content: botCut("✓ Saved as " + botCode(j.case) + "." + botPicNote(list.length, imgs.length) + dupNote + "\n" + v.content, 1990) }); })().catch(() => botEdit(it, { content: botCut("Something went wrong on the server. Your text:\n" + f.what, 1900) })));
          return Response.json({ type: 5, data: { flags: 64 } });
        }
        const j = await call({ op: "add", name: f.name, pid, al: f.al, cat, g: g === "1", what: f.what });
        if (!j.ok) return failed(j);
        return view(j.case.n, 4, "✓ Saved as " + botCode(j.case) + "." + dupNote);
      }
      if (id.startsWith("mcu:")) {
        const [, act, ns] = id.split(":"), n = Math.round(+ns), fromView = !!(it.message && it.message.components && it.message.components.length > 2);
        const j = act === "note" ? await call({ op: "note", n, text: f.text }) : act === "edit" ? await call({ op: "upd", n, set: { what: f.what } }) : act === "warn" ? (/^\d{4}-\d\d-\d\d$/.test(f.at.trim()) ? await call({ op: "upd", n, set: { warn: { sent: true, at: f.at.trim(), ch: f.ch } } }) : { error: "the date must look like 2026-12-31" }) : { error: "bad request" };
        return j.ok ? view(n, fromView ? 7 : 4) : failed(j);
      }
    }
  } catch (e) { return botSay(isLimitErr(e) ? "The server's daily storage allowance is used up (it resets at 00:00 UTC). Nothing was saved — please try again later." : "Something went wrong on the server. Nothing was saved."); }
  return botSay("Unknown command.");
}
/* 🗳️ POLLS (2026-12-31, Sherry: polls in Discord, linked to the 💬 board — "poll running" and "poll results" shown there; both directions).
   One store for both sides: kv "poll:<number>" = { n, q, opts, named, multi, by, at, end, closed, votes: { <Discord id>: [option index] }, ch, msg }.
   Officers only: whoever may read the board may vote (on the board or with the buttons in Discord); whoever may post there may open one;
   the person who opened it or an admin closes it. A poll is named or anonymous, chosen when it is opened: an anonymous poll never gives
   out who voted what — not to the board, not to Discord, not to admins. Kept on the server only; never given to the AI. No names in this file. */
const pollKey = (n) => "poll:" + String(n).padStart(5, "0");
const pollLive = (p, now) => !p.closed && !(p.end && now > p.end);
const pollMay = (perms, id) => { if (roleOf(perms, id) === "admin") return "edit"; const u = perms && perms.users && perms.users[id], v = u && u.perms && u.perms.board; return v === "edit" || v === "view" ? v : "none"; };
const pollVoters = (perms) => [...new Set(ADMIN_IDS.concat(Object.keys((perms && perms.users) || {})))].filter((id) => pollMay(perms, id) !== "none" && ((perms.users && perms.users[id]) || ADMIN_IDS.includes(id)));
const pollName = (perms, id, p) => String((perms.users && perms.users[id] && perms.users[id].name) || (p.names && p.names[id]) || "?").slice(0, 40);
function pollOut(p, perms, me, now) {   // what a reader gets: counts always; names only in a named poll
  const votes = p.votes || {}, ids = Object.keys(votes).filter((id) => votes[id].length), all = pollVoters(perms);
  const o = { n: p.n, q: p.q, opts: p.opts, named: !!p.named, multi: !!p.multi, by: p.by, at: p.at, end: p.end || 0, live: pollLive(p, now), closedAt: p.closedAt || 0, disc: !!p.msg,
    counts: p.opts.map((_, i) => ids.filter((id) => votes[id].includes(i)).length), voted: ids.length, of: Math.max(all.length, ids.length), mine: (votes[me] || []).slice() };
  if (p.named) { o.who = p.opts.map((_, i) => ids.filter((id) => votes[id].includes(i)).map((id) => pollName(perms, id, p))); o.missing = all.filter((id) => !ids.includes(id)).map((id) => pollName(perms, id, p)); }
  return o;
}
function pollMake(body, by, now) {
  const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
  const q = clean(body.q, 200), opts = [...new Set((Array.isArray(body.opts) ? body.opts : String(body.opts || "").split(/\r?\n/)).map((x) => clean(x, 80)).filter(Boolean))].slice(0, 10);
  const hours = Math.round(+body.hours) || 0;
  if (!q || opts.length < 2) return null;
  return { q, opts, named: !!body.named, multi: !!body.multi, by, at: now, end: hours > 0 ? now + Math.min(hours, 24 * 60) * 3600000 : 0, closed: false, votes: {}, names: {} };
}
async function pollSave(stub, p) { if (!p.n) { const seq = (await stub.kvGet("pollseq")) || { n: 0 }; seq.n++; await stub.kvSet("pollseq", seq); p.n = seq.n; } await stub.kvSet(pollKey(p.n), p); return p; }
function pollVote(p, user, i, now) {   // false = closed or no such option
  if (!pollLive(p, now) || !(i >= 0 && i < p.opts.length)) return false;
  const cur = (p.votes[user.id] || []).slice(), has = cur.includes(i);
  p.votes[user.id] = p.multi ? (has ? cur.filter((x) => x !== i) : cur.concat(i).sort((a, b) => a - b)) : has ? [] : [i];
  if (p.named) { p.names = p.names || {}; p.names[user.id] = String(user.name || "").slice(0, 40); }
  return true;
}
/* the poll as a Discord message: the question, a line per option with its count (and the names in a named poll), buttons to vote */
// Sherry 2027-01-01: "開啟投票要@大家投票 … 投票結束後要@大家公布結果". A poll that opens in a channel starts with @everyone, and only that first post really notifies.
// Later rewrites of the same message keep the word but notify nobody. When it closes — by the button, on the board, or by its own time — the result is posted
// in that channel as a new message with @everyone (pollDone); p.ann marks that this was done, so it happens once. Polls closed before this existed are left alone.
const POLL_ANN_T = Date.UTC(2027, 0, 1, 8);
const pollTop = (counts) => { const m = Math.max(0, ...counts); return m > 0 ? counts.map((c, i) => (c === m ? i : -1)).filter((i) => i >= 0) : []; };
function pollResult(p, perms, now) {
  const o = pollOut(p, perms, "", now), top = pollTop(o.counts), L = ["@everyone", "📊 **Poll closed: " + o.q + "**"].concat(o.opts.map((t, i) => (i + 1) + ". " + t + " — **" + o.counts[i] + "**" + (o.named && o.who[i].length ? "  (" + botCut(o.who[i].join(", "), 300) + ")" : "")));
  L.push("", (top.length ? "Most votes: " + top.map((i) => o.opts[i]).join(" / ") + " · " : "") + o.voted + " of " + o.of + " officers voted" + (o.named && o.missing && o.missing.length ? " · not voted: " + botCut(o.missing.join(", "), 300) : ""));
  return { content: botCut(L.join("\n"), 1990), allowed_mentions: { parse: ["everyone"] } };
}
async function pollDone(env, stub, p, perms) { if (!env.DISCORD_BOT_TOKEN || !p.ch) return false; try { const r = await pollApi(env, "POST", "/channels/" + p.ch + "/messages", pollResult(p, perms, Date.now())); return r.ok; } catch (e) { return false; } }
async function pollTick(env) {   // the 10-minute timer: polls that ended by their own time, or were closed on the board
  if (!env.TIMERS) return; const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), now = Date.now(); let perms = null;
  if (env.DISCORD_BOT_TOKEN) for (const p of await stub.kvPrefix("poll:")) { if (pollLive(p, now) || p.ann || !p.ch || (p.closedAt || p.end || 0) < POLL_ANN_T) continue;
    perms = perms || withSeed(await stub.kvGet("perms")); p.ann = now; if (!p.closed) { p.closed = true; p.closedAt = p.end || now; } await stub.kvSet(pollKey(p.n), p); await pollDone(env, stub, p, perms); pollSync(env, null, p, perms); }
  if (env.KINGDOM_BOT_TOKEN) for (const p of await stub.kvPrefix("kdpoll:")) { if (pollLive(p, now) || p.ann || !p.ch || (p.closedAt || p.end || 0) < POLL_ANN_T) continue;
    p.ann = now; if (!p.closed) { p.closed = true; p.closedAt = p.end || now; } await stub.kvSet(kqKey(p.n), p); await kqDone(env, p, now);
    if (p.msg) { try { await kdApi(env, "PATCH", "/channels/" + p.ch + "/messages/" + p.msg, kqMsg(p, now)); } catch (e) {} } }
}
function pollMsg(p, perms, now, ping) {
  const o = pollOut(p, perms, "", now), cut = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + "…" : String(s));
  const lines = (o.live ? ["@everyone"] : []).concat(["🗳️ **" + o.q + "**"]).concat(o.opts.map((t, i) => (i + 1) + ". " + t + " — **" + o.counts[i] + "**" + (o.named && o.who[i].length ? "  (" + cut(o.who[i].join(", "), 300) + ")" : "")));
  lines.push("", o.voted + " of " + o.of + " officers voted · " + (o.named ? "named" : "anonymous") + " · " + (o.multi ? "several choices" : "one choice") + " · " + (o.live ? (o.end ? "closes <t:" + Math.floor(o.end / 1000) + ":R>" : "open until closed") : "**closed**") + " · poll " + o.n);
  const rows = [];
  if (o.live) { for (let i = 0; i < o.opts.length; i += 5) rows.push({ type: 1, components: o.opts.slice(i, i + 5).map((t, k) => ({ type: 2, style: 1, label: cut((i + k + 1) + ". " + t, 80), custom_id: "pv:" + o.n + ":" + (i + k) })) });
    rows.push({ type: 1, components: [{ type: 2, style: 2, label: "Close the poll", custom_id: "pv:" + o.n + ":close" }] }); }
  return { content: cut(lines.join("\n"), 1990), components: rows, allowed_mentions: { parse: ping && o.live ? ["everyone"] : [] } };
}
const pollApi = (env, method, path, body) => fetch("https://discord.com/api/v10" + path, { method, headers: { Authorization: "Bot " + env.DISCORD_BOT_TOKEN, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
async function pollPost(env, stub, p, perms) {   // a poll opened on the board goes to the channel chosen with /poll here
  const cfg = (await stub.kvGet("bot-cfg")) || {};
  if (!env.DISCORD_BOT_TOKEN || !/^\d{15,21}$/.test(cfg.pollCh || "")) return "no_channel";
  try { const r = await pollApi(env, "POST", "/channels/" + cfg.pollCh + "/messages", pollMsg(p, perms, Date.now(), true)); if (!r.ok) return "discord_" + r.status; const m = await r.json(); p.ch = cfg.pollCh; p.msg = String(m.id || ""); await stub.kvSet(pollKey(p.n), p); return ""; } catch (e) { return "discord"; }
}
async function pollDrop(env, ctx, stub, p, uid, now) {   // delete a poll (kept under "polldel:"), and take its message out of the Discord channel in the background
  await stub.kvSet("polldel:" + String(p.n).padStart(5, "0"), { ...p, delBy: uid, delAt: now }); await stub.kvDelPrefix(pollKey(p.n));
  if (env.DISCORD_BOT_TOKEN && p.ch && p.msg) { const job = pollApi(env, "DELETE", "/channels/" + p.ch + "/messages/" + p.msg).catch(() => {}); if (ctx && ctx.waitUntil) ctx.waitUntil(job); }
}
function pollSync(env, ctx, p, perms) {   // a vote on the board: the Discord message gets the new counts (in the background; a failure changes nothing)
  if (!env.DISCORD_BOT_TOKEN || !p.ch || !p.msg) return;
  const job = pollApi(env, "PATCH", "/channels/" + p.ch + "/messages/" + p.msg, pollMsg(p, perms, Date.now())).catch(() => {});
  if (ctx && ctx.waitUntil) ctx.waitUntil(job);
}
async function pollRoute(env, ctx, stub, user, body, token, perms) {
  const lvl = pollMay(perms, user.id), admin = roleOf(perms, user.id) === "admin", now = Date.now();
  if (lvl === "none") return json({ error: "no_access", token }, 403);
  const op = String(body.op || "list"), bad = () => json({ error: "bad request", token }, 400);
  const out = async (more = {}) => { const cfg = (await stub.kvGet("bot-cfg")) || {}; return json({ ok: true, token, polls: (await stub.kvPrefix("poll:")).map((p) => pollOut(p, perms, user.id, now)), edit: lvl === "edit", admin, canPost: !!(env.DISCORD_BOT_TOKEN && cfg.pollCh), ...more }); };
  if (op === "list") return out();
  if (op === "add") {
    if (lvl !== "edit") return json({ error: "view_only", token }, 403);
    const p = pollMake(body, { id: user.id, name: String(user.name || "").slice(0, 40) }, now); if (!p) return bad();
    await pollSave(stub, p); const why = body.post ? await pollPost(env, stub, p, perms) : "";
    return out({ made: p.n, ...(body.post ? { posted: !why, why } : {}) });
  }
  const p = await stub.kvGet(pollKey(Math.round(+body.n))); if (!p) return json({ error: "gone", token }, 404);
  if (op === "vote") { if (!pollVote(p, user, Math.round(+body.i), now)) return json({ error: "closed", token }, 400); await stub.kvSet(pollKey(p.n), p); pollSync(env, ctx, p, perms); return out(); }
  if (op === "close") { if (!admin && p.by.id !== user.id) return json({ error: "not_yours", token }, 403); if (pollLive(p, now)) { p.closed = true; p.closedAt = now; await stub.kvSet(pollKey(p.n), p); pollSync(env, ctx, p, perms); } return out(); }
  if (op === "del") { if (!admin && p.by.id !== user.id) return json({ error: "not_yours", token }, 403); await pollDrop(env, ctx, stub, p, user.id, now); return out(); }
  return bad();
}
/* 🗳️ the Discord side: /poll new (a form), /poll here (admins: the channel board-made polls go to), and the buttons on a poll */
async function botPoll(it, d, env, ctx, stub, perms, du) {
  const admin = roleOf(perms, du.id) === "admin", lvl = pollMay(perms, du.id), now = Date.now();
  if (lvl === "none") return botSay("Polls are for officers on the 👥 officer table with access to 💬 Board. Nothing was done.");
  let nm = ""; try { nm = (await stub.nameOf(du.id)) || ""; } catch (e) {}
  const user = { id: String(du.id), name: botCut(nm || (it.member && it.member.nick) || du.global_name || du.username || "?", 40) };
  if (it.type === 2) {
    const sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
    if (sub.name === "here") { if (!admin) return botSay("Only an admin can choose the poll channel.");
      const cfg = (await stub.kvGet("bot-cfg")) || {}; cfg.pollCh = String(it.channel_id || ""); await stub.kvSet("bot-cfg", cfg);
      return botSay("✓ Polls opened on the 💬 board will be posted in this channel. The bot must be able to see this channel and send messages here."); }
    if (sub.name === "list") {   // 📋 the polls again (Sherry 2026-12-31: "a poll must be callable again"): pick one and it is posted anew in this channel
      const all = (await stub.kvPrefix("poll:")).sort((a, b) => b.at - a.at), live = all.filter((p) => pollLive(p, now)), done = all.filter((p) => !pollLive(p, now)).slice(0, 10), pick = live.concat(done).slice(0, 25);
      if (!pick.length) return botSay("There is no poll yet. `/poll new` opens one.");
      const line = (p) => { const o = pollOut(p, perms, user.id, now); return "**" + botCut(o.q, 80) + "** — " + o.voted + " of " + o.of + " voted" + (o.live ? (o.end ? " · closes <t:" + Math.floor(o.end / 1000) + ":R>" : "") + (o.mine.length ? " · you voted" : " · **you have not voted**") : " · closed"); };
      return botSay((live.length ? "🗳️ Running (" + live.length + "):\n" + live.map(line).join("\n") : "🗳️ No poll is running.") + (done.length ? "\n\nFinished:\n" + done.map(line).join("\n") : ""),
        { components: [{ type: 1, components: [{ type: 3, custom_id: "pv:0:again", placeholder: "Post one in this channel again…", options: pick.map((p) => ({ label: botCut((pollLive(p, now) ? "🟢 " : "⚪ ") + p.q, 100), value: String(p.n) })) }] }]
          .concat(pick.some((p) => admin || p.by.id === user.id) ? [{ type: 1, components: [{ type: 3, custom_id: "pv:0:del", placeholder: "🗑 Delete a poll…", options: pick.filter((p) => admin || p.by.id === user.id).map((p) => ({ label: botCut((pollLive(p, now) ? "🟢 " : "⚪ ") + p.q, 100), value: String(p.n) })) }] }] : []) });
    }
    if (sub.name === "delete") {   // 🗑 its own command (Sherry 2027-01-01 looked for "poll delete" and did not find the second list under /poll list)
      const all = (await stub.kvPrefix("poll:")).sort((a, b) => b.at - a.at), mine = all.filter((p) => admin || p.by.id === user.id).slice(0, 25);
      if (!mine.length) return botSay(all.length ? "There is no poll you may delete: only the person who opened a poll, or an admin, can delete it." : "There is no poll yet.");
      return botSay("🗑 Which poll? You are asked once more before it is deleted.", { components: [{ type: 1, components: [{ type: 3, custom_id: "pv:0:del", placeholder: "Delete a poll…", options: mine.map((p) => ({ label: botCut((pollLive(p, now) ? "🟢 " : "⚪ ") + p.q, 100), value: String(p.n) })) }] }] });
    }
    if (lvl !== "edit") return botSay("You can vote, but opening a poll needs the edit right on 💬 Board (👥 table).");
    return botModal("pvn:" + (o.anonymous ? 0 : 1) + ":" + (o.several ? 1 : 0) + ":" + (Math.round(+o.hours) || 0), "New poll", [botInput("q", "Question", { max: 200 }), botInput("opts", "Options, one per line (2 to 10)", { long: true, max: 900 })]);
  }
  if (it.type === 5) {
    const f = {}; for (const row of d.components || []) for (const c of row.components || []) f[c.custom_id] = String(c.value == null ? "" : c.value);
    const [, named, multi, hours] = String(d.custom_id).split(":"), p = pollMake({ q: f.q, opts: f.opts, named: named === "1", multi: multi === "1", hours }, user, now);
    if (!p) return botSay("A poll needs a question and at least two options (one per line). Nothing was saved — your text:\n" + botCut(f.q + "\n" + f.opts, 1500));
    p.ch = String(it.channel_id || ""); await pollSave(stub, p);
    if (ctx && ctx.waitUntil && it.application_id && it.token) ctx.waitUntil((async () => {   // which message it became, so a vote on the board can update it
      await new Promise((r) => setTimeout(r, 1500)); const r = await fetch("https://discord.com/api/v10/webhooks/" + it.application_id + "/" + it.token + "/messages/@original"); if (!r.ok) return;
      const m = await r.json(), cur = await stub.kvGet(pollKey(p.n)); if (cur && m.id) { cur.msg = String(m.id); await stub.kvSet(pollKey(p.n), cur); } })().catch(() => {}));
    return Response.json({ type: 4, data: pollMsg(p, perms, now, true) });
  }
  if (it.type === 3) {
    const [, ns, act] = String(d.custom_id).split(":"), p = await stub.kvGet(pollKey(Math.round(+(act === "again" || act === "del" ? (d.values || [])[0] : ns)))); if (!p) return botSay("This poll does not exist any more.");
    if (act === "del" || act === "delyes" || act === "delno") {   // 🗑 Sherry 2027-01-01: delete from Discord too; the person who opened it or an admin, asked first, and its message in the channel goes with it
      if (!admin && p.by.id !== user.id) return botSay("Only the person who opened the poll, or an admin, can delete it.");
      if (act === "delno") return Response.json({ type: 7, data: { content: "Nothing was deleted.", flags: 64, components: [] } });
      if (act === "del") return Response.json({ type: 7, data: { content: "Delete the poll **" + botCut(p.q, 150) + "**" + (pollLive(p, now) ? " (it is still running)" : "") + "? Its votes and its message in the channel are removed. This cannot be undone.", flags: 64, allowed_mentions: { parse: [] },
        components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, delete", custom_id: "pv:" + p.n + ":delyes" }, { type: 2, style: 2, label: "Keep", custom_id: "pv:" + p.n + ":delno" }] }] } });
      await pollDrop(env, ctx, stub, p, user.id, now);
      return Response.json({ type: 7, data: { content: "✓ The poll **" + botCut(p.q, 150) + "** was deleted.", flags: 64, allowed_mentions: { parse: [] }, components: [] } });
    }
    if (act === "again") {   // a fresh message with the poll as it stands; from now on this is the one that follows votes made on the board
      p.ch = String(it.channel_id || p.ch || ""); p.msg = ""; await stub.kvSet(pollKey(p.n), p);
      if (ctx && ctx.waitUntil && it.application_id && it.token) ctx.waitUntil((async () => { await new Promise((r) => setTimeout(r, 1500)); const r = await fetch("https://discord.com/api/v10/webhooks/" + it.application_id + "/" + it.token + "/messages/@original"); if (!r.ok) return; const m = await r.json(), cur = await stub.kvGet(pollKey(p.n)); if (cur && m.id && !cur.msg) { cur.msg = String(m.id); await stub.kvSet(pollKey(p.n), cur); } })().catch(() => {}));
      return Response.json({ type: 4, data: pollMsg(p, perms, now, true) });
    }
    if (it.message && it.message.id && (!p.msg || !p.ch)) { p.msg = String(it.message.id); p.ch = String(it.channel_id || p.ch || ""); }
    if (act === "close") { if (!admin && p.by.id !== user.id) return botSay("Only the person who opened the poll, or an admin, can close it.");
      if (pollLive(p, now)) { p.closed = true; p.closedAt = now; p.ann = now; if (ctx && ctx.waitUntil) ctx.waitUntil(pollDone(env, stub, { ...p }, perms).catch(() => {})); } }   // 📊 the result goes to the channel with @everyone
    else if (!pollVote(p, user, Math.round(+act), now)) { await stub.kvSet(pollKey(p.n), p); return Response.json({ type: 7, data: pollMsg(p, perms, now) }); }   // closed meanwhile: the message shows it
    await stub.kvSet(pollKey(p.n), p);
    return Response.json({ type: 7, data: pollMsg(p, perms, now) });
  }
  return botSay("Unknown command.");
}
/* 📅 EVENTS in Discord (2026-12-31, Sherry: "what events are on, which day, what time UTC"). Source: data/calendar.json — the home-page
   calendar as data (next 42 days, written 4× a day by the game-events job; exactly what members see). /events show = today and the next days;
   /events here (admins) = this channel gets one post a day after the reset and a line about an hour before each set time; /events off stops it.
   The 10-minute timer does the posting, so "an hour before" means 50–65 minutes. All times UTC. */
const EV_DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], EV_LANGS = { "zh-TW": "zh", "zh-CN": "zh", ko: "ko", "pt-BR": "pt", de: "de", fr: "fr", tr: "tr", id: "id", ru: "ru", th: "th", "es-ES": "es", "es-419": "es" };
const EV_QUIET = ["bear-hunt", "eternity-reach"];   // no line before these (Sherry 2026-12-31: "Bear trap 不用", Eternity's Reach "這個不要"); they stay in the daily post
/* ⏱️ SETTING AN EVENT'S TIMES FROM DISCORD (Sherry 2026-12-31: "a button on the day's post to set whether the time changes … keep it in step
   with the site"). The times live in the site file data/event-times.json, which the Worker cannot write — so it starts the GitHub job
   event-times.yml (the same token as the on-time jobs), which writes the file and the calendar; the site follows in about 2–3 minutes.
   The text is the one the ⏰ fields of 📅 Events take: "13:00, 22:00" · "19:00@3" = only on day 3 of the event · "NXS" / "nxs" after a time. */
const EV_SET = [["viking-vengeance", "🧯 Viking Vengeance"], ["cesares-fury", "🗡️ Cesares Fury"], ["swordland-showdown", "⚔️ Swordland Showdown"], ["tri-alliance-clash", "🔱 Tri-Alliance Clash"]];
function evParseTimes(txt) {   // → { times, timeDays?, tags? } or null
  const parts = String(txt || "").replace(/\s*@\s*/g, "@").split(/[,，;\s]+/).filter(Boolean), out = [];
  for (const p0 of parts) { if (/^(NXS|nxs|nXs)$/.test(p0) || /^L[1-3]$/i.test(p0)) { if (out.length) out[out.length - 1][2] = /^L/i.test(p0) ? p0.toUpperCase() : p0; continue; }   // an alliance, or a Legion (L1 / L2 / L3), after a time tags it
    const p = p0.replace(/[：.．]/g, ":").replace(/^(\d{1,2})(\d{2})(?=@|$)/, "$1:$2"), x = p.match(/^(\d{1,2})(?::(\d{2}))?(?:@(\d{1,2}))?$/);
    if (!x || +x[1] > 23 || +(x[2] || 0) > 59 || (x[3] != null && (+x[3] < 1 || +x[3] > 14))) return null;
    out.push([String(+x[1]).padStart(2, "0") + ":" + (x[2] || "00"), x[3] != null ? +x[3] : null, ""]); }
  if (!out.length || out.length > 12) return null;
  out.sort((a, b) => a[0].localeCompare(b[0]) || (a[1] || 0) - (b[1] || 0));
  const r = { times: out.map((o) => o[0]) }; if (out.some((o) => o[1] != null)) r.timeDays = out.map((o) => o[1]); if (out.some((o) => o[2])) r.tags = out.map((o) => o[2]);
  return r;
}
const evShowTimes = (ET, k) => { const T = Array.isArray(ET && ET[k]) ? ET[k] : [], td = ((ET && ET.timeDays) || {})[k], g = ((ET && ET.tags) || {})[k]; return T.map((t, i) => t + (Array.isArray(td) && td[i] ? "@" + td[i] : "") + (Array.isArray(g) && g[i] ? " " + g[i] : "")).join(", "); };
const evIso = (t) => new Date(t).toISOString().slice(0, 10);
const evName = (e, lang) => (e.emoji ? e.emoji + " " : "") + String((e.name && (e.name[lang] || e.name.en)) || e.id);
// Sherry 2027-01-01: a reminder for "19:00 Viking Vengeance" came up that was the second alliance's time. The calendar file has the times of both
// alliances without their tags, so the tags are read from event-times.json. She wants those times kept but marked ("標nxs"): → "nxs" / "nXs" for a
// time that is only the second alliance's (or the farm's), "" for NXS, untagged, or a time both share.
function evTag(et, id, n, tm) {
  const ts = et && Array.isArray(et[id]) ? et[id] : null, tg = et && et.tags && et.tags[id], td = et && et.timeDays && et.timeDays[id];
  if (!ts || !Array.isArray(tg)) return "";
  const hit = ts.map((t, i) => i).filter((i) => ts[i] === tm && (!Array.isArray(td) || td[i] == null || td[i] === n));
  return !hit.length || hit.some((i) => !tg[i] || tg[i] === "NXS") ? "" : String(tg[hit[0]]).replace(/^L([1-3])$/, "Legion $1");   // Sherry 2027-01-02: "有分legion的可以顯示出來"
}
// Sherry 2027-01-02: "時間有辦法讓他顯示對方的當地時間嗎" → Discord shows <t:…:t> in each reader's own time
const evLocal = (day, tm) => { const t = Date.parse(day + "T" + tm + ":00Z"); return isNaN(t) ? "" : " / <t:" + Math.floor(t / 1000) + ":t>"; };
// Sherry 2027-01-02: "KvK prep結束應該也要有提醒 因為需要shield 是在10:00 UTC的時候" → on KvK's battle day a set time of its own, 10:00 UTC:
// it stands in the day's list and gets the line about an hour before, like every set time. (Castle Battle's 12:00 is on the calendar and had both all along.)
const EV_SHIELD = { id: "kvk-shield", emoji: "🛡️", name: { en: "KvK prep ends — shields up", zh: "KvK 備戰結束 — 開護盾" }, days: 1, fightDays: [] };
const evOn = (cal, day) => { const on = ((cal && cal.events) || []).filter((e) => e.start <= day && day <= e.end).map((e) => { const n = Math.round((Date.parse(day) - Date.parse(e.start)) / 86400000) + 1; return { e, n, times: (e.times && e.times[n]) || [], tag: (tm) => evTag(cal.et, e.id, n, tm), fight: (e.fightDays || []).includes(n) }; });
  return on.some((x) => x.e.id === "kvk" && x.fight) ? on.concat({ e: EV_SHIELD, n: 1, times: ["10:00"], tag: () => "", fight: false }) : on; };
// Sherry 2027-01-02: the list was "全部擠在一起有點難看"; grouping by kind was tried the same day and looked "有點亂亂的" →
// "可以有幾之幾天 我覺得全部單純列出來不分類確實不錯": one event a line with day n/N, no groups. Set times stay on top.
function evDayText(cal, day, lang, label) {
  const on = evOn(cal, day), L = ["**" + EV_DOW[new Date(day + "T00:00:00Z").getUTCDay()] + " " + day + "**" + (label ? " — " + label : "")];
  const timed = on.filter((x) => x.times.length), rest = on.filter((x) => !x.times.length), dn = (x) => (x.e.days > 1 ? " " + x.n + "/" + x.e.days : "");
  timed.sort((a, b) => a.times[0].localeCompare(b.times[0])).forEach((x) => L.push("⏰ " + evName(x.e, lang) + dn(x) + " — " + x.times.map((tm) => "**" + tm + " UTC**" + evLocal(day, tm) + (x.tag(tm) ? " (" + x.tag(tm) + ")" : "")).join(" · ")));
  // the rest: those that start today first, then by how many days are left
  rest.sort((a, b) => (a.n === 1 ? 0 : 1) - (b.n === 1 ? 0 : 1) || (a.e.days - a.n) - (b.e.days - b.n)).forEach((x) => L.push("• " + evName(x.e, lang) + dn(x) + (x.fight && x.e.days > 1 && (x.e.fightDays || []).length < x.e.days ? " — battle day" : "")));
  if (cal.sb && cal.sb.day === day) L.splice(1, 0, "🏯 Sanctuary Battle — " + cal.sb.rows.map((r) => "**" + r[0] + " UTC**" + evLocal(day, r[0]) + " " + r[1] + (r[2] ? " (" + r[2] + ")" : "")).join(" · "));   // the final times set on the site or with /sanctuary
  if (L.length === 1) L.push("(nothing on the calendar)");
  return L.join("\n");
}
function evText(cal, days, lang, now) {
  const t0 = Math.floor(now / 86400000) * 86400000, out = [];
  for (let i = 0; i < days; i++) out.push(evDayText(cal, evIso(t0 + i * 86400000), lang, i === 0 ? "today" : i === 1 ? "tomorrow" : ""));
  let s = "📅 All times UTC — now " + new Date(now).toISOString().slice(11, 16) + " UTC\n\n" + out.join("\n\n");
  return s.length > 1950 ? s.slice(0, 1949) + "…" : s;
}
function evSoon(cal, now) {   // the set times that start within the next 65 minutes: [{ key, at, time, names }]
  const t0 = Math.floor(now / 86400000) * 86400000, by = new Map();
  for (const d of [t0, t0 + 86400000]) for (const x of evOn(cal, evIso(d))) for (const tm of EV_QUIET.includes(x.e.id) ? [] : x.times) { const m = /^(\d\d):(\d\d)$/.exec(tm); if (!m) continue;
    const at = d + (+m[1] * 60 + +m[2]) * 60000; if (at - now <= 0 || at - now > 65 * 60000) continue;
    const key = evIso(d) + " " + tm; if (!by.has(key)) by.set(key, { key, at, time: tm, ids: [], names: [] }); const g = by.get(key); if (!g.ids.includes(x.e.id)) { g.ids.push(x.e.id); g.names.push(evName(x.e, "en") + (x.tag(tm) ? " (" + x.tag(tm) + ")" : "")); } }
  if (cal.sb) { const d = Date.parse(cal.sb.day + "T00:00:00Z"); for (const r of cal.sb.rows) { const m = /^(\d\d):(\d\d)$/.exec(r[0]); if (!m) continue; const at = d + (+m[1] * 60 + +m[2]) * 60000; if (at - now <= 0 || at - now > 65 * 60000) continue;
    const key = cal.sb.day + " " + r[0]; if (!by.has(key)) by.set(key, { key, at, time: r[0], ids: [], names: [] }); by.get(key).names.push("🏯 Sanctuary Battle " + r[1] + (r[2] ? " (" + r[2] + ")" : "")); } }
  return [...by.values()].sort((a, b) => a.at - b.at);
}
// ───────────────────────── 📋 EVENT GUIDES FROM DISCORD (NXS bot, 2027-01-01) ─────────────────────────
// Sherry: "我希望event guides也可以透過這種方式被抓出來和存進去 … 就好像目前網站上那樣 活動 標題 貼上去的內容". The guides are the events' in-game messages
// on 📅 Events (data/events-x7k2p9.json → events[].ingame = [{ title, text }]); a line with only --- in a text starts the next chat message.
// Reading: the file, decrypted here. Writing: the Worker cannot write a site file, so guide-edit.yml is started with the request ENCRYPTED (its
// inputs show in the public log); the site follows in 2–3 minutes. Until then the change is remembered here (kv gd-pend) so the bot shows it at once.
const gdParts = (text) => String(text == null ? "" : text).split(/\r?\n[ \t]*-{3,}[ \t]*(?:\r?\n|$)/).map((x) => x.trim()).filter(Boolean);
const gdHash = (t) => { let h = 5381; for (const c of String(t)) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const gdSlug = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const gdName = (e, lang) => ((e.emoji ? e.emoji + " " : "") + ((lang === "zh" && e.zh) || e.en || e.zh || e.id)).trim();
async function gdLoad(env, stub) {   // → [event] with the changes made in Discord in the last 15 minutes laid over the file
  let evs = []; try { const f = JSON.parse(await getText("data/events-x7k2p9.json")), dd = await openData(f.data, env); evs = ((dd && dd.events) || []).filter((e) => e && e.id).map((e) => ({ id: String(e.id), en: e.en || "", zh: e.zh || "", emoji: e.emoji || "", ingame: (Array.isArray(e.ingame) ? e.ingame : []).map((g) => ({ title: String((g && g.title) || ""), text: String((g && g.text) || "") })) })); } catch (e) { return null; }
  const pend = (((await stub.kvGet("gd-pend")) || {}).list || []).filter((x) => Date.now() - x.at < 15 * 60000);
  for (const x of pend) { const e = evs.find((v) => v.id === x.ev); if (!e) continue; const i = e.ingame.findIndex((g) => g.title.trim().toLowerCase() === x.title.toLowerCase());
    if (x.op === "del") { if (i >= 0) e.ingame.splice(i, 1); } else if (i >= 0) e.ingame[i] = { title: x.title, text: x.text }; else e.ingame.push({ title: x.title, text: x.text }); }
  return evs;
}
function gdFill(cal, e, text, now) {   // {date:+N} → "Nov 25", counted from the start of the run that is on now or comes next (as on the site)
  if (!/\{date:/i.test(text)) return text;
  const today = new Date(now).toISOString().slice(0, 10), runs = ((cal && cal.events) || []).filter((r) => (gdSlug(r.id) === gdSlug(e.id) || gdSlug(r.name && r.name.en) === gdSlug(e.en || e.id)) && r.end >= today).sort((a, b) => (a.start < b.start ? -1 : 1));
  if (!runs.length) return text; const st = Date.parse(runs[0].start + "T00:00:00Z"), M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return text.replace(/\{date:\s*([+-]?\d{1,3})\s*\}/gi, (m, n) => { const d = new Date(st + parseInt(n, 10) * 86400000); return M[d.getUTCMonth()] + " " + d.getUTCDate(); });
}
function gdBody(e, g, cal, lang, now) {   // the guide as it is pasted into the game: one block per chat message
  const P = gdParts(gdFill(cal, e, g.text, now)), L = ["📋 **" + gdName(e, lang) + " · " + (g.title || "In-game message") + "**"];
  P.forEach((tx, i) => { const n = [...tx].length; L.push("-# " + (P.length > 1 ? (i + 1) + "/" + P.length + " · " : "") + n + " characters" + (n > 512 ? " ⚠️ over the game's 512" : ""), "```\n" + tx.replace(/```/g, "ˋˋˋ") + "\n```"); });
  if (/\{date:/i.test(P.join(""))) L.push("-# The {date:…} codes stay as they are: this event has no dates on the calendar just now.");
  return botCut(L.join("\n"), 1990);
}
async function gdSend(env, stub, req) {   // start the job that writes the file, and remember the change meanwhile
  if (!env.GH_DISPATCH_TOKEN || !env.DATA_KEY) return "The server cannot start the job that saves the guides (a key is missing).";
  let st = 0; try { st = (await fetch("https://api.github.com/repos/NXSguides/Kingshot_guideline_NXS/actions/workflows/guide-edit.yml/dispatches", { method: "POST", headers: { Authorization: `Bearer ${env.GH_DISPATCH_TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "nxs-ai-worker", "Content-Type": "application/json" }, body: JSON.stringify({ ref: "main", inputs: { p: await blSeal(env, req) } }) })).status; } catch (e) {}
  if (st !== 204) return "The job that saves the guides could not be started (GitHub answered " + (st || "nothing") + ").";
  try { const cur = (((await stub.kvGet("gd-pend")) || {}).list || []).filter((x) => Date.now() - x.at < 15 * 60000); await stub.kvSet("gd-pend", { list: cur.concat([{ op: req.op, ev: req.ev, title: req.title, text: req.text || "", at: Date.now() }]).slice(-20) }); } catch (e) {}
  return "";
}
async function botGuide(it, d, env, ctx, stub, perms, du) {
  const uid = String(du.id), lang = EV_LANGS[it.locale] === "zh" ? "zh" : "en", cid = String(d.custom_id || ""), now = Date.now();
  if (!roleOf(perms, uid)) return it.type === 4 ? Response.json({ type: 8, data: { choices: [] } }) : botSay("This is for officers on the 👥 officer table. Nothing was done.");
  const mayEdit = canEdit(perms, uid, "events"), noEdit = () => botSay("Saving or deleting a guide needs the edit right on 📅 Events (👥 table). Nothing was changed."), evs = await gdLoad(env, stub);
  if (!evs) return it.type === 4 ? Response.json({ type: 8, data: { choices: [] } }) : botSay("The events could not be read just now. Please try again in a few minutes.");
  const findEv = (v) => { const q = String(v || "").trim(); if (!q) return null; const m = /^#(.+)$/.exec(q); return (m && evs.find((e) => e.id === m[1])) || evs.find((e) => e.id === q || gdName(e, "en").toLowerCase() === q.toLowerCase()) || evs.find((e) => (e.en + " " + e.zh + " " + e.id).toLowerCase().includes(q.toLowerCase())) || null; };
  const findG = (e, v) => { const q = String(v || "").trim().toLowerCase(), m = /^#(\d+)$/.exec(q); return m ? +m[1] : q ? e.ingame.findIndex((g) => g.title.toLowerCase() === q) >= 0 ? e.ingame.findIndex((g) => g.title.toLowerCase() === q) : e.ingame.findIndex((g) => g.title.toLowerCase().includes(q)) : -1; };
  const by = botCut((it.member && it.member.nick) || du.global_name || du.username || "?", 40), later = " The site follows in about 2–3 minutes.";
  const view = async (e, i, type, note) => { const g = e.ingame[i]; if (!g) return botSay("That guide is not there (any more)."); const cal = await evCal(), tail = ":" + e.id + ":" + i + ":" + gdHash(g.title);
    return Response.json({ type, data: { content: botCut((note ? note + "\n" : "") + gdBody(e, g, cal, lang, now), 1990), flags: 64, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [{ type: 2, style: 2, label: "📣 Post in channel", custom_id: "gd:p" + tail }].concat(mayEdit ? [{ type: 2, style: 2, label: "✏️ Edit", custom_id: "gd:e" + tail }, { type: 2, style: 2, label: "➕ Add a message", custom_id: "gd:a" + tail }, { type: 2, style: 4, label: "🗑 Delete", custom_id: "gd:x" + tail }] : []) }] } }); };
  const list = (e, type, note) => (e.ingame.length === 1 && !note ? view(e, 0, type) : Response.json({ type, data: { content: botCut((note ? note + "\n" : "") + "📋 **" + gdName(e, lang) + "** — " + (e.ingame.length ? e.ingame.length + " guide(s)\n" + e.ingame.map((g) => "• " + (g.title || "In-game message") + " — " + gdParts(g.text).length + " message(s)").join("\n") : "no guide yet. `/guide save` writes one."), 1990), flags: 64, allowed_mentions: { parse: [] },
    components: e.ingame.length ? [{ type: 1, components: [{ type: 3, custom_id: "gd:o:" + e.id, placeholder: "Open a guide…", options: e.ingame.slice(0, 25).map((g, i) => ({ label: botCut(g.title || "In-game message " + (i + 1), 100), value: String(i) })) }] }] : [] } }));
  const form = (e, add, title, text) => botModal("gds:" + e.id + ":" + (add ? 1 : 0), botCut((add ? "Add a message · " : "Guide · ") + gdName(e, "en"), 45), [botInput("title", add ? "Title of the guide it is added to" : "Title (an existing title replaces that guide)", { max: 80, value: title || "" }), botInput("text", add ? "The next message" : "Text (a line with only --- = next message)", { long: true, max: 4000, value: text || "" })]);
  const ask = (e, i) => ({ content: "Delete the guide **" + botCut(e.ingame[i].title || "In-game message", 100) + "** of " + gdName(e, lang) + "? It is taken off the site too.", flags: 64, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, delete", custom_id: "gd:y:" + e.id + ":" + i + ":" + gdHash(e.ingame[i].title) }, { type: 2, style: 2, label: "Keep", custom_id: "gd:k:" + e.id + ":" + i + ":" + gdHash(e.ingame[i].title) }] }] });
  if (it.type === 4) {   // suggestions: events by name, then that event's guides
    const sub = (d.options || [])[0] || {}, f = (sub.options || []).find((x) => x.focused) || {}, q = String(f.value || "").trim().toLowerCase();
    if (f.name === "guide") { const e = findEv(((sub.options || []).find((x) => x.name === "event") || {}).value); return Response.json({ type: 8, data: { choices: (e ? e.ingame : []).map((g, i) => [g, i]).filter(([g]) => !q || g.title.toLowerCase().includes(q)).slice(0, 25).map(([g, i]) => ({ name: botCut(g.title || "In-game message " + (i + 1), 100), value: "#" + i })) } }); }
    const sc = (e) => (e.ingame.length ? 0 : 1);
    return Response.json({ type: 8, data: { choices: evs.filter((e) => !q || (e.en + " " + e.zh + " " + e.id).toLowerCase().includes(q)).sort((a, b) => sc(a) - sc(b)).slice(0, 25).map((e) => ({ name: botCut(gdName(e, lang) + (e.ingame.length ? " · 📋 " + e.ingame.length : ""), 100), value: "#" + e.id })) } });
  }
  if (it.type === 2 && d.type === 3) {   // right-click a message → Apps → Save as event guide: the text waits while the event is picked
    if (!mayEdit) return noEdit(); const m = (d.resolved && d.resolved.messages && d.resolved.messages[d.target_id]) || {}, txt = String(m.content || "").trim();
    if (!txt) return botSay("That message has no text. Nothing was saved.");
    await stub.kvSet("botgd:" + uid, { at: now, text: txt.slice(0, 4000) });
    const cal = await evCal(), today = new Date(now).toISOString().slice(0, 10), soon = (e) => { const r = ((cal && cal.events) || []).filter((x) => (gdSlug(x.id) === gdSlug(e.id) || gdSlug(x.name && x.name.en) === gdSlug(e.en || e.id)) && x.end >= today).map((x) => x.start).sort()[0]; return r || "9999"; };
    const pick = evs.slice().sort((a, b) => (soon(a) < soon(b) ? -1 : soon(a) > soon(b) ? 1 : 0)).slice(0, 25);
    return botSay("📋 Which event is this guide for? (the events that are on or come next are first; for another one use `/guide save`)", { components: [{ type: 1, components: [{ type: 3, custom_id: "gd:m:0", placeholder: "Event…", options: pick.map((e) => ({ label: botCut(gdName(e, lang), 100), value: e.id })) }] }] });
  }
  if (it.type === 2) {
    const sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value])), e = findEv(o.event);
    if (!e) return botSay("No event matches “" + botCut(String(o.event || ""), 60) + "”: pick it from the suggestions. Nothing was changed.");
    if (sub.name === "show") { const i = o.guide ? findG(e, o.guide) : -1; return i >= 0 ? view(e, i, 4) : list(e, 4); }
    if (!mayEdit) return noEdit();
    if (sub.name === "save") return form(e, !!o.add, "", "");
    if (sub.name === "delete") { const i = findG(e, o.guide); return i >= 0 && e.ingame[i] ? Response.json({ type: 4, data: ask(e, i) }) : botSay("No such guide in " + gdName(e, lang) + ": pick it from the suggestions. Nothing was deleted."); }
    return botSay("Unknown command.");
  }
  if (it.type === 3) {
    const [, act, evid, is, h] = cid.split(":"), vals = (d.values || []).map(String);
    if (act === "m") { if (!mayEdit) return noEdit(); const e = evs.find((x) => x.id === vals[0]); if (!e) return botSay("That event is not there (any more).");   // the event is picked → new guide, or the next message of one that exists
      return Response.json({ type: 7, data: { content: "📋 **" + gdName(e, lang) + "** — a new guide, or the next message of a guide that is there (for “1/2” and “2/2”)?", flags: 64, components: [{ type: 1, components: [{ type: 3, custom_id: "gd:n:" + e.id, placeholder: "Where does it go…", options: [{ label: "➕ A new guide", value: "new" }].concat(e.ingame.slice(0, 24).map((g, i) => ({ label: botCut("Add as the next message of: " + (g.title || "In-game message " + (i + 1)), 100), value: String(i) }))) }] }] } }); }
    const e = evs.find((x) => x.id === evid); if (!e) return botSay("That event is not there (any more).");
    if (act === "n") { if (!mayEdit) return noEdit(); const st = await stub.kvGet("botgd:" + uid), txt = st && now - st.at < 30 * 60000 ? st.text : "", g = vals[0] === "new" ? null : e.ingame[Math.round(+vals[0])]; return form(e, !!g, g ? g.title : "", txt); }
    if (act === "o") return view(e, Math.round(+vals[0]), 4);
    const i = Math.round(+is), g = e.ingame[i]; if (!g || gdHash(g.title) !== h) return botSay("That guide was changed or deleted meanwhile. Open it again with `/guide show`.");
    if (act === "p") return Response.json({ type: 4, data: { content: gdBody(e, g, await evCal(), "en", now), allowed_mentions: { parse: [] } } });
    if (act === "k") return view(e, i, 7);
    if (!mayEdit) return noEdit();
    if (act === "e") return form(e, false, g.title, g.text);
    if (act === "a") return form(e, true, g.title, "");
    if (act === "x") return Response.json({ type: 7, data: ask(e, i) });
    if (act === "y") { const err = await gdSend(env, stub, { op: "del", ev: e.id, title: g.title, by }); return err ? botSay(err + " Nothing was deleted.") : Response.json({ type: 7, data: { content: "✓ The guide **" + botCut(g.title || "In-game message", 100) + "** of " + gdName(e, lang) + " is being deleted." + later, flags: 64, allowed_mentions: { parse: [] }, components: [] } }); }
    return botSay("Unknown button.");
  }
  if (it.type === 5) {
    if (!mayEdit) return noEdit();
    const f = {}; for (const row of d.components || []) for (const c of row.components || (row.component ? [row.component] : [])) f[c.custom_id] = String(c.value == null ? "" : c.value);
    const [, evid, add] = cid.split(":"), e = evs.find((x) => x.id === evid), title = String(f.title || "").replace(/\s+/g, " ").trim().slice(0, 80), text = String(f.text || "").replace(/\r/g, "").trim(), keep = "\nYour text:\n" + botCut(text, 1400);
    if (!e) return botSay("That event is not there (any more). Nothing was saved." + keep);
    if (!title || !text) return botSay("A guide needs a title and a text. Nothing was saved." + keep);
    const i = e.ingame.findIndex((g) => g.title.trim().toLowerCase() === title.toLowerCase());
    if (add === "1" && i < 0) return botSay("There is no guide “" + botCut(title, 80) + "” in " + gdName(e, lang) + " to add a message to. Nothing was saved." + keep);
    if (i < 0 && e.ingame.length >= 40) return botSay("This event has 40 guides already. Nothing was saved." + keep);
    const full = (add === "1" ? e.ingame[i].text.trim() + "\n---\n" + text : text).slice(0, 4000), err = await gdSend(env, stub, { op: "set", ev: e.id, title: i >= 0 ? e.ingame[i].title : title, text: full, by });
    if (err) return botSay(err + " Nothing was saved." + keep);
    try { await stub.kvDelPrefix("botgd:" + uid); } catch (er) {}
    if (i >= 0) e.ingame[i] = { title: e.ingame[i].title, text: full }; else e.ingame.push({ title, text: full });
    const long = gdParts(full).filter((x) => [...x].length > 512).length;
    return view(e, i >= 0 ? i : e.ingame.length - 1, it.message ? 7 : 4, "✓ " + (add === "1" ? "Added as the next message." : i >= 0 ? "The guide was replaced." : "Saved as a new guide.") + later + (long ? " ⚠️ " + long + " message(s) are over the game's 512 characters: put a line with only --- where it should be cut." : ""));
  }
  return botSay("Unknown command.");
}

// ───────────────────────── 🏯 SANCTUARY BATTLE FROM DISCORD (NXS bot, 2027-01-01) ─────────────────────────
// Sherry: "我希望如果我整個流程連在discord上面都可以完成會更好" — the 🗂️ workspace's 🏯 card, in Discord: what we signed up for, the hours, on Friday the
// final times, and the two texts for the game. It edits the SAME data as the card (the asker's own page, ws:<id>.sb), so the site follows; nothing
// else of the page is read or shown. The final times are also kept apart (kv sb-times) for the event posts, and the distances come from the site,
// which works them out from the map (kv sb-geo, sent by the workspace page) — so the text here is the same as the one on the site.
const SBT_P1 = Date.UTC(2026, 8, 26), SBT_WK = 7 * 86400000, SBT_ALL = ["F1", "F2", "F3", "F4"].concat(Array.from({ length: 12 }, (_, i) => "S" + (i + 1))), SBT_SLOTS = ["03:00", "09:00", "13:00", "14:00", "17:00"];
const sbtWeek = (now) => Math.floor((now - SBT_P1) / SBT_WK), sbtFri = (now) => SBT_P1 + sbtWeek(now) * SBT_WK + 6 * 86400000, sbtOrd = (a, b) => SBT_ALL.indexOf(a) - SBT_ALL.indexOf(b);
const sbtS = (sb, a) => (a === "x" ? sb.xs || {} : sb.s || {}), sbtF = (sb, a, now) => (sb.w === sbtWeek(now) ? (a === "x" ? sb.xf || {} : sb.f || {}) : {});
function sbtTexts(sb, a, geo, now) {   // the same two texts as js/officer/ws.js sbTexts
  const S0 = sbtS(sb, a), tag = a === "x" ? "nxs " : "", ks = Object.keys(S0).filter((k) => SBT_ALL.includes(k)).sort(sbtOrd), g = new Map();
  for (const k of ks) { const h = [...(S0[k] || [])].sort().join(", "); if (!h) continue; if (!g.has(h)) g.set(h, []); g.get(h).push(k); }
  const su = g.size ? [tag + "Sanctuary Battle sign-up", ...[...g].flatMap(([h, list]) => [list.join(" "), h + " UTC"]), "Final times: Friday."].join("\n") : "";
  const f = sbtF(sb, a, now), t = new Map(), G = (geo && geo[a === "x" ? "x" : "m"]) || {}, dist = (k) => G[k] || "";
  for (const k of ks) if (f[k]) { if (!t.has(f[k])) t.set(f[k], []); t.get(f[k]).push(k); }
  const fi = t.size ? [tag + "Sanctuary Battle: final times (UTC)", ...[...t].sort((p, q) => (p[0] < q[0] ? -1 : 1)).flatMap(([h, list]) => (list.some(dist) ? list.map((k) => h + " " + k + dist(k)) : [h + " " + list.join(" ")]))].join("\n") : "";
  return { su, fi, ks };
}
async function sbtMirror(stub, sb, now) { try { const cur = sb && sb.w === sbtWeek(now); await stub.kvSet("sb-times", { w: sbtWeek(now), m: cur ? sb.f || {} : {}, x: cur ? sb.xf || {} : {}, at: now }); } catch (e) {} }   // the final times, for the event posts
function sbtCard(sb, a, cur, geo, now, note) {
  const S0 = sbtS(sb, a), f = sbtF(sb, a, now), { su, fi, ks } = sbtTexts(sb, a, geo, now), tgt = cur !== "all" && ks.includes(cur) ? cur : "all", on = tgt === "all" ? ks : [tgt], id = (act) => "sn:" + act + ":" + a + ":" + tgt;
  const common = SBT_SLOTS.filter((h) => on.length && on.every((k) => (S0[k] || []).includes(h))), fin = on.length && on.every((k) => f[k] === f[on[0]]) ? f[on[0]] || "" : "", who = tgt === "all" ? "all of them" : tgt;
  const L = [(note ? note + "\n" : "") + "🏯 **Sanctuary Battle — " + (a === "x" ? "nxs" : "NXS") + "** · battle day " + new Date(sbtFri(now)).toISOString().slice(0, 10) + " (Friday, UTC)"];
  L.push(su ? "**Sign-up text**\n```\n" + su + "\n```" : "No sign-up yet: choose in the first list what we signed up for, then the hours.");
  if (su) L.push(fi ? "**Final times**\n```\n" + fi + "\n```" : "No final time yet: choose it in the fourth list (per building: pick the building in the second list first).");
  if (fi && !Object.keys((geo && geo[a === "x" ? "x" : "m"]) || {}).length) L.push("-# No distances yet: they come from the site. Open 🗂️ My workspace on the officer page once and they are added.");
  const rows = [{ type: 1, components: [{ type: 3, custom_id: id("b"), placeholder: "1 · What we signed up for", min_values: 0, max_values: SBT_ALL.length, options: SBT_ALL.map((k) => ({ label: k, value: k, default: ks.includes(k) })) }] }];
  if (ks.length) {
    rows.push({ type: 1, components: [{ type: 3, custom_id: id("c"), placeholder: "2 · Set the hours / final time for…", options: [{ label: "All of them", value: "all", default: tgt === "all" }].concat(ks.map((k) => ({ label: k + ((S0[k] || []).length ? " · " + S0[k].join(", ") : "") + (f[k] ? " → " + f[k] : ""), value: k, default: tgt === k }))) }] });
    rows.push({ type: 1, components: [{ type: 3, custom_id: id("h"), placeholder: "3 · Hours signed up — " + who, min_values: 0, max_values: SBT_SLOTS.length, options: SBT_SLOTS.map((h) => ({ label: h + " UTC", value: h, default: common.includes(h) })) }] });
    rows.push({ type: 1, components: [{ type: 3, custom_id: id("f"), placeholder: "4 · Final time — " + who, options: SBT_SLOTS.map((h) => ({ label: h + " UTC", value: h, default: fin === h })).concat(fin && !SBT_SLOTS.includes(fin) ? [{ label: fin + " UTC", value: fin, default: true }] : [], [{ label: "No final time", value: "none" }]) }] });
  }
  const b = (label, act, style, off) => ({ type: 2, style: style || 2, label, custom_id: id(act), ...(off ? { disabled: true } : {}) });
  rows.push({ type: 1, components: [b(a === "x" ? "→ NXS" : "→ nxs", "a"), b("📣 Post the sign-up", "ps", 2, !su), b("📣 Post the final times", "pf", 1, !fi), b("🧹 Clear", "clr", 4, !ks.length)] });
  return { content: botCut(L.join("\n"), 1990), flags: 64, allowed_mentions: { parse: [] }, components: rows };
}
async function botSanc(it, d, env, ctx, stub, perms, du) {
  const uid = String(du.id), now = Date.now(), admin = roleOf(perms, uid) === "admin", my = wsOwn(((await stub.kvGet("ws-owners")) || {})[uid]);
  if (!admin && !my.ev.includes("sanctuary-battle")) return botSay("This is for the officers responsible for 遺跡爭奪 Sanctuary Battle (🗂️ My workspace → 🎯 My events). Nothing was changed.");
  let ws = await stub.kvGet("ws:" + uid); if (!ws) ws = wsClean({});
  const sb = ws.sb && typeof ws.sb === "object" ? ws.sb : (ws.sb = { w: 0, s: {}, f: {}, xs: {}, xf: {} }); sb.s = sb.s || {}; sb.f = sb.f || {}; sb.xs = sb.xs || {}; sb.xf = sb.xf || {};
  const geo = (await stub.kvGet("sb-geo")) || {}, touch = () => { if (sb.w !== sbtWeek(now)) { sb.w = sbtWeek(now); sb.f = {}; sb.xf = {}; } };   // final times belong to one week; the sign-ups carry over
  const save = async () => { ws.rev = (+ws.rev || 0) + 1; ws.at = now; await stub.kvSet("ws:" + uid, ws); const idx = (await stub.kvGet("ws-index")) || {}; if (!idx[uid]) { idx[uid] = now; await stub.kvSet("ws-index", idx); } await sbtMirror(stub, sb, now); };   // rev + 1: a workspace page that is open loads the new state before it saves
  const SS = (a) => (a === "x" ? sb.xs : sb.s), FF = (a) => (a === "x" ? sb.xf : sb.f), isH = (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v));
  if (it.type === 2) {
    const sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value])), a = o.alliance === "x" ? "x" : "m";
    if (sub.name === "time") { const k = String(o.building || "").toUpperCase().replace(/\s+/g, ""), m = /^(\d{1,2}):?(\d{2})$/.exec(String(o.time || "").trim()), tm = m ? m[1].padStart(2, "0") + ":" + m[2] : "";
      if (!SBT_ALL.includes(k)) return botSay("The building is F1–F4 or S1–S12. Nothing was changed.");
      if (!isH(tm)) return botSay("Write the time as `14:00` (UTC). Nothing was changed.");
      touch(); if (!SS(a)[k]) SS(a)[k] = []; FF(a)[k] = tm; await save(); return Response.json({ type: 4, data: sbtCard(sb, a, k, geo, now, "✓ " + k + ": final time " + tm + " UTC.") }); }
    if (sub.name === "clear") return botSay("Clear everything of **" + (a === "x" ? "nxs" : "NXS") + "** — what was signed up for, the hours and the final times?", { components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, clear", custom_id: "sn:clry:" + a + ":all" }, { type: 2, style: 2, label: "Keep", custom_id: "sn:keep:" + a + ":all" }] }] });
    return Response.json({ type: 4, data: sbtCard(sb, a, "all", geo, now) });
  }
  if (it.type === 3) {
    const [, act, a0, cur] = String(d.custom_id).split(":"), a = a0 === "x" ? "x" : "m", vals = (d.values || []).map(String), s = SS(a), f = FF(a), on = () => (cur !== "all" && s[cur] ? [cur] : Object.keys(s).filter((k) => SBT_ALL.includes(k)));
    const card = (c, note) => Response.json({ type: 7, data: sbtCard(sb, a, c, geo, now, note) });
    if (act === "a") return Response.json({ type: 7, data: sbtCard(sb, a === "x" ? "m" : "x", "all", geo, now) });
    if (act === "c") return card(vals[0] || "all");
    if (act === "keep") return card("all");
    if (act === "ps" || act === "pf") { const x = sbtTexts(sb, a, geo, now), txt = act === "ps" ? x.su : x.fi; return txt ? Response.json({ type: 4, data: { content: "```\n" + txt + "\n```", allowed_mentions: { parse: [] } } }) : botSay("There is nothing to post yet."); }
    if (act === "clr") return Response.json({ type: 7, data: { content: "Clear everything of **" + (a === "x" ? "nxs" : "NXS") + "** — what was signed up for, the hours and the final times?", flags: 64, components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, clear", custom_id: "sn:clry:" + a + ":all" }, { type: 2, style: 2, label: "Keep", custom_id: "sn:keep:" + a + ":all" }] }] } });
    touch();
    if (act === "clry") { if (a === "x") { sb.xs = {}; sb.xf = {}; } else { sb.s = {}; sb.f = {}; } await save(); return card("all", "✓ Cleared."); }
    if (act === "b") { const want = vals.filter((k) => SBT_ALL.includes(k)), last = Object.keys(s).filter((k) => (s[k] || []).length).pop();
      for (const k of Object.keys(s)) if (!want.includes(k)) { delete s[k]; delete f[k]; }
      for (const k of want) if (!s[k]) s[k] = last ? [...s[last]] : [];   // a new one starts with the hours of the last one, as on the site
      await save(); return card(want.includes(cur) ? cur : "all"); }
    if (act === "h") { const hs = vals.filter((h) => SBT_SLOTS.includes(h)).sort(); for (const k of on()) s[k] = [...hs]; await save(); return card(cur); }
    if (act === "f") { const v = vals[0]; for (const k of on()) { if (v === "none") delete f[k]; else if (isH(v)) f[k] = v; } await save(); return card(cur); }
    return botSay("Unknown button.");
  }
  return botSay("Unknown command.");
}
// the final times as lines for the event posts: [[time, "S12 S5", "nxs" | ""]] on the battle day
async function sbtCal(stub, cal, now) { try { const t = stub && cal ? await stub.kvGet("sb-times") : null; if (!t || t.w !== sbtWeek(now)) return cal; const rows = [];
    for (const [a, tag] of [["m", ""], ["x", "nxs"]]) { const by = new Map(); for (const k of Object.keys(t[a] || {}).filter((k) => SBT_ALL.includes(k)).sort(sbtOrd)) { const tm = t[a][k]; if (!by.has(tm)) by.set(tm, []); by.get(tm).push(k); } for (const [tm, list] of by) rows.push([tm, list.join(" "), tag]); }
    if (rows.length) cal.sb = { day: new Date(sbtFri(now)).toISOString().slice(0, 10), rows: rows.sort((p, q) => (p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : 0)) }; } catch (e) {} return cal; }

async function evCal() { try { const c = JSON.parse(await getText("data/calendar.json")); if (!c || !Array.isArray(c.events)) return null; try { c.et = JSON.parse(await getText("data/event-times.json")); } catch (e) {} return c; } catch (e) { return null; } }
// Why a post can fail while commands still answer: a command is answered through Discord itself, a post needs the bot's own rights in that channel.
// Discord sends the bot's rights in the channel with every command (app_permissions), so /events here can say at once what is missing.
function evLack(it, all) {
  let p; try { p = BigInt(it.app_permissions); } catch (e) { return ""; }
  const miss = [[10n, "View Channel"], [11n, "Send Messages"]].filter(([b]) => !(p & (1n << b))).map((x) => x[1]);
  if (miss.length) return "\n\n⚠️ **The bot cannot post here yet.** It is missing: **" + miss.join("**, **") + "**. Commands still answer, but the daily post and the lines before each time will not arrive. Channel settings → Permissions → add the bot (or its role) → allow these, then run `/events here` again.";
  return all && !(p & (1n << 17n)) ? "\n\nℹ️ The bot has no **Mention @everyone** right here: the post will come, but nobody is pinged." : "";
}
const EV_WHY = { 403: "the bot may not see or write in the events channel — give it View Channel and Send Messages there, or run /events here in another channel", 404: "the events channel no longer exists — run /events here again", 401: "the bot token is wrong or was reset" };
async function evTick(env) {   // from the 10-minute timer
  if (!env.DISCORD_BOT_TOKEN || !env.TIMERS) return;
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), cfg = (await stub.kvGet("bot-cfg")) || {};
  if (!/^\d{15,21}$/.test(cfg.evCh || "")) return;
  const cal = await sbtCal(stub, await evCal(), Date.now()); if (!cal) return;
  const now = Date.now(), today = evIso(now); let st = (await stub.kvGet("bot-ev")) || {}, dirty = false;
  const say = async (content, components, all) => { try { const r = await pollApi(env, "POST", "/channels/" + cfg.evCh + "/messages", { content: all ? "@everyone\n" + content : content, allowed_mentions: { parse: all ? ["everyone"] : [] }, ...(components ? { components } : {}) }); if (!r.ok && st.err !== r.status) { st.err = r.status; dirty = true; } if (r.ok && st.err) { delete st.err; dirty = true; } return r.ok; } catch (e) { return false; } };
  // Sherry 2027-01-01: "每天活動要記得@大家" — the daily post starts with @everyone; 2027-01-02 "鬧鐘不@大家嗎" — the lines before each time too. /events here everyone:False switches both off
  if (st.day !== today) { if (await say(evText(cal, 2, "en", now), [{ type: 1, components: [{ type: 2, style: 2, label: "⏱️ Set an event's times", custom_id: "ev:set" }] }], cfg.evAll !== false)) { st = { day: today, sent: (st.sent || []).filter((k) => k >= evIso(now - 86400000)) }; dirty = true; } }
  if (st.day === today) for (const g of evSoon(cal, now)) { if ((st.sent || []).includes(g.key)) continue;
    if (await say("⏰ **" + g.time + " UTC** / <t:" + Math.floor(g.at / 1000) + ":t> (<t:" + Math.floor(g.at / 1000) + ":R>) — " + g.names.join(", "), null, cfg.evAll !== false)) { st.sent = (st.sent || []).concat(g.key); dirty = true; } }
  if (dirty) await stub.kvSet("bot-ev", st);
}
async function botEvents(it, d, env, stub, perms, du) {
  if (!roleOf(perms, du.id)) return botSay("This is for officers on the 👥 officer table. Nothing was done.");
  const admin = roleOf(perms, du.id) === "admin", lang = EV_LANGS[it.locale] || "en";
  const setRow = { type: 1, components: [{ type: 3, custom_id: "ev:pick", placeholder: "⏱️ Set an event's times…", options: EV_SET.map(([value, label]) => ({ label, value })) }] };
  if ((it.type === 3 && /^ev:(set|pick)/.test(String(d.custom_id))) || it.type === 5 || (it.type === 2 && ((d.options || [])[0] || {}).name === "time")) {
    if (!canEdit(perms, du.id, "events")) return botSay("Changing event times needs the edit right on 📅 Events (👥 table). Nothing was changed.");
    if (it.type === 5) {
      const k = String(d.custom_id).split(":")[2], lab = (EV_SET.find((x) => x[0] === k) || [])[1]; let txt = ""; for (const row of d.components || []) for (const c of row.components || []) txt = String(c.value || "");
      const v = lab && evParseTimes(txt); if (!v) return botSay("That could not be read as times. Nothing was changed — your text:\n" + botCut(txt, 300) + "\nExamples: `19:00, 22:00` · `13:00@1, 22:00@3` (day 1 and day 3 of the event) · `13:00 NXS, 22:00 nxs`");
      if (!env.GH_DISPATCH_TOKEN) return botSay("The server cannot start the job that saves the times (its token is missing). Nothing was changed.");
      let st = 0; try { st = (await fetch("https://api.github.com/repos/NXSguides/Kingshot_guideline_NXS/actions/workflows/event-times.yml/dispatches", { method: "POST", headers: { Authorization: `Bearer ${env.GH_DISPATCH_TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "nxs-ai-worker", "Content-Type": "application/json" }, body: JSON.stringify({ ref: "main", inputs: { key: k, value: JSON.stringify(v) } }) })).status; } catch (e) {}
      return botSay(st === 204 ? "✓ " + lab + ": **" + evShowTimes({ [k]: v.times, timeDays: { [k]: v.timeDays }, tags: { [k]: v.tags } }, k) + "** UTC is being saved. The site, the ⏰ reminders and the posts here follow in about 2–3 minutes." : "The job that saves the times could not be started (GitHub answered " + (st || "nothing") + "). Nothing was changed.");
    }
    const k = it.type === 3 && String(d.custom_id) === "ev:pick" ? (d.values || [])[0] : null, lab = k && (EV_SET.find((x) => x[0] === k) || [])[1];
    if (!lab) return botSay("Which event?", { components: [setRow] });
    let cur = ""; try { cur = evShowTimes(JSON.parse(await getText("data/event-times.json", true)), k); } catch (e) {}
    return botModal("ev:tm:" + k, botCut(lab + ": times (UTC)", 45), [botInput("t", "Times, UTC — 19:00@3 = day 3 only", { max: 200, value: cur, hint: "13:00, 22:00 · 13:00@1 NXS, 22:00@3 nxs · 02:00 L2, 14:00 L1" })]);
  }
  if (it.type === 3) { const days = Math.max(1, Math.min(7, Math.round(+String(d.custom_id).split(":")[2]) || 2)), cal = await sbtCal(stub, await evCal(), Date.now()); return cal ? Response.json({ type: 4, data: { content: evText(cal, days, "en", Date.now()), allowed_mentions: { parse: [] } } }) : botSay("The calendar could not be read just now. Please try again in a few minutes."); }
  const sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
  if (sub.name === "here" || sub.name === "off") { if (!admin) return botSay("Only an admin can choose where the daily event post goes.");
    const cfg = (await stub.kvGet("bot-cfg")) || {}; if (sub.name === "here") { cfg.evCh = String(it.channel_id || ""); cfg.evAll = o.everyone !== false; } else delete cfg.evCh; await stub.kvSet("bot-cfg", cfg);
    return botSay(sub.name === "here" ? "✓ This channel now gets one event post a day (after the 00:00 UTC reset; the first one within 10 minutes)" + (cfg.evAll ? ", starting with @everyone," : "") + " and a line about an hour before each set time. The bot must be able to see this channel and send messages here" + (cfg.evAll ? ", and mention @everyone (without that right the post still comes, but nobody is pinged)" : "") + ". /events off stops it." + evLack(it, cfg.evAll) : "✓ The daily event post is off."); }
  const days = Math.max(1, Math.min(7, Math.round(+o.days) || 2)), cal = await sbtCal(stub, await evCal(), Date.now());
  if (!cal) return botSay("The calendar could not be read just now. Please try again in a few minutes.");
  return botSay(evText(cal, days, lang, Date.now()), { components: [{ type: 1, components: [{ type: 2, style: 2, label: "📣 Post in channel", custom_id: "ev:post:" + days }, { type: 2, style: 2, label: "⏱️ Set an event's times", custom_id: "ev:set" }] }] });
}
/* 🔎 CHANGES in Discord (Sherry 2026-12-31: "who upgraded what today — pick the time range and the kind of data"; she agreed that the bot may
   read a SUMMARY of the player tracking, never the day files). The tracking job writes data/track/digest-{1,3,7}-x7k2p9.json (scripts/track-digest.js,
   the same counting rules as the 🔎 Changes page); /changes reads one of them. Who may: the 🔎 Changes column of the 👥 table (admins until it is set).
   Fetched numbers and their difference only — no score, no rating. The answer is only ever shown to the person who asked. */
const chShort = (n) => { const a = Math.abs(n); return a >= 1e9 ? (n / 1e9).toFixed(2) + "B" : a >= 1e6 ? (n / 1e6).toFixed(2) + "M" : a >= 1e4 ? (n / 1e3).toFixed(1) + "K" : String(Math.round(n)); };
const chHas = (r, k) => (k === "tc" ? !!r.tc : k === "tier" ? !!r.tier : !!(r.p && r.p[k]) || (k === "hgear" && !!r.hg) || (k === "ggear" && !!r.gg) || (k === "hero" && !!r.hero));
function chText(dg, kind, who, q, tags, top) {   // tags: only these alliance tags (then "who" does not count); top: only the N biggest increases (the 2189 bot: "列出前五名就好 … 增加狀態最多的前五名")
  const lab = (CH_KINDS.find((x) => x[0] === kind) || [0, kind])[1], nq = botNorm(q);
  const rows = ((dg && dg.rows) || []).filter((r) => chHas(r, kind) && (tags ? tags.includes(r.al) : who === "all" || (who === "kid" ? r.k : r.o)) && (!nq || botNorm(r.n).includes(nq) || String(r.id).includes(nq)));
  const amt = (r) => (r.p && r.p[kind] ? r.p[kind][1] - r.p[kind][0] : kind === "tc" && r.tc ? r.tc[1] - r.tc[0] : 0);
  rows.sort((a, b) => (top ? amt(b) - amt(a) : Math.abs(amt(b)) - Math.abs(amt(a))) || String(a.n).localeCompare(String(b.n)));
  const head = "🔎 " + lab + " — since the end of " + dg.from + " up to " + String(dg.to).slice(5, 16).replace("T", " ") + " UTC — " + (tags ? "[" + tags.join("] [") + "]" : who === "all" ? "everyone tracked" : who === "kid" ? "Kingdom #2189" : "NXS + nxs") + (nq ? " · “" + String(q).slice(0, 30) + "”" : "") + ": **" + rows.length + "** of " + dg.players + " tracked players";
  if (!rows.length) return head + "\nNo change in this part.";
  const out = [head + (top && rows.length > top ? " — the " + top + " biggest increases:" : "")]; let used = out[0].length, shown = 0;
  if (top && !rows.some((r) => amt(r) > 0 || !(r.p && r.p[kind]))) return head + "\nNobody went up in this part.";
  const pick = top ? rows.filter((r) => amt(r) > 0 || !(r.p && r.p[kind])).slice(0, top) : rows;   // top: increases only (a part without a number, like hero or troop details, still counts)
  for (const r of pick) {
    const L = ["**" + r.n + "**" + (r.al ? " [" + r.al + "]" : "") + (r.p && r.p[kind] ? " — " + chShort(r.p[kind][0]) + " → " + chShort(r.p[kind][1]) + " (" + (amt(r) > 0 ? "+" : "−") + chShort(Math.abs(amt(r))) + ")" : kind === "tc" ? " — " + r.tc[0] + " → " + r.tc[1] : "")];
    const det = kind === "hgear" ? r.hg : kind === "ggear" ? r.gg : kind === "hero" ? r.hero : kind === "tier" ? r.tier : null;
    if (det) { det.slice(0, 5).forEach((x) => L.push("　• " + x)); if (det.length > 5) L.push("　• … " + (det.length - 5) + " more"); }
    const txt = L.join("\n"); if (used + txt.length + 1 > 1850) break; out.push(txt); used += txt.length + 1; shown++;
  }
  if (top && shown < pick.length) out.push("… the rest did not fit in one message.");
  if (!top && shown < rows.length) out.push("… and " + (rows.length - shown) + " more — add `player:` to look one up, or open 🔎 Changes on the officer page.");
  return out.join("\n");
}
async function botChanges(it, d, env, perms, du) {
  const u = perms.users && perms.users[du.id], lvl = roleOf(perms, du.id) === "admin" ? "edit" : (u && u.perms && u.perms.chg) || "none";
  if (lvl !== "edit" && lvl !== "view") return botSay("This needs access to 🔎 Changes on the 👥 officer table. Nothing was shown.");
  const o = Object.fromEntries((d.options || []).map((x) => [x.name, x.value])), days = [1, 3, 7].includes(+o.days) ? +o.days : 1, kind = CH_KINDS.some((x) => x[0] === o.what) ? o.what : "hgear", who = ["ours", "kid", "all"].includes(o.who) ? o.who : o.player ? "all" : "ours";   // a name without "who" is looked for among everyone tracked
  let dg = null; try { dg = await openData(JSON.parse(await getText("data/track/digest-" + days + "-x7k2p9.json")), env); } catch (e) {}
  if (!dg || !Array.isArray(dg.rows)) return botSay("There is no summary for this range yet. It is written by the player-tracking job (4 times a day); a range also needs a record from that many days ago.");
  return botSay(chText(dg, kind, who, o.player || "", napPick(o.alliance), [0, 5, 10, 20].includes(+o.top) ? +o.top : 5));   // Sherry 2027-01-01: the top few by default, "讓我們自己選要前幾名"
}
/* 🎯 ALL OUT BLACKLIST in Discord (Sherry 2026-12-31: "look up, add, remove — and record what they did"). The list is the site file
   data/blacklist-x7k2p9.json (encrypted; id + note), the positions are the Worker's own copy (kv "bl-live"). Looking up reads both. A change
   cannot be written from here, so the workflow blacklist-edit.yml is started — its inputs can be read in the public run log, so the request
   is ENCRYPTED with the officer data key first (blSeal) and only that travels. "What they did" goes into the entry's note, as a dated line
   with the officer's name. Who may: the 🎯 Blacklist column of the 👥 table (view = look up, edit = change). */
async function blSeal(env, obj) {
  const key = await crypto.subtle.importKey("raw", b64(String(env.DATA_KEY).trim()), "AES-GCM", false, ["encrypt"]), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(obj)))), e = (u) => { let x = ""; u.forEach((c) => (x += String.fromCharCode(c))); return btoa(x); };
  return JSON.stringify({ iv: e(iv), data: e(ct) });
}
function blText(list, live, q) {
  const rows = new Map(((live && live.rows) || []).map((r) => [String(r.id), r])), nq = botNorm(q), dq = String(q || "").replace(/\D/g, "");
  /* as on the page (hunt.js eff): a position or a shield typed by an officer wins until the looked-up data is newer than it */
  const ms = (v) => (v == null ? null : typeof v === "number" ? (v < 1e12 ? v * 1000 : v) : Date.parse(v)), now = Date.now();
  const eff = (it, r0) => { let r = r0 ? { ...r0 } : {}; const m = it.pos, sh = it.shm;
    if (m && !(r0 && r0.x != null && (ms(r0.asOf) || 0) >= (ms(m.at) || 0))) { r.x = m.x; r.y = m.y; r.man = 1; }
    if (sh && !(r0 && (ms(r0.asOf) || 0) >= (ms(sh.at) || 0))) { r.shield = sh.end || 0; r.shman = 1; r.shKnown = 1; } else if (r0 && r0.ok) r.shKnown = 1;
    return r; };
  /* the shield's end: a small number = seconds left when it was looked up (hunt.js shieldEnd), otherwise a time */
  const shTxt = (r) => { if (!r.shKnown) return ""; const v = r.shield, e = v == null || v === 0 ? 0 : typeof v === "number" && v > 0 && v < 1e9 ? (ms(r.asOf) ? ms(r.asOf) + v * 1000 : 0) : ms(v) || 0; return e > now ? " · 🛡️ until " + new Date(e).toISOString().slice(5, 16).replace("T", " ") + " UTC (<t:" + Math.floor(e / 1000) + ":R>)" + (r.shman ? " ✏️" : "") : " · no shield" + (r.shman ? " ✏️" : ""); };
  const all = list.map((it) => ({ ...it, r: eff(it, rows.get(it.id)) })).filter((x) => !nq || (dq.length >= 3 && dq === nq && x.id.includes(dq)) || botNorm(x.r.name).includes(nq) || botNorm(x.note).includes(nq));
  const head = "🎯 All Out blacklist — " + (q ? all.length + " of " + list.length : list.length + " player(s)") + (live && live.fetched ? " · positions looked up " + String(live.fetched).slice(5, 16).replace("T", " ") + " UTC" : " · positions not looked up yet");
  if (!all.length) return head + (q ? "\nNobody on the list matches “" + botCut(q, 60) + "”." : "\nThe list is empty.");
  const out = [head]; let used = head.length, shown = 0;
  for (const x of all) { const r = x.r, line = "**" + (r.name || "(name not looked up yet)") + "**" + (r.alliance ? " [" + r.alliance + "]" : "") + (r.kid ? " #" + r.kid : "") + " · ID " + x.id + (r.x != null && r.y != null ? " · X:" + r.x + " Y:" + r.y + (r.man ? " ✏️" : "") : "") + shTxt(r) + (x.note ? "\n　📝 " + botCut(x.note, q ? 600 : 160) : "");
    if (used + line.length + 1 > 1850) break; out.push(line); used += line.length + 1; shown++; }
  if (shown < all.length) out.push("… and " + (all.length - shown) + " more — use `/blacklist find`, or open 🎯 Blacklist on the officer page.");
  if (all.some((x) => x.r.man || x.r.shman)) out.push("✏️ = typed by an officer on the page (newer than the looked-up data).");
  return out.join("\n");
}
async function botBlacklist(it, d, env, stub, perms, du) {
  const u = perms.users && perms.users[du.id], lvl = roleOf(perms, du.id) === "admin" ? "edit" : (u && u.perms && u.perms.hunt) || "none";
  if (lvl !== "edit" && lvl !== "view") return botSay("This needs access to 🎯 Blacklist on the 👥 officer table. Nothing was shown.");
  const sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
  if (sub.name === "show" || sub.name === "find") {
    let L = null; try { const r = await fetch(BL_RAW + "?t=" + Date.now(), { cf: { cacheTtl: 0 } }); if (r.ok) L = await openData(await r.json(), env); } catch (e) {}
    if (!L || !Array.isArray(L.list)) return botSay("The blacklist could not be read just now. Please try again in a few minutes.");
    const seen = new Set(), list = L.list.map((x) => ({ id: String(x.id || "").replace(/\D/g, ""), note: String(x.note || ""), pos: x.pos || null, shm: x.shm || null })).filter((x) => x.id && !seen.has(x.id) && seen.add(x.id));
    return botSay(blText(list, await stub.kvGet("bl-live"), sub.name === "find" ? String(o.player || "") : ""));
  }
  if (lvl !== "edit") return botSay("You can look the list up, but changing it needs the edit right on 🎯 Blacklist (👥 table). Nothing was changed.");
  const id = String(o.id || "").replace(/\D/g, ""), text = String(o.note || o.text || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 240);
  if (!/^\d{5,12}$/.test(id)) return botSay("The player ID is 5 to 12 digits (the number on the in-game profile). Nothing was changed.");
  if (sub.name === "note" && !text) return botSay("Write what happened in `text`. Nothing was changed.");
  if (!env.GH_DISPATCH_TOKEN || !env.DATA_KEY) return botSay("The server cannot start the job that saves the list (a key is missing). Nothing was changed.");
  let nm = ""; try { nm = (await stub.nameOf(du.id)) || ""; } catch (e) {} const by = botCut(nm || (it.member && it.member.nick) || du.global_name || du.username || "?", 40);
  const note = sub.name === "note" ? new Date().toISOString().slice(5, 10) + " " + by + ": " + text : text;
  let st = 0; try { st = (await fetch("https://api.github.com/repos/NXSguides/Kingshot_guideline_NXS/actions/workflows/blacklist-edit.yml/dispatches", { method: "POST", headers: { Authorization: `Bearer ${env.GH_DISPATCH_TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "nxs-ai-worker", "Content-Type": "application/json" }, body: JSON.stringify({ ref: "main", inputs: { p: await blSeal(env, { op: sub.name, id, note, by }) } }) })).status; } catch (e) {}
  if (st !== 204) return botSay("The job that saves the list could not be started (GitHub answered " + (st || "nothing") + "). Nothing was changed.");
  return botSay("✓ " + (sub.name === "add" ? "Adding ID " + id + " to the blacklist" + (note ? " with the note “" + note + "”" : "") : sub.name === "remove" ? "Taking ID " + id + " off the blacklist" : "Adding to the note of ID " + id + ": “" + note + "”") + ". The officer page and `/blacklist show` follow in about 2–3 minutes." + (sub.name === "add" ? " The list holds 40 players at most; someone already on it keeps one entry." : ""));
}
/* ⏱️ /rally (Sherry 2026-12-31) — the ⏱️ rally timing window's sum, in Discord: who starts first and at which RALLY COUNTDOWN the others start, so
   no clock has to be matched. Up to three leaders with their march times ("42" or "1:05"); with `enemy` (their march time) it is a counter-rally:
   at which countdown of THEIR rally each of ours starts. The same sums as js/officer/rt.js plan(). Any officer on the 👥 table. */
const rlSecs = (v) => { v = String(v ?? "").trim(); if (!v) return NaN; const m = v.split(/[:：.]/).map(Number); if (m.some((x) => isNaN(x) || x < 0) || m.length > 2) return NaN; return m.length === 1 ? m[0] : m[0] * 60 + m[1]; };
const rlDur = (x) => { x = Math.max(0, Math.round(x)); return Math.floor(x / 60) + ":" + String(x % 60).padStart(2, "0"); };
function rlText(o) {
  const rally = Math.max(1, Math.min(60, Math.round(+o.rally) || 5)) * 60, gap = isNaN(rlSecs(o.gap)) ? null : rlSecs(o.gap), em = rlSecs(o.enemy), counter = !isNaN(em);
  const rs = [1, 2, 3].map((i) => ({ n: String(o["name" + i] || "").trim().slice(0, 30) || String.fromCharCode(64 + i), m: rlSecs(o["march" + i]), has: o["march" + i] != null && String(o["march" + i]).trim() !== "" })).filter((r) => r.has);
  if (!rs.length && !counter) return { err: "Give the march times: `pick1` / `pick2` from the saved list, or `march1` / `march2` in seconds." };
  if (!rs.length || rs.some((r) => isNaN(r.m))) return { err: "A march time could not be read. Write seconds (`42`) or minutes:seconds (`1:05`)." };
  if (!counter && rs.length < 2) return { err: "Give at least two march times (march1, march2) — or `enemy` for a counter-rally." };
  const head = "⏱️ **" + (counter ? (rs.length > 1 ? "Counter double rally" : "Counter-rally") : rs.length > 2 ? "Triple rally" : "Double rally") + "** — rallies of " + rally / 60 + " min";
  if (counter) { const d = gap == null ? 2 : gap;
    return { text: [head + " · their march " + rlDur(em) + " · we land " + d + " s after them"].concat(rs.map((r, i) => { const cd = rally + r.m - em - d; return (i + 1) + ". **" + r.n + "** (march " + rlDur(r.m) + ") " + (cd > rally ? "— cannot be done: started together with theirs it lands " + (d + (cd - rally)) + " s after them." : "starts when THEIR rally countdown shows **" + rlDur(cd) + "**"); })).join("\n") }; }
  const list = rs.map((r, i) => ({ ...r, d: i === 0 || gap == null ? 0 : gap * i })).sort((a, b) => (a.d - a.m) - (b.d - b.m)), f = list[0], key = (r) => r.d - r.m;
  return { text: [head + (gap ? " · landing " + gap + " s apart" : " · landing in the same second")].concat(list.map((r, i) => (i + 1) + ". **" + r.n + "** (march " + rlDur(r.m) + ") " + (i === 0 ? "starts the rally first" : key(r) === key(f) ? "starts together with " + f.n : "starts when " + f.n + "'s rally countdown shows **" + rlDur(rally - (key(r) - key(f))) + "**"))).join("\n") };
}
async function botRally(it, d, stub, perms, du) {
  if (!roleOf(perms, du.id)) return it.type === 4 ? Response.json({ type: 8, data: { choices: [] } }) : botSay("This is for officers on the 👥 officer table. Nothing was done.");
  /* pick1–3 / pickenemy: someone from the 📒 shared march times — the choice carries side, name and target ("u|name|target") */
  const book = (d.options || []).some((x) => /^pick/.test(x.name)) ? await mbGet(stub) : [];
  if (it.type === 4) { const f = (d.options || []).find((x) => x.focused) || {}, q = botNorm(f.value), en = f.name === "pickenemy", ch = [];
    for (const p of book) if ((p.e === 1) === en) for (const x of p.t) { const lab = p.n + (p.e === 2 ? " · counter" : "") + (x[0] ? " · " + x[0] : "") + " · " + (isNaN(rlSecs(x[1])) ? x[1] : rlDur(rlSecs(x[1]))); if (!q || botNorm(lab).includes(q)) ch.push({ name: botCut(lab, 100), value: botCut((en ? "e" : p.e === 2 ? "c" : "u") + "|" + p.n + "|" + x[0], 100) }); }
    return Response.json({ type: 8, data: { choices: ch.slice(0, 25) } }); }
  const o = Object.fromEntries((d.options || []).map((x) => [x.name, x.value])), find = (v) => { const [sd, n, g] = String(v || "").split("|"), p = book.find((x) => mbSame(x.n, n) && x.e === (sd === "e" ? 1 : sd === "c" ? 2 : 0)), x = p && p.t.find((y) => mbSame(y[0], g || "")); return x ? { n: p.n, s: x[1] } : null; };
  for (const i of [1, 2, 3]) if (o["pick" + i]) { const h = find(o["pick" + i]); if (!h) return botSay("“" + botCut(o["pick" + i], 60) + "” is not in the saved march times — choose from the list that appears while typing, or give `march" + i + "` yourself."); o["march" + i] = h.s; o["name" + i] = h.n; }
  if (o.pickenemy) { const h = find(o.pickenemy); if (!h) return botSay("“" + botCut(o.pickenemy, 60) + "” is not in the saved march times — choose from the list, or give `enemy` yourself."); o.enemy = h.s; }
  const r = rlText(o);
  if (r.err) return botSay(r.err);
  return o.share ? Response.json({ type: 4, data: { content: r.text, allowed_mentions: { parse: [] } } }) : botSay(r.text + "\n\n(Only you see this. Add `share: True` to post it in the channel.)");
}
/* 📋 /todo (Sherry 2026-12-31: "the board can work like the polls") — what waits for this officer on the 💬 board: the tasks assigned to them that
   are not ticked, the messages of the last 14 days that @ them, and the topics that still have open ☑️ To decide lines. A task can be ticked
   as done from the list (the same tick as on the board). Texts are shown in the reader's Discord language when the board has that translation. */
const TODO_URL = "https://nxsguides.github.io/Kingshot_guideline_NXS/officer-x7k2p9.html#board?t=";
// 🎯 MY EVENTS in /todo (Sherry 2027-01-01: "todo list的功能好像沒有把我們工作區的東西拉出來" → "加入我負責的活動吧 這樣應該就夠了"). Only this one part of 🗂️ My workspace:
// which events the asker owns (kv "ws-owners", by Discord id) — not their notes, not what Sparrow sent them. The answer is shown to the asker alone.
// For each own event that is on today or starts within 2 days: the day, today's times, and the event's officer to-dos of today and tomorrow (from the 📅 Events data).
function tdEvents(cal, evs, mine, lang, now) {
  const DAY = 86400000, t0 = Math.floor(now / DAY) * DAY, out = [], seen = new Set();
  const slug = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");   // the calendar names some events by their English name ("Castle Battle"), the owner list by the Events id ("castle-battle")
  const src = (c) => (evs || []).find((e) => e.id === c.id) || (evs || []).find((e) => e.en && c.name && (e.en === c.name.en || slug(e.en) === slug(c.name.en))) || (evs || []).find((e) => e.id === slug(c.id) || e.id === slug(c.name && c.name.en)) || null;
  const isMine = (c) => { const e = src(c); return mine.includes(c.id) || mine.includes(slug(c.id)) || mine.includes(slug(c.name && c.name.en)) || !!(e && mine.includes(e.id)); };
  for (let i = 0; i <= 2; i++) for (const x of evOn(cal, evIso(t0 + i * DAY))) {
    const key = x.e.id + "|" + x.e.start; if (!isMine(x.e) || seen.has(key) || (i > 0 && x.n !== 1)) continue; seen.add(key);
    const len = Math.round((Date.parse(x.e.end) - Date.parse(x.e.start)) / DAY) + 1, head = "• **" + evName(x.e, lang) + "** — " + (i === 0 ? "day " + x.n + " of " + len : i === 1 ? "starts tomorrow" : "starts in 2 days")
      + (i === 0 && x.times.length ? " · today " + x.times.map((tm) => tm + (x.tag(tm) ? " (" + x.tag(tm) + ")" : "")).join(" · ") + " UTC" : "") + (i === 0 && x.fight ? " · ⚔️ battle day" : "");
    const L = [head], e = src(x.e), idx = i === 0 ? x.n - 1 : -i;   // day index of today inside the event: 0 = its first day, negative = before it starts
    for (const [off, label] of [[0, "today"], [1, "tomorrow"]]) for (const t of (e && e.todo) || []) {
      const days = [Math.round(+t.due || 0)].concat(Array.isArray(t.also) ? t.also.map((v) => Math.round(+v)).filter(isFinite) : []), span = Math.max(1, Math.round(+t.span) || 1);
      if (days.some((dd) => idx + off - dd >= 0 && idx + off - dd < span)) L.push("　" + label + (t.at ? " " + t.at + " UTC" : "") + ": " + botCut(String((lang === "zh" ? t.zh || t.en : t.en || t.zh) || "").replace(/\s+/g, " "), 160)); }
    out.push(L.join("\n"));
  }
  return out;
}
async function botTodo(it, d, stub, perms, du, env) {
  const lvl = pollMay(perms, du.id); if (lvl === "none") return botSay("This needs access to 💬 Board on the 👥 officer table. Nothing was shown.");
  const uid = String(du.id), lang = EV_LANGS[it.locale] || "en", pk = (x) => String((x && (x[lang] || x.en || x.orig || Object.values(x)[0])) || "").replace(/\s+/g, " ").trim();
  // 📝 My to-dos (Sherry 2027-01-01: "個人代辦" — add, tick, edit, delete). They are the dated 📝 notes of the asker's own 🗂️ workspace page (items of kind "once"
  // with a date, no event, not a copy-note), so the site's Today card shows the same ones. Only the asker ever sees them; nothing else of the page is read.
  const cid = String(d.custom_id || ""), now = Date.now(), today = new Date(now).toISOString().slice(0, 10), ws = (await stub.kvGet("ws:" + uid)) || null, isMine = (x) => x && x.k === "once" && !x.ev && !x.cp && !x.done && x.date;
  const mine = () => ((ws && ws.items) || []).filter(isMine), wsSave = async (w) => { w.rev = (+w.rev || 0) + 1; w.at = now; await stub.kvSet("ws:" + uid, w); const idx = (await stub.kvGet("ws-index")) || {}; if (!idx[uid]) { idx[uid] = now; await stub.kvSet("ws-index", idx); } };
  const clean = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, 300), one = (id) => mine().find((x) => x.id === id), opt = Object.fromEntries((d.options || []).map((x) => [x.name, x.value]));
  const addOne = async (text) => { const w = ws || wsClean({}); if ((w.items || []).length >= 300) return "Your workspace page is full (300 items). Nothing was added."; w.items = (w.items || []).concat([{ id: "d" + now.toString(36) + Math.floor(Math.random() * 1296).toString(36), k: "once", text, date: today }]); await wsSave(w); if (!ws) Object.assign(d, { _ws: w }); return ""; };
  let note = "";
  if (it.type === 4) { const q = String(opt.remove || "").toLowerCase(); return Response.json({ type: 8, data: { choices: mine().filter((x) => !q || x.text.toLowerCase().includes(q)).slice(0, 25).map((x) => ({ name: botCut(x.text, 100), value: "#" + x.id })) } }); }
  if (it.type === 2 && opt.add != null) { const text = clean(opt.add); if (!text) return botSay("The to-do was empty. Nothing was added."); const err = await addOne(text); if (err) return botSay(err); note = "✓ Added to your to-dos."; }
  if (it.type === 2 && opt.remove != null) { const q = String(opt.remove).trim(), m = /^#([\w-]{1,24})$/.exec(q), x = (m && one(m[1])) || mine().find((v) => v.text.toLowerCase().includes(q.toLowerCase()));
    return x ? botSay("Delete the to-do “" + botCut(x.text, 200) + "”?", { components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, delete", custom_id: "tdp:rmy:" + x.id }, { type: 2, style: 2, label: "Keep", custom_id: "tdp:back:0" }] }] }) : botSay("No to-do matches: pick it from the suggestions. Nothing was deleted."); }
  if (it.type === 3 && cid.startsWith("tdp:")) { const [, act, id0] = cid.split(":"), id = act === "tick" || act === "pick" ? String((d.values || [])[0] || "") : id0, x = one(id);
    if (act === "add") return botModal("tdpn:0", "New to-do", [botInput("text", "What to do", { max: 300 })]);
    if (act !== "back" && !x) return botSay("That to-do is not there any more (ticked or deleted).");
    if (act === "pick") return Response.json({ type: 7, data: { content: "📝 " + botCut(x.text, 300) + "\n-# since " + x.date, flags: 64, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [{ type: 2, style: 2, label: "✏️ Edit", custom_id: "tdp:ed:" + x.id }, { type: 2, style: 3, label: "✅ Done", custom_id: "tdp:ok:" + x.id }, { type: 2, style: 4, label: "🗑 Delete", custom_id: "tdp:rm:" + x.id }, { type: 2, style: 2, label: "← Back", custom_id: "tdp:back:0" }] }] } });
    if (act === "ed") return botModal("tdpe:" + x.id, "Edit the to-do", [botInput("text", "What to do", { max: 300, value: x.text })]);
    if (act === "rm") return Response.json({ type: 7, data: { content: "Delete the to-do “" + botCut(x.text, 200) + "”?", flags: 64, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, delete", custom_id: "tdp:rmy:" + x.id }, { type: 2, style: 2, label: "Keep", custom_id: "tdp:back:0" }] }] } });
    if (act === "tick" || act === "ok") { x.done = true; await wsSave(ws); note = "✓ Done: " + botCut(x.text, 80); }
    if (act === "rmy") { ws.items = ws.items.filter((v) => v.id !== x.id); await wsSave(ws); note = "✓ Deleted: " + botCut(x.text, 80); }
  }
  if (it.type === 5) { const f = {}; for (const row of d.components || []) for (const c of row.components || (row.component ? [row.component] : [])) f[c.custom_id] = String(c.value == null ? "" : c.value); const text = clean(f.text);
    if (!text) return botSay("The to-do was empty. Nothing was saved.");
    if (cid.startsWith("tdpe:")) { const x = one(cid.slice(5)); if (!x) return botSay("That to-do is not there any more. Your text:\n" + text); x.text = text; await wsSave(ws); note = "✓ Saved."; }
    else { const err = await addOne(text); if (err) return botSay(err + "\nYour text:\n" + text); note = "✓ Added to your to-dos."; } }
  const wsNow = ws || d._ws || null, todo = ((wsNow && wsNow.items) || []).filter(isMine);
  if (it.type === 3 && cid === "td:done") { const pid = String((d.values || [])[0] || ""); if (!/^[\w-]{1,60}$/.test(pid)) return botSay("That task could not be found."); const tasks = await stub.boardTasks(uid); if (!tasks.some((x) => x.id === pid)) return botSay("That task is not waiting for you any more."); await stub.boardDone(pid, uid, true); }
  const tasks = await stub.boardTasks(uid), ments = await stub.boardMentions(uid), open = (await stub.boardList()).filter((t) => Array.isArray(t.ck) && t.ck[1] > t.ck[0]);
  const L = ["📋 **Your tasks on the board** (" + tasks.length + ")"].concat(tasks.slice(0, 8).map((x) => "• " + botCut(pk(x.txt), 150) + " — *" + botCut(pk(x.title), 50) + "*, from " + ((x.by && x.by.name) || "?") + " · [open](<" + TODO_URL + x.tid + "&p=" + x.id + ">)"));
  if (tasks.length > 8) L.push("… and " + (tasks.length - 8) + " more"); if (!tasks.length) L.push("• nothing is waiting for you");
  if (ments.length) { L.push("", "📣 **Mentions of you, last 14 days** (" + ments.length + ")"); ments.slice(0, 5).forEach((x) => L.push("• " + ((x.by && x.by.name) || "?") + ": " + botCut(pk(x.txt), 110) + " · [open](<" + TODO_URL + x.tid + "&p=" + x.id + ">)")); if (ments.length > 5) L.push("… and " + (ments.length - 5) + " more"); }
  try { const own = wsOwn(((await stub.kvGet("ws-owners")) || {})[uid]).ev;   // 🎯 my events: only which events are mine, nothing else of the workspace (each person's entry is { ev, parts, duties }: the first version read it as a plain list and so showed nothing — Sherry: "我還是沒看到todo有更新")
    if (own.length) { const cal = await evCal(); let evs = []; try { const f = JSON.parse(await getText("data/events-x7k2p9.json")), dd = await openData(f.data, env); evs = (dd && dd.events) || []; } catch (e) {}
      const mineNow = cal ? tdEvents(cal, evs, own, lang, Date.now()) : [];
      L.unshift("🎯 **My events** (" + mineNow.length + ")", ...(mineNow.length ? mineNow.slice(0, 6) : ["• none of your events is on today or starts in the next 2 days"]), ""); }
  } catch (e) {}
  L.unshift("📝 **My to-dos** (" + todo.length + ")", ...(todo.length ? todo.slice(0, 12).map((x) => "• " + botCut(x.text, 160) + (x.date < today ? " — *since " + x.date.slice(5) + "*" : "")) : ["• none — add one with the ➕ button, or `/todo add:`"]), ...(todo.length > 12 ? ["… and " + (todo.length - 12) + " more"] : []), "");
  if (note) L.unshift(note, "");
  if (open.length) { L.push("", "☑️ **Topics with open “To decide” lines** (" + open.length + ")"); open.slice(0, 8).forEach((t) => L.push("• " + botCut(pk(t.title), 70) + " — " + t.ck[0] + "/" + t.ck[1] + " · [open](<" + TODO_URL + t.id + ">)")); if (open.length > 8) L.push("… and " + (open.length - 8) + " more"); }
  const tdOpts = todo.slice(0, 25).map((x) => ({ label: botCut(x.text, 100), value: x.id }));
  const data = { content: botCut(L.join("\n"), 1990), flags: 64, allowed_mentions: { parse: [] }, components: (todo.length ? [{ type: 1, components: [{ type: 3, custom_id: "tdp:tick", placeholder: "✅ Tick one of my to-dos as done…", options: tdOpts }] }, { type: 1, components: [{ type: 3, custom_id: "tdp:pick", placeholder: "✏️ Edit or delete one of my to-dos…", options: tdOpts }] }] : [])
    .concat(tasks.length ? [{ type: 1, components: [{ type: 3, custom_id: "td:done", placeholder: "✅ Tick a board task as done…", options: tasks.slice(0, 25).map((x) => ({ label: botCut(pk(x.txt) || "(no text)", 100), value: x.id })) }] }] : [], [{ type: 1, components: [{ type: 2, style: 1, label: "➕ Add a to-do", custom_id: "tdp:add:0" }] }]) };
  return Response.json({ type: it.type === 3 || (it.type === 5 && it.message) ? 7 : 4, data });
}
/* 📍 /where (Sherry 2026-12-31: "who is where — an extra") — every place a member has in the battle tables of the shared 📊 Roster plans (NXS and nxs):
   plan, stage, building, and whether as attacker, defender or joiner (the plan's own column names). Who may: the 📊 Roster column of the 👥 table. */
function whText(plans, r) {
  const L = [], split = (v) => String(v || "").split(/[,，]/).map((x) => x.trim()).filter(Boolean);   // as listOf() on the page
  const list = Object.values(plans || {}).filter((p) => p && p.w !== "f" && p.tb && Array.isArray(p.tb.groups)).sort((a, b) => (b.at || b.t || 0) - (a.at || a.t || 0));
  for (const p of list) { const tb = p.tb, st = split(tb.stages), teams = split(tb.teams), cols = tb.cols || {}, hits = [];
    for (const g of tb.groups) { const row = (g.rows || [])[0]; if (!row) continue;
      for (const k of ["att", "def", "join"]) if ((row[k] || []).some((c) => c && c.kind === "p" && String(c.id) === r[0])) hits.push((st[g.sec] || "Stage " + ((g.sec || 0) + 1)) + " · " + ([String(row.target || "").trim(), String(row.tl || "").trim() || (tb.ev === "tri" ? teams[g.team] || "" : "")].filter(Boolean).join(" · ") || "(no building)") + " — " + (cols[k] || { att: "Attacker", def: "Defenders", join: "Joiners" }[k])); }
    if (hits.length) { L.push("**" + botCut(p.name || "(plan)", 50) + "** [" + (p.w === "x" ? "nxs" : "NXS") + "]"); hits.slice(0, 8).forEach((h) => L.push("　• " + botCut(h, 160))); if (hits.length > 8) L.push("　• … " + (hits.length - 8) + " more"); } }
  return "📍 **" + r[1] + "** [" + r[2] + "] in the battle tables" + (L.length ? ":\n" + L.join("\n") : ": not placed in any plan.");
}
async function botWhere(it, d, env, stub, perms, du) {
  const u = perms.users && perms.users[du.id], lvl = roleOf(perms, du.id) === "admin" ? "edit" : (u && u.perms && u.perms.ranking) || "none", ok = lvl === "edit" || lvl === "view";
  if (it.type === 4) { if (!ok) return Response.json({ type: 8, data: { choices: [] } }); const f = (d.options || []).find((o) => o.focused) || {}; return Response.json({ type: 8, data: { choices: botFind(await botRoster(env, stub, false), f.value).map((r) => ({ name: botCut(r[1] + " · " + r[0] + " · [" + r[2] + "]", 100), value: "#" + r[0] })) } }); }
  if (!ok) return botSay("This needs access to 📊 Roster on the 👥 officer table. Nothing was shown.");
  const ros = await botRoster(env, stub, false), q = String(((d.options || []).find((o) => o.name === "player") || {}).value || "").trim(), pick = /^#(\d{5,12})$/.exec(q), r = pick ? ros.find((x) => x[0] === pick[1]) : botFind(ros, q)[0];
  if (!ros.length) return botSay("The roster could not be read just now. Please try again in a few minutes.");
  if (!r) return botSay("Nobody in the NXS or nxs roster matches “" + botCut(q, 60) + "”.");
  return botSay(botCut(whText(await stub.rpAll(), r), 1990));
}
/* 📒 SHARED MARCH TIMES (Sherry 2027-01-01: first "on each device", then "make it shared" so the bot can call them up): who marches how many
   seconds to which target, ours and theirs — one list for every officer on the 👥 table, used by the ⏱️ rally window (/rtbook) and by the bot
   (/march, and the pick options of /rally). kv "rt-book" = { list: [{ n: name, e: 1 for theirs, t: [[target, "42"]] }], at, by }. */
const mbSame = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
// Three lists since 2027-01-02 (Sherry: "我們可能會有我方 敵方 還有反集結" — the counter-rally captains are OURS, kept apart from the attack captains): e = 0 ours, 1 theirs, 2 our counter-rally.
// And a name may stand in a list before its time is known ("我想先把名字打好", times come later): t = [].
const mbSide = (e) => (e === 2 || e === "2" || e === "c" || e === "counter" ? 2 : e && e !== "0" && e !== "u" && e !== "ours" ? 1 : 0);
const MB_SIDE = ["Ours", "Theirs", "Counter-rally (ours)"];
const mbNm = (v) => String(v || "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 30);
function mbName(list, name, e) {   // a name without a time; false = empty, there already, or the list is full
  name = mbNm(name); const sd = mbSide(e); if (!name || list.length >= 150 || list.some((x) => mbSame(x.n, name) && mbSide(x.e) === sd)) return false;
  list.push({ n: name, e: sd, t: [] }); return true;
}
function mbPut(list, name, enemy, target, sec) {   // false = not a name + time, or the list is full
  name = String(name || "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 30); target = String(target || "").replace(/[\u0000-\u001f|]/g, "").trim().slice(0, 24); sec = String(sec || "").trim().slice(0, 8);
  if (!name || isNaN(rlSecs(sec)) || rlSecs(sec) > 3600) return false;
  const sd = mbSide(enemy); let p = list.find((x) => mbSame(x.n, name) && mbSide(x.e) === sd); if (!p) { if (list.length >= 150) return false; p = { n: name, e: sd, t: [] }; list.push(p); }
  const i = p.t.findIndex((x) => mbSame(x[0], target)); if (i >= 0) p.t[i] = [target, sec]; else { if (p.t.length >= 12) return false; p.t.push([target, sec]); }
  return true;
}
function mbDel(list, name, enemy, target) { const sd = mbSide(enemy), pi = list.findIndex((x) => mbSame(x.n, name) && mbSide(x.e) === sd); if (pi < 0) return false; const p = list[pi], n0 = p.t.length;
  p.t = target == null ? [] : p.t.filter((x) => !mbSame(x[0], target)); if (!p.t.length && (n0 || target == null)) list.splice(pi, 1); return p.t.length !== n0 || (target == null && !n0); }
/* 🧹 everything at once (Sherry 2027-01-01: "how do I remove everyone in one go" — after a battle the whole list is stale): all of it, or only one
   target, or only one side. side: "" = all, "u" = ours, "e" = theirs, "c" = our counter-rally. Returns how many times went (a name without a time counts as one when everything of its list goes). */
function mbClear(list, target, side) { let n = 0; const want = side === "u" ? 0 : side === "e" ? 1 : side === "c" ? 2 : -1;
  for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; if (want >= 0 && mbSide(p.e) !== want) continue; const k = p.t.length; if (!k && target) continue;
    p.t = target ? p.t.filter((x) => !mbSame(x[0], target)) : []; n += k ? k - p.t.length : 1; if (!p.t.length) list.splice(i, 1); }
  return n; }
const mbCount = (list, target, side) => mbClear(JSON.parse(JSON.stringify(list)), target, side);
const mbClean = (l) => (Array.isArray(l) ? l : []).filter((p) => p && typeof p.n === "string" && Array.isArray(p.t)).map((p) => ({ n: p.n, e: mbSide(p.e), t: p.t.filter((x) => Array.isArray(x)).map((x) => [String(x[0] || ""), String(x[1] || "")]) }));
async function mbGet(stub) { return mbClean(((await stub.kvGet("rt-book")) || {}).list); }
async function rtBookRoute(stub, user, body, token, perms) {
  if (!roleOf(perms, user.id)) return json({ error: "no_access", token }, 403);
  const op = String(body.op || "get"), list = await mbGet(stub), done = async () => { await stub.kvSet("rt-book", { list, at: Date.now(), by: String(user.name || "").slice(0, 40) }); return json({ ok: true, token, list }); };
  if (op === "get") return json({ ok: true, token, list });
  if (op === "put") return mbPut(list, body.n, body.e, body.g, body.s) ? done() : json({ error: "bad request", token }, 400);
  if (op === "del") return mbDel(list, body.n, body.e, body.g) ? done() : json({ ok: true, token, list });
  if (op === "clear") return mbClear(list, String(body.g || "").trim(), body.side === "u" || body.side === "e" || body.side === "c" ? body.side : "") ? done() : json({ ok: true, token, list });
  if (op === "names") { let n = 0; for (const nm of (Array.isArray(body.names) ? body.names : []).slice(0, 60)) if (mbName(list, nm, body.e)) n++; return n ? done() : json({ ok: true, token, list }); }   // names first, times later
  if (op === "import") { let n = 0; for (const p of mbClean(body.list).slice(0, 150)) for (const x of p.t.slice(0, 12)) if (mbPut(list, p.n, p.e, x[0], x[1])) n++; return n ? done() : json({ ok: true, token, list }); }
  return json({ error: "bad request", token }, 400);
}
const mbLine = (p, only) => p.t.filter((x) => !only || mbSame(x[0], only)).map((x) => (x[0] && !only ? x[0] + " " : "") + "**" + (isNaN(rlSecs(x[1])) ? x[1] : rlDur(rlSecs(x[1]))) + "**").join(" · ");
async function botMarch(it, d, stub, perms, du) {
  if (!roleOf(perms, du.id)) return it.type === 4 ? Response.json({ type: 8, data: { choices: [] } }) : botSay("This is for officers on the 👥 officer table. Nothing was done.");
  const list = await mbGet(stub), sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value])), enemy = mbSide(o.side === "theirs" ? 1 : o.side === "counter" ? 2 : 0);
  if (it.type === 4) { const f = (sub.options || []).find((x) => x.focused) || {}, q = botNorm(f.value), seen = new Set(), vals = f.name === "target" ? list.flatMap((p) => p.t.map((x) => x[0])) : list.map((p) => p.n);
    return Response.json({ type: 8, data: { choices: vals.filter((v) => v && !seen.has(v.toLowerCase()) && seen.add(v.toLowerCase()) && (!q || botNorm(v).includes(q))).slice(0, 25).map((v) => ({ name: botCut(v, 100), value: botCut(v, 100) })) } }); }
  if (it.type === 5) {   // the filled-in form of /march fill: mf|<side>|<target> — "Name: 42" a line; a line without a time keeps (or adds) the name
    const [, sd0, ...g0] = String(d.custom_id).split("|"), sd = mbSide(+sd0), tg = g0.join("|"), txt = ((((d.components || [])[0] || {}).components || [])[0] || {}).value || ""; let nT = 0, nN = 0; const bad = [];
    for (const ln of String(txt).split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 150)) { const m = /^(.*?)\s*[:：=]\s*(\S*)$/.exec(ln) || /^(.*\S)\s+(\d[\d:：.]*)$/.exec(ln), nm = mbNm(m ? m[1] : ln), tm = m ? m[2] : "";
      if (!nm) continue; if (!tm) { if (mbName(list, nm, sd)) nN++; continue; } if (mbPut(list, nm, sd, tg, tm)) nT++; else bad.push(botCut(ln, 40)); }
    if (nT || nN) await stub.kvSet("rt-book", { list, at: Date.now(), by: botCut(du.global_name || du.username || "?", 40) });
    return botSay((nT || nN ? "✓ " : "") + MB_SIDE[sd] + (tg ? " · " + tg : "") + ": " + nT + " time(s) saved" + (nN ? ", " + nN + " new name(s)" : "") + "." + (bad.length ? "\nCould not be read (write seconds `42` or `1:05`): " + bad.slice(0, 8).join(" · ") : "")); }
  if (sub.name === "names") { const add = [], had = []; for (const nm of String(o.names || "").split(/[,;\n，、]+/).map((x) => x.trim()).filter(Boolean).slice(0, 60)) (mbName(list, nm, enemy) ? add : had).push(mbNm(nm));
    if (!add.length) return botSay(had.length ? "All of these are on the list already: " + botCut(had.join(", "), 300) + ". Nothing was changed." : "Write the names, separated by commas. Nothing was changed.");
    await stub.kvSet("rt-book", { list, at: Date.now(), by: botCut(du.global_name || du.username || "?", 40) });
    return botSay("✓ " + MB_SIDE[enemy] + " + " + add.join(", ") + (had.length ? "\nOn the list before: " + had.join(", ") : "") + "\nTheir times: `/march fill` (everyone in one form) or `/march set`."); }
  if (sub.name === "fill") { const tg = String(o.target || "").replace(/[\u0000-\u001f|]/g, "").trim().slice(0, 24), ppl = list.filter((p) => p.e === enemy);
    if (!ppl.length) return botSay("There is no name in “" + MB_SIDE[enemy] + "” yet. `/march names` adds them. Nothing was changed.");
    const val = ppl.map((p) => { const x = p.t.find((y) => mbSame(y[0], tg)); return p.n + ": " + (x ? x[1] : ""); }).join("\n");
    return botModal(botCut("mf|" + enemy + "|" + tg, 100), botCut(MB_SIDE[enemy].replace(" (ours)", "") + (tg ? " · " + tg : "") + " — times", 45), [botInput("t", "Name: seconds — 42 or 1:05, one a line", { long: true, max: 3500, value: botCut(val, 3500) })]); }
  if (sub.name === "list") { const only = String(o.target || "").trim(), ppl = list.filter((p) => !only || p.t.some((x) => mbSame(x[0], only)));
    if (!ppl.length) return botSay(only ? "Nobody has a march time for “" + botCut(only, 40) + "”." : "No march time is saved yet. `/march names` puts the names in first, `/march set` saves one time.");
    const part = (e, lab) => { const L = ppl.filter((p) => p.e === e).map((p) => "• " + p.n + " — " + (mbLine(p, only) || "(no time yet)")); return L.length ? [lab].concat(L) : []; };
    return botSay(botCut(["📒 **March times**" + (only ? " — " + only : "")].concat(part(0, "Ours:"), part(2, "Counter-rally (ours):"), part(1, "Theirs:")).join("\n"), 1990)); }
  let nm = ""; try { nm = (await stub.nameOf(du.id)) || ""; } catch (e) {} const by = botCut(nm || (it.member && it.member.nick) || du.global_name || du.username || "?", 40);
  const save = () => stub.kvSet("rt-book", { list, at: Date.now(), by });
  if (it.type === 3) {   // the "yes, clear" button: mc|<side>|<target>
    const [, sd, ...g] = String(d.custom_id).split("|"), n = mbClear(list, g.join("|"), sd); if (n) await save();
    return Response.json({ type: 7, data: { content: n ? "✓ Cleared " + n + " march time(s)." : "Nothing was left to clear.", components: [], flags: 64 } }); }
  if (sub.name === "clear") { const tg = String(o.target || "").trim(), sd = o.side === "ours" ? "u" : o.side === "theirs" ? "e" : o.side === "counter" ? "c" : "", n = mbCount(list, tg, sd);
    if (!n) return botSay("There is nothing to clear" + (tg ? " for “" + botCut(tg, 40) + "”" : "") + ".");
    return botSay("🧹 Clear **" + n + "** march time(s)" + (tg ? " for “" + botCut(tg, 40) + "”" : "") + (sd ? " — " + (sd === "u" ? "ours only" : sd === "c" ? "our counter-rally only" : "theirs only") : " — every list") + "? This is the list every officer shares; it cannot be undone.", { components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, clear " + n, custom_id: botCut("mc|" + sd + "|" + tg, 100) }] }] }); }
  if (sub.name === "set") { if (!mbPut(list, o.name, enemy, o.target, o.seconds)) return botSay("That could not be saved: a name and a march time are needed — seconds (`42`) or minutes:seconds (`1:05`). Nothing was changed."); await save();
    const p = list.find((x) => mbSame(x.n, o.name) && x.e === enemy); return botSay("✓ " + MB_SIDE[enemy] + " · **" + p.n + "** — " + mbLine(p)); }
  if (sub.name === "remove") { if (!mbDel(list, o.name, enemy, o.target == null || String(o.target).trim() === "" ? null : o.target)) return botSay("Nothing like that is saved (check the name, the side and the target). Nothing was changed."); await save(); return botSay("✓ Removed."); }
  return botSay("Unknown command.");
}
/* 🤖 /help (Sherry 2027-01-01: "something that introduces every function, briefly"): one short line per command. Chinese for a Chinese Discord,
   English otherwise. Keep it in step with BOT_COMMANDS. */
const BOT_HELP = {
  en: ["🤖 **NXS bot — what it can do**",
    "📁 `/case new` · `open` · `list` · `delete` — member cases. Also: right-click a message → Apps → *Log as a member case*",
    "🖼️ Pictures: `/case new` and `/board new` take up to three (`picture:`); `/case picture` and `/board picture` add them to a case or a topic; a right-clicked message brings its pictures along",
    "🗳️ `/poll new` · `list` · `delete` — officer polls, the same ones as on the 💬 board; `list` posts one again. A poll opens with @everyone, and when it closes the result is posted with @everyone",
    "📅 `/events show` — what is on today and the next days (UTC) · `/events time` — set an event's times",
    "🪪 `/player` — a member's basics: Power, Town Center, troops, Mystic Trial",
    "🧩 `/team show` — who is in which team, with the link to the sheet · `/team add team: players:` (names with commas; they leave their old team) · `/team remove` · `/team lead` · `/team new` · `/team rename` · `/team drop` · `/team notes` (the guidelines) · `/team clear` — the sheet can also be changed by hand",
    "🪖 `/troops` — one alliance (NXS or nxs): who has TG5 in all three troop types and who in some (those without it are only counted) · `level:` for another level",
    "📍 `/where` — where a member is placed in the battle tables",
    "🔎 `/changes` — who upgraded what: today, 3 days or 7 days; by player name or by NAP alliance; `top:` 5, 10, 20 or everyone (default: the 5 biggest increases)",
    "🎯 `/blacklist show` · `find` · `add` · `note` · `remove` — the All Out blacklist",
    "👁 `/watch add` · `show` · `open` · `remove` — players of other alliances we keep an eye on, with why and what they did since. Also: right-click a message → Apps → *Add to the watchlist*",
    "🏯 `/sanctuary show` · `time` · `clear` — Sanctuary Battle: what we signed up for, the hours, on Friday the final times; gives the text for the game (with the distance) and puts the times in the event posts. The same data as 🗂️ My workspace",
    "📋 `/guide show` · `save` · `delete` — the events' in-game guides, the same ones as on 📅 Events: each chat message as a block to copy (dates filled in, length checked against 512). Also: right-click a message → Apps → *Save as event guide*",
    "⏱️ `/rally` — who starts first and at which rally countdown the others start",
    "📣 Answers are posted in the channel, for everyone there. Only you see: `/todo`, the 🏯 card while you fill it in, this list, and questions like “Delete …?”",
    "📒 `/march names` (put the names in first) · `fill` (one form: the times behind the names) · `set` · `list` · `remove` · `clear` — saved march times in three lists: ours, our counter-rally, theirs; `/rally` can pick from them",
    "💬 `/board list` · `open` · `new` · `delete` — the officers' board: read a topic, reply, edit your own messages, delete. Also: right-click a message → Apps → *Add to the board*",
    "📋 `/todo` — your own to-dos (add with ➕ or `add:`, tick, edit, delete — the same ones as the dated notes in 🗂️ My workspace), your events (today and the next 2 days), your board tasks, mentions and open “To decide” lines",
    "", "Admins: `/poll here`, `/events here`, `/events off`",
    "Answers are shown only to you unless you post them. Every command follows your rights on the 👥 officer table. Changes to the blacklist and to event times reach the site in about 2–3 minutes."],
  zh: ["🤖 **NXS 機器人能做的事**",
    "📁 `/case new`・`open`・`list`・`delete` — 成員個案。也可以對訊息按右鍵 → 應用程式 → *Log as a member case*",
    "🖼️ 圖片：`/case new` 和 `/board new` 最多可以附三張（`picture:`）；`/case picture`、`/board picture` 可以把圖片加進已有的個案或主題；對訊息按右鍵時，訊息裡的圖片會一起帶進去",
    "🗳️ `/poll new`・`list`・`delete` — 幹部投票，跟 💬 留言板上的是同一批；`list` 可以把投票重新貼出來。開投票時會 @everyone，結束時會 @everyone 公布結果",
    "📅 `/events show` — 今天和接下來幾天有什麼活動（UTC）・`/events time` — 設定活動時間",
    "🪪 `/player` — 成員的基本資料：實力、主城、兵種、秘境試煉",
    "🧩 `/team show` — 誰在哪一隊，附試算表連結 · `/team add team: players:`（名字用逗號分開；會自動離開原本的隊）· `/team remove` · `/team lead` · `/team new` · `/team rename` · `/team drop` · `/team notes`（下面的說明）· `/team clear` — 試算表也可以直接手動改",
    "🪖 `/troops` — 一個聯盟（NXS 或 nxs）：誰三個兵種都是 TG5、誰只有部分（還沒有的只算人數，不列名單） · `level:` 可查別的等級",
    "📍 `/where` — 某個成員被排在戰鬥分工表的哪裡",
    "🔎 `/changes` — 誰升級了什麼：今天、3 天或 7 天；可以用名字找，也可以選 NAP 的聯盟；`top:` 可選前 5、10、20 名或全部（預設是增加最多的前 5 名）",
    "🎯 `/blacklist show`・`find`・`add`・`note`・`remove` — All Out 黑名單",
    "👁 `/watch add`・`show`・`open`・`remove` — 我們在觀察的其他聯盟玩家：為什麼列入、之後又做了什麼。也可以對訊息按右鍵 → 應用程式 → *Add to the watchlist*",
    "🏯 `/sanctuary show`・`time`・`clear` — 遺跡爭奪：報名了哪些、報名時段、星期五的最終時間；會給出貼到遊戲的文字（含距離），時間也會出現在活動貼文裡。跟 🗂️ 我的工作區是同一份資料",
    "📋 `/guide show`・`save`・`delete` — 各活動的遊戲內攻略，跟 📅 活動頁上的是同一批：每一則聊天訊息各一個可複製的區塊（日期會填好，並檢查有沒有超過 512 字）。也可以對訊息按右鍵 → 應用程式 → *Save as event guide*",
    "⏱️ `/rally` — 誰先開集結，其他人在集結倒數到幾分幾秒時開",
    "📣 指令的回覆會直接貼在頻道上，頻道裡的人都看得到。只有自己看得到的：`/todo`、填寫中的 🏯 卡片、這份清單，以及「確定要刪除嗎？」這類詢問",
    "📒 `/march names`（先把名字放進去）・`fill`（一張表單：在名字後面填時間）・`set`・`list`・`remove`・`clear` — 記住的行軍時間，分三份名單：我方、我方反集結、對方；`/rally` 可以直接從裡面選人",
    "💬 `/board list`・`open`・`new`・`delete` — 幹部留言板：看主題、回覆、編輯自己的留言、刪除。也可以對訊息按右鍵 → 應用程式 → *Add to the board*",
    "📋 `/todo` — 你自己的待辦（用 ➕ 或 `add:` 新增，可以打勾、修改、刪除；跟 🗂️ 我的工作區裡有日期的筆記是同一批）、你負責的活動（今天和接下來 2 天）、留言板上你的任務、提到你的訊息、還沒決定的事項",
    "", "管理員：`/poll here`、`/events here`、`/events off`",
    "回覆預設只有自己看得到，按了貼到頻道才會公開。每個指令都照你在 👥 幹部表上的權限。黑名單和活動時間的更動，大約 2 到 3 分鐘後網站才會跟上。"],
};
function botHelp(it, d, perms, du) {
  if (!roleOf(perms, du.id)) return botSay("This bot is for officers on the 👥 officer table.");
  const share = (d.options || []).some((x) => x.name === "share" && x.value), txt = (BOT_HELP[share ? "en" : EV_LANGS[it.locale] === "zh" ? "zh" : "en"]).join("\n");
  return Response.json({ type: 4, data: { embeds: [{ description: botCut(txt, 4000) }], allowed_mentions: { parse: [] }, ...(share ? {} : { flags: 64 }) } });   // an embed: the list is longer than one message (2,000 characters)
}
// ───────────────────────── 💬 BOARD FROM DISCORD (2027-01-01) ─────────────────────────
// Sherry: "留言板應該也要可以跟poll一樣 可以被加東西 可以被叫出來 可以被修改 可以被刪除". Everything goes through boardRoute, so the rights, translations,
// notifications and the 🗄️ Deleted list are the same as on the officer page. Editing: own messages only. Deleting: own, or any with the 👥 switch.
// Pictures are not shown in Discord (a count and the link to the site). custom_id: bb:<act>:<topic>[:<post>], forms bbn:<parent> / bbr:<topic> / bbe:<topic>:<post>.
const bbPk = (x, lang) => String((x && (x[lang] || x.en || x.orig || Object.values(x).find((v) => typeof v === "string"))) || "").replace(/\s+\n/g, "\n").trim();
const bbOne = (x, lang, n) => botCut(bbPk(x, lang).replace(/\s+/g, " "), n);
const bbId = (v) => (/^[a-z0-9]{6,24}$/.test(String(v || "")) ? String(v) : "");
function bbListText(topics, lang) {
  const top = topics.filter((t) => !t.par), kids = (id) => topics.filter((t) => t.par === id).length;
  if (!top.length) return "💬 The board has no topic yet. `/board new` opens one.";
  const L = ["💬 **Board** — " + top.length + " topic(s)"];
  for (const t of top.slice(0, 25)) { const s = (t.pin ? "📌 " : "") + (t.act ? "🟢 " : "") + (t.dec ? "🔨 " : "") + "**" + bbOne(t.title, lang, 70) + "** · " + t.n + " msg" + (kids(t.id) ? " · " + kids(t.id) + " sub" : "") + (t.ck ? " · ☑ " + t.ck[0] + "/" + t.ck[1] : "") + " · <t:" + Math.floor(t.last / 1000) + ":R>"; if (L.join("\n").length + s.length > 1850) break; L.push(s); }
  if (top.length > L.length - 1) L.push("… and " + (top.length - (L.length - 1)) + " more (type a name in `/board open`)");
  return L.join("\n");
}
function bbCard(t, lang, uid, mayDel, note) {   // laid out like the 💬 Board page (Sherry 2027-01-01: "讓版面盡可能跟我們留言板貼齊"): title, description, decision, to decide, then every message in order with who and when
  const first = t.posts[0] || {}, rest = t.posts.slice(1), img = (p) => (p.meta && p.meta.img && p.meta.img.length ? " 🖼×" + p.meta.img.length : ""), dec = t.dec && t.posts.find((p) => p.id === t.dec);
  const at = (p) => "<t:" + Math.floor((p.at || t.at) / 1000) + ":R>" + (p.ed ? " (edited)" : "");
  const head = [(note ? note + "\n" : "") + "💬 **" + bbOne(t.title, lang, 120) + "**" + (t.act ? " · 🟢 in progress" : "") + (t.pin ? " · 📌" : ""), t.parTitle ? "↳ under: " + bbOne(t.parTitle, lang, 80) : "",
    "**" + ((first.by && first.by.name) || "?") + "** · " + at(first), botCut(bbPk(first.txt, lang), 500) + img(first),
    dec ? "🔨 **Decision:** " + bbOne(dec.txt, lang, 220) : "", t.chk && t.chk.length ? "☑ To decide (" + t.chk.filter((c) => c.d).length + "/" + t.chk.length + "): " + t.chk.slice(0, 8).map((c) => (c.d ? "~~" + bbOne(c.t, lang, 50) + "~~" : bbOne(c.t, lang, 50))).join(" · ") : "",
    t.subs && t.subs.length ? "🗂️ Sub-topics: " + t.subs.slice(0, 8).map((x) => bbOne(x.title, lang, 40)).join(" · ") : ""].filter(Boolean);
  const foot = t.posts.length + " message(s) · [open on the site](<" + TODO_URL + t.id + ">)", line = (p, n) => "**" + ((p.by && p.by.name) || "?") + "** · " + at(p) + (t.dec === p.id ? " · 🔨" : "") + "\n" + botCut(bbPk(p.txt, lang), n) + img(p);
  let body = [], room = 1900 - head.join("\n").length - foot.length;
  for (let k = rest.length - 1; k >= 0; k--) { const s = line(rest[k], rest.length > 6 ? 200 : 350); if (s.length + 2 > room) break; body.unshift(s); room -= s.length + 2; }   // the newest always fit; older ones as far as one Discord message goes
  const L = head.concat(rest.length ? ["────────"] : [], rest.length > body.length ? ["… " + (rest.length - body.length) + " earlier message(s): open on the site"] : [], body.length ? [body.join("\n\n")] : [], [foot]);
  const b = (label, act, style) => ({ type: 2, style: style || 2, label, custom_id: "bb:" + act + ":" + t.id });
  const act = t.posts.filter((p) => mayDel || (p.by && p.by.id === uid)).slice(-25);
  const rows = [{ type: 1, components: [b("💬 Reply", "re", 1), b("📣 Post in channel", "post"), b("🔄", "ref")] }];
  if (act.length) rows.push({ type: 1, components: [{ type: 3, custom_id: "bb:m:" + t.id, placeholder: "✏️ 🗑 Edit or delete a message…", options: act.map((p) => ({ label: botCut((t.posts[0].id === p.id ? "★ " : "") + ((p.by && p.by.name) || "?") + ": " + bbOne(p.txt, lang, 70), 100), value: p.id, ...(t.posts[0].id === p.id ? { description: "The first message = the topic itself" } : {}) })) }] });
  if (t.subs && t.subs.length) rows.push({ type: 1, components: [{ type: 3, custom_id: "bb:open:0", placeholder: "Open a sub-topic…", options: t.subs.slice(0, 25).map((x) => ({ label: botCut(bbOne(x.title, lang, 90), 100), value: x.id })) }] });
  return { content: botCut(L.join("\n"), 1990), flags: 64, allowed_mentions: { parse: [] }, components: rows };
}
async function botBoard(it, d, env, ctx, stub, perms, du) {
  const lvl = pollMay(perms, du.id), lang = EV_LANGS[it.locale] || "en", cid = String(d.custom_id || ""), uid = String(du.id);
  if (it.type === 4) {   // suggestions: topics by name
    if (lvl === "none") return Response.json({ type: 8, data: { choices: [] } });
    const sub = (d.options || [])[0] || {}, f = (sub.options || []).find((x) => x.focused) || {}, q = String(f.value || "").trim().toLowerCase(), all = await stub.boardList();
    return Response.json({ type: 8, data: { choices: all.filter((t) => !q || Object.values(t.title || {}).some((v) => typeof v === "string" && v.toLowerCase().includes(q))).slice(0, 25).map((t) => ({ name: botCut((t.par ? "↳ " : "") + bbOne(t.title, lang, 90), 100), value: t.id })) } });
  }
  if (lvl === "none") return botSay("The board is for officers on the 👥 officer table with access to 💬 Board. Nothing was done.");
  const mayPost = lvl === "edit", mayDel = boardMayDel(perms, uid, mayPost);
  let nm = ""; try { nm = (await stub.nameOf(du.id)) || ""; } catch (e) {}
  const user = { id: uid, name: botCut(nm || (it.member && it.member.nick) || du.global_name || du.username || "?", 40), avatar: "" };
  const call = async (body) => { const r = await boardRoute(env, ctx, stub, user, { ...body, lang }, undefined, mayPost, perms); let j = {}; try { j = await r.json(); } catch (e) {} return j; };
  const failed = (j, text) => botSay((j.error === "view_only" ? "You can read the board but not write on it (👥 table)." : j.error === "not_yours" ? "That message is not yours. Only its writer can edit it; deleting other people's messages needs the 🗑 Board tick on the 👥 table." : j.error === "gone" ? "That topic or message does not exist (any more)." : j.error === "db_limit" ? "The server's daily storage allowance is used up (it resets at 00:00 UTC)." : j.error === "empty" ? "A title and a text are needed." : "It could not be saved (" + botCut(String(j.error || "error"), 40) + ").") + " Nothing was changed." + (text ? "\nYour text:\n" + botCut(text, 1400) : ""));
  const card = async (tid, type, note) => { const t = await stub.boardThread(tid); return t ? Response.json({ type, data: bbCard(t, lang, uid, mayDel, note) }) : botSay("That topic does not exist (any more)."); };
  const noWrite = () => botSay("You can read the board but not write on it (👥 table). Nothing was changed.");
  if (it.type === 2 && d.type === 3) {   // right-click a message → Apps → Add to the board
    if (!mayPost) return noWrite();
    const m = (d.resolved && d.resolved.messages && d.resolved.messages[d.target_id]) || {}, link = it.guild_id && m.channel_id && m.id ? "https://discord.com/channels/" + it.guild_id + "/" + m.channel_id + "/" + m.id : "";
    await botPicKeep(stub, uid, botAtts(m.attachments));   // 🖼️ the message's pictures go into the topic
    return botModal("bbn:0", "New board topic", [botInput("title", "Title", { max: 120 }), botInput("text", "Text", { long: true, max: 3800, value: botCut(String(m.content || ""), 3500) + (link ? "\n" + link : "") })]);
  }
  if (it.type === 2) {
    const sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
    if (sub.name === "list") { const all = await stub.boardList(), top = all.filter((t) => !t.par).slice(0, 25);
      return botSay(bbListText(all, lang), top.length ? { components: [{ type: 1, components: [{ type: 3, custom_id: "bb:open:0", placeholder: "Open a topic…", options: top.map((t) => ({ label: botCut(bbOne(t.title, lang, 90), 100), value: t.id })) }] }] } : {}); }
    if (sub.name === "open") { const q = String(o.topic || "").trim(); let tid = bbId(q);
      if (!tid || !(await stub.boardThread(tid))) { const all = await stub.boardList(), hit = all.find((t) => Object.values(t.title || {}).some((v) => typeof v === "string" && v.toLowerCase() === q.toLowerCase())) || all.find((t) => q && Object.values(t.title || {}).some((v) => typeof v === "string" && v.toLowerCase().includes(q.toLowerCase()))); tid = hit ? hit.id : ""; }
      return tid ? card(tid, 4) : botSay("No topic matches “" + botCut(q, 60) + "”."); }
    if (sub.name === "delete") { const q = String(o.topic || "").trim(); let tid = bbId(q), t = tid ? await stub.boardThread(tid) : null;
      if (!t) { const all = await stub.boardList(), hit = all.find((x) => Object.values(x.title || {}).some((v) => typeof v === "string" && v.toLowerCase() === q.toLowerCase())) || all.find((x) => q && Object.values(x.title || {}).some((v) => typeof v === "string" && v.toLowerCase().includes(q.toLowerCase()))); t = hit ? await stub.boardThread(hit.id) : null; }
      if (!t) return botSay("No topic matches “" + botCut(q, 60) + "”. Nothing was deleted.");
      const can = t.posts.filter((p) => mayDel || (p.by && p.by.id === uid)).slice(-25);
      if (!can.length) return botSay("There is nothing in **" + bbOne(t.title, lang, 80) + "** you may delete. Deleting other people's messages needs the 🗑 Board tick on the 👥 table.");
      return botSay("🗑 **" + bbOne(t.title, lang, 100) + "** — which message? The first one (★) is the topic itself: deleting it deletes the whole topic. You are asked once more before anything is deleted.", { components: [{ type: 1, components: [{ type: 3, custom_id: "bb:m:" + t.id, placeholder: "Choose a message…", options: can.map((p) => ({ label: botCut((t.posts[0].id === p.id ? "★ " : "") + ((p.by && p.by.name) || "?") + ": " + bbOne(p.txt, lang, 70), 100), value: p.id, ...(t.posts[0].id === p.id ? { description: "The first message = the topic itself" } : {}) })) }] }] }); }
    if (sub.name === "picture") {   // 🖼️ a reply with pictures
      if (!(mayPost || (perms.cfg && perms.cfg.mReply))) return noWrite(); const tid = bbId(o.topic); if (!tid) return botSay("Pick the topic from the suggestions. Nothing was sent.");
      const list = botOptAtts(d, o); if (!list.length) return botSay("That file is not a picture the bot can take (PNG, JPEG or WebP). Nothing was sent.");
      ctx.waitUntil((async () => { const images = await botPics(list); if (!images.length) return botEdit(it, { content: "⚠️ The picture could not be read from Discord, or it stayed too big even when made smaller. Nothing was sent." });
        const j = await call({ op: "reply", id: tid, text: String(o.text || ""), images }); return botEdit(it, j.ok && j.topic ? bbCard(j.topic, lang, uid, mayDel, "✓ Sent." + botPicNote(list.length, images.length)) : { content: "⚠️ It could not be sent (" + (j.error || "error") + "). Nothing was changed." }); })().catch(() => botEdit(it, { content: "Something went wrong on the server." })));
      return Response.json({ type: 5, data: { flags: 64 } }); }
    if (sub.name === "new") { if (!mayPost) return noWrite(); const par = bbId(o.under); await botPicKeep(stub, uid, botOptAtts(d, o));
      if (o.under && !(par && (await stub.boardThread(par)))) return botSay("The topic to put it under was not found: pick it from the suggestions. Nothing was saved.");
      return botModal("bbn:" + (par || "0"), "New board topic", [botInput("title", "Title", { max: 120 }), botInput("text", "Text", { long: true, max: 3800 })]); }
  }
  if (it.type === 3) {
    const [, act, a, b] = cid.split(":"), tid = act === "open" ? bbId((d.values || [])[0]) : bbId(a);
    if (act === "open") return card(tid, 4);
    if (act === "ref") return card(tid, 7);
    const t = await stub.boardThread(tid); if (!t) return botSay("That topic does not exist (any more).");
    if (act === "post") return Response.json({ type: 4, data: { content: bbCard(t, "en", "", false).content, allowed_mentions: { parse: [] } } });
    if (act === "re") return mayPost || (perms.cfg && perms.cfg.mReply) ? botModal("bbr:" + tid, botCut("Reply: " + bbOne(t.title, lang, 30), 45), [botInput("text", "Your message", { long: true, max: 3800 })]) : noWrite();
    const editForm = (p) => botModal("bbe:" + tid + ":" + p.id, "Edit your message", (t.posts[0].id === p.id ? [botInput("title", "Title", { max: 120, value: bbPk(t.title, "orig") })] : []).concat([botInput("text", "Text", { long: true, max: 3800, value: String((p.txt && p.txt.orig) || "") })]));
    if (act === "m") {   // one message chosen from the list → that message with its own buttons
      const p = t.posts.find((x) => x.id === (d.values || [])[0]); if (!p) return botSay("That message does not exist (any more).");
      const mine = p.by && p.by.id === uid, whole = t.posts[0].id === p.id;
      return Response.json({ type: 7, data: { content: botCut("💬 **" + bbOne(t.title, lang, 100) + "**\n**" + ((p.by && p.by.name) || "?") + "** · <t:" + Math.floor(p.at / 1000) + ":R>" + (whole ? " · ★ the first message (the topic itself)" : "") + "\n" + botCut(bbPk(p.txt, lang), 1400), 1990), flags: 64, allowed_mentions: { parse: [] },
        components: [{ type: 1, components: [].concat(mine ? [{ type: 2, style: 2, label: "✏️ Edit", custom_id: "bb:me:" + tid + ":" + p.id }] : [], mine || mayDel ? [{ type: 2, style: 4, label: whole ? "🗑 Delete the whole topic" : "🗑 Delete this message", custom_id: "bb:dlp:" + tid + ":" + p.id }] : [], [{ type: 2, style: 2, label: "↩ Back to the topic", custom_id: "bb:ref:" + tid }]) }] } });
    }
    if (act === "me") { const p = t.posts.find((x) => x.id === String(b || "")); return p && p.by && p.by.id === uid ? editForm(p) : botSay("That message is not yours (or is gone). Only the writer can edit a message."); }
    if (act === "dlp" || act === "dly") { const pid = String(b || (d.values || [])[0] || ""), p = t.posts.find((x) => x.id === pid); if (!p) return botSay("That message does not exist (any more).");
      if (!mayDel && p.by.id !== uid) return botSay("That message is not yours. Deleting other people's messages needs the 🗑 Board tick on the 👥 table. Nothing was deleted.");
      const whole = t.posts[0].id === pid;
      if (act === "dlp") return Response.json({ type: 7, data: { content: (whole ? "Delete the WHOLE topic **" + bbOne(t.title, lang, 100) + "** with its " + t.posts.length + " message(s)?" : "Delete this message by **" + ((p.by && p.by.name) || "?") + "**?\n> " + bbOne(p.txt, lang, 300)) + "\nAdmins can bring it back for 400 days (🗄️ Deleted on the board).", flags: 64, allowed_mentions: { parse: [] },
        components: [{ type: 1, components: [{ type: 2, style: 4, label: whole ? "Yes, delete the topic" : "Yes, delete", custom_id: "bb:dly:" + tid + ":" + pid }, { type: 2, style: 2, label: "Keep", custom_id: "bb:ref:" + tid }] }] } });
      const j = await call({ op: "del", post: pid }); if (!j.ok) return failed(j);
      return j.gone ? Response.json({ type: 7, data: { content: "✓ The topic **" + bbOne(t.title, lang, 100) + "** was deleted.", flags: 64, allowed_mentions: { parse: [] }, components: [] } }) : card(tid, 7, "✓ Deleted."); }
    return botSay("Unknown button.");
  }
  if (it.type === 5) {
    const f = {}; for (const row of d.components || []) for (const c of row.components || (row.component ? [row.component] : [])) f[c.custom_id] = String(c.value == null ? "" : c.value);
    const [kind, a, b] = cid.split(":");
    if (kind === "bbn") { const list = await botPicTake(stub, uid);
      if (list.length && f.title.trim() && f.text.trim()) {   // 🖼️ with pictures: answer "working…" at once, fetch them, post, then show the topic
        ctx.waitUntil((async () => { const images = await botPics(list), j = await call({ op: "new", title: f.title, text: f.text, images, ...(bbId(a) ? { par: bbId(a) } : {}) });
          return botEdit(it, j.ok && j.topic ? bbCard(j.topic, lang, uid, mayDel, "✓ Topic opened." + botPicNote(list.length, images.length)) : { content: botCut("⚠️ It could not be posted (" + (j.error || "error") + "). Your text:\n" + f.title + "\n" + f.text, 1900) }); })().catch(() => botEdit(it, { content: botCut("Something went wrong on the server. Your text:\n" + f.title + "\n" + f.text, 1900) })));
        return Response.json({ type: 5, data: { flags: 64 } }); }
      const j = await call({ op: "new", title: f.title, text: f.text, ...(bbId(a) ? { par: bbId(a) } : {}) }); return j.ok && j.topic ? Response.json({ type: 4, data: bbCard(j.topic, lang, uid, mayDel, "✓ Topic opened.") }) : failed(j, f.title + "\n" + f.text); }
    if (kind === "bbr") { const j = await call({ op: "reply", id: bbId(a), text: f.text }); return j.ok && j.topic ? Response.json({ type: it.message ? 7 : 4, data: bbCard(j.topic, lang, uid, mayDel, "✓ Sent.") }) : failed(j, f.text); }
    if (kind === "bbe") { const j = await call({ op: "edit", post: String(b || ""), text: f.text, ...(f.title != null ? { title: f.title } : {}) }); return j.ok ? card(bbId(a), it.message ? 7 : 4, "✓ Saved.") : failed(j, f.text); }
  }
  return botSay("Unknown command.");
}

// ───────────────────────── 🏛️ KINGDOM SPACE (2027-01-01) ─────────────────────────
// Sherry: NAP and transfer matters of the whole kingdom get their own space: their OWN bot (a second Discord application, address /kdbot), same Worker, its own data (kv "kd-…"), its own
// rights (a Discord role of the kingdom server, not the 👥 table) and nothing of the officer page. It may borrow a player look-up by ID.
// 🧳 Transfer list by batch ("上次是第一批 這次第二"): kd-tr = { cur, b: { <n>: { dates, inv, sp, cap, notes, by, at } } }, kd-trl:<n> = [ entry ].
// Applicants' names stay on the Worker. A reply never names where the look-up comes from.
const KD_DAY = 300;   // look-ups a day for the kingdom space (the allowance is shared with the site's own jobs)
const kdL = (n) => "kd-trl:" + n;
const kdStName = (s) => (KD_ST.find((x) => x[0] === s) || [s, s])[1];
const kdPw = (v) => (v == null || isNaN(+v) ? "" : +v >= 1e9 ? (+v / 1e9).toFixed(2) + "B" : +v >= 1e6 ? (+v / 1e6).toFixed(1) + "M" : String(Math.round(+v)));
// Sherry 2027-01-01: "2189機器人應該也是專門給NAP還有transfer team去使用的 所以分成這兩種 用身分組來區分誰有資格留下comment" → two roles, one per team:
// cfg.tr = the transfer team's role (🧳 /transfer), cfg.nap = the NAP team's role. area "any" = either team. (cfg.role = the single role of the first night, read as the transfer team's.)
function kdMay(it, cfg, perms, du, area) {   // our admins always; everyone else needs that team's role, inside the kingdom server
  if (roleOf(perms, du.id) === "admin") return "admin";
  const roles = it.member && Array.isArray(it.member.roles) ? it.member.roles.map(String) : [], c = cfg || {}, tr = c.tr || c.role || "", nap = c.nap || "";
  if (!c.g || String(it.guild_id || "") !== c.g) return "none";
  const has = (r) => !!r && (r === c.g || roles.includes(r));   // @everyone has the server's own id and is never in a member's role list (Sherry chose @everyone on 2027-01-01: it must mean everyone in the server)
  return (area === "tr" ? has(tr) : area === "nap" ? has(nap) : has(tr) || has(nap)) ? "edit" : "none";
}
async function kdMeta(stub) { const m = (await stub.kvGet("kd-tr")) || {}; return { cur: Math.round(+m.cur) || 0, b: m.b && typeof m.b === "object" ? m.b : {} }; }
// The whole record of one player in one call (Sherry 2027-01-01: "要查應該是直接抓那整個人的完整資料"): base + Mystic Trial + red hero gear, for Milk's sheet layout.
async function kdOne(env, id) {   // → { name, kid, al, tc, pw, my, red, pcs } · null = nothing found · undefined = not possible now
  const key = env.KINGDOM_LOOKUP_KEY || env.MIGHTPULSE_API_KEY; if (!key) return undefined;
  try { const res = await fetch("https://api.mightpulse.com/v1/players/" + encodeURIComponent(id) + "?include=base,ranks,heroes&max_age=21600&wait=20", { headers: { Authorization: "Bearer " + key } });
    if (res.status === 404) return null; if (res.status !== 200) return undefined;
    const j = await res.json().catch(() => null), p = (j && j.player) || {}, rk = (j && j.ranks) || {}; if (!p.nick_name) return null;
    let red = 0, pcs = 0; for (const h of Array.isArray(j.heroes) ? j.heroes : []) for (const g of Array.isArray(h.gear) ? h.gear : []) { pcs++; if (g.red === true) red++; }
    return { name: String(p.nick_name).slice(0, 40), kid: p.kid ?? null, al: (p.alliance && p.alliance.abbr) ?? null, tc: p.town_center_level ?? null, pw: p.power ?? null, my: rk.mystic_trial ?? null, red, pcs };
  } catch (e) { return undefined; }
}
async function kdFill(env, stub, n, ks) {   // look the chosen entries up (one call each, 30 at most in one go) and write what came back; → how many were filled, -1 = no look-up possible now
  const first = (await stub.kvGet(kdL(n))) || [], ids = first.filter((e) => ks.includes(e.k) && e.id).map((e) => e.id).slice(0, 30);
  if (!ids.length) return 0;
  const day = botDay(Date.now()); let use = await stub.kvGet("kd-use"); if (!use || use.day !== day) use = { day, n: 0 };
  if (use.n + ids.length > KD_DAY) return -1;
  use.n += ids.length; await stub.kvSet("kd-use", use);
  const got = new Map(); let dead = 0;
  for (const id of ids) { const g = await kdOne(env, id); if (g === undefined) { if (++dead >= 2) break; continue; } if (g) got.set(id, g); }
  if (!got.size) return dead ? -1 : 0;
  const list = (await stub.kvGet(kdL(n))) || []; let c = 0;   // read again: the look-ups take seconds
  const next = list.map((e) => { const g = ks.includes(e.k) && e.id ? got.get(e.id) : null; if (!g) return e; c++; return { ...e, name: g.name, kid: g.kid ?? e.kid, al: g.al ?? e.al, tc: g.tc ?? e.tc, pw: g.pw ?? e.pw, my: g.my ?? e.my ?? null, red: g.red, pcs: g.pcs, lk: Date.now() }; });
  if (c) await stub.kvSet(kdL(n), next);
  return c;
}
// 📗 THE TRANSFER SHEET (Sherry 2027-01-01: no extra site to maintain — "他能跟線上表格去連結嗎"; the teams worked with Google Sheets before). The Worker keeps the list
// (so the bot answers at once) and copies the batch into the team's Google Sheet after every change and every 10 minutes: tab "List <n>" (one row each),
// "Roster <n>" (Milk's layout: a table per kingdom + alliance), "Batches", "Log". Status, Joining and Comment typed in the sheet come back with the answer
// ("edits") and are taken over here. The sheet's script is scripts/sheets/kingdom-transfer.gs. Secrets: KINGDOM_SHEET_URL (its web app address), KINGDOM_SHEET_KEY.
// 👥 a group = everyone of one kingdom + alliance on the batch (Sherry 2027-01-01: "假設是一整個聯盟一堆人要來的 那應該分成一類才對"; the sheet's Roster tab groups the same way).
// /transfer group changes the status of a whole group at once, or takes the whole group off the list.
const kdGrp = (e) => (e.kid || "") + "|" + (e.al || "");
const kdGrpName = (g) => { const [kid, al] = String(g).split("|"); return kid && al ? "Kingdom " + kid + " " + al : kid ? "Kingdom " + kid + " (no alliance)" : al ? "[" + al + "]" : "No data yet"; };
const KD_LABEL = { applied: "Applied", review: "Checking", ok: "Approved", invited: "Invited", arrived: "Arrived", no: "Declined", left: "Withdrew" };
const kdDayMin = (t) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "");
const kdRow = (e) => ({ k: e.k, id: e.id || "", name: e.name || "", tc: e.tc ?? null, my: e.my ?? null, pw: e.pw ?? null, red: e.red ?? 0, pcs: e.pcs ?? 0, kid: e.kid || "", al: e.al || "", st: KD_LABEL[e.st] || "Applied", to: e.to || "",
  cm: Array.isArray(e.c) && e.c.length ? String(e.c[e.c.length - 1][2]) : "", note: e.note || "", by: (e.by && e.by.name) || "", at: kdDayMin(e.at), lk: kdDayMin(e.lk) });
function kdTake(list, edits, now) {   // what people typed in the sheet → into the list (status, joining alliance, a comment)
  const key = (label) => Object.keys(KD_LABEL).find((k) => KD_LABEL[k] === label); let ch = 0;
  const next = list.map((e) => { const ed = (edits || []).find((x) => x && Number(x.k) === e.k); if (!ed) return e; let o = e;
    if (typeof ed.st === "string" && key(ed.st) && key(ed.st) !== e.st) { o = { ...o, st: key(ed.st), h: (o.h || []).concat([[now, "sheet", kdStName(e.st) + " → " + kdStName(key(ed.st))]]).slice(-20) }; ch++; }
    if (typeof ed.to === "string" && ed.to.slice(0, 12) !== (e.to || "")) { o = { ...o, to: ed.to.replace(/[<>@]/g, "").slice(0, 12) }; ch++; }
    if (typeof ed.cm === "string" && ed.cm.trim() && ed.cm.trim() !== kdRow(e).cm) { o = { ...o, c: (o.c || []).concat([[now, "sheet", ed.cm.trim().slice(0, 500)]]).slice(-30) }; ch++; }
    return o; });
  return { next, ch };
}
async function kdSync(env, stub, n, touch, log) {   // copy batch n into the sheet and take over what was typed there; → true / false / null (no sheet set up)
  if (!env.KINGDOM_SHEET_URL || !env.KINGDOM_SHEET_KEY || !n) return null;
  const meta = await kdMeta(stub), list = (await stub.kvGet(kdL(n))) || []; let res = null, err = "";
  try { const r = await fetch(env.KINGDOM_SHEET_URL, { method: "POST", redirect: "follow", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: env.KINGDOM_SHEET_KEY, op: "sync", batch: n, info: meta.b[n] || {}, rows: list.map(kdRow), touch: touch || {}, log: log || [] }) });
    res = await r.json().catch(() => null); if (!res || !res.ok) err = botCut(String((res && res.error) || "HTTP " + r.status), 120); }
  catch (e) { err = "no answer from the sheet"; }
  if (res && res.ok && Array.isArray(res.edits) && res.edits.length) { const now = Date.now(), cur = (await stub.kvGet(kdL(n))) || [], t = kdTake(cur, res.edits, now); if (t.ch) await stub.kvSet(kdL(n), t.next); }
  try { await stub.kvSet("kd-sheet", { at: Date.now(), ok: !err, ...(err ? { err } : {}), n, rows: (res && res.rows) || 0 }); } catch (e) {}
  return !err;
}
async function kdCron(env) {   // every 10 minutes: the current batch, so hand edits in the sheet arrive without anyone pressing anything
  if (!env.KINGDOM_SHEET_URL || !env.KINGDOM_SHEET_KEY || !env.TIMERS) return;
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), meta = await kdMeta(stub); if (meta.cur) await kdSync(env, stub, meta.cur);
}
async function kdEdit(it, data) {   // change the bot's own reply afterwards (the look-up takes longer than Discord waits)
  try { await fetch("https://discord.com/api/v10/webhooks/" + it.application_id + "/" + it.token + "/messages/@original", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...(botSeen(it) ? botScrub(data) : data), allowed_mentions: { parse: [] } }) }); } catch (e) {}   // a message the channel sees never gets a profile link
}
function kdLine(e) {
  return "**" + botCut(e.name || "(no name yet)", 40) + "**" + (e.id ? " · " + e.id : "") + (e.kid ? " · #" + e.kid : "") + (e.al ? " [" + e.al + "]" : "") + (e.tc != null ? " · TC " + e.tc : "") + (e.pw != null ? " · " + kdPw(e.pw) : "") + (e.to ? " → " + e.to : "") + (e.note ? " — " + botCut(e.note, 80) : "") + (Array.isArray(e.c) && e.c.length ? " 💬" + e.c.length : "");
}
function kdCard(n, e, note) {
  const L = [(note ? note + "\n" : "") + "🧳 **Batch " + n + " · " + botCut(e.name || "(no name yet)", 40) + "**",
    [e.id ? "ID: " + e.id : "No player ID", e.kid ? "Kingdom: #" + e.kid : "", e.al ? "Alliance: [" + e.al + "]" : ""].filter(Boolean).join(" · "),
    e.tc != null || e.pw != null ? [e.tc != null ? "Town Center: " + e.tc : "", e.pw != null ? "Power: " + kdPw(e.pw) : "", e.my != null ? "Mystic Trial: " + Number(e.my).toLocaleString("en-US") : "", e.pcs ? "Red gear: " + e.red + " / " + e.pcs : "", e.lk ? "(looked up " + botDay(e.lk) + ")" : ""].filter(Boolean).join(" · ") : "",
    "Joining: " + (e.to || "not set"), "Status: **" + kdStName(e.st) + "**", e.note ? "Note: " + botCut(e.note, 300) : "",
    "Added by " + ((e.by && e.by.name) || "?") + " on " + botDay(e.at || Date.now())].filter(Boolean);
  if (Array.isArray(e.c) && e.c.length) { L.push("**💬 Comments (" + e.c.length + ")**"); for (const c of e.c.slice(-5)) L.push("• **" + c[1] + "** (" + botDay(c[0]).slice(5) + "): " + botCut(String(c[2]).replace(/\s+/g, " "), 200)); }
  if (Array.isArray(e.h) && e.h.length) L.push("History: " + e.h.slice(-5).map((h) => botDay(h[0]).slice(5) + " " + h[1] + ": " + h[2]).join(" · "));
  const tail = ":" + n + ":" + e.k;
  return { content: botCut(L.join("\n"), 1990), flags: 64, allowed_mentions: { parse: [] }, components: [
    { type: 1, components: [{ type: 3, custom_id: "kt:st" + tail, placeholder: "Change the status…", options: KD_ST.map(([value, label]) => ({ label, value, default: value === e.st })) }] },
    { type: 1, components: [{ type: 2, style: 1, label: "💬 Comment", custom_id: "kt:cm" + tail }, { type: 2, style: 2, label: "✏️ Edit", custom_id: "kt:ed" + tail }].concat(e.id ? [{ type: 2, style: 2, label: "🔄 Look up again", custom_id: "kt:rf" + tail }] : [], [{ type: 2, style: 2, label: "📣 Post in channel", custom_id: "kt:post" + tail }, { type: 2, style: 4, label: "🗑 Remove", custom_id: "kt:rm" + tail }]) }] };
}
function kdListText(n, b, list, st) {
  b = b || {};
  const head = ["🧳 **Transfer batch " + n + "**" + (b.dates ? " · " + b.dates : ""), [b.inv ? "Ordinary invites left: " + b.inv : "", b.sp ? "Special invites left: " + b.sp : "", b.cap ? "Power cap: " + b.cap : ""].filter(Boolean).join(" · "), b.notes ? botCut(b.notes, 400) : ""].filter(Boolean);
  const rows = list.filter((e) => !st || e.st === st);
  if (!rows.length) return head.concat([st ? "Nobody has the status " + kdStName(st) + "." : "Nobody is on this list yet. Add people with `/transfer add` or `/transfer paste`."]).join("\n");
  const L = head.concat(["Applicants: " + list.length + " — " + KD_ST.map(([k, v]) => [v, list.filter((e) => e.st === k).length]).filter((x) => x[1]).map((x) => x[0] + " " + x[1]).join(" · ")]);
  let left = rows.length;
  for (const [k, v] of KD_ST) { const g = rows.filter((e) => e.st === k); if (!g.length) continue; L.push("", "**" + v + "** (" + g.length + ")"); for (const e of g) { const s = "• " + kdLine(e); if (L.join("\n").length + s.length > 1850) break; L.push(s); left--; } if (L.join("\n").length > 1850) break; }
  if (left > 0) L.push("… and " + left + " more (choose a `status` to see fewer at once)");
  return L.join("\n");
}
// ───────────────────────── 🤝 NAP TEAM: violations + timed announcements (2027-01-01) ─────────────────────────
// Sherry: "NAP來說 可能也需要違規名單 黑名單 要可以記錄原因"; one list, the status tells them apart ("違規名單可以這樣應該沒問題"): on record → warned → blacklisted → cleared.
// One entry per player; every further incident is added to the same entry, so the earlier ones are in view. kv "kd-vio" = { list: [{ k, id, name, kid, al, st, note, ev: [[at, who, what, link]], by, at, lk }] }.
// 📣 Announcements written ahead and posted on time, with @everyone ("預約公告要@大家"): kv "kd-ann" = { list: [{ k, ch, at, text, all, rep, by, made }] }; the 10-minute timer posts what is due.
// 📘 The NAP team's own Google Sheet (second file, like the transfer one): tabs Violations, Incidents, Look-ups. Secrets KINGDOM_NAP_SHEET_URL / KINGDOM_NAP_SHEET_KEY; script scripts/sheets/kingdom-nap.gs.
const KV_LABEL = { rec: "On record", warned: "Warned", black: "Blacklisted", cleared: "Cleared" };
const kvStName = (s) => (KV_ST.find((x) => x[0] === s) || [s, s])[1];
const kvLoad = async (stub) => { const x = (await stub.kvGet("kd-vio")) || {}; return Array.isArray(x.list) ? x.list : []; };
const kvInc = (e) => (e.ev || []).filter((v) => v[4] !== "s");   // the incidents themselves; a line with "s" is a status change, kept in the same timeline but not counted as an incident
const kvLine = (e) => { const inc = kvInc(e); return kvStName(e.st).split(" ")[0] + " **" + botCut(e.name || "(no name yet)", 40) + "**" + (e.id ? " · " + e.id : "") + (e.al ? " [" + e.al + "]" : "") + " · " + inc.length + "×" + (inc.length ? " — " + botCut(String(inc[inc.length - 1][2]).replace(/\s+/g, " "), 80) : ""); };
function kvCard(e, note, open) {
  const L = [(note ? note + "\n" : "") + "🤝 **" + botCut(e.name || "(no name yet)", 40) + "** · " + kvStName(e.st), [e.id ? "ID: " + e.id : "No player ID", e.kid ? "Kingdom: #" + e.kid : "", e.al ? "Alliance: [" + e.al + "]" : ""].filter(Boolean).join(" · "),
    e.note ? "Note: " + botCut(e.note, 300) : "", "**Incidents (" + kvInc(e).length + ")**"].filter(Boolean);
  for (const v of (e.ev || []).slice(-7)) L.push((v[4] === "s" ? "　↪ " : "• ") + botDay(v[0]) + " — " + botCut(String(v[2]).replace(/\s+/g, " "), 240) + (v[3] ? " · [evidence](<" + v[3] + ">)" : "") + " — *" + v[1] + "*");
  if ((e.ev || []).length > 7) L.push("… the earlier lines are in the sheet");
  if (open) return { content: botCut(L.join("\n"), 1990), allowed_mentions: { parse: [] } };
  const b = (label, act, style) => ({ type: 2, style: style || 2, label, custom_id: "kv:" + act + ":" + e.k });
  return { content: botCut(L.join("\n"), 1990), flags: 64, allowed_mentions: { parse: [] }, components: [
    { type: 1, components: [{ type: 3, custom_id: "kv:st:" + e.k, placeholder: "Change the status…", options: KV_ST.map(([value, label]) => ({ label, value, default: value === e.st })) }] },
    { type: 1, components: [b("➕ Add an incident", "inc", 1), b("✏️ Edit", "ed")].concat(e.id ? [b("🔄 Look up again", "rf")] : [], [b("📣 Post in channel", "post"), b("🗑 Remove", "rm", 4)]) }] };
}
const kvRow = (e) => { const inc = kvInc(e), l = inc[inc.length - 1]; return { k: e.k, id: e.id || "", name: e.name || "", kid: e.kid || "", al: e.al || "", st: KV_LABEL[e.st] || "On record", n: inc.length, last: l ? kdDayMin(l[0]) : "", what: l ? String(l[2]) : "", first: kdDayMin(e.at), note: e.note || "" }; };
async function kvSync(env, stub, touch) {   // copy the list into the NAP sheet and take over a status or a note typed there; → true / false / null (no sheet)
  if (!env.KINGDOM_NAP_SHEET_URL || !env.KINGDOM_NAP_SHEET_KEY) return null;
  const list = await kvLoad(stub), looks = ((await stub.kvGet("kd-chlog")) || []).slice(-300); let res = null, err = "", sanc = null, records = null;
  try { const sc = await ksGet(stub), now = Date.now(), cell = (r, p) => (p === 1 || (!r.k.length && !r.c.length) ? r.s.join("/") : [r.s.length ? "sign " + r.s.join("/") : "", r.k.length ? "keep " + r.k.join("/") : "", r.c.length ? "cxl " + r.c.join("/") : ""].filter(Boolean).join("\n")), ph = Array.from({ length: sc.n }, (_, i) => ksRows(sc, i + 1));   // 🏯 the plan as a grid for the sheet's "Sanctuaries" tab
    sanc = { n: sc.n, now: ksNow(sc, now), tags: sc.order, forts: sc.order.map((t) => (sc.forts || {})[t] || 0), cells: sc.order.map((t, a) => ph.map((rows, i) => cell(rows[a], i + 1))), ffa: ph.map((rows, i) => { if (i < 2) return ""; const used = new Set(rows.flatMap((r) => r.s.concat(r.k))), free = []; for (let k = 1; k <= KS_N; k++) if (!used.has(k)) free.push(k); return free.join(" & "); }),
      text: ksText(sc, ksNow(sc, now)).replace(/^```\n|\n```$/g, ""), at: kdDayMin(sc.at), by: (sc.by && sc.by.name) || "", run: sc.run ? "Posted every Tuesday 00:00 UTC; next: phase " + sc.run.p + " on " + kdDayMin(sc.run.at) + " UTC" : "" }; } catch (e) {}
  try { records = (await krLoad(stub)).filter((r) => r.team === "nap").map((r) => ({ k: r.k, kind: r.kind, title: r.title, text: r.text, game: r.game || "", at: kdDayMin(r.at), by: (r.by && r.by.name) || "", ed: r.ed ? kdDayMin(r.ed.at) + " by " + r.ed.name : "" })); } catch (e) {}   // 📜 the NAP team's rules and decisions for the "Rules" tab
  const inc = []; for (const e of list) for (const v of kvInc(e)) inc.push([kdDayMin(v[0]), e.name || "", e.id || "", e.al || "", String(v[2]), v[3] || "", v[1]]);
  inc.sort((a, b) => (a[0] < b[0] ? 1 : -1));
  try { const r = await fetch(env.KINGDOM_NAP_SHEET_URL, { method: "POST", redirect: "follow", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: env.KINGDOM_NAP_SHEET_KEY, op: "sync", rows: list.map(kvRow), touch: touch || {}, incidents: inc.slice(0, 2000), ...(sanc ? { sanc } : {}), ...(records ? { records } : {}),
      lookups: looks.slice().reverse().map((l) => [kdDayMin(l.at), l.name || "", (CH_KINDS.find((x) => x[0] === l.kind) || [0, l.kind])[1], l.days === 1 ? "today" : l.days + " days", l.al || "whole NAP", l.q || ""]) }) });
    res = await r.json().catch(() => null); if (!res || !res.ok) err = botCut(String((res && res.error) || "HTTP " + r.status), 120); }
  catch (e) { err = "no answer from the sheet"; }
  if (res && res.ok && Array.isArray(res.edits) && res.edits.length) { const now = Date.now(), cur = await kvLoad(stub), key = (label) => Object.keys(KV_LABEL).find((k) => KV_LABEL[k] === label); let ch = 0;
    const next = cur.map((e) => { const ed = res.edits.find((x) => x && Number(x.k) === e.k); if (!ed) return e; let o = e;
      if (typeof ed.st === "string" && key(ed.st) && key(ed.st) !== e.st) { o = { ...o, st: key(ed.st), ev: (o.ev || []).concat([[now, "sheet", "status: " + KV_LABEL[e.st] + " → " + ed.st, "", "s"]]).slice(-60) }; ch++; }
      if (typeof ed.note === "string" && ed.note.slice(0, 300) !== (e.note || "")) { o = { ...o, note: ed.note.slice(0, 300) }; ch++; }
      return o; });
    if (ch) await stub.kvSet("kd-vio", { list: next }); }
  try { await stub.kvSet("kd-napsheet", { at: Date.now(), ok: !err, ...(err ? { err } : {}), rows: (res && res.rows) || 0 }); } catch (e) {}
  return !err;
}
async function kdVio(it, d, env, ctx, stub, perms, du, cfg, lvl) {
  const cid = String(d.custom_id || ""), sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
  if (it.type === 4) { if (lvl === "none") return Response.json({ type: 8, data: { choices: [] } });
    const f = (sub.options || []).find((x) => x.focused) || {}, q = botNorm(f.value || ""), list = await kvLoad(stub);
    return Response.json({ type: 8, data: { choices: list.filter((e) => !q || botNorm(e.name).includes(q) || String(e.id).startsWith(q)).slice(0, 25).map((e) => ({ name: botCut((e.name || "(no name yet)") + (e.id ? " · " + e.id : "") + " · " + KV_LABEL[e.st], 100), value: "#" + e.k })) } }); }
  if (lvl === "none") return botSay(cfg.g ? "This is for the kingdom's NAP team (their role, in the kingdom server). Nothing was done." : "The kingdom space is not set up yet (an admin runs `/kingdom setup`). Nothing was done.");
  const who = botCut((it.member && it.member.nick) || du.global_name || du.username || "?", 40), list = await kvLoad(stub);
  const sheet = (touch) => ctx && ctx.waitUntil(kvSync(env, stub, touch).catch(() => {}));
  const find = (q) => { q = String(q || "").trim(); const hk = /^#(\d+)$/.exec(q), dig = q.replace(/\D/g, ""); return (hk && list.find((e) => e.k === +hk[1])) || (/^\d{5,12}$/.test(q) && list.find((e) => e.id === q)) || list.find((e) => botNorm(e.name) === botNorm(q)) || (q && !dig && list.find((e) => botNorm(e.name).includes(botNorm(q)))) || (q && list.find((e) => botNorm(e.name).includes(botNorm(q)))) || null; };
  const later = (k) => ctx && ctx.waitUntil((async () => { const cur = await kvLoad(stub), e = cur.find((x) => x.k === k); if (!e || !e.id) return;
    const day = botDay(Date.now()); let use = await stub.kvGet("kd-use"); if (!use || use.day !== day) use = { day, n: 0 };
    let g; if (use.n < KD_DAY) { use.n++; await stub.kvSet("kd-use", use); g = await kdOne(env, e.id); }
    if (g) { const now = await kvLoad(stub); await stub.kvSet("kd-vio", { list: now.map((x) => (x.k === k ? { ...x, name: g.name, kid: g.kid ?? x.kid, al: g.al ?? x.al, lk: Date.now() } : x)) }); }
    const fin = (await kvLoad(stub)).find((x) => x.k === k); if (fin) await kdEdit(it, kvCard(fin, g ? "✓ Looked up." : g === null ? "⚠️ Nothing was found for this ID." : "⚠️ The look-up is not possible right now (try 🔄 later)."));
    try { await kvSync(env, stub, {}); } catch (x) {} })());
  const record = async (player, what, link) => {   // a new player → a new entry; a known one → one more incident on the same entry
    const q = String(player || "").trim(), id = /^\d{5,12}$/.test(q) ? q : "", txt = String(what || "").trim().slice(0, 500); if (!q) return botSay("Say who: a player ID or a name. Nothing was saved."); if (!txt) return botSay("Say what happened. Nothing was saved.");
    const old = id ? list.find((e) => e.id === id) : list.find((e) => botNorm(e.name) === botNorm(q)), now = Date.now(), ev = [now, who, txt, /^https?:\/\/\S+$/.test(String(link || "").trim()) ? String(link).trim().slice(0, 300) : ""];
    if (old) { const next = list.map((e) => (e.k === old.k ? { ...e, ev: (e.ev || []).concat([ev]).slice(-60), st: e.st === "cleared" ? "rec" : e.st } : e)); await stub.kvSet("kd-vio", { list: next }); sheet({ [old.k]: ["st"] });
      return Response.json({ type: 4, data: kvCard(next.find((e) => e.k === old.k), "⚠️ Already on the list: this is incident number " + (kvInc(old).length + 1) + "." + (old.st === "cleared" ? " The status went back from Cleared to On record." : "")) }); }
    if (list.length >= 500) return botSay("The list is full (500). Nothing was saved.");
    const e = { k: list.reduce((a, x) => Math.max(a, x.k || 0), 0) + 1, id, name: id ? "" : q.replace(/\s+/g, " ").slice(0, 40), kid: null, al: "", st: "rec", note: "", ev: [ev], by: { id: String(du.id), name: who }, at: now };
    await stub.kvSet("kd-vio", { list: list.concat([e]) }); if (id) later(e.k); else sheet({});
    return Response.json({ type: 4, data: kvCard(e, "✓ Recorded." + (id ? " ⏳ Looking the player up…" : "")) }); };
  if (it.type === 2 && d.type === 3) {   // right-click a message → Apps → Log as a violation
    const m = (d.resolved && d.resolved.messages && d.resolved.messages[d.target_id]) || {}, found = /\bID\s*:?\s*(\d{5,12})\b/i.exec(String(m.content || "")) || /(?:^|\D)(\d{8,12})(?:\D|$)/.exec(String(m.content || ""));
    return botModal("kvn:" + (m.channel_id || "0") + ":" + (m.id || "0"), "Log a violation", [botInput("player", "Player ID, or the name", { max: 40, value: found ? found[1] : "" }), botInput("what", "What happened", { long: true, max: 500, value: botCut(String(m.content || ""), 480) })]);
  }
  if (it.type === 2) {
    if (sub.name === "add") return record(o.player, o.what, o.evidence);
    if (sub.name === "list") { const tags = napPick(o.alliance), rows = list.filter((e) => (o.status ? e.st === o.status : e.st !== "cleared") && (!tags || tags.includes(e.al))).sort((a, b) => ((b.ev || []).slice(-1)[0] || [0])[0] - ((a.ev || []).slice(-1)[0] || [0])[0]);
      if (!rows.length) return botSay(list.length ? "Nobody matches (cleared players show with `status: Cleared`)." : "The list is empty. `/violation add` records the first one.");
      const L = ["🤝 **NAP violations** — " + rows.length + " player(s)" + (o.status ? " · " + kvStName(o.status) : " (cleared ones not shown)") + (tags ? " · [" + tags.join("] [") + "]" : "")]; let left = rows.length;
      for (const e of rows) { const s = kvLine(e); if (L.join("\n").length + s.length > 1850) break; L.push(s); left--; }
      if (left > 0) L.push("… and " + left + " more (choose a `status` or an `alliance`, or open the sheet)");
      if (o.share) return Response.json({ type: 4, data: { content: botCut(L.join("\n"), 1990), allowed_mentions: { parse: [] } } });
      return botSay(L.join("\n"), { components: [{ type: 1, components: [{ type: 3, custom_id: "kv:open:0", placeholder: "Open a player…", options: rows.slice(0, 25).map((e) => ({ label: botCut((e.name || "(no name yet)") + (e.id ? " · " + e.id : ""), 100), value: String(e.k) })) }] }] }); }
    const e = find(o.player);
    if (sub.name === "open") return e ? Response.json({ type: 4, data: kvCard(e) }) : botSay("Nobody on the list matches “" + botCut(String(o.player || ""), 60) + "”.");
    if (sub.name === "remove") return e ? botSay("Remove **" + botCut(e.name || e.id, 40) + "** with all " + kvInc(e).length + " incident(s)? This cannot be undone. (The status ✅ Cleared keeps the record.)", { components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, remove", custom_id: "kv:rmy:" + e.k }, { type: 2, style: 2, label: "Keep", custom_id: "kv:nope:" + e.k }] }] }) : botSay("Nobody on the list matches “" + botCut(String(o.player || ""), 60) + "”. Nothing was removed.");
    if (sub.name === "access" && d.name === "nap") { if (!env.KINGDOM_NAP_SHEET_URL || !env.KINGDOM_NAP_SHEET_KEY) return botSay("The NAP sheet is not connected yet. Nothing was done."); return botModal("kva:" + (o.view ? "view" : "edit") + ":0", "Open the NAP sheet for me", [botInput("email", "The e-mail address of your Google account", { max: 120, hint: "name@gmail.com" })]); }
  }
  if (it.type === 3) {
    const [, act, ks] = cid.split(":"), k = act === "open" ? Math.round(+((d.values || [])[0])) : Math.round(+ks), e = list.find((x) => x.k === k);
    if (act === "nope") return Response.json({ type: 7, data: { content: "Nothing was removed.", flags: 64, components: [] } });
    if (!e) return botSay("That player is not on the list (any more).");
    if (act === "open") return Response.json({ type: 4, data: kvCard(e) });
    if (act === "keep") return Response.json({ type: 7, data: kvCard(e) });
    if (act === "st") { const st = String((d.values || [])[0] || ""); if (!KV_ST.some((x) => x[0] === st)) return botSay("Unknown status."); if (st === e.st) return Response.json({ type: 7, data: kvCard(e) });
      const next = list.map((x) => (x.k === k ? { ...x, st, ev: (x.ev || []).concat([[Date.now(), who, "status: " + KV_LABEL[e.st] + " → " + KV_LABEL[st], "", "s"]]).slice(-60) } : x)); await stub.kvSet("kd-vio", { list: next }); sheet({ [k]: ["st"] }); return Response.json({ type: 7, data: kvCard(next.find((x) => x.k === k)) }); }
    if (act === "inc") return botModal("kvi:" + k, botCut("Incident: " + (e.name || e.id), 45), [botInput("what", "What happened", { long: true, max: 500 }), botInput("link", "Evidence: a link (may stay empty)", { required: false, max: 300 })]);
    if (act === "ed") return botModal("kve:" + k, botCut("Edit: " + (e.name || e.id), 45), [botInput("name", "Name", { required: false, max: 40, value: e.name }), botInput("al", "Alliance tag", { required: false, max: 12, value: e.al }), botInput("note", "Note (how it was dealt with, what was agreed)", { required: false, long: true, max: 300, value: e.note })]);
    if (act === "rf") { later(k); return Response.json({ type: 7, data: kvCard(e, "⏳ Looking the player up…") }); }
    if (act === "post") return Response.json({ type: 4, data: kvCard(e, "", true) });
    if (act === "rm") return Response.json({ type: 7, data: { content: "Remove **" + botCut(e.name || e.id, 40) + "** with all " + kvInc(e).length + " incident(s)? This cannot be undone. (The status ✅ Cleared keeps the record.)", flags: 64, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, remove", custom_id: "kv:rmy:" + k }, { type: 2, style: 2, label: "Keep", custom_id: "kv:keep:" + k }] }] } });
    if (act === "rmy") { await stub.kvSet("kd-vio", { list: list.filter((x) => x.k !== k) }); sheet({}); return Response.json({ type: 7, data: { content: "✓ Removed from the violations list.", flags: 64, components: [] } }); }
    return botSay("Unknown button.");
  }
  if (it.type === 5) {
    const f = {}; for (const row of d.components || []) for (const c of row.components || (row.component ? [row.component] : [])) f[c.custom_id] = String(c.value == null ? "" : c.value).trim();
    const [kind, a, b] = cid.split(":");
    if (kind === "kvn") return record(f.player, f.what, /^\d{15,21}$/.test(a) && /^\d{15,21}$/.test(b) && it.guild_id ? "https://discord.com/channels/" + it.guild_id + "/" + a + "/" + b : "");
    if (kind === "kva") { const email = String(f.email || "").toLowerCase(), mode = a === "view" ? "view" : "edit"; if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email) || email.length > 120) return botSay("That does not look like an e-mail address. Nothing was done.");
      ctx.waitUntil((async () => { let j = null; try { const r = await fetch(env.KINGDOM_NAP_SHEET_URL, { method: "POST", redirect: "follow", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: env.KINGDOM_NAP_SHEET_KEY, op: "share", email, mode }) }); j = await r.json().catch(() => null); } catch (e) {}
        await kdEdit(it, { content: j && j.ok ? "✓ The NAP sheet is now open for your Google account (" + (mode === "view" ? "you can view it" : "you can edit it") + "). Google sends you a mail with the link." + (j.url ? "\n<" + j.url + ">" : "") : "⚠️ The sheet did not accept it (" + botCut(String((j && j.error) || "no answer"), 80) + "). Nothing was changed." }); })());
      return Response.json({ type: 5, data: { flags: 64 } }); }
    const k = Math.round(+a), e = list.find((x) => x.k === k); if (!e) return botSay("That player is not on the list (any more)." + (f.what ? "\nYour text:\n" + botCut(f.what, 1200) : ""));
    const put = async (fn, touch) => { const next = list.map((x) => (x.k === k ? fn(x) : x)); await stub.kvSet("kd-vio", { list: next }); sheet(touch); return Response.json({ type: it.message ? 7 : 4, data: kvCard(next.find((x) => x.k === k), "✓ Saved.") }); };
    if (kind === "kvi") return f.what ? put((x) => ({ ...x, ev: (x.ev || []).concat([[Date.now(), who, f.what.slice(0, 500), /^https?:\/\/\S+$/.test(f.link || "") ? f.link.slice(0, 300) : ""]]).slice(-60), st: x.st === "cleared" ? "rec" : x.st }), { [k]: ["st"] }) : botSay("The text was empty. Nothing was saved.");
    if (kind === "kve") return put((x) => ({ ...x, name: f.name.replace(/\s+/g, " ").slice(0, 40) || x.name, al: f.al.replace(/[<>@\s]/g, "").slice(0, 12), note: f.note.slice(0, 300) }), { [k]: ["note"] });
  }
  return botSay("Unknown command.");
}
// 📣 announcements written ahead of time
const kdApi = (env, method, path, body) => fetch("https://discord.com/api/v10" + path, { method, headers: { Authorization: "Bot " + env.KINGDOM_BOT_TOKEN, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
const kaLoad = async (stub) => { const x = (await stub.kvGet("kd-ann")) || {}; return Array.isArray(x.list) ? x.list : []; };
const kaWhen = (v) => { const m = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})[ T]+(\d{1,2}):(\d{2})\s*(?:UTC)?\s*$/i.exec(String(v || "")); if (!m) return 0; const t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]); return new Date(t).getUTCDate() === +m[3] && +m[4] < 24 && +m[5] < 60 ? t : 0; };
const kaLine = (a) => "<t:" + Math.floor(a.at / 1000) + ":f> (" + kdDayMin(a.at) + " UTC) → <#" + a.ch + ">" + (a.all ? " · @everyone" : "") + (a.rep ? " · every week" : "") + " — " + botCut(String(a.text).replace(/\s+/g, " "), 70);
function kaCard(a, note) {
  const b = (label, act, style) => ({ type: 2, style: style || 2, label, custom_id: "ka:" + act + ":" + a.k });
  return { content: botCut((note ? note + "\n" : "") + "📣 **Announcement #" + a.k + "** — " + kdDayMin(a.at) + " UTC (<t:" + Math.floor(a.at / 1000) + ":R>) → <#" + a.ch + ">\n" + (a.all ? "Starts with @everyone" : "No @everyone") + (a.rep ? " · repeats every week" : "") + " · written by " + ((a.by && a.by.name) || "?") + "\n────────\n" + a.text, 1990), flags: 64, allowed_mentions: { parse: [] },
    components: [{ type: 1, components: [b("✏️ Edit the text", "ed"), b("🕒 Change the time", "tm"), b(a.all ? "Without @everyone" : "With @everyone", "all"), b("▶ Post it now", "now", 1), b("🗑 Delete", "rm", 4)] }] };
}
async function kaPost(env, a) { try { const r = await kdApi(env, "POST", "/channels/" + a.ch + "/messages", { content: botCut((a.all ? "@everyone\n" : "") + a.text, 2000), allowed_mentions: { parse: a.all ? ["everyone"] : [] } }); return r.ok ? "" : "Discord said " + r.status; } catch (e) { return "no answer from Discord"; } }
async function kaTick(env) {   // the 10-minute timer: post what is due (an announcement set for 00:00 goes out between 00:00 and 00:10)
  if (!env.KINGDOM_BOT_TOKEN || !env.TIMERS) return;
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), list = await kaLoad(stub), now = Date.now(), due = list.filter((a) => a.at <= now); if (!due.length) return;
  let next = list;
  for (const a of due.slice(0, 5)) { const err = await kaPost(env, a);
    next = next.flatMap((x) => (x.k !== a.k ? [x] : err && now - a.at < 6 * 3600000 ? [{ ...x, err }] : a.rep && !err ? [{ ...x, at: a.at + 7 * 86400000, err: "" }] : [])); }   // failed: tried again for 6 hours; weekly: moved on a week
  await stub.kvSet("kd-ann", { list: next });
}
async function kdAnn(it, d, env, ctx, stub, perms, du, cfg, lvl) {
  const cid = String(d.custom_id || ""), sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
  if (it.type === 4) { if (lvl === "none") return Response.json({ type: 8, data: { choices: [] } }); const list = await kaLoad(stub); return Response.json({ type: 8, data: { choices: list.slice().sort((a, b) => a.at - b.at).slice(0, 25).map((a) => ({ name: botCut("#" + a.k + " · " + kdDayMin(a.at) + " UTC · " + String(a.text).replace(/\s+/g, " "), 100), value: "#" + a.k })) } }); }
  if (lvl === "none") return botSay(cfg.g ? "This is for the kingdom's NAP team (their role, in the kingdom server). Nothing was done." : "The kingdom space is not set up yet (an admin runs `/kingdom setup`). Nothing was done.");
  const who = botCut((it.member && it.member.nick) || du.global_name || du.username || "?", 40), list = await kaLoad(stub), now = Date.now();
  if (it.type === 2) {
    if (sub.name === "new") { const at = kaWhen(o.when), ch = String(o.channel || it.channel_id || "");
      if (!at) return botSay("Write the time as `2027-01-05 00:00` (UTC). Nothing was saved.");
      if (at < now - 60000) return botSay("That time is already over (now it is " + kdDayMin(now) + " UTC). Nothing was saved.");
      if (!/^\d{15,21}$/.test(ch)) return botSay("Choose the channel it goes to. Nothing was saved.");
      if (list.length >= 40) return botSay("There are 40 announcements waiting already. Delete one first.");
      return botModal("kan:" + ch + ":" + at + ":" + (o.everyone === false ? 0 : 1) + ":" + (o.weekly ? 1 : 0), "Announcement for " + kdDayMin(at) + " UTC", [botInput("text", "Text (it is posted as it is written here)", { long: true, max: 1800 })]); }
    if (sub.name === "list") { if (!list.length) return botSay("No announcement is waiting. `/announce new` writes one.");
      const rows = list.slice().sort((a, b) => a.at - b.at);
      return botSay("📣 **Announcements waiting** (" + rows.length + ") — they are posted within 10 minutes after their time\n" + rows.map((a) => "• #" + a.k + " · " + kaLine(a) + (a.err ? " · ⚠️ " + a.err : "")).join("\n"), { components: [{ type: 1, components: [{ type: 3, custom_id: "ka:open:0", placeholder: "Open one…", options: rows.slice(0, 25).map((a) => ({ label: botCut("#" + a.k + " · " + kdDayMin(a.at) + " UTC · " + String(a.text).replace(/\s+/g, " "), 100), value: String(a.k) })) }] }] }); }
    const hk = /^#?(\d+)$/.exec(String(o.announcement || "").trim()), a = hk && list.find((x) => x.k === +hk[1]);
    if (sub.name === "open") return a ? Response.json({ type: 4, data: kaCard(a) }) : botSay("No such announcement: pick it from the suggestions.");
    if (sub.name === "delete") return a ? botSay("Delete announcement **#" + a.k + "** (" + kdDayMin(a.at) + " UTC)? It will not be posted.\n> " + botCut(String(a.text).replace(/\s+/g, " "), 300), { components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, delete", custom_id: "ka:rmy:" + a.k }, { type: 2, style: 2, label: "Keep", custom_id: "ka:nope:" + a.k }] }] }) : botSay("No such announcement: pick it from the suggestions. Nothing was deleted.");
  }
  if (it.type === 3) {
    const [, act, ks] = cid.split(":"), k = act === "open" ? Math.round(+((d.values || [])[0])) : Math.round(+ks), a = list.find((x) => x.k === k);
    if (act === "nope") return Response.json({ type: 7, data: { content: "Nothing was deleted.", flags: 64, components: [] } });
    if (!a) return botSay("That announcement is gone: it was posted or deleted.");
    if (act === "open") return Response.json({ type: 4, data: kaCard(a) });
    if (act === "keep") return Response.json({ type: 7, data: kaCard(a) });
    if (act === "ed") return botModal("kae:" + k, "Announcement #" + k + ": the text", [botInput("text", "Text", { long: true, max: 1800, value: a.text })]);
    if (act === "tm") return botModal("kat:" + k, "Announcement #" + k + ": the time", [botInput("when", "When (UTC), as 2027-01-05 00:00", { max: 20, value: kdDayMin(a.at) })]);
    if (act === "all") { const next = list.map((x) => (x.k === k ? { ...x, all: x.all ? 0 : 1 } : x)); await stub.kvSet("kd-ann", { list: next }); return Response.json({ type: 7, data: kaCard(next.find((x) => x.k === k)) }); }
    if (act === "rm") return Response.json({ type: 7, data: { content: "Delete announcement **#" + k + "**? It will not be posted.", flags: 64, components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, delete", custom_id: "ka:rmy:" + k }, { type: 2, style: 2, label: "Keep", custom_id: "ka:keep:" + k }] }] } });
    if (act === "rmy") { await stub.kvSet("kd-ann", { list: list.filter((x) => x.k !== k) }); return Response.json({ type: 7, data: { content: "✓ Announcement #" + k + " was deleted. It will not be posted.", flags: 64, components: [] } }); }
    if (act === "now") { if (!env.KINGDOM_BOT_TOKEN) return botSay("The bot's token is missing on the server, so it cannot post. Nothing was posted.");
      const err = await kaPost(env, a); if (err) return botSay("⚠️ It could not be posted (" + err + "). The bot must be able to see that channel, send messages there" + (a.all ? " and mention @everyone" : "") + ". It stays on the list.");
      await stub.kvSet("kd-ann", { list: a.rep ? list.map((x) => (x.k === k ? { ...x, at: Math.max(x.at, now) + 7 * 86400000 } : x)) : list.filter((x) => x.k !== k) });
      return Response.json({ type: 7, data: { content: "✓ Posted in <#" + a.ch + ">." + (a.rep ? " The next one is in a week." : ""), flags: 64, components: [] } }); }
    return botSay("Unknown button.");
  }
  if (it.type === 5) {
    const f = {}; for (const row of d.components || []) for (const c of row.components || (row.component ? [row.component] : [])) f[c.custom_id] = String(c.value == null ? "" : c.value).trim();
    const p = cid.split(":");
    if (p[0] === "kan") { if (!f.text) return botSay("The text was empty. Nothing was saved."); const a = { k: list.reduce((m, x) => Math.max(m, x.k || 0), 0) + 1, ch: p[1], at: Math.round(+p[2]), text: f.text.slice(0, 1800), all: p[3] === "1" ? 1 : 0, rep: p[4] === "1" ? 1 : 0, by: { id: String(du.id), name: who }, made: now };
      await stub.kvSet("kd-ann", { list: list.concat([a]) }); return Response.json({ type: 4, data: kaCard(a, "✓ Saved. It is posted within 10 minutes after its time. The bot must be able to see that channel, send messages there" + (a.all ? " and mention @everyone." : ".")) }); }
    const k = Math.round(+p[1]), a = list.find((x) => x.k === k); if (!a) return botSay("That announcement is gone: it was posted or deleted." + (f.text ? "\nYour text:\n" + botCut(f.text, 1400) : ""));
    if (p[0] === "kae") { if (!f.text) return botSay("The text was empty. Nothing was changed."); const next = list.map((x) => (x.k === k ? { ...x, text: f.text.slice(0, 1800) } : x)); await stub.kvSet("kd-ann", { list: next }); return Response.json({ type: it.message ? 7 : 4, data: kaCard(next.find((x) => x.k === k), "✓ Saved.") }); }
    if (p[0] === "kat") { const at = kaWhen(f.when); if (!at) return botSay("Write the time as `2027-01-05 00:00` (UTC). Nothing was changed."); if (at < now - 60000) return botSay("That time is already over. Nothing was changed.");
      const next = list.map((x) => (x.k === k ? { ...x, at, err: "" } : x)); await stub.kvSet("kd-ann", { list: next }); return Response.json({ type: it.message ? 7 : 4, data: kaCard(next.find((x) => x.k === k), "✓ Saved.") }); }
  }
  return botSay("Unknown command.");
}

// 🏯 Sanctuary assignment by phase (Sherry 2027-01-01: "遺跡每週要更新 根據是哪一期來更新 格式基本上是固定的 … 週二00:00"; "讓他好看一點 意思是文字對齊").
// The plan is pasted in her own short form (an alliance tag on its own line, then "P3: +10, keep 12, cancel 5") and kept on the Worker only (kv kd-sanc): no plan in this file.
const KS_TUE0 = Date.UTC(2026, 11, 29);   // the Tuesday 00:00 UTC of phase 6 (Sherry posted phase 6 that day)
const KS_N = 12;   // Sanctuaries on the map: the ones no alliance signs or keeps in a phase are listed as FFA
const ksNums = (v) => (String(v).match(/\d+/g) || []).map(Number).filter((n) => n >= 1 && n <= 99);
function ksParse(text) {   // → { order, plan: { TAG: { <phase>: { s, k, c } } }, forts, n, bad: [lines not understood] }
  const out = { order: [], plan: {}, forts: {}, n: 0, bad: [] }; let tag = "";
  for (const raw of String(text || "").split(/\r?\n/)) { const ln = raw.trim(); if (!ln) continue;
    const fm = /^forts?\s*[:：]\s*(.+)$/i.exec(ln), pm = /^P(?:hase)?\s*(\d{1,2})\s*[:：]\s*(.+)$/i.exec(ln);
    if (fm) { for (const m of fm[1].matchAll(/([A-Za-z0-9]{2,5})\s*[-:=]?\s*(\d{1,2})/g)) out.forts[m[1]] = +m[2]; continue; }
    if (/^[A-Za-z0-9]{2,5}$/.test(ln) && !/^P\d+$/i.test(ln)) { tag = ln; if (!out.plan[tag]) { out.plan[tag] = {}; out.order.push(tag); } continue; }
    if (pm && tag) { const e = { s: [], k: [], c: [] }; let ok = true;
      for (const part of pm[2].split(/[,，;]/)) { const t = part.trim(); if (!t) continue; const m = /^(\+|sign(?:\s*up)?|keep|cancel|cxl)\s*(.+)$/i.exec(t), ns = m ? ksNums(m[2]) : [];
        if (!m || !ns.length) { ok = false; continue; } const key = /^(\+|sign)/i.test(m[1]) ? "s" : /^keep/i.test(m[1]) ? "k" : "c"; e[key].push(...ns); }
      if (!ok) out.bad.push(botCut(ln, 60)); out.plan[tag][+pm[1]] = e; out.n = Math.max(out.n, +pm[1]); continue; }
    out.bad.push(botCut(ln, 60)); }
  return out;
}
const ksDump = (sc) => (sc.order || []).map((t) => t + "\n" + Object.keys(sc.plan[t] || {}).map(Number).sort((a, b) => a - b).map((p) => { const e = sc.plan[t][p]; return "P" + p + ": " + [e.s.length ? "+" + e.s.join("/") : "", e.k.length ? "keep " + e.k.join("/") : "", e.c.length ? "cancel " + e.c.join("/") : ""].filter(Boolean).join(", "); }).join("\n")).join("\n\n") + (Object.keys(sc.forts || {}).length ? "\n\nForts: " + Object.entries(sc.forts).map(([t, n]) => t + " " + n).join(", ") : "");
function ksRows(sc, p) {   // one row per alliance for this phase. A Sanctuary held in the phase before and neither kept nor signed again is a cancel, also when the pasted line left it out.
  return (sc.order || []).map((t) => { const e = (sc.plan[t] || {})[p] || { s: [], k: [], c: [] }, b = (sc.plan[t] || {})[p - 1], held = b ? b.s.concat(b.k) : [];
    return { t, s: e.s, k: e.k, c: [...new Set(e.c.concat(held.filter((n) => !e.k.includes(n) && !e.s.includes(n))))], f: (sc.forts || {})[t] }; });
}
function ksText(sc, p) {   // Sherry 2027-01-01: her own form ("NXS - sign 9, keep 12, cxl 11   F - 2"), short enough for the game chat; a code block, so the F column lines up in Discord
  const rows = ksRows(sc, p), used = new Set(rows.flatMap((r) => r.s.concat(r.k))), free = []; for (let i = 1; i <= KS_N; i++) if (!used.has(i)) free.push(i);
  const body = rows.map((r) => r.t + " - " + (p === 1 || (!r.k.length && !r.c.length) ? r.s.join("/") : [r.s.length ? "sign " + r.s.join("/") : "", r.k.length ? "keep " + r.k.join("/") : "", r.c.length ? "cxl " + r.c.join("/") : ""].filter(Boolean).join(", "))), w = Math.max(...body.map((x) => x.length));
  return "```\nList of Sanctuaries and Forts\n*Phase " + p + "\n\n" + rows.map((r, i) => (r.f ? body[i].padEnd(w) + "   F - " + r.f : body[i])).join("\n") + (p > 2 && free.length ? "\n\nFFA : " + free.join(" & ") : "") + "\n```";
}
// The plan Sherry gave on 2027-01-01 (8 phases; it is posted to the whole kingdom in the game). It is there from the start; /sanctuary paste replaces it.
const KS_SEED = "NXS\nP1: +12\nP2: +5, keep 12\nP3: +10, keep 12, cancel 5\nP4: +9, keep 12, cancel 10\nP5: +11, keep 12\nP6: +9, keep 12, cancel 11\nP7: +10, keep 9, cancel 12\nP8: +7, keep 10, cancel 9\n\nNRD\nP1: +4\nP2: +1, keep 4\nP3: +2, keep 1\nP4: +7, keep 1\nP5: +8, keep 7, cancel 1\nP6: +1, keep 8, cancel 7\nP7: +2, keep 1, cancel 8\nP8: +3, keep 2, cancel 1\n\nRED\nP1: +8\nP2: +9, keep 8\nP3: +6, keep 8, cancel 9\nP4: +3, keep 6, cancel 8\nP5: +4, keep 3, cancel 6\nP6: +5, keep 4\nP7: +6, keep 5\nP8: +11, keep 6\n\nESA\nP1: +11\nP2: +10, keep 11\nP3: +9, keep 11, cancel 10\nP4: +10, keep 11, cancel 9\nP5: +1, keep 10, cancel 11\nP6: +11, keep 10, cancel 1\nP7: +12, keep 11, cancel 10\nP8: +1, keep 12, cancel 11\n\nIDN\nP1: +7\nP2: +3, keep 7\nP3: +5, keep 7\nP4: +8, keep 5, cancel 7\nP5: +6, keep 5, cancel 8\nP6: +7, keep 6, cancel 5\nP7: +8, keep 7, cancel 6\nP8: +9, keep 8, cancel 7\n\nForts: NXS 2, NRD 4, RED 3, ESA 1";
const ksGet = async (stub) => { const sc = await stub.kvGet("kd-sanc"); if (sc && sc.plan) return sc; const pr = ksParse(KS_SEED); return { order: pr.order, plan: pr.plan, forts: pr.forts, n: pr.n, by: { name: "Sparrow" }, at: Date.UTC(2027, 0, 1), run: null, seed: 1 }; };
const ksRun = (sc) => (sc.run ? "📅 Phase " + sc.run.p + " is posted " + kdDayMin(sc.run.at) + " UTC (<t:" + Math.floor(sc.run.at / 1000) + ":R>) in <#" + sc.run.ch + ">" + (sc.run.all ? " with @everyone" : "") + ", then the next phase every 7 days; after phase " + sc.n + " it starts again at phase 1." + (sc.run.err ? " ⚠️ last try: " + sc.run.err : "") : "📅 No weekly post is set (`/sanctuary schedule`).");
const ksNow = (sc, now) => ((((5 + Math.floor((now - KS_TUE0) / (7 * 86400000))) % sc.n) + sc.n) % sc.n) + 1;   // the phase of this week (from Tuesday 00:00 UTC)
const ksView = (sc, p, now) => ({ content: botCut((p === ksNow(sc, now) ? "**This week: phase " + p + "**" : "Phase " + p + " (this week is phase " + ksNow(sc, now) + ")") + "\n" + ksText(sc, p) + "\n" + ksRun(sc), 1990), flags: 64, allowed_mentions: { parse: [] },
  components: [{ type: 1, components: [{ type: 3, custom_id: "ks:p:0", placeholder: "Look at another phase…", options: Array.from({ length: Math.min(sc.n, 25) }, (_, i) => ({ label: "Phase " + (i + 1) + (i + 1 === ksNow(sc, now) ? " — this week" : ""), value: String(i + 1), default: i + 1 === p })) }] }] });
async function ksTick(env) {   // the 10-minute timer: post the phase that is due, then move on one phase and one week
  if (!env.KINGDOM_BOT_TOKEN || !env.TIMERS) return;
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), sc = await stub.kvGet("kd-sanc"), now = Date.now(); if (!sc || !sc.run || sc.run.at > now) return;   // (a schedule is always saved together with the plan)
  const r = sc.run, err = await kaPost(env, { ch: r.ch, all: r.all, text: ksText(sc, r.p) });
  if (err && now - r.at < 6 * 3600000) { await stub.kvSet("kd-sanc", { ...sc, run: { ...r, err } }); return; }   // failed: tried again for 6 hours, then this week is skipped
  await stub.kvSet("kd-sanc", { ...sc, run: { ...r, p: r.p + 1 > sc.n ? 1 : r.p + 1, at: r.at + 7 * 86400000, err: err ? "phase " + r.p + " was not posted (" + err + ")" : "" } });
}
async function kdSanc(it, d, env, ctx, stub, perms, du, cfg, lvl) {
  const cid = String(d.custom_id || ""), sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
  if (lvl === "none") return botSay(cfg.g ? "This is for the kingdom's NAP team (their role, in the kingdom server). Nothing was done." : "The kingdom space is not set up yet (an admin runs `/kingdom setup`). Nothing was done.");
  const who = botCut((it.member && it.member.nick) || du.global_name || du.username || "?", 40), sc = await ksGet(stub), now = Date.now(), none = "No Sanctuary plan is saved yet: `/sanctuary paste` takes it. Nothing was done.";
  if (it.type === 2) {
    if (sub.name === "paste") return botModal("ksp:0", "Sanctuary plan, all phases", [botInput("text", "Tag on its own line, then P1: +12, keep 5", { long: true, max: 4000, value: sc ? ksDump(sc).slice(0, 4000) : "" })]);
    if (!sc) return botSay(none);
    if (sub.name === "show") { const p = Math.round(+o.phase) || ksNow(sc, now); if (p < 1 || p > sc.n) return botSay("The plan has phases 1 to " + sc.n + ".");   // nothing chosen = this week's phase (Sherry: "我就是想看看而已")
      return o.share ? Response.json({ type: 4, data: { content: ksText(sc, p), allowed_mentions: { parse: [] } } }) : Response.json({ type: 4, data: ksView(sc, p, now) }); }
    if (sub.name === "schedule") {   // Sherry 2027-01-01: "看不懂他的指令" (she stood at `when:` with nothing to go on) → nothing has to be typed: the next Tuesday 00:00 UTC, and the phase that falls on it (phase 6 was the week of Tuesday 2026-12-29; after the last phase it goes round to phase 1 again — "繼續輪")
      const nx = KS_TUE0 + Math.ceil((now + 1 - KS_TUE0) / (7 * 86400000)) * 7 * 86400000, at = o.when ? kaWhen(o.when) : nx, p = o.phase != null ? Math.round(+o.phase) : ((((5 + Math.round((at - KS_TUE0) / (7 * 86400000))) % sc.n) + sc.n) % sc.n) + 1, ch = String(o.channel || it.channel_id || "");
      if (!at) return botSay("Write the time as `2027-01-05 00:00` (UTC), or leave `when` out for next Tuesday 00:00 UTC. Nothing was set.");
      if (!(p >= 1 && p <= sc.n)) return botSay("The plan has phases 1 to " + sc.n + ". Nothing was set.");
      if (at < now - 60000) return botSay("That time is already over (now it is " + kdDayMin(now) + " UTC). Nothing was set.");
      if (!/^\d{15,21}$/.test(ch)) return botSay("Choose the channel it goes to. Nothing was set.");
      const next = { ...sc, seed: undefined, run: { ch, all: o.everyone === false ? 0 : 1, p, at, err: "", by: who } }; await stub.kvSet("kd-sanc", next);
      return botSay("✓ " + ksRun(next) + "\nThe bot must be able to see that channel, send messages there" + (next.run.all ? " and mention @everyone" : "") + ". `/sanctuary stop` ends it. This is what goes out first:\n" + ksText(next, p)); }
    if (sub.name === "stop") { if (!sc.run) return botSay("No weekly post is set. Nothing was changed."); await stub.kvSet("kd-sanc", { ...sc, run: null }); return botSay("✓ The weekly post is stopped. The plan itself is kept."); }
  }
  if (it.type === 3 && cid === "ks:p:0") { const p = Math.round(+((d.values || [])[0])); return sc && p >= 1 && p <= sc.n ? Response.json({ type: 7, data: ksView(sc, p, now) }) : botSay("The plan has no such phase."); }
  if (it.type === 5 && cid.split(":")[0] === "ksp") {
    const f = {}; for (const row of d.components || []) for (const c of row.components || (row.component ? [row.component] : [])) f[c.custom_id] = String(c.value == null ? "" : c.value).trim();
    const pr = ksParse(f.text);
    if (!pr.order.length || !pr.n) return botSay("No alliance with phases was found. Write the tag on its own line, then one line per phase, as `P1: +12, keep 5, cancel 3`. Nothing was saved.");
    if (pr.bad.length) return botSay("⚠️ " + pr.bad.length + " line(s) were not understood, so nothing was saved:\n" + pr.bad.slice(0, 8).map((x) => "> " + x).join("\n") + "\nRun `/sanctuary paste` again" + (sc ? " (the saved plan is still there)." : "."));
    const next = { order: pr.order, plan: pr.plan, forts: pr.forts, n: pr.n, by: { id: String(du.id), name: who }, at: now, run: sc && sc.run && sc.run.p <= pr.n ? sc.run : null }; await stub.kvSet("kd-sanc", next);
    const gaps = pr.order.filter((t) => Object.keys(pr.plan[t]).length < pr.n), p = next.run ? next.run.p : 1;
    return botSay("✓ Saved: " + pr.order.length + " alliances (" + pr.order.join(", ") + "), phases 1 to " + pr.n + (Object.keys(pr.forts).length ? ", forts for " + Object.keys(pr.forts).join(", ") : ", no forts line") + "." + (gaps.length ? "\n⚠️ Not every phase is filled for: " + gaps.join(", ") : "") + "\n" + ksRun(next) + "\nPhase " + p + " looks like this (`/sanctuary show phase:` for the others):\n" + ksText(next, p));
  }
  return botSay("Unknown command.");
}

// 🗳️ Polls and 📜 rules / decisions for BOTH teams (Sherry 2027-01-01: "Transfer也可以有投票功能 規則 決議紀錄"). Each one belongs to one team: only that team sees it, votes and edits.
const KD_TEAM = { tr: "Transfer team", nap: "NAP team" };
const kdTeams = (it, cfg, perms, du) => ({ tr: kdMay(it, cfg, perms, du, "tr") !== "none", nap: kdMay(it, cfg, perms, du, "nap") !== "none", admin: roleOf(perms, du.id) === "admin" });
const kdTeamOf = (tm, want) => (want === "tr" || want === "nap" ? (tm[want] ? want : "") : tm.tr && !tm.nap ? "tr" : tm.nap && !tm.tr ? "nap" : "");   // "" = not in that team, or in both and none chosen
const kdNoTeam = (cfg) => (cfg.g ? "This is for the kingdom's Transfer team and NAP team (their roles, in the kingdom server). Nothing was done." : "The kingdom space is not set up yet (an admin runs `/kingdom setup`). Nothing was done.");
const kdFields = (d) => { const f = {}; for (const row of d.components || []) for (const c of row.components || (row.component ? [row.component] : [])) f[c.custom_id] = String(c.value == null ? "" : c.value).trim(); return f; };
const kqKey = (n) => "kdpoll:" + String(n).padStart(5, "0");
function kqMsg(p, now, ping) {   // the poll as a message in the channel: counts, the names in a named poll, buttons to vote
  const votes = p.votes || {}, ids = Object.keys(votes).filter((id) => votes[id].length), live = pollLive(p, now);
  const lines = (live ? ["@everyone"] : []).concat(["🗳️ **" + p.q + "**"]).concat(p.opts.map((t, i) => { const who = ids.filter((id) => votes[id].includes(i)); return (i + 1) + ". " + t + " — **" + who.length + "**" + (p.named && who.length ? "  (" + botCut(who.map((id) => (p.names && p.names[id]) || "?").join(", "), 300) + ")" : ""); }));
  lines.push("", ids.length + " voted · " + KD_TEAM[p.team] + " · " + (p.named ? "named" : "anonymous") + " · " + (p.multi ? "several choices" : "one choice") + " · " + (live ? (p.end ? "closes <t:" + Math.floor(p.end / 1000) + ":R>" : "open until closed") : "**closed**") + " · poll " + p.n);
  const rows = [];
  if (live) { for (let i = 0; i < p.opts.length; i += 5) rows.push({ type: 1, components: p.opts.slice(i, i + 5).map((t, k) => ({ type: 2, style: 1, label: botCut((i + k + 1) + ". " + t, 80), custom_id: "kq:" + p.n + ":" + (i + k) })) });
    rows.push({ type: 1, components: [{ type: 2, style: 2, label: "Close the poll", custom_id: "kq:" + p.n + ":close" }] }); }
  else if (!p.rec) rows.push({ type: 1, components: [{ type: 2, style: 2, label: "📝 Keep the result as a decision", custom_id: "kq:" + p.n + ":rec" }] });
  return { content: botCut(lines.join("\n"), 1990), components: rows, allowed_mentions: { parse: ping && live ? ["everyone"] : [] } };
}
async function kqDone(env, p, now) {   // 📊 the result of a closed poll, in its channel, with @everyone
  if (!env.KINGDOM_BOT_TOKEN || !p.ch) return false; const votes = p.votes || {}, ids = Object.keys(votes).filter((id) => votes[id].length), counts = p.opts.map((_, i) => ids.filter((id) => votes[id].includes(i)).length), top = pollTop(counts);
  const L = ["@everyone", "📊 **Poll closed: " + p.q + "**"].concat(p.opts.map((t, i) => (i + 1) + ". " + t + " — **" + counts[i] + "**" + (p.named && counts[i] ? "  (" + botCut(ids.filter((id) => votes[id].includes(i)).map((id) => (p.names && p.names[id]) || "?").join(", "), 300) + ")" : "")));
  L.push("", (top.length ? "Most votes: " + top.map((i) => p.opts[i]).join(" / ") + " · " : "") + ids.length + " voted · " + KD_TEAM[p.team]);
  try { const r = await kdApi(env, "POST", "/channels/" + p.ch + "/messages", { content: botCut(L.join("\n"), 1990), allowed_mentions: { parse: ["everyone"] } }); return r.ok; } catch (e) { return false; }
}
const kqNote = (it, ctx, stub, n) => { if (ctx && ctx.waitUntil && it.application_id && it.token) ctx.waitUntil((async () => { await new Promise((r) => setTimeout(r, 1500)); const r = await fetch("https://discord.com/api/v10/webhooks/" + it.application_id + "/" + it.token + "/messages/@original"); if (!r.ok) return; const m = await r.json(), cur = await stub.kvGet(kqKey(n)); if (cur && m.id) { cur.msg = String(m.id); await stub.kvSet(kqKey(n), cur); } })().catch(() => {})); };   // which message the poll became, so deleting the poll can take it out of the channel
async function kdPoll(it, d, env, ctx, stub, perms, du, cfg) {
  const tm = kdTeams(it, cfg, perms, du), cid = String(d.custom_id || ""), now = Date.now(); if (!tm.tr && !tm.nap) return botSay(kdNoTeam(cfg));
  const user = { id: String(du.id), name: botCut((it.member && it.member.nick) || du.global_name || du.username || "?", 40) }, mine = (p) => !!tm[p.team], own = (p) => tm.admin || (p.by && p.by.id === user.id);
  const mark = (p) => botCut((pollLive(p, now) ? "🟢 " : "⚪ ") + (tm.tr && tm.nap ? (p.team === "tr" ? "[Transfer] " : "[NAP] ") : "") + p.q, 100);
  if (it.type === 2) {
    const sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
    if (sub.name === "new") { const team = kdTeamOf(tm, o.team); if (!team) return botSay(o.team ? "You are not in that team. Nothing was opened." : "You are in both teams: choose `team:`. Nothing was opened.");
      return botModal("kqn:" + team + ":" + (o.anonymous ? 0 : 1) + ":" + (o.several ? 1 : 0) + ":" + (Math.round(+o.hours) || 0), "New poll · " + KD_TEAM[team], [botInput("q", "Question", { max: 200 }), botInput("opts", "Options, one per line (2 to 10)", { long: true, max: 900 })]); }
    const all = (await stub.kvPrefix("kdpoll:")).filter(mine).sort((a, b) => b.at - a.at), live = all.filter((p) => pollLive(p, now)), done = all.filter((p) => !pollLive(p, now)).slice(0, 10), pick = live.concat(done).slice(0, 25), del = pick.filter(own);
    const delRow = (ph) => ({ type: 1, components: [{ type: 3, custom_id: "kq:0:del", placeholder: ph, options: del.map((p) => ({ label: mark(p), value: String(p.n) })) }] });
    if (sub.name === "list") { if (!pick.length) return botSay("There is no poll yet. `/poll new` opens one.");
      const line = (p) => "**" + botCut(p.q, 80) + "** — " + Object.values(p.votes || {}).filter((v) => v.length).length + " voted" + (tm.tr && tm.nap ? " · " + KD_TEAM[p.team] : "") + (pollLive(p, now) ? (p.end ? " · closes <t:" + Math.floor(p.end / 1000) + ":R>" : "") + ((p.votes[user.id] || []).length ? " · you voted" : " · **you have not voted**") : " · closed");
      return botSay((live.length ? "🗳️ Running (" + live.length + "):\n" + live.map(line).join("\n") : "🗳️ No poll is running.") + (done.length ? "\n\nFinished:\n" + done.map(line).join("\n") : ""),
        { components: [{ type: 1, components: [{ type: 3, custom_id: "kq:0:again", placeholder: "Post one in this channel again…", options: pick.map((p) => ({ label: mark(p), value: String(p.n) })) }] }].concat(del.length ? [delRow("🗑 Delete a poll…")] : []) }); }
    if (sub.name === "delete") return del.length ? botSay("🗑 Which poll? You are asked once more before it is deleted.", { components: [delRow("Delete a poll…")] }) : botSay(pick.length ? "There is no poll you may delete: only the person who opened a poll, or an admin, can delete it." : "There is no poll yet.");
    return botSay("Unknown command.");
  }
  if (it.type === 5) {
    const f = kdFields(d), [, team, named, multi, hours] = cid.split(":"); if (!tm[team]) return botSay("You are not in that team. Nothing was opened.");
    const p = pollMake({ q: f.q, opts: f.opts, named: named === "1", multi: multi === "1", hours }, user, now);
    if (!p) return botSay("A poll needs a question and at least two options (one per line). Nothing was saved — your text:\n" + botCut(f.q + "\n" + f.opts, 1500));
    const seq = (await stub.kvGet("kdpollseq")) || { n: 0 }; seq.n++; await stub.kvSet("kdpollseq", seq); p.n = seq.n; p.team = team; p.ch = String(it.channel_id || ""); await stub.kvSet(kqKey(p.n), p); kqNote(it, ctx, stub, p.n);
    return Response.json({ type: 4, data: kqMsg(p, now, true) });
  }
  if (it.type === 3) {
    const [, ns, act] = cid.split(":"), p = await stub.kvGet(kqKey(Math.round(+(act === "again" || act === "del" ? (d.values || [])[0] : ns)))); if (!p) return botSay("This poll does not exist any more.");
    if (!mine(p)) return botSay("This poll is for the " + KD_TEAM[p.team] + ". Nothing was changed.");
    if (act === "del" || act === "delyes" || act === "delno") { if (!own(p)) return botSay("Only the person who opened the poll, or an admin, can delete it.");
      if (act === "delno") return Response.json({ type: 7, data: { content: "Nothing was deleted.", flags: 64, components: [] } });
      if (act === "del") return Response.json({ type: 7, data: { content: "Delete the poll **" + botCut(p.q, 150) + "**" + (pollLive(p, now) ? " (it is still running)" : "") + "? Its votes and its message in the channel are removed. This cannot be undone.", flags: 64, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, delete", custom_id: "kq:" + p.n + ":delyes" }, { type: 2, style: 2, label: "Keep", custom_id: "kq:" + p.n + ":delno" }] }] } });
      await stub.kvDelPrefix(kqKey(p.n)); if (p.ch && p.msg && env.KINGDOM_BOT_TOKEN && ctx && ctx.waitUntil) ctx.waitUntil(kdApi(env, "DELETE", "/channels/" + p.ch + "/messages/" + p.msg).catch(() => {}));
      return Response.json({ type: 7, data: { content: "✓ The poll **" + botCut(p.q, 150) + "** was deleted.", flags: 64, allowed_mentions: { parse: [] }, components: [] } }); }
    if (act === "again") { p.ch = String(it.channel_id || p.ch || ""); p.msg = ""; await stub.kvSet(kqKey(p.n), p); kqNote(it, ctx, stub, p.n); return Response.json({ type: 4, data: kqMsg(p, now, true) }); }
    if (it.message && it.message.id && (!p.msg || !p.ch)) { p.msg = String(it.message.id); p.ch = String(it.channel_id || p.ch || ""); }
    if (act === "rec") {   // 📝 the result of a closed poll becomes a decision in the team's record
      if (pollLive(p, now)) return botSay("The poll is still running: close it first.");
      if (!p.rec) { const votes = p.votes || {}, ids = Object.keys(votes).filter((id) => votes[id].length), rl = await krLoad(stub), k = rl.reduce((m, x) => Math.max(m, x.k || 0), 0) + 1;
        await stub.kvSet("kd-rec", { list: rl.concat([{ k, team: p.team, kind: "decision", title: botCut(p.q, 100), text: "Poll " + p.n + ", " + ids.length + " voted:\n" + p.opts.map((t, i) => (i + 1) + ". " + t + " — " + ids.filter((id) => votes[id].includes(i)).length).join("\n"), by: user, at: now }]).slice(-300) }); p.rec = k; await stub.kvSet(kqKey(p.n), p); }
      const m = kqMsg(p, now); return Response.json({ type: 7, data: { ...m, content: botCut(m.content + "\n📝 Kept as decision #" + p.rec + " (`/record open`)", 1990) } }); }
    if (act === "close") { if (!own(p)) return botSay("Only the person who opened the poll, or an admin, can close it.");
      if (pollLive(p, now)) { p.closed = true; p.closedAt = now; p.ann = now; p.ch = p.ch || String(it.channel_id || ""); if (ctx && ctx.waitUntil) ctx.waitUntil(kqDone(env, { ...p }, now).catch(() => {})); } }
    else pollVote(p, user, Math.round(+act), now);
    if (!p.named) p.names = {};
    await stub.kvSet(kqKey(p.n), p); return Response.json({ type: 7, data: kqMsg(p, now) });
  }
  return botSay("Unknown command.");
}
const KR_KIND = { rule: "📏 Rule", decision: "✅ Decision" };
const krLoad = async (stub) => { const x = (await stub.kvGet("kd-rec")) || {}; return Array.isArray(x.list) ? x.list : []; };
const krLine = (e, both) => KR_KIND[e.kind].split(" ")[0] + " #" + e.k + " **" + botCut(e.title, 80) + "** — " + botDay(e.at) + (both ? " · " + KD_TEAM[e.team] : "");
function krCard(e, note, open) {
  const b = (label, act, style) => ({ type: 2, style: style || 2, label, custom_id: "kr:" + act + ":" + e.k });
  // Sherry 2027-01-01: the NAP rules exist in two wordings — a long one for Discord and a short one that fits the game chat (512 characters). One record, two texts:
  // `text` is the Discord version, `game` (optional) the one for the game, shown as its own block to copy with its length. Posting in the channel posts the Discord version.
  const gn = e.game ? [...e.game].length : 0, gb = e.game && !open ? "\n**Game version** · " + gn + " characters" + (gn > 512 ? " ⚠️ over the game's 512" : "") + "\n```\n" + e.game.replace(/```/g, "ˋˋˋ") + "\n```" : "";
  const head = (note ? note + "\n" : "") + KR_KIND[e.kind] + " **#" + e.k + " · " + e.title + "**\n" + KD_TEAM[e.team] + " · " + botDay(e.at) + " · " + ((e.by && e.by.name) || "?") + (e.ed ? " · changed " + botDay(e.ed.at) + " by " + e.ed.name : "") + "\n────────\n";
  const content = head + botCut(e.text, Math.max(200, 1985 - head.length - gb.length)) + gb;
  return open ? { content, allowed_mentions: { parse: [] } } : { content, flags: 64, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [b("✏️ Edit", "ed"), b("📣 Post in channel", "post"), b("🗑 Delete", "rm", 4)] }] };
}
async function kdRec(it, d, env, ctx, stub, perms, du, cfg) {
  const tm = kdTeams(it, cfg, perms, du), cid = String(d.custom_id || ""), now = Date.now(), sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value])), both = tm.tr && tm.nap;
  const all = await krLoad(stub), list = all.filter((e) => tm[e.team]), find = (v) => { const m = /^#?(\d+)$/.exec(String(v || "").trim()); return m ? list.find((e) => e.k === +m[1]) : null; };
  if (it.type === 4) { const q = String(o.record || "").toLowerCase(); return Response.json({ type: 8, data: { choices: list.filter((e) => !q || (e.title + " " + e.k).toLowerCase().includes(q.replace(/^#/, ""))).slice(-25).reverse().map((e) => ({ name: botCut("#" + e.k + " · " + KR_KIND[e.kind].split(" ")[1] + " · " + e.title, 100), value: "#" + e.k })) } }); }
  if (!tm.tr && !tm.nap) return botSay(kdNoTeam(cfg));
  const who = botCut((it.member && it.member.nick) || du.global_name || du.username || "?", 40), ask = (e) => ({ content: "Delete " + KR_KIND[e.kind].toLowerCase().split(" ")[1] + " **#" + e.k + " · " + botCut(e.title, 100) + "**? This cannot be undone.", flags: 64, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, delete", custom_id: "kr:rmy:" + e.k }, { type: 2, style: 2, label: "Keep", custom_id: "kr:keep:" + e.k }] }] });
  if (it.type === 2) {
    if (sub.name === "add") { const team = kdTeamOf(tm, o.team), kind = o.kind === "rule" ? "rule" : "decision"; if (!team) return botSay(o.team ? "You are not in that team. Nothing was saved." : "You are in both teams: choose `team:`. Nothing was saved.");
      return botModal("krn:" + team + ":" + kind, "New " + KR_KIND[kind].split(" ")[1].toLowerCase() + " · " + KD_TEAM[team], [botInput("title", "Title", { max: 100 }), botInput("text", "Text (the version for Discord)", { long: true, max: 1500 }), botInput("game", "Game version (optional, 512 at most)", { long: true, max: 700, required: false, hint: "The short wording that fits one message in the game chat" })]); }
    if (sub.name === "list") { const rows = list.filter((e) => (!o.kind || e.kind === o.kind) && (!o.team || e.team === o.team)).slice().reverse(); if (!rows.length) return botSay(list.length ? "Nothing matches." : "Nothing is recorded yet. `/record add` writes a rule or a decision.");
      const txt = "📜 **Rules and decisions** (" + rows.length + ")\n" + rows.slice(0, 25).map((e) => krLine(e, both)).join("\n") + (rows.length > 25 ? "\n… " + (rows.length - 25) + " older: `/record open` finds them by title" : "");
      return o.share ? Response.json({ type: 4, data: { content: botCut(txt, 1990), allowed_mentions: { parse: [] } } }) : botSay(txt, { components: [{ type: 1, components: [{ type: 3, custom_id: "kr:open:0", placeholder: "Open one…", options: rows.slice(0, 25).map((e) => ({ label: botCut("#" + e.k + " · " + e.title, 100), value: String(e.k) })) }] }] }); }
    const e = find(o.record); if (!e) return botSay("No such record: pick it from the suggestions. Nothing was changed.");
    if (sub.name === "open") return Response.json({ type: 4, data: krCard(e) });
    if (sub.name === "delete") return Response.json({ type: 4, data: ask(e) });
  }
  if (it.type === 3) {
    const [, act, ks] = cid.split(":"), k = act === "open" ? Math.round(+((d.values || [])[0])) : Math.round(+ks), e = list.find((x) => x.k === k);
    if (act === "nope") return Response.json({ type: 7, data: { content: "Nothing was deleted.", flags: 64, components: [] } });
    if (!e) return botSay("That record is gone, or it belongs to the other team.");
    if (act === "open") return Response.json({ type: 4, data: krCard(e) });
    if (act === "keep") return Response.json({ type: 7, data: krCard(e) });
    if (act === "post") return Response.json({ type: 4, data: krCard(e, "", true) });
    if (act === "ed") return botModal("kre:" + k, botCut("Edit #" + k, 45), [botInput("title", "Title", { max: 100, value: e.title }), botInput("text", "Text (the version for Discord)", { long: true, max: 1500, value: e.text }), botInput("game", "Game version (optional, 512 at most)", { long: true, max: 700, required: false, value: e.game || "", hint: "The short wording that fits one message in the game chat" })]);
    if (act === "rm") return Response.json({ type: 7, data: ask(e) });
    if (act === "rmy") { await stub.kvSet("kd-rec", { list: all.filter((x) => x.k !== k) }); return Response.json({ type: 7, data: { content: "✓ #" + k + " **" + botCut(e.title, 100) + "** was deleted.", flags: 64, allowed_mentions: { parse: [] }, components: [] } }); }
    return botSay("Unknown button.");
  }
  if (it.type === 5) {
    const f = kdFields(d), p = cid.split(":"); if (!f.title || !f.text) return botSay("Title and text are both needed. Nothing was saved." + (f.text ? "\nYour text:\n" + botCut(f.text, 1400) : ""));
    if (p[0] === "krn") { if (!tm[p[1]]) return botSay("You are not in that team. Nothing was saved."); const e = { k: all.reduce((m, x) => Math.max(m, x.k || 0), 0) + 1, team: p[1], kind: p[2] === "rule" ? "rule" : "decision", title: f.title.slice(0, 100), text: f.text.slice(0, 1500), ...(f.game ? { game: f.game.slice(0, 700) } : {}), by: { id: String(du.id), name: who }, at: now };
      await stub.kvSet("kd-rec", { list: all.concat([e]).slice(-300) }); return Response.json({ type: 4, data: krCard(e, "✓ Saved.") }); }
    if (p[0] === "kre") { const k = Math.round(+p[1]), e = list.find((x) => x.k === k); if (!e) return botSay("That record is gone. Your text:\n" + botCut(f.text, 1400));
      const n = { ...e, title: f.title.slice(0, 100), text: f.text.slice(0, 1500), game: (f.game || "").slice(0, 700), ed: { name: who, at: now } }; if (!n.game) delete n.game; await stub.kvSet("kd-rec", { list: all.map((x) => (x.k === k ? n : x)) }); return Response.json({ type: it.message ? 7 : 4, data: krCard(n, "✓ Saved.") }); }
  }
  return botSay("Unknown command.");
}

async function botKingdom(it, d, env, ctx, stub, perms, du) {
  const cid = String(d.custom_id || ""), isVio = d.name === "violation" || d.name === "nap" || d.name === "Log as a violation" || /^kv/.test(cid), isAnn = d.name === "announce" || /^ka/.test(cid), isSan = d.name === "sanctuary" || /^ks/.test(cid);   // 🤝 the NAP team's parts
  const cfg = (await stub.kvGet("kd-cfg")) || {}, lvl = kdMay(it, cfg, perms, du, d.name === "kingdom" ? "any" : d.name === "changes" || isVio || isAnn || isSan ? "nap" : "tr");
  if (isVio) return kdVio(it, d, env, ctx, stub, perms, du, cfg, lvl);
  if (isAnn) return kdAnn(it, d, env, ctx, stub, perms, du, cfg, lvl);
  const toSheet = () => { if (ctx && ctx.waitUntil) ctx.waitUntil(kvSync(env, stub, {}).catch(() => {})); };   // 📘 the Sanctuaries and Rules tabs follow at once (otherwise within 10 minutes)
  if (isSan) { const r = await kdSanc(it, d, env, ctx, stub, perms, du, cfg, lvl); if (it.type === 5 || (it.type === 2 && ["schedule", "stop"].includes(((d.options || [])[0] || {}).name))) toSheet(); return r; }
  if (d.name === "poll" || /^kq/.test(cid)) { const r = await kdPoll(it, d, env, ctx, stub, perms, du, cfg); if (/^kq:\d+:rec$/.test(cid)) toSheet(); return r; }
  if (d.name === "record" || /^kr/.test(cid)) { const r = await kdRec(it, d, env, ctx, stub, perms, du, cfg); if (it.type === 5 || /^kr:rmy:/.test(cid)) toSheet(); return r; }
  const sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
  if (it.type === 2 && d.name === "changes") {   // 🔎 Sherry 2027-01-01: the whole NAP can be looked up, but never quietly: "要讓大家看到你在查 才不會又亂查別人資料" → the answer always goes to the channel with the asker's name, and the look-up is kept (kd-chlog)
    if (lvl === "none") return botSay(cfg.g ? "This is for the kingdom's NAP team (their role, in the kingdom server). Nothing was shown." : "The kingdom space is not set up yet (an admin runs `/kingdom setup`). Nothing was shown.");
    const o = Object.fromEntries((d.options || []).map((x) => [x.name, x.value])), days = [1, 3, 7].includes(+o.days) ? +o.days : 1, kind = CH_KINDS.some((x) => x[0] === o.what) ? o.what : "hgear", tags = napPick(o.alliance) || NAP_TAGS.flatMap((x) => x[1]);
    let dg = null; try { dg = await openData(JSON.parse(await getText("data/track/digest-" + days + "-x7k2p9.json")), env); } catch (e) {}
    if (!dg || !Array.isArray(dg.rows)) return botSay("There is no summary for this range yet (it is written 4 times a day). Nothing was shown, and nothing was posted.");
    const asker = botCut((it.member && it.member.nick) || du.global_name || du.username || "?", 40), q = String(o.player || "").slice(0, 60);
    try { const log = (await stub.kvGet("kd-chlog")) || []; await stub.kvSet("kd-chlog", log.concat([{ at: Date.now(), id: String(du.id), name: asker, kind, days, al: o.alliance || "", q }]).slice(-300)); } catch (e) {}
    return Response.json({ type: 4, data: { content: botCut("👁️ Looked up by **" + asker + "** (<@" + du.id + ">)\n" + chText(dg, kind, "all", q, tags, 5), 1990), allowed_mentions: { parse: [] } } });
  }
  if ((it.type === 2 || it.type === 4) && d.name !== "transfer" && d.name !== "kingdom") return it.type === 4 ? Response.json({ type: 8, data: { choices: [] } }) : botSay("Unknown command.");   // this bot only has its own two commands
  if (it.type === 4) {   // suggestions while typing: applicants of the current batch
    if (lvl === "none") return Response.json({ type: 8, data: { choices: [] } });
    const m = await kdMeta(stub), list = m.cur ? (await stub.kvGet(kdL(m.cur))) || [] : [], f = (sub.options || []).find((x) => x.focused) || {}, q = String(f.value || "").trim().toLowerCase();
    if (sub.name === "group") { const cnt = new Map(); for (const e of list) cnt.set(kdGrp(e), (cnt.get(kdGrp(e)) || 0) + 1);
      return Response.json({ type: 8, data: { choices: [...cnt.entries()].sort((a, b) => b[1] - a[1]).filter(([g]) => !q || kdGrpName(g).toLowerCase().includes(q)).slice(0, 25).map(([g, c]) => ({ name: botCut(kdGrpName(g) + " · " + c + " player(s)", 100), value: g })) } }); }
    return Response.json({ type: 8, data: { choices: list.filter((e) => !q || String(e.name || "").toLowerCase().includes(q) || String(e.id || "").startsWith(q)).slice(0, 25).map((e) => ({ name: botCut((e.name || "(no name yet)") + (e.id ? " · " + e.id : "") + " · " + kdStName(e.st), 100), value: "#" + e.k })) } });
  }
  if (d.name === "kingdom") {
    if (sub.name === "setup") {
      if (lvl !== "admin") return botSay("Only an admin of the bot can set the kingdom space up. Nothing was changed.");
      const ok = (v) => /^\d{15,21}$/.test(String(v || "")), same = cfg.g === String(it.guild_id || ""), tr = ok(o.transfer) ? String(o.transfer) : same ? cfg.tr || cfg.role || "" : "", nap = ok(o.nap) ? String(o.nap) : same ? cfg.nap || "" : "";
      if (!ok(it.guild_id) || (!ok(o.transfer) && !ok(o.nap))) return botSay("Use this inside the server and choose at least one role: `transfer:` for the transfer team, `nap:` for the NAP team. Nothing was changed.");
      // the roles' names are kept too: a role written as a mention showed as "@…?" in the status answer (Sherry's screenshot, 2027-01-01)
      const rname = (id, old) => { const x = d.resolved && d.resolved.roles && d.resolved.roles[id]; return x && x.name ? String(x.name).slice(0, 60) : old || ""; };
      const trN = rname(tr, same && (cfg.tr || cfg.role) === tr ? cfg.trN : ""), napN = rname(nap, same && cfg.nap === nap ? cfg.napN : "");
      await stub.kvSet("kd-cfg", { g: String(it.guild_id), tr, nap, trN, napN, by: String(du.id), at: Date.now() });
      const rn = (r) => (!r ? "not set" : r === String(it.guild_id) ? "everyone in this server" : r === tr && trN ? "@" + trN : r === nap && napN ? "@" + napN : "<@&" + r + ">"), open = tr === String(it.guild_id) || nap === String(it.guild_id);
      return botSay("✓ This server is the kingdom space.\n🧳 Transfer team: " + rn(tr) + " — may use `/transfer` and comment on applicants.\n🤝 NAP team: " + rn(nap) + " — may use `/changes`.\n" + (open ? "⚠️ “Everyone” means every member of this server, in every channel. For a real team choose a role that only the team has." : "Everyone else gets nothing from this bot.") + " The rights go by role, not by channel. The bot's data is kept apart from the alliance's officer data.");
    }
    if (lvl === "none") return botSay("This is for the transfer team and the NAP team of the kingdom. Nothing was shown.");
    if (sub.name === "help") { const adm = lvl === "admin", mayTr = adm || kdMay(it, cfg, perms, du, "tr") !== "none", mayNap = adm || kdMay(it, cfg, perms, du, "nap") !== "none";
      const tr = o.part === "nap" ? false : mayTr, nap = o.part === "transfer" ? false : mayNap;   // `part` narrows it; it never shows a part the asker is not in
      if (!tr && !nap) return botSay("That part is for the other team. Nothing was shown.");
      return Response.json({ type: 4, data: { embeds: [{ description: kdHelp(tr, nap, adm, !!o.share) }], allowed_mentions: { parse: [] }, ...(o.share ? {} : { flags: 64 }) } }); }   // share: for the whole channel ("kingdom help可以share嗎")
    const use = (await stub.kvGet("kd-use")) || {}, m = await kdMeta(stub);
    return botSay(["🏛️ **Kingdom space**", cfg.g ? (String(it.guild_id || "") === cfg.g ? "This server is the kingdom space." : "The kingdom space is another server.") + "\n🧳 Transfer team: " + (!(cfg.tr || cfg.role) ? "not set" : (cfg.tr || cfg.role) === cfg.g ? "everyone in the server" : cfg.trN ? "@" + cfg.trN : "a role (run `/kingdom setup` once more to show its name)") + " · 🤝 NAP team: " + (!cfg.nap ? "not set" : cfg.nap === cfg.g ? "everyone in the server" : cfg.napN ? "@" + cfg.napN : "a role (run `/kingdom setup` once more to show its name)") : "Not set up yet: an admin runs `/kingdom setup` in the kingdom server.",
      "Transfer batch now: " + (m.cur || "none") + " · batches kept: " + (Object.keys(m.b).length || 0), "Player look-ups today: " + (use.day === botDay(Date.now()) ? use.n : 0) + " / " + KD_DAY + " · own look-up key: " + (env.KINGDOM_LOOKUP_KEY ? "yes" : "no (the alliance's key is used)"),
      "📘 NAP sheet: " + (!env.KINGDOM_NAP_SHEET_URL || !env.KINGDOM_NAP_SHEET_KEY ? "not connected" : await (async () => { const sh = (await stub.kvGet("kd-napsheet")) || null; return !sh ? "connected, nothing copied yet" : sh.ok ? "✓ last copied " + kdDayMin(sh.at) + " UTC (" + sh.rows + " player(s))" : "⚠️ the last copy failed (" + kdDayMin(sh.at) + " UTC): " + sh.err; })()),
      "📗 Transfer sheet: " + (!env.KINGDOM_SHEET_URL || !env.KINGDOM_SHEET_KEY ? "not connected" : await (async () => { const sh = (await stub.kvGet("kd-sheet")) || null; return !sh ? "connected, nothing copied yet" : sh.ok ? "✓ last copied " + kdDayMin(sh.at) + " UTC (batch " + sh.n + ", " + sh.rows + " row(s))" : "⚠️ the last copy failed (" + kdDayMin(sh.at) + " UTC): " + sh.err; })())].join("\n"));
  }
  if (lvl === "none") return botSay(cfg.g ? "This is for the kingdom's transfer team (their role, in the kingdom server). Nothing was done." : "The kingdom space is not set up yet (an admin runs `/kingdom setup`). Nothing was done.");
  let nm = ""; try { nm = (await stub.nameOf(du.id)) || ""; } catch (e) {}
  const who = botCut(nm || (it.member && it.member.nick) || du.global_name || du.username || "?", 40), meta = await kdMeta(stub);
  const noBatch = () => botSay("There is no batch yet. Start one with `/transfer batch number:` (for example 2).");
  const sheet = (n, touch, log) => ctx && ctx.waitUntil(kdSync(env, stub, n, touch, log).catch(() => {}));   // 📗 copy to the Google Sheet after the answer
  const logOf = (n, e, what) => [kdDayMin(Date.now()), n, (e && e.name) || "", (e && e.id) || "", who, what];
  const later = (n, ks, k) => ctx && ctx.waitUntil((async () => { const c = await kdFill(env, stub, n, ks); const list = (await stub.kvGet(kdL(n))) || [];   // fill in after the first answer
    try { await kdSync(env, stub, n, {}, list.filter((x) => ks.includes(x.k)).map((x) => logOf(n, x, k != null && it.type === 3 ? "looked up again" : "added"))); } catch (e) {}
    if (k != null) { const e = list.find((x) => x.k === k); if (e) await kdEdit(it, kdCard(n, e, c > 0 ? "✓ Looked up." : c < 0 ? "⚠️ The look-up is not possible right now (try 🔄 later)." : "⚠️ Nothing was found for this ID.")); }
    else await kdEdit(it, { content: botCut((c < 0 ? "⚠️ The look-up is not possible right now.\n" : "✓ " + c + " looked up.\n") + kdListText(n, meta.b[n], list, ""), 1990) }); })());
  if (it.type === 2) {
    if (sub.name === "batch") {
      const n = Math.round(+o.number);
      if (o.delete) {   // 🗑 Sherry 2027-01-01: "batch是可以刪掉的嗎 因為我要測試" — admins of the bot only, asked first
        if (lvl !== "admin") return botSay("Only an admin of the bot can delete a batch. Nothing was deleted.");
        if (!meta.b[n]) return botSay(n ? "There is no batch " + n + "." : "Say which batch: `number:`. Nothing was deleted.");
        const cnt = ((await stub.kvGet(kdL(n))) || []).length;
        return botSay("Delete **batch " + n + "** with its " + cnt + " applicant(s), their comments and history? This cannot be undone.", { components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, delete batch " + n, custom_id: "kt:bdel:" + n + ":0" }, { type: 2, style: 2, label: "Keep", custom_id: "kt:bkeep:" + n + ":0" }] }] });
      }
      if (!(n >= 1 && n <= 99)) { const ns = Object.keys(meta.b).map(Number).sort((a, b) => a - b); if (!ns.length) return noBatch();
        const cnt = await Promise.all(ns.map(async (x) => ((await stub.kvGet(kdL(x))) || []).length));
        return botSay("🧳 **Transfer batches**\n" + ns.map((x, i) => (x === meta.cur ? "▶ " : "• ") + "Batch " + x + (meta.b[x].dates ? " · " + meta.b[x].dates : "") + " · " + cnt[i] + " applicant(s)").join("\n") + "\n`/transfer batch number:` starts a new one or edits one; `/transfer list batch:` shows an older one."); }
      const b = meta.b[n] || {};
      return botModal("kt:bm:" + n, "Transfer batch " + n, [botInput("dates", "Dates", { required: false, max: 60, value: b.dates, hint: "2027-01-03 → 01-09" }), botInput("inv", "Ordinary invites left", { required: false, max: 20, value: b.inv }), botInput("sp", "Special invites left", { required: false, max: 20, value: b.sp }),
        botInput("cap", "Transfer Power Cap", { required: false, max: 40, value: b.cap }), botInput("notes", "Notes: passes, rules, who decides…", { required: false, long: true, max: 1200, value: b.notes })]);
    }
    if (sub.name === "access") {   // 📗 Sherry 2027-01-01: "讓對方輸入 我們直接加入對方的權限" — a team member types their own Google address and gets the sheet. The address is passed on to the sheet and kept nowhere here.
      if (!env.KINGDOM_SHEET_URL || !env.KINGDOM_SHEET_KEY) return botSay("The transfer sheet is not connected yet. Nothing was done.");
      return botModal("kt:acm:" + (o.view ? "view" : "edit") + ":0", "Open the transfer sheet for me", [botInput("email", "The e-mail address of your Google account", { max: 120, hint: "name@gmail.com" })]);
    }
    if (sub.name === "list") { const n = Math.round(+o.batch) || meta.cur; if (!n || !meta.b[n]) return n ? botSay("There is no batch " + n + ".") : noBatch();
      const list = (await stub.kvGet(kdL(n))) || [], txt = kdListText(n, meta.b[n], list, o.status || "");
      if (o.share) return Response.json({ type: 4, data: { content: botCut(txt, 1990), allowed_mentions: { parse: [] } } });
      const pick = list.filter((e) => !o.status || e.st === o.status).slice(0, 25);
      return botSay(txt, pick.length ? { components: [{ type: 1, components: [{ type: 3, custom_id: "kt:open:" + n + ":0", placeholder: "Open an applicant…", options: pick.map((e) => ({ label: botCut((e.name || "(no name yet)") + (e.id ? " · " + e.id : ""), 100), value: String(e.k) })) }] }] } : {}); }
    if (!meta.cur) return noBatch();
    const n = meta.cur;
    if (sub.name === "group") { const g = String(o.group || ""), list = (await stub.kvGet(kdL(n))) || [], ppl = list.filter((e) => kdGrp(e) === g), act = String(o.action || "");
      if (!ppl.length) return botSay("Nobody on batch " + n + " belongs to that group: pick it from the suggestions.");
      if (!act) return botSay(botCut("👥 **" + kdGrpName(g) + "** — " + ppl.length + " player(s) on batch " + n + "\n" + ppl.map((e) => "• " + kdLine(e) + " · " + kdStName(e.st)).join("\n"), 1900) + "\nAdd `action:` to change all of them at once.");
      if (act !== "remove" && !KD_ST.some((x) => x[0] === act)) return botSay("Unknown action.");
      return botSay((act === "remove" ? "Take all **" + ppl.length + "** player(s) of **" + kdGrpName(g) + "** off batch " + n + ", with their comments and history? This cannot be undone." : "Set all **" + ppl.length + "** player(s) of **" + kdGrpName(g) + "** to **" + kdStName(act) + "**?"),
        { components: [{ type: 1, components: [{ type: 2, style: act === "remove" ? 4 : 1, label: act === "remove" ? "Yes, remove " + ppl.length : "Yes, all " + ppl.length, custom_id: botCut("kg|" + n + "|" + act + "|" + g, 100) }, { type: 2, style: 2, label: "Cancel", custom_id: "kg|" + n + "|cancel|" }] }] }); }
    if (sub.name === "paste") return botModal("kt:pm:" + n, "Batch " + n + ": add several", [botInput("text", "One per line: a player ID, or a name", { long: true, max: 3000, hint: "12345678 wants NXS\n23456789\nSome Name" })]);
    if (sub.name === "open") { const list = (await stub.kvGet(kdL(n))) || [], q = String(o.player || "").trim(), hk = /^#(\d+)$/.exec(q);
      const e = (hk && list.find((x) => x.k === +hk[1])) || list.find((x) => x.id && x.id === q) || list.find((x) => String(x.name || "").toLowerCase() === q.toLowerCase()) || list.find((x) => q && String(x.name || "").toLowerCase().includes(q.toLowerCase()));
      return e ? Response.json({ type: 4, data: kdCard(n, e) }) : botSay("Nobody on batch " + n + " matches “" + botCut(q, 60) + "”."); }
    if (sub.name === "add") {
      const pid = String(o.id || "").replace(/\D/g, ""), name = String(o.name || "").replace(/\s+/g, " ").trim().slice(0, 40);
      if (o.id && !/^\d{5,12}$/.test(pid)) return botSay("The player ID is 5 to 12 digits. Nothing was saved.");
      if (!pid && !name) return botSay("Give a player ID or a name. Nothing was saved.");
      const list = (await stub.kvGet(kdL(n))) || [], dup = list.find((e) => (pid && e.id === pid) || (!pid && name && String(e.name || "").toLowerCase() === name.toLowerCase()));
      if (dup) return Response.json({ type: 4, data: kdCard(n, dup, "⚠️ Already on batch " + n + ". Nothing was added.") });
      if (list.length >= 300) return botSay("Batch " + n + " is full (300). Nothing was saved.");
      const e = { k: list.reduce((a, x) => Math.max(a, x.k || 0), 0) + 1, id: pid, name, kid: String(o.from || "").replace(/\D/g, "").slice(0, 5), al: "", to: String(o.joining || "").replace(/[<>@]/g, "").trim().slice(0, 12), st: "applied", note: String(o.note || "").trim().slice(0, 200), tc: null, pw: null, by: { id: String(du.id), name: who }, at: Date.now(), h: [] };
      await stub.kvSet(kdL(n), list.concat([e]));
      if (pid) later(n, [e.k], e.k); else sheet(n, {}, [logOf(n, e, "added")]);
      return Response.json({ type: 4, data: kdCard(n, e, "✓ Added to batch " + n + "." + (pid ? " ⏳ Looking the player up…" : "")) });
    }
  }
  if (it.type === 3 && cid.startsWith("kg|")) {   // 👥 a whole group at once
    const [, ns, act, kid, al] = cid.split("|"), n = Math.round(+ns), g = (kid || "") + "|" + (al || "");
    if (act === "cancel") return Response.json({ type: 7, data: { content: "Nothing was changed.", flags: 64, components: [] } });
    const list = (await stub.kvGet(kdL(n))) || [], ppl = list.filter((e) => kdGrp(e) === g); if (!ppl.length) return botSay("Nobody of that group is on batch " + n + " (any more).");
    if (act === "remove") { await stub.kvSet(kdL(n), list.filter((e) => kdGrp(e) !== g)); sheet(n, {}, [[kdDayMin(Date.now()), n, kdGrpName(g), "", who, "whole group removed from the list (" + ppl.length + " player(s))"]]);
      return Response.json({ type: 7, data: { content: "✓ " + ppl.length + " player(s) of **" + kdGrpName(g) + "** were taken off batch " + n + ".", flags: 64, allowed_mentions: { parse: [] }, components: [] } }); }
    if (!KD_ST.some((x) => x[0] === act)) return botSay("Unknown action.");
    const now = Date.now(), touch = {}; let c = 0;
    const next = list.map((e) => { if (kdGrp(e) !== g || e.st === act) return e; c++; touch[e.k] = ["st"]; return { ...e, st: act, h: (e.h || []).concat([[now, who, kdStName(e.st) + " → " + kdStName(act) + " (whole group)"]]).slice(-20) }; });
    if (c) { await stub.kvSet(kdL(n), next); sheet(n, touch, [[kdDayMin(now), n, kdGrpName(g), "", who, "whole group: status → " + KD_LABEL[act] + " (" + c + " player(s))"]]); }
    return Response.json({ type: 7, data: { content: "✓ " + c + " of " + ppl.length + " player(s) of **" + kdGrpName(g) + "** are now **" + kdStName(act) + "**" + (c < ppl.length ? " (the others already were)." : "."), flags: 64, allowed_mentions: { parse: [] }, components: [] } });
  }
  if (it.type === 3) {
    const [, act, ns, ks] = cid.split(":"), n = Math.round(+ns), k = act === "open" ? Math.round(+((d.values || [])[0])) : Math.round(+ks);
    if (act === "bkeep") return Response.json({ type: 7, data: { content: "Nothing was deleted.", flags: 64, components: [] } });
    if (act === "bdel") { if (lvl !== "admin") return botSay("Only an admin of the bot can delete a batch. Nothing was deleted."); if (!meta.b[n]) return botSay("There is no batch " + n + " (any more).");
      const b = { ...meta.b }; delete b[n]; const left = Object.keys(b).map(Number).sort((x, y) => y - x);
      await stub.kvDelPrefix(kdL(n)); await stub.kvSet("kd-tr", { cur: meta.cur === n ? left[0] || 0 : meta.cur, b });
      let tabs = null; if (env.KINGDOM_SHEET_URL && env.KINGDOM_SHEET_KEY) { try { const r = await fetch(env.KINGDOM_SHEET_URL, { method: "POST", redirect: "follow", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: env.KINGDOM_SHEET_KEY, op: "drop", batch: n }) }); tabs = await r.json().catch(() => null); } catch (e) {} }
      return Response.json({ type: 7, data: { content: "✓ Batch " + n + " was deleted." + (left.length ? " The current batch is now " + (meta.cur === n ? left[0] : meta.cur) + "." : " There is no batch now.") + (env.KINGDOM_SHEET_URL ? (tabs && tabs.ok ? " Its tabs in the sheet were removed too." : " Its tabs in the sheet (List " + n + ", Roster " + n + ") are still there: delete them by hand.") : ""), flags: 64, components: [] } }); }
    const list = (await stub.kvGet(kdL(n))) || [], e = list.find((x) => x.k === k);
    if (!e) return botSay("That applicant is not on the list (any more).");
    const save = async (set, hist) => { const next = list.map((x) => (x.k === k ? { ...x, ...set, h: hist ? (x.h || []).concat([[Date.now(), who, hist]]).slice(-20) : x.h } : x)); await stub.kvSet(kdL(n), next); return next.find((x) => x.k === k); };
    if (act === "open") return Response.json({ type: 4, data: kdCard(n, e) });
    if (act === "st") { const st = String((d.values || [])[0] || ""); if (!KD_ST.some((x) => x[0] === st)) return botSay("Unknown status."); if (st !== e.st) sheet(n, { [k]: ["st"] }, [logOf(n, e, "status: " + KD_LABEL[e.st] + " → " + KD_LABEL[st])]); return Response.json({ type: 7, data: kdCard(n, st === e.st ? e : await save({ st }, kdStName(e.st) + " → " + kdStName(st))) }); }
    if (act === "ed") return botModal("kt:edm:" + n + ":" + k, "Edit: " + botCut(e.name || "applicant", 30), [botInput("name", "Name", { required: false, max: 40, value: e.name }), botInput("kid", "Kingdom they come from", { required: false, max: 5, value: e.kid ? String(e.kid) : "" }), botInput("to", "Alliance they join here", { required: false, max: 12, value: e.to }), botInput("note", "Note", { required: false, long: true, max: 200, value: e.note })]);
    if (act === "cm") return botModal("kt:cmm:" + n + ":" + k, botCut("Comment: " + (e.name || "applicant"), 45), [botInput("text", "Your comment (the team sees your name)", { long: true, max: 500 })]);
    if (act === "rf") { later(n, [k], k); return Response.json({ type: 7, data: kdCard(n, e, "⏳ Looking the player up…") }); }
    if (act === "post") return Response.json({ type: 4, data: { content: botCut("🧳 Batch " + n + " · " + kdStName(e.st) + "\n" + kdLine(e), 1990), allowed_mentions: { parse: [] } } });
    if (act === "rm") return Response.json({ type: 7, data: { content: "Remove **" + botCut(e.name || e.id || "this applicant", 40) + "** from batch " + n + "? This cannot be undone.", flags: 64, components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, remove", custom_id: "kt:rmy:" + n + ":" + k }, { type: 2, style: 2, label: "Keep", custom_id: "kt:keep:" + n + ":" + k }] }] } });
    if (act === "keep") return Response.json({ type: 7, data: kdCard(n, e) });
    if (act === "rmy") { await stub.kvSet(kdL(n), list.filter((x) => x.k !== k)); sheet(n, {}, [logOf(n, e, "removed from the list")]); return Response.json({ type: 7, data: { content: "✓ Removed from batch " + n + ".", flags: 64, components: [] } }); }
    return botSay("Unknown button.");
  }
  if (it.type === 5) {
    const f = {}; for (const row of d.components || []) for (const c of row.components || (row.component ? [row.component] : [])) f[c.custom_id] = String(c.value == null ? "" : c.value).trim();
    const [, act, ns, ks] = cid.split(":"), n = Math.round(+ns);
    if (act === "acm") { const email = String(f.email || "").trim().toLowerCase(), mode = ns === "view" ? "view" : "edit";
      if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email) || email.length > 120) return botSay("That does not look like an e-mail address. Nothing was done.");
      ctx.waitUntil((async () => { let j = null; try { const r = await fetch(env.KINGDOM_SHEET_URL, { method: "POST", redirect: "follow", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: env.KINGDOM_SHEET_KEY, op: "share", email, mode, log: [kdDayMin(Date.now()), "", "", "", who, "sheet opened for this person (" + (mode === "view" ? "can view" : "can edit") + ")"] }) }); j = await r.json().catch(() => null); } catch (e) {}
        if (j && j.ok) { try { const l = (await stub.kvGet("kd-share")) || []; await stub.kvSet("kd-share", l.concat([{ at: Date.now(), id: String(du.id), name: who, mode }]).slice(-200)); } catch (e) {} }
        await kdEdit(it, { content: j && j.ok ? "✓ The transfer sheet is now open for your Google account (" + (mode === "view" ? "you can view it" : "you can edit it") + "). Google sends you a mail with the link." + (j.url ? "\n<" + j.url + ">" : "") : j && j.error === "unknown_op" ? "⚠️ The sheet's script is an older version that cannot do this yet. An admin has to put the new script in and deploy it again. Nothing was changed." : "⚠️ The sheet did not accept it (" + botCut(String((j && j.error) || "no answer"), 80) + "). Nothing was changed." }); })());
      return Response.json({ type: 5, data: { flags: 64 } }); }
    if (act === "bm") { if (!(n >= 1 && n <= 99)) return botSay("Unknown batch.");
      const b = { dates: f.dates.slice(0, 60), inv: f.inv.slice(0, 20), sp: f.sp.slice(0, 20), cap: f.cap.slice(0, 40), notes: f.notes.slice(0, 1200), by: who, at: Date.now() };
      await stub.kvSet("kd-tr", { cur: n, b: { ...meta.b, [n]: b } }); sheet(n, {}, [[kdDayMin(Date.now()), n, "", "", who, "batch settings saved"]]);
      return botSay("✓ Batch " + n + " saved. It is the current batch now.\n" + kdListText(n, b, (await stub.kvGet(kdL(n))) || [], "")); }
    const list = (await stub.kvGet(kdL(n))) || [];
    if (act === "cmm") { const k = Math.round(+ks), e = list.find((x) => x.k === k), txt = f.text.slice(0, 500); if (!e) return botSay("That applicant is not on the list (any more).\nYour text:\n" + txt); if (!txt) return botSay("The comment was empty. Nothing was saved.");
      const next = list.map((x) => (x.k === k ? { ...x, c: (x.c || []).concat([[Date.now(), who, txt]]).slice(-30) } : x)); await stub.kvSet(kdL(n), next); sheet(n, { [k]: ["cm"] }, [logOf(n, e, "comment: " + txt)]);
      return Response.json({ type: it.message ? 7 : 4, data: kdCard(n, next.find((x) => x.k === k), "✓ Comment added.") }); }
    if (act === "edm") { const k = Math.round(+ks), e = list.find((x) => x.k === k); if (!e) return botSay("That applicant is not on the list (any more).");
      const set = { name: f.name.replace(/\s+/g, " ").slice(0, 40) || e.name, kid: f.kid.replace(/\D/g, "").slice(0, 5), to: f.to.replace(/[<>@]/g, "").slice(0, 12), note: f.note.slice(0, 200) };
      const next = list.map((x) => (x.k === k ? { ...x, ...set, h: (x.h || []).concat([[Date.now(), who, "edited"]]).slice(-20) } : x)); await stub.kvSet(kdL(n), next); sheet(n, { [k]: ["to"] }, [logOf(n, e, "edited" + (set.to !== (e.to || "") ? ": joining " + (set.to || "—") : ""))]);
      return Response.json({ type: it.message ? 7 : 4, data: kdCard(n, next.find((x) => x.k === k)) }); }
    if (act === "pm") {
      const lines = f.text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, 30), add = [], skip = []; let seq = list.reduce((a, x) => Math.max(a, x.k || 0), 0);
      for (const ln of lines) { const m = /(?:^|\D)(\d{5,12})(?:\D|$)/.exec(ln), pid = m ? m[1] : "", rest = (m ? ln.replace(m[1], " ") : ln).replace(/^[\s,;:|·\-–—]+|[\s,;:|·\-–—]+$/g, "").replace(/\s+/g, " ");
        const same = (e) => (pid ? e.id === pid : String(e.name || "").toLowerCase() === rest.toLowerCase());
        if ((!pid && !rest) || list.some(same) || add.some(same) || list.length + add.length >= 300) { skip.push(ln); continue; }
        add.push({ k: ++seq, id: pid, name: pid ? "" : rest.slice(0, 40), kid: "", al: "", to: "", st: "applied", note: pid ? rest.slice(0, 200) : "", tc: null, pw: null, by: { id: String(du.id), name: who }, at: Date.now(), h: [] }); }
      if (!add.length) return botSay("Nothing was added" + (skip.length ? " (" + skip.length + " line(s) were already on the list or could not be read)." : "."));
      const next = list.concat(add); await stub.kvSet(kdL(n), next);
      const ids = add.filter((e) => e.id).map((e) => e.k); if (ids.length) later(n, ids, null); else sheet(n, {}, add.map((e) => logOf(n, e, "added")));
      return botSay("✓ " + add.length + " added to batch " + n + (skip.length ? " · " + skip.length + " skipped (already there or not readable)" : "") + "." + (ids.length ? " ⏳ Looking " + ids.length + " up…" : "") + "\n" + kdListText(n, meta.b[n], next, ""));
    }
  }
  return botSay("Unknown command.");
}

// The help comes in two parts, one per team, and a person sees the part(s) of the team(s) they are in (Sherry 2027-01-01: "要分成transfer還有NAP的功能 … 根據權限可以看到不同的東西").
const KD_HELP_TR = ["🧳 **Transfer team**",
  "🧳 `/transfer batch` — the batches; `number:` starts or edits one (dates, invites left, Transfer Power Cap, notes); `delete:` (admins) deletes one",
  "🧳 `/transfer add` — one applicant; with a player ID the name, kingdom, alliance, Town Center level and power are filled in",
  "🧳 `/transfer paste` — several at once (30 lines at most): a player ID (text after it is the note) or a name per line",
  "🧳 `/transfer list` — the list by status; `status:`, `batch:`, `share:`",
  "🧳 `/transfer open` — one applicant: comment, status, edit, look up again, post in the channel, remove",
  "👥 `/transfer group` — one kingdom + alliance at once: show, set everyone's status, or remove the group (asks first)",
  "📗 `/transfer access` — open the Transfer Google Sheet for your own Google account"];
const KD_HELP_NAP = ["🤝 **NAP team**",
  "🚫 `/violation add` · `list` · `open` · `remove` — violations and blacklist: one entry per player with every incident; On record → Warned → Blacklisted → Cleared. Or right-click a message → Apps → *Log as a violation*",
  "🏯 `/sanctuary schedule` — post the Sanctuaries and forts of the coming phase in this channel every Tuesday 00:00 UTC with @everyone (nothing to fill in) · `show` — this week's phase, and a list to look at the others · `stop` · `paste` — change the plan",
  "📣 `/announce new` · `list` · `open` · `delete` — an announcement written ahead, posted within 10 minutes after its time (UTC), with @everyone unless switched off; `weekly:` repeats it",
  "🔎 `/changes` — who upgraded what in the NAP alliances. The answer always goes to the channel with your name",
  "📘 `/nap access` — open the NAP Google Sheet for your own Google account (violations, incidents, look-ups, the Sanctuaries by phase, the rules and decisions)"];
function kdHelp(tr, nap, admin, shared) {
  const L = ["🏛️ **Kingdom 2189 bot — what it can do**"];
  if (tr) L.push("", ...KD_HELP_TR);
  if (nap) L.push("", ...KD_HELP_NAP);
  L.push("", "🗳️ `/poll new` · `list` · `delete` — a poll for your team (named or anonymous, one or several choices, can close by itself); `list` posts one again; a poll opens with @everyone and its result is posted with @everyone when it closes; a closed poll can be kept as a decision", "📜 `/record add` · `list` · `open` · `delete` — your team's rules and decisions: write, read, edit, post in the channel; a rule can have a second, short wording for the game chat (its length is checked against 512)");
  L.push("", "🏛️ `/kingdom status` — what is set up · `/kingdom help` — this list" + (admin && !shared ? " · `/kingdom setup` — choose this server and the two teams' roles (admins)" : ""));
  if (!shared) L.push("You see the part of the team(s) you are in. Answers are posted in the channel, for everyone there; only you see this list, the sheet access, `/sanctuary show` without `share:`, and questions like “Delete …?”.");
  return botCut(L.join("\n"), 4000);   // shown as an embed (4,096 characters), because both teams' parts together are longer than a message
}
async function kdRegister(env) {   // the kingdom bot's own command list, at its own Discord application
  if (!env.KINGDOM_BOT_TOKEN || !env.TIMERS) return;
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), cur = await stub.kvGet("kd-cmd");
  if (cur && cur.v === KD_CMD_V && (cur.ok || Date.now() - cur.at < 3600000)) return;
  let app = ""; try { app = atob(String(env.KINGDOM_BOT_TOKEN).split(".")[0].replace(/-/g, "+").replace(/_/g, "/")); } catch (e) {}
  let status = 0, why = "";
  if (/^\d{15,21}$/.test(app)) { try { const r = await fetch("https://discord.com/api/v10/applications/" + app + "/commands", { method: "PUT", headers: { Authorization: "Bot " + env.KINGDOM_BOT_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(KD_COMMANDS) }); status = r.status; if (!r.ok) why = (await r.text()).slice(0, 400); } catch (e) { why = "no answer from Discord"; } }
  else why = "the bot token does not look like a Discord bot token";
  await stub.kvSet("kd-cmd", { v: KD_CMD_V, ok: status >= 200 && status < 300, status, at: Date.now(), ...(why ? { why } : {}) });
}
async function kdRoute(req, env, ctx) {   // 🏛️ POST = what Discord sends for the kingdom bot (signed with ITS key), GET = is it set up (no secret in the answer)
  if (req.method === "GET") {
    let cmd = null; const rd = async () => { try { cmd = env.TIMERS ? await env.TIMERS.get(env.TIMERS.idFromName("all")).kvGet("kd-cmd") : null; } catch (e) {} };
    await rd(); if (env.KINGDOM_BOT_TOKEN && !(cmd && cmd.v === KD_CMD_V)) { try { await kdRegister(env); } catch (e) {} await rd(); }
    let space = false; try { space = !!((await env.TIMERS.get(env.TIMERS.idFromName("all")).kvGet("kd-cfg")) || {}).g; } catch (e) {}
    let sheet = null; try { sheet = (await env.TIMERS.get(env.TIMERS.idFromName("all")).kvGet("kd-sheet")) || null; } catch (e) {}
    return json({ key: !!env.KINGDOM_BOT_PUBLIC_KEY, token: !!env.KINGDOM_BOT_TOKEN, v: KD_CMD_V, commands: cmd || null, space, lookupKey: !!env.KINGDOM_LOOKUP_KEY, sheetUrl: !!env.KINGDOM_SHEET_URL, sheetKey: !!env.KINGDOM_SHEET_KEY, sheet: sheet ? { ok: !!sheet.ok, at: sheet.at, ...(sheet.err ? { err: sheet.err } : {}) } : null });
  }
  if (req.method !== "POST") return json({ error: "forbidden" }, 403);
  const raw = await req.text();
  if (!(await botVerify(req, env, raw, env.KINGDOM_BOT_PUBLIC_KEY))) return new Response("invalid request signature", { status: 401 });
  let it; try { it = JSON.parse(raw); } catch (e) { return json({ error: "bad request" }, 400); }
  if (it.type === 1) return Response.json({ type: 1 });
  const du = (it.member && it.member.user) || it.user || {}, d = it.data || {};
  if (!/^\d{15,21}$/.test(String(du.id || "")) || !env.TIMERS) return botSay("Something is missing on the server side. Nothing was saved.");
  const stub = env.TIMERS.get(env.TIMERS.idFromName("all")), perms = withSeed(await stub.kvGet("perms"));
  try { return await botOpen(it, d, await botKingdom(it, d, env, ctx, stub, perms, du), kdOwn); } catch (e) { return botSay(isLimitErr(e) ? "The server's daily storage allowance is used up (it resets at 00:00 UTC). Nothing was saved." : "Something went wrong on the server. Nothing was changed."); }
}

// ───────────────────────── 👁 OBSERVED PLAYERS (2027-01-01) ─────────────────────────
// Sherry: "我們有的時候會去觀察其他的玩家 … 把這個觀察名單後面那個人到底做了甚麼也記錄進去 這樣下次才會知道他幹了甚麼被我們列入觀察名單" —
// needed per entry: the person, the ID, the profile link ("不一定要填原因 但就是要填人 還有ID 還有…網址"). The link follows from the ID, so nobody types it.
// NOT the 🕵️ Watchlist (that one is about our own new members). kv "obs" = { list: [{ id, name, kid, al, tc, pw, lk, why, on, by, at, notes: [[at, name, text]], src }] }.
// Rights: the 👥 "watch" column (view = read, edit = add / change). Names stay on the Worker; never given to the AI. The profile link is shown only in
// answers the asker alone sees: the data site's name must not show in a channel.
const OBS_DAY = 200;   // look-ups a day for this list
// The profile link does NOT hold the player ID: it holds the data site's own player number ("uid"; Sherry's screenshots 2027-01-01: link …/player/86179624 = ID 344083453).
// So the link is only known after a look-up (stored as e.uid), and a pasted link can be looked up too (id_type=uid → the player ID).
const obsUrl = (e) => (e && e.uid ? "https://mightpulse.com/player/" + encodeURIComponent(e.uid) : "");
const obsLink = (v) => { const m = /\/player\/(\d{5,12})(?:\D|$)/.exec(String(v || "")); return m ? m[1] : ""; };
async function obsGet(env, stub, val, byUid) {   // → { id, uid, name, kid, al, tc, pw } · null = nothing found · undefined = no look-up possible now
  const day = botDay(Date.now()); let use = await stub.kvGet("obs-use"); if (!use || use.day !== day) use = { day, n: 0 };
  if (!env.MIGHTPULSE_API_KEY || use.n >= OBS_DAY) return undefined;
  use.n++; await stub.kvSet("obs-use", use);
  try { const res = await fetch("https://api.mightpulse.com/v1/players/" + encodeURIComponent(val) + "?include=base&max_age=21600&wait=20" + (byUid ? "&id_type=uid" : ""), { headers: { Authorization: "Bearer " + env.MIGHTPULSE_API_KEY } });
    if (res.status === 404) return null; if (res.status !== 200) return undefined;
    const j = await res.json().catch(() => null), p = (j && j.player) || {}, id = String((j && j.governor_id) ?? p.governor_id ?? p.fid ?? (byUid ? "" : val)).replace(/\D/g, "");
    if (!id || !p.nick_name) return null;
    return { id, uid: String((j && j.uid) ?? p.uid ?? (byUid ? val : "") ?? "").replace(/\D/g, "") || null, name: String(p.nick_name).slice(0, 40), kid: p.kid ?? null, al: (p.alliance && p.alliance.abbr) ?? null, tc: p.town_center_level ?? null, pw: p.power ?? null };
  } catch (e) { return undefined; }
}
// ✍️ earlier names (Sherry 2027-01-01: "可以有改名紀錄" — the old channel kept "A = B = C" by hand): e.names = names this player had before, typed by hand or kept
// automatically when a look-up comes back with another name (then a line "renamed A → B" is written too). Searching finds a player by an earlier name as well.
const obsNames = (list, add) => { const out = []; for (const n of (list || []).concat(add || [])) { const v = String(n || "").replace(/\s+/g, " ").trim().slice(0, 40); if (v && !out.some((x) => x.toLowerCase() === v.toLowerCase())) out.push(v); } return out.slice(-12); };
const obsHit = (e, q) => !q || botNorm(e.name).includes(q) || String(e.id).startsWith(q) || (e.names || []).some((n) => botNorm(n).includes(q));
async function obsFill(env, stub, ids) {   // look one entry up and write what came back; → 1 filled, 0 nothing found, -1 = no look-up possible now
  const g = await obsGet(env, stub, ids[0], false); if (g === undefined) return -1; if (!g) return 0;
  const o = (await stub.kvGet("obs")) || {}, list = Array.isArray(o.list) ? o.list : [];
  await stub.kvSet("obs", { list: list.map((e) => { if (e.id !== ids[0]) return e; const ren = e.name && g.name && e.name !== g.name && e.lk;   // a name the look-up itself gave before and that is different now = a rename (a name typed by hand before the first look-up is not)
    return { ...e, name: g.name || e.name, uid: g.uid || e.uid || null, kid: g.kid ?? e.kid, al: g.al ?? e.al, tc: g.tc ?? e.tc, pw: g.pw ?? e.pw, lk: Date.now(),
      ...(e.name && g.name && e.name !== g.name ? { names: obsNames(e.names, [e.name]).filter((n) => n.toLowerCase() !== g.name.toLowerCase()) } : {}), ...(ren ? { notes: (e.notes || []).concat([[Date.now(), "look-up", "renamed " + e.name + " → " + g.name]]).slice(-60) } : {}) }; }) });
  return 1;
}
const obsLine = (e) => (e.on === 0 ? "⚪ " : "👁 ") + "**" + botCut(e.name || "(no name yet)", 40) + "** · " + e.id + (e.kid ? " · #" + e.kid : "") + (e.al ? " [" + e.al + "]" : "") + (e.names && e.names.length ? " (was: " + botCut(e.names.join(", "), 50) + ")" : "") + (e.why ? " — " + botCut(String(e.why).replace(/\s+/g, " "), 90) : "") + (e.notes && e.notes.length ? " 📝" + e.notes.length : "");
function obsCard(e, may, note, open) {   // open: for the channel (no profile link, no buttons)
  const L = [(note ? note + "\n" : "") + "👁 **" + botCut(e.name || "(no name yet)", 40) + "**" + (e.on === 0 ? " · ⚪ no longer watched" : ""),
    ["ID: " + e.id, e.kid ? "Kingdom: #" + e.kid : "", e.al ? "Alliance: [" + e.al + "]" : ""].filter(Boolean).join(" · "),
    e.tc != null || e.pw != null ? [e.tc != null ? "Town Center: " + e.tc : "", e.pw != null ? "Power: " + kdPw(e.pw) : "", e.lk ? "(looked up " + botDay(e.lk) + ")" : ""].filter(Boolean).join(" · ") : "",
    e.names && e.names.length ? "Earlier names: " + e.names.map((n) => botCut(n, 40)).join(" · ") : "",
    open ? "" : obsUrl(e) ? "[Profile](<" + obsUrl(e) + ">)" : "Profile link: after the look-up (🔄)", "Why: " + (e.why ? botCut(e.why, 500) : "not written"), e.src ? "From: " + e.src : "",
    "Added by " + ((e.by && e.by.name) || "?") + " on " + botDay(e.at || Date.now())].filter(Boolean);
  if (e.notes && e.notes.length) { L.push("**📝 What happened since (" + e.notes.length + ")**"); for (const n of e.notes.slice(-6)) L.push("• " + botDay(n[0]) + " **" + n[1] + "**: " + botCut(String(n[2]).replace(/\s+/g, " "), 220)); }
  if (open) return { content: botCut(L.join("\n"), 1990), allowed_mentions: { parse: [] } };
  const b = (label, act, style) => ({ type: 2, style: style || 2, label, custom_id: "ob:" + act + ":" + e.id });
  return { content: botCut(L.join("\n"), 1990), flags: 64, allowed_mentions: { parse: [] }, components: may === "edit" ? [
    { type: 1, components: [b("➕ Add what happened", "nt", 1), b("✏️ Edit", "ed"), b("🔄 Look up again", "rf"), b(e.on === 0 ? "👁 Watch again" : "⚪ Stop watching", "tg")] },
    { type: 1, components: [b("📣 Post in channel", "post"), b("🗑 Remove", "rm", 4)] }] : [{ type: 1, components: [b("🔄", "ref")] }] };
}
// the list in pages (Sherry 2027-01-01: "可以改成分頁"): 12 players a page, ◀ ▶ under it; the list to open a player holds that page's players
function obsPage(list, all, page) {
  const rows = list.filter((e) => all || e.on !== 0).sort((a, b) => b.at - a.at), PER = 12, pages = Math.max(1, Math.ceil(rows.length / PER)), pg = Math.max(0, Math.min(pages - 1, Math.round(+page) || 0)), part = rows.slice(pg * PER, pg * PER + PER);
  const L = ["👁 **Observed players** — " + rows.filter((e) => e.on !== 0).length + " watched" + (all ? " · " + rows.filter((e) => e.on === 0).length + " stopped" : "") + (pages > 1 ? " · page " + (pg + 1) + " of " + pages : "")].concat(part.map((e) => botCut(obsLine(e), 150)));
  const b = (label, to, off) => ({ type: 2, style: 2, label, custom_id: "ob:pg:" + (all ? 1 : 0) + "-" + to, disabled: !!off });
  return { content: botCut(L.join("\n"), 1990), flags: 64, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [{ type: 3, custom_id: "ob:open:0", placeholder: "Open a player…", options: part.map((e) => ({ label: botCut((e.name || "(no name yet)") + " · " + e.id, 100), value: e.id })) }] }]
    .concat(pages > 1 ? [{ type: 1, components: [b("◀ Previous", pg - 1, pg === 0), b("Next ▶", pg + 1, pg >= pages - 1)] }] : []) };
}
// 🕵️ the same list on the officer page (Sherry 2027-01-01: "網站也加一下"): 🕵️ Watchlist → 👁 Observed players. Same data (kv obs), same right (👥 watch).
async function obsRoute(env, stub, user, body, token, perms) {
  const u = perms.users && perms.users[user.id], may = roleOf(perms, user.id) === "admin" ? "edit" : (u && u.perms && u.perms.watch) || "none";
  if (may !== "edit" && may !== "view") return json({ error: "no_access", token }, 403);
  const load = async () => { const x = (await stub.kvGet("obs")) || {}; return Array.isArray(x.list) ? x.list : []; }, out = async (extra) => json({ ok: true, token, edit: may === "edit", list: (await load()).map((e) => ({ ...e, url: obsUrl(e) })), ...(extra || {}) });
  const op = String(body.op || "list"), id = String(body.id || "").replace(/\D/g, ""), str = (v, n) => String(v == null ? "" : v).replace(/\r/g, "").trim().slice(0, n);
  if (op === "list") return out();
  if (may !== "edit") return json({ error: "view_only", token }, 403);
  let nm = ""; try { nm = (await stub.nameOf(user.id)) || ""; } catch (e) {} const who = String(nm || user.name || "?").slice(0, 40), now = Date.now();
  try {
    if (op === "add") { const uid = obsLink(body.player); let pid = uid ? "" : String(body.player || "").replace(/\D/g, ""), g = null;
      if (uid) { g = await obsGet(env, stub, uid, true); if (!g) return json({ error: g === null ? "not_found" : "no_lookup", token }, 400); pid = g.id; }
      if (!/^\d{5,12}$/.test(pid)) return json({ error: "bad_id", token }, 400);
      const list = await load(); if (list.some((e) => e.id === pid)) return out({ dup: pid }); if (list.length >= 300) return json({ error: "full", token }, 400);
      const e = { id: pid, name: str(body.name, 40).replace(/\s+/g, " "), kid: null, al: null, tc: null, pw: null, ...(g ? { ...g, name: g.name || str(body.name, 40), lk: now } : {}), why: str(body.why, 500), on: 1, by: { id: String(user.id), name: who }, at: now, notes: [] };
      await stub.kvSet("obs", { list: list.concat([e]) }); let found = g ? 1 : 0; if (!g) found = await obsFill(env, stub, [pid]);
      return out({ added: pid, found }); }
    const list = await load(), e = list.find((x) => x.id === id); if (!e) return json({ error: "gone", token }, 404);
    const put = async (fn) => { await stub.kvSet("obs", { list: list.map((x) => (x.id === id ? fn(x) : x)) }); return out(); };
    if (op === "note") { const text = str(body.text, 500); if (!text) return json({ error: "empty", token }, 400); return put((x) => ({ ...x, notes: (x.notes || []).concat([[now, who, text]]).slice(-60) })); }
    if (op === "edit") return put((x) => ({ ...x, name: str(body.name, 40).replace(/\s+/g, " ") || x.name, names: obsNames([], Array.isArray(body.names) ? body.names : String(body.names || "").split(/\n/)).filter((n) => n.toLowerCase() !== (str(body.name, 40) || x.name || "").toLowerCase()), why: str(body.why, 500) }));
    if (op === "toggle") { const on = e.on === 0 ? 1 : 0; return put((x) => ({ ...x, on, notes: (x.notes || []).concat([[now, who, on ? "watched again" : "stopped watching"]]).slice(-60) })); }
    if (op === "refresh") { const c = await obsFill(env, stub, [id]); return out({ found: c }); }
    if (op === "del") { await stub.kvSet("obs", { list: list.filter((x) => x.id !== id) }); return out(); }
  } catch (err) { return json({ error: isLimitErr(err) ? "db_limit" : "db", token }, 503); }
  return json({ error: "bad request", token }, 400);
}
async function botWatch(it, d, env, ctx, stub, perms, du) {
  const u = perms.users && perms.users[du.id], may = roleOf(perms, du.id) === "admin" ? "edit" : (u && u.perms && u.perms.watch) || "none", cid = String(d.custom_id || "");
  const sub = (d.options || [])[0] || {}, o = Object.fromEntries((sub.options || []).map((x) => [x.name, x.value]));
  const load = async () => { const x = (await stub.kvGet("obs")) || {}; return Array.isArray(x.list) ? x.list : []; };
  if (it.type === 4) { if (may !== "edit" && may !== "view") return Response.json({ type: 8, data: { choices: [] } });
    const f = (sub.options || []).find((x) => x.focused) || {}, q = botNorm(f.value || ""), list = await load();
    return Response.json({ type: 8, data: { choices: list.filter((e) => obsHit(e, q)).slice(0, 25).map((e) => ({ name: botCut((e.on === 0 ? "⚪ " : "") + (e.name || "(no name yet)") + (e.names && e.names.length ? " (was " + e.names[e.names.length - 1] + ")" : "") + " · " + e.id, 100), value: e.id })) } }); }
  if (may !== "edit" && may !== "view") return botSay("This needs access to 🕵️ Watchlist on the 👥 officer table. Nothing was shown.");
  const noEdit = () => botSay("You can read the observed players but not change them (👥 table: 🕵️ Watchlist needs ✏️ Edit). Nothing was changed.");
  let nm = ""; try { nm = (await stub.nameOf(du.id)) || ""; } catch (e) {}
  const who = botCut(nm || (it.member && it.member.nick) || du.global_name || du.username || "?", 40);
  const later = (id) => ctx && ctx.waitUntil((async () => { const c = await obsFill(env, stub, [id]); const e = (await load()).find((x) => x.id === id);
    if (e) await kdEdit(it, obsCard(e, may, c > 0 ? "✓ Looked up." : c < 0 ? "⚠️ The look-up is not possible right now (try 🔄 later)." : "⚠️ Nothing was found for this ID.")); })());
  const add = async (id, name, why, src) => { const list = await load(), dup = list.find((e) => e.id === id);
    if (dup) return Response.json({ type: 4, data: obsCard(dup, may, "⚠️ Already on the list. Nothing was added: use ➕ Add what happened.") });
    if (list.length >= 300) return botSay("The list is full (300). Nothing was saved.");
    const e = { id, name: String(name || "").replace(/\s+/g, " ").trim().slice(0, 40), kid: null, al: null, tc: null, pw: null, why: String(why || "").trim().slice(0, 500), on: 1, by: { id: String(du.id), name: who }, at: Date.now(), notes: [], ...(src ? { src } : {}) };
    await stub.kvSet("obs", { list: list.concat([e]) }); later(id);
    return Response.json({ type: 4, data: obsCard(e, may, "✓ Added. ⏳ Looking the player up…") }); };
  const byLink = (uid, name, why, src) => ctx && ctx.waitUntil((async () => {   // added from a profile link: find the player ID behind it, then save
    const g = await obsGet(env, stub, uid, true);
    if (!g) return kdEdit(it, { content: (g === null ? "⚠️ Nothing was found behind that profile link." : "⚠️ The look-up is not possible right now.") + " Nothing was saved. You can add the player with the player ID instead." });
    const list = await load(), dup = list.find((e) => e.id === g.id); if (dup) return kdEdit(it, obsCard(dup, may, "⚠️ Already on the list. Nothing was added: use ➕ Add what happened."));
    if (list.length >= 300) return kdEdit(it, { content: "The list is full (300). Nothing was saved." });
    const e = { ...g, name: g.name || String(name || "").slice(0, 40), lk: Date.now(), why: String(why || "").trim().slice(0, 500), on: 1, by: { id: String(du.id), name: who }, at: Date.now(), notes: [], ...(src ? { src } : {}) };
    await stub.kvSet("obs", { list: list.concat([e]) }); return kdEdit(it, obsCard(e, may, "✓ Added."));
  })());
  if (it.type === 2 && d.type === 3) {   // right-click a message → Apps → Add to the watchlist
    if (may !== "edit") return noEdit();
    const m = (d.resolved && d.resolved.messages && d.resolved.messages[d.target_id]) || {}, link = it.guild_id && m.channel_id && m.id ? "https://discord.com/channels/" + it.guild_id + "/" + m.channel_id + "/" + m.id : "", lk = /https?:\/\/\S*\/player\/\d{5,12}/.exec(String(m.content || "")), found = lk ? [0, lk[0]] : /\bID\s*:?\s*(\d{6,12})\b/i.exec(String(m.content || "")) || /(?:^|\D)(\d{8,12})(?:\D|$)/.exec(String(m.content || ""));
    return botModal("obn:" + (m.channel_id || "0") + ":" + (m.id || "0"), "Watch a player", [botInput("id", "Player ID, or the profile link", { max: 120, value: found ? found[1] : "" }), botInput("name", "Name (filled in by the look-up if left empty)", { required: false, max: 40 }), botInput("why", "What did this player do? (may stay empty)", { required: false, long: true, max: 500, value: botCut(String(m.content || ""), 480) })]);
  }
  if (it.type === 2) {
    if (sub.name === "show") { const list = await load(), rows = list.filter((e) => o.all || e.on !== 0);
      if (!rows.length) return botSay(list.length ? "Nobody is being watched right now (`all: True` shows the ones that were stopped)." : "Nobody is on the list yet. `/watch add` puts a player on it.");
      return Response.json({ type: 4, data: obsPage(list, !!o.all, 0) }); }
    if (sub.name === "open") { const q = String(o.player || "").trim(), list = await load(), e = list.find((x) => x.id === q) || list.find((x) => botNorm(x.name) === botNorm(q)) || list.find((x) => q && obsHit(x, botNorm(q)));
      return e ? Response.json({ type: 4, data: obsCard(e, may) }) : botSay("Nobody on the list matches “" + botCut(q, 60) + "”."); }
    if (sub.name === "remove") { if (may !== "edit") return noEdit(); const q = String(o.player || "").trim(), list = await load(), e = list.find((x) => x.id === q) || list.find((x) => botNorm(x.name) === botNorm(q)) || list.find((x) => q && obsHit(x, botNorm(q)));
      if (!e) return botSay("Nobody on the list matches “" + botCut(q, 60) + "”. Nothing was removed.");
      return botSay("Remove **" + botCut(e.name || e.id, 40) + "** and everything written about them? This cannot be undone. (⚪ Stop watching, on the player's card, keeps the record.)", { components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, remove", custom_id: "ob:rmy:" + e.id }, { type: 2, style: 2, label: "Keep", custom_id: "ob:nope:" + e.id }] }] }); }
    if (sub.name === "add") { if (may !== "edit") return noEdit(); const uid = obsLink(o.player), id = uid ? "" : String(o.player || "").replace(/\D/g, "");
      if (uid) { byLink(uid, o.name, o.why, ""); return Response.json({ type: 5, data: { flags: 64 } }); }   // a profile link: its number is not the player ID, so look it up first, then answer
      if (!/^\d{5,12}$/.test(id)) return botSay("Give the player ID (5 to 12 digits) or the player's profile link. Nothing was saved.");
      return add(id, o.name, o.why, ""); }
  }
  if (it.type === 3) {
    const [, act, a] = cid.split(":"), id = act === "open" ? String((d.values || [])[0] || "") : String(a || ""), list = await load(), e = list.find((x) => x.id === id);
    if (act === "pg") { const m = /^([01])-(-?\d+)$/.exec(String(a || "")); return Response.json({ type: 7, data: obsPage(list, !!(m && m[1] === "1"), m ? +m[2] : 0) }); }
    if (!e) return botSay("That player is not on the list (any more).");
    if (act === "open") return Response.json({ type: 4, data: obsCard(e, may) });
    if (act === "ref" || act === "keep") return Response.json({ type: 7, data: obsCard(e, may) });
    if (act === "nope") return Response.json({ type: 7, data: { content: "Nothing was removed.", flags: 64, components: [] } });
    if (may !== "edit") return noEdit();
    const save = async (fn) => { const next = list.map((x) => (x.id === id ? fn(x) : x)); await stub.kvSet("obs", { list: next }); return next.find((x) => x.id === id); };
    if (act === "nt") return botModal("obt:" + id, botCut("What happened: " + (e.name || id), 45), [botInput("text", "What did this player do?", { long: true, max: 500 })]);
    if (act === "ed") return botModal("obe:" + id, botCut("Edit: " + (e.name || id), 45), [botInput("name", "Name", { required: false, max: 40, value: e.name }), botInput("names", "Earlier names (one per line)", { required: false, long: true, max: 400, value: (e.names || []).join("\n") }), botInput("why", "Why is this player watched?", { required: false, long: true, max: 500, value: e.why })]);
    if (act === "rf") { later(id); return Response.json({ type: 7, data: obsCard(e, may, "⏳ Looking the player up…") }); }
    if (act === "tg") { const on = e.on === 0 ? 1 : 0; return Response.json({ type: 7, data: obsCard(await save((x) => ({ ...x, on, notes: (x.notes || []).concat([[Date.now(), who, on ? "watched again" : "stopped watching"]]).slice(-60) })), may) }); }
    if (act === "post") return Response.json({ type: 4, data: obsCard(e, may, "", true) });
    if (act === "rm") return Response.json({ type: 7, data: { content: "Remove **" + botCut(e.name || e.id, 40) + "** and everything written about them? This cannot be undone. (⚪ Stop watching keeps the record.)", flags: 64, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [{ type: 2, style: 4, label: "Yes, remove", custom_id: "ob:rmy:" + id }, { type: 2, style: 2, label: "Keep", custom_id: "ob:keep:" + id }] }] } });
    if (act === "rmy") { await stub.kvSet("obs", { list: list.filter((x) => x.id !== id) }); return Response.json({ type: 7, data: { content: "✓ Removed from the observed players.", flags: 64, components: [] } }); }
    return botSay("Unknown button.");
  }
  if (it.type === 5) {
    if (may !== "edit") return noEdit();
    const f = {}; for (const row of d.components || []) for (const c of row.components || (row.component ? [row.component] : [])) f[c.custom_id] = String(c.value == null ? "" : c.value).trim();
    const [kind, a, b] = cid.split(":");
    if (kind === "obn") { const uid = obsLink(f.id), id = uid ? "" : f.id.replace(/\D/g, ""), src = /^\d{15,21}$/.test(a) && /^\d{15,21}$/.test(b) && it.guild_id ? "https://discord.com/channels/" + it.guild_id + "/" + a + "/" + b : "";
      if (uid) { byLink(uid, f.name, f.why, src); return Response.json({ type: 5, data: { flags: 64 } }); }
      if (!/^\d{5,12}$/.test(id)) return botSay("Give the player ID (5 to 12 digits) or the player's profile link. Nothing was saved.\nYour text:\n" + botCut(f.why, 1200));
      return add(id, f.name, f.why, /^\d{15,21}$/.test(a) && /^\d{15,21}$/.test(b) && it.guild_id ? "https://discord.com/channels/" + it.guild_id + "/" + a + "/" + b : ""); }
    const list = await load(), e = list.find((x) => x.id === a); if (!e) return botSay("That player is not on the list (any more)." + (f.text ? "\nYour text:\n" + botCut(f.text, 1200) : ""));
    const put = async (fn) => { const next = list.map((x) => (x.id === a ? fn(x) : x)); await stub.kvSet("obs", { list: next }); return Response.json({ type: it.message ? 7 : 4, data: obsCard(next.find((x) => x.id === a), may, "✓ Saved.") }); };
    if (kind === "obt") return f.text ? put((x) => ({ ...x, notes: (x.notes || []).concat([[Date.now(), who, f.text.slice(0, 500)]]).slice(-60) })) : botSay("The text was empty. Nothing was saved.");
    if (kind === "obe") return put((x) => { const name = f.name.replace(/\s+/g, " ").slice(0, 40) || x.name; return { ...x, name, names: obsNames(String(f.names || "").split(/\r?\n|,|=/)).filter((n) => n.toLowerCase() !== String(name).toLowerCase()), why: f.why.slice(0, 500) }; });
  }
  return botSay("Unknown command.");
}

async function kvkRoute(stub, user, body, token, perms, env) {
  const admin = roleOf(perms, user.id) === "admin", u = perms && perms.users && perms.users[user.id];
  const lvl = admin ? "edit" : (u && u.perms && (u.perms.kvk || u.perms.events)) || "none";   // 👥 its own column since 2026-12-27; no setting yet = the same as their 📅 Events
  if (lvl === "none") return json({ error: "no_access", token }, 403);
  const op = String(body.op || "list"), list = (await stub.kvGet("kvk-list")) || [], cfg = (await stub.kvGet("kvk-cfg")) || {};
  const out = (l) => l.map(({ k, ...r }) => r);
  const pid = String(body.pid || "").replace(/\D/g, "");
  if (op === "list") return json({ ok: true, token, list: out(list), cfg: { ...cfg, live: kvkOpen(cfg) } });
  if (op === "img") { const i = Math.round(+body.i); if (!pid || !(i >= 0 && i < 7)) return json({ error: "bad request", token }, 400); return json({ ok: true, token, img: (await stub.kvGet("kvk-img:" + pid + ":" + i)) || "" }); }
  if (lvl !== "edit") return json({ error: "view_only", token }, 403);
  if (op === "cfg") { const c = { open: !!body.open, until: Math.max(0, Math.round(+body.until) || 0), days: String(body.days || "").replace(/[<>]/g, "").slice(0, 40), by: user.name, at: Date.now() }; await stub.kvSet("kvk-cfg", c); return json({ ok: true, token, cfg: { ...c, live: kvkOpen(c) } }); }
  if (op === "tc") {   // 🏰 each player's Town Center level, looked up by their ID (Sherry 2026-12-25: Truegold only counts for the Day 1 order when the Town Center is 30 or more — below that it cannot be used yet). One list call for up to 40 players; kept 6 hours.
    if (!env || !env.MIGHTPULSE_API_KEY) return json({ error: "no_key", token }, 503);
    const now = Date.now(), due = (e) => (body.force ? now - (e.tcAt || 0) > 600000 : e.tc == null ? now - (e.tcAt || 0) > 120000 : now - (e.tcAt || 0) > 6 * 3600000);
    // what the site already has (our two rosters, today's player-tracking file — read and sent by the officer's page) is used first; only the rest is asked from MightPulse
    const known = new Map(Object.entries(body.known && typeof body.known === "object" ? body.known : {}).slice(0, 600).map(([k, v]) => [String(k).replace(/\D/g, ""), Math.round(+v)]).filter(([k, v]) => k && v >= 1 && v <= 99));
    let base = list;
    if (known.size && list.some((e) => known.has(e.pid) && due(e))) { base = list.map((e) => (known.has(e.pid) && due(e) ? { ...e, tc: known.get(e.pid), tcAt: now } : e)); await stub.kvSet("kvk-list", base); }
    const ids = base.filter((e) => /^\d{5,12}$/.test(e.pid) && due(e)).slice(0, 40).map((e) => e.pid);
    if (!ids.length) return json({ ok: true, token, left: 0, list: out(base) });
    const got = new Map();
    try { const res = await fetch("https://api.mightpulse.com/v1/players?ids=" + ids.join(",") + "&include=base&max_age=21600&wait=20"   /* wait: a player MightPulse has never seen is looked up in the game during this call */, { headers: { Authorization: "Bearer " + env.MIGHTPULSE_API_KEY } });
      if (res.status === 429) return json({ error: "busy", token }, 429);
      const j = await res.json().catch(() => null);
      for (const x of (j && j.players) || []) { const lv = x && x.player && x.player.town_center_level; if (x && x.governor_id != null && lv != null) got.set(String(x.governor_id), Math.round(+lv) || 0); }
    } catch (e) { return json({ error: "lookup_failed", token }, 502); }
    const cur = (await stub.kvGet("kvk-list")) || [], set = new Set(ids);
    const next = cur.map((e) => (set.has(e.pid) ? { ...e, tc: got.has(e.pid) ? got.get(e.pid) : e.tc ?? null, tcAt: now } : e));
    await stub.kvSet("kvk-list", next);
    return json({ ok: true, token, left: next.filter((e) => /^\d{5,12}$/.test(e.pid) && e.tc == null && !set.has(e.pid)).length, list: out(next) });
  }
  if (op === "vals") {   // numbers read from the screenshots (by an officer, or a list Claude made): days of General / Construction / Research / Training Speedup, Truegold
    const m = new Map((Array.isArray(body.items) ? body.items : []).slice(0, 500).map((x) => [String((x && x.pid) || "").replace(/\D/g, ""), (x && x.v) || null]));
    let n = 0;
    const next = list.map((e) => { if (!m.has(e.pid)) return e; n++; const v = m.get(e.pid);
      return { ...e, v: v ? { gt: kvkNum(v.gt, 9999), c: kvkNum(v.c, 9999), r: kvkNum(v.r, 9999), t: kvkNum(v.t, 9999), tg: kvkNum(v.tg, 1e8), ...Object.fromEntries(KVK_XK.map((k) => [k, kvkNum(v[k], k === "l" ? 9999 : 1e8)]).filter(([, n2]) => n2 > 0)), by: user.name, at: Date.now() } : null }; });
    await stub.kvSet("kvk-list", next); return json({ ok: true, token, n, list: out(next) });
  }
  if (op === "edit") {   // an officer corrects the form part (Day 1 building, General Speedup per day, online times)
    const it = body.item || {}; let hit = false;
    const next = list.map((e) => { if (e.pid !== pid) return e; hit = true;
      return { ...e, b1: it.b1 ? 1 : 0, g: [kvkNum(it.g && it.g[0], 999), kvkNum(it.g && it.g[1], 999), kvkNum(it.g && it.g[2], 999)], h: { 1: kvkSlots(it.h && it.h[1]), 2: kvkSlots(it.h && it.h[2]), 4: kvkSlots(it.h && it.h[4]) }, ed: user.name }; });
    if (!hit) return json({ error: "gone", token }, 404);
    await stub.kvSet("kvk-list", next); return json({ ok: true, token, list: out(next) });
  }
  if (op === "del") { await stub.kvDelPrefix("kvk-img:" + pid + ":"); const next = list.filter((e) => e.pid !== pid); await stub.kvSet("kvk-list", next); return json({ ok: true, token, list: out(next) }); }
  if (op === "clear") { if (!admin) return json({ error: "admin_only", token }, 403); await stub.kvDelPrefix("kvk-img:"); await stub.kvSet("kvk-list", []); return json({ ok: true, token, list: [] }); }
  return json({ error: "bad op", token }, 400);
}
const KVK_PAGE = String.raw`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>KvK Position Sign-up</title>
<style>
:root{--bg:#f6f1e7;--card:#fffdf8;--ink:#2b2520;--mute:#7a6f64;--line:#e2d8c8;--acc:#9a5b1f;--accbg:#f3e3cf;--on:#2f7d4f;--onbg:#dcefe2;--err:#a3321f}
@media (prefers-color-scheme:dark){:root{--bg:#1b1916;--card:#25221e;--ink:#eee7dc;--mute:#a59a8d;--line:#3b362f;--acc:#e0a463;--accbg:#3a2d1f;--on:#7fcf9c;--onbg:#1f3a29;--err:#f0907b;color-scheme:dark}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:16px max(14px,env(safe-area-inset-right)) 48px max(14px,env(safe-area-inset-left))}
main{max-width:640px;margin:0 auto}
h1{font-size:24px;margin:6px 0 4px}h2{font-size:17px;margin:0 0 6px}
.sub{color:var(--mute);margin:0 0 14px}
section{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;margin-bottom:12px}
label{display:block;margin:8px 0 4px;font-weight:600}
input,select,textarea{font:inherit;font-size:16px;width:100%;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)}
textarea{min-height:60px}
.row{display:flex;gap:10px;flex-wrap:wrap}.row>*{flex:1 1 140px}.row .u{flex:0 0 auto;align-self:center;color:var(--mute)}.row input{flex:1 1 70px}
.note{color:var(--mute);font-size:13px}
.yn{display:flex;gap:8px}.yn button{flex:1}
button{font:inherit;min-height:40px;padding:6px 12px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
button[aria-pressed=true]{background:var(--accbg);border-color:var(--acc);color:var(--acc);font-weight:700}
button.pri{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:700;width:100%;min-height:48px;font-size:17px}
button:disabled{opacity:.5}
.shot{border:1px dashed var(--line);border-radius:10px;padding:10px;margin-top:8px}
.shot b{display:block}.shot img{max-width:100%;max-height:160px;margin-top:6px;border-radius:6px}
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-top:6px}
.grid button{min-height:40px;padding:2px;font-size:12px;font-variant-numeric:tabular-nums;line-height:1.2}.grid button small{display:block;font-size:10px;opacity:.7;font-weight:400}
.grid button.on{background:var(--onbg);border-color:var(--on);color:var(--on);font-weight:700}
.tools{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}.tools button{min-height:32px;font-size:13px;flex:0 0 auto}
.err{color:var(--err);font-weight:600}
.ok{color:var(--on);font-weight:700;font-size:17px}
[hidden]{display:none!important}
</style></head><body><main>
<div style="display:flex;justify-content:flex-end"><select id="lang" aria-label="Language" style="width:auto;min-width:150px"><option value="en">English</option><option value="zh">繁體中文</option><option value="ko">한국어</option><option value="de">Deutsch</option><option value="fr">Français</option><option value="pt">Português</option><option value="tr">Türkçe</option><option value="id">Bahasa Indonesia</option><option value="ru">Русский</option><option value="th">ไทย</option><option value="ar">العربية</option><option value="es">Español</option></select></div>
<h1 data-t="title"></h1>
<p class="sub" data-t="sub"></p>
<div id="state" class="note" data-t="loading"></div>
<form id="f" hidden>
<section>
<h2 data-t="you"></h2>
<label for="name" data-t="name"></label><input id="name" maxlength="30" required autocomplete="off">
<label for="pid" data-t="pid"></label><input id="pid" inputmode="numeric" maxlength="12" required autocomplete="off">
<label for="ally" data-t="ally"></label>
<select id="ally"><option value="" data-t="choose"></option><option>NXS</option><option>nxs</option><option>RED</option><option>NRD</option><option>ESA</option><option value="Other" data-t="other"></option></select>
<input id="ally2" maxlength="12" data-tp="tag" hidden style="margin-top:6px">
</section>
<section>
<h2 data-t="shots"></h2>
<p class="note" data-t="upd"></p>
<div class="shot"><b data-t="s1"></b><span class="note" data-t="s1n"></span><input type="file" accept="image/*" data-i="0"><img hidden alt=""></div>
<div class="shot"><b data-t="s2"></b><span class="note" data-t="s2n"></span><input type="file" accept="image/*" data-i="1"><img hidden alt=""></div>
<div class="shot"><b data-t="more"></b><span class="note" data-t="moren"></span><input type="file" accept="image/*" multiple id="more"><div id="moreList" class="note"></div></div>
</section>
<section>
<p class="note" style="margin:0 0 6px" data-t="utcNote"></p><label data-t="showIn"></label><div class="yn" style="margin:0 0 12px" id="modeSw"><button type="button" data-mode="utc" aria-pressed="true" data-t="mUtc"></button><button type="button" data-mode="local" data-t="mLoc"></button></div>
<p class="note" style="margin:0 0 10px" data-t="genNote"></p>
<h2 data-t="d1h"></h2>
<label data-t="b1q"></label>
<div class="yn" data-yn="b1"><button type="button" data-v="1" data-t="yes"></button><button type="button" data-v="0" data-t="no"></button></div>
<label for="g1" data-t="g" data-d="1"></label><div class="row"><input id="g1" inputmode="numeric" placeholder="0"><span class="u" data-t="days"></span><input id="g1h" inputmode="numeric" placeholder="0"><span class="u" data-t="hours"></span></div>
<label data-t="when" data-d="1"></label><div data-day="1"></div>
</section>
<section>
<h2 data-t="d2h"></h2>
<label for="g2" data-t="g" data-d="2"></label><div class="row"><input id="g2" inputmode="numeric" placeholder="0"><span class="u" data-t="days"></span><input id="g2h" inputmode="numeric" placeholder="0"><span class="u" data-t="hours"></span></div>
<label data-t="when" data-d="2"></label><div data-day="2"></div>
</section>
<section>
<h2 data-t="d4h"></h2>
<label for="g4" data-t="g" data-d="4"></label><div class="row"><input id="g4" inputmode="numeric" placeholder="0"><span class="u" data-t="days"></span><input id="g4h" inputmode="numeric" placeholder="0"><span class="u" data-t="hours"></span></div>
<label data-t="when" data-d="4"></label><div data-day="4"></div>
</section>
<section>
<label for="note" data-t="noteL"></label><textarea id="note" maxlength="200"></textarea>
</section>
<p id="msg" class="err" hidden></p>
<button class="pri" id="go" type="submit" data-t="send"></button>
</form>
<section id="done" hidden><p class="ok" data-t="done1"></p><p class="note" data-t="done2"></p></section>
<script>
(function(){
var $=function(i){return document.getElementById(i)};
/* 12 languages (the same as the game's): picked from the phone's language, changed with the list at the top, remembered on the device */
var L={"en":{"title":"KvK Position Sign-up","sub":"Chief Minister (Day 1 and Day 2) and Noble Advisor (Day 4), 30 minutes each. Slots go first to those who saved the most for that day. Send this form again with the same Player ID to change your answers.","loading":"Loading…","you":"You","name":"In-game name","pid":"Player ID","ally":"Alliance","choose":"Choose…","other":"Other","tag":"Alliance tag","shots":"Screenshots","s1":"1. Speedups (required)","s1n":"Best: Backpack → the chart button at the top right → Speedups tab (it shows the totals). Or the Backpack's Speedups tab itself; if you have to scroll, add the other pages under \"More\".","s2":"2. Truegold (required)","s2n":"Backpack → Resources tab → tap Truegold so its name shows.","more":"More (optional, up to 5)","utcNote":"All times here are <b>UTC (game time)</b>. Each day is one game day: 00:00 to 24:00 UTC.","showIn":"Show the big numbers in","mUtc":"UTC (game time)","mLoc":"My local time","genNote":"General Speedups: the first line of the totals screen in screenshot 1 (it shows days, hours and minutes). Write how much of it you plan to use on each day; the three days together can't be more than you have. Construction, Research and Training Speedups are read from your screenshot, you don't need to write them.","d1h":"Day 1 · Construction (Chief Minister)","d2h":"Day 2 · Research (Chief Minister)","d4h":"Day 4 · Training (Noble Advisor)","b1q":"Do you have a building to upgrade on Day 1?","yes":"Yes","no":"No","g":"General Speedups you will use on Day {d}","days":"days","hours":"hours","when":"When are you online on Day {d}?","gUtc":"Big number = <b>UTC</b> (game time)","gUtcLoc":". Small grey number = your local time ({tz})","gLoc":"Big number = <b>your local time</b> ({tz}), in the order of the game day. Small grey number = <b>UTC</b> (game time)","gDay":". \"+1d\" / \"-1d\" = the next / previous day on your own clock","gTap":". Tap every half-hour you can be online.","all":"All day","clear":"Clear","same":"Same as Day 1","noteL":"Anything else (optional)","send":"Send","done1":"Received. Thank you.","done2":"To change anything, open this page again and send it with the same Player ID.","picked":"{n} picture(s) chosen","first5":" (only the first 5 are sent)","eName":"Please enter your in-game name.","ePid":"Please enter your Player ID (numbers only).","eAlly":"Please choose your alliance.","eShots":"Please add both required screenshots.","eRead":"A screenshot could not be read. Please choose it again. If it is stored in the cloud, save it to your phone first.","eB1":"Day 1: please answer whether you have a building to upgrade.","eTimes":"Please tap the times you are online on at least one day.","sending":"Sending…","sendingPic":"Sending picture {i} of {n}…","closed":"Sign-up is closed.","slow":"Too many tries. Please wait a while and send again.","big":"A picture is too big. Please try another screenshot.","wrong":"Something went wrong ({m}). Please send again.","unavail":"This page is not available right now.","prep":"KvK preparation: {d}.","by":"Send by {t} UTC.","moren":"Other items that give KvK points, on the backpack's Other tab.","upd":"Already signed up and only changing your answers or times? Leave the screenshots empty: the ones you sent are kept."},"zh":{"title":"KvK 職位報名","sub":"總理大臣（第 1 天、第 2 天）和參謀長（第 4 天），每個時段 30 分鐘。當天存最多資源的人先排。要修改的話，用同一個玩家 ID 再送一次這張表單。","loading":"載入中…","you":"你的資料","name":"遊戲內名字","pid":"玩家 ID","ally":"聯盟","choose":"請選擇…","other":"其他","tag":"聯盟簡稱","shots":"截圖","s1":"1. 加速（必填）","s1n":"最好的方式：背包 → 右上角的圖表按鈕 → 加速分頁（會顯示總時間）。也可以直接截背包的加速分頁；如果要往下捲，把其他頁放在「更多」。","s2":"2. 黃金（必填）","s2n":"背包 → 資源分頁 → 點一下黃金，讓名稱顯示出來。","more":"更多（選填，最多 5 張）","utcNote":"這裡所有時間都是 <b>UTC（遊戲時間）</b>。每一天是遊戲的一天：UTC 00:00 到 24:00。","showIn":"大字顯示","mUtc":"UTC（遊戲時間）","mLoc":"我的當地時間","genNote":"通用加速：截圖 1 統計畫面的第一行（有天、小時、分鐘）。請寫你打算每一天各用多少；三天加起來不能超過你有的。建造、研究、訓練加速會從截圖讀，不用填。","d1h":"第 1 天 · 建造（總理大臣）","d2h":"第 2 天 · 研究（總理大臣）","d4h":"第 4 天 · 訓練（參謀長）","b1q":"第 1 天你有建築要升級嗎？","yes":"有","no":"沒有","g":"第 {d} 天要用的通用加速","days":"天","hours":"小時","when":"第 {d} 天你什麼時候在線上？","gUtc":"大字 = <b>UTC</b>（遊戲時間）","gUtcLoc":"。灰色小字 = 你的當地時間（{tz}）","gLoc":"大字 = <b>你的當地時間</b>（{tz}），依遊戲一天的順序排列。灰色小字 = <b>UTC</b>（遊戲時間）","gDay":"。「+1d」／「-1d」= 你自己時鐘的隔天／前一天","gTap":"。點選所有你能上線的半小時。","all":"整天","clear":"清除","same":"跟第 1 天一樣","noteL":"其他想說的（選填）","send":"送出","done1":"已收到，謝謝。","done2":"要修改的話，重新打開這個頁面，用同一個玩家 ID 再送一次。","picked":"已選 {n} 張圖片","first5":"（只會送出前 5 張）","eName":"請輸入遊戲內名字。","ePid":"請輸入玩家 ID（只能是數字）。","eAlly":"請選擇聯盟。","eShots":"請加上兩張必填的截圖。","eRead":"有一張截圖讀不到，請重新選一次。如果圖片存在雲端，請先下載到手機。","eB1":"第 1 天：請回答有沒有建築要升級。","eTimes":"請至少在一天點選你在線上的時間。","sending":"送出中…","sendingPic":"正在送出第 {i} 張圖片，共 {n} 張…","closed":"報名已截止。","slow":"嘗試次數太多，請過一陣子再送。","big":"有一張圖片太大，請換一張截圖。","wrong":"發生錯誤（{m}），請再送一次。","unavail":"這個頁面目前無法使用。","prep":"KvK 準備階段：{d}。","by":"請在 {t} UTC 前送出。","moren":"其他跟 KvK 積分有關的物品，在背包的「其他」分頁。","upd":"已經報名過，只想改答案或時段？截圖留空就好：之前送的截圖會保留。"},"ko":{"title":"KvK 직책 신청","sub":"총리대신(1일차, 2일차)과 참모장(4일차), 한 번에 30분입니다. 그날 쓸 자원을 가장 많이 모은 사람부터 배정됩니다. 답을 바꾸려면 같은 플레이어 ID로 이 양식을 다시 보내세요.","loading":"불러오는 중…","you":"내 정보","name":"게임 내 이름","pid":"플레이어 ID","ally":"연맹","choose":"선택…","other":"기타","tag":"연맹 태그","shots":"스크린샷","s1":"1. 가속 (필수)","s1n":"가장 좋은 방법: 가방 → 오른쪽 위 차트 버튼 → 가속 탭(합계가 보입니다). 가방의 가속 탭 자체도 됩니다. 스크롤해야 하면 나머지 화면은 \"추가\"에 올려 주세요.","s2":"2. 순금 (필수)","s2n":"가방 → 자원 탭 → 순금을 눌러 이름이 보이게 해 주세요.","more":"추가 (선택, 최대 5장)","utcNote":"여기의 모든 시간은 <b>UTC(게임 시간)</b>입니다. 하루는 게임의 하루: UTC 00:00 ~ 24:00.","showIn":"큰 숫자 표시","mUtc":"UTC (게임 시간)","mLoc":"내 현지 시간","genNote":"공용 가속: 스크린샷 1의 합계 화면 첫 줄(일, 시간, 분). 각 날에 얼마나 쓸지 적어 주세요. 세 날의 합이 가진 것보다 많을 수 없습니다. 건설, 연구, 훈련 가속은 스크린샷에서 읽으니 적지 않아도 됩니다.","d1h":"1일차 · 건설 (총리대신)","d2h":"2일차 · 연구 (총리대신)","d4h":"4일차 · 훈련 (참모장)","b1q":"1일차에 업그레이드할 건물이 있나요?","yes":"예","no":"아니요","g":"{d}일차에 쓸 공용 가속","days":"일","hours":"시간","when":"{d}일차에 언제 접속하나요?","gUtc":"큰 숫자 = <b>UTC</b>(게임 시간)","gUtcLoc":". 작은 회색 숫자 = 내 현지 시간({tz})","gLoc":"큰 숫자 = <b>내 현지 시간</b>({tz}), 게임 하루의 순서대로. 작은 회색 숫자 = <b>UTC</b>(게임 시간)","gDay":". \"+1d\" / \"-1d\" = 내 시계로 다음 날 / 전날","gTap":". 접속할 수 있는 30분 칸을 모두 누르세요.","all":"하루 종일","clear":"지우기","same":"1일차와 같게","noteL":"그 밖에 할 말 (선택)","send":"보내기","done1":"접수했습니다. 감사합니다.","done2":"바꾸려면 이 페이지를 다시 열고 같은 플레이어 ID로 보내세요.","picked":"사진 {n}장 선택됨","first5":" (처음 5장만 전송)","eName":"게임 내 이름을 입력해 주세요.","ePid":"플레이어 ID를 입력해 주세요(숫자만).","eAlly":"연맹을 선택해 주세요.","eShots":"필수 스크린샷 두 장을 모두 올려 주세요.","eRead":"스크린샷 한 장을 읽을 수 없어요. 다시 선택해 주세요. 클라우드에 있는 사진이면 먼저 휴대폰에 저장해 주세요.","eB1":"1일차: 업그레이드할 건물이 있는지 답해 주세요.","eTimes":"적어도 하루는 접속 시간을 눌러 주세요.","sending":"보내는 중…","sendingPic":"사진 {i} / {n} 보내는 중…","closed":"신청이 마감되었습니다.","slow":"시도가 너무 많습니다. 잠시 후 다시 보내 주세요.","big":"사진이 너무 큽니다. 다른 스크린샷으로 해 주세요.","wrong":"문제가 생겼습니다({m}). 다시 보내 주세요.","unavail":"지금은 이 페이지를 사용할 수 없습니다.","prep":"KvK 준비 기간: {d}.","by":"{t} UTC까지 보내 주세요.","moren":"KvK 점수와 관련된 다른 아이템. 가방의 기타 탭에 있습니다.","upd":"이미 신청했고 답변이나 시간만 바꾸나요? 스크린샷은 비워 두세요. 전에 보낸 스크린샷은 그대로 유지됩니다."},"de":{"title":"KvK-Positionen: Anmeldung","sub":"Höchster Minister (Tag 1 und Tag 2) und Nobler Berater (Tag 4), jeweils 30 Minuten. Zuerst kommt, wer für diesen Tag am meisten gespart hat. Sende dieses Formular mit derselben Spieler-ID erneut, um deine Angaben zu ändern.","loading":"Lädt…","you":"Du","name":"Name im Spiel","pid":"Spieler-ID","ally":"Allianz","choose":"Auswählen…","other":"Andere","tag":"Allianz-Kürzel","shots":"Screenshots","s1":"1. Beschleunigungen (Pflicht)","s1n":"Am besten: Rucksack → Diagramm-Knopf oben rechts → Tab Beschleunigungen (zeigt die Summen). Oder der Tab Beschleunigungen im Rucksack selbst; wenn du scrollen musst, füge die anderen Seiten unter „Weitere“ hinzu.","s2":"2. Echtgold (Pflicht)","s2n":"Rucksack → Tab Ressourcen → auf Echtgold tippen, damit der Name erscheint.","more":"Weitere (freiwillig, bis zu 5)","utcNote":"Alle Zeiten hier sind <b>UTC (Spielzeit)</b>. Jeder Tag ist ein Spieltag: 00:00 bis 24:00 UTC.","showIn":"Große Zahlen anzeigen in","mUtc":"UTC (Spielzeit)","mLoc":"Meine Ortszeit","genNote":"Allgemeine Beschleunigung: die erste Zeile der Summenansicht in Screenshot 1 (Tage, Stunden, Minuten). Schreibe, wie viel du an jedem Tag nutzen willst; die drei Tage zusammen dürfen nicht mehr sein, als du hast. Bau-, Forschungs- und Trainings-Beschleunigungen werden aus dem Screenshot gelesen.","d1h":"Tag 1 · Bau (Höchster Minister)","d2h":"Tag 2 · Forschung (Höchster Minister)","d4h":"Tag 4 · Training (Nobler Berater)","b1q":"Hast du an Tag 1 ein Gebäude zum Aufwerten?","yes":"Ja","no":"Nein","g":"Allgemeine Beschleunigung, die du an Tag {d} nutzt","days":"Tage","hours":"Stunden","when":"Wann bist du an Tag {d} online?","gUtc":"Große Zahl = <b>UTC</b> (Spielzeit)","gUtcLoc":". Kleine graue Zahl = deine Ortszeit ({tz})","gLoc":"Große Zahl = <b>deine Ortszeit</b> ({tz}), in der Reihenfolge des Spieltags. Kleine graue Zahl = <b>UTC</b> (Spielzeit)","gDay":". „+1d“ / „-1d“ = der nächste / vorige Tag auf deiner Uhr","gTap":". Tippe jede halbe Stunde an, in der du online sein kannst.","all":"Ganzer Tag","clear":"Leeren","same":"Wie Tag 1","noteL":"Sonst noch etwas (freiwillig)","send":"Senden","done1":"Erhalten. Danke.","done2":"Zum Ändern diese Seite erneut öffnen und mit derselben Spieler-ID senden.","picked":"{n} Bild(er) gewählt","first5":" (nur die ersten 5 werden gesendet)","eName":"Bitte gib deinen Namen im Spiel ein.","ePid":"Bitte gib deine Spieler-ID ein (nur Zahlen).","eAlly":"Bitte wähle deine Allianz.","eShots":"Bitte füge beide Pflicht-Screenshots hinzu.","eRead":"Ein Screenshot konnte nicht gelesen werden. Bitte wähle ihn erneut. Liegt er in der Cloud, speichere ihn zuerst auf dem Handy.","eB1":"Tag 1: Bitte beantworte, ob du ein Gebäude zum Aufwerten hast.","eTimes":"Bitte tippe an mindestens einem Tag deine Online-Zeiten an.","sending":"Wird gesendet…","sendingPic":"Bild {i} von {n} wird gesendet…","closed":"Die Anmeldung ist geschlossen.","slow":"Zu viele Versuche. Bitte warte kurz und sende erneut.","big":"Ein Bild ist zu groß. Bitte nimm einen anderen Screenshot.","wrong":"Etwas ist schiefgegangen ({m}). Bitte sende erneut.","unavail":"Diese Seite ist gerade nicht verfügbar.","prep":"KvK-Vorbereitung: {d}.","by":"Senden bis {t} UTC.","moren":"Andere Gegenstände, die KvK-Punkte geben – im Rucksack im Tab Andere.","upd":"Schon angemeldet und du änderst nur Antworten oder Zeiten? Lass die Screenshots leer: die bereits gesendeten bleiben erhalten."},"fr":{"title":"Inscription aux postes KvK","sub":"Premier Ministre (Jour 1 et Jour 2) et Noble Conseiller (Jour 4), 30 minutes chacun. Les créneaux vont d'abord à ceux qui ont le plus économisé pour ce jour. Renvoyez ce formulaire avec le même ID de joueur pour modifier vos réponses.","loading":"Chargement…","you":"Vous","name":"Nom en jeu","pid":"ID de joueur","ally":"Alliance","choose":"Choisir…","other":"Autre","tag":"Tag d'alliance","shots":"Captures d'écran","s1":"1. Accélérateurs (obligatoire)","s1n":"Le mieux : Sac → le bouton graphique en haut à droite → onglet Accélér. (il montre les totaux). Ou l'onglet Accélér. du Sac lui-même ; s'il faut faire défiler, ajoutez les autres pages dans « Plus ».","s2":"2. Or Véritable (obligatoire)","s2n":"Sac → onglet Ressource → touchez l'Or Véritable pour afficher son nom.","more":"Plus (facultatif, jusqu'à 5)","utcNote":"Toutes les heures ici sont en <b>UTC (heure du jeu)</b>. Chaque jour est un jour de jeu : 00:00 à 24:00 UTC.","showIn":"Afficher les grands chiffres en","mUtc":"UTC (heure du jeu)","mLoc":"Mon heure locale","genNote":"Accélérateur Général : la première ligne de l'écran des totaux de la capture 1 (jours, heures, minutes). Indiquez combien vous comptez en utiliser chaque jour ; les trois jours ensemble ne peuvent pas dépasser ce que vous avez. Les accélérateurs de Construction, de Recherche et d'Entraînement sont lus sur votre capture.","d1h":"Jour 1 · Construction (Premier Ministre)","d2h":"Jour 2 · Recherche (Premier Ministre)","d4h":"Jour 4 · Entraînement (Noble Conseiller)","b1q":"Avez-vous un bâtiment à améliorer le Jour 1 ?","yes":"Oui","no":"Non","g":"Accélérateur Général que vous utiliserez le Jour {d}","days":"jours","hours":"heures","when":"Quand êtes-vous en ligne le Jour {d} ?","gUtc":"Grand chiffre = <b>UTC</b> (heure du jeu)","gUtcLoc":". Petit chiffre gris = votre heure locale ({tz})","gLoc":"Grand chiffre = <b>votre heure locale</b> ({tz}), dans l'ordre du jour de jeu. Petit chiffre gris = <b>UTC</b> (heure du jeu)","gDay":". « +1d » / « -1d » = le lendemain / la veille sur votre horloge","gTap":". Touchez chaque demi-heure où vous pouvez être en ligne.","all":"Toute la journée","clear":"Effacer","same":"Comme le Jour 1","noteL":"Autre chose (facultatif)","send":"Envoyer","done1":"Reçu. Merci.","done2":"Pour modifier, rouvrez cette page et renvoyez-la avec le même ID de joueur.","picked":"{n} image(s) choisie(s)","first5":" (seules les 5 premières sont envoyées)","eName":"Veuillez saisir votre nom en jeu.","ePid":"Veuillez saisir votre ID de joueur (chiffres uniquement).","eAlly":"Veuillez choisir votre alliance.","eShots":"Veuillez ajouter les deux captures obligatoires.","eRead":"Une capture n'a pas pu être lue. Veuillez la choisir à nouveau. Si elle est dans le cloud, enregistrez-la d'abord sur votre téléphone.","eB1":"Jour 1 : indiquez si vous avez un bâtiment à améliorer.","eTimes":"Touchez vos heures en ligne pour au moins un jour.","sending":"Envoi…","sendingPic":"Envoi de l'image {i} sur {n}…","closed":"Les inscriptions sont closes.","slow":"Trop d'essais. Attendez un peu et renvoyez.","big":"Une image est trop grande. Essayez une autre capture.","wrong":"Un problème est survenu ({m}). Veuillez renvoyer.","unavail":"Cette page n'est pas disponible pour le moment.","prep":"Préparation KvK : {d}.","by":"À envoyer avant {t} UTC.","moren":"Les autres objets qui donnent des points KvK, dans l'onglet Autre du Sac.","upd":"Déjà inscrit et vous changez seulement vos réponses ou vos horaires ? Laissez les captures vides : celles déjà envoyées sont conservées."},"pt":{"title":"Inscrição para cargos do KvK","sub":"Primeiro-ministro (Dia 1 e Dia 2) e Conselheiro Nobre (Dia 4), 30 minutos cada. As vagas vão primeiro para quem mais guardou para aquele dia. Envie este formulário de novo com o mesmo ID de jogador para mudar suas respostas.","loading":"Carregando…","you":"Você","name":"Nome no jogo","pid":"ID de jogador","ally":"Aliança","choose":"Escolher…","other":"Outra","tag":"Tag da aliança","shots":"Capturas de tela","s1":"1. Aceleradores (obrigatório)","s1n":"Melhor: Mochila → o botão de gráfico no canto superior direito → aba Velocidade (mostra os totais). Ou a própria aba Velocidade da Mochila; se precisar rolar, adicione as outras páginas em \"Mais\".","s2":"2. Adamante (obrigatório)","s2n":"Mochila → aba Recursos → toque em Adamante para o nome aparecer.","more":"Mais (opcional, até 5)","utcNote":"Todos os horários aqui são <b>UTC (hora do jogo)</b>. Cada dia é um dia do jogo: 00:00 às 24:00 UTC.","showIn":"Mostrar os números grandes em","mUtc":"UTC (hora do jogo)","mLoc":"Meu horário local","genNote":"Aceleração Geral: a primeira linha da tela de totais da captura 1 (dias, horas e minutos). Escreva quanto pretende usar em cada dia; os três dias juntos não podem passar do que você tem. Os aceleradores de Construção, Pesquisa e Treinamento são lidos da sua captura.","d1h":"Dia 1 · Construção (Primeiro-ministro)","d2h":"Dia 2 · Pesquisa (Primeiro-ministro)","d4h":"Dia 4 · Treinamento (Conselheiro Nobre)","b1q":"Você tem uma construção para melhorar no Dia 1?","yes":"Sim","no":"Não","g":"Aceleração Geral que você vai usar no Dia {d}","days":"dias","hours":"horas","when":"Quando você está online no Dia {d}?","gUtc":"Número grande = <b>UTC</b> (hora do jogo)","gUtcLoc":". Número cinza pequeno = seu horário local ({tz})","gLoc":"Número grande = <b>seu horário local</b> ({tz}), na ordem do dia do jogo. Número cinza pequeno = <b>UTC</b> (hora do jogo)","gDay":". \"+1d\" / \"-1d\" = o dia seguinte / anterior no seu relógio","gTap":". Toque em cada meia hora em que você pode estar online.","all":"Dia inteiro","clear":"Limpar","same":"Igual ao Dia 1","noteL":"Mais alguma coisa (opcional)","send":"Enviar","done1":"Recebido. Obrigado.","done2":"Para mudar algo, abra esta página de novo e envie com o mesmo ID de jogador.","picked":"{n} imagem(ns) escolhida(s)","first5":" (só as 5 primeiras são enviadas)","eName":"Digite seu nome no jogo.","ePid":"Digite seu ID de jogador (só números).","eAlly":"Escolha sua aliança.","eShots":"Adicione as duas capturas obrigatórias.","eRead":"Uma captura não pôde ser lida. Escolha-a de novo. Se estiver na nuvem, salve-a primeiro no celular.","eB1":"Dia 1: responda se você tem uma construção para melhorar.","eTimes":"Toque nos horários em que você está online em pelo menos um dia.","sending":"Enviando…","sendingPic":"Enviando imagem {i} de {n}…","closed":"As inscrições estão encerradas.","slow":"Muitas tentativas. Espere um pouco e envie de novo.","big":"Uma imagem é grande demais. Tente outra captura.","wrong":"Algo deu errado ({m}). Envie de novo.","unavail":"Esta página não está disponível agora.","prep":"Preparação do KvK: {d}.","by":"Envie até {t} UTC.","moren":"Outros itens que dão pontos no KvK, na aba Outros da Mochila.","upd":"Já se inscreveu e só quer mudar as respostas ou os horários? Deixe os prints vazios: os que você enviou são mantidos."},"tr":{"title":"KvK Görev Kaydı","sub":"Başbakan (1. Gün ve 2. Gün) ve Asil Danışman (4. Gün), her biri 30 dakika. Sıra önce o gün için en çok biriktirenlere verilir. Cevaplarını değiştirmek için bu formu aynı Oyuncu ID ile yeniden gönder.","loading":"Yükleniyor…","you":"Sen","name":"Oyun içi isim","pid":"Oyuncu ID","ally":"İttifak","choose":"Seç…","other":"Diğer","tag":"İttifak etiketi","shots":"Ekran görüntüleri","s1":"1. Hızlandırmalar (zorunlu)","s1n":"En iyisi: Çanta → sağ üstteki grafik düğmesi → Hızlandırma sekmesi (toplamları gösterir). Ya da Çantanın Hızlandırma sekmesi; kaydırman gerekiyorsa diğer sayfaları \"Daha fazla\" bölümüne ekle.","s2":"2. Hasaltın (zorunlu)","s2n":"Çanta → Kaynaklar sekmesi → adı görünsün diye Hasaltına dokun.","more":"Daha fazla (isteğe bağlı, en çok 5)","utcNote":"Buradaki tüm saatler <b>UTC (oyun saati)</b>. Her gün bir oyun günüdür: 00:00 – 24:00 UTC.","showIn":"Büyük sayıları şununla göster","mUtc":"UTC (oyun saati)","mLoc":"Yerel saatim","genNote":"Genel Hızlandırma: 1. görüntüdeki toplam ekranının ilk satırı (gün, saat, dakika). Her gün ne kadar kullanmayı planladığını yaz; üç günün toplamı elindekinden fazla olamaz. İnşaat, Araştırma ve Eğitim hızlandırmaları ekran görüntüsünden okunur.","d1h":"1. Gün · İnşaat (Başbakan)","d2h":"2. Gün · Araştırma (Başbakan)","d4h":"4. Gün · Eğitim (Asil Danışman)","b1q":"1. Günde yükseltecek bir binan var mı?","yes":"Evet","no":"Hayır","g":"{d}. Günde kullanacağın Genel Hızlandırma","days":"gün","hours":"saat","when":"{d}. Günde ne zaman çevrimiçisin?","gUtc":"Büyük sayı = <b>UTC</b> (oyun saati)","gUtcLoc":". Küçük gri sayı = yerel saatin ({tz})","gLoc":"Büyük sayı = <b>yerel saatin</b> ({tz}), oyun gününün sırasıyla. Küçük gri sayı = <b>UTC</b> (oyun saati)","gDay":". \"+1d\" / \"-1d\" = kendi saatine göre sonraki / önceki gün","gTap":". Çevrimiçi olabileceğin her yarım saate dokun.","all":"Tüm gün","clear":"Temizle","same":"1. Gün ile aynı","noteL":"Eklemek istediğin (isteğe bağlı)","send":"Gönder","done1":"Alındı. Teşekkürler.","done2":"Değiştirmek için bu sayfayı yeniden aç ve aynı Oyuncu ID ile gönder.","picked":"{n} resim seçildi","first5":" (yalnızca ilk 5 gönderilir)","eName":"Lütfen oyun içi ismini yaz.","ePid":"Lütfen Oyuncu ID yaz (yalnızca rakam).","eAlly":"Lütfen ittifakını seç.","eShots":"Lütfen iki zorunlu ekran görüntüsünü de ekle.","eRead":"Bir ekran görüntüsü okunamadı. Lütfen yeniden seç. Buluttaysa önce telefonuna kaydet.","eB1":"1. Gün: yükseltecek binan olup olmadığını cevapla.","eTimes":"Lütfen en az bir gün için çevrimiçi olduğun saatlere dokun.","sending":"Gönderiliyor…","sendingPic":"Resim gönderiliyor: {i} / {n}…","closed":"Kayıt kapandı.","slow":"Çok fazla deneme. Biraz bekleyip yeniden gönder.","big":"Bir resim çok büyük. Başka bir ekran görüntüsü dene.","wrong":"Bir sorun oldu ({m}). Lütfen yeniden gönder.","unavail":"Bu sayfa şu anda kullanılamıyor.","prep":"KvK hazırlığı: {d}.","by":"{t} UTC'ye kadar gönder.","moren":"KvK puanı veren diğer eşyalar; Çantanın Diğer sekmesinde.","upd":"Zaten kaydoldun ve sadece cevaplarını veya saatlerini mi değiştiriyorsun? Ekran görüntülerini boş bırak: gönderdiklerin saklanır."},"id":{"title":"Pendaftaran Jabatan KvK","sub":"Perdana Menteri (Hari 1 dan Hari 2) dan Penasihat Kerajaan (Hari 4), masing-masing 30 menit. Slot diberikan lebih dulu kepada yang menabung paling banyak untuk hari itu. Kirim formulir ini lagi dengan ID Pemain yang sama untuk mengubah jawaban.","loading":"Memuat…","you":"Kamu","name":"Nama di dalam game","pid":"ID Pemain","ally":"Aliansi","choose":"Pilih…","other":"Lainnya","tag":"Tag aliansi","shots":"Tangkapan layar","s1":"1. Percepatan (wajib)","s1n":"Paling baik: Ransel → tombol grafik di kanan atas → tab Speedup (menampilkan totalnya). Atau tab Speedup di Ransel itu sendiri; kalau harus menggulir, tambahkan halaman lainnya di \"Lainnya\".","s2":"2. Truegold (wajib)","s2n":"Ransel → tab Sumber Daya → ketuk Truegold agar namanya terlihat.","more":"Lainnya (opsional, maksimal 5)","utcNote":"Semua waktu di sini adalah <b>UTC (waktu game)</b>. Setiap hari adalah satu hari game: 00:00 sampai 24:00 UTC.","showIn":"Tampilkan angka besar dalam","mUtc":"UTC (waktu game)","mLoc":"Waktu lokal saya","genNote":"Percepatan Umum: baris pertama di layar total pada tangkapan layar 1 (hari, jam, menit). Tulis berapa yang ingin kamu pakai setiap hari; jumlah tiga hari tidak boleh lebih dari yang kamu punya. Percepatan Konstruksi, Penelitian, dan Pelatihan dibaca dari tangkapan layarmu.","d1h":"Hari 1 · Konstruksi (Perdana Menteri)","d2h":"Hari 2 · Penelitian (Perdana Menteri)","d4h":"Hari 4 · Pelatihan (Penasihat Kerajaan)","b1q":"Apakah kamu punya bangunan untuk ditingkatkan pada Hari 1?","yes":"Ya","no":"Tidak","g":"Percepatan Umum yang akan kamu pakai pada Hari {d}","days":"hari","hours":"jam","when":"Kapan kamu online pada Hari {d}?","gUtc":"Angka besar = <b>UTC</b> (waktu game)","gUtcLoc":". Angka abu-abu kecil = waktu lokalmu ({tz})","gLoc":"Angka besar = <b>waktu lokalmu</b> ({tz}), menurut urutan hari game. Angka abu-abu kecil = <b>UTC</b> (waktu game)","gDay":". \"+1d\" / \"-1d\" = hari berikutnya / sebelumnya di jammu sendiri","gTap":". Ketuk setiap setengah jam saat kamu bisa online.","all":"Sepanjang hari","clear":"Hapus","same":"Sama dengan Hari 1","noteL":"Hal lain (opsional)","send":"Kirim","done1":"Diterima. Terima kasih.","done2":"Untuk mengubah, buka halaman ini lagi dan kirim dengan ID Pemain yang sama.","picked":"{n} gambar dipilih","first5":" (hanya 5 pertama yang dikirim)","eName":"Masukkan nama di dalam game.","ePid":"Masukkan ID Pemain (hanya angka).","eAlly":"Pilih aliansimu.","eShots":"Tambahkan kedua tangkapan layar yang wajib.","eRead":"Satu tangkapan layar tidak bisa dibaca. Pilih lagi. Kalau tersimpan di cloud, simpan dulu ke ponselmu.","eB1":"Hari 1: jawab apakah kamu punya bangunan untuk ditingkatkan.","eTimes":"Ketuk waktu online-mu setidaknya pada satu hari.","sending":"Mengirim…","sendingPic":"Mengirim gambar {i} dari {n}…","closed":"Pendaftaran sudah ditutup.","slow":"Terlalu banyak percobaan. Tunggu sebentar lalu kirim lagi.","big":"Ada gambar yang terlalu besar. Coba tangkapan layar lain.","wrong":"Terjadi kesalahan ({m}). Silakan kirim lagi.","unavail":"Halaman ini sedang tidak tersedia.","prep":"Persiapan KvK: {d}.","by":"Kirim sebelum {t} UTC.","moren":"Item lain yang memberi poin KvK, di tab Lainnya pada Ransel.","upd":"Sudah mendaftar dan hanya mengubah jawaban atau waktu? Kosongkan tangkapan layar: yang sudah dikirim tetap disimpan."},"ru":{"title":"Запись на должности KvK","sub":"Премьер-министр (День 1 и День 2) и Советник (День 4), по 30 минут. Сначала места получают те, кто накопил больше всего на этот день. Чтобы изменить ответы, отправьте форму ещё раз с тем же ID игрока.","loading":"Загрузка…","you":"Вы","name":"Имя в игре","pid":"ID игрока","ally":"Альянс","choose":"Выбрать…","other":"Другое","tag":"Тег альянса","shots":"Скриншоты","s1":"1. Ускорения (обязательно)","s1n":"Лучше всего: Рюкзак → кнопка с графиком справа вверху → вкладка Ускор. (там итоги). Или сама вкладка Ускор. в Рюкзаке; если нужно прокручивать, добавьте остальные страницы в «Ещё».","s2":"2. Аурум (обязательно)","s2n":"Рюкзак → вкладка Ресурсы → нажмите на Аурум, чтобы было видно название.","more":"Ещё (по желанию, до 5)","utcNote":"Всё время здесь — <b>UTC (игровое время)</b>. Каждый день — один игровой день: с 00:00 до 24:00 UTC.","showIn":"Крупные цифры показывать в","mUtc":"UTC (игровое время)","mLoc":"Моё местное время","genNote":"Общее ускорение: первая строка экрана итогов на скриншоте 1 (дни, часы, минуты). Напишите, сколько вы планируете использовать в каждый день; три дня вместе не могут быть больше, чем у вас есть. Ускорения строительства, исследований и тренировок читаются со скриншота.","d1h":"День 1 · Строительство (Премьер-министр)","d2h":"День 2 · Исследование (Премьер-министр)","d4h":"День 4 · Тренировки (Советник)","b1q":"Есть ли у вас здание для улучшения в День 1?","yes":"Да","no":"Нет","g":"Общее ускорение, которое вы используете в День {d}","days":"дн.","hours":"ч.","when":"Когда вы онлайн в День {d}?","gUtc":"Крупная цифра = <b>UTC</b> (игровое время)","gUtcLoc":". Мелкая серая цифра = ваше местное время ({tz})","gLoc":"Крупная цифра = <b>ваше местное время</b> ({tz}), в порядке игрового дня. Мелкая серая цифра = <b>UTC</b> (игровое время)","gDay":". «+1d» / «-1d» = следующий / предыдущий день по вашим часам","gTap":". Нажмите каждые полчаса, когда вы можете быть онлайн.","all":"Весь день","clear":"Очистить","same":"Как в День 1","noteL":"Что-нибудь ещё (по желанию)","send":"Отправить","done1":"Получено. Спасибо.","done2":"Чтобы что-то изменить, откройте эту страницу снова и отправьте с тем же ID игрока.","picked":"Выбрано изображений: {n}","first5":" (отправляются только первые 5)","eName":"Введите имя в игре.","ePid":"Введите ID игрока (только цифры).","eAlly":"Выберите альянс.","eShots":"Добавьте оба обязательных скриншота.","eRead":"Один скриншот не удалось прочитать. Выберите его ещё раз. Если он хранится в облаке, сначала сохраните его на телефон.","eB1":"День 1: ответьте, есть ли у вас здание для улучшения.","eTimes":"Отметьте время онлайн хотя бы в один день.","sending":"Отправка…","sendingPic":"Отправка изображения {i} из {n}…","closed":"Запись закрыта.","slow":"Слишком много попыток. Подождите немного и отправьте снова.","big":"Изображение слишком большое. Попробуйте другой скриншот.","wrong":"Что-то пошло не так ({m}). Отправьте ещё раз.","unavail":"Эта страница сейчас недоступна.","prep":"Подготовка KvK: {d}.","by":"Отправьте до {t} UTC.","moren":"Другие предметы, которые дают очки KvK, — на вкладке Другое в Рюкзаке.","upd":"Уже записались и меняете только ответы или время? Оставьте скриншоты пустыми: отправленные ранее сохранятся."},"th":{"title":"ลงชื่อรับตำแหน่ง KvK","sub":"อัครเสนาบดี (วันที่ 1 และวันที่ 2) และขุนนางที่ปรึกษา (วันที่ 4) ครั้งละ 30 นาที ผู้ที่เก็บของไว้สำหรับวันนั้นมากที่สุดจะได้ช่วงเวลาก่อน หากต้องการแก้คำตอบ ให้ส่งแบบฟอร์มนี้อีกครั้งด้วยไอดีผู้เล่นเดิม","loading":"กำลังโหลด…","you":"ข้อมูลของคุณ","name":"ชื่อในเกม","pid":"ไอดีผู้เล่น","ally":"พันธมิตร","choose":"เลือก…","other":"อื่นๆ","tag":"แท็กพันธมิตร","shots":"ภาพหน้าจอ","s1":"1. เร่งสปีด (จำเป็น)","s1n":"ดีที่สุด: กระเป๋า → ปุ่มกราฟมุมขวาบน → แท็บเร่งสปีด (แสดงยอดรวม) หรือแท็บเร่งสปีดในกระเป๋าเองก็ได้ ถ้าต้องเลื่อน ให้เพิ่มหน้าที่เหลือไว้ใน \"เพิ่มเติม\"","s2":"2. ทรูโกลด์ (จำเป็น)","s2n":"กระเป๋า → แท็บทรัพยากร → แตะทรูโกลด์ให้ชื่อแสดงขึ้นมา","more":"เพิ่มเติม (ไม่บังคับ สูงสุด 5 ภาพ)","utcNote":"เวลาทั้งหมดในหน้านี้คือ <b>UTC (เวลาในเกม)</b> แต่ละวันคือหนึ่งวันในเกม: 00:00 ถึง 24:00 UTC","showIn":"แสดงตัวเลขใหญ่เป็น","mUtc":"UTC (เวลาในเกม)","mLoc":"เวลาท้องถิ่นของฉัน","genNote":"เร่งสปีดทั่วไป: บรรทัดแรกของหน้ายอดรวมในภาพหน้าจอที่ 1 (วัน ชั่วโมง นาที) เขียนว่าจะใช้เท่าไรในแต่ละวัน รวมสามวันต้องไม่เกินที่คุณมี เร่งสปีดการสร้าง การวิจัย และการฝึก จะอ่านจากภาพหน้าจอของคุณ","d1h":"วันที่ 1 · การสร้าง (อัครเสนาบดี)","d2h":"วันที่ 2 · การวิจัย (อัครเสนาบดี)","d4h":"วันที่ 4 · การฝึก (ขุนนางที่ปรึกษา)","b1q":"วันที่ 1 คุณมีสิ่งก่อสร้างที่จะอัปเกรดไหม","yes":"มี","no":"ไม่มี","g":"เร่งสปีดทั่วไปที่จะใช้ในวันที่ {d}","days":"วัน","hours":"ชั่วโมง","when":"วันที่ {d} คุณออนไลน์ช่วงไหน","gUtc":"ตัวเลขใหญ่ = <b>UTC</b> (เวลาในเกม)","gUtcLoc":" ตัวเลขเล็กสีเทา = เวลาท้องถิ่นของคุณ ({tz})","gLoc":"ตัวเลขใหญ่ = <b>เวลาท้องถิ่นของคุณ</b> ({tz}) เรียงตามวันในเกม ตัวเลขเล็กสีเทา = <b>UTC</b> (เวลาในเกม)","gDay":" \"+1d\" / \"-1d\" = วันถัดไป / วันก่อนหน้าตามนาฬิกาของคุณ","gTap":" แตะทุกครึ่งชั่วโมงที่คุณออนไลน์ได้","all":"ทั้งวัน","clear":"ล้าง","same":"เหมือนวันที่ 1","noteL":"อย่างอื่น (ไม่บังคับ)","send":"ส่ง","done1":"ได้รับแล้ว ขอบคุณ","done2":"หากต้องการแก้ไข ให้เปิดหน้านี้อีกครั้งแล้วส่งด้วยไอดีผู้เล่นเดิม","picked":"เลือกแล้ว {n} ภาพ","first5":" (ส่งเฉพาะ 5 ภาพแรก)","eName":"กรุณาใส่ชื่อในเกม","ePid":"กรุณาใส่ไอดีผู้เล่น (ตัวเลขเท่านั้น)","eAlly":"กรุณาเลือกพันธมิตร","eShots":"กรุณาเพิ่มภาพหน้าจอที่จำเป็นทั้งสองภาพ","eRead":"อ่านภาพหน้าจอหนึ่งภาพไม่ได้ กรุณาเลือกใหม่ ถ้าภาพอยู่บนคลาวด์ ให้บันทึกลงเครื่องก่อน","eB1":"วันที่ 1: กรุณาตอบว่ามีสิ่งก่อสร้างที่จะอัปเกรดหรือไม่","eTimes":"กรุณาแตะเวลาที่คุณออนไลน์อย่างน้อยหนึ่งวัน","sending":"กำลังส่ง…","sendingPic":"กำลังส่งภาพที่ {i} จาก {n}…","closed":"ปิดรับลงชื่อแล้ว","slow":"ลองหลายครั้งเกินไป กรุณารอสักครู่แล้วส่งใหม่","big":"มีภาพที่ใหญ่เกินไป กรุณาลองภาพหน้าจออื่น","wrong":"เกิดข้อผิดพลาด ({m}) กรุณาส่งอีกครั้ง","unavail":"หน้านี้ยังใช้งานไม่ได้ในขณะนี้","prep":"ช่วงเตรียม KvK: {d}","by":"ส่งภายใน {t} UTC","moren":"ไอเทมอื่นที่ให้คะแนน KvK อยู่ในแท็บอื่นๆ ของกระเป๋า","upd":"ลงชื่อแล้วและแค่จะแก้คำตอบหรือเวลา? เว้นช่องภาพหน้าจอว่างไว้ได้เลย ภาพที่ส่งไว้แล้วจะยังอยู่"},"ar":{"title":"التسجيل لمناصب KvK","sub":"رئيس الوزراء (اليوم 1 واليوم 2) ومستشار نبيل (اليوم 4)، 30 دقيقة لكل فترة. تُعطى الفترات أولًا لمن ادّخر أكثر لذلك اليوم. لتغيير إجاباتك أرسل هذا النموذج مرة أخرى بالمعرّف نفسه.","loading":"جارٍ التحميل…","you":"بياناتك","name":"الاسم في اللعبة","pid":"معرّف اللاعب","ally":"التحالف","choose":"اختر…","other":"أخرى","tag":"رمز التحالف","shots":"لقطات الشاشة","s1":"1. عناصر التسريع (مطلوب)","s1n":"الأفضل: حقيبة الظهر ← زر الرسم البياني أعلى اليمين ← تبويب عناصر التسريع (يعرض المجاميع). أو تبويب عناصر التسريع في حقيبة الظهر نفسها؛ إذا احتجت إلى التمرير فأضف الصفحات الأخرى في «المزيد».","s2":"2. الذهب الخالص (مطلوب)","s2n":"حقيبة الظهر ← تبويب الموارد ← اضغط على الذهب الخالص ليظهر اسمه.","more":"المزيد (اختياري، حتى 5)","utcNote":"كل الأوقات هنا بتوقيت <b>UTC (وقت اللعبة)</b>. كل يوم هو يوم لعبة واحد: من 00:00 إلى 24:00 UTC.","showIn":"اعرض الأرقام الكبيرة بـ","mUtc":"UTC (وقت اللعبة)","mLoc":"وقتي المحلي","genNote":"تسريع عام: السطر الأول في شاشة المجاميع في اللقطة 1 (أيام، ساعات، دقائق). اكتب كم تنوي استخدامه في كل يوم؛ مجموع الأيام الثلاثة لا يمكن أن يتجاوز ما لديك. تسريعات البناء والبحث والتدريب تُقرأ من لقطتك.","d1h":"اليوم 1 · البناء (رئيس الوزراء)","d2h":"اليوم 2 · البحث (رئيس الوزراء)","d4h":"اليوم 4 · التدريب (مستشار نبيل)","b1q":"هل لديك مبنى للترقية في اليوم 1؟","yes":"نعم","no":"لا","g":"التسريع العام الذي ستستخدمه في اليوم {d}","days":"أيام","hours":"ساعات","when":"متى تكون متصلًا في اليوم {d}؟","gUtc":"الرقم الكبير = <b>UTC</b> (وقت اللعبة)","gUtcLoc":". الرقم الرمادي الصغير = وقتك المحلي ({tz})","gLoc":"الرقم الكبير = <b>وقتك المحلي</b> ({tz})، بترتيب يوم اللعبة. الرقم الرمادي الصغير = <b>UTC</b> (وقت اللعبة)","gDay":". «+1d» / «-1d» = اليوم التالي / السابق حسب ساعتك","gTap":". اضغط على كل نصف ساعة يمكنك أن تكون متصلًا فيها.","all":"اليوم كله","clear":"مسح","same":"مثل اليوم 1","noteL":"أي شيء آخر (اختياري)","send":"إرسال","done1":"تم الاستلام. شكرًا.","done2":"للتعديل افتح هذه الصفحة مرة أخرى وأرسلها بالمعرّف نفسه.","picked":"تم اختيار {n} صورة","first5":" (تُرسل أول 5 فقط)","eName":"اكتب اسمك في اللعبة.","ePid":"اكتب معرّف اللاعب (أرقام فقط).","eAlly":"اختر تحالفك.","eShots":"أضف لقطتي الشاشة المطلوبتين.","eRead":"تعذّرت قراءة إحدى لقطات الشاشة. اخترها مرة أخرى. إذا كانت محفوظة في السحابة فاحفظها على هاتفك أولاً.","eB1":"اليوم 1: أجب هل لديك مبنى للترقية.","eTimes":"اضغط على أوقات اتصالك في يوم واحد على الأقل.","sending":"جارٍ الإرسال…","sendingPic":"جارٍ إرسال الصورة {i} من {n}…","closed":"التسجيل مغلق.","slow":"محاولات كثيرة. انتظر قليلًا ثم أرسل مرة أخرى.","big":"إحدى الصور كبيرة جدًا. جرّب لقطة أخرى.","wrong":"حدث خطأ ({m}). أرسل مرة أخرى.","unavail":"هذه الصفحة غير متاحة الآن.","prep":"تحضير KvK: {d}.","by":"أرسل قبل {t} UTC.","moren":"العناصر الأخرى التي تعطي نقاط KvK، في تبويب أخرى في حقيبة الظهر.","upd":"سجّلت من قبل وتريد تغيير إجاباتك أو أوقاتك فقط؟ اترك لقطات الشاشة فارغة: اللقطات التي أرسلتها تبقى محفوظة."},"es":{"title":"Inscripción a cargos de KvK","sub":"Ministro principal (Día 1 y Día 2) y Noble asesor (Día 4), 30 minutos cada uno. Los turnos van primero a quienes más guardaron para ese día. Envía este formulario otra vez con el mismo ID de jugador para cambiar tus respuestas.","loading":"Cargando…","you":"Tú","name":"Nombre en el juego","pid":"ID de jugador","ally":"Alianza","choose":"Elegir…","other":"Otra","tag":"Etiqueta de la alianza","shots":"Capturas de pantalla","s1":"1. Aceleradores (obligatorio)","s1n":"Lo mejor: Mochila → el botón de gráfico arriba a la derecha → pestaña Acelerar (muestra los totales). O la propia pestaña Acelerar de la Mochila; si hay que desplazarse, añade las otras páginas en \"Más\".","s2":"2. Adamantina (obligatorio)","s2n":"Mochila → pestaña Recursos → toca Adamantina para que se vea su nombre.","more":"Más (opcional, hasta 5)","utcNote":"Todas las horas aquí son <b>UTC (hora del juego)</b>. Cada día es un día del juego: de 00:00 a 24:00 UTC.","showIn":"Mostrar los números grandes en","mUtc":"UTC (hora del juego)","mLoc":"Mi hora local","genNote":"Acelerador general: la primera línea de la pantalla de totales de la captura 1 (días, horas y minutos). Escribe cuánto piensas usar cada día; los tres días juntos no pueden superar lo que tienes. Los aceleradores de Construcción, Investigación y Entrenamiento se leen de tu captura.","d1h":"Día 1 · Construcción (Ministro principal)","d2h":"Día 2 · Investigación (Ministro principal)","d4h":"Día 4 · Entrenamiento (Noble asesor)","b1q":"¿Tienes un edificio para mejorar el Día 1?","yes":"Sí","no":"No","g":"Acelerador general que usarás el Día {d}","days":"días","hours":"horas","when":"¿Cuándo estás en línea el Día {d}?","gUtc":"Número grande = <b>UTC</b> (hora del juego)","gUtcLoc":". Número gris pequeño = tu hora local ({tz})","gLoc":"Número grande = <b>tu hora local</b> ({tz}), en el orden del día del juego. Número gris pequeño = <b>UTC</b> (hora del juego)","gDay":". \"+1d\" / \"-1d\" = el día siguiente / anterior en tu reloj","gTap":". Toca cada media hora en la que puedas estar en línea.","all":"Todo el día","clear":"Borrar","same":"Igual que el Día 1","noteL":"Algo más (opcional)","send":"Enviar","done1":"Recibido. Gracias.","done2":"Para cambiar algo, abre esta página otra vez y envíala con el mismo ID de jugador.","picked":"{n} imagen(es) elegida(s)","first5":" (solo se envían las 5 primeras)","eName":"Escribe tu nombre en el juego.","ePid":"Escribe tu ID de jugador (solo números).","eAlly":"Elige tu alianza.","eShots":"Añade las dos capturas obligatorias.","eRead":"No se pudo leer una captura. Elígela de nuevo. Si está en la nube, guárdala primero en tu teléfono.","eB1":"Día 1: responde si tienes un edificio para mejorar.","eTimes":"Toca tus horas en línea en al menos un día.","sending":"Enviando…","sendingPic":"Enviando imagen {i} de {n}…","closed":"La inscripción está cerrada.","slow":"Demasiados intentos. Espera un poco y envía de nuevo.","big":"Una imagen es demasiado grande. Prueba otra captura.","wrong":"Algo salió mal ({m}). Envía de nuevo.","unavail":"Esta página no está disponible ahora.","prep":"Preparación de KvK: {d}.","by":"Envía antes de {t} UTC.","moren":"Otros objetos que dan puntos de KvK, en la pestaña Otros de la Mochila.","upd":"¿Ya te inscribiste y solo cambias tus respuestas u horarios? Deja las capturas vacías: las que enviaste se conservan."}};
var lang="en";try{var sv=localStorage.getItem("kvk-lang");var nl=(navigator.languages||[navigator.language||"en"]).map(function(x){return String(x).toLowerCase().split("-")[0]});lang=sv&&L[sv]?sv:(nl.filter(function(x){return L[x]})[0]||"en")}catch(e){}
function T(k,v){var x=(L[lang]||L.en)[k];if(x==null)x=L.en[k];if(v)for(var n in v)x=x.split("{"+n+"}").join(v[n]);return x}
var stateKey="loading",stateV=null,busy=null;
function texts(){document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.title=T("title");
  document.querySelectorAll("[data-t]").forEach(function(el){if(el.id==="state"||el.id==="go")return;el.innerHTML=T(el.dataset.t,el.dataset.d?{d:el.dataset.d}:null)});
  document.querySelectorAll("[data-tp]").forEach(function(el){el.placeholder=T(el.dataset.tp)});
  var st=document.getElementById("state");if(st)st.textContent=stateKey==="open"?stateV.map(function(a){return T(a[0],a[1])}).join(" "):T(stateKey);
  var go=document.getElementById("go");if(go)go.textContent=busy?T(busy[0],busy[1]):T("send");
  var ml=document.getElementById("moreList");if(ml)ml.textContent=more.length?T("picked",{n:more.length})+(moreOver?T("first5"):""):"";
  document.getElementById("lang").value=lang}
var off=-new Date().getTimezoneOffset(), offH=Math.round(off/30)/2;
var tz="UTC"+(offH>=0?"+":"")+offH;
var shift=Math.round(off/30);
var files=[null,null], more=[], moreOver=false, yn={b1:null}, sel={1:{},2:{},4:{}};
function hm(i){var m=((i%48)+48)%48;return (m>>1<10?"0":"")+(m>>1)+":"+(m%2?"30":"00")}
function msg(t){var m=$("msg");m.textContent=t||"";m.hidden=!t}
var mode="utc";
/* the grid is always one game day in UTC order (slot 0 = 00:00 UTC … 47 = 23:30 UTC); only the labels change. A local time that falls on
   the day before / after on the player's own clock is marked, so 02:00 local is never mistaken for the start of the game day */
function loc(i){var j=i+shift;return hm(j)+(j>=48?" +1d":j<0?" -1d":"")}
function grid(d){
  var box=document.querySelector('[data-day="'+d+'"]');
  var h='<div class="note">'+(mode==="utc"?T("gUtc")+(shift?T("gUtcLoc",{tz:tz}):''):T("gLoc",{tz:tz}))+(shift?T("gDay"):'')+T("gTap")+'</div><div class="grid">';
  for(var i=0;i<48;i++){h+='<button type="button" data-d="'+d+'" data-s="'+i+'">'+(mode==="utc"||!shift?hm(i):loc(i))+(shift?'<small>'+(mode==="utc"?loc(i):hm(i)+" UTC")+'</small>':'')+'</button>'}
  h+='</div><div class="tools"><button type="button" data-all="'+d+'">'+T("all")+'</button><button type="button" data-none="'+d+'">'+T("clear")+'</button>'+(d!==1?'<button type="button" data-copy="'+d+'">'+T("same")+'</button>':'')+'</div>';
  box.innerHTML=h;paint(d);
}
function paint(d){document.querySelectorAll('[data-d="'+d+'"]').forEach(function(b){b.classList.toggle("on",!!sel[d][b.dataset.s])})}
function gd(d){var a=+$("g"+d).value.replace(/[^\d.]/g,"")||0,b=+$("g"+d+"h").value.replace(/[^\d.]/g,"")||0;return Math.round((a+b/24)*100)/100}
function toUtc(d){var o=[];for(var k in sel[d])if(sel[d][k])o.push(+k);return o}
function setMode(m){mode=m;document.querySelectorAll("[data-mode]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.mode===m)});[1,2,4].forEach(grid)}
/* A picture is read and made smaller the moment it is picked, and kept in memory (2026-12-27: on Android a picked file can stop being readable
   later — the player got "[object ProgressEvent]" and was on the list without pictures). Nothing is sent before every picture is ready. */
var PREP=new WeakMap();function prep(f){if(!PREP.has(f)){var q=shrink(f);q.catch(function(){});PREP.set(f,q)}return PREP.get(f)}
function shrink(file){return new Promise(function(res,rej0){var rej=function(){rej0(new Error("read"))};var r=new FileReader();r.onerror=rej;r.onload=function(){var im=new Image();im.onerror=rej;im.onload=function(){
  var W=Math.min(1000,im.width),H=Math.round(im.height*W/im.width);if(H>2400){H=2400;W=Math.round(im.width*H/im.height)}
  var c=document.createElement("canvas");c.width=W;c.height=H;c.getContext("2d").drawImage(im,0,0,W,H);
  var q=.82,u=c.toDataURL("image/jpeg",q);while(u.length>1300000&&q>.4){q-=.12;u=c.toDataURL("image/jpeg",q)}res(u)};im.src=r.result};r.readAsDataURL(file)})}
function post(p,b){return fetch(p,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)}).then(function(r){return r.json().catch(function(){return{error:"network"}})}).catch(function(){return{error:"network"}})}
texts();[1,2,4].forEach(grid);
$("lang").onchange=function(){lang=this.value;try{localStorage.setItem("kvk-lang",lang)}catch(e){}texts();[1,2,4].forEach(grid)};
document.addEventListener("click",function(e){var t=e.target.closest("button");if(!t)return;
  if(t.dataset.mode){setMode(t.dataset.mode);return}
  if(t.dataset.s!=null){var d=t.dataset.d;sel[d][t.dataset.s]=!sel[d][t.dataset.s];paint(d)}
  else if(t.dataset.all){for(var i=0;i<48;i++)sel[t.dataset.all][i]=true;paint(t.dataset.all)}
  else if(t.dataset.none){sel[t.dataset.none]={};paint(t.dataset.none)}
  else if(t.dataset.copy){sel[t.dataset.copy]=Object.assign({},sel[1]);paint(t.dataset.copy)}
  else if(t.parentNode.dataset&&t.parentNode.dataset.yn){var k=t.parentNode.dataset.yn;yn[k]=t.dataset.v==="1";t.parentNode.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",b===t)})}
});
$("ally").onchange=function(){$("ally2").hidden=this.value!=="Other"};
document.querySelectorAll('input[data-i]').forEach(function(inp){inp.onchange=function(){var f=inp.files[0],img=inp.parentNode.querySelector("img");files[+inp.dataset.i]=f||null;img.hidden=true;if(f){msg("");prep(f).then(function(u){if(files[+inp.dataset.i]===f){img.src=u;img.hidden=false}},function(){if(files[+inp.dataset.i]===f){files[+inp.dataset.i]=null;inp.value="";msg(T("eRead"))}})}}});
$("more").onchange=function(){var me=this;more=[].slice.call(this.files,0,5);moreOver=this.files.length>5;texts();more.forEach(function(f){prep(f).catch(function(){more=more.filter(function(x){return x!==f});texts();msg(T("eRead"))})})};
$("f").onsubmit=function(e){e.preventDefault();msg("");
  var name=$("name").value.trim(),pid=$("pid").value.replace(/\D/g,""),ally=$("ally").value;
  if(!name)return msg(T("eName"));
  if(!/^\d{4,12}$/.test(pid))return msg(T("ePid"));
  if(!ally)return msg(T("eAlly"));
  var keep=!files[0]&&!files[1]&&!more.length;
  if(!keep&&(!files[0]||!files[1]))return msg(T("eShots"));
  if(yn.b1==null)return msg(T("eB1"));
  if(!toUtc(1).length&&!toUtc(2).length&&!toUtc(4).length)return msg(T("eTimes"));
  var all=keep?[]:files.concat(more),go=$("go");go.disabled=true;busy=["sending"];texts();
  var body={pid:pid,name:name,ally:ally,ally2:$("ally2").value,b1:yn.b1,g1:gd(1),g2:gd(2),g4:gd(4),h1:toUtc(1),h2:toUtc(2),h4:toUtc(4),note:$("note").value,n:all.length};
  Promise.all(all.map(function(f){return f?prep(f):null})).then(function(ready){return post("/kvk/submit",body).then(function(r){if(!r.ok)throw new Error(r.error||"error");var k=r.k,i=0;
    function next(){if(i>=all.length)return Promise.resolve();busy=["sendingPic",{i:i+1,n:all.length}];texts();var n=i++;
      /* a picture that does not arrive is sent again, up to 3 times (2026-12-27: one sign-up was on the list with its 2 pictures missing — the answers are saved first, the pictures after) */
      return Promise.resolve(ready[n]).then(function(u){var left=3;function put(){return post("/kvk/img",{pid:pid,k:k,i:n,img:u}).then(function(x){if(x&&x.ok)return x;if(--left>0&&(!x||x.error==="network"||x.error==="slow_down"))return new Promise(function(r){setTimeout(r,1500)}).then(put);throw new Error((x&&x.error)||"error")})}return put()}).then(function(){return next()})}
    return next()})}).then(function(){$("f").hidden=true;$("done").hidden=false;window.scrollTo(0,0)})
  .catch(function(err){var m=String(err&&err.message||err);msg(m==="closed"?T("closed"):m==="slow_down"?T("slow"):m==="need_shots"?T("eShots"):m==="too_big"?T("big"):m==="read"?T("eRead"):T("wrong",{m:m}));go.disabled=false;busy=null;texts()})};
post("/kvk/cfg",{}).then(function(c){var s=$("state");
  if(!c||c.error){stateKey="unavail";texts();return}
  if(!c.open){stateKey="closed";texts();return}
  var t=[];if(c.days)t.push(["prep",{d:c.days}]);if(c.until)t.push(["by",{t:new Date(c.until).toISOString().slice(0,16).replace("T"," ")}]);
  stateKey="open";stateV=t;texts();$("f").hidden=false});
})();
</script>
</main></body></html>
`;
/* ⚔️ Swordland battle results (2026-12-14, Armada via Sherry): the in-game result screen of each battle, kept under the map on 📊 Roster.
   ssres = the list (numbers only), ssres-img:<id> = the screenshot. Officers who may open 📊 Roster read; its editors add / change / delete.
   op "read": Gemini reads the numbers off the screenshot, the officer checks them before saving. Never given to the AI context. */
const SSRES_K = ["total", "control", "gather", "loot", "ko", "shrine"];
async function ssresRoute(env, stub, user, body, token, perms) {
  const op = String(body.op || "list"), u = perms && perms.users && perms.users[user.id], admin = roleOf(perms, user.id) === "admin";
  if (!admin && !(u && u.perms && u.perms.ranking && u.perms.ranking !== "none")) return json({ error: "no_access", token }, 403);
  const W = body.w === "f" ? "f" : "";
  let all = await stub.kvGet("ssres");
  if (all == null) {   // first use: the two battles of 2026-12-13 Sherry sent in chat (numbers only; the screenshots are added with ✏️ Edit)
    const S = (total, control, gather, loot, ko, shrine) => ({ total, control, gather, loot, ko, shrine });
    all = [{ id: "r20261213l1", w: "", date: "2026-12-13", leg: "1", opp: { k: "2219", tag: "DHX", name: "DivineHorizonX" }, win: 0, us: S(236957, 113962, 80480, 42515, 12027160, 234), them: S(259322, 159318, 33464, 66540, 13593200, 2123), note: "", by: { id: "", name: "Sparrow" }, at: 1797120000000 },
      { id: "r20261213l2", w: "", date: "2026-12-13", leg: "2", opp: { k: "2198", tag: "ASH", name: "BannerofVictor" }, win: 1, us: S(415743, 320375, 82752, 12616, 10052400, 2612), them: S(89743, 39817, 22040, 27886, 5219920, 0), note: "", by: { id: "", name: "Sparrow" }, at: 1797120000000 }];
    try { await stub.kvSet("ssres", all); } catch (e) {}
  }
  if (op === "list") return json({ ok: true, token, list: all.filter((x) => (x.w || "") === W) });
  if (op === "img") { const id = String(body.id || ""); if (!/^[\w-]{1,40}$/.test(id)) return json({ error: "bad request", token }, 400); return json({ ok: true, token, img: (await stub.kvGet("ssres-img:" + id)) || "" }); }
  if (!canEdit(perms, user.id, "ranking")) return json({ error: "view_only", token }, 403);
  const write = async (fn) => { try { return await fn(); } catch (e) { return json({ error: /limit|exceed|quota|allow/i.test(String(e && e.message)) ? "db_limit" : "db", detail: [String(e && e.message || e)] }, 503); } };
  if (op === "read") {
    const m = String(body.img || "").match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return json({ error: "no_image", token }, 400);
    if (m[2].length > 4_500_000) return json({ error: "too_big", token }, 413);
    const sys = "You read the result screen of the Swordland Showdown battle in the mobile game Kingshot (any UI language). Top: Victory/Failed (勝利 = victory). Two sides: LEFT (blue) and RIGHT (red), each with a kingdom number like #2189, an alliance like [NXS]NEXUS (tag in brackets, then name) and a big total score. Then five rows, left value / label / right value: Control Rewards (控制建築獲得), Gathering Rewards (採集獲得), Loot Rewards (拾取獲得), KO Rewards (擊殺敵軍獲得), Swordshrine control duration (控制聖劍祭壇時間, hh:mm:ss). Reply ONLY with JSON: {\"win\": true|false (from the LEFT side's view), \"left\": {\"kingdom\": \"2189\", \"tag\": \"NXS\", \"name\": \"NEXUS\", \"total\": 0, \"control\": 0, \"gather\": 0, \"loot\": 0, \"ko\": 0, \"shrine\": \"00:00:00\"}, \"right\": {same}}. Numbers without commas.";
    const r = await gemini(env, MODELS[0], sys, [{ role: "user", parts: [{ inlineData: { mimeType: m[1], data: m[2] } }, { text: "Read this result screen as JSON." }] }], { responseMimeType: "application/json", maxOutputTokens: 1024, temperature: 0 });
    if (r.error) return json({ error: "ai", detail: [r.error], token }, 502);
    let d = null; try { d = JSON.parse(r.answer); } catch (e) { const x = String(r.answer || "").match(/\{[\s\S]*\}/); try { d = x ? JSON.parse(x[0]) : null; } catch (y) {} }
    return d ? json({ ok: true, token, read: d }) : json({ error: "ai", detail: ["unreadable"], token }, 502);
  }
  const num = (x) => Math.max(0, Math.min(1e12, Math.round(+String(x ?? "").replace(/[^\d.]/g, "") || 0)));
  const side = (s) => Object.fromEntries(SSRES_K.map((k) => [k, num(s && s[k])]));
  if (op === "save") return write(async () => {
    const it = body.item && typeof body.item === "object" ? body.item : null; if (!it) return json({ error: "bad request", token }, 400);
    const id = /^[\w-]{1,40}$/.test(String(it.id || "")) ? String(it.id) : "r" + Date.now().toString(36);
    const o = it.opp || {};
    const clean = { id, w: W, date: /^\d{4}-\d{2}-\d{2}$/.test(String(it.date)) ? String(it.date) : new Date().toISOString().slice(0, 10), leg: ["1", "2"].includes(String(it.leg)) ? String(it.leg) : "1",
      opp: { k: String(o.k || "").replace(/\D/g, "").slice(0, 6), tag: String(o.tag || "").slice(0, 8), name: String(o.name || "").slice(0, 40) }, win: it.win ? 1 : 0,
      us: side(it.us), them: side(it.them), note: String(it.note || "").slice(0, 300), by: { id: user.id, name: user.name }, at: Date.now() };
    const old = all.find((x) => x.id === id);
    const img = String(body.img || "");
    if (img) { if (!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > 900_000) return json({ error: "too_big", token }, 413); await stub.kvSet("ssres-img:" + id, img); clean.img = 1; }
    else if (old && old.img) clean.img = 1;
    const next = [clean, ...all.filter((x) => x.id !== id)].sort((a, b) => b.date.localeCompare(a.date) || a.leg.localeCompare(b.leg)).slice(0, 300);
    await stub.kvSet("ssres", next); return json({ ok: true, token, list: next.filter((x) => (x.w || "") === W), id });
  });
  if (op === "del") return write(async () => {
    const id = String(body.id || ""); const next = all.filter((x) => x.id !== id);
    await stub.kvSet("ssres", next); try { await stub.kvSet("ssres-img:" + id, ""); } catch (e) {}
    return json({ ok: true, token, list: next.filter((x) => (x.w || "") === W) });
  });
  return json({ error: "bad op", token }, 400);
}
// 🗑 Sherry 2027-01-01: "留言板會需要可以被刪掉 … 不只是自己發出去的東西" → a switch per officer on the 👥 table ("預設我們三個管理員都可以刪除"); it needs the right to post too.
const boardMayDel = (perms, uid, mayPost) => roleOf(perms, uid) === "admin" || !!(mayPost && perms && perms.users && perms.users[uid] && perms.users[uid].bdel);
async function boardRoute(env, ctx, stub, user, body, token, mayPost, perms) {
  const op = body.op, lang = BOARD_LANGS.includes(body.lang) ? body.lang : null;
  const by = { id: user.id, name: user.name, avatar: user.avatar || "" };
  const ok = (o) => json({ ok: true, token, ...o });
  // polls: nothing changed since the page last looked → answer without touching the Durable Object
  const since = +body.since || 0, stamp = await boardStamp(env);
  if ((op === "list" || op === "get") && since && stamp && stamp <= since) return ok({ unchanged: true, stamp });
  if (op === "img") { const d = await stub.boardImg(String(body.id || "")); return d ? ok({ data: d }) : json({ error: "gone", token }, 404); }   // 🖼️ anyone who can read
  /* 😀 reactions: everyone who can read the board may react, view-only officers too */
  if (op === "react") { try {   // (stands before "write" and "p" of this function are declared → its own lookup and try / catch)
    const emo = String(body.emo || ""), p = body.post ? await stub.boardPost(String(body.post)) : null; if (!p) return json({ error: "gone" }, 404);
    if (!emo || emo.length > 16 || !/^(?:\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f)+$/u.test(emo) || !/\p{Extended_Pictographic}/u.test(emo)) return json({ error: "bad request", token }, 400);
    const t = await stub.boardReact(p.id, user.id, emo, !!body.on);
    if (t === "max") return json({ error: "rx_max", token }, 400);
    return t ? ok({ topic: t, stamp: await boardTouch(env) }) : json({ error: "gone" }, 404);
  } catch (e) { return json({ error: /limit|exceed|quota|allow/i.test(String(e && e.message)) ? "db_limit" : "db", token }, 500); } }
  if (!mayPost && op !== "list" && op !== "get" && op !== "tr" && op !== "chktr") {
    // 💬 (switch on the 👥 tab) a view-only officer may reply in a topic where someone @'d or assigned them
    let okReply = false;
    if (op === "reply" && perms && perms.cfg && perms.cfg.mReply) { const t = await stub.boardThread(String(body.id || "")); okReply = !!(t && t.posts.some((q) => q.meta && ((q.meta.m || []).includes(user.id) || (q.meta.to || []).includes(user.id)))); }
    if (!okReply) return json({ error: "view_only" }, 403);
  }   // 👁️ view-only on the 👥 table: read, nothing else
  // name + language (for @ pickers and notifications): on writes and on the first look of a visit. Reading must still work when
  // writing is impossible (daily write allowance used up), so a failure here is ignored
  if (op !== "list" && op !== "get" && op !== "tr" || body.first) { try { await stub.boardUser(by, lang); } catch (e) {} }
  const ids = (v) => (Array.isArray(v) ? v : []).map(String).filter((x) => /^\d{17,20}$/.test(x)).slice(0, 60);   // 60: room for @all
  const metaOf = (b, old, img) => { const m = { m: ids(b.mentions), to: ids(b.to) }; if (old && old.done) m.done = old.done; const im = img || (old && old.img); if (im && im.length) m.img = im; return m.m.length || m.to.length || m.done || m.img ? m : null; };
  // 🖼️ up to 4 pictures per message, already shrunk on the phone (≤ ~900 KB each)
  const saveImgs = async () => { const out = [];
    for (const u of (Array.isArray(body.images) ? body.images : []).slice(0, roleOf(perms, user.id) === "admin" ? 50 : 4)) {   // 🖼️ admins: 50, others: 4
      const v = String(u); if (!/^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v) || v.length > 900_000) continue;
      const id = rid(); await stub.boardImgPut(id, v); out.push(id); }
    return out; };
  const str = (v, max) => String(v || "").replace(/\r/g, "").trim().slice(0, max);
  const notify = (t, tx, meta) => { const p = stub.boardNotify(user.id, t.id, t.title, user.name, tx, meta); if (ctx && ctx.waitUntil) ctx.waitUntil(p); };
  // 👁️ an admin previewing as another officer sees that officer's tasks and @s
  const vid = body.as && roleOf(perms, user.id) === "admin" ? String(body.as).slice(0, 40) : user.id;
  /* 👥 the officer table decides who can be @'d or given a task: only people still on it (the fixed admins always), under the name the table shows.
     Before (found 2026-12-20, Sherry: "the @ list does not follow my changes"): everyone who had ever used the board stayed listed, under the name of their last visit. */
  const onTable = async () => { const pu = (perms && perms.users) || {}; return (await stub.boardUsers()).filter((u) => pu[u.id] || ADMIN_IDS.includes(u.id)).map((u) => (pu[u.id] && pu[u.id].name ? { ...u, name: pu[u.id].name } : u)); };
  if (op === "list") return ok({ mayDel: boardMayDel(perms, vid, vid === user.id ? mayPost : true), topics: await stub.boardList(), users: await onTable(), tasks: await stub.boardTasks(vid), ments: await stub.boardMentions(vid), rx: await stub.boardRxFor(vid, Math.max(+body.rxSince || 0, Date.now() - 14 * 864e5)), stamp: stamp || await boardTouch(env) });
  if (op === "get") { const t = await stub.boardThread(String(body.id || "")); if (t) retryTx(env, ctx, stub, t); return t ? ok({ topic: t, stamp: stamp || await boardTouch(env) }) : json({ error: "gone", token }, 404); }
  // writes: when the database refuses (allowance used up), say so clearly — the page keeps the text so nothing is lost
  const write = async (fn) => { try { return await fn(); } catch (e) { return json({ error: /limit|exceed|quota|allow/i.test(String(e && e.message)) ? "db_limit" : "db", detail: [String(e && e.message || e)] }, 503); } };
  if (op === "new") return write(async () => {
    const title = str(body.title, 120), text = str(body.text, 4000);
    if (!title || !text) return json({ error: "empty" }, 400);
    // 🌐 saved at once with the original only; "Translate for everyone" (body.tx) translates in the background
    const src = boardSrc(title + "\n" + text, lang), now = Date.now();
    const txt = { orig: text, src, ...(body.tx ? { pend: 1, pt: now } : {}) }, ttl = { orig: title, src };
    const meta = metaOf(body, null, await saveImgs()), pid = rid();
    const t = await stub.boardNew(rid(), ttl, by, pid, txt, meta, body.par ? String(body.par) : "");
    notify(t, txt, meta);
    if (body.tx) boardTxLater(env, ctx, stub, pid, title, text);
    return ok({ topic: t, translated: true, stamp: await boardTouch(env) });
  });
  if (op === "reply") return write(async () => {
    const text = str(body.text, 4000) || ((body.images || []).length ? "📷" : "");
    if (!text) return json({ error: "empty" }, 400);
    const txt = { orig: text, src: boardSrc(text, lang), ...(body.tx ? { pend: 1, pt: Date.now() } : {}) };
    const meta = metaOf(body, null, await saveImgs()), pid = rid();
    const t = await stub.boardReply(String(body.id || ""), by, pid, txt, meta);
    if (!t) return json({ error: "gone" }, 404);
    notify(t, txt, meta);
    if (body.tx) boardTxLater(env, ctx, stub, pid, "", text);
    return ok({ topic: t, translated: true, stamp: await boardTouch(env) });
  });
  /* 🌐 tr {post, to}: one post (and the topic title if it is the first post) into one language; kept, so the next reader gets it at once */
  if (op === "tr") return write(async () => {
    const to = BOARD_LANGS.includes(body.to) ? body.to : lang, pp = body.post ? await stub.boardPost(String(body.post)) : null;
    if (!pp || !to) return json({ error: "gone" }, 404);
    const t = await stub.boardThread(pp.tid), q = t && t.posts.find((x) => x.id === pp.id);
    if (!q) return json({ error: "gone" }, 404);
    const first = t.posts[0].id === q.id, needTitle = first && !t.title[to];
    let tx = q.txt[to] ? null : await boardTranslate1(env, "message", q.txt.orig, to);
    if (tx && !tx.ok) return json({ error: "tr_failed", detail: [tx.err] }, 503);
    const ti = needTitle ? await boardTranslate1(env, "title", t.title.orig, to) : null;
    const nt = await stub.boardTx1(q.id, to, tx ? tx.text : null, ti && ti.ok ? ti.text : null);
    return ok({ topic: nt, stamp: await boardTouch(env) });
  });
  const p = body.post ? await stub.boardPost(String(body.post)) : null;
  if (op === "txset") return write(async () => {   // ✍️ translations written outside, pasted by the site owner under her own post (no AI call, no quota)
    if (!p) return json({ error: "gone" }, 404);
    if (user.id !== ADMIN_IDS[0] || p.by.id !== user.id) return json({ error: "not_yours" }, 403);
    const t = await stub.boardThread(p.tid), q = t && t.posts.find((x) => x.id === p.id);
    if (!q) return json({ error: "gone" }, 404);
    const first = t.posts[0].id === q.id, tr = body.tr && typeof body.tr === "object" ? body.tr : {}, tt = first && body.tt && typeof body.tt === "object" ? body.tt : {};
    const src = BOARD_LANGS.includes(body.src) ? body.src : q.txt.src;
    await stub.boardRetx(q.id, { orig: q.txt.orig, src }, null);   // "translating" / "failed" end here; the source language is set right
    for (const l of BOARD_LANGS) {
      if (l === src) continue;
      const x = typeof tr[l] === "string" ? tr[l].trim().slice(0, 8000) : "", y = typeof tt[l] === "string" ? tt[l].trim().slice(0, 200) : "";
      if (x || y) await stub.boardTx1(q.id, l, x || null, y || null);
    }
    return ok({ topic: await stub.boardThread(p.tid), stamp: await boardTouch(env) });
  });
  if (op === "retx") return write(async () => {   // 🔁 "Translate again" under a post that is stuck on translating or failed: all languages again, in the background
    if (!p) return json({ error: "gone" }, 404);
    const t = await stub.boardThread(p.tid), q = t && t.posts.find((x) => x.id === p.id), now = Date.now();
    if (!q) return json({ error: "gone" }, 404);
    if (q.txt.pend && now - (q.txt.pt || 0) < 30000) return ok({ topic: t });   // one is running right now
    const needTitle = t.posts[0].id === q.id && t.title && Object.keys(t.title).length <= 2 ? t.title.orig : "";
    await stub.boardRetx(q.id, { orig: q.txt.orig, src: boardSrc(q.txt.orig, q.txt.src === "pt" ? "pt" : ""), pend: 1, pt: now }, null, true);
    boardTxLater(env, ctx, stub, q.id, needTitle, q.txt.orig);
    return ok({ topic: await stub.boardThread(p.tid), stamp: await boardTouch(env) });
  });
  if (op === "done") return write(async () => {   // ✅ tick / untick a task (anyone may; the name of who ticked is kept)
    if (!p) return json({ error: "gone" }, 404);
    return ok({ topic: await stub.boardDone(p.id, user.id, !!body.on), stamp: await boardTouch(env) });
  });
  if (op === "edit" || op === "del") return write(async () => {
    if (!p) return json({ error: "gone" }, 404);
    if (p.by.id !== user.id && !(op === "del" && boardMayDel(perms, user.id, mayPost))) return json({ error: "not_yours" }, 403);
    if (op === "del") return ok({ ...(await stub.boardDelete(p.id, { id: user.id, name: user.name })), stamp: await boardTouch(env) });
    const text = str(body.text, 4000), title = body.title != null ? str(body.title, 120) : "";
    if (!text) return json({ error: "empty" }, 400);
    // 🌐 saved at once; if the post had translations (or "Translate for everyone" is on) they are made again in the background,
    // so an edit never leaves old translations of the old text and never loses the translations it had
    const old = await stub.boardThread(p.tid), op0 = old && old.posts.find((x) => x.id === p.id);
    const hadTx = !!(op0 && BOARD_LANGS.some((l) => l !== op0.txt.src && op0.txt[l] && op0.txt[l] !== op0.txt.orig));
    const reTx = body.txc ? !!body.tx : (hadTx || !!body.tx), src = boardSrc((title ? title + "\n" : "") + text, lang);
    let tr = { ok: true, text: { orig: text, src, ...(reTx ? { pend: 1, pt: Date.now() } : {}) }, title: title ? { orig: title, src } : null };
    /* 🖼️ only pictures changed (2026-12-10, Sherry: adding a picture made a pasted translation be redone by the AI): when the WORDS are the same as before —
       the text without its [[imgN]] markers, and the title — every translation is kept as it is; picture markers that open the text are put in front of each
       translation too (markers elsewhere in the text are not placed: those pictures show after the translated text). No AI call. */
    const bare = (x) => String(x || "").replace(/\[\[img\d+\]\]/g, "").replace(/\s+/g, " ").trim();
    const sameWords = !!op0 && bare(op0.txt.orig) === bare(text), sameTitle = !title || (old && old.title && old.title.orig === title);
    if (sameWords && sameTitle) {
      const lead = (text.match(/^(?:\s*\[\[img\d+\]\])+/) || [""])[0].trim(), kept = { ...op0.txt, orig: text };
      for (const l of BOARD_LANGS) if (typeof kept[l] === "string" && kept[l]) { const body0 = kept[l].replace(/\[\[img\d+\]\][ \t]*/g, "").replace(/^\s+/, ""); kept[l] = lead ? lead + "\n" + body0 : body0; }
      tr = { ok: true, text: kept, title: title ? old.title : null };
    } else if (reTx) boardTxLater(env, ctx, stub, p.id, title, text);
    else if (hadTx) {   // 🌐 the writer chose not to translate again (2026-12-10): the translations it had stay as they are, only the original changes
      const kept = { ...op0.txt, orig: text, old: 1 }; delete kept.pend; delete kept.pt; delete kept.err;   // old: 1 → readers of a translation see "edited after it was translated" + 🔁 (cleared by any new translation)
      tr = { ok: true, text: kept, title: title ? (sameTitle ? old.title : { orig: title, src }) : null };
    }
    let meta = body.mentions || body.to ? metaOf(body, p.meta) : p.meta;
    if (Array.isArray(body.imgs)) {   // 🖼️ edited pictures: "id:<id>" = keep that one, a data URL = a new one; the rest are deleted
      const old = (p.meta && p.meta.img) || [], keep = [];
      for (const x of body.imgs.slice(0, roleOf(perms, user.id) === "admin" ? 50 : 4)) {
        const v = String(x);
        if (v.startsWith("id:")) { const id = v.slice(3); if (old.includes(id) && !keep.includes(id)) keep.push(id); }
        else if (/^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length <= 900_000) { const id = rid(); await stub.boardImgPut(id, v); keep.push(id); }
      }
      const gone = old.filter((id) => !keep.includes(id)); if (gone.length) await stub.boardImgDrop([{ img: gone }]);
      meta = { ...(meta || {}) }; if (keep.length) meta.img = keep; else delete meta.img;
      if (!["m", "to", "img"].some((k) => (meta[k] || []).length) && !meta.done) meta = null;
    }
    return ok({ topic: await stub.boardEdit(p.id, tr.text, title ? tr.title : null, meta), translated: true, stamp: await boardTouch(env) });
  });
  // 🗄️ deleted topics / messages (kept 400 days): admins see the list and put one back
  if (op === "bk" || op === "bkput") { if (roleOf(perms, user.id) !== "admin") return json({ error: "forbidden", token }, 403);
    if (op === "bk") return ok({ list: await stub.boardBkList() });
    return write(async () => { const r = await stub.boardBkRestore(String(body.day || "")); return r.ok ? ok({ ...r, stamp: await boardTouch(env) }) : json({ error: r.error, token }, 400); }); }
  if (op === "order") return write(async () => {   // ↕️ one place up / down (pinned topics; sub-topics) — anyone who may post
    const r = await stub.boardOrder(String(body.id || ""), +body.dir < 0 ? -1 : 1);
    if (!r) return json({ error: "gone" }, 404);
    return ok({ topic: r.par ? await stub.boardThread(r.par) : null, stamp: await boardTouch(env) });
  });
  if (op === "move") return write(async () => {   // 🗂️ put a topic under a big topic / back to the top level (anyone who may post)
    const t = await stub.boardMove(String(body.id || ""), body.par ? String(body.par) : "");
    if (t === "bad") return json({ error: "move_bad", token }, 400);
    return t ? ok({ topic: t, stamp: await boardTouch(env) }) : json({ error: "gone" }, 404);
  });
  if (op === "chk") return write(async () => {   // ☑️ things to decide: add / tick / result note / remove (anyone who may post)
    const t = await stub.boardChk(String(body.id || ""), { do: String(body.do || ""), item: body.item, on: !!body.on, text: body.text, note: body.note, lang }, user.id);
    if (!t) return json({ error: "gone" }, 404);
    return t.error ? json({ error: t.error, token }, t.error === "gone" ? 404 : 400) : ok({ topic: t, stamp: await boardTouch(env) });
  });
  /* 🌐 chktr {id, to}: every ☑️ line and result of this topic that is not in language "to" yet, in ONE AI call (numbered lines); if the answer does not
     come back with the same number of lines, nothing is kept and the page says it failed. Any reader may ask (like "tr" for a message). */
  if (op === "chktr") return write(async () => {
    const to = BOARD_LANGS.includes(body.to) ? body.to : lang, t0 = await stub.boardThread(String(body.id || ""));
    if (!t0 || !to) return json({ error: "gone" }, 404);
    const need = [];
    for (const c of t0.chk || []) { if ((c.src || "en") !== to && !(c.tr && c.tr[to])) need.push({ id: c.id, k: "t", from: c.t });
      if (c.note && (c.nsrc || "en") !== to && !(c.ntr && c.ntr[to])) need.push({ id: c.id, k: "n", from: c.note }); }
    if (!need.length) return ok({ topic: t0 });
    const part = need.slice(0, 40), r = await boardTranslate1(env, "message", part.map((x, i) => `${i + 1}. ${x.from}`).join("\n"), to);
    if (!r.ok) return json({ error: "tr_failed", detail: [r.err] }, 503);
    const lines = String(r.text || "").split(/\n+/).map((x) => x.trim()).filter(Boolean).map((x) => x.replace(/^\d+\s*[.．、)]\s*/, ""));
    if (lines.length !== part.length) return json({ error: "tr_failed", detail: ["lines " + lines.length + "/" + part.length] }, 503);
    const t = await stub.boardChkTr(t0.id, to, part.map((x, i) => ({ ...x, text: lines[i] })));
    return t ? ok({ topic: t, stamp: await boardTouch(env) }) : json({ error: "gone" }, 404);
  });
  /* ✍️ chkset {id, src, tr: {lang: {"<item id>": line, "<item id>.r": result}}}: translations of the ☑️ lines written outside and pasted by the site owner
     (no AI call, no quota) — they replace what was there for those lines and languages. */
  if (op === "chkset") return write(async () => {
    if (user.id !== ADMIN_IDS[0]) return json({ error: "not_yours" }, 403);
    let t = await stub.boardThread(String(body.id || "")); if (!t) return json({ error: "gone" }, 404);
    const tr = body.tr && typeof body.tr === "object" ? body.tr : {}, src = BOARD_LANGS.includes(body.src) ? body.src : "", by = new Map((t.chk || []).map((c) => [c.id, c]));
    for (const l of BOARD_LANGS) { const m = tr[l]; if (!m || typeof m !== "object" || l === src) continue; const got = [];
      for (const [k, v] of Object.entries(m).slice(0, 100)) { const res = k.endsWith(".r"), c = by.get(res ? k.slice(0, -2) : k); if (!c || typeof v !== "string" || !v.trim()) continue;
        if (res ? c.note : true) got.push({ id: c.id, k: res ? "n" : "t", from: res ? c.note : c.t, text: v }); }
      if (got.length) t = await stub.boardChkTr(t.id, l, got, src); }
    return ok({ topic: t, stamp: await boardTouch(env) });
  });
  if (op === "active") return write(async () => {   // 🟢 mark a topic "in progress" / take the mark off (anyone who may post)
    const t = await stub.boardAct(String(body.id || ""), !!body.on);
    return t ? ok({ topic: t, stamp: await boardTouch(env) }) : json({ error: "gone" }, 404);
  });
  if (op === "pintopic") return write(async () => {   // 📌 topic to the top of the list (anyone who may post)
    const t = await stub.boardPinTopic(String(body.id || ""), !!body.on);
    return t ? ok({ topic: t, stamp: await boardTouch(env) }) : json({ error: "gone" }, 404);
  });
  if (op === "first") return write(async () => {   // ⬆️ a message becomes the topic's description; the old description stays as a normal message (anyone who may post)
    const t = p ? await stub.boardFirst(p.tid, p.id) : null;
    return t ? ok({ topic: t, stamp: await boardTouch(env) }) : json({ error: "gone" }, 404);
  });
  if (op === "pinpost") return write(async () => {   // 📌 a message to the top of its topic (up to 5)
    const t = p ? await stub.boardPinPost(p.tid, p.id, !!body.on) : null;
    if (t === "max") return json({ error: "pin_max", token }, 400);
    return t ? ok({ topic: t, stamp: await boardTouch(env) }) : json({ error: "gone" }, 404);
  });
  if (op === "decide") return write(async () => {   // 📌 any officer can mark (or clear) the decision of a topic
    const t = await stub.boardDecide(String(body.id || ""), p ? p.id : null, by);
    return t ? ok({ topic: t, stamp: await boardTouch(env) }) : json({ error: "gone" }, 404);
  });
  return json({ error: "bad op" }, 400);
}

/* ================= Officer login with Discord =================
   The officer page sends people to /auth/discord/start → Discord's own login/approve page → /auth/discord/callback.
   We check they're on our alliance server and allowed (DISCORD_ACCESS below), then hand the page a sealed "session"
   (only this Worker can open it). /auth/me re-checks with Discord every 10 minutes, so taking someone off the list
   (or their role) locks them out on their next visit.
   Secrets: DISCORD_CLIENT_SECRET (Discord app → OAuth2), OFFICER_PASSWORD (the current officer password — the page
   still opens the officer data with it for now). */
const DISCORD = {
  client: "1559587282615402516",
  guild: "1530709485042270258",
  scope: "identify",   // no server check any more: who may log in = the 👥 table (+ ADMIN_IDS)
};
/* the three admins (Sparrow, R5, Nia): always allowed, always admin. Everyone else must be in the 👥 table (kv "perms"). */
const ADMIN_IDS = ["1547403844374368327", "1240788094672834623", "762827904341246013"];
/* view-only officers added by Sparrow (2026-10-16): put into the 👥 table with Events / Board / Map "view" if they aren't in it yet.
   After that the table is the truth — change or remove them on the 👥 tab. */
const SEED_VIEWERS = {"741447079804797041": "firebaugh", "734803550672257104": "ASHISH", "961642100150124555": "BOO", "1526789098210197638": "ELR", "216564539041251329": "flip", "1534039396461056172": "JORDAN", "1525666601456767171": "PAPA", "706153853460021341": "Tiger", "1003385592983322664": "Δйʊвιŝ"};
const VIEW_DEFAULT = { events: "view", board: "view", map: "view", plan: "none", ranking: "none", attend: "none", post: "none", watch: "none", views: "none", move: "none", hunt: "none", attack: "none", cb: "view", tr: "none", research: "none" };
/* 🛠️ which events' officer to-dos each person gets as a reminder (from Sparrow's role list, 2026-10-16) — only a starting point:
   once an admin changes someone's 🔔 on the 👥 tab, the saved list wins. Admins with no list get every event. */
const MOB = "alliance-mobilization";
const NOTIFY_DEFAULT = {
  "216564539041251329": ["bear-hunt", "viking-vengeance", "cesares-fury", MOB],              // Flip
  "961642100150124555": ["swordland-showdown", "tri-alliance-clash", "viking-vengeance", MOB], // Boo
  "1526789098210197638": ["swordland-showdown", "tri-alliance-clash", MOB],                   // ELR
  "1534039396461056172": ["swordland-showdown", "kvk", MOB],                                  // Jordan (Castle Battle = KvK's last day)
  "1525666601456767171": ["sanctuary-battle", MOB],                                           // Papa
  "741447079804797041": ["cesares-fury", MOB],                                                // Fire (firebaugh)
  "706153853460021341": [MOB], "734803550672257104": [MOB], "1003385592983322664": [MOB],    // Tiger, Ashish, Anubis
};
const cleanNotify = (a) => Array.isArray(a) ? [...new Set(a.filter((k) => typeof k === "string" && /^[a-z][a-z-]{0,39}$/.test(k)))].slice(0, 40) : undefined;
function withSeed(perms) {
  const p = perms && perms.users ? perms : { v: 2, users: {} };
  const gone = new Set(p.seedOut || []);   // removed on the 👥 tab → don't bring back
  for (const [id, name] of Object.entries(SEED_VIEWERS)) if (!p.users[id] && !gone.has(id)) p.users[id] = { name, perms: { ...VIEW_DEFAULT } };
  for (const id of ADMIN_IDS) if (p.users[id]) p.users[id].admin = true;
  for (const [id, keys] of Object.entries(NOTIFY_DEFAULT)) if (p.users[id] && !Array.isArray(p.users[id].notify)) p.users[id].notify = [...keys];
  const jo = p.users["1534039396461056172"];   // first list wrongly had Call of the Sovereign for Jordan — drop it if that list is still unchanged
  if (jo && Array.isArray(jo.notify) && jo.notify.join() === "swordland-showdown,kvk,call-of-sovereign,alliance-mobilization") jo.notify = NOTIFY_DEFAULT["1534039396461056172"].slice();
  return p;
}
/* role from the 👥 table: "admin" | "editor" (edit right on some tab) | "viewer" | null (not on the list) */
function roleOf(perms, id) {
  if (ADMIN_IDS.includes(id)) return "admin";
  const u = perms && perms.users && perms.users[id];
  if (!u) return null;
  if (u.admin) return "admin";
  return Object.values(u.perms || {}).includes("edit") ? "editor" : "viewer";
}
const canEdit = (perms, id, tab) => { const r = roleOf(perms, id); if (r === "admin") return true; const u = perms && perms.users && perms.users[id]; return !!(u && u.perms && u.perms[tab] === "edit"); };
/* (old) who may open the officer page: Discord user IDs, and/or role IDs on our server */
const DISCORD_ACCESS = {
  users: ["1547403844374368327", "1240788094672834623", "762827904341246013"],
  roles: [],
};
const SESSION_DAYS = 30, RECHECK_MS = 10 * 60000, GRACE_MS = 24 * 3600000;

/* Login tokens are sealed with a key made once and kept in KV ("session-key"), so re-pasting a secret or
   reconnecting Cloudflare never logs everyone out. Tokens sealed with the old secret-derived key still open (legacy). */
let sessionKeys = null;   // { main, legacy } cached per isolate
async function sealKeys(env) {
  if (sessionKeys) return sessionKeys;
  const imp = (raw) => crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
  const legacy = await imp(await crypto.subtle.digest("SHA-256", utf8("nxs-session|" + String(env.DISCORD_CLIENT_SECRET || "").trim())));
  let main = legacy;
  try {
    if (env.LIMITS) {
      let hex = await env.LIMITS.get("session-key");
      if (!hex || hex.length !== 64) { hex = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join(""); await env.LIMITS.put("session-key", hex); }
      main = await imp(Uint8Array.from(hex.match(/../g), (h) => parseInt(h, 16)));
    }
  } catch (e) { main = legacy; sessionKeys = null; return { main, legacy }; }   // KV hiccup: don't cache, try again next time
  return (sessionKeys = { main, legacy });
}
async function seal(env, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, (await sealKeys(env)).main, utf8(JSON.stringify(obj)));
  return b64u.enc(iv) + "." + b64u.enc(ct);
}
async function unseal(env, s) {
  const [iv, ct] = String(s || "").split(".");
  const keys = await sealKeys(env);
  for (const k of [keys.main, keys.legacy]) {
    try {
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64u.dec(iv) }, k, b64u.dec(ct));
      return JSON.parse(new TextDecoder().decode(pt));
    } catch (e) {}
  }
  return null;
}
const redirect = (url) => new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store" } });
const callbackUrl = (req) => new URL(req.url).origin + "/auth/discord/callback";

async function discordToken(req, env, params) {
  const r = await fetch("https://discord.com/api/v10/oauth2/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: DISCORD.client, client_secret: String(env.DISCORD_CLIENT_SECRET || "").trim(), ...params }),
  });
  if (!r.ok) throw new Error("token " + r.status);
  return r.json();
}
/* who is this, and are they allowed? → { ok, user } | { ok:false, why } ; throws when Discord can't be reached */
async function discordCheck(access, env) {
  const h = { Authorization: "Bearer " + access };
  const me = await fetch("https://discord.com/api/v10/users/@me", { headers: h });
  if (me.status === 401) return { ok: false, why: "expired" };
  if (!me.ok) throw new Error("me " + me.status);
  const u = await me.json();
  let m = {};   // server nickname if we can still see it (older logins); not needed to get in
  try { const mr = await fetch(`https://discord.com/api/v10/users/@me/guilds/${DISCORD.guild}/member`, { headers: h }); if (mr.ok) m = await mr.json(); } catch (e) {}
  let perms = null; try { const stub = env && env.TIMERS ? env.TIMERS.get(env.TIMERS.idFromName("all")) : null; perms = stub ? await stub.kvGet("perms") : null; } catch (e) {}
  perms = withSeed(perms);
  const allowed = !!roleOf(perms, u.id);
  const user = { id: u.id, name: m.nick || u.global_name || u.username, avatar: u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64` : "" };
  return allowed ? { ok: true, user } : { ok: false, why: "no_access", user };
}

/* is this session still good? re-asks Discord every 10 minutes (refreshing its key when needed) */
async function sessionCheck(req, env, token) {
  const s = await unseal(env, token), now = Date.now();
  if (!s || now > s.exp) return { error: "logged_out", status: 401 };
  if (now - s.chk > RECHECK_MS) {
    try {
      if (now > s.ax) { const tk = await discordToken(req, env, { grant_type: "refresh_token", refresh_token: s.rt }); Object.assign(s, { at: tk.access_token, rt: tk.refresh_token || s.rt, ax: now + (tk.expires_in || 604800) * 1000 - 60000 }); }
      const c = await discordCheck(s.at, env);
      if (!c.ok) return c.why === "expired" ? { error: "logged_out", status: 401 } : { error: c.why, status: 403, user: c.user };
      s.u = c.user; s.chk = now;
    } catch (e) {
      if (now - s.chk > GRACE_MS) return { error: "discord_unreachable", status: 503 };   // Discord briefly down: keep the last check for a day
    }
  }
  return { s };
}

async function authRoute(req, env, path, ctx) {
  if (!env.DISCORD_CLIENT_SECRET) return json({ error: "discord_secret_missing" }, 503);
  const url = new URL(req.url);
  if (path === "/auth/discord/start") {
    let back = url.searchParams.get("r") || SITE_BASE + "officer-x7k2p9.html";
    if (!back.startsWith(SITE_BASE)) back = SITE_BASE + "officer-x7k2p9.html";
    const state = await seal(env, { r: back, t: Date.now() });
    const q = new URLSearchParams({ client_id: DISCORD.client, redirect_uri: callbackUrl(req), response_type: "code", scope: DISCORD.scope, state, prompt: "none" });
    return redirect("https://discord.com/oauth2/authorize?" + q);
  }
  if (path === "/auth/discord/callback") {
    const st = await unseal(env, url.searchParams.get("state"));
    if (!st || Date.now() - st.t > 15 * 60000) return redirect(SITE_BASE + "officer-x7k2p9.html#login_error=expired");
    const back = (k) => { const u = new URL(st.r); const h = u.hash.slice(1); u.hash = k + (h ? "&to=" + encodeURIComponent(h) : ""); return redirect(u.href); };
    const code = url.searchParams.get("code");
    if (!code) return back("login_error=cancelled");
    try {
      const tk = await discordToken(req, env, { grant_type: "authorization_code", code, redirect_uri: callbackUrl(req) });
      const c = await discordCheck(tk.access_token, env);
      if (!c.ok) return back("login_error=" + c.why);
      const now = Date.now();
      const session = await seal(env, { u: c.user, at: tk.access_token, rt: tk.refresh_token, ax: now + (tk.expires_in || 604800) * 1000 - 60000, chk: now, exp: now + SESSION_DAYS * 86400000 });
      return back("login=" + session);
    } catch (e) { return back("login_error=discord"); }
  }
  if (path === "/auth/me" || path === "/sync" || path === "/sync/forget" || path === "/board" || path === "/attend" || path === "/ssres" || path === "/plans" || path === "/rewards" || path === "/perms" || path === "/directed" || path === "/secret" || path === "/ws" || path === "/kvkadm" || path === "/cases" || path === "/polls" || path === "/rtbook" || path === "/obs") {
    if (req.method !== "POST" || req.headers.get("Origin") !== SITE_ORIGIN) return json({ error: "forbidden" }, 403);
    let body; try { body = await req.json(); } catch (e) { return json({ error: "bad request" }, 400); }
    const c = await sessionCheck(req, env, body.token);   // Discord login only (the officer password alone no longer opens anything)
    if (c.error) return json({ error: c.error, user: c.user }, c.status);
    const s = c.s, token = s.pw ? undefined : await seal(env, s);
    const stub = env.TIMERS ? env.TIMERS.get(env.TIMERS.idFromName("all")) : null;
    // ✏️ the name shown on the site can be changed (👥 table / the name at the top of the officer page); the Discord name stays underneath
    let u = s.u;
    if (stub && !s.pw) { try { const nm = await stub.nameOf(s.u.id); if (nm && nm !== s.u.name) u = { ...s.u, name: nm, discordName: s.u.name }; } catch (e) {} }
    const perms = withSeed(stub ? await stub.kvGet("perms") : null), role = roleOf(perms, s.u.id);
    if (path === "/auth/me" && stub && role) {   // 👥 "last seen": who has logged in, and when (written at most once an hour per person)
      try { const seen = (await stub.kvGet("seen")) || {}; const now = Date.now(); if (!seen[s.u.id] || now - seen[s.u.id] > 3600000) { seen[s.u.id] = now; await stub.kvSet("seen", seen); } } catch (e) {}
      try { await stub.boardUser({ id: s.u.id, name: s.u.name, avatar: s.u.avatar || "" }, null); } catch (e) {}   // 🖼️ Discord picture (written only when it changes)
    }
    /* 💌 Little Sparrow's personal message: "already shown" is kept here by Discord id, not only in the browser (the browser's own memory gets
       cleared or is another device, and the message came back — a member, 2026-11-27). Only an id → 1 map; nothing of the message itself. */
    let mr = false;
    if (path === "/auth/me" && stub && role) { try { const R = (await stub.kvGet("msgread")) || {}; if (body.msgRead === true && !R[s.u.id]) { R[s.u.id] = 1; await stub.kvSet("msgread", R); } mr = !!R[s.u.id]; } catch (e) {} }
    /* 📣 a message Little Sparrow gives every officer once (a new feature…): which one this person saw last, by its version name */
    let mv = "";
    if (path === "/auth/me" && stub && role) { try { const V = (await stub.kvGet("msgver")) || {}, v = String(body.msgVer || ""); if (/^[\w-]{1,40}$/.test(v) && V[s.u.id] !== v) { V[s.u.id] = v; await stub.kvSet("msgver", V); } mv = V[s.u.id] || ""; } catch (e) {} }
    if (path === "/auth/me") {
      if (!env.OFFICER_PASSWORD) return json({ error: "officer_password_missing", user: u }, 503);
      if (!role) return json({ error: "no_access", user: u }, 403);
      // 👁️ viewers never get the password (it also opens the GitHub key for saving): only the data key, to read
      if (role === "viewer") { const dk = stub ? await stub.kvGet("dk") : null; return json({ ok: true, user: u, role, dk: dk && dk.k || null, token, mr, mv }); }
      return json({ ok: true, user: u, role, pw: String(env.OFFICER_PASSWORD).trim(), token, mr, mv, needDk: !!stub && !(await stub.kvGet("dk")) });
    }
    if (!stub) return json({ error: "push_not_set_up" }, 503);
    if (path === "/board") return boardRoute(env, ctx, stub, u, body, token, canEdit(perms, s.u.id, "board"), perms);
    if (path === "/ssres") return ssresRoute(env, stub, u, body, token, perms);
    if (path === "/kvkadm") return kvkRoute(stub, u, body, token, perms, env);
    if (path === "/cases") return casesRoute(env, ctx, stub, u, body, token, false, perms);
    if (path === "/polls") return pollRoute(env, ctx, stub, u, body, token, perms);
    if (path === "/rtbook") return rtBookRoute(stub, u, body, token, perms);
    if (path === "/obs") return obsRoute(env, stub, u, body, token, perms);
    if (path === "/attend") return attendRoute(env, stub, u, body, token, canEdit(perms, s.u.id, "attend"), perms);
    if (path === "/plans") return plansRoute(env, stub, u, body, token, perms);
    if (path === "/rewards") return rewardsRoute(stub, u, body, token, perms);
    if (path === "/perms") return permsRoute(stub, u, body, token, role);
    if (path === "/ws") return wsRoute(stub, s.u, body, token, role, perms);
    if (path === "/secret") return secretRoute(env, stub, u, body, token, canEdit(perms, s.u.id, "post"), role);
    if (path === "/directed") {   // 👤 to-dos sent only to chosen officers (Events editor "Only remind"): the Worker sends them, no phone set-up needed
      if (!canEdit(perms, s.u.id, "events")) return json({ error: "view_only", token }, 403);
      const now = Date.now();
      const items = (Array.isArray(body.items) ? body.items : []).filter((x) => x && Number(x.at) > now - 60000 && Number(x.at) < now + 30 * 86400000 && Array.isArray(x.uids)).slice(0, 120)
        .map((x) => ({ id: "dr-" + String(x.id).replace(/[^\w-]/g, "").slice(0, 36), at: Math.round(Number(x.at)), uids: x.uids.map(String).filter((v) => /^\d{15,21}$/.test(v)).slice(0, 20),
          title: Object.fromEntries(Object.entries(x.title || {}).filter(([l]) => /^[a-z]{2}$/.test(l)).map(([l, v]) => [l, String(v).slice(0, 80)])),
          body: Object.fromEntries(Object.entries(x.body || {}).filter(([l]) => /^[a-z]{2}$/.test(l)).map(([l, v]) => [l, String(v).slice(0, 200)])) })).filter((x) => x.uids.length);
      return json({ ok: true, token, ...(await stub.directedSave(items)) });
    }
    if (path === "/sync/forget") { if (body.sub && body.sub.endpoint) await stub.forget(String(body.sub.endpoint)); return json({ ok: true }); }
    const st = body.state && typeof body.state === "object" ? body.state : {};
    try { return json({ ok: true, user: s.u, token, state: await stub.syncMerge(s.u.id, st) }); }
    catch (e) { return json({ error: "too_big" }, 413); }
  }
  return json({ error: "not found" }, 404);
}

/* 🎮 LIVE OUTPOSTS from the Worker's cron (same as scripts/fetch-outposts.js): { at, checked, o: { "x,y": [state, tag, end, name] } } in KV "op-live".
   "at" changes only when something changed; "checked" every run, so the page can tell the reading is alive. */
async function opLiveFetch(env) {
  if (!env.MIGHTPULSE_API_KEY) return;
  const get = async () => { const r = await fetch("https://api.mightpulse.com/v1/kingdoms/2189/outposts?wait=40", { headers: { Authorization: `Bearer ${env.MIGHTPULSE_API_KEY}` } }); return { status: r.status, body: await r.json().catch(() => null) }; };
  let r = await get();
  if (r.status === 200 && r.body && r.body.fresh === false) { await new Promise((z) => setTimeout(z, Math.min(30, r.body.retry_after || 10) * 1000)); const r2 = await get(); if (r2.status === 200) r = r2; }
  if (r.status !== 200 || !r.body || !Array.isArray(r.body.outposts)) return;
  const o = {};
  for (const p of r.body.outposts) o[p.x + "," + p.y] = [p.verified === false ? "unknown" : p.state || "unknown", (p.owner && p.owner.abbr) || "", p.end_time || 0, (p.owner && p.owner.name) || ""];
  let old = {}; try { old = JSON.parse((await env.LIMITS.get("op-live")) || "{}"); } catch (e) {}
  const now = new Date().toISOString(), same = JSON.stringify(o) === JSON.stringify(old.o || {});
  /* KV allows 1,000 writes a day on the free plan (shared with AI question counts, board and plan stamps). At a 10-minute cron an unconditional write
     here was 144 of them a day; now it writes only when an Outpost changed, or once an hour so "checked" still shows the reading is alive (2026-12-10). */
  if (same && old.checked && Date.now() - Date.parse(old.checked) < 3600000) return;
  await env.LIMITS.put("op-live", JSON.stringify({ at: same ? old.at || now : now, checked: now, o }));
}

/* 🛟 ATTENDANCE RESCUE (Sherry 2026-12-08: 11/1 Legion 1 had disappeared, no backup existed yet). Runs once from the cron when RESCUE.id is set and not done:
   lock writes (KV "rescue-lock", every POST answers 503 and reminders wait) → copy every table to KV → note "now" → roll the storage back to RESCUE.t →
   read the attendance lists → roll forward to "now" → check every table matches the copy (if not: roll to "now" again, then put the copy back) →
   lists missing now go back in, overwritten ones are kept for 🗄️ Restore → unlock. Status (counts and list titles only, no names) in KV "rescue-status", GET /rescue-status. */
const RESCUE = { id: "2026-12-15ws", t: Date.parse("2026-12-15T11:20:00Z"), ws: ADMIN_IDS[0] };   // 2026-12-15: Sparrow's workspace notes deleted from 📝 "My own things" (they were the same notes as 📝 event notes) — notes missing now go back in; nothing else changes. Earlier run: "2026-12-08a" (attendance, 2026-11-08 12:00)
async function attRescue(env) {
  if (!RESCUE.id || !env.LIMITS || !env.TIMERS) return;
  const st0 = await env.LIMITS.get("rescue-status", "json"); if (st0 && st0.id === RESCUE.id && st0.step !== "start") return;
  const ok = (st) => env.LIMITS.put("rescue-status", JSON.stringify({ id: RESCUE.id, at: new Date().toISOString(), ...st }));
  const stub = () => env.TIMERS.get(env.TIMERS.idFromName("all"));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  await env.LIMITS.put("rescue-lock", "1", { expirationTtl: 900 });
  await ok({ step: "start" });
  await new Promise((r) => setTimeout(r, 65000));   // KV can take up to 60 s to reach every place the Worker runs
  let dump, counts, sig, bm;
  try {   // nothing has been rolled back yet: on any problem here, stop and unlock
    const s = stub(); dump = await s.rsDump(); counts = await s.rsCounts(); sig = await s.rsSig();
    const txt = JSON.stringify(dump); if (txt.length > 24e6) throw new Error("copy too big: " + txt.length);
    await env.LIMITS.put("rescue-dump", txt, { expirationTtl: 30 * 86400 });
    bm = await s.rsBookmarks(RESCUE.t); if (!bm || !bm.now || !bm.old) throw new Error("no bookmark");
    await env.LIMITS.put("rescue-bm", JSON.stringify(bm), { expirationTtl: 30 * 86400 });
  } catch (e) { await ok({ step: "stopped", rolledBack: false, err: String(e && e.message || e).slice(0, 300) }); await env.LIMITS.delete("rescue-lock"); return; }
  let rows = null, err = "";
  try { await stub().rsGo(bm.old); } catch (e) {}
  try { rows = RESCUE.ws ? await stub().rsWsGet(RESCUE.ws) : await stub().rsAtt(); } catch (e) { err = "read: " + (e && e.message); }
  for (let i = 0; i < 3; i++) { try { await stub().rsGo(bm.now); } catch (e) {} let back = false; try { back = same(await stub().rsSig(), sig); } catch (e) {} if (back) break; }
  let back = false; try { back = same(await stub().rsSig(), sig); } catch (e) {}
  let loaded = false;
  if (!back) { try { loaded = await stub().rsLoad(dump); back = same(await stub().rsCounts(), counts); } catch (e) { err += " load: " + (e && e.message); } }
  let res = { back: 0, kept: 0, out: [] };
  if (back && rows) { try { res = RESCUE.ws ? await stub().rsWsPut(RESCUE.ws, rows) : await stub().rsPut(rows, "rescue:" + new Date(RESCUE.t).toISOString()); } catch (e) { err += " put: " + (e && e.message); } }
  await ok({ step: "done", returned: back, fromCopy: loaded, oldLists: rows ? (RESCUE.ws ? (rows.items || []).length : rows.length) : null, put: res.back, kept: res.kept, lists: res.out, err: err.slice(0, 300) });
  await env.LIMITS.delete("rescue-lock");
}
