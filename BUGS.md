# Bugs and Issues

- [ ] frontend | CSS | No @media print block exists, which could result in poor printability of the legal information when users try to print sections for their records
- [ ] frontend | CSS | The .tile:focus-visible style has outline:0 which removes the visible focus indicator, violating accessibility standards for keyboard navigation
- [ ] frontend | JavaScript | There are 35 instances of innerHTML writes throughout the code that are unsanitized, posing potential XSS security risks
- [ ] data | index.html | There are 1450 records with empty "aka" arrays that could potentially be populated with official terminology to improve discoverability
- [ ] frontend | JavaScript | Hardcoded legislation URLs like "https://www.legislation.wa.gov.au/legislation/statutes.nsf/" are used throughout the code instead of being parameterized, making the site fragile to URL structure changes
- [ ] frontend | CSS | The 760px breakpoint in the media query uses a hardcoded pixel value rather than a more flexible relative unit like em or rem, which could affect accessibility for users who adjust their browser's base font size
- [ ] data | index.html | The GLOSS entry for "family violence restraining order" has ver:"ACT" while it should be "VERIFIED" like other terms since it's clearly defined in the Acts
- [ ] data | index.html | Penalty string patterns are inconsistent throughout the data - some use "No penalty" while others use "No penalt" (truncated), making the data less uniform
- [ ] data | index.html | In tenancy s 71G, the plain language explanation says "Review first, then 60 days. The Department cannot jump straight to terminating." but the official text refers to "lessor" not "Department", creating a potential confusion