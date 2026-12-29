import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
const html = readFileSync(indexPath, "utf8");

// Get the RAW data section (just the array part)
const rawStart = html.indexOf('const RAW=[');
const rawEnd = html.indexOf('];', rawStart) + 2;
const rawData = html.substring(rawStart + 10, rawEnd - 1); // Remove "const RAW=" and ";"

// Extract the section around the error
const errorPos = 903122;
const sectionStart = Math.max(0, errorPos - 500);
const sectionEnd = Math.min(rawData.length, errorPos + 500);
const section = rawData.substring(sectionStart, sectionEnd);

console.log('Section around error:');
console.log('---------------------');
console.log(section);
console.log('---------------------');

// Try to parse this section
try {
  // Find the start of the record
  const recordStart = section.lastIndexOf('{');
  const recordEnd = section.indexOf('},', recordStart) + 2;
  const recordStr = section.substring(recordStart, recordEnd);
  
  console.log('Problematic record:');
  console.log(recordStr);
  
  // Try to parse it
  JSON.parse('[' + recordStr);
  console.log('Record parses correctly');
} catch (e) {
  console.log('Record parsing error:', e.message);
}