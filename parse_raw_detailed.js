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

// Try to parse it as JSON with more detailed error handling
try {
  console.log('Attempting to parse RAW data...');
  // Add the surrounding brackets to make it valid JSON
  const fullJson = '[' + rawSection + ']';
  
  // Try to parse in chunks to identify where the error occurs
  let position = 0;
  const chunkSize = 100000; // 100KB chunks
  
  while (position < fullJson.length) {
    const chunkEnd = Math.min(position + chunkSize, fullJson.length);
    const chunk = fullJson.substring(position, chunkEnd);
    
    try {
      // Try to parse this chunk as JSON
      JSON.parse(chunk);
      console.log(`Chunk ${position}-${chunkEnd} parsed successfully`);
    } catch (error) {
      if (error.message.includes('position')) {
        const match = error.message.match(/position (\d+)/);
        if (match) {
          const errorPos = parseInt(match[1]);
          console.log(`Error in chunk at position ${position + errorPos}`);
          console.log(`Error message: ${error.message}`);
          
          // Show context around the error
          const contextStart = Math.max(0, position + errorPos - 50);
          const contextEnd = Math.min(fullJson.length, position + errorPos + 50);
          console.log('Context:');
          console.log(fullJson.substring(contextStart, contextEnd));
          break;
        }
      }
    }
    
    position = chunkEnd;
  }
  
  // If we get here, try parsing the full JSON
  const data = JSON.parse(fullJson);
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
    const lines = htmlContent.substring(0, startIndex).split('\n');
    const linesBeforeRaw = lines.length - 1;
    
    // Split the raw section up to the error position to count lines
    const upToError = ('[' + rawSection).substring(0, position);
    const linesInRaw = upToError.split('\n').length;
    
    console.log('Approximate line number in original file:', linesBeforeRaw + linesInRaw);
  }
}