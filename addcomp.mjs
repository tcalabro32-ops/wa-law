import { readFileSync, writeFileSync } from "node:fs";
const p = "public/index.html";
let s = readFileSync(p, "utf8");
const comp = [
  ["mces", "Minimum Conditions of Employment Act 1993", "05-h0-00", "28 Oct 2026", "law_a516"],
  ["lsl", "Long Service Leave Act 1958", "04-n0-00", "1 Dec 2026", "law_a468"],
  ["whs", "Work Health and Safety Act 2020", "00-h0-02", "28 May 2026", "law_a147282"],
  ["lim", "Limitation Act 2005", "00-g0-00", "1 Dec 2024", "law_a9389"],
];
const anchor = s.match(/^.*fpi:\[.*$/m)[0];
let add = "";
for (const [k, n, c, d, id] of comp) {
  add += `\n${k}:["${n}","${c}","${d}","https://www.legislation.wa.gov.au/legislation/statutes.nsf/${id}.html&view=consolidated"],`;
}
s = s.replace(anchor, anchor + add);
const watch = s.match(/^const WATCH=\{[^}]*\};/m)[0];
s = s.replace(watch, watch.replace('ira:"law_a380",', 'ira:"law_a380",mces:"law_a516",lsl:"law_a468",whs:"law_a147282",lim:"law_a9389",'));
writeFileSync(p, s);
console.log("COMP", /mces:\[/.test(s), "WATCH", /mces:"law_a516"/.test(s));
