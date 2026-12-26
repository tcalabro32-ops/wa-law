import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
P.forEach((p, i) => {
  if (p.a !== "criminal") return;
  if (!/imprison|fine|\$|penalt|year|life|punish|see s|See s|no penalty|No penalty|right/i.test(p.pen)) console.log(i, p.s, "::", p.pen);
});
