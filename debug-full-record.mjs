import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Extract RAW data from index.html
const html = fs.readFileSync(join(__dirname, 'public/index.html'), 'utf8');
const startMarker = "<!-- START OF INLINE RAW DATA -->";
const endMarker = "<!-- END OF INLINE RAW DATA -->";
const startPos = html.indexOf(startMarker);
const endPos = html.indexOf(endMarker);

if (startPos !== -1 && endPos !== -1) {
  const rawSection = html.substring(startPos + startMarker.length, endPos);
  const rawMatch = rawSection.match(/const RAW=\[([\s\S]*?)\];/);
  if (rawMatch) {
    // Extract first record from inline data
    const rawContent = rawMatch[1];
    try {
      // Extract the first complete object
      const firstObjectMatch = rawContent.match(/\{[^{]*(?:\{[^}]*\}[^{]*)*\}/);
      if (firstObjectMatch) {
        console.log('First record from inline data:');
        console.log(firstObjectMatch[0]);
        console.log('');
        
        // Parse it to compare
        const inlineRecord = JSON.parse(firstObjectMatch[0].replace(/(\w+):/g, '"$1":'));
        console.log('Parsed inline record keys:', Object.keys(inlineRecord));
      }
    } catch (e) {
      console.log('Could not parse inline data:', e.message);
    }
  }
}

// Load data from files
const indexPath = join(__dirname, "public", "data", "index.json");
const indexData = JSON.parse(fs.readFileSync(indexPath, "utf8"));
const areas = indexData.areas.map(item => item.a);

let fileRawData = [];
for (const area of areas) {
  const areaPath = join(__dirname, "public", "data", `${area}.json`);
  if (fs.existsSync(areaPath)) {
    const areaData = JSON.parse(fs.readFileSync(areaPath, "utf8"));
    fileRawData = fileRawData.concat(areaData);
  }
}

console.log('First record from files:');
console.log(JSON.stringify(fileRawData[0], null, 2));
console.log('');
console.log('File record keys:', Object.keys(fileRawData[0]));