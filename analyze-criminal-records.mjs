import { readFileSync } from "node:fs";

// Read the index.html file
const html = readFileSync("public/index.html", "utf8");

// Extract RAW data
const rawStart = html.indexOf("const RAW=[");
const rawEnd = html.indexOf("];", rawStart) + 1;
const rawText = html.substring(rawStart, rawEnd);

// Evaluate RAW to get the array
eval(rawText);
const criminalRecords = RAW.filter(record => record.a === "criminal");

console.log(`Total criminal records: ${criminalRecords.length}`);

// Count records where pl is shorter than 45 characters or pl is identical to tr
let shortPlCount = 0;
let identicalPlTrCount = 0;
let affectedRecords = [];

criminalRecords.forEach(record => {
  // Check if pl is shorter than 45 characters
  if (record.pl && record.pl.length < 45) {
    shortPlCount++;
    affectedRecords.push({
      section: record.s,
      pl: record.pl,
      tr: record.tr,
      reason: "short_pl"
    });
  }
  
  // Check if pl is identical to tr
  if (record.pl && record.tr && record.pl === record.tr) {
    identicalPlTrCount++;
    // Only add to affectedRecords if not already added
    if (!affectedRecords.some(r => r.section === record.s)) {
      affectedRecords.push({
        section: record.s,
        pl: record.pl,
        tr: record.tr,
        reason: "identical_pl_tr"
      });
    }
  }
});

console.log(`\nRecords with pl shorter than 45 characters: ${shortPlCount}`);
console.log(`Records with pl identical to tr: ${identicalPlTrCount}`);
console.log(`Total affected records: ${affectedRecords.length}`);

console.log(`\nFirst 15 affected section numbers:`);
affectedRecords.slice(0, 15).forEach(record => {
  console.log(`  ${record.section} - ${record.reason}`);
});

// Export for use in next step
global.affectedRecords = affectedRecords;
global.criminalRecords = criminalRecords;