import { readFileSync, writeFileSync } from "node:fs";
const path = "public/index.html";
let html = readFileSync(path, "utf8");
const before = (html.match(/"a":"housing","c":"rta"/g) || []).length;
html = html.replace(/"a":"housing","c":"rta"/g, '"a":"housing","c":"rta1987"');
writeFileSync(path, html);
console.log("rekeyed", before);
