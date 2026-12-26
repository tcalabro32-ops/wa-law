import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

export const AREA_ORDER = ["criminal", "traffic", "family", "bail", "tenancy", "consumer", "work", "debt", "courts", "government", "health", "housing", "land"];

export const lines = (rows) => "[\n" + rows.map((r) => JSON.stringify(r)).join(",\n") + "\n]\n";

export function readArea(a) {
  return JSON.parse(readFileSync("public/data/" + a + ".json", "utf8"));
}

export function readAll() {
  return AREA_ORDER.flatMap(readArea);
}

export function saveAll(rows) {
  mkdirSync("public/data", { recursive: true });
  for (const a of AREA_ORDER) {
    writeFileSync("public/data/" + a + ".json", lines(rows.filter((p) => p.a === a)));
  }
  saveIndex(rows);
}

export function saveIndex(rows) {
  const areas = AREA_ORDER.map((a) => ({ a, n: rows.filter((p) => p.a === a).length }));
  writeFileSync("public/data/index.json", JSON.stringify({ total: rows.length, areas }, null, 2) + "\n");
}

// Extract data from the output files directly
const outputFiles = [
  "crim-out.txt", "extra-out.txt", "cpa-out.txt", "rta-out.txt", "roa-out.txt", 
  "bail-out.txt", "tenancy-out.txt", "consumer-out.txt", "workdebt-out.txt", 
  "courts-out.txt", "gov-out.txt", "health-out.txt", "housing-out.txt", "land-out.txt"
];

let allRecords = [];

for (const file of outputFiles) {
  try {
    const content = readFileSync(file, "utf8");
    const lines = content.split(/\r?\n/).filter(line => line.trim() !== "");
    for (const line of lines) {
      if (line.trim() !== "") {
        try {
          // Remove trailing comma if present
          const jsonStr = line.endsWith(",") ? line.slice(0, -1) : line;
          const record = JSON.parse(jsonStr);
          allRecords.push(record);
        } catch (e) {
          console.warn(`Skipping invalid line in ${file}:`, line);
        }
      }
    }
  } catch (e) {
    console.warn(`Could not read ${file}:`, e.message);
  }
}

console.log("Extracted", allRecords.length, "records from output files");

saveAll(allRecords);
console.log("wrote", allRecords.length, "records across", AREA_ORDER.length, "files");
