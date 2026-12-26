const ids = { mca: "law_a9257", dca: "law_a228" };
for (const [k, id] of Object.entries(ids)) {
  const t = await (await fetch("https://www.legislation.wa.gov.au/legislation/statutes.nsf/" + id + ".html&view=consolidated", { headers: { "User-Agent": "Mozilla/5.0" } })).text();
  const title = (t.match(/<title>WALW - (.*?) - Home Page<\/title>/) || [])[1];
  const cur = t.slice(t.indexOf("class='currency'"));
  const m = cur.match(/<tr>((?:(?!<\/tr>).)*class='current'(?:(?!<\/tr>).)*)<\/tr>/);
  console.log(k, title, "|", (m ? m[1] : "").replace(/<[^>]+>/g, "|").replace(/\|+/g, "|"));
}
