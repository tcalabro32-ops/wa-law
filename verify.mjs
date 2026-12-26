import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { JSDOM } from "jsdom";

const files = { rtc: "rtc.txt", rtaa: "rtaa.txt", fta: "fta.txt", ira: "ira.txt", cia: "cia.txt", rsc: "rsc.txt", code: "code.txt", crim: "cpa.txt", rta: "rta.txt", roa: "roa.txt", bail: "bail.txt", rta1987: "rta1987.txt", acl: "acl.txt", mces: "mces.txt", lsl: "lsl.txt", whs: "whs.txt", cje: "cje.txt", fpi: "fpi.txt", lim: "lim.txt", mca: "mca.txt", dca: "dca.txt", foi: "foi.txt", pca: "pca.txt", sat: "sat.txt", mha: "mha.txt", hdc: "hdc.txt", ha: "ha.txt", dfa: "dfa.txt", pla: "pla.txt" };

const norm = (s) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
const cache = new Map();
const textOf = (c) => {
  if (!files[c]) return "";
  if (!cache.has(c)) cache.set(c, norm(readFileSync(files[c], "utf8")));
  return cache.get(c);
};

const html = readFileSync("public/index.html", "utf8");
const d = new JSDOM(html, { runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; } });
const P = d.window.eval("P");

const found = [];
const missing = [];
const noFile = [];
for (const p of P) {
  const t = textOf(p.c);
  if (!t) { noFile.push(p); continue; }
  const probe = norm(p.q).slice(0, 90);
  if (probe.length < 25 || !t.includes(probe)) { missing.push(p); continue; }
  found.push(p);
}
console.log("found", found.length, "missing", missing.length, "no source", noFile.length);
const sample = missing.slice(0, 40).map((p) => `${p.c} ${p.s} | ${p.h} | ${p.q.slice(0, 70)}`);
writeFileSync("verify-missing.txt", sample.join("\r\n") + "\r\n");
writeFileSync("verify-counts.txt", JSON.stringify({ found: found.length, missing: missing.length, noFile: noFile.length }) + "\r\n");

const keep = new Set(found.map((p) => p.c + "|" + p.s));
let promoted = 0;
const next = P.map((p) => {
  if (p.ver !== "VERIFIED" && keep.has(p.c + "|" + p.s)) { promoted++; return { ...p, ver: "VERIFIED" }; }
  return p;
});
const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
writeFileSync("public/index.html", html.slice(0, start) + "const RAW=[\r\n" + next.map((p) => JSON.stringify(p) + ",").join("\r\n") + html.slice(end));
console.log("promoted", promoted);
