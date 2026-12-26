import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
const path = "public/index.html";
let html = readFileSync(path, "utf8");
const head = execSync("git show HEAD:public/index.html", { maxBuffer: 1 << 28 }).toString();
const start = head.indexOf("const RAW=[");
const end = head.indexOf("\n];", start);
const rows = head.slice(start, end).split(/\r?\n/)
  .filter((l) => /"a":"housing","c":"rta"/.test(l))
  .map((l) => l.replace('"a":"housing","c":"rta"', '"a":"housing","c":"rta1987"'));
const at = html.indexOf("\n];");
html = html.slice(0, at) + "\r\n" + rows.join("\r\n") + html.slice(at);
writeFileSync(path, html);
console.log("restored", rows.length);
