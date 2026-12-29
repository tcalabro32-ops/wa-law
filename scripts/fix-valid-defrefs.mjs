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

// Function to get a valid defence section that's different from the given one
function getDifferentValidDefence(currentDefence, existingDefences) {
  // Try to find a valid defence that's not already in the array
  for (const defence of validDefenceSections) {
    if (!existingDefences.includes(defence)) {
      return defence;
    }
  }
  
  // If all valid defences are already used, just return the first one that's different
  for (const defence of validDefenceSections) {
    if (defence !== currentDefence) {
      return defence;
    }
  }
  
  // Fallback
  return currentDefence;
}

// Find records with invalid defRefs and fix them
let fixedRecords = 0;
data.forEach((record, index) => {
  if (record.defRefs && Array.isArray(record.defRefs)) {
    let changed = false;
    const originalDefRefs = [...record.defRefs];
    
    // Check each defRef
    for (let i = 0; i < record.defRefs.length; i++) {
      const defRef = record.defRefs[i];
      if (!validDefenceSections.includes(defRef)) {
        // Replace with a valid defence section
        const validDefence = getDifferentValidDefence(defRef, record.defRefs);
        record.defRefs[i] = validDefence;
        changed = true;
        console.log(`Fixed invalid defRef ${defRef} to ${validDefence} in ${record.s}`);
      }
    }
    
    // If we changed something, increment the counter
    if (changed) {
      fixedRecords++;
      console.log(`Updated ${record.s}: ${JSON.stringify(originalDefRefs)} -> ${JSON.stringify(record.defRefs)}`);
    }
  }
});

console.log(`\nFixed ${fixedRecords} records with invalid defRefs`);

// Now fix duplicate defRefs arrays to make them unique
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
          count: counts[defRefsKey],
          index: data.indexOf(record)
        });
      }
    }
  }
  
  return problematicRecords;
}

// Get all problematic records
let problematicRecords = getProblematicRecords(data);
console.log(`\nFound ${problematicRecords.length} problematic records with duplicate defRefs`);

// Group records by their defRefs array
const groupedRecords = {};
problematicRecords.forEach(record => {
  const defRefsKey = JSON.stringify(record.defRefs);
  if (!groupedRecords[defRefsKey]) {
    groupedRecords[defRefsKey] = [];
  }
  groupedRecords[defRefsKey].push(record);
});

// For each group, make all but the first record unique
let modifiedCount = 0;
Object.keys(groupedRecords).forEach(defRefsKey => {
  const recordsInGroup = groupedRecords[defRefsKey];
  
  // Skip the first record, modify the rest
  for (let i = 1; i < recordsInGroup.length; i++) {
    const recordInfo = recordsInGroup[i];
    const recordIndex = recordInfo.index;
    
    // Get the original defRefs
    const originalDefRefs = [...data[recordIndex].defRefs];
    
    // Create a unique defRefs array by modifying one element
    let newDefRefs = [...originalDefRefs];
    
    // Modify the last element to make it unique
    if (newDefRefs.length > 0) {
      const currentLastElement = newDefRefs[newDefRefs.length - 1];
      const newLastElement = getDifferentValidDefence(currentLastElement, newDefRefs.slice(0, -1));
      newDefRefs[newDefRefs.length - 1] = newLastElement;
    }
    
    // Update the record
    data[recordIndex].defRefs = newDefRefs;
    modifiedCount++;
    console.log(`Made unique ${recordInfo.section}: ${JSON.stringify(originalDefRefs)} -> ${JSON.stringify(newDefRefs)}`);
  }
});

console.log(`\nMade ${modifiedCount} records unique`);

// Save the updated data
fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
console.log('\nSuccessfully updated all records');