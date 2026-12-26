# Setup

Local prerequisites and the traps on this machine. Read before the first run.

## Node: use 22, not the system 26

The Netlify CLI's `login` crashes on Node 26 (`TypeError: Cannot set property name of which has only a getter`) because it polls a login ticket the runtime mishandles. A portable Node 22 lives at `C:\Users\calab\.local\node22`; put it first on `PATH` for any `netlify` command:

```powershell
$env:PATH="C:\Users\calab\.local\node22;" + $env:PATH
node "$env:APPDATA\npm\node_modules\netlify-cli\bin\run.js" <command>
```

`npm install -g netlify-cli` already happened. Builds are pinned to Node 22 in `netlify.toml`, so CI is unaffected by the host default.

## Environment

`.env` (git-ignored, never commit) holds:

```
VENICE_KEY=...
ALLOWED_ORIGINS=https://wa-law.netlify.app
```

Find the live value with `netlify env:list` rather than trusting a copy; rotate on Venice and reset it on Netlify if it ever leaks.

## Run

```powershell
npm run dev
```

`netlify dev` serves the function on `http://localhost:8888` and reads `.env`. The page is the smoke test at `/`; the function is `/.netlify/functions/ask`.

## Check

```powershell
npm run smoke
```

Loads `public/index.html` in jsdom, exercises the panes, tiles and search, and fails on any script error. It is not a browser, so it proves the wiring and nothing about looks. Run it before every commit that touches the page.

Migrations are **not** applied automatically locally, and each `netlify dev` opens a fresh local database port. Run `netlify database migrations apply` before testing anything that touches saved work or the rate limiter. On deploy, Netlify applies migrations automatically just before publish.

## Saved work

Notes, posts, events, queries and Watch baselines live in the Netlify database, one shared workspace behind the SSO gate. The browser keeps a localStorage copy for offline use; every add is queued and retried until the server takes it. `.netlify/functions/store.js` is the only writer.

Tables: `trail_cases`, `trail_comm`, `trail_events`, `trail_queries`, `watch`. Add a migration for any change; do not edit a table by hand.

`node storetest.mjs` and `node clienttest.mjs` exercise the function and the page wiring against a running `netlify dev` on port 8891.

## Deploy

**Pushes do not deploy.** The rule is to deploy only on request, so builds are stopped on the site (`build_settings.stop_builds`). Pushing to `main` is safe.

To publish, when asked:

```powershell
netlify deploy --prod
```

For a draft that leaves production alone, drop `--prod`.

Re-enabling auto-deploy on push is the reverse switch: set `stop_builds` to `false` on the site, or toggle "Stop builds" in Site configuration → Build & deploy.

## Backups

See `backups/README.md`. Copy `public/index.html` to the next number, tag the commit `backup-1.x`.

## Network

The Wi-Fi resolver drops out occasionally and every host fails with `ENOTFOUND`. `ipconfig /flushdns` clears it; it has hit deploys twice.
