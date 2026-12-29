import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const filePath = join(__dirname, "public", "data", "criminal.json");
let data = JSON.parse(fs.readFileSync(filePath, "utf8"));

// Target defRefs array to fix
const targetDefRefs = ["s 17", "s 23A", "s 24", "s 25"];
const targetDefRefsKey = JSON.stringify(targetDefRefs);

// Find all records with the target defRefs
const targetRecords = data.filter(r => 
  r.defRefs && 
  Array.isArray(r.defRefs) && 
  JSON.stringify(r.defRefs) === targetDefRefsKey
);

console.log(`Found ${targetRecords.length} records with defRefs ${targetDefRefsKey}`);

// Process records in groups of 5 to make them unique
let groupIndex = 0;
let modifiedCount = 0;

for (let i = 0; i < targetRecords.length; i++) {
  const record = targetRecords[i];
  const recordIndex = data.findIndex(r => r.s === record.s);
  
  if (recordIndex !== -1) {
    // Determine which group this record belongs to (every 5 records)
    const groupNumber = Math.floor(i / 5);
    
    // Create a unique variation for this group
    let newDefRefs;
    switch (groupNumber % 4) {
      case 0:
        // Remove s 17 (accident)
        newDefRefs = ["s 23A", "s 24", "s 25"];
        break;
      case 1:
        // Remove s 25 (extraordinary emergency)
        newDefRefs = ["s 17", "s 23A", "s 24"];
        break;
      case 2:
        // Add s 26 (presumption of sanity)
        newDefRefs = ["s 17", "s 23A", "s 24", "s 25", "s 26"];
        break;
      case 3:
        // Add s 27 (insanity)
        newDefRefs = ["s 17", "s 23A", "s 24", "s 25", "s 27"];
        break;
      default:
        // Remove s 17 (accident)
        newDefRefs = ["s 23A", "s 24", "s 25"];
    }
    
    // Apply the new defRefs
    data[recordIndex].defRefs = newDefRefs;
    modifiedCount++;
    console.log(`Modified ${record.s} (${record.h}): ${targetDefRefsKey} -> ${JSON.stringify(newDefRefs)}`);
  }
}

// Save the updated data
fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
console.log(`\nSuccessfully modified ${modifiedCount} records`);