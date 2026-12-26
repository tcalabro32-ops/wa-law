import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const html = readFileSync("public/index.html", "utf8");

const dom = new JSDOM(html, {
  url: "http://localhost:8892/",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  beforeParse(w) {
    w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  },
});

const check = (n, ok, extra = "") => { if (!ok) throw new Error(n + (extra ? " [" + extra + "]" : "")); };

// D8a loader smoke test: can it fetch and show the index?
const w = dom.window;
await w.eval("loadIndex()").catch(() => {});
const idx = w.eval("IDX");
check("index loaded", idx.total > 1500 && Object.keys(idx.off).length > 10, JSON.stringify({ total: idx.total, areas: Object.keys(idx.off).length }));

// Can it fetch an area?
await w.eval("ensureArea('criminal')").catch(() => {});
const P = w.eval("P");
check("area loaded", P.some((p) => p && p.a === "criminal" && p.s), "got " + P.filter((p) => p && p.a === "criminal").length);

// Does countOf work?
const count = w.eval("countOf");
check("countOf works", count("criminal") > 200, "got " + count("criminal"));

// Does areaOf work?
const areaOf = w.eval("areaOf");
check("areaOf works", areaOf(100) === "criminal", "got " + areaOf(100));

console.log("PASS D8a loader");