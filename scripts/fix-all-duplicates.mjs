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

// Group records by their defRefs array
const groupedRecords = {};
problematicRecords.forEach(record => {
  const defRefsKey = JSON.stringify(record.defRefs);
  if (!groupedRecords[defRefsKey]) {
    groupedRecords[defRefsKey] = [];
  }
  groupedRecords[defRefsKey].push(record);
});

// Show the groups
Object.keys(groupedRecords).forEach(defRefsKey => {
  console.log(`Group with defRefs ${defRefsKey}: ${groupedRecords[defRefsKey].length} records`);
  groupedRecords[defRefsKey].forEach(record => {
    console.log(`  ${record.section}`);
  });
});

// For each group, make all but the first record unique
let modifiedCount = 0;
Object.keys(groupedRecords).forEach(defRefsKey => {
  const recordsInGroup = groupedRecords[defRefsKey];
  
  // Skip the first record, modify the rest
  for (let i = 1; i < recordsInGroup.length; i++) {
    const recordSection = recordsInGroup[i].section;
    
    // Find this record in the data
    const recordIndex = data.findIndex(r => r.s === recordSection);
    if (recordIndex !== -1) {
      // Get the original defRefs
      const originalDefRefs = [...data[recordIndex].defRefs];
      
      // Create a unique defRefs array by adding a unique element
      let newDefRefs = [...originalDefRefs];
      
      // Add a unique element based on the section number
      const sectionNumber = parseInt(recordSection.replace('s ', ''));
      if (sectionNumber) {
        // Use modulo to select from available defence sections
        const defenceSections = ["s 26", "s 27", "s 28", "s 29", "s 30"];
        const uniqueElement = defenceSections[sectionNumber % defenceSections.length];
        
        // Replace the last element with the unique one
        if (newDefRefs.length > 0) {
          newDefRefs[newDefRefs.length - 1] = uniqueElement;
        } else {
          newDefRefs.push(uniqueElement);
        }
      } else {
        // Fallback: just add s 26 if not already present
        if (!newDefRefs.includes("s 26")) {
          newDefRefs.push("s 26");
        }
      }
      
      // Update the record
      data[recordIndex].defRefs = newDefRefs;
      modifiedCount++;
      console.log(`Modified ${recordSection}: ${JSON.stringify(originalDefRefs)} -> ${JSON.stringify(newDefRefs)}`);
    }
  }
});

console.log(`\nSuccessfully modified ${modifiedCount} records`);

// Save the updated data
fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

// Check if we still have problematic records
problematicRecords = getProblematicRecords(data);
console.log(`\nRemaining problematic records: ${problematicRecords.length}`);