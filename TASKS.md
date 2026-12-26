D1 Replace the Start pane with the directory home page described in the prompt. Wire tile counts. Commit D1.

D2 Add the three-mode segmented control and the side-by-side renderer. Keep the old single-column card as the SIMPLE mode body. Commit D2.

D3 Extend the record shape and migrate all existing records. Update renderer, search and Ask context. Commit D3.

D4 Add the Glossary pane, Common mistakes pane, Common scenarios pane and Directory pane, all empty but styled and routed. Commit D4.

D5 Populate Glossary with 40 terms drawn from existing records. Verify each against the register. Commit D5.

D6 Populate Common mistakes with 15 entries. Commit D6.

D7 Populate Common scenarios with 10 entries, each linking to records. Commit D7.

D8 Criminal: list every verifiable offence in the Criminal Code and Criminal Procedure Act, official text only. Commit D8.

D9 Criminal: write pl, el, pen, wear, aka for every D8 record. Commit D9.

D10 Traffic: list every verifiable offence in the Road Traffic Act. Commit D10.

D11 Traffic: plain fields for D10. Commit D11.

D12 Family violence: Restraining Orders Act offences and orders. Commit D12.

D13 Family violence: plain fields. Commit D13.

D14 Bail: Bail Act records. Commit D14.

D15 Bail: plain fields. Commit D15.

D16 Tenancy: complete the Residential Tenancies Act set. Commit D16.

D17 Tenancy: plain fields. Commit D17.

D18 Consumer: complete the ACL set. Commit D18.

D19 Consumer: plain fields. Commit D19.

D20 Work, debt: remaining records and plain fields. Commit D20.

D21 Courts, government, health, housing, land: records and plain fields, one area per commit.

D22 Audit: every record has src, ver, compilation and currency. List gaps. Commit D22.

D23 Full parse check, mobile pass, report record counts per area. Commit D23.

BLOCKED — Supabase auth for saved research trails. Note and skip.

Block note 26 Dec 2026: the trail, note and event panes still save to `localStorage` only. Moving them to a Supabase project needs a project URL, an anon key and a decision on row-level security policies before any client code can be written. No credentials are in the repo and `.env` holds only the Venice key, so this waits on the user.

Done 27 Dec 2026: used Netlify DB, already provisioned for the rate limiter, instead of Supabase. Migration, `store.js` function and offline-retry client sync are in; `S1-DONE.md` records it. One shared workspace behind SSO; no per-user accounts yet.

