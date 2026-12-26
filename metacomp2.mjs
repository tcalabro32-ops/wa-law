const ids = { mces: "law_a516", lsl: "law_a468", whs: "law_a147282", lim: "law_a9389" };
for (const [k, id] of Object.entries(ids)) {
  const r = await fetch("https://www.legislation.wa.gov.au/legislation/statutes.nsf/" + id + ".html&view=consolidated", { headers: { "User-Agent": "Mozilla/5.0" } });
  const t = await r.text();
  const cur = t.slice(t.indexOf("class='currency'"));
  const m = cur.match(/<tr>((?:(?!<\/tr>).)*class='current'(?:(?!<\/tr>).)*)<\/tr>/);
  console.log(k, (m ? m[1] : "none").replace(/<[^>]+>/g, "|").replace(/\|+/g, "|"));
}
