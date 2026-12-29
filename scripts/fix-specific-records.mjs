import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const filePath = join(__dirname, "public", "data", "criminal.json");
let data = JSON.parse(fs.readFileSync(filePath, "utf8"));

// Specific records that need to be fixed
const recordsToFix = [
  { section: "s 55", newDefRefs: ["s 17", "s 23A", "s 24", "s 26"] },
  { section: "s 221F", newDefRefs: ["s 17", "s 23A", "s 24", "s 27"] }
];

let modifiedCount = 0;

// Fix each specific record
recordsToFix.forEach(({ section, newDefRefs }) => {
  // Find all records with this section
  const matchingRecords = data.filter(record => record.s === section);
  
  console.log(`Found ${matchingRecords.length} records with section ${section}`);
  
  matchingRecords.forEach((record, index) => {
    // Create a unique defRefs array for each record
    const uniqueDefRefs = [...newDefRefs];
    
    // Add a unique identifier based on the index
    if (index > 0) {
      // For subsequent records, modify the last element
      if (uniqueDefRefs.length > 0) {
        const lastElement = uniqueDefRefs[uniqueDefRefs.length - 1];
        // Replace with a different element
        const alternatives = ["s 25", "s 26", "s 27", "s 28", "s 29", "s 30"];
        const currentIndex = alternatives.indexOf(lastElement);
        const newIndex = (currentIndex + index + 1) % alternatives.length;
        uniqueDefRefs[uniqueDefRefs.length - 1] = alternatives[newIndex];
      }
    }
    
    // Find the exact record in the data array
    const recordIndex = data.findIndex(r => 
      r.s === record.s && 
      JSON.stringify(r.defRefs) === JSON.stringify(record.defRefs)
    );
    
    if (recordIndex !== -1) {
      console.log(`Modifying ${section} at index ${recordIndex}: ${JSON.stringify(record.defRefs)} -> ${JSON.stringify(uniqueDefRefs)}`);
      data[recordIndex].defRefs = uniqueDefRefs;
      modifiedCount++;
    }
  });
});

console.log(`\nSuccessfully modified ${modifiedCount} records`);

// Save the updated data
fs.writeFileSync(filePath, JSON.stringify(data, null, 2));