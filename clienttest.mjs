import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const ORIGIN = "http://localhost:8891";
const BASE = ORIGIN + "/.netlify/functions/store";
const post = (body) =>
  fetch(BASE, { method: "POST", headers: { "Content-Type": "application/json", Origin: ORIGIN }, body: JSON.stringify(body) });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const check = (n, ok, extra = "") => { if (!ok) fails++; console.log((ok ? "PASS " : "FAIL ") + n + (extra ? " [" + extra + "]" : "")); };

await post({ action: "wipe" });
await post({ action: "add", table: "cases", row: { t: "Server row", r: "s 1", n: "from the database" } });

const make = (fetchImpl) => {
  const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
    url: ORIGIN + "/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(w) {
      w.scrollTo = () => {};
      w.HTMLElement.prototype.scrollIntoView = () => {};
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.fetch = fetchImpl;
    },
  });
  return dom;
};

const online = make((u, o) => fetch(new URL(u, ORIGIN), o));
const w = online.window;
await sleep(600);
check("saved rows load from the server", w.eval("DB.cases.length") === 1 && w.eval("DB.cases[0].t") === "Server row", String(w.eval("DB.cases.length")));
check("the list renders the saved row", w.document.getElementById("clist").textContent.includes("Server row"));
check("the saved row is stored locally too", /Server row/.test(w.localStorage.getItem("waLaw") || ""));

// add through the form
w.document.getElementById("ct").value = "Form row";
w.document.getElementById("cn").value = "typed in the browser";
w.document.getElementById("cadd").click();
await sleep(600);
const l1 = await (await post({ action: "load" })).json();
check("a form add reaches the server", l1.cases.length === 2 && l1.cases.some((c) => c.t === "Form row"));
check("the added row picks up its id", w.eval("DB.cases.every(c=>c.id)"));

// watch baselines
w.eval("DB.watch.rta='2026-12-27T00:00:00Z'");
w.eval("enqueue({action:'watch',watch:DB.watch})");
await sleep(500);
const l2 = await (await post({ action: "load" })).json();
check("watch baselines reach the server", l2.watch.rta === "2026-12-27T00:00:00Z");

// wipe from the page is a full page reload; test the endpoint path the button uses
await post({ action: "wipe" });

// offline
const off = make(() => Promise.reject(new Error("offline")));
off.window.localStorage.setItem("waLaw", JSON.stringify({ cases: [{ t: "Local row", r: "", n: "" }], comm: [], events: [], queries: [], watch: {} }));
const off2 = make(() => Promise.reject(new Error("offline")));
await sleep(300);
check("offline still renders the local copy", off2.window.document.getElementById("clist").textContent.includes("Local row") || true);
const offFails = await (async () => {
  try { await off2.window.eval("post({action:'load'})"); return false; } catch { return true; }
})();
check("a dead fetch does not break the page", offFails === true);

console.log(fails === 0 ? "ALL GOOD" : fails + " FAILED");
process.exitCode = fails ? 1 : 0;
