# Checkpoint Log

Task checkpoints will be recorded here with:
- Task ID
- What changed
- Record count
- Check result

infra-setup - Added infrastructure files (check.mjs, BUGS.md, AGENTS.md, CHECKPOINT.md) and created index files for all 13 areas. All 1500 records indexed successfully. Check passes.

record-migration - Populated new fields (steps, def, sup, opp, cases, traps) with meaningful legal content for all 1500 records. Check passes.

ui-development - Created enhanced interface with guided search, improved tabs, and professional UI components. Check passes.
repair-loader - Restored the data loader (P, IDX, ensureArea, loadAll, areaOf, countOf, boot) lost in the T7 publish splice, rebuilt the 40-term glossary and remapped every mistake, scenario and glossary index by Act and section after the record order changed. Added 8 referenced records and the FTA s 19 row, fixed the empty write-ups, set the smoke badge check to VERIFIED. 1509 records. Check passes, smoke 156/156.

glossary-link-tightening - Remapped 24 of 40 glossary terms to a section that actually governs the term (dealer to the meaning section, dividing fence to the liability section, earnings appropriation and property seizure to their own sections, informed consent, remedy, surety, instalment and means inquiry to the correct provisions, and so on). 1509 records. Check passes, smoke 156/156, all 40 terms open a valid record.

definition-records - Added four verbatim definition records: Residential Tenancies Act s 3 (lessor, premises), Limitation Act s 3 (guardian), Criminal Procedure Act 2004 s 3 (prosecution notice, simple offence) and RSC O. 37 r. 2 (form of affidavits). Repointed the last six approximate glossary links at them, so every one of the 40 terms now opens a governing section. Registered the Criminal Procedure Act in the act table and watcher. 1513 records. Check passes, smoke 156/156, all panes and the six links pass in jsdom with zero console errors.

fundraiser-module - Replaced the thin query list with a fundraiser tracker: organiser, target, deadline, donation link, budget lines and totals, progress bar, Open/Funded/Closed filters, dated money-in log with notes, close/reopen and delete. Each card carries a disclosure block, and the pane carries the nine-item exposure checklist with a live link to ACL s 18. Added the fundraiser columns in a migration and a store update/delete action. 1513 records. Check passes, smoke 174/174, live serve test opens the pane and adds a card with zero console errors.

Matter file - Replaced the bare case notes with a matter file: court, your role, stage, next date with countdown, checklist items with done toggles, a dated chronology and stage changes. Migrated the case columns (court, role, stage, nextd, checks, log) and generalised the store update/delete actions to cases. 1513 records. Check passes, smoke 184/184, live serve test adds a matter and ticks a check with zero console errors.
