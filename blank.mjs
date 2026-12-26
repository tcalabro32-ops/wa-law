import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const bad = P.map((p, i) => [i, p]).filter(([, p]) => p.a === "criminal" && (!p.pl || !p.el.length || !p.pen || !p.wear));
console.log("blank", bad.length);
for (const [i, p] of bad) console.log(i, p.s, "|pl", p.pl.length, "|el", p.el.length, "|pen", p.pen.length, "|wear", p.wear.length);
