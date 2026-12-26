const r = await fetch("https://www.legislation.wa.gov.au/leislation/statutes.nsf/actsif_d.html", { headers: { "User-Agent": "Mozilla/5.0" } }).catch(() => null);
const url = "https://www.legislation.wa.gov.au/legislation/statutes.nsf/actsif_d.html";
const t = await (await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } })).text();
for (const m of t.matchAll(/law_a\d+\.html&(?:amp;)?view=consolidated' class='citation alive'>([^<]*District[^<]*)/g)) console.log(m[1], m[0].slice(0, 12));
for (const m of t.matchAll(/law_a\d+\.html[^>]*>([^<]*Court[^<]*)/g)) console.log(m[1], m[0].match(/law_a\d+/)[0]);
