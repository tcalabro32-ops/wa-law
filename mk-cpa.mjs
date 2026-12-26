import { writeFileSync } from "node:fs";

const src = "https://www.legislation.wa.gov.au/legislation/statutes.nsf/law_a9284.html&view=consolidated";
const rows = [
  { s: "s 109", h: "View by jury", q: "(2)If a person contravenes such an order — (a)the judge may discharge the jury from giving its verdict, if it is in the interests of justice to do so; and (b)the person is guilty of an offence and is liable to a fine of $12 000 or imprisonment for 12 months." },
  { s: "s 111", h: "Jury not to separate or communicate with others", q: "(2)During a trial by jury — (a)the jury must not separate unless permitted to do so under subsection (4)(a); and (b)the jury must not leave the charge of a court officer during any adjournment of the trial, unless it has been permitted to separate under subsection (4)(a); and (c)there must not be any communication between a juror and a person who is not a juror, except as permitted under subsection (4)(b). (6)A juror who contravenes subsection (2) or a condition imposed under subsection (4) is guilty of an offence and is liable to a fine of $12 000 or imprisonment for 12 months." },
  { s: "Sch 3 cl 4(8)", h: "Proof by written statement", q: "(8)If the maker of a statement that is tendered in evidence under this clause wilfully includes anything in it that he or she knows is false or that he or she does not believe is true, he or she is guilty of a crime and is liable to imprisonment for 7 years." },
];

const out = rows.map((r) => JSON.stringify({ a: "criminal", c: "crim", s: r.s, h: r.h, q: r.q, pl: "", el: [], pen: "", wear: "", aka: [], src, ver: "UNVERIFIED" }) + ",");
writeFileSync("cpa-out.txt", out.join("\r\n") + "\r\n");
console.log("cpa", out.length);
