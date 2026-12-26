import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
for (const p of dom.window.eval("P")) if (p.a === "traffic" && (!p.pen || p.pen.length <= 3)) console.log(p.c, p.s, JSON.stringify(p.pen));
