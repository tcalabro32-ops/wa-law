import { readFileSync } from "fs";

const html = readFileSync("./public/index.html", "utf8");
const lines = html.split('\n');
let recordCount = 0;

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('"a": "traffic"')) {
    recordCount++;
    if (recordCount === 264) {
      console.log('Found record 264 at line ' + (i+1));
      // Print the record
      for (let j = i; j < Math.min(i+50, lines.length); j++) {
        console.log((j+1) + ': ' + lines[j]);
        if (lines[j].trim() === '},') break;
      }
      break;
    }
  }
}