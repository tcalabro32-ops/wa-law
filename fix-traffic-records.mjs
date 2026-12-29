import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
let html = readFileSync(indexPath, "utf8");

// Get the traffic-criminal defences from families.json
const familiesPath = resolve(__dirname, "./public/data/families.json");
const families = JSON.parse(readFileSync(familiesPath, "utf8"));
const trafficDefRefs = families["traffic-criminal"];

// Create the replacement string for the missing fields
const missingFields = `,\n    "fam": "traffic-criminal",\n    "defRefs": [\n      "${trafficDefRefs.join('",\n      "')}"\n    ]`;

// Replace all instances of traffic records missing the fam and defRefs fields
// Look for the pattern where defNote is followed by a closing brace
const pattern = /("defNote": "[^"]*"\s*\n\s*)(\s*\})/g;

let newHtml = html.replace(pattern, (match, beforeClosingBrace, closingBraceGroup) => {
  // Check if this is a traffic record and doesn't already have fam or defRefs
  const recordStartIndex = html.lastIndexOf('{', html.indexOf(match));
  const recordContext = html.substring(recordStartIndex, html.indexOf(match));
  
  // If it's a traffic record and doesn't have fam or defRefs, add the missing fields
  if (recordContext.includes('"a": "traffic"') && !match.includes('"fam":') && !match.includes('"defRefs":')) {
    // Insert the missing fields before the closing brace (without adding extra commas)
    return beforeClosingBrace + missingFields + "\n  " + closingBraceGroup;
  }
  return match;
});

// Write the fixed HTML back
writeFileSync(indexPath, newHtml);

console.log("Fixed traffic records - added missing fam and defRefs fields");