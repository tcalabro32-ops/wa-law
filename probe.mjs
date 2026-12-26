import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
console.log(JSON.stringify(P[0], null, 1));
console.log("empty el overall", P.filter((p) => Array.isArray(p.el) && !p.el.length).length);
console.log("el sample types", [...new Set(P.map((p) => typeof p.el))]);
