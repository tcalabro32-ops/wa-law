import fs from 'fs';
const n = process.argv[2];
if (!n) { console.error('usage: node scripts/debug-fetch.mjs <section>'); process.exit(1); }
const url = `https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a196.html?openagent&section=s_${n}&view=consolidated`;
const res = await fetch(url, { 
  headers: { 
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
  } 
});
console.log('URL:', url, 'STATUS:', res.status);
if (!res.ok) process.exit(2);
const html = await res.text();
fs.writeFileSync(`./scripts/.cache/s${n}_raw.html`, html);
console.log('Raw HTML saved to ./scripts/.cache/s' + n + '_raw.html');
console.log('First 1000 characters of HTML:');
console.log(html.slice(0, 1000));