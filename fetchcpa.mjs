import { writeFileSync } from "node:fs";
const home = "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a9284.html&view=consolidated";
const h = await (await fetch(home, { headers: { "User-Agent": "Mozilla/5.0" } })).text();
const m = h.match(/query=mrdoc_(\d+)\.htm/);
const url = "https://www.legislation.wa.gov.au/legislation/statutes.nsf/RedirectURL?OpenAgent&query=mrdoc_" + m[1] + ".htm";
const body = await (await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } })).text();
const text = body.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
  .replace(/&#8209;/g, "-").replace(/&ldquo;|&rdquo;/g, '"').replace(/&rsquo;/g, "'")
  .replace(/\s+/g, " ");
writeFileSync("cpa.txt", text);
console.log("cpa", text.length);
