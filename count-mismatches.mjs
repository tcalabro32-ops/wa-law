import { readFileSync, writeFile } from "node:fs";

// Read the index.html file
const html = readFileSync("public/index.html", "utf8");

// Extract COMP data
const compStart = html.indexOf("const COMP={");
const compEnd = html.indexOf("};", compStart) + 2;
const compText = html.substring(compStart, compEnd);
eval(compText);

// Extract RAW data
const rawStart = html.indexOf("const RAW=[");
const rawEnd = html.indexOf("];", rawStart) + 1;
const rawText = html.substring(rawStart, rawEnd);
eval(rawText);

console.log("Total records:", RAW.length);
console.log("Total COMP entries:", Object.keys(COMP).length);

// Count mismatches
let mismatchCount = 0;
let nullSrcCount = 0;

RAW.forEach((record, index) => {
  const compEntry = COMP[record.c];
  if (compEntry) {
    const compUrl = compEntry[3];
    if (record.src) {
      if (record.src !== compUrl) {
        mismatchCount++;
        // Uncomment the line below to see specific mismatches
        // console.log(`Mismatch ${index}: ${record.c} - Record: ${record.src} vs COMP: ${compUrl}`);
      }
    } else {
      nullSrcCount++;
    }
  } else {
    console.log(`No COMP entry for ${record.c}`);
  }
});

console.log("Records with src not matching COMP:", mismatchCount);
console.log("Records with null src:", nullSrcCount);