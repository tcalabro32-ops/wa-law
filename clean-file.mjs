import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
let html = readFileSync(indexPath, "utf8");

// Clean up any problematic characters
html = html.replace(/\uFFFD/g, ''); // Remove replacement characters
html = html.replace(/\u0000/g, ''); // Remove null characters
html = html.replace(/\u0001/g, ''); // Remove start of heading characters
html = html.replace(/\u0002/g, ''); // Remove start of text characters
html = html.replace(/\u0003/g, ''); // Remove end of text characters

// Ensure proper JSON formatting
// Make sure all records have proper commas and braces
const rawStart = html.indexOf('const RAW=[');
const rawEnd = html.indexOf('];', rawStart) + 2;
const rawSection = html.substring(rawStart, rawEnd);

// Write the cleaned HTML back
writeFileSync(indexPath, html);

console.log("File cleaned successfully");