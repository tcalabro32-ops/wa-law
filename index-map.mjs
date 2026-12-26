import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const map = {};
P.forEach((p, i) => { if (p.a === "criminal") map[p.c + " " + p.s] = i; });
console.log(JSON.stringify(map));
