import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { JSDOM } from "jsdom";

const text = readFileSync("acl.txt", "utf8");
const body0 = text.indexOf("Chapter 1 — Introduction 1 Application of this Schedule", 20000);
const end0 = text.indexOf("Chapter 6 — Application and transitional provisions", body0);
if (body0 < 0 || end0 < 0) throw new Error("bounds");

const toc = text.slice(3652, body0);
const titles = new Map();
{
  const r = /(\d+[A-Z]?)([A-Z][^\d]{2,120}?)(\d{1,3})(?=\s|$)/g;
  let t;
  while ((t = r.exec(toc))) if (!titles.has(t[1])) titles.set(t[1], t[2].replace(/\s+/g, " ").trim());
}

const FIX = { "212": "Prosecutions to be commenced within 3 years", "217": "Criminal proceedings not to be brought for contraventions of Chapter 2 or 3" };
const heads = [];
for (const [num, title] of titles) {
  const needle = " " + num + " " + title;
  let at = text.indexOf(needle, body0);
  while (at >= 0 && at < end0) {
    heads.push({ num, at, after: at + needle.length, title });
    at = text.indexOf(needle, at + needle.length);
  }
}
heads.sort((a, b) => a.at - b.at);
for (const h of heads) {
  if (FIX[h.num]) { h.title = FIX[h.num]; const r0 = text.indexOf(h.title, h.at); if (r0 >= 0) h.after = r0 + h.title.length; continue; }
  const tail = text.slice(h.after, h.after + 80).match(/^ ?\d[^()]{0,50}/);
  if (tail) {
    h.title = (h.title + tail[0]).replace(/\s+/g, " ").trim();
    const real = text.indexOf(h.title, h.at);
    if (real >= 0) h.after = real + h.title.length;
  }
}

const oldHtml = process.env.OLDHTML === "HEAD" ? execSync("git show HEAD:public/index.html", { maxBuffer: 1 << 28 }).toString() : readFileSync("public/index.html", "utf8");
const dom = new JSDOM(oldHtml, { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
const old = new Map();
for (const p of dom.window.eval("P")) if (p.a === "consumer" && p.c === "acl") old.set(p.s.replace(/^s /, ""), p);

const src = "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a147475.html&view=consolidated";
const dome = /(?:commits? an offence|is guilty of an offence|contravenes? (?:this|a) (?:section|provision))/i;
const secs = new Map();
heads.forEach((h, i) => {
  const end = heads[i + 1] ? heads[i + 1].at : end0;
  let body = text.slice(h.after, end).replace(/\s+/g, " ").trim();
  if (!body || /^deleted/i.test(body)) return;
  const cut = body.search(/\[(?:Section|s\.) \d|\[Section (?:inserted|amended|renumbered)/i);
  if (cut > 0) body = body.slice(0, cut).trim();
  if (body.startsWith(h.title)) body = body.slice(h.title.length).replace(/^[\s.:]+/, "");
  if (!body) return;
  const prev = secs.get(h.num);
  if (!prev || body.length > prev.body.length) secs.set(h.num, { h: h.title, body });
});

const penOf = (body) => {
  const pens = [...body.matchAll(/Penalty[^.:]{0,60}:[^.]{0,320}\./gi)].map((x) => x[0].replace(/^Penalty:/i, "Penalty: ").replace(/Penalty:\s*/, "Penalty: "));
  const uniq = [...new Set(pens.filter((x) => /\$|PU|imprisonment|penalty units/i.test(x)))];
  return uniq.join(" ").slice(0, 700);
};

const rows = [];
for (const [num, { h, body }] of [...secs].sort((a, b) => parseFloat(a[0]) - parseFloat(b[0]) || a[0].localeCompare(b[0]))) {
  const o = old.get(num) || {};
  let q = body.slice(0, 1600);
  if (body.length > 1600) {
    const stop = Math.max(q.lastIndexOf(". "), q.lastIndexOf("; "));
    if (stop > 900) q = q.slice(0, stop + 1);
  }
  const per = penOf(body);
  const n = parseFloat(num);
  const fallback = per
    || (n >= 224 && n <= 225 ? "Civil penalty set by this section."
      : dome.test(body) ? (n < 151 ? "Civil penalty; the amount is set by s 224." : "Offence; the penalty is set by s 224.")
      : /must not|shall not|must |shall /i.test(body) && n < 151 ? "Civil penalty; the amount is set by s 224."
      : "No penalty; it is a consumer provision.");
  rows.push({ s: num, h, q, pen: o.pen || fallback, o });
}

// Old subsection records keep their own text and heading.
for (const [key, p] of old) {
  const mm = key.match(/^(\d+[A-Z]?)\((\d+[A-Z]?|1A)\)(?:-\((\d+[A-Z]?)\))?$/);
  if (!mm) continue;
  const parent = secs.get(mm[1]);
  if (!parent) continue;
  const from = "(" + mm[2] + ")";
  const to = mm[3] ? "(" + mm[3] + ")" : null;
  const a = parent.body.indexOf(from);
  if (a < 0) continue;
  let b = parent.body.length;
  if (to) {
    const t2 = parent.body.indexOf(to, a + from.length);
    if (t2 > a) b = t2 + to.length;
  } else {
    const nx = parent.body.slice(a + from.length).search(/\(\d+[A-Z]?\)/);
    if (nx >= 0) b = a + from.length + nx;
  }
  const body = parent.body.slice(a, b).trim();
  if (!body) continue;
  rows.push({ s: key, h: p.h, q: body.slice(0, 1600), pen: p.pen || penOf(body) || "No penalty; see the parent section.", o: p, sub: true });
}

rows.sort((a, b) => parseFloat(a.s) - parseFloat(b.s) || (a.sub ? 1 : 0) - (b.sub ? 1 : 0) || a.s.localeCompare(b.s));
writeFileSync("consumer-out.txt", rows.map((r) => JSON.stringify({
  a: "consumer", c: "acl", s: "s " + r.s, h: r.h, q: r.q,
  pl: r.o.pl || "", el: r.o.el || [], pen: r.pen,
  wear: r.o.wear || "", aka: r.o.aka || [], src, ver: "UNVERIFIED",
  ...(r.o.tr ? { tr: r.o.tr } : {}),
}) + ",").join("\r\n") + "\r\n");
console.log("consumer records", rows.length, "carried", rows.filter((r) => r.o.pl).length, "with penalty", rows.filter((r) => /\$/.test(r.pen)).length);
for (const r of rows.slice(0, 5)) console.log("s " + r.s + " | " + r.h + " | " + r.q.slice(0, 50));
