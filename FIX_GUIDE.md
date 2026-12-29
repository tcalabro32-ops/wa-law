# WA Law Platform Data Fix Guide

## Current Status Summary

- **Total Records**: 276
- **Clean Records**: 10
- **Records Needing Fix**: 266

## Audit Failure Categories (Priority Order)

1. **Bad Start** (253 records): Elements don't start with "That the accused"
2. **Bad Shape** (130 records): Elements don't meet structural requirements
3. **No Provenance** (77 records): Missing source attribution
4. **Placeholder Text** (9 records): Contains placeholder content
5. **Too Long** (21 records): Exceeds length limits
6. **Bad Clause Count** (9 records): Too many clauses
7. **No Cache File** (14 records): Missing source documentation

## Fix Procedure

### 1. Preparation
- Run `node scripts/audit.mjs` to identify problematic records
- Check STATUS.md for current progress
- Select a record to fix from the audit output

### 2. Source Research
- Locate the cache file in `scripts/.cache/` matching the section number
- Example: For "s 57", look for `scripts/.cache/sec_57.txt` or `scripts/.cache/s57.txt`
- Read the entire section content carefully

### 3. Element Extraction
- Follow the exact procedure in RUNBOOK.md:
  1. Read the cache file content
  2. Identify the essential elements that constitute the offense
  3. Write element sentences manually, starting with "That the accused"
  4. Ensure each element is distinct and necessary
  5. Use semicolons to separate elements
  6. Keep clauses concise and focused

### 4. Quality Checks
- Each element must start with "That the accused"
- Use active voice with clear verbs from our approved list
- Avoid placeholder text like "in this section" or truncated content
- Include proper provenance references
- Keep total length under 280 characters
- Limit to 5 clauses maximum
- Ensure content accurately reflects the legal offense

### 5. Verification Process
- Update the record in `public/data/criminal.json`
- Run `node scripts/audit.mjs` to verify the fix
- Run `node scripts/debug-smoke.mjs` to check data integrity
- Commit changes with descriptive message
- Update STATUS.md with progress

## Approved Verb List

did, does, do, failed, fails, had, has, have, was, were, is, are, been, caused, causes, used, uses, made, makes, took, takes, knew, knows, intended, intends, acted, acts, omitted, omits, obtained, obtains, carried, carries, entered, enters, exposed, exposes, permitted, permits, allowed, allows, refused, refuses, threatened, threatens, assaulted, wounded, killed, stole, steals, damaged, damages, possessed, possesses, supplied, supplies, conspires, publishes, interferes, attempts, gives, behaved, detained

## Common Issues and Solutions

### Bad Start Issues
**Problem**: Elements don't start with "That the accused"
**Solution**: Rewrite elements to begin with "That the accused" followed by an active verb

### Bad Shape Issues
**Problem**: Elements don't meet structural requirements
**Solution**: Ensure each element expresses a distinct factual component of the offense

### No Provenance Issues
**Problem**: Missing source attribution
**Solution**: Include references to relevant sections or sources

### Placeholder Text Issues
**Problem**: Content contains incomplete or placeholder text
**Solution**: Replace with complete, accurate legal language

## Example Fixes

### Before (Problematic)
```
"el": "That the accused in the course of an examination before either House of Parliament, or before a committee of either House, or before a joint committee of both Houses, knowingly gives a false answer to any lawful and relevant question put to him"
```

### After (Fixed)
```
"el": "That the accused gives a false answer to a lawful and relevant question; that the examination is before either House of Parliament, or before a committee of either House, or before a joint committee of both Houses; that the accused does so knowingly"
```

## Quality Assurance Checklist

- [ ] All elements start with "That the accused"
- [ ] Each element contains an approved verb
- [ ] Total length under 280 characters
- [ ] Maximum 5 clauses
- [ ] No placeholder text
- [ ] Proper provenance included
- [ ] Accurate reflection of legal offense
- [ ] Audit script passes for this record
- [ ] Smoke test passes
- [ ] Changes committed with descriptive message
- [ ] STATUS.md updated

Follow this guide to systematically address the remaining 266 records requiring fixes.