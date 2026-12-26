import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
for (const key of ["s 530", "s 532"]) {
  const p = P.find((x) => x.s === key && x.c === "code");
  console.log(key, "PL:", p.pl.slice(0, 90));
  const q = p.q;
  const stop = q.search(/(?:shall be|is|are) guilty|commits (?:a crime|an offence)/i);
  const head = stop > 0 ? q.slice(0, stop) : q;
  console.log(key, "hasWho", /\bwho\b/i.test(head), "headStart", JSON.stringify(head.slice(0, 60)));
}
