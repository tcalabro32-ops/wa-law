import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { JSDOM } from "jsdom";

const cfg = [
  {
    key: "mha", file: "mha.txt", c: "mha",
    src: "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a147019.html&view=consolidated",
    start: "Part 1 — Preliminary matters 1 .Short title", end: " Notes This is a compilation", sch: true,
    allow: "10 12 13 14 15 16 17 18 19 20 21 22 23 25 26 27 28 39 42 170 173 175 176 178 179 186 187 193 194 197 198 199 203 206 213 216 229 232 244 248 249 253 254 259 261 262 266 280 282 285 299 306 308 315 320 321 328 333 344 345 351 359 386 387 390 392 395 398 427 434 436 494",
    pen: "No penalty; it is a mental health care provision.",
  },
  {
    key: "hdc", file: "hdc.txt", c: "hdc",
    src: "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a345.html&view=consolidated",
    start: "Part 1 — Preliminary 1 .Short title", end: " Notes This is a compilation", sch: true,
    allow: "4 5 10 19 20 21 22 23 24 25 26 27 30 32 34 35 36B 36 37 38 40 41 44 44A 45 48 50 51 52B 52C 52H 52I 52J 52P 52Q 52R 59 60 61 62 65 66 67 68 71 73 75 76",
    pen: "No penalty; it is a complaints provision.",
  },
];

const oldHtml = process.env.OLDHTML === "HEAD" ? execSync("git show HEAD:public/index.html", { maxBuffer: 1 << 28 }).toString() : readFileSync("public/index.html", "utf8");
const dom = new JSDOM(oldHtml, { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
const P = dom.window.eval("P");
const all = [];

for (const g of cfg) {
  const text = readFileSync(g.file, "utf8");
  const body0 = text.indexOf(g.start);
  const end0 = g.sch ? text.lastIndexOf("Schedule ", text.indexOf(g.end, body0)) : text.indexOf(g.end, body0);
  if (body0 < 0 || end0 < 0) throw new Error(g.key + " bounds");
  const toc = text.slice(0, text.indexOf("An Act", 1200));
  const titles = new Map();
  {
    const parts = toc.split(/(?:^|\s)(\d+[A-Z]{0,3})\./);
    for (let i = 1; i < parts.length; i += 2) {
      const t = (parts[i + 1] || "").replace(/\s(?:Division|Part|Schedule)\s.*$/, "").replace(/\s+/g, " ").trim();
      if (t.length > 3 && !titles.has(parts[i])) titles.set(parts[i], t);
    }
  }
  const allow = new Set(g.allow.split(" "));
  const re = / (\d+[A-Z]{0,3})\s*\./g;
  const heads = [];
  let m;
  while ((m = re.exec(text))) {
    if (m.index <= body0 || m.index >= end0) continue;
    const t0 = titles.get(m[1]);
    if (!t0) continue;
    const rest = text.slice(m.index + m[0].length).trimStart();
    const bareT = t0.replace(/[.\s]+$/, "");
    const numFree = bareT.replace(/\d{1,3}$/, "").trim();
    if (!rest.startsWith(bareT) && !(numFree.length > 3 && rest.startsWith(numFree))) continue;
    const extra = rest.slice(numFree.length).match(/^\s*([A-Z0-9]{1,4})\s*\(/);
    const more = rest.slice(numFree.length).match(/^(\d{1,2})(?=\s)/);
    const title = (numFree + (extra ? " " + extra[1] : more ? more[1] : "")).slice(0, 130);
    heads.push({ num: m[1], at: m.index, after: m.index + m[0].length, title });
  }

  const old = new Map();
  for (const p of P) if (p.c === g.c) old.set(p.s.replace(/^s /, ""), p);
  const seen = new Map();
  heads.forEach((h, i) => {
    const end0b = heads[i + 1] ? heads[i + 1].at : end0;
    const raw = text.slice(h.after, end0b).replace(/\s+/g, " ").trim();
    if (!allow.has(h.num) && !/Penalty[^.:]{0,40}:/.test(raw)) return;
    let body = raw;
    if (!body || /^deleted/i.test(body)) return;
    const cut = body.search(/\[Section \d|\[Section inserted|\[Section amended|\[Section [a-z]/i);
    if (cut > 0) body = body.slice(0, cut).trim();
    const bare = h.title.replace(/[.\s]+$/, "");
    if (body.startsWith(bare)) body = body.slice(bare.length).replace(/^[\s.]+/, "");
    body = body.replace(/^\d{1,2} (?=[A-Z(])/, "");
    if (!body) return;
    const pens = [...body.matchAll(/Penalty[^.:]{0,60}:[^.]{0,300}\./gi)].map((x) => x[0]).filter((x) => /\$|PU|imprisonment/i.test(x));
    const o = old.get(h.num) || {};
    let q = body.slice(0, 1600);
    q = q.replace(/\s*\[\s*\d+(?:\s*[-–]\s*\d+)?\.? ?(?:Deleted|Omitted|Renumbered):[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
    if (body.length > 1600) {
      const stop = Math.max(q.lastIndexOf(". "), q.lastIndexOf("; "));
      if (stop > 900) q = q.slice(0, stop + 1);
    }
    q = q.replace(/\s+(?:Part|Division|Subdivision|Schedule)\s+\d+[A-Z]?\s*—[^;.]*$/, "").trim();
    while (/\[ *(?:Section|Heading|Part|Division|Subdivision|Schedule)\b[^\]]*\]$/.test(q)) q = q.replace(/\s*\[ *(?:Section|Heading|Part|Division|Subdivision|Schedule)\b[^\]]*\]$/, "").trim();
    const prev = seen.get(h.num);
    if (!prev || q.length > prev.q.length) seen.set(h.num, { s: h.num, h: h.title, q, pen: o.pen || pens.join(" ").slice(0, 700) || g.pen, o });
  });

  const rows = [...seen.values()].sort((a, b) => parseFloat(a.s) - parseFloat(b.s) || a.s.localeCompare(b.s));
  for (const r of rows) all.push({ a: "health", c: g.key, s: "s " + r.s, h: r.h, q: r.q, pl: r.o.pl || "", el: r.o.el || [], pen: r.pen, wear: r.o.wear || "", aka: r.o.aka || [], src: r.o.src || g.src, ver: "UNVERIFIED" });
  console.log(g.key, rows.length, "carried", rows.filter((r) => r.o.pl).length, "penalty", rows.filter((r) => /\$|imprison/i.test(r.pen)).length);
}
writeFileSync("health-out.txt", all.map((r) => JSON.stringify(r) + ",").join("\r\n") + "\r\n");
console.log("total", all.length);
