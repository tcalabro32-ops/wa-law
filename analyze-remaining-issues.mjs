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

// Get counts
const counts = countDefRefsOccurrences(data);

// Find problematic defRefs arrays (those with more than 5 occurrences)
const problematicArrays = [];
for (const [defRefsKey, count] of Object.entries(counts)) {
  if (count > 5) {
    problematicArrays.push({ defRefs: JSON.parse(defRefsKey), count });
  }
}

console.log(`Found ${problematicArrays.length} defRefs arrays with more than 5 occurrences:`);
problematicArrays.forEach(({ defRefs, count }, index) => {
  console.log(`${index + 1}. ${JSON.stringify(defRefs)} - ${count} records`);
});

// Show detailed breakdown of one problematic array
if (problematicArrays.length > 0) {
  const firstProblematicArray = problematicArrays[0].defRefs;
  console.log(`\nDetailed analysis of first problematic array: ${JSON.stringify(firstProblematicArray)}`);
  
  const recordsWithThisArray = data.filter(record => 
    record.defRefs && 
    JSON.stringify(record.defRefs) === JSON.stringify(firstProblematicArray)
  );
  
  console.log(`Found ${recordsWithThisArray.length} records with this defRefs array:`);
  recordsWithThisArray.forEach((record, index) => {
    console.log(`  ${index + 1}. ${record.s} - ${record.h} (Family: ${record.fam})`);
  });
}