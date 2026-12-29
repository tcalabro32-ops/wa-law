import fs from 'fs';

// Read the HTML file
const htmlContent = fs.readFileSync('public/index.html', 'utf8');

// Extract the JSON data between window.RAW = [ and ];
const startIndex = htmlContent.indexOf('window.RAW = [');
const endIndex = htmlContent.indexOf('];', startIndex);

if (startIndex === -1 || endIndex === -1) {
  console.log('Could not find window.RAW data');
  process.exit(1);
}

// Extract the JSON string
const jsonStr = htmlContent.substring(startIndex + 13, endIndex + 1); // +13 to skip 'window.RAW = '

try {
  // Try to parse the JSON
  const data = JSON.parse(jsonStr);
  console.log('JSON is valid');
  console.log('Number of records:', data.length);
} catch (error) {
  console.log('JSON parsing error:', error.message);
  console.log('Error position:', error.position);
}