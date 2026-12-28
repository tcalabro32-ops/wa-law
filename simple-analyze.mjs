import { readFileSync } from "node:fs";

// Read the index.html file
const html = readFileSync("public/index.html", "utf8");

// Find criminal records by searching for pattern
const criminalRecordPattern = /"a":"criminal"[^}]+?"s":"([^"]+)"[^}]+?"pl":"([^"]*)"[^}]+?(?:"tr":"([^"]*)")?/g;
let match;
let shortPlCount = 0;
let identicalPlTrCount = 0;
let affectedRecords = [];
let totalCriminalRecords = 0;

while ((match = criminalRecordPattern.exec(html)) !== null) {
  totalCriminalRecords++;
  const section = match[1];
  const pl = match[2];
  const tr = match[3] || "";
  
  // Check if pl is shorter than 45 characters
  if (pl && pl.length < 45) {
    shortPlCount++;
    affectedRecords.push({
      section: section,
      pl: pl,
      tr: tr,
      reason: "short_pl"
    });
  }
  
  // Check if pl is identical to tr
  if (pl && tr && pl === tr) {
    identicalPlTrCount++;
    // Only add to affectedRecords if not already added
    if (!affectedRecords.some(r => r.section === section)) {
      affectedRecords.push({
        section: section,
        pl: pl,
        tr: tr,
        reason: "identical_pl_tr"
      });
    }
  }
}

console.log(`Total criminal records: ${totalCriminalRecords}`);
console.log(`Records with pl shorter than 45 characters: ${shortPlCount}`);
console.log(`Records with pl identical to tr: ${identicalPlTrCount}`);
console.log(`Total affected records: ${affectedRecords.length}`);

console.log(`\nFirst 15 affected section numbers:`);
affectedRecords.slice(0, 15).forEach(record => {
  console.log(`  ${record.section} - ${record.reason}`);
  console.log(`    PL: "${record.pl}"`);
  if (record.tr) console.log(`    TR: "${record.tr}"`);
  console.log();
});

// Save affected records to a file for the next step
import { writeFileSync } from "node:fs";
writeFileSync("affected-records.json", JSON.stringify(affectedRecords, null, 2));
console.log("Affected records saved to affected-records.json");