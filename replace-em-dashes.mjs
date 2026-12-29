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

// Replace all em-dash characters with regular dashes
const fixedHtml = html.replace(/—/g, '-');

// Write the fixed file
console.log('Writing fixed file...');
writeFileSync(indexPath, fixedHtml);

console.log("Em-dash characters replaced successfully");