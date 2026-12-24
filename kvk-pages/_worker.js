/* Front for the KvK sign-up page on Cloudflare Pages (neutral address, e.g. <name>.pages.dev).
   It shows nothing of its own: "/" shows the Worker's /kvk page and /kvk/* goes to the Worker, through a service binding named NXS
   (Pages project → Settings → Bindings → Service binding: NXS → nxs-ai). The players' browser never sees the Worker's address.
   Upload this folder as the Pages project (Upload assets). After adding or changing the binding, upload it again so it takes effect. */
export default {
  async fetch(req, env) {
    if (!env.NXS) return new Response("This page is not set up yet.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    const u = new URL(req.url), path = u.pathname === "/" || u.pathname === "/index.html" ? "/kvk" : u.pathname;
    if (path !== "/kvk" && !path.startsWith("/kvk/")) return new Response("Not found", { status: 404 });
    const base = "https://kvk.internal", h = new Headers();
    h.set("Content-Type", req.headers.get("Content-Type") || "application/json");
    h.set("X-KVK-IP", req.headers.get("CF-Connecting-IP") || "");
    if (req.method === "POST") h.set("Origin", req.headers.get("Origin") === u.origin ? base : "x");   // the Worker only takes calls from "its own" page
    const r = await env.NXS.fetch(new Request(base + path, { method: req.method, headers: h, body: req.method === "POST" ? await req.text() : undefined }));
    const out = new Headers(r.headers); out.set("X-Robots-Tag", "noindex, nofollow"); out.set("Referrer-Policy", "no-referrer");
    return new Response(r.body, { status: r.status, headers: out });
  },
};
