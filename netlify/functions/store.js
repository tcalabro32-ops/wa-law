// Netlify function: the saved trail, notes, posts, events, queries and Watch
// baselines. One shared workspace behind the site's SSO gate.
// Requires the Netlify database (NETLIFY_DATABASE_URL is injected by Netlify).

import { getDatabase } from "@netlify/database";

const db = getDatabase();

const LOCAL = ["localhost", "127.0.0.1"];

const fail = (status, error) =>
  Response.json({ error }, { status });

const originAllowed = (req) => {
  const allow = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (allow.length === 0) return true;

  const origin = req.headers.get("origin");
  if (origin) return allow.includes(origin) || LOCAL.some((h) => origin.includes(h));

  const referer = req.headers.get("referer") || "";
  if (!referer) return true;
  return allow.some((o) => referer.startsWith(o)) || LOCAL.some((h) => referer.includes(h));
};

const cut = (v, max) => String(v ?? "").slice(0, max);

const TABLES = {
  cases: ["t", "r", "n", "court", "role", "stage", "nextd", "checks", "log"],
  comm: ["t", "n"],
  events: ["t", "w", "w2", "c"],
  queries: ["t", "w", "g", "org", "raised", "due", "state", "budget", "updates", "link"],
};

const MAX = {
  t: 300,
  r: 200,
  n: 4000,
  w: 200,
  w2: 40,
  c: 2000,
  g: 100000000,
  org: 200,
  raised: 100000000,
  due: 20,
  state: 20,
  budget: 20000,
  updates: 20000,
  link: 500,
  court: 200,
  role: 60,
  stage: 20,
  nextd: 20,
  checks: 20000,
  log: 20000,
};

const STAGES = ["prep", "lodged", "mention", "directions", "hearing", "reserved", "decided"];

const load = async () => {
  const [cases, comm, events, queries, watch] = await Promise.all([
    db.sql`SELECT id, t, r, n, court, role, stage, nextd, checks, log, created_at FROM trail_cases ORDER BY id`,
    db.sql`SELECT id, t, n, created_at FROM trail_comm ORDER BY id`,
    db.sql`SELECT id, t, w, w2, c, created_at FROM trail_events ORDER BY id`,
    db.sql`SELECT id, t, w, g, org, raised, due, state, budget, updates, link, created_at FROM trail_queries ORDER BY id`,
    db.sql`SELECT act, seen_at FROM watch ORDER BY act`,
  ]);
  const seen = {};
  for (const r of watch) seen[r.act] = r.seen_at;
  return { cases, comm, events, queries, watch: seen };
};

const add = async (table, raw) => {
  const row = {};
  for (const col of TABLES[table]) row[col] = cut(raw?.[col], MAX[col]);

  let out;
  if (table === "cases") {
    const stage = STAGES.includes(row.stage) ? row.stage : "prep";
    [out] = await db.sql`INSERT INTO trail_cases (t, r, n, court, role, stage, nextd, checks, log)
      VALUES (${row.t}, ${row.r}, ${row.n}, ${row.court}, ${row.role}, ${stage}, ${row.nextd}, ${row.checks}, ${row.log}) RETURNING id`;
  } else if (table === "comm") {
    [out] = await db.sql`INSERT INTO trail_comm (t, n) VALUES (${row.t}, ${row.n}) RETURNING id`;
  } else if (table === "events") {
    [out] = await db.sql`INSERT INTO trail_events (t, w, w2, c) VALUES (${row.t}, ${row.w}, ${row.w2}, ${row.c}) RETURNING id`;
  } else {
    const g = Math.min(Math.max(parseInt(row.g, 10) || 0, 0), MAX.g);
    const raised = Math.min(Math.max(parseInt(row.raised, 10) || 0, 0), MAX.raised);
    const state = ["open", "funded", "closed"].includes(row.state) ? row.state : "open";
    [out] = await db.sql`INSERT INTO trail_queries (t, w, g, org, raised, due, state, budget, updates, link)
      VALUES (${row.t}, ${row.w}, ${g}, ${row.org}, ${raised}, ${row.due}, ${state}, ${row.budget}, ${row.updates}, ${row.link}) RETURNING id`;
  }
  return out.id;
};

const updateCase = async (id, patch) => {
  const stage = STAGES.includes(patch?.stage) ? patch.stage : "prep";
  const [out] = await db.sql`
    UPDATE trail_cases
    SET stage = ${stage}, nextd = ${cut(patch?.nextd, MAX.nextd)},
        checks = ${cut(patch?.checks, MAX.checks)}, log = ${cut(patch?.log, MAX.log)}
    WHERE id = ${id}
    RETURNING id`;
  return out?.id;
};

const updateQuery = async (id, patch) => {
  const raised = Math.min(Math.max(parseInt(patch?.raised, 10) || 0, 0), MAX.raised);
  const state = ["open", "funded", "closed"].includes(patch?.state) ? patch.state : "open";
  const [out] = await db.sql`
    UPDATE trail_queries
    SET raised = ${raised}, state = ${state}, updates = ${cut(patch?.updates, MAX.updates)}
    WHERE id = ${id}
    RETURNING id`;
  return out?.id;
};

const saveWatch = async (watch) => {
  const entries = Object.entries(watch || {}).slice(0, 400);
  for (const [act, seen] of entries) {
    const a = cut(act, 40);
    const s = cut(seen, 40);
    await db.sql`
      INSERT INTO watch (act, seen_at) VALUES (${a}, ${s})
      ON CONFLICT (act) DO UPDATE SET seen_at = ${s}, updated_at = now()`;
  }
};

const wipe = async () => {
  await db.sql`TRUNCATE trail_cases, trail_comm, trail_events, trail_queries RESTART IDENTITY`;
  await db.sql`DELETE FROM watch`;
};

export default async (req) => {
  if (req.method !== "POST") return fail(405, "Method not allowed");
  if (!originAllowed(req)) return fail(403, "Origin not allowed");

  let body;
  try {
    body = await req.json();
  } catch {
    return fail(400, "Invalid JSON body");
  }

  try {
    if (body.action === "load") return Response.json(await load());

    if (body.action === "add") {
      if (!TABLES[body.table]) return fail(400, "Unknown table");
      if (!String(body.row?.t ?? "").trim()) return fail(400, "A title is required");
      return Response.json({ row: { id: await add(body.table, body.row) } });
    }

    if (body.action === "update") {
      if (!body.id) return fail(400, "An id is required");
      if (body.table === "queries") return Response.json({ row: { id: await updateQuery(body.id, body.patch) } });
      if (body.table === "cases") return Response.json({ row: { id: await updateCase(body.id, body.patch) } });
      return fail(400, "Unknown table");
    }

    if (body.action === "del") {
      if (!body.id) return fail(400, "An id is required");
      if (body.table === "queries") await db.sql`DELETE FROM trail_queries WHERE id = ${body.id}`;
      else if (body.table === "cases") await db.sql`DELETE FROM trail_cases WHERE id = ${body.id}`;
      else return fail(400, "Unknown table");
      return Response.json({ ok: true });
    }

    if (body.action === "watch") return Response.json(await saveWatch(body.watch).then(() => ({ ok: true })));

    if (body.action === "wipe") return Response.json(await wipe().then(() => ({ ok: true })));

    return fail(400, "Unknown action");
  } catch (err) {
    console.error("store failed:", err.stack || err.message);
    return fail(500, "Store unavailable");
  }
};
