# Agents and Development Guidelines

Read VERIFY-RULES.md before every task. It is binding.
Gates in check.mjs may be made stricter, never looser. Never comment out a
gate to pass.

- Run node check.mjs before every commit. If it fails, fix and re-run. Never commit a failing check.
- A DATA MISMATCH is a hard stop. Run build-inline.mjs and re-check before any commit. Never commit with a mismatch outstanding. git push after every commit and print the sha. If push fails, stop.
- Read narrowly. Find the target with grep and read only that section plus 30 lines. Never read the whole file unless told.
- Smallest possible diff. Do not reformat untouched lines.
- One task per commit. Tag an area git tag area-<name>-done when complete and the check passes.
- Never touch main. Never push.
- Commit and tag every 45 minutes regardless of position, message "ckpt <time>".
## Audit baseline (pinned)
sha 5d0177c — in scope 266 of 276, clean 230, 36 no provenance,
0 no cache file, all other gates 0. Raise clean, lower no provenance, never the reverse.
Both counters are live in audit.mjs; a zero on either line now means genuinely zero.
Target is 266 clean (276 records, 10 skipped as repealed and unsourceable).
Non-Code records resolve to alt_<law_token>_<n>.txt, not sec_<n>.txt — never skip a
record just because the Code has no such section; add its Act's alt cache instead.

## Anti-loop rules
- Read DECISIONS.md at session start. Do not reopen a decision recorded there.
- Never read a data file in full over 400 lines. grep -n for the section,
  read 25 lines either side.
- Never re-read a file already read this session unless edited since.
- After editing a record, run node check.mjs immediately. Fix, then move on.
- Two attempts at a failing gate, then mark BLOCKED and move on.
- Ten minutes on one section, then BLOCKED and move on.
- Never touch a line marked [done] unless the gate fails on it.
- One area per session. When the area is complete, run the gates over the
  whole file, then print SESSION-END and stop.
- Do not regenerate a whole data file from a script. Edit records individually.