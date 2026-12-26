import { readFileSync } from "node:fs";
const t = readFileSync("rta.txt", "utf8");
for (const n of ["64D", "67AE", "65", "68A", "72", "49A", "57", "58"]) {
  const i = t.indexOf(" " + n + " .", 14000);
  console.log(n, JSON.stringify(t.slice(i, i + 90)));
}
