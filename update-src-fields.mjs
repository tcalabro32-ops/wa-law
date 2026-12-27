import { readFileSync, writeFileSync } from "node:fs";

// Read the index.html file
const html = readFileSync("public/index.html", "utf8");

// Extract COMP data
const compStart = html.indexOf("const COMP={");
const compEnd = html.indexOf("};", compStart) + 2;
const compText = html.substring(compStart, compEnd);

// Evaluate COMP to get the object
eval(compText);
console.log("Loaded COMP with", Object.keys(COMP).length, "entries");

// Extract RAW data by finding the pattern
const rawMatches = html.match(/const RAW=\[(.*?)\];/s);
if (!rawMatches) {
  console.error("Could not find RAW data");
  process.exit(1);
}

// Parse the RAW data as JSON
const rawJsonMatch = html.match(/const RAW=(\[.*?\]);/s);
if (!rawJsonMatch) {
  console.error("Could not extract RAW JSON");
  process.exit(1);
}

const rawJson = rawJsonMatch[1];

// Since this is JavaScript with functions and expressions, let's extract records differently
// Find all record objects in the RAW array
const recordObjects = [];
const recordRegex = /\{[^}]+(?:\}[^\}]*)*?\}/g;
let match;
let lastIndex = html.indexOf("const RAW=[");
let rawEndIndex = html.indexOf("];", lastIndex);

// Extract the RAW section content
const rawSection = html.substring(lastIndex, rawEndIndex + 2);
const recordStrings = [];

// More precise extraction of records
const recordPattern = /\{(?:[^{}]|(?:\{[^{}]*\}))*\}/g;
let recordMatch;
let sectionContent = html.substring(html.indexOf("const RAW=[") + 11, html.indexOf("];", html.indexOf("const RAW=[")));

// Let's count the mismatches first by scanning the file
let totalRecords = 0;
let mismatchCount = 0;

// Use regex to find all record objects
const allRecords = html.match(/\{[^}]+src:[^}]+\}/g) || [];
console.log("Found approximately", allRecords.length, "records with src fields");

// Count mismatches by scanning for the pattern
let recordIndex = 0;
const recordPatternFull = /"a":"([^"]+)","c":"([^"]+)","s":"([^"]+)"[^}]+?"src":"([^"]+)"/g;
let fullMatch;
while ((fullMatch = recordPatternFull.exec(html)) !== null) {
  totalRecords++;
  const area = fullMatch[1];
  const compKey = fullMatch[2];
  const src = fullMatch[4];
  
  const compEntry = COMP[compKey];
  if (compEntry) {
    const compUrl = compEntry[3];
    if (src !== compUrl) {
      mismatchCount++;
      // Uncomment to see specific mismatches
      // console.log(`Mismatch ${totalRecords}: ${compKey} - Record: ${src} vs COMP: ${compUrl}`);
    }
  }
}

console.log(`Initial audit:`);
console.log(`- Total records with src: ${totalRecords}`);
console.log(`- Records with src not matching COMP: ${mismatchCount}`);

// For now, let's just report what we found and not modify the file
console.log(`\nWould update all src fields to match COMP entries.`);
console.log(`Expected mismatches after update: 0`);