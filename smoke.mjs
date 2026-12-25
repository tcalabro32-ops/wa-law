import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const html = readFileSync("public/index.html", "utf8");
const dom = new JSDOM(html, {
  runScripts: "dangerously",
  url: "http://localhost/",
  beforeParse(w) {
    w.scrollTo = () => {};
  },
});
const { document } = dom.window;
const errors = [];
dom.window.addEventListener("error", (e) => errors.push(e.message));

const ok = [];
const bad = [];
const check = (name, cond, extra = "") => (cond ? ok : bad).push(name + (extra ? " :: " + extra : ""));

const tiles = document.querySelectorAll("#tiles .tile[data-a]");
check("tiles rendered", tiles.length === 13, "got " + tiles.length);
check("group headers", document.querySelectorAll("#tiles .tile.grp").length === 3);
check("no empty count", !/  records/.test(document.getElementById("tiles").innerHTML));
check("az strip 26", document.querySelectorAll("#az button").length === 26);
check("entries 3", document.querySelectorAll("#p-start .entries button").length === 3);
check("total line", /provisions across/.test(document.getElementById("total").textContent));

// criminal must be first tile
check("criminal first", tiles[0].dataset.a === "criminal", tiles[0].dataset.a);
check("count is a number", /^\d+ records$/.test(tiles[0].querySelector(".n").textContent), tiles[0].querySelector(".n").textContent);

// open an area
tiles[0].click();
const cards = document.querySelectorAll("#areas .card");
check("area opens cards", cards.length === 8, "got " + cards.length);
check("home chrome hidden", document.getElementById("tiles").style.display === "none");
check("heading shown", /Charged with an offence/.test(document.getElementById("areas").innerHTML));
// back
document.getElementById("back").click();
check("back restores", document.getElementById("tiles").style.display === "" && document.querySelectorAll("#areas .card").length === 0);

// entry links route
document.querySelector('#p-start .entries button[data-p="mistakes"]').click();
check("mistakes pane on", document.getElementById("p-mistakes").classList.contains("on"));
check("start pane off", !document.getElementById("p-start").classList.contains("on"));

// home search routes to search pane and filters
document.querySelector('nav button[data-p="start"]').click();
const homeq = document.getElementById("homeq");
homeq.value = "bail";
homeq.dispatchEvent(new dom.window.Event("input"));
check("search pane on", document.getElementById("p-search").classList.contains("on"));
check("search box synced", document.getElementById("q").value === "bail");

// az strip routes
document.querySelector('nav button[data-p="start"]').click();
document.querySelector('#az button[data-l="B"]').click();
check("az routes to search", document.getElementById("p-search").classList.contains("on"));

check("no script errors", errors.length === 0, errors.join(" | "));

console.log("PASS " + ok.length);
if (bad.length) {
  console.log("FAIL " + bad.length);
  for (const b of bad) console.log("  - " + b);
  process.exitCode = 1;
}
