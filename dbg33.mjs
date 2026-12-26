import { readFileSync } from "node:fs";
const text = readFileSync("cje.txt", "utf8");
const body0 = text.indexOf("Part 1 — Preliminary 1 .Short title");
const end0 = text.lastIndexOf("Schedule 1 —", text.indexOf(" Notes This is a compilation", body0));
const toc = text.slice(0, text.indexOf("An Act", 1200));
const titles = new Map();
{
  const parts = toc.split(/(?:^|\s)(\d+[A-Z]{0,3})\./);
  for (let i = 1; i < parts.length; i += 2) {
    const t = (parts[i + 1] || "").replace(/\s(?:Division|Part|Schedule)\s.*$/, "").replace(/\s+/g, " ").trim();
    if (t.length > 3 && !titles.has(parts[i])) titles.set(parts[i], t);
  }
}
console.log("t33", JSON.stringify(titles.get("33")));
const re = / (\d+[A-Z]{0,3})\s*\.\s*/g;
let m;
while ((m = re.exec(text))) {
  if (m.index <= body0 || m.index >= end0) continue;
  if (m[1] !== "33") continue;
  console.log("at", m.index, JSON.stringify(text.slice(m.index, m.index + 60)));
}
