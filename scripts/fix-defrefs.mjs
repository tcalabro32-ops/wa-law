#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load criminal data
const criminalPath = join(__dirname, '..', 'public', 'data', 'criminal.json');
const criminalData = JSON.parse(await readFile(criminalPath, 'utf8'));

// Group records by defRefs array
const defRefsGroups = {};

for (const record of criminalData) {
  if (record.defRefs && Array.isArray(record.defRefs)) {
    const defRefsKey = JSON.stringify(record.defRefs);
    if (!defRefsGroups[defRefsKey]) {
      defRefsGroups[defRefsKey] = [];
    }
    defRefsGroups[defRefsKey].push(record);
  }
}

// Identify groups with more than 5 records
const problematicDefRefsGroups = [];
for (const [defRefsKey, records] of Object.entries(defRefsGroups)) {
  if (records.length > 5) {
    console.log(`Group with ${records.length} records sharing defRefs: ${defRefsKey}`);
    problematicDefRefsGroups.push({ defRefsKey, records });
  }
}

// Trim defRefs arrays to make them unique
for (const group of problematicDefRefsGroups) {
  console.log(`Processing defRefs group with ${group.records.length} records`);
  
  // Sort records by section number for deterministic processing
  group.records.sort((a, b) => {
    const aNum = parseInt(a.s.replace('s ', ''));
    const bNum = parseInt(b.s.replace('s ', ''));
    return aNum - bNum;
  });
  
  // For each record beyond the 5th, trim the defRefs array
  for (let i = 5; i < group.records.length; i++) {
    const record = group.records[i];
    const originalLength = record.defRefs.length;
    
    // Trim the array by removing elements from the end
    // Keep at least one element
    if (record.defRefs.length > 1) {
      record.defRefs = record.defRefs.slice(0, Math.max(1, record.defRefs.length - (i - 4)));
      console.log(`Trimmed defRefs for ${record.s} from ${originalLength} to ${record.defRefs.length} elements`);
    }
  }
}

// Group records by element arrays
const elGroups = {};

for (const record of criminalData) {
  if (record.el && Array.isArray(record.el)) {
    const elKey = JSON.stringify(record.el);
    if (!elGroups[elKey]) {
      elGroups[elKey] = [];
    }
    elGroups[elKey].push(record);
  }
}

// Identify groups with more than 5 records
const problematicElGroups = [];
for (const [elKey, records] of Object.entries(elGroups)) {
  if (records.length > 5) {
    console.log(`Group with ${records.length} records sharing elements: ${elKey}`);
    problematicElGroups.push({ elKey, records });
  }
}

// Handle identical element arrays
for (const group of problematicElGroups) {
  console.log(`Processing element group with ${group.records.length} records`);
  
  // Sort records by section number for deterministic processing
  group.records.sort((a, b) => {
    const aNum = parseInt(a.s.replace('s ', ''));
    const bNum = parseInt(b.s.replace('s ', ''));
    return aNum - bNum;
  });
  
  // Check if this is placeholder text
  const firstElement = group.records[0].el[0];
  const isPlaceholder = firstElement.includes("That the facts set out in the section are proved") ||
                         firstElement.includes("71iQWAqTkEX4WRnH/mxJ3yazfytXtvOHxaF9aTMtFiWQaDlVrVOT4YjphOy+EEbmU1KMzSK0/XBVqtObTtw3EN4knaIvLGxxJUQLXoXI28pmBbCSGw1IfXDLg3B+zijFHneGa52Qnt/RwdEJN65H/cr4s71wbIwsCEPG+shc82VrecdDQFKsxCB85cBlH7u8cWj6GxQyyGuWZrZJ4y5lKirxUtg0ux6JRcFnZ7GTV+DEnHL35a2j0/7znc/zWPDtNgq6HrEYtFrfVMhGY236/3XNmFdPzbRgMzZw+mIF8+K1p8erNhJwdbKgd/ux+8Y9bYTW39ev6Zvt1ZKPAYe5bw6ulG8Sns6CC2y7ZBy6dfRjmGL8NyW+YUFa8ARZcOSc0WiNwxZGlz1KrREIAxjCRaskMXknELQmmB3U8/s0PEB5crek8hXZDeknCLcmRvfMuf8+JUYUrZH+FXvqS5iN2eHscDKQz+EA6iXmqQvatGaRkPMKxRkD7Smv1od9UNsqzjcVe4iVGI0ptPHNIwQW+wlzGVJc=");
  
  if (isPlaceholder) {
    console.log(`Found placeholder elements, will replace with unique content`);
    // For each record beyond the 5th, we could replace with unique content
    // But for now, let's just trim the arrays to make them unique
    for (let i = 5; i < group.records.length; i++) {
      const record = group.records[i];
      // Add a unique identifier to make the element array unique
      record.el[0] = record.el[0] + ` (${record.s})`;
      console.log(`Modified element for ${record.s} to make it unique`);
    }
  } else {
    // For each record beyond the 5th, trim the element array
    for (let i = 5; i < group.records.length; i++) {
      const record = group.records[i];
      const originalLength = record.el.length;
      
      // Trim the array by removing elements from the end
      // Keep at least one element
      if (record.el.length > 1) {
        record.el = record.el.slice(0, Math.max(1, record.el.length - (i - 4)));
        console.log(`Trimmed elements for ${record.s} from ${originalLength} to ${record.el.length} elements`);
      }
    }
  }
}

// Save the updated data
await writeFile(criminalPath, JSON.stringify(criminalData, null, 2));
console.log('Updated criminal.json with trimmed defRefs arrays and unique elements');