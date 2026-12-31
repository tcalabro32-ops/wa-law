import fs from 'fs'

const text = fs.readFileSync('./scripts/.cache/_alt_a9284.txt', 'utf8')
const lines = text.split('\n')

const body = (n) => {
  const toc = lines.find((l) => new RegExp(`^\\s*${n}\\.[^0-9]`).test(l))
  if (!toc) return console.log(`s ${n}: no TOC line`)
  const heading = toc.replace(/^\s*\d+\./, '').replace(/\d+\s*$/, '').trim()
  const esc = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`^\\s*${n}\\s*\\.\\s*${esc}\\s*$`, 'gm')
  let m, last = null
  while ((m = re.exec(text))) last = m
  if (!last) return console.log(`s ${n}: heading "${heading}" not found as own line`)
  const after = last.index + last[0].length
  const rest = text.slice(after)
  const nextRel = rest.search(/^\s*\d+[A-Z]*\s*\.\s*\S/m)
  const seg = text.slice(last.index).slice(0, last[0].length + (nextRel === -1 ? rest.length : nextRel))
  fs.writeFileSync(`./scripts/.cache/alt_law_a9284_${n}.txt`, seg.trim() + '\n')
  console.log(`alt_law_a9284_${n}.txt ${seg.trim().length} chars :: ${last[0].trim()}`)
}

for (const n of ['3', '21', '40', '55', '109', '111']) body(n)

const sch3 = fs.readFileSync('./scripts/.cache/_alt_a9284_sch3.txt', 'utf8')
const i8 = sch3.indexOf('(8)If the maker')
const end = sch3.search(/\(\d\)\s*Examination of witness|Examination of witness/)
const seg = i8 === -1 ? '' : sch3.slice(i8, end > i8 ? end : i8 + 900)
fs.writeFileSync('./scripts/.cache/alt_law_a9284_3cl48.txt', seg.trim() + '\n')
console.log(`alt_law_a9284_3cl48.txt ${seg.trim().length} chars`)
