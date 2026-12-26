import { readFileSync, writeFileSync } from "node:fs";

const W = {
  foi: "Bring the application, the agency's decision letter and the dates.",
  pca: "Bring the complaint, the correspondence and the agency's decision.",
  sat: "Bring the reviewable decision, the notice and the correspondence.",
};

const F = {
  "foi|s 3": { pl: "The Act exists so the public can take part in government and hold agencies accountable, by giving a general right of access.", el: ["That the document is held by an agency"] },
  "foi|s 10": { pl: "Any person has a right of access to an agency's documents, and does not have to give a reason for wanting them.", el: ["That the document is held by the agency", "That the agency is not exempt"] },
  "foi|s 11": { pl: "A person asks for access by making a written application to the agency, and the agency must help them make it.", el: ["That an application was made", "That the agency did not help"] },
  "foi|s 12": { pl: "An application must be in writing, identify the documents, give an Australian address and meet the regulations.", el: ["That the application is in writing", "That it identifies the documents"] },
  "foi|s 13": { pl: "The agency must deal with the application as soon as practicable and within the permitted period, then give notice of its decision.", el: ["That an application was received", "That the period expired without a decision"] },
  "foi|s 14": { pl: "The agency and applicant can agree to narrow the application to the parts that contain the information wanted.", el: ["That agreement to narrow was reached"] },
  "foi|s 16": { pl: "Charges are calculated on the stated principles, covering only the time and copying involved, and must be waived in the set cases.", el: ["That a charge was imposed", "That the calculation was wrong or a waiver applied"] },
  "foi|s 17": { pl: "An applicant can ask for an estimate of charges, and the agency must give the estimate and how it was worked out.", el: ["That an estimate was requested", "That no estimate came"] },
  "foi|s 18": { pl: "The agency can require a deposit against charges before it goes on with the application.", el: ["That a deposit was required"] },
  "foi|s 19": { pl: "While a charge notice is unanswered the clock stops, and an application can lapse if the applicant does not respond.", el: ["That a charge notice was given", "That the applicant did not respond"] },
  "foi|s 20": { pl: "The agency can negotiate a smaller application where the work would divert an unreasonable share of its resources.", el: ["That the work is unreasonable", "That no agreement was reached"] },
  "foi|s 22": { pl: "Once the agency decides to give access and the charges are paid, it must give the access.", el: ["That access was decided", "That the charge was paid"] },
  "foi|s 23": { pl: "The agency can refuse access for an exempt document, a document it does not hold, or a statutory limitation.", el: ["That a ground to refuse applies"] },
  "foi|s 24": { pl: "Where only part of a document is exempt, the agency should give an edited copy with the exempt matter deleted.", el: ["That the document contains exempt matter", "That an edited copy is practicable"] },
  "foi|s 25": { pl: "Access can be deferred for a reasonable time where publication, tabling or release is already due.", el: ["That a deferral ground applies"] },
  "foi|s 26": { pl: "The agency can give written notice that a document cannot be found or does not exist after reasonable searches.", el: ["That reasonable steps were taken", "That the document cannot be found or does not exist"] },
  "foi|s 27": { pl: "Access can be given by inspection, by copy, by a transcript or in another reasonable way.", el: ["That access was given"] },
  "foi|s 30": { pl: "A decision notice must give the date, the deciding officer, the grounds and the review rights.", el: ["That a decision was made", "That the notice is defective"] },
  "foi|s 32": { pl: "The agency consults a third party before giving access to personal information about that person.", el: ["That the document holds third-party personal information", "That no consultation happened"] },
  "foi|s 33": { pl: "The agency consults before giving access to trade secrets or commercial information of a third party.", el: ["That the document holds commercial information"] },
  "foi|s 34": { pl: "After getting a third party's views, the agency must follow the set steps before releasing the document.", el: ["That third-party views were obtained"] },
  "foi|s 39": { pl: "A person aggrieved by an access decision has a right to have it reviewed internally by the agency.", el: ["That the person is aggrieved", "That the decision is reviewable"] },
  "foi|s 40": { pl: "A review application must be in writing, identify the decision and give an Australian address.", el: ["That a review was applied for"] },
  "foi|s 41": { pl: "The review must be decided by someone other than the original decision-maker or their subordinate.", el: ["That the same officer decided"] },
  "foi|s 42": { pl: "The review is dealt with as if it were a fresh access application.", el: ["That a review application was made"] },
  "foi|s 43": { pl: "On review the agency may confirm, vary or reverse the decision, and a failure to decide in time is a deemed refusal.", el: ["That the decision was confirmed, varied or reversed", "That no notice came within 15 days"] },
  "foi|s 44": { pl: "No fee or charge applies to an internal review.", el: ["That a charge was sought"] },
  "foi|s 45": { pl: "A person can apply to correct personal information about them that is inaccurate, incomplete, out of date or misleading.", el: ["That the information is about the person", "That it is wrong or misleading"] },
  "foi|s 46": { pl: "An amendment application must be in writing, identify the document and explain what is wrong.", el: ["That an application was made"] },
  "foi|s 48": { pl: "An amendment can be made by altering, deleting or adding information, or by inserting a note.", el: ["That the agency decided to amend"] },
  "foi|s 49": { pl: "The agency must give written notice of its decision on an amendment application within 30 days.", el: ["That a decision was made", "That the notice is defective or late"] },
  "foi|s 50": { pl: "If amendment is refused, the person can ask for a notation setting out their dispute to be attached.", el: ["That amendment was refused", "That a notation was requested"] },
  "foi|s 54": { pl: "A refusal to amend or refuse a notation can be reviewed internally.", el: ["That the refusal was made"] },
  "foi|s 65": { pl: "A complaint can be made to the Information Commissioner about an access decision.", el: ["That a decision was made", "That the complainant is aggrieved"] },
  "foi|s 66": { pl: "A complaint must be in writing, identify the decision and give an Australian address.", el: ["That a complaint was made"] },
  "foi|s 67": { pl: "The Commissioner may decline or stop dealing with a complaint that is out of scope, frivolous or better handled elsewhere.", el: ["That a refusal ground applies"] },
  "foi|s 70": { pl: "The Commissioner may gather information and run the complaint with as little formality as possible.", el: ["That a complaint is on foot"] },
  "foi|s 71": { pl: "The Commissioner can pause the complaint so the parties can settle it by conciliation or negotiation.", el: ["That conciliation is suitable"] },
  "foi|s 72": { pl: "The Commissioner can require a person to give information or produce documents relevant to a complaint.", el: ["That the information is relevant"] },
  "foi|s 83": { pl: "It is an offence to fail, without reasonable excuse, to give information, produce a document or attend the Commissioner.", el: ["That a requirement was made", "That it was not complied with"] },
  "foi|s 85": { pl: "An appeal lies to the Supreme Court on a question of law from a complaint decision.", el: ["That a question of law arises"] },
  "foi|s 87": { pl: "On appeal the Supreme Court can confirm, vary or set aside the Commissioner's decision and substitute its own.", el: ["That the appeal succeeds"] },
  "foi|s 96": { pl: "Each agency must publish an up-to-date information statement every year.", el: ["That the agency did not publish"] },
  "foi|s 97": { pl: "Agencies must make their information statement and internal manuals available to the public.", el: ["That the documents were not made available"] },
  "foi|s 102": { pl: "In proceedings the agency bears the onus of showing its decision was justified.", el: ["That the agency made the decision"] },
  "foi|s 109": { pl: "It is an offence to deceive an officer to get access to another person's personal or business information.", el: ["That access was obtained", "That deceit was used"] },
  "foi|s 110": { pl: "It is an offence to conceal or destroy a document to stop an agency giving access to it.", el: ["That the document was concealed or destroyed", "That the purpose was to prevent access"] },
  "foi|s 111": { pl: "The Commissioner's annual report must cover applications, decisions, review times and complaints for each agency.", el: ["That the report was prepared"] },
  "pca|s 4A": { pl: "Defines which bodies are authorities for the Act, including local governments, the Police Force and public bodies.", el: ["That the body is an authority"] },
  "pca|s 13": { pl: "The Act applies to all departments and authorities, with listed exceptions such as Parliament, courts and the police on some matters.", el: ["That the body is a department or authority", "That no exception applies"] },
  "pca|s 14": { pl: "The Commissioner investigates administrative decisions, acts and omissions that affect a person in their personal capacity.", el: ["That the matter is administrative", "That it affects the complainant"] },
  "pca|s 15": { pl: "Parliament or a committee can refer a matter to the Commissioner for investigation and report.", el: ["That a reference was made"] },
  "pca|s 16": { pl: "An investigation can start on the Commissioner's own motion or on a complaint.", el: ["That an investigation started"] },
  "pca|s 17": { pl: "A complaint is made in writing by a person or body, and can be continued by someone else if the complainant dies or cannot act.", el: ["That a written complaint was made"] },
  "pca|s 17A": { pl: "A person in custody can prepare and send a complaint, and the officer must forward it.", el: ["That the person is in custody", "That the complaint was not forwarded"] },
  "pca|s 18": { pl: "The Commissioner can refuse a complaint that is trivial, frivolous, out of jurisdiction or better handled elsewhere.", el: ["That a refusal ground applies"] },
  "pca|s 19": { pl: "Before investigating, the Commissioner notifies the principal officer and the responsible Minister of the action under review.", el: ["That an investigation began", "That notice was given"] },
  "pca|s 19U": { pl: "The head of a relevant entity must tell the Commissioner about a reportable allegation or conviction involving an employee.", el: ["That the head became aware of the allegation or conviction", "That no notice was given"] },
  "pca|s 19W": { pl: "The head of a relevant entity must investigate the allegation, or arrange an investigation, and respond to the employee.", el: ["That a reportable allegation exists", "That no investigation was started"] },
  "pca|s 19Z": { pl: "After an investigation the head must give the Commissioner a written report of the findings and the employee's submissions.", el: ["That the investigation ended", "That no report was given"] },
  "pca|s 19ZC": { pl: "The Commissioner must give the head written notice of the matters and form of the Commissioner's own investigation.", el: ["That the Commissioner decided to investigate"] },
  "pca|s 19ZI": { pl: "The Commissioner can ask a court registrar for information about a person's reportable convictions.", el: ["That the information was requested"] },
  "pca|s 21": { pl: "The Commissioner can enter and inspect premises of a department or authority for an investigation.", el: ["That the premises belong to a department or authority", "That entry is needed"] },
  "pca|s 22": { pl: "Cabinet proceedings are protected: information and documents about them can be kept back.", el: ["That the material relates to Cabinet"] },
  "pca|s 24": { pl: "It is an offence to obstruct the Commissioner or to fail, without lawful excuse, to comply with a lawful requirement.", el: ["That the person obstructed or failed to comply", "That there was no lawful excuse"] },
  "pca|s 25": { pl: "After an investigation the Commissioner can report that the action was wrong and recommend a remedy.", el: ["That the investigation found the action contrary to law or unjust"] },
  "pca|s 26": { pl: "The Commissioner must tell the complainant the result of the investigation.", el: ["That the investigation was on a complaint"] },
  "pca|s 27": { pl: "The Commissioner can report to Parliament on any matter arising from the functions.", el: ["That a report is warranted"] },
  "pca|s 29": { pl: "The Commissioner or the person under investigation can ask the Supreme Court whether jurisdiction exists.", el: ["That jurisdiction is in question"] },
  "pca|s 30": { pl: "The Commissioner and staff are protected from suit for acts done in good faith in the course of duty.", el: ["That the act was done in good faith"] },
  "pca|s 30A": { pl: "A complainant and a person giving information are protected from civil action for doing so.", el: ["That a complaint or information was given"] },
  "pca|s 30B": { pl: "It is an offence to victimise a person for complaining or giving information, by prejudice, intimidation or detriment.", el: ["That the person complained or gave information", "That they suffered a detriment"] },
  "pca|s 31": { pl: "Unless another penalty is set, an offence under the Act carries a $1 000 penalty.", el: ["That an offence is established"] },
  "pca|s 33": { pl: "The Governor makes regulations, including to amend the schedules and run the reportable conduct scheme.", el: ["That a regulation is needed"] },
  "sat|s 17": { pl: "Review jurisdiction covers decisions an enabling Act says may be reviewed.", el: ["That an enabling Act gives review rights"] },
  "sat|s 18": { pl: "The Tribunal exercises review jurisdiction by reviewing the decision afresh.", el: ["That a reviewable decision exists"] },
  "sat|s 20": { pl: "A decision-maker must tell a person affected of the decision and their right to have it reviewed.", el: ["That a reviewable decision was made"] },
  "sat|s 21": { pl: "A person can ask the decision-maker for a written statement of reasons.", el: ["That reasons were requested"] },
  "sat|s 22": { pl: "The Tribunal can order the decision-maker to give reasons.", el: ["That reasons were not given"] },
  "sat|s 25": { pl: "Starting a review does not stay the decision unless the Tribunal orders otherwise.", el: ["That a review was started"] },
  "sat|s 26": { pl: "Once a review starts the decision-maker's power to change the decision is restricted.", el: ["That a review is on foot"] },
  "sat|s 27": { pl: "A review is a fresh hearing on the merits, not an appeal on the record.", el: ["That the review is heard"] },
  "sat|s 29": { pl: "On review the Tribunal can affirm, vary or set aside the decision and substitute its own.", el: ["That the review is decided"] },
  "sat|s 30": { pl: "The decision-maker must help the Tribunal with the decision and the reasons.", el: ["That assistance was needed"] },
  "sat|s 31": { pl: "The Tribunal can ask the decision-maker to reconsider the decision.", el: ["That reconsideration may resolve it"] },
  "sat|s 32": { pl: "Procedure is within the Act, the regulations and the Tribunal's directions, with as little formality as proper. ", el: ["That a procedural step is in issue"] },
  "sat|s 34": { pl: "The Tribunal can give directions about how a proceeding runs.", el: ["That a direction is needed"] },
  "sat|s 36": { pl: "Sets who is a party to a proceeding.", el: ["That party status is in issue"] },
  "sat|s 39": { pl: "A party may appear in person or be represented, with the Tribunal's leave where required.", el: ["That a party wants representation"] },
  "sat|s 42": { pl: "A proceeding starts by filing an application in the approved form.", el: ["That an application was filed"] },
  "sat|s 44": { pl: "The Tribunal can reject an application or accept it on conditions.", el: ["That the application is defective"] },
  "sat|s 45": { pl: "The applicant must give a copy of the application to the other parties and the decision-maker.", el: ["That service was required"] },
  "sat|s 47": { pl: "The Tribunal can dismiss a frivolous, vexatious or abuse-of-process proceeding.", el: ["That the proceeding is frivolous or an abuse"] },
  "sat|s 52": { pl: "The Tribunal can hold a compulsory conference to narrow the issues or settle the matter.", el: ["That a conference was called"] },
  "sat|s 54": { pl: "The Tribunal can refer a matter to mediation.", el: ["That mediation is suitable"] },
  "sat|s 56": { pl: "The Tribunal can record a settlement and make orders to give it effect.", el: ["That a settlement was reached"] },
  "sat|s 61": { pl: "Hearings are public unless the Tribunal orders otherwise.", el: ["That a hearing is held"] },
  "sat|s 64": { pl: "The Tribunal can appoint an expert to help it.", el: ["That expert help is needed"] },
  "sat|s 66": { pl: "The Tribunal can summon a witness to attend and produce documents.", el: ["That a witness is needed"] },
  "sat|s 67": { pl: "The Tribunal has power to examine witnesses, take evidence and require documents.", el: ["That evidence is needed"] },
  "sat|s 73": { pl: "The Tribunal can make conditional and ancillary orders.", el: ["That an order is needed"] },
  "sat|s 87": { pl: "The Tribunal can order a party to pay another party's costs in the set cases.", el: ["That a costs order is sought"] },
  "sat|s 88": { pl: "Sets how the Tribunal decides costs.", el: ["That costs are in issue"] },
  "sat|s 95": { pl: "Failing to comply with a Tribunal decision is an offence.", el: ["That a decision was made", "That it was not complied with"] },
  "sat|s 96": { pl: "Failing to comply with a summons is an offence.", el: ["That a summons was served", "That it was not complied with"] },
  "sat|s 97": { pl: "Failing to give evidence as required is an offence.", el: ["That the person was required to give evidence"] },
  "sat|s 98": { pl: "Giving false or misleading information to the Tribunal is an offence.", el: ["That information was given", "That it was false or misleading"] },
  "sat|s 99": { pl: "Misbehaving at or obstructing a proceeding is an offence.", el: ["That the conduct happened in a proceeding"] },
  "sat|s 103": { pl: "The Tribunal can release an arrested person on conditions.", el: ["That a person was arrested"] },
  "sat|s 157": { pl: "Tribunal members and staff must not disclose certain information, on penalty.", el: ["That the information is protected"] },
};

const gen = (h) => {
  const low = h.charAt(0).toLowerCase() + h.slice(1);
  if (/^Terms? used|^Term used/.test(h)) return { pl: "Defines the term used here.", el: ["That the term is in issue"] };
  if (/^(Objects|Right to|Right of)/.test(h)) return { pl: "Sets the right: " + low + ".", el: ["That the right applies"] };
  if (/^(Application|Access application|Complaint,? (to|form|making))/.test(h)) return { pl: "Sets the application process: " + low + ".", el: ["That the process was used"] };
  if (/^(Charge|Deposit|Notice)/.test(h)) return { pl: "Sets the rule for " + low + ".", el: ["That the requirement applied"] };
  if (/^Review|^Decision can|^Appeal|^Court/.test(h)) return { pl: "Sets the review rule: " + low + ".", el: ["That the review step is in issue"] };
  if (/^(Ways?|Access, when|Amending|Amend)/.test(h)) return { pl: "Sets how " + low + ".", el: ["That the step is required"] };
  if (/^(Refus|Refusing|Deferr|Agency may|Commonwealth|Commissioner may|Tribunal may)/.test(h)) return { pl: "Allows " + low + ".", el: ["That the power or ground applies"] };
  if (/^(Failure|Failing|Giving false|Misbehav)/.test(h)) return { pl: "Creates the offence: " + low + ".", el: ["That the conduct happened"] };
  return { pl: "Covers " + low + ".", el: ["That the section applies"] };
};

// Read the government records from the data file
const govRecords = JSON.parse(readFileSync("public/data/government.json", "utf8"));

// Update records with plain text fields
const updatedRecords = govRecords.map(record => {
  if (record.a !== "government") return record;
  const o = F[record.c + "|" + record.s] || gen(record.h);
  let pen = record.pen || o.pen || "";
  if (record.c === "pca" && (!pen || /^no penalty/i.test(pen)) && /^(any )?person who|offence/i.test(record.q)) pen = "Offence; the penalty is the general penalty in s 31 — $1 000.";
  if (record.c === "pca" && record.s === "s 31") pen = "Sets the general penalty: $1 000.";
  if (!pen) pen = record.c === "foi" ? "No penalty; it is an access provision." : record.c === "pca" ? "No penalty; it is an investigations provision." : "No penalty; it is a tribunal procedure provision.";
  return { ...record, pl: record.pl || o.pl || "", el: record.el && record.el.length ? record.el : o.el || [], pen, wear: record.wear || W[record.c] || "Bring the papers and the dates.", aka: record.aka || [] };
});

// Save the updated records
writeFileSync("public/data/government.json", JSON.stringify(updatedRecords, null, 2));
console.log("Updated", updatedRecords.length, "government records with plain text");

// Also update the main index.html file
const allDataFiles = [
  "criminal", "traffic", "family", "bail", "tenancy", "consumer", 
  "work", "debt", "courts", "government", "health", "housing", "land"
];

let allRecords = [];
for (const area of allDataFiles) {
  if (area === "government") {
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
const R = updatedRecords;
console.log("gov", R.length, "nopl", R.filter((p) => !p.pl).length, "noel", R.filter((p) => !p.el.length).length, "nopen", R.filter((p) => !p.pen).length, "nowear", R.filter((p) => !p.wear).length);
console.log("shortpl", R.filter((p) => p.pl.length < 25).map((p) => p.c + " " + p.s).join(","));