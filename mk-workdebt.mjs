import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { JSDOM } from "jsdom";

const cfg = [
  {
    key: "mces", sch: true, src: "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a516.html&view=consolidated", area: "work", file: "mces.txt", c: "mces",
    start: "Part 1 — Preliminary 1 .Short title", end: " Notes This is a compilation",
    allow: "5 7 9A 9B 10 11 12 13 17B 17BA 17C 17D 17E 19 20 20A 21 23 24 25 26 27 30 31 32 39A 39B 39C 39F 39G 39H 39I 39J 39K 40 41 43",
  },
  {
    key: "lsl", src: "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a468.html&view=consolidated", area: "work", file: "lsl.txt", c: "lsl",
    start: "Part I — Preliminary provisions 1 .Short title", end: " Notes This is a compilation",
    allow: "5 6 6A 7 7A 7B 8 9 10 26 26A 27",
  },
  {
    key: "whs", sch: true, src: "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a147282.html&view=consolidated", area: "work", file: "whs.txt", c: "whs",
    start: "Part 1 — Preliminary Division 1 — Introduction 1 .Short title", end: " Notes This is a compilation",
    allow: "13 14 17 18 19 20 21 22 27 28 29 30A 31 32 33 35 36 37 38 39 46 47 48 49 68 69 70 72 79 81 84 85 86 87 88 90 95 99 104 105 106 107 108 109 111 152 155 160 163 165 171 172 175 185 188 191 193 196 200 216 217 229",
  },
  {
    key: "cje", sch: true, src: "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a9237.html&view=consolidated", area: "debt", file: "cje.txt", c: "cje",
    start: "Part 1 — Preliminary 1 .Short title", end: "Schedule 1 — Provisions about available debts",
    allow: "8 11 12 13 14 15 16 18 19 20 21 26 27 28 29 30 31 32 33 35 36 37 42 44 46 48 49 56 59 60 74 75 76 77 98 99 102 103 116 118",
  },
  {
    key: "fpi", src: "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a277.html&view=consolidated", area: "debt", file: "fpi.txt", c: "fpi",
    start: "Part 1 — Preliminary 1 .Short title", end: " Notes This is a compilation",
    allow: "4 4A 14 15 16 17 17A 18 19 20 21B 21C 21D 21E 21F 21G 21H 23 24 31 32 32B 33 34 35 35A 36 37 42 43 44 44A 45 46 47 48 49 50 50A 55 56 57 58 59 60 61 62 63 64 68",
  },
  {
    key: "lim", src: "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a9389.html&view=consolidated", area: "debt", file: "lim.txt", c: "lim",
    start: "Part 1 — Preliminary 1 .Short title", end: " Notes This is a compilation",
    allow: "4 6 6A 6B 7 8 13 14 15 16 17 18 19 20 22 23 24 25 27 28 30 31 32 33 35 36 38 39 40 41 42 43 44 45 46 47 48 51 55 56 57 58 59 60 74 75 76 81",
  },
];

const oldHtml = process.env.OLDHTML === "HEAD" ? execSync("git show HEAD:public/index.html", { maxBuffer: 1 << 28 }).toString() : readFileSync("public/index.html", "utf8");
const dom = new JSDOM(oldHtml, { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
const P = dom.window.eval("P");

const all = [];
for (const g of cfg) {
  const text = readFileSync(g.file, "utf8");
  const body0 = text.indexOf(g.start);
  const end0 = g.sch ? text.lastIndexOf("Schedule 1 —", text.indexOf(g.end, body0)) : text.indexOf(g.end, body0);
  if (body0 < 0 || end0 < 0) throw new Error(g.key + " bounds");
  const toc = text.slice(0, text.indexOf("An Act", 1200));

  const titles = new Map();
  {
    const parts = toc.split(/(?:^|\s)(\d+[A-Z]{0,3})\./);
    for (let i = 1; i < parts.length; i += 2) {
      const t = (parts[i + 1] || "")
        .replace(/\s(?:Division|Part|Schedule)\s.*$/, "")
        .replace(/\s+/g, " ")
        .trim();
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
    const end = heads[i + 1] ? heads[i + 1].at : end0;
    let body = text.slice(h.after, end).replace(/\s+/g, " ").trim();
    if (!body || /^deleted/i.test(body)) return;
    const cut = body.search(/\[Section \d|\[Section inserted|\[Section amended|\[Section [a-z]/i);
    if (cut > 0) body = body.slice(0, cut).trim();
    const bare = h.title.replace(/[.\s]+$/, "");
    if (body.startsWith(bare)) body = body.slice(bare.length).replace(/^[\s.]+/, "");
    body = body.replace(/^\d{1,2} (?=[A-Z(])/, "");
    if (!body) return;

    const pens = [...body.matchAll(/Penalty[^.:]{0,60}:[^.]{0,300}\./gi)]
      .map((x) => x[0])
      .filter((x) => /\$|PU|imprisonment/i.test(x));
    const o = old.get(h.num) || {};
    let q = body.slice(0, 1600);
    if (body.length > 1600) {
      const stop = Math.max(q.lastIndexOf(". "), q.lastIndexOf("; "));
      if (stop > 900) q = q.slice(0, stop + 1);
    }
    const prev = seen.get(h.num);
    if (!prev || q.length > prev.q.length) {
      seen.set(h.num, {
        s: h.num, h: h.title, q, body,
        pen: o.pen || pens.join(" ").slice(0, 700) || "No penalty; it is a " + (g.area === "work" ? "work" : "debt") + " provision.",
        o,
      });
    }
  });

  const src = g.src;
  const rows = [...seen.values()].sort((a, b) => parseFloat(a.s) - parseFloat(b.s) || a.s.localeCompare(b.s));
  for (const r of rows) {
    all.push({
      a: g.area, c: g.c, s: "s " + r.s, h: r.h, q: r.q,
      pl: r.o.pl || "", el: r.o.el || [], pen: r.pen,
      wear: r.o.wear || "", aka: r.o.aka || [], src, ver: "UNVERIFIED",
      ...(r.o.tr ? { tr: r.o.tr } : {}),
    });
  }
  console.log(g.key, rows.length, "carried", rows.filter((r) => r.o).length, "penalty", rows.filter((r) => /\$/.test(r.pen)).length);
}

writeFileSync("workdebt-out.txt", all.map((r) => JSON.stringify(r) + ",").join("\r\n") + "\r\n");
console.log("total", all.length);
for (const r of all) console.log(r.a, r.c, r.s, "|", r.h, "|", r.pen.slice(0, 40));
