import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", url: "http://localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; },
});
const P = dom.window.eval("P");
const d = dom.window.document;
d.getElementById("tiles").querySelector('[data-a="traffic"]').click();
console.log("tiles:", [...d.querySelectorAll("#tiles .tile .n")].map((n) => n.textContent).join(" | "));
console.log("first tiles:", [...d.querySelectorAll("#tiles .tile")].slice(0, 4).map((n) => n.dataset.a).join(","));
for (const s of ["s 60", "s 64AC"]) {
  const i = P.findIndex((p) => p.c === "rta" && p.s === s);
  d.removeEventListener("scroll", () => {});
  dom.window.eval("openRecord(" + i + ")");
  const card = d.getElementById("r-" + i);
  d.querySelector('#areas .seg button[data-m="official"]').click();
  console.log(s, "| quote:", (card.querySelector(".quote")?.textContent || "").slice(0, 70));
  console.log(s, "| act:", card.querySelector(".act")?.textContent, "| src:", card.querySelector("a")?.href?.slice(0, 60));
}
