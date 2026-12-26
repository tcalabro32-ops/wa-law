import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const d = new JSDOM(readFileSync("public/index.html", "utf8"), { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
for (const p of d.window.eval("P")) if (p.a === "tenancy") console.log("\n### " + p.s + " | " + p.h + "\n" + p.q.replace(/\s+/g, " "));
