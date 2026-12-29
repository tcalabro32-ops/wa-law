import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the HTML file
const indexPath = resolve(__dirname, "./public/index.html");
const html = readFileSync(indexPath, "utf8");

const lines = html.split('\n');
for(let i = 0; i < lines.length; i++) {
  if(lines[i].includes('s 17 - accident:') && lines[i].trim().endsWith('"') && !lines[i].trim().endsWith('",')) {
    console.log('Line', i+1, ':', lines[i]);
  }
}