import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { JSDOM } from "jsdom";

const text = readFileSync("rta1987.txt", "utf8");
const body0 = text.indexOf("[Long title amended");
const start = text.indexOf("]", body0) + 1;
const sch1 = text.indexOf("Schedule 1 —", start + 10);
if (body0 < 0 || sch1 < 0) throw new Error("bounds");
const toc = text.slice(0, 5000 + text.slice(5000).indexOf("An Act"));

const titles = new Map();
{
  const parts = toc.split(/(?:^|\s)(\d+[A-Z]{0,3})\./);
  for (let i = 1; i < parts.length; i += 2) {
    const t = (parts[i + 1] || "")
      .replace(/\s(?:Division|Part|Schedule)\s.*$/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (t.length > 3) titles.set(parts[i], t);
  }
}

const ALLOW = new Set(("11A 11H 16 19 22 26B 27 27A 27AA 27B 27C 28 29 30 32 33 34 35 42 43 44 45 46 50A 51 52 53 54 56 56A 57 59E 59F 62 63 64 68 70A 71 71AB 79 80 80A 81C 82 82C 82D 82E 82F 82G 82H 82I 82K 93 95 96 99 100 101").split(" "));

const re = / (\d+[A-Z]{0,3})\s*\.\s*/g;
const heads = [];
let m;
while ((m = re.exec(text))) {
  if (m.index <= start || m.index >= sch1) continue;
  const t0 = titles.get(m[1]);
  if (!t0) continue;
  const rest = text.slice(m.index + m[0].length).trimStart();
  const bareT = t0.replace(/[.\s]+$/, "");
  const numFree = bareT.replace(/\d{1,3}$/, "").trim();
  if (!rest.startsWith(bareT) && !(numFree.length > 3 && rest.startsWith(numFree))) continue;
  heads.push({ num: m[1], at: m.index, after: m.index + m[0].length, title: rest.startsWith(bareT) ? bareT : numFree });
}

const oldHtml = process.env.OLDHTML === "HEAD" ? execSync("git show HEAD:public/index.html", { maxBuffer: 1 << 28 }).toString() : readFileSync("public/index.html", "utf8");
const dom = new JSDOM(oldHtml, { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
const old = new Map();
for (const p of dom.window.eval("P")) if (p.a === "tenancy" && p.c === "rta1987") old.set(p.s.replace(/^s /, ""), p);
const housing = dom.window.eval("P").filter((p) => p.a === "housing" && p.c === "rta1987");

const src = "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a693.html&view=consolidated";
const seen = new Map();
heads.forEach((h, i) => {
  if (!ALLOW.has(h.num)) return;
  const end = heads[i + 1] ? heads[i + 1].at : sch1;
  let body = text.slice(h.after, end).replace(/\s+/g, " ").trim();
  if (!body || /^deleted/i.test(body)) return;
  const cut = body.search(/\[Section \d|\[Section inserted|\[Section amended|\[Section [a-z]/i);
  if (cut > 0) body = body.slice(0, cut).trim();
  const bare = h.title.replace(/[.\s]+$/, "");
  if (body.startsWith(bare)) body = body.slice(bare.length).replace(/^[\s.]+/, "");
  if (!body) return;

  const pens = [...body.matchAll(/Penalty[^.:]{0,60}:[^.]{0,300}\./gi)]
    .map((x) => x[0])
    .filter((x) => /\$|PU|imprisonment/i.test(x));
  const o = old.get(h.num) || {};
  const qFull = body;
  let q = qFull.slice(0, 1600);
  if (qFull.length > 1600) {
    const stop = Math.max(q.lastIndexOf(". "), q.lastIndexOf("; "));
    if (stop > 900) q = q.slice(0, stop + 1);
  }
  const prev = seen.get(h.num);
  if (!prev || q.length > prev.q.length) {
    seen.set(h.num, {
      s: h.num, h: h.title, q,
      pen: o.pen || pens.join(" ").slice(0, 700) || "No penalty; it is a tenancy provision.",
      o,
    });
  }
});

// The retaliation burden in s 71(4) is carried as its own record, as before.
const h71 = heads.find((h) => h.num === "71");
if (h71 && old.has("71(4)")) {
  const end = heads.find((x) => x.at > h71.at)?.at || sch1;
  const b = text.slice(h71.after, end).replace(/\s+/g, " ");
  const k = b.indexOf("(4)Where in any proceedings");
  const stop = b.indexOf("(5)Subject", k);
  if (k >= 0 && stop > k) {
    const o = old.get("71(4)");
    const q = b.slice(k, stop).trim();
    seen.set("71(4)", {
      s: "71(4)", h: "Who has to prove it was not retaliation", q,
      pen: o.pen || "No penalty; it sets who bears the burden.",
      o,
    });
  }
}

const rows = [...seen.values()].sort((a, b) => parseFloat(a.s) - parseFloat(b.s) || a.s.localeCompare(b.s));
const out = rows.map((r) => JSON.stringify({
  a: "tenancy", c: "rta1987", s: "s " + r.s, h: r.h, q: r.q,
  pl: r.o.pl || "", el: r.o.el || [], pen: r.pen,
  wear: r.o.wear || "", aka: r.o.aka || [], src, ver: "UNVERIFIED",
  ...(r.o.tr ? { tr: r.o.tr } : {}),
}) + ",").concat(housing.map((p) => JSON.stringify(p) + ","));
writeFileSync("tenancy-out.txt", out.join("\r\n") + "\r\n");
console.log("tenancy records", rows.length, "housing carried", housing.length, "carried", rows.filter((r) => r.o).length, "offence", rows.filter((r) => /\$/.test(r.pen)).length);
for (const r of rows) console.log("s " + r.s + " | " + r.h + " | " + r.pen.slice(0, 45));
