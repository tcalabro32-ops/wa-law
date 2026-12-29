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
let rawSection = htmlContent.substring(rawStart, rawEnd);

// Fix trailing commas before closing brackets
// This regex finds patterns like: "something",\s*] and removes the comma
const trailingCommaRegex = /,\s*(\])/g;
let fixedCount = 0;

rawSection = rawSection.replace(trailingCommaRegex, (match, closingBracket) => {
  fixedCount++;
  return closingBracket; // Return just the closing bracket without the comma
});

console.log(`Fixed ${fixedCount} trailing commas`);

// Write the fixed content back to the file
const beforeSection = htmlContent.substring(0, rawStart);
const afterSection = htmlContent.substring(rawEnd);

const fixedHtmlContent = beforeSection + rawSection + afterSection;
fs.writeFileSync('public/index.html', fixedHtmlContent);

console.log('Fixed HTML file written successfully');