# D23 report — 26 Dec 2026

Full parse check, phone pass and record count. Run `node d23.mjs` to repeat; run `node smoke.mjs` for the page checks (137 pass).

## Parse
- The inline script passes `node --check`.
- The page builds under jsdom with no script error.

## Phone pass (390 px)
- Default mode is SIMPLE.
- All 13 area tiles render, under the three group headings.
- The total line reads "1531 provisions across 13 areas."
- The A–Z strip has 26 keys; a key fills the search box and lands on the search pane.
- Search returns results as simple cards.
- A record opens with the plain pane only.
- No area is missing a tile.

## Desktop pass (1280 px)
- Default mode is SIDE BY SIDE.
- A record opens as two columns: official text and plain text, with one citation.
- A stored OFFICIAL choice drops the plain pane; a stored SIMPLE choice holds.

## Records per area

| Area | Records |
|---|---|
| criminal | 262 |
| traffic | 59 |
| family | 100 |
| bail | 74 |
| tenancy | 60 |
| consumer | 306 |
| work | 145 |
| debt | 155 |
| courts | 55 |
| government | 110 |
| health | 144 |
| housing | 35 |
| land | 26 |
| **total** | **1531** |

- Non-criminal records with a blank plain field: 0.
- Duplicate Act and section: 0.
- VERIFIED against the fetched register text: 1491. UNVERIFIED: 40, all older hand-written quotes listed in `verify-missing.txt`.
- Every record carries a register source, a verification state, and a compiled Act with compilation number, currency date and official link.
