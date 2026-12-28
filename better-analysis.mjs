import { readFileSync } from "node:fs";

// Read the index.html file
const html = readFileSync("public/index.html", "utf8");

// Find all criminal records with more precision
const recordPattern = /(\{[^}]+?"a":"criminal"[^}]+\})/g;
let match;
const criminalRecords = [];

while ((match = recordPattern.exec(html)) !== null) {
  try {
    // Parse each record
    const recordStr = match[1];
    const record = JSON.parse(recordStr);
    criminalRecords.push(record);
  } catch (e) {
    // Skip malformed records
  }
}

console.log(`Total criminal records found: ${criminalRecords.length}`);

// Analyze records for the specific issues
let shortPlRecords = [];
let identicalPlTrRecords = [];
let overlappingPlTrRecords = [];

criminalRecords.forEach(record => {
  // Check if pl is shorter than 45 characters
  if (record.pl && record.pl.length < 45) {
    shortPlRecords.push({
      section: record.s,
      pl: record.pl,
      plLength: record.pl.length
    });
  }
  
  // Check if pl is identical to tr
  if (record.pl && record.tr && record.pl === record.tr) {
    identicalPlTrRecords.push({
      section: record.s,
      pl: record.pl,
      tr: record.tr
    });
  }
  
  // Check if pl and tr overlap significantly (pl contained in tr or vice versa)
  if (record.pl && record.tr) {
    const plNormalized = record.pl.toLowerCase().trim();
    const trNormalized = record.tr.toLowerCase().trim();
    
    if (plNormalized.includes(trNormalized) || trNormalized.includes(plNormalized)) {
      overlappingPlTrRecords.push({
        section: record.s,
        pl: record.pl,
        tr: record.tr,
        plLength: record.pl.length,
        trLength: record.tr.length
      });
    }
  }
});

console.log(`\nRecords with pl shorter than 45 characters: ${shortPlRecords.length}`);
if (shortPlRecords.length > 0) {
  console.log("First 10 short pl records:");
  shortPlRecords.slice(0, 10).forEach(record => {
    console.log(`  ${record.section}: "${record.pl}" (${record.plLength} chars)`);
  });
}

console.log(`\nRecords with pl identical to tr: ${identicalPlTrRecords.length}`);
if (identicalPlTrRecords.length > 0) {
  console.log("First 10 identical pl/tr records:");
  identicalPlTrRecords.slice(0, 10).forEach(record => {
    console.log(`  ${record.section}: "${record.pl}"`);
  });
}

console.log(`\nRecords with overlapping pl and tr: ${overlappingPlTrRecords.length}`);
if (overlappingPlTrRecords.length > 0) {
  console.log("First 10 overlapping records:");
  overlappingPlTrRecords.slice(0, 10).forEach(record => {
    console.log(`  ${record.section}:`);
    console.log(`    PL (${record.plLength}): "${record.pl}"`);
    console.log(`    TR (${record.trLength}): "${record.tr}"`);
    console.log();
  });
}

// Let's also check for records that might have very short or generic pl fields
let potentiallyPoorPlRecords = criminalRecords.filter(record => {
  if (!record.pl) return false;
  const pl = record.pl.toLowerCase();
  return pl.length < 60 || 
         pl.includes("this offence") || 
         pl.includes("you commit this") ||
         pl.includes("the person who") ||
         pl.split(' ').length < 10; // Less than 10 words
});

console.log(`\nPotentially poor quality pl records (short or generic): ${potentiallyPoorPlRecords.length}`);
if (potentiallyPoorPlRecords.length > 0) {
  console.log("First 15 potentially poor quality records:");
  potentiallyPoorPlRecords.slice(0, 15).forEach(record => {
    console.log(`  ${record.s}: "${record.pl}" (${record.pl.length} chars, ${record.pl.split(' ').length} words)`);
  });
}

// Export the findings
global.analysis = {
  shortPlRecords,
  identicalPlTrRecords,
  overlappingPlTrRecords,
  potentiallyPoorPlRecords
};