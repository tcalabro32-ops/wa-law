import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const COMP = dom.window.eval("COMP");

const show = process.argv.slice(2).map(Number);
for (const i of show) {
  const p = P[i];
  if (!p) { console.log(i, "MISSING"); continue; }
  console.log("\n# " + i + "  " + p.a + " | " + COMP[p.c][0] + " " + p.s + " | " + p.h);
  console.log("Q: " + p.q);
  console.log("P: " + p.pl);
  if (p.tr) console.log("T: " + p.tr);
}
