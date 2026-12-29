import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
const html = readFileSync(indexPath, "utf8");

// Extract the problematic record
const start = html.indexOf('  {\n    "j": "WA",\n    "a": "traffic",\n    "c": "rta",\n    "s": "s 81F"');
const end = html.indexOf('  },\n  {\n    "j": "WA"', start);
const record = html.substring(start, end + 3);

console.log("Record:");
console.log(record);

try {
  // Try to parse the record
  const parsed = JSON.parse('[' + record + '{}]');
  console.log("Record parsed successfully");
} catch (e) {
  console.log("Record parse error:", e.message);
  
  // Try to find the exact position of the error
  for (let i = 0; i < record.length; i++) {
    try {
      JSON.parse('[' + record.substring(0, i) + '{}]');
    } catch (innerE) {
      if (i > 1000) { // Only show error position if we're past a certain point
        console.log("Error occurs around character", i);
        console.log("Context:", record.substring(i - 50, i + 50));
        break;
      }
    }
  }
}