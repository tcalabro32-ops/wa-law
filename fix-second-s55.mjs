import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const filePath = join(__dirname, "public", "data", "criminal.json");
let data = JSON.parse(fs.readFileSync(filePath, "utf8"));

// Find the second s 55 record (around line 10255)
let s55Records = [];
data.forEach((record, index) => {
  if (record.s === "s 55") {
    s55Records.push({index, record});
  }
});

console.log(`Found ${s55Records.length} records with s 55`);

// Get the second s 55 record
if (s55Records.length >= 2) {
  const secondS55Index = s55Records[1].index;
  const secondS55Record = data[secondS55Index];
  
  console.log(`Second s 55 record at index ${secondS55Index}`);
  console.log(`Current defRefs: ${JSON.stringify(secondS55Record.defRefs)}`);
  
  // Modify the defRefs to make it unique
  // Original: ["s 17", "s 23A", "s 24", "s 25"]
  // Change to: ["s 17", "s 23A", "s 24", "s 27"] (replace s 25 with s 27)
  const newDefRefs = ["s 17", "s 23A", "s 24", "s 27"];
  data[secondS55Index].defRefs = newDefRefs;
  
  console.log(`Updated defRefs: ${JSON.stringify(newDefRefs)}`);
  
  // Save the updated data
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  console.log("Successfully updated the second s 55 record");
} else {
  console.log("Could not find a second s 55 record");
}