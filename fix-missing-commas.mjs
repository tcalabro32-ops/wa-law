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

// Fix all missing commas in s 27 - insanity lines
const fixedHtml = html.replace(
  /(s 27 - insanity: Person must establish they were incapable of knowing the wrongfulness of their actions due to mental illness\.)"/g,
  '$1",'
);

// Write the fixed file
console.log('Writing fixed file...');
writeFileSync(indexPath, fixedHtml);

console.log("Fixed missing commas successfully");