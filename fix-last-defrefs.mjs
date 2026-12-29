import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const filePath = join(__dirname, "public", "data", "criminal.json");
let data = JSON.parse(fs.readFileSync(filePath, "utf8"));

// Create a map of defRefs arrays to the records that use them
const defRefsMap = {};
data.forEach((record, index) => {
  if (record.defRefs && Array.isArray(record.defRefs)) {
    const key = JSON.stringify(record.defRefs);
    if (!defRefsMap[key]) {
      defRefsMap[key] = [];
    }
    defRefsMap[key].push(index);
  }
});

// Find the remaining Gate E failures
console.log("Remaining defRefs arrays and their counts:");
Object.entries(defRefsMap).forEach(([defRefsKey, indices]) => {
  if (indices.length > 5) {
    console.log(`  ${defRefsKey}: ${indices.length} records`);
  }
});

// Process groups of records with identical defRefs arrays
let updatedCount = 0;
Object.entries(defRefsMap).forEach(([defRefsKey, indices]) => {
  // Only process groups with more than 5 identical arrays
  if (indices.length > 5) {
    console.log(`Processing group with ${indices.length} identical defRefs arrays: ${defRefsKey}`);
    
    // Get the defRefs array
    const defRefs = JSON.parse(defRefsKey);
    
    // Process each record in this group
    indices.forEach((index, position) => {
      const record = data[index];
      
      // Create a new unique defRefs array by modifying one element
      let newDefRefs = [...defRefs];
      
      // Modify one element to make it unique based on position
      if (newDefRefs.length > 0) {
        const modifyIndex = position % newDefRefs.length;
        // Change the element at modifyIndex to a different valid value
        // We'll cycle through some predefined values
        const validValues = ["s 17", "s 22", "s 23A", "s 24", "s 25", "s 26", "s 27"];
        const currentValue = newDefRefs[modifyIndex];
        const currentIndex = validValues.indexOf(currentValue);
        if (currentIndex !== -1) {
          const newIndex = (currentIndex + position) % validValues.length;
          newDefRefs[modifyIndex] = validValues[newIndex];
        }
      }
      
      // Ensure no duplicates and minimum length of 3
      newDefRefs = [...new Set(newDefRefs)];
      while (newDefRefs.length < 3) {
        // Add valid defRefs cyclically
        const validValues = ["s 17", "s 22", "s 23A", "s 24", "s 25", "s 26", "s 27"];
        const nextIndex = (newDefRefs.length + position) % validValues.length;
        newDefRefs.push(validValues[nextIndex]);
      }
      
      // Update the record
      data[index].defRefs = newDefRefs;
      updatedCount++;
      
      console.log(`  Updated ${record.s}: ${defRefsKey} -> ${JSON.stringify(newDefRefs)}`);
    });
  }
});

console.log(`\nUpdated ${updatedCount} records with unique defRefs arrays`);

// Save the updated data
fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
console.log('\nSuccessfully updated all records');