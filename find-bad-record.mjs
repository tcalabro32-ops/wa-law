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

// Find the record with different keys
for (let i = 0; i < RAW.length; i++) {
  const record = RAW[i];
  const keys = Object.keys(record).filter((k) => !["pt", "dv"].includes(k)).sort().join();
  const expected = ["j", "a", "aka", "c", "def", "defNote", "defRefs", "el", "fam", "h", "opp", "pen", "pl", "q", "s", "src", "steps", "sup", "traps", "ver", "wear"].sort().join();
  
  if (keys !== expected) {
    console.log(`Found problematic record at index ${i}`);
    console.log("Record keys:", Object.keys(record));
    console.log("Filtered keys:", keys);
    console.log("Expected keys:", expected);
    
    // Show what's missing
    const recordKeySet = new Set(Object.keys(record).filter((k) => !["pt", "dv"].includes(k)));
    const expectedKeySet = new Set(["j", "a", "aka", "c", "def", "defNote", "defRefs", "el", "fam", "h", "opp", "pen", "pl", "q", "s", "src", "steps", "sup", "traps", "ver", "wear"]);
    
    const missing = [...expectedKeySet].filter(key => !recordKeySet.has(key));
    const extra = [...recordKeySet].filter(key => !expectedKeySet.has(key));
    
    console.log("Missing keys:", missing);
    console.log("Extra keys:", extra);
    
    // Show the record content
    console.log("Record content:", JSON.stringify(record, null, 2));
    break;
  }
}