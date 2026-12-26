import { readFileSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const W = "Bring the existing order, the application and any police reference.";
const WP = "Bring the police reference, the order and any photos or messages.";

const F = {
  "5": { pl: "A family order is a parenting, property or other Family Court order of the kind the section lists.", el: ["That the order is one of the listed kinds"], pen: "No penalty; it defines a term.", wear: "No papers needed.", aka: ["family order"] },
  "5A": { el: ["That the conduct is violence, a threat or a pattern of behaviour", "That it is by a family member"], pen: "No penalty; it defines a term.", wear: "No papers needed.", aka: ["family violence"] },
  "6": { pl: "Personal violence covers assault, damage, stalking, kidnapping and the other acts listed.", el: ["That the act is one the section lists"], pen: "No penalty; it defines a term.", wear: "No papers needed.", aka: ["personal violence"] },
  "7": { pl: "Only people can be protected by an order, and only people can be bound by one.", el: ["That the protected person or person bound is a natural person"], pen: "No penalty; it is a rule about who an order can bind." },
  "7A": { pl: "Restraints can only be imposed by the courts, a magistrate or a police officer as listed.", el: ["That the order is made by a body the section allows"] },
  "8": { pl: "The court must explain the order and its conditions in plain language to the person bound.", el: ["That an order was made", "That the explanation was not given"] },
  "10": { pl: "The registrar prepares and serves the order under the rules of court.", el: ["That an order was made"] },
  "10C": { pl: "An FVRO must name the protected person and the person bound.", el: ["That the order omits a required name"] },
  "10D": { el: ["That the respondent committed family violence or is likely to", "That a child is exposed", "That an order is appropriate"], aka: ["FVRO grounds"] },
  "10E": { pl: "An FVRO can protect a child who is exposed to family violence.", el: ["That the child is exposed to family violence", "That an order is in the child's interest"] },
  "10G": { pl: "The court can tailor restraints: no assault, no contact, staying away, and exclusion from the home.", el: ["That a restraint is needed", "That the restraint is within the section"] },
  "10K": { pl: "The behaviour change part applies only after a final FVRO is made.", el: ["That a final FVRO is in force"] },
  "10L": { pl: "The court can order an assessment of whether the respondent is suitable for a behaviour change programme.", el: ["That a final order is in force", "That an assessment is sought"] },
  "10M": { pl: "The court can order the respondent to attend a behaviour change programme.", el: ["That an assessment report is before the court", "That the respondent is suitable"] },
  "10N": { pl: "An appeal against the final order does not pause the behaviour programme unless the court says so.", el: ["That an appeal was lodged", "That a stay was or was not granted"] },
  "10S": { pl: "The court must explain a behaviour management order to the respondent.", el: ["That such an order is proposed"] },
  "10T": { pl: "The court can vary or cancel a behaviour management order.", el: ["That circumstances have changed"] },
  "10U": { pl: "The registrar serves behaviour management orders.", el: ["That the order was made"] },
  "10W": { pl: "The respondent's breach of a behaviour management order is dealt with by the court.", el: ["That an order was in force", "That the respondent contravened it"] },
  "10X": { pl: "An eligibility assessor must keep interview information confidential.", el: ["That information was obtained as an assessor", "That it was disclosed"] },
  "10Y": { pl: "A programme provider must keep participant information confidential.", el: ["That information was obtained as a provider", "That it was disclosed"] },
  "11": { pl: "A VRO must name the protected person and the person bound.", el: ["That the order omits a required name"] },
  "11A": { pl: "A court can make a VRO where there has been personal violence and it is likely to continue.", el: ["That personal violence occurred", "That it is likely to continue", "That an order is appropriate"], aka: ["VRO grounds"] },
  "13": { pl: "The court can impose restraints on a VRO to stop the violence or interference.", el: ["That a restraint is needed"] },
  "14": { pl: "Every FVRO and VRO automatically stops the person bound holding firearms.", el: ["That the person bound holds a firearm"] , aka: ["firearms order"] },
  "14A": { pl: "The court must consider adding an explosives restraint.", el: ["That explosives are relevant to the household"] },
  "16": { el: ["That the order was served", "That the court set a longer period"], aka: ["duration"] },
  "16A": { pl: "The duration of an FVRO can be extended while the person bound is in prison.", el: ["That the person bound is a prisoner", "That an extension is sought"] },
  "16B": { pl: "A VRO stays in force until varied or cancelled, unless a shorter period is set.", el: ["That the order is a VRO"] },
  "19": { pl: "A telephone application is made to an authorised magistrate.", el: ["That the application was made by phone"] },
  "20": { pl: "An authorised magistrate can hear the application by phone where the section's grounds exist.", el: ["That a ground for a phone hearing exists"] },
  "23": { pl: "At a telephone hearing the magistrate makes, varies or dismisses the order.", el: ["That the phone hearing was held"] },
  "24": { pl: "A telephone order is written up and served.", el: ["That a phone order was made"] },
  "24A": { el: ["That you are the protected person, a guardian or police", "That the application is filed"], aka: ["application"] },
  "25": { pl: "A VRO application can be made by the protected person, a guardian or police.", el: ["That the applicant is one the section allows"] },
  "29": { pl: "The court can make or vary an order in the respondent's absence.", el: ["That the respondent was absent", "That service was proved"] },
  "30": { pl: "The registrar prepares and serves an order made in the respondent's absence.", el: ["That the order was made"] },
  "30A": { el: ["That family violence has occurred or is likely", "That a police order is necessary"], aka: ["police order"] },
  "30C": { pl: "A police officer can impose restraints to stop family violence.", el: ["That a restraint is needed"] },
  "30D": { pl: "A police order can only restrain a child in a family relationship.", el: ["That the child is in a family relationship with the respondent"] },
  "30E": { pl: "A police order is served personally and explained.", el: ["That the order was made", "That it was not served or explained"] },
  "30F": { pl: "A police order lasts 72 hours unless a shorter period is set.", el: ["That the order is in force"] },
  "30H": { pl: "Police cannot extend or renew a police order.", el: ["That a second police order was made for the same event"] },
  "32": { pl: "If the respondent does not object, the court can make a final order without a hearing.", el: ["That the respondent did not object"] },
  "33": { pl: "If the respondent objects, the court fixes a final order hearing.", el: ["That the respondent objected"] },
  "34": { pl: "An MRO can be made where the respondent's behaviour is intimidating, damaging or a breach of the peace.", el: ["That the behaviour is intimidating, damaging or a breach of the peace", "That an MRO is appropriate"], pen: "No penalty; it is the ground for an order.", aka: ["MRO grounds"] },
  "36": { pl: "The court can restrain the respondent's behaviour and contact.", el: ["That a restraint is needed"] },
  "37": { pl: "An MRO starts when served and lasts as the court sets.", el: ["That the order was served", "That a period was set"], aka: ["duration"] },
  "38": { pl: "An MRO application can be made by the protected person, a guardian or police.", el: ["That the applicant is one the section allows"] },
  "41": { el: ["That the respondent consents", "That the court fixes the order"], aka: ["consent order"] },
  "42": { pl: "If the applicant does not attend, the court can dismiss or adjourn.", el: ["That the applicant did not attend"] },
  "43": { pl: "At the final hearing the court makes the order it considers appropriate.", el: ["That the hearing was held", "That the grounds are proved"] },
  "44": { pl: "The registrar prepares and serves the final order.", el: ["That the final order was made"] },
  "44C": { pl: "The court can require a respondent who wants to cross-examine to do so in person or by affidavit.", el: ["That a party wants to cross-examine"] },
  "45": { pl: "The protected person, the person bound or police can apply to vary or cancel.", el: ["That the applicant is one the section allows"] },
  "45A": { pl: "The child welfare CEO can apply to vary or cancel when intervening.", el: ["That the CEO has intervened"] },
  "48A": { pl: "The protected person can apply to cancel an order without notice.", el: ["That the applicant is the protected person"] },
  "49A": { pl: "The court can correct clerical mistakes in an order.", el: ["That the order contains a mistake"] },
  "49C": { pl: "The court can allow a different order to be sought where the applicant mistook the type.", el: ["That the applicant made a mistake about the order type"] },
  "49D": { pl: "A registrar can convene a conference to narrow the issues before a hearing.", el: ["That a conference is requested or ordered"], aka: ["conference"], tr: "Mutual orders are gone from the Act, so a conference is now how overlapping claims get narrowed." },
  "50": { pl: "No order can be made against a child under 10.", el: ["That the respondent is under 10"] },
  "50A": { pl: "A final order against a child lasts 6 months.", el: ["That the order is against a child"] },
  "50C": { pl: "The child welfare CEO must be told before an FVRO or VRO is made against a child.", el: ["That the respondent is a child", "That the CEO was not told"] },
  "53": { pl: "A telephone order against a child is limited as the section sets.", el: ["That the order is against a child"] },
  "53D": { pl: "An unrepresented person cross-examines a child through the court.", el: ["That a party is unrepresented", "That the witness is a child"] },
  "53E": { pl: "What a child said can be given in evidence.", el: ["That the representation was made by a child", "That it is relevant"] },
  "53G": { pl: "The court must consider the child's care arrangements before making an order against a child.", el: ["That the order may affect care arrangements"] },
  "54": { pl: "A summons is served personally at least 7 days before the hearing.", el: ["That the summons was served", "That it was served late"] },
  "55": { el: ["That the order was made", "That it was served personally or as authorised"], aka: ["service"] },
  "57": { pl: "A copy of the document is enough for service if it is a true copy.", el: ["That the served document was a copy"] },
  "58": { pl: "A certificate of service proves service.", el: ["That a certificate was given"] },
  "59": { pl: "Police and the child welfare CEO are told when an order is served.", el: ["That the order was served on the person bound"] },
  "60": { pl: "The court can order another way of service where personal service is impractical.", el: ["That personal service is impractical"] },
  "61": { el: ["That an order bound you", "That you did something the order prohibited"], wear: WP, aka: ["breach", "breach of order"] },
  "61A": { pl: "A third breach within two years must usually mean prison.", el: ["That this is a third relevant offence within 2 years"], aka: ["repeat breach"] },
  "61B": { pl: "If the protected person helped the breach, that does not reduce the sentence.", el: ["That the protected person aided the breach"] },
  "61C": { pl: "The court must read the behaviour change report when sentencing a breach of an FVRO.", el: ["That a report under s 10V exists"] },
  "62": { pl: "It is a defence to show you were at mediation, court or acting in an emergency.", el: ["That you were doing one of the listed things"], aka: ["defence"] },
  "62A": { pl: "Police must investigate suspected family violence.", el: ["That family violence was suspected"] },
  "62B": { pl: "Police can enter and search where family violence is suspected.", el: ["That a suspicion was reasonable", "That entry was necessary"] },
  "62C": { pl: "Police must act on what they find, including making an order or charging.", el: ["That an investigation was done"] },
  "62F": { pl: "Police can hold the respondent while a phone hearing or police order is completed.", el: ["That an application or police order is under way", "That detention is needed"] },
  "63": { pl: "A court dealing with another matter can make a restraining order.", el: ["That the person is before the court for another matter"] },
  "63A": { pl: "An FVRO or VRO must be made where certain violent offences are charged.", el: ["That a violent personal offence is charged"] },
  "63C": { pl: "Criminal and civil liability continue alongside the order.", el: ["That a charge is also on foot"] },
  "65": { pl: "An order must not conflict with a Family Court order the court cannot adjust.", el: ["That a family order exists", "That the court cannot adjust it"] },
  "66": { pl: "The court must get information about existing family orders.", el: ["That an application was made"] },
  "68": { pl: "The court can extend an order to protect other people.", el: ["That another person needs protection"] },
  "69": { pl: "The court can order costs as it sees fair.", el: ["That costs are sought"] },
  "70": { pl: "The court can restrict who sees the protected person's identity.", el: ["That the person's identity is in a court document"] },
  "71": { pl: "The registrar tells the firearms branch when an order with a firearms restraint is made.", el: ["That the order includes a firearms restraint", "That notification was not given"] },
  "74A": { pl: "National-recognition DVOs cannot be registered under the old scheme.", el: ["That the order is an interstate DVO"] },
  "74B": { pl: "Orders registered before the national scheme keep their effect.", el: ["That the order was registered before commencement"] },
  "75": { pl: "An interstate order can be registered on application.", el: ["That the applicant is one the section allows"] },
  "76": { pl: "The registrar registers an interstate order.", el: ["That a valid application was made"] },
  "77": { pl: "A registered interstate order operates as an FVRO or VRO.", el: ["That the order is registered"] },
  "79A": { pl: "A New Zealand or foreign order can be recognised.", el: ["That the order is from a corresponding country"] },
  "79B": { pl: "An application can be made to register a foreign order.", el: ["That the applicant is one the section allows"] },
  "79C": { pl: "The registrar registers a foreign order.", el: ["That a valid application was made"] },
  "79D": { pl: "A registered foreign order operates as an FVRO or VRO.", el: ["That the order is registered"] },
};

const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
  runScripts: "dangerously", beforeParse(w) { w.scrollTo = () => {}; },
});
const path = "public/index.html";
let html = readFileSync(path, "utf8");
const rows = dom.window.eval("P").map((p) => {
  if (p.a !== "family") return p;
  const o = F[p.s.replace(/^s /, "")];
  if (!o) return p;
  return {
    ...p,
    pl: o.pl || p.pl,
    el: p.el && p.el.length ? p.el : o.el || [],
    pen: p.pen && !/^No penalty; it is an order-making/.test(p.pen) ? p.pen : o.pen || p.pen,
    wear: p.wear || o.wear || W,
    aka: o.aka || p.aka || [],
    ...(o.tr ? { tr: o.tr } : {}),
  };
});
const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
html = html.slice(0, start) + "const RAW=[\r\n" + rows.map((p) => JSON.stringify(p) + ",").join("\r\n") + html.slice(end);
writeFileSync(path, html);
const FA = rows.filter((p) => p.a === "family");
console.log("family", FA.length, "nopl", FA.filter((p) => !p.pl).length, "noel", FA.filter((p) => !p.el || !p.el.length).length, "nowear", FA.filter((p) => !p.wear).length);
console.log("unused keys", Object.keys(F).filter((k) => !FA.some((p) => p.s === "s " + k)).join(", ") || "none");
