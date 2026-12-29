import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
const html = readFileSync(indexPath, "utf8");

// Find the start of the problematic record
const recordStartMarker = '"s": "s 81F"';
const recordStartPos = html.indexOf(recordStartMarker);
const recordActualStartPos = html.lastIndexOf('{', recordStartPos);

// Find the end of the problematic record
const nextRecordMarker = '"s": "s 81G"';
const nextRecordStartPos = html.indexOf(nextRecordMarker);
const recordEndPos = html.lastIndexOf('},', nextRecordStartPos) + 2;

// Extract the record
const record = html.substring(recordActualStartPos, recordEndPos);

console.log('Problematic record:');
console.log('====================');
console.log(record);
console.log('====================');

// Try to parse it
try {
  const wrappedRecord = '[' + record + ']';
  JSON.parse(wrappedRecord);
  console.log('Record parses correctly');
} catch (e) {
  console.log('Record parsing error:', e.message);
  
  // Try to find the exact position of the error
  for (let i = 1; i <= record.length; i++) {
    try {
      const substr = record.substring(0, i);
      JSON.parse('[' + substr);
    } catch (innerE) {
      if (i > 1000) { // Only show error position if we're past a certain point
        console.log('Error occurs at character', i);
        const contextStart = Math.max(0, i - 50);
        const contextEnd = Math.min(record.length, i + 50);
        console.log('Context:', JSON.stringify(record.substring(contextStart, contextEnd)));
        break;
      }
    }
  }
}