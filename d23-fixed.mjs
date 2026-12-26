import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { execSync } from "node:child_process";
import { JSDOM } from "jsdom";

const html = readFileSync("public/index.html", "utf8");
let fails = 0;
const check = (name, ok, extra = "") => {
  if (!ok) fails++;
  console.log((ok ? "PASS " : "FAIL ") + name + (extra ? " [" + extra + "]" : ""));
};

// 1. the inline script must parse
const m = html.match(/<script>([\s\S]*?)<\/script>/);
writeFileSync("inline.js", m[1]);
try {
  execSync("node --check inline.js", { stdio: "pipe" });
  check("inline script parses", true);
} catch {
  check("inline script parses", false);
}
unlinkSync("inline.js");

const make = (width) =>
  new JSDOM(html, {
    url: "http://localhost/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(w) {
      w.scrollTo = () => {};
      w.HTMLElement.prototype.scrollIntoView = () => {};
      w.matchMedia = () => ({ matches: width <= 760, addEventListener() {}, removeEventListener() {} });
    },
  });

// Extract RAW data and define P as RAW
const rawMatch = html.match(/const RAW=\[([\s\S]*?)\];/);
const rawData = rawMatch ? rawMatch[1] : "[]";
const P = JSON.parse("[" + rawData.replace(/(.*?),$/s, "$1") + "]");

// 2. phone pass
const mob = make(390);
const mw = mob.window;
const md = mw.document;
check("phone defaults to simple", mw.eval("readMode()") === "simple");
check("phone keeps all area tiles", md.querySelectorAll('#tiles .tile[data-a]').length === 13, String(md.querySelectorAll('#tiles .tile[data-a]').length));
check("tiles are grouped", md.querySelectorAll("#tiles .tile.grp").length === 3);
check("total line counts every record", md.getElementById("total").textContent === P.length + " provisions across 13 areas.");
check("A to Z strip has 26 keys", md.querySelectorAll("#az button").length === 26);
const azA = md.querySelector('#az button[data-l="A"]');
azA.click();
check("A key fills the search box", md.getElementById("q").value === "A");
check("A key lands on search", md.getElementById("p-search").classList.contains("on"));

const qbox = md.getElementById("q");
qbox.value = "bond";
qbox.dispatchEvent(new mw.Event("input"));
const hits = md.querySelectorAll("#results .card").length;
check("search finds bond records", hits > 0, String(hits));
check("search results are simple", md.querySelector("#results .plain") !== null && md.querySelector("#results .quote") === null);

let missingTile = 0;
for (const a of new Set(P.map((p) => p.a))) if (!md.querySelector('#tiles .tile[data-a="' + a + '"]')) missingTile++;
check("every area has a tile", missingTile === 0);

const li = P.findIndex((p) => p.a === "land");
mw.eval("openRecord(" + li + ")");
const lcard = md.getElementById("r-" + li);
check("phone record renders", !!lcard);
check("phone record is simple only", !!lcard.querySelector(".plain") && !lcard.querySelector(".quote"));

// 3. desktop pass
const desk = make(1280);
const dw = desk.window;
const dd = dw.document;
check("desktop defaults to side by side", dw.eval("readMode()") === "sbs");
const di = P.findIndex((p) => p.a === "housing");
dw.eval("openRecord(" + di + ")");
const dcard = dd.getElementById("r-" + di);
check("desktop record is split", !!dcard && dcard.classList.contains("sbs") && dcard.querySelectorAll(".col").length === 2);
check("desktop shows both texts", !!dcard.querySelector(".quote") && !!dcard.querySelector(".plain"));
check("the split carries one citation", dcard.querySelectorAll(".col .meta").length === 1);

// 4. the choice is remembered
dw.localStorage.setItem("waLawMode", "official");
check("stored official choice wins", dw.eval("readMode()") === "official");
const offCard = dw.eval("record(P[" + di + "], readMode(), " + di + ")");
check("official mode drops the plain pane", !/class="plain"/.test(offCard) && /class="quote"/.test(offCard));
dw.localStorage.setItem("waLawMode", "simple");
check("stored simple choice wins", dw.eval("readMode()") === "simple");
dw.localStorage.removeItem("waLawMode");

// 5. counts
const counts = {};
for (const p of P) counts[p.a] = (counts[p.a] || 0) + 1;
console.log("counts " + JSON.stringify(counts) + " total " + P.length);

const missing = P.filter((p) => !p.pl || !p.pen || !p.wear).length;
check("no record lacks a plain field", missing === 0, String(missing));

console.log(fails === 0 ? "ALL GOOD" : fails + " FAILED");
process.exitCode = fails === 0 ? 0 : 1;