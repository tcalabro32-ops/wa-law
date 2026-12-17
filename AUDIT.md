# C8 audit — 18 Dec 2026

Scope: all 183 cards, 25 Act entries, every COMP link.

## Structural checks (all clean)
- Missing compilation date: none.
- Missing currency date: none.
- Malformed official link: none.
- Cards with no trap: none.
- Trap that only repeats the quote: none.
- Duplicate trap text: none.
- Duplicate card (same Act and section): none.
- Every card's Act key resolves to a COMP entry.

## Live link and currency check
All 25 official links returned 200 and every version is marked Current.
Two had moved since the cards were written, both fixed:
- Road Traffic Act 1974: 14-t0-00 / 10 Jan 2025 -> 14-u0-00 / 28 Oct 2026 (COMP and footer).
- Road Traffic Code 2000: 00-a0-00 / 1 Jan 2021 -> 05-aa0-00 / 14 May 2026 (COMP).

## Stale text found and fixed
- Tenancy s 26B: the card carried an old quote, and the "burden shifts to the landlord" trap no longer exists in the current text (No. 11 of 2024 rewrite). Card requoted to the current s 26B(2)-(4) and the trap replaced with the actual trigger and hearing test.
- Re-checked unchanged and confirmed still accurate: tenancy s 30 (60 days, 12 months), Civil Liability s 5PB healthcare standard.

## Listed but unused (harmless)
- `cla`, `pla`, `tla` have COMP entries but no cards yet. They render in the Acts pane. `cla` and `pla` were verified for the health and land quotes but ended up not needed.

## Not fixed / worth knowing
- `code` uses the abbreviated key "The Criminal Code", because the register entry is the Criminal Code Act Compilation Act 1913. The card in C2 only cites s 176.
- The published Criminal Code HTML requests `homePageURL` s 567-579 in its table of contents but the body jumps from 563B to 720. Section 176 and the cited numbers render fine.
- Danger of decay: 11 of 25 Acts were current as at 18 Dec 2026, but anything with a 2026 currency date is being amended often (Road Traffic Act four times this year). The Watch pane baseline should be reset after every editing session.
