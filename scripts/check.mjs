#!/usr/bin/env node
import fs from 'fs'
const data = JSON.parse(fs.readFileSync('./public/data/criminal.json', 'utf8'))
const REQ = ['s','h','q','pl','el','pen','wear','aka','src','ver','traps','sup','opp','steps','def','defNote','defRefs','fam','a','c','j']
let bad = 0
const fail = (s, why) => { console.log(`${s} | ${why}`); bad++ }
for (const r of data) {
  for (const k of REQ) if (!(k in r)) fail(r.s, 'missing ' + k)
  if (typeof r.el !== 'string') fail(r.s, 'el not string')
  else {
    if (!r.el.startsWith('That the accused')) fail(r.s, 'el start')
    if (r.el.length < 60 || (!r.el.includes(';') && r.el.split(/\s+/).length > 35)) fail(r.s, 'el shape')
    if (r.el.length > 280) fail(r.s, 'el long')
  }
  if (r.defRefs && r.defRefs.length && !r.defNote) fail(r.s, 'defNote empty')
}
console.log(bad ? 'FAIL ' + bad : 'PASS 0')
process.exit(bad ? 1 : 0)