const want = ["Minimum Conditions", "Long Service Leave", "Work Health and Safety", "Limitation"];
for (const L of ["m", "l", "w"]) {
  const r = await fetch("https://www.legislation.wa.gov.au/legislation/statutes.nsf/actsif_" + L + ".html", { headers: { "User-Agent": "Mozilla/5.0" } });
  const t = await r.text();
  for (const n of want) {
    let i = -1;
    while ((i = t.indexOf(n, i + 1)) >= 0) {
      const s = t.lastIndexOf("href='", i);
      console.log(L, JSON.stringify(t.slice(s, i + 70)));
    }
  }
}
