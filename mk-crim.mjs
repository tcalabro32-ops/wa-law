import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2];
const comp = process.argv[3];
const text = readFileSync(file, "utf8");
const first = text.indexOf(" Part I ");
const tocEnd = first > 0 ? text.indexOf(" Part I ", first + 10) : 80000;
const toc = text.slice(0, tocEnd);

const titles = new Map();
{
  const parts = toc.split(/(?:^|\s)(\d+[A-Z]{0,3})\./);
  for (let i = 1; i < parts.length; i += 2) {
    let t = parts[i + 1].replace(/\s(?:Chapter|Part|Division)\s.*$/, "").replace(/\s+/g, " ");
    t = t.replace(/\d{1,3}\s*$/, "").replace(/[\s.]+$/, "").trim();
    if (t.length > 2) titles.set(parts[i], t);
  }
}

const re = /(?:^|\s)(\d+[A-Z]{0,3})\s*\.\s*/g;
const heads = [];
let m;
while ((m = re.exec(text))) {
  if (m.index <= tocEnd) continue;
  const t0 = titles.get(m[1]);
  if (!t0) continue;
  const rest = text.slice(m.index + m[0].length).trimStart();
  if (!rest.startsWith(t0.replace(/[.\s]+$/, ""))) continue;
  heads.push({ num: m[1], at: m.index, after: m.index + m[0].length });
}

const seen = new Map();
heads.forEach((h, i) => {
  const end = heads[i + 1] ? heads[i + 1].at : Math.min(text.length, h.after + 6000);
  let body = text.slice(h.after, end).replace(/\s+/g, " ").trim();
  if (!body) return;
  if (/^\d/.test(body)) return;
  const cut = body.search(/\[Section \d|\[Section inserted|\[Section amended|\[Section [a-z]/i);
  if (cut > 0) body = body.slice(0, cut).trim();
  const title = titles.get(h.num);
  if (!title) return;
  const bare = title.replace(/[.\s]+$/, "");
  if (body.startsWith(bare + " ")) body = body.slice(bare.length).trim();
  else if (body.startsWith(bare + ".")) body = body.slice(bare.length + 1).trim();

  const chunk = title + " " + body;
  const guilty = /guilty of/i.test(chunk);
  const liable = /liable/i.test(chunk);
  const named = /assault|steal|robbery|burglary|murder|manslaughter|wound|grievous|sexual|arson|fraud|threat|damage|dangerous|unlawful/i.test(title);
  const constitutes = /constitutes an offence/i.test(chunk);
  if (!((guilty && liable) || (named && (guilty || constitutes)))) return;
  if (!liable) return;
  const pen = body.match(/liable[^.]{0,500}?(?:imprisonment for [^.;]{0,40}|fine of \$[\d ,]+|the same punishment|penalty provided|to pay[^.;]{0,40}|punishment (?:to which|equal))/i);
  if (!pen) return;

  const prev = seen.get(h.num);
  if (!prev || body.length > prev.q.length) seen.set(h.num, { s: h.num, h: title, q: body.slice(0, 1100), pen: pen[0] });
});

const FIX = {
  "68A": "Provisions about lawful excuses under s. 68B, 68C, 68D and 68E",
  "204A": "Showing offensive material to child under 16",
  "204B": "Using electronic communication to procure, or expose to indecent matter, child under 16",
  "320": "Child under 13, sexual offences against",
  "321": "Child of or over 13 and under 16, sexual offences against",
  "321A": "Child under 16, persistent sexual conduct with",
  "322": "Child of or over 16, sexual offences against by person in authority etc.",
  "344": "Deserting child under 16",
  "445A": "Breach of s. 444A duty",
};

const rows = [...seen.values()].filter((r) => r.s !== "4").map((r) => (FIX[r.s] ? { ...r, h: FIX[r.s] } : r)).sort((a, b) => {
  const na = parseFloat(a.s), nb = parseFloat(b.s);
  return na - nb || a.s.localeCompare(b.s);
});

const out = rows.map((r) => JSON.stringify({ a: "criminal", c: comp, s: "s " + r.s, h: r.h, q: r.q, pl: "", el: [], pen: "", wear: "", aka: [], src: process.argv[4], ver: "UNVERIFIED" }) + ",");
writeFileSync(process.argv[5], out.join("\r\n") + "\r\n");
console.log(file, "records", rows.length);
for (const r of rows) console.log("s " + r.s + " | " + r.h + " | " + r.pen);
