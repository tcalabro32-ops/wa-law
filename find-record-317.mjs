import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
const html = readFileSync(indexPath, "utf8");

// Split the file into lines for easier processing
const lines = html.split('\n');

let recordCount = 0;
let inRecord = false;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();
  
  // Check if we're entering a new record
  if (line === '{') {
    recordCount++;
    inRecord = true;
    // Check if this is the record we're looking for
    if (recordCount === 317) {
      console.log(`Record 317 starts at line ${i + 1}:`);
      // Print the next 30 lines to see the full record
      for (let j = i; j < Math.min(i + 30, lines.length); j++) {
        console.log(`${j + 1}: ${lines[j]}`);
        if (lines[j].trim() === '},') {
          break;
        }
      }
      break;
    }
  }
}