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

console.log("Number of records:", RAW.length);
console.log("First record keys:", Object.keys(RAW[0]));

// Run the exact check from the smoke test
const result = RAW.every((r) => {
  const keys = Object.keys(r).filter((k) => !["pt", "dv"].includes(k)).sort().join();
  const expected = ["j", "a", "aka", "c", "def", "defNote", "defRefs", "el", "fam", "h", "opp", "pen", "pl", "q", "s", "src", "steps", "sup", "traps", "ver", "wear"].sort().join();
  const match = keys === expected;
  if (!match) {
    console.log("Mismatch found!");
    console.log("Actual keys:", keys);
    console.log("Expected keys:", expected);
  }
  return match;
});

console.log("Shape check result:", result);

// Also check a few individual records
for (let i = 0; i < Math.min(5, RAW.length); i++) {
  const record = RAW[i];
  const keys = Object.keys(record).filter((k) => !["pt", "dv"].includes(k)).sort().join();
  const expected = ["j", "a", "aka", "c", "def", "defNote", "defRefs", "el", "fam", "h", "opp", "pen", "pl", "q", "s", "src", "steps", "sup", "traps", "ver", "wear"].sort().join();
  console.log(`Record ${i} keys match:`, keys === expected);
}