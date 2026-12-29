import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the index.html file
const html = fs.readFileSync(join(__dirname, 'public/index.html'), 'utf8');

// Extract the RAW data section
const startMarker = "<!-- START OF INLINE RAW DATA -->";
const endMarker = "<!-- END OF INLINE RAW DATA -->";
const startPos = html.indexOf(startMarker);
const endPos = html.indexOf(endMarker);

if (startPos !== -1 && endPos !== -1) {
  // Extract the content between the markers
  const rawSection = html.substring(startPos + startMarker.length, endPos);
  
  // Extract just the array part
  const rawMatch = rawSection.match(/const RAW=\[([\s\S]*?)\];/);
  if (rawMatch) {
    // Count the number of records by counting opening braces
    const rawContent = rawMatch[1];
    const recordCount = (rawContent.match(/\{/g) || []).length;
    console.log('Inline data records:', recordCount);
    
    // Try to parse the first record to check structure
    try {
      // Extract first record (approximately)
      const firstRecordMatch = rawContent.match(/\{[^}]+\}/);
      if (firstRecordMatch) {
        console.log('First record sample:', firstRecordMatch[0].substring(0, 100) + '...');
      }
    } catch (e) {
      console.log('Could not parse first record:', e.message);
    }
  } else {
    console.log('Could not extract RAW data array');
  }
} else {
  console.log('Could not find RAW data markers');
}