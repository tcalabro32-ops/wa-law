const want = ["Freedom of Information Act 1992", "Parliamentary Commissioner Act 1971", "Ombudsman Act 1971"];
const r = await fetch("https://www.legislation.wa.gov.au/legislation/statutes.nsf/actsif_f.html", { headers: { "User-Agent": "Mozilla/5.0" } });
const t = await r.text();
for (const n of want) {
  const i = t.indexOf(n);
  if (i < 0) { console.log(n, "not on f"); continue; }
  const m = t.slice(Math.max(0, i - 90), i).match(/law_a\d+/);
  console.log(n, m && m[0]);
}
const r2 = await fetch("https://www.legislation.wa.gov.au/legislation/statutes.nsf/actsif_p.html", { headers: { "User-Agent": "Mozilla/5.0" } });
const t2 = await r2.text();
for (const n of want) {
  const i = t2.indexOf(n);
  if (i < 0) continue;
  const m = t2.slice(Math.max(0, i - 90), i).match(/law_a\d+/);
  console.log(n, m && m[0], "on p");
}
