import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", url: "http://localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; },
});
const P = dom.window.eval("P");
const d = dom.window.document;
d.getElementById("tiles").querySelector('[data-a="criminal"]').click();
const i = P.findIndex((p) => p.s === "s 392" && p.c === "code");
dom.window.eval("openRecord(" + i + ")");
const card = d.getElementById("r-" + i);
card.querySelector('[data-m="simple"]')?.click() || d.querySelector('#areas .seg button[data-m="simple"]').click();
console.log("h:", card.querySelector("h1,h2,h3")?.textContent);
for (const s of [".plain", ".el", ".pen", ".wear", ".aka", ".ver"]) {
  const n = card.querySelector(s);
  console.log(s, "->", n ? n.textContent.trim().replace(/\s+/g, " ").slice(0, 130) : "MISSING");
}
