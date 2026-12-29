import fs from 'fs';

// Read the HTML file
const htmlContent = fs.readFileSync('public/index.html', 'utf8');

// Split into lines for easier analysis
const lines = htmlContent.split('\n');

// Look for standalone commas (lines that contain only whitespace and a comma)
let fixedCount = 0;
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  // Check if the line contains only whitespace and a comma
  if (line.trim() === ',') {
    console.log(`Found standalone comma at line ${i + 1}: ${line}`);
    lines[i] = ''; // Remove the standalone comma
    fixedCount++;
  }
}

console.log(`Fixed ${fixedCount} standalone commas`);

// Join the lines back together
const fixedHtmlContent = lines.join('\n');

// Write the fixed content back to the file
fs.writeFileSync('public/index.html', fixedHtmlContent);

console.log('Fixed HTML file written successfully');