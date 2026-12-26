import { readFileSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const WEAR = "Bring the prosecution notice, any licence and the police notice or certificate.";

const OV = {
  "s 50A": { pl: "If your right to drive rests on an overseas licence, you must carry the official documents and produce them for a police officer.", el: ["That you drove on an overseas authority", "That you did not carry the required documents"], wear: "Bring your overseas licence, any English translation and your passport.", aka: ["foreign licence"] },
  "s 55": { pl: "If you damage property in a crash, you must stop, give your details and report it to police if nobody is there to exchange them with.", el: ["That an incident damaged property", "That you were the driver", "That you did not stop or give the required details"], wear: "Bring the crash details, repair quotes and the police report number." },
  "s 59": { pen: "on indictment, any fine and 20 years if a death is caused, or 14 years for grievous bodily harm; on summary conviction, 3 years or 720 PU and at least 2 years disqualification" },
  "s 59BA": { pl: "Driving without due care that kills or injures someone carries gaol and a licence disqualification, even where the driving is not dangerous enough for the higher charges.", el: ["That you drove without due care and attention", "That the incident caused death, grievous bodily harm or bodily harm"], wear: "Bring the crash report, medical records and photographs of the scene." },
  "s 60": { pen: "see s 60B: first offence 120 PU or 9 months, second 180 PU or 9 months, third 240 PU or 12 months, plus disqualification", aka: ["reckless driving"] },
  "s 60A": { pl: "Driving at 155 km/h or more, or 45 km/h or more over the limit, is reckless speed and is punished on the same scale as reckless driving.", el: ["That you drove at or above the speed threshold"], pen: "see s 60B: same scale as reckless driving", aka: ["reckless speed", "hoon speed"] },
  "s 61": { pen: "60 PU for a first offence; 120 PU or 9 months for a subsequent offence, plus disqualification" },
  "s 62A": { pl: "Deliberately making your tyres squeal, smoke or leave rubber is an offence, with a higher fine in a confiscation zone.", el: ["That you drove the vehicle", "That you wilfully caused smoke, noise or a mark"], pen: "30 PU on an ordinary road, see the section for a confiscation zone" },
  "s 62B": { pl: "Giving a learner driving lesson while over 0.05 blood alcohol is an offence, even if you are under the limit to drive yourself.", el: ["That you were instructing a learner", "That your blood alcohol was 0.05 or above"] },
  "s 62C": { pl: "Giving a learner lesson with an illicit drug in your blood or saliva is an offence.", el: ["That you were instructing a learner", "That a prescribed illicit drug was present"] },
  "s 64AAA": { pl: "If a zero or low limit applies to you because of your licence or an earlier offence, driving with any alcohol above that limit is an offence.", el: ["That a low or zero limit applied to you", "That you drove with alcohol above it"] },
  "s 64AC": { pl: "Driving with an illicit drug in your blood or saliva is an offence, even where your alcohol reading is under the limit.", el: ["That you drove or tried to drive", "That a prescribed illicit drug was present"] },
  "s 64B": { pl: "Driving over 0.05 with an illicit drug in your system adds the drug allegation to the alcohol band that applies.", el: ["That you drove or tried to drive", "That your blood alcohol was 0.05 or above", "That a prescribed illicit drug was present"] },
  "s 64C": { pl: "For certain drivers, any alcohol plus an illicit drug is charged in the higher combined band.", el: ["That a low or zero limit applied to you", "That you drove with any alcohol and a prescribed illicit drug present"] },
  "s 67": { pl: "Refusing or failing to give a breath or blood sample when a police officer requires one is an offence with its own penalty.", el: ["That a lawful requirement was made", "That you did not comply"], wear: "Bring the police notice and anything showing why the sample could not be given." },
  "s 67A": { pl: "Failing to do something else a police officer lawfully requires under the sampling powers, such as waiting or giving details, is an offence.", el: ["That a lawful requirement was made", "That you did not comply"] },
  "s 67AA": { pl: "Failing to do a driver assessment or give a blood sample when required after a drug stop is an offence.", el: ["That a requirement was made", "That you did not comply"] },
  "s 67AB": { pl: "Failing to give oral fluid or blood when required under the drug driving powers is an offence.", el: ["That a requirement was made", "That you did not comply"] },
  "s 67AC": { pl: "A driver on a zero or low alcohol limit who fails a drug test requirement commits an offence.", el: ["That a low or zero limit applied", "That you failed to comply with the requirement"] },
  "s 67AD": { pl: "A driver over 0.05 who fails a drug test requirement commits an offence.", el: ["That your blood alcohol was 0.05 or above", "That you failed to comply with the requirement"] },
  "s 68A": { pl: "An instructor who fails a breath, oral fluid or blood requirement made of instructors commits an offence.", el: ["That you were instructing", "That a requirement was made", "That you did not comply"] },
  "s 71B": { pl: "Police who suspect a drink or drug offence can stop you driving immediately and disqualify you on the spot until the charge is dealt with.", el: ["That police suspected a drink or drug offence", "That a disqualification notice was given"], pen: "12 PU if the requirement is breached" },
  "s 79": { pl: "Police who suspect an impounding offence may seize and impound the vehicle on the spot; the car is held even if you hold a licence.", el: ["That police reasonably suspected an impounding offence", "That the vehicle was seized"], wear: "Bring the impound notice and proof of who owns the car." },
  "s 79A": { pl: "The same seizure power applies where the impounding offence is about the driver's licence.", el: ["That police reasonably suspected a licence impounding offence", "That the vehicle was seized"] },
  "s 79BB": { pl: "Surrendering the vehicle under a surrender notice starts the impoundment period.", el: ["That a surrender notice was given", "That the vehicle was surrendered"] },
  "s 79BC": { pl: "If the charge behind an impoundment is dismissed or withdrawn, the impoundment ends and the vehicle is released.", el: ["That the charge was dismissed or withdrawn"] },
  "s 79BCB": { pl: "Surrendering the substitute vehicle named in the notice starts the impoundment of that vehicle.", el: ["That a substitute vehicle notice was given", "That the substitute was surrendered"] },
  "s 79BCE": { pl: "Surrendering the alternative vehicle named in the notice starts its impoundment.", el: ["That an alternative vehicle notice was given", "That the alternative was surrendered"] },
  "s 80A": { pl: "A court that convicts of certain impounding offences may confiscate the vehicle used.", el: ["That you were convicted of a listed impounding offence", "That the vehicle was used in it"] },
  "s 80B": { pl: "A repeat driver's licence impounding offence lets the court impound the vehicle by order.", el: ["That you were convicted as a previous offender", "That the vehicle is one covered by the section"] },
  "s 80C": { pl: "A repeat driver's licence impounding offence also lets the court confiscate the vehicle.", el: ["That you were convicted as a previous offender", "That the vehicle is one covered by the section"] },
  "s 80CA": { pl: "A road rage conviction lets the court impound the offender's vehicle for a set period.", el: ["That you were convicted of a road rage offence", "That the vehicle is one covered by the section"], aka: ["road rage"] },
  "s 80CB": { pl: "A road rage conviction also lets the court confiscate the offender's vehicle.", el: ["That you were convicted of a road rage offence", "That the vehicle is one covered by the section"], aka: ["road rage"] },
  "s 80Q": { pl: "Surrendering an impounded motor cycle under the notice starts its impoundment period.", el: ["That a surrender notice was given", "That the motor cycle was surrendered"] },
  "s 81F": { pl: "At a closed-road event it is an offence to block an ambulance, fire or police vehicle, or to break the event conditions.", el: ["That an event was held on a closed road", "That you obstructed an emergency vehicle or broke a condition"] },
  "s 81G": { pl: "Driving with a radar detector fitted and working in the vehicle is an offence in Western Australia.", el: ["That a radar detector was fitted", "That you drove the vehicle on a road"], aka: ["radar detector"] },
  "s 90": { pl: "Interfering with someone else's car without authority, such as opening it or tampering with its parts, is an offence.", el: ["That the vehicle was another's", "That you interfered with it without authority"] },
  "s 105": { pl: "Charging more than the capped amount for towing is an offence.", el: ["That you imposed towing charges", "That the total exceeded the maximum amount"], aka: ["towing overcharge"] },
  "s 105A": { pl: "Charging more than the capped amount for storage after a tow is an offence.", el: ["That you imposed storage charges", "That the total exceeded the maximum amount"], aka: ["storage overcharge"] },
};

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const path = "public/index.html";
let html = readFileSync(path, "utf8");
const P = dom.window.eval("P");

const rows = P.map((p) => {
  if (p.a !== "traffic" || p.pl) return p;
  const o = OV[p.s] || {};
  return {
    ...p,
    pl: o.pl || ("You commit this offence where: " + p.q.replace(/\s+/g, " ").slice(0, 400).replace(/[;,]\s*$/, "") + "."),
    el: o.el || ["That the facts in the section are proved"],
    pen: o.pen || p.pen,
    wear: o.wear || WEAR,
    aka: p.aka && p.aka.length ? p.aka : o.aka || [],
    ...(o.aka ? { aka: o.aka } : {}),
  };
});

const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
html = html.slice(0, start) + "const RAW=[\r\n" + rows.map((p) => JSON.stringify(p) + ",").join("\r\n") + html.slice(end);
writeFileSync(path, html);

const filled = rows.filter((p) => p.a === "traffic" && !p.pl).length;
const used = Object.keys(OV).filter((s) => P.some((p) => p.s === s)).length;
console.log("traffic blanks", filled, "overrides used", used);
