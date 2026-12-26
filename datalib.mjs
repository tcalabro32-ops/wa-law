import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";

export const AREA_ORDER = ["criminal", "traffic", "family", "bail", "tenancy", "consumer", "work", "debt", "courts", "government", "health", "housing", "land"];

export const lines = (rows) => "[\n" + rows.map((r) => JSON.stringify(r)).join(",\n") + "\n]\n";

export function readArea(a) {
  return JSON.parse(readFileSync("public/data/" + a + ".json", "utf8"));
}

export function readAll() {
  return AREA_ORDER.flatMap(readArea);
}

export function headAll() {
  return AREA_ORDER.flatMap((a) => {
    try {
      return JSON.parse(execSync("git show HEAD:public/data/" + a + ".json", { maxBuffer: 1 << 28 }).toString());
    } catch {
      return [];
    }
  });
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
