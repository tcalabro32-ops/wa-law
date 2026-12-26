import { readFileSync, writeFileSync } from "node:fs";

const B = "Bring the bail papers, the charge and the prosecutor's objections.";
const S = "Bring the surety undertaking.";
const WEAR = "Bring the bail papers, the charge and the prosecutor's objections.";

const F = {
  "s 5": { pl: "If you are in custody you can have your bail considered quickly, and you must be brought before a court if bail is refused.", el: ["That you are in custody for an offence", "That your bail case has not been considered, or bail was refused"], pen: "No penalty; it sets your right to have bail considered.", wear: "Bring the bail papers and the charge." },
  "s 6": { el: ["That you were arrested or charged with an offence", "That you were not released without bail", "That the arresting officer did not consider bail"], pen: "No penalty; it sets the arresting officer's duty.", wear: "Bring the charge sheet and the police record." },
  "s 6A": { pl: "An authorised officer or justice can serve a summons or hearing notice and release you without bail.", el: ["That you are under arrest", "That the charge is indictable but not simple"], pen: "No penalty; it is a bail power.", wear: "Bring the notice or summons you were given." },
  "s 7": { el: ["That you have appeared in court for the offence", "That a judicial officer may order your detention"], pen: "No penalty; it sets the court's duty.", wear: "Bring the charge and any bail papers." },
  "s 7A": { pl: "The court can dispense with bail altogether and let you stay at liberty.", el: ["That the judicial officer has jurisdiction", "That dispensing with bail is proper"], pen: "No penalty; it removes the need for bail.", wear: "Bring the notice of the appearance." },
  "s 7B": { pl: "An adult charged with murder can apply to a Supreme Court judge for bail at any time before conviction.", el: ["That you are an adult charged with murder", "That you apply for bail"], pen: "No penalty; it is the murder bail procedure.", wear: "Bring the charge, any judge's decision and any new material." },
  "s 7C": { pl: "A child charged with murder must be taken before a Children's Court judge for bail.", el: ["That the accused is a child charged with murder"], pen: "No penalty; it is the murder bail procedure.", wear: "Bring the charge and any Children's Court papers." },
  "s 7D": { pl: "After the first bail decision the court can ask what has changed and adopt the earlier decision.", el: ["That bail has already been decided", "That you seek another decision"], pen: "No penalty; it governs later bail decisions.", wear: "Bring the previous bail decision and any new facts." },
  "s 7E": { pl: "If bail was refused for trial and the trial runs over a day, bail is only looked at again if you apply.", el: ["That bail was refused for trial", "That the trial has run past one day", "That you apply"], pen: "No penalty; it governs bail during a trial.", wear: "Bring the bail papers and the trial dates." },
  "s 8": { pl: "You must be given written information about the Act and a form to fill in before bail is considered.", el: ["That your bail is being considered", "That you were not given the information or form"], pen: "No penalty; it sets the information duty.", wear: "Bring the bail papers and the form." },
  "s 9": { pl: "A bail decision can be put off for up to 30 days to get more information.", el: ["That more information is needed", "That the deferral is within 30 days"], pen: "No penalty; it allows a short deferral.", wear: "Bring the charge and any information still needed." },
  "s 11": { pl: "Once bail is granted and the conditions are met you have a right to be released.", el: ["That bail was granted", "That the conditions before release were met", "That you were not released"], pen: "No penalty; it sets your right to release.", wear: "Bring the bail papers and the certificate." },
  "s 12": { pl: "Other statutory powers, such as forensic procedures, can keep you in custody despite your bail rights.", el: ["That another statutory power requires your custody"], pen: "No penalty; it limits the bail rights.", wear: "Bring the bail papers." },
  "s 13": { el: ["That the officer or court has jurisdiction for the appearance"], pen: "No penalty; it allocates the jurisdiction.", wear: "Bring the bail papers and the court listing." },
  "s 14": { pl: "A judge can grant, vary or revoke bail for any court, once.", el: ["That a judge exercises the power", "That the application is not a repeat without new facts"], pen: "No penalty; it sets a judge's power.", wear: "Bring the bail decision and any application." },
  "s 15": { pl: "Only a Supreme Court judge, or a Children's Court judge for a child, can grant bail for murder.", el: ["That the charge is murder"], pen: "No penalty; it fixes who may grant bail for murder.", wear: "Bring the charge and the bail decision." },
  "s 16": { el: ["That you were arrested on a warrant", "That you have not been brought before the court as commanded"], pen: "No penalty; it restricts bail on a warrant.", wear: "Bring the warrant and the charge." },
  "s 16A": { pl: "Where a serious offence is alleged while on bail or early release, only a magistrate or judge can grant bail.", el: ["That you were arrested in an urban area", "That the offence is serious", "That it is alleged to be while on bail or early release"], pen: "No penalty; it restricts who may grant bail.", wear: "Bring the charge and the bail papers." },
  "s 16B": { pl: "A person linked to terrorism can only be granted bail by a court with a judicial officer.", el: ["That you are linked to terrorism", "That bail is sought"], pen: "No penalty; it restricts who may grant bail.", wear: "Bring the charge and the terrorism link." },
  "s 17": { el: ["That a condition is imposed", "That the condition is more onerous than the public interest requires"], pen: "No penalty; it limits the conditions.", wear: "Bring the bail papers and any conditions." },
  "s 17AA": { pl: "The court must impose electronic monitoring in the cases the schedule requires.", el: ["That the clause 3F or 3G case applies"], pen: "No penalty; it makes monitoring mandatory.", wear: "Bring the bail papers and the order." },
  "s 20": { pl: "The court can suppress reports or sit in private at a bail hearing for a jury offence.", el: ["That the offence is triable by jury", "That publication would prejudice a party"], pen: "Penalty: $1 000 for publishing in breach of the order.", wear: "Bring the bail papers and the media order.", aka: ["suppression", "in camera"] },
  "s 22": { pl: "The court can take in information that would not be evidence at a trial.", el: ["That information is put before the court"], pen: "No penalty; it sets the evidence rule.", wear: "Bring the bail papers and any documents." },
  "s 23": { pl: "You do not have to fill in the bail form or give information.", el: ["That you are asked for information"], pen: "No penalty; it protects the accused.", wear: "Bring the form if you have it." },
  "s 25": { pl: "What you say for bail cannot be used against you at trial.", el: ["That the statement was made for a bail decision"], pen: "No penalty; it limits later use of the statement.", wear: "Bring the bail papers and the statement." },
  "s 28": { el: ["That you were released on bail", "That there is no signed undertaking"], pen: "No penalty; it defines the undertaking.", wear: "Bring the bail undertaking." },
  "s 29": { pl: "The undertaking can be signed before a list of court and police officials.", el: ["That the person is one the section lists"], pen: "No penalty; it lists who may take the undertaking.", wear: "Bring the bail papers." },
  "s 31": { pl: "The time or place for your appearance can be changed by the court.", el: ["That the appearance time or place is changed", "That the change is made under the section"], pen: "No penalty; it allows a change of listing.", wear: "Bring the undertaking and the listing." },
  "s 31A": { pl: "During a trial the court can add, change or cancel bail conditions.", el: ["That bail was granted for trial", "That the trial has run past one day"], pen: "No penalty; it allows amendments during trial.", wear: "Bring the undertaking and the amendment." },
  "s 33": { pl: "If you refuse to sign the undertaking the court can order you to sign, then deem it signed.", el: ["That bail was granted", "That you failed to sign"], pen: "No penalty; it enforces the undertaking.", wear: "Bring the bail papers and the order." },
  "s 34": { pl: "The undertaking ends on revocation, death, appearance, discharge or custody for another offence.", el: ["That one of the ending events happened"], pen: "No penalty; it sets when the undertaking ends.", wear: "Bring the undertaking." },
  "s 35": { pl: "A surety promises in writing to forfeit money if you fail to appear.", el: ["That a surety undertaking was signed"], pen: "No penalty; it defines the surety undertaking.", wear: S },
  "s 36": { pl: "A judicial officer, registrar, police officer or community services officer approves sureties.", el: ["That the person approved the surety"], pen: "No penalty; it names the approvers.", wear: S },
  "s 37": { el: ["That you are asked to be a surety", "That you were not given the notice or declaration"], pen: "No penalty; it requires the surety to be informed.", wear: "Bring the surety forms." },
  "s 38": { pl: "A person under 18, without enough assets, indemnified or in a family relationship can be disqualified as a surety.", el: ["That a disqualifying fact applies"], pen: "No penalty; it lists who cannot be a surety.", wear: "Bring the surety's financial details." },
  "s 39": { pl: "The approver weighs the surety's character, connection and ability to pay.", el: ["That the surety's suitability is in issue"], pen: "No penalty; it sets what the approver considers.", wear: "Bring the surety's details and references." },
  "s 46": { pl: "A surety can arrest you and hand you to police if they believe you will not appear or are breaching bail.", el: ["That you are on bail with a surety", "That the surety had reasonable grounds", "That delay would defeat the purpose"], pen: "No penalty; it gives the surety an arrest power.", wear: "Bring the surety undertaking and the bail papers." },
  "s 48": { pl: "A surety can apply to cancel their undertaking before the appearance date.", el: ["That you are a surety", "That the application is before the appearance"], pen: "No penalty; it lets a surety withdraw.", wear: S },
  "s 49": { pl: "The court can order the surety to pay the full amount unless there was reasonable cause.", el: ["That the accused failed to appear", "That the surety is liable"], pen: "No penalty; it enforces the surety's promise.", wear: "Bring the surety undertaking and the non-appearance record." },
  "s 50": { pl: "Indemnifying a surety secretly is an offence.", el: ["That an indemnity was agreed", "That you are a party to it"], aka: ["indemnifying a surety"], wear: "Bring the agreement and the undertaking." },
  "s 51": { pl: "Failing to appear, or to obey a bail condition, is an offence.", el: ["That a bail undertaking bound you", "That you failed to appear or obey a condition"], aka: ["fail to appear", "breach of bail"], wear: "Bring the bail undertaking and the non-appearance record." },
  "s 54": { el: ["That you are on bail", "That the relevant officer has reasonable grounds", "That you are brought before a judicial officer"], pen: "No penalty; it starts the show cause process.", wear: "Bring the bail papers and the grounds." },
  "s 55": { pl: "The court can revoke bail and remand you, or revoke and grant fresh bail.", el: ["That a ground under s 54 is established", "That revocation is appropriate"], pen: "No penalty; it sets the revocation power.", wear: "Bring the bail papers and the show cause record." },
  "s 57": { pl: "On a conviction under s 51 the court must order forfeiture unless hardship is shown.", el: ["That you were convicted under s 51", "That forfeiture is sought"], pen: "No penalty; it makes forfeiture follow the conviction.", wear: "Bring the undertaking and the conviction." },
  "s 58": { pl: "If you stay away for a year the money is forfeited automatically.", el: ["That a year passed after the appearance date", "That you were not arrested and did not appear"], pen: "No penalty; the money is forfeited.", wear: "Bring the undertaking and the arrest record." },
  "s 59A": { pl: "Where bail was dispensed with, police can bring you back before a judicial officer.", el: ["That bail was dispensed with", "That you are unlikely to appear"], pen: "No penalty; it allows reconsideration.", wear: "Bring the notice and the bail papers." },
  "s 59B": { el: ["That you failed to appear on bail or on a s 13A notice"], pen: "No penalty; it grounds the warrant.", aka: ["warrant", "absconding"], wear: "Bring the undertaking and the non-appearance record." },
  "s 60": { pl: "You and your surety must tell the court in writing if your address changes.", el: ["That the address on the papers changed", "That the change was not notified"], aka: ["change of address"], wear: "Bring the address details and the bail papers." },
  "s 61": { pl: "A person who arrests you must bring you before a court or bail officer promptly.", el: ["That you were arrested", "That the person wilfully failed to bring you before a court or officer"], aka: ["failure to bring before court"], wear: "Bring the arrest record and the times." },
  "s 62": { pl: "Knowingly or recklessly giving false information for bail or to be a surety is an offence.", el: ["That a statement was made for bail or surety approval", "That it was false in a material particular"], aka: ["false information"], wear: "Bring the statement and the application." },
  "s 64": { pl: "A certificate from a judicial officer or registrar proves whether you appeared.", el: ["That the certificate is signed by the officer or registrar"], pen: "No penalty; it sets how appearance is proved.", wear: "Bring the certificate." },
  "s 65": { pl: "A bail undertaking signed by a person under 18 binds them as an adult.", el: ["That the person was under 18 when signing"], pen: "No penalty; it sets the effect of a child's undertaking.", wear: "Bring the undertaking." },
  "Sch 1 Pt C cl 1A": { pl: "Defines child victim, family member, pending offence and relevant offence.", el: ["That one of the terms is in issue"], pen: "No penalty; it is a definition.", wear: "No papers needed.", aka: ["definitions"] },
  "Sch 1 Pt C cl 1": { el: ["That the accused is an adult", "That the risk questions apply"], pen: "No penalty; it sets the discretions.", wear: B },
  "Sch 1 Pt C cl 2": { pl: "A child has a right to bail unless a risk question is answered against them and no condition helps.", el: ["That the accused is a child", "That a risk question is answered against the child", "That no reasonable condition meets it"], pen: "No penalty; it sets the child's right to bail.", wear: "Bring the child's bail papers and a responsible person." },
  "Sch 1 Pt C cl 3": { pl: "The court weighs the evidence, the offence, the accused's conduct, background and bail history.", el: ["That the clause 1(a) risks are considered"], pen: "No penalty; it lists the matters to weigh.", wear: "Bring the bail papers and the record." },
  "Sch 1 Pt C cl 3AA": { pl: "For a sexual offence against a child the court must weigh the child's age, living arrangements and wellbeing.", el: ["That the offence is sexual against a child", "That the accused is an adult"], pen: "No penalty; it adds matters to weigh.", wear: "Bring the bail papers and the child victim's details." },
  "Sch 1 Pt C cl 3AB": { pl: "The prosecutor must tell the court if the child victim is worried about safety.", el: ["That the child victim expressed concern"], pen: "No penalty; it adds a duty on the prosecutor.", wear: "Bring the bail papers and the prosecutor's information." },
  "Sch 1 Pt C cl 3A": { el: ["That the offence is serious", "That it is alleged to be while on bail or early release", "That exceptional reasons exist"], pen: "No penalty; it sets the refusal rule.", wear: "Bring both sets of bail papers." },
  "Sch 1 Pt C cl 3B": { pl: "The court must check for breaches of a protective order before finding exceptional reasons.", el: ["That a protective order applied", "That a breach is alleged"], pen: "No penalty; it sets how exceptional reasons are tested.", wear: "Bring the protective order and any breach record." },
  "Sch 1 Pt C cl 3C": { pl: "Bail for murder starts from refusal unless exceptional reasons exist.", el: ["That the charge is murder", "That exceptional reasons exist"], pen: "No penalty; it sets the refusal rule.", wear: "Bring the charge and any reasons." },
  "Sch 1 Pt C cl 3D": { pl: "Bail for breaching a supervision order needs exceptional reasons.", el: ["That the offence is against s 80(1) of the High Risk Serious Offenders Act", "That exceptional reasons exist"], pen: "No penalty; it sets the refusal rule.", wear: "Bring the supervision order and the breach record." },
  "Sch 1 Pt C cl 3E": { pl: "A person linked to terrorism needs exceptional reasons for bail.", el: ["That the accused is linked to terrorism", "That exceptional reasons exist"], pen: "No penalty; it sets the refusal rule.", wear: "Bring the charge and the control order." },
  "Sch 1 Pt C cl 3F": { el: ["That the accused is a serial family violence offender", "That the offence is category B", "That exceptional reasons exist"], pen: "No penalty; it restricts bail for repeat family violence.", wear: "Bring the FVRO and the charge." },
  "Sch 1 Pt C cl 3G": { pl: "If an FVRO binds the accused and the victim is protected by it, only a judicial officer can grant bail.", el: ["That an FVRO binds the accused", "That the protected person is the victim"], pen: "No penalty; it restricts who may grant bail.", wear: "Bring the FVRO and the charge." },
  "Sch 1 Pt C cl 5": { pl: "An appellant awaiting an appeal is treated as awaiting an appearance before conviction.", el: ["That the person is awaiting appeal proceedings"], pen: "No penalty; it treats appeals like other appearances.", wear: "Bring the appeal papers." },
  "Sch 1 Pt C cl 6": { pl: "A person in custody for a possible breach of a community order is treated as not convicted.", el: ["That the person is in custody for the breach"], pen: "No penalty; it sets how the person is treated.", wear: "Bring the order and the breach." },
  "Sch 1 Pt C cl 7": { pl: "Bail for a first appearance must bring it on within 30 days.", el: ["That bail is fixed for an initial appearance", "That the date is more than 30 days away"], pen: "No penalty; it sets the 30-day limit.", wear: "Bring the bail papers." },
  "Sch 1 Pt C cl 8": { pl: "Bail after an adjournment must be within 30 days unless the accused consents.", el: ["That proceedings were adjourned", "That the date is more than 30 days away", "That there is no consent"], pen: "No penalty; it sets the 30-day limit.", wear: "Bring the bail papers." },
  "Sch 1 Pt C cl 9": { pl: "Sundays and public holidays count in the 30 days.", el: ["That the period is counted"], pen: "No penalty; it sets how the period is counted.", wear: "No papers needed." },
  "Sch 1 Pt D cl 1": { pl: "The court can require forfeiture money, sureties, security or title documents.", el: ["That a condition is desirable to secure the undertaking"], pen: "No penalty; it is a conditions power.", wear: "Bring the bail papers and the proposed conditions." },
  "Sch 1 Pt D cl 2": { pl: "The court can impose conduct, residence and reporting conditions to answer the bail risks.", el: ["That a condition answers a risk in subclause (2)"], pen: "No penalty; it is a conditions power.", wear: "Bring the bail papers and the proposed conditions." },
  "Sch 1 Pt D cl 3": { pl: "Home detention keeps you at a set address unless work, medical or other approved reasons apply.", el: ["That the accused is 17 or over", "That a community corrections report says home detention is suitable"], pen: "No penalty; it is a conditions power.", wear: "Bring the community corrections report and the address." },
  "Sch 1 Pt E cl 1": { pl: "Electronic monitoring is mandatory in the family violence bail cases unless exceptional circumstances exist.", el: ["That bail is granted under clause 3F(2) or 3G(3)", "That monitoring is imposed"], pen: "No penalty; it is a conditions power.", wear: "Bring the bail papers and the monitoring order." },
};

// Read the bail records from the data file
const bailRecords = JSON.parse(readFileSync("public/data/bail.json", "utf8"));

// Update records with plain text fields
const updatedRecords = bailRecords.map(record => {
  const section = record.s;
  const override = F[section];
  
  if (override) {
    return {
      ...record,
      pl: override.pl || record.pl || "",
      el: record.el && record.el.length ? record.el : override.el || [],
      pen: override.pen || record.pen || "",
      wear: record.wear || override.wear || WEAR,
      aka: override.aka || record.aka || []
    };
  }
  
  // For records without overrides, ensure they have default values
  return {
    ...record,
    pl: record.pl || "",
    el: record.el || [],
    pen: record.pen || "",
    wear: record.wear || WEAR,
    aka: record.aka || []
  };
});

// Save the updated records
writeFileSync("public/data/bail.json", JSON.stringify(updatedRecords, null, 2));
console.log("Updated", updatedRecords.length, "bail records with plain text");

// Also update the main index.html file
const allDataFiles = [
  "criminal", "traffic", "family", "bail", "tenancy", "consumer", 
  "work", "debt", "courts", "government", "health", "housing", "land"
];

let allRecords = [];
for (const area of allDataFiles) {
  if (area === "bail") {
    allRecords = allRecords.concat(updatedRecords);
  } else {
    const areaRecords = JSON.parse(readFileSync(`public/data/${area}.json`, "utf8"));
    allRecords = allRecords.concat(areaRecords);
  }
}

// Write back to the main index.html file
const html = readFileSync("public/index.html", "utf8");
const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
const rawLines = allRecords.map(p => JSON.stringify(p) + ",");
const newHtml = html.slice(0, start) + "const RAW=[\n" + rawLines.join("\n") + html.slice(end);
writeFileSync("public/index.html", newHtml);

console.log("Updated index.html with", allRecords.length, "records");

// Show statistics
const A = updatedRecords;
console.log("bail", A.length, "nopl", A.filter((p) => !p.pl).length, "noel", A.filter((p) => !p.el || !p.el.length).length, "nowear", A.filter((p) => !p.wear).length, "nopen", A.filter((p) => !p.pen).length);
console.log("keys not found", Object.keys(F).filter((k) => !updatedRecords.some((p) => p.s === k)).join(", ") || "none");