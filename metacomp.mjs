const ids = { mces: "law_a516", lsl: "law_a468", whs: "law_a147282", lim: "law_a9389" };
for (const [k, id] of Object.entries(ids)) {
  const r = await fetch("https://www.legislation.wa.gov.au/legislation/statutes.nsf/" + id + ".html&view=consolidated", { headers: { "User-Agent": "Mozilla/5.0" } });
  const t = await r.text();
  const title = (t.match(/<title>WALW - (.*?) - Home Page<\/title>/) || [])[1];
  const row = t.match(/<tr>\s*<td>(\d+)<\/td>\s*<td>([^<]*)<\/td>\s*<td[^>]*>([^<]*)<\/td>\s*<td>([^<]*)<\/td>/);
  console.log(k, "|", title, "|", JSON.stringify(row && row.slice(1)));
  const cur = t.slice(t.indexOf("class='currency'"));
  const m = cur.match(/<td class='current'>Current<\/td><td>([^<]*)<\/td>/);
  const c = cur.match(/<td>([0-9]{2}-[a-z0-9]{2}-[0-9]{2})<\/td>/);
  console.log("   current?", !!m, m && m[1], "code", c && c[1]);
}
