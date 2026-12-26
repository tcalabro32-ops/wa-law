import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const from = Number(process.argv[2] || 0);
const to = Number(process.argv[3] || P.length);
P.slice(from, to).forEach((p, k) => {
  if (p.a !== "criminal") return;
  console.log((from + k) + "|" + p.s + "|" + p.h + "|" + p.q.slice(0, 420).replace(/\s+/g, " "));
});
