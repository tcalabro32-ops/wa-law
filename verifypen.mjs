import { readFileSync } from "node:fs";
const t = readFileSync("code.txt", "utf8");
for (const n of ["313", "279", "325", "401", "444", "417", "338E"]) {
  const i = t.indexOf(" " + n + " .");
  const s = t.slice(i, i + 5000).replace(/\s+/g, " ");
  const m = s.match(/liable[^.]{0,400}/i);
  console.log("\n" + n + " :: " + (m ? m[0].slice(0, 330) : "NONE"));
}
