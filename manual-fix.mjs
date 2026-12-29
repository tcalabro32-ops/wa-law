import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
let html = readFileSync(indexPath, "utf8");

// Fix the specific syntax error - remove the extra comma
html = html.replace(/,\s*\n\s*,/g, ',\n');

// Write the fixed HTML back
writeFileSync(indexPath, html);

console.log("Fixed syntax error - removed extra comma");