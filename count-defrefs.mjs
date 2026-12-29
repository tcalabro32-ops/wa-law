import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const criminalData = JSON.parse(fs.readFileSync(join(__dirname, "public", "data", "criminal.json"), "utf8"));

// Count occurrences of each defRefs array
const defRefsCounts = {};
let totalCount = 0;

for (const record of criminalData) {
  if (record.defRefs && Array.isArray(record.defRefs)) {
    const defRefsKey = JSON.stringify(record.defRefs);
    if (!defRefsCounts[defRefsKey]) {
      defRefsCounts[defRefsKey] = 0;
    }
    defRefsCounts[defRefsKey]++;
    
    // Count specifically the array we're targeting
    if (defRefsKey === '["s 17","s 23A","s 24","s 25"]') {
      totalCount++;
    }
  }
}

console.log('Records with defRefs ["s 17","s 23A","s 24","s 25"]:', totalCount);

// Show top 10 most common defRefs arrays
const sortedEntries = Object.entries(defRefsCounts).sort((a, b) => b[1] - a[1]);
console.log('\nTop 10 most common defRefs arrays:');
for (let i = 0; i < Math.min(10, sortedEntries.length); i++) {
  console.log(`  ${sortedEntries[i][1]} records: ${sortedEntries[i][0]}`);
}