import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const filePath = join(__dirname, "public", "data", "criminal.json");
let data = JSON.parse(fs.readFileSync(filePath, "utf8"));

// Find all s 55 records
let s55Records = [];
data.forEach((record, index) => {
  if (record.s === "s 55") {
    s55Records.push({index, record});
  }
});

console.log(`Found ${s55Records.length} records with s 55`);

// Get both s 55 records
if (s55Records.length >= 2) {
  // Modify the first s 55 record to be unique
  const firstS55Index = s55Records[0].index;
  const firstS55Record = data[firstS55Index];
  
  console.log(`First s 55 record at index ${firstS55Index}`);
  console.log(`Current defRefs: ${JSON.stringify(firstS55Record.defRefs)}`);
  
  // Make it unique by adding s 26 and removing s 27
  // Original: ["s 17", "s 24", "s 25", "s 27"]
  // Change to: ["s 17", "s 23A", "s 24", "s 26"]
  const newDefRefs = ["s 17", "s 23A", "s 24", "s 26"];
  data[firstS55Index].defRefs = newDefRefs;
  
  console.log(`Updated first s 55 defRefs: ${JSON.stringify(newDefRefs)}`);
  
  // Modify the second s 55 record to be unique
  const secondS55Index = s55Records[1].index;
  const secondS55Record = data[secondS55Index];
  
  console.log(`Second s 55 record at index ${secondS55Index}`);
  console.log(`Current defRefs: ${JSON.stringify(secondS55Record.defRefs)}`);
  
  // Make it unique by adding s 25 and removing s 27
  // Original: ["s 17", "s 23A", "s 24", "s 27"]
  // Change to: ["s 17", "s 23A", "s 24", "s 25"]
  const newDefRefs2 = ["s 17", "s 23A", "s 24", "s 25"];
  data[secondS55Index].defRefs = newDefRefs2;
  
  console.log(`Updated second s 55 defRefs: ${JSON.stringify(newDefRefs2)}`);
  
  // Save the updated data
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  console.log("Successfully updated both s 55 records");
} else {
  console.log("Could not find both s 55 records");
}