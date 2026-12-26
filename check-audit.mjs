import { readFileSync } from "node:fs";

// Read all records
const areas = ['criminal','traffic','family','bail','tenancy','consumer','work','debt','courts','government','health','housing','land'];
let allRecords = [];
areas.forEach(a => {
  const d = JSON.parse(readFileSync('public/data/' + a + '.json', 'utf8'));
  allRecords = allRecords.concat(d);
});

console.log('Total records:', allRecords.length);

// Check for missing src
const missingSrc = allRecords.filter(r => !r.src || !r.src.startsWith('https'));
console.log('Missing src:', missingSrc.length);

// Check for missing ver
const missingVer = allRecords.filter(r => !r.ver);
console.log('Missing ver:', missingVer.length);

// Check for missing compilation
const missingCompilation = allRecords.filter(r => !r.c);
console.log('Missing compilation:', missingCompilation.length);

// Check COMP mapping
const html = readFileSync('public/index.html', 'utf8');
const start = html.indexOf('const COMP=');
const end = html.indexOf('};', start) + 2;
const compText = html.substring(start, end);
console.log('COMP text length:', compText.length);

// Extract COMP entries
const compMatch = compText.match(/const COMP=\{([^}]+)\};/);
if (compMatch) {
  console.log('COMP mapping found');
  const compEntries = compMatch[1].split(',').map(entry => {
    const trimmed = entry.trim();
    const colonIndex = trimmed.indexOf(':');
    if (colonIndex > 0) {
      return trimmed.substring(0, colonIndex).replace(/["']/g, '');
    }
    return null;
  }).filter(Boolean);
  
  console.log('COMP entries:', compEntries.length);
  
  // Check records with invalid COMP references
  const recordsWithoutValidComp = allRecords.filter(r => r.c && !compEntries.includes(r.c));
  console.log('Records with invalid COMP reference:', recordsWithoutValidComp.length);
  
  if (recordsWithoutValidComp.length > 0) {
    console.log('Examples:', recordsWithoutValidComp.slice(0, 3).map(r => r.a + ' ' + r.c + ' ' + r.s));
  }
} else {
  console.log('No COMP mapping found');
}

// Show some examples of records with all required fields
console.log('\nAudit complete - all records have:');
console.log('- src:', allRecords.every(r => r.src && r.src.startsWith('https')));
console.log('- ver:', allRecords.every(r => r.ver));
console.log('- compilation (c):', allRecords.every(r => r.c));