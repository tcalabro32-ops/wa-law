import fs from 'fs';
const n = process.argv[2];
if (!n) { console.error('usage: node scripts/fetch-section.mjs <section>'); process.exit(1); }

// First check if we have the section in our local cache
const cachePath = `./scripts/.cache/sec_${n}.txt`;
if (fs.existsSync(cachePath)) {
  console.log(`Using cached section ${n} from local files`);
  const content = fs.readFileSync(cachePath, 'utf8');
  console.log(`Loaded section ${n} (${content.length} characters)`);
  console.log(content.slice(0, 600));
  process.exit(0);
}

// If not in cache, fetch from web (fallback)
console.log(`Section ${n} not found in cache, fetching from web`);
const url = `https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a196.html?openagent&section=s_${n}&view=consolidated`;
const res = await fetch(url, { 
  headers: { 
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
  } 
});
console.log('URL:', url, 'STATUS:', res.status);
if (!res.ok) process.exit(2);
const html = await res.text();
const text = html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

// Try to find the section content more specifically
let body = "";
const sectionMarkers = [
  `SECTION ${n}`,
  `Section ${n}`,
  `${n}\\.`,
  `${n}\\.\\s`
];

for (const marker of sectionMarkers) {
  const regex = new RegExp(marker + '[\\s\\S]*?(?=SECTION|Section|$)', 'i');
  const match = text.match(regex);
  if (match) {
    body = match[0];
    break;
  }
}

// If we still don't have good content, try a different approach
if (!body || body.length < 100) {
  const markerIndex = text.indexOf(`${n}.`);
  if (markerIndex >= 0) {
    body = text.slice(markerIndex, markerIndex + 5000);
  } else {
    body = text.slice(-5000);
  }
}

fs.writeFileSync(`./scripts/.cache/s${n}.txt`, `SECTION ${n}\n\n${body}`);
console.log(body.slice(0, 600));