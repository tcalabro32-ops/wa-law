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

// Parse the RAW data
try {
  // Add array brackets to make it valid JSON
  const jsonText = '[' + rawSection + ']';
  const rawData = JSON.parse(jsonText);
  
  console.log(`Total records: ${rawData.length}`);
  
  // Check each record for field count
  for (let i = 0; i < rawData.length; i++) {
    const record = rawData[i];
    const fieldCount = Object.keys(record).length;
    
    if (fieldCount !== 21) {
      console.log(`Record ${i} has ${fieldCount} fields instead of 21`);
      console.log('Fields:', Object.keys(record));
      
      // Show the first few fields of the problematic record
      const fieldEntries = Object.entries(record);
      console.log('First 5 field values:');
      for (let j = 0; j < Math.min(5, fieldEntries.length); j++) {
        const [key, value] = fieldEntries[j];
        console.log(`  ${key}: ${typeof value === 'string' ? `"${value.substring(0, 50)}${value.length > 50 ? '...' : ''}"` : value}`);
      }
      console.log('---');
    }
  }
  
  console.log('Field count check completed');
} catch (error) {
  console.error('Error parsing RAW data:', error.message);
}