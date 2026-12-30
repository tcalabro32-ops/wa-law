#!/usr/bin/env node
import fs from 'fs'
const d = JSON.parse(fs.readFileSync('./public/data/criminal.json', 'utf8'))
const fams = ['homicide','assault','sexual','property','public','drug','traffic','justice','misc']
const out = ['# Review pack', '', 'Mark each record PASS or SEND BACK with a reason. Send-backs go to SENDBACK.md.', '']
for (const f of fams) {
  const rs = d.filter(r => (r.fam || 'misc') === f)
  out.push('## ' + f, '')
  if (!rs.length) { out.push('none', ''); continue }
  const step = Math.max(1, Math.floor(rs.length / 3))
  const pick = [...new Set([rs[0], rs[Math.min(rs.length - 1, step)], rs[rs.length - 1]])]
  for (const r of pick) {
    let cache = ''
    try { cache = fs.readFileSync('./scripts/.cache/sec_' + r.s.replace(/^s\s*/, '').replace(/[^0-9A-Za-z]/g, '') + '.txt', 'utf8').split('\n').slice(0, 3).join(' ').slice(0, 320) } catch {}
    out.push('### ' + r.s + ' - ' + r.h, '', '**el** ' + r.el, '', '**def** ' + (r.def || '(none)'), '', '**defNote** ' + (r.defNote || '(empty)'), '', '**opp** ' + (r.opp || []).join(' / '), '', '**cache** ' + (cache || '(no cache)'), '', '**verdict** ', '')
  }
}
fs.writeFileSync('./REVIEW.md', out.join('\n'))
console.log('wrote REVIEW.md')