import { readdir, readFile, writeFile, unlink } from "node:fs/promises";
let bad = 0;
for (const f of await readdir("public/data").catch(() => [])) {
  if (!f.endsWith(".json")) continue;
  try { JSON.parse(await readFile("public/data/" + f, "utf8")); }
  catch (e) { console.log("BAD JSON", f, e.message); bad++; }
}
const html = await readFile("public/index.html", "utf8");
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (m) {
  await writeFile("_t.js", m[1]);
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync(process.execPath, ["--check", "_t.js"]);
  if (r.status) { console.log("BAD JS", r.stderr.toString().slice(0, 400)); bad++; }
  await unlink("_t.js");
}
process.exit(bad ? 1 : 0);