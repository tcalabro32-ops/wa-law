import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
const html = readFileSync(indexPath, "utf8");

// Get the RAW data section
const rawStart = html.indexOf('const RAW=[');
const rawEnd = html.indexOf('];', rawStart) + 2;
const rawData = html.substring(rawStart, rawEnd);

console.log('RAW data length:', rawData.length);

// Try to parse incrementally to find the exact error
let i = 0;
while (i < rawData.length) {
  try {
    // Try to parse a substring
    const substr = rawData.substring(0, i);
    if (substr.endsWith(',')) {
      // Try to parse as array
      JSON.parse(substr.replace('const RAW=', ''));
    }
    i++;
  } catch (e) {
    console.log('Error at position:', i);
    console.log('Error message:', e.message);
    
    // Show context around error
    const contextStart = Math.max(0, i - 100);
    const contextEnd = Math.min(rawData.length, i + 100);
    console.log('Context:', rawData.substring(contextStart, contextEnd));
    break;
  }
}