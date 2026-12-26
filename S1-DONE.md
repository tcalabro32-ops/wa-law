# S1 — done

Saved research trails, notes, posts, events, queries and Watch baselines now live in the site database instead of browser-only storage, so they survive a cleared browser and follow the user between devices.

## Why not Supabase

The repo already had Netlify DB provisioned, linked and in use for the Ask rate limiter, with `@netlify/database` installed and migrations scaffolded. Using it needed no new account, no project URL and no anon key, and the function keeps the database off the public internet.

## What was built

- Migration `20261226160123_saved-trail-notes` creates `trail_cases`, `trail_comm`, `trail_events`, `trail_queries` and `watch`. Schema mirrored in `db/schema.ts`.
- `netlify/functions/store.js` handles `load`, `add`, `watch` and `wipe`, with an origin gate, per-field length caps, a title requirement and server-side integer parsing for the query goal.
- The page loads saved work at boot, keeps a localStorage copy for offline use, and queues every add for retry. Rows take their server id on success, so a reload does not duplicate them.
- Delete everything now wipes the server rows and the local copy. Watch baselines save to the server.
- Privacy and settings text now say the work is stored on the site.

## Shape

One shared workspace behind the site SSO. No per-user accounts yet, so the page warns not to post anything confidential. When accounts arrive, add a `user_id` owner column and set the shared rows to that owner.

## Checks

- `storetest.mjs`: load, add of every table, integer goal, watch upsert, blank/unknown rejection, length caps, wipe. All pass.
- `clienttest.mjs`: server rows load and render, form adds reach the server, ids attach, watch reaches the server, offline copy renders and a dead fetch does not break the page. All pass.
- smoke now checks the wiring, the local copy, the settings wording and the table coverage. 141 checks pass.

## Deploy note

Nothing pushed. On the next deploy Netlify applies the migration immediately before publish. Production storage stays browser-only until then.
