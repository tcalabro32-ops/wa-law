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

try {
  // Try to parse it as JSON
  console.log('Attempting to parse RAW data...');
  const data = JSON.parse('[' + rawSection + ']');
  console.log('RAW data parsed successfully');
  console.log('Number of records:', data.length);
} catch (error) {
  console.log('Error parsing RAW data:', error.message);
  
  // Try to find the approximate line number in the original file
  const errorPosition = error.message.match(/position (\d+)/);
  if (errorPosition) {
    const position = parseInt(errorPosition[1]);
    console.log('Error position in JSON:', position);
    
    // Calculate approximate line number in original file
    // We need to account for the '[' we added and find the position in the original
    const lines = htmlContent.substring(0, startIndex).split('\n');
    const linesBeforeRaw = lines.length - 1; // -1 because we're counting lines
    
    // Split the raw section up to the error position to count lines
    const upToError = rawSection.substring(0, position - 1); // -1 for the added '['
    const linesInRaw = upToError.split('\n').length;
    
    console.log('Approximate line number in original file:', linesBeforeRaw + linesInRaw);
  }
}