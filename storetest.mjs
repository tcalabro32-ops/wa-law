const BASE = "http://localhost:8891/.netlify/functions/store";
const call = async (body) => {
  const r = await fetch(BASE, { method: "POST", headers: { "Content-Type": "application/json", Origin: "http://localhost:8891" }, body: JSON.stringify(body) });
  return { status: r.status, json: await r.json().catch(() => null) };
};

let fails = 0;
const check = (n, ok, extra = "") => { if (!ok) fails++; console.log((ok ? "PASS " : "FAIL ") + n + (extra ? " [" + extra + "]" : "")); };

await call({ action: "wipe" });

const l0 = await call({ action: "load" });
check("load answers", l0.status === 200);
check("load starts empty", ["cases", "comm", "events", "queries"].every((k) => Array.isArray(l0.json[k]) && l0.json[k].length === 0));

const a = await call({ action: "add", table: "cases", row: { t: "Bond test", r: "RTA s 29", n: "note" } });
check("add returns an id", a.status === 200 && a.json.row.id > 0, JSON.stringify(a.json));

await call({ action: "add", table: "comm", row: { t: "Sam", n: "post" } });
await call({ action: "add", table: "events", row: { t: "Hearing", w: "9 am", w2: "2027-01-05T09:00", c: "Court 3" } });
await call({ action: "add", table: "queries", row: { t: "Car repair", w: "quote", g: "1500" } });

const l1 = await call({ action: "load" });
check("all four tables saved", l1.json.cases.length === 1 && l1.json.comm.length === 1 && l1.json.events.length === 1 && l1.json.queries.length === 1);
check("query goal is an integer", l1.json.queries[0].g === 1500, String(l1.json.queries[0].g));
check("event keeps its fields", l1.json.events[0].w === "9 am" && l1.json.events[0].c === "Court 3");

const w = await call({ action: "watch", watch: { rta: "2026-12-26T00:00:00Z", mha: "2026-12-01T00:00:00Z" } });
check("watch saves", w.status === 200 && w.json.ok === true);
const l2 = await call({ action: "load" });
check("watch comes back as a map", l2.json.watch.rta === "2026-12-26T00:00:00Z" && l2.json.watch.mha === "2026-12-01T00:00:00Z");

const bad = await call({ action: "add", table: "cases", row: { t: "   " } });
check("a blank title is rejected", bad.status === 400);
check("an unknown table is rejected", (await call({ action: "add", table: "nope", row: { t: "x" } })).status === 400);
check("an unknown action is rejected", (await call({ action: "nope" })).status === 400);

const long = await call({ action: "add", table: "comm", row: { t: "x".repeat(1000), n: "y".repeat(9000) } });
const l3 = await call({ action: "load" });
check("long text is capped", long.status === 200 && l3.json.comm.at(-1).t.length === 300 && l3.json.comm.at(-1).n.length === 4000);

const wp = await call({ action: "wipe" });
const l4 = await call({ action: "load" });
check("wipe clears everything", wp.status === 200 && l4.json.cases.length === 0 && Object.keys(l4.json.watch).length === 0);

// origin gate
const blocked = await fetch(BASE, { method: "POST", headers: { "Content-Type": "application/json", Origin: "http://example.com" }, body: "{}" });
console.log("note: origin gate depends on ALLOWED_ORIGINS; got", blocked.status);

console.log(fails === 0 ? "ALL GOOD" : fails + " FAILED");
process.exitCode = fails ? 1 : 0;
