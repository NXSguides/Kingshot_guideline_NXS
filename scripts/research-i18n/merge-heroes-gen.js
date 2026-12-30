#!/usr/bin/env node
/* Lays the 7 extra languages of the public 🧬 Heroes across generations report (heroes-gen.js) and the hero names (data/terms.js) into
   data/research-i18n.js, and checks every text against the English one in js/officer/hx.js (same keys, same list lengths, same {hero} marks).
   Run again after changing heroes-gen.js:  node scripts/research-i18n/merge-heroes-gen.js                                                  */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "../.."), file = path.join(root, "data/research-i18n.js"), src = fs.readFileSync(file, "utf8");
const head = src.slice(0, src.indexOf("window.RESEARCH_T")), w = {}; new Function("window", src)(w);
const c = vm.createContext({}); vm.runInContext(fs.readFileSync(path.join(root, "data/terms.js"), "utf8") + ";globalThis.R=TERMS.flatMap((x)=>x.rows);globalThis.G=TERM_LANGS", c);
const hx = fs.readFileSync(path.join(root, "js/officer/hx.js"), "utf8"), box = vm.createContext({ window: {} });
vm.runInContext(hx.slice(hx.indexOf("const NAMES"), hx.indexOf("const LI")) + ";globalThis.N=NAMES", box);
vm.runInContext(hx.slice(hx.indexOf("const T = {"), hx.indexOf("const L = ()")) + ";globalThis.E=T.en", box);
const add = require("./heroes-gen.js"), skip = ["none", "wOp", "srcH", "srcs"], bad = [];
const marks = (s) => [...new Set(String(s).match(/\{\w+\}/g) || [])].sort().join();
const cmp = (l, p, e, x) => { if (x === undefined) return bad.push(l + " " + p + " missing"); if (e && typeof e === "object") { if (Object.keys(e).length !== Object.keys(x).length) bad.push(l + " " + p + " length"); for (const k in e) cmp(l, p + "." + k, e[k], x[k]); } else if (marks(e) !== marks(x)) bad.push(l + " " + p + " marks " + marks(e) + " / " + marks(x)); };
const T = {}, HN = {};
for (const l in add) { for (const k in box.E) if (!skip.includes(k)) cmp(l, k, box.E[k], add[l][k]);
  T[l] = add[l]; HN[l] = {}; const i = c.G.indexOf(l);
  for (const id in box.N) { const r = c.R.find((x) => x[0] === box.N[id][0] && x[i] && x[i] !== "—"); if (r) HN[l][id] = r[i]; else bad.push(l + " no name " + id); } }
if (bad.length) { console.error("❌ " + bad.join("\n❌ ")); process.exit(1); }
w.RESEARCH_T.hx = { T, HN };
fs.writeFileSync(file, head + "window.RESEARCH_T = " + JSON.stringify(w.RESEARCH_T) + ";\n");
console.log("research-i18n: 🧬 report merged for " + Object.keys(add).join(" "));
