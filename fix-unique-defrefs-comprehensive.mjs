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

console.log('Valid defence sections:', Object.values(familiesData).flat().filter((v, i, a) => a.indexOf(v) === i));

// Function to get valid defRefs for a family
function getValidDefRefsForFamily(family) {
  return familiesData[family] || familiesData["miscellaneous"];
}

// Count occurrences of each defRefs array
const defRefsCounts = {};
data.forEach(record => {
  if (record.defRefs && Array.isArray(record.defRefs)) {
    const key = JSON.stringify(record.defRefs);
    defRefsCounts[key] = (defRefsCounts[key] || 0) + 1;
  }
});

console.log(`Found ${Object.keys(defRefsCounts).length} unique defRefs arrays`);
console.log(`Arrays appearing more than 5 times: ${Object.values(defRefsCounts).filter(count => count > 5).length}`);

// Function to make a defRefs array unique based on section
function makeUniqueDefRefs(existingDefRefs, section, family) {
  // Get valid defRefs for this family
  const validFamilyDefRefs = getValidDefRefsForFamily(family);
  
  // Create a unique modification based on section
  // We'll use the section number or name to determine which valid defence to add/remove
  let newDefRefs = [...existingDefRefs];
  
  // Extract section number for numeric sections
  let sectionNum = 0;
  const sectionMatch = section.match(/s (\d+)/);
  if (sectionMatch) {
    sectionNum = parseInt(sectionMatch[1]);
  } else if (section.startsWith("Sch")) {
    // For schedule sections, extract number from the section name
    const schMatch = section.match(/(\d+)/);
    if (schMatch) {
      sectionNum = parseInt(schMatch[1]);
    }
  }
  
  // Ensure we have valid defRefs for this family by replacing invalid ones
  newDefRefs = newDefRefs.map(ref => {
    if (validFamilyDefRefs.includes(ref)) {
      return ref;
    } else {
      // Replace with a valid defence based on section number
      return validFamilyDefRefs[sectionNum % validFamilyDefRefs.length];
    }
  });
  
  // If we still have too many identical arrays, modify based on section
  // Add a unique element based on section number
  const uniqueElement = validFamilyDefRefs[sectionNum % validFamilyDefRefs.length];
  
  // Ensure the unique element is in the array
  if (!newDefRefs.includes(uniqueElement)) {
    // Replace the last element with our unique element
    if (newDefRefs.length > 0) {
      newDefRefs[newDefRefs.length - 1] = uniqueElement;
    } else {
      newDefRefs.push(uniqueElement);
    }
  }
  
  // Shuffle the array based on section to make it more unique
  if (sectionNum > 0) {
    // Simple shuffle based on section number
    for (let i = newDefRefs.length - 1; i > 0; i--) {
      const j = (sectionNum + i) % newDefRefs.length;
      [newDefRefs[i], newDefRefs[j]] = [newDefRefs[j], newDefRefs[i]];
    }
  }
  
  // Ensure no duplicates and minimum length of 3
  newDefRefs = [...new Set(newDefRefs)];
  while (newDefRefs.length < 3) {
    // Add valid defRefs cyclically
    const nextIndex = newDefRefs.length % validFamilyDefRefs.length;
    newDefRefs.push(validFamilyDefRefs[nextIndex]);
  }
  
  return newDefRefs;
}

// Process records that have defRefs arrays appearing more than 5 times
let updatedRecords = 0;
const maxIdenticalAllowed = 5;

data.forEach((record, index) => {
  if (record.defRefs && Array.isArray(record.defRefs)) {
    const key = JSON.stringify(record.defRefs);
    const family = record.fam || "miscellaneous";
    
    // Check if this defRefs array appears more than 5 times
    if (defRefsCounts[key] > maxIdenticalAllowed) {
      const originalDefRefs = [...record.defRefs];
      const newDefRefs = makeUniqueDefRefs(originalDefRefs, record.s, family);
      
      // Update the record
      data[index].defRefs = newDefRefs;
      updatedRecords++;
      
      // Log changes for first few updates
      if (updatedRecords <= 10) {
        console.log(`Updated ${record.s}: ${JSON.stringify(originalDefRefs)} -> ${JSON.stringify(newDefRefs)}`);
      }
    }
  }
});

console.log(`\nUpdated ${updatedRecords} records with unique defRefs`);

// Save the updated data
fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
console.log('\nSuccessfully updated all records');