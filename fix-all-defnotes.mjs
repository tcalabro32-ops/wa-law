import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
let html = readFileSync(indexPath, "utf8");

// Split the file into lines for easier processing
const lines = html.split('\n');

// Find all traffic records that are missing defNote
let inTrafficRecord = false;
let inStepsSection = false;
let recordStartLine = -1;
let stepsEndLine = -1;
let defNoteExists = false;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();
  
  // Check if we're entering a new record
  if (line === '{') {
    recordStartLine = i;
    inTrafficRecord = false;
    defNoteExists = false;
  }
  
  // Check if this is a traffic record
  if (line.includes('"a": "traffic"')) {
    inTrafficRecord = true;
  }
  
  // Check if defNote already exists
  if (line.includes('"defNote":')) {
    defNoteExists = true;
  }
  
  // Check if we're in the steps section
  if (line.includes('"steps":')) {
    inStepsSection = true;
  }
  
  // Check if we've reached the end of the steps section
  if (inStepsSection && line === '],') {
    stepsEndLine = i;
  }
  
  // Check if we're at the end of a record
  if (line === '},') {
    // If this is a traffic record missing defNote, add it
    if (inTrafficRecord && !defNoteExists && stepsEndLine > 0) {
      // Insert defNote after steps
      lines.splice(stepsEndLine + 1, 0, '    "defNote": "",');
      console.log(`Added defNote to traffic record starting at line ${recordStartLine + 1}`);
    }
    
    // Reset for next record
    inTrafficRecord = false;
    inStepsSection = false;
    defNoteExists = false;
    recordStartLine = -1;
    stepsEndLine = -1;
  }
}

// Join the lines back together
const newHtml = lines.join('\n');

// Write the fixed HTML back
writeFileSync(indexPath, newHtml);

console.log("Fixed all traffic records - added missing defNote fields");