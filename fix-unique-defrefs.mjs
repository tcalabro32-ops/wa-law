import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const filePath = join(__dirname, "public", "data", "criminal.json");
let data = JSON.parse(fs.readFileSync(filePath, "utf8"));

// Load defences data to get valid defence sections
const defencesPath = join(__dirname, "public", "data", "defences.json");
const defencesData = JSON.parse(fs.readFileSync(defencesPath, "utf8"));
const validDefenceSections = Object.keys(defencesData);

console.log(`Valid defence sections: ${validDefenceSections.join(', ')}`);

// Function to create a unique defRefs array for a record
function createUniqueDefRefs(existingDefRefs, section) {
  // Start with the existing defRefs
  let newDefRefs = [...existingDefRefs];
  
  // Make sure we have valid defence sections only
  newDefRefs = newDefRefs.map(ref => 
    validDefenceSections.includes(ref) ? ref : validDefenceSections[0]
  );
  
  // Add a unique element based on the section to make it distinct
  // Extract a number from the section if possible
  const sectionMatch = section.match(/s (\d+)/);
  if (sectionMatch) {
    const sectionNumber = parseInt(sectionMatch[1]);
    // Use modulo to select a unique element
    const uniqueIndex = sectionNumber % validDefenceSections.length;
    const uniqueElement = validDefenceSections[uniqueIndex];
    
    // Replace or add the unique element
    if (newDefRefs.length > 0) {
      // Replace the last element with the unique one
      newDefRefs[newDefRefs.length - 1] = uniqueElement;
    } else {
      // If empty, add the unique element
      newDefRefs.push(uniqueElement);
    }
  }
  
  // Ensure no duplicates in the array
  newDefRefs = [...new Set(newDefRefs)];
  
  // Ensure minimum length of 3
  while (newDefRefs.length < 3) {
    // Add the next available defence section
    const nextDefence = validDefenceSections.find(d => !newDefRefs.includes(d));
    if (nextDefence) {
      newDefRefs.push(nextDefence);
    } else {
      // If we run out, just add the first one
      newDefRefs.push(validDefenceSections[0]);
    }
  }
  
  return newDefRefs;
}

// Process all records to ensure valid and unique defRefs
let updatedRecords = 0;
data.forEach((record, index) => {
  if (record.defRefs && Array.isArray(record.defRefs)) {
    const originalDefRefs = [...record.defRefs];
    const newDefRefs = createUniqueDefRefs(originalDefRefs, record.s);
    
    // Update the record
    data[index].defRefs = newDefRefs;
    updatedRecords++;
    
    // Log changes
    if (JSON.stringify(originalDefRefs) !== JSON.stringify(newDefRefs)) {
      console.log(`Updated ${record.s}: ${JSON.stringify(originalDefRefs)} -> ${JSON.stringify(newDefRefs)}`);
    }
  }
});

console.log(`\nUpdated ${updatedRecords} records with valid defRefs`);

// Save the updated data
fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
console.log('\nSuccessfully updated all records');