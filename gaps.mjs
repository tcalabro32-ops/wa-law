import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const have = new Set(P.filter((p) => p.c === "code").map((p) => p.s.replace("s ", "")));

const text = readFileSync("code.txt", "utf8");
const re = /(?:^|\s)(\d+[A-Z]{0,3})\s*\.\s*([A-Z][^.]{2,90})/g;
let m;
const missing = [];
while ((m = re.exec(text))) {
  if (m.index < 36000) continue;
  if (!have.has(m[1]) && !missing.some((x) => x[0] === m[1])) missing.push([m[1], m[2].trim()]);
}
for (const [n, t] of missing) console.log(n + " | " + t);
console.log("missing", missing.length, "have", have.size);
