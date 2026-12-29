import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
let html = readFileSync(indexPath, "utf8");

// Replace invalid characters in the specific line
// The invalid character appears to be a corrupted em-dash or similar
html = html.replace(/�\?/g, "-");

// Write the fixed HTML back
writeFileSync(indexPath, html);

console.log("Fixed invalid characters in the file");