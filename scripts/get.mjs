#!/usr/bin/env node
// get.mjs <s> - print a record's fields plus the first 12 lines of its cache file.
import fs from 'fs'

const want = process.argv[2]
if (!want) { console.error('usage: node scripts/get.mjs "<s>"'); process.exit(2) }
const key = (v) => String(v).toLowerCase().replace(/^s\s*/, '').replace(/[^0-9a-z()]/g, '')
const data = JSON.parse(fs.readFileSync('./public/data/criminal.json', 'utf8'))
const hits = data.filter((r) => key(r.s) === key(want))
if (!hits.length) { console.error('no record for', want); process.exit(1) }

const CODE = 'law_a196'
for (const r of hits) {
  const k = String(r.s).replace(/^s\s*/, '').replace(/[^0-9A-Za-z]/g, '')
  const actKey = (String(r.src || '').match(/law_[a-z0-9]+/i) || [])[0]
  const prefix = !actKey || actKey.toLowerCase() === CODE ? 'sec_' : 'alt_' + actKey + '_'
  const f = './scripts/.cache/' + prefix + k + '.txt'
  console.log('=== record', r.s, '|', r.h, '|', actKey || '(code)')
  console.log(JSON.stringify({ el: r.el, pl: r.pl, pen: r.pen, q: r.q }, null, 2))
  console.log('--- cache', f)
  try { console.log(fs.readFileSync(f, 'utf8').split('\n').slice(0, 12).join('\n')) }
  catch { console.log('(no cache file)') }
}
