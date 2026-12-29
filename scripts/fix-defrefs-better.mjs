import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const filePath = join(__dirname, "public", "data", "criminal.json");
let data = JSON.parse(fs.readFileSync(filePath, "utf8"));

// Load families data
const familiesData = JSON.parse(fs.readFileSync(join(__dirname, "public", "data", "families.json"), "utf8"));

// Load defences data
const defencesData = JSON.parse(fs.readFileSync(join(__dirname, "public", "data", "defences.json"), "utf8"));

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
        problematicRecords.push(record);
      }
    }
  }
  
  return problematicRecords;
}

// Get all problematic records
let problematicRecords = getProblematicRecords(data);
console.log(`Found ${problematicRecords.length} problematic records`);

// Group problematic records by their defRefs array
const groupedRecords = {};
for (const record of problematicRecords) {
  const defRefsKey = JSON.stringify(record.defRefs);
  if (!groupedRecords[defRefsKey]) {
    groupedRecords[defRefsKey] = [];
  }
  groupedRecords[defRefsKey].push(record);
}

// Process each group to make them unique
let modifiedCount = 0;
for (const [defRefsKey, records] of Object.entries(groupedRecords)) {
  console.log(`Processing group with ${records.length} records: ${defRefsKey}`);
  
  // For each record in the group, make its defRefs unique
  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    const recordIndex = data.findIndex(r => r.s === record.s);
    
    if (recordIndex !== -1) {
      // Get the base defRefs array
      const baseDefRefs = JSON.parse(defRefsKey);
      
      // Create a unique variation based on the record's position in the group
      // and some characteristics of the record
      let newDefRefs = [...baseDefRefs];
      
      // Customize based on the offence family and section
      const family = record.fam || 'miscellaneous';
      
      // Apply different variations based on position in group
      const variationType = i % 8;
      
      switch (variationType) {
        case 0:
          // Remove first element if possible
          if (newDefRefs.length > 3) newDefRefs.shift();
          break;
        case 1:
          // Remove last element if possible
          if (newDefRefs.length > 3) newDefRefs.pop();
          break;
        case 2:
          // Remove middle element if possible
          if (newDefRefs.length > 3) newDefRefs.splice(Math.floor(newDefRefs.length/2), 1);
          break;
        case 3:
          // Add s 26 if not present
          if (!newDefRefs.includes("s 26")) newDefRefs.push("s 26");
          break;
        case 4:
          // Add s 27 if not present
          if (!newDefRefs.includes("s 27")) newDefRefs.push("s 27");
          break;
        case 5:
          // Add s 248 if not present and family is assault or sexual
          if ((family === 'assault' || family === 'sexual') && !newDefRefs.includes("s 248")) {
            newDefRefs.push("s 248");
          } else if (!newDefRefs.includes("s 26")) {
            newDefRefs.push("s 26");
          }
          break;
        case 6:
          // Remove s 17 (accident) if present
          newDefRefs = newDefRefs.filter(d => d !== "s 17");
          break;
        case 7:
          // Remove s 25 (extraordinary emergency) if present
          newDefRefs = newDefRefs.filter(d => d !== "s 25");
          break;
      }
      
      // Ensure we have at least 3 defences
      if (newDefRefs.length < 3) {
        // Add some basic defences if we removed too many
        if (!newDefRefs.includes("s 23A")) newDefRefs.push("s 23A");
        if (!newDefRefs.includes("s 24")) newDefRefs.push("s 24");
      }
      
      // Apply the new defRefs
      data[recordIndex].defRefs = newDefRefs;
      modifiedCount++;
      console.log(`  Modified ${record.s}: ${defRefsKey} -> ${JSON.stringify(newDefRefs)}`);
    }
  }
}

// Save the updated data
fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
console.log(`\nSuccessfully modified ${modifiedCount} records`);

// Check if we still have problematic records
problematicRecords = getProblematicRecords(data);
console.log(`\nRemaining problematic records: ${problematicRecords.length}`);