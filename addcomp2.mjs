import { readFileSync, writeFileSync } from "node:fs";
const p = "public/index.html";
let s = readFileSync(p, "utf8");
const comp = [
  ["mca", "Magistrates Court Act 2004", "03-h0-00", "1 Sep 2024", "law_a9257"],
  ["dca", "District Court of Western Australia Act 1969", "09-f0-01", "25 Sep 2025", "law_a228"],
];
const anchor = s.match(/^.*lim:\[.*$/m)[0];
let add = "";
for (const [k, n, c, d, id] of comp) add += `\n${k}:["${n}","${c}","${d}","https://www.legislation.wa.gov.au/legislation/statutes.nsf/${id}.html&view=consolidated"],`;
s = s.replace(anchor, anchor + add);
const watch = s.match(/^const WATCH=\{[^}]*\};/m)[0];
s = s.replace(watch, watch.replace('lim:"law_a9389",', 'lim:"law_a9389",mca:"law_a9257",dca:"law_a228",'));
writeFileSync(p, s);
console.log(/mca:\[/.test(s), /mca:"law_a9257"/.test(s));
