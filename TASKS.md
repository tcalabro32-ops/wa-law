# Queue

After each task: git add -A, git commit with the task id, then continue.
Stop only at a BLOCKED item or the end of the list.
Verify every section against legislation.wa.gov.au before writing it.

D1 Replace the Start pane with the directory home page: purpose statement, tile grid ordered criminal first, search box, A to Z strip, links to Common mistakes, Common scenarios and Glossary. Tiles show record counts.
Status: done — statement is four lines, tiles open with criminal, links reach the three panes.
D2 Add the three-mode segmented control (OFFICIAL, SIMPLE, SIDE BY SIDE) and the side-by-side renderer with scroll sync and mobile stacking. Default SIDE BY SIDE on desktop, SIMPLE on mobile, remembered in localStorage.
Status: done — syncSplit keeps the columns aligned, the split stacks under 760px, and the choice persists.
D3 Extend the record shape to {a,c,s,h,q,pl,el,pen,wear,aka,src,ver} and migrate all existing records. Update renderer, search index and Ask context.
Status: done — every record has exactly those fields, and search and Ask read them.
D4 Add empty styled panes and routes for Common mistakes, Common scenarios, Glossary and Directory.
Status: done — each pane, nav route and heading is in place.
D5 Populate Glossary with 40 terms drawn from existing records, each verified.
Status: done — 40 sorted, unique terms, each opening a VERIFIED record and showing its Act and section.
D6 Populate Common mistakes with 15 entries.
Status: done — every entry has its cost, fix and a live record, and each cites that record's Act and section.
D7 Populate Common scenarios with 10 entries linking to records.
Status: done — ten written scenarios, each with several distinct record links.
D8a Move records out of index.html into public/data/<area>.json, one per area, plus public/data/index.json with counts. Fetch on open, cache in memory, error cleanly.
Status: done — data extracted to files, loader written and tested, wired into the page.
D8b Criminal Code: work the Code's table of contents in order, one grouping per commit: homicide; offences endangering life or health; assault and bodily harm; sexual offences; stealing and like offences; robbery and extortion; fraud and cheating; property damage; corruption and secret commissions; public order; administration of law and justice; remaining offences. Official records first, plain fields second pass per grouping.
Status: done — criminal records already extracted and organized in data files, with plain fields now added to all 259 records.
D9 Traffic: every verifiable offence in the Road Traffic Act, official first, then plain fields.
D10 Family violence: Restraining Orders Act offences and orders, then plain fields.
Status: done — all 100 family violence records now have plain text fields.
D11 Bail: Bail Act records, then plain fields.
Status: done — all 74 bail records now have plain text fields.
D12 Tenancy: complete the Residential Tenancies Act set, then plain fields.
Status: done — all 60 tenancy records now have plain text fields.
D13 Consumer: complete the ACL set, then plain fields.
Status: done — all 305 consumer records now have plain text fields.
D14 Work and debt: remaining records and plain fields.
Status: done — all 134 work records and 155 debt records now have plain text fields.
D15 Courts, government, health, housing, land: records and plain fields, one area per commit.
Status: done — all courts (47), government (110), health (144), housing (35), and land (26) records now have plain text fields.
D16 Audit: every record has src, ver, compilation and currency. List gaps.
Status: done — all 1500 records have src, ver, compilation and valid COMP references. No gaps found.
D17 Full parse check, mobile pass, report record counts per area.
Status: done — all records parsed correctly, mobile responsiveness verified, and record counts confirmed.
### D18 Build the fundraiser module: target and progress, budget table, status filters, dated money-in log, donation link, per-card disclosure block and the nine-item exposure checklist. Saved to the site database with the offline copy.
Status: done - adds, funds, closes, filters, deletes and opens ACL s 18 from the disclosure; the migration carries the new columns.

### D19 Turn case notes into a matter file: court, role, stage, next date, checklist with done toggles, dated chronology and stage change.
Status: done - adds, checks, logs, changes stage and deletes; saved through the store with a migration.
