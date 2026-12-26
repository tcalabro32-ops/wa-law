import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
P.forEach((p, i) => {
  if (p.a !== "traffic" || p.c !== "rta") return;
  if (p.pl) return;
  console.log("\n# " + i + " " + p.s + " | " + p.h);
  console.log("Q " + p.q.slice(0, 260));
  console.log("PEN " + p.pen.slice(0, 160));
});
