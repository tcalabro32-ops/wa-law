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

console.log('RAW data length:', rawData.length);

// Try to parse incrementally to find the exact error
let i = 1000; // Start after a reasonable number of characters
while (i < rawData.length) {
  try {
    // Try to parse a substring
    const substr = rawData.substring(0, i);
    if (substr.trim().endsWith(']') || substr.trim().endsWith('},')) {
      // Try to parse as array when we reach a potential end
      JSON.parse(substr);
    }
    i++;
  } catch (e) {
    if (i > 903000) { // Only show errors near our target position
      console.log('Error at position:', i);
      console.log('Error message:', e.message);
      
      // Show context around error
      const contextStart = Math.max(0, i - 200);
      const contextEnd = Math.min(rawData.length, i + 200);
      console.log('Context:', JSON.stringify(rawData.substring(contextStart, contextEnd)));
      break;
    }
    i++;
  }
  
  // Progress indicator
  if (i % 10000 === 0) {
    console.log('Processed', i, 'characters');
  }
}