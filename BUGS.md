# Bugs and Issues

- [ ] area | record | problem
- [ ] data | index.html:2072 | GLOSS "family violence restraining order" (i:338) is marked `ver:"ACT"` while all 39 other terms are `VERIFIED`; the other terms cite a record the same way | grep counts 1 vs 39
- [ ] data | index.html (RAW, 1513 records) | `pen` uses four conflicting schemes: "No penalty;" 871, "to imprisonment" 165, "Penalty for" 128, "Civil penalty;" 71, "Imprisonment for" 38 | glob them with node, no two schemes read alike
- [ ] data | index.html:1897 | housing rta1987 s 71G plain text says "The Department" where the Act says "lessor"; confirm the section wording before rewording | `pl` value at that line
- [ ] frontend | index.html:148 | `.tile:hover,.tile:focus-visible` sets `outline:0` and signals focus only by a border-colour shift; buttons, inputs and tabs have no `:focus-visible` rule at all | CSS block at 148
- [ ] frontend | index.html:1560-2600 (35 writes) | record data is written with `innerHTML` unescaped; any `&` or `<` in `q` renders as markup | first writes at 2016, 2212, 2224
- [ ] frontend | index.html:400, 2595 | legislation base URL is spelled out at the source-link builder and again in WATCH, so a URL-shape change needs two edits and a bad feed fails silently | both lines hardcode `legislation.wa.gov.au`
- [ ] frontend | index.html (no occurrence) | no `@media print` block, so printing a pane gives the dark theme with nav and buttons | grep for `@media print` returns nothing
- [ ] data | index.html (RAW) | 1450 of 1513 records carry an empty `aka`, so alias and synonym search has almost nothing to hit | node count over RAW
- [ ] frontend | index.html:138 | the only layout breakpoint is a 760px pixel query, so browser base-font changes do not move it | CSS media rule

Verified and NOT a bug, do not re-file: SCENARIOS links all resolve (1055 is debt s 24), MISTAKES i:1494 correctly targets land s 11, ORDER covers all 13 areas, zero empty `pen`, COMP titles and date formats are uniform, `openRecord` and `boot` are already guarded, `tr` does not duplicate `pl`, and mute-on-card contrast is 5.31:1 (AA passes).
