import { readFileSync, writeFileSync } from "node:fs";
const PENS = {
  "317": "7 years with aggravation; 5 years otherwise; summary lower again",
  "317A": "7 years with aggravation; 5 years otherwise; summary lower again",
  "324": "imprisonment for 7 years; 3 years and $36 000 summarily",
  "329": "20 years if the child is under 16; 10 years if 16 or over",
  "338E": "8 years with aggravation; 3 years otherwise",
  "393": "life if armed and aggravated; 14 years if armed or aggravated; 10 years otherwise",
  "417": "7 years; 2 years and $24 000 summarily; more under s 417A",
  "445": "imprisonment for 2 years and a fine of $24 000",
  "552": "14 years if the offence carries life; otherwise half the penalty for that offence",
};
const lines = readFileSync("build-plain.mjs", "utf8").split(/\r?\n/);
let n = 0;
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^\s*"s (\d+[A-Z]?)":/);
  if (!m || !PENS[m[1]]) continue;
  if (!/pen: "(?:PENLOW|see the section|see the tiers in the section)"/.test(lines[i])) continue;
  lines[i] = lines[i].replace(/pen: "(?:PENLOW|see the section|see the tiers in the section)"/, 'pen: "' + PENS[m[1]] + '"');
  n++;
}
writeFileSync("build-plain.mjs", lines.join("\r\n"));
console.log("fixed", n);
