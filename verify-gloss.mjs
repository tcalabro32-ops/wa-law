import { readFileSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously",
  beforeParse(w) { w.scrollTo = () => {}; },
});
const COMP = dom.window.eval("COMP");
const P = dom.window.eval("P");

// term, plain meaning, record index
const ENTRIES = [
  ["lessor", "The owner who grants the tenancy. Usually called the landlord.", 26],
  ["premises", "The place rented: the house, unit or room, plus what comes with it.", 33],
  ["bond", "Money paid up front as security, held by the Bond Administrator, not the landlord.", 29],
  ["condition report", "The signed record of what the place was like when the tenancy started.", 28],
  ["in default", "Having failed to do what an agreement or order required.", 180],
  ["rent", "The money paid to occupy the premises. It can only rise as the Act allows.", 30],
  ["notice of termination", "The written notice that ends a tenancy, naming the ground and the date.", 38],
  ["urgent repair", "A repair the landlord must do within a set short time, such as a burst pipe.", 32],
  ["possession", "Having the premises to yourself. A landlord cannot retake it without a court order.", 45],
  ["acceptable quality", "The statutory test for goods: fit for purpose, safe, durable, free of defects.", 59],
  ["major failure", "A failure serious enough that the buyer chooses refund or replacement.", 82],
  ["remedy", "What the buyer can claim under the consumer guarantees: repair, replacement or refund.", 81],
  ["misleading conduct", " Conduct that leads a buyer into error, in trade or commerce.", 53],
  ["unconscionable conduct", "Dealing so harshly or one-sidedly that no reasonable party would accept it.", 54],
  ["dealer", "A licensed motor vehicle trader selling cars in the course of business.", 74],
  ["infringement notice", "The on-the-spot fine for an alleged offence, appealable in court.", 21],
  ["indictment", "The formal charge filed in the higher court, replacing a prosecution notice.", 141],
  ["simple offence", "A less serious offence heard summarily, in the Magistrates Court.", 140],
  ["prosecution notice", "The document that starts a summary prosecution and states the charge.", 142],
  ["surety", "A person who guarantees the accused will meet the bail conditions, and pays if not.", 115],
  ["bail undertaking", "The signed promise to attend court and obey the conditions, which is the bail itself.", 111],
  ["restraining order", "A court order restraining personal violence or behaviour.", 90],
  ["family violence restraining order", "An order protecting a family member from violence, intimidation or damage.", 91],
  ["judgment debt", "The sum a court has ordered you to pay, enforceable once the order is made.", 130],
  ["earnings appropriation order", "An order taking a set part of your wages each pay to the creditor.", 131],
  ["property (seizure and sale) order", "An order letting the bailiff take and sell your property to pay the debt.", 132],
  ["instalment order", "A court order fixing a payment plan for a debt.", 130],
  ["means inquiry", "The hearing where you show the court what you can afford to pay.", 127],
  ["dividing fence", "The fence on the common boundary between two properties.", 177],
  ["encroachment", "A building or structure that crosses onto a neighbour's land.", 184],
  ["common boundary", "The line separating two adjoining parcels of land.", 182],
  ["ex parte", "Heard on one side's application only, without the other party present.", 181],
  ["affidavit", "A written statement sworn or affirmed on oath.", 147],
  ["access application", "The formal FOI request for documents held by an agency.", 152],
  ["internal review", "The agency's own reconsideration of its decision, required before tribunal appeal.", 154],
  ["informed consent", "Agreement given after being told the nature, effect and risks of the treatment.", 161],
  ["guardian", "A person appointed to make decisions for someone who cannot make them.", 98],
  ["bail", "Release from custody before the case ends, on promises and conditions.", 101],
  ["disqualification", "Losing the right to hold a licence or drive for a stated period.", 3],
  ["compliance notice", "An inspector's written notice that the employer must fix a wages breach.", 124],
];

const docCache = new Map();
async function actText(key) {
  if (docCache.has(key)) return docCache.get(key);
  const home = COMP[key][3];
  let text = null;
  try {
    const hres = await fetch(home, { headers: { "User-Agent": "Mozilla/5.0" } });
    const h = await hres.text();
    const m = h.match(/query=mrdoc_(\d+)\.htm/);
    if (!m) throw new Error("no mrdoc id on " + home);
    const url = "https://www.legislation.wa.gov.au/legislation/statutes.nsf/RedirectURL?OpenAgent&query=mrdoc_" + m[1] + ".htm";
    const dres = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    const body = await dres.text();
    text = body.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
  } catch (e) {
    console.log("FETCH FAIL", key, e.message);
  }
  docCache.set(key, text);
  return text;
}

function windowsFor(text, rawSec) {
  let sec;
  if (rawSec.startsWith("s ")) sec = rawSec.slice(2);
  else if (rawSec.startsWith("Sch")) return [];
  else if (rawSec.startsWith("O.")) sec = rawSec.replace(/^O\.\s*/, "").split(/[ (]/)[0];
  else sec = rawSec;
  sec = sec.replace(/\(.*$/, "");
  const esc = sec.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pats = [
    new RegExp("\\s" + esc + "\\s*\\.\\s*[A-Z]", "g"),
    new RegExp("\\s" + esc + "(?=[A-Z][a-z])", "g"),
  ];
  const out = [];
  for (const re of pats) {
    let m;
    while ((m = re.exec(text))) out.push(text.slice(m.index, m.index + 4000));
  }
  return out;
}

const out = [];
for (const [term, plain, idx] of ENTRIES) {
  const p = P[idx];
  const text = await actText(p.c);
  const re = new RegExp(term.trim().replace(/[()[\]]/g, "\\$&").replace(/ /g, "\\s+"), "i");
  let state = "UNVERIFIED";
  let note = "";
  if (!text) note = "act did not load";
  else {
    const ws = windowsFor(text, p.s);
    if (ws.some((w) => re.test(w))) state = "VERIFIED";
    else if (re.test(text)) { state = "DOC"; note = "term in act, not in section window"; }
    else note = "term not found";
  }
  out.push({ t: term, pl: plain.trim(), i: idx, where: COMP[p.c][0] + " " + p.s, state, note });
  console.log(state.padEnd(10), term, "|", COMP[p.c][0], p.s, note);
}

writeFileSync("gloss-out.json", JSON.stringify(out, null, 1));
console.log("\nverified", out.filter((o) => o.state === "VERIFIED").length, "of", out.length);
