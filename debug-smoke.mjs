import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const html = readFileSync("./public/index.html", "utf8");
const dom = new JSDOM(html, {
  runScripts: "dangerously",
  url: "http://localhost/",
  pretendToBeVisual: true,
  beforeParse(w) {
    w.scrollTo = () => {};
    w.Element.prototype.scrollIntoView = () => {};
  },
});
const { document } = dom.window;
const errors = [];
dom.window.addEventListener("error", (e) => errors.push(e.message));

const ok = [];
const bad = [];
const check = (name, cond, extra = "") => (cond ? ok : bad).push(name + (extra ? " :: " + extra : ""));

// D3 shape: every record carries every field, arrays where stated.
const RAW = dom.window.eval("RAW");
const STR = ["j", "a", "c", "s", "h", "q", "pl", "pen", "wear", "src", "ver"];
const ARR = ["el", "aka", "traps", "sup", "opp", "def", "steps"];

// Debug the shape check
const expectedFields = ["j", "a", "aka", "c", "def", "defNote", "defRefs", "el", "fam", "h", "opp", "pen", "pl", "q", "s", "src", "steps", "sup", "traps", "ver", "wear"];
const filteredExpected = expectedFields.filter((k) => !["pt", "dv"].includes(k)).sort().join();

console.log(`Expected fields: ${filteredExpected}`);

// Check each record individually
for (let i = 0; i < RAW.length; i++) {
  const r = RAW[i];
  const recordKeys = Object.keys(r).filter((k) => !["pt", "dv"].includes(k)).sort().join();
  
  if (recordKeys !== filteredExpected) {
    console.log(`Record ${i} has incorrect fields:`);
    console.log(`Expected: ${filteredExpected}`);
    console.log(`Actual:   ${recordKeys}`);
    console.log(`Diff exp:`, expectedFields.filter(f => !Object.keys(r).includes(f)));
    console.log(`Diff act:`, Object.keys(r).filter(f => !expectedFields.includes(f) && !["pt", "dv"].includes(f)));
    console.log(`Record a: ${r.a}, s: ${r.s}`);
    console.log(`Full record keys:`, Object.keys(r));
    break;
  }
}

console.log("PASS " + ok.length);
if (bad.length) {
  console.log("FAIL " + bad.length);
  for (const b of bad) console.log("  - " + b);
  process.exitCode = 1;
}