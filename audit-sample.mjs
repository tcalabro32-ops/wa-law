import { readFileSync } from "node:fs";

const html = readFileSync("public/index.html", "utf8");

// Extract RAW and COMP data
const rawStart = html.indexOf("const RAW=[");
const rawEnd = html.indexOf("];", rawStart) + 1;
const rawText = html.substring(rawStart, rawEnd);

const compStart = html.indexOf("const COMP={");
const compEnd = html.indexOf("};", compStart) + 1;
const compText = html.substring(compStart, compEnd);

// Evaluate the data
eval(compText);
eval(rawText);

// Select a random sample of 20 records ensuring at least 5 different areas
const areas = [...new Set(RAW.map(r => r.a))];
console.log("Total areas:", areas.length);
console.log("Total records:", RAW.length);

// Get records from at least 5 different areas
const areaRecords = {};
areas.forEach(area => {
  areaRecords[area] = RAW.filter(r => r.a === area);
});

// Select records ensuring coverage across multiple areas
const sample = [];
const areasNeeded = 5;
const recordsPerArea = Math.ceil(20 / areasNeeded);

// Get at least one record from each of the first 5 areas
for (let i = 0; i < Math.min(5, areas.length); i++) {
  const area = areas[i];
  const areaRecs = areaRecords[area];
  if (areaRecs.length > 0) {
    // Add one record from this area
    const randomIndex = Math.floor(Math.random() * areaRecs.length);
    sample.push(areaRecs[randomIndex]);
  }
}

// Fill up to 20 records randomly from all areas
while (sample.length < 20 && sample.length < RAW.length) {
  const randomIndex = Math.floor(Math.random() * RAW.length);
  const record = RAW[randomIndex];
  // Avoid duplicates
  if (!sample.some(r => r.a === record.a && r.s === record.s)) {
    sample.push(record);
  }
}

console.log("\nSelected sample of", sample.length, "records from", [...new Set(sample.map(r => r.a))].length, "areas");

// Print sample details
console.log("\nSample records:");
sample.forEach((record, index) => {
  const actInfo = COMP[record.c] || ["Unknown Act", "", "", ""];
  console.log(`${index + 1}. Area: ${record.a}`);
  console.log(`   Section: ${record.s}`);
  console.log(`   Act: ${actInfo[0]}`);
  console.log(`   URL: ${record.src}`);
  console.log(`   Quote preview: ${record.q.substring(0, 100)}...`);
  console.log();
});