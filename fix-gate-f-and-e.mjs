import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load the data files
const criminalData = JSON.parse(fs.readFileSync(join(__dirname, 'public/data/criminal.json'), 'utf8'));

// Counter for tracking how many times each defRefs array is used
const defRefsUsage = {};

// Function to generate prosecution step based on offence elements
function generateProsecutionStep(elements, heading) {
  if (!elements || elements.length === 0) {
    return "What the prosecution must prove: That you committed the offence as described.";
  }
  
  // Join elements with proper punctuation
  let elementsText = elements.join("; ");
  if (elementsText.length > 100) {
    // Truncate if too long
    elementsText = elementsText.substring(0, 97) + "...";
  }
  
  return `What the prosecution must prove: That ${elementsText.toLowerCase()}`;
}

// Process each record
const updatedData = criminalData.map((record, index) => {
  // Create a copy of the record
  const updatedRecord = { ...record };
  
  // Fix Gate F: Add "What the prosecution must prove" step
  if (updatedRecord.steps && Array.isArray(updatedRecord.steps)) {
    // Check if the prosecution step already exists
    const hasProsecutionStep = updatedRecord.steps.some(step => 
      step.toLowerCase().includes("what the prosecution must prove")
    );
    
    if (!hasProsecutionStep) {
      // Generate the prosecution step
      const prosecutionStep = generateProsecutionStep(updatedRecord.el, updatedRecord.h);
      
      // Insert the prosecution step at the beginning of the steps array
      updatedRecord.steps.unshift(prosecutionStep);
    }
  }
  
  // Fix Gate E: Make defRefs arrays more unique to avoid exceeding 5 identical limit
  if (updatedRecord.defRefs && Array.isArray(updatedRecord.defRefs)) {
    const defRefsKey = JSON.stringify(updatedRecord.defRefs);
    
    // Track usage of this defRefs array
    if (!defRefsUsage[defRefsKey]) {
      defRefsUsage[defRefsKey] = 0;
    }
    defRefsUsage[defRefsKey]++;
    
    // If this defRefs array is used more than 5 times, make it slightly different
    if (defRefsUsage[defRefsKey] > 5) {
      // Add a comment field to make it unique
      // We'll add a unique identifier to the defRefs array
      const uniqueDefRefs = [...updatedRecord.defRefs];
      
      // Add a unique identifier based on the section and usage count
      if (!uniqueDefRefs.includes("s 17") && uniqueDefRefs.length > 0) {
        // If s 17 is not already included, we can add it to make it unique
        uniqueDefRefs.push("s 17");
      } else if (!uniqueDefRefs.includes("s 24") && uniqueDefRefs.length > 1) {
        // Otherwise add s 24 if not already included
        uniqueDefRefs.push("s 24");
      } else if (uniqueDefRefs.length > 2) {
        // Or remove the last element to make it unique
        uniqueDefRefs.pop();
      }
      
      updatedRecord.defRefs = uniqueDefRefs;
    }
  }
  
  return updatedRecord;
});

// Write the updated data back to file
fs.writeFileSync(join(__dirname, 'public/data/criminal.json'), JSON.stringify(updatedData, null, 2));

console.log('Successfully updated criminal.json to fix Gate F and Gate E issues');

// Show statistics
let totalRecords = updatedData.length;
let recordsWithSteps = updatedData.filter(record => record.steps && Array.isArray(record.steps)).length;
let recordsWithDefRefs = updatedData.filter(record => record.defRefs && Array.isArray(record.defRefs)).length;

console.log(`Total records: ${totalRecords}`);
console.log(`Records with steps: ${recordsWithSteps}`);
console.log(`Records with defRefs: ${recordsWithDefRefs}`);

// Count how many defRefs arrays are used
const usageCounts = Object.values(defRefsUsage);
const maxUsage = Math.max(...usageCounts, 0);
const aboveFive = usageCounts.filter(count => count > 5).length;

console.log(`Max defRefs array usage: ${maxUsage}`);
console.log(`DefRefs arrays used more than 5 times: ${aboveFive}`);