import { readFileSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const WEAR = "Bring the prosecution notice, any licence and the police notice or certificate.";

const F = {
  "rtc r 11": { el: ["That an officer gave you a lawful direction", "That you did not obey it"], pen: "The Code sets the penalty; see the rule.", wear: "Bring the infringement notice and any photographs." },
  "rtc r 40": { el: ["That a speed limit applied", "That you drove above it"], pen: "The Code sets the fine and demerit points.", wear: "Bring the infringement notice and any speed reading." },
  "rtc r 109": { el: ["That the traffic light was red", "That you did not stop"], pen: "The Code sets the fine and demerit points.", wear: "Bring the infringement notice and any camera images." },
  "rtc r 265": { el: ["That you held or used a mobile phone while driving"], pen: "The Code sets the fine and demerit points.", wear: "Bring the infringement notice and your phone records." },
  "rtaa s 89": { el: ["That an officer had reason to believe an offence was committed", "That an infringement notice was issued"], pen: "No penalty of its own; the offence it alleges carries the fine.", wear: "Bring the notice and any correspondence." },
  "rtaa s 91": { el: ["That a notice was issued", "That a required detail is missing or wrong"], pen: "No penalty of its own.", wear: "Bring the notice and your correspondence." },
  "rtaa s 97": { el: ["That you were issued an infringement notice", "That you paid the modified penalty"], pen: "No penalty of its own; paying the modified penalty ends the matter.", wear: "Bring the notice and your payment receipt." },
  "rtaa s 101": { el: ["That you were issued an infringement notice", "That you elected to go to court"], pen: "No penalty of its own; the court then deals with the offence.", wear: "Bring the notice and your election." },
  "fpi s 20": { el: ["That a fine was imposed", "That it has become enforceable"], pen: "No penalty of its own; it starts enforcement.", wear: "Bring the fine notice and any payment records." },
  "fpi s 21": { el: ["That a fine is unpaid and enforceable"], pen: "No penalty of its own; the licence is suspended.", wear: "Bring the fine notice and any payment records." },
  "rta s 49": { el: ["That you drove on a road", "That you did not hold a valid licence for that class"] },
  "rta s 49AB": { el: ["That circumstances of aggravation apply as the section defines"], pen: "No separate penalty; it raises the penalty under s 49." },
  "rta s 54": { el: ["That a vehicle you drove was in an incident causing bodily harm", "That you did not stop, assist or give your details"] },
  "rta s 56": { el: ["That a vehicle you drove was in an incident causing harm or damage", "That you did not report it to police"] },
  "rta s 59": { el: ["That you drove dangerously", "That you caused death or grievous bodily harm"], pen: "On indictment, any fine and 20 years for a death or 14 years for grievous bodily harm; on summary conviction, 3 years or 720 PU and at least 2 years disqualification." },
  "rta s 59A": { el: ["That you drove dangerously", "That you caused bodily harm"], pen: "Imprisonment for 3 years or a fine of 720 PU, plus disqualification for at least 18 months." },
  "rta s 60": { el: ["That you drove in a manner inherently dangerous"], pen: "See s 60B: first offence 120 PU or 9 months." },
  "rta s 60B": { el: ["That you were convicted of an offence against s 60 or 60A", "That this is your first, second or later such offence"], pen: "First offence 120 PU or 9 months; second 180 PU or 9 months; third or later 240 PU or 12 months, plus disqualification." },
  "rta s 61": { el: ["That you drove in a manner dangerous to the public"] },
  "rta s 62": { el: ["That you drove without due care and attention"] },
  "rta s 63": { el: ["That you drove while incapable of proper control", "That the incapacity was from alcohol, drugs or another cause"] },
  "rta s 64": { el: ["That you drove or tried to drive", "That your blood alcohol was 0.08 or above"], pen: "The Table sets minimum and maximum fines and disqualification by band, from 15 PU and 6 months at 0.08 to 0.09, up to 32 PU and 10 months on a third offence." },
  "rta s 64A": { el: ["That a novice or special licence limit applied", "That your blood alcohol was 0.02 or above"] },
  "rta s 64AA": { el: ["That you drove or tried to drive", "That your blood alcohol was 0.05 or above"], pen: "First offence 25 PU; the Table sets higher minimums and disqualification for repeat offences." },
  "rta s 64AB": { el: ["That you drove or tried to drive", "That your driving was impaired by a drug"] },
  "rta s 106A": { el: ["That the Act requires the court to disqualify", "That the period is fixed or has a stated minimum"], pen: "No penalty of its own; it makes the disqualification period irreducible." },
};

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const path = "public/index.html";
let html = readFileSync(path, "utf8");
const rows = dom.window.eval("P").map((p) => {
  const key = p.c + " " + p.s;
  const o = F[key];
  if (!o || p.a !== "traffic") return p;
  return {
    ...p,
    el: p.el && p.el.length ? p.el : o.el,
    pen: p.pen && !/^Penalty set elsewhere/.test(p.pen) && !/^penalty:/.test(p.pen) ? p.pen : o.pen || p.pen,
    wear: p.wear || o.wear || WEAR,
  };
});
const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
html = html.slice(0, start) + "const RAW=[\r\n" + rows.map((p) => JSON.stringify(p) + ",").join("\r\n") + html.slice(end);
writeFileSync(path, html);
const T = rows.filter((p) => p.a === "traffic");
console.log("traffic", T.length, "noel", T.filter((p) => !p.el || !p.el.length).length, "nowear", T.filter((p) => !p.wear).length, "nopen", T.filter((p) => !p.pen).length);
console.log("keys not found", Object.keys(F).filter((k) => !P_k(rows, k)).join(", ") || "none");
function P_k(list, k) { return list.some((p) => p.c + " " + p.s === k); }
