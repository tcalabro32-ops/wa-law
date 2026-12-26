import { readFileSync, writeFileSync } from "node:fs";

const W = {
  mha: "Bring the order, the treatment records and the correspondence.",
  hdc: "Bring the complaint, the provider's response and the dates.",
};

const F = {
  "mha|s 10": { pl: "The Act aims to protect the rights of people with mental illness and give them treatment in the least restrictive way.", el: ["That a person has a mental illness"] },
  "mha|s 12": { pl: "A mental health service must comply with the Charter of Mental Health Care Principles.", el: ["That the service provides mental health care"] },
  "mha|s 13": { pl: "An adult is presumed to have capacity to make a decision unless shown otherwise.", el: ["That the person is an adult", "That capacity is doubted"] },
  "mha|s 14": { pl: "A child is presumed not to have capacity to make a decision.", el: ["That the person is a child"] },
  "mha|s 15": { pl: "Capacity is judged by whether the person understands the decision and can communicate it, with support if needed.", el: ["That understanding or communication is in issue"] },
  "mha|s 16": { pl: "Informed consent needs the decision, the explanation and enough time, given freely.", el: ["That consent is relied on"] },
  "mha|s 17": { pl: "Consent can come from the patient, or from a guardian, enduring guardian or person responsible if the patient cannot give it.", el: ["That the patient cannot consent", "That the substitute decision-maker is identified"] },
  "mha|s 18": { pl: "A person lacks capacity to decide treatment if another person must decide for them under the Act.", el: ["That a substitute decision-maker acts"] },
  "mha|s 19": { pl: "Before a treatment decision the patient must be told what is proposed, the alternatives and the likely effects.", el: ["That no explanation was given"] },
  "mha|s 20": { pl: "The patient must have enough time to consider the treatment before deciding.", el: ["That the decision was rushed"] },
  "mha|s 21": { pl: "An involuntary patient is a person under an involuntary treatment order.", el: ["That an involuntary treatment order is in force"] },
  "mha|s 22": { pl: "An inpatient treatment order lets a person be admitted and detained for treatment.", el: ["That an inpatient treatment order was made"] },
  "mha|s 23": { pl: "A community treatment order lets a person be treated in the community with conditions.", el: ["That a community treatment order was made"] },
  "mha|s 25": { pl: "A person needs an inpatient order only if all the criteria are met, including mental illness, need for treatment and risk without it.", el: ["That the criteria are not all met"] },
  "mha|s 26": { pl: "A practitioner can refer a person for examination at an authorised hospital or place.", el: ["That a referral was made"] },
  "mha|s 27": { pl: "The person must be taken to the place as soon as practicable and within the time limit.", el: ["That the person was not taken promptly"] },
  "mha|s 28": { pl: "A practitioner can order a person detained to enable them to be taken for examination.", el: ["That detention is needed for transport"] },
  "mha|s 39": { pl: "A practitioner cannot refer a person without first assessing them.", el: ["That no assessment was done"] },
  "mha|s 42": { pl: "The referred person must be given the information in the referral.", el: ["That the information was withheld"] },
  "mha|s 170": { pl: "Detention follows principles: least restriction, dignity, and treatment in the community where possible.", el: ["That a person is detained"] },
  "mha|s 173": { pl: "A person helping exercise a power must obey lawful directions.", el: ["That a direction was given"] },
  "mha|s 175": { pl: "A voluntary patient cannot be treated without informed consent.", el: ["That treatment was given", "That consent was absent"] },
  "mha|s 176": { pl: "The person responsible must file the informed consent.", el: ["That consent was given", "That it was not filed"] },
  "mha|s 178": { pl: "An involuntary patient can be treated without informed consent, subject to the Act.", el: ["That the patient is involuntary"] },
  "mha|s 179": { pl: "The psychiatrist must make sure the patient's wishes are considered when treatment is decided.", el: ["That the patient's wishes were not considered"] },
  "mha|s 186": { pl: "Treatment and care must follow a treatment, support and discharge plan.", el: ["That no plan governs the care"] },
  "mha|s 187": { pl: "The plan must be prepared, reviewed and kept up to date.", el: ["That the plan was not prepared or reviewed"] },
  "mha|s 193": { pl: "ECT may only be performed as the Act allows.", el: ["That ECT was performed", "That the Act's steps were not followed"] },
  "mha|s 194": { pl: "ECT cannot be performed on a child under 14.", el: ["That the patient is under 14"] },
  "mha|s 197": { pl: "ECT on an adult voluntary patient needs informed consent.", el: ["That the patient is a voluntary adult", "That consent was missing"] },
  "mha|s 198": { pl: "ECT on an adult involuntary patient needs the set approvals.", el: ["That the patient is involuntary"] },
  "mha|s 199": { pl: "Emergency ECT can be given under the Act's conditions.", el: ["That the case is an emergency"] },
  "mha|s 203": { pl: "Emergency psychiatric treatment can be given without consent.", el: ["That the treatment was an emergency"] },
  "mha|s 206": { pl: "Psychosurgery may only be performed as the Act allows.", el: ["That psychosurgery was performed"] },
  "mha|s 210": { pl: "Deep sleep therapy and insulin coma therapy are prohibited.", el: ["That the therapy was used"] },
  "mha|s 213": { pl: "A person may only be kept in seclusion under an oral authorisation or seclusion order.", el: ["That the person was secluded", "That no authorisation existed"] },
  "mha|s 216": { pl: "Seclusion needs the set criteria, including risk and failed alternatives.", el: ["That the criteria were not met"] },
  "mha|s 229": { pl: "Bodily restraint may only be used under an oral authorisation or restraint order.", el: ["That restraint was used", "That no authorisation existed"] },
  "mha|s 232": { pl: "Restraint needs the set criteria, including risk of harm.", el: ["That the criteria were not met"] },
  "mha|s 244": { pl: "The patient's rights must be explained to them in a way they understand.", el: ["That no explanation was given"] },
  "mha|s 248": { pl: "A patient can see their own medical record and related documents.", el: ["That access was refused"] },
  "mha|s 249": { pl: "Access can be restricted where the record would harm the patient or others, or where another Act applies.", el: ["That a restriction applies"] },
  "mha|s 250": { pl: "A patient refused access can see the record through a doctor or lawyer.", el: ["That access was refused", "That a practitioner is asked"] },
  "mha|s 253": { pl: "Staff must not ill-treat or wilfully neglect a patient.", el: ["That ill-treatment or neglect happened"] },
  "mha|s 254": { pl: "Reportable incidents, such as sexual contact or death, must be reported.", el: ["That a reportable incident occurred", "That it was not reported"] },
  "mha|s 259": { pl: "An inpatient keeps their personal possessions, with limits for safety.", el: ["That possessions were taken"] },
  "mha|s 261": { pl: "A patient has freedom of lawful communication.", el: ["That communication was stopped"] },
  "mha|s 262": { pl: "A psychiatrist can restrict communication by order in the set cases.", el: ["That an order was made"] },
  "mha|s 266": { pl: "A nominated person is entitled to information and to be involved in the patient's care.", el: ["That a nomination is in force", "That the rights were refused"] },
  "mha|s 280": { pl: "Defines a carer by reference to the Carers Recognition Act.", el: ["That carer status is in issue"] },
  "mha|s 282": { pl: "The role of carers and close family members must be acknowledged and respected.", el: ["That the role was ignored"] },
  "mha|s 285": { pl: "Carers and close family members have rights to information and involvement.", el: ["That a right was refused"] },
  "mha|s 299": { pl: "A child's best interests are a primary consideration in any function under the Act.", el: ["That the patient is a child"] },
  "mha|s 306": { pl: "A complaint can be made to the service provider or to the Director of the Complaints Office.", el: ["That a complaint was made"] },
  "mha|s 308": { pl: "A service provider must have a complaints procedure.", el: ["That no procedure exists"] },
  "mha|s 309": { pl: "Prescribed providers must give the Director information about complaints.", el: ["That the provider is prescribed"] },
  "mha|s 315": { pl: "Sets who may make a complaint about a service provider.", el: ["That the complainant is eligible"] },
  "mha|s 317": { pl: "A representative cannot be paid for acting as one.", el: ["That payment was taken"] },
  "mha|s 320": { pl: "Sets which providers and which conduct can be complained about.", el: ["That the provider and conduct are covered"] },
  "mha|s 328": { pl: "The Director makes a preliminary decision whether to accept, reject, defer or refer the complaint.", el: ["That a preliminary decision was made"] },
  "mha|s 333": { pl: "The Director conducts the investigation and may encourage settlement.", el: ["That an investigation is on foot"] },
  "mha|s 334": { pl: "The Director can require information and records for an investigation.", el: ["That the information is required"] },
  "mha|s 338": { pl: "The respondent must report on the remedial action taken.", el: ["That remedial action was ordered", "That no report came"] },
  "mha|s 342": { pl: "Information obtained under the complaints part must be kept confidential.", el: ["That information was disclosed"] },
  "mha|s 344": { pl: "Giving false or misleading information to the Director is an offence.", el: ["That information was given", "That it was false or misleading"] },
  "mha|s 345": { pl: "A person must not be penalised for complaining or for an investigation.", el: ["That the person complained", "That they suffered a detriment"] },
  "mha|s 351": { pl: "Sets the functions of the Chief Mental Health Advocate, including visiting and assisting patients.", el: ["That an advocate function is exercised"] },
  "mha|s 359": { pl: "A mental health advocate can visit, inspect records and inquire.", el: ["That an advocate power was used"] },
  "mha|s 361": { pl: "An advocate who inspects a document may disclose it as the Act allows.", el: ["That disclosure is in issue"] },
  "mha|s 362": { pl: "Interfering with an advocate's powers is an offence.", el: ["That an advocate exercised a power", "That the person interfered"] },
  "mha|s 386": { pl: "The Tribunal must review an involuntary treatment order soon after it is made.", el: ["That an order was made"] },
  "mha|s 387": { pl: "The Tribunal reviews the order periodically while it is in force.", el: ["That the order continues"] },
  "mha|s 390": { pl: "A listed person can apply to the Tribunal for a review of the order.", el: ["That an application was made"] },
  "mha|s 392": { pl: "The Tribunal can suspend the order while the review runs.", el: ["That a suspension is sought"] },
  "mha|s 395": { pl: "On review the Tribunal may confirm, vary or revoke the order and give directions.", el: ["That the review is decided"] },
  "mha|s 398": { pl: "The Tribunal can declare whether a treatment order is valid.", el: ["That validity is in issue"] },
  "mha|s 427": { pl: "A person can apply to the Tribunal to review an order restricting communication.", el: ["That an order was made"] },
  "mha|s 434": { pl: "A person can apply to the Tribunal to review a decision affecting their rights.", el: ["That a decision was made"] },
  "mha|s 436": { pl: "On completing a review the Tribunal may make any order or direction it considers appropriate.", el: ["That the review is completed"] },
  "mha|s 453": { pl: "Mental illness or treatment does not by itself prevent a person representing themselves.", el: ["That representation is in issue"] },
  "mha|s 465": { pl: "Failing to give evidence or documents to the Tribunal is an offence, among others.", el: ["That evidence or a document was required", "That it was withheld"] },
  "mha|s 467": { pl: "The registrar must record each hearing and keep the recording.", el: ["That a hearing was held"] },
  "mha|s 471": { pl: "The Tribunal's decisions are given effect as the Act provides.", el: ["That a decision was made"] },
  "mha|s 494": { pl: "A dissatisfied person can seek review of a Tribunal decision in the State Administrative Tribunal.", el: ["That the person is dissatisfied", "That the review is on a question of law"] },
  "mha|s 502": { pl: "Sets what information about a proceeding may be published.", el: ["That publication is in issue"] },
  "mha|s 520": { pl: "The Chief Psychiatrist can review a psychiatrist's treatment decision.", el: ["That a treatment decision was made"] },
  "mha|s 522": { pl: "Interfering with a visit to a mental health service is an offence.", el: ["That a visit was happening"] },
  "mha|s 526": { pl: "The person in charge must report notifiable incidents to the Chief Psychiatrist.", el: ["That a notifiable incident occurred"] },
  "mha|s 565": { pl: "Interfering with an investigation by the Chief Psychiatrist is an offence.", el: ["That an investigation is on foot"] },
  "mha|s 571": { pl: "Failing to give evidence or documents in an investigation is an offence.", el: ["That evidence was required"] },
  "mha|s 576": { pl: "Information obtained under the Act must be kept confidential, with exceptions.", el: ["That information was disclosed"] },
  "mha|s 580": { pl: "Obstructing or hindering a person performing functions under the Act is an offence.", el: ["That the person was performing a function", "That they were obstructed"] },
  "hdc|s 4": { pl: "Sets guiding principles: accessible, fair, efficient and accountable complaint handling.", el: ["That the principles apply"] },
  "hdc|s 5": { pl: "The Act binds the Crown.", el: ["That the State is a party"] },
  "hdc|s 10": { pl: "Sets the Director's functions, including dealing with complaints and investigating them.", el: ["That a function is exercised"] },
  "hdc|s 17A": { pl: "Staff can be given identity cards, which must be produced on request.", el: ["That identity is in issue"] },
  "hdc|s 19": { pl: "A complaint can be made by the user, a carer, a representative or another eligible person.", el: ["That the complainant is eligible"] },
  "hdc|s 20": { pl: "The Director can recognise a person chosen by the user as their representative.", el: ["That representation is sought"] },
  "hdc|s 21": { pl: "A representative cannot demand or take payment for representing a user.", el: ["That payment was taken"] },
  "hdc|s 22": { pl: "A provider can complain on a user's behalf about another provider's service.", el: ["That a provider complains"] },
  "hdc|s 23": { pl: "Public provider complaints are referred under the administrative instructions before the Director deals with them.", el: ["That the provider is public"] },
  "hdc|s 24": { pl: "A complaint about an incident more than 24 months old must be rejected.", el: ["That the incident is over 24 months old"] },
  "hdc|s 25": { pl: "Sets the conduct that can be complained about, such as unreasonable conduct or poor service.", el: ["That the conduct is listed"] },
  "hdc|s 26": { pl: "The Director must reject a complaint that is vexatious, trivial, out of time or out of jurisdiction.", el: ["That a rejection ground applies"] },
  "hdc|s 27": { pl: "A complaint can be made orally, including by phone, or in writing, and is recorded.", el: ["That a complaint was made"] },
  "hdc|s 30": { pl: "The Director can reject a complaint unless the user or carer has tried to resolve it with the provider first.", el: ["That no attempt was made"] },
  "hdc|s 32": { pl: "The Director can refer a complaint to another body where that body should investigate.", el: ["That another body is appropriate"] },
  "hdc|s 34": { pl: "The Director must assess an accepted complaint within 28 days and decide what to do with it.", el: ["That the 28 days passed without a decision"] },
  "hdc|s 35": { pl: "Within 14 days of accepting a complaint the Director must give notice to the provider and others.", el: ["That the notice was late or missing"] },
  "hdc|s 36": { pl: "The Director assigns a conciliator when a complaint is referred for conciliation.", el: ["That conciliation was referred"] },
  "hdc|s 36B": { pl: "Complaints can be settled by negotiation between the parties.", el: ["That negotiation is attempted"] },
  "hdc|s 37": { pl: "A conciliator must give written notice of the referral within 14 days.", el: ["That the notice was late"] },
  "hdc|s 38": { pl: "A conciliator helps the parties reach settlement but does not decide the complaint.", el: ["That conciliation is on foot"] },
  "hdc|s 40": { pl: "A conciliator reports progress and the outcome to the Director.", el: ["That a report was due"] },
  "hdc|s 41": { pl: "The parties can resolve the complaint themselves at any time.", el: ["That a settlement was reached"] },
  "hdc|s 44": { pl: "Within 14 days of starting an investigation the Director must give the provider written notice.", el: ["That the notice was late"] },
  "hdc|s 44A": { pl: "The Director can start an investigation without a complaint.", el: ["That the Director acted on their own initiative"] },
  "hdc|s 45": { pl: "The Minister can direct an investigation where health or welfare is at risk.", el: ["That the Minister directed"] },
  "hdc|s 48": { pl: "An investigation aims to decide whether the complaint is justified and what to do about it.", el: ["That an investigation is on foot"] },
  "hdc|s 50": { pl: "If the complaint is justified the Director can require remedial action.", el: ["That the complaint is justified"] },
  "hdc|s 51": { pl: "The provider must report the remedial action within 45 days.", el: ["That action was required", "That no report came"] },
  "hdc|s 52B": { pl: "The Director can make an interim prohibition order while investigating.", el: ["That an investigation is on foot", "That an order is needed"] },
  "hdc|s 52C": { pl: "The Director must give notice of an interim prohibition order.", el: ["That an order was made"] },
  "hdc|s 52G": { pl: "Failing to comply with an interim prohibition order is an offence.", el: ["That the order was made", "That it was not complied with"] },
  "hdc|s 52H": { pl: "The Director can make a prohibition order after an investigation.", el: ["That a contravention was found"] },
  "hdc|s 52I": { pl: "Before a prohibition order the person must be given a chance to show cause.", el: ["That the order is proposed"] },
  "hdc|s 52J": { pl: "The Director must give written notice of a prohibition order.", el: ["That an order was made"] },
  "hdc|s 52N": { pl: "Failing to comply with a prohibition order is an offence.", el: ["That the order was made", "That it was not complied with"] },
  "hdc|s 52P": { pl: "A person can seek review of an order in the State Administrative Tribunal.", el: ["That an order was made"] },
  "hdc|s 52Q": { pl: "Failing to comply with an interstate prohibition order is an offence.", el: ["That the order applies", "That it was not complied with"] },
  "hdc|s 52R": { pl: "The Director can publish a public health warning about a health care worker.", el: ["That a warning is warranted"] },
  "hdc|s 59": { pl: "The information and entry powers are limited to investigations.", el: ["That an investigation is on foot"] },
  "hdc|s 60": { pl: "The Director can summon a person, require documents and take evidence.", el: ["That a power was exercised"] },
  "hdc|s 61": { pl: "Making a false statement in an investigation is an offence.", el: ["That a statement was made", "That it was false"] },
  "hdc|s 62": { pl: "Failing, without lawful excuse, to comply with a notice or direction is an offence.", el: ["That a notice was served", "That it was not complied with"] },
  "hdc|s 65": { pl: "A person executing a warrant must produce it if asked.", el: ["That a warrant was executed"] },
  "hdc|s 66": { pl: "Offences apply to obstructing a warrant or failing to give access.", el: ["That a warrant was executed"] },
  "hdc|s 67": { pl: "Certain information can be withheld from disclosure, such as legal advice and Cabinet matter.", el: ["That a withholding ground applies"] },
  "hdc|s 68": { pl: "The Director keeps a register of complaints and investigations.", el: ["That the register is kept"] },
  "hdc|s 71": { pl: "Information obtained under the Act must be kept confidential, with exceptions.", el: ["That information was disclosed"] },
  "hdc|s 72": { pl: "Making a false statement in a complaint, report or return is an offence.", el: ["That the statement was false"] },
  "hdc|s 73": { pl: "A person must not be threatened or penalised for complaining to the Director.", el: ["That the person complained", "That they suffered a detriment"] },
  "hdc|s 75": { pl: "A prescribed provider must give the Director annual information about complaints.", el: ["That the provider is prescribed"] },
  "hdc|s 76": { pl: "Prosecutions can be taken by the Director.", el: ["That a prosecution is brought"] },
};

const gen = (h) => {
  const low = h.charAt(0).toLowerCase() + h.slice(1);
  if (/^Terms? used|^Term used/.test(h)) return { pl: "Defines the term used here.", el: ["That the term is in issue"] };
  if (/^(Objects|Guiding principles)/.test(h)) return { pl: "Sets the purpose: " + low + ".", el: ["That the purpose applies"] };
  if (/^Offence|^Offences/.test(h)) return { pl: "Creates the offence: " + low + ".", el: ["That the conduct happened"] };
  if (/^(Review|Application for review|What Tribunal may do)/.test(h)) return { pl: "Sets the review step: " + low + ".", el: ["That a review is sought"] };
  if (/^(Power|Powers|Duty|Duties|Functions)/.test(h)) return { pl: "Sets the " + low + ".", el: ["That the power or duty applies"] };
  return { pl: "Covers " + low + ".", el: ["That the section applies"] };
};

// Read the health records from the data file
const healthRecords = JSON.parse(readFileSync("public/data/health.json", "utf8"));

// Update records with plain text fields
const updatedRecords = healthRecords.map(record => {
  if (record.a !== "health") return record;
  const o = F[record.c + "|" + record.s] || gen(record.h);
  const pen = record.pen || o.pen || (record.c === "mha" ? "No penalty; it is a mental health care provision." : "No penalty; it is a complaints provision.");
  return { ...record, pl: record.pl || o.pl || "", el: record.el && record.el.length ? record.el : o.el || [], pen, wear: record.wear || W[record.c] || "Bring the papers and the dates.", aka: record.aka || [] };
});

// Save the updated records
writeFileSync("public/data/health.json", JSON.stringify(updatedRecords, null, 2));
console.log("Updated", updatedRecords.length, "health records with plain text");

// Also update the main index.html file
const allDataFiles = [
  "criminal", "traffic", "family", "bail", "tenancy", "consumer", 
  "work", "debt", "courts", "government", "health", "housing", "land"
];

let allRecords = [];
for (const area of allDataFiles) {
  if (area === "health") {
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
console.log("health", R.length, "nopl", R.filter((p) => !p.pl).length, "noel", R.filter((p) => !p.el.length).length, "nopen", R.filter((p) => !p.pen).length, "nowear", R.filter((p) => !p.wear).length);
console.log("shortpl", R.filter((p) => p.pl.length < 25).map((p) => p.c + " " + p.s).join(","));