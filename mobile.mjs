import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  url: "http://localhost/",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  beforeParse(w) {
    w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    w.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  },
});
const w = dom.window;
const doc = w.document;
const mode = doc.body.className || doc.documentElement.className;
console.log("mode class", JSON.stringify(mode));
console.log("default simple", /simple/.test(doc.body.className + doc.documentElement.className) || w.eval("readMode()") === "simple");
const tiles = doc.querySelectorAll("#tiles .tile").length;
console.log("tiles", tiles);
console.log("search box", !!doc.querySelector("#q, input[type=search]"));
console.log("az strip", doc.querySelectorAll("#az a, #az button").length);
const P = w.eval("P");
const i = P.findIndex((p) => p.a === "land");
w.eval("openRecord(" + i + ")");
const card = doc.getElementById("r-" + i);
console.log("card renders", !!card, "simple pane", !!card.querySelector(".plain"));
// every area reachable from a tile
const areas = new Set(P.map((p) => p.a));
let missing = 0;
for (const a of areas) {
  const t = doc.querySelector('#tiles .tile[data-a="' + a + '"]');
  if (!t) { missing++; console.log("no tile", a); }
}
console.log("areas", areas.size, "missing tiles", missing);
