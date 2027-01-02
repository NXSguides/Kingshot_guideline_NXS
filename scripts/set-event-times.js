// ⏱️ One event's times (UTC) into data/event-times.json — started by the Discord bot through the workflow event-times.yml
// (the bot has no way to write a site file itself). KEY = the event, VALUE = JSON { times: ["HH:MM"], timeDays?: [n | null], tags?: ["NXS" | "nxs" | "nXs" | ""] }
// exactly what the ⏰ time fields of 📅 Events save. Anything that does not look like that is refused; nothing else in the file is touched.
const fs = require("fs");
const FILE = "data/event-times.json", KEYS = ["viking-vengeance", "cesares-fury", "swordland-showdown", "tri-alliance-clash"];
const key = String(process.env.KEY || ""), bad = (why) => { console.error("refused: " + why); process.exit(1); };
if (!KEYS.includes(key)) bad("event");
let v; try { v = JSON.parse(process.env.VALUE || ""); } catch (e) { bad("value"); }
const T = v && v.times, n = Array.isArray(T) ? T.length : 0;
if (!n || n > 12 || !T.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) bad("times");
if (v.timeDays != null && !(Array.isArray(v.timeDays) && v.timeDays.length === n && v.timeDays.every((d) => d === null || (Number.isInteger(d) && d >= 1 && d <= 14)))) bad("days");
if (v.tags != null && !(Array.isArray(v.tags) && v.tags.length === n && v.tags.every((g) => ["NXS", "nxs", "nXs", "L1", "L2", "L3", ""].includes(g)))) bad("tags");
const ET = JSON.parse(fs.readFileSync(FILE, "utf8")), set = (box, val) => { if (val) (ET[box] = ET[box] || {})[key] = val; else if (ET[box]) delete ET[box][key]; };
ET[key] = T;
set("timeDays", v.timeDays && v.timeDays.some((d) => d != null) ? v.timeDays.map((d) => d ?? ((ET.days || {})[key] || 1)) : null);
set("tags", v.tags && v.tags.some(Boolean) ? v.tags : null);
fs.writeFileSync(FILE, JSON.stringify(ET) + "\n");
console.log("saved " + key + ": " + n + " time(s)");
