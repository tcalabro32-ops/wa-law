import { readFileSync, writeFileSync } from "node:fs";

const path = "public/index.html";
let html = readFileSync(path, "utf8");

const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
if (start < 0 || end < 0) throw new Error("RAW bounds");

const lines = html.slice(start, end).split(/\r?\n/);
const keep = lines.filter((l) => !/"c":"code"/.test(l) && !/"c":"crim"/.test(l) && !/"c":"rta"/.test(l) && !/"c":"roa"/.test(l) && !/"c":"bail"/.test(l) && !/"c":"rta1987"/.test(l) && !/"c":"acl"/.test(l) && !/"c":"mces"/.test(l) && !/"c":"lsl"/.test(l) && !/"c":"whs"/.test(l) && !/"c":"cje"/.test(l) && !/"c":"fpi"/.test(l) && !/"c":"lim"/.test(l) && !/"c":"mca"/.test(l) && !/"c":"dca"/.test(l) && !/"c":"foi"/.test(l) && !/"c":"pca"/.test(l) && !/"c":"sat"/.test(l) && !/"c":"mha"/.test(l) && !/"c":"hdc"/.test(l) && !/"c":"ha"/.test(l) && !/"c":"dfa"/.test(l) && !/"c":"pla"/.test(l));

const add = ["crim-out.txt", "extra-out.txt", "cpa-out.txt", "rta-out.txt", "roa-out.txt", "bail-out.txt", "tenancy-out.txt", "consumer-out.txt", "workdebt-out.txt", "courts-out.txt", "gov-out.txt", "health-out.txt", "housing-out.txt", "land-out.txt"]
  .flatMap((f) => readFileSync(f, "utf8").split(/\r?\n/).filter(Boolean));

html = html.slice(0, start) + keep.join("\r\n") + "\r\n" + add.join("\r\n") + html.slice(end);
writeFileSync(path, html);
console.log("kept", keep.length - 1, "added", add.length);
