import { readFileSync } from "node:fs";
const h = readFileSync("public/index.html", "utf8");
const i = h.indexOf('"s":"s 49"');
console.log(h.slice(i - 80, i + 700));
