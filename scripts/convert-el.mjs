#!/usr/bin/env node
// Deterministic re-shape of array el fields. Invents no legal content. v3
import fs from 'fs'
const P = './public/data/criminal.json'
const APPLY = process.argv.includes('--apply')
const data = JSON.parse(fs.readFileSync(P, 'utf8'))

const normOpen = s => s
  .replace(/^That you were the person who,?\s*/i, 'That the accused ')
  .replace(/^That you are the person who,?\s*/i, 'That the accused ')
  .replace(/^That you,?\s*/i, 'That the accused ')
  .replace(/^That the person who,?\s*/i, 'That the accused ')
  .replace(/^That he or she,?\s*/i, 'That the accused ')

const MARK = [
  [/,\s*(without lawful authority or excuse),?\s*/i, 'without lawful authority or excuse'],
  [/,\s*(without lawful excuse),?\s*/i, 'without lawful excuse'],
  [/,\s*(intentionally or recklessly),?\s*/i, 'intentionally or recklessly'],
  [/,\s*(knowingly),?\s*/i, 'knowingly'],
  [/,\s*(with intent to)/i, 'with intent to'],
]

const strip = p => {
  let x = p
  for (let i = 0; i < 4; i++) {
    x = x
      .replace(/^(or|and)\s+/i, '')
      .replace(/^\(?\d+[a-z]?\)\s*/i, '')
      .replace(/^\([a-z]\)\s*/i, '')
      .replace(/^that\s+/i, '')
      .trim()
  }
  return x
}

const flags = {}
const addFlag = (s, why) => { (flags[why] ||= []).push(s) }
let converted = 0
const samples = []

for (const rec of data) {
  if (!Array.isArray(rec.el)) continue
  let t = rec.el.join(' ||| ').replace(/\s+/g, ' ').trim().replace(/\.$/, '')
  if (/facts set out in the section are proved/i.test(t)) { addFlag(rec.s, 'placeholder'); continue }
  t = t.replace(/\.\s+(?=[A-Z(])/g, ' ||| ')
  t = normOpen(t)
  if (!/^That the accused /.test(t)) t = 'That the accused ' + t
  let body = t.slice('That the accused '.length)
  for (const [re, label] of MARK) body = body.replace(re, ` ||| ${label}`)
  body = body.replace(/\s*;\s*(or\s+|and\s+)?/gi, ' ||| ')
  const parts = body.split('|||').map(strip).filter(Boolean)
  if (!parts.length) { addFlag(rec.s, 'empty'); continue }
  const clauses = parts.map((p, i) => {
    const p2 = p.charAt(0).toLowerCase() + p.slice(1)
    if (i === 0) return 'That the accused ' + p2
    if (/^(without lawful|intentionally or recklessly|knowingly|with intent to)/.test(p2)) return 'that the accused does so ' + p2
    return 'that ' + p2
  })
  let out = clauses.join('; ')
  out = out
    .replace(/^That the accused (?=(without|intentionally|recklessly|knowingly|corruptly|in the performance)\b)/, 'That the accused, ')
    .replace(/\(\d+[a-z]?\)|\([a-z]\)/g, ' ')
    .replace(/;\s*that\s*;/g, '; that')
    .replace(/\bthat that\b/gi, 'that')
    .replace(/,?\s*;+/g, ';')
    .replace(/\s+/g, ' ')
    .replace(/;\s*$/, '')
    .trim()
  if (out.length < 60) addFlag(rec.s, 'short')
  if (out.length > 280) addFlag(rec.s, 'long')
  if (clauses.length > 5) addFlag(rec.s, 'clauses')
  if (samples.length < 6) samples.push({ s: rec.s, before: rec.el.join(' '), after: out })
  rec.el = out
  converted++
}

const summary = { converted, flagged: Object.fromEntries(Object.entries(flags).map(([k, v]) => [k, v.length])), samples, lists: flags }
fs.writeFileSync('./converter-report.json', JSON.stringify(summary, null, 2))
console.log('converted', converted)
for (const [k, v] of Object.entries(flags)) console.log(k, v.length)
for (const x of samples) { console.log('---', x.s); console.log('BEFORE', x.before); console.log('AFTER ', x.after) }
if (APPLY) { fs.writeFileSync(P, JSON.stringify(data, null, 2)); console.log('WRITTEN') } else console.log('DRY RUN')