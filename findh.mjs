const want = ["Mental Health Act 2014", "Health and Disability Services (Complaints) Act 1995", "Housing Act 1980", "Dividing Fences Act 1961", "Property Law Act 1969"];
const files = ["m", "h", "d", "p"];
for (const f of files) {
  const t = await (await fetch("https://www.legislation.wa.gov.au/legislation/statutes.nsf/actsif_" + f + ".html", { headers: { "User-Agent": "Mozilla/5.0" } })).text();
  for (const n of want) {
    const i = t.indexOf(n);
    if (i < 0) continue;
    const m = t.slice(Math.max(0, i - 90), i).match(/law_a\d+/);
    if (m) console.log(n, m[0]);
  }
}
