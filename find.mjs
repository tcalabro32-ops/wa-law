import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const COMP = dom.window.eval("COMP");

const terms = process.argv.slice(2);
for (const t of terms) {
  const re = new RegExp(t, "i");
  const hits = P.map((p, i) => ({ i, p })).filter((x) => re.test(x.p.h) || re.test(x.p.q));
  console.log("== " + t + " (" + hits.length + ")");
  for (const h of hits.slice(0, 8)) console.log("   " + h.i + " " + h.p.a + " | " + COMP[h.p.c][0] + " " + h.p.s + " | " + h.p.h);
}
