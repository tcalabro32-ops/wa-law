import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
for (const s of ["s 60", "s 61", "s 64", "s 49"]) {
  const p = P.find((x) => x.c === "rta" && x.s === s);
  console.log(s, "pl:", JSON.stringify(p.pl.slice(0, 70)), "tr:", JSON.stringify((p.tr || "").slice(0, 50)));
}
