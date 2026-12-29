import { readFileSync } from "fs";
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

const rawArrayContent = html.substring(rawStart + 10, rawEnd - 2);

console.log('Extracted RAW array content, length:', rawArrayContent.length);

// Try to parse the array and catch specific errors
try {
  console.log('Parsing array...');
  const parsedArray = JSON.parse(rawArrayContent);
  console.log('Successfully parsed array with', parsedArray.length, 'records');
} catch (e) {
  console.log("Error parsing array:", e.message);
  
  // Try to find the exact error position more precisely
  let i = 1;
  while (i <= rawArrayContent.length) {
    try {
      JSON.parse(rawArrayContent.substring(0, i));
      i++;
    } catch (innerE) {
      if (i > 1000) { // Only show error position if we're past a certain point
        console.log("Error occurs at character", i);
        console.log("Error:", innerE.message);
        const contextStart = Math.max(0, i - 300);
        const contextEnd = Math.min(rawArrayContent.length, i + 100);
        console.log("Context:", JSON.stringify(rawArrayContent.substring(contextStart, contextEnd)));
        
        // Show line number approximation
        const lines = rawArrayContent.substring(0, i).split('\n');
        console.log("Approximate line number in RAW array:", lines.length);
        
        // Show the actual line content
        if (lines.length > 0) {
          console.log("Last line content:", JSON.stringify(lines[lines.length - 1]));
        }
        break;
      }
      i++;
    }
  }
  
  process.exit(1);
}