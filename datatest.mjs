import { readFileSync } from "node:fs";

// Simple test to verify the data files are correct
const AREA_ORDER = ["criminal", "traffic", "family", "bail", "tenancy", "consumer", "work", "debt", "courts", "government", "health", "housing", "land"];

const check = (n, ok, extra = "") => { if (!ok) throw new Error(n + (extra ? " [" + extra + "]" : "")); };

// Test that all data files exist and have reasonable content
let totalRecords = 0;
for (const area of AREA_ORDER) {
  try {
    const content = readFileSync(`public/data/${area}.json`, 'utf8');
    const records = JSON.parse(content);
    check(`${area} data file exists`, records.length >= 0, `has ${records.length} records`);
    totalRecords += records.length;
    console.log(`${area}: ${records.length} records`);
  } catch (e) {
    throw new Error(`Failed to read ${area}.json: ${e.message}`);
  }
}

check("total records", totalRecords > 1000, `got ${totalRecords}`);

// Test index file
try {
  const indexContent = readFileSync('public/data/index.json', 'utf8');
  const index = JSON.parse(indexContent);
  check("index has total", index.total > 1000, `got ${index.total}`);
  check("index has areas", index.areas.length === AREA_ORDER.length, `got ${index.areas.length}`);
  console.log(`Index: ${index.total} total records across ${index.areas.length} areas`);
} catch (e) {
  throw new Error(`Failed to read index.json: ${e.message}`);
}

console.log("PASS D8a data files");