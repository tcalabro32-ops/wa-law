import { readFileSync, writeFileSync } from "node:fs";

const text = readFileSync("code.txt", "utf8");
const PEN = "See s 538: corporation $250 000, otherwise 7 years, plus repayment of the consideration.";
const nums = ["529", "530", "531", "532", "533", "534", "535", "536", "537"];
const out = [];

const FIXH = {
  "533": "Secret commission given by third party to person advising another to contract with third party etc",
  "534": "Secret commission for advice to another",
  "535": "Secret commission to trustee for substituted appointment",
};

for (const n of nums) {
  const at = text.indexOf(" " + n + " .");
  const next = text.indexOf(" " + (Number(n) + 1) + " .", at);
  const raw = text.slice(at + (" " + n + " .").length, next).replace(/\s+/g, " ").trim();
  const cut = raw.search(/\[Section \d/);
  const body = (cut > 0 ? raw.slice(0, cut) : raw).trim();
  const dot = body.indexOf(". ");
  const h = FIXH[n] || (dot > 0 && dot < 80 ? body.slice(0, dot) : "Secret commission");
  const q0 = (dot > 0 && dot < 80 ? body.slice(dot + 2) : body).slice(0, 1100);
  const q = (FIXH[n] && q0.startsWith(FIXH[n]) ? q0.slice(FIXH[n].length).replace(/^[\s.;]+/, "") : q0);
  out.push(JSON.stringify({
    a: "criminal", c: "code", s: "s " + n, h, q, pl: "", el: [], pen: PEN,
    wear: "", aka: [], src: "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a196.html&view=consolidated", ver: "UNVERIFIED",
  }) + ",");
}

writeFileSync("extra-out.txt", out.join("\r\n") + "\r\n");
console.log("extra", out.length);
for (let i = 0; i < out.length; i++) console.log(JSON.parse(out[i].replace(/,$/, "")).s + " | " + JSON.parse(out[i].replace(/,$/, "")).h);
