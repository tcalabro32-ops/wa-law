import fs from 'fs';

// Read the HTML file
const htmlContent = fs.readFileSync('public/index.html', 'utf8');

// Find the start and end of the RAW data
const startMarker = '<!-- START OF INLINE RAW DATA -->';
const endMarker = '<!-- END OF INLINE RAW DATA -->';

const startIndex = htmlContent.indexOf(startMarker);
const endIndex = htmlContent.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  console.log('Could not find RAW data markers');
  process.exit(1);
}

// Extract the RAW data section
const rawSection = htmlContent.substring(startIndex, endIndex);

// Try to parse it as JSON
try {
  // This is a simplified check - we're looking for syntax errors
  console.log('RAW data section extracted successfully');
  console.log('Length:', rawSection.length);
  
  // Check for common syntax issues
  const lines = rawSection.split('\n');
  console.log('Total lines:', lines.length);
  
  // Look for lines around the error position (line 11756 in original file)
  // We need to calculate the offset of the start marker in the original file
  const startMarkerLines = htmlContent.substring(0, startIndex).split('\n').length;
  const errorLineIndex = 11756 - startMarkerLines;
  console.log('Checking around line:', errorLineIndex);
  
  // Print context around the error line
  const startContext = Math.max(0, errorLineIndex - 5);
  const endContext = Math.min(lines.length, errorLineIndex + 5);
  
  console.log('Context around error:');
  for (let i = startContext; i < endContext; i++) {
    console.log(`${i + 1}: ${lines[i]}`);
  }
} catch (error) {
  console.log('Error processing RAW data:', error.message);
}