import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
let html = readFileSync(indexPath, "utf8");

// Extract the RAW array
const rawStart = html.indexOf('const RAW=[');
const rawEnd = html.indexOf('];', rawStart) + 2;
const rawBefore = html.substring(0, rawStart);
const rawAfter = html.substring(rawEnd);

// Extract just the array content
const rawArrayContent = html.substring(rawStart + 10, rawEnd - 2);

try {
  // Try to parse the array
  const parsedArray = JSON.parse(rawArrayContent);
  console.log('Successfully parsed array with', parsedArray.length, 'records');
  
  // Re-stringify the array with proper formatting
  const fixedArrayContent = JSON.stringify(parsedArray, null, 2);
  
  // Reconstruct the file
  const fixedHtml = rawBefore + 'const RAW=' + fixedArrayContent + '];' + rawAfter;
  
  // Write the fixed file
  writeFileSync(indexPath, fixedHtml);
  
  console.log("JSON syntax fixed successfully");
} catch (e) {
  console.log("Error parsing array:", e.message);
  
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
}