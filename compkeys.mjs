import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const COMP = dom.window.eval("COMP");
for (const k of ["rta", "rtaa", "rtc", "fpi"]) console.log(k, "=>", COMP[k]?.[0], COMP[k]?.[3]);
const P = dom.window.eval("P");
const byC = {};
for (const p of P) byC[p.c] = (byC[p.c] || 0) + 1;
console.log(JSON.stringify(byC));
