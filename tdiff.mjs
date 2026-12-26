import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const head = execSync("git show HEAD:public/index.html", { maxBuffer: 1 << 28 }).toString();
const d1 = new JSDOM(head, { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
const d2 = new JSDOM(readFileSync("public/index.html", "utf8"), { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
const before = d1.window.eval("P").filter((p) => p.a === "traffic");
const now = new Set(d2.window.eval("P").filter((p) => p.a === "traffic").map((p) => p.c + " " + p.s));
for (const p of before) if (!now.has(p.c + " " + p.s)) console.log("MISSING", p.c, p.s, "|", p.h);
