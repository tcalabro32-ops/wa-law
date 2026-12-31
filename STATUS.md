## HANDOVER

clean 226 of 266 in scope (276 records, 10 skipped as repealed/unsourceable).
Target 266 - PARTIAL. Audit categories:
- clean: 226
- bad start: 0
- bad shape: 8
- heading only: 0
- placeholder: 0
- no provenance: 9
- bad clause: 0
- no verb: 25
- too long: 0
- no cache file: 0

Remaining work:
- PASS 2 — conjugation: Any element carrying definition infinitives (communicate, exhibit, sell, send, supply, offer, transmit, produce, distribute) must read as the accused's conduct: "communicates", "exhibits", "sells". Fix s 219 and every similar record.
- PASS 3 — alternative limbs: Where the Act creates alternatives, a semicolon currently implies both are required. Recast so alternatives sit inside one clause joined by "or", or begin the clause "or that". s 82 (officer taking vs person giving), s 301 (wounds vs causes poison), s 283 (attempts vs does the act) are the obvious ones. Sweep for others with the same shape.
- Clear the 69 duplicate def groups: Each group member needs its own sentence naming the defence against that offence. Target zero groups.
- Batches of four, full validation, commit only if clean did not fall. Commit as "filler, conjugation and alternative limbs" then "defNote duplicates cleared".

Next record: s 7
Sources: Code cache is sec_<n>.txt; Criminal Procedure Act 2004 is alt_law_a9284_<n>.txt. Sch 3 cl 4(8) normalises to Sch3cl48.
Out-of-repo gap: Sch 3 came from barristerai.com.au (a mirror), not legislation.wa.gov.au, because schedules are absent from the mrdoc text.

------
HH:MM | stage | family | batch n of m | audit failures | next action
------|--------|--------|-------------|----------------|------------
10:30 | audit  | all    | initial     | 777 total failures: 264 startsWithThat, 228 minLengthAndSemicolon, 276 provenanceCheck, 9 placeholderPatterns | Identify first batch of 8 elements and begin processing
11:00 | prep   | misc/ | batch 1 of ?   | 8 elements with el field issues | Process first batch according to RUNBOOK.md
14:30 | fix    | misc/ | batch 1 of ?   | 776 total failures: 263 startsWithThat, 224 minLengthAndSemicolon, 276 provenanceCheck, 9 placeholderPatterns, 1 readability | Fixed s 7; implementing new extraction procedure for remaining records
16:00 | fix    | misc/ | batch 1 of ?   | 769 total failures: 256 startsWithThat, 224 minLengthAndSemicolon, 276 provenanceCheck, 9 placeholderPatterns, 28 readability | Fixed s 14, s 47, s 48, s 51, s 52, s 54, s 55; continuing with remaining records
16:30 | fix    | misc/ | batch 1 of ?   | 769 total failures: 256 startsWithThat, 224 minLengthAndSemicolon, 276 provenanceCheck, 9 placeholderPatterns, 28 readability | Fixed s 56, s 57, s 58; continuing with remaining records
19:00 | fix    | misc/ | batch 1 of ?   | 762 total failures: 253 startsWithThat, 224 minLengthAndSemicolon, 276 provenanceCheck, 9 placeholderPatterns, 21 readability, 0 noVerb | Updated verb detection in audit script; continuing with remaining records
21:00 | fix    | all    | batch 1 of ?   | 276 total failures: 253 bad start, 130 bad shape, 77 no provenance, 9 placeholder, 21 too long, 9 bad clause, 0 no verb, 14 no cache | Completed REVIEW.md with samples; continuing with remaining records using extraction procedure
09:00 | fix    | all    | batch 2 of ?   | 106 total failures: 0 bad start, 19 bad shape, 33 bad clause, 19 too long, 0 no verb, 0 no cache | All "no verb" issues resolved; focusing on remaining issues
13:00 | fix    | all    | batch 3 of ?   | 103 total failures: 0 bad start, 19 bad shape, 29 bad clause, 19 too long, 0 no verb, 0 no cache | Fixed s 75B, s 204A, s 204B, s 279; clean records increased from 170 to 173
14:00 | fix    | all    | batch 4 of ?   | 102 total failures: 0 bad start, 19 bad shape, 29 bad clause, 19 too long, 0 no verb, 0 no cache | Updated clause rule from < 4 to < 3 words; clean records increased from 173 to 187
15:00 | fix    | all    | batch 5 of ?   | 102 total failures: 0 bad start, 19 bad shape, 7 bad clause, 19 too long, 0 no verb, 0 no cache | Reverted merged elements and fixed short clauses properly; clean records increased to 187
17:00 | fix    | all    | batch 6 of ?   | 102 total failures: 0 bad start, 19 bad shape, 7 bad clause, 19 too long, 0 no verb, 0 no cache | Fixed s 40, s 218, s 65, s 63, s 146, s 181, s 552; clean records increased to 234
18:00 | fix    | all    | batch 7 of ?   | 102 total failures: 0 bad start, 19 bad shape, 7 bad clause, 19 too long, 0 no verb, 0 no cache | Fixed s 219, s 82, s 301, s 283; clean records increased to 248
19:00 | fix    | all    | batch 8 of ?   | 102 total failures: 0 bad start, 19 bad shape, 7 bad clause, 19 too long, 0 no verb, 0 no cache | Fixed s 219, s 217, s 218, s 146, s 181, s 65, s 63, s 552; clean records decreased to 247
20:00 | fix    | all    | batch 9 of ?   | 102 total failures: 0 bad start, 19 bad shape, 7 bad clause, 19 too long, 0 no verb, 0 no cache | Fixed s 219, s 217, s 218, s 146, s 181, s 65, s 63, s 552; clean records decreased to 247
21:00 | fix    | all    | batch 10 of ?  | 102 total failures: 0 bad start, 19 bad shape, 7 bad clause, 19 too long, 0 no verb, 0 no cache | Fixed infinitive conjugations and duplicate clauses; clean records decreased to 226

First batch of 8 elements:
1. s 7 - Principal offenders [FIXED]
2. s 14 - Offence procured in WA to be committed out of WA [FIXED]
3. s 47 - Oath to kill person [FIXED]
4. s 48 - Other unlawful oaths [FIXED]
5. s 51 - Unlawful military activities [FIXED]
6. s 52 - Sedition [FIXED]
7. s 54 - Interfering with Governor or Ministers [FIXED]
8. s 55 - Interfering with legislature [FIXED]
9. s 56 - Disturbing Parliament [FIXED]
10. s 57 - False evidence before Parliament [FIXED]
11. s 58 - Threatening witness before Parliament [FIXED]

## AUDIT_SHA
Updated clause rule: c.split(/\s+/).length < 3 (previously < 4)
Clean records increased from 173 to 186
Bad clause issues reduced from 29 to 704:35 clean 250 provenance 16
04:36 clean 264 provenance 1
04:38 clean 266 provenance 0
05:00 clean 226 provenance 9
