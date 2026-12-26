import { readFileSync, writeFileSync } from "node:fs";

const L = "Bring the lease, the notice and any photos or messages.";
const C = "Bring the court papers and the tenancy file.";
const WEAR = "Bring the lease, the notice and any photos or messages.";

const F = {
  "s 11A": { pl: "Staff who misuse information they obtained under the Act commit an offence.", el: ["That information was obtained through an Act function", "That it was recorded, used or disclosed outside the allowed cases"], pen: "Penalty for this subsection: a fine of $20 000.", wear: "Bring the document and the disclosure record." },
  "s 11H": { pl: "Giving the Commissioner information you know is false or misleading is an offence.", el: ["That information was given to the Commissioner", "That it was false or misleading in a material particular"], pen: "Penalty for this subsection: a fine of $10 000.", wear: "Bring the application and the information given." },
  "s 16": { pl: "Failing to obey a court order under the Act, other than a payment order, is an offence.", el: ["That an order was made", "That it was not obeyed without reasonable excuse"], pen: "Penalty for this subsection: a fine of $10 000.", wear: "Bring the order and the breach record." },
  "s 19": { pl: "A party who ignores a summons or a requirement to answer commits an offence.", el: ["That a summons or requirement was served", "That it was not complied with"], pen: "Penalty for this subsection: a fine of $10 000.", wear: "Bring the summons and the court record." },
  "s 22": { pl: "Parties usually present their own case, but an agent may act with written authority or leave.", el: ["That an agent seeks to appear", "That the authority is in the approved form and lodged"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the authority and the application." },
  "s 26B": { el: ["That you enforced a right or complained", "That the landlord then took action against you"], pl: "Applies where you asked for repairs, claimed a breach, claimed urgent repair costs, went to court, complained to the Commissioner, or have an order in force.", wear: "Bring the repair request or complaint and the action taken." },
  "s 27": { pl: "Only rent and a bond can be required for a tenancy, apart from the listed exceptions.", el: ["That an extra amount was required or received", "That it is not rent, bond or a listed exception"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the receipt and the agreement." },
  "s 27A": { pl: "A written tenancy agreement must be in the approved form.", el: ["That a written agreement was used", "That it is not in the approved form"], pen: "Penalty: a fine of $5 000.", wear: "Bring the agreement." },
  "s 27AA": { pl: "A rental must be advertised at a fixed amount, or say it is income-based, and cannot be bid up.", el: ["That the premises were advertised or offered", "That the rent was not fixed or income-based", "Or that a higher offer was invited"], pen: "Penalty for this subsection: a fine of $10 000.", wear: "Bring the advertisement and the offer." },
  "s 27B": { el: ["That the prescribed information was not given at signing or within 14 days"], pen: "Penalty: a fine of $5 000.", wear: "Bring the agreement and the information given." },
  "s 27C": { el: ["That a start or end report was not prepared or given", "That it was late or incomplete"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the reports and the photos." },
  "s 28": { pl: "No more than two weeks rent can be taken in advance, and later rent cannot run ahead.", el: ["That rent was required more than 2 weeks ahead"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the receipts and the agreement." },
  "s 29": { el: ["That more than one bond was taken", "Or that the bond exceeds 4 weeks rent plus the pet amount"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the bond receipt and the rent record." },
  "s 30": { el: ["That a rent increase was given", "That notice was under 60 days or the last increase under 12 months"], pen: "No penalty; it sets the rent increase rule.", wear: "Bring the increase notice and the rent history." },
  "s 32": { pl: "A tenant can ask the court to declare the rent excessive after an increase or a loss of facilities.", el: ["That rent was increased or facilities reduced", "That the rent is excessive for comparable premises"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the increase notice and comparable listings." },
  "s 33": { pl: "A receipt must be given within 3 days of rent being paid, unless it is paid into the nominated account.", el: ["That rent was received", "That no receipt was given within 3 days"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the payment record." },
  "s 34": { pl: "The landlord must keep rent records and must not make a knowingly false entry.", el: ["That a rent record was kept or an entry made", "That the record is missing or the entry is false"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the rent records." },
  "s 35": { pl: "A post-dated cheque or instrument cannot be required for rent.", el: ["That a post-dated instrument was required"], pen: "Penalty: a fine of $5 000.", wear: "Bring the cheque and the agreement." },
  "s 42": { el: ["That the premises were not clean or in repair at the start", "Or that a repair was not done in a reasonable time"], pen: "No penalty; it is a term of every agreement.", wear: "Bring the photos, the repair requests and the agreement." },
  "s 43": { el: ["That the repair was urgent", "That the landlord was told and did not act"], pen: "No penalty; it is a term of every agreement.", wear: "Bring the repair request and the tradesperson's details." },
  "s 44": { el: ["That the landlord or their agent interfered with your peace, comfort or privacy"], pen: "No penalty; it is a term of every agreement.", wear: "Bring the dates and any messages." },
  "s 45": { el: ["That the locks were not secure", "Or that a lock was changed without consent"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the photos and the consent record." },
  "s 46": { el: ["That entry was made", "That the notice or time was wrong"], pen: "No penalty; it is a term of every agreement.", wear: "Bring the entry notice and the dates." },
  "s 50A": { el: ["That a pet or assistance animal was kept", "That consent was refused or conditions breached"], pen: "No penalty; it is a term of every agreement.", wear: "Bring the request and the refusal." },
  "s 51": { pl: "The landlord must give their name and address, or the property manager's, in writing.", el: ["That the agreement was entered into", "That the name or address was not given"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the agreement and the correspondence." },
  "s 52": { pl: "A tenant cannot skip rent intending that the bond cover it.", el: ["That rent was unpaid", "That the tenant intended the bond to cover it"], pen: "Penalty: a fine of $5 000.", wear: "Bring the rent record and the bond record." },
  "s 53": { pl: "A tenant must give a true name and employment, update a change of employment, and leave a forwarding address.", el: ["That a name or employment was stated falsely", "Or that a change or forwarding address was not given"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the agreement and the messages." },
  "s 54": { pl: "The tenant must get a copy when signing and a fully signed copy within 14 days.", el: ["That the tenant signed", "That a copy was not given"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the agreement and the dates." },
  "s 56": { pl: "Refusing a tenancy because a child will live there is unlawful.", el: ["That a tenancy was refused", "That the reason was a child living there"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the advertisement and the refusal." },
  "s 56A": { pl: "Refusing a tenancy because of past or possible family violence is unlawful.", el: ["That a tenancy was refused", "That the reason was family violence"], pen: "Penalty: a fine of $5 000.", wear: "Bring the advertisement and the refusal." },
  "s 57": { pl: "Clauses that add accelerated rent or a penalty on breach are void.", el: ["That the agreement has such a clause", "That the clause operates on breach"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the agreement." },
  "s 59E": { el: ["That the landlord interfered with your quiet enjoyment"], pen: "Penalty for this subsection: a fine of $10 000.", wear: "Bring the dates, messages and photos." },
  "s 59F": { pl: "Changing a lock without consent, or breaching the security term, is an offence.", el: ["That a lock was changed or the security term breached", "That there was no reasonable excuse"], pen: "Penalty for this subsection: a fine of $20 000.", wear: "Bring the photos and the consent record." },
  "s 62": { el: ["That the tenant breached a term", "That a 14-day breach notice was given", "That the breach was not fixed"], pen: "No penalty; it sets the breach notice.", wear: "Bring the breach notice and the agreement." },
  "s 63": { pl: "A landlord selling the premises can end the tenancy on 30 days notice if the sale needs vacant possession.", el: ["That a contract of sale was entered into", "That vacant possession is required", "That 30 days notice was given"], pen: "Penalty for this subsection: a fine of $10 000.", wear: "Bring the sale contract and the notice." },
  "s 64": { el: ["That a no-ground notice was given", "That less than 60 days notice was given"], pen: "No penalty; it sets the no-ground notice.", wear: "Bring the notice." },
  "s 68": { pl: "The tenant can leave on 21 days notice, without giving a reason.", el: ["That the tenant gave notice", "That less than 21 days notice was given"], pen: "No penalty; it sets the tenant's notice.", wear: "Bring the notice." },
  "s 70A": { el: ["That the fixed term is ending", "That no notice was given 30 days before possession day"], pen: "No penalty; it sets how a fixed term ends.", wear: "Bring the agreement and any notice." },
  "s 71": { el: ["That notice was given", "That possession was not delivered", "That the application is within 30 days"], pen: "No penalty; it sets the possession application.", wear: C },
  "s 71(4)": { el: ["That you complained or enforced your rights in the last 6 months", "That the notice was given after that"], pen: "No penalty; it sets who bears the burden." },
  "s 71AB": { el: ["That the tenant or a dependant is likely to face family violence", "That a listed document is attached to the notice"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the notice and the supporting document." },
  "s 79": { pl: "Left goods must be stored for 60 days and the tenant told, after the short perishable exception.", el: ["That goods were left after termination", "That they were not stored or notice was not given"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the photos and the notice." },
  "s 80": { el: ["That you had possession as a tenant", "That the landlord entered to recover possession without a court order"], pen: "Penalty: a fine of $20 000.", wear: C },
  "s 80A": { pl: "Documents left behind must be kept safely for 60 days and the tenant told.", el: ["That a tenant's document was left", "That it was not kept or the tenant not told"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the photos and the notice." },
  "s 81C": { pl: "A bond release application must state the split and needs a terminated tenancy or written agreement.", el: ["That the application was signed early", "That the split was not stated"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the application and the agreement." },
  "s 82": { pl: "Terms that undercut the Act are void, and evading the Act is an offence.", el: ["That a term is inconsistent with the Act", "Or that an arrangement defeats the Act"], pen: "Penalty for this subsection: a fine of $10 000.", wear: "Bring the agreement." },
  "s 82C": { pl: "An applicant must be told in writing which tenancy databases are used.", el: ["That an application was made", "That database notice was not given"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the application and the notice." },
  "s 82D": { pl: "If a database is checked, the applicant must be told within 7 days what was found.", el: ["That the database was used", "That notice was not given within 7 days"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the application and the database record." },
  "s 82E": { el: ["That the person was a named tenant", "That the person breached the agreement", "That the debt exceeds the bond or the tenancy was terminated by order"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the agreement and the breach record." },
  "s 82F": { pl: "Before listing, the person must be given the information and 14 days to object.", el: ["That a listing was made", "That the information or review time was not given"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the listing and the correspondence." },
  "s 82G": { pl: "A lessor or agent who learns a listing is wrong must tell the operator within 7 days.", el: ["That the information is inaccurate or out of date", "That the operator was not told within 7 days"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the listing and the correction." },
  "s 82H": { pl: "A database operator must amend or remove a listing within 14 days of notice.", el: ["That notice was given", "That the listing was not amended or removed"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the notice and the listing." },
  "s 82I": { pl: "A copy of the listed information must be given within 14 days of a written request.", el: ["That a written request was made", "That a copy was not given"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the request." },
  "s 82K": { pl: "A database operator cannot keep a listing beyond 3 years, or past 18 for a minor.", el: ["That the listing is older than the allowed period"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the listing record." },
  "s 93": { pl: "A bond held in an AFI must be moved after renewal or within 18 months.", el: ["That a bond is held in an AFI", "That it was not moved in time"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the bond record." },
  "s 95": { pl: "The Commissioner can require an AFI to report on a bond account.", el: ["That the AFI refused or gave false information"], pen: "Penalty for this subsection: a fine of $3 000.", wear: "Bring the requirement and the response." },
  "s 96": { pl: "An agent or AFI must pay out a bond on a signed application or court order within 7 days.", el: ["That an application or order was received", "That payment was late"], pen: "Penalty for this subsection: a fine of $5 000.", wear: "Bring the application or order." },
  "s 99": { el: ["That the fixed term was entered into or renewed before commencement", "That the term ends after commencement"], pen: "No penalty; it keeps the old rent rule for that fixed term." },
  "s 100": { el: ["That the agreement was in force on commencement", "That it is not a fixed term to which s 99 applies"], pen: "No penalty; it applies the new rent rule." },
  "s 101": { el: ["That the agreement was in force on commencement"], pen: "No penalty; it moves existing bonds to the new process." },
};

// Read the tenancy records from the data file
const tenancyRecords = JSON.parse(readFileSync("public/data/tenancy.json", "utf8"));

// Update records with plain text fields
const updatedRecords = tenancyRecords.map(record => {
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
writeFileSync("public/data/tenancy.json", JSON.stringify(updatedRecords, null, 2));
console.log("Updated", updatedRecords.length, "tenancy records with plain text");

// Also update the main index.html file
const allDataFiles = [
  "criminal", "traffic", "family", "bail", "tenancy", "consumer", 
  "work", "debt", "courts", "government", "health", "housing", "land"
];

let allRecords = [];
for (const area of allDataFiles) {
  if (area === "tenancy") {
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
const T = updatedRecords;
console.log("tenancy", T.length, "nopl", T.filter((p) => !p.pl).length, "noel", T.filter((p) => !p.el || !p.el.length).length, "nopen", T.filter((p) => !p.pen).length, "nowear", T.filter((p) => !p.wear).length);
console.log("keys not found", Object.keys(F).filter((k) => !updatedRecords.some((p) => p.s === k)).join(", ") || "none");