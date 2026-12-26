import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
let n = 0;
for (let i = 181; i < 439 && n < 40; i += 7) {
  const p = P[i];
  if (!p || p.a !== "criminal") continue;
  console.log(p.s + " :: " + p.h);
  console.log("   " + p.pl.slice(0, 160));
  n++;
}
