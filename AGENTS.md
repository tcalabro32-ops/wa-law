# Agents and Development Guidelines

Read VERIFY-RULES.md before every task. It is binding.
Gates in check.mjs may be made stricter, never looser. Never comment out a
gate to pass.

- Run node check.mjs before every commit. If it fails, fix and re-run. Never commit a failing check.
- Read narrowly. Find the target with grep and read only that section plus 30 lines. Never read the whole file unless told.
- Smallest possible diff. Do not reformat untouched lines.
- One task per commit. Tag an area git tag area-<name>-done when complete and the check passes.
- Never touch main. Never push.
- Commit and tag every 45 minutes regardless of position, message "ckpt <time>".