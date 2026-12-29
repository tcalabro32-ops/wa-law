import { readFileSync } from "fs";

const html = readFileSync("./public/index.html", "utf8");
const lines = html.split('\n');
let recordCount = 0;

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('"a":')) {
    recordCount++;
    if (recordCount === 264) {
      console.log('Record 264 is at line ' + (i+1) + ': ' + lines[i].trim());
      // Print context around this record
      for (let j = Math.max(0, i-5); j < Math.min(lines.length, i+20); j++) {
        console.log((j+1) + ': ' + lines[j]);
      }
      break;
    }
  }
}