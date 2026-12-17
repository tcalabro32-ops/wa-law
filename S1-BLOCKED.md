# S1 — BLOCKED

No Supabase project URL or anon key has been supplied, so the backend work cannot start.

Status of the queue: C1–C8 committed. S1 is the only remain item.

To unblock, add to the repo (not to `index.html`):

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

Once both exist, the anon key is safe to ship only if row level security is on for every table. Draft tables needed for the current panes: `cases`, `comm`, `events`, `queries`, `key`, `watch`. The `key` field today holds the Venice API key in `localStorage` and is readable by anyone with the page, so it should move server-side first.
