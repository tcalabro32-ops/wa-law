import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const CR = P.filter((p) => p.a === "criminal");

const ell = CR.filter((p) => /…$/.test(p.pen));
const start = CR.filter((p) => /^(?:[,;.]|\s)/.test(p.pen));
const short = CR.filter((p) => p.pen.length < 12);
const nod = CR.filter((p) => !/[.;]$/.test(p.pen));
console.log("ellipsis", ell.length, "oddstart", start.length, "short", short.length, "nopunct", nod.length);
for (const p of [...ell, ...start, ...short].slice(0, 25)) console.log("|", p.s, "|", p.pen);
console.log("--- samples");
let n = 0;
for (let i = 180; i < 439 && n < 12; i += 21, n++) console.log(P[i].s, "|", P[i].pen);
