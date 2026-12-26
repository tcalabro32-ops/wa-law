const ids = { foi: "law_a290", pca: "law_a572" };
for (const [k, id] of Object.entries(ids)) {
  const t = await (await fetch("https://www.legislation.wa.gov.au/legislation/statutes.nsf/" + id + ".html&view=consolidated", { headers: { "User-Agent": "Mozilla/5.0" } })).text();
  const cur = t.slice(t.indexOf("class='currency'"));
  const m = cur.match(/<tr>((?:(?!<\/tr>).)*class='current'(?:(?!<\/tr>).)*)<\/tr>/);
  console.log(k, (m ? m[1] : "none").replace(/<[^>]+>/g, "|").replace(/\|+/g, "|"));
}
