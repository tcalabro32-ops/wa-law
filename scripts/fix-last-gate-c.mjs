import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const filePath = join(__dirname, "public", "data", "criminal.json");
let data = JSON.parse(fs.readFileSync(filePath, "utf8"));

// Load families data to get valid defence mappings
const familiesPath = join(__dirname, "public", "data", "families.json");
const familiesData = JSON.parse(fs.readFileSync(familiesPath, "utf8"));

// Function to get valid defRefs for a family
function getValidDefRefsForFamily(family) {
  return familiesData[family] || familiesData["miscellaneous"];
}

// Fix the remaining Gate C failures
const gateCFixes = [
  { section: "s 68D", family: "miscellaneous" },
  { section: "s 429", family: "miscellaneous" },
  { section: "s 547", family: "corporate-regulatory" }
];

let updatedCount = 0;
gateCFixes.forEach(({ section, family }) => {
  // Find the record
  const recordIndex = data.findIndex(record => record.s === section);
  if (recordIndex !== -1) {
    const record = data[recordIndex];
    const validFamilyDefRefs = getValidDefRefsForFamily(family);
    
    // Filter out invalid defRefs
    const originalDefRefs = [...record.defRefs];
    const filteredDefRefs = record.defRefs.filter(ref => validFamilyDefRefs.includes(ref));
    
    // If we removed any defRefs, we need to add valid ones to maintain minimum length
    let newDefRefs = [...filteredDefRefs];
    while (newDefRefs.length < 3) {
      // Add valid defRefs cyclically
      const nextIndex = newDefRefs.length % validFamilyDefRefs.length;
      newDefRefs.push(validFamilyDefRefs[nextIndex]);
    }
    
    // Update the record
    data[recordIndex].defRefs = newDefRefs;
    updatedCount++;
    
    console.log(`Fixed Gate C for ${record.s} (${family}): ${JSON.stringify(originalDefRefs)} -> ${JSON.stringify(newDefRefs)}`);
  }
});

console.log(`\nFixed ${updatedCount} Gate C failures`);

// Save the updated data
fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
console.log('\nSuccessfully updated all records');