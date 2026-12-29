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

// Check for trailing commas before closing brackets
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  // Check for trailing comma followed by closing bracket
  if (line.trim().endsWith(',') && 
      (lines[i+1] && lines[i+1].trim().startsWith(']'))) {
    console.log(`Potential trailing comma at line ${i + 1} in RAW data:`);
    console.log(`Line ${i}: ${line}`);
    console.log(`Line ${i+1}: ${lines[i+1]}`);
    console.log('---');
  }
  
  // Check for empty arrays with trailing commas
  if (line.trim().endsWith('[') && 
      lines[i+1] && lines[i+1].trim().startsWith(']') &&
      lines[i-1] && lines[i-1].trim().endsWith(',')) {
    console.log(`Potential issue with empty array at line ${i + 1} in RAW data:`);
    console.log(`Line ${i-1}: ${lines[i-1]}`);
    console.log(`Line ${i}: ${line}`);
    console.log(`Line ${i+1}: ${lines[i+1]}`);
    console.log('---');
  }
}

console.log('Trailing comma check completed.');