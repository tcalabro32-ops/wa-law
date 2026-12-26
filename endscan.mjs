import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const P = dom.window.eval("P");
const bad = P.filter((p) => p.a === "criminal" && /\b(?:he|she|it|they|him|her)\s*\.$/.test(p.pl));
console.log("dangling", bad.length);
for (const p of bad) console.log(p.s, "|", p.pl.slice(-60));
const subs = P.filter((p) => p.a === "criminal" && /^You commit this offence where:/.test(p.pl));
console.log("where-form", subs.length);
for (const p of subs.slice(0, 10)) console.log("  ", p.s, p.pl.slice(0, 90));
