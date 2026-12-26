import { readFileSync, writeFileSync } from "node:fs";

// Read the generated records from roa-out.txt
const content = readFileSync("roa-out.txt", "utf8");
const lines = content.trim().split('\n');

const records = [];
for (const line of lines) {
  try {
    // Remove the trailing comma and parse
    const jsonStr = line.slice(0, -1);
    const record = JSON.parse(jsonStr);
    records.push(record);
  } catch (e) {
    console.error("Error parsing line:", line.substring(0, 100) + "...");
    console.error("Error:", e.message);
  }
}

console.log("Parsed", records.length, "records");

// Write to the family data file
writeFileSync("public/data/family.json", JSON.stringify(records, null, 2));
console.log("Updated family.json with", records.length, "records");

// Also update the main index.html file
const allDataFiles = [
  "criminal", "traffic", "family", "bail", "tenancy", "consumer", 
  "work", "debt", "courts", "government", "health", "housing", "land"
];

let allRecords = [];
for (const area of allDataFiles) {
  if (area === "family") {
    allRecords = allRecords.concat(records);
  } else {
    const areaRecords = JSON.parse(readFileSync(`public/data/${area}.json`, "utf8"));
    allRecords = allRecords.concat(areaRecords);
  }
}

// Write back to the main index.html file
const html = readFileSync("public/index.html", "utf8");
const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
const rawLines = allRecords.map(p => JSON.stringify(p) + ",");
const newHtml = html.slice(0, start) + "const RAW=[\n" + rawLines.join("\n") + html.slice(end);
writeFileSync("public/index.html", newHtml);

console.log("Updated index.html with", allRecords.length, "records");