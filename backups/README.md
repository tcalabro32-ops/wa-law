# Backups

Snapshot of `public/index.html`, same bytes, one file per saved version.

Naming is numeric and chronological so it sorts and pages cleanly:

- `backup1.html` is the oldest kept version.
- Each later one adds a decimal: `backup1.1.html`, `backup1.2.html`, and so on.
- The newest file is always the highest number. Copy it forward, never overwrite.

The `backup1.x.js` files are earlier single-file builds from before the markup was settled; keep them as-is.

Every save gets a matching git tag `backup-1.x` on the commit that added it, so the online copy is the git history itself. To see them:

```
git tag --list 'backup-*'
git show backup-1.4:public/index.html
```

Restoring: copy the file you want back over `public/index.html`, then redeploy.
