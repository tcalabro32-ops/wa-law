import { readFileSync } from "node:fs";

// Read the index.html file
const html = readFileSync("public/index.html", "utf8");

// Find the RAW array
const rawStart = html.indexOf("const RAW=[");
const rawEnd = html.indexOf("];", rawStart);
const rawText = html.substring(rawStart, rawEnd + 1);

// Find the COMP object
const compStart = html.indexOf("const COMP={");
const compEnd = html.indexOf("};", compStart) + 2;
const compText = html.substring(compStart, compEnd);

// Create a temporary file with the data
import { writeFileSync } from "node:fs";
writeFileSync("temp-data-extract.mjs", `
${compText}
${rawText}
export const data = { RAW, COMP };
`);

// Import and use the data
import { data } from "./temp-data-extract.mjs";

console.log("Total records:", data.RAW.length);
console.log("Total COMP entries:", Object.keys(data.COMP).length);

// Count mismatches
let mismatchCount = 0;
let nullSrcCount = 0;
let matchCount = 0;

data.RAW.forEach((record, index) => {
  const compEntry = data.COMP[record.c];
  if (compEntry) {
    const compUrl = compEntry[3];
    if (record.src) {
      if (record.src !== compUrl) {
        mismatchCount++;
      } else {
        matchCount++;
      }
    } else {
      nullSrcCount++;
    }
  }
});

console.log("Records with src matching COMP:", matchCount);
console.log("Records with src not matching COMP:", mismatchCount);
console.log("Records with null src:", nullSrcCount);