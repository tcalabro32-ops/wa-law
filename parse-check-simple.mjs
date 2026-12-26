import { readFileSync } from "node:fs";

// Read the index.html file
const html = readFileSync("public/index.html", "utf8");

// Extract RAW data
const rawMatch = html.match(/const RAW=\[([\s\S]*?)\];/);
const rawData = rawMatch ? rawMatch[1] : "[]";
const P = JSON.parse("[" + rawData.replace(/(.*?),$/s, "$1") + "]");

console.log("Total records:", P.length);

// Check that all records have required fields
let missingPl = 0;
let missingPen = 0;
let missingWear = 0;

for (const record of P) {
  if (!record.pl) missingPl++;
  if (!record.pen) missingPen++;
  if (!record.wear) missingWear++;
}

console.log("Records missing pl field:", missingPl);
console.log("Records missing pen field:", missingPen);
console.log("Records missing wear field:", missingWear);

// Count records per area
const counts = {};
for (const p of P) counts[p.a] = (counts[p.a] || 0) + 1;
console.log("Record counts by area:", JSON.stringify(counts, null, 2));

// Verify all areas are represented
const expectedAreas = ["criminal", "traffic", "family", "bail", "tenancy", "consumer", "work", "debt", "courts", "government", "health", "housing", "land"];
const missingAreas = expectedAreas.filter(area => !counts[area]);
console.log("Missing areas:", missingAreas);

// Check for any parsing errors in the data
let parseErrors = 0;
for (let i = 0; i < P.length; i++) {
  const p = P[i];
  if (!p.a || !p.c || !p.s || !p.h || !p.q) {
    console.log("Record", i, "missing required fields:", p);
    parseErrors++;
  }
}

console.log("Parse errors:", parseErrors);

if (missingPl === 0 && missingPen === 0 && missingWear === 0 && missingAreas.length === 0 && parseErrors === 0) {
  console.log("ALL CHECKS PASSED");
  process.exitCode = 0;
} else {
  console.log("SOME CHECKS FAILED");
  process.exitCode = 1;
}