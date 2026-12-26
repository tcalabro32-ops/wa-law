import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { JSDOM } from "jsdom";
const head = execSync("git show HEAD:public/index.html", { maxBuffer: 1 << 28 }).toString();
const dom0 = new JSDOM(head, { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
for (const p of dom0.window.eval("P")) if (p.c === "fpi") console.log("HEAD fpi", p.s, p.h);
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
for (const p of dom.window.eval("P")) if (p.c === "fpi") console.log("NOW fpi", p.s, p.h);
