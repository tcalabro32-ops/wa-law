import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const CR = P.filter((p) => p.a === "criminal");
console.log("criminal", CR.length, "emptyEl", CR.filter((p) => !p.el || !p.el.length).length, "emptyPen", CR.filter((p) => !p.pen).length);
console.log("check", CR.every((p) => p.pl && p.pl.length > 30 && p.el.length && p.pen));
console.log("P===RAW?", P.length, dom.window.eval("RAW").length);
const i = P.findIndex((p) => p.s === "s 49" && p.c === "rta");
console.log("idx", i, JSON.stringify(P[i]).slice(0, 200));
