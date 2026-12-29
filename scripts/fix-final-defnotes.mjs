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

// Find all records that are missing defNote
let inRecord = false;
let recordStartLine = -1;
let stepsEndLine = -1;
let defNoteExists = false;
let recordLines = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const trimmedLine = line.trim();
  
  // Check if we're entering a new record
  if (trimmedLine === '{') {
    recordStartLine = i;
    inRecord = true;
    defNoteExists = false;
    stepsEndLine = -1;
    recordLines = [line];
    continue;
  }
  
  // If we're in a record, collect the lines
  if (inRecord) {
    recordLines.push(line);
    
    // Check if defNote already exists
    if (trimmedLine.includes('"defNote":')) {
      defNoteExists = true;
    }
    
    // Check if we've reached the end of the steps section
    if (trimmedLine.includes('"steps":')) {
      // Find the end of the steps array
      for (let j = i + 1; j < lines.length; j++) {
        if (lines[j].trim() === '],') {
          stepsEndLine = j;
          break;
        }
      }
    }
    
    // Check if we're at the end of a record
    if (trimmedLine === '},') {
      // If this record is missing defNote, add it after steps
      if (!defNoteExists && stepsEndLine > 0) {
        // Insert defNote after steps
        recordLines.splice(stepsEndLine - recordStartLine + 1, 0, '    "defNote": "",');
        console.log(`Added defNote to record starting at line ${recordStartLine + 1}`);
      }
      
      // Replace the lines in the original array
      recordLines.forEach((recordLine, index) => {
        lines[recordStartLine + index] = recordLine;
      });
      
      // Reset for next record
      inRecord = false;
      recordStartLine = -1;
      stepsEndLine = -1;
      defNoteExists = false;
      recordLines = [];
    }
  }
}

// Join the lines back together
const newHtml = lines.join('\n');

// Write the fixed HTML back
writeFileSync(indexPath, newHtml);

console.log("Fixed all records - added missing defNote fields");