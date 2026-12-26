import { readFileSync } from "node:fs";
const t = readFileSync("rta.txt", "utf8");
const i = t.indexOf(" 59 .", 14000);
const s = t.slice(i, i + 2600).replace(/\s+/g, " ");
const k = s.indexOf("liable to the penalty in subsection (3)");
console.log(JSON.stringify(s.slice(k - 40, k + 80)));
const k3 = s.indexOf("(3)A person", k);
console.log("k3", k3, JSON.stringify(s.slice(k3, k3 + 460)));
