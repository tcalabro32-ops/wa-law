import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const filePath = join(__dirname, "public", "data", "criminal.json");
let data = JSON.parse(fs.readFileSync(filePath, "utf8"));

// Function to count occurrences of each defRefs array
function countDefRefsOccurrences(data) {
  const counts = {};
  for (const record of data) {
    if (record.defRefs && Array.isArray(record.defRefs)) {
      const defRefsKey = JSON.stringify(record.defRefs);
      if (!counts[defRefsKey]) {
        counts[defRefsKey] = 0;
      }
      counts[defRefsKey]++;
    }
  }
  return counts;
}

// Function to get records with defRefs that exceed the 5 limit
function getProblematicRecords(data) {
  const counts = countDefRefsOccurrences(data);
  const problematicRecords = [];
  
  for (const record of data) {
    if (record.defRefs && Array.isArray(record.defRefs)) {
      const defRefsKey = JSON.stringify(record.defRefs);
      if (counts[defRefsKey] > 5) {
        problematicRecords.push({
          section: record.s,
          defRefs: record.defRefs,
          count: counts[defRefsKey]
        });
      }
    }
  }
  
  return problematicRecords;
}

// Get all problematic records
let problematicRecords = getProblematicRecords(data);
console.log(`Found ${problematicRecords.length} problematic records`);

// Show details of problematic records
problematicRecords.forEach(record => {
  console.log(`${record.section}: ${JSON.stringify(record.defRefs)} (${record.count} occurrences)`);
});

// Specifically check s 55
const s55Record = data.find(record => record.s === "s 55");
if (s55Record) {
  console.log(`\ns 55 record:`);
  console.log(`defRefs: ${JSON.stringify(s55Record.defRefs)}`);
  console.log(`defNote: "${s55Record.defNote}"`);
  console.log(`family: ${s55Record.fam}`);
}