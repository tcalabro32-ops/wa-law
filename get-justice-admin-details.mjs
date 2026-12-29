import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const criminalData = JSON.parse(fs.readFileSync(join(__dirname, "public", "data", "criminal.json"), "utf8"));

// Filter justice-admin records with the problematic defRefs
const problematicRecords = criminalData.filter(r => 
  r.fam === 'justice-admin' && 
  Array.isArray(r.defRefs) && 
  JSON.stringify(r.defRefs) === '["s 17","s 23A","s 24","s 25"]'
);

console.log('justice-admin records with defRefs ["s 17","s 23A","s 24","s 25"]:', 
  problematicRecords.slice(0, 10).map(r => ({s: r.s, h: r.h})));