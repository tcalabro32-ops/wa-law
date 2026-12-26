const ids = { mha: "law_a147019", hdc: "law_a345", ha: "law_a357", dfa: "law_a229", pla: "law_a636" };
for (const [k, id] of Object.entries(ids)) {
  const t = await (await fetch("https://www.legislation.wa.gov.au/legislation/statutes.nsf/" + id + ".html&view=consolidated", { headers: { "User-Agent": "Mozilla/5.0" } })).text();
  const cur = t.slice(t.indexOf("class='currency'"));
  const m = cur.match(/<tr>((?:(?!<\/tr>).)*class='current'(?:(?!<\/tr>).)*)<\/tr>/);
  console.log(k, (m ? m[1] : "none").replace(/<[^>]+>/g, "|").replace(/\|+/g, "|"));
}
