import { writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const COMP = dom.window.eval("COMP");
const key = process.argv[2];
const home = COMP[key][3];
const h = await (await fetch(home, { headers: { "User-Agent": "Mozilla/5.0" } })).text();
const m = h.match(/query=mrdoc_(\d+)\.htm/);
const url = "https://www.legislation.wa.gov.au/legislation/statutes.nsf/RedirectURL?OpenAgent&query=mrdoc_" + m[1] + ".htm";
const body = await (await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } })).text();
const text = body.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
  .replace(/&#8209;/g, "-").replace(/&ldquo;|&rdquo;/g, '"').replace(/&rsquo;/g, "'")
  .replace(/\s+/g, " ");
writeFileSync(key + ".txt", text);
console.log(key, text.length);
