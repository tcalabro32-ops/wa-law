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

// Get the RAW data exactly as the smoke test does
const RAW = dom.window.eval("RAW");

console.log("RAW data length:", RAW.length);
console.log("First record keys:", Object.keys(RAW[0]));
console.log("Last record keys:", Object.keys(RAW[RAW.length - 1]));

// Check if all records have the same keys
const firstKeys = Object.keys(RAW[0]).filter((k) => !["pt", "dv"].includes(k)).sort().join();
const allSame = RAW.every((r, i) => {
  const keys = Object.keys(r).filter((k) => !["pt", "dv"].includes(k)).sort().join();
  const same = keys === firstKeys;
  if (!same) {
    console.log(`Record ${i} has different keys:`, keys);
  }
  return same;
});

console.log("All records have same keys:", allSame);
console.log("First record keys (filtered and sorted):", firstKeys);

const expectedKeys = ["j", "a", "aka", "c", "def", "defNote", "defRefs", "el", "fam", "h", "opp", "pen", "pl", "q", "s", "src", "steps", "sup", "traps", "ver", "wear"].sort().join();
console.log("Expected keys:", expectedKeys);
console.log("First record matches expected:", firstKeys === expectedKeys);