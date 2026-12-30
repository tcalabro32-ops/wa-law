#!/usr/bin/env node

import fs from 'fs';
import path from 'path';

const DATA_DIR = './public/data';
const INDEX_FILE = path.join(DATA_DIR, 'index.json');
const DEFENCES_FILE = path.join(DATA_DIR, 'defences.json');
const INDEX_HTML = './public/index.html';

// Read index.json to get expected counts and area order
const indexData = JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8'));
const expectedTotal = indexData.total;
let areaCounts = {};
indexData.areas.forEach(area => {
  areaCounts[area.a] = area.n;
});

// Get area files in the same order as index.json
const areaFiles = indexData.areas.map(area => area.a);

// Read defences.json
const defencesData = JSON.parse(fs.readFileSync(DEFENCES_FILE, 'utf8'));

let totalRecords = 0;
let criminalRecords = 0;
let recordsWithDefRefsAndEmptyDefNote = 0;

// Process each area file
for (const area of areaFiles) {
  const filePath = path.join(DATA_DIR, `${area}.json`);
  if (!fs.existsSync(filePath)) continue;
  
  console.error(`Processing ${filePath}`);
  let areaData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  // Update total records count
  totalRecords += areaData.length;
  
  // Update criminal records count
  if (area === 'criminal') {
    criminalRecords = areaData.length;
  }
  
  let modified = false;
  
  // Process each record in the area
  for (let i = 0; i < areaData.length; i++) {
    const record = areaData[i];
    let recordModified = false;
    
    // Stamp with area key if absent
    if (!record.a) {
      record.a = area;
      recordModified = true;
    }
    
    // Count records with defRefs and empty defNote
    if (record.defRefs && record.defRefs.length > 0) {
      if (!record.defNote || record.defNote.trim() === '') {
        recordsWithDefRefsAndEmptyDefNote++;
      }
    }
    
    // Update the record back in the array if modified
    if (recordModified) {
      areaData[i] = record;
      modified = true;
    }
  }
  
  // Serialize area file back with 2-space indent only if modified
  if (modified) {
    fs.writeFileSync(filePath, JSON.stringify(areaData, null, 2));
  }
}

// Print count of records with defRefs and empty defNote
console.log(`Records with defRefs and empty defNote: ${recordsWithDefRefsAndEmptyDefNote}`);

// Check DATA MISMATCH
if (totalRecords !== expectedTotal) {
  console.error(`DATA MISMATCH total: ${totalRecords} vs ${expectedTotal}`);
  process.exit(1);
}

if (areaCounts.criminal && criminalRecords !== areaCounts.criminal) {
  console.error(`DATA MISMATCH criminal: ${criminalRecords} vs ${areaCounts.criminal}`);
  process.exit(1);
}

console.log(`PASS ${totalRecords}`);

// Update index.html with the data
updateIndexHtml();

function updateIndexHtml() {
  // Read index.html
  let indexHtml = fs.readFileSync(INDEX_HTML, 'utf8');
  
  // Find the start and end of the RAW data section
  const startMarker = '<!-- START OF INLINE RAW DATA -->';
  const startIndex = indexHtml.indexOf(startMarker);
  if (startIndex === -1) {
    console.error('Could not find start marker in index.html');
    process.exit(1);
  }
  
  // Find the position right after "const RAW=["
  const constRawStart = indexHtml.indexOf('const RAW=[');
  if (constRawStart === -1) {
    console.error('Could not find "const RAW=[" in index.html');
    process.exit(1);
  }
  
  // Find the ]; that closes the RAW array
  const rawArrayStart = constRawStart + 'const RAW=['.length;
  let bracketCount = 1;
  let pos = rawArrayStart;
  
  // We need to find the matching closing bracket for the RAW array
  while (pos < indexHtml.length && bracketCount > 0) {
    if (indexHtml[pos] === '[') {
      bracketCount++;
    } else if (indexHtml[pos] === ']') {
      bracketCount--;
      if (bracketCount === 0) {
        // Found the closing bracket of the RAW array
        break;
      }
    }
    pos++;
  }
  
  if (bracketCount !== 0) {
    console.error('Could not find matching closing bracket for RAW array');
    process.exit(1);
  }
  
  // The end position is right after the closing bracket and semicolon
  const rawEndIndex = pos + 1; // Position right after ']'
  
  // Find the first occurrence of the end marker after the RAW data
  const endMarker = '<!-- END OF INLINE RAW DATA -->';
  const endMarkerIndex = indexHtml.indexOf(endMarker, rawEndIndex);
  if (endMarkerIndex === -1) {
    console.error('Could not find end marker in index.html');
    process.exit(1);
  }
  
  // Build the new RAW data
  let rawData = [];
  
  // Read all area files and collect records in the same order as index.json
  for (const area of areaFiles) {
    const filePath = path.join(DATA_DIR, `${area}.json`);
    if (!fs.existsSync(filePath)) continue;
    
    const areaData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    rawData = rawData.concat(areaData);
  }
  
  // Convert RAW data to JSON string
  const rawJson = JSON.stringify(rawData, null, 2);
  const rawSection = `const RAW=${rawJson}`;
  
  // Replace the old RAW section with the new one
  const beforeRaw = indexHtml.substring(0, constRawStart);
  const afterRaw = indexHtml.substring(endMarkerIndex); // Start from the end marker
  const newHtml = beforeRaw + rawSection + ';\n' + afterRaw;
  
  // Write back to index.html
  fs.writeFileSync(INDEX_HTML, newHtml);
}