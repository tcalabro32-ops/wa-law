import { readFileSync, writeFileSync } from "fs";

// Load the data files
const criminalData = JSON.parse(readFileSync("./public/data/criminal.json", "utf8"));
const families = JSON.parse(readFileSync("./public/data/families.json", "utf8"));
const defences = JSON.parse(readFileSync("./public/data/defences.json", "utf8"));

// For each record, add the def field based on its family
for (const record of criminalData) {
  const family = record.fam;
  
  // Get the defence provisions for this family
  if (families[family]) {
    // Map the defence references to actual defence provision texts
    const defenceProvisions = families[family].map(section => {
      if (defences[section]) {
        return `${section} ${defences[section].label}: ${defences[section].text}`;
      }
      return ""; // Return empty string if defence not found
    }).filter(provision => provision !== ""); // Filter out empty provisions
    
    record.def = defenceProvisions;
  } else {
    // Default to empty array if family not found
    record.def = [];
  }
}

// Write the updated data back to the file
writeFileSync("./public/data/criminal.json", JSON.stringify(criminalData, null, 2));

console.log("Added def field to all records");