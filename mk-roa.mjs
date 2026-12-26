import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { JSDOM } from "jsdom";

const text = readFileSync("roa.txt", "utf8");
const body0 = text.indexOf(" Part 1 — Preliminary 1 .Short title", 3000);
if (body0 < 0) throw new Error("no body start");
const toc = text.slice(0, body0);

const titles = new Map();
{
  const parts = toc.split(/(?:^|\s)(\d+[A-Z]{0,3})\./);
  for (let i = 1; i < parts.length; i += 2) {
    let t = parts[i + 1]
      .replace(/\s(?:Chapter|Part|Division)\s.*$/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (t.length > 3) titles.set(parts[i], t);
  }
}

const re = / (\d+[A-Z]{0,3})\s*\.\s*/g;
const heads = [];
let m;
while ((m = re.exec(text))) {
  if (m.index <= body0) continue;
  const t0 = titles.get(m[1]);
  if (!t0) continue;
  const rest = text.slice(m.index + m[0].length).trimStart();
  const bareT = t0.replace(/[.\s]+$/, "");
  const numFree = bareT.replace(/\d{1,3}$/, "").trim();
  if (!rest.startsWith(bareT) && !(numFree.length > 3 && rest.startsWith(numFree))) continue;
  heads.push({ num: m[1], at: m.index, after: m.index + m[0].length, title: rest.startsWith(bareT) ? bareT : numFree });
}

const oldHtml = process.env.OLDHTML === "HEAD" ? execSync("git show HEAD:public/index.html", { maxBuffer: 1 << 28 }).toString() : readFileSync("public/index.html", "utf8");
const dom = new JSDOM(oldHtml, {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const old = new Map();
for (const p of dom.window.eval("P")) if (p.a === "family" && p.c === "roa") old.set(p.s.replace(/^s /, ""), p);

// The twelve family records were written against an older numbering. Map each
// old section to the section that now does the same job.
const CARRY = {
  "5A": "5A", "6": "10D", "11A": "10D", "12A": "10G", "16A": "30A",
  "31": "10G", "34": "16", "44C": "61", "49D": "49D", "60": "24A",
  "62": "55", "69": "41",
};
const carried = new Map();
for (const [from, to] of Object.entries(CARRY)) {
  const p = old.get(from);
  if (!p) continue;
  const cur = carried.get(to) || {};
  carried.set(to, {
    pl: cur.pl || p.pl,
    el: cur.el && cur.el.length ? cur.el : (p.el || []),
    pen: cur.pen || p.pen,
    wear: cur.wear || p.wear,
    aka: [...(cur.aka || []), ...(p.aka || [])],
    tr: [cur.tr, p.tr].filter(Boolean).join(" "),
  });
}

// Sections whose real effect on penalty has no "Penalty:" line of its own.
const PENS = {
  "61A": "A third or later relevant offence within 2 years must carry imprisonment, or detention for a child, unless that would be clearly unjust.",
  "61B": "No separate penalty; it stops aiding by the protected person reducing the sentence for the breach.",
  "61C": "No separate penalty; the court must consider the behaviour change report when sentencing a breach of an FVRO.",
};
const src = "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a1817.html&view=consolidated";
const seen = new Map();
heads.forEach((h, i) => {
  const end = heads[i + 1] ? heads[i + 1].at : Math.min(text.length, h.after + 7000);
  let body = text.slice(h.after, end).replace(/\s+/g, " ").trim();
  if (!body) return;
  if (/^\d/.test(body)) return;
  const cut = body.search(/\[Section \d|\[Section inserted|\[Section amended|\[Section [a-z]/i);
  if (cut > 0) body = body.slice(0, cut).trim();
  const bare = h.title.replace(/[.\s]+$/, "");
  if (body.startsWith(bare)) body = body.slice(bare.length).replace(/^[\s.]+/, "");
  if (!body || /^deleted/i.test(body)) return;

  const isOff = /(?:commits|is guilty of|guilty of) an? (?:offence|crime)|an offence under|offence against/i.test(body);
  const pens = [...body.matchAll(/Penalty[^.:]{0,60}:[^.]{0,300}\./gi)]
    .map((x) => x[0])
    .filter((x) => /\$|PU|imprisonment/i.test(x));
  const isOrder = /order|restraint|registration|duration|recognition|grounds|breach|defence|penalty|application|service|made|cross-examination|conference|costs|family violence|personal violence/i.test(h.title);
  if (!pens.length && !isOrder) return;

  const same = CARRY[h.num] && CARRY[h.num] !== h.num ? {} : old.get(h.num) || {};
  const c = carried.get(h.num) || {};
  const o = { ...same, ...Object.fromEntries(Object.entries(c).filter(([k, v]) => v && (!Array.isArray(v) || v.length))) };
  const pen = (o && o.pen) || PENS[h.num] || pens.join(" ").slice(0, 600) || "No penalty; it is an order-making provision.";
  const qFull = body;
  let q = qFull.slice(0, 1600);
  if (qFull.length > 1600) {
    const stop = Math.max(q.lastIndexOf(". "), q.lastIndexOf("; "));
    if (stop > 900) q = q.slice(0, stop + 1);
  }
  const prev = seen.get(h.num);
  if (!prev || body.length > prev.q.length) seen.set(h.num, { s: h.num, h: h.title, q, pen, o });
});

const rows = [...seen.values()].sort((a, b) => parseFloat(a.s) - parseFloat(b.s) || a.s.localeCompare(b.s));
const out = rows.map((r) => JSON.stringify({
  a: "family", c: "roa", s: "s " + r.s, h: r.h, q: r.q,
  pl: r.o.pl || "", el: r.o.el || [], pen: r.pen,
  wear: r.o.wear || "", aka: r.o.aka || [], src, ver: "UNVERIFIED",
  ...(r.o && r.o.tr ? { tr: r.o.tr } : {}),
}) + ",");
writeFileSync("roa-out.txt", out.join("\r\n") + "\r\n");
console.log("roa records", rows.length, "carried", rows.filter((r) => r.o).length);
for (const r of rows) console.log("s " + r.s + " | " + r.h + " | pen " + (r.pen === (r.o && r.o.pen) ? "KEPT" : r.pen.slice(0, 40)));
