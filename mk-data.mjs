import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { saveAll } from "./datalib.mjs";

const raw = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously",
  beforeParse(w) {
    w.scrollTo = () => {};
  },
}).window.eval("RAW");

saveAll(raw);
console.log("wrote", raw.length, "records");
