import fs from 'fs';

// Read the HTML file
const htmlContent = fs.readFileSync('public/index.html', 'utf8');

// Find the start and end of the RAW data
const startMarker = 'const RAW=[';
const endMarker = '];';

const startIndex = htmlContent.indexOf(startMarker);
const endIndex = htmlContent.indexOf(endMarker, startIndex);

if (startIndex === -1 || endIndex === -1) {
  console.log('Could not find RAW data markers');
  process.exit(1);
}

// Extract the RAW data section
const rawStart = startIndex + startMarker.length;
const rawEnd = endIndex;
const rawSection = htmlContent.substring(rawStart, rawEnd);

// Split into lines for easier analysis
const lines = rawSection.split('\n');

// Look for the problematic area around line 11698
const startLine = 11698 - 10; // Start 10 lines before the error
const endLine = 11698 + 10;   // End 10 lines after the error

console.log('Context around error line:');
for (let i = Math.max(0, startLine); i < Math.min(lines.length, endLine); i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}

// Try to extract the record that contains the error
// The error is at line 11698 in the JSON, which corresponds to a specific record
// Let's try to find the record boundaries
let recordStart = startLine;
let recordEnd = endLine;

// Look backwards for the start of the record
for (let i = startLine; i >= 0; i--) {
  if (lines[i].trim() === '{') {
    recordStart = i;
    break;
  }
}

// Look forwards for the end of the record
for (let i = endLine; i < lines.length; i++) {
  if (lines[i].trim() === '},') {
    recordEnd = i;
    break;
  }
}

console.log('\nExtracted record:');
for (let i = recordStart; i <= recordEnd; i++) {
  console.log(lines[i]);
}

// Try to parse this record as JSON
try {
  const recordLines = lines.slice(recordStart, recordEnd + 1);
  const recordText = recordLines.join('\n');
  // Wrap in array brackets to make it valid JSON
  const jsonText = '[' + recordText + ']';
  const parsed = JSON.parse(jsonText);
  console.log('\nRecord parsed successfully');
} catch (error) {
  console.log('\nError parsing record:', error.message);
}