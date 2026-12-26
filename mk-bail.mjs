import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { JSDOM } from "jsdom";

const text = readFileSync("bail.txt", "utf8");
const body0 = text.indexOf(" Part I — Preliminary 1 .Short title", 3000);
const sch1 = text.indexOf("Schedule 1 —", 150000);
const sch2 = text.indexOf(" Schedule 2 —", 150000);
if (body0 < 0 || sch1 < 0 || sch2 < 0) throw new Error("bounds");

const oldHtml = process.env.OLDHTML === "HEAD"
  ? execSync("git show HEAD:public/index.html", { maxBuffer: 1 << 28 }).toString()
  : readFileSync("public/index.html", "utf8");
const dom = new JSDOM(oldHtml, { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
const old = dom.window.eval("P").filter((p) => p.a === "bail");

// Old records against the superseded numbering: carry their plain text by key.
const of = new Map();
for (const p of old) {
  const keys = [];
  const m = p.s.match(/^s (\d+[A-Z]*)-(\d+[A-Z]*)$/);
  const c = p.s.match(/^Sch 1 Pt C cl (\d+[A-Z]*)-(\d+[A-Z]*)$/);
  if (m) { for (let n = parseFloat(m[1]); n <= parseFloat(m[2]); n++) keys.push("s " + n); }
  else if (c) { keys.push("Sch 1 Pt C cl " + c[1], "Sch 1 Pt C cl " + c[2]); }
  else keys.push(p.s);
  keys.forEach((k, i) => of.set(k, { p, primary: i === 0 }));
}

// Titles come from the table of contents so they never bleed into the body.
const toc = text.slice(0, body0);
const secTitle = new Map();
const clTitle = new Map();
{
  let part = "";
  let inSch = false;
  const chunks = toc.split(/(?:^|\s)(?:(\d+[A-Z]*)\.|(Part [A-Z]+) —)/);
  for (let i = 1; i < chunks.length; i += 3) {
    const after = chunks[i + 2] || "";
    if (/Schedule 1/.test(after)) inSch = true;
    if (chunks[i + 1] && /^Part /.test(chunks[i + 1])) { part = chunks[i + 1].slice(5); continue; }
    const num = chunks[i];
    if (!num) continue;
    const t = after.replace(/\s+/g, " ").replace(/\s?\d{1,3}\s+(?:Part|Schedule)\b.*$/, "").replace(/\d{1,3}$/, "").replace(/[.\s]+$/, "").trim();
    if (t.length < 4) continue;
    if (inSch && part) clTitle.set(part + "|" + num, t);
    else secTitle.set(num, t);
  }
}

const src = "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a62.html&view=consolidated";
const row = (kind, num, title, body, part) => {
  const key = kind === "s" ? "s " + num : "Sch 1 Pt " + part + " cl " + num;
  const o = of.get(key);
  const off = /(?:commits?|is guilty of|guilty of) an? (?:offence|crime)|is guilty of an offence/i.test(body);
  const pm = body.match(/Penalty[^.:]{0,40}:[^.]{0,260}\./i);
  const lm = !pm && body.match(/liable to (?:a fine|imprisonment)[^.]{0,200}\./i);
  const pen = pm && /\$|PU|imprisonment/i.test(pm[0])
    ? pm[0]
    : lm ? "Penalty: " + lm[0].replace(/^liable to /, "")
    : off ? "Penalty set out in the section; see the official text." : "No penalty; it is a bail provision.";
  let q = body.slice(0, 1600);
  if (body.length > 1600) {
    const stop = Math.max(q.lastIndexOf(". "), q.lastIndexOf("; "));
    if (stop > 900) q = q.slice(0, stop + 1);
  }
  return {
    a: "bail", c: "bail", s: key, h: title, q,
    pl: (o && o.primary && o.p.pl) || "", el: (o && o.primary && o.p.el) || [],
    pen: (o && o.primary && o.p.pen) || pen,
    wear: (o && o.primary && o.p.wear) || "", aka: (o && o.primary && o.p.aka) || [],
    src, ver: "UNVERIFIED",
    ...(o && o.primary && o.p.tr ? { tr: o.p.tr } : {}),
  };
};

const rows = [];
const ALLOW = new Set("5 6 6A 7 7A 7B 7C 7D 7E 8 9 11 12 13 14 15 16 16A 16B 17 17AA 20 22 23 25 28 29 31 31A 33 34 35 36 37 38 39 46 48 49 50 51 54 55 57 58 59A 59B 60 61 62 64 65".split(" "));
const PARTS = new Set(["C", "D", "E"]);

const take = (from, to, re, isClause) => {
  const heads = [];
  let m;
  while ((m = re.exec(text))) {
    if (m.index <= from || m.index >= to) continue;
    const title = isClause ? clTitle.get(m[1] + "|" + m[2]) : secTitle.get(m[1]);
    if (!title) continue;
    const after = text.indexOf(".", m.index) + 1;
    const rest = text.slice(after).trimStart();
    const free = title.replace(/\d{1,3}$/, "").trim();
    if (!rest.startsWith(title) && !(free.length > 4 && rest.startsWith(free))) continue;
    if (isClause ? !PARTS.has(m[2]) : !ALLOW.has(m[1])) continue;
    heads.push({ num: m[1], part: m[2], at: m.index, after, title: rest.startsWith(title) ? title : free });
  }
  heads.forEach((h, i) => {
    const end = heads[i + 1] ? heads[i + 1].at : to;
    let body = text.slice(h.after, end).replace(/\s+/g, " ").trim();
    const cut = body.search(/\[(?:Section|Clause|Heading) \d|\[(?:Section|Clause|Heading) (?:inserted|amended)/i);
    if (cut > 0) body = body.slice(0, cut).trim();
    if (body.startsWith(h.title)) body = body.slice(h.title.length).replace(/^[\s.]+/, "");
    if (!body || /^deleted/i.test(body)) return;
    rows.push(isClause ? row("cl", h.num, h.title, body, h.part) : row("s", h.num, h.title, body));
  });
};

take(body0, sch1, / (\d+[A-Z]*) \.([A-Z][^.]{2,90})/g, false);
{
  const parts = [...text.slice(sch1, sch2).matchAll(/Part ([A-Z]) —/g)].map((x) => ({ p: x[1], at: sch1 + x.index }));
  const re = / (\d+[A-Z]*) \.([A-Z][^.]{2,90})/g;
  const heads = [];
  let m;
  while ((m = re.exec(text))) {
    if (m.index < sch1 || m.index >= sch2) continue;
    const p = parts.filter((x) => x.at < m.index).pop();
    if (p) heads.push({ n: m[1], p: p.p, at: m.index, after: text.indexOf(".", m.index) + 1 });
  }
  heads.forEach((h, i) => {
    if (!PARTS.has(h.p)) return;
    const title = clTitle.get(h.p + "|" + h.n);
    if (!title) return;
    const rest = text.slice(h.after).trimStart();
    const free = title.replace(/\d{1,3}$/, "").trim();
    if (!rest.startsWith(title) && !(free.length > 4 && rest.startsWith(free))) return;
    const end = heads[i + 1] ? heads[i + 1].at : sch2;
    let body = text.slice(h.after, end).replace(/\s+/g, " ").trim();
    const cut = body.search(/\[(?:Clause|Heading) \d|\[(?:Heading|Clause) (?:inserted|amended)/i);
    if (cut > 0) body = body.slice(0, cut).trim();
    const t = rest.startsWith(title) ? title : free;
    if (body.startsWith(t)) body = body.slice(t.length).replace(/^[\s.]+/, "");
    if (!body) return;
    rows.push(row("cl", h.n, t, body, h.p));
  });
}

rows.sort((a, b) => {
  const pa = a.s.startsWith("s ") ? 0 : 1;
  const pb = b.s.startsWith("s ") ? 0 : 1;
  if (pa !== pb) return pa - pb;
  if (pa === 1) {
    const ka = a.s.replace(/^Sch 1 Pt ([A-Z]) cl /, "$1:"), kb = b.s.replace(/^Sch 1 Pt ([A-Z]) cl /, "$1:");
    if (ka[0] !== kb[0]) return ka[0].localeCompare(kb[0]);
    return parseFloat(ka.slice(2)) - parseFloat(kb.slice(2));
  }
  return parseFloat(a.s.slice(2)) - parseFloat(b.s.slice(2));
});
writeFileSync("bail-out.txt", rows.map((r) => JSON.stringify(r) + ",").join("\r\n") + "\r\n");
console.log("bail records", rows.length, "carried", [...of.values()].filter((o) => o.primary && rows.some((r) => r.s.startsWith(o.p.s))).length);
