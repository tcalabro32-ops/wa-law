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

// Parse the RAW data
try {
  // Add array brackets to make it valid JSON
  const jsonText = '[' + rawSection + ']';
  const rawData = JSON.parse(jsonText);
  
  console.log(`Total records: ${rawData.length}`);
  
  // Add defNote field to records that don't have it
  let fixedCount = 0;
  for (let i = 0; i < rawData.length; i++) {
    const record = rawData[i];
    const fieldCount = Object.keys(record).length;
    
    if (fieldCount === 20 && !record.hasOwnProperty('defNote')) {
      // Add the missing defNote field
      record.defNote = "";
      fixedCount++;
    }
  }
  
  console.log(`Added defNote field to ${fixedCount} records`);
  
  // Convert back to JSON string
  const fixedJsonText = JSON.stringify(rawData, null, 2);
  // Remove the outer array brackets
  const fixedRawSection = fixedJsonText.substring(1, fixedJsonText.length - 1);
  
  // Write the fixed content back to the file
  const beforeSection = htmlContent.substring(0, rawStart);
  const afterSection = htmlContent.substring(rawEnd);
  
  const fixedHtmlContent = beforeSection + fixedRawSection + afterSection;
  fs.writeFileSync('public/index.html', fixedHtmlContent);
  
  console.log('Fixed HTML file written successfully');
} catch (error) {
  console.error('Error processing RAW data:', error.message);
}