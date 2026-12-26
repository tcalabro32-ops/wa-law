import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const by = {};
for (const p of P) by[p.a] = (by[p.a] || 0) + 1;
console.log("total", P.length, JSON.stringify(by));
const blankOther = P.filter((p) => p.a !== "criminal" && (!p.pl || !p.pen || !p.el?.length));
console.log("non-criminal blanks", blankOther.length);
console.log("dup sections", P.filter((p, i) => P.findIndex((q) => q.a === p.a && q.c === p.c && q.s === p.s) !== i).length);
