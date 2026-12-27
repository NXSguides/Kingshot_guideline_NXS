#!/usr/bin/env node
/* Lays the 7 extra languages of the public 🧭 Attack vs Defense report (scripts/research-i18n/growth-direction.js) into
   data/research-i18n.js: the T keys the 🦸 Heroes report did not need, and the 🌳 milestones (RD). Run again after changing
   growth-direction.js:  node scripts/research-i18n/merge-growth.js                                                        */
const fs = require("fs"), path = require("path");
const file = path.join(__dirname, "../../data/research-i18n.js"), src = fs.readFileSync(file, "utf8");
const head = src.slice(0, src.indexOf("window.RESEARCH_T"));
const w = {}; new Function("window", src)(w);
const R = w.RESEARCH_T, add = require("./growth-direction.js");
R.hr.RD = R.hr.RD || {};
for (const [l, o] of Object.entries(add)) { R.hr.T[l] = { ...(R.hr.T[l] || {}), ...o.T }; R.hr.RD[l] = o.RD; }
fs.writeFileSync(file, head + "window.RESEARCH_T = " + JSON.stringify(R) + ";\n");
console.log("research-i18n: 🧭 report merged for " + Object.keys(add).join(" "));
