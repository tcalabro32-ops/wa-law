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
let rawArrayContent = html.substring(rawStart + 10, rawEnd - 2);

console.log('Extracted RAW array content, length:', rawArrayContent.length);

// Remove extra blank lines within the array
// Look for patterns like "defNote": "",\n\n    "fam":
// And replace them with "defNote": "",\n    "fam":

let fixedArrayContent = rawArrayContent.replace(/("defNote":\s*""\s*,)(\s*\n\s*\n)/g, '$1\n');

console.log('Fixed array content length:', fixedArrayContent.length);

// Reconstruct the file
console.log('Reconstructing file...');
const fixedHtml = rawBefore + 'const RAW=' + fixedArrayContent + '];' + rawAfter;

// Write the fixed file
console.log('Writing fixed file...');
writeFileSync(indexPath, fixedHtml);

console.log("Extra blank lines removed successfully");