import fs from 'fs'

// Fetch a non-Criminal-Code WA Act into the alt cache as plain text.
// Usage: node scripts/fetch-alt-act.mjs law_a9284 [outfile]
// Resolves the Act's mrdoc id from its law_ token, then pulls the consolidated text.

const actKey = process.argv[2]
if (!actKey) { console.error('usage: node scripts/fetch-alt-act.mjs <law_token> [outfile]'); process.exit(1) }
const out = process.argv[3] || `./scripts/.cache/_alt_${actKey.replace(/^law_/, '')}.txt`
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }

const home = `https://www.legislation.wa.gov.au/legislation/statutes.nsf/${actKey}.html`
const hr = await fetch(home, { headers: UA })
if (!hr.ok) { console.error('home failed', hr.status); process.exit(2) }
const doc = ((await hr.text()).match(/mrdoc_\d+/) || [])[0]
if (!doc) { console.error('no mrdoc id on', home); process.exit(3) }

const url = `https://www.legislation.wa.gov.au/legislation/statutes.nsf/RedirectURL?OpenAgent&query=${doc}.htm`
const res = await fetch(url, { headers: UA })
if (!res.ok) { console.error('fetch failed', res.status); process.exit(4) }

const text = (await res.text())
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&#8209;/g, '-').replace(/&#8212;/g, '-')
  .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()

fs.writeFileSync(out, text)
console.log(`${doc} -> ${out} (${text.length} chars)`)
