import { readFileSync } from "node:fs";
const r = readFileSync("bail-out.txt", "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l.replace(/,$/, "")));
for (const x of r) if (!x.q || x.q.length < 50) console.log("SHORT", x.s, JSON.stringify(x.q));
for (const s of ["s 50", "s 65", "Sch 1 Pt C cl 1A", "Sch 1 Pt D cl 1", "Sch 1 Pt E cl 1"]) {
  const y = r.find((z) => z.s === s);
  console.log("\n" + s + " | " + y.h + "\nQ " + y.q.slice(0, 140) + "\nPEN " + y.pen.slice(0, 80));
}
