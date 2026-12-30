# Send-Back Prompt for Fixing Flagged Records

## Process Overview
Do not start new work. Fix only the records listed below and nothing else.

## Template for Fixing Records

RECORDS: <paste the list of s numbers here>

For each one, in order:
1. Read scripts/.cache/sec_<n>.txt in full.
2. Write the element string by hand following the extraction procedure in RUNBOOK.md — one clause per element, 3 to 5 clauses, 60 to 100 words, the section's own technical words kept, no penalty or amendment text.
3. Replace only that record's el. Do not touch any other field or record.

After the list: node scripts/audit.mjs, then build-inline, smoke, check. Report the clean count and the before and after audit numbers. Commit "Fix flagged elements <list>".

If any listed record has no cache file, say so and skip it rather than writing from memory.

## Example Implementation

RECORDS: s 7, s 14, s 47, s 48

For each one, in order:
1. Read scripts/.cache/sec_7.txt in full.
2. Write the element string by hand following the extraction procedure in RUNBOOK.md:
   That the accused took part in committing an offence; that the accused actually did the act or made the omission which constitutes the offence; that the accused did or omitted to do any act for the purpose of enabling or aiding another person to commit the offence; that the accused aids another person in committing the offence; that the accused counsels or procures any other person to commit the offence
3. Replace only that record's el field in public/data/criminal.json.

Repeat for each record in the list, then run:
```
node scripts/audit.mjs
npm run build-inline
npm run smoke
npm run check
```

Report the clean count and the before and after audit numbers. Commit with message "Fix flagged elements s 7, s 14, s 47, s 48".