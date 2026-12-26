import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");

for (const i of process.argv.slice(2).map(Number)) {
  const p = P[i];
  if (!p) { console.log(i, "MISSING"); continue; }
  console.log("\n# " + i + " " + p.s);
  console.log("P: " + p.pl);
  console.log("E: " + (p.el || []).join(" | "));
  console.log("PEN: " + p.pen);
  console.log("W: " + p.wear);
}
