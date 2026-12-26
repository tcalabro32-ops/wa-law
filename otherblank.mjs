import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const by = {};
for (const [i, p] of P.entries()) {
  if (p.a === "criminal") continue;
  const miss = [!p.pl && "pl", !p.pen && "pen", !p.el?.length && "el"].filter(Boolean);
  if (miss.length) by[p.a] = (by[p.a] || 0) + 1;
}
console.log(JSON.stringify(by));
const sample = P.map((p, i) => [i, p]).filter(([, p]) => p.a !== "criminal" && (!p.pl || !p.pen || !p.el?.length)).slice(0, 6);
for (const [i, p] of sample) console.log(i, p.a, p.c, p.s);
