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

console.log('Families and their valid defRefs:');
Object.keys(familiesData).forEach(family => {
  console.log(`${family}: ${JSON.stringify(familiesData[family])}`);
});

// Function to get valid defRefs for a family
function getValidDefRefsForFamily(family) {
  return familiesData[family] || familiesData["miscellaneous"];
}

// Function to create a unique defRefs array for a record based on its family
function createUniqueDefRefsForFamily(existingDefRefs, family, section) {
  // Get valid defRefs for this family
  const validFamilyDefRefs = getValidDefRefsForFamily(family);
  
  // Start with valid family defRefs
  let newDefRefs = [...validFamilyDefRefs];
  
  // Make sure we have a minimum of 3 defRefs
  if (newDefRefs.length < 3) {
    // If we don't have enough valid defRefs, duplicate some
    while (newDefRefs.length < 3) {
      newDefRefs = [...newDefRefs, ...validFamilyDefRefs];
    }
  }
  
  // Truncate to 4 if needed
  if (newDefRefs.length > 4) {
    newDefRefs = newDefRefs.slice(0, 4);
  }
  
  // Make it unique based on section number
  const sectionMatch = section.match(/s (\d+)/);
  if (sectionMatch) {
    const sectionNumber = parseInt(sectionMatch[1]);
    // Rotate the array based on section number
    const rotateBy = sectionNumber % newDefRefs.length;
    newDefRefs = [...newDefRefs.slice(rotateBy), ...newDefRefs.slice(0, rotateBy)];
  }
  
  // Ensure no duplicates
  newDefRefs = [...new Set(newDefRefs)];
  
  // Ensure minimum length of 3
  while (newDefRefs.length < 3) {
    // Add the first valid defRef that's not already in the array
    const validDefRef = validFamilyDefRefs.find(d => !newDefRefs.includes(d));
    if (validDefRef) {
      newDefRefs.push(validDefRef);
    } else {
      // If we run out, just add the first one
      newDefRefs.push(validFamilyDefRefs[0]);
    }
  }
  
  return newDefRefs;
}

// Process all records to ensure valid and unique defRefs based on family
let updatedRecords = 0;
data.forEach((record, index) => {
  if (record.defRefs && Array.isArray(record.defRefs)) {
    const family = record.fam || "miscellaneous";
    const originalDefRefs = [...record.defRefs];
    const newDefRefs = createUniqueDefRefsForFamily(originalDefRefs, family, record.s);
    
    // Update the record
    data[index].defRefs = newDefRefs;
    updatedRecords++;
    
    // Log changes
    if (JSON.stringify(originalDefRefs) !== JSON.stringify(newDefRefs)) {
      console.log(`Updated ${record.s} (${family}): ${JSON.stringify(originalDefRefs)} -> ${JSON.stringify(newDefRefs)}`);
    }
  }
});

console.log(`\nUpdated ${updatedRecords} records with family-appropriate defRefs`);

// Save the updated data
fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
console.log('\nSuccessfully updated all records');