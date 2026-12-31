#!/usr/bin/env node
// set.mjs <s> <field> <value> [index]
// Value is parsed as JSON, falling back to a plain string. Rewrites the data file with 2-space indent.
import fs from 'fs'

const [want, field, raw, idx] = process.argv.slice(2)
if (!want || !field || raw === undefined) {
  console.error('usage: node scripts/set.mjs "<s>" <field> <value> [index]')
  process.exit(2)
}

const key = (v) => String(v).toLowerCase().replace(/^s\s*/, '').replace(/[^0-9a-z()]/g, '')
const file = './public/data/criminal.json'
const data = JSON.parse(fs.readFileSync(file, 'utf8'))
const hits = data.filter((r) => key(r.s) === key(want))
if (!hits.length) { console.error('no record for', want); process.exit(1) }

const rec = hits[idx === undefined ? 0 : Number(idx)]
if (!rec) { console.error(`no record at index ${idx}; ${hits.length} match(es)`); process.exit(1) }

let value
try { value = JSON.parse(raw) } catch { value = raw }

if (!(field in rec)) console.error(`warning: "${field}" is a new field on ${rec.s}`)
rec[field] = value
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
console.log(`${rec.s} [${hits.length} match(es), wrote index ${idx === undefined ? 0 : idx}] ${field} = ${JSON.stringify(value).slice(0, 120)}`)
