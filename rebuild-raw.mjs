import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
let html = readFileSync(indexPath, "utf8");

console.log('File read successfully');

// Extract the RAW array
const rawStart = html.indexOf('const RAW=[');
const rawEnd = html.indexOf('];', rawStart) + 2;

if (rawStart === -1 || rawEnd === -1) {
  console.log('Could not find RAW array in file');
  process.exit(1);
}

const rawBefore = html.substring(0, rawStart);
const rawAfter = html.substring(rawEnd);
const rawArrayContent = html.substring(rawStart + 10, rawEnd - 2);

console.log('Extracted RAW array content, length:', rawArrayContent.length);

// Try to parse the array
try {
  console.log('Parsing array...');
  const parsedArray = JSON.parse(rawArrayContent);
  console.log('Successfully parsed array with', parsedArray.length, 'records');
  
  // Re-stringify the array with proper formatting
  console.log('Re-stringifying array...');
  const fixedArrayContent = JSON.stringify(parsedArray, null, 2);
  
  // Reconstruct the file
  console.log('Reconstructing file...');
  const fixedHtml = rawBefore + 'const RAW=' + fixedArrayContent + '];' + rawAfter;
  
  // Write the fixed file
  console.log('Writing fixed file...');
  writeFileSync(indexPath, fixedHtml);
  
  console.log("RAW array rebuilt successfully");
} catch (e) {
  console.log("Error parsing array:", e.message);
  console.log("Error position:", e.position);
  
  // Try to find the exact error position
  let i = 1;
  while (i <= rawArrayContent.length) {
    try {
      JSON.parse(rawArrayContent.substring(0, i));
      i++;
    } catch (innerE) {
      if (i > 1000) { // Only show error position if we're past a certain point
        console.log("Error occurs at character", i);
        const contextStart = Math.max(0, i - 100);
        const contextEnd = Math.min(rawArrayContent.length, i + 100);
        console.log("Context:", JSON.stringify(rawArrayContent.substring(contextStart, contextEnd)));
        break;
      }
      i++;
    }
  }
  
  process.exit(1);
}