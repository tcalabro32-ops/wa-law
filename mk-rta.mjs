import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { JSDOM } from "jsdom";

const text = readFileSync("rta.txt", "utf8");
const body0 = text.indexOf(" Part I —", 3000);
const toc = text.slice(0, body0);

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
  if (m.index <= body0) continue;
  if (m[1] === "0") continue;
  let t0 = titles.get(m[1]);
  if (!t0) continue;
  const rest = text.slice(m.index + m[0].length).trimStart();
  const bareT = t0.replace(/[.\s]+$/, "");
  if (!rest.startsWith(bareT)) continue;
  if (/(?:\bs|\bsection|above|and|or)$/.test(bareT)) {
    const tail = rest.slice(bareT.length).match(/^[\s.]*([^()—]{1,90}?)(?=\s*\(|\s+—|$)/);
    if (tail && tail[1].trim()) t0 = (bareT + " " + tail[1].trim()).replace(/\s+/g, " ");
  }
  heads.push({ num: m[1], at: m.index, after: m.index + m[0].length, title: t0 });
}

const seen = new Map();
heads.forEach((h, i) => {
  const end = heads[i + 1] ? heads[i + 1].at : Math.min(text.length, h.after + 6000);
  let body = text.slice(h.after, end).replace(/\s+/g, " ").trim();
  if (!body) return;
  if (/^\d/.test(body)) return;
  const cut = body.search(/\[Section \d|\[Section inserted|\[Section amended|\[Section [a-z]/i);
  if (cut > 0) body = body.slice(0, cut).trim();
  const title = h.title;
  if (!title) return;
  const bare = title.replace(/[.\s]+$/, "");
  if (body.startsWith(bare)) body = body.slice(bare.length).replace(/^[\s.]+/, "");

  const isOff = /(?:commits|is guilty of|guilty of) an? (?:offence|crime)|an offence under|impounding offence|road rage offence/i.test(body) || /^Offence\b|offence to/i.test(title);
  if (!isOff) return;
  let pen = body.match(/Penalty[^.:]{0,50}:[^.]{0,260}/i);
  if (!pen) pen = body.match(/liable[^.]{0,140}?(?:\d+\s*PU|\$\s?[\d ,]+|imprisonment for [^.;]{0,30})/i);
  const impound = /impounding offence|road rage offence/i.test(title + " " + body.slice(0, 200));
  if (!pen && !impound) return;
  if (pen && !/(?:\d+\s*PU|\$\s?[\d ,]+|See\s+(?:s\.?|section)|Sch|imprisonment|fine)/i.test(pen[0])) pen = null;
  if (!pen && !impound) return;
  const after = pen ? body.slice(pen.index + pen[0].length) : "";
  const extra = pen ? after.match(/^[\s.]*(For a subsequent offence[^.]{0,120}\.)/i) : null;
  const penn = pen ? pen[0] + (extra ? ". " + extra[1] : "") : "Impounding offence: it carries no fine of its own; the court may impound or confiscate the vehicle.";

  const qFull = body;
  let qCut = qFull.slice(0, 1600);
  if (qFull.length > 1600) {
    const stop = Math.max(qCut.lastIndexOf(". "), qCut.lastIndexOf("; "));
    if (stop > 900) qCut = qCut.slice(0, stop + 1);
  }
  const prev = seen.get(h.num);
  if (!prev || body.length > prev.q.length) seen.set(h.num, { s: h.num, h: title, q: qCut, pen: penn });
});

const oldHtml = process.env.OLDHTML === "HEAD"
  ? execSync("git show HEAD:public/index.html", { maxBuffer: 1 << 28 }).toString()
  : readFileSync(process.env.OLDHTML || "public/index.html", "utf8");
const dom = new JSDOM(oldHtml, {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const old = new Map();
for (const p of dom.window.eval("P")) if (p.a === "traffic" && p.c === "rta") old.set(p.s.replace(/^s /, ""), p);

const src = "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a1609.html&view=consolidated";
for (const [num, p] of old) {
  if (!seen.has(num)) seen.set(num, { s: num, h: p.h, q: p.q, pen: p.pen || "Penalty set elsewhere in the Act; see the official section." });
}
const rows = [...seen.values()].sort((a, b) => parseFloat(a.s) - parseFloat(b.s) || a.s.localeCompare(b.s));

const out = rows.map((r) => {
  const o = old.get(r.s);
  return JSON.stringify({
    a: "traffic", c: "rta", s: "s " + r.s, h: o ? o.h : r.h, q: r.q,
    pl: o ? o.pl : "", el: o ? o.el : [], pen: o && o.pen && o.pen.length >= r.pen.length ? o.pen : r.pen, wear: o ? o.wear : "",
    aka: o ? o.aka : [], src, ver: "UNVERIFIED", ...(o && o.tr ? { tr: o.tr } : {}),
  }) + ",";
});
writeFileSync("rta-out.txt", out.join("\r\n") + "\r\n");
console.log("rta records", rows.length, "carried", rows.filter((r) => old.has(r.s)).length, "new", rows.filter((r) => !old.has(r.s)).length);
console.log("missing old", [...old.keys()].filter((k) => !seen.has(k)).join(", ") || "none");
for (const r of rows) console.log("s " + r.s + " | " + (old.get(r.s)?.h || r.h));
