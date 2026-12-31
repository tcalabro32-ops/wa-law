#!/usr/bin/env node
// Verify specific sections against the audit gates.
// Usage: node scripts/verify.mjs "s 415" "s 55"
import { execFileSync } from 'child_process'

const want = process.argv.slice(2)
if (!want.length) { console.error('usage: node scripts/verify.mjs "<s>" [...]'); process.exit(2) }

let out = ''
try {
  out = execFileSync(process.execPath, ['./scripts/audit.mjs'], { encoding: 'utf8' })
} catch (e) {
  out = e.stdout || ''
}

const key = (v) => String(v).toLowerCase().replace(/^s\s*/, '').replace(/[^0-9a-z()]/g, '')
const rows = out.split('\n').filter((l) => l.includes('|'))
let bad = 0

for (const w of want) {
  const hit = rows.filter((r) => key(r.split('|')[0]) === key(w))
  if (!hit.length) console.log(`${w} | PASS`)
  else { for (const h of hit) console.log(h.trim()); bad += hit.length }
}

const clean = (out.match(/^clean\s*:\s*(\d+)/m) || [])[1]
console.log(bad ? `FAIL ${bad} of ${want.length}` : `PASS ${want.length}${clean ? ` (clean ${clean})` : ''}`)
process.exit(bad ? 1 : 0)
