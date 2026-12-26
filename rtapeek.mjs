import { readFileSync } from "node:fs";
const rows = readFileSync("rta-out.txt", "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l.replace(/,$/, "")));
for (const r of rows) {
  if (!["64B", "67AD", "64AC", "60A"].includes(r.s.slice(2))) continue;
  console.log("\n" + r.s + " | " + r.h);
  console.log("Q " + r.q.slice(0, 300));
  console.log("PEN " + r.pen);
}
