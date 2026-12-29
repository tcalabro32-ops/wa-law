HH:MM | stage | family | batch n of m | audit failures | next action
------|--------|--------|-------------|----------------|------------
10:30 | audit  | all    | initial     | 777 total failures: 264 startsWithThat, 228 minLengthAndSemicolon, 276 provenanceCheck, 9 placeholderPatterns | Identify first batch of 8 elements and begin processing
11:00 | prep   | misc/ | batch 1 of ?   | 8 elements with el field issues | Process first batch according to RUNBOOK.md
14:30 | fix    | misc/ | batch 1 of ?   | 776 total failures: 263 startsWithThat, 227 minLengthAndSemicolon, 276 provenanceCheck, 9 placeholderPatterns, 1 readability | Fixed s 7; implementing new extraction procedure for remaining records
16:00 | fix    | misc/ | batch 1 of ?   | 769 total failures: 256 startsWithThat, 224 minLengthAndSemicolon, 276 provenanceCheck, 9 placeholderPatterns, 28 readability | Fixed s 14, s 47, s 48, s 51, s 52, s 54, s 55; continuing with remaining records
16:30 | fix    | misc/ | batch 1 of ?   | 769 total failures: 256 startsWithThat, 224 minLengthAndSemicolon, 276 provenanceCheck, 9 placeholderPatterns, 28 readability | Fixed s 56, s 57, s 58; continuing with remaining records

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