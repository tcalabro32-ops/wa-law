import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const have = new Set(P.filter((p) => p.c === "rta").map((p) => p.s.slice(2)));
for (const n of ["55", "64AC", "64B", "67A", "67AD", "68A", "79", "81G", "80CA"]) console.log(n, have.has(n));
const keys = {};
for (const p of P) if (p.a === "traffic") keys[p.c] = (keys[p.c] || 0) + 1;
console.log(JSON.stringify(keys), P.filter((p) => p.a === "traffic").length);
