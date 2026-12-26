import { readFileSync } from "node:fs";
const text = readFileSync("code.txt", "utf8");
const first = text.indexOf(" Part I ");
const tocEnd = first > 0 ? text.indexOf(" Part I ", first + 10) : 80000;
const toc = text.slice(0, tocEnd);

const parts = toc.split(/(?:^|\s)(\d+[A-Z]{0,3})\./);
console.log("parts", parts.length);
for (let i = 1; i < parts.length; i += 2) {
  if (["392", "393", "414", "444", "440A"].includes(parts[i])) {
    console.log("HIT", parts[i], JSON.stringify(parts[i + 1].slice(0, 80)));
  }
}
