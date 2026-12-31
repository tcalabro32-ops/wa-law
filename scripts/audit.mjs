#!/usr/bin/env node
import fs from 'fs';
const fsC = await import('fs')
const SKIP = new Set((() => { try { return JSON.parse(fsC.readFileSync('./skipped.json', 'utf8')).map(x => x.s) } catch { return [] } })())
const CODE = 'law_a196'
const cacheOf = (r) => {
  const k = String(r.s).replace(/^s\s*/, '').replace(/[^0-9A-Za-z]/g, '')
  const actKey = (String(r.src || '').match(/law_[a-z0-9]+/i) || [])[0]
  const prefix = !actKey || actKey.toLowerCase() === CODE ? 'sec_' : 'alt_' + actKey + '_'
  const f = './scripts/.cache/' + prefix + k + '.txt'
  try { return fsC.readFileSync(f, 'utf8').toLowerCase() } catch { return null }
}
const prov = x => {
  const c = cacheOf(x)
  if (c === null) return 'nocache'
  const w = String(x.el).toLowerCase().match(/[a-z]{5,}/g) || []
  if (!w.length) return 'short'
  const pct = Math.floor(100 * w.filter(t => c.includes(t)).length / w.length)
  return pct < 50 ? pct + '%' : null
}

const data = JSON.parse(fs.readFileSync('./public/data/criminal.json', 'utf8'));
const criminal = data.filter((r) => r.a === 'criminal');

const PLACEHOLDER = /content for section|could not find|lorem ipsum|in a production environment|placeholder|the facts set out in the section are proved/i;
const VERB = /\b(?:(?!accused\b)[a-z]{3,}(?:s|ed)|did|does|do|has|have|had|is|are|was|were|been|knew|knows|took|takes|made|makes|gave|gives|got|went|sold|sells|kept|held|led|met|paid|ran|said|saw|sent|set|shut|spent|stood|stole|struck|taught|told|thought|understood|won|wrote|fought|caught|drew|drove|fell|flew|forgot|froze|grew|hid|lost|rode|rang|rose|sank|spoke|swam|threw|woke|bore|beat|began|bent|bit|bled|blew|broke|built|burnt|cast|chose|clung|crept|dealt|dug|fed|felt|fled|found|ground|hung|heard|hit|hurt|laid|lain|lay|lent|lit)\b/i
const stranded = x => /\bThat the accused (a|an|the|this|that|no|any|every|each)\b/i.test(String(x.el))

const counts = { start: 0, shape: 0, heading: 0, placeholder: 0, provenance: 0, nocache: 0, clause: 0, verb: 0, stranded: 0, toolong: 0 };
const fails = [];
let skipped = 0;

const norm = (s) =>
  (s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

for (const r of criminal) {
  if (SKIP.has(r.s)) { skipped++; continue }
  // Handle both string and array el values
  let el = '';
  if (Array.isArray(r.el)) {
    el = r.el.join('; ');
  } else {
    el = (r.el || '').trim();
  }
  
  const problems = [];

  if (!el.startsWith('That the accused')) { counts.start++; problems.push('start'); }

  if (el.length < 60 || (!el.includes(';') && el.split(/\s+/).length > 35)) { counts.shape++; problems.push('shape'); }

  // Additional checks for data type issues
  if (typeof r.el !== 'string') problems.push('badType');
  if (!el.trim()) problems.push('empty');

  const elBody = norm(el).replace(/^that the accused /, '');
  const head = norm(r.heading);
  if (head && elBody === head) { counts.heading++; problems.push('heading'); }

  if (PLACEHOLDER.test(el)) { counts.placeholder++; problems.push('placeholder'); }

  const clauses = el.replace(/^That the accused\s+/i, '').split(';').map((c) => c.trim()).filter(Boolean);
  if (clauses.length < 1 || clauses.length > 5 || clauses.some((c) => c.split(/\s+/).length < 3)) {
    counts.clause++;
    problems.push(`clause(${clauses.length})`);
  }

  if (!VERB.test(el)) { 
  counts.verb++; 
  problems.push('noverb');
}

  if (stranded(r)) {
    counts.stranded++;
    problems.push('stranded');
  }

  if (el.split(/\s+/).length > 110) { counts.toolong++; problems.push('toolong'); }

  const pv = prov(r)
  if (pv === 'nocache') counts.nocache++
  else if (pv) counts.provenance++
  if (pv) problems.push('provenance(' + pv + ')')

  if (problems.length) fails.push(`${r.s} | ${r.h ?? ''} | ${problems.join(', ')}`);
}

console.log('--- AUDIT ---');
for (const line of fails.slice(0, 60)) console.log(line);
if (fails.length > 60) console.log(`... and ${fails.length - 60} more`);

const total = criminal.length;
console.log('');
console.log(`records        : ${total}`);
console.log(`skipped        : ${skipped}`);
console.log(`in scope       : ${total - skipped}`);
console.log(`clean          : ${total - skipped - fails.length}`);
console.log(`bad start      : ${counts.start}`);
console.log(`bad shape      : ${counts.shape}`);
console.log(`heading only   : ${counts.heading}`);
console.log(`placeholder    : ${counts.placeholder}`);
console.log(`no provenance  : ${counts.provenance}`);
console.log(`bad clause     : ${counts.clause}`);
console.log(`no verb        : ${counts.verb}`);
console.log(`stranded       : ${counts.stranded}`);
console.log(`too long       : ${counts.toolong}`);
console.log(`no cache file  : ${counts.nocache}`);

process.exit(fails.length ? 1 : 0);