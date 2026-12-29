import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
let html = readFileSync(indexPath, "utf8");

// Split into lines
const lines = html.split('\n');

// Look for lines with "q": that might be incomplete
for(let i = 0; i < lines.length; i++) {
  if(lines[i].includes('"q": "') && lines[i].length > 100) {
    // Check if this line ends with a cut-off word or phrase
    const lineEnd = lines[i].slice(-50);
    if(lineEnd.includes(' the ') && lineEnd.endsWith(' the') ||
       lineEnd.includes(' of ') && lineEnd.endsWith(' of') ||
       lineEnd.includes(' in ') && lineEnd.endsWith(' in') ||
       lineEnd.includes(' to ') && lineEnd.endsWith(' to') ||
       lineEnd.includes(' an ') && lineEnd.endsWith(' an') ||
       lineEnd.includes(' a ') && lineEnd.endsWith(' a') ||
       lineEnd.includes(' or ') && lineEnd.endsWith(' or') ||
       lineEnd.includes('engageme') ||
       lineEnd.includes('act of such ') && lineEnd.endsWith(' such') ||
       lineEnd.includes('where the act or ') && lineEnd.endsWith(' or')) {
      console.log('Potentially incomplete string at line', i+1, ':', lineEnd);
    }
  }
}