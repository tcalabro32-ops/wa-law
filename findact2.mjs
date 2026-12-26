const want = ["Magistrates Court Act 2004", "District Court Act 1969"];
for (const L of ["m", "d"]) {
  const r = await fetch("https://www.legislation.wa.gov.au/legislation/statutes.nsf/actsif_" + L + ".html", { headers: { "User-Agent": "Mozilla/5.0" } });
  const t = await r.text();
  for (const n of want) {
    let i = t.indexOf(n);
    if (i < 0) continue;
    const s = t.lastIndexOf("href='", i);
    console.log(n, "|", t.slice(s, i + n.length).replace(/href='/, ""));
  }
}
