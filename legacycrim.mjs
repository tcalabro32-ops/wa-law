import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
P.forEach((p, i) => {
  if (p.a === "criminal" && p.c !== "code" && p.c !== "crim") console.log(i, p.c, p.s, "|", p.h);
});
