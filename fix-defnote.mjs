import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
let html = readFileSync(indexPath, "utf8");

// Pattern to match traffic records that have steps but are missing defNote
// Looking for the pattern where steps is followed by fam (missing defNote)
const pattern = /("steps": \[[\s\S]*?\][\s\n]*)([\s\n]*"fam": "traffic-criminal")/g;

let newHtml = html.replace(pattern, (match, stepsPart, famPart) => {
  // Check if this is a traffic record and doesn't already have defNote
  const recordStartIndex = html.lastIndexOf('{', html.indexOf(match));
  const recordEndIndex = html.indexOf('}', html.indexOf(match)) + 1;
  const recordContext = html.substring(recordStartIndex, recordEndIndex);
  
  // If it's a traffic record and doesn't have defNote, add the missing field
  if (recordContext.includes('"a": "traffic"') && !recordContext.includes('"defNote":')) {
    return stepsPart + ',\n    "defNote": ""' + famPart;
  }
  return match;
});

// Write the fixed HTML back
writeFileSync(indexPath, newHtml);

console.log("Fixed all traffic records - added missing defNote fields");