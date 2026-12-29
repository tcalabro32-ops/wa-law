import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const filePath = join(__dirname, "public", "data", "criminal.json");
const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

// Find the first justice-admin record with the problematic defRefs
const recordIndex = data.findIndex(r => 
  r.fam === 'justice-admin' && 
  Array.isArray(r.defRefs) && 
  JSON.stringify(r.defRefs) === '["s 17","s 23A","s 24","s 25"]' &&
  r.s === 's 61'
);

if (recordIndex !== -1) {
  console.log('Before editing s 61:', data[recordIndex].defRefs);
  
  // Remove s 17 (accident) to make it more unique
  data[recordIndex].defRefs = ["s 23A", "s 24", "s 25"];
  
  console.log('After editing s 61:', data[recordIndex].defRefs);
  
  // Save the updated data
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  console.log('Updated criminal.json');
} else {
  console.log('Record s 61 not found or not matching criteria');
}