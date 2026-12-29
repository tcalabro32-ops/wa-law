import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
let html = readFileSync(indexPath, "utf8");

// Find the problematic section
const lines = html.split('\n');
console.log('Total lines:', lines.length);

// Look for the specific line that's causing issues
for (let i = 13790; i <= 13820; i++) {
  if (i < lines.length) {
    console.log(i + ':', JSON.stringify(lines[i]));
  }
}

// Check if there's a missing comma or brace
console.log('Checking for structural issues...');

// Try to find the record boundaries
let recordStart = -1;
let recordEnd = -1;

// Look for the record with "s 80A"
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('"s": "s 80A"')) {
    console.log('Found s 80A at line', i);
    // Look backwards for the start of the record
    for (let j = i; j >= 0; j--) {
      if (lines[j].trim() === '{') {
        recordStart = j;
        console.log('Record starts at line', j);
        break;
      }
    }
    
    // Look forwards for the end of the record
    for (let j = i; j < lines.length; j++) {
      if (lines[j].trim() === '},') {
        recordEnd = j;
        console.log('Record ends at line', j);
        break;
      }
    }
    break;
  }
}

if (recordStart !== -1 && recordEnd !== -1) {
  console.log('Record structure:');
  for (let i = recordStart; i <= recordEnd; i++) {
    console.log(i + ':', lines[i]);
  }
  
  // Check if the record has proper structure
  const recordLines = lines.slice(recordStart, recordEnd + 1);
  const recordText = recordLines.join('\n');
  
  // Try to parse just this record
  try {
    const wrappedRecord = '[' + recordText + ']';
    JSON.parse(wrappedRecord);
    console.log('Individual record parses correctly');
  } catch (e) {
    console.log('Individual record parsing error:', e.message);
  }
}