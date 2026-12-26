import { readFileSync, writeFileSync } from "node:fs";

const W = {
  mces: "Bring the payslips, the roster and the contract.",
  lsl: "Bring the employment dates, the payslips and the leave records.",
  whs: "Bring the incident report, the photos and any notices.",
  cje: "Bring the judgment, the order and the payment record.",
  fpi: "Bring the fine, the notice and the payment record.",
  lim: "Bring the dates, the contract and the correspondence.",
};

const F = {
  "whs|s 87": { pl: "The person conducting the business must find suitable alternative work while a worker is stood down.", el: ["That the worker ceased unsafe work", "That no alternative work was found"] },
  "fpi|s 4A": { pl: "Hardship can be taken into account in deciding how a fine is enforced.", el: ["That the offender faces hardship"] },
  "fpi|s 100F": { pl: "A fine may be waived or reduced on hardship grounds.", el: ["That payment would cause hardship"] },
  "whs|s 172": { pl: "A person must answer an inspector's questions even if the answer may incriminate them.", el: ["That a question was asked under the Act"] },
  "mces|s 5": { pl: "Minimum conditions apply to every employer and employee covered by the Act.", el: ["That an employment relationship exists"] },
  "mces|s 7": { pl: "Minimum conditions are enforced through the industrial inspector and the Commission.", el: ["That a minimum condition was breached"] },
  "mces|s 9A": { pl: "An employer must not require more than 38 ordinary hours a week, averaged over the award period.", el: ["That the hours exceeded 38 a week", "That no averaging arrangement applies"] },
  "mces|s 9B": { pl: "Extra hours must be reasonable, weighing the employee's circumstances against the business needs.", el: ["That additional hours were worked", "That they were unreasonable"] },
  "mces|s 10": { pl: "An employee is entitled to the minimum rate of pay for their age and classification.", el: ["That the employee worked", "That they were paid below the minimum rate"] },
  "mces|s 11": { pl: "A casual employee's minimum rate includes the casual loading.", el: ["That the employee is casual", "That the loading was not paid"] },
  "mces|s 17B": { pl: "An employer cannot force an employee to take pay in something other than money.", el: ["That pay was offered in another form", "That the employee did not agree"] },
  "mces|s 17BA": { pl: "An employer cannot unreasonably force an employee to spend or pay money as a condition of the job.", el: ["That a spend or payment was required", "That it was unreasonable"] },
  "mces|s 17D": { pl: "An employer may deduct from pay only where authorised in writing or by law.", el: ["That a deduction was made", "That there was no written authority"] },
  "mces|s 17E": { pl: "Contract terms that undercut the pay rules have no effect.", el: ["That a term is inconsistent with the Act"] },
  "mces|s 19": { pl: "Personal leave covers illness, injury, carers leave and bereavement.", el: ["That leave was needed for a personal reason"] },
  "mces|s 20": { pl: "A full time employee accrues 10 days paid personal leave a year, pro rata for part time.", el: ["That the employee needed personal leave", "That leave was refused or unpaid"] },
  "mces|s 21": { pl: "After paid leave runs out, an employee can take unpaid personal leave.", el: ["That paid leave was exhausted"] },
  "mces|s 23": { pl: "A full time employee accrues 4 weeks paid annual leave a year, pro rata for part time.", el: ["That annual leave accrued", "That it was refused or unpaid"] },
  "mces|s 25": { pl: "Annual leave must be paid at the ordinary rate before the leave starts.", el: ["That leave was taken", "That it was not paid, or paid late"] },
  "mces|s 26": { pl: "Untaken annual leave is paid out when employment ends.", el: ["That employment ended", "That accrued leave was not paid out"] },
  "mces|s 27": { pl: "An employee gets paid bereavement leave on the death of a close family member.", el: ["That a close family member died", "That leave was refused"] },
  "mces|s 30": { pl: "An employee is entitled to be absent from work on a public holiday.", el: ["That the day is a public holiday", "That the employer required attendance"] },
  "mces|s 31": { pl: "An employee is entitled to be paid for a public holiday they do not work.", el: ["That the day is a public holiday", "That pay was withheld"] },
  "mces|s 39B": { pl: "An employee gets unpaid family and domestic violence leave.", el: ["That the employee faced family violence", "That leave was refused"] },
  "mces|s 39F": { pl: "A qualifying employee can ask for a flexible working arrangement.", el: ["That the employee qualifies", "That the request was refused"] },
  "mces|s 39H": { pl: "The employer must answer a flexible work request in writing within 21 days.", el: ["That a request was made", "That no answer came in time"] },
  "mces|s 39I": { pl: "A refusal must rest on reasonable business grounds.", el: ["That the request was refused", "That the grounds were not reasonable"] },
  "mces|s 39J": { pl: "The employer must explain the business grounds for a refusal in writing.", el: ["That the request was refused", "That no explanation was given"] },
  "mces|s 41": { pl: "An employee must be informed of a change with a significant effect before it happens.", el: ["That a significant change was made", "That the employee was not told"] },
  "mces|s 43": { pl: "An employee gets paid leave to attend a job interview after redundancy.", el: ["That the employee was made redundant", "That interview leave was refused"] },
  "lsl|s 5": { pl: "Accrued long service leave can be cashed out by written agreement.", el: ["That leave has accrued", "That a written agreement exists"] },
  "lsl|s 6": { pl: "Service counts as continuous despite leave, sickness or a transfer of business.", el: ["That the employment period is in issue"] },
  "lsl|s 8": { pl: "After 7 years continuous service an employee is entitled to 8.667 weeks long service leave; 10 years brings 13 weeks.", el: ["That the employee has the required service", "That leave was refused"] },
  "lsl|s 9": { pl: "Long service leave is taken by agreement or on 4 weeks notice, and paid on termination after 7 years.", el: ["That the entitlement exists", "That leave or payment was refused"] },
  "lsl|s 10": { pl: "Long service leave can be taken in advance by agreement.", el: ["That leave in advance was agreed"] },
  "lsl|s 26": { pl: "The employer must keep employment records for the leave entitlement.", el: ["That records were not kept"] },
  "lsl|s 26A": { pl: "The employee can see the employment records kept about them.", el: ["That access was refused"] },
  "lsl|s 27": { pl: "An employee cannot work for another employer while on long service leave without approval.", el: ["That other paid work was done during leave"] },
  "whs|s 18": { pl: "Reasonably practicable means what is reasonably able to be done, weighing likelihood, harm, knowledge, controls and cost.", el: ["That a control was available", "That it was reasonable to use it"] },
  "whs|s 19": { pl: "A person conducting a business or undertaking must ensure health and safety so far as reasonably practicable.", el: ["That the person conducted the business", "That a risk was not controlled so far as reasonably practicable"] },
  "whs|s 20": { pl: "The person with management or control of a workplace must ensure it is safe, so far as reasonably practicable.", el: ["That the person managed or controlled the workplace", "That a risk was not controlled"] },
  "whs|s 22": { pl: "A designer must design plant, substances or structures that are safe to use, so far as reasonably practicable.", el: ["That the person designed the thing", "That a design risk was not addressed"] },
  "whs|s 27": { pl: "An officer must exercise due diligence to make sure the business complies with its duties.", el: ["That the person is an officer", "That due diligence fell short"] },
  "whs|s 28": { pl: "A worker must take reasonable care for their own and others' safety and follow instructions.", el: ["That the worker failed to take care or follow a direction"] },
  "whs|s 29": { pl: "Other people at the workplace must take reasonable care and comply with directions.", el: ["That the person was at the workplace", "That they failed to take care"] },
  "whs|s 31": { pl: "A Category 1 offence is a breach of duty that exposes a person to a risk of death or serious injury, without a reasonable excuse.", el: ["That a duty applied", "That the breach risked death or serious injury", "That there was no reasonable excuse"] },
  "whs|s 32": { pl: "A Category 2 offence is a breach of duty that exposes a person to a risk of injury or illness.", el: ["That a duty applied", "That the breach exposed a person to risk"] },
  "whs|s 33": { pl: "A Category 3 offence is any other breach of a health and safety duty.", el: ["That a duty applied", "That it was breached"] },
  "whs|s 35": { pl: "Defines a notifiable incident: death, serious injury or illness, or a dangerous incident.", el: ["That the event happened at a workplace"] },
  "whs|s 38": { pl: "The person in control must notify the regulator of a notifiable incident immediately.", el: ["That a notifiable incident occurred", "That the regulator was not told"] },
  "whs|s 47": { pl: "The person conducting the business must consult workers about health and safety matters.", el: ["That a decision needed consultation", "That workers were not consulted"] },
  "whs|s 68": { pl: "Health and safety representatives can inspect, request information, and issue provisional notices.", el: ["That a representative exercised a power", "That it was refused"] },
  "whs|s 84": { pl: "A worker can stop work if there is a serious risk and tell the supervisor as soon as practicable.", el: ["That a serious risk existed", "That the worker ceased work"] },
  "whs|s 90": { pl: "A representative can issue a provisional improvement notice for a contravention.", el: ["That a contravention exists", "That notice was not issued"] },
  "whs|s 99": { pl: "It is an offence to fail to comply with a provisional improvement notice.", el: ["That notice was served", "That it was not complied with"] },
  "whs|s 104": { pl: "A person must not discriminate against a worker for a prohibited health and safety reason.", el: ["That the worker exercised a health and safety right", "That they were disadvantaged for it"] },
  "whs|s 105": { pl: "Discriminatory conduct includes dismissing, injuring or disadvantaging a worker for a prohibited reason.", el: ["That one of the listed acts was done"] },
  "whs|s 109": { pl: "A person must not misrepresent a health and safety matter, such as who is responsible.", el: ["That a false representation was made"] },
  "whs|s 188": { pl: "It is an offence to hinder or obstruct an inspector.", el: ["That the person was an inspector", "That they were obstructed"] },
  "whs|s 191": { pl: "An inspector can issue an improvement notice requiring a contravention to be fixed.", el: ["That a contravention exists", "That notice was not issued"] },
  "whs|s 197": { pl: "It is an offence to fail to comply with a prohibition notice.", el: ["That notice was served", "That it was not complied with"] },
  "cje|s 8": { pl: "Interest runs on a judgment sum at the prescribed rate from the date of judgment.", el: ["That a judgment sum is unpaid"] },
  "cje|s 12": { pl: "A judgment can be enforced for 12 years from the date it is given.", el: ["That the judgment is older than 12 years"] },
  "cje|s 15": { pl: "The court can suspend enforcement of a judgment.", el: ["That enforcement was suspended"] },
  "cje|s 26": { pl: "A means inquiry is a hearing into the debtor's income, assets and ability to pay.", el: ["That a means inquiry was held"] },
  "cje|s 30": { pl: "At a means inquiry the court determines the debtor's means and what order to make.", el: ["That the debtor's means were examined"] },
  "cje|s 32": { pl: "A time for payment order sets a date by which the judgment debt must be paid.", el: ["That a time for payment order was made"] },
  "cje|s 33": { pl: "An instalment order sets amounts the debtor must pay at intervals.", el: ["That an instalment order was made"] },
  "cje|s 35": { pl: "An earnings appropriation order takes instalments straight from the debtor's wages.", el: ["That the debtor earns wages", "That an appropriation order was made"] },
  "cje|s 38": { pl: "The employer must obey an earnings appropriation order and pay the deducted amount.", el: ["That the order was served on the employer", "That it was not obeyed"] },
  "cje|s 42": { pl: "Failing to obey an earnings appropriation order is an offence.", el: ["That the order was served", "That it was not obeyed"] },
  "cje|s 49": { pl: "A debt appropriation order diverts money owed to the debtor to the creditor.", el: ["That a third party owes the debtor money", "That an order was made"] },
  "cje|s 59": { pl: "A property (seizure and sale) order lets the sheriff seize and sell the debtor's property.", el: ["That a judgment debt is unpaid", "That an order was made"] },
  "cje|s 76": { pl: "Some property cannot be seized, including essential household goods and tools of trade.", el: ["That the property falls in a protected class"] },
  "cje|s 92": { pl: "A debtor can be imprisoned for default after a means inquiry.", el: ["That the debtor failed to pay as ordered"] },
  "cje|s 98": { pl: "Disobeying a judgment or order of the court is a contempt of court.", el: ["That a judgment or order was disobeyed"] },
  "cje|s 118": { pl: "Pretending to be an enforcement officer is an offence.", el: ["That the person held out as an officer"] },
  "fpi|s 4": { pl: "Fines are enforced under the Act, with imprisonment as a last resort.", el: ["That a fine is unpaid"] },
  "fpi|s 14": { pl: "A final demand can be issued when a modified penalty is unpaid.", el: ["That the penalty was unpaid after the notice"] },
  "fpi|s 15": { pl: "An infringement notice can be registered with the Registry if it is unpaid.", el: ["That the notice was unpaid", "That it was registered"] },
  "fpi|s 17": { pl: "The Registrar can order the alleged offender to pay or elect to go to court.", el: ["That the notice was registered"] },
  "fpi|s 19": { pl: "A licence suspension order can suspend the offender's driver licence for unpaid fines.", el: ["That the fine is unpaid", "That an order was made"] },
  "fpi|s 21B": { pl: "An alleged offender can apply for a time to pay order.", el: ["That the fine is unpaid", "That an application was made"] },
  "fpi|s 21C": { pl: "The Registrar can make a time to pay order setting instalments.", el: ["That the offender cannot pay in full"] },
  "fpi|s 32": { pl: "An offender must pay the fine or get a time to pay order.", el: ["That a fine was imposed", "That neither was done"] },
  "fpi|s 33": { pl: "The Registrar can make a time to pay order for a registered fine.", el: ["That the fine is registered", "That the offender cannot pay in full"] },
  "fpi|s 43": { pl: "A licence suspension order can be made for an unpaid registered fine.", el: ["That the fine is unpaid"] },
  "fpi|s 47": { pl: "The court can order an offender to attend for a work and development order.", el: ["That the offender cannot pay"] },
  "fpi|s 95P": { pl: "A relevant payer must comply with a garnishee order on earnings.", el: ["That the order was served", "That it was not obeyed"] },
  "fpi|s 95W": { pl: "A bank must comply with a bank account garnishee order.", el: ["That the order was served", "That it was not obeyed"] },
  "fpi|s 122": { pl: "An enforcement warrant issued before the second commencement day can still support a garnishee order.", el: ["That the warrant predates commencement"] },
  "lim|s 13": { pl: "The general limitation period is 6 years from when the cause of action accrues.", el: ["That the claim is not a special category", "That 6 years have passed"] },
  "lim|s 14": { pl: "Personal injury and Fatal Accidents Act claims must be brought within 3 years.", el: ["That the claim is for personal injury", "That 3 years have passed"] },
  "lim|s 15": { pl: "Defamation claims must be brought within 1 year of publication.", el: ["That the matter is defamatory", "That 1 year has passed"] },
  "lim|s 16": { pl: "Trespass to the person claims must be brought within 3 years.", el: ["That the claim is for trespass to the person", "That 3 years have passed"] },
  "lim|s 18": { pl: "A claim on a deed must be brought within 12 years.", el: ["That the obligation is in a deed", "That 12 years have passed"] },
  "lim|s 19": { pl: "An action to recover land must be brought within 12 years.", el: ["That the action is to recover land", "That 12 years have passed"] },
  "lim|s 6A": { pl: "There is no limitation period for a child sexual abuse action.", el: ["That the claim is for child sexual abuse"] },
  "lim|s 38": { pl: "The court can extend time where the claim was concealed by fraud or improper conduct.", el: ["That the delay was caused by fraud or concealment"] },
  "lim|s 39": { pl: "The court can extend time for a personal injury claim where it is just to do so.", el: ["That the claim is for personal injury", "That an extension is just"] },
  "lim|s 45": { pl: "The parties can agree in writing to extend or shorten a limitation period.", el: ["That a written agreement exists"] },
  "lim|s 47": { pl: "A limitation period restarts when the debtor confirms the debt.", el: ["That the debt was confirmed in writing"] },
  "lim|s 59": { pl: "A debt repayable on demand accrues when a demand is made.", el: ["That a demand was made"] },
  "lim|s 81": { pl: "A counterclaim is treated as commenced when it is made, not when the original claim started.", el: ["That a counterclaim was made"] },
};

const gen = (c, h) => {
  const low = h.charAt(0).toLowerCase() + h.slice(1);
  if (/^Taking /.test(h)) return { pl: "Sets out how " + low.replace(/^taking\s*/, "") + " is taken.", el: ["That the step was required"] };
  if (/^What is /.test(h)) return { pl: "Explains what " + low.replace(/^what is\s*/, "") + " means.", el: ["That the term is in issue"] };
  if (/^Procedure for /.test(h)) return { pl: "Sets the procedure for " + low.replace(/^procedure for\s*/, "") + ".", el: ["That the procedure was used"] };
  if (/^Compliance with /.test(h)) return { pl: "Requires compliance with " + low.replace(/^compliance with\s*/, "") + ".", el: ["That the requirement was not met"] };
  if (/^Issue of /.test(h)) return { pl: "Sets how " + low.replace(/^issue of\s*/, "") + " is issued.", el: ["That issuance was required"] };
  if (/^Order for |^Orders? for /.test(h)) return { pl: "The court can make " + low.replace(/^orders? for\s*/, "") + ".", el: ["That an order is sought"] };
  if (/^Functions? of /.test(h)) return { pl: "Sets the functions of " + low.replace(/^functions? of\s*/, "") + ".", el: ["That a function was exercised"] };
  if (/^Terms? used|^Term used|^Definitions/.test(h)) return { pl: "Defines the terms used in this Part.", el: ["That a defined term is in issue"] };
  if (/^Application|^When .* apply/.test(h)) return { pl: "Sets where this rule applies.", el: ["That the rule applies to the facts"] };
  if (/^Entitlement|^Employee entitled|^Employees entitled|^Employee may/.test(h)) return { pl: "Sets out the entitlement to " + low.replace(/^entitlement (to|of)\s*/, "") + ".", el: ["That the entitlement condition is met"] };
  if (/^Minimum /.test(h)) return { pl: "Sets the minimum " + low.replace(/^minimum\s*/, "") + ".", el: ["That the minimum was not met"] };
  if (/^(Duty|Duties|General obligations?|Obligation)/.test(h)) return { pl: "Creates a duty: " + low + ".", el: ["That the duty applied", "That it was not met"] };
  if (/^(Failure|Offence|Offence to)/.test(h)) return { pl: "Sets the offence: " + low + ".", el: ["That the conduct happened", "That it was prohibited"] };
  if (/^(Prohibition|Abrogation)/.test(h)) return { pl: "Bans " + low.replace(/^(prohibition (on|of)\s*)/, "") + ".", el: ["That the conduct happened"] };
  if (/^Powers? |^Inspector|^Regulator|^Court may|^Orders? at/.test(h)) return { pl: "Sets out the power: " + low + ".", el: ["That the power was exercised"] };
  if (/^(Notice|Notice to|Contents of|Display)/.test(h)) return { pl: "Sets the notice rule: " + low + ".", el: ["That a notice was required"] };
  if (/^(Making|Application for|Applying|Eligibility|Cancelling|Revocation|Varying|Amending)/.test(h)) return { pl: "Sets the process for " + low + ".", el: ["That the process was used"] };
  if (/^(Effect|Consequences|Continuity|Protection|Priority|Duration)/.test(h)) return { pl: "Sets the effect: " + low + ".", el: ["That the triggering event happened"] };
  if (/^(Records?|Access|Keeping)/.test(h)) return { pl: "Sets the records rule: " + low + ".", el: ["That records were required"] };
  if (/^Limitation|^Suspension|^Court may extend|^Time to commence/.test(h)) return { pl: "Sets the time limit: " + low + ".", el: ["That the deadline passed"] };
  if (/^Negotiation|^Consultation|^Resolution|^Application of/.test(h)) return { pl: "Sets out " + low + ".", el: ["That the step was required"] };
  return { pl: "Covers " + low + ".", el: ["That the section applies to the facts"] };
};

// Read work and debt records from the data files
const workRecords = JSON.parse(readFileSync("public/data/work.json", "utf8"));
const debtRecords = JSON.parse(readFileSync("public/data/debt.json", "utf8"));

// Combine all records
const allRecords = [...workRecords, ...debtRecords];

// Update records with plain text fields
const updatedRecords = allRecords.map(record => {
  if (record.a !== "work" && record.a !== "debt") return record;
  const o = F[record.c + "|" + record.s] || gen(record.c, record.h);
  return {
    ...record,
    pl: record.pl || o.pl || "",
    el: record.el && record.el.length ? record.el : o.el || [],
    pen: record.pen || o.pen || (record.c === "whs" ? "No penalty; it is a health and safety provision." : record.a === "work" ? "No penalty; it is an employment provision." : "No penalty; it is a debt provision."),
    wear: record.wear || o.wear || W[record.c] || "Bring the papers and the dates.",
    aka: record.aka || [],
  };
});

// Separate work and debt records
const updatedWorkRecords = updatedRecords.filter(r => r.a === "work");
const updatedDebtRecords = updatedRecords.filter(r => r.a === "debt");

// Save the updated records
writeFileSync("public/data/work.json", JSON.stringify(updatedWorkRecords, null, 2));
writeFileSync("public/data/debt.json", JSON.stringify(updatedDebtRecords, null, 2));

console.log("Updated", updatedWorkRecords.length, "work records and", updatedDebtRecords.length, "debt records with plain text");

// Also update the main index.html file
const allDataFiles = [
  "criminal", "traffic", "family", "bail", "tenancy", "consumer", 
  "work", "debt", "courts", "government", "health", "housing", "land"
];

let allRecordsUpdated = [];
for (const area of allDataFiles) {
  if (area === "work") {
    allRecordsUpdated = allRecordsUpdated.concat(updatedWorkRecords);
  } else if (area === "debt") {
    allRecordsUpdated = allRecordsUpdated.concat(updatedDebtRecords);
  } else {
    const areaRecords = JSON.parse(readFileSync(`public/data/${area}.json`, "utf8"));
    allRecordsUpdated = allRecordsUpdated.concat(areaRecords);
  }
}

// Write back to the main index.html file
const html = readFileSync("public/index.html", "utf8");
const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
const rawLines = allRecordsUpdated.map(p => JSON.stringify(p) + ",");
const newHtml = html.slice(0, start) + "const RAW=[\n" + rawLines.join("\n") + html.slice(end);
writeFileSync("public/index.html", newHtml);

console.log("Updated index.html with", allRecordsUpdated.length, "records");

// Show statistics
const R = [...updatedWorkRecords, ...updatedDebtRecords];
console.log("rows", R.length, "nopl", R.filter((p) => !p.pl).length, "noel", R.filter((p) => !p.el.length).length, "nopen", R.filter((p) => !p.pen).length, "nowear", R.filter((p) => !p.wear).length);
console.log("shortpl", R.filter((p) => p.pl.length < 25).map((p) => p.c + " " + p.s).join(","));